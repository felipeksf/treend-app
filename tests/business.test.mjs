import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { ASSETS, ASSET_WINDOW, LINK_RE, PLATFORMS, ROLES, appsScript, curl, parseRpc, powerQuery } from '../src/lib/business.ts'
import { BUSINESS_MODES } from '../src/lib/businessModes.ts'
import { MARKET_ROWS, marketRoles } from '../src/lib/businessMarkets.ts'
import { MARKET_MODES, marketByKey } from '../src/lib/marketModesData.ts'
import { CURRENCIES, FREQUENCIES, PROFILES } from '../src/lib/fx.ts'

const cfg = { url: 'https://x.dev/mcp/tr_abcdefghijkl', profile: 'importador', ccy: 'USD', freq: 'weekly', min: 0 }
// Resposta real de concierge_cambio (23/12/2026), reduzida aos campos usados.
const reading = {
  operacao: { perfil: 'Importador', moeda: 'USD', prazo: '1x na semana', valor_em_reais: 56469, cotacao_atual: 5.6469 },
  leitura: { indice_treend: 59, confianca: 'Moderada-alta' },
  zonas_projetadas: [5.6418, 5.6362, 5.6297, 5.622, 5.6134, 5.604].map((p, i) => ({ zona: i + 1, preco_projetado: p })),
  estimativas_reais: { total: 696 },
}
const rpc = JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(reading) }] } })

/** Executa o script gerado com os serviços do Google simulados, numa quarta-feira. */
function run(id, call, { min = 0, body = rpc, code = 200, extra = {} } = {}) {
  const sent = [], events = []
  class Wed extends Date { constructor(...a) { super(...(a.length ? a : ['2026-12-23T12:00:00'])) } }
  const ctx = vm.createContext({
    Date: Wed,
    CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
    CalendarApp: { getDefaultCalendar: () => ({ getEventsForDay: () => [], createEvent: (...a) => events.push(a) }) },
    UrlFetchApp: { fetch: (url, o) => { sent.push({ url, ...o, payload: JSON.parse(o.payload) }); return { getResponseCode: () => code, getContentText: () => body } } },
  })
  vm.runInContext(appsScript(id, { ...cfg, min, ...extra }), ctx)
  return { value: vm.runInContext(call, ctx), sent, events }
}

test('roles only use profiles, currencies, windows and platforms that exist', () => {
  const ids = PLATFORMS.map((p) => p.id)
  for (const r of ROLES) {
    assert.ok(PROFILES.some((p) => p.key === r.profile), r.id)
    assert.ok(CURRENCIES.includes(r.ccy), r.id)
    assert.ok(FREQUENCIES.some((f) => f.key === r.freq), r.id)
    for (const p of r.platforms) assert.ok(ids.includes(p), `${r.id}: ${p}`)
  }
  for (const id of ids) assert.ok(ROLES.some((r) => r.platforms.includes(id)), `${id} sem função`)
})
test('accepts only complete personal links', () => {
  assert.ok(LINK_RE.test(cfg.url))
  for (const bad of ['https://x.dev/mcp/SEU_LINK_PESSOAL', "https://x'.dev/mcp/tr_abcdefghijkl", 'http://x.dev/mcp/tr_abcdefghijkl']) assert.ok(!LINK_RE.test(bad), bad)
})
test('reads plain JSON and SSE responses', () => {
  assert.equal(parseRpc('{"result":1}').result, 1)
  assert.equal(parseRpc('event: message\ndata: {"result":2}\n\n').result, 2)
})
test('the TREEND formula returns each field, also over SSE', () => {
  assert.equal(run('sheets', 'TREEND("indice")').value, 59)
  assert.equal(run('sheets', 'TREEND("zona6")').value, 5.604)
  assert.equal(run('sheets', 'TREEND("cotacao")', { body: `event: message\ndata: ${rpc}\n\n` }).value, 5.6469)
  assert.deepEqual(run('sheets', 'TREEND("indice"; "EUR")'.replace(';', ',')).sent[0].payload.params.arguments, { moeda: 'EUR', perfil: 'importador', janela: 'weekly', valor: 10000 })
  assert.throws(() => run('sheets', 'TREEND("nada")'), /Campo desconhecido/)
  assert.throws(() => run('sheets', 'TREEND("indice")', { code: 401, body: '{"error":"revogado"}' }), /revogado/)
})
test('sends the reading to each channel and respects the minimum index', () => {
  assert.match(run('slack', 'enviarTreend()').sent[1].payload.text, /Índice Treend: 59\/100/)
  assert.equal(run('teams', 'enviarTreend()').sent[1].payload.attachments[0].content.type, 'AdaptiveCard')
  assert.match(run('zoom', 'enviarTreend()').sent[1].payload.content.body[0].text, /R\$ 5,6469/)
  assert.match(run('calendar', 'enviarTreend()').events[0][3].description, /USD para Importador/)
  assert.equal(run('slack', 'enviarTreend()', { min: 70 }).sent.length, 1)
})
test('sends only on Brazilian banking days', () => {
  const ctx = vm.createContext({})
  vm.runInContext(appsScript('slack', cfg), ctx)
  const util = (d) => vm.runInContext(`treendDiaUtil_(new Date('${d}T09:20:00'))`, ctx)
  // Carnaval, Sexta-feira Santa e Corpus Christi de 2026, 2027 e 2028; feriados fixos; sábado e domingo.
  for (const d of ['2026-02-16', '2026-02-17', '2026-04-03', '2026-06-04', '2027-02-08', '2027-02-09', '2027-03-26', '2027-05-27', '2028-02-28', '2028-02-29', '2028-04-14', '2028-06-15',
    '2027-01-01', '2026-04-21', '2026-05-01', '2026-09-07', '2026-10-12', '2026-11-02', '2027-11-15', '2026-11-20', '2026-12-25', '2026-12-26', '2026-12-27']) assert.equal(util(d), false, d)
  for (const d of ['2026-12-23', '2026-12-24', '2026-12-28', '2026-02-18', '2026-04-06', '2026-06-05']) assert.equal(util(d), true, d)
})
test('curl and Power Query carry the chosen operation', () => {
  assert.match(curl(cfg), /"perfil":"importador","moeda":"USD","janela":"weekly"/)
  assert.match(powerQuery({ ...cfg, ccy: 'EUR' }), /moeda = "EUR"/)
})

// Resposta real de analisar_ativo para o milho da B3 (23/12/2026), reduzida aos campos usados.
const corn = {
  simbolo: 'BMFBOVESPA:CCM1!', nome: 'Cash Settled Corn', preco: 67.86, variacao_dia_pct: 0.16, moeda: 'BRL',
  indice_por_frequencia: { ultima_hora: { indice_treend: 23.9, zona: 'Acima da média' }, uma_vez_ao_dia: { indice_treend: 33.1, zona: 'Acima da média' }, uma_vez_na_semana: { indice_treend: 41.7, zona: 'Acima da média' }, duas_vezes_no_mes: { indice_treend: 46.3, zona: 'Neutro' }, uma_vez_ao_mes: null },
}
const reply = (d) => JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(d) }] } })
const sell = { extra: { asset: 'BMFBOVESPA:CCM1!', side: 'sell' }, body: reply(corn) }

test('mode roles point at known contracts, windows, platforms and modes', () => {
  const ids = PLATFORMS.map((p) => p.id), seen = new Set(ROLES.map((r) => r.id))
  for (const [key, m] of Object.entries(BUSINESS_MODES)) {
    assert.ok(['cafe', 'aco'].includes(key) || marketByKey(key), key)
    for (const r of m.roles) {
      assert.ok(!seen.has(r.id), r.id); seen.add(r.id)
      assert.ok(ASSETS[r.asset] && ASSET_WINDOW[r.freq], r.id)
      assert.ok(PROFILES.some((p) => p.key === r.profile) && r.lesson.length === 3, r.id)
      for (const p of r.platforms) assert.ok(ids.includes(p), `${r.id}: ${p}`)
    }
  }
})
test('commodity scripts ask for the short ticker and flip the index for sellers', () => {
  const s = run('sheets', 'TREEND("indice")', sell)
  assert.equal(s.value, 58.3)
  assert.deepEqual(s.sent[0].payload.params, { name: 'analisar_ativo', arguments: { ativo: 'CCM1!', classe: 'commodities' } })
  assert.equal(run('sheets', 'TREEND("indice", "CCM1!", "comprar", "daily")', sell).value, 33.1)
  assert.equal(run('sheets', 'TREEND("leitura", "", "", "biweekly")', sell).value, 'Preço perto da média')
})
test('commodity scripts never send a missing index or another contract', () => {
  assert.throws(() => run('sheets', 'TREEND("indice", "", "", "monthly")', sell), /sem índice/)
  assert.throws(() => run('slack', 'enviarTreend()', { ...sell, body: reply({ ...corn, simbolo: 'CBOT:ZC1!' }) }), /outro contrato/)
  assert.throws(() => run('slack', 'enviarTreend()', { ...sell, body: reply({ erro: 'Ativo não encontrado.' }) }), /não encontrado/)
})
test('commodity alerts name the side and use its index for the minimum', () => {
  assert.equal(run('slack', 'enviarTreend()', sell).sent[1].payload.text, 'Treend: Milho (B3) para vender (1x na semana)\nPreço: 67,86 R$/saca (+0,16% no dia)\nÍndice Treend de venda: 58/100\nPreço acima da média\nConteúdo informativo. Não é recomendação de investimento.')
  assert.equal(run('slack', 'enviarTreend()', { ...sell, min: 50 }).sent.length, 2)
  assert.equal(run('slack', 'enviarTreend()', { ...sell, min: 50, extra: { ...sell.extra, side: 'buy' } }).sent.length, 1)
  assert.equal(run('calendar', 'enviarTreend()', sell).events[0][0], 'Milho (B3) · Treend')
  assert.match(curl({ ...cfg, ...sell.extra }), /"name":"analisar_ativo","arguments":\{"ativo":"CCM1!","classe":"commodities"\}/)
  assert.match(powerQuery({ ...cfg, ...sell.extra }), /ativo = "CCM1!", classe = "commodities"[\s\S]*100 - compra/)
})

const generated = MARKET_MODES.filter((m) => !BUSINESS_MODES[m.key]).map((m) => [m.key, marketRoles(m, ASSETS)])
test('every market has avatars, except the ones the MCP cannot read', () => {
  assert.deepEqual(generated.filter(([, m]) => !m).map(([k]) => k), ['smallcaps'])
  for (const k of Object.keys(MARKET_ROWS)) assert.ok(marketByKey(k) && !BUSINESS_MODES[k], k)
})
test('generated roles are complete, unique and point at known assets', () => {
  const ids = PLATFORMS.map((p) => p.id), seen = new Set([...ROLES, ...Object.values(BUSINESS_MODES).flatMap((m) => m.roles)].map((r) => r.id))
  for (const [key, m] of generated) {
    if (!m) continue
    assert.equal(new Set(m.roles.map((r) => r.title)).size, 4, key)
    for (const r of m.roles) {
      assert.ok(!seen.has(r.id), r.id); seen.add(r.id)
      assert.ok(ASSETS[r.asset] && ASSET_WINDOW[r.freq] && r.lesson.length === 3, r.id)
      for (const p of r.platforms) assert.ok(ids.includes(p), r.id)
      assert.doesNotMatch(JSON.stringify(r), /undefined|\$[oa] |\.\.|mini aula/i, r.id)
    }
  }
})
test('markets where the asset is a cost only read the buying side', () => {
  for (const [key, m] of generated) if (m && MARKET_ROWS[key][1].startsWith('$')) assert.ok(m.roles.every((r) => r.side === 'buy'), key)
})
test('stocks, crypto and funds use their own class and keep small prices', () => {
  const pepe = { extra: { asset: 'BINANCE:PEPEUSDT', side: 'buy' }, body: reply({ simbolo: 'BINANCE:PEPEUSDT', nome: 'Pepe', preco: 0.00000393, variacao_dia_pct: -2.24, moeda: 'USDT', indice_por_tempo_grafico: { uma_vez_na_semana: { indice_treend: 37.4, zona: 'Acima da média' } } }) }
  const r = run('slack', 'enviarTreend()', pepe)
  assert.deepEqual(r.sent[0].payload.params.arguments, { ativo: 'PEPEUSDT', classe: 'cripto' })
  assert.match(r.sent[1].payload.text, /Preço: 0,00000393 USDT/)
  assert.match(curl({ ...cfg, asset: 'BMFBOVESPA:HGLG11', side: 'buy' }), /"ativo":"HGLG11","classe":"fiis"/)
  assert.match(powerQuery({ ...cfg, asset: 'NASDAQ:AAPL', side: 'buy' }), /ativo = "AAPL", classe = "stocks"/)
})
test('an unknown code that comes back as another company is refused', () => {
  const read = (simbolo, ticker) => run('sheets', 'TREEND("indice", "BABA")', { extra: { asset: 'NASDAQ:AAPL', side: 'buy' }, body: reply({ simbolo, ticker, nome: 'x', preco: 2, indice_por_tempo_grafico: { uma_vez_na_semana: { indice_treend: 52, zona: 'Neutro' } } }) })
  assert.throws(() => read('NASDAQ:RYOJ', 'RYOJ'), /outro contrato/)
  assert.equal(read('NYSE:BABA', 'BABA').value, 52)
})
