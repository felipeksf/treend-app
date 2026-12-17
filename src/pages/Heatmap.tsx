import FxProfileSwitch from '../components/FxProfileSwitch'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CLASSES } from '../lib/classes'
import { useClassTabs } from '../components/ClassTabs'
import { Access } from './StocksInvest'
import Gate from '../components/Gate'
import { TopSliders } from '../components/Sliders'
import { Grid3x3 } from 'lucide-react'
import { CURRENCIES, FREQUENCIES, pick, signal, useHeatmap, volatility, momentum, type HeatScore } from '../lib/heatmap'
import { useQuotes } from '../lib/rates'
import { Gauge, PageHeader, Skel, Hint } from '../components/ui'
import { num, timeAgo } from '../lib/format'
import { useProfile } from './Dashboard'
import AlertModal from '../components/AlertModal'
import ClassicBlocks, { useView, ViewSwitch } from '../components/ClassicBlocks'
import { HELP } from '../lib/help'

const LEGEND = [
  { t: 'Crítica', c: 'var(--down)', r: '0–19' },
  { t: 'Muito baixa', c: 'var(--orange)', r: '20–35' },
  { t: 'Baixa', c: 'var(--orange)', r: '36–44' },
  { t: 'Moderada', c: 'var(--amber)', r: '45–49' },
  { t: 'Moderada-Alta', c: 'var(--lime)', r: '50–79' },
  { t: 'Alta', c: 'var(--up)', r: '80–89' },
  { t: 'Muito Alta', c: 'var(--up)', r: '90–100' },
]

export function FxHeatmap() {
  const [profile, setProfile] = useProfile()
  const { data, isLoading } = useHeatmap()
  const { data: q } = useQuotes()
  const nav = useNavigate()
  const [focus, setFocus] = useState<HeatScore | null>(null)
  const [alertFor, setAlertFor] = useState<HeatScore | null>(null)
  const [view, setView] = useView()

  const updated = data?.length ? data.reduce((a, b) => (a.published_at > b.published_at ? a : b)).published_at : null
  const sel = focus && focus.profile_type === profile ? pick(data, profile, focus.currency, focus.frequency) : pick(data, profile, 'USD', 'daily')
  const sg = signal(sel?.heat_x ?? 50)

  return (
    <div className="page">
      <PageHeader
        eyebrow={<><Grid3x3 size={13} /> Mapa de calor</>}
        title="Todo o mercado,"
        accent="em um olhar."
        sub={<>Índice de confiança de 0 a 100 para cada moeda e janela de operação. {updated && <span className="faint">Atualizado há {timeAgo(updated)}.</span>}</>}
        actions={<div className="row gap-8 wrap"><ViewSwitch value={view} onChange={setView} /><FxProfileSwitch value={profile} onChange={(v) => { setProfile(v); setFocus(null) }} /></div>}
      />

      <TopSliders />
      {view === 'blocks' ? (isLoading ? <Skel h={380} /> : (
        <ClassicBlocks labels={FREQUENCIES.map((f) => f.label)} rows={CURRENCIES.map((c) => ({
          id: c, title: <span className="row gap-8"><span className="flag">{q?.[c]?.flag ?? '•'}</span>{c}</span>, sub: 'Índice de confiança por janela de operação',
          right: <b className="mono">R$ {q?.[c] ? num(q[c].bid, 4) : '—'}</b>,
          scores: FREQUENCIES.map((f) => { const h = pick(data, profile, c, f.key); return h ? { x: h.heat_x, y: h.heat_y, vol: volatility(h), mom: momentum(h) } : null }),
          onBlock: (i) => { const s = pick(data, profile, c, FREQUENCIES[i].key); if (s) setAlertFor(s) },
          onOpen: () => nav(`/projecoes?ccy=${c}&f=daily`),
        }))} />
      )) : (
      <div className="grid g-main">
        <div className="card" style={{ overflowX: 'auto' }}>
          <div className="card-b">
            {isLoading ? (
              <Skel h={380} />
            ) : (
              <table className="heat-table">
                <thead>
                  <tr>
                    <th />
                    {FREQUENCIES.map((f) => <th key={f.key}>{f.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {CURRENCIES.map((c) => (
                    <tr key={c}>
                      <td className="lbl"><span className="row gap-8"><span className="flag">{q?.[c]?.flag ?? '•'}</span>{c}</span></td>
                      {FREQUENCIES.map((f) => {
                        const s = pick(data, profile, c, f.key)
                        const x = s?.heat_x ?? 0
                        const g = signal(x)
                        const on = sel?.id === s?.id
                        return (
                          <td key={f.key}>
                            {s ? (
                              <div
                                className="heat-cell"
                                style={{ ['--c' as string]: g.color, ['--a' as string]: `${10 + Math.abs(x - 50) * 0.5}%`, outline: on ? '2px solid var(--text)' : undefined, outlineOffset: 2 }}
                                onClick={() => { setFocus(s); setAlertFor(s) }}
                              >
                                <b>{Math.round(x)}</b>
                                <span>{g.label}</span>
                              </div>
                            ) : (
                              <div className="heat-cell" style={{ ['--c' as string]: 'var(--line-3)', ['--a' as string]: '0%', opacity: 0.4 }}><b>—</b><span>sem dado</span></div>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="row wrap" style={{ gap: 16, marginTop: 18, paddingLeft: 6 }}>
              {LEGEND.map((l) => (
                <span key={l.t} className="row small muted" style={{ gap: 7 }}>
                  <i style={{ width: 10, height: 10, borderRadius: 3, background: l.c }} />{l.t} <span className="faint mono tiny">{l.r}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="card feature" style={{ alignSelf: 'start' }}>
          <div className="card-b stack gap-16">
            <div className="row between">
              <span className="small muted">{sel ? `${sel.currency} · ${FREQUENCIES.find((f) => f.key === sel.frequency)?.label}` : 'Selecione uma célula'}</span>
              <span className="pill tone" style={{ ['--c' as string]: sg.color }}><span className="d" />{sel ? sg.label : 'Sem dados'}</span>
            </div>
            <div style={{ display: 'grid', placeItems: 'center' }}>{sel ? <Gauge value={sel.heat_x} color={sg.color} size={200} label="CONFIANÇA" /> : <span className="muted">Sem dados</span>}</div>
            <div style={{ textAlign: 'center', fontSize: 18, fontWeight: 600, letterSpacing: '-0.02em', marginTop: -8 }}>{sel ? sg.summary : 'Sem dados'}</div>
            <div>
              <div className="kv"><span>Volatilidade<Hint text={HELP.volatility} /></span><b className="mono">{num(volatility(sel), 1)}%</b></div>
              <div className="kv"><span>Momentum<Hint text={HELP.momentum} /></span><b className="mono">{num(momentum(sel), 1)}</b></div>
              <div className="kv"><span>Cotação</span><b className="mono">R$ {sel && q?.[sel.currency] ? num(q[sel.currency].bid, 4) : '—'}</b></div>
            </div>
            <button className="btn primary" onClick={() => nav(`/projecoes?ccy=${sel?.currency ?? 'USD'}&f=${sel?.frequency ?? 'daily'}`)}>Ver projeções</button>
          </div>
        </div>
      </div>
      )}
      {alertFor && <AlertModal currency={alertFor.currency} frequency={alertFor.frequency} profile={profile} onClose={() => setAlertFor(null)} />}
    </div>
  )
}

/** Mapa de calor for every asset class: FX keeps the profile-calibrated grid, the others use the class board. */
export default function Heatmap() {
  const { k, tabs } = useClassTabs()
  const c = CLASSES[k]
  return (
    <>
      {tabs && <div className="page" style={{ paddingBottom: 0 }}>{tabs}</div>}
      {k === 'fx' ? <FxHeatmap /> : (
        <div className="page">
          <PageHeader eyebrow={<><Grid3x3 size={13} /> Mapa de calor</>} title="Todo o mercado," accent="em um olhar." sub={<>Índice Treend de 0 a 100 para {c.desc.charAt(0).toLowerCase() + c.desc.slice(1)}, em cinco tempos gráficos. Clique em um bloco para criar um radar.</>} />
          <Gate what="o mapa de calor"><Access key={k} market={k} /></Gate>
        </div>
      )}
    </>
  )
}
