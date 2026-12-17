import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CircleDollarSign } from 'lucide-react'
import { analyze, zoneOf, type Asset } from '../lib/market'
import { useQuotes } from '../lib/rates'
import { num, timeAgo } from '../lib/format'
import { Gauge, Hint, PageHeader, Seg, Skel } from '../components/ui'
import { TopSliders } from '../components/Sliders'
import Gate from '../components/Gate'
import ClassicBlocks, { useView, ViewSwitch } from '../components/ClassicBlocks'
import { Delta } from '../components/ui'
import { useNavigate } from 'react-router-dom'

/* Painel USDT — para quem converte reais em USDT (ex.: pagar fornecedor no exterior).
 * Mostra o USDT/BRL, o prêmio sobre o dólar comercial e o índice Treend em cada frequência de operação. */

const USDT: Asset = { symbol: 'BINANCE:USDTBRL', ticker: 'USDT/BRL', name: 'Tether em reais', logo: null, sub: 'Cripto', currency: 'BRL' }
// Modo painel: o USDT e as stablecoins em reais cotadas pelo scanner, todas na mesma regra de janelas.
const PANEL: Asset[] = [USDT, { symbol: 'BINANCE:USDCBRL', ticker: 'USDC/BRL', name: 'USD Coin em reais', logo: null, sub: 'Cripto', currency: 'BRL' }, { symbol: 'BINANCE:BTCBRL', ticker: 'BTC/BRL', name: 'Bitcoin em reais', logo: null, sub: 'Cripto', currency: 'BRL' }]
const money = (v: number) => `R$ ${num(v, 2)}`

export default function Usdt() {
  return (
    <div className="page">
      <PageHeader eyebrow={<><CircleDollarSign size={13} /> Modo USDT</>} title="Reais para USDT," accent="no melhor momento." sub="Para quem converte reais em USDT, por exemplo para pagar fornecedor no exterior. Veja o USDT/BRL, quanto ele está acima do dólar comercial e o índice Treend em cada frequência de operação." />
      <TopSliders />
      <Gate what="o painel USDT"><Board /></Gate>
    </div>
  )
}

function Board() {
  const { data: q } = useQuotes()
  const [view, setView] = useView()
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  // Quero vender (USDT → reais): o índice inverte, alto = USDT esticado, bom para vender.
  const ix = (v: number | null) => (v == null ? null : side === 'buy' ? v : 100 - v)
  const zoneFor = (v: number | null) => { const z = zoneOf(v); return side === 'buy' || v == null ? z : { ...z, label: v >= 80 ? 'Ótimo para vender' : v >= 60 ? 'Bom para vender' : v >= 45 ? 'Neutro para vender' : 'Ruim para vender' } }
  const nav = useNavigate()
  const usd = q?.USD?.bid ?? null
  const { data: a, isLoading, error, refetch, dataUpdatedAt } = useQuery({ queryKey: ['usdt-analysis'], queryFn: () => analyze(USDT), staleTime: 60_000, refetchInterval: 2 * 60_000 })
  const panel = useQuery({ queryKey: ['usdt-panel'], enabled: view === 'blocks', staleTime: 60_000, refetchInterval: 2 * 60_000, queryFn: async () => (await Promise.allSettled(PANEL.map(analyze))).flatMap((r) => (r.status === 'fulfilled' ? [r.value] : [])) })
  // Cotação do USDT pelo scanner (Binance USDT/BRL); a da Binance direta fica de reserva.
  const usdt = a?.price ?? q?.USDT?.bid ?? null
  const premium = usdt && usd ? (usdt / usd - 1) * 100 : null

  return (
    <>
      <div className="row between wrap" style={{ gap: 8, marginBottom: 12 }}>
        <div className="row gap-8 wrap"><Seg value={side} onChange={setSide} options={[{ value: 'buy', label: 'Quero comprar' }, { value: 'sell', label: 'Quero vender' }]} /><ViewSwitch value={view} onChange={setView} /></div>
        <span className="tiny faint">{side === 'buy' ? 'Índice alto = USDT abaixo da média, melhor para quem converte reais em USDT.' : 'Índice alto = USDT esticado, melhor para quem converte USDT em reais.'}</span>
      </div>
      {view === 'blocks' ? (panel.isLoading ? <Skel h={300} /> : (
        <ClassicBlocks rows={(panel.data ?? []).map((r) => ({
          id: r.asset.symbol, title: r.asset.name, sub: r.asset.ticker, onOpen: () => { try { sessionStorage.setItem('treend-v2-asset', JSON.stringify(r.asset)) } catch { /* ignore */ } nav(`/mercado?c=crypto&s=${encodeURIComponent(r.asset.symbol)}`) },
          right: <div style={{ textAlign: 'right' }}><b className="mono">R$ {r.price == null ? '—' : num(r.price, r.price > 100 ? 2 : 4)}</b>{r.change != null && <div><Delta v={r.change} /></div>}</div>,
          scores: r.frames.map((f) => ix(f.index)),
        }))} />
      )) : <>
      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 16 }}>
        <div className="card pad"><div className="tiny faint">USDT/BRL{a?.change != null && <> · <Delta v={a.change} /></>}</div><div className="mono" style={{ fontSize: 26, fontWeight: 650 }}>{usdt ? `R$ ${num(usdt, 4)}` : '—'}</div></div>
        <div className="card pad"><div className="tiny faint">Dólar comercial</div><div className="mono" style={{ fontSize: 26, fontWeight: 650 }}>{usd ? `R$ ${num(usd, 4)}` : '—'}</div></div>
        <div className="card pad"><div className="tiny faint">Prêmio do USDT sobre o comercial<Hint text="Quanto o USDT está acima (ou abaixo) do dólar comercial agora. A taxa da sua plataforma de conversão vem por cima disso." /></div><div className="mono" style={{ fontSize: 26, fontWeight: 650, color: premium == null ? undefined : premium > 0.5 ? 'var(--down)' : 'var(--up)' }}>{premium == null ? '—' : `${premium >= 0 ? '+' : ''}${num(premium, 2)}%`}</div></div>
      </div>

      <div className="row between wrap" style={{ gap: 8, marginBottom: 10 }}>
        <h3 style={{ margin: 0 }}>Índice Treend do USDT/BRL<Hint text={side === 'buy' ? 'Índice alto = USDT abaixo da média naquela frequência (mais barato para quem vai comprar USDT com reais).' : 'Índice alto = USDT acima da média naquela frequência (melhor para quem vai vender USDT por reais).'} /></h3>
        {a && <span className="tiny faint">Atualizado há {timeAgo(new Date(dataUpdatedAt).toISOString())}</span>}
      </div>
      {isLoading ? <Skel h={170} /> : error || !a ? (
        <div className="card pad">Não foi possível carregar o USDT/BRL agora. <button className="btn sm" onClick={() => refetch()}>Tentar de novo</button></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 20 }}>
          {a.frames.map((f) => {
            const v = ix(f.index), z = zoneFor(v)
            return (
              <div key={f.key} className="card pad" style={{ textAlign: 'center' }}>
                <div className="small" style={{ fontWeight: 600 }}>{f.label}</div>
                <Gauge value={v ?? 0} color={z.c} size={120} />
                <div className="tiny" style={{ color: z.c, fontWeight: 600 }}>{z.label}</div>
              </div>
            )
          })}
        </div>
      )}

      </>}
      <Simulation usdt={usdt} usd={usd} />
      <p className="tiny faint" style={{ marginTop: 14 }}>Conteúdo informativo: o índice não é recomendação de compra ou venda. A decisão de quando converter é sua.</p>
    </>
  )
}

/** Quanto custa a conversão sobre o dólar comercial, e quanto muda se a taxa melhorar. */
function Simulation({ usdt, usd }: { usdt: number | null; usd: number | null }) {
  const [brl, setBrl] = useState(100_000)
  const [rate, setRate] = useState('')
  const paid = Number(rate.replace(',', '.')) || usdt || 0
  const got = paid ? brl / paid : 0
  const atUsd = usd ? brl / usd : 0
  const cost = usd && paid ? (paid / usd - 1) * 100 : null
  return (
    <div className="card pad">
      <h3 style={{ marginTop: 0 }}>Simule sua conversão</h3>
      <div className="row wrap" style={{ gap: 12, marginBottom: 12 }}>
        <label className="small">Valor em reais<br /><input className="input" type="number" min={0} value={brl} onChange={(e) => setBrl(Math.max(0, +e.target.value))} /></label>
        <label className="small">Taxa da sua plataforma (R$ por USDT)<br /><input className="input" inputMode="decimal" placeholder={usdt ? num(usdt, 4) : 'ex.: 5,83'} value={rate} onChange={(e) => setRate(e.target.value)} /></label>
      </div>
      <div className="small" style={{ display: 'grid', gap: 6 }}>
        <span>Você recebe: <b className="mono">{got ? `${num(got, 2)} USDT` : '—'}</b></span>
        <span>No dólar comercial seriam: <b className="mono">{atUsd ? `US$ ${num(atUsd, 2)}` : '—'}</b></span>
        <span>Custo sobre o comercial: <b className="mono">{cost == null ? '—' : `${num(cost, 2)}% (${money(brl - got * (usd ?? 0))})`}</b></span>
      </div>
    </div>
  )
}
