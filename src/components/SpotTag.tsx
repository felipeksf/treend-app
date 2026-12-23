import { SPOT_NOTE, isSpotRef } from '../lib/spotRef'

/** Marca os futuros cujo índice vem da referência à vista. `full` mostra a frase inteira. */
export default function SpotTag({ symbol, full }: { symbol: string | null | undefined; full?: boolean }) {
  if (!isSpotRef(symbol)) return null
  return full
    ? <div className="tiny faint" style={{ marginTop: 6 }}>{SPOT_NOTE}</div>
    : <span className="tiny faint" title={SPOT_NOTE} style={{ border: '1px solid var(--line-2, var(--line))', borderRadius: 6, padding: '1px 5px', whiteSpace: 'nowrap', fontWeight: 500 }}>ref. à vista</span>
}
