import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Banknote, ChevronRight, CircleDollarSign, Coffee, Factory, Layers, Shapes, X, type LucideIcon } from 'lucide-react'
import { useCoffee, useMarket, useSteel, useUsdt } from '../lib/coffeeMode'
import { useFxMode } from '../lib/fxMode'
import { resetUniverse } from '../lib/market'
import { marketByKey } from '../lib/marketModesData'
import { useFavModes } from '../lib/favModes'

type Mode = { key: string; label: string; desc: string; icon: LucideIcon; on: boolean; set: (on: boolean) => void; home: string; sector?: boolean }

/** Liga/desliga qualquer modo (os 4 originais ou um modo de mercado) e leva para a tela inicial dele. */
export function useModeSwitch() {
  const [coffee, setCoffee] = useCoffee()
  const [steel, setSteel] = useSteel()
  const [usdt, setUsdt] = useUsdt()
  const [fx, setFx] = useFxMode()
  const [mkt, setMkt] = useMarket()
  const nav = useNavigate()
  const qc = useQueryClient()
  const active = coffee ? 'cafe' : steel ? 'aco' : usdt ? 'usdt' : fx ? 'cambio' : mkt
  const toggle = (key: string, on?: boolean) => {
    const next = on ?? active !== key
    const wasSector = coffee || steel || !!mkt
    if (key === 'cafe') setCoffee(next)
    else if (key === 'aco') setSteel(next)
    else if (key === 'usdt') setUsdt(next)
    else if (key === 'cambio') setFx(next)
    else setMkt(next ? key : null)
    const sector = key === 'cafe' || key === 'aco' || !!marketByKey(key)
    // as listas de "commodities" mudam de sentido com os modos de setor: nunca reaproveitar as linhas do outro modo
    if (sector || wasSector) {
      resetUniverse()
      qc.removeQueries({ predicate: (q) => q.queryKey[0] === 'asset-search' || q.queryKey[0] === 'ticker' || (q.queryKey[0] === 'class-scan' && q.queryKey[1] === 'commod') })
    }
    const home = key === 'cafe' ? '/cafe' : key === 'aco' ? '/aco' : key === 'usdt' ? '/usdt' : key === 'cambio' ? '/mercado' : `/modo/${key}`
    nav(next ? home : '/mercado')
  }
  return { active, toggle }
}

/** Sidecar: um único item "Modos" que abre uma mini-popup sobreposta com a lista de modos e as chavinhas. */
export default function ModesMenu() {
  const [open, setOpen] = useState(false)
  const { active: activeKey, toggle } = useModeSwitch()
  const box = useRef<HTMLDivElement>(null)
  const mk = marketByKey(activeKey)
  const { favs } = useFavModes()

  const modes: Mode[] = [
    // fixos no Sidecar: só câmbio e USDT; café, aço e os demais ficam na tela Modos (aparecem aqui só quando favoritados)
    ...(['cafe', 'aco'] as const).filter((k) => favs.includes(k)).map((k) => (k === 'cafe'
      ? { key: 'cafe', label: 'Modo café', desc: 'Contratos, saca e câmbio do café', icon: Coffee, on: activeKey === 'cafe', set: () => {}, home: '/cafe', sector: true }
      : { key: 'aco', label: 'Modo aço', desc: 'Minério, aço, metais e siderúrgicas', icon: Factory, on: activeKey === 'aco', set: () => {}, home: '/aco', sector: true })),
    { key: 'cambio', label: 'Modo câmbio', desc: 'A plataforma inteira só com moedas', icon: Banknote, on: activeKey === 'cambio', set: () => {}, home: '/mercado' },
    { key: 'usdt', label: 'Modo USDT', desc: 'Para quem converte reais em USDT', icon: CircleDollarSign, on: activeKey === 'usdt', set: () => {}, home: '/usdt' },
    // o modo de mercado ligado aparece aqui para poder ser desligado; a lista completa fica na tela Modos
    ...favs.map((k) => marketByKey(k)).filter((m): m is NonNullable<typeof m> => !!m).map((m) => ({ key: m.key, label: m.label, desc: m.desc, icon: Shapes, on: activeKey === m.key, set: () => {}, home: `/modo/${m.key}`, sector: true })),
  ]
  // o modo ligado aparece no botão Modos mesmo quando não está nos favoritos
  const active: { label: string; icon: LucideIcon } | undefined = modes.find((m) => m.on)
    ?? (activeKey === 'cafe' ? { label: 'Modo café', icon: Coffee } : activeKey === 'aco' ? { label: 'Modo aço', icon: Factory } : mk ? { label: `Modo ${mk.short}`, icon: Shapes } : undefined)

  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key) }
  }, [open])

  const flip = (m: Mode) => { toggle(m.key, !m.on); setOpen(false) }

  const Icon = active?.icon ?? Layers
  return (
    <div className="modes-menu" ref={box}>
      <button type="button" className={`nav-item modes-trigger ${active ? 'on' : ''}`} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} title={active ? `Modos · ${active.label} ligado` : 'Modos: foque a plataforma em um mercado'}>
        <Icon />
        <span className="nav-text">Modos</span>
        {active && <span className="modes-pill nav-text">{active.label.replace('Modo ', '')}</span>}
        <ChevronRight className="nav-text modes-chev" />
      </button>
      {open && (
        <div className="modes-pop" role="dialog" aria-label="Modos">
          <div className="modes-pop-head">
            <b>Modos</b>
            <button type="button" className="icon-btn" aria-label="Fechar" onClick={() => setOpen(false)}><X size={15} /></button>
          </div>
          <p className="tiny faint" style={{ margin: '0 0 8px' }}>Um modo por vez. Ligar um desliga o outro.</p>
          {modes.map((m) => (
            <button key={m.key} type="button" role="switch" aria-checked={m.on} className={`modes-row ${m.on ? 'on' : ''}`} onClick={() => flip(m)}>
              <m.icon size={17} />
              <span className="modes-row-text"><b>{m.label}</b><span>{m.desc}</span></span>
              <span className={`toggle sm ${m.on ? 'on' : ''}`}><i /></span>
            </button>
          ))}
          <Link to="/modos" className="modes-row modes-all" onClick={() => setOpen(false)}>
            <Shapes size={17} />
            <span className="modes-row-text"><b>Modos</b><span>Café, aço, soja, milho, petróleo, ouro e mais</span></span>
            <ChevronRight size={15} />
          </Link>
        </div>
      )}
    </div>
  )
}
