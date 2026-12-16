import { useState } from 'react'
import { PlayCircle } from 'lucide-react'
import { PageHeader } from '../components/ui'
import FxModeIntro, { FxModePoints, FxModeSwitch } from '../components/FxModeIntro'

/* Área do modo câmbio dentro da plataforma: explica o modo e traz a chavinha. */
export default function ModoCambio() {
  const [intro, setIntro] = useState(false)
  return (
    <div className="page">
      <PageHeader eyebrow="Conta" title="Modo" accent="câmbio" sub="Deixe a plataforma inteira focada em moedas." actions={<button className="btn sm" onClick={() => setIntro(true)}><PlayCircle /> Ver apresentação</button>} />
      <div className="card" style={{ maxWidth: 680, padding: 24 }}>
        <p style={{ marginTop: 0 }}>Muitos assinantes usam a Treend só para câmbio. Com o modo ligado:</p>
        <FxModePoints />
        <FxModeSwitch />
        <p className="tiny faint" style={{ marginBottom: 0 }}>É uma preferência deste navegador, como o tema. Nada muda na sua assinatura.</p>
      </div>
      {intro && <FxModeIntro onClose={() => setIntro(false)} />}
    </div>
  )
}
