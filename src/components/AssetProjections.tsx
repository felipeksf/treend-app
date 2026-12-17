import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart3, BellRing, ExternalLink, List, TrendingDown, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SearchBox } from '../pages/Mercado'
import { CLASSES, type ClassKey } from '../lib/classes'
import { clsOf, searchAssets, type Asset } from '../lib/market'
import { Hint, Seg, Skel } from './ui'
import { num } from '../lib/format'
import AssetAlertModal from './AssetAlertModal'
import { isCoffee, isSteel } from '../lib/coffeeMode'
import { SUPABASE_URL, SUPABASE_KEY } from '../lib/supabase'

/* Price projections for any asset: six buy zones below and six sell zones above the current price,
   spaced by the asset's average range on the chosen timeframe. Deeper zones are rarer. */

const TF = [
  // REGRA DA PLATAFORMA: Última hora = 1 min, 1x ao dia = 5 min, 1x na semana = 15 min, 2x no mês = 30 min, 1x ao mês = 60 min.
  { key: 'h1', label: 'Última hora', col: 'ATR|1' },
  { key: 'h4', label: '1x ao dia', col: 'ATR|5' },
  { key: 'd1', label: '1x na semana', col: 'ATR|15' },
  { key: 'w1', label: '2x no mês', col: 'ATR|30' },
  { key: 'm1', label: '1x ao mês', col: 'ATR|60' },
]
const MULT = [0.5, 1, 1.5, 2, 3, 4]
const RARITY = ['Frequente', 'Comum', 'Moderada', 'Pouco comum', 'Rara', 'Muito rara']
const DEFAULT: Record<ClassKey, string> = { b3: 'PETR4', us: 'AAPL', crypto: 'Bitcoin', commod: 'Ouro', fii: 'MXRF11', fx: 'Dólar' }

async function load(symbol: string) {
  const r = await fetch('https://scanner.tradingview.com/global/scan', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ symbols: { tickers: [symbol] }, columns: ['close', 'price_52_week_low', 'price_52_week_high', ...TF.map((t) => t.col)] }) })
  const d: (number | null)[] | undefined = (await r.json()).data?.[0]?.d
  if (!d) throw new Error('Sem dados')
  let atr = Object.fromEntries(TF.map((t, i) => [t.key, d[3 + i]])) as Record<string, number | null>
  // Futures: the scanner has no 1–60 min range, so it comes from the candles on the server (coffee-tf).
  if (TF.every((t) => atr[t.key] == null)) {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/coffee-tf`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }, body: JSON.stringify({ symbols: [symbol] }) }).catch(() => null)
    const a = res?.ok ? ((await res.json()) as { atr?: Record<string, Record<string, number>> }).atr?.[symbol] : null
    if (a) atr = Object.fromEntries(TF.map((t) => [t.key, a[t.key] ?? null]))
  }
  return { price: d[0], low: d[1], high: d[2], atr }
}

export type ProjView = 'bars' | 'list'
export function useProjView(): [ProjView, (v: ProjView) => void] {
  const [v, setV] = useState<ProjView>(() => { try { return (localStorage.getItem('treend-v2-proj-view') as ProjView) || 'bars' } catch { return 'bars' } })
  return [v, (n) => { setV(n); try { localStorage.setItem('treend-v2-proj-view', n) } catch { /* ignore */ } }]
}
export const ViewSwitch = ({ value, onChange }: { value: ProjView; onChange: (v: ProjView) => void }) => (
  <Seg value={value} onChange={onChange} options={[{ value: 'bars', label: <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><BarChart3 size={14} /> Barras</span> }, { value: 'list', label: <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><List size={14} /> Lista</span> }]} />
)

function GenericAssetProjections({ cls, onView }: { cls: ClassKey; onView?: (v: ProjView) => void }) {
  const [view, setViewLocal] = useProjView()
  const setView = (v: ProjView) => { setViewLocal(v); onView?.(v) }
  const nav = useNavigate()
  const [asset, setAsset] = useState<Asset | null>(null)
  const [tf, setTf] = useState('d1')
  const [radar, setRadar] = useState(false)
  // default asset of the class
  const { data: def, isFetched: defDone } = useQuery({ queryKey: ['proj-default', cls, isCoffee(), isSteel()], queryFn: async () => (await searchAssets(isCoffee() && cls === 'commod' ? 'Arábica' : isSteel() && cls === 'commod' ? 'Gerdau' : DEFAULT[cls], undefined, cls))[0] ?? null, enabled: !asset })
  const a = asset ?? def ?? null
  const { data, isLoading } = useQuery({ queryKey: ['proj-asset', a?.symbol], queryFn: () => load(a!.symbol), enabled: !!a, refetchInterval: 60_000 })
  const tfs = TF.filter((t) => data?.atr[t.key] != null)
  const cur = tfs.find((t) => t.key === tf) ? tf : tfs.find((t) => t.key === 'd1')?.key ?? tfs[0]?.key ?? 'd1'
  const atr = data?.atr[cur] ?? null
  const p = data?.price ?? null
  const digits = p != null && p < 10 ? 4 : 2
  const zones = (dir: 1 | -1) => (p != null && atr ? MULT.map((m, i) => ({ z: i + 1, price: Math.max(0, p + dir * m * atr), pct: (dir * m * atr / p) * 100, rarity: RARITY[i] })) : [])
  const cc = a?.currency ?? CLASSES[cls].currency

  return (
    <div className="stack gap-16">
      <div className="card pad">
        <div className="row between wrap gap-12">
          <div style={{ flex: 1, minWidth: 260 }}><SearchBox key={cls} cls={cls} compact onPick={setAsset} /></div>
          {tfs.length > 0 && <Seg value={cur} onChange={setTf} options={tfs.map((t) => ({ value: t.key, label: t.label }))} />}
          <ViewSwitch value={view} onChange={setView} />
        </div>
      </div>

      {!a && defDone ? <div className="card pad small muted">Busque um ativo acima para ver as zonas de preço.</div> : !a || isLoading ? <Skel h={360} /> : (
        <>
          <div className="card pad row wrap gap-16">
            <span className="asset-logo" style={{ width: 48, height: 48 }}>{a.logo ? <img src={a.logo} alt="" /> : <b>{a.ticker.slice(0, 2)}</b>}</span>
            <div style={{ flex: 1, minWidth: 180 }}><b style={{ fontSize: 22, fontFamily: 'var(--display)' }}>{a.ticker}</b><div className="small muted">{a.name}</div></div>
            <div style={{ textAlign: 'right' }}><div className="tiny faint">Preço atual</div><b className="mono" style={{ fontSize: 24 }}>{p != null ? `${cc} ${num(p, digits)}` : '—'}</b></div>
            <div className="row gap-8">
              <button className="btn" onClick={() => { try { sessionStorage.setItem('treend-v2-asset', JSON.stringify(a)) } catch { /* ignore */ } nav(`/mercado?c=${clsOf(a)}&s=${encodeURIComponent(a.symbol)}`) }}><ExternalLink /> Análise completa</button>
              <button className="btn primary btn-alert" onClick={() => setRadar(true)}><BellRing /> Criar radar</button>
            </div>
          </div>

          {data?.low != null && data?.high != null && p != null && (
            <div className="card pad">
              <div className="row between small" style={{ marginBottom: 8 }}><span className="muted">Faixa de 52 semanas<Hint text="Menor e maior preço do último ano, para dar contexto às zonas projetadas." /></span><span className="mono faint">{cc} {num(data.low, digits)} — {cc} {num(data.high, digits)}</span></div>
              <div className="proj-range"><i style={{ left: `${Math.min(100, Math.max(0, ((p - data.low) / (data.high - data.low || 1)) * 100))}%` }} /></div>
            </div>
          )}

          {view === 'bars' ? (
            <div className="grid g-2">
              {([[-1, 'Para quem compra', 'Quanto menor, melhor para comprar.', TrendingDown], [1, 'Para quem vende', 'Quanto maior, melhor para vender.', TrendingUp]] as const).map(([dir, t, d, I]) => {
                const zs = zones(dir)
                const maxDev = Math.max(0.0001, ...zs.map((z) => Math.abs(z.pct)))
                return (
                  <div key={t} className="card">
                    <div className="card-h"><h3><I style={{ color: 'var(--up)' }} />{t}</h3><span className="pill tone" style={{ ['--c' as string]: 'var(--up)' }}><span className="d" />Cenário otimista</span></div>
                    <div className="card-b">
                      <div className="small faint" style={{ marginBottom: 14 }}>{d}</div>
                      <div className="stack gap-8">
                        {zs.map((z, i) => (
                          <div key={z.z} className="row" style={{ gap: 14 }}>
                            <span className="small muted" style={{ width: 52 }}>Zona {z.z}</span>
                            <div style={{ flex: 1, height: 30, borderRadius: 8, background: 'var(--surface-2)', position: 'relative', overflow: 'hidden' }}>
                              <div style={{ position: 'absolute', inset: 0, width: `${18 + (Math.abs(z.pct) / maxDev) * 82}%`, borderRadius: 8, background: `color-mix(in srgb, var(--up) ${12 + i * 9}%, transparent)`, borderRight: '2px solid var(--up)', transition: 'width .8s var(--ease)' }} />
                              <span className="mono" style={{ position: 'absolute', left: 12, top: 6, fontWeight: 550 }}>{cc} {num(z.price, digits)}</span>
                            </div>
                            <span className="mono small up" style={{ width: 64, textAlign: 'right' }}>{z.pct >= 0 ? '+' : ''}{num(z.pct, 2)}%</span>
                          </div>
                        ))}
                        {!zs.length && <div className="faint small">Sem projeções para esta combinação.</div>}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
          <div className="grid g-2">
            {([[-1, 'Zonas inferiores', 'abaixo do preço atual', TrendingDown, 'var(--up)'], [1, 'Zonas superiores', 'acima do preço atual', TrendingUp, 'var(--down)']] as const).map(([dir, t, d, I, c]) => (
              <div key={t} className="card">
                <div className="card-h"><h3><I style={{ color: c }} /> {t}<Hint text="Zonas projetadas a partir da amplitude média de oscilação do ativo no tempo gráfico escolhido. Quanto mais distante do preço atual, mais rara — e mais vantajosa — a zona." /></h3><span className="tiny faint">{d}</span></div>
                <div>
                  {zones(dir).map((z) => (
                    <div key={z.z} className="proj-row" style={{ ['--c' as string]: c, ['--w' as string]: `${(z.z / 6) * 100}%` }}>
                      <span className="proj-z mono">Z{z.z}</span>
                      <div style={{ flex: 1 }}>
                        <div className="row between"><b className="mono">{cc} {num(z.price, digits)}</b><span className="mono small" style={{ color: c }}>{z.pct > 0 ? '+' : ''}{num(z.pct, 2)}%</span></div>
                        <div className="row between tiny faint" style={{ marginTop: 4 }}><span>{z.rarity}</span></div>
                        <div className="proj-bar"><i /></div>
                      </div>
                    </div>
                  ))}
                  {!zones(dir).length && <div className="card-b small muted">Sem dados de amplitude para este tempo gráfico.</div>}
                </div>
              </div>
            ))}
          </div>
          )}
          <p className="tiny faint">Projeções estatísticas e indicativas; não constituem recomendação de investimento.</p>
          {radar && <AssetAlertModal asset={{ symbol: a.symbol, ticker: a.ticker, name: a.name, logo: a.logo, cls: clsOf(a) }} frame={cur} onClose={() => setRadar(false)} />}
        </>
      )}
    </div>
  )
}

// Defensive boundary: FX must use the backend's RSI projections by profile and frequency.
export default function AssetProjections(props: { cls: ClassKey; onView?: (v: ProjView) => void }) {
  if (props.cls === 'fx') return <div className="card pad"><a className="btn" href="/projecoes?c=fx">Ver projeções de câmbio por perfil e frequência</a></div>
  return <GenericAssetProjections {...props} />
}
