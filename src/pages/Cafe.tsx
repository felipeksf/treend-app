import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BellRing, Coffee, Zap } from 'lucide-react'
import { scanCoffee, perBag, ROOTS, UNIT_LABEL, type Contract } from '../lib/coffee'
import { isCoffeeNews } from '../lib/coffeeMode'
import { RELATED, scanRelated } from '../lib/coffeeRelated'
import { priceDigits } from '../lib/classes'
import { sideIdx, zoneOf } from '../lib/market'
import { useQuotes } from '../lib/rates'
import { num, compact, timeAgo } from '../lib/format'
import { Delta, Gauge, Hint, PageHeader, Seg, Skel } from '../components/ui'
import ClassicBlocks, { useView, ViewSwitch } from '../components/ClassicBlocks'
import AssetAlertModal from '../components/AssetAlertModal'
import Gate from '../components/Gate'
import { TopSliders } from '../components/Sliders'
import { useNewsFeed } from './Dashboard'
import { openAsset } from './Mercado'

const d1 = (c: Contract) => c.scores.find((s) => s.frequency === 'd1')?.heat_x ?? null
const TFS = [['h1', 'Última hora'], ['h4', '1x ao dia'], ['d1', '1x na semana'], ['w1', '2x no mês'], ['m1', '1x ao mês']] as const
const idx = (r: { scores: { frequency: string; heat_x: number }[] }, f: string) => r.scores.find((s) => s.frequency === f)?.heat_x ?? null
const TfHead = () => <>{TFS.map(([k, l]) => <th key={k}>{l}</th>)}</>
const TfCells = ({ r }: { r: { scores: { frequency: string; heat_x: number }[] } }) => <>{TFS.map(([k]) => { const v = idx(r, k); return <td key={k} className="mono" style={{ color: zoneOf(v).c }}>{v != null ? Math.round(v) : '—'}</td> })}</>
// Quero vender mirrors the index (exportador view in câmbio): a stretched price, low index, is a good moment to sell.
type Side = 'buy' | 'sell'
function flip<T extends { scores: { heat_x: number }[] }>(list: T[] | undefined, side: Side): T[] | undefined {
  return side === 'buy' || !list ? list : list.map((r) => ({ ...r, scores: r.scores.map((x) => ({ ...x, heat_x: 100 - x.heat_x })) }))
}
const zoneFor = (v: number | null, side: Side) => {
  const z = zoneOf(v)
  return side === 'buy' || v == null ? z : { ...z, label: v >= 80 ? 'Muito acima da média' : v >= 60 ? 'Acima da média' : v >= 45 ? 'Neutro' : 'Abaixo da média' }
}
const dash = (v: number | null, d = 2) => (v == null ? '—' : num(v, d))

export default function Cafe() {
  return (
    <div className="page">
      <PageHeader eyebrow={<><Coffee size={13} /> Modo café</>} title="Mercado de café," accent="contrato a contrato." sub="Arábica, robusta e conilon nas bolsas de Nova York, Londres e São Paulo, com o índice Treend e o preço convertido para a saca de 60 kg." />
      <TopSliders />
      <Gate what="o mercado de café"><Board /></Gate>
    </div>
  )
}

function Board() {
  const nav = useNavigate()
  const [side, setSide] = useState<Side>('buy')
  const { data: raw, isLoading, error, refetch, dataUpdatedAt } = useQuery({ queryKey: ['coffee'], queryFn: ({ signal }) => scanCoffee(signal), staleTime: 60_000, refetchInterval: 2 * 60_000 })
  const { data: quotes } = useQuotes()
  const usd = quotes?.USD?.bid ?? null
  const [radar, setRadar] = useState<Contract | null>(null)
  const [pick, setPick] = useState('KC')
  const data = useMemo(() => flip(raw, side), [raw, side])
  const [view, setView] = useView()

  if (isLoading) return <Skel h={420} />
  if (error || !data?.length) return <div className="card pad">Não foi possível carregar os contratos de café agora. <button className="btn sm" onClick={() => refetch()}>Tentar de novo</button></div>

  // Cards: only contracts with all 5 windows scored. Continuous series first; any that lack data are
  // replaced by the nearest maturities that have all 5, so the row always shows complete readings.
  const full = (c: Contract) => TFS.every(([k]) => idx(c, k) != null)
  const conts = data.filter((c) => !c.maturity)
  const slots = Math.max(conts.length, 1)
  const main = [...conts.filter(full), ...data.filter((c) => c.maturity && full(c) && !conts.some((x) => full(x) && x.root === c.root && x.price === c.price))].slice(0, slots)
  const roots = ROOTS.filter((r) => data.some((c) => c.root === r && c.maturity && full(c)))
  const root = roots.find((r) => r.root === pick) ?? roots[0]
  const curve = root ? data.filter((c) => c.root === root && c.maturity && full(c)) : []

  return (
    <>
      <div className="row between wrap small muted" style={{ gap: 8, marginBottom: 12 }}>
        <span>Dólar usado na conversão: <b className="mono">{usd ? `R$ ${num(usd, 4)}` : '—'}</b><Hint text="Cotações em centavos de dólar por libra-peso, dólar por tonelada ou dólar por saca viram preço por saca de 60 kg. É só conversão de unidade e de câmbio: não inclui frete, qualidade nem diferencial de praça." /></span>
        <span className="tiny faint">Atualizado há {timeAgo(new Date(dataUpdatedAt).toISOString())}</span>
      </div>

      <div className="row between wrap" style={{ gap: 8, marginBottom: 14 }}>
        <div className="row gap-8 wrap"><Seg value={side} onChange={setSide} options={[{ value: 'buy', label: 'Quero comprar' }, { value: 'sell', label: 'Quero vender' }]} /><ViewSwitch value={view} onChange={setView} /></div>
        <span className="tiny faint">{side === 'buy' ? 'Índice alto = preço abaixo da média (visão de quem compra).' : 'Índice alto = preço acima da média (visão de quem vende: exportador e produtor).'}</span>
      </div>

      {view === 'blocks' ? (
        <ClassicBlocks rows={[...main, ...data.filter((c) => c.maturity && full(c) && !main.includes(c))].map((c) => ({
          id: c.symbol, title: `${c.root.kind} · ${c.root.place}${c.maturity ? ` · ${c.maturity.label}` : ''}`, sub: `${c.ticker} · ${c.root.exLabel}`,
          onOpen: () => openAsset(nav, c, 'commod', side), onBlock: () => setRadar(c),
          right: <div style={{ textAlign: 'right' }}><b className="mono">{perBag(c.price, c.root.unit, usd).usd != null ? `US$ ${num(perBag(c.price, c.root.unit, usd).usd!, 2)}` : dash(c.price, priceDigits(c.price))}</b><div className="tiny faint">por saca{usd && perBag(c.price, c.root.unit, usd).brl != null ? ` · R$ ${num(perBag(c.price, c.root.unit, usd).brl!, 2)}` : ''}{c.change_pct != null && <> · <Delta v={c.change_pct} /></>}</div></div>,
          scores: TFS.map(([k]) => idx(c, k)),
        }))} />
      ) : (<>
      <div className="cafe-grid">
        {main.map((c) => {
          const i = d1(c), z = zoneFor(i, side), bag = perBag(c.price, c.root.unit, usd)
          const range = c.hi52 != null && c.lo52 != null && c.price != null && c.hi52 > c.lo52 ? ((c.price - c.lo52) / (c.hi52 - c.lo52)) * 100 : null
          return (
            <div key={c.symbol} className="card pad cafe-card">
              <div className="row between cafe-head" style={{ alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0 }}><b className="cafe-name">{c.root.kind} · {c.root.place}{c.maturity ? ` · ${c.maturity.label}` : ""}</b><div className="tiny faint">{c.ticker}</div></div>
                {c.change_pct != null && <Delta v={c.change_pct} />}
              </div>
              <div>
                <div className="cafe-px mono">{dash(c.price, priceDigits(c.price))} <small>{UNIT_LABEL[c.root.unit]}</small></div>
                <div className="small muted mono">{bag.brl != null ? `R$ ${num(bag.brl, 2)}` : '—'} · {bag.usd != null ? `US$ ${num(bag.usd, 2)}` : '—'} por saca</div>
              </div>
              <div style={{ display: 'grid', placeItems: 'center' }}>
                {i != null ? <Gauge value={i} color={z.c} size={140} label="ÍNDICE · 1X NA SEMANA" /> : <div className="small faint" style={{ padding: '40px 0' }}>Índice indisponível</div>}
                <b style={{ color: z.c }}>{z.label}</b>
              </div>
              <div className="cafe-tfs">{TFS.map(([k, l]) => { const v = idx(c, k); return <span key={k} style={{ color: zoneOf(v).c }}><i>{l}</i><b>{v != null ? Math.round(v) : '—'}</b></span> })}</div>
              {range != null && (
                <div>
                  <div className="range52"><i style={{ left: `${Math.max(0, Math.min(100, range))}%` }} /></div>
                  <div className="row between tiny faint" style={{ marginTop: 6 }}><span>Mín. 52 sem. {dash(c.lo52, priceDigits(c.lo52))}</span><span>Máx. {dash(c.hi52, priceDigits(c.hi52))}</span></div>
                </div>
              )}
              <div className="row gap-8" style={{ marginTop: 'auto' }}>
                <button className="btn sm" style={{ flex: 1 }} onClick={() => setRadar(c)}><BellRing /> Radar</button>
                <button className="btn sm primary" style={{ flex: 1 }} onClick={() => openAsset(nav, c, 'commod', side)}>Analisar <ArrowRight /></button>
              </div>
            </div>
          )
        })}
      </div>

      {root && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-h row between wrap" style={{ gap: 12 }}>
            <h3>Vencimentos em aberto<Hint text="Cada linha é um mês de entrega, com o índice Treend em cada frequência de operação: Última hora (candles de 1 min), 1x ao dia (5 min), 1x na semana (15 min), 2x no mês (30 min) e 1x ao mês (60 min). Clique para abrir a análise do contrato." /></h3>
            <Seg value={root.root} onChange={setPick} options={roots.map((r) => ({ value: r.root, label: `${r.kind} · ${r.exLabel}` }))} />
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="cafe-table">
              <thead><tr><th>Vencimento</th><th>{UNIT_LABEL[root.unit]}</th><th>Dia</th><th>R$/saca</th><th>US$/saca</th><th>Volume</th><TfHead /></tr></thead>
              <tbody>
                {curve.map((c) => {
                  return (
                    <tr key={c.symbol} onClick={() => openAsset(nav, c, 'commod', side)}>
                      <td><button className="cafe-link" onClick={(e) => { e.stopPropagation(); openAsset(nav, c, 'commod', side) }}><b>{c.maturity!.label}</b></button> <span className="tiny faint">{c.symbol.split(':')[1]}</span></td>
                      <td className="mono">{dash(c.price, priceDigits(c.price))}</td>
                      <td>{c.change_pct != null ? <Delta v={c.change_pct} /> : '—'}</td>
                      <td className="mono">{dash(perBag(c.price, c.root.unit, usd).brl)}</td>
                      <td className="mono">{dash(perBag(c.price, c.root.unit, usd).usd)}</td>
                      <td className="mono">{c.volume != null ? compact(c.volume) : '—'}</td>
                      <TfCells r={c} />
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      </>)}
      <RelatedAssets side={side} />
      <Headlines />
      {radar && <AssetAlertModal asset={{ symbol: radar.symbol, ticker: radar.ticker, name: radar.name, logo: radar.logo, cls: 'commod' }} frame="d1" current={sideIdx(d1(radar), side)} side={side} onClose={() => setRadar(null)} />}
    </>
  )
}

const pct = (v: number | null) => (v == null ? '—' : <span style={{ color: v >= 0 ? 'var(--up)' : 'var(--down)' }}>{v >= 0 ? '+' : ''}{num(v, 1)}%</span>)

function RelatedAssets({ side }: { side: Side }) {
  const nav = useNavigate()
  const { data: quotes } = useQuotes()
  const usd = quotes?.USD?.bid ?? null
  const { data: raw, isLoading } = useQuery({ queryKey: ['coffee-related'], queryFn: ({ signal }) => scanRelated(signal), staleTime: 60_000, refetchInterval: 5 * 60_000 })
  const [g, setG] = useState(RELATED[0].key)
  const data = useMemo(() => flip(raw, side), [raw, side])
  const group = RELATED.find((x) => x.key === g)!
  const rows = (data ?? []).filter((r) => r.group === g)
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-h row between wrap" style={{ gap: 12 }}>
        <h3>Ativos ligados ao café<Hint text={group.hint} /></h3>
        <Seg value={g} onChange={setG} options={RELATED.map((x) => ({ value: x.key, label: x.label }))} />
      </div>
      {isLoading ? <div style={{ padding: 16 }}><Skel h={240} /></div> : !rows.length ? <div className="list-row small faint">Cotações indisponíveis agora.</div> : (
        <div style={{ overflowX: 'auto' }}>
          <table className="cafe-table">
            <thead><tr><th>Ativo</th><th>Preço</th><th>Dia</th><th>Semana</th><th>Mês</th><th>12 meses</th><TfHead /></tr></thead>
            <tbody>
              {rows.map((r) => {
                return (
                  <tr key={r.symbol} onClick={() => openAsset(nav, r, 'commod', side)}>
                    <td><button className="cafe-link" onClick={(e) => { e.stopPropagation(); openAsset(nav, r, 'commod', side) }}><b>{r.ticker}</b></button> <span className="tiny faint">{r.note}</span></td>
                    <td className="mono">{r.cur ? `${r.cur} ` : ''}{dash(r.price, priceDigits(r.price))}{r.cur === 'BRL' && r.price != null && usd ? <div className="tiny faint">US$ {num(r.price / usd, 2)}</div> : null}</td>
                    <td>{r.change_pct != null ? <Delta v={r.change_pct} /> : '—'}</td>
                    <td className="mono">{pct(r.perf.w)}</td>
                    <td className="mono">{pct(r.perf.m)}</td>
                    <td className="mono">{pct(r.perf.y)}</td>
                    <TfCells r={r} />
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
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
