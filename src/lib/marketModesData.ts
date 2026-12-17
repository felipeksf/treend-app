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
