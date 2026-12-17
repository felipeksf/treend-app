/* Modos de mercado (commodities impactadas pelo câmbio). Só dados: sem imports, para o coffeeMode poder pintar
 * a plataforma sem ciclo de módulos. Cada modo traz os ativos que mexem com aquele mercado: o próprio contrato
 * e seus derivados, dólar e juros futuros, empresas na B3 e no mundo, ETFs e as moedas de quem produz e compra.
 * Tickers validados no scanner em 17/12/2026; ativo sem as 5 janelas nunca aparece (cai no scan). */

export type MarketGroup = 'fut' | 'cmd' | 'br' | 'global' | 'etf' | 'fx'
export type MarketItem = [symbol: string, group: MarketGroup, note: string, name?: string]
export type MarketCategory = 'agro' | 'energia' | 'metais' | 'insumos'
export type MarketMode = {
  key: string; label: string; short: string; category: MarketCategory; emoji: string
  desc: string; why: string
  /** c1: tom escuro (sidebar, gradientes), c2: tom de destaque, c3: tom claro para o modo escuro */
  c1: string; c2: string; c3: string
  news: RegExp
  examples: string[]
  items: MarketItem[]
}

export const MARKET_CATEGORIES: { key: MarketCategory; label: string; desc: string }[] = [
  { key: 'agro', label: 'Agrícolas e pecuárias', desc: 'Softs e grãos: preço em dólar, produção em real.' },
  { key: 'energia', label: 'Energéticas', desc: 'Petróleo, derivados, gás, carvão e etanol.' },
  { key: 'metais', label: 'Metálicas e minerais', desc: 'Minério, preciosos e metais básicos.' },
  { key: 'insumos', label: 'Florestais e insumos', desc: 'Celulose, fertilizantes, defensivos e borracha.' },
]

export const MARKET_GROUPS: { key: MarketGroup; label: string; hint: string }[] = [
  { key: 'cmd', label: 'Commodity e derivados', hint: 'Contratos futuros que formam o preço desse mercado no mundo e na B3.' },
  { key: 'fut', label: 'Dólar e juros (B3)', hint: 'Dólar futuro converte o preço internacional em reais; DI futuro mostra o custo do dinheiro e o ritmo da economia.' },
  { key: 'br', label: 'Empresas na B3', hint: 'Produtoras, processadoras e compradoras brasileiras desse mercado.' },
  { key: 'global', label: 'Empresas globais', hint: 'As maiores empresas do setor nos EUA e no mundo.' },
  { key: 'etf', label: 'ETFs', hint: 'Cestas que acompanham a commodity ou o setor.' },
  { key: 'fx', label: 'Câmbio do setor', hint: 'Moedas de quem produz e de quem compra: definem a competitividade do exportador e o custo do importador.' },
]

// Comuns a todos os modos: o dólar que converte o preço em reais e os juros.
const BASE: MarketItem[] = [
  ['BMFBOVESPA:WDO1!', 'fut', 'Mini dólar: converte o preço em dólar para reais', 'Dólar futuro mini (WDO)'],
  ['BMFBOVESPA:DOL1!', 'fut', 'Dólar cheio: referência de exportadores e importadores', 'Dólar futuro (DOL)'],
  ['BMFBOVESPA:DI11!', 'fut', 'Juros: custo do crédito e do carregamento de estoque', 'Juros futuros (DI1)'],
  ['FX_IDC:USDBRL', 'fx', 'Dólar/real: receita do exportador e custo do importador', 'Dólar / Real'],
  ['TVC:DXY', 'fx', 'Força global do dólar: commodities tendem a cair quando ele sobe', 'Índice dólar (DXY)'],
]
const fx = (pair: string, note: string, name: string): MarketItem => [`FX_IDC:${pair}`, 'fx', note, name]
const CNY = fx('USDCNY', 'China: maior compradora de commodities do mundo', 'Dólar / Yuan')
const ARS = fx('USDARS', 'Argentina: concorrente direta no agro', 'Dólar / Peso argentino')
const AUD = fx('AUDUSD', 'Austrália: grande exportadora de minérios e grãos', 'Dólar australiano')
const EUR = fx('EURUSD', 'Europa: grande compradora', 'Euro / Dólar')
const CAD = fx('USDCAD', 'Canadá: produtor de energia, metais e potássio', 'Dólar / Dólar canadense')
const INR = fx('USDINR', 'Índia: grande produtora e consumidora', 'Dólar / Rúpia')
const MXN = fx('USDMXN', 'México: produtor e comprador', 'Dólar / Peso mexicano')
const CLP = fx('USDCLP', 'Chile: maior produtor de cobre', 'Dólar / Peso chileno')
const PEN = fx('USDPEN', 'Peru: cobre, zinco, prata e ouro', 'Dólar / Sol peruano')
const ZAR = fx('USDZAR', 'África do Sul: ouro, platina e carvão', 'Dólar / Rand')
const NOK = fx('USDNOK', 'Noruega: petróleo e alumínio', 'Dólar / Coroa norueguesa')
const SAR = fx('USDSAR', 'Arábia Saudita: líder da Opep', 'Dólar / Rial saudita')
const RUB = fx('USDRUB', 'Rússia: energia, grãos, níquel e fertilizantes', 'Dólar / Rublo')
const THB = fx('USDTHB', 'Tailândia: maior exportadora de borracha e grande de açúcar', 'Dólar / Baht')
const IDR = fx('USDIDR', 'Indonésia: níquel, carvão, borracha e cacau', 'Dólar / Rupia indonésia')
const MYR = fx('USDMYR', 'Malásia: borracha e óleo de palma', 'Dólar / Ringgit')
const COP = fx('USDCOP', 'Colômbia: café e petróleo', 'Dólar / Peso colombiano')
const GHS = fx('USDGHS', 'Gana: 2º maior produtor de cacau', 'Dólar / Cedi')
const XOF = fx('USDXOF', 'Costa do Marfim: maior produtor de cacau', 'Dólar / Franco CFA')
const NGN = fx('USDNGN', 'Nigéria: petróleo e cacau', 'Dólar / Naira')
const JPY = fx('USDJPY', 'Japão: grande importador', 'Dólar / Iene')
const KRW = fx('USDKRW', 'Coreia: grande importadora de metais e energia', 'Dólar / Won')
const PYG = fx('USDPYG', 'Paraguai: soja, milho e carne', 'Dólar / Guarani')
const UYU = fx('USDUYU', 'Uruguai: carne e celulose', 'Dólar / Peso uruguaio')
const CHF = fx('USDCHF', 'Suíça: refúgio e centro de refino de ouro', 'Dólar / Franco suíço')
const TRY = fx('USDTRY', 'Turquia: grande compradora de ouro e sucata', 'Dólar / Lira turca')
const EGP = fx('USDEGP', 'Egito: maior importador de trigo', 'Dólar / Libra egípcia')
const PHP = fx('USDPHP', 'Filipinas: níquel', 'Dólar / Peso filipino')
const QAR = fx('USDQAR', 'Catar: gás natural liquefeito', 'Dólar / Rial do Catar')
const NZD = fx('NZDUSD', 'Nova Zelândia: carne e lácteos', 'Dólar neozelandês')

const b3 = (t: string, note: string): MarketItem => [`BMFBOVESPA:${t}`, 'br', note]
const ny = (t: string, note: string, ex = 'NYSE'): MarketItem => [`${ex}:${t}`, 'global', note]
const etf = (t: string, note: string, ex = 'AMEX'): MarketItem => [`${ex}:${t}`, 'etf', note]
const cmd = (s: string, note: string, name: string): MarketItem => [s, 'cmd', note, name]

const DOLLAR_RE = /d[oó]lar|c[aâ]mbio|\bfed\b|copom|selic/i
export const MARKET_MODES: MarketMode[] = [
  // ───────── Agrícolas e pecuárias ─────────
  {
    key: 'soja', label: 'Modo soja', short: 'Soja', category: 'agro', emoji: '🌱', c1: '#3d5a12', c2: '#8fb339', c3: '#c5e27a',
    desc: 'Grão, farelo, óleo, tradings e o câmbio do agro', why: 'A soja é cotada em dólar em Chicago e vendida em reais no Brasil: o câmbio define quanto o produtor recebe por saca e quanto a indústria paga.',
    news: /\bsoja\b|soybean|farelo|[oó]leo de soja|chicago|cbot|safra|plantio|colheita|conab|usda|tradings?|bunge|\badm\b|cargill|esmagamento/i,
    examples: ['Soja', 'ZS', 'Farelo', 'SLC', 'Bunge'],
    items: [
      cmd('CBOT:ZS1!', 'Soja em grão (Chicago)', 'Soja'), cmd('CBOT:ZM1!', 'Farelo de soja: ração', 'Farelo de soja'), cmd('CBOT:ZL1!', 'Óleo de soja: alimento e biodiesel', 'Óleo de soja'),
      cmd('BMFBOVESPA:SJC1!', 'Soja na B3 (liquidação financeira)', 'Soja B3'), cmd('CBOT:ZC1!', 'Milho: disputa área com a soja', 'Milho'), cmd('NYMEX:HO1!', 'Diesel: frete e máquinas', 'Diesel (ULSD)'), cmd('CBOT:UME1!', 'Ureia: custo do adubo', 'Ureia'),
      ...BASE,
      b3('SLCE3', 'SLC Agrícola: grande produtora de soja'), b3('TTEN3', '3tentos: originação e esmagamento'), b3('AGRO3', 'BrasilAgro: terras e grãos'), b3('SOJA3', 'Boa Safra: sementes de soja'), b3('KEPL3', 'Kepler Weber: armazenagem de grãos'), b3('RAIL3', 'Rumo: ferrovia que escoa a safra'), b3('VITT3', 'Vittia: insumos biológicos'), b3('CAML3', 'Camil: alimentos'),
      ny('ADM', 'ADM: trading e esmagamento'), ny('BG', 'Bunge: maior esmagadora de soja'), ny('CTVA', 'Corteva: sementes e defensivos'), ny('DE', 'Deere: máquinas agrícolas'), ny('AGCO', 'AGCO: máquinas agrícolas'), ny('ANDE', 'Andersons: grãos', 'NASDAQ'),
      etf('SOYB', 'ETF de soja'), etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, ARS, PYG, EUR,
    ],
  },
  {
    key: 'milho', label: 'Modo milho', short: 'Milho', category: 'agro', emoji: '🌽', c1: '#7a5a00', c2: '#e0b000', c3: '#ffd84d',
    desc: 'Milho em Chicago e na B3, etanol de milho e ração', why: 'O milho brasileiro compete com o americano no mercado externo; o dólar decide se compensa exportar ou abastecer o mercado interno de ração e etanol.',
    news: /\bmilho\b|\bcorn\b|safrinha|ra[cç][aã]o|etanol de milho|chicago|cbot|safra|conab|usda/i,
    examples: ['Milho', 'ZC', 'CCM', 'SLC', 'Corn'],
    items: [
      cmd('CBOT:ZC1!', 'Milho (Chicago)', 'Milho'), cmd('BMFBOVESPA:CCM1!', 'Milho na B3 (Campinas)', 'Milho B3'), cmd('CBOT:ZS1!', 'Soja: disputa área com o milho', 'Soja'), cmd('CBOT:ZW1!', 'Trigo: substituto na ração', 'Trigo'),
      cmd('BMFBOVESPA:ETH1!', 'Etanol hidratado: destino do milho', 'Etanol B3'), cmd('CME:LE1!', 'Boi gordo EUA: demanda de ração', 'Boi gordo (CME)'), cmd('CME:HE1!', 'Suíno magro: demanda de ração', 'Suínos (CME)'), cmd('CBOT:UME1!', 'Ureia: custo do adubo', 'Ureia'),
      ...BASE,
      b3('SLCE3', 'SLC Agrícola: grãos'), b3('TTEN3', '3tentos: grãos e insumos'), b3('AGRO3', 'BrasilAgro: grãos'), b3('KEPL3', 'Kepler Weber: armazenagem'), b3('RAIL3', 'Rumo: escoamento da safra'), b3('MBRF3', 'MBRF: aves e suínos, grande compradora de milho'), b3('BEEF3', 'Minerva: confinamento'),
      ny('ADM', 'ADM: trading e etanol'), ny('BG', 'Bunge: originação'), ny('INGR', 'Ingredion: amido e adoçantes de milho'), ny('CTVA', 'Corteva: sementes'), ny('DE', 'Deere: máquinas'), ny('GPRE', 'Green Plains: etanol de milho', 'NASDAQ'), ny('REX', 'REX: etanol de milho'),
      etf('CORN', 'ETF de milho'), etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, ARS, MXN, PYG,
    ],
  },
  {
    key: 'acucar', label: 'Modo açúcar', short: 'Açúcar', category: 'agro', emoji: '🍬', c1: '#7a2e4a', c2: '#d95c8a', c3: '#f5a3c1',
    desc: 'Açúcar bruto e branco, etanol e usinas', why: 'O Brasil é o maior exportador de açúcar: com dólar alto a usina prefere açúcar a etanol, e isso mexe no preço mundial.',
    news: /a[cç][uú]car|sugar|usinas?|cana|unica|etanol|moagem|s[aã]o martinho|ra[ií]zen|jalles/i,
    examples: ['Açúcar', 'SB', 'São Martinho', 'Etanol', 'Jalles'],
    items: [
      cmd('ICEUS:SB1!', 'Açúcar bruto nº 11 (Nova York)', 'Açúcar bruto'), cmd('ICEEUR:W1!', 'Açúcar branco nº 5 (Londres)', 'Açúcar branco'), cmd('BMFBOVESPA:ETH1!', 'Etanol hidratado: o outro destino da cana', 'Etanol B3'),
      cmd('NYMEX:RB1!', 'Gasolina: concorre com o etanol', 'Gasolina (RBOB)'), cmd('NYMEX:CL1!', 'Petróleo: define a paridade do etanol', 'Petróleo WTI'), cmd('CBOT:ZC1!', 'Milho: etanol de milho', 'Milho'),
      ...BASE,
      b3('SMTO3', 'São Martinho: açúcar e etanol'), b3('JALL3', 'Jalles Machado: açúcar orgânico e etanol'), b3('CSAN3', 'Cosan: dona de parte da Raízen'), b3('PETR4', 'Petrobras: preço da gasolina'), b3('RAIL3', 'Rumo: exportação pelo porto'),
      ny('ADM', 'ADM: adoçantes'), ny('INGR', 'Ingredion: adoçantes'), ny('KO', 'Coca-Cola: grande compradora de açúcar'), ny('PEP', 'PepsiCo: grande compradora de açúcar', 'NASDAQ'), ny('HSY', 'Hershey: chocolate e açúcar'), ny('MDLZ', 'Mondelez: doces', 'NASDAQ'),
      etf('CANE', 'ETF de açúcar'), etf('DBA', 'Cesta agrícola'),
      INR, THB, EUR, CNY,
    ],
  },
  {
    key: 'boi', label: 'Modo boi gordo', short: 'Boi', category: 'agro', emoji: '🐂', c1: '#5c2a1a', c2: '#b0533a', c3: '#e89a7f',
    desc: 'Boi gordo, carnes, frigoríficos, aves e suínos', why: 'O Brasil é o maior exportador de carne bovina: o dólar puxa a arroba para cima e o milho e a soja definem o custo da engorda.',
    news: /\bboi\b|arroba|carnes?|bovin|frigor[ií]f|abate|pecu[aá]ria|cattle|beef|\bjbs\b|minerva|marfrig|\bbrf\b|mbrf|frango|aves|su[ií]n/i,
    examples: ['Boi gordo', 'BGI', 'JBS', 'Minerva', 'MBRF'],
    items: [
      cmd('BMFBOVESPA:BGI1!', 'Boi gordo na B3 (arroba)', 'Boi gordo B3'), cmd('CME:LE1!', 'Boi gordo EUA', 'Boi gordo (CME)'), cmd('CME:GF1!', 'Bezerro de reposição EUA', 'Feeder cattle'), cmd('CME:HE1!', 'Suíno magro EUA', 'Suínos'),
      cmd('CBOT:ZC1!', 'Milho: custo da ração e do confinamento', 'Milho'), cmd('CBOT:ZM1!', 'Farelo de soja: proteína da ração', 'Farelo de soja'),
      ...BASE,
      b3('BEEF3', 'Minerva: exportadora de carne bovina'), b3('MBRF3', 'MBRF (Marfrig + BRF): bovinos, aves e suínos'), b3('JBSS32', 'JBS: maior frigorífico do mundo'), b3('BAUH4', 'Excelsior: embutidos'), b3('CAML3', 'Camil: alimentos'),
      ny('JBS', 'JBS na NYSE'), ny('TSN', 'Tyson: carnes EUA'), ny('HRL', 'Hormel: suínos e embutidos'), ny('PPC', 'Pilgrim’s: frango', 'NASDAQ'), ny('CALM', 'Cal-Maine: ovos', 'NASDAQ'), ny('DAR', 'Darling: subprodutos animais'),
      etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, ARS, UYU, NZD,
    ],
  },
  {
    key: 'algodao', label: 'Modo algodão', short: 'Algodão', category: 'agro', emoji: '☁️', c1: '#3f4a63', c2: '#8d9bbd', c3: '#cfd7ea',
    desc: 'Algodão em Nova York, produtores e indústria têxtil', why: 'O Brasil é o maior exportador de algodão: o dólar define a receita do cotonicultor e o custo da fiação e da indústria de roupas.',
    news: /algod[aã]o|cotton|t[eê]xt|fia[cç][aã]o|pluma|abrapa|confec/i,
    examples: ['Algodão', 'CT', 'SLC', 'Vulcabras', 'Cotton'],
    items: [
      cmd('ICEUS:CT1!', 'Algodão nº 2 (Nova York)', 'Algodão'), cmd('CBOT:ZS1!', 'Soja: disputa área com o algodão', 'Soja'), cmd('CBOT:ZC1!', 'Milho: rotação com o algodão', 'Milho'), cmd('NYMEX:CL1!', 'Petróleo: preço do poliéster, o concorrente sintético', 'Petróleo WTI'),
      ...BASE,
      b3('SLCE3', 'SLC Agrícola: grande produtora de algodão'), b3('AGRO3', 'BrasilAgro: algodão e grãos'), b3('VULC3', 'Vulcabras: calçados e vestuário'), b3('ALPA4', 'Alpargatas: calçados e vestuário'), b3('GRND3', 'Grendene: calçados'), b3('SBFG3', 'Grupo SBF: varejo esportivo'), b3('RAIL3', 'Rumo: escoamento'),
      ny('DE', 'Deere: colheitadeiras de algodão'), ny('AGCO', 'AGCO: máquinas'), ny('CTVA', 'Corteva: sementes'),
      etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, INR, fx('USDVND', 'Vietnã: grande comprador para a indústria têxtil', 'Dólar / Dong'), fx('USDTRY', 'Turquia: indústria têxtil', 'Dólar / Lira turca'),
    ],
  },
  {
    key: 'trigo', label: 'Modo trigo', short: 'Trigo', category: 'agro', emoji: '🌾', c1: '#6b4a12', c2: '#c8973f', c3: '#ecc98a',
    desc: 'Trigo em Chicago e Kansas, moinhos e massas', why: 'O Brasil importa metade do trigo que consome: com dólar alto, pão, massa e biscoito ficam mais caros para moinhos e indústria.',
    news: /\btrigo\b|wheat|farinha|moinho|p[aã]o|massas|biscoit|m\. ?dias|mar negro|ucr[aâ]nia/i,
    examples: ['Trigo', 'ZW', 'KE', 'M. Dias Branco', 'Wheat'],
    items: [
      cmd('CBOT:ZW1!', 'Trigo SRW (Chicago)', 'Trigo'), cmd('CBOT:KE1!', 'Trigo HRW (Kansas): trigo de pão', 'Trigo Kansas'), cmd('CBOT:ZC1!', 'Milho: substituto na ração', 'Milho'), cmd('CBOT:ZO1!', 'Aveia', 'Aveia'), cmd('CBOT:ZR1!', 'Arroz', 'Arroz'), cmd('CBOT:UME1!', 'Ureia: custo do adubo', 'Ureia'),
      ...BASE,
      b3('MDIA3', 'M. Dias Branco: massas e biscoitos (compra trigo)'), b3('CAML3', 'Camil: alimentos'), b3('TTEN3', '3tentos: trigo no Sul'), b3('ASAI3', 'Assaí: atacarejo'),
      ny('ADM', 'ADM: moagem'), ny('BG', 'Bunge: moinhos'), ny('GIS', 'General Mills: cereais'), ny('CAG', 'Conagra: alimentos'), ny('MDLZ', 'Mondelez: biscoitos', 'NASDAQ'),
      etf('WEAT', 'ETF de trigo'), etf('DBA', 'Cesta agrícola'),
      ARS, RUB, CAD, AUD, EGP,
    ],
  },
  {
    key: 'laranja', label: 'Modo suco de laranja', short: 'Laranja', category: 'agro', emoji: '🍊', c1: '#8a3b00', c2: '#ff8a1f', c3: '#ffbe7a',
    desc: 'Suco de laranja concentrado e a cadeia citrícola', why: 'O Brasil vende 3 de cada 4 copos de suco de laranja do mundo, cotados em dólar em Nova York: o câmbio é a receita do citricultor.',
    news: /laranja|orange juice|citr[ií]c|cutrale|citrosuco|greening|fundecitrus|\bsuco\b/i,
    examples: ['Suco de laranja', 'OJ', 'Coca-Cola', 'Laranja'],
    items: [
      cmd('ICEUS:OJ1!', 'Suco de laranja concentrado congelado (Nova York)', 'Suco de laranja'), cmd('ICEUS:SB1!', 'Açúcar: concorre no adoçamento de bebidas', 'Açúcar'), cmd('NYMEX:HO1!', 'Diesel: frete refrigerado', 'Diesel (ULSD)'),
      ...BASE,
      b3('ABEV3', 'Ambev: bebidas e sucos'), b3('ASAI3', 'Assaí: varejo de alimentos'), b3('RAIL3', 'Rumo: logística de exportação'), b3('TGMA3', 'Tegma: logística'),
      ny('KO', 'Coca-Cola: Minute Maid'), ny('PEP', 'PepsiCo: Tropicana (sócia)', 'NASDAQ'), ny('KDP', 'Keurig Dr Pepper: bebidas', 'NASDAQ'), ny('MNST', 'Monster: bebidas', 'NASDAQ'),
      etf('DBA', 'Cesta agrícola'),
      EUR, MXN, JPY, CNY,
    ],
  },
  {
    key: 'cacau', label: 'Modo cacau', short: 'Cacau', category: 'agro', emoji: '🍫', c1: '#3b1f14', c2: '#8b4a2b', c3: '#d39a74',
    desc: 'Cacau em Nova York e Londres e a indústria do chocolate', why: 'O cacau é cotado em dólar e em libra; com dólar alto, a moageira e a indústria de chocolate no Brasil pagam mais pela amêndoa.',
    news: /cacau|cocoa|chocolate|am[eê]ndoa|costa do marfim|\bgana\b|hershey|mondelez|nestl|barry callebaut/i,
    examples: ['Cacau', 'CC', 'Hershey', 'Mondelez', 'Cocoa'],
    items: [
      cmd('ICEUS:CC1!', 'Cacau (Nova York)', 'Cacau'), cmd('ICEEUR:C1!', 'Cacau (Londres, em libras)', 'Cacau Londres'), cmd('ICEUS:SB1!', 'Açúcar: o outro insumo do chocolate', 'Açúcar'),
      ...BASE,
      b3('MDIA3', 'M. Dias Branco: biscoitos'), b3('ASAI3', 'Assaí: varejo de alimentos'), b3('CAML3', 'Camil: alimentos'),
      ny('HSY', 'Hershey: chocolate'), ny('MDLZ', 'Mondelez: Lacta, Cadbury', 'NASDAQ'), ny('GIS', 'General Mills: alimentos'), ny('JJSF', 'J&J Snack Foods', 'NASDAQ'),
      etf('DBA', 'Cesta agrícola'),
      XOF, GHS, IDR, NGN, fx('GBPUSD', 'Libra: moeda do cacau em Londres', 'Libra / Dólar'), EUR,
    ],
  },

  // ───────── Energéticas ─────────
  {
    key: 'petroleo', label: 'Modo petróleo', short: 'Petróleo', category: 'energia', emoji: '🛢️', c1: '#14161c', c2: '#d46a1e', c3: '#ffa05a',
    desc: 'Brent, WTI, petroleiras e as moedas da Opep', why: 'O barril é cotado em dólar: o câmbio e o Brent definem o preço da Petrobras nas bombas, a receita das petroleiras e o custo do frete no país.',
    news: /petr[oó]leo|\bbrent\b|\bwti\b|barril|opep|opec|petrobras|prio|petroleiras?|\boil\b|crude|pr[eé]-sal/i,
    examples: ['Petróleo', 'Brent', 'Petrobras', 'Prio', 'CL'],
    items: [
      cmd('ICEEUR:BRN1!', 'Brent: referência da Petrobras', 'Petróleo Brent'), cmd('NYMEX:CL1!', 'WTI: petróleo americano', 'Petróleo WTI'), cmd('NYMEX:RB1!', 'Gasolina RBOB', 'Gasolina'), cmd('NYMEX:HO1!', 'Diesel / óleo de aquecimento', 'Diesel (ULSD)'), cmd('NYMEX:NG1!', 'Gás natural Henry Hub', 'Gás natural'),
      ...BASE,
      b3('PETR4', 'Petrobras PN'), b3('PETR3', 'Petrobras ON'), b3('PRIO3', 'Prio: produção offshore'), b3('BRAV3', 'Brava: produção onshore e offshore'), b3('RECV3', 'PetroReconcavo: campos maduros'), b3('UGPA3', 'Ultrapar: Ipiranga, distribuição'), b3('VBBR3', 'Vibra: distribuição'), b3('CSAN3', 'Cosan: Raízen e Compass'),
      ny('XOM', 'ExxonMobil'), ny('CVX', 'Chevron'), ny('SHEL', 'Shell'), ny('BP', 'BP'), ny('TTE', 'TotalEnergies'), ny('PBR', 'Petrobras ADR'), ny('COP', 'ConocoPhillips'), ny('OXY', 'Occidental'), ny('SLB', 'SLB: serviços de petróleo'), ny('EQNR', 'Equinor'), ny('YPF', 'YPF: Vaca Muerta'),
      etf('USO', 'ETF de WTI'), etf('BNO', 'ETF de Brent'), etf('XLE', 'Setor de energia'), etf('XOP', 'Exploração e produção'), etf('OIH', 'Serviços de petróleo'),
      CAD, NOK, SAR, MXN, RUB, COP,
    ],
  },
  {
    key: 'derivados', label: 'Modo derivados de petróleo', short: 'Derivados', category: 'energia', emoji: '⛽', c1: '#3a1414', c2: '#d63a2f', c3: '#ff8a80',
    desc: 'Gasolina, diesel, nafta, refinarias e distribuidoras', why: 'O Brasil importa diesel e gasolina: com dólar alto, a paridade de importação sobe e pressiona distribuidoras, transportadoras e a indústria química (nafta).',
    news: /gasolina|diesel|nafta|querosene|refinar|refino|combust[ií]ve|distribuidora|paridade de importa|petrobras|vibra|ipiranga|ultrapar|braskem/i,
    examples: ['Gasolina', 'Diesel', 'Vibra', 'Ultrapar', 'Braskem'],
    items: [
      cmd('NYMEX:RB1!', 'Gasolina RBOB (Nova York)', 'Gasolina'), cmd('NYMEX:HO1!', 'Diesel ULSD (Nova York)', 'Diesel'), cmd('ICEEUR:BRN1!', 'Brent: matéria-prima do refino', 'Petróleo Brent'), cmd('NYMEX:CL1!', 'WTI', 'Petróleo WTI'), cmd('BMFBOVESPA:ETH1!', 'Etanol: mistura obrigatória na gasolina', 'Etanol B3'),
      ...BASE,
      b3('PETR4', 'Petrobras: refino e preço nas refinarias'), b3('VBBR3', 'Vibra: distribuição de combustíveis'), b3('UGPA3', 'Ultrapar: Ipiranga e Ultragaz'), b3('CSAN3', 'Cosan: Raízen (Shell)'), b3('BRKM5', 'Braskem: compra nafta'), b3('UNIP6', 'Unipar: química'), b3('TGMA3', 'Tegma: frete (diesel)'), b3('RAIL3', 'Rumo: ferrovia (diesel)'),
      ny('VLO', 'Valero: refinaria'), ny('MPC', 'Marathon: refinaria'), ny('PSX', 'Phillips 66: refinaria'), ny('UGP', 'Ultrapar ADR'), ny('BAK', 'Braskem ADR'),
      etf('UGA', 'ETF de gasolina'), etf('DBE', 'Cesta de energia'), etf('XLE', 'Setor de energia'),
      SAR, fx('USDINR', 'Índia: grande refinadora e exportadora de diesel', 'Dólar / Rúpia'), RUB, EUR,
    ],
  },
  {
    key: 'gas', label: 'Modo gás natural', short: 'Gás', category: 'energia', emoji: '🔥', c1: '#0f2a4a', c2: '#2e8bd6', c3: '#7cc3ff',
    desc: 'Gás natural, GNL, distribuidoras e térmicas', why: 'O gás importado (GNL e boliviano) é cotado em dólar: o câmbio define a conta das distribuidoras, das térmicas e da indústria.',
    news: /g[aá]s natural|\bgnl\b|\blng\b|henry hub|g[aá]s boliviano|gasoduto|comg[aá]s|eneva|t[eé]rmica|natural gas/i,
    examples: ['Gás natural', 'NG', 'Eneva', 'Comgás', 'LNG'],
    items: [
      cmd('NYMEX:NG1!', 'Gás natural Henry Hub (EUA)', 'Gás natural'), cmd('ICEEUR:BRN1!', 'Brent: contratos de gás indexados ao petróleo', 'Petróleo Brent'), cmd('ICEEUR:ATW1!', 'Carvão: concorrente na geração', 'Carvão API2'), cmd('NYMEX:HO1!', 'Óleo de aquecimento', 'Diesel / heating oil'),
      ...BASE,
      b3('ENEV3', 'Eneva: gás e térmicas'), b3('CGAS5', 'Comgás: distribuição em São Paulo'), b3('CEGR3', 'CEG: distribuição no Rio'), b3('PETR4', 'Petrobras: oferta de gás'), b3('CSAN3', 'Cosan: Compass Gás'), b3('EGIE3', 'Engie: energia e gasodutos'), b3('UNIP6', 'Unipar: química intensiva em energia'),
      ny('LNG', 'Cheniere: exportadora de GNL'), ny('EQT', 'EQT: produtora de gás'), ny('EXE', 'Expand Energy: produtora de gás', 'NASDAQ'), ny('KMI', 'Kinder Morgan: gasodutos'), ny('TRP', 'TC Energy: gasodutos'), ny('ENB', 'Enbridge: gasodutos'),
      etf('UNG', 'ETF de gás natural'), etf('DBE', 'Cesta de energia'),
      QAR, NOK, EUR, JPY, KRW,
    ],
  },
  {
    key: 'carvao', label: 'Modo carvão mineral', short: 'Carvão', category: 'energia', emoji: '⚫', c1: '#121212', c2: '#5a5f66', c3: '#b3b8bf',
    desc: 'Carvão térmico e metalúrgico, mineradoras e siderurgia', why: 'O Brasil importa quase todo o carvão metalúrgico das siderúrgicas: cotado em dólar, ele pesa no custo do aço.',
    news: /carv[aã]o|\bcoal\b|coque|newcastle|api2|metal[uú]rgic|sider[uú]rg/i,
    examples: ['Carvão', 'Peabody', 'Coque', 'Gerdau'],
    items: [
      cmd('ICEEUR:ATW1!', 'Carvão API2 Roterdã', 'Carvão Roterdã'), cmd('ICEEUR:NCF1!', 'Carvão Newcastle (Ásia)', 'Carvão Newcastle'), cmd('NYMEX:NG1!', 'Gás natural: concorrente na geração', 'Gás natural'), cmd('SGX:FEF1!', 'Minério de ferro: par do carvão no alto-forno', 'Minério de ferro'), cmd('COMEX:HRC1!', 'Aço bobina a quente', 'Aço HRC'),
      ...BASE,
      b3('GGBR4', 'Gerdau: compra carvão'), b3('USIM5', 'Usiminas: compra carvão metalúrgico'), b3('CSNA3', 'CSN: compra carvão'), b3('ENEV3', 'Eneva: térmicas a carvão'), b3('VALE3', 'Vale'),
      ny('BTU', 'Peabody: carvão'), ny('CNR', 'Core Natural Resources: carvão'), ny('HCC', 'Warrior: carvão metalúrgico'), ny('AMR', 'Alpha: carvão metalúrgico'), ny('ARLP', 'Alliance: carvão', 'NASDAQ'), ny('BHP', 'BHP: carvão e minério'), ny('TECK', 'Teck: mineração'),
      etf('DBE', 'Cesta de energia'), etf('XME', 'Metais e mineração'),
      AUD, IDR, ZAR, CNY, INR,
    ],
  },
  {
    key: 'etanol', label: 'Modo etanol', short: 'Etanol', category: 'energia', emoji: '🌿', c1: '#0f4a2a', c2: '#2fae5f', c3: '#86e3a8',
    desc: 'Etanol de cana e de milho, gasolina e usinas', why: 'O etanol concorre com a gasolina, cujo preço segue o petróleo em dólar; e a usina escolhe entre etanol e açúcar exportado conforme o câmbio.',
    news: /etanol|ethanol|biocombust|usinas?|cana|unica|renovabio|cbios?|s[aã]o martinho|ra[ií]zen|jalles|gasolina/i,
    examples: ['Etanol', 'ETH', 'São Martinho', 'Cosan', 'Açúcar'],
    items: [
      cmd('BMFBOVESPA:ETH1!', 'Etanol hidratado na B3', 'Etanol B3'), cmd('ICEUS:SB1!', 'Açúcar: o outro destino da cana', 'Açúcar bruto'), cmd('NYMEX:RB1!', 'Gasolina: concorrente na bomba', 'Gasolina'), cmd('ICEEUR:BRN1!', 'Brent: paridade da gasolina', 'Petróleo Brent'), cmd('CBOT:ZC1!', 'Milho: etanol de milho', 'Milho'),
      ...BASE,
      b3('SMTO3', 'São Martinho: etanol e açúcar'), b3('JALL3', 'Jalles Machado: etanol'), b3('CSAN3', 'Cosan: Raízen'), b3('VBBR3', 'Vibra: distribuição'), b3('UGPA3', 'Ultrapar: distribuição'), b3('PETR4', 'Petrobras: preço da gasolina'),
      ny('GPRE', 'Green Plains: etanol de milho', 'NASDAQ'), ny('REX', 'REX: etanol'), ny('ADM', 'ADM: etanol'), ny('DAR', 'Darling: biocombustíveis'),
      etf('CANE', 'ETF de açúcar'), etf('UGA', 'ETF de gasolina'),
      INR, EUR, CNY,
    ],
  },

  // ───────── Metálicas e minerais ─────────
  {
    key: 'minerio', label: 'Modo minério de ferro', short: 'Minério', category: 'metais', emoji: '⛰️', c1: '#4a1a10', c2: '#b5462a', c3: '#ee8a6c',
    desc: 'Minério de ferro, Vale, mineradoras e a China', why: 'O minério é vendido em dólar, quase todo para a China: o câmbio e o yuan definem a receita da Vale e das mineradoras.',
    news: /min[eé]rio|iron ore|\bvale\b|mineradora|minera[cç][aã]o|pelotas|sider[uú]rg|china|dalian|cmin|bradespar/i,
    examples: ['Minério', 'Vale', 'FEF', 'CSN Mineração', 'Rio Tinto'],
    items: [
      cmd('SGX:FEF1!', 'Minério de ferro 62% (Singapura)', 'Minério de ferro'), cmd('COMEX:TIO1!', 'Minério CFR China (Platts)', 'Minério de ferro (Platts)'), cmd('COMEX:HRC1!', 'Aço bobina a quente: demanda do minério', 'Aço HRC'), cmd('SHFE:RB1!', 'Vergalhão na China', 'Vergalhão (China)'), cmd('ICEEUR:NCF1!', 'Carvão: par do minério no alto-forno', 'Carvão Newcastle'),
      ...BASE,
      b3('VALE3', 'Vale: maior produtora de minério de alto teor'), b3('CMIN3', 'CSN Mineração'), b3('BRAP4', 'Bradespar: holding da Vale'), b3('CSNA3', 'CSN'), b3('GGBR4', 'Gerdau'), b3('USIM5', 'Usiminas: mineração e aço'), b3('RAIL3', 'Rumo: logística'),
      ny('VALE', 'Vale ADR'), ny('RIO', 'Rio Tinto'), ny('BHP', 'BHP'), ny('CLF', 'Cleveland-Cliffs'), ny('MT', 'ArcelorMittal'),
      etf('XME', 'Metais e mineração'), etf('SLX', 'Siderurgia'),
      CNY, AUD, INR, KRW, JPY,
    ],
  },
  {
    key: 'ouro', label: 'Modo ouro', short: 'Ouro', category: 'metais', emoji: '🥇', c1: '#5c4300', c2: '#d4a514', c3: '#ffe07a',
    desc: 'Ouro, mineradoras de ouro e o dólar global', why: 'O ouro é cotado em dólar e costuma subir quando o dólar global e os juros reais caem: o câmbio define o preço do grama em reais.',
    news: /\bouro\b|\bgold\b|metais preciosos|bancos centrais|juros reais|treasur|\bfed\b|aura/i,
    examples: ['Ouro', 'GC', 'GLD', 'Aura', 'Newmont'],
    items: [
      cmd('COMEX:GC1!', 'Ouro (COMEX)', 'Ouro'), cmd('COMEX:SI1!', 'Prata: anda junto com o ouro', 'Prata'), cmd('NYMEX:PL1!', 'Platina', 'Platina'), cmd('TVC:US10Y', 'Juros de 10 anos dos EUA: custo de oportunidade do ouro', 'Treasury 10 anos'),
      ...BASE,
      b3('AURA33', 'Aura Minerals: ouro e cobre'), b3('VIVA3', 'Vivara: joias'), b3('VALE3', 'Vale: ouro como subproduto'),
      ny('NEM', 'Newmont: maior mineradora de ouro'), ny('AEM', 'Agnico Eagle'), ny('KGC', 'Kinross: minas no Brasil'), ny('AU', 'AngloGold: minas no Brasil'), ny('WPM', 'Wheaton: royalties de ouro e prata'), ny('SA', 'Seabridge Gold'),
      etf('GLD', 'ETF de ouro'), etf('IAU', 'ETF de ouro'), etf('GDX', 'Mineradoras de ouro'), etf('GDXJ', 'Mineradoras júnior'), etf('DBP', 'Metais preciosos'),
      CHF, JPY, ZAR, EUR, TRY, INR,
    ],
  },
  {
    key: 'prata', label: 'Modo prata', short: 'Prata', category: 'metais', emoji: '🥈', c1: '#2b3340', c2: '#9aa8ba', c3: '#dfe6ee',
    desc: 'Prata, ouro, energia solar e mineradoras', why: 'A prata é metal precioso e industrial (placas solares, eletrônicos): cotada em dólar, ela reage ao câmbio e à atividade global.',
    news: /\bprata\b|\bsilver\b|metais preciosos|solar|fotovolt|\bouro\b|pan american|hecla/i,
    examples: ['Prata', 'SI', 'SLV', 'Hecla', 'Ouro'],
    items: [
      cmd('COMEX:SI1!', 'Prata (COMEX)', 'Prata'), cmd('COMEX:GC1!', 'Ouro: referência dos preciosos', 'Ouro'), cmd('COMEX:HG1!', 'Cobre: prata sai como subproduto', 'Cobre'), cmd('NYMEX:PL1!', 'Platina', 'Platina'), cmd('NYMEX:PA1!', 'Paládio', 'Paládio'),
      ...BASE,
      b3('AURA33', 'Aura Minerals'), b3('VIVA3', 'Vivara: joias'), b3('WEGE3', 'WEG: energia solar'),
      ny('PAAS', 'Pan American Silver'), ny('AG', 'First Majestic Silver'), ny('HL', 'Hecla Mining'), ny('EXK', 'Endeavour Silver'), ny('WPM', 'Wheaton Precious Metals'), ny('SBSW', 'Sibanye-Stillwater'), ny('DQ', 'Daqo: polissilício solar'),
      etf('SLV', 'ETF de prata'), etf('SIL', 'Mineradoras de prata'), etf('DBP', 'Metais preciosos'), etf('PPLT', 'Platina física'), etf('PALL', 'Paládio físico'),
      MXN, PEN, CNY, INR,
    ],
  },
  {
    key: 'cobre', label: 'Modo cobre', short: 'Cobre', category: 'metais', emoji: '🟠', c1: '#5a2a0e', c2: '#c46a2b', c3: '#f2a46e',
    desc: 'Cobre, mineradoras, eletrificação e o peso chileno', why: 'O cobre é o termômetro da indústria global e da eletrificação: cotado em dólar, ele mexe no custo de cabos, motores e da construção.',
    news: /\bcobre\b|copper|\blme\b|eletrifica|cabos|freeport|codelco|chile|peru|transi[cç][aã]o energ/i,
    examples: ['Cobre', 'HG', 'Freeport', 'WEG', 'Copper'],
    items: [
      cmd('COMEX:HG1!', 'Cobre (COMEX)', 'Cobre'), cmd('LME:CA1!', 'Cobre grau A (Londres)', 'Cobre LME'), cmd('SHFE:CU1!', 'Cobre catodo (Xangai)', 'Cobre China'), cmd('COMEX:ALI1!', 'Alumínio: substituto do cobre em cabos', 'Alumínio'), cmd('COMEX:GC1!', 'Ouro: subproduto das minas de cobre', 'Ouro'),
      ...BASE,
      b3('VALE3', 'Vale: metais básicos (cobre)'), b3('AURA33', 'Aura: ouro e cobre'), b3('WEGE3', 'WEG: motores e transformadores (compra cobre)'), b3('LEVE3', 'Mahle Metal Leve: autopeças'), b3('TUPY3', 'Tupy: fundição'),
      ny('FCX', 'Freeport-McMoRan: maior mineradora de cobre listada'), ny('SCCO', 'Southern Copper (Peru e México)'), ny('TECK', 'Teck: cobre e zinco'), ny('BHP', 'BHP: Escondida'), ny('RIO', 'Rio Tinto'), ny('HBM', 'Hudbay: cobre'),
      etf('CPER', 'ETF de cobre'), etf('COPX', 'Mineradoras de cobre'), etf('DBB', 'Metais básicos'),
      CLP, PEN, CNY, AUD,
    ],
  },
  {
    key: 'aluminio', label: 'Modo alumínio', short: 'Alumínio', category: 'metais', emoji: '🥫', c1: '#1f3540', c2: '#5c8fa8', c3: '#a9d2e6',
    desc: 'Alumínio, CBA, Alcoa, embalagens e energia', why: 'O alumínio é cotado em dólar em Londres e consome muita energia: o câmbio define a receita da CBA e o custo de latas, autopeças e construção.',
    news: /alum[ií]nio|aluminum|aluminium|\bcba\b|alcoa|bauxita|alumina|latas?|\blme\b/i,
    examples: ['Alumínio', 'ALI', 'CBA', 'Alcoa'],
    items: [
      cmd('COMEX:ALI1!', 'Alumínio (COMEX)', 'Alumínio'), cmd('LME:AH1!', 'Alumínio alta pureza (Londres)', 'Alumínio LME'), cmd('SHFE:AL1!', 'Alumínio (Xangai)', 'Alumínio China'), cmd('COMEX:HG1!', 'Cobre: concorre em cabos', 'Cobre'), cmd('NYMEX:NG1!', 'Gás natural: energia da fundição', 'Gás natural'),
      ...BASE,
      b3('CBAV3', 'CBA: maior produtora de alumínio do Brasil'), b3('ABEV3', 'Ambev: grande compradora de latas'), b3('MYPK3', 'Iochpe-Maxion: rodas de alumínio'), b3('TUPY3', 'Tupy: fundição'), b3('RAPT4', 'Randon: implementos'),
      ny('AA', 'Alcoa: alumínio e bauxita no Brasil'), ny('CENX', 'Century Aluminum', 'NASDAQ'), ny('RIO', 'Rio Tinto: alumínio'), ny('KO', 'Coca-Cola: latas'),
      etf('DBB', 'Metais básicos'), etf('XME', 'Metais e mineração'),
      CNY, NOK, CAD, AUD, RUB,
    ],
  },
  {
    key: 'niquel', label: 'Modo níquel', short: 'Níquel', category: 'metais', emoji: '🔋', c1: '#1e3a2e', c2: '#4f9a7a', c3: '#9ad8bd',
    desc: 'Níquel, aço inox, baterias e a Indonésia', why: 'O níquel vai no aço inox e nas baterias de carros elétricos; cotado em dólar, ele mexe com a Vale Base Metals e com a ferroligas no Brasil.',
    news: /n[ií]quel|nickel|inox|stainless|baterias?|carros? el[eé]tric|indon[eé]sia|ferroliga/i,
    examples: ['Níquel', 'Vale', 'Ferbasa', 'Nickel'],
    items: [
      cmd('LME:NI1!', 'Níquel (Londres)', 'Níquel LME'), cmd('SHFE:NI1!', 'Níquel (Xangai)', 'Níquel China'), cmd('COMEX:HG1!', 'Cobre: par industrial', 'Cobre'), cmd('NYMEX:PL1!', 'Platina: catalisadores', 'Platina'), cmd('COMEX:HRC1!', 'Aço: demanda do inox', 'Aço HRC'),
      ...BASE,
      b3('VALE3', 'Vale: Base Metals (níquel)'), b3('FESA4', 'Ferbasa: ferroligas'), b3('WEGE3', 'WEG: baterias e eletrificação'), b3('CMIN3', 'CSN Mineração'),
      ny('VALE', 'Vale ADR'), ny('BHP', 'BHP: Nickel West'), ny('SBSW', 'Sibanye-Stillwater: níquel e PGMs'), ny('MP', 'MP Materials: terras raras'),
      etf('LIT', 'Lítio e baterias'), etf('REMX', 'Metais estratégicos'), etf('DBB', 'Metais básicos'),
      IDR, PHP, CNY, AUD, RUB,
    ],
  },
  {
    key: 'zinco', label: 'Modo zinco', short: 'Zinco', category: 'metais', emoji: '🔩', c1: '#2e3047', c2: '#6f73a8', c3: '#b7bae6',
    desc: 'Zinco, galvanização, Nexa e metais básicos', why: 'O zinco galvaniza o aço contra ferrugem; cotado em dólar, ele define a receita da Nexa (Votorantim) e o custo de quem galvaniza.',
    news: /\bzinco\b|\bzinc\b|galvaniz|nexa|votorantim|\blme\b|metais b[aá]sicos/i,
    examples: ['Zinco', 'Nexa', 'Teck', 'Zinc'],
    items: [
      cmd('LME:ZS1!', 'Zinco (Londres)', 'Zinco LME'), cmd('SHFE:ZN1!', 'Zinco (Xangai)', 'Zinco China'), cmd('COMEX:HG1!', 'Cobre: par dos metais básicos', 'Cobre'), cmd('COMEX:HRC1!', 'Aço: principal uso do zinco', 'Aço HRC'), cmd('COMEX:SI1!', 'Prata: subproduto das minas de zinco', 'Prata'),
      ...BASE,
      b3('GGBR4', 'Gerdau: aço galvanizado'), b3('CSNA3', 'CSN: galvanizados'), b3('USIM5', 'Usiminas: galvanizados'), b3('VALE3', 'Vale: metais básicos'),
      ny('NEXA', 'Nexa Resources: zinco no Brasil e Peru'), ny('TECK', 'Teck: zinco'), ny('HBM', 'Hudbay: cobre e zinco'), ny('HL', 'Hecla: prata e zinco'),
      etf('DBB', 'Metais básicos'), etf('XME', 'Metais e mineração'),
      PEN, CNY, AUD, MXN,
    ],
  },

  // ───────── Florestais e insumos ─────────
  {
    key: 'celulose', label: 'Modo celulose e papel', short: 'Celulose', category: 'insumos', emoji: '📦', c1: '#1f3b1a', c2: '#5c8a3a', c3: '#a8d184',
    desc: 'Celulose, papel, embalagens e a China', why: 'Suzano e Klabin vendem celulose em dólar, boa parte para a China: o câmbio é decisivo para a receita e a margem do setor.',
    news: /celulose|\bpulp\b|papel|embalage|suzano|klabin|irani|eucalipto|florest|papel[aã]o/i,
    examples: ['Suzano', 'Klabin', 'Celulose', 'Irani'],
    items: [
      cmd('SHFE:SP1!', 'Celulose de fibra longa (Xangai)', 'Celulose (China)'), cmd('CME:LBR1!', 'Madeira serrada (EUA)', 'Madeira'), cmd('NYMEX:NG1!', 'Gás natural: energia das fábricas', 'Gás natural'),
      ...BASE,
      b3('SUZB3', 'Suzano: maior produtora de celulose de eucalipto'), b3('KLBN11', 'Klabin: celulose, papel e embalagens'), b3('RANI3', 'Irani: papel e embalagens'), b3('DXCO3', 'Dexco: painéis de madeira'), b3('EUCA4', 'Eucatex: painéis'),
      ny('SUZ', 'Suzano ADR'), ny('IP', 'International Paper'), ny('SW', 'Smurfit Westrock: embalagens'), ny('SLVM', 'Sylvamo: papel no Brasil'), ny('CLW', 'Clearwater Paper'), ny('WY', 'Weyerhaeuser: florestas'),
      etf('CUT', 'Madeira e florestas'),
      CNY, EUR, CLP, UYU,
    ],
  },
  {
    key: 'fertilizantes', label: 'Modo fertilizantes', short: 'Fertilizantes', category: 'insumos', emoji: '🧪', c1: '#123a3a', c2: '#1f9b8f', c3: '#7fe0d4',
    desc: 'Ureia, potássio, fósforo e quem produz e compra adubo', why: 'O Brasil importa cerca de 85% dos fertilizantes (potássio, fósforo e ureia), todos em dólar: o câmbio define o custo da safra.',
    news: /fertiliz|adubo|ureia|pot[aá]ssio|f[oó]sforo|nitrogenad|\bnpk\b|mosaic|nutrien|yara|heringer|potash|urea/i,
    examples: ['Ureia', 'Mosaic', 'Nutrien', 'Heringer', 'Fertilizantes'],
    items: [
      cmd('CBOT:UME1!', 'Ureia granulada FOB Oriente Médio', 'Ureia'), cmd('NYMEX:NG1!', 'Gás natural: matéria-prima da ureia', 'Gás natural'), cmd('CBOT:ZS1!', 'Soja: maior compradora de adubo', 'Soja'), cmd('CBOT:ZC1!', 'Milho: grande consumidor de nitrogênio', 'Milho'),
      ...BASE,
      b3('FHER3', 'Heringer: fertilizantes'), b3('VITT3', 'Vittia: fertilizantes especiais'), b3('NUTR3', 'Nutriplant: nutrição de plantas'), b3('SLCE3', 'SLC: compradora de adubo'), b3('TTEN3', '3tentos: revenda de insumos'), b3('PETR4', 'Petrobras: fábricas de fertilizantes'),
      ny('MOS', 'Mosaic: potássio e fósforo, forte no Brasil'), ny('NTR', 'Nutrien: potássio e nitrogenados'), ny('CF', 'CF Industries: nitrogenados'), ny('ICL', 'ICL: potássio e fosfatos'), ny('IPI', 'Intrepid Potash'), ny('SQM', 'SQM: potássio e lítio'), ny('LXU', 'LSB: nitrogenados'), ny('CMP', 'Compass Minerals'),
      etf('MOO', 'Agronegócio global'), etf('VEGI', 'Produtores agrícolas'),
      CAD, RUB, fx('USDMAD', 'Marrocos: maior reserva de fosfato', 'Dólar / Dirham'), SAR, CNY,
    ],
  },
  {
    key: 'defensivos', label: 'Modo defensivos agrícolas', short: 'Defensivos', category: 'insumos', emoji: '🛡️', c1: '#3a2a4a', c2: '#8a5cb5', c3: '#cfa9f2',
    desc: 'Defensivos, sementes, biológicos e a cadeia de insumos', why: 'Os princípios ativos dos defensivos vêm quase todos da China e da Índia, pagos em dólar: o câmbio define o custo por hectare.',
    news: /defensiv|agrot[oó]xic|herbicid|fungicid|inseticid|glifosato|biol[oó]gicos|corteva|bayer|syngenta|basf|\bfmc\b|upl/i,
    examples: ['Corteva', 'FMC', 'Vittia', 'Bayer', 'Defensivos'],
    items: [
      cmd('CBOT:ZS1!', 'Soja: maior mercado de defensivos', 'Soja'), cmd('CBOT:ZC1!', 'Milho', 'Milho'), cmd('ICEUS:CT1!', 'Algodão: lavoura intensiva em defensivos', 'Algodão'), cmd('ICEUS:SB1!', 'Açúcar: cana', 'Açúcar'), cmd('NYMEX:CL1!', 'Petróleo: base química dos ativos', 'Petróleo WTI'),
      ...BASE,
      b3('VITT3', 'Vittia: biológicos e defensivos'), b3('SOJA3', 'Boa Safra: sementes tratadas'), b3('TTEN3', '3tentos: revenda de insumos'), b3('SLCE3', 'SLC: compradora de defensivos'), b3('UNIP6', 'Unipar: cloro e química'), b3('BRKM5', 'Braskem: química'),
      ny('CTVA', 'Corteva: defensivos e sementes'), ny('FMC', 'FMC: defensivos, forte no Brasil'), ny('BAYRY', 'Bayer: defensivos e sementes', 'OTC'), ny('AVD', 'American Vanguard: defensivos'), ny('SMG', 'Scotts Miracle-Gro'),
      etf('MOO', 'Agronegócio global'), etf('VEGI', 'Produtores agrícolas'),
      CNY, INR, EUR, ARS,
    ],
  },
  {
    key: 'borracha', label: 'Modo borracha natural', short: 'Borracha', category: 'insumos', emoji: '🛞', c1: '#1c1c24', c2: '#7a5b3a', c3: '#d8b48a',
    desc: 'Borracha natural, pneus, autopeças e o Sudeste Asiático', why: 'O Brasil importa a maior parte da borracha natural que usa, cotada em dólar na Ásia: o câmbio pesa no custo de pneus e autopeças.',
    news: /borracha|\brubber\b|pneus?|\btire\b|goodyear|pirelli|bridgestone|michelin|autope[cç]|seringuei|l[aá]tex/i,
    examples: ['Borracha', 'Goodyear', 'Pneus', 'Randon'],
    items: [
      cmd('SGX:TF1!', 'Borracha TSR20 (Singapura)', 'Borracha natural'), cmd('SHFE:RU1!', 'Borracha natural (Xangai)', 'Borracha (China)'), cmd('NYMEX:CL1!', 'Petróleo: base da borracha sintética', 'Petróleo WTI'),
      ...BASE,
      b3('RAPT4', 'Randoncorp: implementos e autopeças'), b3('MYPK3', 'Iochpe-Maxion: rodas'), b3('LEVE3', 'Mahle Metal Leve: autopeças'), b3('TUPY3', 'Tupy: autopeças'), b3('VULC3', 'Vulcabras: calçados'), b3('GRND3', 'Grendene: calçados'), b3('ALPA4', 'Alpargatas: Havaianas'), b3('BRKM5', 'Braskem: borracha sintética'),
      ny('GT', 'Goodyear: pneus', 'NASDAQ'), ny('BAK', 'Braskem ADR'),
      etf('DBA', 'Cesta agrícola'),
      THB, IDR, MYR, fx('USDVND', 'Vietnã: produtor de borracha', 'Dólar / Dong'), CNY, JPY,
    ],
  },
]

// ───────── Expansão: mais 40 modos (17/12/2026) ─────────
const DKK = fx('USDDKK', 'Dinamarca: grande exportadora de suínos e eólica', 'Dólar / Coroa dinamarquesa')
const PLN = fx('USDPLN', 'Polônia: aves e grãos na Europa', 'Dólar / Zloty')
const UAH = fx('USDUAH', 'Ucrânia: grãos e óleos', 'Dólar / Hryvnia')
const KZT = fx('USDKZT', 'Cazaquistão: maior produtor de urânio', 'Dólar / Tenge')
const CDF = fx('USDCDF', 'Congo: maior produtor de cobalto', 'Dólar / Franco congolês')
const ZMW = fx('USDZMW', 'Zâmbia: cobre e cobalto', 'Dólar / Kwacha')
const BOB = fx('USDBOB', 'Bolívia: gás e lítio', 'Dólar / Boliviano')
const AED = fx('USDAED', 'Emirados: querosene e bunker', 'Dólar / Dirham dos Emirados')
const SGD = fx('USDSGD', 'Singapura: maior porto de bunker do mundo', 'Dólar / Dólar de Singapura')
const MAD = fx('USDMAD', 'Marrocos: maior reserva de fosfato', 'Dólar / Dirham')
const BDT = fx('USDBDT', 'Bangladesh: grande comprador de arroz e algodão', 'Dólar / Taka')
const PKR = fx('USDPKR', 'Paquistão: exportador de arroz', 'Dólar / Rúpia paquistanesa')
const MMK = fx('USDMMK', 'Mianmar: estanho e arroz', 'Dólar / Kyat')
const TWD = fx('USDTWD', 'Taiwan: semicondutores e solda (estanho)', 'Dólar / Dólar taiwanês')
const VND = fx('USDVND', 'Vietnã: arroz, borracha e café', 'Dólar / Dong')
const TRYL = fx('USDTRY', 'Turquia: maior compradora de sucata', 'Dólar / Lira turca')
const GBP = fx('GBPUSD', 'Reino Unido: centro de negociação (LME)', 'Libra / Dólar')
const CHFX = CHF
const AGRO_CORE: MarketItem[] = [cmd('CBOT:ZC1!', 'Milho: principal ração', 'Milho'), cmd('CBOT:ZM1!', 'Farelo de soja: proteína da ração', 'Farelo de soja')]

MARKET_MODES.push(
  // ───────── Agrícolas e pecuárias (+12) ─────────
  {
    key: 'frango', label: 'Modo frango', short: 'Frango', category: 'agro', emoji: '🐔', c1: '#6b3d00', c2: '#e08a1e', c3: '#ffc27a',
    desc: 'Carne de frango, ração e os frigoríficos de aves', why: 'O Brasil é o maior exportador de frango: o dólar define a receita da exportação e o custo do milho e do farelo, que são 70% do custo de produção.',
    news: /frango|aves|avicul|chicken|poultry|gripe avi|influenza avi|mbrf|\bbrf\b|seara|jbs|pilgrim|tyson/i,
    examples: ['Frango', 'MBRF', 'JBS', 'Pilgrim’s', 'Milho'],
    items: [...AGRO_CORE, cmd('CME:HE1!', 'Suínos: proteína concorrente', 'Suínos'), cmd('CME:LE1!', 'Boi: proteína concorrente', 'Boi gordo (CME)'), ...BASE,
      b3('MBRF3', 'MBRF (BRF + Marfrig): Sadia e Perdigão'), b3('JBSS32', 'JBS: Seara'), b3('BAUH4', 'Excelsior: embutidos'), b3('KEPL3', 'Kepler Weber: silos'), b3('ASAI3', 'Assaí: varejo de alimentos'),
      ny('JBS', 'JBS na NYSE'), ny('TSN', 'Tyson: frango EUA'), ny('PPC', 'Pilgrim’s Pride: frango', 'NASDAQ'), ny('CALM', 'Cal-Maine: ovos e aves', 'NASDAQ'), ny('ADM', 'ADM: ração'), ny('ZTS', 'Zoetis: saúde animal'),
      etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, fx('USDSAR', 'Arábia Saudita: grande compradora de frango halal', 'Dólar / Rial saudita'), JPY, PLN, AED],
  },
  {
    key: 'suinos', label: 'Modo suínos', short: 'Suínos', category: 'agro', emoji: '🐖', c1: '#6b1f3a', c2: '#e0608a', c3: '#ffb0c8',
    desc: 'Suíno magro, ração e frigoríficos de suínos', why: 'A carne suína brasileira disputa a China com EUA e Europa: o dólar define a margem da exportação e o custo da ração.',
    news: /su[ií]n|porco|pork|\bhogs?\b|peste su[ií]na|mbrf|\bbrf\b|seara|smithfield|tyson|hormel/i,
    examples: ['Suínos', 'HE', 'MBRF', 'Hormel', 'Tyson'],
    items: [cmd('CME:HE1!', 'Suíno magro (CME)', 'Suínos'), ...AGRO_CORE, cmd('CME:LE1!', 'Boi: proteína concorrente', 'Boi gordo (CME)'), ...BASE,
      b3('MBRF3', 'MBRF: suínos Sadia e Perdigão'), b3('JBSS32', 'JBS: Seara suínos'), b3('BAUH4', 'Excelsior: embutidos'), b3('ASAI3', 'Assaí: varejo'),
      ny('HRL', 'Hormel: suínos e embutidos'), ny('TSN', 'Tyson: suínos'), ny('JBS', 'JBS'), ny('ZTS', 'Zoetis: saúde animal'), ny('ADM', 'ADM: ração'), ny('DAR', 'Darling: subprodutos'),
      etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, DKK, EUR, JPY, KRW],
  },
  {
    key: 'bezerro', label: 'Modo reposição (bezerro)', short: 'Bezerro', category: 'agro', emoji: '🐄', c1: '#4a3418', c2: '#a8783c', c3: '#e3bd8a',
    desc: 'Bezerro, cria e recria, confinamento e ração', why: 'O preço do bezerro segue a arroba exportada em dólar; quem compra reposição e engorda depende do câmbio e do milho.',
    news: /bezerr|reposi[cç][aã]o|cria|recria|confinament|feeder|arroba|\bboi\b|pecu[aá]ria|pastagem/i,
    examples: ['Bezerro', 'GF', 'Boi gordo', 'Minerva'],
    items: [cmd('CME:GF1!', 'Feeder cattle: bezerro de reposição', 'Bezerro (CME)'), cmd('CME:LE1!', 'Boi gordo EUA', 'Boi gordo (CME)'), cmd('BMFBOVESPA:BGI1!', 'Boi gordo na B3', 'Boi gordo B3'), ...AGRO_CORE, ...BASE,
      b3('BEEF3', 'Minerva: compra de boi'), b3('MBRF3', 'MBRF: bovinos'), b3('JBSS32', 'JBS: bovinos'), b3('VITT3', 'Vittia: nutrição e insumos'), b3('AGRO3', 'BrasilAgro: pecuária e terras'),
      ny('TSN', 'Tyson: bovinos'), ny('ZTS', 'Zoetis: saúde animal'), ny('NEOG', 'Neogen: sanidade animal', 'NASDAQ'), ny('DE', 'Deere: máquinas'),
      etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, ARS, UYU, PYG],
  },
  {
    key: 'lacteos', label: 'Modo leite e lácteos', short: 'Lácteos', category: 'agro', emoji: '🥛', c1: '#24425e', c2: '#5d9bd6', c3: '#b9dafa',
    desc: 'Leite, queijo, manteiga, leite em pó e soro', why: 'O Brasil importa leite em pó do Mercosul e o preço global segue a Nova Zelândia em dólar: o câmbio define o leite importado e o custo da ração.',
    news: /\bleite\b|l[aá]cte|latic[ií]n|queijo|manteiga|leite em p[oó]|dairy|milk|fonterra|danone|nestl|pecu[aá]ria leiteira/i,
    examples: ['Leite', 'DC', 'Queijo', 'Manteiga', 'Danone'],
    items: [cmd('CME:DC1!', 'Leite classe III (CME)', 'Leite'), cmd('CME:CSC1!', 'Queijo (CME)', 'Queijo'), cmd('CME:CB1!', 'Manteiga (CME)', 'Manteiga'), cmd('CME:GNF1!', 'Leite em pó desnatado', 'Leite em pó'), cmd('CME:DY1!', 'Soro de leite em pó', 'Soro de leite'), ...AGRO_CORE, ...BASE,
      b3('ASAI3', 'Assaí: varejo de alimentos'), b3('PCAR3', 'GPA: varejo'), b3('CAML3', 'Camil: alimentos'), b3('VITT3', 'Vittia: nutrição animal'),
      ny('DANOY', 'Danone', 'OTC'), ny('NSRGY', 'Nestlé', 'OTC'), ny('LWAY', 'Lifeway: lácteos', 'NASDAQ'), ny('GIS', 'General Mills: iogurtes'), ny('BRBR', 'BellRing: proteína láctea'), ny('KR', 'Kroger: varejo'),
      etf('DBA', 'Cesta agrícola'),
      NZD, ARS, UYU, EUR],
  },
  {
    key: 'ovos', label: 'Modo ovos', short: 'Ovos', category: 'agro', emoji: '🥚', c1: '#6b5300', c2: '#e3b71b', c3: '#ffe27a',
    desc: 'Ovos, ração e granjas', why: 'Ovo é proteína barata, mas a ração (milho e farelo) é cotada em dólar: o câmbio define o custo da granja e a exportação.',
    news: /\bovos?\b|\beggs?\b|granja|poedeira|gripe avi|cal-maine|vital farms/i,
    examples: ['Ovos', 'Cal-Maine', 'Milho', 'Farelo'],
    items: [...AGRO_CORE, cmd('CBOT:ZW1!', 'Trigo: ração alternativa', 'Trigo'), ...BASE,
      b3('MBRF3', 'MBRF: aves'), b3('KEPL3', 'Kepler Weber: silos de ração'), b3('ASAI3', 'Assaí: varejo'), b3('CAML3', 'Camil: alimentos'),
      ny('CALM', 'Cal-Maine: maior produtora de ovos dos EUA', 'NASDAQ'), ny('VITL', 'Vital Farms: ovos caipiras', 'NASDAQ'), ny('PPC', 'Pilgrim’s: aves', 'NASDAQ'), ny('ZTS', 'Zoetis: saúde animal'), ny('ADM', 'ADM: ração'),
      etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CNY, MXN, EUR],
  },
  {
    key: 'arroz', label: 'Modo arroz', short: 'Arroz', category: 'agro', emoji: '🍚', c1: '#5c5240', c2: '#bfae86', c3: '#efe3c2',
    desc: 'Arroz em Chicago, beneficiadoras e a Ásia', why: 'O preço do arroz no Brasil segue a paridade com o Mercosul e a Ásia em dólar: com câmbio alto, a exportação esvazia o mercado interno.',
    news: /\barroz\b|\brice\b|camil|irga|beneficiad|tail[aâ]ndia|vietn[aã]/i,
    examples: ['Arroz', 'ZR', 'Camil', 'Rice'],
    items: [cmd('CBOT:ZR1!', 'Arroz em casca (Chicago)', 'Arroz'), cmd('CBOT:ZW1!', 'Trigo: concorrente no prato', 'Trigo'), cmd('CBOT:ZC1!', 'Milho', 'Milho'), cmd('CBOT:UME1!', 'Ureia: adubo da lavoura', 'Ureia'), ...BASE,
      b3('CAML3', 'Camil: maior beneficiadora de arroz'), b3('MDIA3', 'M. Dias Branco: alimentos'), b3('ASAI3', 'Assaí: varejo'), b3('TTEN3', '3tentos: insumos no Sul'), b3('SLCE3', 'SLC: grãos'),
      ny('ADM', 'ADM: grãos'), ny('BG', 'Bunge: grãos'), ny('POST', 'Post: cereais'), ny('CTVA', 'Corteva: sementes'),
      etf('DBA', 'Cesta agrícola'),
      INR, THB, VND, PKR, UYU, BDT],
  },
  {
    key: 'aveia', label: 'Modo aveia e cereais de inverno', short: 'Aveia', category: 'agro', emoji: '🥣', c1: '#5a4a2a', c2: '#b39a5f', c3: '#e8d6a8',
    desc: 'Aveia, trigo, cevada e cereais matinais', why: 'Aveia e cereais de inverno seguem Chicago e o Canadá em dólar; com câmbio alto, a indústria de cereais e o produtor do Sul sentem primeiro.',
    news: /aveia|\boats?\b|cereal|granola|trigo|cevada|quaker|general mills|kellogg|post/i,
    examples: ['Aveia', 'ZO', 'General Mills', 'Trigo'],
    items: [cmd('CBOT:ZO1!', 'Aveia (Chicago)', 'Aveia'), cmd('CBOT:ZW1!', 'Trigo', 'Trigo'), cmd('CBOT:KE1!', 'Trigo Kansas', 'Trigo Kansas'), cmd('ICEUS:RS1!', 'Canola: rotação no Canadá', 'Canola'), ...BASE,
      b3('MDIA3', 'M. Dias Branco: biscoitos e cereais'), b3('CAML3', 'Camil'), b3('TTEN3', '3tentos: cereais de inverno'), b3('ASAI3', 'Assaí'),
      ny('GIS', 'General Mills: cereais'), ny('PEP', 'PepsiCo: Quaker', 'NASDAQ'), ny('POST', 'Post: cereais'), ny('CAG', 'Conagra'), ny('ADM', 'ADM: moagem'),
      etf('WEAT', 'ETF de trigo'), etf('DBA', 'Cesta agrícola'),
      CAD, AUD, EUR, ARS],
  },
  {
    key: 'canola', label: 'Modo canola', short: 'Canola', category: 'agro', emoji: '🌼', c1: '#5c5a00', c2: '#d8d01e', c3: '#fff27a',
    desc: 'Canola, óleo e farelo de colza, óleos vegetais', why: 'A canola é cotada no Canadá e na China e concorre com a soja nos óleos: câmbio e dólar canadense definem o preço do óleo e do biodiesel.',
    news: /canola|colza|rapeseed|[oó]leos? vegeta|biodiesel|canad[aá]/i,
    examples: ['Canola', 'RS', 'Óleo de soja', 'Bunge'],
    items: [cmd('ICEUS:RS1!', 'Canola (ICE Canadá)', 'Canola'), cmd('ZCE:OI1!', 'Óleo de colza (China)', 'Óleo de colza'), cmd('ZCE:RM1!', 'Farelo de colza (China)', 'Farelo de colza'), cmd('CBOT:ZL1!', 'Óleo de soja: concorrente', 'Óleo de soja'), cmd('CBOT:ZS1!', 'Soja', 'Soja'), ...BASE,
      b3('TTEN3', '3tentos: canola e trigo no Sul'), b3('SLCE3', 'SLC: grãos'), b3('VITT3', 'Vittia: insumos'),
      ny('BG', 'Bunge: esmagamento de canola'), ny('ADM', 'ADM: óleos'), ny('NTR', 'Nutrien: insumos no Canadá'), ny('DAR', 'Darling: biocombustíveis'),
      etf('DBA', 'Cesta agrícola'), etf('MOO', 'Agronegócio global'),
      CAD, AUD, EUR, CNY, UAH],
  },
  {
    key: 'palma', label: 'Modo óleo de palma', short: 'Palma', category: 'agro', emoji: '🌴', c1: '#5a2a00', c2: '#d1661c', c3: '#ffae6e',
    desc: 'Óleo de palma, óleos vegetais e a Malásia', why: 'O óleo de palma é o óleo vegetal mais consumido do mundo e puxa o óleo de soja: câmbio e ringgit definem o custo de alimentos, cosméticos e biodiesel.',
    news: /palma|palm oil|dend[eê]|[oó]leos? vegeta|mal[aá]sia|indon[eé]sia|biodiesel/i,
    examples: ['Palma', 'FCPO', 'Óleo de soja', 'Natura'],
    items: [cmd('MYX:FCPO1!', 'Óleo de palma bruto (Malásia)', 'Óleo de palma'), cmd('CBOT:ZL1!', 'Óleo de soja', 'Óleo de soja'), cmd('ZCE:OI1!', 'Óleo de colza (China)', 'Óleo de colza'), cmd('NYMEX:HO1!', 'Diesel: paridade do biodiesel', 'Diesel'), ...BASE,
      b3('NATU3', 'Natura: cosméticos com óleos vegetais'), b3('MDIA3', 'M. Dias Branco: gorduras e margarinas'), b3('CAML3', 'Camil'), b3('BRKM5', 'Braskem: química'),
      ny('ADM', 'ADM: óleos'), ny('BG', 'Bunge: óleos'), ny('DAR', 'Darling: biocombustíveis'), ny('MDLZ', 'Mondelez: gorduras', 'NASDAQ'), ny('GIS', 'General Mills'),
      etf('DBA', 'Cesta agrícola'),
      MYR, IDR, INR, CNY],
  },
  {
    key: 'cevada', label: 'Modo cevada e malte (cerveja)', short: 'Cevada', category: 'agro', emoji: '🍺', c1: '#5a3500', c2: '#d49a1e', c3: '#ffd27a',
    desc: 'Cevada, malte, alumínio da lata e cervejarias', why: 'O Brasil importa boa parte do malte e as latas usam alumínio cotado em dólar: o câmbio pesa direto no custo da cerveja.',
    news: /cevada|malte|barley|cerveja|beer|ambev|heineken|ab inbev|cervejar/i,
    examples: ['Ambev', 'Cevada', 'Alumínio', 'AB InBev'],
    items: [cmd('CBOT:ZW1!', 'Trigo: referência da cevada', 'Trigo'), cmd('CBOT:ZC1!', 'Milho: adjunto da cerveja', 'Milho'), cmd('COMEX:ALI1!', 'Alumínio: latas', 'Alumínio'), cmd('ICEUS:SB1!', 'Açúcar: bebidas', 'Açúcar'), ...BASE,
      b3('ABEV3', 'Ambev: maior cervejaria do Brasil'), b3('CBAV3', 'CBA: alumínio das latas'), b3('TTEN3', '3tentos: cereais no Sul'),
      ny('BUD', 'AB InBev: controladora da Ambev'), ny('TAP', 'Molson Coors'), ny('STZ', 'Constellation: Corona'), ny('DEO', 'Diageo: bebidas'), ny('SAM', 'Boston Beer'), ny('CCU', 'CCU: cervejas no Chile'), ny('FMX', 'Femsa: Heineken'), ny('BALL', 'Ball: latas'),
      etf('DBA', 'Cesta agrícola'),
      EUR, AUD, CAD, ARS],
  },
  {
    key: 'tabaco', label: 'Modo tabaco', short: 'Tabaco', category: 'agro', emoji: '🍂', c1: '#3f2a14', c2: '#8f6a3a', c3: '#d8b88a',
    desc: 'Fumo em folha, exportadoras e a indústria do tabaco', why: 'O Brasil é o maior exportador de fumo em folha, vendido em dólar: o câmbio é a renda do produtor do Sul e das exportadoras.',
    news: /tabaco|fumo|tobacco|cigarr|souza cruz|philip morris|universal|altria|bat\b/i,
    examples: ['Tabaco', 'Philip Morris', 'Universal', 'BAT'],
    items: [cmd('CBOT:ZC1!', 'Milho: rotação no Sul', 'Milho'), cmd('CBOT:UME1!', 'Ureia: adubo', 'Ureia'), ...BASE,
      b3('TTEN3', '3tentos: insumos no Sul'), b3('RAIL3', 'Rumo: escoamento'), b3('RAPT4', 'Randon: Sul do Brasil'),
      ny('UVV', 'Universal: maior compradora de fumo em folha (forte no Brasil)'), ny('PM', 'Philip Morris'), ny('MO', 'Altria'), ny('BTI', 'BAT: dona da Souza Cruz'), ny('TPB', 'Turning Point Brands'),
      etf('DBA', 'Cesta agrícola'),
      EUR, CNY, fx('USDIDR', 'Indonésia: grande consumidora', 'Dólar / Rupia indonésia'), fx('USDZMW', 'Zâmbia/Malauí: concorrentes no fumo', 'Dólar / Kwacha')],
  },
  {
    key: 'racao', label: 'Modo ração animal', short: 'Ração', category: 'agro', emoji: '🌾', c1: '#3a4a12', c2: '#8aa23a', c3: '#cde28a',
    desc: 'Milho, farelos, soro e quem produz e compra ração', why: 'Ração é milho e farelo, cotados em dólar: o câmbio define o custo de aves, suínos, leite e pets.',
    news: /ra[cç][aã]o|feed|farelo|milho|nutri[cç][aã]o animal|pet ?food|ddg/i,
    examples: ['Farelo', 'Milho', 'ADM', 'Petz'],
    items: [...AGRO_CORE, cmd('CBOT:ZS1!', 'Soja', 'Soja'), cmd('ZCE:RM1!', 'Farelo de colza (China)', 'Farelo de colza'), cmd('CME:DY1!', 'Soro de leite: ração de leitões', 'Soro de leite'), cmd('CBOT:ZW1!', 'Trigo', 'Trigo'), ...BASE,
      b3('MBRF3', 'MBRF: grande compradora de ração'), b3('BEEF3', 'Minerva: confinamento'), b3('VITT3', 'Vittia: nutrição'), b3('KEPL3', 'Kepler Weber: armazenagem'), b3('TTEN3', '3tentos: farelo'),
      ny('ADM', 'ADM: ração'), ny('BG', 'Bunge: farelo'), ny('DAR', 'Darling: ingredientes'), ny('ZTS', 'Zoetis: saúde animal'), ny('FRPT', 'Freshpet: pet food', 'NASDAQ'), ny('ANDE', 'Andersons', 'NASDAQ'),
      etf('CORN', 'ETF de milho'), etf('SOYB', 'ETF de soja'), etf('DBA', 'Cesta agrícola'),
      CNY, ARS, PYG],
  },

  // ───────── Energéticas (+10) ─────────
  {
    key: 'querosene', label: 'Modo querosene de aviação', short: 'QAV', category: 'energia', emoji: '✈️', c1: '#0d2a4a', c2: '#3a7bd5', c3: '#9cc6ff',
    desc: 'Querosene, diesel, petróleo e companhias aéreas', why: 'O QAV segue o petróleo em dólar e é até 40% do custo das aéreas: câmbio alto encarece passagem e frete aéreo.',
    news: /querosene|qav|jet fuel|avia[cç][aã]o|a[eé]reas?|azul|gol\b|latam|embraer|passagens/i,
    examples: ['QAV', 'Azul', 'Embraer', 'Delta'],
    items: [cmd('NYMEX:JET1!', 'Jet fuel (Nova York)', 'Querosene de aviação'), cmd('NYMEX:HO1!', 'Diesel / heating oil', 'Diesel'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), cmd('NYMEX:CL1!', 'WTI', 'Petróleo WTI'), ...BASE,
      b3('EMBJ3', 'Embraer: aviões'), b3('PETR4', 'Petrobras: preço do QAV'), b3('VBBR3', 'Vibra: BR Aviation'), b3('UGPA3', 'Ultrapar'),
      ny('DAL', 'Delta'), ny('UAL', 'United', 'NASDAQ'), ny('LUV', 'Southwest'), ny('AAL', 'American', 'NASDAQ'), ny('CPA', 'Copa'), ny('VLO', 'Valero: refino'),
      etf('USO', 'ETF de WTI'), etf('XLE', 'Energia'),
      EUR, AED, SGD, MXN],
  },
  {
    key: 'glp', label: 'Modo GLP (gás de cozinha)', short: 'GLP', category: 'energia', emoji: '🔵', c1: '#0f3550', c2: '#2a9bd4', c3: '#8fd6ff',
    desc: 'Propano, GLP, distribuidoras e petroquímica', why: 'Boa parte do GLP é importada e segue o propano americano em dólar: o câmbio define o preço do botijão e da petroquímica.',
    news: /\bglp\b|botij|g[aá]s de cozinha|propano|propane|ultragaz|supergasbras|liquig[aá]s|lpg/i,
    examples: ['GLP', 'Propano', 'Ultrapar', 'Braskem'],
    items: [cmd('NYMEX:B01!', 'Propano Mont Belvieu', 'Propano'), cmd('NYMEX:NG1!', 'Gás natural', 'Gás natural'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), ...BASE,
      b3('UGPA3', 'Ultrapar: Ultragaz'), b3('PETR4', 'Petrobras: oferta de GLP'), b3('BRKM5', 'Braskem: propeno e eteno'), b3('CSAN3', 'Cosan: gás'), b3('ASAI3', 'Assaí: varejo'),
      ny('UGP', 'Ultrapar ADR'), ny('SPH', 'Suburban Propane'), ny('EPD', 'Enterprise Products: exportação de GLP'), ny('TRGP', 'Targa: GLP'), ny('OKE', 'ONEOK: GLP'), ny('BAK', 'Braskem ADR'),
      etf('DBE', 'Cesta de energia'),
      SAR, QAR, fx('USDINR', 'Índia: maior importadora de GLP', 'Dólar / Rúpia'), CNY],
  },
  {
    key: 'bunker', label: 'Modo óleo combustível e frete marítimo', short: 'Bunker', category: 'energia', emoji: '🚢', c1: '#0a2236', c2: '#1f6f99', c3: '#7cc0e6',
    desc: 'Bunker, óleo combustível, armadores e portos', why: 'O bunker e o frete marítimo são cobrados em dólar: o câmbio pesa no custo de todo produto exportado e importado.',
    news: /bunker|[oó]leo combust|frete mar[ií]tim|navio|armador|cont[eê]iner|shipping|porto|santos|hidrovia/i,
    examples: ['Frete', 'ZIM', 'Santos Brasil', 'Bunker'],
    items: [cmd('SHFE:FU1!', 'Óleo combustível (Xangai)', 'Óleo combustível'), cmd('SHFE:BU1!', 'Asfalto (Xangai)', 'Asfalto'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), cmd('NYMEX:HO1!', 'Diesel marítimo', 'Diesel'), ...BASE,
      b3('PETR4', 'Petrobras: bunker'), b3('HBSA3', 'Hidrovias do Brasil'), b3('LOGN3', 'Log-In: cabotagem'), b3('RAIL3', 'Rumo: logística portuária'), b3('VBBR3', 'Vibra'),
      ny('ZIM', 'ZIM: contêineres'), ny('MATX', 'Matson'), ny('DAC', 'Danaos: contêineres'), ny('STNG', 'Scorpio: navios-tanque'), ny('FRO', 'Frontline: petroleiros'), ny('INSW', 'International Seaways'), ny('SBLK', 'Star Bulk: granel', 'NASDAQ'), ny('GNK', 'Genco: granel'),
      etf('BOAT', 'Transporte marítimo global'),
      SGD, CNY, AED, EUR],
  },
  {
    key: 'uranio', label: 'Modo urânio e nuclear', short: 'Urânio', category: 'energia', emoji: '☢️', c1: '#1f3a00', c2: '#7fc21e', c3: '#c6ff7a',
    desc: 'Urânio, combustível nuclear e geradoras', why: 'O urânio é cotado em dólar e a demanda por energia nuclear cresce com data centers: o câmbio pesa em Angra e na INB.',
    news: /ur[aâ]nio|uranium|nuclear|angra|reator|cameco|kazatomprom|smr\b/i,
    examples: ['Urânio', 'Cameco', 'URA', 'Nuclear'],
    items: [cmd('COMEX:UX1!', 'Urânio U3O8 (UxC)', 'Urânio'), cmd('NYMEX:NG1!', 'Gás: concorrente na geração', 'Gás natural'), ...BASE,
      b3('AXIA3', 'Axia (ex-Eletrobras): Eletronuclear'), b3('ENGI11', 'Energisa'), b3('WEGE3', 'WEG: equipamentos de energia'),
      ny('CCJ', 'Cameco: urânio'), ny('UEC', 'Uranium Energy', 'AMEX'), ny('NXE', 'NexGen'), ny('DNN', 'Denison', 'AMEX'), ny('LEU', 'Centrus: enriquecimento'), ny('BWXT', 'BWX: combustível nuclear'), ny('OKLO', 'Oklo: reatores'), ny('SMR', 'NuScale: reatores modulares'), ny('VST', 'Vistra: geração nuclear'),
      etf('URA', 'ETF de urânio'), etf('URNM', 'Mineradoras de urânio'),
      KZT, CAD, AUD, fx('USDNAD', 'Namíbia: urânio', 'Dólar / Dólar namibiano')],
  },
  {
    key: 'eletrica', label: 'Modo energia elétrica', short: 'Energia', category: 'energia', emoji: '⚡', c1: '#3a3000', c2: '#d4b21e', c3: '#fff07a',
    desc: 'Geradoras, transmissoras, distribuidoras e o gás', why: 'Térmicas usam gás e carvão em dólar e muitos contratos têm IGP-M: câmbio e juros definem tarifa e valor das elétricas.',
    news: /energia el[eé]trica|tarifa|bandeira|aneel|hidrel[eé]tric|eletrobras|axia|cemig|copel|equatorial|transmiss|distribuidora de energia|apag[aã]o/i,
    examples: ['Axia', 'Cemig', 'Copel', 'Equatorial'],
    items: [cmd('NYMEX:NG1!', 'Gás: custo das térmicas', 'Gás natural'), cmd('ICEEUR:ATW1!', 'Carvão: térmicas', 'Carvão API2'), cmd('COMEX:HG1!', 'Cobre: cabos e linhas', 'Cobre'), ...BASE,
      b3('AXIA3', 'Axia (ex-Eletrobras)'), b3('CMIG4', 'Cemig'), b3('CPLE3', 'Copel'), b3('EQTL3', 'Equatorial'), b3('TAEE11', 'Taesa: transmissão'), b3('ENGI11', 'Energisa'), b3('CPFE3', 'CPFL'), b3('EGIE3', 'Engie'), b3('AURE3', 'Auren'), b3('ENEV3', 'Eneva: térmicas'), b3('ALUP11', 'Alupar'),
      ny('CIG', 'Cemig ADR'), ny('NEE', 'NextEra'), ny('VST', 'Vistra'), ny('GEV', 'GE Vernova: equipamentos'),
      etf('ICLN', 'Energia limpa', 'NASDAQ'),
      EUR, CNY],
  },
  {
    key: 'solar', label: 'Modo energia solar', short: 'Solar', category: 'energia', emoji: '☀️', c1: '#6b3a00', c2: '#f5a31e', c3: '#ffd77a',
    desc: 'Painéis, polissilício, prata e geração distribuída', why: 'Painéis e inversores vêm da China e são cotados em dólar: o câmbio define o custo e o retorno da geração solar.',
    news: /solar|fotovolt|pain[eé]is|placas solares|gera[cç][aã]o distribu|polissil|inversor/i,
    examples: ['Solar', 'First Solar', 'WEG', 'TAN'],
    items: [cmd('COMEX:SI1!', 'Prata: pasta condutora dos painéis', 'Prata'), cmd('COMEX:HG1!', 'Cobre: cabos', 'Cobre'), cmd('COMEX:ALI1!', 'Alumínio: estruturas', 'Alumínio'), cmd('ZCE:FG1!', 'Vidro plano (China)', 'Vidro'), ...BASE,
      b3('WEGE3', 'WEG: inversores e solar'), b3('AURE3', 'Auren: renováveis'), b3('EGIE3', 'Engie: renováveis'), b3('CPLE3', 'Copel'),
      ny('FSLR', 'First Solar', 'NASDAQ'), ny('ENPH', 'Enphase: inversores', 'NASDAQ'), ny('SEDG', 'SolarEdge', 'NASDAQ'), ny('CSIQ', 'Canadian Solar', 'NASDAQ'), ny('RUN', 'Sunrun', 'NASDAQ'), ny('DQ', 'Daqo: polissilício'), ny('NEE', 'NextEra'),
      etf('TAN', 'ETF solar', 'AMEX'), etf('ICLN', 'Energia limpa', 'NASDAQ'),
      CNY, EUR, fx('USDINR', 'Índia: grande mercado solar', 'Dólar / Rúpia')],
  },
  {
    key: 'eolica', label: 'Modo energia eólica', short: 'Eólica', category: 'energia', emoji: '🌬️', c1: '#0f3a3a', c2: '#2fb0b0', c3: '#8ff0f0',
    desc: 'Turbinas, aço, cobre e geradoras eólicas', why: 'Turbinas usam aço, cobre e componentes importados em dólar: o câmbio define o custo dos parques eólicos no Nordeste.',
    news: /e[oó]lic|wind|turbina|aerogerador|parque e[oó]lico|offshore|vestas|renov[aá]ve/i,
    examples: ['Eólica', 'GE Vernova', 'Auren', 'FAN'],
    items: [cmd('COMEX:HRC1!', 'Aço: torres', 'Aço HRC'), cmd('COMEX:HG1!', 'Cobre: geradores', 'Cobre'), cmd('LME:NI1!', 'Níquel', 'Níquel'), ...BASE,
      b3('AURE3', 'Auren: eólicas'), b3('EGIE3', 'Engie: eólicas'), b3('CPLE3', 'Copel: eólicas'), b3('AXIA3', 'Axia: eólicas'), b3('WEGE3', 'WEG: aerogeradores'), b3('ALUP11', 'Alupar'),
      ny('GEV', 'GE Vernova: turbinas'), ny('NEE', 'NextEra: maior geradora eólica'), ny('VWDRY', 'Vestas: turbinas', 'OTC'),
      etf('FAN', 'ETF eólico'), etf('ICLN', 'Energia limpa', 'NASDAQ'),
      DKK, EUR, CNY],
  },
  {
    key: 'carbono', label: 'Modo créditos de carbono', short: 'Carbono', category: 'energia', emoji: '🌍', c1: '#0f3a20', c2: '#2fa05a', c3: '#8fe8b0',
    desc: 'Créditos de carbono, transição energética e emissores', why: 'O crédito de carbono é negociado em dólar e euro: o câmbio define quanto vale a floresta e a redução de emissão no Brasil.',
    news: /carbono|carbon|emiss[oõ]es|cr[eé]ditos? de carbono|cbam|descarboniz|transi[cç][aã]o energ|cop\d|esg/i,
    examples: ['Carbono', 'KRBN', 'Suzano', 'Petrobras'],
    items: [cmd('ICEEUR:ATW1!', 'Carvão: maior emissor', 'Carvão API2'), cmd('NYMEX:NG1!', 'Gás natural', 'Gás natural'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), ...BASE,
      b3('SUZB3', 'Suzano: florestas e créditos'), b3('KLBN11', 'Klabin: florestas'), b3('AURE3', 'Auren: renováveis'), b3('PETR4', 'Petrobras: emissora'), b3('GGBR4', 'Gerdau: aço verde'), b3('ORVR3', 'Orizon: biogás e créditos'),
      ny('NEE', 'NextEra'), ny('LIN', 'Linde: captura de carbono', 'NASDAQ'), ny('OXY', 'Occidental: captura de carbono'),
      etf('KRBN', 'ETF de créditos de carbono'), etf('ICLN', 'Energia limpa', 'NASDAQ'),
      EUR, GBP, CNY],
  },
  {
    key: 'biodiesel', label: 'Modo biodiesel', short: 'Biodiesel', category: 'energia', emoji: '🛢️', c1: '#2a4a0f', c2: '#7ab52f', c3: '#c8f08a',
    desc: 'Óleo de soja, sebo, diesel e a mistura obrigatória', why: 'O biodiesel usa óleo de soja e sebo cotados em dólar e concorre com o diesel importado: o câmbio mexe nos dois lados.',
    news: /biodiesel|\bhvo\b|diesel verde|[oó]leo de soja|sebo|mistura obrigat|b1[45]|biocombust|saf\b/i,
    examples: ['Biodiesel', 'Óleo de soja', 'Darling', 'Diesel'],
    items: [cmd('CBOT:ZL1!', 'Óleo de soja: 70% do biodiesel', 'Óleo de soja'), cmd('NYMEX:HO1!', 'Diesel: concorrente', 'Diesel'), cmd('MYX:FCPO1!', 'Óleo de palma', 'Óleo de palma'), cmd('ICEUS:RS1!', 'Canola', 'Canola'), cmd('CBOT:ZS1!', 'Soja', 'Soja'), ...BASE,
      b3('TTEN3', '3tentos: usina de biodiesel'), b3('PETR4', 'Petrobras: diesel e biorrefino'), b3('VBBR3', 'Vibra: mistura'), b3('MBRF3', 'MBRF: sebo'), b3('BEEF3', 'Minerva: sebo'),
      ny('DAR', 'Darling: diesel renovável'), ny('ADM', 'ADM: biodiesel'), ny('BG', 'Bunge: óleos'), ny('VLO', 'Valero: diesel renovável'), ny('NEE', 'NextEra'),
      etf('SOYB', 'ETF de soja'),
      ARS, MYR, IDR, EUR],
  },
  {
    key: 'hidrogenio', label: 'Modo hidrogênio verde', short: 'Hidrogênio', category: 'energia', emoji: '💧', c1: '#0a2a4a', c2: '#2a8fe0', c3: '#8fcaff',
    desc: 'Hidrogênio, eletrolisadores, amônia verde e renováveis', why: 'Eletrolisadores e projetos de hidrogênio são financiados em dólar e euro: o câmbio define a viabilidade dos hubs do Nordeste.',
    news: /hidrog[eê]nio|hydrogen|eletrolis|am[oô]nia verde|c[eé]lula de combust|pec[eé]m/i,
    examples: ['Hidrogênio', 'Plug Power', 'WEG', 'Air Products'],
    items: [cmd('NYMEX:NG1!', 'Gás natural: hidrogênio cinza', 'Gás natural'), cmd('NYMEX:PL1!', 'Platina: eletrolisadores e células', 'Platina'), cmd('CBOT:UME1!', 'Ureia: amônia', 'Ureia'), ...BASE,
      b3('WEGE3', 'WEG: eletrificação'), b3('EGIE3', 'Engie: hidrogênio verde'), b3('AURE3', 'Auren'), b3('UNIP6', 'Unipar: hidrogênio no cloro-soda'), b3('PETR4', 'Petrobras'),
      ny('PLUG', 'Plug Power', 'NASDAQ'), ny('BE', 'Bloom Energy'), ny('BLDP', 'Ballard', 'NASDAQ'), ny('FCEL', 'FuelCell', 'NASDAQ'), ny('APD', 'Air Products'), ny('LIN', 'Linde', 'NASDAQ'), ny('CF', 'CF: amônia'),
      etf('ICLN', 'Energia limpa', 'NASDAQ'),
      EUR, JPY, AUD, CHFX],
  },

  // ───────── Metálicas e minerais (+11) ─────────
  {
    key: 'platina', label: 'Modo platina', short: 'Platina', category: 'metais', emoji: '💍', c1: '#2e3a46', c2: '#8aa0b5', c3: '#d6e2ee',
    desc: 'Platina, catalisadores, joias e África do Sul', why: 'A platina é cotada em dólar e vem quase toda da África do Sul: câmbio e rand definem o custo de catalisadores e joias.',
    news: /platina|platinum|catalisad|pgm|sibanye|impala|[aá]frica do sul/i,
    examples: ['Platina', 'PL', 'PPLT', 'Sibanye'],
    items: [cmd('NYMEX:PL1!', 'Platina (NYMEX)', 'Platina'), cmd('NYMEX:PA1!', 'Paládio', 'Paládio'), cmd('COMEX:GC1!', 'Ouro', 'Ouro'), ...BASE,
      b3('VIVA3', 'Vivara: joias'), b3('LEVE3', 'Mahle: autopeças'), b3('TUPY3', 'Tupy: motores'),
      ny('SBSW', 'Sibanye-Stillwater'), ny('IMPUY', 'Impala Platinum', 'OTC'), ny('ANGPY', 'Anglo American Platinum', 'OTC'), ny('PLG', 'Platinum Group Metals', 'AMEX'),
      etf('PPLT', 'Platina física'), etf('DBP', 'Metais preciosos'),
      ZAR, RUB, JPY, CHFX],
  },
  {
    key: 'paladio', label: 'Modo paládio', short: 'Paládio', category: 'metais', emoji: '🚗', c1: '#33333f', c2: '#9696b0', c3: '#dcdcf0',
    desc: 'Paládio, catalisadores automotivos e Rússia', why: 'O paládio vai no catalisador dos carros a gasolina; cotado em dólar e concentrado na Rússia, ele pesa no custo das montadoras.',
    news: /pal[aá]dio|palladium|catalisad|montadora|nornickel|r[uú]ssia/i,
    examples: ['Paládio', 'PA', 'PALL', 'Sibanye'],
    items: [cmd('NYMEX:PA1!', 'Paládio (NYMEX)', 'Paládio'), cmd('NYMEX:PL1!', 'Platina: substituta', 'Platina'), cmd('NYMEX:RB1!', 'Gasolina: demanda de carros', 'Gasolina'), ...BASE,
      b3('LEVE3', 'Mahle: autopeças'), b3('MYPK3', 'Iochpe-Maxion'), b3('RAPT4', 'Randon'), b3('TUPY3', 'Tupy'),
      ny('SBSW', 'Sibanye-Stillwater: paládio'), ny('IMPUY', 'Impala', 'OTC'),
      etf('PALL', 'Paládio físico'), etf('DBP', 'Metais preciosos'),
      RUB, ZAR, CNY],
  },
  {
    key: 'litio', label: 'Modo lítio', short: 'Lítio', category: 'metais', emoji: '🔋', c1: '#0f2f4a', c2: '#1fa0c8', c3: '#8fe6ff',
    desc: 'Lítio, baterias, Vale do Jequitinhonha e carros elétricos', why: 'O lítio é cotado em dólar e o Brasil virou produtor (Vale do Jequitinhonha): o câmbio define receita das mineradoras e custo das baterias.',
    news: /l[ií]tio|lithium|baterias?|carros? el[eé]tric|jequitinhonha|sigma|albemarle|sqm/i,
    examples: ['Lítio', 'Sigma', 'Albemarle', 'LIT'],
    items: [cmd('COMEX:LTH1!', 'Hidróxido de lítio (Fastmarkets)', 'Lítio'), cmd('LME:CO1!', 'Cobalto: baterias', 'Cobalto'), cmd('LME:NI1!', 'Níquel: baterias', 'Níquel'), ...BASE,
      b3('CBAV3', 'CBA: lítio e alumínio'), b3('WEGE3', 'WEG: baterias'), b3('VALE3', 'Vale: metais de bateria'),
      ny('ALB', 'Albemarle'), ny('SQM', 'SQM: Chile'), ny('SGML', 'Sigma Lithium: Brasil', 'NASDAQ'), ny('LAC', 'Lithium Americas'), ny('ELVR', 'Elevra Lithium (ex-Piedmont)', 'NASDAQ'),
      etf('LIT', 'Lítio e baterias'), etf('REMX', 'Metais estratégicos'),
      CLP, AUD, ARS, CNY, BOB],
  },
  {
    key: 'terras_raras', label: 'Modo terras raras', short: 'Terras raras', category: 'metais', emoji: '🧲', c1: '#3a1f4a', c2: '#9a5cd4', c3: '#dbb8ff',
    desc: 'Terras raras, ímãs, nióbio e minerais críticos', why: 'Terras raras são cotadas em dólar e dominadas pela China; o Brasil tem a 3ª maior reserva e o câmbio define os projetos.',
    news: /terras raras|rare earth|[ií]m[aã]s|neod[ií]mio|minerais cr[ií]ticos|mp materials|lynas|serra verde/i,
    examples: ['Terras raras', 'MP Materials', 'REMX'],
    items: [cmd('LME:CO1!', 'Cobalto', 'Cobalto'), cmd('COMEX:LTH1!', 'Lítio', 'Lítio'), ...BASE,
      b3('VALE3', 'Vale'), b3('CBAV3', 'CBA'), b3('WEGE3', 'WEG: motores com ímãs'),
      ny('MP', 'MP Materials'), ny('USAR', 'USA Rare Earth', 'NASDAQ'), ny('LYSCF', 'Lynas', 'OTC'), ny('ILKAF', 'Iluka', 'OTC'), ny('TROX', 'Tronox'),
      etf('REMX', 'Terras raras e metais estratégicos'), etf('LIT', 'Baterias'),
      CNY, AUD, fx('USDMYR', 'Malásia: refino de terras raras', 'Dólar / Ringgit')],
  },
  {
    key: 'estanho', label: 'Modo estanho', short: 'Estanho', category: 'metais', emoji: '🥫', c1: '#2f3a3a', c2: '#7fa0a0', c3: '#cfe6e6',
    desc: 'Estanho, solda eletrônica, Amazônia e Indonésia', why: 'O estanho é cotado em dólar em Londres e o Brasil produz na Amazônia: o câmbio define a mina e o custo de solda e eletrônicos.',
    news: /estanho|\btin\b|solda|mineração de estanho|taboca|indon[eé]sia|mianmar/i,
    examples: ['Estanho', 'SN', 'LME'],
    items: [cmd('LME:SN1!', 'Estanho (Londres)', 'Estanho LME'), cmd('SHFE:SN1!', 'Estanho (Xangai)', 'Estanho China'), cmd('COMEX:HG1!', 'Cobre', 'Cobre'), ...BASE,
      b3('VALE3', 'Vale: metais'), b3('WEGE3', 'WEG: eletrônicos'), b3('INTB3', 'Intelbras: eletrônicos'),
      ny('TECK', 'Teck'), ny('FCX', 'Freeport'),
      etf('DBB', 'Metais básicos'), etf('XME', 'Metais e mineração'),
      IDR, MMK, MYR, PEN, CNY, TWD],
  },
  {
    key: 'chumbo', label: 'Modo chumbo', short: 'Chumbo', category: 'metais', emoji: '🔋', c1: '#262a33', c2: '#6a7385', c3: '#c0c7d4',
    desc: 'Chumbo, baterias automotivas e reciclagem', why: 'O chumbo é cotado em dólar e vai em 80% nas baterias de carro: o câmbio define o custo das baterias e da reciclagem.',
    news: /chumbo|\blead\b|baterias? automot|moura|reciclagem de bateria/i,
    examples: ['Chumbo', 'PB', 'Baterias'],
    items: [cmd('LME:PB1!', 'Chumbo (Londres)', 'Chumbo LME'), cmd('SHFE:PB1!', 'Chumbo (Xangai)', 'Chumbo China'), cmd('LME:ZS1!', 'Zinco: mesma mina', 'Zinco'), ...BASE,
      b3('LEVE3', 'Mahle: autopeças'), b3('RAPT4', 'Randon'), b3('TUPY3', 'Tupy'),
      ny('ENS', 'EnerSys: baterias'), ny('NEXA', 'Nexa: zinco e chumbo'), ny('TECK', 'Teck'),
      etf('DBB', 'Metais básicos'),
      PEN, MXN, AUD, CNY],
  },
  {
    key: 'cobalto', label: 'Modo cobalto', short: 'Cobalto', category: 'metais', emoji: '🔷', c1: '#0f2560', c2: '#2a5fd4', c3: '#94b4ff',
    desc: 'Cobalto, baterias, superligas e o Congo', why: 'O cobalto é cotado em dólar e 70% vem do Congo: o câmbio pesa nas baterias e nas superligas de aviões.',
    news: /cobalto|cobalt|congo|baterias?|superliga/i,
    examples: ['Cobalto', 'Glencore', 'Baterias'],
    items: [cmd('LME:CO1!', 'Cobalto (Londres)', 'Cobalto'), cmd('LME:NI1!', 'Níquel', 'Níquel'), cmd('COMEX:HG1!', 'Cobre: subproduto', 'Cobre'), cmd('COMEX:LTH1!', 'Lítio', 'Lítio'), ...BASE,
      b3('VALE3', 'Vale: níquel e cobalto'), b3('EMBJ3', 'Embraer: superligas'), b3('WEGE3', 'WEG'),
      ny('SBSW', 'Sibanye'), ny('FCX', 'Freeport'), ny('ATI', 'ATI: superligas'), ny('CRS', 'Carpenter: superligas'),
      etf('LIT', 'Baterias'), etf('REMX', 'Metais estratégicos'),
      CDF, ZMW, CNY, AUD],
  },
  {
    key: 'manganes', label: 'Modo manganês e ferroligas', short: 'Ferroligas', category: 'metais', emoji: '⚙️', c1: '#3a2a2a', c2: '#a0706a', c3: '#e8c0b8',
    desc: 'Manganês, silício-manganês, ferrossilício e siderurgia', why: 'Ferroligas são cotadas em dólar e entram em todo aço: o câmbio define a receita da Ferbasa e o custo das siderúrgicas.',
    news: /mangan[eê]s|ferroliga|ferrossil|sil[ií]cio|ferbasa|cromo|manganese/i,
    examples: ['Ferbasa', 'Manganês', 'Ferrossilício'],
    items: [cmd('ZCE:SM1!', 'Silício-manganês (China)', 'Silício-manganês'), cmd('ZCE:SF1!', 'Ferrossilício (China)', 'Ferrossilício'), cmd('COMEX:HRC1!', 'Aço', 'Aço HRC'), cmd('SGX:FEF1!', 'Minério de ferro', 'Minério de ferro'), ...BASE,
      b3('FESA4', 'Ferbasa: ferroligas'), b3('GGBR4', 'Gerdau'), b3('USIM5', 'Usiminas'), b3('CSNA3', 'CSN'), b3('VALE3', 'Vale: manganês'),
      ny('BHP', 'BHP: South32 manganês'), ny('ERO', 'Ero Copper: Brasil'), ny('MT', 'ArcelorMittal'),
      etf('SLX', 'Siderurgia'), etf('XME', 'Metais e mineração'),
      ZAR, AUD, CNY, fx('USDGHS', 'Gana: manganês', 'Dólar / Cedi')],
  },
  {
    key: 'niobio', label: 'Modo nióbio e aços especiais', short: 'Nióbio', category: 'metais', emoji: '🛠️', c1: '#2a2a40', c2: '#6a6aa8', c3: '#c0c0f0',
    desc: 'Nióbio, aço inox e ligas especiais', why: 'O Brasil tem 90% do nióbio do mundo, vendido em dólar: o câmbio define a receita do setor e o custo dos aços especiais.',
    news: /ni[oó]bio|niobium|cbmm|inox|stainless|a[cç]os? especia|liga/i,
    examples: ['Nióbio', 'Inox', 'Aperam', 'ATI'],
    items: [cmd('SHFE:SS1!', 'Aço inox (Xangai)', 'Aço inox'), cmd('LME:NI1!', 'Níquel: inox', 'Níquel'), cmd('COMEX:HRC1!', 'Aço', 'Aço HRC'), cmd('ZCE:SF1!', 'Ferrossilício', 'Ferrossilício'), ...BASE,
      b3('FESA4', 'Ferbasa'), b3('GGBR4', 'Gerdau: aços especiais'), b3('USIM5', 'Usiminas'), b3('TUPY3', 'Tupy'), b3('EMBJ3', 'Embraer: ligas'),
      ny('ATI', 'ATI: ligas especiais'), ny('CRS', 'Carpenter'), ny('MTRN', 'Materion'), ny('MT', 'ArcelorMittal: Aperam'),
      etf('SLX', 'Siderurgia'), etf('REMX', 'Metais estratégicos'),
      CNY, EUR, JPY, KRW],
  },
  {
    key: 'sucata', label: 'Modo sucata e reciclagem', short: 'Sucata', category: 'metais', emoji: '♻️', c1: '#3a3020', c2: '#9a8050', c3: '#e0cfa0',
    desc: 'Sucata de aço, reciclagem e aciarias elétricas', why: 'A sucata segue o preço da Turquia em dólar e é o insumo das aciarias elétricas: o câmbio define o custo do aço reciclado.',
    news: /sucata|scrap|recicla|aciaria|forno el[eé]trico|reciclagem de metais/i,
    examples: ['Sucata', 'Gerdau', 'Nucor', 'Steel Dynamics'],
    items: [cmd('LME:SC1!', 'Sucata CFR Turquia', 'Sucata de aço'), cmd('COMEX:HRC1!', 'Aço', 'Aço HRC'), cmd('SHFE:RB1!', 'Vergalhão', 'Vergalhão'), cmd('SHFE:WR1!', 'Fio-máquina (Xangai)', 'Fio-máquina'), ...BASE,
      b3('GGBR4', 'Gerdau: maior recicladora da América Latina'), b3('GOAU4', 'Metalúrgica Gerdau'), b3('CSNA3', 'CSN'), b3('USIM5', 'Usiminas'), b3('ORVR3', 'Orizon: reciclagem'),
      ny('NUE', 'Nucor: aciaria elétrica'), ny('STLD', 'Steel Dynamics', 'NASDAQ'), ny('CMC', 'Commercial Metals'), ny('GGB', 'Gerdau ADR'),
      etf('SLX', 'Siderurgia'),
      TRYL, EUR, INR],
  },
  {
    key: 'inox', label: 'Modo aço inox', short: 'Inox', category: 'metais', emoji: '🍴', c1: '#2a3540', c2: '#7a90a5', c3: '#d0dde8',
    desc: 'Aço inox, níquel, cromo e utilidades', why: 'O inox é cotado em dólar e depende de níquel e cromo importados: o câmbio pesa em utensílios, equipamentos e eletrodomésticos.',
    news: /inox|stainless|n[ií]quel|cromo|aperam|tramontina|eletrodom/i,
    examples: ['Inox', 'Níquel', 'Aperam'],
    items: [cmd('SHFE:SS1!', 'Aço inox (Xangai)', 'Aço inox'), cmd('LME:NI1!', 'Níquel', 'Níquel'), cmd('SHFE:NI1!', 'Níquel China', 'Níquel China'), cmd('COMEX:HRC1!', 'Aço carbono', 'Aço HRC'), ...BASE,
      b3('FESA4', 'Ferbasa: ferrocromo'), b3('WHRL4', 'Whirlpool: eletrodomésticos'), b3('MTSA4', 'Metisa'), b3('USIM5', 'Usiminas'),
      ny('MT', 'ArcelorMittal'), ny('ATI', 'ATI'), ny('PKX', 'POSCO: inox'),
      etf('SLX', 'Siderurgia'), etf('DBB', 'Metais básicos'),
      IDR, CNY, ZAR, EUR],
  },

  // ───────── Florestais e insumos (+7) ─────────
  {
    key: 'madeira', label: 'Modo madeira', short: 'Madeira', category: 'insumos', emoji: '🪵', c1: '#3a2410', c2: '#8f5a2a', c3: '#d8a878',
    desc: 'Madeira serrada, painéis, florestas e construção', why: 'A madeira exportada (pinus e eucalipto) segue o preço americano em dólar: o câmbio define receita de serrarias e painéis.',
    news: /madeira|lumber|serrad|pinus|eucalipt|pain[eé]is|mdf|florest|dexco|eucatex/i,
    examples: ['Madeira', 'Dexco', 'Weyerhaeuser', 'Lumber'],
    items: [cmd('CME:LBR1!', 'Madeira serrada (CME)', 'Madeira'), cmd('SHFE:SP1!', 'Celulose', 'Celulose (China)'), ...BASE,
      b3('DXCO3', 'Dexco: painéis'), b3('EUCA4', 'Eucatex'), b3('SUZB3', 'Suzano'), b3('KLBN11', 'Klabin'), b3('CYRE3', 'Cyrela: construção'), b3('MRVE3', 'MRV: construção'),
      ny('WY', 'Weyerhaeuser'), ny('RYN', 'Rayonier'), ny('LPX', 'Louisiana-Pacific'), ny('BCC', 'Boise Cascade'), ny('WFG', 'West Fraser'),
      etf('CUT', 'Madeira e florestas'),
      CAD, EUR, CNY, CLP],
  },
  {
    key: 'embalagens', label: 'Modo papel e embalagens', short: 'Embalagens', category: 'insumos', emoji: '🗃️', c1: '#3a2a1a', c2: '#a07850', c3: '#e8caa0',
    desc: 'Papelão, papel kraft, latas e embalagens plásticas', why: 'Embalagens usam celulose, alumínio e resinas cotados em dólar: o câmbio define o custo para todo o varejo e a indústria.',
    news: /embalage|papel[aã]o|kraft|ondulad|latas?|klabin|irani|smurfit|ball|crown/i,
    examples: ['Klabin', 'Irani', 'Ball', 'Papelão'],
    items: [cmd('SHFE:SP1!', 'Celulose', 'Celulose (China)'), cmd('COMEX:ALI1!', 'Alumínio: latas', 'Alumínio'), cmd('ZCE:TA1!', 'PTA: garrafas PET', 'PTA'), ...BASE,
      b3('KLBN11', 'Klabin: embalagens'), b3('RANI3', 'Irani'), b3('SUZB3', 'Suzano'), b3('CBAV3', 'CBA: alumínio'), b3('BRKM5', 'Braskem: resinas'),
      ny('IP', 'International Paper'), ny('SW', 'Smurfit Westrock'), ny('PKG', 'Packaging Corp'), ny('GPK', 'Graphic Packaging'), ny('BALL', 'Ball'), ny('CCK', 'Crown'), ny('AMCR', 'Amcor'), ny('SON', 'Sonoco'),
      etf('CUT', 'Madeira e florestas'),
      CNY, EUR, CLP],
  },
  {
    key: 'potassio', label: 'Modo potássio', short: 'Potássio', category: 'insumos', emoji: '🧂', c1: '#4a1a2a', c2: '#c04a6a', c3: '#ffa8c0',
    desc: 'Cloreto de potássio, Canadá, Rússia e Belarus', why: 'O Brasil importa mais de 95% do potássio que usa, em dólar: o câmbio define o custo da adubação da soja e do milho.',
    news: /pot[aá]ssio|potash|\bkcl\b|nutrien|mosaic|belarus|uralkali|potássio/i,
    examples: ['Potássio', 'Nutrien', 'Mosaic', 'ICL'],
    items: [cmd('CBOT:ZS1!', 'Soja: maior consumidora de potássio', 'Soja'), cmd('CBOT:ZC1!', 'Milho', 'Milho'), cmd('CBOT:UME1!', 'Ureia', 'Ureia'), ...BASE,
      b3('FHER3', 'Heringer'), b3('VITT3', 'Vittia'), b3('SLCE3', 'SLC: compradora'), b3('TTEN3', '3tentos: revenda'), b3('RAIL3', 'Rumo: frete de insumos'),
      ny('NTR', 'Nutrien: maior produtora de potássio'), ny('MOS', 'Mosaic'), ny('ICL', 'ICL'), ny('IPI', 'Intrepid Potash'), ny('SQM', 'SQM'), ny('CMP', 'Compass Minerals'),
      etf('MOO', 'Agronegócio global'), etf('VEGI', 'Produtores agrícolas'),
      CAD, RUB, fx('USDBYN', 'Belarus: grande produtora de potássio', 'Dólar / Rublo bielorrusso'), fx('USDILS', 'Israel: potássio do Mar Morto', 'Dólar / Shekel')],
  },
  {
    key: 'fosfato', label: 'Modo fosfato', short: 'Fosfato', category: 'insumos', emoji: '🪨', c1: '#3a3a1a', c2: '#a0a04a', c3: '#eeee9a',
    desc: 'Fosfatados (MAP, DAP), rocha fosfática e enxofre', why: 'O Brasil importa a maior parte do fósforo e o preço segue Marrocos e China em dólar: o câmbio pesa direto no custo da safra.',
    news: /fosfat|f[oó]sforo|\bmap\b|\bdap\b|phosphate|ocp|mosaic|enxofre|superfosfato/i,
    examples: ['Fosfato', 'Mosaic', 'MAP', 'ICL'],
    items: [cmd('CBOT:ZS1!', 'Soja', 'Soja'), cmd('CBOT:ZC1!', 'Milho', 'Milho'), cmd('CBOT:UME1!', 'Ureia', 'Ureia'), cmd('ICEUS:CT1!', 'Algodão', 'Algodão'), ...BASE,
      b3('FHER3', 'Heringer'), b3('VITT3', 'Vittia'), b3('NUTR3', 'Nutriplant'), b3('SLCE3', 'SLC'), b3('TTEN3', '3tentos'),
      ny('MOS', 'Mosaic: fosfatados, minas no Brasil'), ny('NTR', 'Nutrien'), ny('ICL', 'ICL: fosfatos'), ny('CF', 'CF Industries'), ny('LXU', 'LSB'),
      etf('MOO', 'Agronegócio global'), etf('VEGI', 'Produtores agrícolas'),
      MAD, CNY, SAR, RUB],
  },
  {
    key: 'nitrogenados', label: 'Modo ureia e nitrogenados', short: 'Ureia', category: 'insumos', emoji: '💨', c1: '#0f2a3a', c2: '#3a8aa8', c3: '#9adcf0',
    desc: 'Ureia, amônia, nitrato e o gás natural', why: 'A ureia é feita de gás natural e importada em dólar: câmbio e gás definem o custo do nitrogênio do milho, da cana e do café.',
    news: /ureia|urea|am[oô]nia|nitrogenad|nitrato|sulfato de am|fafen|yara|cf industries/i,
    examples: ['Ureia', 'UME', 'CF Industries', 'Gás natural'],
    items: [cmd('CBOT:UME1!', 'Ureia FOB Oriente Médio', 'Ureia'), cmd('ZCE:UR1!', 'Ureia (China)', 'Ureia China'), cmd('NYMEX:NG1!', 'Gás natural: matéria-prima', 'Gás natural'), cmd('ZCE:MA1!', 'Metanol (China)', 'Metanol'), cmd('CBOT:ZC1!', 'Milho: grande consumidor', 'Milho'), ...BASE,
      b3('PETR4', 'Petrobras: Fafens (ureia)'), b3('UNIP6', 'Unipar: química'), b3('FHER3', 'Heringer'), b3('SMTO3', 'São Martinho: cana'), b3('SLCE3', 'SLC'),
      ny('CF', 'CF Industries: maior produtora de nitrogenados'), ny('NTR', 'Nutrien'), ny('LXU', 'LSB Industries'), ny('MOS', 'Mosaic'), ny('ICL', 'ICL'),
      etf('MOO', 'Agronegócio global'), etf('UNG', 'Gás natural'),
      QAR, SAR, RUB, CNY, EGP],
  },
  {
    key: 'sementes', label: 'Modo sementes e biotecnologia', short: 'Sementes', category: 'insumos', emoji: '🌱', c1: '#1f4a1a', c2: '#4fae3a', c3: '#a8f08a',
    desc: 'Sementes, genética, biológicos e royalties', why: 'Royalties de biotecnologia e insumos de sementes são pagos em dólar: o câmbio define o custo da semente e a receita das sementeiras.',
    news: /sementes?|seeds?|gen[eé]tica|biotecnolog|transg[eê]nic|biol[oó]gicos|corteva|bayer|boa safra/i,
    examples: ['Boa Safra', 'Corteva', 'Sementes', 'Bayer'],
    items: [cmd('CBOT:ZS1!', 'Soja', 'Soja'), cmd('CBOT:ZC1!', 'Milho', 'Milho'), cmd('ICEUS:CT1!', 'Algodão', 'Algodão'), cmd('CBOT:ZW1!', 'Trigo', 'Trigo'), ...BASE,
      b3('SOJA3', 'Boa Safra: sementes de soja'), b3('VITT3', 'Vittia: biológicos'), b3('SLCE3', 'SLC: sementes'), b3('TTEN3', '3tentos'), b3('AGRO3', 'BrasilAgro'),
      ny('CTVA', 'Corteva: Pioneer'), ny('BAYRY', 'Bayer: Monsanto', 'OTC'), ny('FMC', 'FMC'), ny('DE', 'Deere: plantadeiras'), ny('AGCO', 'AGCO: Precision Planting'),
      etf('MOO', 'Agronegócio global'), etf('VEGI', 'Produtores agrícolas'),
      ARS, EUR, CNY],
  },
  {
    key: 'plasticos', label: 'Modo plásticos e petroquímica', short: 'Plásticos', category: 'insumos', emoji: '🧴', c1: '#1f2a4a', c2: '#4a6ad4', c3: '#aabaff',
    desc: 'Nafta, resinas, PET, metanol e a indústria química', why: 'Resinas seguem a nafta e o petróleo em dólar: o câmbio define o custo de embalagens, peças e utilidades de plástico.',
    news: /pl[aá]stic|resina|polietileno|polipropileno|\bpvc\b|\bpet\b|nafta|petroqu[ií]m|braskem|unipar|qu[ií]mica/i,
    examples: ['Braskem', 'Unipar', 'Nafta', 'Dow'],
    items: [cmd('ZCE:TA1!', 'PTA: base do PET', 'PTA'), cmd('ZCE:PX1!', 'Paraxileno', 'Paraxileno'), cmd('ZCE:MA1!', 'Metanol', 'Metanol'), cmd('ZCE:SA1!', 'Barrilha', 'Barrilha'), cmd('ZCE:SH1!', 'Soda cáustica', 'Soda cáustica'), cmd('ICEEUR:BRN1!', 'Brent: matéria-prima', 'Petróleo Brent'), cmd('NYMEX:B01!', 'Propano: matéria-prima', 'Propano'), ...BASE,
      b3('BRKM5', 'Braskem: resinas'), b3('UNIP6', 'Unipar: PVC e soda'), b3('PETR4', 'Petrobras: nafta'), b3('KLBN11', 'Klabin: embalagens'), b3('GRND3', 'Grendene: calçados plásticos'), b3('SNSY5', 'Sansuy: plásticos'),
      ny('BAK', 'Braskem ADR'), ny('DOW', 'Dow'), ny('LYB', 'LyondellBasell'), ny('WLK', 'Westlake: PVC'), ny('OLN', 'Olin: cloro-soda'), ny('EMN', 'Eastman'), ny('AMCR', 'Amcor'),
      etf('XLE', 'Energia'),
      CNY, SAR, EUR, KRW],
  },
)

// ───────── Expansão 2: mais 30 modos (17/12/2026) ─────────
const ISK = fx('USDISK', 'Islândia: pescados', 'Dólar / Coroa islandesa')
const NAD = fx('USDNAD', 'Namíbia: urânio e minerais', 'Dólar / Dólar namibiano')
const SOFT_BASE: MarketItem[] = [cmd('ICEUS:OJ1!', 'Suco de laranja: referência de frutas', 'Suco de laranja'), cmd('NYMEX:HO1!', 'Diesel: frete refrigerado', 'Diesel'), cmd('CBOT:UME1!', 'Ureia: adubo', 'Ureia')]
const CHEM_BASE: MarketItem[] = [cmd('ICEEUR:BRN1!', 'Brent: base da petroquímica', 'Petróleo Brent'), cmd('NYMEX:NG1!', 'Gás natural: energia e matéria-prima', 'Gás natural')]

MARKET_MODES.push(
  // ───────── Agrícolas e pecuárias (+7) ─────────
  {
    key: 'sorgo', label: 'Modo sorgo', short: 'Sorgo', category: 'agro', emoji: '🌾', c1: '#5a2a14', c2: '#b8603a', c3: '#f0a888',
    desc: 'Sorgo, milho, ração e a safrinha', why: 'O sorgo substitui o milho na ração e segue o preço dele em dólar; o câmbio define a margem da safrinha no Centro-Oeste.',
    news: /sorgo|sorghum|safrinha|ra[cç][aã]o|milho/i, examples: ['Sorgo', 'Milho', 'SLC', 'ADM'],
    items: [...AGRO_CORE, cmd('CBOT:ZW1!', 'Trigo: ração alternativa', 'Trigo'), cmd('BMFBOVESPA:CCM1!', 'Milho B3', 'Milho B3'), cmd('BMFBOVESPA:ETH1!', 'Etanol: destino do sorgo', 'Etanol B3'), ...BASE,
      b3('SLCE3', 'SLC: grãos'), b3('TTEN3', '3tentos'), b3('MBRF3', 'MBRF: compradora de ração'), b3('BEEF3', 'Minerva: confinamento'), b3('KEPL3', 'Kepler Weber'),
      ny('ADM', 'ADM: grãos'), ny('BG', 'Bunge'), ny('CTVA', 'Corteva: sementes de sorgo'), ny('ANDE', 'Andersons', 'NASDAQ'),
      etf('CORN', 'ETF de milho'), etf('DBA', 'Cesta agrícola'),
      CNY, MXN, ARS],
  },
  {
    key: 'girassol', label: 'Modo girassol', short: 'Girassol', category: 'agro', emoji: '🌻', c1: '#6b4a00', c2: '#f0b400', c3: '#ffe066',
    desc: 'Óleo de girassol, óleos vegetais e o Mar Negro', why: 'O óleo de girassol vem do Mar Negro e da Argentina e é cotado em dólar; ele disputa espaço com o óleo de soja na gôndola.',
    news: /girassol|sunflower|[oó]leos? vegeta|mar negro|ucr[aâ]nia|r[uú]ssia/i, examples: ['Girassol', 'Óleo de soja', 'Bunge'],
    items: [cmd('CBOT:ZL1!', 'Óleo de soja: concorrente', 'Óleo de soja'), cmd('ICEUS:RS1!', 'Canola', 'Canola'), cmd('MYX:FCPO1!', 'Óleo de palma', 'Óleo de palma'), cmd('ZCE:OI1!', 'Óleo de colza', 'Óleo de colza'), ...BASE,
      b3('MDIA3', 'M. Dias Branco: óleos e gorduras'), b3('CAML3', 'Camil'), b3('ASAI3', 'Assaí'), b3('TTEN3', '3tentos'),
      ny('BG', 'Bunge: óleos'), ny('ADM', 'ADM: óleos'), ny('CTVA', 'Corteva: sementes'),
      etf('DBA', 'Cesta agrícola'),
      UAH, RUB, ARS, EUR],
  },
  {
    key: 'amendoim', label: 'Modo amendoim e castanhas', short: 'Amendoim', category: 'agro', emoji: '🥜', c1: '#5a3418', c2: '#c0844a', c3: '#f0c898',
    desc: 'Amendoim, castanhas, óleos e doces', why: 'O Brasil exporta amendoim (SP é o maior polo) cotado em dólar: o câmbio define a receita do produtor e o custo de doces e snacks.',
    news: /amendoim|peanut|castanha|nozes|\bnuts?\b|pa[cç]oca|snack/i, examples: ['Amendoim', 'Castanhas', 'Hershey'],
    items: [cmd('ZCE:PK1!', 'Amendoim (China)', 'Amendoim'), cmd('CBOT:ZL1!', 'Óleo de soja', 'Óleo de soja'), cmd('ICEUS:SB1!', 'Açúcar: doces', 'Açúcar'), cmd('ICEUS:CC1!', 'Cacau: chocolates', 'Cacau'), ...BASE,
      b3('MDIA3', 'M. Dias Branco: snacks'), b3('CAML3', 'Camil'), b3('SMTO3', 'São Martinho: rotação com a cana'), b3('ASAI3', 'Assaí'),
      ny('JBSS', 'John B. Sanfilippo: nozes', 'NASDAQ'), ny('HSY', 'Hershey: Reese’s'), ny('MDLZ', 'Mondelez', 'NASDAQ'), ny('SJM', 'Smucker: Jif'), ny('ADM', 'ADM'),
      etf('DBA', 'Cesta agrícola'),
      CNY, ARS, INR, EUR],
  },
  {
    key: 'frutas', label: 'Modo frutas', short: 'Frutas', category: 'agro', emoji: '🍎', c1: '#6b1414', c2: '#d63a3a', c3: '#ff9a9a',
    desc: 'Maçã, laranja, frutas de exportação e varejo', why: 'Manga, uva, maçã e limão exportados são vendidos em dólar e euro: o câmbio define a renda do Vale do São Francisco e do Sul.',
    news: /frutas?|fruit|ma[cç][aã]|manga|uva|lim[aã]o|banana|abacate|hortifr|dole|exporta[cç][aã]o de frutas/i, examples: ['Frutas', 'Maçã', 'Dole', 'Limoneira'],
    items: [cmd('ZCE:AP1!', 'Maçã (China)', 'Maçã'), cmd('ZCE:CJ1!', 'Tâmara chinesa (jujuba)', 'Tâmara'), ...SOFT_BASE, ...BASE,
      b3('ASAI3', 'Assaí: hortifrúti'), b3('PCAR3', 'GPA: varejo'), b3('ABEV3', 'Ambev: sucos e bebidas'), b3('VITT3', 'Vittia: insumos'),
      ny('DOLE', 'Dole: frutas'), ny('LMNR', 'Limoneira: limão e abacate', 'NASDAQ'), ny('ALCO', 'Alico: laranja', 'NASDAQ'), ny('KO', 'Coca-Cola: sucos'),
      etf('DBA', 'Cesta agrícola'),
      EUR, GBP, CLP, MXN],
  },
  {
    key: 'melao', label: 'Modo melão e frutas do Nordeste', short: 'Melão', category: 'agro', emoji: '🍈', c1: '#2f5a1a', c2: '#e0a04a', c3: '#ffd49a',
    desc: 'Melão, melancia e frutas irrigadas de exportação', why: 'O Brasil é grande exportador de melão (RN e CE), quase todo para a Europa: o euro e o dólar definem a receita, e frete e adubo pesam no custo.',
    news: /mel[aã]o|melons?|melancia|mossor[oó]|vale do a[cç]u|frutas? (do nordeste|irrigad)|exporta[cç][aã]o de frutas/i, examples: ['Melão', 'Frutas', 'Dole'],
    items: [cmd('ZCE:AP1!', 'Maçã (China): termômetro de frutas', 'Maçã'), ...SOFT_BASE, cmd('NYMEX:NG1!', 'Gás: estufas e fertilizantes na Europa', 'Gás natural'), ...BASE,
      b3('ASAI3', 'Assaí: hortifrúti'), b3('PCAR3', 'GPA: varejo'), b3('VITT3', 'Vittia: insumos de fruticultura'), b3('LOGN3', 'Log-In: cabotagem e contêineres'), b3('RAIL3', 'Rumo'),
      ny('DOLE', 'Dole: frutas frescas'), ny('LMNR', 'Limoneira', 'NASDAQ'), ny('ZIM', 'ZIM: contêiner refrigerado'),
      etf('DBA', 'Cesta agrícola'), etf('BOAT', 'Transporte marítimo'),
      EUR, GBP, CHF],
  },
  {
    key: 'la', label: 'Modo lã e fibras naturais', short: 'Lã', category: 'agro', emoji: '🧶', c1: '#3f3a4a', c2: '#a89ab8', c3: '#e6ddf0',
    desc: 'Lã, algodão, fibras sintéticas e a indústria têxtil', why: 'Lã e algodão são cotados em dólar e concorrem com o poliéster: o câmbio define o custo da indústria têxtil e de vestuário.',
    news: /\bl[aã]\b|wool|ovin|fibras?|t[eê]xt|vestu[aá]rio|confec|fia[cç][aã]o/i, examples: ['Lã', 'Algodão', 'Renner', 'Poliéster'],
    items: [cmd('ICEUS:CT1!', 'Algodão', 'Algodão'), cmd('ZCE:CF1!', 'Algodão (China)', 'Algodão China'), cmd('ZCE:PF1!', 'Fibra de poliéster: concorrente sintético', 'Poliéster'), ...BASE,
      b3('LREN3', 'Renner: vestuário'), b3('CEAB3', 'C&A'), b3('AZZA3', 'Azzas 2154: moda'), b3('CEDO4', 'Cedro Têxtil'), b3('DOHL4', 'Döhler: têxtil'), b3('ALPA4', 'Alpargatas'),
      ny('DE', 'Deere'), ny('ZTS', 'Zoetis: saúde animal'),
      etf('DBA', 'Cesta agrícola'),
      AUD, NZD, UYU, CNY],
  },
  {
    key: 'pescados', label: 'Modo pescados e aquicultura', short: 'Pescados', category: 'agro', emoji: '🐟', c1: '#0a3a4a', c2: '#1f9ab0', c3: '#8fe2f0',
    desc: 'Salmão, tilápia, ração de peixe e frigoríficos de pescado', why: 'O Brasil importa salmão do Chile e exporta tilápia: o dólar define o preço do peixe importado e o custo da ração.',
    news: /pescad|peixe|salm[aã]o|til[aá]pia|aquicult|piscicult|camar[aã]o|sardinha|seafood|fish/i, examples: ['Salmão', 'Tilápia', 'Mowi', 'Camil'],
    items: [...AGRO_CORE, cmd('CBOT:ZS1!', 'Soja: ração de peixe', 'Soja'), cmd('NYMEX:HO1!', 'Diesel: barcos e frete', 'Diesel'), ...BASE,
      b3('CAML3', 'Camil: Coqueiro e Pescador (sardinha e atum)'), b3('ASAI3', 'Assaí'), b3('MBRF3', 'MBRF: proteínas'),
      ny('MHGVY', 'Mowi: maior produtora de salmão', 'OTC'), ny('SALRY', 'SalMar: salmão', 'OTC'), ny('BKFKF', 'Bakkafrost: salmão', 'OTC'), ny('NOMD', 'Nomad Foods: pescados congelados'), ny('ADM', 'ADM: ração'),
      etf('DBA', 'Cesta agrícola'),
      NOK, CLP, ISK, PEN],
  },

  // ───────── Energéticas (+4) ─────────
  {
    key: 'metanol', label: 'Modo metanol', short: 'Metanol', category: 'energia', emoji: '🧪', c1: '#1a2a4a', c2: '#4a74c8', c3: '#a8c4ff',
    desc: 'Metanol, gás natural, biodiesel e química', why: 'O Brasil importa quase todo o metanol que usa no biodiesel e na química, em dólar: o câmbio define o custo da cadeia.',
    news: /metanol|methanol|biodiesel|formalde|qu[ií]mica/i, examples: ['Metanol', 'Methanex', 'Celanese'],
    items: [cmd('ZCE:MA1!', 'Metanol (China)', 'Metanol'), ...CHEM_BASE, cmd('CBOT:ZL1!', 'Óleo de soja: biodiesel', 'Óleo de soja'), ...BASE,
      b3('UNIP6', 'Unipar: química'), b3('BRKM5', 'Braskem'), b3('TTEN3', '3tentos: biodiesel'), b3('DXCO3', 'Dexco: resinas de painéis'),
      ny('MEOH', 'Methanex: maior produtora de metanol', 'NASDAQ'), ny('CE', 'Celanese'), ny('LYB', 'LyondellBasell'), ny('DOW', 'Dow'),
      etf('DBE', 'Cesta de energia'),
      fx('USDTTD', 'Trinidad: grande exportador de metanol', 'Dólar / Dólar de Trinidad'), CNY, SAR, EUR],
  },
  {
    key: 'asfalto', label: 'Modo asfalto e infraestrutura', short: 'Asfalto', category: 'energia', emoji: '🛣️', c1: '#1a1a1a', c2: '#d4a514', c3: '#ffe07a',
    desc: 'Asfalto, óleo combustível, rodovias e construtoras', why: 'O asfalto segue o petróleo em dólar: o câmbio define o custo de pavimentação de concessões e obras públicas.',
    news: /asfalto|asphalt|pavimenta|rodovia|concess[aã]o|infraestrutura|obras/i, examples: ['Asfalto', 'Ecorodovias', 'Motiva', 'Vulcan'],
    items: [cmd('SHFE:BU1!', 'Asfalto (Xangai)', 'Asfalto'), cmd('SHFE:FU1!', 'Óleo combustível', 'Óleo combustível'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), cmd('NYMEX:HO1!', 'Diesel: máquinas', 'Diesel'), ...BASE,
      b3('PETR4', 'Petrobras: produtora de asfalto'), b3('ECOR3', 'Ecorodovias'), b3('MOTV3', 'Motiva (ex-CCR)'), b3('VBBR3', 'Vibra: asfaltos'), b3('MILS3', 'Mills: equipamentos'),
      ny('VMC', 'Vulcan: agregados'), ny('MLM', 'Martin Marietta'), ny('EXP', 'Eagle Materials'), ny('VLO', 'Valero: refino'),
      etf('XLE', 'Energia'),
      CNY, EUR],
  },
  {
    key: 'nafta', label: 'Modo nafta', short: 'Nafta', category: 'energia', emoji: '⚗️', c1: '#2a1a40', c2: '#7a4ad4', c3: '#c8a8ff',
    desc: 'Nafta, petroquímica, propano e aromáticos', why: 'A Braskem importa boa parte da nafta que usa, cotada em dólar: o câmbio define o custo das resinas no Brasil.',
    news: /nafta|naphtha|petroqu[ií]m|eteno|propeno|braskem|arom[aá]tic/i, examples: ['Nafta', 'Braskem', 'Dow'],
    items: [cmd('ICEEUR:BRN1!', 'Brent: base da nafta', 'Petróleo Brent'), cmd('NYMEX:CL1!', 'WTI', 'Petróleo WTI'), cmd('NYMEX:RB1!', 'Gasolina: concorre pela nafta', 'Gasolina'), cmd('NYMEX:B01!', 'Propano: matéria-prima alternativa', 'Propano'), cmd('ZCE:PX1!', 'Paraxileno', 'Paraxileno'), ...BASE,
      b3('BRKM5', 'Braskem: maior compradora de nafta'), b3('PETR4', 'Petrobras: produtora'), b3('UNIP6', 'Unipar'),
      ny('BAK', 'Braskem ADR'), ny('LYB', 'LyondellBasell'), ny('DOW', 'Dow'), ny('WLK', 'Westlake'),
      etf('XLE', 'Energia'), etf('DBE', 'Cesta de energia'),
      SAR, fx('USDINR', 'Índia: exportadora de nafta', 'Dólar / Rúpia'), KRW, EUR],
  },
  {
    key: 'saf', label: 'Modo SAF (combustível sustentável de aviação)', short: 'SAF', category: 'energia', emoji: '🛫', c1: '#0f3a2a', c2: '#2fae7a', c3: '#8ff0c4',
    desc: 'Combustível de aviação sustentável, etanol e óleos', why: 'O SAF usa etanol e óleos vegetais e compete com o querosene, tudo em dólar: o câmbio define se o Brasil vira exportador.',
    news: /\bsaf\b|combust[ií]vel sustent[aá]vel|bioquerosene|avia[cç][aã]o verde|descarboniz.*avia/i, examples: ['SAF', 'Etanol', 'Gevo', 'Embraer'],
    items: [cmd('NYMEX:JET1!', 'Querosene: concorrente', 'Querosene'), cmd('BMFBOVESPA:ETH1!', 'Etanol: rota alcohol-to-jet', 'Etanol B3'), cmd('CBOT:ZL1!', 'Óleo de soja: rota HEFA', 'Óleo de soja'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), ...BASE,
      b3('PETR4', 'Petrobras: coprocessamento'), b3('CSAN3', 'Cosan: Raízen etanol'), b3('SMTO3', 'São Martinho: etanol'), b3('EMBJ3', 'Embraer'),
      ny('GEVO', 'Gevo: SAF de etanol', 'NASDAQ'), ny('DAR', 'Darling: diesel e SAF'), ny('VLO', 'Valero: SAF'), ny('DAL', 'Delta'),
      etf('ICLN', 'Energia limpa', 'NASDAQ'),
      EUR, GBP],
  },

  // ───────── Metálicas e minerais (+12) ─────────
  {
    key: 'molibdenio', label: 'Modo molibdênio', short: 'Molibdênio', category: 'metais', emoji: '🔩', c1: '#26303a', c2: '#5a7890', c3: '#b0c8dc',
    desc: 'Molibdênio, aços especiais e minas de cobre', why: 'O molibdênio sai das minas de cobre e vai em aços especiais e dutos; cotado em dólar, pesa no custo de aço para petróleo.',
    news: /molibd|molybd|a[cç]os? especia|cobre/i, examples: ['Molibdênio', 'Southern Copper', 'Freeport'],
    items: [cmd('COMEX:HG1!', 'Cobre: o molibdênio é subproduto', 'Cobre'), cmd('SHFE:SS1!', 'Aço inox', 'Aço inox'), cmd('COMEX:HRC1!', 'Aço', 'Aço HRC'), ...BASE,
      b3('GGBR4', 'Gerdau: aços especiais'), b3('USIM5', 'Usiminas'), b3('TUPY3', 'Tupy'),
      ny('SCCO', 'Southern Copper: grande produtora de molibdênio'), ny('FCX', 'Freeport: Climax'), ny('CGAU', 'Centerra: molibdênio'), ny('TECK', 'Teck'),
      etf('COPX', 'Mineradoras de cobre'), etf('DBB', 'Metais básicos'),
      CLP, PEN, CNY],
  },
  {
    key: 'tungstenio', label: 'Modo tungstênio', short: 'Tungstênio', category: 'metais', emoji: '🔨', c1: '#2a2a2a', c2: '#7a7a8a', c3: '#cfcfdc',
    desc: 'Tungstênio, ferramentas de corte e defesa', why: 'O tungstênio é cotado em dólar e 80% vem da China: o câmbio pesa no custo de ferramentas, brocas e da indústria de defesa.',
    news: /tungst|wolfr|metal duro|ferramentas de corte|minerais cr[ií]ticos/i, examples: ['Tungstênio', 'Kennametal', 'Almonty'],
    items: [cmd('LME:CO1!', 'Cobalto: liga do metal duro', 'Cobalto'), cmd('COMEX:HRC1!', 'Aço', 'Aço HRC'), ...BASE,
      b3('ROMI3', 'Romi: máquinas-ferramenta'), b3('WEGE3', 'WEG'), b3('EMBJ3', 'Embraer: defesa'),
      ny('KMT', 'Kennametal: ferramentas de metal duro'), ny('ATI', 'ATI: ligas'), ny('MTRN', 'Materion: materiais avançados'), ny('TGOLF', 'Tungsten/Almonty', 'OTC'),
      etf('REMX', 'Metais estratégicos'), etf('XME', 'Metais e mineração'),
      CNY, KRW, fx('USDVND', 'Vietnã: produtor de tungstênio', 'Dólar / Dong')],
  },
  {
    key: 'vanadio', label: 'Modo vanádio', short: 'Vanádio', category: 'metais', emoji: '🧱', c1: '#3a1a2a', c2: '#a04a74', c3: '#eaa8c8',
    desc: 'Vanádio, vergalhão, ligas e baterias de fluxo', why: 'O Brasil tem uma das maiores minas de vanádio (Largo, BA), vendido em dólar: o câmbio define a receita e o custo do aço de alta resistência.',
    news: /van[aá]dio|vanadium|largo|baterias? de fluxo|vergalh/i, examples: ['Vanádio', 'Largo', 'Vergalhão'],
    items: [cmd('SHFE:RB1!', 'Vergalhão: maior uso do vanádio', 'Vergalhão'), cmd('ZCE:SF1!', 'Ferrossilício', 'Ferrossilício'), cmd('COMEX:HRC1!', 'Aço', 'Aço HRC'), ...BASE,
      b3('FESA4', 'Ferbasa: ferroligas'), b3('GGBR4', 'Gerdau: vergalhão'), b3('CSNA3', 'CSN'),
      ny('LGO', 'Largo: vanádio na Bahia', 'NASDAQ'), ny('ATI', 'ATI: ligas de titânio-vanádio'), ny('CRS', 'Carpenter'),
      etf('REMX', 'Metais estratégicos'), etf('SLX', 'Siderurgia'),
      CNY, ZAR, RUB],
  },
  {
    key: 'titanio', label: 'Modo titânio e pigmentos', short: 'Titânio', category: 'metais', emoji: '🛩️', c1: '#2a3a4a', c2: '#6a8ab0', c3: '#c0d4ec',
    desc: 'Titânio, dióxido de titânio (tintas) e aeroespacial', why: 'O dióxido de titânio das tintas e o titânio dos aviões são cotados em dólar: o câmbio define custo de tintas, plásticos e da Embraer.',
    news: /tit[aâ]nio|titanium|di[oó]xido de tit|tio2|pigment|tintas|aeroespacial/i, examples: ['Titânio', 'Tronox', 'Chemours', 'Embraer'],
    items: [cmd('COMEX:ALI1!', 'Alumínio: concorrente aeroespacial', 'Alumínio'), cmd('LME:NI1!', 'Níquel: superligas', 'Níquel'), ...CHEM_BASE, ...BASE,
      b3('EMBJ3', 'Embraer: titânio em aeronaves'), b3('TUPY3', 'Tupy'), b3('BRKM5', 'Braskem: plásticos pigmentados'),
      ny('TROX', 'Tronox: TiO2'), ny('CC', 'Chemours: TiO2'), ny('KRO', 'Kronos: TiO2'), ny('ATI', 'ATI: titânio'), ny('HWM', 'Howmet: peças aeroespaciais'), ny('RIO', 'Rio Tinto: ilmenita'),
      etf('XME', 'Metais e mineração'),
      AUD, ZAR, CNY],
  },
  {
    key: 'grafite', label: 'Modo grafite', short: 'Grafite', category: 'metais', emoji: '✏️', c1: '#141414', c2: '#5a5a5a', c3: '#b8b8b8',
    desc: 'Grafite, eletrodos, baterias e aciarias elétricas', why: 'O Brasil é um dos maiores produtores de grafite natural; cotado em dólar, ele define o custo dos eletrodos das aciarias e das baterias.',
    news: /grafite|graphite|eletrodos?|anodo|baterias?|aciaria/i, examples: ['Grafite', 'GrafTech', 'Baterias'],
    items: [cmd('COMEX:LTH1!', 'Lítio: par nas baterias', 'Lítio'), cmd('LME:SC1!', 'Sucata: aciarias elétricas', 'Sucata de aço'), ...BASE,
      b3('GGBR4', 'Gerdau: aciarias elétricas'), b3('WEGE3', 'WEG: baterias'), b3('FESA4', 'Ferbasa'),
      ny('EAF', 'GrafTech: eletrodos de grafite'), ny('NMG', 'Nouveau Monde Graphite'), ny('SYAAF', 'Syrah Resources', 'OTC'), ny('ALB', 'Albemarle: baterias'), ny('NUE', 'Nucor: aciarias elétricas'),
      etf('LIT', 'Baterias'), etf('REMX', 'Metais estratégicos'),
      CNY, fx('USDMZN', 'Moçambique: grafite', 'Dólar / Metical'), CAD],
  },
  {
    key: 'galio', label: 'Modo gálio e germânio', short: 'Gálio', category: 'metais', emoji: '💡', c1: '#1a2a3a', c2: '#3aa0c8', c3: '#9ae0ff',
    desc: 'Gálio, germânio, semicondutores e LEDs', why: 'Gálio e germânio são cotados em dólar e controlados pela China: restrições de exportação mexem com chips, LEDs e fibra ótica.',
    news: /g[aá]lio|gallium|germ[aâ]nio|germanium|semicondut|chips?|restri[cç][aã]o de exporta/i, examples: ['Gálio', 'AXT', 'Semicondutores'],
    items: [cmd('COMEX:ALI1!', 'Alumínio: gálio é subproduto da alumina', 'Alumínio'), cmd('SHFE:AO1!', 'Alumina (Xangai)', 'Alumina'), cmd('LME:ZS1!', 'Zinco: germânio é subproduto', 'Zinco'), ...BASE,
      b3('CBAV3', 'CBA: alumina'), b3('INTB3', 'Intelbras: eletrônicos'), b3('WEGE3', 'WEG'),
      ny('AXTI', 'AXT: substratos de gálio e germânio', 'NASDAQ'), ny('GLW', 'Corning: fibra ótica'), ny('AA', 'Alcoa: alumina'), ny('NEXA', 'Nexa: zinco'), ny('TECK', 'Teck: germânio'),
      etf('REMX', 'Metais estratégicos'),
      CNY, JPY, KRW, TWD],
  },
  {
    key: 'magnesio', label: 'Modo magnésio', short: 'Magnésio', category: 'metais', emoji: '🔥', c1: '#3a2a1a', c2: '#c8803a', c3: '#ffc890',
    desc: 'Magnésio, ligas leves, refratários e alumínio', why: 'O magnésio vai nas ligas de alumínio e nos refratários do aço; cotado em dólar e concentrado na China, pesa em autopeças e siderurgia.',
    news: /magn[eé]sio|magnesium|refrat[aá]ri|magnesita|ligas leves/i, examples: ['Magnésio', 'Alumínio', 'Ferroligas'],
    items: [cmd('COMEX:ALI1!', 'Alumínio: maior uso do magnésio', 'Alumínio'), cmd('ZCE:SF1!', 'Ferrossilício: processo Pidgeon', 'Ferrossilício'), cmd('COMEX:HRC1!', 'Aço: refratários', 'Aço HRC'), ...BASE,
      b3('CBAV3', 'CBA: ligas de alumínio'), b3('GGBR4', 'Gerdau'), b3('USIM5', 'Usiminas'), b3('MYPK3', 'Iochpe-Maxion: rodas'), b3('FESA4', 'Ferbasa'),
      ny('AA', 'Alcoa'), ny('CENX', 'Century', 'NASDAQ'), ny('ATI', 'ATI'),
      etf('DBB', 'Metais básicos'), etf('REMX', 'Metais estratégicos'),
      CNY, CAD],
  },
  {
    key: 'silicio', label: 'Modo silício metálico', short: 'Silício', category: 'metais', emoji: '🔬', c1: '#2a2a3a', c2: '#6a6ab0', c3: '#c0c0ff',
    desc: 'Silício metálico, ferrossilício, solar e alumínio', why: 'O Brasil exporta silício metálico (MG e BA) cotado em dólar: o câmbio define receita das ferroligas e o custo de painéis e chips.',
    news: /sil[ií]cio|silicon|ferrossil|polissil|ferroglobe|ferbasa/i, examples: ['Silício', 'Ferroglobe', 'Ferbasa'],
    items: [cmd('ZCE:SF1!', 'Ferrossilício (China)', 'Ferrossilício'), cmd('ZCE:SM1!', 'Silício-manganês', 'Silício-manganês'), cmd('COMEX:ALI1!', 'Alumínio: ligas', 'Alumínio'), cmd('COMEX:SI1!', 'Prata: painéis', 'Prata'), ...BASE,
      b3('FESA4', 'Ferbasa: ferrossilício'), b3('CBAV3', 'CBA'), b3('WEGE3', 'WEG: solar'),
      ny('GSM', 'Ferroglobe: silício metálico', 'NASDAQ'), ny('DQ', 'Daqo: polissilício'), ny('FSLR', 'First Solar', 'NASDAQ'),
      etf('TAN', 'Solar', 'AMEX'), etf('REMX', 'Metais estratégicos'),
      CNY, NOK, EUR],
  },
  {
    key: 'bauxita', label: 'Modo bauxita e alumina', short: 'Bauxita', category: 'metais', emoji: '🟫', c1: '#4a200f', c2: '#b0502a', c3: '#f0a080',
    desc: 'Bauxita, alumina e a cadeia do alumínio', why: 'O Brasil é grande produtor de bauxita e alumina (PA e MG), vendidas em dólar: o câmbio define a receita da cadeia do alumínio.',
    news: /bauxita|bauxite|alumina|alum[ií]nio|alunorte|hydro|alcoa|cba/i, examples: ['Bauxita', 'Alumina', 'Alcoa', 'CBA'],
    items: [cmd('SHFE:AO1!', 'Alumina (Xangai)', 'Alumina'), cmd('COMEX:ALI1!', 'Alumínio', 'Alumínio'), cmd('LME:AH1!', 'Alumínio LME', 'Alumínio LME'), cmd('NYMEX:NG1!', 'Gás: energia da refinaria', 'Gás natural'), ...BASE,
      b3('CBAV3', 'CBA: bauxita e alumínio'), b3('VALE3', 'Vale'), b3('RAIL3', 'Rumo'),
      ny('AA', 'Alcoa: bauxita no Brasil'), ny('RIO', 'Rio Tinto'), ny('CENX', 'Century', 'NASDAQ'),
      etf('DBB', 'Metais básicos'), etf('XME', 'Metais e mineração'),
      AUD, NOK, CNY, fx('USDGNF', 'Guiné: maior exportadora de bauxita', 'Dólar / Franco guineano')],
  },
  {
    key: 'cromo', label: 'Modo cromo', short: 'Cromo', category: 'metais', emoji: '✨', c1: '#1a3a3a', c2: '#3a9a9a', c3: '#a0e8e8',
    desc: 'Cromo, ferrocromo e aço inox', why: 'O cromo vai em todo aço inox e é cotado em dólar; a Ferbasa é a única produtora integrada de ferrocromo das Américas.',
    news: /cromo|chrom|ferrocromo|inox|stainless|ferbasa/i, examples: ['Cromo', 'Ferbasa', 'Inox'],
    items: [cmd('SHFE:SS1!', 'Aço inox: maior uso do cromo', 'Aço inox'), cmd('LME:NI1!', 'Níquel: par no inox', 'Níquel'), cmd('ZCE:SF1!', 'Ferrossilício', 'Ferrossilício'), ...BASE,
      b3('FESA4', 'Ferbasa: ferrocromo'), b3('USIM5', 'Usiminas'), b3('WHRL4', 'Whirlpool: inox'),
      ny('SBSW', 'Sibanye: cromo como subproduto'), ny('ATI', 'ATI'), ny('MT', 'ArcelorMittal'), ny('PKX', 'POSCO: inox'),
      etf('SLX', 'Siderurgia'),
      ZAR, CNY, fx('USDKZT', 'Cazaquistão: cromo', 'Dólar / Tenge'), INR],
  },
  {
    key: 'antimonio', label: 'Modo antimônio', short: 'Antimônio', category: 'metais', emoji: '🎯', c1: '#3a1a1a', c2: '#a83a3a', c3: '#f0a0a0',
    desc: 'Antimônio, retardantes de chama, baterias e defesa', why: 'O antimônio é cotado em dólar e quase todo vem da China e da Rússia: restrições de exportação disparam o custo de baterias e munição.',
    news: /antim[oô]nio|antimony|retardante|minerais cr[ií]ticos|restri[cç][aã]o de exporta/i, examples: ['Antimônio', 'US Antimony', 'Perpetua'],
    items: [cmd('LME:PB1!', 'Chumbo: baterias chumbo-antimônio', 'Chumbo'), cmd('COMEX:GC1!', 'Ouro: subproduto das minas', 'Ouro'), ...BASE,
      b3('EMBJ3', 'Embraer: defesa'), b3('BRKM5', 'Braskem: retardantes em plásticos'),
      ny('UAMY', 'United States Antimony'), ny('PPTA', 'Perpetua Resources', 'NASDAQ'), ny('ENS', 'EnerSys: baterias'),
      etf('REMX', 'Metais estratégicos'),
      CNY, RUB, fx('USDTJS', 'Tadjiquistão: antimônio', 'Dólar / Somoni')],
  },
  {
    key: 'rodio', label: 'Modo ródio e metais do grupo da platina', short: 'Ródio', category: 'metais', emoji: '💎', c1: '#3a2a3a', c2: '#a080a8', c3: '#e8d0f0',
    desc: 'Ródio, irídio, platina e paládio', why: 'O ródio é o metal mais caro do mundo, cotado em dólar e quase todo da África do Sul: rand e dólar definem o custo dos catalisadores.',
    news: /r[oó]dio|rhodium|ir[ií]dio|iridium|pgm|grupo da platina|catalisad/i, examples: ['Ródio', 'Platina', 'Sibanye'],
    items: [cmd('NYMEX:PL1!', 'Platina', 'Platina'), cmd('NYMEX:PA1!', 'Paládio', 'Paládio'), cmd('COMEX:GC1!', 'Ouro', 'Ouro'), ...BASE,
      b3('LEVE3', 'Mahle: autopeças'), b3('VIVA3', 'Vivara: joias'),
      ny('SBSW', 'Sibanye-Stillwater'), ny('IMPUY', 'Impala Platinum', 'OTC'), ny('ANGPY', 'Valterra (Anglo Platinum)', 'OTC'),
      etf('PPLT', 'Platina física'), etf('PALL', 'Paládio físico'), etf('DBP', 'Metais preciosos'),
      ZAR, RUB, NAD],
  },

  // ───────── Florestais e insumos (+7) ─────────
  {
    key: 'vidro', label: 'Modo vidro', short: 'Vidro', category: 'insumos', emoji: '🪟', c1: '#0f3a4a', c2: '#4ab0d0', c3: '#a8eaff',
    desc: 'Vidro plano, barrilha, garrafas e construção', why: 'A barrilha do vidro é importada em dólar e os fornos usam gás: o câmbio pesa no custo de garrafas, janelas e painéis solares.',
    news: /vidro|glass|barrilha|garrafas?|cebrace|vidra[cç]/i, examples: ['Vidro', 'O-I Glass', 'Corning'],
    items: [cmd('ZCE:FG1!', 'Vidro plano (China)', 'Vidro'), cmd('ZCE:SA1!', 'Barrilha: matéria-prima', 'Barrilha'), cmd('NYMEX:NG1!', 'Gás: fornos', 'Gás natural'), ...BASE,
      b3('ABEV3', 'Ambev: garrafas'), b3('CYRE3', 'Cyrela: construção'), b3('MRVE3', 'MRV'), b3('WEGE3', 'WEG: solar'),
      ny('OI', 'O-I Glass: garrafas'), ny('GLW', 'Corning: vidros especiais'), ny('FSLR', 'First Solar: vidro solar', 'NASDAQ'),
      etf('TAN', 'Solar', 'AMEX'),
      CNY, EUR, fx('USDTRY', 'Turquia: barrilha e vidro', 'Dólar / Lira turca')],
  },
  {
    key: 'soda', label: 'Modo soda cáustica e cloro', short: 'Soda', category: 'insumos', emoji: '🧼', c1: '#1a3a1a', c2: '#4ab04a', c3: '#a8f0a8',
    desc: 'Soda cáustica, cloro, barrilha e saneamento', why: 'A soda cáustica é usada na alumina, na celulose e no saneamento e é importada em dólar: o câmbio pesa em toda a indústria.',
    news: /soda c[aá]ustica|cloro|cloro-soda|unipar|saneamento|barrilha|caustic/i, examples: ['Unipar', 'Soda', 'Olin'],
    items: [cmd('ZCE:SH1!', 'Soda cáustica (China)', 'Soda cáustica'), cmd('ZCE:SA1!', 'Barrilha', 'Barrilha'), cmd('SHFE:AO1!', 'Alumina: grande consumidora', 'Alumina'), cmd('SHFE:SP1!', 'Celulose: consumidora', 'Celulose'), ...BASE,
      b3('UNIP6', 'Unipar: cloro-soda'), b3('BRKM5', 'Braskem: cloro-soda'), b3('SUZB3', 'Suzano: compradora'), b3('CBAV3', 'CBA: compradora'), b3('SAPR11', 'Sanepar: cloro'), b3('CSMG3', 'Copasa: cloro'),
      ny('OLN', 'Olin: cloro-soda'), ny('WLK', 'Westlake'), ny('OXY', 'Occidental: OxyChem'),
      etf('XLE', 'Energia'),
      CNY, EUR],
  },
  {
    key: 'poliester', label: 'Modo poliéster e fibras sintéticas', short: 'Poliéster', category: 'insumos', emoji: '👕', c1: '#2a1a4a', c2: '#7a4ad4', c3: '#d0b0ff',
    desc: 'Poliéster, PTA, paraxileno e vestuário', why: 'O poliéster é feito de petróleo e importado da Ásia em dólar: o câmbio pesa no custo de roupas, tecidos e garrafas PET.',
    news: /poli[eé]ster|polyester|fibras? sint|pta|paraxileno|t[eê]xt|vestu[aá]rio/i, examples: ['Poliéster', 'Renner', 'PTA'],
    items: [cmd('ZCE:PF1!', 'Fibra de poliéster (China)', 'Poliéster'), cmd('ZCE:TA1!', 'PTA', 'PTA'), cmd('ZCE:PX1!', 'Paraxileno', 'Paraxileno'), cmd('ICEUS:CT1!', 'Algodão: concorrente', 'Algodão'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), ...BASE,
      b3('LREN3', 'Renner'), b3('CEAB3', 'C&A'), b3('AZZA3', 'Azzas 2154'), b3('CEDO4', 'Cedro Têxtil'), b3('DOHL4', 'Döhler'), b3('VULC3', 'Vulcabras'),
      ny('EMN', 'Eastman'), ny('DD', 'DuPont'),
      etf('XLE', 'Energia'),
      CNY, INR, VND, fx('USDBDT', 'Bangladesh: confecção', 'Dólar / Taka')],
  },
  {
    key: 'pvc', label: 'Modo PVC e construção', short: 'PVC', category: 'insumos', emoji: '🚿', c1: '#1a2a5a', c2: '#3a6ae0', c3: '#a8c0ff',
    desc: 'PVC, cloro, tubos e construção civil', why: 'O PVC segue o preço internacional em dólar: o câmbio define o custo de tubos, conexões e esquadrias das construtoras.',
    news: /\bpvc\b|tubos|conex[oõ]es|constru[cç][aã]o civil|unipar|braskem|vinil/i, examples: ['PVC', 'Unipar', 'Westlake', 'MRV'],
    items: [cmd('ZCE:SH1!', 'Soda cáustica: coproduto do PVC', 'Soda cáustica'), cmd('NYMEX:NG1!', 'Gás: eteno', 'Gás natural'), cmd('ICEEUR:BRN1!', 'Brent', 'Petróleo Brent'), ...BASE,
      b3('UNIP6', 'Unipar: PVC'), b3('BRKM5', 'Braskem: PVC'), b3('MRVE3', 'MRV'), b3('CYRE3', 'Cyrela'), b3('TEND3', 'Tenda'), b3('DIRR3', 'Direcional'),
      ny('WLK', 'Westlake: PVC'), ny('OLN', 'Olin'), ny('BAK', 'Braskem ADR'),
      etf('XLE', 'Energia'),
      CNY, EUR],
  },
  {
    key: 'cimento', label: 'Modo cimento e agregados', short: 'Cimento', category: 'insumos', emoji: '🏗️', c1: '#3a3a3a', c2: '#8a8a7a', c3: '#d8d8c8',
    desc: 'Cimento, agregados, energia e construção', why: 'Fornos de cimento usam coque de petróleo e carvão em dólar: o câmbio pesa no custo do cimento e das construtoras.',
    news: /cimento|cement|agregados|concreto|votorantim|intercement|constru[cç][aã]o civil/i, examples: ['Cimento', 'Cemex', 'Vulcan', 'MRV'],
    items: [cmd('ICEEUR:ATW1!', 'Carvão: combustível do forno', 'Carvão API2'), cmd('NYMEX:HO1!', 'Diesel: frete', 'Diesel'), cmd('SHFE:RB1!', 'Vergalhão: par do concreto', 'Vergalhão'), ...BASE,
      b3('MRVE3', 'MRV'), b3('CYRE3', 'Cyrela'), b3('TEND3', 'Tenda'), b3('DIRR3', 'Direcional'), b3('EZTC3', 'EZTec'), b3('ETER3', 'Eternit'), b3('PTBL3', 'Portobello'),
      ny('CX', 'Cemex'), ny('VMC', 'Vulcan'), ny('MLM', 'Martin Marietta'), ny('EXP', 'Eagle Materials'), ny('KNF', 'Knife River'), ny('LOMA', 'Loma Negra (Argentina)'),
      etf('XME', 'Metais e mineração'),
      MXN, EUR, ARS],
  },
  {
    key: 'enxofre', label: 'Modo enxofre e ácido sulfúrico', short: 'Enxofre', category: 'insumos', emoji: '🟡', c1: '#5a5000', c2: '#e0cc1e', c3: '#fff27a',
    desc: 'Enxofre, ácido sulfúrico, fosfatados e mineração', why: 'O Brasil importa quase todo o enxofre, em dólar, para fazer fertilizante fosfatado e processar minérios: o câmbio pesa na safra e na mineração.',
    news: /enxofre|sulfur|[aá]cido sulf[uú]rico|fosfat|refinar/i, examples: ['Enxofre', 'Mosaic', 'Fosfato'],
    items: [cmd('ICEEUR:BRN1!', 'Brent: enxofre sai do refino', 'Petróleo Brent'), cmd('NYMEX:NG1!', 'Gás: enxofre do gás ácido', 'Gás natural'), cmd('CBOT:UME1!', 'Ureia', 'Ureia'), cmd('CBOT:ZS1!', 'Soja', 'Soja'), ...BASE,
      b3('FHER3', 'Heringer'), b3('PETR4', 'Petrobras: produtora de enxofre'), b3('BRKM5', 'Braskem'), b3('UNIP6', 'Unipar'), b3('VALE3', 'Vale'),
      ny('MOS', 'Mosaic: maior compradora de enxofre'), ny('NTR', 'Nutrien'), ny('ICL', 'ICL'), ny('FCX', 'Freeport: ácido sulfúrico'),
      etf('MOO', 'Agronegócio global'),
      SAR, AED, QAR, CNY],
  },
  {
    key: 'gases', label: 'Modo gases industriais', short: 'Gases', category: 'insumos', emoji: '🫧', c1: '#0f2a4a', c2: '#3a8ae0', c3: '#a8d0ff',
    desc: 'Oxigênio, nitrogênio, hélio, CO2 e hidrogênio', why: 'Gases industriais dependem de energia e de hélio importado em dólar: o câmbio pesa em siderurgia, hospitais, alimentos e chips.',
    news: /gases industriais|oxig[eê]nio|h[eé]lio|helium|\bco2\b|white martins|air liquide|linde|air products/i, examples: ['Linde', 'Air Products', 'Hélio'],
    items: [cmd('NYMEX:NG1!', 'Gás natural: hélio e hidrogênio', 'Gás natural'), cmd('COMEX:HRC1!', 'Aço: maior consumidor de oxigênio', 'Aço HRC'), ...BASE,
      b3('GGBR4', 'Gerdau: consumidora'), b3('USIM5', 'Usiminas'), b3('ABEV3', 'Ambev: CO2'), b3('UNIP6', 'Unipar: hidrogênio'),
      ny('LIN', 'Linde: White Martins', 'NASDAQ'), ny('APD', 'Air Products'), ny('AIQUY', 'Air Liquide', 'OTC'),
      etf('XLE', 'Energia'),
      QAR, EUR],
  },
)

/** Modos que já existiam e continuam com telas próprias (aparecem na tela de Modos junto com os novos). */
export const LEGACY_MODES = [
  { key: 'cafe', label: 'Modo café', short: 'Café', category: 'agro' as MarketCategory, emoji: '☕', c1: '#3f2717', c2: '#b07a4a', desc: 'Contratos, saca e câmbio do café', home: '/cafe' },
  { key: 'aco', label: 'Modo aço', short: 'Aço', category: 'metais' as MarketCategory, emoji: '🏗️', c1: '#262b31', c2: '#9aa3ad', desc: 'Minério, aço, metais e siderúrgicas', home: '/aco' },
]
export const CURRENCY_MODES = [
  { key: 'cambio', label: 'Modo câmbio', short: 'Câmbio', emoji: '💱', c1: '#1d1446', c2: '#7b61ff', desc: 'A plataforma inteira só com moedas', home: '/mercado' },
  { key: 'usdt', label: 'Modo USDT', short: 'USDT', emoji: '🪙', c1: '#0b4232', c2: '#26a17b', desc: 'Para quem converte reais em USDT', home: '/usdt' },
]

export const marketByKey = (k: string | null | undefined) => MARKET_MODES.find((m) => m.key === k) ?? null
export const isDollarNews = (t: string) => DOLLAR_RE.test(t)
