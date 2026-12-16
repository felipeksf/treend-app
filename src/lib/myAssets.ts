import { useEffect, useState } from 'react'
import type { Asset } from './market'
import type { ClassKey } from './classes'
import { supabase } from './supabase'

/* "Meus ativos": the user's own watchlist / portfolio. Kept in this browser as a cache and synced to the
   signed-in account (auth user_metadata), so the list survives cleared storage and other devices. */

export type MyAsset = Asset & { cls: ClassKey; addedAt: string; featured?: boolean }
const KEY = 'treend-v2-my-assets'
const EVT = 'treend-v2-my-assets'

export const loadMine = (): MyAsset[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const STAMP = 'treend-v2-my-assets-at'
const writeLocal = (l: MyAsset[], at: string) => { try { localStorage.setItem(KEY, JSON.stringify(l)); localStorage.setItem(STAMP, at) } catch { /* ignore */ } window.dispatchEvent(new Event(EVT)) }
const slim = (l: MyAsset[]) => l.map(({ symbol, ticker, name, logo, sub, currency, cls, addedAt, featured }) => ({ symbol, ticker, name, logo, sub, currency, cls, addedAt, ...(featured ? { featured: true } : {}) }))
const pushRemote = async (l: MyAsset[], at: string) => {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return
  await supabase.auth.updateUser({ data: { treend_my_assets: slim(l), treend_my_assets_at: at } }).catch(() => undefined)
  // mirror into public.my_assets (one row per asset) for reporting; failures never affect the user's list
  const uid = data.session.user.id
  try {
    await supabase.from('my_assets').delete().eq('user_id', uid)
    if (l.length) await supabase.from('my_assets').insert(l.map((x) => ({ user_id: uid, symbol: x.symbol, ticker: x.ticker, name: x.name, logo: x.logo, cls: x.cls, added_at: x.addedAt })))
  } catch { /* table not available */ }
}
const save = (l: MyAsset[]) => { const at = new Date().toISOString(); writeLocal(l, at); void pushRemote(l, at) }

/** Pull the account copy and reconcile with this browser: the newest edit wins; never drops a list silently. */
export async function syncMine() {
  const { data } = await supabase.auth.getUser()
  const meta = data.user?.user_metadata ?? {}
  const remote = (meta.treend_my_assets ?? null) as MyAsset[] | null
  const rAt = (meta.treend_my_assets_at as string) || ''
  const local = loadMine()
  let lAt = ''
  try { lAt = localStorage.getItem(STAMP) || '' } catch { /* ignore */ }
  if (!remote) { if (local.length) await pushRemote(local, lAt || new Date().toISOString()); return }
  if (!local.length || rAt >= lAt) writeLocal(remote, rAt)
  else await pushRemote(local, lAt)
}
supabase.auth.onAuthStateChange((e) => { if (e === 'SIGNED_IN' || e === 'INITIAL_SESSION') void syncMine() })
export const isMine = (symbol: string) => loadMine().some((x) => x.symbol === symbol)
export const addMine = (a: Asset, cls: ClassKey) => { if (!isMine(a.symbol)) save([{ ...a, cls, addedAt: new Date().toISOString() }, ...loadMine()]) }
export const removeMine = (symbol: string) => save(loadMine().filter((x) => x.symbol !== symbol))
/** "Em destaque": lift an asset above the rest of the list; turning it off sends it back to the list. */
export const featureMine = (a: Asset, cls: ClassKey) => { const l = loadMine(); save(l.some((x) => x.symbol === a.symbol) ? l.map((x) => (x.symbol === a.symbol ? { ...x, featured: true } : x)) : [{ ...a, cls, addedAt: new Date().toISOString(), featured: true }, ...l]) }
export const setFeatured = (symbol: string, on: boolean) => save(loadMine().map((x) => (x.symbol === symbol ? { ...x, featured: on || undefined } : x)))

/** Reorder: move `symbol` to the position currently held by `target` (drag and drop). */
export const moveMine = (symbol: string, target: string) => {
  if (symbol === target) return
  const l = loadMine(); const from = l.findIndex((x) => x.symbol === symbol); const to = l.findIndex((x) => x.symbol === target)
  if (from < 0 || to < 0) return
  const [it] = l.splice(from, 1); l.splice(to, 0, it); save(l)
}

export function useMyAssets() {
  const [list, setList] = useState<MyAsset[]>(loadMine)
  useEffect(() => {
    const f = () => setList(loadMine())
    window.addEventListener(EVT, f); window.addEventListener('storage', f)
    return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f) }
  }, [])
  return list
}
