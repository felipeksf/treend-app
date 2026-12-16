import { useState, type ReactNode } from 'react'
import { signal } from '../lib/fx'
import { Seg } from './ui'

/* Visualização "Blocos clássicos": a leitura do app clássico da Treend — cada ativo com as 5 janelas em blocos
 * completos (score, confiança e cenário pelas mesmas faixas do clássico), nas cores e layout do novo app. */

export type View = 'cards' | 'blocks'
const KEY = 'treend-v2-panel-view'
export function useView(): [View, (v: View) => void] {
  const [v, setV] = useState<View>(() => { try { return localStorage.getItem(KEY) === 'blocks' ? 'blocks' : 'cards' } catch { return 'cards' } })
  return [v, (n) => { setV(n); try { localStorage.setItem(KEY, n) } catch { /* ignore */ } }]
}
export const ViewSwitch = ({ value, onChange }: { value: View; onChange: (v: View) => void }) => (
  <Seg value={value} onChange={onChange} options={[{ value: 'cards', label: 'Cards' }, { value: 'blocks', label: 'Painel' }]} />
)

export const WINDOWS = ['Última hora', '1x ao dia', '1x na semana', '2x no mês', '1x ao mês']
export type BlockRow = { id: string; title: ReactNode; sub?: ReactNode; right?: ReactNode; scores: (number | null)[]; onOpen?: () => void; onBlock?: (i: number) => void }

export const LEGEND = [
  { t: 'Crítica', c: 'var(--down)', r: '0–19' }, { t: 'Atenção', c: 'var(--orange)', r: '20–35' }, { t: 'Cautela', c: 'var(--orange)', r: '36–44' },
  { t: 'Moderada', c: 'var(--amber)', r: '45–49' }, { t: 'Moderada-Alta', c: 'var(--lime)', r: '50–79' }, { t: 'Alta', c: 'var(--up)', r: '80–89' }, { t: 'Muito Alta', c: 'var(--up)', r: '90–100' },
]

export default function ClassicBlocks({ rows, labels = WINDOWS }: { rows: BlockRow[]; labels?: string[] }) {
  return (
    <div className="stack gap-12">
      {rows.map((r) => (
        <div key={r.id} className="card cb-card">
          <div className="cb-head" onClick={r.onOpen} style={{ cursor: r.onOpen ? 'pointer' : undefined }}>
            <div style={{ minWidth: 0 }}><b className="cb-title">{r.title}</b>{r.sub && <div className="tiny faint cb-sub">{r.sub}</div>}</div>
            {r.right}
          </div>
          <div className="cb-grid">
            {labels.map((l, i) => {
              const x = r.scores[i]
              if (x == null) return <div key={l} className="cb-block off"><i>{l}</i><b>—</b><span>sem dado</span></div>
              const g = signal(x)
              return (
                <button key={l} type="button" className="cb-block" style={{ ['--c' as string]: g.color }} onClick={() => r.onBlock?.(i)}>
                  <i>{l}</i><b>{Math.round(x)}</b><span>{g.label}</span><em>{g.summary}</em>
                </button>
              )
            })}
          </div>
        </div>
      ))}
      <div className="row wrap" style={{ gap: 14, paddingLeft: 4 }}>
        {LEGEND.map((l) => <span key={l.t} className="row small muted" style={{ gap: 7 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: l.c }} />{l.t} <span className="faint mono tiny">{l.r}</span></span>)}
      </div>
    </div>
  )
}
