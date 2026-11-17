/* Resumo de uma notícia (botão "Resumo com IA" e briefing do feed) — sem custo de API.
 *
 * Entrada (POST JSON): { title: string, link?: string, locale?: string }
 * Saída:               { summary: string }   ou   { error: string } com status 4xx/5xx
 *
 * Usada por src/components/SummarySheet.tsx e src/components/NewsFeed.tsx.
 *
 * Resumo extrativo, sem modelo de IA pago: baixa a página da notícia, pega a descrição
 * que o próprio site publica (og:description / description) e as primeiras frases do
 * texto, e monta 3 a 5 frases. Não precisa de chave nem de segredo.
 */

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const ACC: Record<string, string> = { acute: '́', grave: '̀', circ: '̂', tilde: '̃', uml: '̈', cedil: '̧' }
const NAMED: Record<string, string> = { ordf: 'ª', ordm: 'º', deg: '°', laquo: '«', raquo: '»', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', euro: '€', middot: '·' }
const decode = (s: string) =>
  s.replace(/&([a-zA-Z])(acute|grave|circ|tilde|uml|cedil);/g, (_, l, a) => (l + ACC[a]).normalize('NFC'))
    .replace(/&([a-z]+);/g, (m, n) => NAMED[n] ?? m)
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))

const strip = (s: string) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

function meta(html: string, name: string): string {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${name}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${name}["']`,
    'i',
  )
  const m = html.match(re)
  return m ? strip(m[1] ?? m[2] ?? '') : ''
}

// Parágrafos do corpo da notícia, ignorando menus, rodapés, anúncios e textos curtos.
function paragraphs(html: string): string[] {
  const clean = html.replace(/<(script|style|noscript|svg|nav|footer|header|aside|form|figure)[\s\S]*?<\/\1>/gi, ' ')
  const scope = clean.match(/<article[\s\S]*?<\/article>/i)?.[0] ?? clean
  const out: string[] = []
  for (const m of scope.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const t = strip(m[1])
    if (t.length < 60) continue
    if (/cookie|assine|newsletter|inscreva|leia (também|mais)|publicidade|todos os direitos|subscribe|sign up/i.test(t)) continue
    out.push(t)
    if (out.length >= 6) break
  }
  return out
}

// Corta só em ". " seguido de maiúscula/aspas/número de início, para não partir "6.835,20" ou "R$ 1.2 bi".
const sentences = (t: string) => t.split(/(?<=[.!?…])\s+(?=["“(\p{Lu}\d])/u).map((s) => s.trim()).filter(Boolean)

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim()

function summarize(title: string, html: string): string {
  const desc = meta(html, 'og:description') || meta(html, 'description') || meta(html, 'twitter:description')
  const picked: string[] = []
  const t = norm(title)
  const seen = new Set<string>()
  const add = (s: string) => {
    const k = norm(s)
    if (k.length < 25 || k === t || (t.length >= 25 && t.includes(k))) return
    if ([...seen].some((x) => x.includes(k) || k.includes(x))) return
    seen.add(k)
    picked.push(/[.!?…]$/.test(s) ? s : s + '.')
  }
  for (const s of sentences(desc)) add(s)
  for (const p of paragraphs(html)) {
    for (const s of sentences(p)) {
      if (picked.length >= 4) break
      add(s)
    }
    if (picked.length >= 4) break
  }
  let out = picked.join(' ')
  if (out.length > 700) out = out.slice(0, 700).replace(/\s+\S*$/, '') + '…'
  return out
}

async function fetchHtml(link: string): Promise<string> {
  try {
    const url = new URL(link)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return ''
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) return ''
    return (await r.text()).slice(0, 800_000)
  } catch {
    return ''
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  let title = '', link = ''
  try {
    const b = await req.json()
    title = String(b?.title ?? '').trim().slice(0, 500)
    link = String(b?.link ?? '').trim()
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }
  if (!title) return json({ error: 'title is required' }, 400)

  const html = link ? await fetchHtml(link) : ''
  const summary = html ? summarize(title, html) : ''
  if (!summary) console.error('summarize-news: sem texto extraído de', link || '(sem link)')
  // Sem texto aproveitável: devolve vazio e o app mostra a mensagem de indisponível.
  return json({ summary })
})
