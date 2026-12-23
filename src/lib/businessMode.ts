import { useEffect, useState } from 'react'

/* Conta empresa: ligada ao entrar por /login-empresas e desligada ao entrar por /login.
   Só muda a navegação deste navegador (menu Empresas e para onde volta o login); não é permissão. */
const KEY = 'treend-v2-business'
const EVT = 'treend-v2-business-change'

export const isBusiness = () => {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}
export const setBusiness = (on: boolean) => {
  try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY) } catch { /* sem armazenamento */ }
  window.dispatchEvent(new Event(EVT))
}
export const loginPath = () => (isBusiness() ? '/login-empresas' : '/login')

export function useBusiness() {
  const [on, setOn] = useState(isBusiness)
  useEffect(() => {
    const sync = () => setOn(isBusiness())
    window.addEventListener(EVT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return on
}
