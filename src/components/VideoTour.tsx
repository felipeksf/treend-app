import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Maximize2, PlayCircle, X } from 'lucide-react'
import { TreendLogo } from './ui'
import CHAPTERS from '../lib/tourChapters.json'

/* Onboarding video: a guided tour through every screen, in the same gradient popup as the Playbook.
   Chapters on the side seek the video; the current chapter follows playback. */

export const TOUR_SRC = '/tour/treend-tour.webm'
export const TOUR_POSTER = '/tour/treend-tour.jpg'
const SEEN = 'treend-v2-tour-seen'

type Chapter = { k: string; t: string; s: number }
const chapters = CHAPTERS as Chapter[]
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** The player itself; also embedded inside the Playbook. */
export function TourPlayer({ autoPlay = false }: { autoPlay?: boolean }) {
  const v = useRef<HTMLVideoElement>(null)
  const [t, setT] = useState(0)
  const cur = chapters.reduce((a, c, i) => (t >= c.s ? i : a), 0)
  const seek = (s: number) => { if (!v.current) return; v.current.currentTime = s + 0.05; v.current.play().catch(() => {}) }
  return (
    <div className="vt-player">
      <video ref={v} src={TOUR_SRC} poster={TOUR_POSTER} controls playsInline preload="metadata" autoPlay={autoPlay} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onPlay={() => { try { localStorage.setItem(SEEN, '1') } catch { /* ignore */ } }} />
      <div className="vt-chips">
        {chapters.map((c, i) => (
          <button key={c.k + c.s} className={i === cur ? 'on' : ''} onClick={() => seek(c.s)}><span className="mono">{fmt(c.s)}</span>{c.t}</button>
        ))}
      </div>
    </div>
  )
}

export default function VideoTour({ onClose }: { onClose: () => void }) {
  const v = useRef<HTMLVideoElement>(null)
  const [t, setT] = useState(0)
  const cur = chapters.reduce((a, c, i) => (t >= c.s ? i : a), 0)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const seek = (s: number) => { if (!v.current) return; v.current.currentTime = s + 0.05; v.current.play().catch(() => {}) }
  const fullscreen = () => {
    const el = v.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (!el) return
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {})
    else el.webkitEnterFullscreen?.() // iOS Safari
  }
  return createPortal(
    <div className="overlay pb-overlay" onMouseDown={onClose}>
      <div className="pb vt" onMouseDown={(e) => e.stopPropagation()}>
        <aside className="pb-side">
          <TreendLogo size={28} light />
          <div className="pb-kicker"><PlayCircle size={13} /> Tour em vídeo</div>
          <nav className="vt-nav">
            {chapters.map((c, n) => (
              <button key={c.k + c.s} className={n === cur ? 'on' : n < cur ? 'done' : ''} onClick={() => seek(c.s)}>
                <span className="mono">{n < cur ? <Check size={12} /> : fmt(c.s)}</span>{c.t}
              </button>
            ))}
          </nav>
        </aside>
        <section className="pb-main vt-main">
          <button className="icon-btn pb-x" onClick={onClose} aria-label="Fechar"><X /></button>
          <button className="icon-btn vt-fs" onClick={fullscreen} aria-label="Tela cheia" title="Tela cheia"><Maximize2 /></button>
          <div className="pb-ch mono">Onboarding · {chapters[cur]?.k ? `${chapters[cur].k} · ` : ""}{chapters[cur]?.t}</div>
          <h2 className="vt-title">Conheça a Treend <span className="serif">em 6 minutos.</span></h2>
          <div className="vt-frame">
            <video ref={v} src={TOUR_SRC} poster={TOUR_POSTER} controls autoPlay playsInline onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onPlay={() => { try { localStorage.setItem(SEEN, '1') } catch { /* ignore */ } }} />
          </div>
          <p className="tiny faint" style={{ marginTop: 10 }}>Navegação real pela plataforma. Clique em um capítulo ao lado para ir direto a ele.</p>
        </section>
      </div>
    </div>,
    document.body,
  )
}

/** Button that opens the video tour. */
export function VideoTourButton() {
  const [open, setOpen] = useState(false)
  return (<>
    <button className="btn sm pb-btn" onClick={() => setOpen(true)}><PlayCircle /> Tour em vídeo</button>
    {open && <VideoTour onClose={() => setOpen(false)} />}
  </>)
}
