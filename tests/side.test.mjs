import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

// market.ts importa módulos do app; aqui só interessam as funções puras da regra de lado.
const src = fs.readFileSync(new URL('../src/lib/market.ts', import.meta.url), 'utf8')
const fn = (name) => src.match(new RegExp(`export (?:const ${name} = |function ${name}\\b)[\\s\\S]*?\\n(?=\\n|/\\*|export )`))[0].replace(/^export /, '')
const { stripTypeScriptTypes } = await import('node:module')
const { indexFromRsi, sideIdx } = new Function(`${stripTypeScriptTypes(fn('indexFromRsi') + fn('sideIdx'))}; return { indexFromRsi, sideIdx }`)()

test('comprar: perto de 100 quando sobrevendido; vender: perto de 100 quando sobrecomprado', () => {
  assert.ok(sideIdx(indexFromRsi(25), 'buy') >= 90)
  assert.ok(sideIdx(indexFromRsi(25), 'sell') <= 10)
  assert.ok(sideIdx(indexFromRsi(75), 'sell') >= 80)
  assert.ok(sideIdx(indexFromRsi(75), 'buy') <= 20)
})
test('café com RSI 66 dá score de venda alto, não 26', () => assert.ok(sideIdx(indexFromRsi(66.2), 'sell') > 70))
test('o score de venda sempre sobe com o RSI e o de compra sempre cai', () => {
  for (let r = 1; r <= 100; r++) {
    assert.ok(sideIdx(indexFromRsi(r), 'sell') >= sideIdx(indexFromRsi(r - 1), 'sell'))
    assert.ok(indexFromRsi(r) <= indexFromRsi(r - 1))
  }
})
test('sem leitura continua sem leitura', () => assert.equal(sideIdx(null, 'sell'), null))
