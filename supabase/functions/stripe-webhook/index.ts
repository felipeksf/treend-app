/* Stripe webhook: liberação automática de acesso depois do pagamento.
 *
 * Hoje, sem isto, uma venda do checkout de US$ 199/mês (Payment Link do Stripe) só vira
 * acesso quando alguém abre o Admin, cria o usuário na mão, copia a senha temporária e
 * manda o e-mail. Esta função faz esses passos sozinha.
 *
 * O que ela faz, por evento:
 *   checkout.session.completed  -> cria o usuário (se não existir), marca a assinatura como
 *                                  ativa e envia por Resend um link para a pessoa definir a
 *                                  própria senha.
 *   invoice.paid                -> renovação: mantém a assinatura ativa.
 *   invoice.payment_failed      -> marca como expirada.
 *   customer.subscription.deleted -> marca como expirada.
 *
 * Nunca envia senha em texto: manda um link de definição de senha gerado pelo Supabase.
 * É idempotente: cada event.id do Stripe é registrado em stripe_events antes de agir, então
 * as retentativas do Stripe não criam usuário duas vezes nem reenviam e-mail.
 *
 * Segredos necessários (supabase secrets set ...):
 *   STRIPE_SECRET_KEY        chave secreta da conta Stripe
 *   STRIPE_WEBHOOK_SECRET    "Signing secret" do endpoint, dado pelo Stripe ao criá-lo
 *   RESEND_API_KEY           a mesma já usada pelo app clássico
 *   RESEND_FROM              remetente verificado no Resend, ex.: "Treend <acesso@treend.com.br>"
 * Já existem no ambiente das functions:
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import Stripe from 'npm:stripe@17'
import { createClient } from 'npm:@supabase/supabase-js@2'

const SITE = 'https://novo.treend.com.br'
const LOGIN = `${SITE}/login`

const env = (k: string, required = true) => {
  const v = Deno.env.get(k)
  if (!v && required) throw new Error(`segredo ausente: ${k}`)
  return v ?? ''
}

const SUPABASE_URL = env('SUPABASE_URL')
const SERVICE_KEY = env('SUPABASE_SERVICE_ROLE_KEY')

const stripe = new Stripe(env('STRIPE_SECRET_KEY'), { apiVersion: '2025-02-24.acacia' })
const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })

/** Procura um usuário pelo e-mail na API de administração do Auth. */
async function findUserByEmail(email: string): Promise<{ id: string } | null> {
  const r = await fetch(
    `${SUPABASE_URL}/auth/v1/admin/users?filter=${encodeURIComponent(email)}&per_page=50`,
    { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } },
  )
  if (!r.ok) throw new Error(`busca de usuário falhou: ${r.status} ${await r.text()}`)
  const { users = [] } = await r.json()
  const hit = users.find((u: { email?: string }) => (u.email ?? '').toLowerCase() === email)
  return hit ? { id: hit.id } : null
}

/** Marca a assinatura no profiles, que é a regra de acesso que o app lê. */
async function setSubscription(userId: string, status: 'active' | 'expired', fullName?: string) {
  const row: Record<string, unknown> = { user_id: userId, subscription_status: status }
  if (status === 'active') row.trial_expires_at = null
  if (fullName) row.full_name = fullName
  const { error } = await admin.from('profiles').upsert(row, { onConflict: 'user_id' })
  if (error) throw new Error(`profiles upsert falhou: ${error.message}`)
}

/** Link para a pessoa definir a própria senha. Nada de senha em texto no e-mail. */
async function passwordLink(email: string, isNew: boolean): Promise<string> {
  const { data, error } = await admin.auth.admin.generateLink({
    type: isNew ? 'invite' : 'recovery',
    email,
    options: { redirectTo: LOGIN },
  })
  if (error) throw new Error(`generateLink falhou: ${error.message}`)
  const link = data?.properties?.action_link
  if (!link) throw new Error('generateLink não devolveu action_link')
  return link
}

const emailHtml = (name: string, link: string) => `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#fbfcff;font:400 16px/1.6 -apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;color:#0b1a33">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <p style="font:700 20px/1 system-ui;color:#385fe1;margin:0 0 28px">Treend</p>
    <h1 style="font-size:23px;line-height:1.3;margin:0 0 16px">Seu acesso à Treend está liberado${name ? `, ${name}` : ''}</h1>
    <p style="margin:0 0 16px">Recebemos o seu pagamento do Treend Pro. Defina a sua senha no botão abaixo e você entra na plataforma.</p>
    <p style="margin:0 0 24px">
      <a href="${link}" style="display:inline-block;background:#385fe1;color:#fff;text-decoration:none;font-weight:600;padding:13px 22px;border-radius:10px">Definir minha senha</a>
    </p>
    <p style="margin:0 0 16px;color:#33415c">O link vale por 24 horas. Depois disso, use "Esqueceu?" em <a href="${LOGIN}" style="color:#385fe1">${LOGIN}</a> para receber outro.</p>
    <p style="margin:0 0 16px;color:#33415c">A sua assinatura é de US$ 199 por mês, com garantia incondicional de 7 dias.</p>
    <p style="margin:28px 0 0;color:#6b7891;font-size:14px">Se você não reconhece esta compra, responda a este e-mail.</p>
  </div>
</body></html>`

async function sendAccessEmail(email: string, name: string, link: string) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('RESEND_FROM'),
      to: [email],
      subject: 'Seu acesso à Treend',
      html: emailHtml(name, link),
    }),
  })
  if (!r.ok) throw new Error(`Resend falhou: ${r.status} ${await r.text()}`)
}

/** Registra o evento antes de agir, para as retentativas do Stripe não duplicarem nada.
 *  Só recusa quando a entrega anterior deu certo: se falhou, a retentativa precisa poder
 *  rodar de novo — senão uma falha passageira no e-mail deixaria a venda sem acesso. */
async function claimEvent(id: string, type: string): Promise<boolean> {
  const { error } = await admin.from('stripe_events').insert({ id, type })
  if (!error) return true
  if (!(error.code === '23505' || /duplicate key/i.test(error.message))) {
    throw new Error(`stripe_events insert falhou: ${error.message}`)
  }
  const { data } = await admin.from('stripe_events').select('ok').eq('id', id).maybeSingle()
  return data?.ok !== true
}

async function markDone(id: string, ok: boolean, detail: string) {
  await admin.from('stripe_events').update({ ok, detail, handled_at: new Date().toISOString() }).eq('id', id)
}

/** E-mail e nome de uma checkout.session, nos vários lugares em que o Stripe os coloca. */
function identify(s: Stripe.Checkout.Session) {
  const email = (s.customer_details?.email || s.customer_email || '').trim().toLowerCase()
  const name = (s.customer_details?.name || '').trim()
  return { email, name }
}

async function emailOfCustomer(customer: string | Stripe.Customer | null): Promise<string> {
  if (!customer) return ''
  if (typeof customer !== 'string') return (customer.email ?? '').toLowerCase()
  const c = await stripe.customers.retrieve(customer)
  return !('deleted' in c) ? (c.email ?? '').toLowerCase() : ''
}

async function expireByEmail(email: string) {
  if (!email) return 'sem e-mail no evento'
  const user = await findUserByEmail(email)
  if (!user) return `nenhum usuário com ${email}`
  await setSubscription(user.id, 'expired')
  return `assinatura expirada para ${email}`
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 })

  const sig = req.headers.get('stripe-signature')
  if (!sig) return new Response('sem assinatura', { status: 400 })

  const raw = await req.text()
  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(raw, sig, env('STRIPE_WEBHOOK_SECRET'))
  } catch (e) {
    // Assinatura inválida: 400 para o Stripe não insistir.
    return new Response(`assinatura inválida: ${(e as Error).message}`, { status: 400 })
  }

  // Fora destes, devolve 200 sem fazer nada: o Stripe não precisa reenviar.
  const handled = ['checkout.session.completed', 'invoice.paid', 'invoice.payment_failed', 'customer.subscription.deleted']
  if (!handled.includes(event.type)) return new Response('ignorado', { status: 200 })

  if (!(await claimEvent(event.id, event.type))) {
    return new Response('já processado', { status: 200 })
  }

  try {
    let detail = ''

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.payment_status !== 'paid') {
        detail = `sessão ${session.id} sem pagamento confirmado (${session.payment_status})`
      } else {
        const { email, name } = identify(session)
        if (!email) throw new Error(`sessão ${session.id} sem e-mail`)
        const existing = await findUserByEmail(email)
        let userId = existing?.id
        if (!userId) {
          const { data, error } = await admin.auth.admin.createUser({
            email,
            email_confirm: true,
            user_metadata: { full_name: name || null, source: 'stripe' },
          })
          if (error) throw new Error(`createUser falhou: ${error.message}`)
          userId = data.user!.id
        }
        await setSubscription(userId!, 'active', name || undefined)
        await sendAccessEmail(email, name, await passwordLink(email, !existing))
        detail = `${existing ? 'usuário existente reativado' : 'usuário criado'} e e-mail enviado para ${email}`
      }
    }

    if (event.type === 'invoice.paid') {
      const inv = event.data.object as Stripe.Invoice
      const email = (inv.customer_email || '').toLowerCase() || (await emailOfCustomer(inv.customer))
      if (!email) {
        detail = 'fatura sem e-mail'
      } else {
        const user = await findUserByEmail(email)
        if (!user) {
          detail = `renovação de ${email}, mas nenhum usuário com esse e-mail`
        } else {
          await setSubscription(user.id, 'active')
          detail = `renovação confirmada para ${email}`
        }
      }
    }

    if (event.type === 'invoice.payment_failed') {
      const inv = event.data.object as Stripe.Invoice
      detail = await expireByEmail((inv.customer_email || '').toLowerCase() || (await emailOfCustomer(inv.customer)))
    }

    if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object as Stripe.Subscription
      detail = await expireByEmail(await emailOfCustomer(sub.customer))
    }

    await markDone(event.id, true, detail)
    return new Response(JSON.stringify({ ok: true, detail }), {
      status: 200, headers: { 'content-type': 'application/json' },
    })
  } catch (e) {
    const msg = (e as Error).message
    await markDone(event.id, false, msg)
    // 500 faz o Stripe reenviar. O evento fica marcado como falho, e a retentativa
    // encontra o registro e para — então corrija a causa e reenvie pelo painel do Stripe.
    return new Response(JSON.stringify({ ok: false, error: msg }), {
      status: 500, headers: { 'content-type': 'application/json' },
    })
  }
})
