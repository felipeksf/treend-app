import { useAuth } from './auth'
import { useQuery } from '@tanstack/react-query'
import { SUPABASE_KEY, SUPABASE_URL, supabase } from './supabase'

export type HeatScore = {
  id: string
  profile_type: string
  currency: string
  frequency: string
  heat_x: number
  heat_y: number
  volatility_pct: number
  momentum: number
  published_at: string
}

export { PROFILES, FREQUENCIES, CURRENCIES, signal } from './fx'
export type { Signal } from './fx'

const latest = (rows: HeatScore[]) => {
  const m = new Map<string, HeatScore>()
  for (const r of rows) {
    const k = `${r.profile_type}|${r.currency}|${r.frequency}`
    if (!m.has(k)) m.set(k, r)
  }
  return [...m.values()]
}

export const useHeatmap = () => {
  const { session } = useAuth()
  return useQuery({
    queryKey: ['heatmap', session ? 'classic-scores' : 'public-live'],
    refetchInterval: 60_000,
    queryFn: async (): Promise<HeatScore[]> => {
      // Match classic useHeatmap: signed-in app reads calibrated/admin scores; public preview uses live-heatmaps.
      if (!session) try {
        const r = await fetch(`${SUPABASE_URL}/functions/v1/live-heatmaps`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } })
        if (r.ok) {
          const j = await r.json()
          if (j.scores?.length) return latest(j.scores)
        }
      } catch {
        /* fall through */
      }
      const { data, error } = await supabase.from('heatmap_scores').select('*').order('published_at', { ascending: false }).limit(5000)
      if (error) throw error
      return latest((data ?? []) as HeatScore[])
    },
  })
}

export const pick = (rows: HeatScore[] | undefined, profile: string, currency: string, frequency: string) =>
  rows?.find((r) => r.profile_type === profile && r.currency === currency && r.frequency === frequency)

export const volatility = (s?: HeatScore) => (s?.volatility_pct ? s.volatility_pct : s ? (Math.abs(s.heat_x - 50) / 50) * 3 + 0.5 : 0)
export const momentum = (s?: HeatScore) => (s?.momentum ? s.momentum : s ? ((s.heat_x - 50) / 50) * 1.5 : 0)

/* Modelo do CMP: o score de cada janela desloca o valor projetado em até ±8%, em escala por janela. */
export const WINDOW_STEP: Record<string, number> = { hourly: 0.002, daily: 0.005, weekly: 0.012, biweekly: 0.02, monthly: 0.035 }
export const windowAdjust = (score: number, freq: string) => Math.max(-0.08, Math.min(0.08, ((score - 50) / 50) * (WINDOW_STEP[freq] ?? 0.01)))
