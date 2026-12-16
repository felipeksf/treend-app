import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, BookOpen, Check, Cpu, LineChart, MessageSquareText, Plug, ShieldCheck, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { PageHeader, Seg, toast } from '../components/ui'
import Gate from '../components/Gate'
import Select from '../components/Select'
import McpConnect, { AiLabel } from '../components/McpConnect'
const AI_ID: Record<string, string> = { ChatGPT: 'chatgpt', Claude: 'claude', Gemini: 'gemini', Grok: 'grok', 'Agente próprio': 'agents' }
import { dateBR } from '../lib/format'
import { useFxMode } from '../lib/fxMode'

const ASSISTANTS = ['ChatGPT', 'Claude', 'Gemini', 'Grok', 'Agente próprio']
const EXAMPLES = [
  { q: 'Quais as 5 maiores índices Treend em Ações B3 no diário?', a: 'Pelo índice Treend diário, os destaques são os ativos com índice acima de 90 — zona de muito abaixo da média — ordenados do maior para o menor.' },
  { q: 'Analise o HGLG11 considerando o P/VP.', a: 'O fundo está com P/VP de 0,96 e o índice Treend em zona neutra no diário e no semanal: cota levemente descontada, sem assimetria forte no momento.' },
  { q: 'Como está o café arábica hoje, por saca, em reais?', a: 'O painel do café traz arábica, robusta e conilon em Nova York, Londres e B3, com o preço por saca de 60 kg em US$ e R$ e o índice Treend de cada contrato.' },
  { q: 'Crie um alerta para PETR4 quando o índice chegar a 80 no diário.', a: 'Com o seu link pessoal, a IA cria o alerta direto na sua conta Treend e ele aparece em Alertas, pronto para disparar quando o índice atingir o alvo.' },
  { q: 'Como está o Bitcoin em todos os tempos gráficos?', a: 'O Bitcoin aparece neutro no diário e no semanal, com o 4 horas mais pressionado. Veja a melhor janela antes de decidir.' },
]
const FX_EXAMPLES = [
  { q: 'Sou importador e preciso pagar US$ 80 mil até o fim do mês. Fecho agora?', a: 'No perfil Importador, o score do dólar está na zona neutra no diário e mais favorável na janela mensal: a leitura sugere escalonar o fechamento em vez de levar tudo de uma vez.' },
  { q: 'Quais as zonas de preço do euro na janela semanal?', a: 'As zonas projetadas do euro saem do score por perfil e frequência: cada zona traz o preço de referência para compra e para venda naquela janela.' },
  { q: 'Como está o dólar, o euro e a libra hoje?', a: 'A leitura de câmbio compara as moedas por janela de operação e aponta qual está mais favorável para o seu perfil neste momento.' },
]
const TOOL_GROUPS = [
  { t: 'Mercado e índice Treend', d: 'Busca, análise por tempo gráfico, ranking e visão geral de todas as classes.', tools: ['listar_classes', 'buscar_ativo', 'analisar_ativo', 'ranking_oportunidades', 'visao_geral_mercado'] },
  { t: 'Câmbio, projeções e notícias', d: 'Zonas por perfil e por ativo, concierge de câmbio e notícias do mercado.', tools: ['projecoes_cambio', 'projecoes_ativo', 'concierge_cambio', 'noticias'] },
  { t: 'Café e aço', d: 'Painéis do setor, calculadoras por saca ou tonelada e notícias filtradas.', tools: ['painel_cafe', 'painel_aco', 'calculadora_cafe', 'calculadora_aco', 'noticias_setor'] },
  { t: 'Calculadoras e simuladores', d: 'Resultado de operações, cenários, economia de spread e CMP por janela.', tools: ['calculadora_ativo', 'simulador_ativo', 'calculadora_cambio', 'simulador_cambio', 'calcular_cmp'] },
  { t: 'Seus dados na Treend', d: 'Meus ativos, alertas, radares e histórico. Só com o seu link pessoal.', tools: ['meus_ativos', 'adicionar_meu_ativo', 'remover_meu_ativo', 'meus_alertas', 'criar_alerta', 'remover_alerta', 'meus_radares', 'criar_radar', 'alterar_radar', 'meu_historico', 'registrar_decisao', 'remover_historico'] },
]
const TOOL_COUNT = TOOL_GROUPS.reduce((n, g) => n + g.tools.length, 0)
const TITLE = 'Solicitação de acesso ao Treend MCP'

/** MCP access requests go through support_tickets, so the team sees them in Admin → Suporte and the user gets the e-mail confirmation. */
export default function Mcp() {
  const { session } = useAuth()
  const [fxOnly] = useFxMode()
  const examples = fxOnly ? FX_EXAMPLES : EXAMPLES
  const qc = useQueryClient()
  const [ex, setEx] = useState(0)
  const [form, setForm] = useState({ assistant: 'Claude', company: '', use: '', size: '1-5' })

  const { data: requests } = useQuery({
    queryKey: ['mcp-requests', session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data } = await supabase.from('support_tickets').select('id, status, created_at').eq('user_id', session!.user.id).eq('title', TITLE).order('created_at', { ascending: false })
      return data ?? []
    },
  })
  const pending = requests?.[0]

  const request = useMutation({
    mutationFn: async () => {
      const subject = `Assistente: ${form.assistant}\nEmpresa: ${form.company || '—'}\nTamanho do time: ${form.size}\nUso pretendido: ${form.use || '—'}`
      const { data: t, error } = await supabase.from('support_tickets').insert({ user_id: session!.user.id, user_email: session!.user.email ?? '', title: TITLE, subject }).select().single()
      if (error) throw error
      supabase.functions.invoke('send-support-ticket-confirmation', { body: { ticket_number: t?.ticket_number, ticket_title: TITLE, ticket_subject: subject, user_email: session!.user.email } }).catch(() => {})
    },
    onSuccess: () => { toast('Solicitação enviada — o time Treend entra em contato'); qc.invalidateQueries({ queryKey: ['mcp-requests'] }) },
    onError: (e) => toast((e as Error).message),
  })

  return (
    <div className="page">
      <PageHeader title="A Treend dentro da" accent="sua inteligência artificial." sub={fxOnly ? `Conecte a Treend ao ChatGPT, Claude, Gemini, Grok ou ao seu agente via MCP e consulte os scores de câmbio, as zonas de preço por perfil e o concierge da sua operação direto na conversa. São ${TOOL_COUNT} ferramentas.` : `Conecte a Treend ao ChatGPT, Claude, Gemini, Grok ou ao seu agente via MCP e consulte o índice Treend de qualquer ativo — Ações B3, Stocks, Cripto, Commodities, Câmbio e FIIs —, os painéis de café e aço, as calculadoras e os seus alertas direto na conversa. São ${TOOL_COUNT} ferramentas.`} />

      <div className="grid g-main" style={{ alignItems: 'start', marginBottom: 16 }}>
        <div className="card mcp-hero">
          <div className="card-b">
            <div className="row gap-8 wrap" style={{ marginBottom: 18 }}>
              {ASSISTANTS.map((a) => <span key={a} className="pill" style={{ padding: '6px 12px' }}><AiLabel id={AI_ID[a]} name={a} /></span>)}
              <ArrowRight size={16} className="faint" />
              <span className="pill tone" style={{ ['--c' as string]: 'var(--brand)' }}><Plug size={12} /> Treend MCP</span>
            </div>
            <Seg value={String(ex)} onChange={(v) => setEx(+v)} options={examples.map((_, i) => ({ value: String(i), label: `Exemplo ${i + 1}` }))} />
            <div className="chat-demo">
              <div className="bubble-q">{examples[ex].q}</div>
              <div className="bubble-a"><span className="tiny" style={{ color: 'var(--brand)', fontWeight: 600 }}><Sparkles size={12} /> Contexto via Treend MCP</span><p>{examples[ex].a}</p></div>
            </div>
            <div className="tiny faint">Demonstração ilustrativa. Não representa uma consulta ao vivo nem recomendação financeira.</div>
          </div>
        </div>

        <Gate what="a solicitação de acesso">
          <div className="card">
            <div className="card-h"><h3>Solicitar acesso</h3></div>
            {pending ? (
              <div className="card-b stack gap-12">
                <div className="row gap-8"><span className="flag" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}><Check size={16} /></span><b>Solicitação enviada</b></div>
                <div className="small muted">Recebemos seu pedido em {dateBR(pending.created_at, true)}. {pending.status === 'answered' ? 'O time já respondeu — confira seu e-mail.' : 'O time Treend vai entrar em contato pelo seu e-mail para configurar a conexão.'}</div>
              </div>
            ) : (
              <div className="card-b stack gap-16">
                <div className="field"><label>Qual IA você usa?</label><Select value={form.assistant} onChange={(v) => setForm({ ...form, assistant: v })} options={ASSISTANTS.map((a) => ({ value: a, label: <AiLabel id={AI_ID[a]} name={a} /> }))} /></div>
                <div className="field"><label>Empresa</label><input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Nome da empresa" /></div>
                <div className="field"><label>Tamanho do time</label><Seg value={form.size} onChange={(v) => setForm({ ...form, size: v })} options={['1-5', '6-20', '21-100', '100+'].map((x) => ({ value: x, label: x }))} /></div>
                <div className="field"><label>Como pretende usar?</label><textarea className="textarea" style={{ minHeight: 90 }} value={form.use} onChange={(e) => setForm({ ...form, use: e.target.value })} placeholder="Ex.: tesouraria consultando o índice antes de fechar câmbio" /></div>
                <button className="btn primary" disabled={request.isPending} onClick={() => request.mutate()}>{request.isPending ? 'Enviando…' : 'Solicitar acesso ao MCP'}</button>
              </div>
            )}
          </div>
        </Gate>
      </div>

      <div style={{ marginBottom: 16 }}><McpConnect /></div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-h row between wrap gap-8">
          <h3>As {TOOL_COUNT} ferramentas do Treend MCP</h3>
          <a className="btn" href="/mcp-docs/" target="_blank" rel="noreferrer"><BookOpen size={14} /> Documentação completa</a>
        </div>
        <div className="card-b">
          <div className="small muted" style={{ marginBottom: 14 }}>A sua IA escolhe sozinha qual ferramenta usar a partir da pergunta. Ao conectar o seu link, todas já ficam disponíveis.</div>
          <div className="grid g-3">
            {TOOL_GROUPS.map((g) => (
              <div key={g.t} className="stack gap-8" style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 14 }}>
                <div className="row between"><b>{g.t}</b><span className="pill tone" style={{ ['--c' as string]: 'var(--brand)' }}>{g.tools.length}</span></div>
                <div className="tiny muted">{g.d}</div>
                <div className="row gap-8 wrap">{g.tools.map((n) => <code key={n} className="tiny" style={{ background: 'var(--brand-soft)', color: 'var(--brand)', borderRadius: 6, padding: '2px 6px' }}>{n}</code>)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid g-3" style={{ marginBottom: 16 }}>
        {[
          { i: Plug, t: 'Conecte', d: 'Seu time e a Treend configuram o assistente ou agente compatível com MCP.' },
          { i: MessageSquareText, t: 'Pergunte', d: fxOnly ? 'Peça o score da moeda, as zonas de preço por perfil e a leitura da sua operação em linguagem natural.' : 'Peça o índice de qualquer ativo, rankings, projeções, painéis de café e aço, cálculos e alertas em linguagem natural.' },
          { i: LineChart, t: 'Decida', d: 'Leve o contexto Treend para o financeiro, a tesouraria e o comércio exterior.' },
        ].map((s, n) => (
          <div key={s.t} className="card pad stack gap-8">
            <div className="row between"><span className="flag" style={{ width: 40, height: 40, background: 'var(--brand-soft)', color: 'var(--brand)' }}><s.i size={18} /></span><span className="mono faint">0{n + 1}</span></div>
            <b style={{ fontSize: 17 }}>{s.t}</b>
            <div className="small muted">{s.d}</div>
          </div>
        ))}
      </div>

      <div className="grid g-2">
        <div className="card pad stack gap-8">
          <div className="row gap-8"><Cpu size={18} style={{ color: 'var(--brand)' }} /><b>O que é MCP?</b></div>
          <div className="muted small">Model Context Protocol é um padrão aberto que conecta aplicações de IA a fontes de dados e ferramentas externas. O Treend MCP é a ponte entre a sua IA e a inteligência da Treend.</div>
        </div>
        <div className="card pad stack gap-8">
          <div className="row gap-8"><ShieldCheck size={18} style={{ color: 'var(--brand)' }} /><b>Seguro e sob controle</b></div>
          <div className="muted small">O acesso é liberado por conta e limitado ao escopo da integração. Seus dados continuam com você, e a decisão final é sempre da sua empresa.</div>
        </div>
      </div>
    </div>
  )
}
