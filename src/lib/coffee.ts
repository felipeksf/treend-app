import type { Row } from './classes'
import { indexFromRsi } from './market'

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

const RSI_COLS = [['h1', 'RSI|60'], ['h4', 'RSI|240'], ['d1', 'RSI'], ['w1', 'RSI|1W'], ['m1', 'RSI|1M']] as const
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

/** The four continuous series already on the platform plus, when the source has them, conilon and every open maturity. */
export async function scanCoffee(signal?: AbortSignal): Promise<Contract[]> {
  const cont = (r: Root) => `${r.ex}:${r.root}1!`
  const [main, extra] = await Promise.all([
    scan(ROOTS.filter((r) => r.root !== 'CNL').map(cont), signal),
    scan([...ROOTS.filter((r) => r.root === 'CNL').map(cont), ...maturities()], signal).catch(() => [] as Contract[]),
  ])
  const order = (c: Contract) => ROOTS.indexOf(c.root) * 1e6 + (c.maturity ? c.maturity.year * 12 + c.maturity.month : 0)
  return [...main, ...extra].filter((c) => c.price != null)
    .sort((a, b) => Number(!!a.maturity) - Number(!!b.maturity) || order(a) - order(b))
}
