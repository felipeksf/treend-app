import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink, PlugZap, X } from 'lucide-react'
import { Modal, PageHeader, toast } from '../components/ui'
import Select from '../components/Select'
import PlatformLogo from '../components/PlatformLogo'
import { MCP_LINK_KEY, MCP_URL } from '../components/McpConnect'
import { CURRENCIES, FREQUENCIES, PROFILES, pick, signal, useHeatmap } from '../lib/heatmap'
import { useQuotes } from '../lib/rates'
import { useQuery } from '@tanstack/react-query'
import { analyze, sideIdx, zoneForSide } from '../lib/market'
import { useCoffee, useMarket, useSteel } from '../lib/coffeeMode'
import { BUSINESS_MODES } from '../lib/businessModes'
import { marketName, marketRoles } from '../lib/businessMarkets'
import { LEGACY_MODES, MARKET_CATEGORIES, MARKET_MODES, marketByKey, type MarketCategory } from '../lib/marketModesData'
import { num } from '../lib/format'
import {
  ASSETS, ASSET_WINDOW, LINK_RE, MODE_LABEL, PLATFORMS, PLATFORM_LESSON, ROLES, appsScript, curl, eventTitle, parseRpc, platform, powerQuery, ticker, toolName,
  type Config, type Platform, type PlatformId, type Role,
} from '../lib/business'

const MIN_OPTIONS = [
  { value: '0', label: 'Todo dia útil' },
  { value: '50', label: 'Índice 50 ou mais' },
  { value: '70', label: 'Índice 70 ou mais' },
  { value: '80', label: 'Índice 80 ou mais' },
]

const copy = async (t: string) => {
  try { await navigator.clipboard.writeText(t); toast('Copiado') } catch { toast('Não foi possível copiar') }
}

function Code({ children }: { children: string }) {
  return (
    <div className="mcp-code">
      <pre>{children}</pre>
      <button className="icon-btn" title="Copiar" aria-label="Copiar" onClick={() => copy(children)}><Copy /></button>
    </div>
  )
}
const Steps = ({ items }: { items: React.ReactNode[] }) => (
  <ol className="mcp-steps">{items.map((s, i) => <li key={i}><span>{i + 1}</span><div>{s}</div></li>)}</ol>
)
const Close = ({ onClick }: { onClick: () => void }) => <button className="icon-btn biz-x" onClick={onClick} aria-label="Fechar"><X /></button>

const ROLE_PARTS = ['O cenário', 'Como ler', 'Na prática']
const PLATFORM_PARTS = ['Como funciona', 'O que você precisa', 'Exemplo']

/** "?" do bloco: mini aula da função ou da plataforma. Abre ao passar o mouse, focar ou tocar, e fica sempre dentro da tela. */
function Lesson({ id, title, parts, text }: { id: string; title: string; parts: string[]; text: string[] }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const show = () => { clearTimeout(timer.current); setOpen(true) }
  // Pequena espera para o mouse poder ir do "?" até o texto.
  const hide = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), 120) }

  useLayoutEffect(() => {
    if (!open || !btn.current || !tip.current) { setPos(null); return }
    const b = btn.current.getBoundingClientRect(), t = tip.current.getBoundingClientRect(), m = 12
    const below = b.bottom + 8
    const top = below + t.height + m <= window.innerHeight ? below : b.top - 8 - t.height
    setPos({
      left: Math.max(m, Math.min(b.right - t.width, window.innerWidth - t.width - m)),
      top: Math.max(m, Math.min(top, window.innerHeight - t.height - m)),
    })
  }, [open])
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!tip.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('scroll', close, true)
    document.addEventListener('pointerdown', close)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('scroll', close, true); document.removeEventListener('pointerdown', close); window.removeEventListener('keydown', key) }
  }, [open])
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <>
      <button ref={btn} type="button" className={`hint-q biz-q ${open ? 'on' : ''}`} aria-label={`Ajuda: ${title}`} aria-expanded={open} aria-describedby={open ? `aula-${id}` : undefined}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') show() }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') hide() }} onFocus={show} onBlur={hide} onClick={show}>?</button>
      {open && createPortal(
        <div ref={tip} id={`aula-${id}`} role="tooltip" className="biz-lesson" style={pos ?? { left: 0, top: 0, visibility: 'hidden' }} onPointerEnter={show} onPointerLeave={hide}>
          <b className="biz-lesson-t">{title}</b>
          {text.map((p, i) => <div key={i}><b>{parts[i]}</b><p>{p}</p></div>)}
        </div>,
        document.body,
      )}
    </>
  )
}

/** Janela da tela → janela do índice de ativos. */
const FRAME_OF: Record<string, string> = { hourly: 'h1', daily: 'h4', weekly: 'd1', biweekly: 'w1', monthly: 'm1' }

/** Mercados com avatares, por classe. Café e aço têm modo próprio, mas entram na mesma lista. */
const MARKETS: { key: string; label: string; category: MarketCategory }[] = [
  ...LEGACY_MODES.map((m) => ({ key: m.key, label: m.short, category: m.category as MarketCategory })),
  ...MARKET_MODES.filter((m) => BUSINESS_MODES[m.key] || marketRoles(m, ASSETS)).map((m) => ({ key: m.key, label: marketName(m).replace(/^./, (c) => c.toUpperCase()), category: m.category })),
]
const modeOf = (key: string) => { const m = marketByKey(key); return BUSINESS_MODES[key] ?? (m ? marketRoles(m, ASSETS) : undefined) }
const SUB = { commodities: 'Commodities', acoes_b3: 'Ações B3', stocks: 'Stocks', cripto: 'Cripto', fiis: 'FIIs' }
/** Preços de centavos (memecoins) precisam de mais casas. */
const money = (v: number) => (Math.abs(v) < 1 ? v.toLocaleString('pt-BR', { maximumSignificantDigits: 4 }) : num(v, 2))

/** Leitura ao vivo do contrato, do lado de quem compra ou vende. */
function AssetReading({ role }: { role: Role }) {
  const a = ASSETS[role.asset!], side = role.side ?? 'buy'
  const { data, isLoading } = useQuery({
    queryKey: ['biz-asset', role.asset], refetchInterval: 60_000, staleTime: 30_000,
    queryFn: () => analyze({ symbol: role.asset!, ticker: ticker(role.asset!), name: a.name, logo: null, sub: SUB[a.classe], currency: '' }),
  })
  const index = sideIdx(data?.frames.find((f) => f.key === FRAME_OF[role.freq])?.index ?? null, side)
  return (
    <div className="biz-read">
      <div>
        <span className="tiny faint">{a.name} · {FREQUENCIES.find((f) => f.key === role.freq)?.label}</span>
        <b>{data?.price != null ? `${money(data.price)} ${a.unit}` : isLoading ? 'Carregando…' : 'Sem preço agora'}</b>
      </div>
      <div style={{ textAlign: 'right' }}>
        <span className="tiny faint">Índice de {side === 'sell' ? 'venda' : 'compra'} agora</span>
        {index != null ? <b style={{ color: zoneForSide(index, side).c }}>{Math.round(index)}/100</b> : <b className="faint">{isLoading ? 'Carregando…' : 'Sem leitura agora'}</b>}
      </div>
    </div>
  )
}

/** Leitura ao vivo do motor de câmbio para o perfil, a moeda e a janela da função. */
function Reading({ role }: { role: Role }) {
  const { data: heat, isLoading } = useHeatmap()
  const { data: quotes } = useQuotes()
  const s = pick(heat, role.profile, role.ccy, role.freq)
  const g = s && signal(s.heat_x)
  const quote = quotes?.[role.ccy]
  return (
    <div className="biz-read">
      <div>
        <span className="tiny faint">{PROFILES.find((p) => p.key === role.profile)?.label} · {FREQUENCIES.find((f) => f.key === role.freq)?.label}</span>
        <b>{role.ccy} {quote ? `R$ ${num(quote.bid, 4)}` : ''}</b>
      </div>
      <div style={{ textAlign: 'right' }}>
        <span className="tiny faint">Índice Treend agora</span>
        {s && g ? <b style={{ color: g.color }}>{Math.round(s.heat_x)}/100 · {g.label}</b> : <b className="faint">{isLoading ? 'Carregando…' : 'Sem leitura agora'}</b>}
      </div>
    </div>
  )
}

function RoleView({ role, onPlatform, onClose }: { role: Role; onPlatform: (id: PlatformId) => void; onClose: () => void }) {
  return (
    <div className="biz-modal">
      <Close onClick={onClose} />
      <div className="biz-k">{role.area}</div>
      <h3>{role.title}</h3>
      <p className="muted biz-lead">{role.desc}</p>
      <hr className="divider" />
      <p>{role.detail}</p>
      {role.asset ? <AssetReading role={role} /> : <Reading role={role} />}
      <div className="biz-k">Conexões</div>
      <div className="row gap-8 wrap">
        {role.platforms.map((id) => (
          <button key={id} className="biz-chip" onClick={() => onPlatform(id)}><PlatformLogo id={id} size={16} />{platform(id).name}</button>
        ))}
      </div>
      <div className="biz-k">Pergunte à sua IA</div>
      <div className="biz-ask"><span>{role.ask}</span><button className="icon-btn" title="Copiar pergunta" aria-label="Copiar pergunta" onClick={() => copy(role.ask)}><Copy /></button></div>
      <div className="biz-k">Na Treend</div>
      <div className="row gap-8 wrap">
        {role.screens.map((s) => <Link key={s.to} className="btn" to={s.to}>{s.label} <ArrowRight /></Link>)}
      </div>
    </div>
  )
}

const googleSteps = (id: 'sheets' | 'calendar' | 'slack' | 'teams' | 'zoom', c: Config, first: React.ReactNode[]) => [
  ...first,
  <>Abra <a href="https://script.google.com/create" target="_blank" rel="noreferrer">script.google.com</a>, crie um projeto e cole o código:<Code>{appsScript(id, c)}</Code></>,
  <>Escolha a função <code>enviarTreend</code> e clique em <b>Executar</b> para testar. O Google pede sua autorização na primeira vez.{c.min > 0 && <> O envio só acontece com o índice em {c.min} ou mais.</>}</>,
  <>Execute <code>instalar</code> uma vez. A partir daí, o envio roda nos dias úteis, entre 9h e 10h. Fins de semana, feriados nacionais, carnaval e Corpus Christi ficam de fora.</>,
]

function steps(id: PlatformId, c: Config): React.ReactNode[] {
  const url = <Code>{c.url}</Code>
  switch (id) {
    case 'sheets': return [
      <>Na planilha, abra <b>Extensões → Apps Script</b>.</>,
      <>Apague o conteúdo, cole o código e salve:<Code>{appsScript('sheets', c)}</Code></>,
      <>Volte para a planilha e use a fórmula em qualquer célula:<Code>{c.asset ? `=TREEND("indice")\n=TREEND("preco")\n=TREEND("indice"; "${ticker(c.asset)}"; "${c.side === 'sell' ? 'comprar' : 'vender'}"; "monthly")` : '=TREEND("indice")\n=TREEND("cotacao"; "EUR")\n=TREEND("zona1"; "USD"; "exportador"; "monthly")'}</Code></>,
      <span className="small muted">Campos: {c.asset ? 'indice, preco, variacao e leitura' : 'indice, confianca, cotacao, reais, economia e zona1 a zona6'}. O valor fica guardado por 10 minutos e a planilha recalcula quando a fórmula muda.</span>,
    ]
    case 'excel': return [
      <>No Excel, abra <b>Dados → Obter Dados → De Outras Fontes → Consulta em Branco</b>.</>,
      <>Abra o <b>Editor Avançado</b>, cole a consulta e confirme:<Code>{powerQuery(c)}</Code></>,
      <>Quando pedir credencial, escolha <b>Anônimo</b>. O acesso já está no seu link pessoal.</>,
      <>Clique em <b>Fechar e Carregar</b>. Em <b>Propriedades da Consulta</b>, defina de quanto em quanto tempo atualizar.</>,
    ]
    case 'powerbi': return [
      <>No Power BI Desktop, abra <b>Obter Dados → Consulta em Branco → Editor Avançado</b>.</>,
      <>Cole a consulta e confirme:<Code>{powerQuery(c)}</Code></>,
      <>Escolha a credencial <b>Anônimo</b> e carregue a tabela.</>,
      <>Depois de publicar, configure a <b>atualização agendada</b> no conjunto de dados.</>,
    ]
    case 'calendar': return googleSteps('calendar', c, [<>O script cria o evento <b>{eventTitle(c)}</b> às 10h na sua agenda principal, com a leitura na descrição.</>])
    case 'slack': return googleSteps('slack', c, [<>Em <a href="https://api.slack.com/apps" target="_blank" rel="noreferrer">api.slack.com/apps</a>, crie um app, ative <b>Incoming Webhooks</b>, escolha o canal e copie a URL.</>])
    case 'teams': return googleSteps('teams', c, [<>No Teams, abra o app <b>Fluxos de trabalho (Workflows)</b>, crie um fluxo que publica no canal ao receber uma <b>solicitação de webhook</b> e copie a URL.</>])
    case 'zoom': return googleSteps('zoom', c, [<>No Zoom, instale o app <a href="https://marketplace.zoom.us/apps/eH_dLuquRd-VYcOsNGy-hQ" target="_blank" rel="noreferrer">Incoming Webhook</a>. No canal, envie <code>/inc connect treend</code> e copie o endpoint e o token.</>])
    case 'erp': return [
      <>O ERP faz uma chamada HTTP POST para o seu link. Teste no terminal:<Code>{curl(c)}</Code></>,
      <>A leitura vem em <code>result.content[0].text</code>, como um texto JSON. Os campos principais:<Code>{c.asset ? `preco\nvariacao_dia_pct\nindice_por_frequencia.${ASSET_WINDOW[c.freq]}.indice_treend` : 'operacao.cotacao_atual\nleitura.indice_treend\nleitura.confianca\nzonas_projetadas[].preco_projetado\nestimativas_reais.total'}</Code></>,
      c.asset
        ? <>O índice da resposta é o de compra. {c.side === 'sell' ? <>Como a sua operação é de venda, use <b>100 menos o índice</b>.</> : 'Para uma venda, use 100 menos o índice.'}</>
        : <>Troque <code>valor</code>, <code>moeda</code>, <code>perfil</code> e <code>janela</code> pelos dados do título a pagar ou a receber.</>,
      <a href="/mcp-docs/" target="_blank" rel="noreferrer">Ver todas as ferramentas e parâmetros</a>,
    ]
    case 'assistants': return [
      <>Copie o seu link pessoal:{url}</>,
      <>Na sua IA, adicione um <b>conector personalizado</b> com esse link. O passo a passo de Claude, ChatGPT, Gemini e Grok está na tela <Link to="/mcp">MCP</Link>.</>,
      <>Se a sua IA também tem os conectores de e-mail, agenda ou arquivos, ative os dois na mesma conversa. Ela cruza os seus dados com a leitura da Treend.</>,
    ]
    case 'hubspot': return [
      <>No HubSpot, abra o agente no criador de agentes e adicione uma ferramenta do <b>MCP Client</b>.</>,
      <>Clique em <b>New MCP Server</b>, escolha <b>Other</b> e cole o link:{url}</>,
      <>Libere <code>{toolName(c)}</code> e <code>{c.asset ? 'noticias' : 'projecoes_cambio'}</code> para o agente.</>,
    ]
    case 'salesforce': return [
      <>Em <b>Setup</b>, abra o cadastro de servidores MCP do Agentforce e adicione um servidor externo.</>,
      <>Cole o link e escolha <b>No Authentication</b>, porque o acesso já está no link:{url}</>,
      <>Adicione as ferramentas da Treend ao agente e descreva quando ele deve consultar {c.asset ? ASSETS[c.asset].name : 'o câmbio'}.</>,
    ]
    case 'copilot': return [
      <>No Copilot Studio, abra o agente e vá em <b>Ferramentas → Adicionar ferramenta → Model Context Protocol</b>.</>,
      <>Nome <b>Treend</b>, autenticação <b>Nenhuma</b> e o link do servidor:{url}</>,
      <>Confira se as ferramentas da Treend aparecem na lista e publique o agente.</>,
    ]
    case 'n8n': return [
      <>No fluxo, adicione o nó <b>MCP Client</b>, ou <b>MCP Client Tool</b> dentro de um agente.</>,
      <>Transporte <b>HTTP Streamable</b>, sem autenticação, com o link:{url}</>,
      <>Escolha <code>{toolName(c)}</code>{c.asset && <>, com <code>ativo</code> igual a <code>{ticker(c.asset)}</code> e <code>classe</code> igual a <code>{ASSETS[c.asset].classe}</code>,</>} e ligue a saída ao próximo nó: ERP, planilha, Slack ou e-mail.</>,
    ]
    case 'make': return [
      <>No cenário, adicione o módulo <b>MCP Client → Call a tool</b>.</>,
      <>Crie a conexão com o link:{url}</>,
      <>Escolha <code>{toolName(c)}</code>, preencha {c.asset ? <><code>ativo</code> com <code>{ticker(c.asset)}</code> e <code>classe</code> com <code>{ASSETS[c.asset].classe}</code></> : 'perfil, moeda, janela e valor'} e ligue ao próximo módulo.</>,
    ]
    case 'zapier': return [
      <>No Zap, adicione a ação <b>MCP Client by Zapier</b>.</>,
      <>Cole o link, marque <b>OAuth: No</b> e deixe o Bearer Token vazio:{url}</>,
      <>Escolha a ferramenta <code>{toolName(c)}</code>{c.asset && <>, com <code>ativo</code> igual a <code>{ticker(c.asset)}</code> e <code>classe</code> igual a <code>{ASSETS[c.asset].classe}</code>,</>} e use a resposta na próxima etapa.</>,
    ]
    case 'notion': return [
      <>No Claude ou no ChatGPT, adicione o conector da Treend com o seu link:{url}</>,
      <>Na mesma IA, ative o conector do <b>Notion</b> e autorize a página que ela pode editar.</>,
      <>Peça na conversa:<Code>{c.asset ? `Consulte ${ASSETS[c.asset].name} (${ticker(c.asset)}) na Treend e registre preço, variação e índice por janela na minha página do Notion.` : 'Consulte a leitura do dólar na Treend e registre cotação, índice e zonas de preço na minha página de câmbio do Notion.'}</Code></>,
    ]
  }
}

const usesConfig = (p: Platform) => p.mode === 'direta'
const sendsAlert = (id: PlatformId) => ['calendar', 'slack', 'teams', 'zoom'].includes(id)

function PlatformView({ p, cfg, setCfg, assets, linked, onBack, onClose }: { p: Platform; cfg: Config; setCfg: (c: Config) => void; assets: string[]; linked: boolean; onBack?: () => void; onClose: () => void }) {
  return (
    <div className="biz-modal">
      <Close onClick={onClose} />
      {onBack && <button className="biz-back" onClick={onBack}><ArrowLeft size={14} /> Voltar</button>}
      <div className="row gap-12" style={{ paddingRight: 48 }}>
        <PlatformLogo id={p.id} size={34} />
        <div><div className="biz-k" style={{ margin: 0 }}>{MODE_LABEL[p.mode]}</div><h3 style={{ margin: 0 }}>{p.name}</h3></div>
      </div>
      <p className="muted biz-lead">{cfg.asset && p.id !== 'assistants' ? `Preço e índice Treend de ${ASSETS[cfg.asset].name} em ${p.name}` : p.desc}.</p>
      {!linked && <div className="biz-note">As instruções abaixo ainda usam um link de exemplo. Cole o seu link pessoal no topo da página para gerar o código pronto.</div>}
      {p.note && <div className="biz-note">{p.note}</div>}
      {(usesConfig(p) || (assets.length > 0 && p.id !== 'assistants')) && (
        <div className="biz-cfg">
          {assets.length > 0 && <div className="field"><label>Leitura</label><Select value={cfg.asset ?? ''} onChange={(v) => setCfg({ ...cfg, asset: v || undefined })} options={[...assets.map((x) => ({ value: x, label: ASSETS[x].name })), { value: '', label: 'Câmbio' }]} /></div>}
          {usesConfig(p) && <>
          {cfg.asset
            ? <div className="field"><label>Operação</label><Select value={cfg.side ?? 'buy'} onChange={(v) => setCfg({ ...cfg, side: v as 'buy' | 'sell' })} options={[{ value: 'buy', label: 'Quero comprar' }, { value: 'sell', label: 'Quero vender' }]} /></div>
            : <><div className="field"><label>Perfil</label><Select value={cfg.profile} onChange={(v) => setCfg({ ...cfg, profile: v })} options={PROFILES.map((x) => ({ value: x.key, label: x.label }))} /></div>
          <div className="field"><label>Moeda</label><Select value={cfg.ccy} onChange={(v) => setCfg({ ...cfg, ccy: v })} options={CURRENCIES.map((x) => ({ value: x, label: x }))} /></div></>}
          <div className="field"><label>Janela</label><Select value={cfg.freq} onChange={(v) => setCfg({ ...cfg, freq: v })} options={FREQUENCIES.map((x) => ({ value: x.key, label: x.label }))} /></div>
          {sendsAlert(p.id) && <div className="field"><label>Quando avisar</label><Select value={String(cfg.min)} onChange={(v) => setCfg({ ...cfg, min: Number(v) })} options={MIN_OPTIONS} /></div>}
          </>}
        </div>
      )}
      <Steps items={steps(p.id, cfg)} />
      {p.docs && <a className="small row gap-4" style={{ marginTop: 16, color: 'var(--brand)' }} href={p.docs} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Documentação de {p.name}</a>}
    </div>
  )
}

type Test = { state: 'idle' | 'busy' | 'ok' | 'fail'; msg?: string }

/** Pergunta ao servidor quais ferramentas o link libera: é a prova de que o link funciona. */
async function testLink(url: string): Promise<Test> {
  try {
    const r = await fetch(url, {
      method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    })
    if (r.status === 401) return { state: 'fail', msg: 'Este link é inválido ou foi revogado. Solicite um novo na tela MCP.' }
    if (!r.ok) return { state: 'fail', msg: `O servidor respondeu com erro ${r.status}. Tente de novo em instantes.` }
    const tools = (parseRpc(await r.text()).result as { tools?: unknown[] } | undefined)?.tools
    return tools?.length ? { state: 'ok', msg: `Link funcionando: ${tools.length} ferramentas liberadas.` } : { state: 'fail', msg: 'O servidor respondeu, mas não listou ferramentas para este link.' }
  } catch {
    return { state: 'fail', msg: 'Não foi possível falar com o servidor. Confira sua conexão e tente de novo.' }
  }
}

function RoleGrid({ label, roles, onOpen }: { label: string; roles: Role[]; onOpen: (r: Role) => void }) {
  return (
    <section className="biz-grid" aria-label={label}>
      {roles.map((r) => (
        <div key={r.id} className="biz-slot">
          <button className="biz-cell" onClick={() => onOpen(r)}>
            <span className="biz-k">{r.area}</span>
            <b>{r.title}</b>
            <span className="biz-d">{r.desc}</span>
            <span className="biz-logos">{r.platforms.map((id) => <PlatformLogo key={id} id={id} size={16} />)}</span>
          </button>
          <Lesson id={r.id} title={r.title} parts={ROLE_PARTS} text={r.lesson} />
        </div>
      ))}
    </section>
  )
}

export default function Empresas() {
  const [link, setLink] = useState(() => { try { return localStorage.getItem(MCP_LINK_KEY) || '' } catch { return '' } })
  const [test, setTest] = useState<Test>({ state: 'idle' })
  const [role, setRole] = useState<Role | null>(null)
  const [plat, setPlat] = useState<PlatformId | null>(null)
  const linked = LINK_RE.test(link.trim())
  const [coffee] = useCoffee()
  const [steel] = useSteel()
  const [market] = useMarket()
  const active = coffee ? 'cafe' : steel ? 'aco' : market ?? ''
  // A escolha na tela vale até o modo da plataforma mudar. Vazio é câmbio.
  const [picked, setPicked] = useState<{ from: string; key: string } | null>(null)
  const wanted = picked?.from === active ? picked.key : active
  const mode = useMemo(() => modeOf(wanted), [wanted])
  const key = mode ? wanted : ''
  const cat = MARKETS.find((m) => m.key === key)?.category
  const choose = (k: string) => setPicked({ from: active, key: k })
  const assets = [...new Set(mode?.roles.map((r) => r.asset))]
  const [prefs, setPrefs] = useState<Omit<Config, 'url'>>({ profile: 'importador', ccy: 'USD', freq: 'weekly', min: 0 })
  const cfg: Config = { ...prefs, url: linked ? link.trim() : `${MCP_URL}/mcp/SEU_LINK_PESSOAL` }

  const save = (v: string) => {
    setLink(v); setTest({ state: 'idle' })
    try { localStorage.setItem(MCP_LINK_KEY, v.trim()) } catch { /* sem armazenamento */ }
  }
  const run = async () => { setTest({ state: 'busy' }); setTest(await testLink(link.trim())) }
  const openRole = (r: Role) => { setRole(r); setPrefs((p) => ({ ...p, profile: r.profile, ccy: r.ccy, freq: r.freq, asset: r.asset, side: r.side })) }
  // Direto na plataforma, sem passar por um avatar: começa pelo contrato principal do modo.
  const openPlatform = (id: PlatformId) => { setPlat(id); setPrefs((p) => ({ ...p, asset: assets[0], side: mode?.roles[0].side })) }
  const close = () => { setRole(null); setPlat(null) }

  return (
    <div className="page">
      {mode
        ? <PageHeader title="Treend para o mercado" accent={mode.accent} sub={`Funções do ${mode.label}, com o índice do seu lado da operação. Escolha a sua função e leve a leitura para as ferramentas da empresa.`} />
        : <PageHeader title="Treend para cada" accent="função." sub="Escolha a sua função e leve a inteligência cambial da Treend para as ferramentas que a empresa já usa." />}

      <div className="biz-pick">
        <div className="biz-tabs" role="group" aria-label="Classe de ativo">
          <button className={`biz-chip ${cat ? '' : 'on'}`} aria-pressed={!cat} onClick={() => choose('')}>Câmbio</button>
          {MARKET_CATEGORIES.map((c) => (
            <button key={c.key} className={`biz-chip ${cat === c.key ? 'on' : ''}`} aria-pressed={cat === c.key} onClick={() => cat !== c.key && choose(MARKETS.find((m) => m.category === c.key)!.key)}>{c.label}</button>
          ))}
        </div>
        {cat && <div className="field biz-market"><label>Mercado</label><Select value={key} onChange={choose} options={MARKETS.filter((m) => m.category === cat).map((m) => ({ value: m.key, label: m.label }))} /></div>}
      </div>

      {mode && (
        <>
          <RoleGrid label={`Funções do ${mode.label}`} roles={mode.roles} onOpen={openRole} />
          <div className="biz-head">
            <h2>O câmbio da empresa.</h2>
            <p className="muted">As funções abaixo leem o dólar e as outras moedas, em qualquer modo.</p>
          </div>
        </>
      )}
      <RoleGrid label="Funções" roles={ROLES} onOpen={openRole} />

      <div className="biz-head">
        <h2>Conecte o que você já usa.</h2>
        <p className="muted">O seu link pessoal do Treend MCP liga todas as plataformas abaixo. Cole uma vez e cada passo a passo já sai com ele.</p>
      </div>

      <div className="card pad" style={{ marginBottom: 16 }}>
        <div className="field">
          <label htmlFor="biz-link">Seu link pessoal</label>
          <div className="row gap-8 wrap">
            <input id="biz-link" className="input" style={{ flex: '1 1 280px', width: 'auto' }} autoComplete="off" spellCheck={false} placeholder={`${MCP_URL}/mcp/SEU_LINK_PESSOAL`} value={link} onChange={(e) => save(e.target.value)} />
            <button className="btn primary" disabled={!linked || test.state === 'busy'} onClick={run}><PlugZap /> {test.state === 'busy' ? 'Testando…' : 'Testar link'}</button>
            <Link className="btn" to="/mcp">Solicitar link</Link>
          </div>
          <span className="small" role="status" style={{ color: test.state === 'ok' ? 'var(--up)' : test.state === 'fail' || (link && !linked) ? 'var(--down)' : 'var(--text-3)' }}>
            {test.state === 'ok' && <Check size={13} style={{ verticalAlign: -2 }} />} {test.msg ?? (link && !linked ? 'Link incompleto. Confira o link que chegou no seu e-mail.' : 'O link dá acesso à sua conta Treend. Guarde como uma senha.')}
          </span>
        </div>
      </div>

      <section className="biz-grid" aria-label="Plataformas">
        {PLATFORMS.map((p) => (
          <div key={p.id} className="biz-slot">
            <button className="biz-cell" onClick={() => openPlatform(p.id)}>
              <PlatformLogo id={p.id} size={32} />
              <b style={{ marginTop: 14 }}>{p.name}</b>
              <span className="biz-d">{p.desc}</span>
              <span className="biz-mode">{MODE_LABEL[p.mode]}</span>
            </button>
            <Lesson id={p.id} title={p.name} parts={PLATFORM_PARTS} text={PLATFORM_LESSON[p.id]} />
          </div>
        ))}
      </section>

      <Modal open={!!role || !!plat} onClose={close}>
        {plat
          ? <PlatformView p={platform(plat)} cfg={cfg} setCfg={({ profile, ccy, freq, min, asset, side }) => setPrefs({ profile, ccy, freq, min, asset, side })} assets={assets} linked={linked} onBack={role ? () => setPlat(null) : undefined} onClose={close} />
          : role && <RoleView role={role} onPlatform={setPlat} onClose={close} />}
      </Modal>
    </div>
  )
}
