/** FX model verified against the published classic app on 2026-11-01.
 * Frequencies are operation cadences, not generic TradingView chart timeframes.
 * heat_x is already calibrated for profile_type; never invert it for sellers. */
export const PROFILES = [
  { key: 'importador', label: 'Importador', hint: 'Compra moeda estrangeira', buys: true },
  { key: 'exportador', label: 'Exportador', hint: 'Vende moeda estrangeira', buys: false },
  { key: 'agente_turismo', label: 'Agente de Turismo', hint: 'Compra para pacotes e viagens', buys: true },
  { key: 'freelancer', label: 'Freelancer', hint: 'Recebe do exterior', buys: false },
] as const

export const FREQUENCIES = [
  { key: 'hourly', label: 'Última hora', short: '1h' },
  { key: 'daily', label: '1x ao dia', short: '1D' },
  { key: 'weekly', label: '1x na semana', short: '1S' },
  { key: 'biweekly', label: '2x no mês', short: '15D' },
  { key: 'monthly', label: '1x ao mês', short: '1M' },
] as const

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'CNY', 'USDT'] as const

export type Signal = { label: string; tone: 'up' | 'mid' | 'warn' | 'down'; color: string; summary: string }

/** Same thresholds the classic app uses for heat_x. */
export const signal = (x: number): Signal => {
  if (x >= 90) return { label: 'Muito Alta', tone: 'up', color: 'var(--up)', summary: 'Leitura muito alta' }
  if (x >= 80) return { label: 'Alta', tone: 'up', color: 'var(--up)', summary: 'Leitura alta' }
  if (x >= 50) return { label: 'Moderada-Alta', tone: 'mid', color: 'var(--lime)', summary: 'Leitura moderada-alta' }
  if (x >= 45) return { label: 'Moderada', tone: 'mid', color: 'var(--amber)', summary: 'Leitura neutra' }
  if (x >= 36) return { label: 'Baixa', tone: 'warn', color: 'var(--orange)', summary: 'Leitura baixa' }
  if (x >= 20) return { label: 'Muito baixa', tone: 'warn', color: 'var(--orange)', summary: 'Leitura muito baixa' }
  return { label: 'Mínima', tone: 'down', color: 'var(--down)', summary: 'Leitura mínima' }
}
