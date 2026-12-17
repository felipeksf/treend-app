import { useState, type ReactNode } from 'react'
import { signal } from '../lib/fx'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Gauge, Seg } from './ui'

/* Visualização "Blocos clássicos": a leitura do app clássico da Treend — cada ativo com as 5 janelas em blocos
 * completos (score, confiança e cenário pelas mesmas faixas do clássico), nas cores e layout do novo app. */

export type View = 'cards' | 'blocks' | 'logos'
const KEY = 'treend-v2-panel-view'
export function useView(): [View, (v: View) => void] {
  const [v, setV] = useState<View>(() => { try { return (localStorage.getItem(KEY) as View | null) === 'blocks' ? 'blocks' : localStorage.getItem(KEY) === 'logos' ? 'logos' : 'cards' } catch { return 'cards' } })
  return [v, (n) => { setV(n); try { localStorage.setItem(KEY, n) } catch { /* ignore */ } }]
}
export const ViewSwitch = ({ value, onChange, logos = false }: { value: View; onChange: (v: View) => void; logos?: boolean }) => (
  <Seg value={!logos && value === 'logos' ? 'cards' : value} onChange={onChange} options={[{ value: 'cards', label: 'Cards' }, { value: 'blocks', label: 'Painel' }, ...(logos ? [{ value: 'logos' as View, label: 'Logos' }] : [])]} />
)

export const WINDOWS = ['Última hora', '1x ao dia', '1x na semana', '2x no mês', '1x ao mês']
/** One window reading: index (heat_x) plus, when the source has them, heat_y, volatility and momentum. */
export type Reading = number | { x: number; y?: number | null; vol?: number | null; mom?: number | null }
export type BlockRow = { id: string; title: ReactNode; sub?: ReactNode; right?: ReactNode; scores: (Reading | null)[]; onOpen?: () => void; onBlock?: (i: number) => void }

export const LEGEND = [
  { t: 'Mínima', c: 'var(--down)', r: '0–19' }, { t: 'Muito baixa', c: 'var(--orange)', r: '20–35' }, { t: 'Baixa', c: 'var(--orange)', r: '36–44' },
  { t: 'Moderada', c: 'var(--amber)', r: '45–49' }, { t: 'Moderada-Alta', c: 'var(--lime)', r: '50–79' }, { t: 'Alta', c: 'var(--up)', r: '80–89' }, { t: 'Muito Alta', c: 'var(--up)', r: '90–100' },
]

// Same texts and thresholds as the classic HeatmapBlock.
const classic = (x: number) =>
  x >= 90 ? { zone: 'Zona muito alta', tip: 'Leitura muito alta na janela.', up: true } :
  x >= 80 ? { zone: 'Zona alta', tip: 'Leitura alta na janela.', up: true } :
  x >= 50 ? { zone: 'Zona moderada-alta', tip: 'Leitura moderada para alta.', up: true } :
  x >= 45 ? { zone: 'Zona intermediária', tip: 'Leitura neutra.', up: true } :
  x >= 20 ? { zone: 'Zona baixa', tip: 'Leitura baixa na janela.', up: false } :
  { zone: 'Zona mínima', tip: 'Leitura mínima na janela.', up: false }
const zoneMsg = (x: number) => (x <= 20 ? 'Leitura mínima na janela' : x <= 40 ? 'Leitura baixa na janela' : x <= 60 ? 'Leitura neutra na janela' : x <= 80 ? 'Leitura moderada-alta na janela' : 'Leitura alta na janela')

function Block({ label, r, onClick }: { label: string; r: Reading | null; onClick?: () => void }) {
  if (r == null) return <div className="cb-block off"><div className="cb-top"><b>{label}</b></div><div className="cb-empty">sem dado</div></div>
  const v = typeof r === 'number' ? { x: r } : r
  const x = v.x, g = signal(x), c = classic(x)
  const y = v.y ?? 55
  const vol = v.vol ? v.vol : Math.abs(x - 50) / 50 * 3 + 0.5
  const mom = v.mom ? v.mom : (x - 50) / 50 * 1.5
  const extreme = x <= 20 || x >= 85
  return (
    <button type="button" className={`cb-block ${extreme ? 'extreme' : ''}`} style={{ ['--c' as string]: g.color }} onClick={onClick}>
      <div className="cb-top"><b>{label}</b></div><span className="cb-pill">● {g.label}</span>
      <div className="cb-zone">{c.up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}{c.zone}</div>
      <p className="cb-tip">{c.tip}</p>
      <div className="cb-mid">
        <Gauge value={x} color={g.color} size={120} label={g.summary.toUpperCase()} />
        <div className="cb-stats">
          <div><b>{vol.toFixed(1)}%</b><i title="Volatilidade">Volat.</i></div>
          <div><b style={{ color: mom >= 0 ? 'var(--up)' : 'var(--down)' }}>{mom >= 0 ? '+' : ''}{mom.toFixed(1)}</b><i title="Momentum">Mom.</i></div>
          <div><b>{Math.round(x)}/100</b><i>Score</i></div>
        </div>
      </div>
      <div className="cb-field" title={zoneMsg(x)}>
        <span className="cb-dot" style={{ left: `${x}%`, top: `${Math.min(92, Math.max(8, y))}%` }} />
      </div>
      <div className="cb-leg"><span><i style={{ background: 'var(--down)' }} />Leitura baixa</span><span><i style={{ background: 'var(--amber)' }} />Neutro</span><span><i style={{ background: 'var(--up)' }} />Leitura alta</span></div>
    </button>
  )
}

export default function ClassicBlocks({ rows, labels = WINDOWS }: { rows: BlockRow[]; labels?: string[] }) {
  return (
    <div className="stack gap-16">
      {rows.map((r) => (
        <div key={r.id} className="card cb-card">
          <div className="cb-head" onClick={r.onOpen} style={{ cursor: r.onOpen ? 'pointer' : undefined }}>
            <div style={{ minWidth: 0 }}><b className="cb-title">{r.title}</b>{r.sub && <div className="tiny faint cb-sub">{r.sub}</div>}</div>
            {r.right}
          </div>
          <div className="cb-grid">
            {labels.map((l, i) => <Block key={l} label={l} r={r.scores[i] ?? null} onClick={() => r.onBlock?.(i)} />)}
          </div>
        </div>
      ))}
      <div className="row wrap" style={{ gap: 14, paddingLeft: 4 }}>
        {LEGEND.map((l) => <span key={l.t} className="row small muted" style={{ gap: 7 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: l.c }} />{l.t} <span className="faint mono tiny">{l.r}</span></span>)}
      </div>
    </div>
  )
}
