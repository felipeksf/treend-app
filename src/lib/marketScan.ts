import type { Row } from './classes'
import { indexFromRsi } from './market'
import { intradayRsi } from './coffee'
import { marketByKey, type MarketGroup, type MarketItem } from './marketModesData'

/* Scan dos modos de mercado: mesmo cálculo do Modo aço (índice nas janelas de 1, 5, 15, 30 e 60 min;
 * futuros pela função intraday do servidor). Ativo sem as 5 janelas nunca aparece. */

export type MarketRow = Row & { group: MarketGroup; note: string; perf: { w: number | null; m: number | null; y: number | null } }

const RSI_COLS = [['h1', 'RSI|1'], ['h4', 'RSI|5'], ['d1', 'RSI|15'], ['w1', 'RSI|30'], ['m1', 'RSI|60']] as const
const COLUMNS = ['logoid', 'close', 'change', 'description', 'currency', ...RSI_COLS.map((c) => c[1]), 'Perf.W', 'Perf.1M', 'Perf.Y', 'base_currency_logoid']
const score = (frequency: string, rsi: number) => ({ frequency, rsi: Math.round(rsi * 10) / 10, heat_x: indexFromRsi(rsi) as number, heat_y: 55, change_pct: 0, volatility_pct: 0, momentum: 0 })

export async function scanItems(items: MarketItem[], label: string, signal?: AbortSignal): Promise<MarketRow[]> {
  const uniq = items.filter((it, i) => items.findIndex((x) => x[0] === it[0]) === i)
  const r = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, signal,
    body: JSON.stringify({ symbols: { tickers: uniq.map((i) => i[0]) }, columns: COLUMNS, range: [0, uniq.length] }),
  })
  if (!r.ok) throw new Error('Dados de mercado indisponíveis no momento.')
  const j: { data: { s: string; d: (string | number | null)[] }[] | null } = await r.json()
  const by = new Map((j.data ?? []).map((x) => [x.s, x.d]))
  const futures = uniq.filter((i) => i[0].endsWith('1!')).map((i) => i[0])
  const tf = futures.length ? await intradayRsi(futures).catch(() => ({} as Record<string, Record<string, number>>)) : {}
  return uniq.flatMap(([s, g, note, nm]) => {
    const d = by.get(s)
    if (!d || d[1] == null) return []
    const n = (i: number) => (d[i] == null ? null : Number(d[i]))
    const fut = s.endsWith('1!')
    const scores = RSI_COLS.flatMap(([f], i) => {
      const v = fut ? tf[s]?.[f] ?? null : n(5 + i)
      return v == null ? [] : [score(f, v)]
    })
    if (scores.length < RSI_COLS.length) return []
    const code = s.split(':')[1].replace('1!', '')
    const change = n(2)
    const logo = d[0] || d[13]
    return [{
      symbol: s, ticker: g === 'fx' && /^[A-Z]{6}$/.test(code) ? code.replace(/^(...)(...)$/, '$1/$2') : code, name: nm ?? String(d[3] ?? code),
      logo: logo ? `https://s3-symbol-logo.tradingview.com/${logo}.svg` : null,
      sector: `${label} · ${note}`, category: null, cur: d[4] ? String(d[4]) : null,
      price: n(1), change_pct: change == null ? null : Math.round(change * 100) / 100, value_traded: null,
      scores, group: g, note, perf: { w: n(10), m: n(11), y: n(12) },
    } as MarketRow]
  })
}

export async function scanMarket(key: string, signal?: AbortSignal): Promise<MarketRow[]> {
  const m = marketByKey(key)
  if (!m) return []
  return scanItems(m.items, m.short, signal)
}
