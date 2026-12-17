import { useEffect, useState } from 'react'

/* Modos favoritos (estrelinha na tela Modos). Preferência deste navegador. */
const KEY = 'treend-v2-fav-modes'
const EVT = 'treend-v2-fav-modes'
const load = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
export function useFavModes() {
  const [favs, set] = useState(load)
  useEffect(() => {
    const sync = () => set(load())
    window.addEventListener(EVT, sync); window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync) }
  }, [])
  const toggleFav = (k: string) => {
    const n = load().includes(k) ? load().filter((x) => x !== k) : [...load(), k]
    try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* ignore */ }
    window.dispatchEvent(new Event(EVT))
  }
  return { favs, isFav: (k: string) => favs.includes(k), toggleFav }
}
