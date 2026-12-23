import { SUPABASE_URL, SUPABASE_KEY } from './supabase'
import type { Row } from './classes'
import { indexFromRsi } from './market'
import { isSpotRef, spotRsi } from './spotRef'

/* Coffee futures: every listed contract root, its continuous series and the open maturities. */

const KG_PER_LB = 0.45359237
const LB_PER_BAG = 60 / KG_PER_LB // 60 kg bag

type Unit = 'usc_lb' | 'usd_lb' | 'usd_t' | 'usd_bag' | 'brl_bag'
export type Root = { root: string; ex: string; exLabel: string; kind: 'Arábica' | 'Robusta' | 'Conilon'; place: string; months: string; unit: Unit }

export const ROOTS: Root[] = [
  { root: 'KC', ex: 'ICEUS', exLabel: 'ICE US', kind: 'Arábica', place: 'Nova York', months: 'HKNUZ', unit: 'usc_lb' },
  { root: 'RC', ex: 'ICEEUR', exLabel: 'ICE Europe', kind: 'Robusta', place: 'Londres', months: 'FHKNUX', unit: 'usd_t' },
  { root: 'ICF', ex: 'BMFBOVESPA', exLabel: 'B3', kind: 'Arábica', place: 'São Paulo', months: 'HKNUZ', unit: 'usd_bag' },
  { root: 'CNL', ex: 'BMFBOVESPA', exLabel: 'B3', kind: 'Conilon', place: 'Vitória', months: 'FHKNUX', unit: 'brl_bag' },
  { root: 'KT', ex: 'NYMEX', exLabel: 'NYMEX', kind: 'Arábica', place: 'Nova York', months: 'HKNUZ', unit: 'usd_lb' },
]

export const UNIT_LABEL: Record<Unit, string> = { usc_lb: 'US¢/lb', usd_lb: 'US$/lb', usd_t: 'US$/t', usd_bag: 'US$/saca', brl_bag: 'R$/saca' }
const CUR: Record<Unit, string> = { usc_lb: 'US¢', usd_lb: 'US$', usd_t: 'US$', usd_bag: 'US$', brl_bag: 'R$' }

/** Price of one 60 kg bag, in US$ and R$, so contracts quoted in different units can be compared. */
export function perBag(price: number | null, unit: Unit, usdbrl: number | null | undefined): { usd: number | null; brl: number | null } {
  if (price == null) return { usd: null, brl: null }
  if (unit === 'brl_bag') return { usd: usdbrl ? price / usdbrl : null, brl: price }
  const usd = unit === 'usc_lb' ? (price / 100) * LB_PER_BAG : unit === 'usd_lb' ? price * LB_PER_BAG : unit === 'usd_t' ? price * 0.06 : price
  return { usd, brl: usdbrl ? usd * usdbrl : null }
}

const MONTH_CODES = 'FGHJKMNQUVXZ'
const MONTH_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export type Contract = Row & { root: Root; maturity: { year: number; month: number; label: string } | null; volume: number | null; perf: { w: number | null; m: number | null; y: number | null }; hi52: number | null; lo52: number | null }

/** Candidate maturities from this month to ~2 years ahead. The scanner answers only for the ones that exist. */
export function maturities(now = new Date()): string[] {
  const from = now.getFullYear() * 12 + now.getMonth()
  return ROOTS.flatMap((r) => {
    const out: string[] = []
    for (let i = from; i <= from + 24; i++) {
      const code = MONTH_CODES[i % 12]
      if (r.months.includes(code)) out.push(`${r.ex}:${r.root}${code}${Math.floor(i / 12)}`)
    }
    return out
  })
}

export function parseSymbol(symbol: string): { root: Root; maturity: Contract['maturity'] } | null {
  const [ex, code = ''] = symbol.split(':')
  const root = ROOTS.find((r) => r.ex === ex && new RegExp(`^${r.root}(1!|[${MONTH_CODES}]\\d{4})$`).test(code))
  if (!root) return null
  const rest = code.slice(root.root.length)
  if (rest === '1!') return { root, maturity: null }
  const month = MONTH_CODES.indexOf(rest[0])
  const year = +rest.slice(1)
  return { root, maturity: { year, month, label: `${MONTH_PT[month]}/${String(year).slice(2)}` } }
}

const RSI_COLS = [['h1', 'RSI|1'], ['h4', 'RSI|5'], ['d1', 'RSI|15'], ['w1', 'RSI|30'], ['m1', 'RSI|60']] as const
const COLUMNS = ['logoid', 'close', 'change', 'volume', ...RSI_COLS.map((c) => c[1]), 'Perf.W', 'Perf.1M', 'Perf.Y', 'price_52_week_high', 'price_52_week_low']

async function scan(tickers: string[], signal?: AbortSignal): Promise<Contract[]> {
  const r = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=UTF-8' }, // "simple" CORS request, as in classes.ts
    body: JSON.stringify({ symbols: { tickers }, columns: COLUMNS, range: [0, tickers.length] }),
    signal,
  })
  if (!r.ok) throw new Error('Dados de mercado indisponíveis no momento.')
  const j: { data: { s: string; d: (string | number | null)[] }[] | null } = await r.json()
  return (j.data ?? []).flatMap(({ s, d }) => {
    const p = parseSymbol(s)
    if (!p) return []
    const n = (i: number) => (d[i] == null ? null : Number(d[i]))
    const code = s.split(':')[1].replace('1!', '')
    const change = n(2)
    return [{
      symbol: s, ...p,
      ticker: `${code} · ${p.root.exLabel}`,
      name: `Café ${p.root.kind.toLowerCase()} · ${p.root.place}${p.maturity ? ` · ${p.maturity.label}` : ''}`,
      alt: 'Coffee Café', logo: d[0] ? `https://s3-symbol-logo.tradingview.com/${d[0]}.svg` : null,
      sector: `Café · ${p.root.exLabel}`, category: null, cur: CUR[p.root.unit],
      price: n(1), change_pct: change == null ? null : Math.round(change * 100) / 100, value_traded: n(3), volume: n(3),
      // Only the timeframes the source provides — never a filler value.
      scores: RSI_COLS.flatMap(([frequency], i) => {
        const rsi = n(4 + i)
        return rsi == null ? [] : [{ frequency, rsi: Math.round(rsi * 10) / 10, heat_x: indexFromRsi(rsi) as number, heat_y: 55, change_pct: 0, volatility_pct: 0, momentum: 0 }]
      }),
      perf: { w: n(9), m: n(10), y: n(11) }, hi52: n(12), lo52: n(13),
    }]
  })
}

/** Same cadence logic as câmbio: Última hora = 1 min, 1x ao dia = 5 min, 1x na semana = 15 min,
 * 2x no mês = 30 min, 1x ao mês = 60 min. Computed server-side (supabase/functions/coffee-tf),
 * because the scanner has no intraday RSI for coffee futures. On failure, the cells stay empty. */
type TfCache = { at: number; data: Record<string, Record<string, number>>; empty: string[]; emptyAt: number }
const TF_KEY = 'treend-v2-coffee-tf'
const readTf = (): TfCache | null => { try { return JSON.parse(localStorage.getItem(TF_KEY) ?? 'null') } catch { return null } }
/** Única porta para o RSI intradiário de futuros: referência à vista para quem tem (spotRef), servidor para o resto.
 *  ok = false quando o servidor falhou, para não confundir falha com contrato sem negócios. */
async function fetchTf(symbols: string[]): Promise<{ data: Record<string, Record<string, number>>; ok: boolean }> {
  const server = symbols.filter((s) => !isSpotRef(s))
  const [spot, rest] = await Promise.all([
    spotRsi(symbols),
    !server.length ? { data: {}, ok: true } : fetch(`${SUPABASE_URL}/functions/v1/coffee-tf`, {
      method: 'POST', headers: { 'content-type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      body: JSON.stringify({ symbols: server }),
    }).then(async (r) => (r.ok ? { data: ((await r.json()).data ?? {}) as Record<string, Record<string, number>>, ok: true } : { data: {}, ok: false })).catch(() => ({ data: {}, ok: false })),
  ])
  return { data: { ...rest.data, ...spot }, ok: rest.ok }
}
const inflight = new Map<string, Promise<TfCache | null>>()

/** Asks the server for the 5 frequencies. Contracts that had no intraday trades are skipped for 30 min, so the
 * call does not wait on them; results are kept in localStorage so the screens open instantly next time. */
function refreshTf(symbols: string[]): Promise<TfCache | null> {
  const key = symbols.join(',')
  const running = inflight.get(key)
  if (running) return running
  const old = readTf()
  const skipEmpty = old && Date.now() - old.emptyAt < 30 * 60_000 ? new Set(old.empty) : new Set<string>()
  const ask = symbols.filter((s) => isSpotRef(s) || !skipEmpty.has(s)).slice(0, 40)
  if (!ask.length) return Promise.resolve(old)
  const p = fetchTf(ask).then(({ data, ok }) => {
    if (!ok && !Object.keys(data).length) return old
    const empty = ok ? ask.filter((s) => !isSpotRef(s) && (!data[s] || !Object.keys(data[s]).length)) : []
    const next: TfCache = {
      at: Date.now(), data: { ...(old?.data ?? {}), ...data },
      empty: skipEmpty.size ? [...skipEmpty, ...empty] : empty, emptyAt: skipEmpty.size ? old!.emptyAt : Date.now(),
    }
    try { localStorage.setItem(TF_KEY, JSON.stringify(next)) } catch { /* storage full */ }
    return next
  }).catch(() => old).finally(() => { inflight.delete(key) })
  inflight.set(key, p)
  return p
}

/** Same cadence logic as câmbio: Última hora = 1 min, 1x ao dia = 5 min, 1x na semana = 15 min,
 * 2x no mês = 30 min, 1x ao mês = 60 min. Computed server-side (supabase/functions/coffee-tf),
 * because the scanner has no intraday RSI for coffee futures. Uses the cached values right away and
 * refreshes in the background; only the very first visit waits for the server. */
async function withFrequencies(list: Contract[]) {
  const symbols = list.map((c) => c.symbol)
  let cache = readTf()
  if (!cache) cache = await refreshTf(symbols)
  else if (Date.now() - cache.at > 60_000) void refreshTf(symbols)
  for (const c of list) {
    const row = cache?.data[c.symbol] ?? {}
    c.scores = RSI_COLS.flatMap(([frequency]) => {
      const rsi = row[frequency]
      return rsi == null ? [] : [{ frequency, rsi, heat_x: indexFromRsi(rsi) as number, heat_y: 55, change_pct: 0, volatility_pct: 0, momentum: 0 }]
    })
  }
}

/** The four continuous series already on the platform plus, when the source has them, conilon and every open maturity. */
export async function scanCoffee(signal?: AbortSignal): Promise<Contract[]> {
  const cont = (r: Root) => `${r.ex}:${r.root}1!`
  const [main, extra] = await Promise.all([
    scan(ROOTS.filter((r) => r.root !== 'CNL').map(cont), signal),
    scan([...ROOTS.filter((r) => r.root === 'CNL').map(cont), ...maturities()], signal).catch(() => [] as Contract[]),
  ])
  const order = (c: Contract) => ROOTS.indexOf(c.root) * 1e6 + (c.maturity ? c.maturity.year * 12 + c.maturity.month : 0)
  const list = [...main, ...extra].filter((c) => c.price != null)
  await withFrequencies(list)
  return list.sort((a, b) => Number(!!a.maturity) - Number(!!b.maturity) || order(a) - order(b))
}

/** RSI per window for one coffee contract (analysis screen): cached value first, else asks the server. */
export async function coffeeTfFor(symbol: string): Promise<Record<string, number> | null> {
  const c = readTf()
  if (c?.data[symbol] && Object.keys(c.data[symbol]).length) { if (Date.now() - c.at > 60_000) void refreshTf([symbol]); return c.data[symbol] }
  return (await fetchTf([symbol])).data[symbol] ?? null
}

/** RSI fresco, sem passar pelo cache das telas: um radar não pode disparar com leitura antiga. Falha = sem leitura. */
export async function freshRsi(symbols: string[]): Promise<Record<string, Record<string, number>>> {
  const parts: string[][] = []
  for (let i = 0; i < symbols.length; i += 40) parts.push(symbols.slice(i, i + 40))
  const got = await Promise.all(parts.map(async (p) => (await fetchTf(p)).data))
  return Object.assign({}, ...got)
}

/** Server-side 1–60 min RSI for any futures symbols (used by Modo aço too): cached first, refreshed in background. */
export async function intradayRsi(symbols: string[]): Promise<Record<string, Record<string, number>>> {
  let cache = readTf()
  const skip = new Set(cache && Date.now() - cache.emptyAt < 30 * 60_000 ? cache.empty : [])
  const missing = symbols.filter((s) => (isSpotRef(s) ? !Object.keys(cache?.data[s] ?? {}).length : !cache?.data[s] && !skip.has(s)))
  if (!cache || missing.length) cache = (await refreshTf(symbols)) ?? cache
  else if (Date.now() - cache.at > 60_000) void refreshTf(symbols)
  return cache?.data ?? {}
}
