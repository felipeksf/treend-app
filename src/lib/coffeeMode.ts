import { useEffect, useState } from 'react'
import { marketByKey } from './marketModesData'

/* Modo café — points the whole platform at the coffee market. Browser preference, like the theme. */

const KEY = 'treend-v2-coffee-mode'
const EVT = 'treend-v2-coffee-mode-change'
// Modo câmbio uses the same pattern; the two modes are mutually exclusive.
const FX_KEY = 'treend-v2-fx-mode'
const FX_EVT = 'treend-v2-fx-mode-change'

const read = (k: string) => { try { return localStorage.getItem(k) === '1' } catch { return false } }
const write = (k: string, on: boolean) => { try { if (on) localStorage.setItem(k, '1'); else localStorage.removeItem(k) } catch { /* ignore */ } }

export const isCoffee = () => read(KEY)
// Modo aço (metalurgia e siderurgia) shares this machinery; café, aço and câmbio are mutually exclusive.
const STEEL_KEY = 'treend-v2-steel-mode'
const STEEL_EVT = 'treend-v2-steel-mode-change'
export const isSteel = () => read(STEEL_KEY)
/** Any sector mode (café or aço): class screens lock on "commodities", timeframes use câmbio cadence names. */
export const isSector = () => isCoffee() || isSteel() || isMarket()
// Modo USDT: quem converte reais em USDT (ex.: para pagar fornecedor no exterior). Exclusivo com os outros modos.
const USDT_KEY = 'treend-v2-usdt-mode'
const USDT_EVT = 'treend-v2-usdt-mode-change'
export const isUsdt = () => read(USDT_KEY)
// Modos de mercado (soja, milho, petróleo, ouro…): guarda a chave do modo; exclusivo com os outros.
const MKT_KEY = 'treend-v2-market-mode'
const MKT_EVT = 'treend-v2-market-mode-change'
export const marketKey = (): string | null => { try { const k = localStorage.getItem(MKT_KEY); return marketByKey(k) ? k : null } catch { return null } }
export const isMarket = () => marketKey() != null
export const MARKET_EVT = MKT_EVT

/** Aplica no <html> as cores do modo ligado. */
export function paint() {
  const root = document.documentElement
  if (isCoffee()) root.dataset.coffee = '1'
  else delete root.dataset.coffee
  if (isSteel()) root.dataset.steel = '1'
  else delete root.dataset.steel
  if (isUsdt()) root.dataset.usdt = '1'
  else delete root.dataset.usdt
  const m = marketByKey(marketKey())
  if (m) {
    root.dataset.mkt = m.key
    root.style.setProperty('--mk1', m.c1); root.style.setProperty('--mk2', m.c2); root.style.setProperty('--mk3', m.c3)
  } else {
    delete root.dataset.mkt
    for (const v of ['--mk1', '--mk2', '--mk3']) root.style.removeProperty(v)
  }
}

/** Desliga os outros modos (café, aço, câmbio, USDT) menos o que está sendo ligado. */
function offOthers(keep: string) {
  if (keep !== KEY && isCoffee()) { write(KEY, false); window.dispatchEvent(new Event(EVT)) }
  if (keep !== STEEL_KEY && isSteel()) { write(STEEL_KEY, false); window.dispatchEvent(new Event(STEEL_EVT)) }
  if (keep !== USDT_KEY && isUsdt()) { write(USDT_KEY, false); window.dispatchEvent(new Event(USDT_EVT)) }
  if (keep !== MKT_KEY && isMarket()) { try { localStorage.removeItem(MKT_KEY) } catch { /* ignore */ } paint(); window.dispatchEvent(new Event(MKT_EVT)) }
  if (read(FX_KEY)) { write(FX_KEY, false); delete document.documentElement.dataset.fx; window.dispatchEvent(new Event(FX_EVT)) }
}

export function setUsdt(on: boolean) {
  write(USDT_KEY, on)
  if (on) offOthers(USDT_KEY)
  paint()
  window.dispatchEvent(new Event(USDT_EVT))
}

export function useUsdt(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(isUsdt)
  useEffect(() => {
    const sync = () => { paint(); setOn(isUsdt()) }
    for (const e of [USDT_EVT, EVT, STEEL_EVT, FX_EVT, MKT_EVT, 'storage']) window.addEventListener(e, sync)
    return () => { for (const e of [USDT_EVT, EVT, STEEL_EVT, FX_EVT, MKT_EVT, 'storage']) window.removeEventListener(e, sync) }
  }, [])
  return [on, setUsdt]
}

export function setSteel(on: boolean) {
  write(STEEL_KEY, on)
  if (on) offOthers(STEEL_KEY)
  paint()
  window.dispatchEvent(new Event(STEEL_EVT))
}

export function useSteel(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(isSteel)
  useEffect(() => {
    const sync = () => { paint(); setOn(isSteel()) }
    window.addEventListener(STEEL_EVT, sync)
    window.addEventListener(EVT, sync)
    window.addEventListener(MKT_EVT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(MKT_EVT, sync); window.removeEventListener(STEEL_EVT, sync); window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return [on, setSteel]
}

export function setCoffee(on: boolean) {
  write(KEY, on)
  if (on) offOthers(KEY)
  paint()
  window.dispatchEvent(new Event(EVT))
}

/** Liga um modo de mercado (ou desliga, com null). */
export function setMarket(key: string | null) {
  try { if (key && marketByKey(key)) localStorage.setItem(MKT_KEY, key); else localStorage.removeItem(MKT_KEY) } catch { /* ignore */ }
  if (key) offOthers(MKT_KEY)
  paint()
  window.dispatchEvent(new Event(MKT_EVT))
}

export function useMarket(): [string | null, (key: string | null) => void] {
  const [k, setK] = useState(marketKey)
  useEffect(() => {
    const sync = () => { paint(); setK(marketKey()) }
    const evs = [MKT_EVT, EVT, STEEL_EVT, USDT_EVT, FX_EVT, 'storage']
    for (const e of evs) window.addEventListener(e, sync)
    return () => { for (const e of evs) window.removeEventListener(e, sync) }
  }, [])
  return [k, setMarket]
}

// Turning Modo câmbio on switches Modo café off.
if (typeof window !== 'undefined') {
  window.addEventListener(FX_EVT, () => { if (read(FX_KEY) && isCoffee()) setCoffee(false); if (read(FX_KEY) && isSteel()) setSteel(false); if (read(FX_KEY) && isUsdt()) setUsdt(false); if (read(FX_KEY) && isMarket()) setMarket(null) })
  paint()
}

export function useCoffee(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(isCoffee)
  useEffect(() => {
    const sync = () => { paint(); setOn(isCoffee()) }
    window.addEventListener(EVT, sync)
    window.addEventListener(STEEL_EVT, sync)
    window.addEventListener(MKT_EVT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(MKT_EVT, sync); window.removeEventListener(EVT, sync); window.removeEventListener(STEEL_EVT, sync); window.removeEventListener('storage', sync) }
  }, [])
  return [on, setCoffee]
}

/** Screens that pick an asset class through ?c= — in Modo café they are locked on commodities (coffee only). */
const CLASS_ROUTES = ['/mercado', '/concierge', '/projecoes', '/mapa', '/calculadora', '/simulador', '/cenarios']
export const coffeeRedirect = (pathname: string, search: string) =>
  pathname === '/mapa' ? '/mercados/commod' :
  (pathname === '/mercados' || pathname.startsWith('/mercados/')) && pathname !== '/mercados/commod' ? '/mercados/commod' :
  CLASS_ROUTES.includes(pathname) && new URLSearchParams(search).get('c') !== 'commod' ? `${pathname}?c=commod` : null

/** Headlines about coffee as a commodity. Bare "café" only counts inside the commodities feed ("café da manhã" is not market news). */
export const isCoffeeNews = (title: string, commod: boolean) =>
  /caf[eé] ar[aá]bica|robusta|conilon|cafeicult|cafeeir|arabica|coffee (futures|prices?)|saca(s)? de caf[eé]/i.test(title) ||
  (commod && /\bcaf[eé]s?(?![\p{L}])(?! da manh[aã])|\bcoffee\b/iu.test(title))

/** Modo café: timeframes follow the câmbio cadence names, on 1, 5, 15, 30 and 60 min candles. */
export const COFFEE_FRAME_LABEL: Record<string, string> = { h1: 'Última hora', h4: '1x ao dia', d1: '1x na semana', w1: '2x no mês', m1: '1x ao mês' }
export const COFFEE_FRAME_COL: Record<string, string> = { h1: 'RSI|1', h4: 'RSI|5', d1: 'RSI|15', w1: 'RSI|30', m1: 'RSI|60' }
/** Frame list whose label (and scanner column, when present) switch while coffee mode is on. */
export function coffeeFrames<T extends { key: string; label: string; col?: string }>(list: T[]): T[] {
  return list.map((f) => {
    const o = { ...f }
    Object.defineProperty(o, 'label', { enumerable: true, get: () => (isSector() ? COFFEE_FRAME_LABEL[f.key] ?? f.label : f.label) })
    if (f.col) Object.defineProperty(o, 'col', { enumerable: true, get: () => (isSector() ? COFFEE_FRAME_COL[f.key] ?? f.col : f.col) })
    return o
  })
}

export const sectorRedirect = coffeeRedirect
/** Headlines about steel, iron ore and base metals. */
export const isSteelNews = (title: string) =>
  /\ba[cç]o\b|sider[uú]rg|metal[uú]rg|min[eé]rio|iron ore|\bsteel\b|gerdau|usiminas|\bcsn\b|vale\b|arcelor|nucor|cobre|copper|alum[ií]n|n[ií]quel|nickel|zinco|zinc|sucata|scrap|bobina|vergalh|rebar|tarifa.*a[cç]o/i.test(title)

/** Manchetes do modo de mercado ligado. */
export const isMarketNews = (title: string) => { const m = marketByKey(marketKey()); return !!m && m.news.test(title) }
