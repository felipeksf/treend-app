import type { Signal } from './fx'

// Existing confidence display for non-FX asset screens.
export const assetConfidence = (x: number): Signal => {
  if (x >= 90) return { label: 'Confiança muito alta', tone: 'up', color: 'var(--up)', summary: 'Leitura muito alta' }
  if (x >= 80) return { label: 'Confiança alta', tone: 'up', color: 'var(--up)', summary: 'Leitura alta' }
  if (x >= 50) return { label: 'Moderada-alta', tone: 'mid', color: 'var(--lime)', summary: 'Leitura moderada-alta' }
  if (x >= 45) return { label: 'Moderada', tone: 'mid', color: 'var(--amber)', summary: 'Leitura neutra' }
  if (x >= 36) return { label: 'Baixa', tone: 'warn', color: 'var(--orange)', summary: 'Leitura baixa' }
  if (x >= 20) return { label: 'Muito baixa', tone: 'warn', color: 'var(--orange)', summary: 'Leitura muito baixa' }
  return { label: 'Mínima', tone: 'down', color: 'var(--down)', summary: 'Leitura mínima' }
}
