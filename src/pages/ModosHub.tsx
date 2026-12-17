import { Check, Power, Star } from 'lucide-react'
import { useFavModes } from '../lib/favModes'
import { PageHeader } from '../components/ui'
import { useModeSwitch } from '../components/ModesMenu'
import { CURRENCY_MODES, LEGACY_MODES, MARKET_CATEGORIES, MARKET_MODES } from '../lib/marketModesData'

/* Tela Modos: um card colorido por mercado (PDF "Commodities impactadas pelo câmbio"), por categoria.
 * Clicar liga o modo na plataforma inteira: cores, menu, sliders, buscas, mapa, bolhas, notícias. */

type Card = { key: string; label: string; short: string; emoji: string; c1: string; c2: string; desc: string; count?: number }

/** Todos os modos (setores, mercados e moedas), para montar a seção de favoritos. */
export const ALL_CARDS: Card[] = [...LEGACY_MODES, ...MARKET_MODES.map((m) => ({ ...m, count: new Set(m.items.map((i) => i[0])).size })), ...CURRENCY_MODES]

export default function ModosHub() {
  const { active, toggle } = useModeSwitch()
  const { favs, isFav, toggleFav } = useFavModes()
  const Tile = ({ m }: { m: Card }) => {
    const on = active === m.key
    return (
      <button type="button" className={`mk-card ${on ? 'on' : ''}`} style={{ ['--a' as string]: m.c1, ['--b' as string]: m.c2 }} onClick={() => toggle(m.key)} aria-pressed={on} title={on ? `Desligar ${m.label}` : `Ligar ${m.label}`}>
        <span className="mk-emoji" aria-hidden>{m.emoji}</span>
        <span role="button" tabIndex={0} className={`mk-star ${isFav(m.key) ? 'on' : ''}`} title={isFav(m.key) ? 'Remover dos favoritos' : 'Favoritar este modo'} aria-label={isFav(m.key) ? 'Remover dos favoritos' : 'Favoritar este modo'} onClick={(e) => { e.stopPropagation(); toggleFav(m.key) }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggleFav(m.key) } }}><Star size={16} /></span>
        <span className={`mk-state ${on ? 'on' : ''}`}>{on ? <><Check size={13} /> Ligado</> : <><Power size={13} /> Ligar</>}</span>
        <span className="mk-label">{m.short}</span>
        <span className="mk-desc">{m.desc}</span>
        {m.count ? <span className="mk-count">{m.count} ativos monitorados</span> : null}
      </button>
    )
  }
  return (
    <div className="page">
      <PageHeader title="Modos da" accent="plataforma." sub="Escolha o mercado em que você atua. A Treend muda as cores, o menu, os sliders, a busca, o mapa, as bolhas e as notícias para mostrar só os ativos que mexem com aquele mercado. Um modo por vez; clique de novo para desligar." />
      {favs.length > 0 && (
        <section className="mk-sec">
          <div className="mk-sec-h"><h2>Favoritos</h2><span className="small muted">Seus modos prediletos, também no menu Modos do Sidecar.</span></div>
          <div className="mk-grid">{ALL_CARDS.filter((m) => favs.includes(m.key)).map((m) => <Tile key={m.key} m={m} />)}</div>
        </section>
      )}
      {MARKET_CATEGORIES.map((cat) => {
        const list: Card[] = [
          ...LEGACY_MODES.filter((m) => m.category === cat.key),
          ...MARKET_MODES.filter((m) => m.category === cat.key).map((m) => ({ ...m, count: new Set(m.items.map((i) => i[0])).size })),
        ]
        return (
          <section key={cat.key} className="mk-sec">
            <div className="mk-sec-h"><h2>{cat.label}</h2><span className="small muted">{cat.desc}</span></div>
            <div className="mk-grid">{list.map((m) => <Tile key={m.key} m={m} />)}</div>
          </section>
        )
      })}
      <section className="mk-sec">
        <div className="mk-sec-h"><h2>Moedas</h2><span className="small muted">Para quem opera câmbio e stablecoins.</span></div>
        <div className="mk-grid">{CURRENCY_MODES.map((m) => <Tile key={m.key} m={m} />)}</div>
      </section>
      <p className="tiny faint" style={{ marginTop: 16 }}>Além do câmbio, clima, estoques globais, frete e geopolítica também formam o preço das commodities. Conteúdo informativo, não é recomendação de investimento.</p>
    </div>
  )
}
