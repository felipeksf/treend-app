import { SHOW_VIDEO_TUTORIALS } from '../lib/flags'
import { marketByKey } from '../lib/marketModesData'
import {
  BarChart3, BookOpen, Calculator, CalendarDays, Compass, FlaskConical, Gauge, Grid3x3, History, LifeBuoy,
  MessagesSquare, Newspaper, Radar, Cpu, Search, LayoutGrid, ScrollText, Sparkles, LineChart, Shield, PlayCircle,
  Briefcase, Building2, Orbit, Coffee, Banknote, Factory, CircleDollarSign, Shapes, Layers, type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  to: string; label: string; icon: LucideIcon; kbd?: string; desc: string; classic?: string; adminOnly?: boolean
  /** Modo câmbio: a tela não existe (só faz sentido com outras classes de ativo). */
  fxHide?: boolean
  /** Modo câmbio: nome e descrição falando de moeda, não de ativo. */
  fxLabel?: string; fxDesc?: string
}

export const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: 'Inteligência',
    items: [
      { to: '/mercado', label: 'Analisar ativo', icon: Search, kbd: '1', desc: 'Busque qualquer ativo e veja o índice Treend por tempo gráfico', fxLabel: 'Analisar moeda', fxDesc: 'Busque a moeda e veja os scores por perfil e frequência de operação' },
      { to: '/meus-ativos', label: 'Meus ativos', icon: Briefcase, desc: 'Sua lista de ativos com preço e índice Treend', fxLabel: 'Minhas moedas', fxDesc: 'Suas moedas acompanhadas, com cotação e score' },
      { to: '/cenarios', label: 'Cenários', icon: Orbit, desc: 'Bolhas dos ativos em extremo para comprar ou vender', fxHide: true },
      { to: '/visao-geral', label: 'Visão geral', icon: Gauge, kbd: '2', desc: 'Cotações, índices e contexto do dia' },
      { to: '/concierge', label: 'Concierge', icon: Sparkles, kbd: '3', desc: 'Análise guiada da sua operação', fxDesc: 'Descreva a operação de câmbio e receba a leitura' },
      { to: '/projecoes', label: 'Projeções', icon: LineChart, kbd: '4', desc: 'Zonas de preço por perfil' },
      { to: '/mapa', label: 'Mapa de calor', icon: Grid3x3, kbd: '5', desc: 'Índice de todas as moedas e janelas' },
      { to: '/radar', label: 'Radar', icon: Radar, kbd: '6', desc: 'Alertas automáticos de cenário' },
      { to: '/mcp', label: 'MCP', icon: Cpu, desc: 'A inteligência Treend dentro da sua IA', fxDesc: 'A inteligência de câmbio da Treend dentro da sua IA' },
    ],
  },
  {
    group: 'Ferramentas',
    items: [
      { to: '/calculadora', label: 'Calculadora', icon: Calculator, kbd: '6', desc: 'Economia, spread e saúde da operação' },
      { to: '/cmp', label: 'CMP', icon: BarChart3, desc: 'Custo médio ponderado por janela' },
      { to: '/simulador', label: 'Simulador', icon: FlaskConical, kbd: '7', desc: 'Quanto você perde sem inteligência' },
      { to: '/historico', label: 'Histórico', icon: History, kbd: '8', desc: 'Suas decisões e economia acumulada' },
    ],
  },
  {
    group: 'Mercado',
    items: [
      { to: '/mercados', label: 'Mercados', icon: LayoutGrid, desc: 'Ações B3, Stocks, Cripto, FIIs, Commodities e Câmbio — visão geral e mapa', fxHide: true },
      { to: '/noticias', label: 'Notícias', icon: Newspaper, kbd: '9', desc: 'Feed de câmbio em tempo real' },
      { to: '/reports', label: 'Reports', icon: ScrollText, desc: 'Análises semanais da Treend', fxHide: true },
      { to: '/agenda', label: 'Agenda', icon: CalendarDays, desc: 'Eventos, reports e mentorias' },
    ],
  },
  {
    group: 'Aprender',
    items: [
      { to: '/academy', label: 'Academy', icon: BookOpen, desc: 'Aulas e trilhas' },
      ...(SHOW_VIDEO_TUTORIALS ? [{ to: '/tutoriais', label: 'Tutoriais', icon: PlayCircle, desc: 'Como usar cada tela' }] : []),
      { to: '/suporte', label: 'Suporte', icon: LifeBuoy, desc: 'Fale com o time Treend' },
    ],
  },
  {
    group: 'Conta',
    items: [
      { to: '/modos', label: 'Modos', icon: Shapes, desc: 'Escolha o mercado: soja, milho, petróleo, ouro, celulose e mais' },
      { to: '/modo-cambio', label: 'Modo câmbio', icon: Banknote, desc: 'Deixe a plataforma focada só em câmbio' },
      { to: '/chat', label: 'Chat', icon: MessagesSquare, desc: 'Conversas com outros usuários' },
      { to: '/admin', label: 'Admin', icon: Shield, desc: 'Usuários, chamados, alertas e acessos', adminOnly: true },
    ],
  },
]

/** Links to the classic app (every screen is rebuilt; this is just the escape hatch). */
export const CLASSIC: NavItem[] = [
  { to: '/explorar', label: 'Abrir app clássico', icon: Compass, desc: 'Abrir app clássico', classic: '/dashboard' },
]

export const ALL = NAV.flatMap((g) => g.items)

/** Grupo extra da conta empresa (quem entrou por /login-empresas). */
export const BUSINESS_GROUP: (typeof NAV)[number] = {
  group: 'Empresas',
  items: [{ to: '/empresas', label: 'Funções e conexões', icon: Building2, desc: 'A Treend por função, ligada às ferramentas da empresa' }],
}

/** Sidebar of Modo café: the coffee board plus the screens that work for coffee contracts. */
const keep = (...paths: string[]) => paths.flatMap((p) => ALL.filter((i) => i.to === p))
export const COFFEE_NAV: typeof NAV = [
  { group: 'Café', items: [...keep('/mercado'), { to: '/cafe-calculadora', label: 'Calculadora do café', icon: Calculator, desc: 'Custos, receita e margem por saca para exportador e importador' }, { to: '/cafe', label: 'Painel do café', icon: Coffee, desc: 'Contratos, vencimentos e preço por saca' }, ...keep('/concierge', '/projecoes'), ...keep('/cenarios').map((i) => ({ ...i, label: 'Bolhas do café', desc: 'Contratos de café em extremo para comprar ou vender' })), ...keep('/mercados').map((i) => ({ ...i, to: '/mercados/commod', label: 'Mapa do café', desc: 'Visão geral e mapa só dos contratos de café' })), ...keep('/radar', '/noticias')] },
  { group: 'Ferramentas', items: keep('/calculadora', '/simulador') },
  { group: 'Conta', items: keep('/modos', '/agenda', '/suporte', '/admin') },
]
export const COFFEE_ALL = COFFEE_NAV.flatMap((g) => g.items)

/** Sidebar of Modo aço: steel board, calculator and the screens that work for the steel universe. */
export const STEEL_NAV: typeof NAV = [
  { group: 'Aço', items: [...keep('/mercado'), { to: '/aco-calculadora', label: 'Calculadora do aço', icon: Calculator, desc: 'Custos, receita e margem por tonelada para exportador e importador' }, { to: '/aco', label: 'Painel do aço', icon: Factory, desc: 'Minério, aço, metais, siderúrgicas e câmbio do setor' }, ...keep('/concierge', '/projecoes'), ...keep('/cenarios').map((i) => ({ ...i, label: 'Bolhas do aço', desc: 'Ativos do aço em extremo para comprar ou vender' })), ...keep('/mercados').map((i) => ({ ...i, to: '/mercados/commod', label: 'Mapa do aço', desc: 'Visão geral e mapa só dos ativos do aço' })), ...keep('/radar', '/noticias')] },
  { group: 'Ferramentas', items: keep('/calculadora', '/simulador') },
  { group: 'Conta', items: keep('/modos', '/agenda', '/suporte', '/admin') },
]
export const STEEL_ALL = STEEL_NAV.flatMap((g) => g.items)
/** Sidebar do Modo USDT: quem converte reais em USDT para pagar fornecedor no exterior. */
export const USDT_NAV: typeof NAV = [
  { group: 'USDT', items: [{ to: '/usdt', label: 'Painel USDT', icon: CircleDollarSign, desc: 'USDT/BRL, prêmio sobre o dólar comercial e o melhor momento de converter' }, { to: '/usdt-calculadora', label: 'Calculadora USDT', icon: Calculator, desc: 'Conversão, fornecedor, banco × USDT, economia, ganho e projeção anual' }, ...keep('/mercado', '/concierge', '/projecoes', '/radar', '/noticias')] },
  { group: 'Ferramentas', items: keep('/calculadora', '/simulador', '/historico') },
  { group: 'Conta', items: keep('/modos', '/agenda', '/suporte', '/admin') },
]
export const USDT_ALL = USDT_NAV.flatMap((g) => g.items)
/** Sidebar dos modos de mercado (soja, petróleo, ouro…): mesmo desenho do Modo aço. */
export function marketNav(key: string): typeof NAV {
  const m = marketByKey(key)
  if (!m) return NAV
  const s = m.short.toLowerCase()
  return [
    { group: m.short, items: [...keep('/mercado'), { to: `/modo/${m.key}`, label: `Painel ${m.short === 'Boi' ? 'do boi' : `de ${s}`}`.replace('de petróleo', 'do petróleo').replace('de ouro', 'do ouro').replace('de minério', 'do minério').replace('de milho', 'do milho').replace('de trigo', 'do trigo').replace('de cacau', 'do cacau').replace('de cobre', 'do cobre').replace('de alumínio', 'do alumínio').replace('de níquel', 'do níquel').replace('de zinco', 'do zinco').replace('de algodão', 'do algodão').replace('de açúcar', 'do açúcar').replace('de etanol', 'do etanol').replace('de gás', 'do gás').replace('de carvão', 'do carvão'), icon: Layers, desc: m.desc }, ...keep('/concierge', '/projecoes'), ...keep('/cenarios').map((i) => ({ ...i, label: `Bolhas · ${m.short}`, desc: `Ativos de ${s} em extremo para comprar ou vender` })), ...keep('/mercados').map((i) => ({ ...i, to: '/mercados/commod', label: `Mapa · ${m.short}`, desc: `Visão geral e mapa só dos ativos de ${s}` })), ...keep('/radar', '/noticias')] },
    { group: 'Ferramentas', items: keep('/calculadora', '/simulador') },
    { group: 'Conta', items: keep('/modos', '/agenda', '/suporte', '/admin') },
  ]
}
/** Nome e descrição do item no modo escolhido (no modo câmbio, as telas falam de moeda). */
export const itemLabel = (i: NavItem, fxOnly: boolean) => (fxOnly && i.fxLabel) || i.label
export const itemDesc = (i: NavItem, fxOnly: boolean) => (fxOnly && i.fxDesc) || i.desc
