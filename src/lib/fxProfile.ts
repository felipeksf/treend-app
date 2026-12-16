import { useEffect, useState } from 'react'
import { PROFILES } from './fx'
const KEY = 'treend-v2-profile'
const EVENT = 'treend-v2-profile-change'
const read = () => {
  try { const p = localStorage.getItem(KEY); return PROFILES.find(x => x.key === p)?.key ?? 'importador' } catch { return 'importador' }
}
export function useProfile() {
  const [profile, setProfile] = useState<string>(read)
  useEffect(() => {
    const sync = () => setProfile(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync) }
  }, [])
  const set = (value: string) => {
    if (!PROFILES.some(p => p.key === value)) return
    setProfile(value)
    try { localStorage.setItem(KEY, value) } catch { /* memory state still works */ }
    window.dispatchEvent(new Event(EVENT))
  }
  return [profile, set] as const
}
