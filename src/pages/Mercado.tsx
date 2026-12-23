import FxAnalysis from '../components/FxAnalysis'
import AssetDividends from '../components/AssetDividends'
import MyAssetButton, { FeaturedButton } from '../components/MyAssetButton'
import { clsOf } from '../lib/market'
import AssetNews from '../components/AssetNews'
import { toast } from '../components/ui'
import { addHistory } from '../lib/assetHistory'
import { History as HistoryIcon } from 'lucide-react'
import { LOCALE } from '../lib/i18n'
import { isCoffee, isSteel, marketKey } from '../lib/coffeeMode'
import { marketByKey } from '../lib/marketModesData'
const mm = () => marketByKey(marketKey())
import { useEffect, useMemo, useRef, useState } from 'react'
import ClassicBlocks, { useView, ViewSwitch } from '../components/ClassicBlocks'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, BellRing, Loader2, Mic, RefreshCw, Search } from 'lucide-react'
import AssetAlertModal from '../components/AssetAlertModal'
import SpotTag from '../components/SpotTag'
import { analyze, searchAssets, sideIdx, zoneOf, type Asset, type Side } from '../lib/market'
import { CLASSES, CLASS_LIST, scanClass, type ClassKey, type Row } from '../lib/classes'
import { useFxMode } from '../lib/fxMode'
import type { NavigateFunction } from 'react-router-dom'
import { Delta, Gauge, Hint, Seg, Toaster } from '../components/ui'
import { num, timeAgo } from '../lib/format'

const SUGGESTIONS: Record<ClassKey, string[]> = {
  b3: ['PETR4', 'VALE3', 'ITUB4', 'BBAS3', 'WEGE3', 'B3SA3'],
  us: ['AAPL', 'NVDA', 'MSFT', 'TSLA', 'AMZN', 'GOOGL'],
  crypto: ['Bitcoin', 'Ethereum', 'Solana', 'XRP', 'BNB', 'Dogecoin'],
  commod: ['Petróleo', 'Ouro', 'Soja', 'Café', 'Milho', 'Boi gordo'],
  fii: ['MXRF11', 'HGLG11', 'KNRI11', 'XPML11', 'VISC11', 'KNCR11'],
  fx: ['Dólar', 'Euro', 'Libra', 'Yuan', 'USDT'],
}

/** Open the analysis of a row coming from any class list (overview, heatmaps). */
export function openAsset(nav: NavigateFunction, r: Row, k: ClassKey, side: Side = 'buy') {
  const a: Asset = { symbol: r.symbol, ticker: r.ticker, name: r.name, logo: r.logo, currency: r.cur || CLASSES[k].currency, sub: r.sector ? `${CLASSES[k].label} · ${r.sector}` : CLASSES[k].label }
  try { sessionStorage.setItem('treend-v2-asset', JSON.stringify(a)) } catch { /* ignore */ }
  nav(`/mercado?c=${k}&s=${encodeURIComponent(r.symbol)}${side === 'sell' ? '&lado=vender' : ''}`)
}

function AssetLogo({ a, size = 36 }: { a: Asset; size?: number }) {
  const [err, setErr] = useState(false)
  return (
    <span className="asset-logo" style={{ width: size, height: size }}>
      {a.logo && !err ? <img src={a.logo} alt="" onError={() => setErr(true)} /> : <b style={{ fontSize: size * 0.34 }}>{a.ticker.slice(0, 2)}</b>}
    </span>
  )
}

export default function Mercado() {
  const [params, setParams] = useSearchParams()
  const [picked, setPicked] = useState<Asset | null>(() => {
    try { return JSON.parse(sessionStorage.getItem('treend-v2-asset') || 'null') } catch { return null }
  })
  const [fxOnly] = useFxMode()
  const symbol = params.get('s')
  const found = picked && picked.symbol === symbol ? picked : null
  // No modo câmbio só moedas são analisadas aqui; um ativo de outra classe na sessão volta para a busca.
  const asset = fxOnly && found && clsOf(found) !== 'fx' ? null : found

  const choose = (a: Asset) => {
    setPicked(a)
    try { sessionStorage.setItem('treend-v2-asset', JSON.stringify(a)) } catch { /* ignore */ }
    setParams({ c: homeCls ?? clsOf(a), s: a.symbol })
  }
  const homeCls = fxOnly ? 'fx' : (params.get('c') as ClassKey) in CLASSES ? (params.get('c') as ClassKey) : null
  const cls: ClassKey = homeCls ?? (asset ? clsOf(asset) : 'b3')
  const setCls = (c: ClassKey | null) => setParams(c ? { c } : {})
  const back = () => setParams(homeCls ? { c: homeCls } : {})

  return (
    <div className="page mercado">
      {asset ? <Result asset={asset} cls={cls} onBack={back} onPick={choose} /> : <SearchHome cls={homeCls} setCls={setCls} onPick={choose} />}
      <Toaster />
    </div>
  )
}

export function SearchBox({ onPick, autoFocus, compact, cls, placeholder }: { onPick: (a: Asset) => void; autoFocus?: boolean; compact?: boolean; cls?: ClassKey; placeholder?: string }) {
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [open, setOpen] = useState(false)
  const [hi, setHi] = useState(0)
  const [listening, setListening] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => { const t = setTimeout(() => setDebounced(q), 220); return () => clearTimeout(t) }, [q])
  const { data: results = [], isFetching } = useQuery({
    queryKey: ['asset-search', cls, debounced],
    enabled: debounced.trim().length > 0,
    staleTime: 60_000,
    queryFn: ({ signal }) => searchAssets(debounced, signal, cls),
  })
  useEffect(() => setHi(0), [debounced])
  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const pick = (a: Asset) => { setOpen(false); setQ(''); onPick(a) }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((i) => Math.min(results.length - 1, i + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setHi((i) => Math.max(0, i - 1)) }
    if (e.key === 'Enter' && results[hi]) pick(results[hi])
    if (e.key === 'Escape') setOpen(false)
  }

  type SR = { new (): { lang: string; interimResults: boolean; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; start: () => void } }
  const SpeechRec = (window as unknown as { SpeechRecognition?: SR; webkitSpeechRecognition?: SR }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: SR }).webkitSpeechRecognition
  const voice = () => {
    if (!SpeechRec) return
    const r = new SpeechRec()
    r.lang = LOCALE
    r.interimResults = false
    r.onresult = (e) => { const t = e.results[0][0].transcript.replace(/\.$/, ''); setQ(t); setOpen(true) }
    r.onend = () => setListening(false)
    setListening(true)
    r.start()
  }

  return (
    <div className={`asset-search ${compact ? 'compact' : ''}`} ref={box}>
      <div className="asset-input">
        {isFetching ? <Loader2 size={20} className="spin" /> : <Search size={20} />}
        {SpeechRec && <button type="button" className={`mic ${listening ? 'on' : ''}`} onClick={voice} aria-label="Buscar por voz"><Mic size={18} /></button>}
        <input
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder={placeholder ?? (mm() ? `Ex.: ${mm()!.examples.join(', ')}` : isCoffee() ? 'Ex.: Arábica, Robusta, Conilon, KC, ICF' : isSteel() ? 'Ex.: Minério, Gerdau, Usiminas, Cobre, Nucor' : cls ? CLASSES[cls].placeholder : 'Ex.: PETR4, Solana, Apple, Dólar, Ouro')}
          aria-label="Buscar ativo"
          role="combobox"
          aria-expanded={open}
        />
      </div>
      {open && debounced.trim() && (
        <div className="asset-menu" role="listbox">
          {!results.length && !isFetching && <div className="asset-empty">Nenhum ativo encontrado para “{debounced}”.</div>}
          {results.map((a, i) => (
            <div key={a.symbol} role="option" aria-selected={i === hi} className={`asset-opt ${i === hi ? 'hi' : ''}`} onMouseEnter={() => setHi(i)} onMouseDown={(e) => { e.preventDefault(); pick(a) }}>
              <AssetLogo a={a} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="row gap-8"><b>{a.ticker}</b><span className="asset-sub">{a.sub}</span></div>
                <div className="small muted ellipsis">{a.name}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const ALL_SUGS = ['PETR4', 'Bitcoin', 'Dólar', 'AAPL', 'Ouro', 'MXRF11']

function SearchHome({ onPick, cls, setCls }: { onPick: (a: Asset) => void; cls: ClassKey | null; setCls: (c: ClassKey | null) => void }) {
  const [fxOnly] = useFxMode()
  const q = mm() ? `Qual ativo de ${mm()!.short.toLowerCase()} deseja analisar?` : isCoffee() ? 'Qual contrato de café deseja analisar?' : isSteel() ? 'Qual ativo do aço deseja analisar?' : cls ? CLASSES[cls].question : 'O que deseja analisar agora?'
  const cut = q.lastIndexOf(' ')
  const run = async (s: string) => {
    const r = await searchAssets(s, undefined, cls ?? undefined)
    if (r[0]) onPick(r[0])
  }
  return (
    <div className="mercado-home">
      {!fxOnly && (
        <div className="class-switch" role="tablist" aria-label="Classe de ativo">
          {CLASS_LIST.map((c) => <button key={c.key} role="tab" aria-selected={cls === c.key} className={cls === c.key ? 'on' : ''} onClick={() => setCls(cls === c.key ? null : c.key)}>{c.label}</button>)}
        </div>
      )}
      <h1 key={`q-${cls ?? 'all'}`} className="q-anim">{q.slice(0, cut)} <span className="serif">{q.slice(cut + 1)}</span><Hint text={cls === 'fx' ? 'Consulte os scores de câmbio por perfil e frequência de operação, como no app clássico.' : 'Pesquise ações da B3 e dos EUA, moedas e criptomoedas e veja o índice Treend de 0 a 100 em cada tempo gráfico.'} side="bottom" /></h1>
      <p>{cls === 'fx' ? 'Digite o nome da moeda e veja os scores por perfil e frequência de operação.' : 'Digite o nome ou o código do ativo e veja o índice Treend em cada tempo gráfico.'}</p>
      <SearchBox key={`s-${cls ?? 'all'}`} onPick={onPick} autoFocus cls={cls ?? undefined} />
      <div className="mercado-sugs">
        <span className="tiny faint">Sugestões</span>
        {(mm() ? mm()!.examples : isCoffee() ? ['Arábica', 'Robusta', 'KC', 'RC', 'ICF'] : isSteel() ? ['Minério', 'Gerdau', 'Usiminas', 'Cobre', 'Vale'] : cls ? SUGGESTIONS[cls] : ALL_SUGS).map((s) => <button key={s} className="chip" onClick={() => run(s)}>{s}</button>)}
      </div>
    </div>
  )
}

export function Result({ asset, cls, onBack, onPick, backLabel }: { asset: Asset; cls: ClassKey; onBack: () => void; onPick: (a: Asset) => void; backLabel?: string }) {
  if (cls === 'fx') return <>
    <div className="row between wrap" style={{ gap: 12, marginBottom: 22 }}>
      <button className="btn ghost sm" onClick={onBack}><ArrowLeft /> {backLabel ?? 'Nova busca'}</button>
      <div style={{ width: 'min(420px, 100%)' }}><SearchBox onPick={onPick} compact cls="fx" /></div>
    </div>
    <div style={{ marginBottom: 16 }}><MyAssetButton asset={asset} cls="fx" /></div>
    <FxAnalysis key={asset.symbol} currency={asset.ticker.split('/')[0]} />
    <div style={{ marginTop: 16 }}><AssetNews asset={asset} /></div>
  </>
  return <AssetResult asset={asset} cls={cls} onBack={onBack} onPick={onPick} backLabel={backLabel} />
}

function AssetResult({ asset, cls, onBack, onPick, backLabel }: { asset: Asset; cls: ClassKey; onBack: () => void; onPick: (a: Asset) => void; backLabel?: string }) {
  const [radar, setRadar] = useState<string | null>(null)
  // quem chega de um painel em Quero vender continua em Quero vender
  const [params] = useSearchParams()
  const [side, setSide] = useState<Side>(params.get('lado') === 'vender' ? 'sell' : 'buy')
  const [view, setView] = useView()
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['analysis', asset.symbol],
    queryFn: () => analyze(asset),
    refetchInterval: 60_000,
    staleTime: 30_000,
  })
  const best = useMemo(() => (data?.frames ?? []).filter((f) => f.index != null).sort((a, b) => sideIdx(b.index ?? 0, side) - sideIdx(a.index ?? 0, side))[0], [data, side])
  const digits = (data?.price ?? 0) < 10 ? 4 : 2

  return (
    <>
      <div className="row between wrap" style={{ gap: 12, marginBottom: 22 }}>
        <button className="btn ghost sm" onClick={onBack}><ArrowLeft /> {backLabel ?? 'Nova busca'}</button>
        <div style={{ width: 'min(420px, 100%)' }}><SearchBox onPick={onPick} compact cls={cls} /></div>
      </div>

      <div className="card pad row wrap" style={{ gap: 18, marginBottom: 16 }}>
        <AssetLogo a={asset} size={56} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div className="row gap-8 wrap"><h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em' }}>{asset.ticker}</h1><span className="pill">{asset.sub}</span></div>
          <div className="muted">{asset.name}</div>
          <SpotTag symbol={asset.symbol} full />
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="mono" style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em', fontFamily: 'var(--display)' }}>{data?.price != null ? `${asset.currency} ${num(data.price, digits)}` : '—'}</div>
          <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>{data?.change != null && <Delta v={data.change} />}<span className="tiny faint">hoje</span></div>
        </div>
        <div className="row gap-8 wrap">
          <MyAssetButton asset={asset} cls={cls} />
          <FeaturedButton asset={asset} cls={cls} />
          <button className="btn" disabled={!data} onClick={() => { if (!data) return; addHistory({ cls, symbol: asset.symbol, ticker: asset.ticker, name: asset.name, logo: asset.logo, currency: asset.currency, price: data.price, frames: data.frames.map((f) => ({ key: f.key, index: f.index })), source: 'manual' }); toast('Salvo no histórico') }}><HistoryIcon /> Salvar no histórico</button>
          <button className="btn primary btn-alert" onClick={() => setRadar(best?.key ?? 'd1')}><BellRing /> Criar radar</button>
        </div>
      </div>

      {cls === 'fii' && <FiiPanel ticker={asset.ticker} />}

      {error ? (
        <div className="card pad">Não foi possível carregar os dados deste ativo agora. <button className="btn sm" onClick={() => refetch()}>Tentar de novo</button></div>
      ) : (
        <>
          <div className="row between wrap" style={{ marginBottom: 12, gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Índice Treend por tempo gráfico<Hint text="O índice Treend vai de 0 a 100 em cada tempo gráfico. Acima de 90, muito abaixo da média; abaixo de 20, preço muito acima da média. Use a melhor janela para planejar a sua operação." /></h2>
            <div className="row gap-8 wrap"><Seg value={side} onChange={setSide} options={[{ value: 'buy', label: 'Quero comprar' }, { value: 'sell', label: 'Quero vender' }]} /><ViewSwitch value={view} onChange={setView} /></div>
            <span className="row gap-8 tiny faint">{data && `Atualizado há ${timeAgo(new Date(data.at).toISOString())}`}<button className="icon-btn" title="Atualizar" onClick={() => refetch()}><RefreshCw className={isFetching ? 'spin' : ''} /></button></span>
          </div>
          {view === 'blocks' && !isLoading && data ? (
            <ClassicBlocks rows={[{
              id: asset.symbol, title: asset.name, sub: asset.ticker,
              scores: data.frames.map((f) => (f.index == null ? null : side === 'sell' ? 100 - f.index : f.index)),
              onBlock: (i) => { const k = data.frames[i]?.key; if (k) setRadar(k) },
            }]} />
          ) : (
          <div className="frame-grid">
            {(isLoading ? [] : (data?.frames ?? []).filter((f) => f.index != null)).map((f0) => {
              // Quero vender mirrors the index (like the exportador score in câmbio): stretched price = good to sell.
              const f = side === 'sell' && f0.index != null ? { ...f0, index: 100 - f0.index } : f0
              const z0 = zoneOf(f.index)
              const z = side === 'sell' ? { ...z0, label: f.index! >= 70 ? 'Acima da média' : f.index! >= 45 ? 'Neutro' : 'Abaixo da média' } : z0
              return (
                <div key={f.key} className={`card frame-card ${best?.key === f.key ? 'best' : ''}`} style={{ ['--c' as string]: z.c, cursor: 'pointer' }} role="button" title="Criar radar neste tempo gráfico" onClick={() => setRadar(f.key)}>
                  <div className="row between"><span className="small muted">{f.label}</span>{best?.key === f.key && <span className="pill tone" style={{ ['--c' as string]: 'var(--brand)' }}>Índice mais alto</span>}</div>
                  <div style={{ display: 'grid', placeItems: 'center' }}><Gauge value={f.index ?? 0} color={z.c} size={150} label="ÍNDICE TREEND" /></div>
                  <div className="frame-zone" style={{ color: z.c }}>{z.label}</div>
                  <div className="frame-scale"><i style={{ left: `${100 - (f.index ?? 50)}%` }} /></div>
                  <div className="row between tiny faint">{side === 'sell' ? <><span>Acima da média</span><span>Abaixo da média</span></> : <><span>Acima da média</span><span>Abaixo da média</span></>}</div>
                </div>
              )
            })}
            {isLoading && [0, 1, 2, 3, 4].map((i) => <div key={i} className="card frame-card skeleton" style={{ height: 270 }} />)}
          </div>
          )}
        </>
      )}

      {(cls === 'b3' || cls === 'us') && <AssetDividends symbol={asset.symbol} ticker={asset.ticker} currency={asset.currency} />}
      <div style={{ marginTop: 16 }}><AssetNews asset={asset} /></div>

      {radar && <AssetAlertModal asset={{ symbol: asset.symbol, ticker: asset.ticker, name: asset.name, logo: asset.logo, cls }} frame={radar} current={data?.frames.find((f) => f.key === radar)?.index ?? null} side={side} onClose={() => setRadar(null)} />}
      <p className="tiny faint" style={{ marginTop: 16 }}>Conteúdo informativo, não constitui recomendação de investimento.</p>
    </>
  )
}

function FiiPanel({ ticker }: { ticker: string }) {
  const { data } = useQuery({ queryKey: ['fii-one', ticker], queryFn: ({ signal }) => scanClass('fii', { search: ticker, signal }), staleTime: 60_000 })
  const f = data?.find((r) => r.ticker === ticker)?.fii
  if (!f) return null
  return (
    <div className="card pad fii-panel" style={{ marginBottom: 16, ['--c' as string]: f.read.c }}>
      <div className="fii-read"><span className="small muted">Leitura Treend para FIIs<Hint text="Combina o índice Treend (com mais peso no diário e no semanal) com o P/VP. Índice alto com P/VP abaixo de 1 indica cota com desconto em momento de pessimismo." /></span><b style={{ color: f.read.c }}>{f.read.label}</b><span className="small muted">{f.read.note}</span></div>
      <div className="fii-kpis">
        <div><span className="tiny faint">P/VP<Hint text="Preço da cota dividido pelo valor patrimonial por cota. Abaixo de 1, a cota está com desconto sobre o patrimônio." /></span><b className="mono" style={{ color: f.pvp != null && f.pvp < 1 ? 'var(--up)' : f.pvp != null && f.pvp > 1.1 ? 'var(--orange)' : 'var(--text)' }}>{f.pvp != null ? num(f.pvp, 2) : '—'}</b></div>
        <div><span className="tiny faint">Valor patrimonial/cota</span><b className="mono">{f.vp != null ? `R$ ${num(f.vp, 2)}` : '—'}</b></div>
        <div><span className="tiny faint">Dividend yield 12m</span><b className="mono">{f.dy12m != null ? `${num(f.dy12m, 2)}%` : '—'}</b></div>
        <div><span className="tiny faint">Segmento</span><b>{f.segment ?? '—'}</b></div>
      </div>
    </div>
  )
}
