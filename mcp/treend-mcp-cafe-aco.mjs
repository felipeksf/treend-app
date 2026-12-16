/**
 * Treend MCP — ferramentas de café e aço (espelham o Modo Café e o Modo Aço da plataforma).
 * Sem dependências: usa só fetch. Roda em Node 18+, Deno, Supabase Edge Functions e Cloudflare Workers.
 *
 * Uso no servidor atual:
 *   import { criarFerramentas, resolverCommodity, filtrarNoticias } from './treend-mcp-cafe-aco.mjs'
 *   const ferramentas = criarFerramentas({ supabaseUrl, supabaseKey })   // chave publicável (anon)
 *   // tools/list -> ferramentas.map(({ name, description, inputSchema, annotations }) => ...)
 *   // tools/call -> await ferramentas.find((f) => f.name === nome).executar(args)
 */

const AVISO = 'Conteúdo informativo. A Treend não faz recomendação de investimento.'
const LB_SACA = 60 / 0.45359237
const FREQ = [['h1', 'ultima_hora'], ['h4', 'uma_vez_ao_dia'], ['d1', 'uma_vez_na_semana'], ['w1', 'duas_vezes_no_mes'], ['m1', 'uma_vez_ao_mes']]
// REGRA DA PLATAFORMA (não alterar): última hora = 1 min, 1x ao dia = 5 min, 1x na semana = 15 min, 2x no mês = 30 min, 1x ao mês = 60 min.
export const COL_ACO = { h1: 'RSI|1', h4: 'RSI|5', d1: 'RSI|15', w1: 'RSI|30', m1: 'RSI|60' }

export const CAFE = [
  { raiz: 'KC', bolsa: 'ICEUS', nomeBolsa: 'ICE US (Nova York)', tipo: 'arabica', meses: 'HKNUZ', unidade: 'US¢/lb', sacas: 37500 / LB_SACA },
  { raiz: 'RC', bolsa: 'ICEEUR', nomeBolsa: 'ICE Europe (Londres)', tipo: 'robusta', meses: 'FHKNUX', unidade: 'US$/t', sacas: 10000 / 60 },
  { raiz: 'ICF', bolsa: 'BMFBOVESPA', nomeBolsa: 'B3 (São Paulo)', tipo: 'arabica', meses: 'HKNUZ', unidade: 'US$/saca', sacas: 100 },
  { raiz: 'CNL', bolsa: 'BMFBOVESPA', nomeBolsa: 'B3 (São Paulo)', tipo: 'conilon', meses: 'FHKNUX', unidade: 'R$/saca', sacas: 100 },
  { raiz: 'KT', bolsa: 'NYMEX', nomeBolsa: 'NYMEX (Nova York)', tipo: 'arabica', meses: 'HKNUZ', unidade: 'US$/lb', sacas: 37500 / LB_SACA },
]
export const ACO = [
  {s:"BMFBOVESPA:WDO1!",g:"fut",note:"Mini dólar: paridade de importação do aço",name:"Dólar futuro mini (WDO)"},
  {s:"BMFBOVESPA:DOL1!",g:"fut",note:"Dólar cheio: custo de carvão e ligas importados",name:"Dólar futuro (DOL)"},
  {s:"BMFBOVESPA:DI11!",g:"fut",note:"Juros: ritmo da construção civil e das montadoras",name:"Juros futuros (DI1)"},
  {s:"SGX:FEF1!",g:"mp",note:"Minério de ferro 62% (SGX)",name:"Minério de ferro"},
  {s:"COMEX:TIO1!",g:"mp",note:"Minério de ferro CFR China",name:"Minério de ferro (Platts)"},
  {s:"COMEX:HRC1!",g:"mp",note:"Bobina a quente EUA",name:"Aço bobina a quente (HRC)"},
  {s:"LME:SC1!",g:"mp",note:"Sucata de aço CFR Turquia",name:"Sucata de aço"},
  {s:"ICEEUR:ATW1!",g:"mp",note:"Carvão Roterdã (energia e coque)",name:"Carvão API2"},
  {s:"SHFE:RB1!",g:"mp",note:"Vergalhão Xangai",name:"Vergalhão (China)"},
  {s:"SHFE:HC1!",g:"mp",note:"Bobina a quente Xangai",name:"Bobina a quente (China)"},
  {s:"COMEX:HG1!",g:"metais",note:"Cobre COMEX",name:"Cobre"},
  {s:"COMEX:ALI1!",g:"metais",note:"Alumínio COMEX",name:"Alumínio"},
  {s:"NYMEX:PL1!",g:"metais",note:"Platina NYMEX",name:"Platina"},
  {s:"BMFBOVESPA:GGBR4",g:"br",note:"Gerdau"},
  {s:"BMFBOVESPA:GOAU4",g:"br",note:"Metalúrgica Gerdau"},
  {s:"BMFBOVESPA:CSNA3",g:"br",note:"CSN"},
  {s:"BMFBOVESPA:USIM5",g:"br",note:"Usiminas"},
  {s:"BMFBOVESPA:VALE3",g:"br",note:"Vale, minério de ferro"},
  {s:"BMFBOVESPA:CMIN3",g:"br",note:"CSN Mineração"},
  {s:"BMFBOVESPA:BRAP4",g:"br",note:"Bradespar (Vale)"},
  {s:"BMFBOVESPA:FESA4",g:"br",note:"Ferbasa, ferroligas"},
  {s:"BMFBOVESPA:TUPY3",g:"br",note:"Tupy, fundição"},
  {s:"BMFBOVESPA:CBAV3",g:"br",note:"CBA, alumínio"},
  {s:"NYSE:NUE",g:"global",note:"Nucor (EUA)"},
  {s:"NASDAQ:STLD",g:"global",note:"Steel Dynamics (EUA)"},
  {s:"NYSE:CLF",g:"global",note:"Cleveland-Cliffs (EUA)"},
  {s:"NYSE:CMC",g:"global",note:"Commercial Metals (EUA)"},
  {s:"NYSE:RS",g:"global",note:"Reliance, distribuição (EUA)"},
  {s:"NYSE:MT",g:"global",note:"ArcelorMittal (Europa)"},
  {s:"NYSE:TX",g:"global",note:"Ternium (América Latina)"},
  {s:"NYSE:PKX",g:"global",note:"POSCO (Coreia)"},
  {s:"TSE:5401",g:"global",note:"Nippon Steel (Japão)"},
  {s:"TSE:5411",g:"global",note:"JFE (Japão)"},
  {s:"NSE:TATASTEEL",g:"global",note:"Tata Steel (Índia)"},
  {s:"NSE:JSWSTEEL",g:"global",note:"JSW Steel (Índia)"},
  {s:"NYSE:FCX",g:"global",note:"Freeport-McMoRan, cobre (EUA)"},
  {s:"NYSE:RIO",g:"global",note:"Rio Tinto, minério"},
  {s:"NYSE:BHP",g:"global",note:"BHP, minério"},
  {s:"NYSE:GGB",g:"global",note:"Gerdau ADR"},
  {s:"NYSE:SID",g:"global",note:"CSN ADR"},
  {s:"NYSE:VALE",g:"global",note:"Vale ADR"},
  {s:"AMEX:SLX",g:"etf",note:"VanEck Steel"},
  {s:"AMEX:XME",g:"etf",note:"Metals & Mining"},
  {s:"FX_IDC:USDBRL",g:"fx",note:"Dólar/real: receita do exportador e custo do importador",name:"Dólar / Real"},
  {s:"FX_IDC:USDCNY",g:"fx",note:"China: maior produtor e comprador de minério",name:"Dólar / Yuan"},
  {s:"FX_IDC:AUDUSD",g:"fx",note:"Austrália: maior exportador de minério",name:"Dólar australiano"},
  {s:"FX_IDC:USDJPY",g:"fx",note:"Japão: siderurgia exportadora",name:"Dólar / Iene"},
  {s:"FX_IDC:USDKRW",g:"fx",note:"Coreia: siderurgia exportadora",name:"Dólar / Won"},
  {s:"FX_IDC:USDINR",g:"fx",note:"Índia: 2º maior produtor de aço",name:"Dólar / Rúpia"},
  {s:"FX_IDC:EURUSD",g:"fx",note:"Europa: aço e sobretaxas (CBAM)",name:"Euro / Dólar"},
  {s:"FX_IDC:USDMXN",g:"fx",note:"México: aço na América do Norte",name:"Dólar / Peso mexicano"},
  {s:"FX_IDC:USDCLP",g:"fx",note:"Chile: cobre",name:"Dólar / Peso chileno"},
  {s:"TVC:DXY",g:"fx",note:"Força global do dólar (metais caem quando sobe)",name:"Índice dólar (DXY)"},
]
const REF_ACO = {
  FEF: { s: 'SGX:FEF1!', nome: 'Minério de ferro 62% (SGX)', unidade: 'US$/t', porT: 1, contratoT: 100 },
  HRC: { s: 'COMEX:HRC1!', nome: 'Aço bobina a quente HRC (COMEX)', unidade: 'US$/short ton', porT: 1.10231, contratoT: 20 / 1.10231 },
  SC: { s: 'LME:SC1!', nome: 'Sucata de aço (LME)', unidade: 'US$/t', porT: 1, contratoT: 10 },
  HG: { s: 'COMEX:HG1!', nome: 'Cobre (COMEX)', unidade: 'US$/lb', porT: 2204.62, contratoT: 25000 / 2204.62 },
  ALI: { s: 'COMEX:ALI1!', nome: 'Alumínio (COMEX)', unidade: 'US$/t', porT: 1, contratoT: 25 },
}
const COD_MES = 'FGHJKMNQUVXZ'
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const r = (v, d = 2) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10 ** d) / 10 ** d)
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export const indice = (rsi) => (rsi == null ? null : r(Math.max(0, Math.min(100, rsi <= 30 ? 90 + (30 - rsi) / 3 : rsi >= 70 ? 20 - (rsi - 70) / 3 : 55 - 1.75 * (rsi - 50))), 1))
export const zona = (i) => (i == null ? null : i >= 90 ? 'Oportunidade forte' : i >= 70 ? 'Oportunidade' : i >= 45 ? 'Neutro' : i > 20 ? 'Atenção' : 'Esticado')
const leitura = (rsi, operacao) => {
  const i = indice(rsi)
  if (i == null) return null
  if (operacao !== 'vender') return { indice_treend: i, zona: zona(i) }
  const v = r(100 - i, 1)
  return { indice_treend: i, indice_vendedor: v, zona: v >= 80 ? 'Ótimo para vender' : v >= 60 ? 'Bom para vender' : v >= 45 ? 'Neutro para vender' : 'Ruim para vender' }
}

export function precoPorSaca(preco, unidade, dolar) {
  if (preco == null) return { usd: null, brl: null }
  if (unidade === 'R$/saca') return { usd: dolar ? r(preco / dolar) : null, brl: r(preco) }
  const usd = unidade === 'US¢/lb' ? (preco / 100) * LB_SACA : unidade === 'US$/lb' ? preco * LB_SACA : unidade === 'US$/t' ? preco * 0.06 : preco
  return { usd: r(usd), brl: dolar ? r(usd * dolar) : null }
}

/** Conta comum às duas calculadoras; todos os valores são por unidade (saca ou tonelada). */
export function calcular({ perfil, preco_usd, dolar, quantidade, custos }) {
  const pct = (v) => v / 100
  if (perfil === 'exportador') {
    const { producao, frete_porto, preparo, despacho_porto, financeiro_pct } = custos
    const receita = preco_usd * dolar, fin = receita * pct(financeiro_pct), fixo = producao + frete_porto + preparo + despacho_porto
    const custo = fixo + fin, resultado = receita - custo
    return { receita_brl: r(receita), custo_financeiro_brl: r(fin), custo_total_brl: r(custo), resultado_brl: r(resultado), margem_pct: r(receita ? (resultado / receita) * 100 : 0, 1), resultado_total_brl: r(resultado * quantidade), preco_equilibrio_usd: r(fixo / dolar / (1 - pct(financeiro_pct))) }
  }
  const { frete_internacional_usd, seguro_pct, ii_pct, pis_cofins_pct, icms_pct, desembaraco, revenda } = custos
  const cif = (preco_usd + frete_internacional_usd + preco_usd * pct(seguro_pct)) * dolar
  const ii = cif * pct(ii_pct), pis = cif * pct(pis_cofins_pct), icms = ((cif + ii + pis) / (1 - pct(icms_pct))) * pct(icms_pct)
  const custo = cif + ii + pis + icms + desembaraco
  const saida = { cif_brl: r(cif), imposto_importacao_brl: r(ii), pis_cofins_brl: r(pis), icms_brl: r(icms), custo_total_brl: r(custo) }
  if (revenda == null) return { ...saida, observacao: 'Informe "revenda" para calcular resultado e margem.' }
  const resultado = revenda - custo
  return { ...saida, resultado_brl: r(resultado), margem_pct: r(revenda ? (resultado / revenda) * 100 : 0, 1), resultado_total_brl: r(resultado * quantidade) }
}

export function vencimentos(hoje = new Date()) {
  const de = hoje.getFullYear() * 12 + hoje.getMonth()
  return CAFE.flatMap((c) => Array.from({ length: 25 }, (_, k) => de + k).filter((i) => c.meses.includes(COD_MES[i % 12])).map((i) => `${c.bolsa}:${c.raiz}${COD_MES[i % 12]}${Math.floor(i / 12)}`))
}
export function lerSimbolo(simbolo) {
  const [bolsa, cod = ''] = simbolo.split(':')
  const c = CAFE.find((x) => x.bolsa === bolsa && new RegExp(`^${x.raiz}(1!|[${COD_MES}]\\d{4})$`).test(cod))
  if (!c) return null
  const resto = cod.slice(c.raiz.length)
  return { contrato: c, vencimento: resto === '1!' ? null : `${MES[COD_MES.indexOf(resto[0])]}/${resto.slice(3)}` }
}

/** Use ANTES da busca geral: evita que "conilon" não ache nada e que "KCH2027" vire uma ação sem relação. */
export function resolverCommodity(texto) {
  const t = norm(texto), cod = String(texto).toUpperCase().replace(/^.*:/, '').replace(/\s/g, '')
  for (const c of CAFE) {
    if (cod === c.raiz || cod === `${c.raiz}1!`) return `${c.bolsa}:${c.raiz}1!`
    const m = cod.match(new RegExp(`^${c.raiz}([${COD_MES}])(\\d{2}|\\d{4})$`))
    if (m && c.meses.includes(m[1])) return `${c.bolsa}:${c.raiz}${m[1]}${m[2].length === 2 ? `20${m[2]}` : m[2]}`
  }
  const nomes = { conilon: 'BMFBOVESPA:CNL1!', 'cafe conilon': 'BMFBOVESPA:CNL1!', robusta: 'ICEEUR:RC1!', 'cafe robusta': 'ICEEUR:RC1!', arabica: 'ICEUS:KC1!', 'cafe arabica': 'ICEUS:KC1!', cafe: 'ICEUS:KC1!', 'cafe b3': 'BMFBOVESPA:ICF1!', 'bobina a quente': 'COMEX:HRC1!', vergalhao: 'SHFE:RB1!', sucata: 'LME:SC1!', 'sucata de aco': 'LME:SC1!', 'minerio de ferro': 'SGX:FEF1!', minerio: 'SGX:FEF1!' }
  return nomes[t] ?? null
}
/** Contrato pedido, mas inexistente na fonte: responda erro, nunca outro ativo. */
export const pareceContrato = (texto) => /^[A-Z]{1,4}[FGHJKMNQUVXZ](\d{2}|\d{4})$/.test(String(texto).toUpperCase().replace(/^.*:/, ''))

const RE_CAFE = /\bcaf[eé]s?(?![\p{L}])(?! da manh[aã])|robusta|conilon|cafeicult|cafeeir|ar[aá]bica|\bcoffee\b/iu
const RE_ACO = /\ba[cç]o\b|sider[uú]rg|metal[uú]rg|min[eé]rio|iron ore|\bsteel\b|gerdau|usiminas|\bcsn\b|vale\b|arcelor|nucor|cobre|copper|alum[ií]n|n[ií]quel|nickel|zinco|zinc|sucata|scrap|bobina|vergalh|rebar|tarifa.*a[cç]o/i
export const filtrarNoticias = (noticias, mercado) => noticias.filter((n) => (mercado === 'cafe' ? RE_CAFE : RE_ACO).test(n.title))

const num = (description, extra = {}) => ({ type: 'number', description, ...extra })
const LEITURA = { readOnlyHint: true, destructiveHint: false, openWorldHint: true }

export function criarFerramentas({ supabaseUrl, supabaseKey, fetch: f = globalThis.fetch, newsUrl = 'https://novo.treend.com.br/news.json' } = {}) {
  async function varrer(tickers, columns) {
    const res = await f('https://scanner.tradingview.com/global/scan', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ symbols: { tickers }, columns, range: [0, tickers.length] }) })
    if (!res.ok) throw new Error(`Cotações indisponíveis (${res.status}).`)
    const j = await res.json()
    return (j.data ?? []).map(({ s, d }) => ({ s, ...Object.fromEntries(columns.map((c, i) => [c, d[i] ?? null])) }))
  }
  /** Mesma função que a plataforma usa para as cinco frequências dos contratos futuros. */
  async function frequencias(symbols) {
    if (!supabaseUrl || !supabaseKey || !symbols.length) return {}
    try {
      const res = await f(`${supabaseUrl}/functions/v1/coffee-tf`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` }, body: JSON.stringify({ symbols: symbols.slice(0, 40) }) })
      return res.ok ? (await res.json()).data ?? {} : {}
    } catch { return {} }
  }
  const dolarAgora = async () => (await varrer(['FX_IDC:USDBRL'], ['close']))[0]?.close ?? null
  const porFreq = (dados, op) => Object.fromEntries(FREQ.map(([k, nome]) => [nome, leitura(dados?.[k] ?? null, op)]))
  const semFreq = (m) => (Object.keys(m).length ? undefined : 'Índices por frequência indisponíveis agora; preços seguem válidos.')

  async function painel_cafe({ tipo = 'todos', vencimentos: comVenc = false, operacao = 'comprar' } = {}) {
    const cols = ['close', 'change', 'volume', 'RSI', 'Perf.W', 'Perf.1M', 'Perf.Y', 'price_52_week_high', 'price_52_week_low']
    const serve = (s) => tipo === 'todos' || lerSimbolo(s).contrato.tipo === tipo
    const cont = CAFE.map((c) => `${c.bolsa}:${c.raiz}1!`).filter(serve)
    const [linhas, dolar] = await Promise.all([varrer([...cont, ...(comVenc ? vencimentos().filter(serve) : [])], cols), dolarAgora()])
    const validas = linhas.filter((l) => l.close != null)
    const tf = await frequencias(validas.filter((l) => l.s.endsWith('1!')).map((l) => l.s))
    const item = (l) => {
      const { contrato: c, vencimento } = lerSimbolo(l.s)
      return { simbolo: l.s, tipo: c.tipo, bolsa: c.nomeBolsa, ...(vencimento && { vencimento }), preco: l.close, unidade: c.unidade, por_saca_60kg: precoPorSaca(l.close, c.unidade, dolar), variacao_dia_pct: r(l.change), volume: l.volume, indice_diario: leitura(l.RSI, operacao), ...(!vencimento && { indice_por_frequencia: porFreq(tf[l.s], operacao), variacao_pct: { semana: r(l['Perf.W']), mes: r(l['Perf.1M']), ano: r(l['Perf.Y']) }, minima_52s: l.price_52_week_low, maxima_52s: l.price_52_week_high }) }
    }
    const achou = new Set(validas.map((l) => l.s))
    return { dolar, operacao, contratos: validas.filter((l) => l.s.endsWith('1!')).map(item), ...(comVenc && { vencimentos: validas.filter((l) => !l.s.endsWith('1!')).map(item) }), sem_dados_na_fonte: cont.filter((s) => !achou.has(s)), observacao: semFreq(tf), conversao: 'Só unidade e câmbio: não inclui frete, qualidade nem diferencial de praça.', aviso: AVISO }
  }

  async function painel_aco({ grupo = 'todos', operacao = 'comprar' } = {}) {
    const lista = ACO.filter((a) => grupo === 'todos' || a.g === GRUPOS[grupo])
    const linhas = new Map((await varrer(lista.map((a) => a.s), ['close', 'change', 'description', 'currency', 'RSI', 'Perf.W', 'Perf.1M', 'Perf.Y', ...Object.values(COL_ACO)])).map((l) => [l.s, l]))
    const fut = lista.filter((a) => a.s.endsWith('1!')).map((a) => a.s)
    const tf = await frequencias(fut)
    const ativos = lista.flatMap((a) => {
      const l = linhas.get(a.s)
      if (l?.close == null) return []
      const dados = a.s.endsWith('1!') ? tf[a.s] : Object.fromEntries(Object.entries(COL_ACO).map(([k, c]) => [k, l[c]]))
      return [{ simbolo: a.s, nome: a.name ?? l.description, grupo: Object.keys(GRUPOS).find((k) => GRUPOS[k] === a.g), papel_no_setor: a.note, preco: l.close, moeda: l.currency, variacao_dia_pct: r(l.change), variacao_pct: { semana: r(l['Perf.W']), mes: r(l['Perf.1M']), ano: r(l['Perf.Y']) }, indice_diario: leitura(l.RSI, operacao), indice_por_frequencia: porFreq(dados, operacao) }]
    })
    return { operacao, ativos, sem_dados_na_fonte: lista.filter((a) => linhas.get(a.s)?.close == null).map((a) => a.s), observacao: fut.length ? semFreq(tf) : undefined, aviso: AVISO }
  }

  const montar = (args, obrig) => {
    const falta = obrig.filter((k) => args[k] == null)
    return falta.length ? { erro: `Informe: ${falta.join(', ')}.`, orientacao: 'Pergunte ao usuário os custos reais; não estime.' } : null
  }
  const EXP = ['producao', 'frete_porto', 'preparo', 'despacho_porto', 'financeiro_pct'], IMP = ['frete_internacional_usd', 'seguro_pct', 'ii_pct', 'pis_cofins_pct', 'icms_pct', 'desembaraco']
  async function calculadora(args, refUsd, fonte, unidade, porContrato) {
    if (!(args.quantidade > 0)) return { erro: 'Informe uma quantidade maior que zero.' }
    if (!['exportador', 'importador'].includes(args.perfil)) return { erro: 'Perfil deve ser exportador ou importador.' }
    const erro = montar(args, args.perfil === 'exportador' ? EXP : IMP)
    if (erro) return erro
    if (args.icms_pct >= 100 || args.financeiro_pct >= 100) return { erro: 'Percentual deve ser menor que 100.' }
    const dolar = args.dolar ?? (await dolarAgora())
    if (!(dolar > 0)) return { erro: 'Dólar indisponível agora. Informe "dolar".' }
    const base = args.preco_usd ?? (await refUsd(dolar))
    if (base == null) return { erro: 'Preço de bolsa indisponível agora. Informe "preco_usd".' }
    const preco_usd = args.preco_usd ?? base + (args.diferencial_usd ?? 0)
    return { perfil: args.perfil, referencia: fonte, unidade, quantidade: args.quantidade, dolar, preco_usd: r(preco_usd), ...calcular({ perfil: args.perfil, preco_usd, dolar, quantidade: args.quantidade, custos: args }), contratos_equivalentes: porContrato ? r(args.quantidade / porContrato, 1) : null, aviso: `${AVISO} Alíquotas variam por NCM, estado e regime.` }
  }
  async function calculadora_cafe(a = {}) {
    const c = CAFE.find((x) => x.raiz === (a.referencia ?? 'KC'))
    if (!c) return { erro: 'Referência inválida.' }
    return calculadora(a, async (d) => precoPorSaca((await varrer([`${c.bolsa}:${c.raiz}1!`], ['close']))[0]?.close, c.unidade, d).usd, `${c.raiz} · ${c.nomeBolsa}`, 'saca de 60 kg', c.sacas)
  }
  async function calculadora_aco(a = {}) {
    const x = REF_ACO[a.referencia ?? 'FEF']
    if (!x) return { erro: 'Referência inválida.' }
    return calculadora(a, async () => { const p = (await varrer([x.s], ['close']))[0]?.close; return p == null ? null : p * x.porT }, x.nome, 'tonelada', x.contratoT)
  }
  async function noticias_setor({ mercado, limite = 10 } = {}) {
    if (!['cafe', 'aco'].includes(mercado)) return { erro: 'Mercado deve ser cafe ou aco.' }
    const res = await f(newsUrl)
    if (!res.ok) throw new Error(`Notícias indisponíveis (${res.status}).`)
    const j = await res.json()
    return { mercado, atualizado_em: j.updatedAt, noticias: filtrarNoticias(j.news ?? [], mercado).slice(0, Math.max(1, Math.min(50, limite))), aviso: AVISO }
  }

  const operacao = { type: 'string', enum: ['comprar', 'vender'], default: 'comprar', description: 'vender inverte a leitura para exportador ou produtor' }
  const custos = (un) => ({
    perfil: { type: 'string', enum: ['exportador', 'importador'] }, quantidade: num(`Quantidade em ${un}`),
    preco_usd: num(`Preço negociado FOB em US$ por ${un}. Sem ele, usa bolsa + diferencial`), diferencial_usd: num('Prêmio (+) ou desconto (−) sobre a bolsa, em US$'), dolar: num('USD/BRL travado. Sem ele, usa o dólar ao vivo'),
    producao: num(`Exportador: produção ou compra, R$/${un}`), frete_porto: num('Exportador: frete até o porto, R$'), preparo: num('Exportador: beneficiamento, corte, embalagem, R$'), despacho_porto: num('Exportador: despacho e porto, R$'), financeiro_pct: num('Exportador: custo financeiro (ACC/ACE), % da receita'),
    frete_internacional_usd: num('Importador: frete internacional, US$'), seguro_pct: num('Importador: seguro, % do FOB'), ii_pct: num('Importador: II, %'), pis_cofins_pct: num('Importador: PIS + Cofins, %'), icms_pct: num('Importador: ICMS por dentro, %'), desembaraco: num('Importador: desembaraço, armazenagem e frete interno, R$'), revenda: num('Importador: valor de revenda, R$'),
  })
  const esquema = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false })
  const t = (name, description, inputSchema, executar) => ({ name, description, inputSchema, annotations: LEITURA, executar })
  return [
    t('painel_cafe', 'Painel do café: arábica, robusta e conilon em Nova York, Londres e B3, com preço por saca de 60 kg em US$ e R$, índice Treend e, se pedido, todos os vencimentos.', esquema({ tipo: { type: 'string', enum: ['todos', 'arabica', 'robusta', 'conilon'], default: 'todos' }, vencimentos: { type: 'boolean', default: false }, operacao }), painel_cafe),
    t('painel_aco', 'Painel do aço: minério, aço, metais, dólar e juros futuros, siderúrgicas, ETFs e câmbio do setor, com índice Treend.', esquema({ grupo: { type: 'string', enum: ['todos', ...Object.keys(GRUPOS)], default: 'todos' }, operacao }), painel_aco),
    t('calculadora_cafe', 'Custo, resultado, margem e preço de equilíbrio por saca para exportador ou importador de café. Pergunte os custos ao usuário; não estime.', esquema({ referencia: { type: 'string', enum: CAFE.map((c) => c.raiz), default: 'KC' }, ...custos('saca') }, ['perfil', 'quantidade']), calculadora_cafe),
    t('calculadora_aco', 'Custo, resultado, margem e preço de equilíbrio por tonelada para exportador ou importador de minério, aço e metais. Pergunte os custos ao usuário; não estime.', esquema({ referencia: { type: 'string', enum: Object.keys(REF_ACO), default: 'FEF' }, ...custos('tonelada') }, ['perfil', 'quantidade']), calculadora_aco),
    t('noticias_setor', 'Notícias recentes filtradas só para café ou só para aço, metalurgia e mineração.', esquema({ mercado: { type: 'string', enum: ['cafe', 'aco'] }, limite: num('Máximo de notícias', { default: 10 }) }, ['mercado']), noticias_setor),
  ]
}
const GRUPOS = { futuros_b3: 'fut', materias_primas: 'mp', metais: 'metais', siderurgia_brasil: 'br', siderurgia_global: 'global', etfs: 'etf', cambio: 'fx' }
