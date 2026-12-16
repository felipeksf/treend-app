# stripe-webhook — acesso automático depois da compra

Antes disto, uma venda do checkout de US$ 199/mês só virava acesso quando alguém abria o
Admin, criava o usuário na mão, copiava a senha temporária e mandava o e-mail. Se ninguém
percebesse a venda, o cliente pagava e não entrava. Esta function faz esses passos sozinha.

## O que ela faz

| Evento do Stripe | Ação |
|---|---|
| `checkout.session.completed` | cria o usuário se não existir, marca `profiles.subscription_status = 'active'` e envia por Resend um link para a pessoa definir a senha |
| `invoice.paid` | renovação: mantém a assinatura ativa |
| `invoice.payment_failed` | marca como `expired` |
| `customer.subscription.deleted` | marca como `expired` |

Não envia senha em texto: manda um link de definição de senha gerado pelo Supabase, válido
por 24 horas. Cada `event.id` é registrado em `stripe_events` antes de agir, então as
retentativas do Stripe não criam usuário duas vezes nem reenviam e-mail — mas uma entrega
que **falhou** pode ser reprocessada, para que uma falha passageira não custe a venda.

## Antes de publicar: três coisas a confirmar

Estes pontos não pude verificar daqui, porque o conector do Supabase desta sessão é de outra
conta. Confirme cada um ou a function vai falhar na primeira venda:

1. **A tabela `profiles` aceita `upsert` por `user_id`.** A function grava
   `user_id`, `subscription_status`, `trial_expires_at` e `full_name`. Se houver coluna
   obrigatória além dessas, o upsert falha — nesse caso me diga quais são.
2. **Existe gatilho de cadastro criando a linha em `profiles`?** Se existir, o upsert só
   atualiza, o que é o esperado. Se não existir, o upsert cria, o que também funciona.
3. **O remetente do Resend.** Use o mesmo domínio verificado que o app clássico já usa.

## Publicar

```bash
cd treend-app-v2
supabase link --project-ref mztkmlufajogxjltllhs
supabase db push                                    # cria a tabela stripe_events
supabase secrets set STRIPE_SECRET_KEY=sk_live_...
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_... # vem do passo seguinte
supabase secrets set RESEND_FROM="Treend <acesso@treend.com.br>"
supabase functions deploy stripe-webhook --no-verify-jwt
```

`--no-verify-jwt` é obrigatório: quem chama é o Stripe, que não tem token do Supabase. A
autenticação da chamada é a assinatura `stripe-signature`, que a function verifica.

`RESEND_API_KEY`, `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` já devem existir no projeto.
Confira com `supabase secrets list`.

## Configurar no Stripe

Dashboard → Developers → Webhooks → **Add endpoint**:

- URL: `https://mztkmlufajogxjltllhs.supabase.co/functions/v1/stripe-webhook`
- Eventos: `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`,
  `customer.subscription.deleted`
- Copie o **Signing secret** (`whsec_...`) para `STRIPE_WEBHOOK_SECRET` e publique a
  function de novo.

## Testar sem cobrar ninguém

No painel do Stripe, no endpoint criado, use **Send test webhook** com
`checkout.session.completed`. Depois confira:

```sql
select id, type, ok, detail, handled_at
from stripe_events order by received_at desc limit 10;
```

`ok = true` e um `detail` dizendo que o e-mail foi enviado significa que a cadeia inteira
funciona. O evento de teste do Stripe costuma vir sem e-mail de cliente; nesse caso o
`detail` dirá "sem e-mail", o que também é um resultado válido — prova que a assinatura foi
verificada e a function rodou.

O teste real é uma compra em **modo de teste** do Stripe, com um cartão de teste, usando as
chaves de teste nos segredos. Aí o e-mail chega de verdade.

## Quando algo der errado

`stripe_events` guarda o motivo em `detail`. O Stripe reentrega eventos que respondem 500,
e o painel dele permite reenviar um evento à mão. Logs da function:

```bash
supabase functions logs stripe-webhook
```
