import FxProfileSwitch from './FxProfileSwitch'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CURRENCIES, FREQUENCIES, pick, signal, useHeatmap } from '../lib/heatmap'
import { useQuotes } from '../lib/rates'
import { useProfile } from '../lib/fxProfile'
import { Gauge, Skel } from './ui'
import AlertModal from './AlertModal'
import { num } from '../lib/format'

/** FX scores are already calibrated for each profile by the classic backend. Never invert them. */
export default function FxAnalysis({ currency = 'USD' }: { currency?: string }) {
  const [profile, setProfile] = useProfile()
  const { data, isLoading, isError, refetch } = useHeatmap()
  const { data: quotes } = useQuotes()
  const [frequency, setFrequency] = useState<string | null>(null)
  const supported = (CURRENCIES as readonly string[]).includes(currency)
  return <div className="stack gap-16">
    <div className="card pad">
      <div className="row between wrap gap-12"><h2>{currency}/BRL · Câmbio</h2><b className="mono">{quotes?.[currency] ? `R$ ${num(quotes[currency].bid, 4)}` : '—'}</b></div>
      <p className="small muted" style={{ margin: '12px 0' }}>Scores por perfil e frequência de operação. Quanto maior o score, mais favorável o cenário para o perfil selecionado.</p>
      <FxProfileSwitch value={profile} onChange={setProfile} />
    </div>
    {!supported && <div className="card pad">Esta moeda não possui score no câmbio do app clássico.</div>}
    {isError && <div className="card pad">Não foi possível carregar os scores de câmbio. <button className="btn" onClick={() => refetch()}>Tentar de novo</button></div>}
    {supported && <div className="frame-grid">{FREQUENCIES.map(f => {
      const score = pick(data, profile, currency, f.key)
      const sg = score ? signal(score.heat_x) : null
      return isLoading ? <Skel key={f.key} h={260} /> : <button key={f.key} className="card frame-card" disabled={!score} onClick={() => setFrequency(f.key)} style={{ ['--c' as string]: sg?.color ?? 'var(--text-3)', textAlign: 'center' }}>
        <div className="small muted">{f.label}</div>
        {score && sg ? <><Gauge value={score.heat_x} color={sg.color} size={150} label="CONFIANÇA" /><div style={{ color: sg.color }}>{sg.label}</div><div className="small muted">{sg.summary}</div></> : <div className="muted" style={{ padding: 50 }}>Sem dados</div>}
      </button>
    })}</div>}
    {supported && <Link className="btn" to={`/projecoes?ccy=${currency}&f=daily`}>Ver projeções de câmbio</Link>}
    {frequency && <AlertModal currency={currency} profile={profile} frequency={frequency} onClose={() => setFrequency(null)} />}
  </div>
}
