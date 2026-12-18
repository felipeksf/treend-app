import { isValidElement, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calculator, History as HistoryIcon } from 'lucide-react'
import { addSim } from '../lib/simHistory'
import { analyze } from '../lib/market'
import { useQuotes } from '../lib/rates'
import { num } from '../lib/format'
import { Hint, PageHeader, Seg, toast } from '../components/ui'
import { TopSliders } from '../components/Sliders'
import Gate from '../components/Gate'
import { autoComma, parseNum } from '../lib/parseNum'
import { CcyPicker, useDisplayCcy } from '../lib/displayCcy'
import { FREQUENCIES, pick, useHeatmap } from '../lib/heatmap'
import WindowProjection from '../components/WindowProjection'
import CalcProfile, { useSells } from '../components/CalcProfile'
import { useProfile } from '../lib/fxProfile'

/* Calculadora USDT: conversão, pagamento a fornecedor, banco × USDT, economia pelo timing,
 * ganho na venda e projeção anual para empresas. Os custos vêm do usuário, nada é estimado. */

type Tab = 'conv' | 'forn' | 'banco' | 'timing' | 'ganho' | 'anual'
const TABS: { value: Tab; label: string }[] = [{ value: 'conv', label: 'Conversão' }, { value: 'forn', label: 'Fornecedor' }, { value: 'banco', label: 'Banco × USDT' }, { value: 'timing', label: 'Timing' }, { value: 'ganho', label: 'Ganho' }, { value: 'anual', label: 'Empresa/ano' }]
const n = parseNum
const usd = (v: number) => `US$ ${num(v, 2)}`
const pct = (v: number) => `${num(v, 2)}%`

function F({ label, hint, value, set, suffix }: { label: string; hint?: string; value: string; set: (v: string) => void; suffix?: string }) {
  return (
    <div className="cc-field">
      <label>{label}{hint && <Hint text={hint} />}</label>
      <div className="cc-input"><input className="input" inputMode="decimal" value={value} onChange={(e) => set(autoComma(e.target.value))} />{suffix && <span>{suffix}</span>}</div>
    </div>
  )
}
function Out({ rows }: { rows: [string, ReactNode, boolean?][] }) {
  return (
    <div className="card pad" style={{ display: 'grid', gap: 10 }}>
      {rows.map(([l, v, strong]) => (
        <div key={l} className={`row between out-row${strong ? ' strong' : ''}`} style={{ gap: 12, fontSize: 14, alignItems: 'baseline' }}><span className={strong ? '' : 'muted'}>{l}</span><b className="mono" style={{ textAlign: 'right' }}>{v}</b></div>
      ))}
    </div>
  )
}

/** Lê os campos (F) e o resultado (Out) da aba aberta, para salvar a simulação no histórico. */
function collect(node: ReactNode, inputs: [string, string][] = [], results: [string, string][] = []) {
  const walk = (n: ReactNode) => {
    if (Array.isArray(n)) return n.forEach(walk)
    if (!isValidElement(n)) return
    const p = n.props as { label?: string; value?: string; suffix?: string; rows?: [string, ReactNode][]; children?: ReactNode }
    if (n.type === F) inputs.push([p.label!, `${p.value}${p.suffix ? ` ${p.suffix}` : ''}`])
    else if (n.type === Out) p.rows!.forEach(([l, v]) => results.push([l, typeof v === 'string' ? v : String(v)]))
    else walk(p.children)
  }
  walk(node)
  return { inputs, results }
}

export default function UsdtCalc() {
  return (
    <div className="page">
      <PageHeader eyebrow={<><Calculator size={13} /> Modo USDT</>} title="Calculadora USDT," accent="cada real na conta." sub="Conversão, pagamento a fornecedor no exterior, comparação com o banco, economia pelo momento da compra, ganho na venda e projeção para a sua empresa. Preencha com os custos da sua plataforma." />
      <TopSliders />
      <Gate what="a calculadora USDT"><Calc /></Gate>
    </div>
  )
}

function Calc() {
  const { data: q } = useQuotes()
  const { data: a } = useQuery({ queryKey: ['usdt-analysis'], queryFn: () => analyze({ symbol: 'BINANCE:USDTBRL', ticker: 'USDT/BRL', name: 'Tether em reais', logo: null, sub: 'Cripto', currency: 'BRL' }), staleTime: 60_000 })
  const live = a?.price ?? q?.USDT?.bid ?? 0
  const com = q?.USD?.bid ?? 0
  const d = (v: number) => (v ? num(v, 4) : '')
  const [tab, setTab] = useState<Tab>('conv')
  const D = useDisplayCcy(), brl = (v: number) => D.fmt(v), sym = D.code === 'USDT' ? 'USDT' : D.sym

  // campos compartilhados (começam na cotação do momento; o usuário pode trocar)
  const [rate, setRate] = useState(''); const [comm, setComm] = useState('')
  const R = n(rate) || live, C = n(comm) || com
  const [amount, setAmount] = useState('100.000'); const [fee, setFee] = useState('0'); const [net, setNet] = useState('1')
  const [invoice, setInvoice] = useState('50.000'); const [bankSpread, setBankSpread] = useState('3'); const [iof, setIof] = useState('0,38'); const [swift, setSwift] = useState('150')
  const [target, setTarget] = useState(''); const [buy, setBuy] = useState(''); const [sell, setSell] = useState(''); const [qty, setQty] = useState('10.000')
  const [ops, setOps] = useState('4'); const [save, setSave] = useState('0,8')

  const rateFields = <><F label="Taxa da sua plataforma" hint="Quanto você paga por 1 USDT, já com o spread." value={rate || d(live)} set={setRate} suffix="R$/USDT" /><F label="Dólar comercial" value={comm || d(com)} set={setComm} suffix="R$" /></>

  let body: ReactNode = null
  let vol = 0
  if (tab === 'conv') {
    const A = D.to(n(amount)); vol = A; const f = n(fee) / 100, got = R ? (A * (1 - f)) / R : 0, atC = C ? A / C : 0
    body = <><div className="cc-grid"><F label={`Valor em ${D.code === 'BRL' ? 'reais' : D.code}`} value={amount} set={setAmount} suffix={sym} />{rateFields}<F label="Tarifa da plataforma" value={fee} set={setFee} suffix="%" /></div>
      <Out rows={[['Você recebe', `${num(got, 2)} USDT`, true], ['No dólar comercial seriam', usd(atC)], ['Taxa efetiva', got ? `R$ ${num(A / got, 4)}` : '—'], ['Custo total sobre o comercial', atC && got ? `${pct((atC / got - 1) * 100)} · ${brl(A - got * C)}` : '—']]} /></>
  } else if (tab === 'forn') {
    const I = n(invoice), nf = n(net), f = n(fee) / 100, need = R ? ((I + nf) * R) / (1 - f) : 0
    vol = need
    body = <><div className="cc-grid"><F label="Valor da fatura do fornecedor" value={invoice} set={setInvoice} suffix="US$" />{rateFields}<F label="Tarifa da plataforma" value={fee} set={setFee} suffix="%" /><F label="Taxa da rede no envio" hint="Taxa cobrada para enviar o USDT (ex.: rede TRON ou Ethereum)." value={net} set={setNet} suffix="USDT" /></div>
      <Out rows={[['Reais necessários', brl(need), true], ['USDT a comprar', `${num(I + nf, 2)} USDT`], ['Custo do dólar efetivo', I ? `R$ ${num(need / I, 4)}` : '—'], ['Acima do comercial', C && I ? `${pct((need / I / C - 1) * 100)} · ${brl(need - I * C)}` : '—']]} /></>
  } else if (tab === 'banco') {
    const I = n(invoice), f = n(fee) / 100, nf = n(net)
    const viaUsdt = R ? ((I + nf) * R) / (1 - f) : 0
    const viaBank = C * (1 + n(bankSpread) / 100) * I * (1 + n(iof) / 100) + n(swift) * C
    const diff = viaBank - viaUsdt
    vol = viaUsdt
    body = <><div className="cc-grid"><F label="Valor a pagar no exterior" value={invoice} set={setInvoice} suffix="US$" />{rateFields}<F label="Tarifa da plataforma USDT" value={fee} set={setFee} suffix="%" /><F label="Taxa da rede" value={net} set={setNet} suffix="USDT" /><F label="Spread do banco" value={bankSpread} set={setBankSpread} suffix="%" /><F label="IOF do câmbio" value={iof} set={setIof} suffix="%" /><F label="Tarifa SWIFT do banco" value={swift} set={setSwift} suffix="US$" /></div>
      <Out rows={[['Pelo banco', brl(viaBank)], ['Via USDT', brl(viaUsdt)], [diff >= 0 ? 'Diferença a favor do USDT' : 'Diferença a favor do banco', `${brl(Math.abs(diff))} · ${viaBank ? pct((Math.abs(diff) / viaBank) * 100) : '—'}`, true]]} />
      <p className="tiny faint">Confira as regras e tributos que valem para a sua operação com seu contador. A Treend não faz recomendação.</p></>
  } else if (tab === 'timing') {
    const A = D.to(n(amount)); vol = A; const T = n(target) || R * 0.99
    const now = R ? A / R : 0, then = T ? A / T : 0
    body = <><div className="cc-grid"><F label={`Valor em ${D.code === 'BRL' ? 'reais' : D.code}`} value={amount} set={setAmount} suffix={sym} /><F label="Taxa agora" value={rate || d(live)} set={setRate} suffix="R$/USDT" /><F label="Taxa no melhor momento" hint="A taxa que você conseguiria comprando quando o índice Treend estiver alto." value={target || d(R * 0.99)} set={setTarget} suffix="R$/USDT" /></div>
      <Out rows={[['Comprando agora', `${num(now, 2)} USDT`], ['No melhor momento', `${num(then, 2)} USDT`], ['USDT a mais', `${num(then - now, 2)} USDT`], ['Economia', `${brl((then - now) * T)} · ${R ? pct((1 - T / R) * 100) : '—'}`, true]]} /></>
  } else if (tab === 'ganho') {
    const B = n(buy) || R, S = n(sell) || R, Q = n(qty), f = n(fee) / 100
    const cost = Q * B, rev = Q * S * (1 - f), g = rev - cost
    vol = cost
    body = <><div className="cc-grid"><F label="Quantidade de USDT" value={qty} set={setQty} suffix="USDT" /><F label="Preço de compra" value={buy || d(R)} set={setBuy} suffix="R$" /><F label="Preço de venda" value={sell || d(R)} set={setSell} suffix="R$" /><F label="Tarifa na venda" value={fee} set={setFee} suffix="%" /></div>
      <Out rows={[['Custo da compra', brl(cost)], ['Recebido na venda', brl(rev)], [g >= 0 ? 'Ganho' : 'Perda', `${brl(Math.abs(g))} · ${cost ? pct((g / cost) * 100) : '—'}`, true]]} />
      <p className="tiny faint">Ganhos com cripto podem ter imposto de renda. Confira com seu contador.</p></>
  } else {
    const A = D.to(n(amount)); vol = A * n(ops); const o = n(ops), s = n(save) / 100, m = A * o * s
    body = <><div className="cc-grid"><F label="Valor médio por operação" value={amount} set={setAmount} suffix={sym} /><F label="Operações por mês" value={ops} set={setOps} /><F label="Economia por operação" hint="Quanto você economiza por operação, comprando no momento certo ou trocando o banco pelo USDT. Use as outras abas para chegar nesse número." value={save} set={setSave} suffix="%" /></div>
      <Out rows={[['Volume por mês', brl(A * o)], ['Economia por mês', brl(m)], ['Economia por ano', brl(m * 12), true]]} /></>
  }

  return (
    <>
      <CalcProfile />
      <CcyPicker />
      <div className="usdt-tabs" style={{ overflowX: 'auto', marginBottom: 16 }}>
        <Seg value={tab} onChange={setTab} options={TABS} />
      </div>
      <div className="cc-layout usdt-calc">{body}</div>
      <Projection vol={vol} fmt={D.fmt} />
      <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
        <button className="btn primary" onClick={() => { const { inputs, results } = collect(body); addSim({ tool: 'Calculadora USDT', title: TABS.find((t) => t.value === tab)!.label, inputs, results }); toast('Simulação salva no histórico') }}><HistoryIcon size={15} /> Salvar no histórico</button>
      </div>
      <p className="tiny faint" style={{ marginTop: 14 }}>Conteúdo informativo e simulação. Não é recomendação de investimento.</p>
    </>
  )
}

/** Projeção ao vivo, como no CMP: o score atual de cada janela do USDT aplicado ao valor da aba aberta. */
function Projection({ vol, fmt }: { vol: number; fmt: (brl: number, d?: number) => string }) {
  const { data: heat, isLoading } = useHeatmap()
  const [profile] = useProfile()
  const sells = useSells()
  const rows = FREQUENCIES.map((f) => ({ key: f.key, label: f.label, score: pick(heat, profile, 'USDT', f.key)?.heat_x ?? null }))
  return <WindowProjection calibrated sells={sells} title={`USDT · ${sells ? 'venda' : 'compra'}`} rows={rows} vol={vol} fmt={fmt} loading={isLoading} />
}
