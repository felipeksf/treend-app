import { useEffect, useState, type InputHTMLAttributes } from 'react'
import { autoComma, parseNum } from '../lib/parseNum'

/* Campo numérico das calculadoras: aceita vírgula ou ponto como decimal ("0,9" e "0.9" = 0,9)
 * e ponto como milhar ("100.000"). Enquanto o usuário digita, o texto fica como ele escreveu. */

const show = (v: number) => (Number.isFinite(v) ? String(v).replace('.', ',') : '')

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> & { value: number; onChange: (v: number) => void }

export default function NumInput({ value, onChange, className = 'input mono', ...rest }: Props) {
  const [text, setText] = useState(show(value))
  const [editing, setEditing] = useState(false)
  useEffect(() => { if (!editing) setText(show(value)) }, [value, editing])
  return (
    <input
      {...rest}
      className={className}
      type="text"
      inputMode="decimal"
      value={text}
      onFocus={() => setEditing(true)}
      onBlur={() => { setEditing(false); setText(show(value)) }}
      onChange={(e) => { const t = autoComma(e.target.value); setText(t); onChange(parseNum(t)) }}
    />
  )
}
