import { ArrowLeftRight, Bitcoin, CircleDollarSign } from 'lucide-react'
import { CLASS_LIST, type ClassKey } from '../lib/classes'
import { useFxMode } from '../lib/fxMode'
import type { Asset } from '../lib/market'
import { SearchBox } from './Mercado'
import { addAlert } from '../lib/assetAlerts'
import { useState } from 'react'
import { isSector } from '../lib/coffeeMode'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BellRing, Plus, Radar as RadarIcon, Trash2, Zap, Mail, Crosshair } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { CURRENCIES, FREQUENCIES, PROFILES, pick, signal, useHeatmap } from '../lib/heatmap'
import { Empty, Modal, PageHeader, Seg, Skel, toast, Hint } from '../components/ui'
import Gate from '../components/Gate'
import { useNavigate } from 'react-router-dom'
import { ALERT_FRAMES, alertLabel, removeAlert, useAssetAlerts } from '../lib/assetAlerts'
import { dateBR } from '../lib/format'
import Select from '../components/Select'
import { HELP } from '../lib/help'

const BUYERS: string[] = ['importador', 'agente_turismo'] // perfis que compram moeda
type Alert = { id: string; profile_type: string; currency: string; frequency: string; target_zone: string; enabled: boolean; max_alerts_per_day: number; created_at: string }

export default function Radar() {
  const [fxOnly] = useFxMode()
  // USDT: opção própria no drop-down (cripto USDT/BRL já escolhido), com Quero comprar / Quero vender.
  const [usdtSel, setUsdtSel] = useState(() => { try { return localStorage.getItem('treend-v2-usdt-mode') === '1' } catch { return false } })
  const [aclsState, setAcls] = useState<ClassKey>(usdtSel ? 'crypto' : isSector() ? 'commod' : 'fx')
  const acls: ClassKey = fxOnly ? 'fx' : aclsState
  const [picked, setPicked] = useState<Asset | null>(usdtSel ? USDT_ASSET : null)
  const [aframe, setAframe] = useState('d1')
  const [atarget, setAtarget] = useState(80)
  const [aside, setAside] = useState<'buy' | 'sell'>('buy')
  const { session } = useAuth()
  const qc = useQueryClient()
  const { data: heat } = useHeatmap()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ profile_type: 'importador', currency: 'USD', frequency: 'daily', zone: '3', max: 3 })

  const { data, isLoading } = useQuery({
    queryKey: ['alerts'],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await supabase.from('radar_alerts').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as Alert[]
    },
  })

  const refresh = () => qc.invalidateQueries({ queryKey: ['alerts'] })
  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('radar_alerts').insert({ user_id: session!.user.id, profile_type: form.profile_type, currency: form.currency, frequency: form.frequency, target_zone: `proj_${form.zone}`, enabled: true, max_alerts_per_day: form.max })
      if (error) throw error
    },
    onSuccess: () => { refresh(); setOpen(false); toast('Alerta criado — monitorando 24/7') },
    onError: (e) => toast((e as Error).message),
  })
  const toggle = useMutation({
    mutationFn: async (a: Alert) => { const { error } = await supabase.from('radar_alerts').update({ enabled: !a.enabled }).eq('id', a.id); if (error) throw error },
    onSuccess: refresh,
  })
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('radar_alerts').delete().eq('id', id); if (error) throw error },
    onSuccess: () => { refresh(); toast('Alerta removido') },
  })

  const label = (k: string, list: readonly { key: string; label: string }[]) => list.find((x) => x.key === k)?.label ?? k

  return (
    <div className="page">
      <PageHeader eyebrow={<><RadarIcon size={13} /> Radar inteligente</>} title="Deixe o mercado" accent="vir até você." sub="Configure um gatilho e nosso agente monitora 24/7. Quando o cenário ideal aparecer, você recebe e-mail e push." actions={session && <button className="btn primary btn-alert" onClick={() => setOpen(true)}><Plus /> Novo alerta</button>} />

      <div className="grid g-3" style={{ marginBottom: 16 }}>
        {[
          { i: Crosshair, t: 'Defina o gatilho', d: 'Perfil, moeda, janela e a zona de projeção alvo.' },
          { i: RadarIcon, t: 'Monitoramento 24/7', d: 'O agente analisa o mercado na frequência escolhida.' },
          { i: Mail, t: 'Alerta instantâneo', d: 'E-mail e push com o cenário e a economia estimada.' },
        ].map((s, n) => (
          <div key={s.t} className="card pad row" style={{ alignItems: 'flex-start', gap: 14 }}>
            <div className="flag" style={{ width: 38, height: 38, borderRadius: 12, color: 'var(--brand)', background: 'var(--brand-soft)' }}><s.i size={17} /></div>
            <div><div className="tiny faint mono">0{n + 1}</div><div style={{ fontWeight: 600 }}>{s.t}</div><div className="small muted">{s.d}</div></div>
          </div>
        ))}
      </div>

      <Gate what="seus alertas">
        <div className="card">
          <div className="card-h" style={{ paddingBottom: 12 }}><h3><BellRing /> Alertas ativos <span className="pill">{data?.filter((a) => a.enabled).length ?? 0}</span></h3></div>
          {isLoading && <div className="card-b"><Skel h={60} /></div>}
          {!isLoading && !data?.length && (
            <Empty icon={<RadarIcon size={20} />} title="Nenhum alerta configurado">
              Crie seu primeiro alerta e seja avisado automaticamente.
              <div style={{ marginTop: 14 }}><button className="btn primary btn-alert" onClick={() => setOpen(true)}><Plus /> Criar alerta</button></div>
            </Empty>
          )}
          {data?.map((a) => {
            const s = pick(heat, a.profile_type, a.currency, a.frequency)
            const g = signal(s?.heat_x ?? 50)
            return (
              <div key={a.id} className="list-row" style={{ opacity: a.enabled ? 1 : 0.55 }}>
                <div className="flag" style={{ width: 38, height: 38, borderRadius: 12 }}><Zap size={16} style={{ color: a.enabled ? 'var(--brand)' : 'var(--text-3)' }} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{a.currency} · {label(a.profile_type, PROFILES)} · Zona {a.target_zone.replace('proj_', '')}</div>
                  <div className="tiny faint">{label(a.frequency, FREQUENCIES)} · até {a.max_alerts_per_day}/dia · criado {dateBR(a.created_at)}</div>
                </div>
                <span className="pill tone hide-m" style={{ ['--c' as string]: g.color }}><span className="d" />Agora: {g.label}</span>
                <button className={`btn sm ${a.enabled ? '' : 'primary'}`} onClick={() => toggle.mutate(a)}>{a.enabled ? 'Pausar' : 'Ativar'}</button>
                <button className="icon-btn" title="Excluir" onClick={() => confirm('Excluir este alerta?') && remove.mutate(a.id)}><Trash2 /></button>
              </div>
            )
          })}
        </div>
      </Gate>

      {!fxOnly && <AssetRadars />}

      <Modal open={open} onClose={() => setOpen(false)}>
        <h3>Novo alerta</h3>
        <p className="small muted" style={{ marginTop: 0 }}>Você será notificado quando a cotação atingir a zona escolhida.</p>
        <div className="stack gap-16" style={{ marginTop: 18 }}>
          <div className="field"><label>Seu objetivo<Hint text="Quero comprar: avisa quando o preço está abaixo da média (bom para comprar, visão do importador). Quero vender: avisa quando o preço está esticado (bom para vender, visão do exportador)." /></label>
            <Seg value={acls === 'fx' ? (BUYERS.includes(form.profile_type) ? 'buy' : 'sell') : aside} onChange={(v) => { setAside(v as 'buy' | 'sell'); if (acls === 'fx') setForm({ ...form, profile_type: v === 'buy' ? 'importador' : 'exportador' }) }} options={[{ value: 'buy', label: 'Quero comprar' }, { value: 'sell', label: 'Quero vender' }]} />
          </div>
          {!fxOnly && <div className="field"><label>Classe de ativo<Hint text="Escolha o mercado do alerta. Câmbio usa as zonas de preço por perfil; as demais classes acompanham o índice Treend do ativo no tempo gráfico escolhido." /></label><Select value={usdtSel ? 'usdt' : acls} onChange={(v) => { if (v === 'usdt') { setUsdtSel(true); setAcls('crypto'); setPicked(USDT_ASSET) } else { setUsdtSel(false); setAcls(v as ClassKey); setPicked(null) } }} options={[...CLASS_LIST.filter((c) => !isSector() || c.key === 'commod').map((c) => ({ value: c.key, label: classOpt(c.key, c.emoji, c.label) })), ...(isSector() ? [] : [{ value: 'usdt', label: <span className="row gap-8"><CircleDollarSign size={16} color="#26a17b" /> USDT (dólar digital)</span> }])]} /></div>}
          {acls === 'fx' ? (<>
          <div className="field"><label>Perfil<Hint text={HELP.profile} /></label><Select value={form.profile_type} onChange={(v) => setForm({ ...form, profile_type: v })} options={PROFILES.filter((p) => BUYERS.includes(p.key) === (acls === 'fx' ? BUYERS.includes(form.profile_type) : aside === 'buy')).map((p) => ({ value: p.key, label: p.label }))} /></div>
          <div className="field"><label>Moeda</label><Seg value={form.currency} onChange={(v) => setForm({ ...form, currency: v })} options={CURRENCIES.map((c) => ({ value: c, label: c }))} /></div>
          <div className="field"><label>Janela<Hint text={HELP.frequency} /></label><Select value={form.frequency} onChange={(v) => setForm({ ...form, frequency: v })} options={FREQUENCIES.map((f) => ({ value: f.key, label: f.label }))} /></div>
          <div className="field"><label>Zona alvo<Hint text={HELP.zones} /></label><Seg value={form.zone} onChange={(v) => setForm({ ...form, zone: v })} options={['1', '2', '3', '4', '5', '6'].map((z) => ({ value: z, label: `Z${z}` }))} /><span className="tiny faint">Zonas mais altas são mais raras e mais vantajosas.</span></div>
          <div className="field"><div className="row between"><label>Máximo de alertas por dia</label><b className="mono">{form.max}</b></div><input type="range" min={1} max={10} value={form.max} onChange={(e) => setForm({ ...form, max: +e.target.value })} /></div>
          <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
            <button className="btn ghost" onClick={() => setOpen(false)}>Cancelar</button>
            <button className="btn primary btn-alert" disabled={create.isPending} onClick={() => create.mutate()}>Criar alerta</button>
          </div>
          </>) : (<>
            <div className="field"><label>Ativo</label>
              {picked ? (
                <div className="row gap-8 between" style={{ padding: '10px 12px', border: '1px solid var(--line)', borderRadius: 12 }}>
                  <span className="row gap-8"><span className="asset-logo" style={{ width: 30, height: 30 }}>{picked.logo ? <img src={picked.logo} alt="" /> : <b style={{ fontSize: 11 }}>{picked.ticker.slice(0, 2)}</b>}</span><span><b>{picked.ticker}</b><div className="tiny faint">{picked.name}</div></span></span>
                  <button className="btn sm ghost" onClick={() => setPicked(null)}>Trocar</button>
                </div>
              ) : <SearchBox key={acls} cls={acls} compact onPick={setPicked} />}
            </div>
            <div className="field"><label>Tempo gráfico<Hint text="O radar acompanha o índice Treend no tempo gráfico escolhido." /></label><Seg value={aframe} onChange={setAframe} options={ALERT_FRAMES.map((x) => ({ value: x.key, label: x.label }))} /></div>
            <div className="field">
              {usdtSel && <span className="tiny faint">{aside === 'buy' ? 'Quero comprar USDT: avisa quando o USDT estiver abaixo da média (bom para converter reais em USDT).' : 'Quero vender USDT: avisa quando o USDT estiver esticado (bom para converter USDT em reais).'}</span>}
              <div className="row between"><label>{aside === 'buy' ? 'Avise quando o índice de compra chegar a' : 'Avise quando o índice de venda chegar a'}</label><b className="mono" style={{ fontSize: 18 }}>{atarget}</b></div>
              <input type="range" min={50} max={100} step={5} value={atarget} onChange={(e) => setAtarget(+e.target.value)} />
              <div className="row between tiny faint"><span>50 · interessante</span><span>100 · máxima</span></div>
            </div>
            <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
              <button className="btn ghost" onClick={() => setOpen(false)}>Cancelar</button>
              <button className="btn primary" disabled={!picked} onClick={async () => {
                if (!picked) return
                if ('Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission() } catch { /* ignore */ } }
                addAlert({ symbol: picked.symbol, ticker: picked.ticker, name: picked.name, logo: picked.logo, cls: acls, frame: aframe, target: aside === 'sell' ? -atarget : atarget, notify: true })
                toast('Radar criado — avisaremos quando a meta for atingida'); setOpen(false); setPicked(usdtSel ? USDT_ASSET : null)
              }}>Criar alerta</button>
            </div>
          </>)}
        </div>
      </Modal>
    </div>
  )
}

/** Ícone de cada classe no drop-down: câmbio com ícone de câmbio, cripto com o Bitcoin dourado. */
const classOpt = (k: string, emoji: string, label: string) => (
  <span className="row gap-8">{k === 'fx' ? <ArrowLeftRight size={16} color="#2453e0" /> : k === 'crypto' ? <Bitcoin size={16} color="#f7931a" /> : <span>{emoji}</span>} {label}</span>
)
const USDT_ASSET: Asset = { symbol: 'BINANCE:USDTBRL', ticker: 'USDT/BRL', name: 'Tether (USDT) em reais', logo: null, sub: 'Cripto', currency: 'BRL' }

function AssetRadars() {
  const list = useAssetAlerts()
  const nav = useNavigate()
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-h"><h3><Zap /> Radares de ativos <span className="pill">{list.length}</span><Hint text="Radares criados em qualquer mercado (ações, stocks, cripto, commodities, FIIs, câmbio). Verificados a cada 2 minutos enquanto a Treend estiver aberta, com aviso na tela e notificação do navegador." /></h3><button className="btn ghost sm" onClick={() => nav('/mercado')}>Analisar um ativo</button></div>
      {!list.length ? <Empty icon={<Zap size={20} />} title="Nenhum radar de ativo">Abra qualquer ativo em Analisar ativo ou clique em um bloco do mapa de um mercado para criar.</Empty> : list.map((a) => (
        <div key={a.id} className="list-row">
          <span className="asset-logo" style={{ width: 34, height: 34 }}>{a.logo ? <img src={a.logo} alt="" /> : <b style={{ fontSize: 11 }}>{a.ticker.slice(0, 2)}</b>}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600 }}>{a.ticker} <span className="tiny faint">· {a.name}</span></div>
            <div className="tiny faint">{ALERT_FRAMES.find((f) => f.key === a.frame)?.label} · {alertLabel(a)}{a.lastIndex != null ? ` · índice agora ${Math.round(a.lastIndex)}` : ''}{a.lastFired ? ` · disparou em ${dateBR(`${a.lastFired}T12:00`)}` : ''}</div>
          </div>
          <button className="icon-btn" title="Excluir radar" onClick={() => removeAlert(a.id)}><Trash2 /></button>
        </div>
      ))}
    </div>
  )
}
