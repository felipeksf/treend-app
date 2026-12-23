import { useEffect, useState } from 'react'
import { useQuotes } from './rates'
import { num } from './format'

/* Moeda de exibição das calculadoras: o usuário escolhe (com bandeira) em que moeda quer ver
 * e digitar os valores. As contas continuam em reais; a conversão usa a cotação ao vivo. */

export const DISPLAY = [
  { code: 'BRL', flag: '🇧🇷', sym: 'R$' },
  { code: 'USD', flag: '🇺🇸', sym: 'US$' },
  { code: 'EUR', flag: '🇪🇺', sym: '€' },
  { code: 'GBP', flag: '🇬🇧', sym: '£' },
  { code: 'CNY', flag: '🇨🇳', sym: '¥' },
  { code: 'USDT', flag: '₮', sym: 'USDT' },
] as const
export type DisplayCode = (typeof DISPLAY)[number]['code']

const KEY = 'treend.displayCcy'
const listeners = new Set<(c: DisplayCode) => void>()

export function useDisplayCcy() {
  const { data: q } = useQuotes()
  const [code, setCode] = useState<DisplayCode>(() => (localStorage.getItem(KEY) as DisplayCode) || 'BRL')
  useEffect(() => { listeners.add(setCode); return () => { listeners.delete(setCode) } }, [])
  const set = (c: DisplayCode) => { localStorage.setItem(KEY, c); listeners.forEach((l) => l(c)) }
  const meta = DISPLAY.find((d) => d.code === code)!
  // reais por 1 unidade da moeda escolhida (sem cotação ainda, cai para reais)
  const rate = code === 'BRL' ? 1 : q?.[code]?.bid || 0
  const ok = code === 'BRL' || rate > 0
  const sym = ok ? meta.sym : 'R$'
  const from = (brl: number) => (ok && rate ? brl / rate : brl)
  const to = (v: number) => (ok && rate ? v * rate : v)
  // espaço não separável: o símbolo nunca quebra de linha longe do valor (mobile)
  const fmt = (brl: number | null, d = 2) => (brl == null || !Number.isFinite(brl) ? '—' : sym === 'USDT' ? `${num(from(brl), d)}\u00A0USDT` : `${sym}\u00A0${num(from(brl), d)}`)
  return { code: ok ? code : 'BRL', flag: ok ? meta.flag : '🇧🇷', sym, rate, set, from, to, fmt }
}

export function CcyPicker() {
  const { code, set } = useDisplayCcy()
  return (
    <div className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
      <span className="tiny muted">Ver valores em</span>
      <div className="seg" role="tablist">
        {DISPLAY.map((d) => (
          <button key={d.code} role="tab" aria-selected={code === d.code} className={code === d.code ? 'on' : ''} onClick={() => set(d.code)}>
            <span aria-hidden>{d.flag}</span> {d.code}
          </button>
        ))}
      </div>
    </div>
  )
}
