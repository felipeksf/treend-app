import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Check, Power, Search, Star } from 'lucide-react'
import { useFavModes } from '../lib/favModes'
import { PageHeader } from '../components/ui'
import { useModeSwitch } from '../components/ModesMenu'
import { CURRENCY_MODES, LEGACY_MODES, MARKET_CATEGORIES, MARKET_MODES } from '../lib/marketModesData'

/* Tela Modos: um card colorido por mercado (PDF "Commodities impactadas pelo câmbio"), por categoria.
 * Clicar liga o modo na plataforma inteira: cores, menu, sliders, buscas, mapa, bolhas, notícias. */

type Card = { key: string; label: string; short: string; emoji: string; c1: string; c2: string; desc: string; count?: number; cat?: string; terms?: string }

const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const CAT_LABEL = Object.fromEntries(MARKET_CATEGORIES.map((c) => [c.key, c.label]))
/** Todos os modos para a busca: nome, descrição, categoria e os ativos de cada mercado. */
const SEARCH_CARDS: Card[] = [
  ...MARKET_MODES.map((m) => ({ ...m, cat: CAT_LABEL[m.category], terms: [m.examples.join(' '), m.items.map((i) => `${i[2]} ${i[3] ?? ''} ${i[0].split(':')[1]}`).join(' ')].join(' ') })),
  ...LEGACY_MODES.map((m) => ({ ...m, cat: CAT_LABEL[m.category], terms: m.key === 'cafe' ? 'arabica robusta conilon kc' : 'minerio siderurgia gerdau' })),
  ...CURRENCY_MODES.map((m) => ({ ...m, cat: 'Moedas', terms: m.key === 'usdt' ? 'stablecoin tether cripto' : 'dolar euro moeda' })),
]

/** Busca da tela Modos: digita a commodity, escolhe no dropdown (com a cor do bloco) e cai no painel de scores. */
function ModeSearch({ open }: { open: (key: string) => void }) {
  const [q, setQ] = useState('')
  const [hi, setHi] = useState(0)
  const [focus, setFocus] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const res = useMemo(() => {
    const t = norm(q.trim())
    if (!t) return []
    const rank = (c: Card) => { const n = norm(`${c.short} ${c.label}`); return n.startsWith(t) || norm(c.short).startsWith(t) ? 0 : n.includes(t) ? 1 : norm(`${c.desc} ${c.cat ?? ''}`).includes(t) ? 2 : norm(c.terms ?? '').includes(t) ? 3 : 9 }
    return SEARCH_CARDS.map((c) => [c, rank(c)] as const).filter(([, r]) => r < 9).sort((a, b) => a[1] - b[1]).slice(0, 8).map(([c]) => c)
  }, [q])
  const go = (c: Card) => { setQ(''); setFocus(false); open(c.key) }
  return (
    <div className="mk-search" ref={box} onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setFocus(false) }}>
      <Search size={18} className="mk-search-ic" />
      <input value={q} placeholder="Busque: soja, ouro, frango, lítio…" aria-label="Buscar modo" onFocus={() => setFocus(true)}
        onChange={(e) => { setQ(e.target.value); setHi(0); setFocus(true) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, res.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)) }
          else if (e.key === 'Enter' && res[hi]) go(res[hi])
          else if (e.key === 'Escape') setFocus(false)
        }} />
      {focus && q.trim() && (
        <div className="mk-drop" role="listbox">
          {!res.length && <div className="mk-drop-empty small muted">Nenhum modo encontrado para “{q}”.</div>}
          {res.map((c, i) => (
            <button key={c.key} type="button" role="option" aria-selected={i === hi} className={`mk-opt ${i === hi ? 'hi' : ''}`} onMouseEnter={() => setHi(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => go(c)}>
              <span className="mk-swatch" style={{ background: `linear-gradient(145deg, ${c.c1}, ${c.c2})` }}>{c.emoji}</span>
              <span className="mk-opt-t"><b>{c.short}</b><span>{c.desc}</span></span>
              <span className="mk-opt-cat" style={{ color: c.c2, borderColor: c.c2 }}>{c.cat}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Todos os modos (setores, mercados e moedas), para montar a seção de favoritos. */
export const ALL_CARDS: Card[] = [...LEGACY_MODES, ...MARKET_MODES.map((m) => ({ ...m, count: new Set(m.items.map((i) => i[0])).size })), ...CURRENCY_MODES]

/** Grid sem buracos: reparte os cards em linhas equilibradas (diferença de no máximo 1 card entre linhas),
 *  e cada linha estica os cards até a borda. Recalcula com a largura da tela. */
function FullGrid({ children }: { children: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(1200)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const n = children.length
  const max = Math.max(w < 720 ? 2 : 1, Math.floor((w + 14) / (w < 720 ? 150 : 214)))
  const rows = Math.max(1, Math.ceil(n / max))
  const base = Math.floor(n / rows), extra = n % rows
  const out: ReactNode[][] = []
  let i = 0
  for (let r = 0; r < rows; r++) { const k = base + (r < extra ? 1 : 0); out.push(children.slice(i, i + k)); i += k }
  return <div ref={ref} className="mk-grid">{out.map((row, r) => <div key={r} className="mk-row">{row}</div>)}</div>
}

const TOTAL_MODES = MARKET_MODES.length + LEGACY_MODES.length + CURRENCY_MODES.length
const MODE_ASSETS = new Set(MARKET_MODES.flatMap((m) => m.items.map((i) => i[0]))).size
const fmtN = (n: number) => n.toLocaleString('pt-BR')
const STATS: [string, string][] = [
  [String(TOTAL_MODES), 'modos na plataforma'],
  [fmtN(MODE_ASSETS), 'ativos dentro dos modos'],
  [String(MARKET_CATEGORIES.length + 1), 'categorias'],
  ['+7 mil', 'ativos monitorados: ações B3 e EUA, FIIs, cripto, commodities e moedas'],
]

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
      <h2 className="mk-total">{TOTAL_MODES} modos e {fmtN(MODE_ASSETS)} ativos mapeados</h2>
      <div className="mk-stats" aria-label="Números da plataforma">
        <div className="mk-stats-track">
          {[0, 1].map((k) => (
            <div key={k} className="mk-stats-set" aria-hidden={k === 1}>
              {STATS.map(([v, l]) => <span key={l} className="mk-stat"><b>{v}</b>{l}</span>)}
            </div>
          ))}
        </div>
      </div>
      <ModeSearch open={(k) => toggle(k, true)} />
      <section className="mk-sec">
        <div className="mk-sec-h"><h2>Moedas</h2><span className="small muted">Para quem opera câmbio e stablecoins.</span></div>
        <FullGrid>{CURRENCY_MODES.map((m) => <Tile key={m.key} m={m} />)}</FullGrid>
      </section>
      {favs.length > 0 && (
        <section className="mk-sec">
          <div className="mk-sec-h"><h2>Favoritos</h2><span className="small muted">Seus modos prediletos, também no menu Modos do Sidecar.</span></div>
          <FullGrid>{ALL_CARDS.filter((m) => favs.includes(m.key)).map((m) => <Tile key={m.key} m={m} />)}</FullGrid>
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
            <FullGrid>{list.map((m) => <Tile key={m.key} m={m} />)}</FullGrid>
          </section>
        )
      })}
      <p className="tiny faint" style={{ marginTop: 16 }}>Além do câmbio, clima, estoques globais, frete e geopolítica também formam o preço das commodities. Conteúdo informativo, não é recomendação de investimento.</p>
    </div>
  )
}
