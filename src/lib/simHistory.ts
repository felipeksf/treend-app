import { useEffect, useState } from 'react'

/* Simulações salvas (calculadoras e simuladores) e o modo em que cada registro foi feito.
   Fica neste navegador, como o histórico de ativos. */

const on = (k: string) => { try { return localStorage.getItem(k) === '1' } catch { return false } }
/** Modo ligado agora: café, aço, câmbio, USDT, um modo de mercado (ex.: soja) ou o padrão. */
export function currentMode(): string {
  if (on('treend-v2-usdt-mode')) return 'usdt'
  if (on('treend-v2-coffee-mode')) return 'cafe'
  if (on('treend-v2-steel-mode')) return 'aco'
  if (on('treend-v2-fx-mode')) return 'cambio'
  try { const m = localStorage.getItem('treend-v2-market-mode'); if (m) return m } catch { /* ignore */ }
  return 'padrao'
}
const NAMES: Record<string, string> = { usdt: 'Modo USDT', cafe: 'Modo café', aco: 'Modo aço', cambio: 'Modo câmbio', padrao: 'Todos os mercados' }
export const modeLabel = (m?: string | null) => (!m ? null : NAMES[m] ?? `Modo ${m}`)

export type Sim = { id: string; at: string; mode: string; tool: string; title: string; inputs: [string, string][]; results: [string, string][] }
const KEY = 'treend-v2-simulations'
const EVT = 'treend-v2-simulations'
export const loadSims = (): Sim[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const save = (s: Sim[]) => { try { localStorage.setItem(KEY, JSON.stringify(s.slice(0, 500))) } catch { /* ignore */ } window.dispatchEvent(new Event(EVT)) }
export const addSim = (s: Omit<Sim, 'id' | 'at' | 'mode'>) => save([{ ...s, id: crypto.randomUUID(), at: new Date().toISOString(), mode: currentMode() }, ...loadSims()])
export const removeSim = (id: string) => save(loadSims().filter((x) => x.id !== id))
export function useSims() {
  const [s, set] = useState(loadSims)
  useEffect(() => {
    const sync = () => set(loadSims())
    window.addEventListener(EVT, sync); window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return s
}
