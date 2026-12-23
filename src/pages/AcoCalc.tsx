import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calculator, Factory } from 'lucide-react'
import { useQuotes } from '../lib/rates'
import { num } from '../lib/format'
import { Hint, PageHeader, Skel } from '../components/ui'
import Gate from '../components/Gate'
import { CcyPicker, useDisplayCcy } from '../lib/displayCcy'
import WindowProjection, { useSymbolWindows } from '../components/WindowProjection'
import Select from '../components/Select'
import NumInput from '../components/NumInput'

/* Calculadora do aço: custo, receita e margem por tonelada para quem exporta (vende) ou importa (compra)
 * minério, aço e metais. Preço de bolsa ao vivo, prêmio/desconto, câmbio, custos logísticos e tributos,
 * cenários de preço × câmbio e tamanho do hedge em contratos. */

type Side = 'exp' | 'imp'
// Referências de bolsa: fator para US$ por tonelada métrica e toneladas por contrato.
const PRODUCTS = [
  { k: 'FEF', s: 'SGX:FEF1!', label: 'Minério de ferro 62% (SGX)', unit: 'US$/t', toT: 1, tPer: 100 },
  { k: 'HRC', s: 'COMEX:HRC1!', label: 'Aço bobina a quente HRC (COMEX)', unit: 'US$/short ton', toT: 1.10231, tPer: 20 / 1.10231 },
  { k: 'SC', s: 'LME:SC1!', label: 'Sucata de aço (LME)', unit: 'US$/t', toT: 1, tPer: 10 },
  { k: 'HG', s: 'COMEX:HG1!', label: 'Cobre (COMEX)', unit: 'US$/lb', toT: 2204.62, tPer: 25000 / 2204.62 },
  { k: 'ALI', s: 'COMEX:ALI1!', label: 'Alumínio (COMEX)', unit: 'US$/t', toT: 1, tPer: 25 },
] as const
async function prices(): Promise<Record<string, number>> {
  const r = await fetch('https://scanner.tradingview.com/global/scan', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ symbols: { tickers: PRODUCTS.map((p) => p.s) }, columns: ['close'] }) })
  const j: { data: { s: string; d: (number | null)[] }[] } = await r.json()
  return Object.fromEntries(j.data.filter((x) => x.d[0] != null).map((x) => [x.s, x.d[0] as number]))
}

const usd = (v: number | null, d = 2) => (v == null || !Number.isFinite(v) ? '—' : `US$ ${num(v, d)}`)

export default function AcoCalc() {
  return (
    <div className="page">
      <PageHeader eyebrow={<><Factory size={13} /> Modo aço</>} title="Calculadora do aço," accent="tonelada a tonelada." sub="Custos, receita e margem por tonelada de minério, aço e metais para exportador e importador, com preço de bolsa e câmbio ao vivo." />
      <Gate what="a calculadora do aço"><Calc /></Gate>
    </div>
  )
}

function N({ label, value, set, suffix, step = 0.01, hint, digits = 2 }: { label: string; value: number; set: (v: number) => void; suffix: string; step?: number; hint?: string; digits?: number }) {
  const shown = Number.isFinite(value) ? Math.round(value * 10 ** digits) / 10 ** digits : 0
  return (
    <div className="field cc-field">
      <label>{label}{hint && <Hint text={hint} />}</label>
      <div className="cc-input"><NumInput className="input mono" step={step} value={shown} onChange={set} /><span>{suffix}</span></div>
    </div>
  )
}

function Pick<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return <div className="cc-pick">{options.map((o) => <button key={o.value} type="button" className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>{o.label}</button>)}</div>
}

function Calc() {
  const { fmt: brl } = useDisplayCcy()
  const { data, isLoading } = useQuery({ queryKey: ['steel-prices'], queryFn: prices, staleTime: 60_000 })
  const { data: quotes } = useQuotes()
  const liveFx = quotes?.USD?.bid ?? null
  const avail = PRODUCTS.filter((p) => data?.[p.s] != null)

  const [side, setSide] = useState<Side>('exp')
  const [root, setRoot] = useState('FEF')
  const [bags, setBags] = useState(500)
  const [fxIn, setFxIn] = useState<number | null>(null)
  const [priceIn, setPriceIn] = useState<number | null>(null) // US$/t override
  const [basis, setBasis] = useState(0) // US$/t sobre a bolsa
  // Exportador
  const [prod, setProd] = useState(3200) // custo de produção/compra R$/t
  const [inland, setInland] = useState(120) // frete até o porto R$/t
  const [prep, setPrep] = useState(45) // corte, embalagem, inspeção R$/t
  const [port, setPort] = useState(70) // despacho, porto, certificados R$/t
  const [finPct, setFinPct] = useState(1.0) // custo financeiro / ACC %
  // Importador
  const [freight, setFreight] = useState(35) // frete internacional US$/t
  const [insPct, setInsPct] = useState(0.3) // seguro % do FOB
  const [iiPct, setIiPct] = useState(12) // imposto de importação %
  const [pisCofPct, setPisCofPct] = useState(11.75)
  const [icmsPct, setIcmsPct] = useState(18)
  const [nat, setNat] = useState(180) // desembaraço, AFRMM, armazenagem, frete até a fábrica R$/t
  const [sellBrl, setSellBrl] = useState(5200) // preço de revenda/valor interno R$/t

  const c = avail.find((x) => x.k === root) ?? avail[0]
  const pw = useSymbolWindows(c?.s, c?.s)
  const fx = fxIn ?? liveFx ?? 0
  const exch = c && data ? data[c.s] * c.toT : null
  const px = priceIn ?? (exch != null ? exch + basis : null) // US$/t FOB

  const r = useMemo(() => {
    if (px == null || !fx) return null
    if (side === 'exp') {
      const grossBrl = px * fx
      const fin = grossBrl * (finPct / 100)
      const cost = prod + inland + prep + port + fin
      const net = grossBrl - cost
      return { kind: 'exp' as const, grossBrl, fin, cost, net, margin: grossBrl ? (net / grossBrl) * 100 : 0, breakevenUsd: cost / fx / (1 - finPct / 100) }
    }
    const fob = px
    const cif = fob + freight + fob * (insPct / 100) // US$/t
    const cifBrl = cif * fx
    const ii = cifBrl * (iiPct / 100)
    const pisCof = cifBrl * (pisCofPct / 100)
    const base = cifBrl + ii + pisCof
    const icms = (base / (1 - icmsPct / 100)) * (icmsPct / 100) // ICMS por dentro
    const landed = cifBrl + ii + pisCof + icms + nat
    const net = sellBrl - landed
    return { kind: 'imp' as const, fob, cif, cifBrl, ii, pisCof, icms, landed, net, margin: sellBrl ? (net / sellBrl) * 100 : 0 }
  }, [px, fx, side, prod, inland, prep, port, finPct, freight, insPct, iiPct, pisCofPct, icmsPct, nat, sellBrl])

  // Resultado total em R$ para um preço (US$/t) e câmbio dados.
  const totalAt = (p: number, f: number) => {
    if (side === 'exp') { const g = p * f; return (g - (prod + inland + prep + port + g * finPct / 100)) * bags }
    const cif = p + freight + p * insPct / 100, cb = cif * f, ii = cb * iiPct / 100, pc = cb * pisCofPct / 100
    const icms = ((cb + ii + pc) / (1 - icmsPct / 100)) * (icmsPct / 100)
    return (sellBrl - (cb + ii + pc + icms + nat)) * bags
  }
  const contracts = c ? bags / c.tPer : null

  if (isLoading) return <Skel h={420} />

  const projVol = ((side === 'exp' ? r?.grossBrl : r?.landed) ?? 0) * bags
  return (
    <>
    <CcyPicker />
    <div className="cc-layout">
      <div className="card">
        <div className="card-b stack gap-16">
          <div className="field">
            <label>Você é</label>
            <Pick value={side} onChange={setSide} options={[{ value: 'exp', label: 'Exportador · vendo' }, { value: 'imp', label: 'Importador · compro' }]} />
          </div>
          <div className="field">
            <label>Referência de bolsa<Hint text="Contrato contínuo usado como preço base, convertido para US$ por tonelada métrica." /></label>
            <Select value={root} onChange={(v) => { setRoot(v); setPriceIn(null) }} options={avail.map((x) => ({ value: x.k, label: x.label }))} />
            {c && data && <div className="tiny faint">Bolsa agora: {num(data[c.s], 2)} {c.unit} = {usd(exch)} por tonelada</div>}
          </div>
          <div className="cc-grid"><N label="Quantidade" value={bags} set={setBags} suffix="t" step={1} digits={0} />
          <N label="Diferencial sobre a bolsa (basis)" value={basis} set={(v) => { setBasis(v); setPriceIn(null) }} suffix="US$/t" hint="Prêmio (+) ou desconto (−) do seu produto em relação à bolsa: teor, especificação, laminação, frete e origem." />
          <N label="Preço negociado (FOB)" value={px ?? 0} set={setPriceIn} suffix="US$/t" hint="Calculado pela bolsa + diferencial. Digite para fixar outro preço." />
          <N label="Câmbio (USD/BRL)" value={fx} set={setFxIn} suffix="R$/US$" step={0.0001} digits={4} hint="Dólar comercial ao vivo. Digite para simular a taxa travada no seu contrato de câmbio." /></div>

          {side === 'exp' ? <>
            <div className="cc-sec">Custos por tonelada</div><div className="cc-grid">
            <N label="Custo de produção ou compra" value={prod} set={setProd} suffix="R$/t" />
            <N label="Frete até o porto" value={inland} set={setInland} suffix="R$/t" />
            <N label="Corte, embalagem e inspeção" value={prep} set={setPrep} suffix="R$/t" />
            <N label="Despacho, porto e certificados" value={port} set={setPort} suffix="R$/t" />
            <N label="Custo financeiro (ACC/ACE)" value={finPct} set={setFinPct} suffix="%" hint="Custo do adiantamento de câmbio ou deságio sobre a receita." /></div>
          </> : <>
            <div className="cc-sec">Custos de importação</div><div className="cc-grid">
            <N label="Frete internacional" value={freight} set={setFreight} suffix="US$/t" />
            <N label="Seguro" value={insPct} set={setInsPct} suffix="% FOB" />
            <N label="Imposto de importação (II)" value={iiPct} set={setIiPct} suffix="%" hint="Aço e metais: alíquotas variam por NCM, cotas e medidas antidumping. Confira a TEC vigente." />
            <N label="PIS + Cofins importação" value={pisCofPct} set={setPisCofPct} suffix="%" />
            <N label="ICMS" value={icmsPct} set={setIcmsPct} suffix="%" hint="Calculado por dentro. Alíquota varia por estado e regime." />
            <N label="Desembaraço, AFRMM, armazenagem e frete" value={nat} set={setNat} suffix="R$/t" />
            <N label="Valor de revenda ou custo-alvo no Brasil" value={sellBrl} set={setSellBrl} suffix="R$/t" /></div>
          </>}
        </div>
      </div>

      <div className="stack gap-16">
        {!r ? <div className="card pad small faint">Aguardando preço e câmbio.</div> : <>
          <div className="card pad">
            <div className="row gap-8" style={{ alignItems: 'center', marginBottom: 12 }}><Calculator size={16} /><b>{side === 'exp' ? 'Resultado da exportação' : 'Custo de importação (landed cost)'}</b></div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12 }}>
              {(side === 'exp' && r.kind === 'exp' ? [
                ['Receita por tonelada', brl(r.grossBrl), usd(px)],
                ['Custo total por tonelada', brl(r.cost), `custo financeiro ${brl(r.fin)}`],
                ['Resultado por tonelada', brl(r.net), `${num(r.margin, 1)}% de margem`],
                ['Resultado total', brl(r.net * bags, 0), `${num(bags, 0)} t`],
                ['Preço de equilíbrio', usd(r.breakevenUsd), 'FOB por tonelada para empatar'],
                ['Receita total', brl(r.grossBrl * bags, 0), usd((px ?? 0) * bags, 0)],
              ] : r.kind === 'imp' ? [
                ['CIF por tonelada', usd(r.cif), brl(r.cifBrl)],
                ['Tributos por tonelada', brl(r.ii + r.pisCof + r.icms), `II ${brl(r.ii)} · PIS/Cofins ${brl(r.pisCof)} · ICMS ${brl(r.icms)}`],
                ['Custo final por tonelada', brl(r.landed), usd(r.landed / fx)],
                ['Custo total', brl(r.landed * bags, 0), `${num(bags, 0)} t`],
                ['Resultado por tonelada', brl(r.net), `${num(r.margin, 1)}% sobre a revenda`],
                ['Resultado total', brl(r.net * bags, 0), 'revenda − custo final'],
              ] : []).map(([t, v, s]) => (
                <div key={t} style={{ padding: 12, borderRadius: 12, background: 'var(--surface-2)' }}>
                  <div className="tiny faint">{t}</div>
                  <b className="mono" style={{ fontSize: 18, color: t.startsWith('Resultado') ? (r.net >= 0 ? 'var(--up)' : 'var(--down)') : undefined }}>{v}</b>
                  <div className="tiny faint">{s}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card pad">
            <b>Cenários: preço × câmbio</b><Hint text="Resultado total em R$ se o preço da tonelada e o dólar mudarem a partir dos valores atuais." />
            <div style={{ overflowX: 'auto', marginTop: 10 }}>
              <table className="cafe-table">
                <thead><tr><th>Preço \ Dólar</th>{[-10, -5, 0, 5, 10].map((d) => <th key={d}>{d > 0 ? '+' : ''}{d}% · {num(fx * (1 + d / 100), 2)}</th>)}</tr></thead>
                <tbody>{[-20, -10, 0, 10, 20].map((dp) => (
                  <tr key={dp}><td><b>{dp > 0 ? '+' : ''}{dp}%</b> <span className="tiny faint">{usd((px ?? 0) * (1 + dp / 100), 0)}</span></td>
                    {[-10, -5, 0, 5, 10].map((df) => { const v = totalAt((px ?? 0) * (1 + dp / 100), fx * (1 + df / 100)); return <td key={df} className="mono" style={{ color: v >= 0 ? 'var(--up)' : 'var(--down)', fontWeight: dp === 0 && df === 0 ? 700 : 400 }}>{brl(v / 1000, 0)} mil</td> })}
                  </tr>))}</tbody>
              </table>
            </div>
          </div>

          <div className="card pad stack gap-8">
            <b>Proteção (hedge)</b>
            <div className="small">{num(bags, 0)} t equivalem a <b className="mono">{num(contracts ?? 0, 1)}</b> contratos de {c?.label}{c && <> ({num(c.tPer, 1)} t por contrato)</>}.</div>
            <div className="small muted">{side === 'exp' ? 'Exportador protege a queda de preço vendendo contratos (hedge de venda) e o dólar vendendo câmbio futuro ou fechando ACC.' : 'Importador protege a alta de preço comprando contratos (hedge de compra) e o dólar comprando câmbio futuro.'}</div>
            <div className="small muted">Variação de 1% no preço muda o resultado em <b className="mono">{brl(Math.abs(totalAt((px ?? 0) * 1.01, fx) - totalAt(px ?? 0, fx)), 0)}</b>; 1% no dólar, em <b className="mono">{brl(Math.abs(totalAt(px ?? 0, fx * 1.01) - totalAt(px ?? 0, fx)), 0)}</b>.</div>
            <div className="tiny faint">Simulação educativa. Tributos e custos variam por operação, estado e regime; confirme com seu despachante e contador.</div>
          </div>
        </>}
      </div>
    </div>
    <WindowProjection symbol={c?.s} sells={side === 'exp'} title={side === 'exp' ? 'receita da venda' : 'custo da compra'} rows={pw.rows} vol={Number.isFinite(projVol) ? projVol : 0} fmt={brl} loading={pw.loading} />
    </>
  )
}
