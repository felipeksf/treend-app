import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BellRing, Coffee, Zap } from 'lucide-react'
import { scanCoffee, perBag, ROOTS, UNIT_LABEL, type Contract } from '../lib/coffee'
import { isCoffeeNews } from '../lib/coffeeMode'
import { priceDigits } from '../lib/classes'
import { zoneOf } from '../lib/market'
import { useQuotes } from '../lib/rates'
import { num, compact, timeAgo } from '../lib/format'
import { Delta, Gauge, Hint, PageHeader, Seg, Skel } from '../components/ui'
import AssetAlertModal from '../components/AssetAlertModal'
import Gate from '../components/Gate'
import { useNewsFeed } from './Dashboard'
import { openAsset } from './Mercado'

const d1 = (c: Contract) => c.scores.find((s) => s.frequency === 'd1')?.heat_x ?? null
const dash = (v: number | null, d = 2) => (v == null ? '—' : num(v, d))

export default function Cafe() {
  return (
    <div className="page">
      <PageHeader eyebrow={<><Coffee size={13} /> Modo café</>} title="Mercado de café," accent="contrato a contrato." sub="Arábica, robusta e conilon nas bolsas de Nova York, Londres e São Paulo, com o índice Treend e o preço convertido para a saca de 60 kg." />
      <Gate what="o mercado de café"><Board /></Gate>
    </div>
  )
}

function Board() {
  const nav = useNavigate()
  const { data, isLoading, error, refetch, dataUpdatedAt } = useQuery({ queryKey: ['coffee'], queryFn: ({ signal }) => scanCoffee(signal), staleTime: 60_000, refetchInterval: 2 * 60_000 })
  const { data: quotes } = useQuotes()
  const usd = quotes?.USD?.bid ?? null
  const [radar, setRadar] = useState<Contract | null>(null)
  const [pick, setPick] = useState('KC')

  if (isLoading) return <Skel h={420} />
  if (error || !data?.length) return <div className="card pad">Não foi possível carregar os contratos de café agora. <button className="btn sm" onClick={() => refetch()}>Tentar de novo</button></div>

  const main = data.filter((c) => !c.maturity)
  const roots = ROOTS.filter((r) => data.some((c) => c.root === r && c.maturity))
  const root = roots.find((r) => r.root === pick) ?? roots[0]
  const curve = root ? data.filter((c) => c.root === root && c.maturity) : []

  return (
    <>
      <div className="row between wrap small muted" style={{ gap: 8, marginBottom: 12 }}>
        <span>Dólar usado na conversão: <b className="mono">{usd ? `R$ ${num(usd, 4)}` : '—'}</b><Hint text="Cotações em centavos de dólar por libra-peso, dólar por tonelada ou dólar por saca viram preço por saca de 60 kg. É só conversão de unidade e de câmbio: não inclui frete, qualidade nem diferencial de praça." /></span>
        <span className="tiny faint">Atualizado há {timeAgo(new Date(dataUpdatedAt).toISOString())}</span>
      </div>

      <div className="cafe-grid">
        {main.map((c) => {
          const i = d1(c), z = zoneOf(i), bag = perBag(c.price, c.root.unit, usd)
          const range = c.hi52 != null && c.lo52 != null && c.price != null && c.hi52 > c.lo52 ? ((c.price - c.lo52) / (c.hi52 - c.lo52)) * 100 : null
          return (
            <div key={c.symbol} className="card pad cafe-card">
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div><b>{c.root.kind} · {c.root.place}</b><div className="tiny faint">{c.ticker}</div></div>
                {c.change_pct != null && <Delta v={c.change_pct} />}
              </div>
              <div>
                <div className="cafe-px mono">{dash(c.price, priceDigits(c.price))} <small>{UNIT_LABEL[c.root.unit]}</small></div>
                <div className="small muted mono">{bag.brl != null ? `R$ ${num(bag.brl, 2)}` : '—'} por saca</div>
              </div>
              <div style={{ display: 'grid', placeItems: 'center' }}>
                {i != null ? <Gauge value={i} color={z.c} size={140} label="ÍNDICE DIÁRIO" /> : <div className="small faint" style={{ padding: '40px 0' }}>Índice indisponível</div>}
                <b style={{ color: z.c }}>{z.label}</b>
              </div>
              {range != null && (
                <div>
                  <div className="range52"><i style={{ left: `${Math.max(0, Math.min(100, range))}%` }} /></div>
                  <div className="row between tiny faint" style={{ marginTop: 6 }}><span>Mín. 52 sem. {dash(c.lo52, priceDigits(c.lo52))}</span><span>Máx. {dash(c.hi52, priceDigits(c.hi52))}</span></div>
                </div>
              )}
              <div className="row gap-8" style={{ marginTop: 'auto' }}>
                <button className="btn sm" style={{ flex: 1 }} onClick={() => setRadar(c)}><BellRing /> Radar</button>
                <button className="btn sm primary" style={{ flex: 1 }} onClick={() => openAsset(nav, c, 'commod')}>Analisar <ArrowRight /></button>
              </div>
            </div>
          )
        })}
      </div>

      {root && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-h row between wrap" style={{ gap: 12 }}>
            <h3>Vencimentos em aberto<Hint text="Cada linha é um mês de entrega. Clique para abrir a análise do contrato." /></h3>
            <Seg value={root.root} onChange={setPick} options={roots.map((r) => ({ value: r.root, label: `${r.kind} · ${r.exLabel}` }))} />
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="cafe-table">
              <thead><tr><th>Vencimento</th><th>{UNIT_LABEL[root.unit]}</th><th>Dia</th><th>R$/saca</th><th>Volume</th><th>Índice diário</th></tr></thead>
              <tbody>
                {curve.map((c) => {
                  const i = d1(c)
                  return (
                    <tr key={c.symbol} onClick={() => openAsset(nav, c, 'commod')}>
                      <td><button className="cafe-link" onClick={(e) => { e.stopPropagation(); openAsset(nav, c, 'commod') }}><b>{c.maturity!.label}</b></button> <span className="tiny faint">{c.symbol.split(':')[1]}</span></td>
                      <td className="mono">{dash(c.price, priceDigits(c.price))}</td>
                      <td>{c.change_pct != null ? <Delta v={c.change_pct} /> : '—'}</td>
                      <td className="mono">{dash(perBag(c.price, c.root.unit, usd).brl)}</td>
                      <td className="mono">{c.volume != null ? compact(c.volume) : '—'}</td>
                      <td className="mono" style={{ color: zoneOf(i).c }}>{i != null ? Math.round(i) : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Headlines />
      {radar && <AssetAlertModal asset={{ symbol: radar.symbol, ticker: radar.ticker, name: radar.name, logo: radar.logo, cls: 'commod' }} frame="d1" current={d1(radar)} onClose={() => setRadar(null)} />}
    </>
  )
}

function Headlines() {
  const { data } = useNewsFeed()
  const news = useMemo(() => (data?.news ?? []).filter((n) => isCoffeeNews(n.title, n.currency === 'COMMOD')).slice(0, 8), [data])
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-h"><h3>Manchetes de café</h3></div>
      {!news.length && <div className="list-row small faint">Sem manchetes recentes deste mercado.</div>}
      {news.map((n) => (
        <a key={n.link} href={n.link} target="_blank" rel="noreferrer" className="list-row" style={{ alignItems: 'flex-start' }}>
          <Zap size={14} style={{ color: 'var(--brand)', marginTop: 3, flex: 'none' }} />
          <div style={{ minWidth: 0 }}>
            <div data-no-tr style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.4 }}>{n.title}</div>
            <div className="tiny faint" style={{ marginTop: 4 }}>{n.source} · {timeAgo(new Date(n.pubDate).toISOString())}</div>
          </div>
        </a>
      ))}
    </div>
  )
}
