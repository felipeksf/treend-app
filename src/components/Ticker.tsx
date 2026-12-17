import { useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useQuotes, ORDER } from '../lib/rates'
import { num } from '../lib/format'
import { useFxMode } from '../lib/fxMode'
import { useMarket, useCoffee, useSteel } from '../lib/coffeeMode'
import { CLASSES, priceDigits, scanClass, type ClassKey, type Row } from '../lib/classes'

/* Faixa de cotações no topo, como no app clássico: muda conforme o tipo de ativo da tela
 * (moedas, ações B3, stocks, cripto, commodities, FIIs) e, nos modos café e aço, mostra os ativos do setor. */

const CRYPTO = ['BTC', 'ETH']
const PATH_CLASS: Record<string, ClassKey> = { '/cripto': 'crypto', '/acoes-b3': 'b3', '/stocks-invest': 'us', '/fiis': 'fii', '/commodities': 'commod' }

function useTickerClass(): ClassKey | null {
  const loc = useLocation()
  const [coffee] = useCoffee()
  const [steel] = useSteel()
  const [mkt] = useMarket()
  const [fxOnly] = useFxMode()
  if (fxOnly) return null
  if (coffee || steel || mkt) return 'commod'
  const m = loc.pathname.match(/^\/mercados\/([a-z0-9]+)/)
  const k = (m?.[1] ?? new URLSearchParams(loc.search).get('c') ?? PATH_CLASS[loc.pathname]) as ClassKey | undefined
  return k && k in CLASSES && k !== 'fx' ? k : null
}

function Track({ children, second }: { children: React.ReactNode[]; second?: boolean }) {
  return (
    <div className={`ticker ${second ? 'ticker-2' : ''}`} aria-label="Cotações ao vivo">
      <div className="ticker-track">
        {children}
        {children.map((r, i) => <span key={i} style={{ display: 'contents' }}>{r}</span>)}
      </div>
    </div>
  )
}

const pctCell = (p: number | null) => p == null ? null : (
  <span className={`mono ${p > 0 ? 'up' : p < 0 ? 'down' : 'faint'}`}>{p >= 0 ? '▲' : '▼'} {num(Math.abs(p), 2)}%</span>
)

function AssetTicker({ k }: { k: ClassKey }) {
  const [coffee] = useCoffee()
  const [steel] = useSteel()
  const [mkt] = useMarket()
  const { data } = useQuery({
    queryKey: ['ticker', k, coffee, steel, mkt],
    queryFn: ({ signal }) => scanClass(k, { limit: 40, signal }),
    staleTime: 60_000, refetchInterval: 2 * 60_000,
  })
  const rows: Row[] = (data ?? []).filter((r) => r.price != null)
  const list = (coffee || steel || mkt ? rows : [...rows].sort((a, b) => (b.value_traded ?? 0) - (a.value_traded ?? 0))).slice(0, 30)
  if (!list.length) return null
  return (
    <Track second>
      {list.map((r) => (
        <span className="tick" key={r.symbol}>
          {r.logo ? <img src={r.logo} alt="" style={{ width: 16, height: 16, borderRadius: '50%' }} /> : null}
          <b>{r.ticker}</b>
          <span className="mono">{r.cur ?? CLASSES[k].currency} {num(r.price!, priceDigits(r.price))}</span>
          {pctCell(r.change_pct)}
        </span>
      ))}
    </Track>
  )
}

function FxTicker() {
  const { data } = useQuotes()
  const [fxOnly] = useFxMode()
  if (!data) return <div className="ticker" />
  const items = ORDER.filter((c) => data[c] && !(fxOnly && CRYPTO.includes(c))).map((c) => data[c])
  return (
    <Track>
      {items.map((q) => (
        <span className="tick" key={q.code}>
          <span>{q.flag}</span>
          <b>{q.short}</b>
          <span className="mono">{q.prefix} {num(q.bid, q.code === 'BTC' || q.code === 'ETH' ? 2 : 4)}</span>
          {pctCell(q.pctChange)}
        </span>
      ))}
    </Track>
  )
}

export default function Ticker() {
  const k = useTickerClass()
  // 1ª faixa: sempre as moedas. 2ª faixa: ativos do tipo da tela (café, aço, cripto, B3…).
  return <><FxTicker />{k && <AssetTicker key={k} k={k} />}</>
}
