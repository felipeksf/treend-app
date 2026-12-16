import FxAnalysis from '../components/FxAnalysis'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookmarkPlus, Briefcase, GripVertical, Grid3x3, LayoutGrid, List, Star, Trash2 } from 'lucide-react'
import { moveMine, removeMine, setFeatured, useMyAssets, type MyAsset } from '../lib/myAssets'
import { liveFor } from '../lib/assetHistory'
import { CLASSES, CLASS_LIST, type ClassKey } from '../lib/classes'
import { useFxMode } from '../lib/fxMode'
import { FRAMES, zoneOf, type Asset } from '../lib/market'
import { Empty, PageHeader, Seg, Skel } from '../components/ui'
import AssetAlertModal from '../components/AssetAlertModal'
import { CURRENCIES, FREQUENCIES, pick, signal, useHeatmap } from '../lib/heatmap'
import { useQuotes } from '../lib/rates'
import { useProfile } from '../lib/fxProfile'
import AlertModal from '../components/AlertModal'

type View = 'list' | 'logos' | 'heat'
import { num } from '../lib/format'
import { SearchBox } from './Mercado'
import { addMine } from '../lib/myAssets'
import { clsOf } from '../lib/market'
import { toast } from '../components/ui'

/** Drag handle: pointer-based so it works with mouse and touch. Hovering another item with data-sym moves the asset there. */
function Grip({ sym }: { sym: string }) {
  const down = (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation()
    const src = (e.currentTarget as HTMLElement).closest('[data-sym]') as HTMLElement | null
    src?.classList.add('my-dragging'); document.body.style.cursor = 'grabbing'
    const move = (ev: PointerEvent) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-sym]') as HTMLElement | null
      const t = el?.dataset.sym
      if (t && t !== sym && el.dataset.group === src?.dataset.group) moveMine(sym, t)
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); document.body.style.cursor = ''; document.querySelectorAll('.my-dragging').forEach((n) => n.classList.remove('my-dragging')) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }
  return <span className="my-grip" role="button" aria-label="Arrastar para reordenar" title="Arraste para reordenar" onPointerDown={down} onClick={(e) => e.stopPropagation()}><GripVertical size={16} /></span>
}

/** Meus ativos — the user's own list of assets, with live price and the Treend index by timeframe. */
export default function MeusAtivos() {
  const nav = useNavigate()
  const list = useMyAssets()
  const [fxOnly] = useFxMode()
  const [tabState, setTab] = useState<'all' | ClassKey>('all')
  const tab: 'all' | ClassKey = fxOnly ? 'fx' : tabState
  const [view, setViewState] = useState<View>(() => { try { return (localStorage.getItem('treend-v2-my-view') as View) || 'list' } catch { return 'list' } })
  const setView = (v: View) => { setViewState(v); try { localStorage.setItem('treend-v2-my-view', v) } catch { /* ignore */ } }
  const symbols = list.filter(a => a.cls !== 'fx').map((a) => a.symbol)
  const { data: live, isLoading } = useQuery({ queryKey: ['my-live', symbols.join()], queryFn: () => liveFor(symbols), enabled: symbols.length > 0, refetchInterval: 60_000 })
  const [alertFor, setAlertFor] = useState<{ a: MyAsset; f: string; v: number } | null>(null)
  const featured = useMemo(() => list.filter((a) => a.featured && a.cls !== 'fx'), [list])
  // featured assets sit above the list, so the list itself only shows the rest
  // the Lista/Logos/Mapa views cover every asset of the class, featured ones included
  const items = useMemo(() => list.filter((a) => a.cls !== 'fx' && (tab === 'all' || a.cls === tab)), [list, tab])
  const rest = list.filter((a) => !a.featured)
  const fx = list.filter(a => a.cls === 'fx' && (tab === 'all' || tab === 'fx'))
  const count = (k: ClassKey) => rest.filter((a) => a.cls === k).length

  const open = (a: MyAsset) => {
    try { sessionStorage.setItem('treend-v2-asset', JSON.stringify(a)) } catch { /* ignore */ }
    nav(`/mercado?c=${a.cls}&s=${encodeURIComponent(a.symbol)}`)
  }
  const add = (a: Asset) => { addMine(a, clsOf(a)); toast(`${a.ticker} adicionado a Meus ativos`) }
  const feature = (a: MyAsset, on: boolean) => { setFeatured(a.symbol, on); toast(on ? `${a.ticker} em destaque` : `${a.ticker} voltou para Meus ativos`) }

  return (
    <div className="page">
      <PageHeader eyebrow={<><Briefcase size={13} /> Meus ativos</>} title="Sua carteira," accent="em um olhar." sub="Monte a sua lista de ativos de qualquer mercado e acompanhe o preço e o índice Treend de cada um em todos os tempos gráficos." help="Adicione ativos pela busca abaixo ou pelo ícone de marcador em qualquer ativo da plataforma. Use a estrela para colocar um ativo Em destaque e acompanhá-lo no topo da página." />

      <div className="card pad" style={{ marginBottom: 16 }}>
        <div className="row gap-8" style={{ marginBottom: 12, fontWeight: 600 }}><BookmarkPlus size={16} style={{ color: 'var(--brand)' }} /> Adicionar ativo</div>
        <SearchBox onPick={add} compact placeholder="Busque qualquer ativo: PETR4, Solana, Apple, Dólar, MXRF11…" />
      </div>

      {!list.length ? (
        <div className="card"><Empty icon={<Briefcase size={20} />} title="Sua lista está vazia">Busque um ativo acima ou toque no ícone de marcador em qualquer ativo da Treend para adicioná-lo aqui.</Empty></div>
      ) : (
        <>
          {featured.length > 0 && (
            <section className="my-feat-wrap">
              <div className="row between" style={{ marginBottom: 12 }}>
                <div className="row gap-8" style={{ fontWeight: 650 }}><Star size={16} className="my-star-on" /> Em destaque <span className="tiny faint mono">{featured.length}</span></div>
                <span className="tiny faint">Ativos que você está monitorando com mais atenção</span>
              </div>
              <div className="my-feat">
                {featured.map((a) => {
                  const l = live?.[a.symbol]
                  const d1 = l?.frames.find((x) => x.key === 'd1')?.index ?? null
                  const z = zoneOf(d1)
                  return (
                    <article key={a.symbol} data-sym={a.symbol} data-group="feat" className="my-feat-card" style={{ ['--c' as string]: z.c }} onClick={() => open(a)} role="button">
                      <div className="row between" style={{ alignItems: 'flex-start' }}>
                        <span className="row gap-8" style={{ minWidth: 0 }}>
                          <Grip sym={a.symbol} />
                          <span className="asset-logo" style={{ width: 38, height: 38 }}>{a.logo ? <img src={a.logo} alt="" /> : <b style={{ fontSize: 12 }}>{a.ticker.slice(0, 2)}</b>}</span>
                          <span style={{ minWidth: 0 }}><b>{a.ticker}</b><div className="tiny faint my-feat-name">{a.name}</div></span>
                        </span>
                        <button className="icon-btn my-star on" title="Remover do destaque" aria-label="Remover do destaque" onClick={(e) => { e.stopPropagation(); feature(a, false) }}><Star size={16} /></button>
                      </div>
                      <div className="my-feat-mid">
                        <div><span className="tiny faint">Índice diário</span><b className="mono my-feat-idx">{d1 == null ? '—' : Math.round(d1)}</b></div>
                        <div style={{ textAlign: 'right' }}><span className="tiny faint">Preço</span><b className="mono">{isLoading ? '…' : l?.price != null ? `${a.currency} ${num(l.price, l.price < 10 ? 4 : 2)}` : '—'}</b></div>
                      </div>
                      <div className="my-feat-tf">
                        {FRAMES.map((f) => {
                          const v = l?.frames.find((x) => x.key === f.key)?.index ?? null
                          return <span key={f.key} style={{ ['--c' as string]: zoneOf(v).c }}><i>{f.label}</i><b className="mono">{v == null ? '—' : Math.round(v)}</b></span>
                        })}
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}

          <div className="row between wrap gap-12" style={{ marginBottom: 14 }}>
          {!fxOnly && (
            <div className="hist-tabs" style={{ marginBottom: 0 }}>
              <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}><span>Todos</span><b className="mono">{rest.length}</b></button>
              {CLASS_LIST.filter((c) => count(c.key)).map((c) => <button key={c.key} className={tab === c.key ? 'on' : ''} onClick={() => setTab(c.key)}><span>{c.emoji} {c.label}</span><b className="mono">{count(c.key)}</b></button>)}
            </div>
          )}
            <Seg value={view} onChange={setView} options={[{ value: 'list', label: <span className="row gap-6" style={{ display: 'inline-flex', gap: 6 }}><List size={14} /> Lista</span> }, { value: 'logos', label: <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><LayoutGrid size={14} /> Logos</span> }, { value: 'heat', label: <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Grid3x3 size={14} /> Mapa</span> }]} />
          </div>

          {!items.length && !fx.length && <div className="card"><Empty icon={<Star size={20} />} title={rest.length ? 'Nenhum ativo nesta classe' : 'Todos os seus ativos estão em destaque'}>{rest.length ? 'Escolha outra classe acima.' : 'Toque na estrela de um ativo em destaque para devolvê-lo a esta lista.'}</Empty></div>}

          {view === 'logos' && items.length > 0 && (
            <div className="my-logos">
              {items.map((a) => {
                const d1 = live?.[a.symbol]?.frames.find((x) => x.key === 'd1')?.index ?? null
                const z = zoneOf(d1)
                return (
                  <button key={a.symbol} data-sym={a.symbol} data-group="list" className="my-logo" onClick={() => open(a)} title={a.name}>
                    <span className="my-logo-grip"><Grip sym={a.symbol} /></span>
                    <span className="my-logo-img">{a.logo ? <img src={a.logo} alt="" /> : <b>{a.ticker.slice(0, 3)}</b>}</span>
                    <b className="my-logo-t">{a.ticker}</b>
                    <span className="my-logo-star" role="button" title="Colocar em destaque" onClick={(e) => { e.stopPropagation(); feature(a, !a.featured) }}><Star size={13} /></span>
                    <span className="my-logo-dot" style={{ background: z.c }} title={d1 == null ? '' : `Índice diário ${Math.round(d1)}`} />
                  </button>
                )
              })}
            </div>
          )}

          {view !== 'list' && fx.length > 0 && <FxViews fx={fx} view={view} onOpen={(sym) => { setView('list'); setTimeout(() => document.getElementById(`fx-${sym}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60) }} />}
          {view === 'list' && fx.map(a => <section key={a.symbol} id={`fx-${a.symbol}`} style={{ marginBottom: 24, scrollMarginTop: 80 }}><div className="row between" style={{ marginBottom: 12 }}><b>{a.name} · Câmbio</b><button className="btn ghost sm" onClick={() => removeMine(a.symbol)}>Remover</button></div><FxAnalysis currency={a.ticker.split('/')[0]} /></section>)}
          {view === 'heat' && items.length > 0 && (
            <div className="card" style={{ overflowX: 'auto' }}>
              <div className="card-b">
                <table className="heat-table">
                  <thead><tr><th />{FRAMES.map((f) => <th key={f.key}>{f.label}</th>)}</tr></thead>
                  <tbody>
                    {items.map((a) => (
                      <tr key={a.symbol} data-sym={a.symbol} data-group="list">
                        <td className="lbl"><Grip sym={a.symbol} /><span className="row gap-8 ticker-link" role="button" onClick={() => open(a)}><span className="asset-logo" style={{ width: 22, height: 22 }}>{a.logo ? <img src={a.logo} alt="" /> : <b style={{ fontSize: 9 }}>{a.ticker.slice(0, 2)}</b>}</span><span>{a.ticker}</span></span><button className="icon-btn my-star" title="Colocar em destaque" aria-label="Colocar em destaque" onClick={() => feature(a, !a.featured)} style={{ marginLeft: 4 }}><Star size={14} /></button></td>
                        {FRAMES.map((f) => {
                          const v = live?.[a.symbol]?.frames.find((x) => x.key === f.key)?.index ?? null
                          if (v == null) return <td key={f.key}><div className="heat-cell" style={{ ['--c' as string]: 'var(--line-3)', ['--a' as string]: '0%', opacity: 0.45, cursor: 'default' }}><b>—</b><span>Sem dado</span></div></td>
                          const c = signal(v)
                          return <td key={f.key}><div className="heat-cell" onClick={() => setAlertFor({ a, f: f.key, v })} style={{ ['--c' as string]: c.color, ['--a' as string]: `${12 + (v / 100) * 26}%` }}><b className="mono">{Math.round(v)}</b><span>{v >= 70 ? 'Abaixo da média' : v >= 45 ? 'Neutro' : 'Esticado'}</span></div></td>
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {alertFor && <AssetAlertModal asset={{ symbol: alertFor.a.symbol, ticker: alertFor.a.ticker, name: alertFor.a.name, logo: alertFor.a.logo, cls: alertFor.a.cls }} frame={alertFor.f} current={alertFor.v} onClose={() => setAlertFor(null)} />}

          {view === 'list' && items.length > 0 && (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table className="hist-table my-table">
              <thead><tr><th>Ativo</th><th style={{ textAlign: 'right' }}>Preço</th>{FRAMES.map((f) => <th key={f.key} style={{ textAlign: 'center' }}>{f.label}</th>)}<th /></tr></thead>
              <tbody>
                {items.map((a) => {
                  const l = live?.[a.symbol]
                  return (
                    <tr key={a.symbol} data-sym={a.symbol} data-group="list" className="my-row" onClick={() => open(a)}>
                      <td>
                        <span className="row gap-8">
                          <Grip sym={a.symbol} />
                          <span className="asset-logo" style={{ width: 34, height: 34 }}>{a.logo ? <img src={a.logo} alt="" /> : <b style={{ fontSize: 12 }}>{a.ticker.slice(0, 2)}</b>}</span>
                          <span><b>{a.ticker}</b><div className="tiny faint">{a.name} · {CLASSES[a.cls].label}</div></span>
                        </span>
                      </td>
                      <td className="mono" style={{ textAlign: 'right' }}>{isLoading ? <Skel h={14} w={60} /> : l?.price != null ? `${a.currency} ${num(l.price, l.price < 10 ? 4 : 2)}` : '—'}</td>
                      {FRAMES.map((f) => {
                        const v = l?.frames.find((x) => x.key === f.key)?.index ?? null
                        const z = zoneOf(v)
                        return <td key={f.key} style={{ textAlign: 'center' }}><span className="my-idx" style={{ ['--c' as string]: z.c }}>{v == null ? '—' : Math.round(v)}</span></td>
                      })}
                      <td style={{ textAlign: 'right' }}><span className="my-actions"><button className="btn sm feat-btn" title="Colocar em destaque" onClick={(e) => { e.stopPropagation(); feature(a, !a.featured) }}><Star size={14} /> Destacar</button><button className="icon-btn" title="Remover de Meus ativos" onClick={(e) => { e.stopPropagation(); removeMine(a.symbol); toast(`${a.ticker} removido de Meus ativos`) }}><Trash2 size={15} /></button></span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          )}
        </>
      )}
    </div>
  )
}

/** Moedas (câmbio) nas visões Logos e Mapa: score do perfil por frequência, como no FxAnalysis. */
function FxViews({ fx, view, onOpen }: { fx: MyAsset[]; view: View; onOpen: (symbol: string) => void }) {
  const [profile] = useProfile()
  const { data: heat, isLoading } = useHeatmap()
  const { data: quotes } = useQuotes()
  const [alert, setAlert] = useState<{ ccy: string; f: string } | null>(null)
  const ccyOf = (a: MyAsset) => a.ticker.split('/')[0]
  const ok = (c: string) => (CURRENCIES as readonly string[]).includes(c)
  const badge = (c: string, size: number) => <span className="my-logo-img" style={size ? { width: size, height: size, fontSize: size * 0.55 } : undefined}>{quotes?.[c]?.flag ? <span style={{ fontSize: size ? size * 0.6 : 40, lineHeight: 1 }}>{quotes[c].flag}</span> : <b>{c}</b>}</span>
  return (
    <div style={{ marginBottom: 24 }}>
      {view === 'logos' && (
        <div className="my-logos">
          {fx.map((a) => {
            const c = ccyOf(a)
            const s = ok(c) ? pick(heat, profile, c, 'daily') : undefined
            const sg = s ? signal(s.heat_x) : null
            return (
              <button key={a.symbol} data-sym={a.symbol} data-group="list" className="my-logo" onClick={() => onOpen(a.symbol)} title={a.name}>
                {badge(c, 0)}
                <b className="my-logo-t">{c}/BRL</b>
                <span className="tiny faint mono">{quotes?.[c] ? `R$ ${num(quotes[c].bid, 4)}` : '—'}</span>
                <span className="my-logo-dot" style={{ background: sg?.color ?? 'var(--line-3)' }} title={s ? `Score diário ${Math.round(s.heat_x)} · ${sg?.label}` : 'Sem dado'} />
              </button>
            )
          })}
        </div>
      )}
      {view === 'heat' && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <div className="card-b">
            <table className="heat-table">
              <thead><tr><th />{FREQUENCIES.map((f) => <th key={f.key}>{f.label}</th>)}</tr></thead>
              <tbody>
                {fx.map((a) => {
                  const c = ccyOf(a)
                  return (
                    <tr key={a.symbol}>
                      <td className="lbl"><span className="row gap-8 ticker-link" role="button" onClick={() => onOpen(a.symbol)}>{badge(c, 22)}<span>{c}/BRL</span></span></td>
                      {FREQUENCIES.map((f) => {
                        const s = ok(c) ? pick(heat, profile, c, f.key) : undefined
                        if (!s) return <td key={f.key}><div className="heat-cell" style={{ ['--c' as string]: 'var(--line-3)', ['--a' as string]: '0%', opacity: 0.45, cursor: 'default' }}><b>{isLoading ? '…' : '—'}</b><span>{isLoading ? 'Carregando' : 'Sem dado'}</span></div></td>
                        const sg = signal(s.heat_x)
                        return <td key={f.key}><div className="heat-cell" onClick={() => setAlert({ ccy: c, f: f.key })} style={{ ['--c' as string]: sg.color, ['--a' as string]: `${12 + (s.heat_x / 100) * 26}%` }}><b className="mono">{Math.round(s.heat_x)}</b><span>{sg.label}</span></div></td>
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {alert && <AlertModal currency={alert.ccy} frequency={alert.f} profile={profile} onClose={() => setAlert(null)} />}
    </div>
  )
}
