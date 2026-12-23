import { useQuery } from '@tanstack/react-query'
import { num } from '../lib/format'
import SpotTag from './SpotTag'
import { analyze, sideIdx } from '../lib/market'
import { WINDOW_STEP } from '../lib/heatmap'

/* Projeção por janela, no modelo do CMP: o índice atual de cada janela (0–100) desloca o valor
 * em até ±8%, em escala por janela. Score acima de 50 = momento favorável; abaixo = desfavorável.
 * Serve para câmbio/USDT (mapa de calor) e para qualquer ativo (índice por tempo gráfico). */

// janelas do índice de ativos (market FRAMES) ↔ janelas do mapa de calor de câmbio
const STEP_OF: Record<string, string> = { h1: 'hourly', h4: 'daily', d1: 'weekly', w1: 'biweekly', m1: 'monthly' }
export const projAdjust = (score: number, key: string) => {
  const step = WINDOW_STEP[STEP_OF[key] ?? key] ?? 0.01
  return Math.max(-0.08, Math.min(0.08, ((score - 50) / 50) * step))
}

export type WindowScore = { key: string; label: string; score: number | null }

export default function WindowProjection({ title, rows, vol, fmt, loading, note, symbol, sells, calibrated }: {
  /** sells: o valor é receita (ganho soma); calibrated: o índice já vem no ponto de vista do perfil (câmbio/USDT), não inverte.
   *  Sem calibrated, rows traz o índice de compra e, para quem vende, a tabela mostra e usa o de venda (100 − índice). */
  symbol?: string; sells?: boolean; calibrated?: boolean; title: string; rows: WindowScore[]; vol: number; fmt: (brl: number, d?: number) => string; loading?: boolean; note?: string
}) {
  if (!(vol > 0)) return null
  return (
    <div className="card pad" style={{ marginTop: 16 }}>
      <div className="row between wrap" style={{ gap: 8, marginBottom: 10 }}>
        <b>Projeção por janela · {title}</b>
        <span className="tiny faint">Índice ao vivo · atualiza a cada minuto · sobre {fmt(vol, 0)}</span>
      </div>
      {loading ? <div className="tiny muted">Carregando índices…</div> : (
        <div style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%' }}>
            <thead><tr><th style={{ textAlign: 'left' }}>Janela</th><th>Índice</th><th>Valor projetado</th><th>Ganho / perda</th></tr></thead>
            <tbody>
              {rows.map((w) => {
                // índice alto é sempre favorável ao lado: quem compra paga menos, quem vende recebe mais
                const score = sideIdx(w.score, sells && !calibrated ? 'sell' : 'buy')
                const g = score == null ? null : vol * projAdjust(score, w.key)
                return (
                  <tr key={w.key}>
                    <td>{w.label}</td>
                    <td className="mono" style={{ textAlign: 'center' }}>{score == null ? '—' : num(score, 0)}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{g == null ? '—' : fmt(sells ? vol + g : vol - g)}</td>
                    <td className={`mono ${g == null ? '' : g >= 0 ? 'up' : 'down'}`} style={{ textAlign: 'right' }}>{g == null ? '—' : `${g >= 0 ? '+' : '−'}${fmt(Math.abs(g))}`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="tiny faint" style={{ marginTop: 8 }}>{note ?? 'Mesmo modelo do CMP: cada janela desloca o valor em até ±8% conforme o índice.'} Simulação, não é recomendação.</p>
      <SpotTag symbol={symbol} full />
    </div>
  )
}

/** Índice ao vivo por janela de um contrato/ativo de bolsa (TradingView), para a projeção. */
export function useSymbolWindows(symbol: string | undefined, name = '') {
  const q = useQuery({
    queryKey: ['proj-windows', symbol], enabled: !!symbol, refetchInterval: 60_000, staleTime: 30_000,
    queryFn: () => analyze({ symbol: symbol!, ticker: name || symbol!, name, logo: null, sub: 'Commodities', currency: 'USD' }),
  })
  return { rows: (q.data?.frames ?? []).map((f) => ({ key: f.key, label: f.label, score: f.index })), loading: q.isLoading }
}
