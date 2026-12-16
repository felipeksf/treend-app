import { useEffect, useState } from 'react'
import { PROFILES } from '../lib/fx'
import { Seg } from './ui'

const KEY = 'treend-v2-income-profile-label'
const EVENT = 'treend-v2-income-profile-label-change'
const read = () => { try { return localStorage.getItem(KEY) === 'renda_global' ? 'renda_global' : 'freelancer' } catch { return 'freelancer' } }

/** Renda Global is another label for Freelancer; all data and writes keep the same backend profile. */
export default function FxProfileSwitch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [incomeLabel, setIncomeLabel] = useState(read)
  useEffect(() => {
    const sync = () => setIncomeLabel(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync) }
  }, [])
  const change = (next: string) => {
    if (next === 'freelancer' || next === 'renda_global') {
      setIncomeLabel(next)
      try { localStorage.setItem(KEY, next) } catch { /* keep the selected label in memory */ }
      window.dispatchEvent(new Event(EVENT))
    }
    onChange(next === 'renda_global' ? 'freelancer' : next)
  }
  return <Seg value={value === 'freelancer' ? incomeLabel : value} onChange={change} options={[
    ...PROFILES.map(p => ({ value: p.key, label: p.label })),
    { value: 'renda_global', label: 'Renda Global' },
  ]} />
}
