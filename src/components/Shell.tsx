import { addHistory } from '../lib/assetHistory'
import LangPicker from './LangPicker'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, Bell, CornerDownLeft, Menu, Moon, PanelLeft, Search, Sun, LogOut, Coins, ShieldAlert, Banknote } from 'lucide-react'
import { ALL, BUSINESS_GROUP, CLASSIC, COFFEE_ALL, COFFEE_NAV, NAV, marketNav, STEEL_ALL, STEEL_NAV, USDT_ALL, USDT_NAV, itemDesc, itemLabel } from './nav'
import ModesMenu from './ModesMenu'
import { coffeeRedirect, isCoffee, isSteel, isUsdt, marketKey, useCoffee, useMarket, useSteel, useUsdt } from '../lib/coffeeMode'
import { TreendLogo, Toaster, toast } from './ui'
import { ALERT_FRAMES, alertLabel, checkAlerts } from '../lib/assetAlerts'
import Ticker from './Ticker'
import { useAuth } from '../lib/auth'
import { CLASSIC_URL } from '../lib/supabase'
import { useQuotes } from '../lib/rates'
import { useQuery } from '@tanstack/react-query'
import { searchAssets, clsOf, type Asset } from '../lib/market'
import { navKey, useSidebarVisibility } from '../lib/sidebar'
import { useRoles } from '../lib/roles'
import { isBusiness, loginPath, useBusiness } from '../lib/businessMode'
import { applyFxMode, isFxMode, useFxMode } from '../lib/fxMode'
import FxModeIntro, { fxIntroSeen } from './FxModeIntro'

const getTheme = () => {
  try {
    return localStorage.getItem('treend-v2-theme') === 'dark' ? 'dark' : 'blue'
  } catch {
    return 'blue'
  }
}

export default function Shell() {
  const [theme, setTheme] = useState(getTheme)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [palette, setPalette] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()
  const { session, signOut } = useAuth()
  const { isAdmin } = useRoles()
  const { data: menu } = useSidebarVisibility()
  const [coffee] = useCoffee()
  const [steel] = useSteel()
  const [usdt] = useUsdt()
  const [mkt] = useMarket()
  const business = useBusiness()
  const modeGroups = mkt ? marketNav(mkt) : coffee ? COFFEE_NAV : steel ? STEEL_NAV : usdt ? USDT_NAV : NAV
  const groups = business ? [BUSINESS_GROUP, ...modeGroups] : modeGroups
  const redirect = coffee || steel || mkt ? coffeeRedirect(loc.pathname, loc.search) : null
  const [fxOnly, setFxOnly] = useFxMode()
  // Primeiro acesso depois do login: popup explicando o modo câmbio, com a chavinha.
  const [fxIntro, setFxIntro] = useState(() => !fxIntroSeen())
  // Admin-only items follow roles; any other item can be hidden from Admin → Menu lateral (Admin itself is never hidden).
  // No modo câmbio, as telas que só existem para outras classes de ativo saem do menu.
  const visible = (i: { to: string; adminOnly?: boolean; fxHide?: boolean }) =>
    i.adminOnly ? isAdmin : !(fxOnly && i.fxHide) && menu?.[navKey(i.to)] !== false

  useEffect(() => applyFxMode(fxOnly), [fxOnly])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('treend-v2-theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  useEffect(() => setMobileOpen(false), [loc.pathname])

  // Asset radar: check every alert every 2 minutes while the app is open.
  useEffect(() => {
    let alive = true
    const run = async () => {
      try {
        const fired = await checkAlerts()
        if (!alive) return
        for (const { alert, index } of fired) {
          addHistory({ cls: alert.cls, symbol: alert.symbol, ticker: alert.ticker, name: alert.name, logo: alert.logo, currency: '', price: null, frames: [{ key: alert.frame, index }], source: 'radar', note: `Radar ${alertLabel(alert)}` })
          const label = ALERT_FRAMES.find((f) => f.key === alert.frame)?.label ?? alert.frame
          const msg = `${alert.ticker} · ${label}: índice ${Math.round(index)} atingiu sua meta de ${Math.abs(alert.target)} (${alert.target < 0 ? 'Quero vender' : 'Quero comprar'})`
          toast(`🔔 ${msg}`)
          if (alert.notify && 'Notification' in window && Notification.permission === 'granted') new Notification('Radar Treend', { body: msg, icon: '/favicon.ico' })
        }
      } catch { /* try again next cycle */ }
    }
    run()
    const t = setInterval(run, 2 * 60_000)
    return () => { alive = false; clearInterval(t) }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((p) => !p)
        return
      }
      if (mod && /^[1-9]$/.test(e.key)) {
        const item = (marketKey() ? marketNav(marketKey()!).flatMap((g) => g.items) : isCoffee() ? COFFEE_ALL : isSteel() ? STEEL_ALL : isUsdt() ? USDT_ALL : ALL).find((i) => i.kbd === e.key && !(isFxMode() && i.fxHide))
        if (item) {
          e.preventDefault()
          nav(item.to)
        }
      }
      // ⌘/Ctrl + A toggles blue/dark — except while typing, where it keeps selecting text.
      if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a') {
        const t = e.target as HTMLElement | null
        const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
        if (!typing) {
          e.preventDefault()
          setTheme((th) => (th === 'dark' ? 'blue' : 'dark'))
          return
        }
      }
      if (mod && e.key === '.') {
        e.preventDefault()
        setCollapsed((c) => !c)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nav])

  const current = groups.flatMap((g) => g.items).find((i) => (i.to === '/' ? loc.pathname === '/' : loc.pathname === i.to || loc.pathname.startsWith(i.to + '/')))
  const group = groups.find((g) => g.items.includes(current!))?.group
  const [folded, setFolded] = useState<Record<string, boolean>>(() => { try { return JSON.parse(localStorage.getItem('treend-v2-nav-folded') || '{}') } catch { return {} } })
  const toggleFold = (g: string) => setFolded((f) => { const n = { ...f, [g]: !f[g] }; try { localStorage.setItem('treend-v2-nav-folded', JSON.stringify(n)) } catch { /* ignore */ } return n })
  const email = session?.user.email ?? ''
  const name = (session?.user.user_metadata?.full_name as string) || (session ? email.split('@')[0] : 'Usuário')

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <TreendLogo size={30} />
        </div>
        <div style={{ overflowY: 'auto', flex: 1, marginRight: -6, paddingRight: 6 }}>
          {groups.filter((g) => g.items.some(visible)).map((g) => (
            <div key={g.group}>
              <button type="button" className={`nav-label nav-fold ${folded[g.group] ? 'is-folded' : ''}`} onClick={() => toggleFold(g.group)} aria-expanded={!folded[g.group]}>
                <span>{g.group}</span><ChevronDown className="nav-chev" />
              </button>
              {g.items.filter(visible).filter((i) => !folded[g.group] || collapsed || i === current).map((i) => (
                <NavLink key={i.to} to={i.to} end={i.to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={itemLabel(i, fxOnly)}>
                  <i.icon />
                  <span className="nav-text">{itemLabel(i, fxOnly)}</span>
                  {i.kbd && <span className="kbd hide-m">⌘{i.kbd}</span>}
                </NavLink>
              ))}
            </div>
          ))}
          <button type="button" className={`nav-label nav-fold ${folded['App clássico'] ? 'is-folded' : ''}`} onClick={() => toggleFold('App clássico')} aria-expanded={!folded['App clássico']}>
            <span>App clássico</span><ChevronDown className="nav-chev" />
          </button>
          {CLASSIC.slice(0, folded['App clássico'] && !collapsed ? 0 : 4).map((i) => (
            <a key={i.to} href={CLASSIC_URL + i.classic} target="_blank" rel="noreferrer" className="nav-item" title={i.label}>
              <i.icon />
              <span className="nav-text">{i.label}</span>
              <ArrowUpRight className="kbd" style={{ border: 0, width: 13, height: 13, background: 'none' }} />
            </a>
          ))}
        </div>
        <div className="side-foot">
          <ModesMenu />
          <button className="nav-item" style={{ border: 0, background: 'none', width: '100%' }} onClick={() => setTheme(theme === 'dark' ? 'blue' : 'dark')} title="Alternar entre modo blue e modo escuro">
            {theme === 'dark' ? <Sun /> : <Moon />}
            <span className="nav-text">{theme === 'dark' ? 'Modo blue' : 'Modo escuro'}</span>
            <span className="kbd hide-m" style={{ display: 'inline-block', marginLeft: 'auto' }}>⌘A</span>
          </button>
          <div className="user-chip">
            <div className="avatar">{name.slice(0, 1).toUpperCase()}</div>
            <NavLink to="/conta" className="side-foot-text" style={{ minWidth: 0, flex: 1 }} title="Minha conta">
              <div style={{ fontWeight: 550, fontSize: 13 }}>{name}</div>
              <div className="tiny faint" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {email}
              </div>
            </NavLink>
            <button className="icon-btn side-foot-text" title="Sair" onClick={() => signOut().then(() => nav(loginPath()))}>
              <LogOut />
            </button>
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn show-m" onClick={() => setMobileOpen(true)} aria-label="Menu">
            <Menu />
          </button>
          <button className="icon-btn hide-m" onClick={() => setCollapsed(!collapsed)} title="Recolher (⌘.)">
            <PanelLeft />
          </button>
          <div className="crumbs hide-m">
            {group && <span>{group}</span>}
            {group && <span>/</span>}
            <b>{current ? itemLabel(current, fxOnly) : 'Treend'}</b>
          </div>
          {fxOnly && (
            <button className="fx-badge hide-m" onClick={() => setFxOnly(false)} title="Desligar o modo câmbio e voltar a todos os mercados">
              <Banknote size={13} /> Modo câmbio
            </button>
          )}
          <button className="search-trigger" onClick={() => setPalette(true)}>
            <Search size={15} />
            <span>{fxOnly ? 'Buscar telas, moedas…' : 'Buscar telas, moedas, ações…'}</span>
            <span className="kbd">⌘K</span>
          </button>
          <span className="live hide-m">
            <i /> Ao vivo
          </span>
          <LangPicker />
          <button className="icon-btn" title="Notificações">
            <Bell />
            <span className="dot-badge" />
          </button>
        </header>
        <Ticker />
        <main>
          {redirect ? <Navigate to={redirect} replace /> : <Outlet />}
          <footer className="disclaimer"><ShieldAlert size={14} /><span><b>Aviso:</b> a Treend não faz recomendação de investimento. As informações e índices exibidos são estatísticos e indicativos, com finalidade educacional e de apoio à decisão; não constituem oferta, solicitação ou recomendação de compra ou venda de qualquer ativo. Rentabilidade passada não garante resultados futuros. A decisão final é de total responsabilidade do usuário.</span></footer>
        </main>
      </div>
      {mobileOpen && <div className="overlay" style={{ zIndex: 19, paddingTop: 0 }} onClick={() => setMobileOpen(false)} />}
      {palette && <Palette onClose={() => setPalette(false)} isAdmin={isAdmin} fxOnly={fxOnly} />}
      {fxIntro && <FxModeIntro onClose={() => setFxIntro(false)} />}
      <Toaster />
    </div>
  )
}

/** Asset logo in the global search dropdown, with the ticker initials as fallback. */
function PaletteLogo({ logo, ticker }: { logo: string | null; ticker: string }) {
  const [err, setErr] = useState(false)
  return (
    <span className="asset-logo" style={{ width: 22, height: 22, flex: 'none' }}>
      {logo && !err ? <img src={logo} alt="" onError={() => setErr(true)} /> : <b style={{ fontSize: 8 }}>{ticker.slice(0, 2)}</b>}
    </span>
  )
}

function Palette({ onClose, isAdmin, fxOnly }: { onClose: () => void; isAdmin: boolean; fxOnly: boolean }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const nav = useNavigate()
  const { data: quotes } = useQuotes()
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [])
  const [debounced, setDebounced] = useState('')
  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 200); return () => clearTimeout(t) }, [q])
  // Ativos de qualquer classe (nome ou ticker: "goog" → Alphabet, "tsla" → Tesla); no modo câmbio, só moedas.
  const { data: assets = [] } = useQuery({
    queryKey: ['palette-assets', fxOnly, debounced],
    enabled: debounced.length > 0,
    staleTime: 60_000,
    queryFn: ({ signal }) => searchAssets(debounced, signal, fxOnly ? 'fx' : undefined),
  })


  const openAssetFromPalette = (a: Asset) => {
    const k = clsOf(a)
    try { sessionStorage.setItem('treend-v2-asset', JSON.stringify(a)) } catch { /* ignore */ }
    nav(`/mercado?c=${k}&s=${encodeURIComponent(a.symbol)}`)
  }

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    const screens = [...(isBusiness() ? BUSINESS_GROUP.items : []), ...(marketKey() ? marketNav(marketKey()!).flatMap((g) => g.items) : isCoffee() ? COFFEE_ALL : isSteel() ? STEEL_ALL : ALL)].filter((i) => (!i.adminOnly || isAdmin) && !(fxOnly && i.fxHide))
      .map((i) => ({ i, label: itemLabel(i, fxOnly), desc: itemDesc(i, fxOnly) }))
      .filter(({ label, desc }) => !s || label.toLowerCase().includes(s) || desc.toLowerCase().includes(s))
      .map(({ i, label, desc }) => ({
        group: 'Telas', key: i.to, label, sub: desc, icon: i.icon, run: () => nav(i.to), hint: i.kbd ? `⌘${i.kbd}` : '',
      }))
    const ccy = Object.values(quotes ?? {})
      .filter((x) => s && (x.short.toLowerCase().includes(s) || x.code.toLowerCase().includes(s) || x.name.toLowerCase().includes(s)))
      .map((x) => ({ group: 'Cotações', key: x.code, label: `${x.flag}  ${x.short}`, sub: `${x.prefix} ${x.bid.toFixed(4)} · ${x.pctChange.toFixed(2)}%`, icon: Coins, run: () => nav(`/?ccy=${x.code}`), hint: '' }))
    const classic = CLASSIC.filter((i) => !s || i.label.toLowerCase().includes(s)).map((i) => ({
      group: 'App clássico', key: i.to, label: i.label, sub: i.desc, icon: i.icon, run: () => window.open(CLASSIC_URL + i.classic, '_blank'), hint: '↗',
    }))
    const ativos = (s ? assets : []).map((a) => ({
      group: 'Ativos', key: a.symbol, label: a.ticker, sub: `${a.name}${a.sub ? ` · ${a.sub}` : ''}`, icon: Coins, logo: a.logo ?? null, ticker: a.ticker,
      run: () => openAssetFromPalette(a), hint: '',
    }))
    return [...ativos, ...ccy, ...screens, ...classic]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, quotes, nav, isAdmin, fxOnly, assets])

  useEffect(() => setIdx(0), [q])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(results.length - 1, i + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)) }
    if (e.key === 'Enter' && results[idx]) { results[idx].run(); onClose() }
    if (e.key === 'Escape') onClose()
  }

  let lastGroup = ''
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className="palette" onMouseDown={(e) => e.stopPropagation()} style={{ position: 'relative' }}>
        <Search className="s-ico" size={18} />
        <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Para onde vamos? Tente “dólar”, “tsla”, “Petrobras”, “radar”…" />
        <div className="results">
          {results.length === 0 && <div className="empty">Nada encontrado para “{q}”.</div>}
          {results.map((r, i) => {
            const head = r.group !== lastGroup ? <div className="grp">{r.group}</div> : null
            lastGroup = r.group
            return (
              <div key={r.group + r.key}>
                {head}
                <div className={`opt ${i === idx ? 'on' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => { r.run(); onClose() }}>
                  {(r as unknown as { ticker?: string }).ticker
                    ? <PaletteLogo logo={(r as unknown as { logo?: string | null }).logo ?? null} ticker={(r as unknown as { ticker: string }).ticker!} />
                    : <r.icon />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 520 }}>{r.label}</div>
                    <div className="tiny faint">{r.sub}</div>
                  </div>
                  {i === idx ? <CornerDownLeft size={14} className="faint" /> : r.hint && <span className="kbd">{r.hint}</span>}
                </div>
              </div>
            )
          })}
        </div>
        <div className="row tiny faint" style={{ padding: '10px 16px', borderTop: '1px solid var(--line)', gap: 16 }}>
          <span><span className="kbd">↑↓</span> navegar</span>
          <span><span className="kbd">↵</span> abrir</span>
          <span><span className="kbd">esc</span> fechar</span>
        </div>
      </div>
    </div>
  )
}
