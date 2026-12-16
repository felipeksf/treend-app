import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'

const compiled = ts.transpileModule(readFileSync(new URL('../src/lib/heatmap.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
function setup({ signedIn = false, live = [], stored = [], dbError = null } = {}) {
  const calls = []
  const query = { select() { return this }, order() { return this }, limit() { return Promise.resolve({ data: stored, error: dbError }) } }
  const exports = {}
  vm.runInNewContext(compiled, { exports, require(name) {
    if (name === './auth') return { useAuth: () => ({ session: signedIn ? { user: { id: 'fixture' } } : null }) }
    if (name === '@tanstack/react-query') return { useQuery: opts => opts }
    if (name === './supabase') return { SUPABASE_URL: 'https://fixture', SUPABASE_KEY: 'public', supabase: { from: table => { calls.push(table); return query } } }
    if (name === './fx') return {}
    throw Error(name)
  }, fetch: async () => { calls.push('live'); return { ok: true, json: async () => ({ scores: live }) } } })
  return { api: exports, calls }
}
const row = (profile, frequency, score, id = frequency) => ({ id, profile_type: profile, currency: 'USD', frequency, heat_x: score })
test('authenticated FX uses classic calibrated table even when live scores differ', async () => {
  const stored = [row('importador', 'biweekly', 92), row('exportador', 'biweekly', 8)]
  const { api, calls } = setup({ signedIn: true, stored, live: [row('importador', 'biweekly', 44)] })
  const scores = await api.useHeatmap().queryFn()
  assert.equal(api.pick(scores, 'importador', 'USD', 'biweekly').heat_x, 92)
  assert.equal(api.pick(scores, 'exportador', 'USD', 'biweekly').heat_x, 8)
  assert.equal(api.pick(scores, 'importador', 'USD', 'monthly'), undefined)
  assert.deepEqual(calls, ['heatmap_scores'])
})
test('public preview uses classic live source and keeps the latest row per full key', async () => {
  const { api, calls } = setup({ live: [row('importador', 'daily', 81, 'new'), row('importador', 'daily', 20, 'old'), row('importador', 'biweekly', 55)] })
  const scores = await api.useHeatmap().queryFn()
  assert.equal(scores.length, 2)
  assert.equal(api.pick(scores, 'importador', 'USD', 'daily').id, 'new')
  assert.deepEqual(calls, ['live'])
})
test('database failures surface as errors rather than fabricated empty scores', async () => {
  const { api } = setup({ signedIn: true, dbError: new Error('unavailable') })
  await assert.rejects(api.useHeatmap().queryFn(), /unavailable/)
})
