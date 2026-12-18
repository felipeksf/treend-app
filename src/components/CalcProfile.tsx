import FxProfileSwitch from './FxProfileSwitch'
import { useProfile } from '../lib/fxProfile'
import { PROFILES } from '../lib/fx'

/** Perfil de uso nas calculadoras (o mesmo do CMP e do mapa de calor): muda a leitura das janelas. */
export default function CalcProfile() {
  const [profile, setProfile] = useProfile()
  const p = PROFILES.find((x) => x.key === profile)
  return (
    <div className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
      <span className="tiny muted">Seu perfil</span>
      <FxProfileSwitch value={profile} onChange={setProfile} />
      {p && <span className="tiny faint">{p.hint}</span>}
    </div>
  )
}

/** true quando o perfil vende moeda/ativo (exportador, freelancer, renda global). */
export const useSells = () => { const [profile] = useProfile(); return !(PROFILES.find((x) => x.key === profile)?.buys ?? true) }
