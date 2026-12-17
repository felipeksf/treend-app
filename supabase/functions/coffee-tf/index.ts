/* RSI dos futuros de café nos 5 tempos de operação do Modo Café, sem custo de API.
 *
 * Entrada (POST JSON): { symbols: string[] }   ex.: ["ICEUS:KC1!", "ICEEUR:RC1!"]
 * Saída:               { data: { [symbol]: { h1?, h4?, d1?, w1?, m1? } }, atr: { [symbol]: { h1?, … } } }  (RSI 14, 0–100; ATR 14)
 *
 * O scanner do TradingView não devolve RSI intradiário de futuros de café, então esta função
 * busca os candles no feed público de gráficos do TradingView e calcula o RSI (Wilder, 14).
 * Mesma lógica de frequência do câmbio:
 *   h1 = Última hora    → candles de 1 min
 *   h4 = 1x ao dia      → candles de 5 min
 *   d1 = 1x na semana   → candles de 15 min
 *   w1 = 2x no mês      → candles de 30 min
 *   m1 = 1x ao mês      → candles de 60 min
 * Usada por src/lib/coffee.ts.
 */

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' } })

const TFS = [['h1', '1'], ['h4', '5'], ['d1', '15'], ['w1', '30'], ['m1', '60']] as const
const BARS = 300
const SYMBOL_RE = /^[A-Z0-9_]+:[A-Z0-9_!]+$/

function rsi(closes: number[], n = 14): number | null {
  if (closes.length <= n) return null
  let up = 0, dn = 0
  for (let i = 1; i <= n; i++) { const d = closes[i] - closes[i - 1]; if (d > 0) up += d; else dn -= d }
  up /= n; dn /= n
  for (let i = n + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1]
    up = (up * (n - 1) + Math.max(d, 0)) / n
    dn = (dn * (n - 1) + Math.max(-d, 0)) / n
  }
  if (dn === 0) return up === 0 ? 50 : 100
  return Math.round((100 - 100 / (1 + up / dn)) * 10) / 10
}

/** Average true range (Wilder, 14) from [high, low, close] bars. */
function atr(bars: number[][], n = 14): number | null {
  if (bars.length <= n) return null
  const tr = bars.slice(1).map((b, i) => Math.max(b[0] - b[1], Math.abs(b[0] - bars[i][2]), Math.abs(b[1] - bars[i][2])))
  let a = tr.slice(0, n).reduce((x, y) => x + y, 0) / n
  for (let i = n; i < tr.length; i++) a = (a * (n - 1) + tr[i]) / n
  return Number.isFinite(a) ? a : null
}

// Minimal WebSocket client over TLS: the edge runtime's WebSocket cannot send the Origin header the feed requires.
async function openSocket(host: string, path: string, origin: string) {
  const conn = await Deno.connectTls({ hostname: host, port: 443 })
  const enc = new TextEncoder(), dec = new TextDecoder()
  const key = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))))
  await conn.write(enc.encode(`GET ${path} HTTP/1.1\r\nHost: ${host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\nOrigin: ${origin}\r\nUser-Agent: Mozilla/5.0\r\n\r\n`))
  let buf = new Uint8Array(0)
  const append = (c: Uint8Array) => { const n = new Uint8Array(buf.length + c.length); n.set(buf); n.set(c, buf.length); buf = n }
  const chunk = new Uint8Array(65536)
  const pull = async () => { const n = await conn.read(chunk); if (n === null) throw new Error('closed'); append(chunk.subarray(0, n)) }
  for (;;) { const i = dec.decode(buf).indexOf('\r\n\r\n'); if (i >= 0) { const head = dec.decode(buf).slice(0, i); if (!head.includes(' 101')) throw new Error('handshake: ' + head.split('\r\n')[0]); buf = buf.slice(enc.encode(dec.decode(buf).slice(0, i + 4)).length); break } await pull() }
  const send = async (text: string) => {
    const data = enc.encode(text), mask = crypto.getRandomValues(new Uint8Array(4))
    const head = data.length < 126 ? [0x81, 0x80 | data.length] : data.length < 65536 ? [0x81, 0xfe, data.length >> 8, data.length & 255] : [0x81, 0xff, 0, 0, 0, 0, (data.length >>> 24) & 255, (data.length >> 16) & 255, (data.length >> 8) & 255, data.length & 255]
    const out = new Uint8Array(head.length + 4 + data.length); out.set(head); out.set(mask, head.length)
    for (let i = 0; i < data.length; i++) out[head.length + 4 + i] = data[i] ^ mask[i & 3]
    await conn.write(out)
  }
  let frag: Uint8Array[] = []
  const recv = async (): Promise<string> => {
    for (;;) {
      while (buf.length < 2) await pull()
      let len = buf[1] & 127, off = 2
      if (len === 126) { while (buf.length < 4) await pull(); len = (buf[2] << 8) | buf[3]; off = 4 }
      else if (len === 127) { while (buf.length < 10) await pull(); len = 0; for (let i = 2; i < 10; i++) len = len * 256 + buf[i]; off = 10 }
      while (buf.length < off + len) await pull()
      const fin = buf[0] & 0x80, op = buf[0] & 15, payload = buf.slice(off, off + len)
      buf = buf.slice(off + len)
      if (op === 8) throw new Error('closed')
      if (op === 1 || op === 0) { frag.push(payload); if (fin) { const total = frag.reduce((a, b) => a + b.length, 0), all = new Uint8Array(total); let o = 0; for (const f of frag) { all.set(f, o); o += f.length } frag = []; return dec.decode(all) } }
    }
  }
  return { send, recv, close: () => { try { conn.close() } catch { /* closed */ } } }
}

async function fetchCloses(symbols: string[]): Promise<Map<string, number[][]>> {
  const out = new Map<string, number[][]>()
  const jobs = symbols.flatMap((s, i) => TFS.map(([k, tf], j) => ({ id: `cs_${i}_${j}`, key: `${s}|${k}`, s, tf })))
  const ws = await openSocket('data.tradingview.com', '/socket.io/websocket', 'https://www.tradingview.com')
  const frame = (m: string, p: unknown[]) => { const s = JSON.stringify({ m, p }); return `~m~${s.length}~m~${s}` }
  let pending = jobs.length
  const deadline = Date.now() + 6_000
  const timer = setTimeout(() => ws.close(), 6_000)
  try {
    await ws.send(frame('set_auth_token', ['unauthorized_user_token']))
    for (const j of jobs) {
      await ws.send(frame('chart_create_session', [j.id, '']))
      await ws.send(frame('resolve_symbol', [j.id, 's', '=' + JSON.stringify({ symbol: j.s, adjustment: 'splits' })]))
      await ws.send(frame('create_series', [j.id, 'sds', 's1', 's', j.tf, BARS, '']))
    }
    while (pending > 0 && Date.now() < deadline) {
      const raw = await ws.recv()
      if (raw.includes('~h~')) { await ws.send(raw); continue }
      for (const part of raw.split(/~m~\d+~m~/)) {
        if (!part.startsWith('{')) continue
        let msg: { m?: string; p?: unknown[] }
        try { msg = JSON.parse(part) } catch { continue }
        const id = msg.p?.[0] as string | undefined
        const job = id ? jobs.find((j) => j.id === id) : undefined
        if (!job || out.has(job.key)) continue
        if (msg.m === 'timescale_update') {
          const bars = ((msg.p?.[1] as Record<string, { s?: { v: number[] }[] }>)?.sds?.s ?? [])
          out.set(job.key, bars.map((b) => [b.v[2], b.v[3], b.v[4]]).filter((v) => v.every(Number.isFinite))); pending--
        } else if (msg.m === 'symbol_error' || msg.m === 'series_error') { out.set(job.key, []); pending-- }
      }
    }
  } catch { /* timeout or closed: return what arrived */ }
  clearTimeout(timer); ws.close()
  return out
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  let symbols: string[] = []
  try { symbols = (await req.json())?.symbols ?? [] } catch { return json({ error: 'JSON inválido.' }, 400) }
  symbols = [...new Set(symbols.filter((s) => typeof s === 'string' && SYMBOL_RE.test(s)))].slice(0, 40)
  if (!symbols.length) return json({ error: 'Informe symbols.' }, 400)
  let closes: Map<string, number[][]>
  try { closes = await fetchCloses(symbols) } catch (e) { return json({ error: String(e) }, 502) }
  const data: Record<string, Record<string, number>> = {}
  const amp: Record<string, Record<string, number>> = {}
  for (const s of symbols) {
    const row: Record<string, number> = {}, ar: Record<string, number> = {}
    for (const [k] of TFS) {
      const bars = closes.get(`${s}|${k}`) ?? []
      const v = rsi(bars.map((b) => b[2])); if (v != null) row[k] = v
      const a = atr(bars); if (a != null) ar[k] = a
    }
    data[s] = row; amp[s] = ar
  }
  // data = RSI por janela (formato antigo, mantido); atr = amplitude média por janela, para as projeções.
  return json({ data, atr: amp })
})
