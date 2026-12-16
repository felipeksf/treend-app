import test from 'node:test'
import assert from 'node:assert/strict'
import { FREQUENCIES, PROFILES, signal } from '../src/lib/fx.ts'

test('uses the classic operation cadences, including the distinct twice-monthly window', () => {
  assert.deepEqual(FREQUENCIES.map(f => [f.key, f.label]), [
    ['hourly', 'Última hora'], ['daily', '1x ao dia'], ['weekly', '1x na semana'],
    ['biweekly', '2x no mês'], ['monthly', '1x ao mês'],
  ])
  assert.deepEqual(PROFILES.map(p => p.label), ['Importador', 'Exportador', 'Agente de Turismo', 'Freelancer'])
})
test('matches all classic confidence boundaries and scenario names', () => {
  for (const [lo, hi, confidence, scenario] of [
    [0, 19.99, 'Crítica', 'Cenário Pessimista'],
    [20, 35.99, 'Atenção', 'Cautela'],
    [36, 44.99, 'Cautela', 'Cautela'],
    [45, 49.99, 'Moderada', 'Cenário Neutro'],
    [50, 79.99, 'Moderada-Alta', 'Cenário OK'],
    [80, 89.99, 'Alta', 'Cenário Interessante'],
    [90, 100, 'Muito Alta', 'Cenário Excepcional'],
  ]) for (const value of [lo, hi]) {
    assert.equal(signal(value).label, confidence, `confidence at ${value}`)
    assert.equal(signal(value).summary, scenario, `scenario at ${value}`)
  }
})
