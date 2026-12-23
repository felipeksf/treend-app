import test from 'node:test'
import assert from 'node:assert/strict'
import { SPOT_REF, isSpotRef, spotRsi } from '../src/lib/spotRef.ts'

const reply = (data, ok = true) => { globalThis.fetch = async () => ({ ok, json: async () => ({ data }) }) }
test('gás natural fica sem referência: ela diverge do contrato', () => assert.equal(isSpotRef('NYMEX:NG1!'), false))
test('devolve o RSI com o símbolo do contrato, não o da referência', async () => {
  reply([{ s: 'TVC:GOLD', d: [71, 80, 70, 65, 59] }])
  assert.deepEqual(await spotRsi(['COMEX:GC1!', 'ICEUS:KC1!']), { 'COMEX:GC1!': { h1: 71, h4: 80, d1: 70, w1: 65, m1: 59 } })
})
test('janela faltando ou falha na fonte = sem leitura, nunca valor inventado', async () => {
  reply([{ s: 'TVC:GOLD', d: [71, null, 70, 65, 59] }]); assert.deepEqual(await spotRsi(['COMEX:GC1!']), {})
  reply([], false); assert.deepEqual(await spotRsi(['COMEX:GC1!']), {})
})
test('são 9 contratos, cada um com a sua referência', () => assert.equal(new Set(Object.values(SPOT_REF)).size, 9))
