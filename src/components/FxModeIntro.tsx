import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Banknote, Check, EyeOff, Lock, Radar, X } from 'lucide-react'
import { TreendLogo } from './ui'
import { useFxMode } from '../lib/fxMode'

/* Popup do modo câmbio, no estilo do Playbook Treend: abre uma vez no primeiro acesso
   (depois do login), explica o modo e já traz a chavinha — ligou, está ativo. */
const SEEN = 'treend-v2-fx-intro-seen'
export const fxIntroSeen = () => { try { return localStorage.getItem(SEEN) === '1' } catch { return true } }

export function FxModeSwitch() {
  const [fxOnly, setFxOnly] = useFxMode()
  return (
    <button type="button" role="switch" aria-checked={fxOnly} className={`fx-switch ${fxOnly ? 'on' : ''}`} onClick={() => setFxOnly(!fxOnly)}>
      <span className="fx-switch-ico"><Banknote size={17} /></span>
      <span className="fx-switch-txt">
        <b>{fxOnly ? 'Modo câmbio ativado' : 'Modo câmbio desativado'}</b>
        <span className="tiny faint">{fxOnly ? 'A plataforma está focada só em câmbio: telas, mapas, radares e MCP falam de moeda.' : 'Ligue para usar só a parte de câmbio: esconde ações, cripto, commodities e FIIs.'}</span>
      </span>
      <span className={`toggle ${fxOnly ? 'on' : ''}`}><i /></span>
    </button>
  )
}

export function FxModePoints() {
  return (
    <ul className="fx-points">
      <li><EyeOff size={15} /><span><b>Menu mais limpo.</b> Telas que só servem para ações, cripto, commodities e FIIs saem do menu.</span></li>
      <li><Lock size={15} /><span><b>Tudo travado em Câmbio.</b> Busca, mapa de calor, projeções e histórico abrem direto nas moedas.</span></li>
      <li><Radar size={15} /><span><b>Linguagem de moeda.</b> “Analisar moeda”, “Minhas moedas”, radares e MCP com exemplos de câmbio.</span></li>
    </ul>
  )
}

export default function FxModeIntro({ onClose }: { onClose: () => void }) {
  const [fxOnly] = useFxMode()
  const close = () => { try { localStorage.setItem(SEEN, '1') } catch { /* ignore */ } onClose() }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  return createPortal(
    <div className="overlay pb-overlay" onMouseDown={close}>
      <div className="pb" onMouseDown={(e) => e.stopPropagation()}>
        <aside className="pb-side">
          <TreendLogo size={28} light />
          <div className="pb-kicker"><Banknote size={13} /> Modo câmbio</div>
          <p className="fx-side-note">Você pode mudar isso quando quiser em <b>Conta → Modo câmbio</b> ou em <b>Modos</b>, no menu lateral.</p>
        </aside>
        <section className="pb-main">
          <button className="icon-btn pb-x" onClick={close} aria-label="Fechar"><X /></button>
          <div className="pb-ch mono">Bem-vindo à Treend</div>
          <div className="pb-body">
            <h2>Você usa a Treend só para <span className="serif">câmbio?</span></h2>
            <p>O <b>modo câmbio</b> deixa a plataforma inteira focada em moedas. Ideal para quem fecha câmbio de importação, exportação, remessas ou fatura em dólar.</p>
            <FxModePoints />
            <FxModeSwitch />
          </div>
          <div className="pb-foot">
            <span className="tiny faint">{fxOnly ? 'Modo câmbio ativo.' : 'Você continua com todos os mercados.'}</span>
            <button className="btn primary" onClick={close}>{fxOnly ? 'Começar no modo câmbio' : 'Continuar'} <Check /></button>
          </div>
        </section>
      </div>
    </div>,
    document.body,
  )
}
