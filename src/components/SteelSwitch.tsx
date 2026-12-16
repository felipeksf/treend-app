import { Factory } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useSteel } from '../lib/coffeeMode'
import { resetUniverse } from '../lib/market'

/** Sidebar key that points the platform at metalurgia e siderurgia. */
export default function SteelSwitch() {
  const [on, set] = useSteel()
  const nav = useNavigate()
  const qc = useQueryClient()
  const flip = () => {
    set(!on)
    resetUniverse()
    qc.removeQueries({ predicate: (q) => q.queryKey[0] === 'asset-search' || (q.queryKey[0] === 'class-scan' && q.queryKey[1] === 'commod') })
    nav(on ? '/mercado' : '/aco')
  }
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Modo aço" className={`nav-item coffee-switch ${on ? 'on' : ''}`} onClick={flip} title="Focar a plataforma em metalurgia e siderurgia">
      <Factory />
      <span className="nav-text">Modo aço</span>
      <span className={`toggle nav-text ${on ? 'on' : ''}`}><i /></span>
    </button>
  )
}
