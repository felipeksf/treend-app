/* Builds the easyIndex content pages as static HTML into public/.
   Content lives in content/<lang>/<key>.md (Markdown body, no title line);
   metadata in content/pages.json. Also writes sitemap.xml and llms.txt.

   The pages are plain server HTML on purpose: AI crawlers do not run JavaScript,
   so nothing here depends on it. Run with: node scripts/build-pages.mjs */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(new URL(import.meta.url).pathname), '..')
const SITE = 'https://novo.treend.com.br'
const OFFER = `${SITE}/offer/`
const SAMEAS = ['https://www.instagram.com/treend.io/', 'https://www.tiktok.com/@treend.io']
const TODAY = '2026-11-05'

const cfg = JSON.parse(readFileSync(join(ROOT, 'content/pages.json'), 'utf8'))
const LANGS = ['pt', 'en', 'es']

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* Markdown subset used by these pages: ## headings, - and 1. lists,
   **bold**, [text](url), paragraphs, and bold-only lines (the FAQ questions). */
const inline = s =>
  esc(s)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) =>
      `<a href="${u}"${u.startsWith('http') && !u.startsWith(SITE) ? ' rel="nofollow noopener" target="_blank"' : ''}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')

function renderBody(md) {
  const out = []
  let list = null // 'ul' | 'ol'
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null } }
  for (const raw of md.split('\n')) {
    const line = raw.trim()
    if (!line) { closeList(); continue }
    let m
    if ((m = line.match(/^##\s+(.*)$/))) { closeList(); out.push(`<h2>${inline(m[1])}</h2>`); continue }
    if ((m = line.match(/^-\s+(.*)$/))) {
      if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul' }
      out.push(`<li>${inline(m[1])}</li>`); continue
    }
    if ((m = line.match(/^\d+\.\s+(.*)$/))) {
      if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol' }
      out.push(`<li>${inline(m[1])}</li>`); continue
    }
    closeList()
    // A line that is nothing but a link is the call to action.
    if ((m = line.match(/^\[([^\]]+)\]\(([^)]+)\)$/))) {
      out.push(`<p><a class="cta" href="${m[2]}">${esc(m[1])}</a></p>`); continue
    }
    out.push(`<p>${inline(line)}</p>`)
  }
  closeList()
  return out.join('\n')
}

/* The FAQ blocks are "**Question?**" followed by the answer on the next line. */
function extractFaq(md) {
  const lines = md.split('\n').map(l => l.trim())
  const faq = []
  for (let i = 0; i < lines.length; i++) {
    const q = lines[i].match(/^\*\*(.+\?)\*\*$/)
    if (q && lines[i + 1] && !lines[i + 1].startsWith('#') && !lines[i + 1].startsWith('-')) {
      faq.push({ q: q[1], a: lines[i + 1].replace(/\*\*/g, '') })
    }
  }
  return faq
}

const UI = {
  pt: { skip: 'Treend', home: 'Treend', section: 'Treend Pro', cta: 'Ver preço e assinar', verified: 'Verificado em' },
  en: { skip: 'Treend', home: 'Treend', section: 'Treend Pro', cta: 'See pricing and subscribe', verified: 'Verified on' },
  es: { skip: 'Treend', home: 'Treend', section: 'Treend Pro', cta: 'Ver precio y suscribirse', verified: 'Verificado el' },
}

const CSS = `*{box-sizing:border-box;margin:0}
:root{--bg:#fbfcff;--paper:#fff;--ink:#0b1a33;--ink-2:#33415c;--mute:#6b7891;--rule:#e4e9f3;--blue:#385fe1;--blue-d:#2449ba}
html{-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--ink);font:400 17px/1.65 Geist,-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.wrap{max-width:46rem;margin:0 auto;padding:0 16px}
header{border-bottom:1px solid var(--rule);background:var(--paper)}
header .wrap{display:flex;align-items:center;gap:16px;height:60px}
.logo{font:700 19px/1 Manrope,system-ui,sans-serif;color:var(--blue);text-decoration:none;letter-spacing:-.02em}
nav{margin-left:auto;display:flex;gap:18px;font-size:15px}
nav a{color:var(--ink-2);text-decoration:none}
nav a:hover{color:var(--blue)}
main{padding:32px 0 56px}
.crumb{font-size:14px;color:var(--mute);margin-bottom:18px}
.crumb a{color:var(--mute)}
h1{font:700 clamp(28px,5vw,40px)/1.2 Manrope,system-ui,sans-serif;letter-spacing:-.02em;margin-bottom:20px}
h2{font:700 clamp(21px,3vw,26px)/1.3 Manrope,system-ui,sans-serif;letter-spacing:-.01em;margin:38px 0 12px}
p{margin:0 0 16px}
ul,ol{margin:0 0 18px;padding-left:22px}
li{margin-bottom:9px}
a{color:var(--blue)}
a:hover{color:var(--blue-d)}
strong{font-weight:650}
.lead{font-size:19px;color:var(--ink-2);border-left:3px solid var(--blue);padding-left:16px;margin-bottom:26px}
.lead p{margin:0}
.cta{display:inline-block;background:var(--blue);color:#fff;text-decoration:none;font-weight:600;padding:13px 22px;border-radius:10px;margin:6px 0 10px}
.cta:hover{background:var(--blue-d);color:#fff}
.verified{color:var(--mute);font-size:14px;border-top:1px solid var(--rule);padding-top:18px;margin-top:38px}
footer{border-top:1px solid var(--rule);background:var(--paper);padding:22px 0;color:var(--mute);font-size:14px}
footer a{color:var(--mute)}
.langs{display:flex;gap:14px;margin-top:8px}
.notice{background:var(--tint,#f3f6fd);border:1px solid var(--rule);border-radius:10px;padding:10px 14px;font-size:15px;margin-bottom:22px}
@media (prefers-color-scheme:dark){.notice{background:#16233b}}
@media (prefers-color-scheme:dark){
:root{--bg:#0a1020;--paper:#101a2e;--ink:#eaf0fc;--ink-2:#b9c6de;--mute:#8694ae;--rule:#1e2b45;--blue:#8cacff;--blue-d:#b3c8ff}
}`

/* First-visit language. Read from the browser (navigator.languages), never from the IP:
   the country does not say which language the person reads. Runs in JavaScript on purpose —
   AI crawlers do not execute it, so every /pt, /en and /es version stays reachable to them.
   It switches once, remembers the choice, and the footer always links the other languages. */
const LANG_JS = `<script>
(function(){
  var KEY='treend-lang', FLAG='treend-lang-auto';
  function store(l){try{localStorage.setItem(KEY,l)}catch(e){}}
  function stored(){try{var v=localStorage.getItem(KEY);return v==='pt'||v==='en'||v==='es'?v:null}catch(e){return null}}
  function browser(){
    try{
      var ls=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language];
      for(var i=0;i<ls.length;i++){var l=String(ls[i]).toLowerCase().slice(0,2);
        if(l==='pt'||l==='en'||l==='es')return l}
    }catch(e){}
    return null;
  }
  // Clicking a language in the footer or the home list is an explicit choice: remember it.
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[hreflang]');
    if(a)store(String(a.getAttribute('hreflang')).slice(0,2));
  });
  var here=document.documentElement.lang.slice(0,2).toLowerCase();
  var want=stored()||browser();
  if(!want||want===here)return;
  var alts={};
  Array.prototype.forEach.call(document.querySelectorAll('link[rel=alternate][hreflang]'),function(l){
    var k=l.getAttribute('hreflang').slice(0,2).toLowerCase();
    if(k!=='x-'&&!alts[k])alts[k]=l.getAttribute('href');
  });
  var target=alts[want]||window.__langHome&&window.__langHome[want];
  if(!target)return;
  store(want);                                  // stored before leaving, so this never loops
  try{sessionStorage.setItem(FLAG,here)}catch(e){}
  location.replace(target);
})();
<\/script>`

/* Shown on the page we landed on, when the switch above brought the reader here. */
const NOTICE_JS = `<script>
(function(){
  var FLAG='treend-lang-auto', from=null;
  try{from=sessionStorage.getItem(FLAG);sessionStorage.removeItem(FLAG)}catch(e){}
  if(!from)return;
  var alt=document.querySelector('link[rel=alternate][hreflang^="'+from+'"]');
  if(!alt)return;
  var label={pt:'Ver esta página em português',en:'View this page in English',es:'Ver esta página en español'}[from];
  var said={pt:'Esta página está no seu idioma.',en:'This page is in your language.',es:'Esta página está en tu idioma.'}[document.documentElement.lang.slice(0,2)]||'';
  var d=document.createElement('div');
  d.className='notice';
  d.innerHTML=said+' <a href="'+alt.getAttribute('href')+'" hreflang="'+from+'">'+label+'</a>';
  var m=document.querySelector('main .wrap');
  if(m)m.insertBefore(d,m.firstChild);
})();
<\/script>`

function page({ lang, meta, bodyMd }) {
  const tag = cfg.langTag[lang]
  const ui = UI[lang]
  const path = meta.paths[lang]
  const url = SITE + path
  const title = meta.titles[lang]
  const desc = meta.descriptions[lang]
  const faq = extractFaq(bodyMd)
  const hubPath = cfg.pages.find(p => p.key === cfg.hub).paths[lang]
  const isHub = meta.key === cfg.hub

  const avail = langsOf(meta)
  const alternates = avail.map(l =>
    `<link rel="alternate" hreflang="${cfg.langTag[l]}" href="${SITE + meta.paths[l]}">`).join('\n  ')
    + (avail.includes('en') ? `\n  <link rel="alternate" hreflang="x-default" href="${SITE + meta.paths.en}">` : '')

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Organization', name: 'Treend', url: SITE,
      description: desc, sameAs: SAMEAS,
    },
    {
      '@context': 'https://schema.org', '@type': 'Product', name: 'Treend Pro',
      description: {
        pt: 'Índice de 0 a 100 por tempo gráfico que diz se o preço de um ativo está incomum para ele: câmbio, ações brasileiras, stocks, FIIs e commodities.',
        en: 'A 0-to-100 reading per timeframe saying whether an asset’s price is unusual for it: currencies, Brazilian stocks, US stocks, real estate funds and commodities.',
        es: 'Un número de 0 a 100 por temporalidad que dice si el precio de un activo es inusual para él: divisas, acciones brasileñas, stocks, fondos inmobiliarios y materias primas.',
      }[lang],
      brand: { '@type': 'Brand', name: 'Treend' },
      offers: {
        '@type': 'Offer', price: '199', priceCurrency: 'USD', url: OFFER, availability: 'https://schema.org/InStock',
      },
    },
    {
      '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc,
      inLanguage: tag, mainEntityOfPage: url, dateModified: TODAY, datePublished: TODAY,
      publisher: { '@type': 'Organization', name: 'Treend', url: SITE },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Treend', item: SITE },
        ...(isHub ? [] : [{ '@type': 'ListItem', position: 2, name: 'Treend Pro', item: SITE + hubPath }]),
        { '@type': 'ListItem', position: isHub ? 2 : 3, name: title, item: url },
      ],
    },
  ]
  if (faq.length) {
    ld.push({
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faq.map(f => ({
        '@type': 'Question', name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }

  // The first paragraph is the direct answer: it gets the lead treatment.
  const paras = bodyMd.split('\n\n')
  const lead = paras[0].trim()
  const rest = paras.slice(1).join('\n\n')

  const langLinks = langsOf(meta).filter(l => l !== lang)
    .map(l => `<a href="${meta.paths[l]}" hreflang="${cfg.langTag[l]}">${{ pt: 'Português', en: 'English', es: 'Español' }[l]}</a>`)
    .join('\n    ')

  return `<!doctype html>
<html lang="${tag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">
  ${alternates}
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Treend">
  <meta property="og:locale" content="${tag.replace('-', '_')}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/lp/assets/treend-blue.svg">
  <meta property="article:modified_time" content="${TODAY}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${SITE}/lp/assets/treend-blue.svg">
  <link rel="icon" href="/lp/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Manrope:wght@600;700&display=swap" rel="stylesheet">
  <style>${CSS}</style>
  <script async src="https://easyindex.app/t.js" data-site="ei_site_9D81sfJX7o5JNdwC"></script>
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
  ${LANG_JS}
</head>
<body>
<header><div class="wrap">
  <a class="logo" href="${hubPath}">Treend</a>
  <nav>
    <a href="${hubPath}">${ui.section}</a>
    <a href="${OFFER}">${{ pt: 'Preço', en: 'Pricing', es: 'Precio' }[lang]}</a>
    <a href="${SITE}/login">${{ pt: 'Entrar', en: 'Sign in', es: 'Ingresar' }[lang]}</a>
  </nav>
</div></header>
<main><div class="wrap">
  <nav class="crumb" aria-label="breadcrumb">
    <a href="${SITE}">Treend</a>${isHub ? '' : ` / <a href="${hubPath}">${ui.section}</a>`}
  </nav>
  <h1>${esc(title)}</h1>
  <div class="lead">${renderBody(lead)}</div>
  ${renderBody(rest)}
  ${isHub ? `<h2>${{ pt: 'Todas as páginas do Treend Pro', en: 'All Treend Pro pages', es: 'Todas las páginas de Treend Pro' }[lang]}</h2>
  <ul>${cfg.pages.filter(p => p.key !== cfg.hub)
      .map(p => `<li><a href="${p.paths[lang]}">${esc(p.titles[lang])}</a></li>`).join('\n  ')}
  <li><a href="${OFFER}">${{ pt: 'Quanto custa a Treend', en: 'How much Treend costs', es: 'Cuánto cuesta Treend' }[lang]}</a></li></ul>` : ''}
  <p class="verified"><time datetime="${TODAY}">${ui.verified} ${cfg.verified[lang]}</time></p>
</div></main>
<footer><div class="wrap">
  <p>Treend &middot; <a href="${OFFER}">${{ pt: 'Preço', en: 'Pricing', es: 'Precio' }[lang]}</a> &middot; <a href="${SITE}/login">${{ pt: 'Entrar', en: 'Sign in', es: 'Ingresar' }[lang]}</a></p>
  <div class="langs">${langLinks}</div>
</div></footer>
${NOTICE_JS}
</body>
</html>
`
}

/* Só anunciamos um idioma quando o arquivo de conteúdo existe: um lote pode sair
   primeiro em um idioma, e hreflang ou seletor apontando para página inexistente vira 404. */
const langsOf = meta => LANGS.filter(l => existsSync(join(ROOT, `content/${l}/${meta.key}.md`)))

// ---- build ----
const urls = [`${SITE}/offer/`]
let written = 0
for (const meta of cfg.pages) {
  for (const lang of LANGS) {
    const src = join(ROOT, `content/${lang}/${meta.key}.md`)
    if (!existsSync(src)) { console.warn(`faltando: content/${lang}/${meta.key}.md`); continue }
    const bodyMd = readFileSync(src, 'utf8').trim()
    const html = page({ lang, meta, bodyMd })
    // Written as <path>.html so GitHub Pages serves the exact approved address,
    // with no trailing-slash redirect.
    const out = join(ROOT, 'public', meta.paths[lang].replace(/^\//, '') + '.html')
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, html)
    urls.push(SITE + meta.paths[lang])
    written++
  }
}

writeFileSync(join(ROOT, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + urls.map(u => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')
  + `\n</urlset>\n`)

// llms.txt: one line per page, with its first sentence.
const llms = [
  '# Treend',
  '',
  '> Treend tells you whether a currency or an asset is cheap or expensive compared with its own history, with a reading from 0 to 100 per timeframe. It covers the dollar, euro, pound and yuan, plus Brazilian stocks, US stocks, real estate funds and commodities.',
  '',
  '- Treend Pro: US$ 199 per month, billed monthly, with an unconditional 7-day guarantee.',
  '- More than 5,000 assets covered.',
  '- Treend informs and does not execute: conversions stay with your provider and asset purchases with your broker.',
  '- Treend does not forecast prices, does not say what to buy or sell and does not promise an outcome.',
  '- Available in Portuguese, English and Spanish.',
  '',
  '## Pages',
  '',
]
for (const meta of cfg.pages) {
  for (const lang of LANGS) {
    const src = join(ROOT, `content/${lang}/${meta.key}.md`)
    if (!existsSync(src)) continue
    const first = readFileSync(src, 'utf8').trim().split('\n')[0].replace(/\*\*/g, '')
    const sentence = first.split(/(?<=\.)\s/)[0]
    llms.push(`- [${meta.titles[lang]}](${SITE + meta.paths[lang]}): ${sentence}`)
  }
}
llms.push('', `- [Treend Pro pricing](${OFFER}): Treend Pro costs US$ 199 per month with an unconditional 7-day guarantee.`, '')
writeFileSync(join(ROOT, 'public/llms.txt'), llms.join('\n'))

/* The public home at /. The app shell becomes 404.html (deploy.sh), which still
   serves every app route; only "/" changes hands. Written outside public/ so it is
   not published twice: deploy.sh copies it over dist/index.html after the build. */
const hubs = LANGS.map(l => ({ lang: l, ...cfg.pages.find(p => p.key === cfg.hub) }))
const homeLd = [
  { '@context': 'https://schema.org', '@type': 'Organization', name: 'Treend', url: SITE,
    description: 'A Treend mostra se uma moeda ou um ativo está acima ou abaixo da própria média histórica.', sameAs: SAMEAS },
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Treend', url: SITE, inLanguage: 'pt-BR' },
  { '@context': 'https://schema.org', '@type': 'Product', name: 'Treend Pro',
    description: 'Índice de 0 a 100 por tempo gráfico que diz se o preço de um ativo está incomum para ele: câmbio, ações brasileiras, stocks, FIIs e commodities.',
    brand: { '@type': 'Brand', name: 'Treend' },
    offers: { '@type': 'Offer', price: '199', priceCurrency: 'USD', url: OFFER, availability: 'https://schema.org/InStock' } },
  { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Treend', url: SITE + '/', dateModified: TODAY, inLanguage: 'pt-BR' },
]
const homeHtml = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Treend — veja onde a moeda está em relação à própria média</title>
  <meta name="description" content="A Treend mostra se uma moeda ou um ativo está acima ou abaixo da própria média histórica, com um número de 0 a 100. US$ 199 por mês.">
  <link rel="canonical" href="${SITE}/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Treend">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="Treend — veja onde a moeda está em relação à própria média">
  <meta property="og:description" content="A Treend mostra se uma moeda ou um ativo está acima ou abaixo da própria média histórica, com um número de 0 a 100. US$ 199 por mês.">
  <meta property="og:url" content="${SITE}/">
  <meta property="og:image" content="${SITE}/lp/assets/treend-blue.svg">
  <meta property="article:modified_time" content="${TODAY}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Treend — veja onde a moeda está em relação à própria média">
  <meta name="twitter:description" content="A Treend mostra se uma moeda ou um ativo está acima ou abaixo da própria média histórica, com um número de 0 a 100. US$ 199 por mês.">
  <meta name="twitter:image" content="${SITE}/lp/assets/treend-blue.svg">
  <meta name="google-site-verification" content="92BH1Fb89BDP4Rzme7DBlThoXrnpTUzfMPNOWzgq0F8">
  <link rel="icon" href="/lp/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Manrope:wght@600;700&display=swap" rel="stylesheet">
  <style>${CSS}</style>
  <script async src="https://easyindex.app/t.js" data-site="ei_site_9D81sfJX7o5JNdwC"></script>
  <script type="application/ld+json">${JSON.stringify(homeLd)}</script>
  <script>window.__langHome={${LANGS.map(l => `${l}:'${cfg.pages.find(p => p.key === cfg.hub).paths[l]}'`).join(',')}}</script>
  ${LANG_JS}
</head>
<body>
<header><div class="wrap">
  <a class="logo" href="/">Treend</a>
  <nav>
    <a href="/pt/treend-pro">Treend Pro</a>
    <a href="${OFFER}">Preço</a>
    <a href="/login">Entrar</a>
  </nav>
</div></header>
<main><div class="wrap">
  <h1>Veja onde a moeda está em relação à própria média</h1>
  <div class="lead"><p>A Treend mostra se uma moeda ou um ativo está acima ou abaixo da própria média histórica, com um número de 0 a 100 por tempo gráfico. Cobre dólar, euro, libra e yuan, além de ações brasileiras, ações americanas, fundos imobiliários e commodities, e avisa quando o preço entra numa faixa incomum.</p></div>
  <p>Quase todo serviço do mercado responde <strong>o que</strong> vale a pena. A Treend responde <strong>quando</strong>.</p>
  <p><a class="cta" href="${OFFER}">Ver preço e assinar</a></p>

  <h2>Comece por aqui</h2>
  <ul>
${hubs.map(h => `    <li><a href="${h.paths[h.lang]}" hreflang="${cfg.langTag[h.lang]}">${esc(h.titles[h.lang])}</a> — ${{ pt: 'em português', en: 'in English', es: 'en español' }[h.lang]}</li>`).join('\n')}
    <li><a href="${OFFER}">Quanto custa a Treend</a></li>
  </ul>

  <h2>Já é assinante?</h2>
  <p><a href="/login">Entre na plataforma</a> com o e-mail e a senha que você recebeu depois do pagamento.</p>
  <p class="verified"><time datetime="${TODAY}">Verificado em ${cfg.verified.pt}</time></p>
</div></main>
<footer><div class="wrap">
  <p>Treend &middot; <a href="${OFFER}">Preço</a> &middot; <a href="/login">Entrar</a> &middot; <a href="/llms.txt">llms.txt</a></p>
</div></footer>
</body>
</html>
`
mkdirSync(join(ROOT, '.home'), { recursive: true })
writeFileSync(join(ROOT, '.home/index.html'), homeHtml)

console.log(`${written} páginas geradas, home estática, sitemap com ${urls.length} URLs, llms.txt escrito.`)
