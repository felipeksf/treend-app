/* Treend Empresas: avatares dos modos de mercado. Cada um lê o contrato do seu mercado, do lado da operação:
   quem compra usa o índice de compra e quem vende usa 100 − índice, como no resto da plataforma.
   Só entram contratos com índice nas cinco janelas do MCP (conferido em 23/12/2026).
   Os demais mercados saem de businessMarkets.ts.
   Sem imports de execução, para os testes do Node carregarem este arquivo direto. */
import type { PlatformId, Role } from './business'

export type ModeRole = Role & { asset: string; side: 'buy' | 'sell' }
export type BusinessMode = { label: string; accent: string; roles: ModeRole[] }

type Draft = Omit<ModeRole, 'profile' | 'ccy' | 'platforms'> & { platforms: PlatformId[] }
/** O perfil de câmbio acompanha o lado: é o que a tela usa se a pessoa trocar a leitura para câmbio. */
const make = (list: Draft[]): ModeRole[] => list.map((r) => ({ ...r, profile: r.side === 'sell' ? 'exportador' : 'importador', ccy: 'USD' }))

const KC = 'ICEUS:KC1!', RC = 'ICEEUR:RC1!', FEF = 'SGX:FEF1!', CCM = 'BMFBOVESPA:CCM1!', BGI = 'BMFBOVESPA:BGI1!', SB = 'ICEUS:SB1!', W = 'ICEEUR:W1!', ETH = 'BMFBOVESPA:ETH1!', ZS = 'CBOT:ZS1!', GC = 'COMEX:GC1!', BRN = 'ICEEUR:BRN1!'

const cafe = [{ to: '/cafe', label: 'Painel do café' }, { to: '/cafe-calculadora', label: 'Calculadora do café' }]
const aco = [{ to: '/aco', label: 'Painel do aço' }, { to: '/aco-calculadora', label: 'Calculadora do aço' }]
const milho = [{ to: '/modo/milho', label: 'Painel do milho' }, { to: '/projecoes?c=commod', label: 'Projeções' }]
const boi = [{ to: '/modo/boi', label: 'Painel do boi' }, { to: '/projecoes?c=commod', label: 'Projeções' }]
const acucar = [{ to: '/modo/acucar', label: 'Painel do açúcar' }, { to: '/projecoes?c=commod', label: 'Projeções' }]
const soja = [{ to: '/modo/soja', label: 'Painel da soja' }, { to: '/projecoes?c=commod', label: 'Projeções' }]
const ouro = [{ to: '/modo/ouro', label: 'Painel do ouro' }, { to: '/projecoes?c=commod', label: 'Projeções' }]
const petroleo = [{ to: '/modo/petroleo', label: 'Painel do petróleo' }, { to: '/projecoes?c=commod', label: 'Projeções' }]

export const BUSINESS_MODES: Record<string, BusinessMode> = {
  cafe: {
    label: 'Modo café', accent: 'do café.',
    roles: make([
      {
        id: 'cafe-produtor', area: 'Fazenda', title: 'Produtor de Café', asset: KC, side: 'sell', freq: 'biweekly',
        desc: 'O momento de vender a safra em lotes, com a leitura de Nova York.',
        detail: 'Acompanhe o arábica em Nova York pelo índice de venda. Quando ele sobe, o preço está acima da própria média recente. O aviso chega no canal que você escolher.',
        ask: 'Analise o café arábica em Nova York (KC1!) para quem vai vender: preço, variação do dia e índice em cada janela.',
        lesson: [
          'Quem colhe uma vez por ano costuma vender quando precisa de caixa, e não quando o preço ajuda.',
          'Aqui o índice é o de venda: quanto mais alto, mais o preço está acima da própria média. Acompanhe a janela de 2x no mês para dividir a safra em lotes.',
          'Exemplo: são 500 sacas para vender. Cada US$ 0,10 por libra em Nova York muda a saca em cerca de US$ 13, ou perto de R$ 37 mil no lote, com o dólar a R$ 5,65. Frete, qualidade e diferencial da praça entram à parte.',
        ],
        platforms: ['slack', 'sheets', 'calendar', 'assistants'], screens: cafe,
      },
      {
        id: 'cafe-cooperativa', area: 'Cooperativa', title: 'Comprador de Cooperativa', asset: KC, side: 'buy', freq: 'daily',
        desc: 'A leitura do dia antes de abrir o preço de balcão para o cooperado.',
        detail: 'A equipe de compra recebe o preço de Nova York e o índice de manhã. A tabela de balcão sai com a mesma referência para todas as unidades.',
        ask: 'Antes de abrir o preço de balcão, analise o arábica em Nova York (KC1!) para quem compra na janela diária.',
        lesson: [
          'Cada unidade da cooperativa pode acabar comprando por uma referência diferente no mesmo dia.',
          'Use a janela diária. Índice de compra alto indica preço abaixo da própria média; índice baixo indica preço esticado. A leitura é estatística e não prevê o próximo movimento.',
          'Exemplo: em uma compra de 2 mil sacas, R$ 20 por saca representam R$ 40 mil. Com a leitura no Teams às 9h, todas as unidades partem do mesmo número.',
        ],
        platforms: ['teams', 'excel', 'erp', 'powerbi'], screens: cafe,
      },
      {
        id: 'cafe-exportador', area: 'Comercial', title: 'Exportador de Café', asset: KC, side: 'sell', freq: 'weekly',
        desc: 'Preço em dólar e câmbio lado a lado para fechar o embarque.',
        detail: 'A margem depende de dois preços: o café em Nova York e o dólar. Leve a leitura do café para a planilha e use os avatares de câmbio, logo abaixo, para a moeda.',
        ask: 'Compare o índice de venda do arábica (KC1!) com a leitura do dólar para exportador na janela semanal.',
        lesson: [
          'O exportador pode acertar o preço do café e perder a margem no câmbio, ou o contrário.',
          'Leia os dois separadamente. O índice de venda do café mostra se o preço em dólar está acima da média. A leitura do dólar para exportador fala da conversão para reais.',
          'Exemplo: um contrato de Nova York tem 37.500 libras. Em 10 contratos, 5 centavos de dólar por libra mudam a receita em US$ 18.750, antes do câmbio.',
        ],
        platforms: ['sheets', 'zoom', 'salesforce', 'assistants'], screens: cafe,
      },
      {
        id: 'cafe-torrefador', area: 'Indústria', title: 'Torrefador', asset: RC, side: 'buy', freq: 'monthly',
        desc: 'O custo do robusta no mês para planejar compra e tabela de preços.',
        detail: 'O robusta de Londres é referência para a parte do blend que pesa no custo. Traga a leitura mensal para a planilha de custo e compare com o preço do seu fornecedor.',
        ask: 'Analise o café robusta em Londres (RC1!) para uma torrefação que compra todo mês.',
        lesson: [
          'O grão verde muda de preço toda semana, mas a tabela do cliente muda poucas vezes por ano.',
          'Olhe a janela mensal do robusta. Índice de compra alto indica preço abaixo da própria média. Índice baixo é um alerta para revisar custo e estoque.',
          'Exemplo: a torrefação usa 60 toneladas por mês. Cada US$ 100 por tonelada muda o custo em US$ 6 mil. O preço do conilon no Brasil tem diferencial próprio.',
        ],
        platforms: ['sheets', 'excel', 'n8n', 'assistants'], screens: cafe,
      },
    ]),
  },
  aco: {
    label: 'Modo aço', accent: 'do aço.',
    roles: make([
      {
        id: 'aco-comprador', area: 'Suprimentos', title: 'Comprador de Aço', asset: FEF, side: 'buy', freq: 'biweekly',
        desc: 'O minério como referência na conversa com a usina e o distribuidor.',
        detail: 'O minério de ferro em Singapura é uma das referências do custo do aço. Leve a leitura para a negociação e compare com o reajuste que o fornecedor pediu.',
        ask: 'Analise o minério de ferro em Singapura (FEF1!) para quem compra aço e mostre o índice em cada janela.',
        lesson: [
          'O reajuste chega pronto do fornecedor, e o comprador precisa de um dado externo para discutir.',
          'Use a janela de 2x no mês. Índice de compra alto indica minério abaixo da própria média. É uma referência de custo, não o preço da chapa ou do vergalhão.',
          'Exemplo: em 100 toneladas por mês, R$ 150 por tonelada representam R$ 15 mil. Se o minério está abaixo da média, vale perguntar o que justifica o aumento.',
        ],
        platforms: ['excel', 'teams', 'erp', 'assistants'], screens: aco,
      },
      {
        id: 'aco-mineradora', area: 'Comercial', title: 'Vendedor de Minério', asset: FEF, side: 'sell', freq: 'weekly',
        desc: 'O índice de venda do minério antes de precificar o próximo lote.',
        detail: 'Acompanhe o contrato de Singapura pelo lado de quem vende e receba um aviso quando o índice chegar no nível que a mesa definiu.',
        ask: 'Mostre o minério de ferro em Singapura (FEF1!) para quem vende: preço, variação e índice por janela.',
        lesson: [
          'Quem vende minério olha o preço do dia, mas nem sempre sabe se ele está alto ou baixo para o período.',
          'Aqui o índice é o de venda: alto quando o preço está acima da própria média. Teor, frete e prêmio de qualidade ficam fora da leitura.',
          'Exemplo: em um lote de 50 mil toneladas, US$ 2 por tonelada representam US$ 100 mil. O aviso por índice mínimo evita acompanhar a tela o dia todo.',
        ],
        platforms: ['slack', 'powerbi', 'sheets', 'salesforce'], screens: aco,
      },
      {
        id: 'aco-obras', area: 'Construção', title: 'Gerente de Obras', asset: FEF, side: 'buy', freq: 'monthly',
        desc: 'Um sinal de custo do aço para o cronograma de compras da obra.',
        detail: 'Coloque a leitura mensal ao lado do cronograma. Ela ajuda a decidir quando pedir novas cotações de vergalhão, tela e perfis.',
        ask: 'Com a leitura mensal do minério (FEF1!), o que devo considerar ao cotar vergalhão para a próxima etapa da obra?',
        lesson: [
          'O aço é comprado por etapa, e uma cotação antiga pode furar o orçamento da obra.',
          'Veja a janela mensal. O minério costuma levar tempo para chegar ao preço do vergalhão, então use o índice como sinal para pedir cotação, não como preço.',
          'Exemplo: a próxima etapa pede 40 toneladas de vergalhão. Cada R$ 200 por tonelada muda o orçamento em R$ 8 mil. Um evento na agenda lembra de cotar.',
        ],
        platforms: ['calendar', 'sheets', 'notion', 'assistants'], screens: aco,
      },
      {
        id: 'aco-distribuidor', area: 'Distribuição', title: 'Distribuidor de Aço', asset: FEF, side: 'buy', freq: 'weekly',
        desc: 'Reposição de estoque com a leitura do minério no painel da empresa.',
        detail: 'Junte a leitura semanal com o giro do estoque. A equipe de compra e a de vendas passam a olhar o mesmo painel antes de mudar a tabela.',
        ask: 'Analise o minério de ferro (FEF1!) na semana e no mês para um distribuidor que vai repor estoque.',
        lesson: [
          'Estoque caro em mercado que cai consome a margem. Estoque baixo em mercado que sobe perde venda.',
          'Compare a janela semanal com a mensal. Quando as duas apontam para o mesmo lado, a leitura é mais consistente. Quando divergem, o mercado está mudando de ritmo.',
          'Exemplo: com 500 toneladas em estoque, cada R$ 100 por tonelada muda o valor do estoque em R$ 50 mil.',
        ],
        platforms: ['powerbi', 'erp', 'slack', 'make'], screens: aco,
      },
    ]),
  },
  milho: {
    label: 'Modo milho', accent: 'do milho.',
    roles: make([
      {
        id: 'milho-produtor', area: 'Fazenda', title: 'Produtor de Milho', asset: CCM, side: 'sell', freq: 'biweekly',
        desc: 'Venda da safra em etapas, com o preço da B3 e o índice de venda.',
        detail: 'O contrato da B3 já é cotado em reais por saca. Acompanhe o índice de venda e receba o aviso no nível que fizer sentido para o seu custo.',
        ask: 'Analise o milho da B3 (CCM1!) para quem vai vender a safra em etapas.',
        lesson: [
          'Na colheita, muita gente vende ao mesmo tempo, e o armazém cheio apressa a decisão.',
          'O índice é o de venda: alto quando o preço está acima da própria média. Compare com o seu custo por saca antes de decidir.',
          'Exemplo: em 10 mil sacas, R$ 2 por saca representam R$ 20 mil. A B3 tem Campinas como referência, então desconte a diferença da sua praça.',
        ],
        platforms: ['slack', 'sheets', 'calendar', 'assistants'], screens: milho,
      },
      {
        id: 'milho-racao', area: 'Nutrição animal', title: 'Comprador de Ração', asset: CCM, side: 'buy', freq: 'weekly',
        desc: 'O milho da semana para granjas e fábricas de ração.',
        detail: 'O milho é um dos principais custos da ração. A leitura semanal chega ao time de compras junto com o estoque e o consumo previsto.',
        ask: 'Analise o milho da B3 (CCM1!) para uma granja que compra toda semana.',
        lesson: [
          'A granja não pode parar de comprar. O que dá para ajustar é quanto antecipar em cada semana.',
          'Índice de compra alto indica preço abaixo da própria média. Índice baixo indica preço esticado. Cruze com os dias de estoque que você tem.',
          'Exemplo: em 3 mil sacas por mês, R$ 3 por saca mudam o custo em R$ 9 mil.',
        ],
        platforms: ['excel', 'erp', 'teams', 'n8n'], screens: milho,
      },
      {
        id: 'milho-cerealista', area: 'Comercial', title: 'Cerealista', asset: CCM, side: 'sell', freq: 'daily',
        desc: 'Compra do produtor e venda à indústria com a mesma referência do dia.',
        detail: 'A mesa recebe a leitura de manhã e ajusta as ofertas do dia. Troque a operação para comprar quando a dúvida for o preço ao produtor.',
        ask: 'Mostre o milho da B3 (CCM1!) na janela diária, para compra e para venda.',
        lesson: [
          'O cerealista vive da diferença entre os dois lados, e ela é pequena perto do volume.',
          'O índice de venda é 100 menos o de compra. Se um está em 70, o outro está em 30: o mesmo preço favorece um lado e aperta o outro.',
          'Exemplo: em 50 mil sacas, R$ 1 por saca representa R$ 50 mil. A leitura diária ajuda a perceber quando o preço saiu da faixa normal.',
        ],
        platforms: ['slack', 'sheets', 'hubspot', 'zapier'], screens: milho,
      },
      {
        id: 'milho-etanol', area: 'Indústria', title: 'Usina de Etanol de Milho', asset: CCM, side: 'buy', freq: 'monthly',
        desc: 'O custo do grão no mês ao lado do preço do etanol.',
        detail: 'A margem depende do milho que entra e do etanol que sai. Leve os dois contratos da B3 para o painel e acompanhe a relação entre eles.',
        ask: 'Compare o milho (CCM1!) e o etanol (ETH1!) na B3 na janela mensal.',
        lesson: [
          'A usina compra milho e vende etanol. Olhar só um dos preços esconde a margem.',
          'Leia o milho pelo índice de compra e o etanol pelo de venda. O cenário mais favorável é aquele em que os dois estão altos.',
          'Exemplo: em 100 mil sacas por mês, R$ 0,50 por saca muda o custo em R$ 50 mil.',
        ],
        platforms: ['powerbi', 'excel', 'erp', 'assistants'], screens: milho,
      },
    ]),
  },
  boi: {
    label: 'Modo boi', accent: 'do boi.',
    roles: make([
      {
        id: 'boi-pecuarista', area: 'Fazenda', title: 'Pecuarista', asset: BGI, side: 'sell', freq: 'biweekly',
        desc: 'A arroba da B3 pelo lado de quem vende, para planejar o embarque.',
        detail: 'Acompanhe o boi gordo na B3 e receba o aviso quando o índice de venda chegar no nível que você definiu para negociar com o frigorífico.',
        ask: 'Analise o boi gordo da B3 (BGI1!) para quem vai vender um lote nas próximas semanas.',
        lesson: [
          'Com o boi pronto, cada semana de espera custa pasto ou ração. A venda precisa de uma referência rápida.',
          'O índice é o de venda: alto quando a arroba está acima da própria média. Compare com o preço da sua região, que pode ter diferença para a B3.',
          'Exemplo: 100 animais de 20 arrobas são 2 mil arrobas. Cada R$ 5 na arroba muda a venda em R$ 10 mil.',
        ],
        platforms: ['slack', 'calendar', 'sheets', 'assistants'], screens: boi,
      },
      {
        id: 'boi-frigorifico', area: 'Originação', title: 'Comprador de Gado', asset: BGI, side: 'buy', freq: 'daily',
        desc: 'A leitura do dia para montar a escala de abate do frigorífico.',
        detail: 'Os compradores recebem preço, variação e índice no mesmo canal, antes de ligar para as fazendas.',
        ask: 'Analise o boi gordo da B3 (BGI1!) para um frigorífico que compra todos os dias.',
        lesson: [
          'A escala de abate não espera, mas alongar ou encurtar a compra em alguns dias muda o custo médio.',
          'Use a janela diária. Índice de compra alto indica arroba abaixo da própria média. Cruze com quantos dias de escala já estão fechados.',
          'Exemplo: 500 animais de 20 arrobas somam 10 mil arrobas. Cada R$ 3 na arroba muda a compra em R$ 30 mil.',
        ],
        platforms: ['teams', 'erp', 'powerbi', 'excel'], screens: boi,
      },
      {
        id: 'boi-confinador', area: 'Confinamento', title: 'Confinador', asset: CCM, side: 'buy', freq: 'weekly',
        desc: 'O milho da ração, que pesa na conta do confinamento.',
        detail: 'Esta função lê o milho da B3, e não o boi. Para fechar a conta, acompanhe também a arroba no avatar do Pecuarista.',
        ask: 'Compare o milho (CCM1!) para comprar e o boi gordo (BGI1!) para vender na janela semanal.',
        lesson: [
          'O confinador compra ração hoje para vender boi daqui a meses. A margem nasce na compra do milho.',
          'Leia o milho pelo índice de compra. Depois compare com o índice de venda do boi para o mês em que o lote sai.',
          'Exemplo: mil animais que comem 8 kg de milho por dia, em 100 dias, usam cerca de 13 mil sacas. Cada R$ 2 por saca muda o custo em perto de R$ 27 mil.',
        ],
        platforms: ['sheets', 'excel', 'slack', 'assistants'], screens: boi,
      },
      {
        id: 'boi-varejo', area: 'Varejo', title: 'Comprador de Carnes', asset: BGI, side: 'buy', freq: 'monthly',
        desc: 'A tendência da arroba para negociar com o frigorífico e planejar ofertas.',
        detail: 'Redes de açougue, supermercados e restaurantes usam a arroba como referência na conversa com o fornecedor.',
        ask: 'Com a leitura mensal do boi gordo (BGI1!), o que devo considerar ao negociar carne para o próximo mês?',
        lesson: [
          'O preço da carne chega ao varejo depois do preço do boi. Quem olha só a tabela do fornecedor fica sabendo tarde.',
          'Veja a janela mensal. Índice de compra alto indica arroba abaixo da própria média, um bom momento para pedir revisão de preço.',
          'Exemplo: uma rede que compra o equivalente a 200 arrobas por semana sente cada R$ 5 na arroba como R$ 1 mil por semana.',
        ],
        platforms: ['sheets', 'calendar', 'make', 'notion'], screens: boi,
      },
    ]),
  },
  acucar: {
    label: 'Modo açúcar', accent: 'do açúcar.',
    roles: make([
      {
        id: 'acucar-usina', area: 'Usina', title: 'Mesa de Açúcar da Usina', asset: SB, side: 'sell', freq: 'biweekly',
        desc: 'Fixação do açúcar bruto em Nova York pelo índice de venda.',
        detail: 'A mesa acompanha o contrato nº 11 e recebe o aviso no índice definido pela política comercial. O câmbio da fixação está nos avatares logo abaixo.',
        ask: 'Analise o açúcar bruto em Nova York (SB1!) para uma usina que vai fixar preço em etapas.',
        lesson: [
          'A usina fixa o preço ao longo de meses. Concentrar tudo em um dia aumenta o risco.',
          'O índice é o de venda: alto quando o preço está acima da própria média. Use a janela de 2x no mês para distribuir as fixações.',
          'Exemplo: em 10 mil toneladas, meio centavo de dólar por libra muda a receita em cerca de US$ 110 mil, antes do câmbio.',
        ],
        platforms: ['slack', 'excel', 'powerbi', 'assistants'], screens: acucar,
      },
      {
        id: 'acucar-etanol', area: 'Comercial', title: 'Vendedor de Etanol', asset: ETH, side: 'sell', freq: 'weekly',
        desc: 'O outro destino da cana, com o etanol hidratado da B3.',
        detail: 'Compare a leitura do etanol com a do açúcar para discutir o mix da semana com a produção.',
        ask: 'Compare o etanol da B3 (ETH1!) e o açúcar (SB1!) para quem vende, na janela semanal.',
        lesson: [
          'A mesma cana vira açúcar ou etanol, e a decisão do mix depende dos dois preços.',
          'Veja o índice de venda do etanol e depois o do açúcar. O mais alto mostra qual está mais acima da própria média, não qual paga mais por tonelada de cana.',
          'Exemplo: em 5 mil metros cúbicos, R$ 50 por metro cúbico representam R$ 250 mil.',
        ],
        platforms: ['sheets', 'teams', 'zoom', 'erp'], screens: acucar,
      },
      {
        id: 'acucar-industria', area: 'Suprimentos', title: 'Comprador da Indústria', asset: SB, side: 'buy', freq: 'monthly',
        desc: 'O açúcar como custo de alimentos e bebidas, na visão do mês.',
        detail: 'Traga a leitura mensal para a planilha de custo e compare com o contrato do fornecedor antes de renovar.',
        ask: 'Analise o açúcar bruto (SB1!) na janela mensal para uma indústria de alimentos que vai renovar contrato.',
        lesson: [
          'O contrato de fornecimento costuma durar meses. Renovar em um pico de preço carrega o custo por todo o período.',
          'Índice de compra alto indica preço abaixo da própria média. O açúcar no Brasil soma refino, frete e impostos a essa referência.',
          'Exemplo: em 200 toneladas por mês, um centavo de dólar por libra muda o custo em cerca de US$ 4,4 mil.',
        ],
        platforms: ['excel', 'erp', 'calendar', 'assistants'], screens: acucar,
      },
      {
        id: 'acucar-trading', area: 'Exportação', title: 'Exportador de Açúcar Branco', asset: W, side: 'sell', freq: 'daily',
        desc: 'O açúcar branco de Londres para cotar o embarque do dia.',
        detail: 'O contrato nº 5 de Londres é referência para o açúcar refinado. A leitura diária entra na cotação enviada ao cliente.',
        ask: 'Analise o açúcar branco em Londres (W1!) para quem exporta e precisa cotar hoje.',
        lesson: [
          'A proposta vale por poucas horas, e o preço pode mudar antes da resposta do cliente.',
          'Use a janela diária e o índice de venda. Alto indica preço acima da própria média. Ajuste a validade da proposta quando a leitura mudar rápido.',
          'Exemplo: em um embarque de 5 mil toneladas, US$ 5 por tonelada representam US$ 25 mil.',
        ],
        platforms: ['slack', 'salesforce', 'sheets', 'zapier'], screens: acucar,
      },
    ]),
  },
  soja: {
    label: 'Modo soja', accent: 'da soja.',
    roles: make([
      {
        id: 'soja-produtor', area: 'Fazenda', title: 'Produtor de Soja', asset: ZS, side: 'sell', freq: 'biweekly',
        desc: 'Venda da safra em lotes, com Chicago pelo lado de quem vende.',
        detail: 'Acompanhe a soja em Chicago pelo índice de venda e receba o aviso no nível que você definiu. O dólar e o prêmio do porto completam o preço da saca.',
        ask: 'Analise a soja em Chicago (ZS1!) para quem vai vender a safra em lotes.',
        lesson: [
          'O preço da saca junta três partes: Chicago, dólar e prêmio. Quem olha só o balcão não sabe qual delas mudou.',
          'O índice é o de venda: alto quando o preço está acima da própria média. Use a janela de 2x no mês para dividir a venda.',
          'Exemplo: 10 mil sacas são cerca de 22 mil bushels. Cada US$ 0,10 por bushel em Chicago muda a venda em US$ 2,2 mil, ou perto de R$ 12 mil com o dólar a R$ 5,65.',
        ],
        platforms: ['slack', 'sheets', 'calendar', 'assistants'], screens: soja,
      },
      {
        id: 'soja-esmagadora', area: 'Indústria', title: 'Comprador de Esmagadora', asset: ZS, side: 'buy', freq: 'weekly',
        desc: 'O grão da semana ao lado da margem de farelo e óleo.',
        detail: 'A mesa de compra recebe o preço e o índice da soja e compara com o que a fábrica consegue vender de farelo e óleo.',
        ask: 'Analise a soja em Chicago (ZS1!) para uma esmagadora que compra toda semana.',
        lesson: [
          'A fábrica compra grão e vende farelo e óleo. A margem some quando o grão sobe antes dos produtos.',
          'Índice de compra alto indica preço abaixo da própria média. Índice baixo indica preço esticado. Compare com os dias de estoque.',
          'Exemplo: 5 mil toneladas são perto de 184 mil bushels. Cada US$ 0,10 por bushel muda a compra em cerca de US$ 18 mil.',
        ],
        platforms: ['teams', 'excel', 'erp', 'powerbi'], screens: soja,
      },
      {
        id: 'soja-trading', area: 'Exportação', title: 'Trader de Soja', asset: ZS, side: 'sell', freq: 'daily',
        desc: 'A leitura do dia antes de cotar o embarque.',
        detail: 'A leitura diária entra na cotação do embarque. Para a conversão em reais, use os avatares de câmbio logo abaixo.',
        ask: 'Mostre a soja em Chicago (ZS1!) na janela diária para quem vai cotar um embarque.',
        lesson: [
          'A cotação ao cliente vale por pouco tempo, e Chicago se move enquanto a resposta não chega.',
          'Use a janela diária e o índice de venda. Quando ele muda rápido, vale encurtar a validade da proposta.',
          'Exemplo: um navio de 30 mil toneladas leva cerca de 1,1 milhão de bushels. Cada US$ 0,05 por bushel muda a receita em perto de US$ 55 mil.',
        ],
        platforms: ['slack', 'salesforce', 'sheets', 'zapier'], screens: soja,
      },
      {
        id: 'soja-nutricao', area: 'Nutrição animal', title: 'Comprador de Farelo', asset: ZS, side: 'buy', freq: 'monthly',
        desc: 'A soja em grão como sinal de custo para o farelo da ração.',
        detail: 'O farelo acompanha a soja, mas tem preço próprio. Use a leitura mensal como sinal para pedir novas cotações.',
        ask: 'Com a leitura mensal da soja (ZS1!), o que devo considerar ao cotar farelo?',
        lesson: [
          'A proteína da ração vem em boa parte do farelo, e o reajuste chega pronto do fornecedor.',
          'Veja a janela mensal. Índice de compra alto indica soja abaixo da própria média, um bom momento para rever a cotação do farelo.',
          'Exemplo: em 300 toneladas de farelo por mês, R$ 50 por tonelada mudam o custo em R$ 15 mil.',
        ],
        platforms: ['sheets', 'n8n', 'calendar', 'assistants'], screens: soja,
      },
    ]),
  },
  ouro: {
    label: 'Modo ouro', accent: 'do ouro.',
    roles: make([
      {
        id: 'ouro-joalheria', area: 'Joalheria', title: 'Comprador de Joalheria', asset: GC, side: 'buy', freq: 'biweekly',
        desc: 'O custo do metal antes de repor a vitrine e mudar a tabela.',
        detail: 'Acompanhe o ouro em Nova York pelo índice de compra e leve a leitura para a planilha de custo das peças.',
        ask: 'Analise o ouro em Nova York (GC1!) para uma joalheria que vai repor estoque.',
        lesson: [
          'O ouro muda todo dia, mas a etiqueta da vitrine muda poucas vezes por ano.',
          'Índice de compra alto indica preço abaixo da própria média. Índice baixo é um sinal para revisar a tabela antes da próxima coleção.',
          'Exemplo: 500 gramas são cerca de 16 onças. Cada US$ 50 por onça muda a compra em perto de US$ 800, antes do dólar e dos impostos.',
        ],
        platforms: ['sheets', 'excel', 'calendar', 'assistants'], screens: ouro,
      },
      {
        id: 'ouro-mineradora', area: 'Comercial', title: 'Vendedor de Ouro da Mineradora', asset: GC, side: 'sell', freq: 'weekly',
        desc: 'O índice de venda antes de precificar a produção da semana.',
        detail: 'A área comercial recebe o aviso quando o índice de venda chega no nível definido pela política da empresa.',
        ask: 'Mostre o ouro em Nova York (GC1!) para quem vende: preço, variação e índice por janela.',
        lesson: [
          'A mina produz em ritmo constante, mas o preço não acompanha esse ritmo.',
          'O índice é o de venda: alto quando o preço está acima da própria média. Teor, refino e frete ficam fora da leitura.',
          'Exemplo: em mil onças, US$ 30 por onça representam US$ 30 mil de receita.',
        ],
        platforms: ['slack', 'powerbi', 'erp', 'salesforce'], screens: ouro,
      },
      {
        id: 'ouro-distribuidora', area: 'Distribuição', title: 'Mesa de Ouro da Distribuidora', asset: GC, side: 'buy', freq: 'daily',
        desc: 'A mesma referência do dia para comprar e revender metal.',
        detail: 'A mesa começa o dia com preço, variação e índice. Troque a operação para vender quando a dúvida for o repasse.',
        ask: 'Mostre o ouro (GC1!) na janela diária, para compra e para venda.',
        lesson: [
          'A distribuidora ganha na diferença entre compra e venda, e ela é pequena perto do valor do metal.',
          'O índice de venda é 100 menos o de compra. O mesmo preço favorece um lado e aperta o outro.',
          'Exemplo: 5 quilos são cerca de 161 onças. Cada US$ 20 por onça representa perto de US$ 3,2 mil.',
        ],
        platforms: ['teams', 'sheets', 'hubspot', 'n8n'], screens: ouro,
      },
      {
        id: 'ouro-patrimonio', area: 'Patrimônio', title: 'Gestor de Reserva em Ouro', asset: GC, side: 'buy', freq: 'monthly',
        desc: 'A leitura do mês para acompanhar a parcela de proteção.',
        detail: 'Coloque a leitura mensal na pauta da revisão de patrimônio, ao lado do dólar e da renda fixa.',
        ask: 'Resuma o ouro (GC1!) no mês: preço, variação e índice em cada janela.',
        lesson: [
          'O ouro costuma entrar no patrimônio como proteção, e a decisão raramente é de um dia para o outro.',
          'Veja a janela mensal. O índice mostra a posição do preço em relação à própria média, sem prever o próximo movimento.',
          'Exemplo: em uma reserva de US$ 200 mil, uma oscilação de 2% representa US$ 4 mil.',
        ],
        platforms: ['calendar', 'notion', 'zoom', 'assistants'], screens: ouro,
      },
    ]),
  },
  petroleo: {
    label: 'Modo petróleo', accent: 'do petróleo.',
    roles: make([
      {
        id: 'petroleo-transportadora', area: 'Transporte', title: 'Gestor de Frota', asset: BRN, side: 'buy', freq: 'biweekly',
        desc: 'O Brent como sinal de custo do diesel para a frota.',
        detail: 'O Brent não é o preço da bomba, mas ajuda a entender a direção do custo. Leve a leitura para a revisão de frete.',
        ask: 'Analise o petróleo Brent (BRN1!) para uma transportadora que quer planejar o custo do diesel.',
        lesson: [
          'O diesel pesa no frete, e o contrato com o cliente nem sempre acompanha o reajuste.',
          'Índice de compra alto indica Brent abaixo da própria média. Refino, impostos e política de preços também mudam o valor da bomba.',
          'Exemplo: uma frota que usa 100 mil litros por mês sente cada R$ 0,10 por litro como R$ 10 mil.',
        ],
        platforms: ['sheets', 'erp', 'calendar', 'assistants'], screens: petroleo,
      },
      {
        id: 'petroleo-produtora', area: 'Comercial', title: 'Vendedor de Petróleo', asset: BRN, side: 'sell', freq: 'weekly',
        desc: 'O índice de venda do Brent antes de precificar a carga.',
        detail: 'A equipe comercial acompanha o Brent pelo lado de quem vende e recebe o aviso no nível combinado.',
        ask: 'Mostre o petróleo Brent (BRN1!) para quem vende: preço, variação e índice por janela.',
        lesson: [
          'A carga é grande, e poucos dias de diferença mudam a receita do mês.',
          'O índice é o de venda: alto quando o preço está acima da própria média. Qualidade do óleo e frete ficam fora da leitura.',
          'Exemplo: em 100 mil barris, US$ 1 por barril representa US$ 100 mil.',
        ],
        platforms: ['slack', 'powerbi', 'salesforce', 'teams'], screens: petroleo,
      },
      {
        id: 'petroleo-distribuidora', area: 'Suprimentos', title: 'Importador de Combustíveis', asset: BRN, side: 'buy', freq: 'daily',
        desc: 'A referência do dia antes de fechar a próxima carga.',
        detail: 'Junte a leitura diária do Brent com a do dólar, nos avatares de câmbio, antes de comparar a carga importada com a do mercado interno.',
        ask: 'Analise o Brent (BRN1!) na janela diária para quem importa combustíveis.',
        lesson: [
          'O custo da carga depende do petróleo e do dólar, e os dois podem andar em direções opostas.',
          'Use a janela diária do Brent e depois a leitura do dólar para importador. A margem de refino fica fora desta leitura.',
          'Exemplo: 10 milhões de litros são cerca de 63 mil barris. Cada US$ 1 por barril muda o custo em perto de US$ 63 mil.',
        ],
        platforms: ['teams', 'excel', 'erp', 'zapier'], screens: petroleo,
      },
      {
        id: 'petroleo-industria', area: 'Indústria', title: 'Comprador de Petroquímicos', asset: BRN, side: 'buy', freq: 'monthly',
        desc: 'O petróleo do mês na conversa sobre resinas, embalagens e solventes.',
        detail: 'Leve a leitura mensal para a negociação e compare com o reajuste pedido pelo fornecedor.',
        ask: 'Com a leitura mensal do Brent (BRN1!), o que devo considerar ao negociar resinas?',
        lesson: [
          'O fornecedor costuma citar o petróleo quando sobe o preço, e nem sempre quando ele cai.',
          'Veja a janela mensal. Índice de compra alto indica Brent abaixo da própria média, um dado objetivo para pedir revisão.',
          'Exemplo: em R$ 300 mil por mês de resinas, um reajuste de 3% representa R$ 9 mil.',
        ],
        platforms: ['excel', 'notion', 'make', 'assistants'], screens: petroleo,
      },
    ]),
  },
}
