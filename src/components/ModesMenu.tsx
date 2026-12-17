import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Banknote, ChevronRight, CircleDollarSign, Coffee, Factory, Layers, X, type LucideIcon } from 'lucide-react'
import { useCoffee, useSteel, useUsdt } from '../lib/coffeeMode'
import { useFxMode } from '../lib/fxMode'
import { resetUniverse } from '../lib/market'

type Mode = { key: string; label: string; desc: string; icon: LucideIcon; on: boolean; set: (on: boolean) => void; home: string; sector?: boolean }

/** Sidecar: um único item "Modos" que abre uma mini-popup sobreposta com a lista de modos e as chavinhas. */
export default function ModesMenu() {
  const [open, setOpen] = useState(false)
  const [coffee, setCoffee] = useCoffee()
  const [steel, setSteel] = useSteel()
  const [usdt, setUsdt] = useUsdt()
  const [fx, setFx] = useFxMode()
  const nav = useNavigate()
  const qc = useQueryClient()
  const box = useRef<HTMLDivElement>(null)

  const modes: Mode[] = [
    { key: 'cafe', label: 'Modo café', desc: 'Contratos, saca e câmbio do café', icon: Coffee, on: coffee, set: setCoffee, home: '/cafe', sector: true },
    { key: 'aco', label: 'Modo aço', desc: 'Minério, aço, metais e siderúrgicas', icon: Factory, on: steel, set: setSteel, home: '/aco', sector: true },
    { key: 'cambio', label: 'Modo câmbio', desc: 'A plataforma inteira só com moedas', icon: Banknote, on: fx, set: setFx, home: '/mercado' },
    { key: 'usdt', label: 'Modo USDT', desc: 'Para quem converte reais em USDT', icon: CircleDollarSign, on: usdt, set: setUsdt, home: '/usdt' },
  ]
  const active = modes.find((m) => m.on)

  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key) }
  }, [open])

  const flip = (m: Mode) => {
    const next = !m.on
    const wasSector = coffee || steel
    m.set(next)
    // as listas de "commodities" mudam de sentido com os modos de setor: nunca reaproveitar as linhas do outro modo
    if (m.sector || wasSector) {
      resetUniverse()
      qc.removeQueries({ predicate: (q) => q.queryKey[0] === 'asset-search' || (q.queryKey[0] === 'class-scan' && q.queryKey[1] === 'commod') })
    }
    setOpen(false)
    nav(next ? m.home : '/mercado')
  }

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
        </div>
      )}
    </div>
  )
}
