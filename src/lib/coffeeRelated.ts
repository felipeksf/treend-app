import type { Row } from './classes'
import { indexFromRsi } from './market'

/* Modo café: assets that move with (or are moved by) the coffee market — ETFs, producers, roasters, currencies of the
   producing countries and freight. Only symbols the market-data source answers for are listed. */

export type RelatedGroup = { key: string; label: string; hint: string; items: { s: string; note: string }[] }

export const RELATED: RelatedGroup[] = [
  {
    key: 'etf', label: 'ETFs e índices', hint: 'Fundos listados que seguem o café ou cestas agrícolas com café na carteira.',
    items: [
      { s: 'LSE:COFF', note: 'Segue o café arábica' },
      { s: 'LSE:3CFL', note: 'Café 3x alavancado (compra)' },
      { s: 'AMEX:DBA', note: 'Cesta agrícola com café' },
      { s: 'AMEX:GSG', note: 'Índice S&P GSCI de commodities' },
      { s: 'AMEX:BCI', note: 'Índice Bloomberg de commodities' },
      { s: 'AMEX:CMDY', note: 'Índice Bloomberg com rolagem otimizada' },
    ],
  },
  {
    key: 'prod', label: 'Produtores e tradings', hint: 'Empresas que plantam, compram e exportam café: o preço da saca pesa na receita delas.',
    items: [
      { s: 'SGX:VC2', note: 'Trading global de café' },
      { s: 'NASDAQ:JVA', note: 'Importadora e torrefadora' },
      { s: 'NSE:CCL', note: 'Exportadora de café solúvel' },
      { s: 'NSE:COFFEEDAY', note: 'Plantações e cafeterias' },
      { s: 'NSE:TATACONSUM', note: 'Dona da Tata Coffee' },
      { s: 'BMFBOVESPA:AGRO3', note: 'Terras agrícolas no Brasil' },
      { s: 'BMFBOVESPA:SLCE3', note: 'Produtora agrícola no Brasil' },
    ],
  },
  {
    key: 'roast', label: 'Torrefadoras e varejo', hint: 'Quem compra o grão: café caro aperta a margem dessas empresas.',
    items: [
      { s: 'SIX:NESN', note: 'Nescafé e Nespresso' },
      { s: 'NASDAQ:KDP', note: 'Cápsulas Keurig' },
      { s: 'NYSE:SJM', note: 'Folgers e Dunkin’ no varejo' },
      { s: 'NASDAQ:SBUX', note: 'Starbucks' },
      { s: 'NYSE:BROS', note: 'Dutch Bros' },
      { s: 'NYSE:QSR', note: 'Tim Hortons' },
      { s: 'NYSE:BRCC', note: 'Black Rifle Coffee' },
      { s: 'OTC:LKNCY', note: 'Luckin Coffee' },
      { s: 'TSE:2593', note: 'Ito En' },
      { s: 'BMFBOVESPA:MDIA3', note: 'Alimentos no Brasil' },
      { s: 'BMFBOVESPA:CAML3', note: 'Alimentos no Brasil (Café União)' },
    ],
  },
  {
    key: 'fx', label: 'Câmbio', hint: 'Moedas dos países produtores e o dólar: real fraco tende a aumentar a oferta brasileira em dólar.',
    items: [
      { s: 'FX_IDC:USDBRL', note: 'Brasil' },
      { s: 'BMFBOVESPA:WDO1!', note: 'Minidólar futuro (B3)' },
      { s: 'FX_IDC:USDCOP', note: 'Colômbia' },
      { s: 'FX_IDC:USDVND', note: 'Vietnã' },
      { s: 'FX_IDC:USDHNL', note: 'Honduras' },
      { s: 'FX_IDC:USDETB', note: 'Etiópia' },
      { s: 'FX_IDC:USDUGX', note: 'Uganda' },
      { s: 'FX_IDC:USDIDR', note: 'Indonésia' },
      { s: 'FX_IDC:USDPEN', note: 'Peru' },
      { s: 'FX_IDC:USDGTQ', note: 'Guatemala' },
      { s: 'FX_IDC:EURUSD', note: 'Euro (Europa importadora)' },
      { s: 'FX_IDC:USDJPY', note: 'Iene (Japão importador)' },
      { s: 'TVC:DXY', note: 'Índice do dólar' },
    ],
  },
  {
    key: 'ship', label: 'Frete', hint: 'Transporte marítimo: o custo do contêiner entra no preço do café exportado.',
    items: [
      { s: 'NYSE:ZIM', note: 'ZIM Shipping' },
      { s: 'OMXCOP:MAERSK_B', note: 'A.P. Moller-Maersk' },
      { s: 'XETR:HLAG', note: 'Hapag-Lloyd' },
    ],
  },
]

export type Related = Row & { group: string; note: string; perf: { w: number | null; m: number | null; y: number | null } }

// Same cadence logic as câmbio: Última hora 1 min, 1x ao dia 5 min, 1x na semana 15 min, 2x no mês 30 min, 1x ao mês 60 min.
const RSI_COLS = [['h1', 'RSI|1'], ['h4', 'RSI|5'], ['d1', 'RSI|15'], ['w1', 'RSI|30'], ['m1', 'RSI|60']] as const
const COLUMNS = ['logoid', 'close', 'change', 'description', 'currency', ...RSI_COLS.map((c) => c[1]), 'Perf.W', 'Perf.1M', 'Perf.Y']

export async function scanRelated(signal?: AbortSignal): Promise<Related[]> {
  const all = RELATED.flatMap((g) => g.items.map((i) => ({ ...i, group: g.key })))
  const r = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ symbols: { tickers: all.map((i) => i.s) }, columns: COLUMNS, range: [0, all.length] }),
    signal,
  })
  if (!r.ok) throw new Error('Dados de mercado indisponíveis no momento.')
  const j: { data: { s: string; d: (string | number | null)[] }[] | null } = await r.json()
  const bySym = new Map((j.data ?? []).map((x) => [x.s, x.d]))
  return all.flatMap((it) => {
    const d = bySym.get(it.s)
    if (!d || d[1] == null) return []
    const n = (i: number) => (d[i] == null ? null : Number(d[i]))
    const change = n(2)
    const code = it.s.split(':')[1].replace('1!', '').replace('_', '-')
    return [{
      symbol: it.s, ticker: code, name: String(d[3] ?? code), group: it.group, note: it.note,
      logo: d[0] ? `https://s3-symbol-logo.tradingview.com/${d[0]}.svg` : null,
      sector: `Café · ${it.note}`, category: null, cur: d[4] ? String(d[4]) : null,
      price: n(1), change_pct: change == null ? null : Math.round(change * 100) / 100, value_traded: null,
      scores: RSI_COLS.flatMap(([frequency], i) => {
        const rsi = n(5 + i)
        return rsi == null ? [] : [{ frequency, rsi: Math.round(rsi * 10) / 10, heat_x: indexFromRsi(rsi) as number, heat_y: 55, change_pct: 0, volatility_pct: 0, momentum: 0 }]
      }),
      perf: { w: n(10), m: n(11), y: n(12) },
    }]
  }).filter((r) => r.scores.length === RSI_COLS.length) // never list an asset with missing windows
}
