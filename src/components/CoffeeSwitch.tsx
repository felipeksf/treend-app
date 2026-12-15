import { Coffee } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useCoffee } from '../lib/coffeeMode'
import { resetUniverse } from '../lib/market'

/** Sidebar key that points the platform at the coffee market. */
export default function CoffeeSwitch() {
  const [on, set] = useCoffee()
  const nav = useNavigate()
  const qc = useQueryClient()
  const flip = () => {
    set(!on)
    // the "commodities" lists change meaning with the mode: never reuse the other mode's rows
    resetUniverse()
    qc.removeQueries({ predicate: (q) => q.queryKey[0] === 'asset-search' || (q.queryKey[0] === 'class-scan' && q.queryKey[1] === 'commod') })
    nav(on ? '/mercado' : '/cafe')
  }
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Modo café" className={`nav-item coffee-switch ${on ? 'on' : ''}`} onClick={flip} title="Focar a plataforma no mercado de café">
      <Coffee />
      <span className="nav-text">Modo café</span>
      <span className={`toggle nav-text ${on ? 'on' : ''}`}><i /></span>
    </button>
  )
}
