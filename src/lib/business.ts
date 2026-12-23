/* Treend Empresas: funções (avatares) e as receitas de conexão de cada plataforma.
   Tudo aqui usa o servidor Treend MCP que já existe, chamado pelo link pessoal do assinante:
   ou a plataforma chama direto (planilha, script, HTTP) ou aceita um servidor MCP.
   Sem imports, para os testes do Node carregarem este arquivo direto. */

export type Mode = 'direta' | 'mcp' | 'ia'
export const MODE_LABEL: Record<Mode, string> = { direta: 'Conexão direta', mcp: 'Via MCP', ia: 'Pela sua IA' }

export type Config = {
  url: string
  profile: string
  ccy: string
  freq: string
  /** Índice mínimo para avisar; 0 avisa todo dia útil. */
  min: number
  /** Ativo dos modos de mercado (chave de ASSETS). Sem ele, a leitura é de câmbio. */
  asset?: string
  side?: 'buy' | 'sell'
}

/** Classe do ativo no MCP. */
export type AssetClass = 'commodities' | 'acoes_b3' | 'stocks' | 'cripto' | 'fiis'
/** Ativos dos modos de mercado: nome, unidade do preço e classe. Só entram os que o MCP devolve com as cinco janelas. */
export const ASSETS: Record<string, { name: string; unit: string; classe: AssetClass }> = {
  'ICEUS:KC1!': { name: 'Café arábica (Nova York)', unit: 'US¢/lb', classe: 'commodities' },
  'ICEEUR:RC1!': { name: 'Café robusta (Londres)', unit: 'US$/t', classe: 'commodities' },
  'SGX:FEF1!': { name: 'Minério de ferro (Singapura)', unit: 'US$/t', classe: 'commodities' },
  'BMFBOVESPA:CCM1!': { name: 'Milho (B3)', unit: 'R$/saca', classe: 'commodities' },
  'BMFBOVESPA:BGI1!': { name: 'Boi gordo (B3)', unit: 'R$/arroba', classe: 'commodities' },
  'ICEUS:SB1!': { name: 'Açúcar bruto (Nova York)', unit: 'US¢/lb', classe: 'commodities' },
  'ICEEUR:W1!': { name: 'Açúcar branco (Londres)', unit: 'US$/t', classe: 'commodities' },
  'BMFBOVESPA:ETH1!': { name: 'Etanol hidratado (B3)', unit: 'R$/m³', classe: 'commodities' },
  'CBOT:ZS1!': { name: 'Soja (Chicago)', unit: 'US¢/bushel', classe: 'commodities' },
  'COMEX:GC1!': { name: 'Ouro (Nova York)', unit: 'US$/onça', classe: 'commodities' },
  'ICEEUR:BRN1!': { name: 'Petróleo Brent (Londres)', unit: 'US$/barril', classe: 'commodities' },
  'ICEUS:CT1!': { name: 'Algodão (Nova York)', unit: 'US¢/lb', classe: 'commodities' },
  'CBOT:ZW1!': { name: 'Trigo (Chicago)', unit: 'US¢/bushel', classe: 'commodities' },
  'ICEUS:OJ1!': { name: 'Suco de laranja (Nova York)', unit: 'US¢/lb', classe: 'commodities' },
  'ICEUS:CC1!': { name: 'Cacau (Nova York)', unit: 'US$/t', classe: 'commodities' },
  'ICEUS:RS1!': { name: 'Canola (Canadá)', unit: 'C$/t', classe: 'commodities' },
  'MYX:FCPO1!': { name: 'Óleo de palma (Malásia)', unit: 'MYR/t', classe: 'commodities' },
  'ZCE:PK1!': { name: 'Amendoim (China)', unit: 'CNY/t', classe: 'commodities' },
  'ZCE:AP1!': { name: 'Maçã (China)', unit: 'CNY/t', classe: 'commodities' },
  'ICEEUR:ATW1!': { name: 'Carvão (Roterdã)', unit: 'US$/t', classe: 'commodities' },
  'COMEX:SI1!': { name: 'Prata (Nova York)', unit: 'US$/onça', classe: 'commodities' },
  'COMEX:HG1!': { name: 'Cobre (Nova York)', unit: 'US$/lb', classe: 'commodities' },
  'NYMEX:PL1!': { name: 'Platina (Nova York)', unit: 'US$/onça', classe: 'commodities' },
  'NYMEX:PA1!': { name: 'Paládio (Nova York)', unit: 'US$/onça', classe: 'commodities' },
  'ZCE:SM1!': { name: 'Silício-manganês (China)', unit: 'CNY/t', classe: 'commodities' },
  'ZCE:SF1!': { name: 'Ferrossilício (China)', unit: 'CNY/t', classe: 'commodities' },
  'ZCE:UR1!': { name: 'Ureia (China)', unit: 'CNY/t', classe: 'commodities' },
  'SGX:TF1!': { name: 'Borracha (Singapura)', unit: 'US¢/kg', classe: 'commodities' },
  'BMFBOVESPA:ITUB4': { name: 'Itaú', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:MGLU3': { name: 'Magazine Luiza', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:CYRE3': { name: 'Cyrela', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:AXIA3': { name: 'Axia (ex-Eletrobras)', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:SBSP3': { name: 'Sabesp', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:BBSE3': { name: 'BB Seguridade', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:RDOR3': { name: 'Rede D’Or', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:VIVT3': { name: 'Vivo', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:MULT3': { name: 'Multiplan', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:RAIL3': { name: 'Rumo', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:COGN3': { name: 'Cogna', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:AZUL3': { name: 'Azul', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:MOTV3': { name: 'Motiva (ex-CCR)', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:BBAS3': { name: 'Banco do Brasil', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:VALE3': { name: 'Vale', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:CURY3': { name: 'Cury', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:SLCE3': { name: 'SLC Agrícola', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:PRIO3': { name: 'PRIO', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:WEGE3': { name: 'WEG', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:RENT3': { name: 'Localiza', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:ITSA4': { name: 'Itaúsa', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:PETR4': { name: 'Petrobras', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:SUZB3': { name: 'Suzano', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:KLBN4': { name: 'Klabin', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:GGBR4': { name: 'Gerdau', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:DXCO3': { name: 'Dexco', unit: 'R$', classe: 'acoes_b3' },
  'BMFBOVESPA:UNIP6': { name: 'Unipar', unit: 'R$', classe: 'acoes_b3' },
  'NASDAQ:AAPL': { name: 'Apple', unit: 'US$', classe: 'stocks' },
  'NASDAQ:NVDA': { name: 'Nvidia', unit: 'US$', classe: 'stocks' },
  'NYSE:ORCL': { name: 'Oracle', unit: 'US$', classe: 'stocks' },
  'NYSE:JPM': { name: 'JPMorgan', unit: 'US$', classe: 'stocks' },
  'NYSE:LLY': { name: 'Eli Lilly', unit: 'US$', classe: 'stocks' },
  'NYSE:LMT': { name: 'Lockheed Martin', unit: 'US$', classe: 'stocks' },
  'NASDAQ:WMT': { name: 'Walmart', unit: 'US$', classe: 'stocks' },
  'NYSE:PLD': { name: 'Prologis', unit: 'US$', classe: 'stocks' },
  'NYSE:KO': { name: 'Coca-Cola', unit: 'US$', classe: 'stocks' },
  'NASDAQ:PYPL': { name: 'PayPal', unit: 'US$', classe: 'stocks' },
  'NYSE:IONQ': { name: 'IonQ', unit: 'US$', classe: 'stocks' },
  'NASDAQ:ISRG': { name: 'Intuitive Surgical', unit: 'US$', classe: 'stocks' },
  'NYSE:RBLX': { name: 'Roblox', unit: 'US$', classe: 'stocks' },
  'NASDAQ:NFLX': { name: 'Netflix', unit: 'US$', classe: 'stocks' },
  'NASDAQ:BKNG': { name: 'Booking', unit: 'US$', classe: 'stocks' },
  'NYSE:TPR': { name: 'Tapestry', unit: 'US$', classe: 'stocks' },
  'NASDAQ:TLRY': { name: 'Tilray', unit: 'US$', classe: 'stocks' },
  'NASDAQ:TSLA': { name: 'Tesla', unit: 'US$', classe: 'stocks' },
  'NASDAQ:FSLR': { name: 'First Solar', unit: 'US$', classe: 'stocks' },
  'NYSE:CAT': { name: 'Caterpillar', unit: 'US$', classe: 'stocks' },
  'NYSE:VZ': { name: 'Verizon', unit: 'US$', classe: 'stocks' },
  'NASDAQ:VRTX': { name: 'Vertex', unit: 'US$', classe: 'stocks' },
  'NYSE:OKLO': { name: 'Oklo', unit: 'US$', classe: 'stocks' },
  'NASDAQ:CRWD': { name: 'CrowdStrike', unit: 'US$', classe: 'stocks' },
  'NYSE:VRT': { name: 'Vertiv', unit: 'US$', classe: 'stocks' },
  'NASDAQ:AMZN': { name: 'Amazon', unit: 'US$', classe: 'stocks' },
  'NYSE:XOM': { name: 'ExxonMobil', unit: 'US$', classe: 'stocks' },
  'NYSE:BLK': { name: 'BlackRock', unit: 'US$', classe: 'stocks' },
  'NYSE:CB': { name: 'Chubb', unit: 'US$', classe: 'stocks' },
  'NASDAQ:COIN': { name: 'Coinbase', unit: 'US$', classe: 'stocks' },
  'NYSE:CRCL': { name: 'Circle', unit: 'US$', classe: 'stocks' },
  'NYSE:LEU': { name: 'Centrus Energy', unit: 'US$', classe: 'stocks' },
  'NYSE:ALB': { name: 'Albemarle', unit: 'US$', classe: 'stocks' },
  'NYSE:MP': { name: 'MP Materials', unit: 'US$', classe: 'stocks' },
  'NYSE:AA': { name: 'Alcoa', unit: 'US$', classe: 'stocks' },
  'NASDAQ:LIN': { name: 'Linde', unit: 'US$', classe: 'stocks' },
  'BINANCE:BTCUSDT': { name: 'Bitcoin', unit: 'USDT', classe: 'cripto' },
  'BINANCE:ETHUSDT': { name: 'Ethereum', unit: 'USDT', classe: 'cripto' },
  'BINANCE:SOLUSDT': { name: 'Solana', unit: 'USDT', classe: 'cripto' },
  'BINANCE:AAVEUSDT': { name: 'Aave', unit: 'USDT', classe: 'cripto' },
  'BINANCE:TAOUSDT': { name: 'Bittensor', unit: 'USDT', classe: 'cripto' },
  'BINANCE:PEPEUSDT': { name: 'Pepe', unit: 'USDT', classe: 'cripto' },
  'BINANCE:ONDOUSDT': { name: 'Ondo', unit: 'USDT', classe: 'cripto' },
  'BINANCE:AVAXUSDT': { name: 'Avalanche', unit: 'USDT', classe: 'cripto' },
  'BINANCE:XRPUSDT': { name: 'XRP', unit: 'USDT', classe: 'cripto' },
  'BINANCE:BNBUSDT': { name: 'BNB', unit: 'USDT', classe: 'cripto' },
  'BINANCE:GALAUSDT': { name: 'Gala', unit: 'USDT', classe: 'cripto' },
  'BINANCE:LINKUSDT': { name: 'Chainlink', unit: 'USDT', classe: 'cripto' },
  'BINANCE:ZECUSDT': { name: 'Zcash', unit: 'USDT', classe: 'cripto' },
  'BINANCE:STXUSDT': { name: 'Stacks', unit: 'USDT', classe: 'cripto' },
  'BINANCE:VIRTUALUSDT': { name: 'Virtuals Protocol', unit: 'USDT', classe: 'cripto' },
  'BMFBOVESPA:HGLG11': { name: 'CSHG Logística', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:PVBI11': { name: 'VBI Prime Properties', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:XPML11': { name: 'XP Malls', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:KNCR11': { name: 'Kinea Rendimentos', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:KNCA11': { name: 'Kinea Crédito Agro', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:KNRI11': { name: 'Kinea Renda Imobiliária', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:KDIF11': { name: 'Kinea Infra', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:HCRI11': { name: 'Hospital da Criança', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:TRXF11': { name: 'TRX Real Estate', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:TGAR11': { name: 'TG Ativo Real', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:HTMX11': { name: 'Hotel Maxinvest', unit: 'R$', classe: 'fiis' },
  'BMFBOVESPA:RZTR11': { name: 'Riza Terrax', unit: 'R$', classe: 'fiis' },
}
/** O MCP encontra o contrato pelo código curto (CCM1!), não pelo símbolo com a bolsa. */
export const ticker = (asset: string) => asset.split(':')[1]
/** Janela da tela → campo da resposta de analisar_ativo. */
export const ASSET_WINDOW: Record<string, string> = {
  hourly: 'ultima_hora', daily: 'uma_vez_ao_dia', weekly: 'uma_vez_na_semana', biweekly: 'duas_vezes_no_mes', monthly: 'uma_vez_ao_mes',
}

export type PlatformId =
  | 'sheets' | 'excel' | 'calendar' | 'slack' | 'teams' | 'zoom' | 'powerbi' | 'erp'
  | 'assistants' | 'hubspot' | 'salesforce' | 'copilot' | 'n8n' | 'make' | 'zapier' | 'notion'

export type Platform = { id: PlatformId; name: string; desc: string; mode: Mode; note?: string; docs?: string }

export const PLATFORMS: Platform[] = [
  { id: 'sheets', name: 'Google Planilhas', desc: 'Índice, cotação e zonas de preço em uma fórmula na sua planilha', mode: 'direta' },
  { id: 'excel', name: 'Excel', desc: 'Tabela da Treend atualizada pelo Power Query', mode: 'direta' },
  { id: 'calendar', name: 'Google Agenda', desc: 'Lembrete de câmbio com a leitura do dia já escrita', mode: 'direta' },
  { id: 'slack', name: 'Slack', desc: 'Leitura do câmbio no canal do time, de manhã nos dias úteis', mode: 'direta' },
  { id: 'teams', name: 'Microsoft Teams', desc: 'Leitura do câmbio em um canal ou chat do Teams', mode: 'direta' },
  { id: 'zoom', name: 'Zoom', desc: 'Leitura do câmbio no Zoom Team Chat antes da reunião', mode: 'direta', note: 'A mensagem chega no Zoom Team Chat. A Treend não entra na chamada de vídeo.' },
  { id: 'powerbi', name: 'Power BI', desc: 'Índice e cotação como fonte de dados do seu painel', mode: 'direta' },
  { id: 'erp', name: 'ERP e APIs', desc: 'TOTVS, SAP, Omie, Bling ou sistema próprio por HTTP', mode: 'direta', note: 'Se o seu ERP não permite chamadas HTTP próprias, use n8n, Make ou Zapier como ponte entre ele e a Treend.' },
  { id: 'assistants', name: 'Claude, ChatGPT e outras IAs', desc: 'Pergunte sobre o câmbio na conversa, com os dados da Treend', mode: 'mcp' },
  { id: 'hubspot', name: 'HubSpot', desc: 'Agentes do HubSpot consultando o câmbio da proposta', mode: 'mcp', docs: 'https://knowledge.hubspot.com/integrations/customize-breeze-agents-with-hubspot-mcp-client' },
  { id: 'salesforce', name: 'Salesforce', desc: 'Agentforce com a leitura da moeda de cada oportunidade', mode: 'mcp', docs: 'https://www.salesforce.com/agentforce/mcp-support/', note: 'Exige Agentforce e um administrador da sua conta Salesforce.' },
  { id: 'copilot', name: 'Microsoft Copilot', desc: 'Agente do Copilot Studio ligado à Treend', mode: 'mcp', docs: 'https://learn.microsoft.com/microsoft-copilot-studio/mcp-add-existing-server-to-agent' },
  { id: 'n8n', name: 'n8n', desc: 'Fluxos que consultam a Treend e agem nos seus sistemas', mode: 'mcp', docs: 'https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-langchain.mcpClient' },
  { id: 'make', name: 'Make', desc: 'Cenários com a Treend como etapa', mode: 'mcp', docs: 'https://apps.make.com/mcp-client', note: 'O app MCP Client do Make está em beta aberto.' },
  { id: 'zapier', name: 'Zapier', desc: 'Zaps que consultam a Treend antes da próxima ação', mode: 'mcp', docs: 'https://help.zapier.com/hc/en-us/articles/38777069364109', note: 'O app MCP Client do Zapier está em beta.' },
  { id: 'notion', name: 'Notion', desc: 'Registre a leitura e a decisão de câmbio nas suas páginas', mode: 'ia' },
]
/** Mini aula do "?" de cada plataforma: a lógica da conexão, o que precisa e um exemplo. */
export const PLATFORM_LESSON: Record<PlatformId, [string, string, string]> = {
  sheets: [
    'A planilha ganha uma fórmula nova, =TREEND. Quando ela calcula, o Google consulta a Treend pelo seu link e devolve só o número pedido: índice, cotação ou zona de preço.',
    'O link pessoal e permissão para editar a planilha. O código é colado uma vez, em Apps Script. O valor fica guardado por 10 minutos, para a planilha não consultar a cada clique.',
    'Na lista de pagamentos, a coluna A tem o valor em dólar e a B usa =TREEND("cotacao"). Multiplique as duas e você tem o custo em reais de cada linha.',
  ],
  excel: [
    'O Power Query, que já vem no Excel, consulta a Treend e grava a resposta em uma tabela. As outras abas leem essa tabela como qualquer outra.',
    'O link pessoal e um Excel com Power Query. A atualização acontece quando você clica em Atualizar ou no intervalo que definir, não a cada segundo.',
    'Crie uma aba chamada Câmbio com a tabela da Treend. No fluxo de caixa, aponte a cotação para essa aba: ao atualizar, todos os pagamentos em dólar são recalculados.',
  ],
  calendar: [
    'Um script na sua conta Google consulta a Treend de manhã e cria o evento Janela de câmbio às 10h, com cotação, índice e zonas de preço na descrição.',
    'O link pessoal e uma conta Google. O script roda na sua conta, em dias úteis, e usa a sua agenda principal.',
    'Convide quem aprova os pagamentos para o evento do dia. A pessoa abre o convite e já vê a leitura, sem precisar entrar em outro sistema.',
  ],
  slack: [
    'O Slack fornece um endereço que publica mensagens em um canal, o webhook. Um script do Google lê a Treend de manhã e envia o texto para esse endereço.',
    'O link pessoal, uma conta Google e permissão para criar um app no Slack. É um caminho só de ida: o canal recebe a leitura, mas não responde perguntas.',
    'No canal #financeiro, escolha avisar só com índice 70 ou mais. Nos dias abaixo disso, o canal fica em silêncio. Quando chegar lá, todos recebem a mesma informação.',
  ],
  teams: [
    'No Teams, o app Fluxos de trabalho cria um endereço que recebe mensagens. O script do Google envia a leitura da Treend e ela aparece como um cartão no canal.',
    'O link pessoal, uma conta Google e permissão para criar fluxos no Teams. Em algumas empresas, o time de TI precisa liberar.',
    'Crie o fluxo no canal da tesouraria. De manhã, o cartão mostra cotação, índice e as três primeiras zonas de preço, e a conversa sobre fechar ou esperar acontece ali.',
  ],
  zoom: [
    'A leitura chega no chat do Zoom, em um canal do time. O app Incoming Webhook do Zoom recebe a mensagem que o script envia de manhã.',
    'O link pessoal, uma conta Google e o app instalado no Zoom. A Treend não participa da chamada nem ouve a reunião.',
    'Se a reunião de caixa é às 11h, a leitura já está no canal desde cedo. Quem apresenta abre o chat e começa pela cotação e pelo índice do dia.',
  ],
  powerbi: [
    'O Power BI consulta a Treend como mais uma fonte de dados. A resposta vira uma tabela que pode ser usada em cartões e medidas.',
    'O link pessoal e o Power BI Desktop. Cada atualização traz a leitura do momento. Para ter histórico, guarde as leituras em uma planilha ou banco.',
    'Coloque um cartão com o índice ao lado do total de pagamentos em dólar do mês. A diretoria vê a exposição e a leitura do câmbio na mesma página.',
  ],
  erp: [
    'O ERP envia uma pergunta para a Treend com moeda, valor, perfil e janela. A resposta volta em segundos, com campos que o sistema pode gravar.',
    'O link pessoal e alguém que configure chamadas HTTP no ERP. Se o seu sistema não permite, n8n, Make ou Zapier fazem essa ponte.',
    'Ao lançar um título de US$ 50 mil, o ERP consulta a Treend e grava cotação e índice no registro. Meses depois, dá para comparar a leitura do dia com o valor fechado.',
  ],
  assistants: [
    'MCP é um padrão que permite à IA usar sistemas externos. Você pergunta em português, ela escolhe a ferramenta certa da Treend e responde com os dados do momento.',
    'O link pessoal e um plano da sua IA que aceite conectores personalizados. O link também dá acesso aos seus alertas e ao seu histórico, então não compartilhe.',
    'Pergunte: tenho US$ 80 mil para pagar em 15 dias, como está a leitura do importador? Depois, peça para criar um alerta na mesma conversa.',
  ],
  hubspot: [
    'O agente do HubSpot passa a ter a Treend como ferramenta. Quando a conversa envolve moeda estrangeira, ele pode consultar a cotação e o índice antes de responder.',
    'O link pessoal e acesso ao criador de agentes do HubSpot. Você escolhe quais ferramentas da Treend o agente pode usar.',
    'O vendedor prepara uma proposta de € 40 mil. O agente consulta a leitura do exportador na semana e mostra o valor aproximado em reais.',
  ],
  salesforce: [
    'O Agentforce cadastra a Treend como um servidor de ferramentas. O agente usa essas ferramentas seguindo as instruções que você escrever.',
    'O link pessoal, o Agentforce ativo e um administrador do Salesforce para fazer o cadastro.',
    'Instrua o agente: em oportunidades em dólar, consulte a Treend. Quando o vendedor pedir um resumo da conta, a cotação e o índice aparecem junto.',
  ],
  copilot: [
    'No Copilot Studio, você cria um agente e adiciona a Treend como ferramenta. Depois de publicado, o time conversa com ele nos canais que você liberar, como o Teams.',
    'O link pessoal e acesso ao Copilot Studio. Quem usar o agente consulta a Treend pelo seu link, então deixe liberadas só as ferramentas de leitura.',
    'Um agente chamado Câmbio responde no Teams: como está o euro para o importador nesta semana? A pessoa não precisa ter acesso à planilha nem ao ERP.',
  ],
  n8n: [
    'O n8n monta fluxos em etapas. Uma delas consulta a Treend, e as próximas usam o resultado para decidir o que fazer.',
    'O link pessoal e uma conta ou servidor do n8n. Diferente de um script pronto, aqui você define o horário, as condições e os sistemas envolvidos.',
    'Todo dia às 9h, o fluxo busca os títulos em dólar no ERP, consulta a Treend e, se o índice passar de 70, envia a lista para o responsável aprovar.',
  ],
  make: [
    'O Make liga aplicativos em um cenário visual. O módulo MCP Client chama a Treend e entrega cotação, índice e zonas para o próximo módulo.',
    'O link pessoal e uma conta no Make. O módulo está em beta, e as execuções contam no limite do seu plano.',
    'Uma nova linha na planilha de importações inicia o cenário. O Make consulta a Treend com aquele valor e escreve a leitura na mesma linha.',
  ],
  zapier: [
    'Um Zap começa com um evento e segue com ações. A Treend entra como uma dessas ações, pelo app MCP Client.',
    'O link pessoal e uma conta no Zapier. O app está em beta, e cada consulta conta como uma tarefa do seu plano.',
    'Chegou um e-mail com invoice: o Zap consulta a leitura do dólar e cria uma tarefa para o financeiro com a cotação e o índice daquele momento.',
  ],
  notion: [
    'Aqui a ponte é a sua IA. Ela consulta a Treend por um conector e escreve no Notion por outro, na mesma conversa.',
    'O link pessoal e uma IA com os dois conectores ativos. Não é automático: o registro acontece quando você pede.',
    'Mantenha uma página Diário de câmbio. Ao fechar uma operação, peça à IA para anotar data, cotação, índice e o motivo da decisão. No fim do mês, você revisa tudo.',
  ],
}
export const platform = (id: PlatformId) => PLATFORMS.find((p) => p.id === id)!

export type Role = {
  id: string; area: string; title: string; desc: string; detail: string; ask: string
  /** Mini aula do "?": o problema, como ler o índice e um exemplo com números. */
  lesson: [string, string, string]
  /** Perfil, moeda e janela do motor de câmbio usados na leitura desta função. */
  profile: string; ccy: string; freq: string
  /** Avatares dos modos de mercado leem um contrato, do lado de quem compra ou vende. */
  asset?: string; side?: 'buy' | 'sell'
  platforms: PlatformId[]
  screens: { to: string; label: string }[]
}

export const ROLES: Role[] = [
  {
    id: 'ceo', area: 'Liderança', title: 'CEO / Fundador', profile: 'importador', ccy: 'USD', freq: 'monthly',
    desc: 'A exposição da empresa ao dólar em uma leitura curta, antes da reunião da semana.',
    detail: 'Receba a cotação, o índice Treend e as zonas de preço do mês no canal da diretoria. Na conversa com a IA, pergunte quanto a operação custa hoje e compare com as outras janelas.',
    ask: 'Resuma o câmbio do mês para uma empresa que importa US$ 200 mil: cotação, índice Treend por janela e zonas de preço.',
    lesson: [
      'A diretoria não precisa acompanhar o dólar todo dia. Precisa saber se o câmbio do mês está ajudando ou apertando a margem.',
      'Olhe a janela mensal. O índice vai de 0 a 100 e já está calibrado para o perfil da empresa: quanto mais alto, mais favorável é a leitura para quem compra moeda.',
      'Exemplo: a empresa importa US$ 200 mil por mês. Cada R$ 0,05 no dólar muda o custo em R$ 10 mil. Com a leitura no Slack ou na agenda, a reunião já começa com esse número.',
    ],
    platforms: ['slack', 'calendar', 'zoom', 'assistants'], screens: [{ to: '/visao-geral', label: 'Visão geral' }, { to: '/projecoes', label: 'Projeções' }],
  },
  {
    id: 'cfo', area: 'Financeiro', title: 'Diretor Financeiro', profile: 'importador', ccy: 'USD', freq: 'biweekly',
    desc: 'Fluxo de caixa em moeda estrangeira com cotação e zonas de preço atualizadas.',
    detail: 'A planilha de fluxo de caixa puxa cotação, índice e zonas da Treend por fórmula. Cada pagamento em dólar ou euro ganha a leitura da janela em que vai ser fechado.',
    ask: 'Tenho US$ 80 mil para pagar em 15 dias. Mostre a leitura do importador, a simulação de parcelas e a economia estimada.',
    lesson: [
      'O risco do financeiro é fechar tudo no dia do vencimento, pela cotação que estiver na tela.',
      'Coloque cada pagamento em moeda na planilha e puxe a cotação e o índice da janela de 2x no mês. As zonas de 1 a 6 mostram preços de referência, da mais próxima à mais rara.',
      'Exemplo: US$ 80 mil a pagar em 15 dias. O Concierge simula a divisão em parcelas e estima a economia. A decisão de quanto fechar e quando é sua.',
    ],
    platforms: ['sheets', 'excel', 'powerbi', 'erp'], screens: [{ to: '/calculadora', label: 'Calculadora' }, { to: '/concierge', label: 'Concierge' }],
  },
  {
    id: 'tesouraria', area: 'Tesouraria', title: 'Analista de Tesouraria', profile: 'importador', ccy: 'USD', freq: 'daily',
    desc: 'Aviso no canal do time quando o índice chega no nível que você definiu.',
    detail: 'Defina o índice mínimo e receba a mensagem só quando a leitura chegar lá. Depois, registre a operação no histórico da Treend e acompanhe a economia acumulada.',
    ask: 'Como está o dólar para o importador na última hora, no dia e na semana? Compare as três janelas.',
    lesson: [
      'Quem opera todo dia perde tempo abrindo vários sites para comparar cotação. O aviso inverte isso: a leitura vem até você.',
      'Defina um índice mínimo, como 70. Se a leitura do dia ficar abaixo, ninguém recebe mensagem. Se chegar lá, o canal do time recebe cotação, índice e zonas de preço.',
      'O envio pelo Slack ou Teams acontece uma vez, de manhã. Para acompanhar o dia inteiro, crie também um alerta no Radar. Depois de fechar, registre no Histórico.',
    ],
    platforms: ['slack', 'teams', 'sheets', 'erp'], screens: [{ to: '/radar', label: 'Radar' }, { to: '/historico', label: 'Histórico' }],
  },
  {
    id: 'importacao', area: 'Comércio exterior', title: 'Analista de Importação', profile: 'importador', ccy: 'USD', freq: 'weekly',
    desc: 'Cada invoice com a leitura do câmbio na semana do pagamento.',
    detail: 'O vencimento da invoice entra na agenda com a cotação e o índice do dia. Na planilha de embarques, a coluna de câmbio traz a leitura do perfil importador.',
    ask: 'Tenho uma invoice de US$ 50 mil que vence na próxima semana. Qual é a leitura do importador e quais são as zonas de preço?',
    lesson: [
      'Entre o pedido e o pagamento da invoice passam semanas, e o custo em reais muda nesse caminho.',
      'Use o perfil Importador e a janela de 1x na semana. Índice alto indica que a moeda está abaixo da própria média recente, o que favorece quem compra.',
      'Exemplo: invoice de US$ 50 mil para a próxima semana. Veja a leitura na agenda, compare com as zonas de preço e leve a informação para quem fecha o câmbio.',
    ],
    platforms: ['calendar', 'sheets', 'erp', 'assistants'], screens: [{ to: '/concierge', label: 'Concierge' }, { to: '/calculadora', label: 'Calculadora' }],
  },
  {
    id: 'exportacao', area: 'Comércio exterior', title: 'Analista de Exportação', profile: 'exportador', ccy: 'USD', freq: 'weekly',
    desc: 'O mercado lido do lado de quem vende moeda e recebe do exterior.',
    detail: 'O índice do exportador é calibrado para a venda da moeda. Acompanhe os recebimentos previstos e veja em que zona o dólar está antes de internalizar o valor.',
    ask: 'Vou receber US$ 120 mil de um cliente no exterior neste mês. Qual é a leitura do exportador em cada janela?',
    lesson: [
      'Quem exporta está do outro lado: vende a moeda. Um dólar mais alto ajuda, e o índice do perfil Exportador já considera isso.',
      'Não use a leitura do importador para decidir uma venda. Troque o perfil e o mesmo mercado aparece pelo seu lado.',
      'Exemplo: US$ 120 mil a receber no mês. Anote as datas previstas na planilha, acompanhe o índice da semana e veja em que zona o dólar está antes de trazer o valor.',
    ],
    platforms: ['sheets', 'calendar', 'slack', 'erp'], screens: [{ to: '/projecoes', label: 'Projeções' }, { to: '/simulador', label: 'Simulador' }],
  },
  {
    id: 'compras', area: 'Suprimentos', title: 'Gerente de Compras', profile: 'importador', ccy: 'CNY', freq: 'monthly',
    desc: 'Negocie com o fornecedor sabendo onde o yuan e o dólar estão no mês.',
    detail: 'Compare cotações de fornecedores em moedas diferentes na mesma planilha e leve a leitura do mês para a negociação de preço e prazo.',
    ask: 'Compare o yuan e o dólar para o importador na janela mensal, com índice e zonas de preço.',
    lesson: [
      'O preço do fornecedor e o câmbio são duas negociações diferentes. Um desconto de 2% pode sumir se a moeda subir 3%.',
      'Compare as propostas em reais, usando a cotação de cada moeda na mesma planilha. Depois, veja o índice mensal do yuan e do dólar.',
      'Exemplo: um fornecedor cobra em yuan e outro em dólar. Se a leitura das duas moedas for diferente, isso entra na conversa sobre moeda, prazo e forma de pagamento.',
    ],
    platforms: ['excel', 'sheets', 'teams', 'assistants'], screens: [{ to: '/mapa', label: 'Mapa de calor' }, { to: '/cmp', label: 'Custo médio (CMP)' }],
  },
  {
    id: 'vendas', area: 'Vendas', title: 'Executivo de Vendas', profile: 'exportador', ccy: 'EUR', freq: 'weekly',
    desc: 'Propostas em moeda estrangeira com o câmbio da semana ao lado.',
    detail: 'O agente do CRM consulta a Treend antes de montar a proposta em euro ou dólar. Antes da call, a leitura chega no chat com cotação e zonas de preço.',
    ask: 'Vou enviar uma proposta de € 40 mil. Qual é a cotação do euro agora e a leitura do exportador na semana?',
    lesson: [
      'Uma proposta em euro ou dólar fica aberta por dias. Se a moeda cair nesse período, a margem em reais cai junto.',
      'Antes de enviar, consulte a cotação e o índice da semana no perfil Exportador. Isso ajuda a definir a validade da proposta.',
      'Exemplo: proposta de € 40 mil. Uma queda de R$ 0,10 no euro tira R$ 4 mil da receita. Com esse número, dá para combinar um prazo mais curto ou uma cláusula de reajuste.',
    ],
    platforms: ['hubspot', 'salesforce', 'zoom', 'slack'], screens: [{ to: '/calculadora', label: 'Calculadora' }, { to: '/projecoes', label: 'Projeções' }],
  },
  {
    id: 'controller', area: 'Controladoria', title: 'Controller', profile: 'importador', ccy: 'USD', freq: 'monthly',
    desc: 'Custo médio, orçamento e câmbio realizado na mesma base.',
    detail: 'O painel recebe cotação e índice da Treend como mais uma fonte de dados. Compare o câmbio orçado com o realizado e use o CMP para fechar o custo médio do mês.',
    ask: 'Calcule o custo médio ponderado das minhas compras de dólar do mês e compare com a cotação atual.',
    lesson: [
      'O orçamento usa uma cotação fixa, mas as compras acontecem em várias. A diferença entre as duas explica boa parte do desvio.',
      'Use o CMP para achar o custo médio ponderado do mês: ele pesa cada compra pelo valor, em vez de fazer uma média simples das cotações.',
      'Exemplo: US$ 30 mil a R$ 5,60 e US$ 10 mil a R$ 5,80. A média simples dá R$ 5,70, mas o custo real é R$ 5,65. Leve esse valor para o Excel ou Power BI.',
    ],
    platforms: ['powerbi', 'excel', 'erp', 'notion'], screens: [{ to: '/cmp', label: 'Custo médio (CMP)' }, { to: '/historico', label: 'Histórico' }],
  },
  {
    id: 'turismo', area: 'Turismo', title: 'Agente de Turismo', profile: 'agente_turismo', ccy: 'EUR', freq: 'weekly',
    desc: 'Pacotes em euro e dólar precificados com a leitura da semana.',
    detail: 'A planilha de pacotes puxa a cotação por fórmula e o time recebe um aviso quando o índice do perfil turismo chega no nível definido.',
    ask: 'Preciso comprar € 30 mil para um grupo. Qual é a leitura do agente de turismo e a simulação de parcelas?',
    lesson: [
      'O pacote é vendido em reais hoje, mas hotel e passeio são pagos em euro ou dólar depois. O câmbio desse intervalo sai da sua margem.',
      'Use o perfil Agente de Turismo e a janela da semana. Na planilha, a cotação atualizada mostra quais pacotes precisam de novo preço.',
      'Exemplo: € 30 mil para um grupo. Cada R$ 0,10 no euro muda o custo em R$ 3 mil. Veja a simulação de parcelas antes de definir a data da compra.',
    ],
    platforms: ['sheets', 'slack', 'calendar', 'assistants'], screens: [{ to: '/calculadora', label: 'Calculadora' }, { to: '/radar', label: 'Radar' }],
  },
  {
    id: 'servicos', area: 'Serviços', title: 'Freelancer Internacional', profile: 'freelancer', ccy: 'USD', freq: 'biweekly',
    desc: 'Pagamentos do exterior convertidos com contexto, sem abrir vários sites.',
    detail: 'O dia do recebimento entra na agenda com a leitura do perfil freelancer. Pela IA, pergunte como está a janela e registre a decisão.',
    ask: 'Recebi US$ 5 mil de um cliente. Como está o dólar para o freelancer hoje e nas próximas duas semanas?',
    lesson: [
      'Quem recebe do exterior costuma converter no dia em que o dinheiro cai. A cotação daquele dia vira o seu salário.',
      'O perfil Freelancer lê o mercado do lado de quem vende moeda. Olhe a janela de 2x no mês e considere também a taxa cobrada pela plataforma de recebimento.',
      'Exemplo: US$ 5 mil. Uma diferença de R$ 0,08 na cotação são R$ 400. Coloque o recebimento na agenda e consulte a leitura antes de converter.',
    ],
    platforms: ['calendar', 'sheets', 'notion', 'assistants'], screens: [{ to: '/concierge', label: 'Concierge' }, { to: '/historico', label: 'Histórico' }],
  },
  {
    id: 'dados', area: 'Dados', title: 'Analista de Dados', profile: 'importador', ccy: 'USD', freq: 'daily',
    desc: 'A leitura da Treend dentro do seu modelo, em JSON ou tabela.',
    detail: 'Consulte índice, zonas e volatilidade por HTTP ou Power Query e cruze com vendas, estoque e compras. A resposta vem estruturada, pronta para o seu pipeline.',
    ask: 'Liste o índice Treend de dólar, euro, libra e yuan em todas as janelas, em formato de tabela.',
    lesson: [
      'O índice Treend funciona como mais uma variável do seu modelo: um número de 0 a 100 por moeda, perfil e janela.',
      'Guarde sempre os três junto com o valor. Um índice 60 do importador na semana não é comparável com um 60 do exportador no mês.',
      'Exemplo: grave a leitura uma vez por dia e cruze com as compras do ERP. Em alguns meses, dá para ver em que nível de índice a empresa costuma fechar câmbio.',
    ],
    platforms: ['powerbi', 'excel', 'n8n', 'erp'], screens: [{ to: '/mapa', label: 'Mapa de calor' }, { to: '/mcp', label: 'Treend MCP' }],
  },
  {
    id: 'ti', area: 'Tecnologia', title: 'TI e Automação', profile: 'importador', ccy: 'USD', freq: 'daily',
    desc: 'Um único link para ligar a Treend ao ERP, aos fluxos e aos agentes.',
    detail: 'O Treend MCP usa HTTP e JSON-RPC. Ligue ao n8n, Make, Zapier ou Copilot Studio e deixe cada área consultar o câmbio no sistema que já usa.',
    ask: 'Quais ferramentas da Treend estão disponíveis e quais parâmetros cada uma recebe?',
    lesson: [
      'Um único endereço atende todas as áreas. O sistema envia um POST com moeda, perfil, janela e valor e recebe a leitura em JSON.',
      'O link é pessoal e dá acesso à conta. Guarde em um cofre de segredos, nunca no código do site ou em um repositório.',
      'Exemplo: o ERP cria um título em dólar, o n8n consulta a Treend e grava cotação e índice no registro. Guarde a resposta por alguns minutos para evitar consultas repetidas.',
    ],
    platforms: ['erp', 'n8n', 'make', 'zapier', 'copilot'], screens: [{ to: '/mcp', label: 'Treend MCP' }, { to: '/suporte', label: 'Suporte' }],
  },
]

/** Link pessoal do MCP: é uma credencial, então só aceitamos o formato completo. */
export const LINK_RE = /^https:\/\/[^\s'"\\]+\/mcp\/tr_[A-Za-z0-9_-]{10,}$/

/** O servidor pode responder em JSON puro ou em um evento SSE ("data: {...}"). */
export function parseRpc(text: string): { result?: unknown; error?: unknown } {
  const sse = /^data: ?(.*)$/m.exec(text)
  return JSON.parse(text.trimStart().startsWith('{') || !sse ? text : sse[1])
}

const q = (s: string) => JSON.stringify(s)

/** Ferramenta do MCP que responde à leitura escolhida. */
export const toolName = (c: Config) => (c.asset ? 'analisar_ativo' : 'concierge_cambio')

/** Chamada HTTP usada por todas as receitas diretas. */
export const rpcBody = (c: Config) => ({
  jsonrpc: '2.0', id: 1, method: 'tools/call',
  params: {
    name: toolName(c),
    arguments: c.asset ? { ativo: ticker(c.asset), classe: ASSETS[c.asset].classe } : { perfil: c.profile, moeda: c.ccy, janela: c.freq, valor: 10000 },
  },
})

export const curl = (c: Config) =>
  `curl -s -X POST '${c.url}' \\\n  -H 'content-type: application/json' \\\n  -H 'accept: application/json, text/event-stream' \\\n  -d '${JSON.stringify(rpcBody(c))}'`

/** Consulta comum: chama a ferramenta, trata erro e guarda a resposta por 10 minutos. */
const appsBase = (c: Config) => `// Treend para Google. Este link é pessoal: não compartilhe este arquivo.
const TREEND_URL = ${q(c.url)};

function treendChamar_(ferramenta, args) {
  const cache = CacheService.getScriptCache();
  const chave = 'treend:' + ferramenta + JSON.stringify(args);
  const salvo = cache.get(chave);
  if (salvo) return JSON.parse(salvo);
  const r = UrlFetchApp.fetch(TREEND_URL, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Accept: 'application/json, text/event-stream' },
    payload: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: ferramenta, arguments: args } }),
  });
  let texto = r.getContentText();
  if (r.getResponseCode() !== 200) throw new Error('Treend: ' + texto);
  if (texto.trim()[0] !== '{') texto = texto.match(/^data: ?(.*)$/m)[1];
  const resp = JSON.parse(texto);
  if (resp.error) throw new Error('Treend: ' + (resp.error.message || resp.error));
  const saida = resp.result.content[0].text;
  if (resp.result.isError) throw new Error('Treend: ' + saida);
  const dados = JSON.parse(saida);
  if (dados.erro) throw new Error('Treend: ' + dados.erro);
  cache.put(chave, saida, 600); // 10 minutos
  return dados;
}
${c.asset ? assetRead(c) : FX_READ(c)}`

const FX_READ = (c: Config) => `
const MOEDA = ${q(c.ccy)}, PERFIL = ${q(c.profile)}, JANELA = ${q(c.freq)};

function treendLer_(moeda, perfil, janela, valor) {
  return treendChamar_('concierge_cambio', { moeda: moeda || MOEDA, perfil: perfil || PERFIL, janela: janela || JANELA, valor: Number(valor) || 10000 });
}`

const assetRead = (c: Config) => `
const ATIVO = ${q(ticker(c.asset!))}, OPERACAO = ${q(c.side === 'sell' ? 'vender' : 'comprar')}, JANELA = ${q(c.freq)}, CLASSE = ${q(ASSETS[c.asset!].classe)};
// código: [nome, unidade, contrato]
const NOMES = {
${Object.entries(ASSETS).filter(([, v]) => v.classe === ASSETS[c.asset!].classe).map(([k, v]) => `  ${q(ticker(k))}: [${q(v.name)}, ${q(v.unit)}, ${q(k)}],`).join('\n')}
};
const JANELAS = {
  hourly: ['ultima_hora', 'Última hora'], daily: ['uma_vez_ao_dia', '1x ao dia'], weekly: ['uma_vez_na_semana', '1x na semana'],
  biweekly: ['duas_vezes_no_mes', '2x no mês'], monthly: ['uma_vez_ao_mes', '1x ao mês'],
};

function treendLer_(ativo, operacao, janela) {
  ativo = ativo || ATIVO; operacao = operacao || OPERACAO; janela = janela || JANELA;
  if (!JANELAS[janela]) throw new Error('Janela desconhecida: ' + janela);
  if (operacao !== 'comprar' && operacao !== 'vender') throw new Error('Operação deve ser comprar ou vender');
  const d = treendChamar_('analisar_ativo', { ativo: ativo, classe: CLASSE });
  const leitura = (d.indice_por_frequencia || d.indice_por_tempo_grafico || {})[JANELAS[janela][0]];
  if (!leitura || leitura.indice_treend == null) throw new Error('Treend: ' + ativo + ' está sem índice nesta janela agora');
  const nome = NOMES[ativo] || [d.nome, d.moeda, d.simbolo];
  // Código desconhecido pode voltar como outra empresa: só aceita o mesmo código que foi pedido.
  if (d.simbolo !== nome[2] || (!NOMES[ativo] && d.ticker !== ativo && d.simbolo.split(':')[1] !== ativo)) throw new Error('Treend: a resposta veio de outro contrato (' + d.simbolo + ')');
  // Quem vende usa o índice de venda: 100 menos o de compra.
  const indice = operacao === 'vender' ? Math.round((100 - leitura.indice_treend) * 10) / 10 : leitura.indice_treend;
  return {
    nome: nome[0], unidade: nome[1], operacao: operacao, prazo: JANELAS[janela][1], preco: d.preco, variacao: d.variacao_dia_pct,
    leitura: { indice_treend: indice, preco: leitura.zona === 'Neutro' ? 'Preço perto da média' : 'Preço ' + leitura.zona.toLowerCase() },
  };
}`

const SHEETS_FN = `

/**
 * Leitura da Treend na planilha.
 * @param {string} campo indice, confianca, cotacao, reais, economia ou zona1 a zona6
 * @customfunction
 */
function TREEND(campo, moeda, perfil, janela, valor) {
  const d = treendLer_(moeda, perfil, janela, valor);
  const zona = /^zona([1-6])$/.exec(campo);
  if (zona) return d.zonas_projetadas[Number(zona[1]) - 1].preco_projetado;
  const campos = {
    indice: d.leitura.indice_treend, confianca: d.leitura.confianca, cotacao: d.operacao.cotacao_atual,
    reais: d.operacao.valor_em_reais, economia: d.estimativas_reais.total,
  };
  if (!(campo in campos)) throw new Error('Campo desconhecido: ' + campo);
  return campos[campo];
}`

const ASSET_SHEETS_FN = `

/**
 * Leitura da Treend na planilha.
 * @param {string} campo indice, preco, variacao ou leitura
 * @customfunction
 */
function TREEND(campo, ativo, operacao, janela) {
  const d = treendLer_(ativo, operacao, janela);
  const campos = { indice: d.leitura.indice_treend, preco: d.preco, variacao: d.variacao, leitura: d.leitura.preco };
  if (!(campo in campos)) throw new Error('Campo desconhecido: ' + campo);
  return campos[campo];
}`

const ASSET_RESUMO = `

function treendResumo_(d) {
  const n = (x, casas) => Number(x).toFixed(casas).replace('.', ',');
  return [
    'Treend: ' + d.nome + ' para ' + d.operacao + ' (' + d.prazo + ')',
    'Preço: ' + (Math.abs(d.preco) < 1 ? n(d.preco, 8).replace(/0+$/, '') : n(d.preco, 2)) + ' ' + d.unidade + (d.variacao == null ? '' : ' (' + (d.variacao > 0 ? '+' : '') + n(d.variacao, 2) + '% no dia)'),
    'Índice Treend de ' + (d.operacao === 'vender' ? 'venda' : 'compra') + ': ' + Math.round(d.leitura.indice_treend) + '/100',
    d.leitura.preco,
    'Conteúdo informativo. Não é recomendação de investimento.',
  ].join('\\n');
}`

const RESUMO = `

function treendResumo_(d) {
  const n = (x) => 'R$ ' + Number(x).toFixed(4).replace('.', ',');
  return [
    'Treend: ' + d.operacao.moeda + ' para ' + d.operacao.perfil + ' (' + d.operacao.prazo + ')',
    'Cotação: ' + n(d.operacao.cotacao_atual),
    'Índice Treend: ' + d.leitura.indice_treend + '/100 (' + d.leitura.confianca + ')',
    'Zonas de preço: ' + d.zonas_projetadas.slice(0, 3).map((z) => n(z.preco_projetado)).join(' | '),
    'Conteúdo informativo. Não é recomendação de investimento.',
  ].join('\\n');
}`

/** Dia útil bancário no Brasil: sem fim de semana, feriados nacionais, carnaval e Corpus Christi (não há câmbio). */
const DIA_UTIL = `

function treendDiaUtil_(data) {
  if (data.getDay() === 0 || data.getDay() === 6) return false;
  const ano = data.getFullYear();
  const chave = (d) => (d.getMonth() + 1) + '-' + d.getDate();
  const fixos = ['1-1', '4-21', '5-1', '9-7', '10-12', '11-2', '11-15', '11-20', '12-25'];
  // Páscoa (calendário gregoriano): dela saem as datas que mudam todo ano.
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  const pascoa = (dias) => chave(new Date(ano, Math.floor(n / 31) - 1, (n % 31) + 1 + dias));
  // Carnaval (segunda e terça), Sexta-feira Santa e Corpus Christi.
  const moveis = [-48, -47, -2, 60].map(pascoa);
  return !fixos.concat(moveis).includes(chave(data));
}`

const daily = (c: Config, body: string) => `${c.asset ? ASSET_RESUMO : RESUMO}${DIA_UTIL}

const INDICE_MINIMO = ${c.min}; // 0 = avisa todo dia útil

function enviarTreend() {
  if (!treendDiaUtil_(new Date())) return;
  const d = treendLer_();
  if (d.leitura.indice_treend < INDICE_MINIMO) return;
${body}
}

// Execute uma vez para agendar o envio diário entre 9h e 10h.
function instalar() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'enviarTreend').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('enviarTreend').timeBased().atHour(9).everyDays(1).create();
}`

const post = (url: string, payload: string, headers = '') =>
  `  UrlFetchApp.fetch(${url}, {
    method: 'post', contentType: 'application/json',${headers}
    payload: JSON.stringify(${payload}),
  });`

/** Título do evento criado na agenda. */
export const eventTitle = (c: Config) => (c.asset ? `${ASSETS[c.asset].name} · Treend` : 'Janela de câmbio · Treend')

export const appsScript = (id: 'sheets' | 'calendar' | 'slack' | 'teams' | 'zoom', c: Config) => {
  const base = appsBase(c)
  if (id === 'sheets') return base + (c.asset ? ASSET_SHEETS_FN : SHEETS_FN)
  if (id === 'calendar') return base + daily(c, `  const titulo = ${q(eventTitle(c))};
  const inicio = new Date(); inicio.setHours(10, 0, 0, 0);
  const fim = new Date(inicio.getTime() + 15 * 60 * 1000);
  const agenda = CalendarApp.getDefaultCalendar();
  const atual = agenda.getEventsForDay(inicio).filter((e) => e.getTitle() === titulo)[0];
  if (atual) atual.setDescription(treendResumo_(d));
  else agenda.createEvent(titulo, inicio, fim, { description: treendResumo_(d) });`)
  if (id === 'slack') return `${base}\nconst SLACK_WEBHOOK = 'COLE_AQUI_O_WEBHOOK_DO_SLACK';` + daily(c, post('SLACK_WEBHOOK', '{ text: treendResumo_(d) }'))
  if (id === 'teams') return `${base}\nconst TEAMS_WEBHOOK = 'COLE_AQUI_A_URL_DO_FLUXO_DO_TEAMS';` + daily(c, post('TEAMS_WEBHOOK', `{
      type: 'message',
      attachments: [{
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
          type: 'AdaptiveCard', version: '1.4', $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
          body: treendResumo_(d).split('\\n').map((text) => ({ type: 'TextBlock', text, wrap: true })),
        },
      }],
    }`))
  return `${base}\nconst ZOOM_ENDPOINT = 'COLE_AQUI_O_ENDPOINT_SEM_O_FORMAT';\nconst ZOOM_TOKEN = 'COLE_AQUI_O_TOKEN';` + daily(c, post(`ZOOM_ENDPOINT + '?format=full'`, `{
      content: { head: { text: 'Treend' }, body: [{ type: 'message', text: treendResumo_(d) }] },
    }`, `\n    headers: { Authorization: 'Bearer ' + ZOOM_TOKEN },`))
}

const FX_TABLE = `  Leitura = {
    {"Moeda", Dados[operacao][moeda]},
    {"Perfil", Dados[operacao][perfil]},
    {"Janela", Dados[operacao][prazo]},
    {"Cotação", Dados[operacao][cotacao_atual]},
    {"Índice Treend", Dados[leitura][indice_treend]},
    {"Confiança", Dados[leitura][confianca]}},
  Zonas = List.Transform(Dados[zonas_projetadas], each {"Zona " & Text.From([zona]), [preco_projetado]}),
  Tabela = #table({"Campo", "Valor"}, Leitura & Zonas)`

/** No contrato, a tabela traz as cinco janelas, já do lado da operação. */
const assetTable = (c: Config) => `  Janelas = Record.FieldOrDefault(Dados, "indice_por_frequencia", Dados[indice_por_tempo_grafico]),
  Indice = (janela) => let compra = try Record.Field(Janelas, janela)[indice_treend] otherwise null
    in if compra = null then null else ${c.side === 'sell' ? 'Number.Round(100 - compra, 1)' : 'compra'},
  Leitura = {
    {"Ativo", ${q(ASSETS[c.asset!].name)}},
    {"Operação", ${q(c.side === 'sell' ? 'Vender' : 'Comprar')}},
    {"Preço (${ASSETS[c.asset!].unit})", Dados[preco]},
    {"Variação do dia (%)", Dados[variacao_dia_pct]},
    {"Índice última hora", Indice("ultima_hora")},
    {"Índice 1x ao dia", Indice("uma_vez_ao_dia")},
    {"Índice 1x na semana", Indice("uma_vez_na_semana")},
    {"Índice 2x no mês", Indice("duas_vezes_no_mes")},
    {"Índice 1x ao mês", Indice("uma_vez_ao_mes")}},
  Tabela = #table({"Campo", "Valor"}, Leitura)`

const mRecord = (o: object) => Object.entries(o).map(([k, v]) => `${k} = ${typeof v === 'number' ? v : q(v)}`).join(', ')

/** Consulta do Power Query (Excel e Power BI usam a mesma linguagem M). */
export const powerQuery = (c: Config) => `let
  Corpo = Json.FromValue([jsonrpc = "2.0", id = 1, method = "tools/call",
    params = [name = ${q(toolName(c))}, arguments = [${mRecord(rpcBody(c).params.arguments)}]]]),
  Texto = Text.FromBinary(Web.Contents(${q(c.url)}, [
    Headers = [#"Content-Type" = "application/json", Accept = "application/json, text/event-stream"],
    Content = Corpo]), TextEncoding.Utf8),
  Limpo = if Text.StartsWith(Text.Trim(Texto), "{") then Texto
    else Text.BeforeDelimiter(Text.AfterDelimiter(Texto, "data:"), "#(lf)"),
  Dados = Json.Document(Json.Document(Limpo)[result][content]{0}[text]),
${c.asset ? assetTable(c) : FX_TABLE}
in
  Tabela`
