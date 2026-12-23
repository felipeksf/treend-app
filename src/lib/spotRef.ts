/* Referência à vista: as bolsas do grupo CME (COMEX, NYMEX, CBOT) não liberam velas intradiárias sem licença,
 * então estes futuros ficariam sem índice. O RSI vem do mercado à vista (ou CFD) do mesmo ativo; o preço
 * exibido continua sendo o do contrato. Conferido em 23/12/2026 contra o futuro, vela a vela (5 a 60 min):
 * diferença mediana do índice de até 3,6 pontos e nenhum caso de lado oposto.
 * Gás natural fica de fora de propósito: a referência diverge do contrato (RSI 58 contra 34). */
export const SPOT_REF: Record<string, string> = {
  'COMEX:GC1!': 'TVC:GOLD', 'COMEX:SI1!': 'TVC:SILVER', 'COMEX:HG1!': 'OANDA:XCUUSD',
  'NYMEX:PL1!': 'TVC:PLATINUM', 'NYMEX:PA1!': 'TVC:PALLADIUM', 'NYMEX:CL1!': 'TVC:USOIL',
  'CBOT:ZC1!': 'OANDA:CORNUSD', 'CBOT:ZS1!': 'OANDA:SOYBNUSD', 'CBOT:ZW1!': 'OANDA:WHEATUSD',
}
export const isSpotRef = (symbol: string | null | undefined) => !!symbol && symbol in SPOT_REF
export const SPOT_NOTE = 'Índice pela referência à vista do ativo; o preço é o do contrato futuro.'

const COLS = [['h1', 'RSI|1'], ['h4', 'RSI|5'], ['d1', 'RSI|15'], ['w1', 'RSI|30'], ['m1', 'RSI|60']] as const

/** RSI por janela dos futuros com referência à vista. Só devolve quem tem as 5 janelas; falha = sem leitura. */
export async function spotRsi(symbols: string[]): Promise<Record<string, Record<string, number>>> {
  const mine = symbols.filter(isSpotRef)
  if (!mine.length) return {}
  try {
    const r = await fetch('https://scanner.tradingview.com/global/scan', {
      method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ symbols: { tickers: mine.map((s) => SPOT_REF[s]) }, columns: COLS.map((c) => c[1]) }),
    })
    if (!r.ok) return {}
    const by = new Map(((await r.json()).data ?? []).map((x: { s: string; d: (number | null)[] }) => [x.s, x.d] as const)) as Map<string, (number | null)[]>
    return Object.fromEntries(mine.flatMap((s) => {
      const d = by.get(SPOT_REF[s])
      if (!d || d.length < COLS.length || d.some((v) => v == null)) return []
      return [[s, Object.fromEntries(COLS.map(([k], i) => [k, Math.round((d[i] as number) * 10) / 10]))]]
    }))
  } catch { return {} }
}
