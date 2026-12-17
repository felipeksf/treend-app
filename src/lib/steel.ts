import type { Row } from './classes'
import { indexFromRsi } from './market'
import { intradayRsi } from './coffee'

/* Modo aço — metalurgia e siderurgia. Assets that move the buying and selling power of steel players:
 * matérias-primas (minério, sucata, carvão), o próprio aço (bobina a quente), metais não ferrosos,
 * siderúrgicas e mineradoras no Brasil e no mundo, ETFs do setor e as moedas dos países que produzem
 * e compram aço. Only assets with all 5 windows scored are ever shown. */

export type SteelGroup = 'fut' | 'mp' | 'metais' | 'br' | 'global' | 'etf' | 'fx'
export const STEEL_GROUPS: { key: SteelGroup; label: string; hint: string }[] = [
  { key: 'fut', label: 'Dólar e juros futuros (B3)', hint: 'Dólar futuro define a paridade de importação do aço e o custo de insumos importados (carvão, ligas). DI futuro antecipa o ritmo da construção civil e da indústria automotiva.' },
  { key: 'mp', label: 'Matérias-primas e aço', hint: 'Minério de ferro, bobina a quente, sucata e carvão: definem o custo e o preço do aço.' },
  { key: 'metais', label: 'Metais não ferrosos', hint: 'Cobre, alumínio e platina: insumos e substitutos na metalurgia.' },
  { key: 'br', label: 'Siderurgia e mineração Brasil', hint: 'Siderúrgicas, mineradoras e metalúrgicas listadas na B3.' },
  { key: 'global', label: 'Siderúrgicas globais', hint: 'Grandes produtoras e mineradoras nos EUA, Europa e Ásia.' },
  { key: 'etf', label: 'ETFs do setor', hint: 'Cestas de siderurgia e mineração.' },
  { key: 'fx', label: 'Câmbio do aço', hint: 'Moedas de quem produz e compra aço e minério: definem a competitividade de exportadores e o custo de importadores.' },
]

const ITEMS: { s: string; g: SteelGroup; note: string; name?: string }[] = [
  { s: 'BMFBOVESPA:WDO1!', g: 'fut', note: 'Mini dólar: paridade de importação do aço', name: 'Dólar futuro mini (WDO)' },
  { s: 'BMFBOVESPA:DOL1!', g: 'fut', note: 'Dólar cheio: custo de carvão e ligas importados', name: 'Dólar futuro (DOL)' },
  { s: 'BMFBOVESPA:DI11!', g: 'fut', note: 'Juros: ritmo da construção civil e das montadoras', name: 'Juros futuros (DI1)' },
  { s: 'SGX:FEF1!', g: 'mp', note: 'Minério de ferro 62% (SGX)', name: 'Minério de ferro' },
  { s: 'COMEX:TIO1!', g: 'mp', note: 'Minério de ferro CFR China', name: 'Minério de ferro (Platts)' },
  { s: 'COMEX:HRC1!', g: 'mp', note: 'Bobina a quente EUA', name: 'Aço bobina a quente (HRC)' },
  { s: 'LME:SC1!', g: 'mp', note: 'Sucata de aço CFR Turquia', name: 'Sucata de aço' },
  { s: 'ICEEUR:ATW1!', g: 'mp', note: 'Carvão Roterdã (energia e coque)', name: 'Carvão API2' },
  { s: 'SHFE:RB1!', g: 'mp', note: 'Vergalhão Xangai', name: 'Vergalhão (China)' },
  { s: 'SHFE:HC1!', g: 'mp', note: 'Bobina a quente Xangai', name: 'Bobina a quente (China)' },
  { s: 'COMEX:HG1!', g: 'metais', note: 'Cobre COMEX', name: 'Cobre' },
  { s: 'COMEX:ALI1!', g: 'metais', note: 'Alumínio COMEX', name: 'Alumínio' },
  { s: 'NYMEX:PL1!', g: 'metais', note: 'Platina NYMEX', name: 'Platina' },
  { s: 'BMFBOVESPA:GGBR4', g: 'br', note: 'Gerdau' }, { s: 'BMFBOVESPA:GOAU4', g: 'br', note: 'Metalúrgica Gerdau' },
  { s: 'BMFBOVESPA:CSNA3', g: 'br', note: 'CSN' }, { s: 'BMFBOVESPA:USIM5', g: 'br', note: 'Usiminas' },
  { s: 'BMFBOVESPA:VALE3', g: 'br', note: 'Vale, minério de ferro' }, { s: 'BMFBOVESPA:CMIN3', g: 'br', note: 'CSN Mineração' },
  { s: 'BMFBOVESPA:BRAP4', g: 'br', note: 'Bradespar (Vale)' }, { s: 'BMFBOVESPA:FESA4', g: 'br', note: 'Ferbasa, ferroligas' },
  { s: 'BMFBOVESPA:TUPY3', g: 'br', note: 'Tupy, fundição' }, { s: 'BMFBOVESPA:CBAV3', g: 'br', note: 'CBA, alumínio' },
  { s: 'NYSE:NUE', g: 'global', note: 'Nucor (EUA)' }, { s: 'NASDAQ:STLD', g: 'global', note: 'Steel Dynamics (EUA)' },
  { s: 'NYSE:CLF', g: 'global', note: 'Cleveland-Cliffs (EUA)' }, { s: 'NYSE:CMC', g: 'global', note: 'Commercial Metals (EUA)' },
  { s: 'NYSE:RS', g: 'global', note: 'Reliance, distribuição (EUA)' }, { s: 'NYSE:MT', g: 'global', note: 'ArcelorMittal (Europa)' },
  { s: 'NYSE:TX', g: 'global', note: 'Ternium (América Latina)' }, { s: 'NYSE:PKX', g: 'global', note: 'POSCO (Coreia)' },
  { s: 'TSE:5401', g: 'global', note: 'Nippon Steel (Japão)' }, { s: 'TSE:5411', g: 'global', note: 'JFE (Japão)' },
  { s: 'NSE:TATASTEEL', g: 'global', note: 'Tata Steel (Índia)' }, { s: 'NSE:JSWSTEEL', g: 'global', note: 'JSW Steel (Índia)' },
  { s: 'NYSE:FCX', g: 'global', note: 'Freeport-McMoRan, cobre (EUA)' }, { s: 'NYSE:RIO', g: 'global', note: 'Rio Tinto, minério' }, { s: 'NYSE:BHP', g: 'global', note: 'BHP, minério' },
  { s: 'NYSE:GGB', g: 'global', note: 'Gerdau ADR' }, { s: 'NYSE:SID', g: 'global', note: 'CSN ADR' }, { s: 'NYSE:VALE', g: 'global', note: 'Vale ADR' },
  { s: 'AMEX:SLX', g: 'etf', note: 'VanEck Steel' }, { s: 'AMEX:XME', g: 'etf', note: 'Metals & Mining' },
  { s: 'FX_IDC:USDBRL', g: 'fx', note: 'Dólar/real: receita do exportador e custo do importador', name: 'Dólar / Real' },
  { s: 'FX_IDC:USDCNY', g: 'fx', note: 'China: maior produtor e comprador de minério', name: 'Dólar / Yuan' },
  { s: 'FX_IDC:AUDUSD', g: 'fx', note: 'Austrália: maior exportador de minério', name: 'Dólar australiano' },
  { s: 'FX_IDC:USDJPY', g: 'fx', note: 'Japão: siderurgia exportadora', name: 'Dólar / Iene' },
  { s: 'FX_IDC:USDKRW', g: 'fx', note: 'Coreia: siderurgia exportadora', name: 'Dólar / Won' },
  { s: 'FX_IDC:USDINR', g: 'fx', note: 'Índia: 2º maior produtor de aço', name: 'Dólar / Rúpia' },
  { s: 'FX_IDC:EURUSD', g: 'fx', note: 'Europa: aço e sobretaxas (CBAM)', name: 'Euro / Dólar' },
  { s: 'FX_IDC:USDMXN', g: 'fx', note: 'México: aço na América do Norte', name: 'Dólar / Peso mexicano' },
  { s: 'FX_IDC:USDCLP', g: 'fx', note: 'Chile: cobre', name: 'Dólar / Peso chileno' },
  { s: 'TVC:DXY', g: 'fx', note: 'Força global do dólar (metais caem quando sobe)', name: 'Índice dólar (DXY)' },
]

export type SteelRow = Row & { group: SteelGroup; note: string; perf: { w: number | null; m: number | null; y: number | null } }

const RSI_COLS = [['h1', 'RSI|1'], ['h4', 'RSI|5'], ['d1', 'RSI|15'], ['w1', 'RSI|30'], ['m1', 'RSI|60']] as const
const COLUMNS = ['logoid', 'close', 'change', 'description', 'currency', ...RSI_COLS.map((c) => c[1]), 'Perf.W', 'Perf.1M', 'Perf.Y', 'base_currency_logoid']

const score = (frequency: string, rsi: number) => ({ frequency, rsi: Math.round(rsi * 10) / 10, heat_x: indexFromRsi(rsi) as number, heat_y: 55, change_pct: 0, volatility_pct: 0, momentum: 0 })

/** Every steel-mode asset with all 5 windows (futures come from the server-side intraday calculation). */
export async function scanSteel(signal?: AbortSignal): Promise<SteelRow[]> {
  const r = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, signal,
    body: JSON.stringify({ symbols: { tickers: ITEMS.map((i) => i.s) }, columns: COLUMNS, range: [0, ITEMS.length] }),
  })
  if (!r.ok) throw new Error('Dados de mercado indisponíveis no momento.')
  const j: { data: { s: string; d: (string | number | null)[] }[] | null } = await r.json()
  const by = new Map((j.data ?? []).map((x) => [x.s, x.d]))
  const futures = ITEMS.filter((i) => i.s.endsWith('1!')).map((i) => i.s)
  const tf = await intradayRsi(futures).catch(() => ({} as Record<string, Record<string, number>>))
  return ITEMS.flatMap((it) => {
    const d = by.get(it.s)
    if (!d || d[1] == null) return []
    const n = (i: number) => (d[i] == null ? null : Number(d[i]))
    const fut = it.s.endsWith('1!')
    const scores = RSI_COLS.flatMap(([f], i) => {
      const v = fut ? tf[it.s]?.[f] ?? null : n(5 + i)
      return v == null ? [] : [score(f, v)]
    })
    if (scores.length < RSI_COLS.length) return [] // never show an asset with missing windows
    const code = it.s.split(':')[1].replace('1!', '')
    const change = n(2)
    const logo = d[0] || d[13]
    return [{
      symbol: it.s, ticker: it.g === 'fx' ? code.replace(/^(...)(...)$/, '$1/$2') : code, name: it.name ?? String(d[3] ?? code),
      logo: logo ? `https://s3-symbol-logo.tradingview.com/${logo}.svg` : null,
      sector: `Aço · ${it.note}`, category: null, cur: d[4] ? String(d[4]) : null,
      price: n(1), change_pct: change == null ? null : Math.round(change * 100) / 100, value_traded: null,
      scores, group: it.g, note: it.note, perf: { w: n(10), m: n(11), y: n(12) },
    } as SteelRow]
  })
}
