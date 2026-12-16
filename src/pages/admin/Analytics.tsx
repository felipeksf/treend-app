import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BarChart3, Copy } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Empty, Seg, Skel, toast } from '../../components/ui'
import { num } from '../../lib/format'

/* Analytics: visits to the landing pages (treend.com.br), recorded by the tracking snippet
   into `page_views`. Visitors = distinct anonymous browser ids; sessions = distinct tab sessions. */

type View = { created_at: string; path: string | null; page: string | null; referrer: string | null; utm_source: string | null; utm_campaign: string | null; visitor_id: string | null; session_id: string | null; device: string | null }

const LOVABLE_PROMPT = 'Crie a tabela public.page_views com as colunas: id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), path text, page text, referrer text, utm_source text, utm_medium text, utm_campaign text, visitor_id text, session_id text, device text. Ative RLS. Crie uma policy que permita INSERT para os papéis anon e authenticated (with check true) e uma policy de SELECT apenas para usuários com papel admin (usando a função has_role existente). Garanta GRANT INSERT para anon e authenticated e GRANT SELECT para authenticated. Crie um índice em created_at. Não altere nenhuma outra tabela nem tela.'

const PERIODS = [{ value: '1', label: 'Hoje' }, { value: '7', label: '7 dias' }, { value: '30', label: '30 dias' }, { value: '90', label: '90 dias' }]

const dayKey = (iso: string) => iso.slice(0, 10)
const dayLabel = (k: string) => `${k.slice(8, 10)}/${k.slice(5, 7)}`
const host = (r: string | null) => { if (!r) return 'Direto'; try { return new URL(r).hostname.replace(/^www\./, '') } catch { return r } }

function topBy<T>(rows: T[], key: (r: T) => string, uniq: (r: T) => string, n = 8) {
  const m = new Map<string, { views: number; people: Set<string> }>()
  rows.forEach((r) => { const k = key(r); const e = m.get(k) ?? { views: 0, people: new Set() }; e.views++; e.people.add(uniq(r)); m.set(k, e) })
  return [...m.entries()].map(([k, e]) => ({ k, views: e.views, people: e.people.size })).sort((a, b) => b.views - a.views).slice(0, n)
}

function Table({ title, rows, total, colLabel }: { title: string; rows: { k: string; views: number; people: number }[]; total: number; colLabel: string }) {
  return (
    <div className="card">
      <div className="card-h"><h3 style={{ fontSize: 15 }}>{title}</h3></div>
      {!rows.length ? <p className="tiny faint" style={{ marginTop: 12 }}>Sem dados no período.</p> : (
        <div style={{ overflowX: 'auto', marginTop: 8 }}><table className="tbl">
          <thead><tr><th>{colLabel}</th><th className="r">Visitantes</th><th className="r">Visualizações</th><th className="r">%</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.k}><td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.k}</td><td className="r mono">{num(r.people, 0)}</td><td className="r mono">{num(r.views, 0)}</td><td className="r mono faint">{total ? Math.round((r.views / total) * 100) : 0}%</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </div>
  )
}

export default function Analytics() {
  const [period, setPeriod] = useState('30')
  const since = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (Number(period) - 1)); return d.toISOString() }, [period])

  const views = useQuery({
    queryKey: ['admin', 'page-views', since],
    refetchInterval: 60_000,
    queryFn: async () => {
      const out: View[] = []
      // page through the period (PostgREST caps each response at 1000 rows)
      for (let from = 0; from < 50_000; from += 1000) {
        const { data, error } = await supabase.from('page_views').select('created_at, path, page, referrer, utm_source, utm_campaign, visitor_id, session_id, device').gte('created_at', since).order('created_at', { ascending: false }).range(from, from + 999)
        if (error) throw error
        out.push(...((data ?? []) as View[]))
        if (!data || data.length < 1000) break
      }
      return out
    },
  })
  const leads = useQuery({
    queryKey: ['admin', 'analytics-leads', since],
    queryFn: async () => (await supabase.from('stripe_leads').select('id', { count: 'exact', head: true }).gte('created_at', since)).count ?? 0,
  })

  const rows = views.data ?? []
  const stats = useMemo(() => {
    const vis = new Set(rows.map((r) => r.visitor_id ?? r.session_id ?? r.created_at))
    const ses = new Set(rows.map((r) => r.session_id ?? r.created_at))
    const days = new Map<string, { views: number; people: Set<string> }>()
    for (let i = Number(period) - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.set(dayKey(d.toISOString()), { views: 0, people: new Set() }) }
    rows.forEach((r) => { const e = days.get(dayKey(r.created_at)); if (e) { e.views++; e.people.add(r.visitor_id ?? '') } })
    const mobile = rows.filter((r) => r.device === 'mobile').length
    return {
      views: rows.length, visitors: vis.size, sessions: ses.size,
      perVisitor: vis.size ? rows.length / vis.size : 0,
      mobilePct: rows.length ? Math.round((mobile / rows.length) * 100) : 0,
      chart: [...days.entries()].map(([k, e]) => ({ d: dayLabel(k), Visitantes: e.people.size, Visualizações: e.views })),
      pages: topBy(rows, (r) => r.path || r.page || '/', (r) => r.visitor_id ?? ''),
      sources: topBy(rows, (r) => r.utm_source ? `${r.utm_source}${r.utm_campaign ? ' · ' + r.utm_campaign : ''}` : host(r.referrer), (r) => r.visitor_id ?? ''),
    }
  }, [rows, period])

  const missing = !!views.error && /page_views|does not exist|schema cache/i.test((views.error as Error).message)
  if (views.isLoading) return <Skel h={360} />
  if (missing)
    return (
      <div className="card"><Empty icon={<BarChart3 size={20} />} title="Tabela de visitas ainda não criada">
        As páginas já podem registrar visitas, mas o banco precisa da tabela <b>page_views</b>. Peça ao Lovable para criá-la com o prompt abaixo; as visitas passam a aparecer aqui automaticamente.
        <div style={{ marginTop: 14 }}><button className="btn sm" onClick={() => navigator.clipboard.writeText(LOVABLE_PROMPT).then(() => toast('Prompt copiado'), () => toast('Não foi possível copiar'))}><Copy size={14} /> Copiar prompt para o Lovable</button></div>
      </Empty></div>
    )

  const conv = stats.visitors ? ((leads.data ?? 0) / stats.visitors) * 100 : 0
  return (
    <div className="stack gap-16">
      <div className="row between wrap gap-8">
        <p className="tiny faint">Visitas às páginas de treend.com.br registradas pelo snippet de analytics. Visitantes são navegadores únicos (estimativa).</p>
        <Seg value={period} onChange={setPeriod} options={PERIODS} />
      </div>
      <div className="insights">
        <div className="ins"><span className="ins-k">Visitantes únicos</span><span className="ins-v">{num(stats.visitors, 0)}</span><span className="ins-s">navegadores distintos</span></div>
        <div className="ins"><span className="ins-k">Visualizações</span><span className="ins-v">{num(stats.views, 0)}</span><span className="ins-s">{stats.perVisitor.toFixed(1).replace('.', ',')} por visitante</span></div>
        <div className="ins"><span className="ins-k">Sessões</span><span className="ins-v">{num(stats.sessions, 0)}</span><span className="ins-s">{stats.mobilePct}% das visitas no celular</span></div>
        <div className="ins"><span className="ins-k">Leads Stripe</span><span className="ins-v">{num(leads.data ?? 0, 0)}</span><span className="ins-s">{conv.toFixed(1).replace('.', ',')}% dos visitantes</span></div>
      </div>
      <div className="card">
        <div className="card-h"><h3 style={{ fontSize: 15 }}>Visitantes por dia</h3></div>
        {!stats.views ? <Empty icon={<BarChart3 size={20} />} title="Nenhuma visita no período">As visitas aparecem aqui assim que as páginas com o snippet forem acessadas.</Empty> : (
          <div style={{ height: 240, marginTop: 12 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chart} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                <XAxis dataKey="d" tick={{ fontSize: 11 }} interval="preserveStartEnd" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: 'rgba(56,95,225,.06)' }} />
                <Bar dataKey="Visitantes" fill="var(--blue, #385fe1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        <Table title="Páginas mais visitadas" rows={stats.pages} total={stats.views} colLabel="Página" />
        <Table title="Origem do tráfego" rows={stats.sources} total={stats.views} colLabel="Origem / campanha" />
      </div>
    </div>
  )
}
