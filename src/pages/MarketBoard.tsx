import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BellRing, Layers, Zap } from 'lucide-react'
import { scanMarket, type MarketRow as SteelRow } from '../lib/marketScan'
import { MARKET_GROUPS as STEEL_GROUPS, marketByKey, type MarketGroup as SteelGroup, type MarketMode } from '../lib/marketModesData'
import { useMarket } from '../lib/coffeeMode'
import { resetUniverse } from '../lib/market'
import { useQueryClient } from '@tanstack/react-query'
import { priceDigits } from '../lib/classes'
import { sideIdx, zoneOf } from '../lib/market'
import { useQuotes } from '../lib/rates'
import { num, timeAgo } from '../lib/format'
import { Delta, Gauge, Hint, PageHeader, Seg, Skel } from '../components/ui'
import AssetAlertModal from '../components/AssetAlertModal'
import ClassicBlocks, { useView, ViewSwitch } from '../components/ClassicBlocks'
import Gate from '../components/Gate'
import { TopSliders } from '../components/Sliders'
import { useNewsFeed } from './Dashboard'
import { openAsset } from './Mercado'
import SpotTag from '../components/SpotTag'

/* Painel de um modo de mercado (soja, petróleo, ouro…): mesmo desenho do Painel do aço. */

type Side = 'buy' | 'sell'
const TFS = [['h1', 'Última hora'], ['h4', '1x ao dia'], ['d1', '1x na semana'], ['w1', '2x no mês'], ['m1', '1x ao mês']] as const
const idx = (r: { scores: { frequency: string; heat_x: number }[] }, f: string) => r.scores.find((s) => s.frequency === f)?.heat_x ?? null
const flip = (list: SteelRow[] | undefined, side: Side) => (side === 'buy' || !list ? list : list.map((r) => ({ ...r, scores: r.scores.map((x) => ({ ...x, heat_x: 100 - x.heat_x })) })))
const zoneFor = (v: number | null, side: Side) => {
  const z = zoneOf(v)
  return side === 'buy' || v == null ? z : { ...z, label: v >= 80 ? 'Muito acima da média' : v >= 60 ? 'Acima da média' : v >= 45 ? 'Neutro' : 'Abaixo da média' }
}
const pct = (v: number | null) => (v == null ? '—' : <span style={{ color: v >= 0 ? 'var(--up)' : 'var(--down)' }}>{v >= 0 ? '+' : ''}{num(v, 1)}%</span>)
export default function MarketBoard() {
  const { key } = useParams()
  const m = marketByKey(key)
  const [mkt, setMkt] = useMarket()
  const qc = useQueryClient()
  // Abrir o painel de um modo por link liga o modo.
  useEffect(() => {
    if (m && mkt !== m.key) { setMkt(m.key); resetUniverse(); qc.removeQueries({ predicate: (q) => q.queryKey[0] === 'asset-search' || q.queryKey[0] === 'ticker' || (q.queryKey[0] === 'class-scan' && q.queryKey[1] === 'commod') }) }
  }, [m, mkt, setMkt, qc])
  if (!m) return <Navigate to="/modos" replace />
  const [t1, ...rest] = m.desc.split(',')
  return (
    <div className="page">
      <PageHeader eyebrow={<><Layers size={13} /> {m.label}</>} title={`${m.emoji} ${t1}${rest.length ? ',' : ''}`} accent={rest.length ? `${rest.join(',').trim()}.` : ''} sub={`${m.why} Índice Treend em cada frequência de operação.`} />
      {mkt === m.key && <TopSliders />}
      <Gate what={`o mercado de ${m.short.toLowerCase()}`}>{mkt === m.key ? <Board m={m} /> : <Skel h={420} />}</Gate>
    </div>
  )
}

function Board({ m }: { m: MarketMode }) {
  const nav = useNavigate()
  const { data: raw, isLoading, error, refetch, dataUpdatedAt } = useQuery({ queryKey: ['market-board', m.key], queryFn: ({ signal }) => scanMarket(m.key, signal), staleTime: 60_000, refetchInterval: 2 * 60_000 })
  const { data: quotes } = useQuotes()
  const usd = quotes?.USD?.bid ?? null
  const [side, setSide] = useState<Side>('buy')
  const [g, setG] = useState<SteelGroup>('cmd')
  const [radar, setRadar] = useState<SteelRow | null>(null)
  const data = useMemo(() => flip(raw, side), [raw, side])
  const [view, setView] = useView()

  if (isLoading) return <Skel h={420} />
  if (error || !data?.length) return <div className="card pad">Não foi possível carregar os ativos deste mercado agora. <button className="btn sm" onClick={() => refetch()}>Tentar de novo</button></div>

  const pick = m.items.filter((i) => !['fut', 'fx'].includes(i[1]) && !/^TVC:/.test(i[0]))
  const order = [...pick.filter((i) => i[1] !== 'etf'), ...pick.filter((i) => i[1] === 'etf')].map((i) => i[0])
  const cards = [
    ...(['agro', 'energia', 'metais', 'insumos'].includes(m.category) ? [...data.filter((r) => r.group === 'cmd'), ...data.filter((r) => r.group === 'br')] : order.map((s) => data.find((r) => r.symbol === s)).filter((r): r is NonNullable<typeof r> => !!r)),
    ...data.filter((r) => r.symbol === 'FX_IDC:USDBRL'),
  ].filter((r, i, a) => a.indexOf(r) === i).slice(0, 5)
  const groups = STEEL_GROUPS.filter((x) => data.some((r) => r.group === x.key))
  const group = groups.find((x) => x.key === g) ?? groups[0]
  const rows = data.filter((r) => r.group === group.key)
  const brlOf = (r: SteelRow) => (r.cur === 'USD' && r.price != null && usd ? r.price * usd : null)

  return (
    <>
      <div className="row between wrap" style={{ gap: 8, marginBottom: 14 }}>
        <div className="row gap-8 wrap"><Seg value={side} onChange={setSide} options={[{ value: 'buy', label: 'Quero comprar' }, { value: 'sell', label: 'Quero vender' }]} /><ViewSwitch value={view} onChange={setView} logos /></div>
        <span className="tiny faint">{side === 'buy' ? 'Índice alto = preço abaixo da média (visão de quem compra).' : 'Índice alto = preço acima da média (visão de quem produz e vende).'}</span>
      </div>
      <div className="row between wrap small muted" style={{ gap: 8, marginBottom: 12 }}>
        <span>Dólar usado na conversão: <b className="mono">{usd ? `R$ ${num(usd, 4)}` : '—'}</b></span>
        <span className="tiny faint">Atualizado há {timeAgo(new Date(dataUpdatedAt).toISOString())}</span>
      </div>

      {view === 'logos' ? (<LogoWall m={m} data={data} onOpen={(r) => openAsset(nav, r, 'commod', side)} />) : view === 'blocks' ? (<>
        <div className="row between wrap" style={{ gap: 12, marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Ativos de {m.short.toLowerCase()}<Hint text={group.hint} /></h3>
          <Seg value={group.key} onChange={setG} options={groups.map((x) => ({ value: x.key, label: x.label }))} />
        </div>
        <ClassicBlocks rows={rows.map((r) => ({
          id: r.symbol, title: r.name, sub: <>{r.ticker} · {r.note} <SpotTag symbol={r.symbol} /></>, onOpen: () => openAsset(nav, r, 'commod', side), onBlock: () => setRadar(r),
          right: <div style={{ textAlign: 'right' }}><b className="mono">{r.cur} {num(r.price ?? 0, priceDigits(r.price))}</b>{r.change_pct != null && <div><Delta v={r.change_pct} /></div>}</div>,
          scores: TFS.map(([k]) => idx(r, k)),
        }))} />
      </>) : (<>
      <div className="cafe-grid">
        {cards.map((c) => {
          const i = idx(c, 'd1'), z = zoneFor(i, side), brl = brlOf(c)
          return (
            <div key={c.symbol} className="card pad cafe-card">
              <div className="row between cafe-head" style={{ alignItems: 'flex-start' }}>
                <div style={{ minWidth: 0 }}><b className="cafe-name" title={c.name}>{c.name}</b><div className="tiny faint cafe-note" title={c.note}>{c.ticker} · {c.note}</div><SpotTag symbol={c.symbol} /></div>
                {c.change_pct != null && <Delta v={c.change_pct} />}
              </div>
              <div>
                <div className="cafe-px">{num(c.price ?? 0, priceDigits(c.price))} <small>{c.cur}</small></div>
                {brl != null && <div className="small muted">R$ {num(brl, 2)}</div>}
              </div>
              <div style={{ display: 'grid', placeItems: 'center' }}><Gauge value={i ?? 0} color={z.c} size={140} label="ÍNDICE · 1X NA SEMANA" /></div>
              <div style={{ textAlign: 'center', color: z.c, fontWeight: 600 }}>{z.label}</div>
              <div className="cafe-tfs">{TFS.map(([k, l]) => { const v = idx(c, k); return <span key={k} style={{ color: zoneOf(v).c }}><i>{l}</i><b>{v != null ? Math.round(v) : '—'}</b></span> })}</div>
              <div className="row gap-8">
                <button className="btn sm" onClick={() => setRadar(c)}><BellRing /> Radar</button>
                <button className="btn sm primary" style={{ flex: 1 }} onClick={() => openAsset(nav, c, 'commod', side)}>Analisar</button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-h row between wrap" style={{ gap: 12 }}>
          <h3>Ativos de {m.short.toLowerCase()}<Hint text={group.hint} /></h3>
          <Seg value={group.key} onChange={setG} options={groups.map((x) => ({ value: x.key, label: x.label }))} />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="cafe-table">
            <thead><tr><th>Ativo</th><th>Preço</th><th>Dia</th><th>Semana</th><th>Mês</th><th>12 meses</th>{TFS.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => {
                const brl = brlOf(r)
                return (
                  <tr key={r.symbol} onClick={() => openAsset(nav, r, 'commod', side)}>
                    <td><button className="cafe-link" onClick={(e) => { e.stopPropagation(); openAsset(nav, r, 'commod', side) }}><b>{r.ticker}</b></button> <span className="tiny faint">{r.note}</span> <SpotTag symbol={r.symbol} /></td>
                    <td className="mono">{r.cur ? `${r.cur} ` : ''}{num(r.price ?? 0, priceDigits(r.price))}{brl != null && <div className="tiny faint">R$ {num(brl, 2)}</div>}{r.cur === 'BRL' && r.price != null && usd ? <div className="tiny faint">US$ {num(r.price / usd, 2)}</div> : null}</td>
                    <td>{r.change_pct != null ? <Delta v={r.change_pct} /> : '—'}</td>
                    <td className="mono">{pct(r.perf.w)}</td>
                    <td className="mono">{pct(r.perf.m)}</td>
                    <td className="mono">{pct(r.perf.y)}</td>
                    {TFS.map(([k]) => { const v = idx(r, k); return <td key={k} className="mono" style={{ color: zoneOf(v).c }}>{v != null ? Math.round(v) : '—'}</td> })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      </>)}

      <Headlines m={m} />
      {radar && <AssetAlertModal asset={{ symbol: radar.symbol, ticker: radar.ticker, name: radar.name, logo: radar.logo, cls: 'commod' }} frame="d1" current={sideIdx(idx(radar, 'd1'), side)} side={side} onClose={() => setRadar(null)} />}
    </>
  )
}

function Headlines({ m }: { m: MarketMode }) {
  const { data } = useNewsFeed()
  const news = useMemo(() => (data?.news ?? []).filter((n) => m.news.test(n.title)).slice(0, 8), [data])
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-h"><h3>Manchetes de {m.short.toLowerCase()}</h3></div>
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

/** Visão "Logos": as logos reais de todos os ativos do modo, por grupo. Clique abre o painel do ativo com as 5 janelas. */
function LogoWall({ m, data, onOpen }: { m: MarketMode; data: SteelRow[]; onOpen: (r: SteelRow) => void }) {
  const groups = STEEL_GROUPS.map((g) => ({ g, rows: data.filter((r) => r.group === g.key) })).filter((x) => x.rows.length)
  return (
    <div className="card pad" style={{ marginBottom: 16 }}>
      <div className="row between wrap" style={{ gap: 8, marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>Ativos de {m.short.toLowerCase()}</h3>
        <span className="tiny faint">Clique numa logo para abrir o painel com as 5 janelas do índice.</span>
      </div>
      {groups.map(({ g, rows }) => (
        <section key={g.key} style={{ marginBottom: 18 }}>
          <div className="tiny faint lg-h">{g.label}<Hint text={g.hint} /></div>
          <div className="lg-grid">
            {rows.map((r) => (
              <button key={r.symbol} className="lg-tile" title={`${r.name} · ${r.note}`} onClick={() => onOpen(r)}>
                <span className="lg-logo">{r.logo ? <img src={r.logo} alt={r.name} loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).replaceWith(Object.assign(document.createElement('b'), { textContent: r.ticker.slice(0, 3) })) }} /> : <b>{r.ticker.replace(/[^A-Z]/g, '').slice(0, 3)}</b>}</span>
                <span className="lg-name">{r.name}</span>
                <span className="lg-tk mono">{r.ticker}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
