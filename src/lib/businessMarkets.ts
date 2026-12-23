/* Treend Empresas: avatares dos demais mercados, por classe de ativo.
   Cada linha traz o ativo lido, a relação dele com o mercado e os cargos próprios daquele setor.
   Relação vazia: o mercado tem contrato próprio. "$" no começo: o ativo é um custo, então todos leem o lado da compra.
   Sem imports de execução, para os testes do Node carregarem este arquivo direto. */
import type { AssetClass, PlatformId } from './business'
import type { MarketMode } from './marketModesData'
import type { BusinessMode, ModeRole } from './businessModes'

type Row = [asset: string, relation: string, first: string, second?: string]

const CCM = 'BMFBOVESPA:CCM1!', BGI = 'BMFBOVESPA:BGI1!', ETH = 'BMFBOVESPA:ETH1!', ZW = 'CBOT:ZW1!', ZS = 'CBOT:ZS1!', BRN = 'ICEEUR:BRN1!', ATW = 'ICEEUR:ATW1!'
const HG = 'COMEX:HG1!', GC = 'COMEX:GC1!', PL = 'NYMEX:PL1!', SF = 'ZCE:SF1!', FEF = 'SGX:FEF1!', FCPO = 'MYX:FCPO1!', AP = 'ZCE:AP1!', RS = 'ICEUS:RS1!'
const b3 = (t: string) => `BMFBOVESPA:${t}`, nas = (t: string) => `NASDAQ:${t}`, ny = (t: string) => `NYSE:${t}`, cr = (t: string) => `BINANCE:${t}USDT`

/** Mercados físicos: [ativo, relação, quem vende, quem compra]. */
const PHYSICAL: Record<string, Row> = {
  // Agrícolas e pecuárias
  algodao: ['ICEUS:CT1!', '', 'Cotonicultor', 'Comprador de Fiação'],
  trigo: [ZW, '', 'Triticultor', 'Comprador de Moinho'],
  laranja: ['ICEUS:OJ1!', '', 'Citricultor', 'Comprador de Sucos'],
  cacau: ['ICEUS:CC1!', '', 'Cacauicultor', 'Comprador de Chocolateria'],
  frango: [CCM, '$o milho é a base da ração das aves', 'Avicultor', 'Comprador de Aves'],
  suinos: [CCM, '$o milho é a base da ração dos suínos', 'Suinocultor', 'Comprador de Carne Suína'],
  bezerro: [BGI, 'o boi gordo é o destino do bezerro e influencia a reposição', 'Criador', 'Recriador'],
  lacteos: [CCM, '$o milho pesa na alimentação do rebanho leiteiro', 'Produtor de Leite', 'Comprador de Laticínio'],
  ovos: [CCM, '$o milho é a base da ração das poedeiras', 'Produtor de Ovos', 'Comprador de Ovos'],
  arroz: [ZW, 'o trigo é o cereal com índice mais próximo do arroz na mesa do consumidor', 'Rizicultor', 'Comprador de Beneficiadora'],
  aveia: [ZW, 'o trigo é a referência dos cereais de inverno', 'Produtor de Aveia', 'Comprador de Cereais'],
  canola: [RS, '', 'Produtor de Canola', 'Comprador de Óleo de Canola'],
  palma: [FCPO, '', 'Produtor de Palma', 'Comprador de Óleos Vegetais'],
  cevada: [ZW, 'o trigo é a referência de preço para a cevada', 'Produtor de Cevada', 'Comprador de Cervejaria'],
  tabaco: [CCM, 'o milho divide área e rotação com o tabaco no Sul', 'Fumicultor', 'Comprador de Tabaco'],
  racao: [CCM, '$o milho é o principal ingrediente da ração', 'Gerente de Fábrica de Ração', 'Comprador de Insumos'],
  sorgo: [CCM, 'o sorgo costuma ser negociado com referência no milho', 'Produtor de Sorgo', 'Comprador de Sorgo'],
  girassol: [RS, 'a canola é a oleaginosa com índice mais próxima do girassol', 'Produtor de Girassol', 'Comprador de Óleo de Girassol'],
  amendoim: ['ZCE:PK1!', '', 'Produtor de Amendoim', 'Comprador de Castanhas'],
  frutas: [AP, 'a maçã da China é a fruta com contrato e índice na Treend', 'Fruticultor', 'Comprador de Hortifrúti'],
  melao: [AP, 'a maçã da China é a fruta com contrato e índice na Treend', 'Produtor de Melão', 'Importador de Frutas'],
  la: ['ICEUS:CT1!', 'o algodão é a fibra natural de referência', 'Ovinocultor', 'Comprador de Fibras'],
  pescados: [CCM, '$o milho entra na ração da aquicultura', 'Piscicultor', 'Comprador de Pescados'],
  // Energéticas
  derivados: [BRN, 'o Brent é a matéria-prima do refino', 'Vendedor de Combustíveis', 'Dono de Posto'],
  gas: [BRN, 'parte dos contratos de gás é indexada ao Brent', 'Comercializador de Gás', 'Comprador de Gás Industrial'],
  carvao: [ATW, '', 'Vendedor de Carvão', 'Comprador de Termelétrica'],
  etanol: [ETH, '', 'Vendedor da Usina', 'Comprador de Distribuidora'],
  querosene: [BRN, 'o Brent é a matéria-prima do querosene de aviação', 'Distribuidor de QAV', 'Gestor de Combustível Aéreo'],
  glp: [BRN, 'o Brent influencia o custo do GLP', 'Distribuidor de GLP', 'Dono de Revenda de Gás'],
  bunker: [BRN, 'o Brent é a matéria-prima do óleo combustível', 'Fornecedor de Bunker', 'Armador'],
  uranio: [ny('LEU'), 'a Centrus é uma empresa de combustível nuclear', 'Fornecedor de Combustível Nuclear', 'Comprador de Usina Nuclear'],
  eletrica: [b3('AXIA3'), 'a Axia (ex-Eletrobras) é uma grande geradora do país', 'Comercializador de Energia', 'Gestor de Energia da Indústria'],
  solar: ['COMEX:SI1!', '$a prata é usada nas células dos painéis', 'Integrador Solar', 'Comprador de Painéis'],
  eolica: [HG, '$o cobre é usado em geradores e cabos', 'Desenvolvedor de Parque Eólico', 'Comprador de Turbinas'],
  carbono: [ATW, 'o carvão é uma das maiores fontes de emissão', 'Desenvolvedor de Créditos', 'Gestor de Emissões'],
  biodiesel: [FCPO, '$o óleo vegetal é a matéria-prima do biodiesel', 'Gerente de Usina de Biodiesel', 'Comprador de Biodiesel'],
  hidrogenio: [PL, '$a platina é usada em eletrolisadores e células a combustível', 'Desenvolvedor de Hidrogênio', 'Comprador de Eletrolisadores'],
  metanol: [BRN, 'o petróleo é referência para a petroquímica', 'Vendedor de Metanol', 'Comprador de Metanol'],
  asfalto: [BRN, 'o asfalto sai do refino do petróleo', 'Fornecedor de Asfalto', 'Gestor de Pavimentação'],
  nafta: [BRN, 'a nafta sai do refino do petróleo', 'Vendedor de Nafta', 'Comprador de Central Petroquímica'],
  saf: [ETH, '$o etanol é uma das rotas de produção do SAF', 'Desenvolvedor de SAF', 'Comprador de Combustível Sustentável'],
  // Metálicas e minerais
  minerio: [FEF, '', 'Vendedor da Mineradora', 'Comprador de Siderúrgica'],
  prata: ['COMEX:SI1!', '', 'Vendedor de Prata', 'Comprador de Joias de Prata'],
  cobre: [HG, '', 'Vendedor de Cobre', 'Comprador de Fios e Cabos'],
  aluminio: [ny('AA'), 'a Alcoa é uma grande produtora de alumínio', 'Vendedor de Alumínio', 'Comprador de Latas e Perfis'],
  niquel: [HG, 'o cobre é o metal industrial com índice na Treend', 'Vendedor de Níquel', 'Comprador de Ligas'],
  zinco: [HG, 'o cobre é o metal industrial com índice na Treend', 'Vendedor de Zinco', 'Comprador de Galvanização'],
  platina: [PL, '', 'Vendedor de Platina', 'Comprador de Catalisadores'],
  paladio: ['NYMEX:PA1!', '', 'Vendedor de Paládio', 'Comprador da Indústria Automotiva'],
  litio: [ny('ALB'), 'a Albemarle é uma grande produtora de lítio', 'Vendedor de Lítio', 'Comprador de Baterias'],
  terras_raras: [ny('MP'), 'a MP Materials produz terras raras', 'Vendedor de Terras Raras', 'Comprador de Ímãs'],
  estanho: [HG, 'o cobre é o metal industrial com índice na Treend', 'Vendedor de Estanho', 'Comprador de Solda'],
  chumbo: [HG, 'o cobre é o metal industrial com índice na Treend', 'Reciclador de Chumbo', 'Fabricante de Baterias'],
  cobalto: [HG, 'parte do cobalto é subproduto da mineração de cobre', 'Vendedor de Cobalto', 'Comprador de Superligas'],
  manganes: ['ZCE:SM1!', '', 'Vendedor de Ferroligas', 'Comprador de Aciaria'],
  niobio: [SF, 'o ferrossilício é a ferroliga com índice na Treend', 'Vendedor de Nióbio', 'Comprador de Aços Especiais'],
  sucata: [b3('GGBR4'), 'a Gerdau usa sucata na produção de aço', 'Vendedor de Sucata', 'Comprador de Sucata'],
  inox: [FEF, 'o minério de ferro é uma referência para a cadeia do aço', 'Distribuidor de Inox', 'Comprador de Inox'],
  molibdenio: [HG, 'parte do molibdênio é subproduto do cobre', 'Vendedor de Molibdênio', 'Comprador de Ligas Resistentes'],
  tungstenio: [HG, 'o cobre é o metal industrial com índice na Treend', 'Vendedor de Tungstênio', 'Comprador de Ferramentas de Corte'],
  vanadio: [SF, 'o ferrossilício é a ferroliga com índice na Treend', 'Vendedor de Vanádio', 'Comprador de Aços Estruturais'],
  titanio: [HG, 'o cobre é o metal industrial com índice na Treend', 'Vendedor de Titânio', 'Comprador de Pigmentos'],
  grafite: [ny('ALB'), 'a Albemarle produz lítio, que divide com o grafite o mercado de baterias', 'Vendedor de Grafite', 'Comprador de Ânodos'],
  galio: [ny('AA'), 'o gálio é obtido no processo da alumina, produzida pela Alcoa', 'Vendedor de Gálio', 'Comprador de Eletrônicos'],
  magnesio: [SF, '$o ferrossilício é usado na produção do magnésio', 'Gerente de Produção de Magnésio', 'Comprador de Magnésio'],
  silicio: [SF, 'o ferrossilício é a liga de silício com índice na Treend', 'Vendedor de Silício', 'Comprador de Silicones'],
  bauxita: [ny('AA'), 'a Alcoa produz bauxita, alumina e alumínio', 'Vendedor de Bauxita', 'Comprador de Alumina'],
  cromo: [SF, 'o ferrossilício é a ferroliga com índice na Treend', 'Vendedor de Cromo', 'Comprador de Ferrocromo'],
  antimonio: [GC, 'parte do antimônio sai de minas de ouro', 'Vendedor de Antimônio', 'Comprador de Retardantes de Chama'],
  rodio: [PL, 'o ródio é extraído junto com a platina', 'Vendedor de Ródio', 'Comprador de Autocatalisadores'],
  // Florestais e insumos
  celulose: [b3('SUZB3'), 'a Suzano é uma grande produtora de celulose', 'Vendedor de Celulose', 'Comprador de Papel'],
  fertilizantes: ['ZCE:UR1!', 'a ureia é o fertilizante com índice na Treend', 'Distribuidor de Fertilizantes', 'Comprador de Adubo da Fazenda'],
  defensivos: [ZS, 'a soja é a maior consumidora de defensivos', 'Revendedor de Defensivos', 'Comprador de Defensivos'],
  borracha: ['SGX:TF1!', '', 'Seringueiro', 'Comprador de Pneus'],
  madeira: [b3('DXCO3'), 'a Dexco produz painéis de madeira', 'Produtor Florestal', 'Comprador de Móveis'],
  embalagens: [b3('KLBN4'), 'a Klabin é uma grande fabricante de papel e embalagens', 'Vendedor de Embalagens', 'Comprador de Embalagens'],
  potassio: [ZS, 'a soja é uma grande consumidora de potássio', 'Distribuidor de Potássio', 'Comprador de Cloreto de Potássio'],
  fosfato: [ZS, 'a soja é uma grande consumidora de fosfato', 'Distribuidor de Fosfato', 'Comprador de MAP'],
  nitrogenados: ['ZCE:UR1!', '', 'Distribuidor de Ureia', 'Comprador de Nitrogenados'],
  sementes: [ZS, 'a soja é um dos maiores mercados de sementes', 'Sementeiro', 'Comprador de Sementes'],
  plasticos: [BRN, '$o petróleo é a base das resinas', 'Transformador de Plásticos', 'Comprador de Resinas'],
  vidro: [BRN, '$a energia pesa no custo do forno', 'Gerente de Vidraria', 'Comprador de Vidro'],
  soda: [b3('UNIP6'), 'a Unipar produz soda cáustica e cloro', 'Vendedor de Soda', 'Comprador de Químicos'],
  poliester: [BRN, '$o petróleo é a base das fibras sintéticas', 'Gerente de Tecelagem', 'Comprador de Fios Sintéticos'],
  pvc: [b3('UNIP6'), 'a Unipar produz PVC', 'Vendedor de PVC', 'Comprador de Tubos e Conexões'],
  cimento: [ATW, '$o carvão é um dos combustíveis do forno', 'Gerente de Cimenteira', 'Comprador de Concreteira'],
  enxofre: [BRN, 'o enxofre é recuperado no refino do petróleo', 'Vendedor de Enxofre', 'Comprador de Ácido Sulfúrico'],
  gases: [nas('LIN'), 'a Linde é uma grande produtora de gases industriais', 'Vendedor de Gases', 'Comprador de Gases Medicinais'],
}

/** Mercados financeiros: [ativo, relação, cargo do setor]. */
const FINANCIAL: Record<string, Row> = {
  // Ações B3
  bancos: [b3('ITUB4'), '', 'Tesoureiro de Banco'], varejo: [b3('MGLU3'), '', 'Diretor de Varejo'], construcao: [b3('CYRE3'), '', 'Incorporador'],
  eletricas: [b3('AXIA3'), '', 'Diretor de Elétrica'], saneamento: [b3('SBSP3'), '', 'Gestor de Saneamento'], seguros: [b3('BBSE3'), '', 'Corretor de Seguros'],
  saude: [b3('RDOR3'), '', 'Administrador Hospitalar'], telecom: [b3('VIVT3'), '', 'Gestor de Telecom'], shoppings: [b3('MULT3'), '', 'Superintendente de Shopping'],
  logistica: [b3('RAIL3'), '', 'Diretor de Logística'], educacao: [b3('COGN3'), '', 'Mantenedor de Ensino'], turismo: [b3('AZUL3'), '', 'Dono de Agência de Viagens'],
  infra: [b3('MOTV3'), '', 'Gestor de Concessão'], estatais: [b3('BBAS3'), '', 'Relações com Investidores'], exportadoras: [b3('VALE3'), '', 'Diretor de Exportação'],
  smallcaps_b3: [b3('CURY3'), '', 'Fundador de Empresa Listada'], agro_b3: [b3('SLCE3'), '', 'Diretor de Grupo Agrícola'], petro_b3: [b3('PRIO3'), '', 'Engenheiro de Petróleo'],
  bens_capital: [b3('WEGE3'), '', 'Diretor Industrial'], locadoras: [b3('RENT3'), '', 'Gestor de Locadora'], holdings: [b3('ITSA4'), '', 'Gestor de Holding Familiar'],
  // Stocks
  bigtechs: [nas('AAPL'), '', 'Executivo de Tecnologia'], semis: [nas('NVDA'), '', 'Engenheiro de Chips'], software: [ny('ORCL'), '', 'Diretor de Software'],
  bancos_eua: [ny('JPM'), '', 'Banker Internacional'], farma: [ny('LLY'), '', 'Executivo Farmacêutico'], defesa: [ny('LMT'), '', 'Gestor Aeroespacial'],
  consumo_eua: [nas('WMT'), '', 'Gestor de Bens de Consumo'], reits: [ny('PLD'), '', 'Investidor Imobiliário nos EUA'], dividendos_eua: [ny('KO'), '', 'Planejador de Renda em Dólar'],
  fintechs: [nas('PYPL'), '', 'Fundador de Fintech'], quantica: [ny('IONQ'), '', 'Pesquisador de Computação Quântica'], robotica: [nas('ISRG'), '', 'Engenheiro de Automação'],
  games: [ny('RBLX'), '', 'Produtor de Games'], midia: [nas('NFLX'), '', 'Produtor de Streaming'], viagens: [nas('BKNG'), '', 'Executivo de Turismo'],
  luxo: [ny('TPR'), '', 'Diretor de Marca de Luxo'], cannabis: [nas('TLRY'), '', 'Executivo de Cannabis Medicinal'], carros: [nas('TSLA'), '', 'Dono de Concessionária'],
  energia_limpa: [nas('FSLR'), '', 'Empreendedor de Energia Limpa'], industriais: [ny('CAT'), '', 'Comprador de Máquinas'], utilities_eua: [ny('VZ'), '', 'Gestor de Infraestrutura nos EUA'],
  china: [FEF, 'o minério de ferro reflete a demanda da China, a maior compradora. As ações chinesas ainda não têm leitura no conector', 'Importador da China'],
  biotech: [nas('VRTX'), '', 'Pesquisador de Biotecnologia'], nuclear: [ny('OKLO'), '', 'Engenheiro Nuclear'], ciberseguranca: [nas('CRWD'), '', 'Diretor de Segurança da Informação'],
  datacenters: [ny('VRT'), '', 'Gestor de Data Center'], ecommerce: [nas('AMZN'), '', 'Dono de E-commerce'],
  asia_tech: [nas('NVDA'), 'a Nvidia depende das fábricas de chips da Ásia. As ações asiáticas ainda não têm leitura no conector', 'Importador de Eletrônicos'],
  petroleo_eua: [ny('XOM'), '', 'Executivo de Óleo e Gás'], gestoras: [ny('BLK'), '', 'Sócio de Gestora'], seguros_eua: [ny('CB'), '', 'Corretor de Resseguros'],
  // Cripto
  bitcoin: [cr('BTC'), '', 'Tesoureiro de Bitcoin'], ethereum: [cr('ETH'), '', 'Desenvolvedor Web3'], solana: [cr('SOL'), '', 'Fundador de Projeto Solana'],
  defi: [cr('AAVE'), '', 'Gestor de DeFi'], ia_cripto: [cr('TAO'), '', 'Desenvolvedor de IA Descentralizada'], memecoins: [cr('PEPE'), '', 'Criador de Comunidade'],
  rwa: [cr('ONDO'), '', 'Estruturador de Tokens'], cripto_acoes: [nas('COIN'), '', 'Executivo de Corretora Cripto'], layer1: [cr('AVAX'), '', 'Validador de Rede'],
  pagamentos_cripto: [cr('XRP'), '', 'Gestor de Pagamentos Globais'], exchanges_cripto: [cr('BNB'), '', 'Operador de Mesa Cripto'], gamefi: [cr('GALA'), '', 'Desenvolvedor de Jogos Web3'],
  infra_cripto: [cr('LINK'), '', 'Engenheiro de Infraestrutura Web3'], privacidade: [cr('ZEC'), '', 'Especialista em Privacidade'], stablecoins: [ny('CRCL'), '', 'Tesoureiro de Stablecoins'],
  bnbchain: [cr('BNB'), '', 'Desenvolvedor BNB Chain'], btc_l2: [cr('STX'), '', 'Desenvolvedor de Bitcoin'], agentes_ia: [cr('VIRTUAL'), '', 'Criador de Agentes de IA'],
  // FIIs
  fii_logistica: [b3('HGLG11'), '', 'Gestor de Galpões'], fii_lajes: [b3('PVBI11'), '', 'Gestor de Escritórios'], fii_shopping: [b3('XPML11'), '', 'Gestor de Shopping'],
  fii_papel: [b3('KNCR11'), '', 'Analista de Crédito Imobiliário'], fiagro: [b3('KNCA11'), '', 'Analista de Crédito Agro'], fii_hibridos: [b3('KNRI11'), '', 'Alocador Imobiliário'],
  fi_infra: [b3('KDIF11'), '', 'Analista de Infraestrutura'], fii_saude: [b3('HCRI11'), '', 'Gestor de Imóveis de Saúde'], fii_agencias: [b3('TRXF11'), '', 'Gestor de Imóveis de Varejo'],
  fii_desenvolvimento: [b3('TGAR11'), '', 'Loteador'], fii_cdi: [b3('KNCR11'), '', 'Gestor de Caixa Imobiliário'], fii_hoteis: [b3('HTMX11'), '', 'Gestor de Hotel'], fiagro_terras: [b3('RZTR11'), '', 'Gestor de Terras'],
  // Outros
  juros: [b3('ITUB4'), 'os bancos estão entre os setores sensíveis aos juros', 'Gestor de Renda Fixa'],
  indices: [nas('NVDA'), 'a Nvidia está entre as maiores empresas dos índices americanos', 'Alocador Global'],
  etfs_b3: [b3('VALE3'), 'a Vale está entre as maiores participações do Ibovespa. Os ETFs ainda não têm leitura no conector', 'Gestor de Carteira de ETFs'],
  dividendos_b3: [b3('PETR4'), '', 'Planejador de Aposentadoria'],
  protecao: [GC, '', 'Gestor de Patrimônio'],
  bdrs: [nas('AAPL'), 'a Apple é a ação de origem de um dos BDRs mais conhecidos', 'Especialista em BDRs'],
  inflacao: [b3('MOTV3'), 'os pedágios da Motiva têm reajuste ligado à inflação', 'Gestor de Contratos com Reajuste'],
  volatilidade: [GC, 'o ouro costuma ser procurado em períodos de incerteza', 'Gestor de Risco'],
  etfs_internacionais: [nas('AAPL'), 'a Apple está entre as maiores posições dos ETFs americanos. Os ETFs ainda não têm leitura no conector', 'Alocador Internacional'],
  emergentes: [b3('VALE3'), 'a Vale é uma empresa de peso entre os mercados emergentes', 'Gestor de Mercados Emergentes'],
  juros_globais: [GC, 'o ouro costuma reagir aos juros americanos', 'Economista'],
  moedas_fortes: [GC, 'o ouro é uma reserva usada ao lado das moedas fortes', 'Gestor de Reservas'],
}

export const MARKET_ROWS: Record<string, Row> = { ...PHYSICAL, ...FINANCIAL }

type Info = { name: string; classe: AssetClass }
type Draft = Pick<ModeRole, 'area' | 'title' | 'side' | 'freq' | 'desc' | 'detail' | 'ask' | 'lesson'> & { platforms: PlatformId[] }

const SCREEN: Record<AssetClass, string> = { commodities: 'commod', acoes_b3: 'b3', stocks: 'us', cripto: 'crypto', fiis: 'fii' }
const HIGH_BUY = 'Índice de compra alto indica preço abaixo da própria média. Índice baixo indica preço esticado.'
const HIGH_SELL = 'O índice é o de venda: alto quando o preço está acima da própria média.'
const cap = (t: string) => t[0].toUpperCase() + t.slice(1)
/** Nome do mercado como aparece no meio da frase: "Modo suco de laranja" → "suco de laranja". */
export const marketName = (m: Pick<MarketMode, 'label'>) => m.label.replace(/^Modo /, '')

function physical(name: string, short: string, tk: string, a: Info, [, rel, seller, buyer]: Row): Draft[] {
  const cost = rel.startsWith('$'), why = rel.replace('$', '')
  const source = why ? `A leitura usa ${a.name} (${tk}), porque ${why}. É um sinal de referência, não o preço de ${name}.` : `A leitura usa o contrato ${tk}, ${a.name}.`
  const local = why ? 'Compare sempre com o preço do seu mercado.' : 'Frete, qualidade e a diferença da sua praça ficam fora da leitura.'
  const out = cost ? 'buy' as const : 'sell' as const
  return [
    {
      area: 'Produção', title: seller, side: out, freq: 'biweekly',
      desc: cost ? `O custo que pesa na produção de ${name}, com ${a.name}.` : `O momento de vender em lotes, com ${a.name} pelo lado de quem vende.`,
      detail: `${source} Receba o aviso no canal da equipe quando o índice chegar no nível que você definiu.`,
      ask: `Analise ${a.name} (${tk}) para quem ${cost ? `produz no mercado ${name === 'China' ? 'da' : 'de'} ${name} e acompanha custos` : `vende no mercado ${name === 'China' ? 'da' : 'de'} ${name}`}, com o índice em cada janela.`,
      lesson: [
        cost ? 'O custo muda toda semana, mas o preço de venda nem sempre acompanha. A margem some nesse intervalo.' : 'Quem vende tudo de uma vez depende do preço de um único dia. Dividir em lotes reduz esse peso.',
        `${cost ? HIGH_BUY : HIGH_SELL} Use a janela de 2x no mês. ${local}`,
        cost ? 'Exemplo: em R$ 100 mil de insumo por mês, uma variação de 3% muda o custo em R$ 3 mil.' : 'Exemplo: em um lote de R$ 200 mil, uma diferença de 2% no preço representa R$ 4 mil.',
      ],
      platforms: ['slack', 'sheets', 'calendar', 'assistants'],
    },
    {
      area: 'Suprimentos', title: buyer!, side: 'buy', freq: 'weekly',
      desc: `A leitura da semana antes de negociar com o fornecedor de ${name}.`,
      detail: `${source} Leve o número para a cotação e compare com o reajuste que o fornecedor pediu.`,
      ask: `Analise ${a.name} (${tk}) na semana para quem compra no mercado ${name === 'China' ? 'da' : 'de'} ${name}.`,
      lesson: [
        'O reajuste chega pronto, e quem compra precisa de um dado externo para discutir.',
        `${HIGH_BUY} Cruze a janela semanal com os dias de estoque. ${local}`,
        'Exemplo: em R$ 150 mil de compras por mês, negociar 2% representa R$ 3 mil.',
      ],
      platforms: ['excel', 'teams', 'erp', 'powerbi'],
    },
    {
      area: 'Comercial', title: `Comercial de ${short}`, side: out, freq: 'daily',
      desc: 'A referência do dia antes de enviar a proposta ao cliente.',
      detail: `${source} A equipe de vendas começa o dia com preço, variação e índice no mesmo canal.`,
      ask: `Mostre ${a.name} (${tk}) na janela diária para quem vai enviar uma proposta no mercado ${name === 'China' ? 'da' : 'de'} ${name}.`,
      lesson: [
        'A proposta vale por alguns dias, e a referência pode mudar antes da resposta do cliente.',
        `${cost ? HIGH_BUY : HIGH_SELL} Se a leitura diária mudar rápido, revise a validade da proposta.`,
        'Exemplo: em uma proposta de R$ 80 mil, uma mudança de 2% no custo ou no preço representa R$ 1,6 mil.',
      ],
      platforms: ['hubspot', 'salesforce', 'slack', 'zapier'],
    },
    {
      area: 'Planejamento', title: `Controller de ${short}`, side: 'buy', freq: 'monthly',
      desc: 'A visão do mês para revisar orçamento, custo e tabela.',
      detail: `${source} Registre a leitura mensal na planilha e compare com o valor usado no orçamento.`,
      ask: `Com a leitura mensal de ${a.name} (${tk}), o que devo considerar no orçamento de uma empresa do mercado ${name === 'China' ? 'da' : 'de'} ${name}?`,
      lesson: [
        'O orçamento nasce com um preço fixo, e o mercado muda durante o ano inteiro.',
        `Veja a janela mensal. ${HIGH_BUY} A leitura não prevê o próximo movimento.`,
        'Exemplo: em um orçamento anual de R$ 1 milhão, um desvio de 4% representa R$ 40 mil.',
      ],
      platforms: ['sheets', 'powerbi', 'notion', 'n8n'],
    },
  ]
}

function financial(name: string, short: string, tk: string, a: Info, [asset, rel, expert]: Row): Draft[] {
  const single = asset.startsWith('BINANCE:') ? 'Um ativo não representa o mercado inteiro.' : a.classe === 'fiis' ? 'Um fundo não representa o segmento inteiro.' : 'Uma ação não representa o setor inteiro.'
  const source = `A leitura usa ${a.name} (${tk})${rel ? `, porque ${rel}` : ' como referência'}.${a.classe === 'commodities' ? '' : ` ${single}`}`
  const area = a.classe === 'cripto' ? 'Cripto' : a.classe === 'fiis' ? 'Fundos' : 'Investimentos'
  return [
    {
      area: 'Especialista', title: expert, side: 'buy', freq: 'monthly',
      desc: `Como o mercado vê o seu setor, com a leitura mensal de ${a.name}.`,
      detail: `${source} Leve o número para a reunião do mês e acompanhe a mudança entre uma reunião e outra.`,
      ask: `Resuma ${a.name} (${tk}) no mês e explique o que observar no mercado ${name === 'China' ? 'da' : 'de'} ${name}.`,
      lesson: [
        'Quem trabalha no setor conhece a operação, mas nem sempre acompanha como o mercado está precificando esse setor.',
        `Veja a janela mensal. ${HIGH_BUY} A leitura é estatística e não avalia a qualidade do ativo.`,
        'Exemplo: o índice passou de 35 para 65 em um mês. O preço saiu de acima da média para perto dela, e vale entender o motivo.',
      ],
      platforms: ['calendar', 'notion', 'zoom', 'assistants'],
    },
    {
      area, title: `Analista de ${short}`, side: 'buy', freq: 'weekly',
      desc: `O índice de ${a.name} na semana, direto na sua planilha.`,
      detail: `${source} Adicione outros códigos da mesma classe na fórmula da planilha para montar a sua lista.`,
      ask: `Analise ${a.name} (${tk}) em todas as janelas e compare com outros ativos do mercado ${name === 'China' ? 'da' : 'de'} ${name}.`,
      lesson: [
        'Copiar preço de tela em tela toma tempo e deixa cada relatório com um horário diferente.',
        `${HIGH_BUY} Compare a janela semanal com a mensal: quando divergem, o preço está mudando de ritmo.`,
        'Exemplo: com 20 ativos na planilha e 2 minutos por ativo, a atualização manual leva 40 minutos. A fórmula busca os mesmos campos sozinha.',
      ],
      platforms: ['sheets', 'excel', 'powerbi', 'assistants'],
    },
    {
      area: 'Carteira', title: `Investidor em ${short}`, side: 'sell', freq: 'biweekly',
      desc: `Para quem já tem posição e quer acompanhar ${a.name} pelo lado da venda.`,
      detail: `${source} Defina um índice mínimo e receba o aviso só quando o preço se afastar da média.`,
      ask: `Mostre ${a.name} (${tk}) pelo lado de quem já tem posição, na janela de 2x no mês.`,
      lesson: [
        'Quem já tem o ativo costuma olhar o preço nos dias de notícia e esquecer nos outros.',
        `${HIGH_SELL} É um convite para revisar o seu plano, não uma ordem de venda.`,
        'Exemplo: em uma posição de R$ 50 mil, uma variação de 3% representa R$ 1,5 mil.',
      ],
      platforms: ['slack', 'calendar', 'zapier', 'assistants'],
    },
    {
      area: 'Atendimento', title: `Consultor de ${short}`, side: 'buy', freq: 'daily',
      desc: 'A leitura do dia antes da conversa com o cliente.',
      detail: `${source} Consulte pela sua IA ou pelo CRM antes da reunião. A leitura é informativa e não substitui a análise de perfil do cliente.`,
      ask: `Prepare um resumo de ${a.name} (${tk}) hoje para uma conversa sobre o mercado ${name === 'China' ? 'da' : 'de'} ${name}, sem recomendação.`,
      lesson: [
        'O cliente pergunta por que o preço mudou, e a resposta precisa partir de um dado, não de uma opinião.',
        `Use a janela diária. ${HIGH_BUY}`,
        'Exemplo: em um dia com oito reuniões, um resumo pronto no CRM poupa a mesma consulta oito vezes.',
      ],
      platforms: ['hubspot', 'salesforce', 'teams', 'copilot'],
    },
  ]
}

/** Avatares de um mercado sem texto próprio em BUSINESS_MODES. Sem ativo no MCP, não há avatar. */
export function marketRoles(m: MarketMode, assets: Record<string, Info>): BusinessMode | undefined {
  const row = MARKET_ROWS[m.key]
  if (!row) return undefined
  const tk = row[0].split(':')[1], name = marketName(m)
  // Na frase entra o nome curto: "Milho (B3)" vira "Milho", porque o código já vem ao lado.
  const a = { ...assets[row[0]], name: assets[row[0]].name.replace(/ \(.*\)$/, '') }
  const list = (m.key in PHYSICAL ? physical : financial)(name, m.short, tk, a, row)
  return {
    label: m.label, accent: `${m.key === 'china' ? 'da' : 'de'} ${name}.`,
    roles: list.map((r, i) => ({
      ...r, desc: cap(r.desc), id: `${m.key}-${i + 1}`, asset: row[0], profile: r.side === 'sell' ? 'exportador' : 'importador', ccy: 'USD',
      screens: [{ to: `/modo/${m.key}`, label: `Painel: ${m.short}` }, { to: `/projecoes?c=${SCREEN[a.classe]}`, label: 'Projeções' }],
    })),
  }
}
