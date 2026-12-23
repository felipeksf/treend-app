import { coffeeFrames } from './coffeeMode'
import { useEffect, useState } from 'react'
import { indexFromRsi } from './market'
import { supabase } from './supabase'

/* Radar for any asset of any class, on any timeframe.
   Alerts live in this browser; a watcher in the app shell checks them every 2 minutes against the
   market-data scanner and fires an in-app + browser notification when the target index is reached. */

/** Quero comprar / Quero vender: a sell radar is stored with a negative target (no schema change). */
export const alertSide = (a: { target: number }) => (a.target < 0 ? 'sell' : 'buy') as 'buy' | 'sell'
export const alertGoal = (a: { target: number }) => Math.abs(a.target)
export const sideIndex = (a: { target: number }, idx: number) => (a.target < 0 ? 100 - idx : idx)
export const alertLabel = (a: { target: number }) => `${a.target < 0 ? 'Quero vender' : 'Quero comprar'} · meta ≥ ${Math.abs(a.target)}`

export type AssetAlert = {
  id: string
  symbol: string // e.g. BMFBOVESPA:PETR4
  ticker: string
  name: string
  logo?: string | null
  cls: string
  frame: string // h1 | h4 | d1 | w1 | m1
  target: number // fire when index >= target; negative = Quero vender (fires when 100 − index >= |target|)
  notify: boolean
  createdAt: string
  lastFired?: string
  lastIndex?: number | null
}

export const ALERT_FRAMES = coffeeFrames([
  { key: 'h1', label: 'Última hora', col: 'RSI|1' },
  { key: 'h4', label: '1x ao dia', col: 'RSI|5' },
  { key: 'd1', label: '1x na semana', col: 'RSI|15' },
  { key: 'w1', label: '2x no mês', col: 'RSI|30' },
  { key: 'm1', label: '1x ao mês', col: 'RSI|60' },
])

const KEY = 'treend-v2-asset-alerts'
const EVT = 'treend-v2-asset-alerts'
const LEGACY = 'treend-v2-stock-alerts'

export const loadAlerts = (): AssetAlert[] => {
  try {
    const list: AssetAlert[] = JSON.parse(localStorage.getItem(KEY) || '[]')
    // migrate the old stock-only alerts (US tickers) once
    const old: { id: string; ticker: string; frequency: string; target: number; notify: boolean; createdAt: string }[] = JSON.parse(localStorage.getItem(LEGACY) || '[]')
    if (old.length) {
      const map: Record<string, string> = { h1: 'h1', h4: 'h4', h12: 'd1', d1: 'd1', w1: 'w1' }
      for (const o of old) list.push({ id: o.id, symbol: `NASDAQ:${o.ticker}`, ticker: o.ticker, name: o.ticker, cls: 'us', frame: map[o.frequency] ?? 'd1', target: o.target, notify: o.notify, createdAt: o.createdAt })
      localStorage.removeItem(LEGACY)
      localStorage.setItem(KEY, JSON.stringify(list))
    }
    return list
  } catch {
    return []
  }
}
const STAMP = 'treend-v2-asset-alerts-at'
const writeLocal = (a: AssetAlert[], at: string) => {
  try { localStorage.setItem(KEY, JSON.stringify(a)); localStorage.setItem(STAMP, at) } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVT))
}
// Alerts are also kept on the signed-in account (auth user_metadata), so they survive cleared storage and other devices.
const pushRemote = async (a: AssetAlert[], at: string) => {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return
  await supabase.auth.updateUser({ data: { treend_alerts: a, treend_alerts_at: at } }).catch(() => undefined)
  // mirror into public.asset_alerts for reporting; failures never affect the user's alerts
  const uid = data.session.user.id
  try {
    await supabase.from('asset_alerts').delete().eq('user_id', uid)
    if (a.length) await supabase.from('asset_alerts').insert(a.map((x) => ({ user_id: uid, symbol: x.symbol, ticker: x.ticker, name: x.name, cls: x.cls, frame: x.frame, target: x.target, notify: x.notify, created_at: x.createdAt, last_fired: x.lastFired ?? null })))
  } catch { /* table not available */ }
}
export const saveAlerts = (a: AssetAlert[]) => { const at = new Date().toISOString(); writeLocal(a, at); void pushRemote(a, at) }

/** Reconcile the account copy with this browser: the newest edit wins; an empty browser never wipes the account. */
export async function syncAlerts() {
  const { data } = await supabase.auth.getUser()
  const meta = data.user?.user_metadata ?? {}
  const remote = (meta.treend_alerts ?? null) as AssetAlert[] | null
  const rAt = (meta.treend_alerts_at as string) || ''
  const local = loadAlerts()
  let lAt = ''
  try { lAt = localStorage.getItem(STAMP) || '' } catch { /* ignore */ }
  if (!remote) { if (local.length) await pushRemote(local, lAt || new Date().toISOString()); return }
  if (!local.length || rAt >= lAt) writeLocal(remote, rAt)
  else await pushRemote(local, lAt)
}
supabase.auth.onAuthStateChange((e) => { if (e === 'SIGNED_IN' || e === 'INITIAL_SESSION') void syncAlerts() })
export const addAlert = (a: Omit<AssetAlert, 'id' | 'createdAt'>) => saveAlerts([{ ...a, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...loadAlerts()])
export const removeAlert = (id: string) => saveAlerts(loadAlerts().filter((x) => x.id !== id))

export function useAssetAlerts() {
  const [list, setList] = useState<AssetAlert[]>(loadAlerts)
  useEffect(() => {
    const sync = () => setList(loadAlerts())
    window.addEventListener(EVT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return list
}

/** Checks every alert against current data. Returns the alerts that fired now. */
export async function checkAlerts(): Promise<{ alert: AssetAlert; index: number }[]> {
  const list = loadAlerts()
  if (!list.length) return []
  // FX alerts use radar_alerts with profile + frequency; never evaluate old generic FX alerts.
  const symbols = [...new Set(list.filter(a => a.cls !== 'fx').map((a) => a.symbol))]
  if (!symbols.length) return []
  const r = await fetch('https://scanner.tradingview.com/global/scan', {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({ symbols: { tickers: symbols }, columns: ALERT_FRAMES.map((f) => f.col) }),
  })
  if (!r.ok) return []
  const rows: { s: string; d: (number | null)[] }[] = (await r.json()).data ?? []
  const bySym = new Map(rows.map((x) => [x.s, x.d]))
  // Futuros: o scanner não tem RSI de 1 a 60 min; quem veio vazio é lido do servidor (coffee-tf), como nas telas.
  const need = [...new Set(list.filter((a) => a.cls === 'commod' && !bySym.get(a.symbol)?.some((v) => v != null)).map((a) => a.symbol))]
  const tf = need.length ? await (await import('./coffee')).freshRsi(need) : {}
  const today = new Date().toISOString().slice(0, 10)
  const fired: { alert: AssetAlert; index: number }[] = []
  // relê a lista: a consulta leva alguns segundos e o usuário pode ter criado ou excluído radares nesse meio-tempo
  const next = loadAlerts().map((a) => {
    if (a.cls === 'fx') return a
    const d = bySym.get(a.symbol)
    const i = ALERT_FRAMES.findIndex((f) => f.key === a.frame)
    const raw = i >= 0 ? indexFromRsi(d?.[i] ?? tf[a.symbol]?.[a.frame] ?? null) : null
    const idx = raw == null ? null : sideIndex(a, raw)
    const upd = { ...a, lastIndex: idx }
    if (idx != null && idx >= alertGoal(a) && a.lastFired !== today) {
      fired.push({ alert: a, index: idx })
      upd.lastFired = today
    }
    return upd
  })
  // routine index refresh stays local; only a fired alert (lastFired) is worth syncing to the account
  if (fired.length) saveAlerts(next)
  else { let at = ''; try { at = localStorage.getItem(STAMP) || '' } catch { /* ignore */ } writeLocal(next, at) }
  return fired
}
