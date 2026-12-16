import type { Signal } from './fx'

// Existing confidence display for non-FX asset screens.
export const assetConfidence = (x: number): Signal => {
  if (x >= 90) return { label: 'Confiança muito alta', tone: 'up', color: 'var(--up)', summary: 'Janela excepcional' }
  if (x >= 80) return { label: 'Confiança alta', tone: 'up', color: 'var(--up)', summary: 'Cenário favorável' }
  if (x >= 50) return { label: 'Moderada-alta', tone: 'mid', color: 'var(--lime)', summary: 'Cenário interessante' }
  if (x >= 45) return { label: 'Moderada', tone: 'mid', color: 'var(--amber)', summary: 'Equilíbrio' }
  if (x >= 36) return { label: 'Cautela', tone: 'warn', color: 'var(--orange)', summary: 'Aguarde confirmação' }
  if (x >= 20) return { label: 'Atenção', tone: 'warn', color: 'var(--orange)', summary: 'Pressão no preço' }
  return { label: 'Crítica', tone: 'down', color: 'var(--down)', summary: 'Cenário pessimista' }
}
