import { useEffect, useState } from 'react'

/* Modo café — points the whole platform at the coffee market. Browser preference, like the theme. */

const KEY = 'treend-v2-coffee-mode'
const EVT = 'treend-v2-coffee-mode-change'
// Modo câmbio uses the same pattern; the two modes are mutually exclusive.
const FX_KEY = 'treend-v2-fx-mode'
const FX_EVT = 'treend-v2-fx-mode-change'

const read = (k: string) => { try { return localStorage.getItem(k) === '1' } catch { return false } }
const write = (k: string, on: boolean) => { try { if (on) localStorage.setItem(k, '1'); else localStorage.removeItem(k) } catch { /* ignore */ } }

export const isCoffee = () => read(KEY)

function paint() {
  const root = document.documentElement
  if (isCoffee()) root.dataset.coffee = '1'
  else delete root.dataset.coffee
}

export function setCoffee(on: boolean) {
  write(KEY, on)
  if (on && read(FX_KEY)) {
    write(FX_KEY, false)
    delete document.documentElement.dataset.fx
    window.dispatchEvent(new Event(FX_EVT))
  }
  paint()
  window.dispatchEvent(new Event(EVT))
}

// Turning Modo câmbio on switches Modo café off.
if (typeof window !== 'undefined') {
  window.addEventListener(FX_EVT, () => { if (read(FX_KEY) && isCoffee()) setCoffee(false) })
  paint()
}

export function useCoffee(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(isCoffee)
  useEffect(() => {
    const sync = () => { paint(); setOn(isCoffee()) }
    window.addEventListener(EVT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return [on, setCoffee]
}

/** Screens that pick an asset class through ?c= — in Modo café they are locked on commodities (coffee only). */
const CLASS_ROUTES = ['/mercado', '/concierge', '/projecoes', '/mapa', '/calculadora', '/simulador', '/cenarios']
export const coffeeRedirect = (pathname: string, search: string) =>
  CLASS_ROUTES.includes(pathname) && new URLSearchParams(search).get('c') !== 'commod' ? `${pathname}?c=commod` : null

/** Headlines about coffee as a commodity. Bare "café" only counts inside the commodities feed ("café da manhã" is not market news). */
export const isCoffeeNews = (title: string, commod: boolean) =>
  /caf[eé] ar[aá]bica|robusta|conilon|cafeicult|cafeeir|arabica|coffee (futures|prices?)|saca(s)? de caf[eé]/i.test(title) ||
  (commod && /\bcaf[eé]s?(?![\p{L}])(?! da manh[aã])|\bcoffee\b/iu.test(title))
