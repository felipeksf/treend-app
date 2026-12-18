/** Lê um número digitado em português ou inglês.
 *  Com vírgula: a vírgula é o decimal e os pontos são milhar ("1.234,5" = 1234,5; "0,9" = 0,9).
 *  Sem vírgula: um ponto seguido de exatamente 3 dígitos é milhar ("100.000"), senão é decimal ("0.9", "5.7072"). */
/** "09" → "0,9" e "005" → "0,05": zero à esquerda seguido de dígitos vira decimal. */
export const autoComma = (t: string) => t.replace(/^(-?)0(\d)/, '$1' + '0,$2')

export function parseNum(raw: string): number {
  let s = autoComma(String(raw ?? '')).replace(/[^\d.,-]/g, '')
  if (!s) return 0
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else {
    const parts = s.split('.')
    const thousands = parts.length > 2 || (parts.length === 2 && parts[1].length === 3 && /[1-9]/.test(parts[0]))
    if (thousands) s = parts.join('')
  }
  const n = Number(s)
  return Number.isFinite(n) ? n : 0
}
