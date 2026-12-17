# Gera public/mcp-docs/index.html. Rode na raiz: python3 mcp/gerar-docs.py
# Quando as ferramentas de café e aço entrarem no servidor, troque o 1 por 0 nos segmentos cafe e aco.
import json,html
esc=html.escape
CL='acoes_b3, stocks, cripto, commodities, cambio, fiis'; TF='1h, 4h, diario, semanal, mensal'; PF='importador, exportador, agente_turismo, freelancer'; MO='USD, EUR, GBP, CNY, USDT'; JA='hourly, daily, weekly, biweekly, monthly'
def p(n,t,r,d,v='',df=''): return (n,t,r,d,v,df)
ativo=p('ativo','texto',1,'Código ou nome do ativo. Ex.: PETR4, NVDA, BTC, USD/BRL, HGLG11.')
classe=p('classe','opção',0,'Restringe a uma classe de ativos.',CL)
classeR=p('classe','opção',1,'Classe de ativos.',CL)
tempo=p('tempo_grafico','opção',0,'Tempo gráfico do índice.',TF,'diario')
perfil=p('perfil','opção',0,'Perfil da operação.',PF); moeda=p('moeda','opção',0,'Moeda da operação.',MO,'USD'); janela=p('janela','opção',0,'Prazo da operação.',JA,'daily')
KC={"classe":"commodities","simbolo":"ICEUS:KC1!","ticker":"KC1!","nome":"Coffee C Futures","preco":273.25,"variacao_dia_pct":0.2,"moeda":"USX","indice_por_tempo_grafico":{"1h":None,"4h":None,"diario":{"indice_treend":56.6,"zona":"Neutro"},"semanal":None,"mensal":None}}
def T(name,kind,desc,params,args,ret,ask,resp=None,note=None): return dict(name=name,kind=kind,desc=desc,params=params,args=args,ret=ret,ask=ask,resp=resp,note=note)
op=p('operacao','opção',0,'Use vender para ler o índice pela ótica do produtor ou exportador.','comprar, vender','comprar')
def calc(un,refs,df): return [p('perfil','opção',1,'Quem faz a conta.','exportador, importador'),p('quantidade','número',1,f'Quantidade em {un}.'),p('referencia','opção',0,'Contrato de bolsa usado como base.',refs,df),
 p('preco_usd','número',0,f'Preço negociado FOB, em US$ por {un[:-1]}. Sem ele, usa bolsa mais diferencial.'),p('diferencial_usd','número',0,'Prêmio (+) ou desconto (−) sobre a bolsa, em US$.'),p('dolar','número',0,'USD/BRL travado. Sem ele, usa a cotação ao vivo.'),
 p('producao, frete_porto, preparo, despacho_porto','número','exp','Custos do exportador, em R$ por unidade.'),p('financeiro_pct','número','exp','Custo financeiro (ACC/ACE), em % da receita.'),
 p('frete_internacional_usd, seguro_pct','número','imp','Frete em US$ por unidade e seguro em % do FOB.'),p('ii_pct, pis_cofins_pct, icms_pct','número','imp','Alíquotas, em %. Variam por NCM, estado e regime.'),p('desembaraco','número','imp','Desembaraço, armazenagem e frete interno, em R$ por unidade.'),p('revenda','número',0,'Valor de revenda em R$. Necessário para calcular a margem do importador.')]
S=[
('mercado','Mercado e ativos','Consulta de preço e índice Treend em todas as classes.',0,[
 T('listar_classes','r','Lista as classes monitoradas e explica como ler o índice Treend.',[],{},'Lista de classes, com código e nome, e o guia das zonas do índice.','Quais mercados a Treend acompanha?',{"classes":[{"classe":"acoes_b3","nome":"Ações B3 (375, incluindo ON, PN e units)"},{"classe":"commodities","nome":"Commodities (energia, metais, agrícolas)"}],"…":"demais classes"}),
 T('buscar_ativo','r','Busca ativos por nome ou código e devolve símbolo, preço e índice.',[p('busca','texto',1,'Nome ou código. Ex.: Petróleo, Apple, HGLG11.'),classe],{"busca":"café","classe":"commodities"},'Lista em resultados, com o mesmo formato de cada ativo mostrado abaixo.','Quais contratos de café existem na Treend?',{"resultados":[KC,{"…":"RC1!, ICF1!, KT1!"}]}),
 T('analisar_ativo','r','Análise completa de um ativo: preço, variação do dia e índice por tempo gráfico. Para FIIs, inclui P/VP, dividend yield e a leitura Treend.',[ativo,classe],{"ativo":"KC1!","classe":"commodities"},'Dados do ativo, índice por tempo gráfico e guia de leitura.','Analise o café arábica de Nova York.',KC,'Se o código não existir, a resposta pode trazer o ativo mais parecido, com o campo observacao. Confira sempre o campo simbolo antes de usar o resultado.'),
 T('ranking_oportunidades','r','Ordena os ativos mais negociados de uma classe pelo índice Treend.',[classeR,tempo,p('ordem','opção',0,'Índices mais altos ou mais baixos primeiro.','oportunidades, esticados','oportunidades'),p('limite','número',0,'Quantidade de ativos.','','10')],{"classe":"commodities","limite":5},'Lista em ativos, já ordenada.','Quais as 5 commodities com maior índice no diário?'),
 T('visao_geral_mercado','r','Resumo de uma classe: total monitorado, quantos ativos em oportunidade ou esticados e maiores altas e baixas do dia.',[classeR],{"classe":"commodities"},'Contagens, percentual em alta e listas de altas e baixas.','Como está o mercado de commodities hoje?',{"classe":"commodities","ativos_monitorados":230,"em_oportunidade_diario":142,"esticados_diario":10,"pct_em_alta_hoje":37,"maiores_altas":[{"ticker":"BRN1!","nome":"Brent Crude Futures","preco":86.12,"variacao_dia_pct":3.55}],"maiores_baixas":["…"]}),
]),
('projecoes','Projeções','Zonas de preço calculadas para cada ativo ou perfil.',0,[
 T('projecoes_ativo','r','Seis zonas de compra abaixo e seis de venda acima do preço atual, espaçadas pela amplitude média do tempo gráfico.',[ativo,classe,tempo],{"ativo":"KC1!","classe":"commodities"},'Preço atual, amplitude média, mínima e máxima de 52 semanas e as 12 zonas.','Quais as zonas de preço do café arábica?',{"simbolo":"ICEUS:KC1!","preco_atual":273.25,"amplitude_media":8.58,"zonas_compra":[{"zona":1,"preco":268.96,"variacao_pct":-1.57,"raridade":"Frequente"},{"…":"até a zona 6"}],"zonas_venda":[{"zona":1,"preco":277.54,"variacao_pct":1.57,"raridade":"Frequente"},{"…":"até a zona 6"}]}),
]),
('cambio','Câmbio','Ferramentas para importador, exportador, agente de turismo e freelancer.',0,[
 T('projecoes_cambio','r','Seis zonas de intensidade por perfil, com preço atual e preço projetado em cada uma.',[perfil,moeda,janela],{"perfil":"exportador","moeda":"USD","janela":"weekly"},'Preço atual e preço projetado por zona.','Sou exportador. Quais as zonas do dólar para esta semana?'),
 T('concierge_cambio','r','Cruza cotação, índice do perfil e projeções para uma operação de câmbio.',[p('perfil','opção',1,'Importador e agente de turismo compram moeda; exportador e freelancer vendem.',PF),p('valor','número',1,'Valor na moeda estrangeira. Ex.: 80000.'),moeda,janela],{"perfil":"importador","valor":80000,"janela":"monthly"},'Leitura da operação, simulação de parcelas e economias estimadas.','Preciso pagar US$ 80 mil em um mês. Como está o momento?'),
]),
('noticias','Notícias','Manchetes usadas na plataforma.',0,[
 T('noticias','r','Notícias recentes de um ativo, de uma classe ou de uma moeda.',[p('ativo','texto',0,'Código do ativo. Ex.: VALE3, AAPL, BTC.'),p('classe','opção',0,'Classe de ativos.','acoes_b3, stocks, cripto, commodities, fiis'),p('moeda','opção',0,'Moeda.','USD, EUR, GBP, CNY, JPY'),p('idioma','opção',0,'Idioma das notícias.','pt, en, es','pt'),p('limite','número',0,'Quantidade de notícias.','','10')],{"classe":"commodities","limite":5},'Título, link, data e fonte de cada notícia.','O que saiu hoje sobre commodities?'),
]),
('conta','Meus ativos','A lista pessoal de acompanhamento do usuário.',0,[
 T('meus_ativos','r','Lista os ativos acompanhados, com o índice atual de cada um.',[],{},'Lista pessoal de ativos.','Como estão meus ativos hoje?'),
 T('adicionar_meu_ativo','w','Adiciona um ativo à lista.',[ativo,classe],{"ativo":"VALE3"},'Confirmação da inclusão.','Adicione VALE3 aos meus ativos.'),
 T('remover_meu_ativo','d','Remove um ativo da lista, pelo código ou símbolo.',[ativo],{"ativo":"VALE3"},'Confirmação da remoção.','Tire VALE3 da minha lista.'),
]),
('alertas','Alertas e radares','Avisos automáticos: alertas valem para ativos; radares, para câmbio.',0,[
 T('meus_alertas','r','Lista os alertas de ativos do usuário.',[],{},'Alertas, com o id de cada um.','Quais alertas eu tenho?'),
 T('criar_alerta','w','Avisa quando o índice Treend atingir o alvo no tempo gráfico escolhido.',[ativo,p('alvo','número',0,'Índice alvo, de 0 a 100.','','80'),classe,tempo],{"ativo":"KC1!","classe":"commodities","alvo":80},'Confirmação do alerta.','Me avise quando o café arábica chegar a 80.'),
 T('remover_alerta','d','Remove um alerta pelo id.',[p('id','texto',1,'Id retornado por meus_alertas.')],{"id":"ID_DO_ALERTA"},'Confirmação da remoção.','Apague o alerta do café.'),
 T('meus_radares','r','Lista os radares de câmbio do usuário.',[],{},'Radares, com perfil, moeda, janela, zona e id.','Quais radares de câmbio estão ligados?'),
 T('criar_radar','w','Cria um radar de câmbio. Zonas mais altas são mais raras e mais vantajosas.',[p('perfil','opção',0,'Perfil da operação.',PF,'importador'),p('moeda','texto',0,'Moeda da operação.','','USD'),janela,p('zona','número',0,'Zona alvo, de 1 a 6.','','3'),p('max_por_dia','número',0,'Máximo de avisos por dia.','','3')],{"perfil":"exportador","moeda":"USD","zona":4},'Confirmação do radar.','Crie um radar de dólar para exportador na zona 4.'),
 T('alterar_radar','d','Liga, desliga ou remove um radar.',[p('id','texto',1,'Id retornado por meus_radares.'),p('acao','opção',1,'O que fazer com o radar.','ligar, desligar, remover')],{"id":"ID_DO_RADAR","acao":"desligar"},'Confirmação da mudança.','Desligue o radar do dólar.'),
]),
('historico','Histórico','Decisões de câmbio e resultados de CMV salvos.',0,[
 T('meu_historico','r','Lista os registros do histórico do usuário.',[p('tipo','opção',0,'Tipo de registro.','todos, decisoes_cambio, resultados_cmv','todos'),p('limite','número',0,'Quantidade de registros.','','50')],{"tipo":"decisoes_cambio","limite":10},'Registros, com o id de cada um.','Quais foram minhas últimas decisões de câmbio?'),
 T('remover_historico','d','Exclui um registro do histórico.',[p('tipo','opção',1,'Tipo de registro.','decisoes_cambio, resultados_cmv'),p('id','texto',1,'Id retornado por meu_historico.')],{"tipo":"decisoes_cambio","id":"ID_DO_REGISTRO"},'Confirmação da exclusão.','Apague esse registro do histórico.'),
]),
('cafe','Café','As telas do Modo Café dentro da IA.',1,[
 T('painel_cafe','r','Arábica, robusta e conilon em Nova York, Londres e B3, com preço por saca de 60 kg em US$ e R$.',[p('tipo','opção',0,'Tipo de café.','todos, arabica, robusta, conilon','todos'),p('vencimentos','sim/não',0,'Inclui os vencimentos em aberto.','','false'),op],{"tipo":"arabica","vencimentos":True,"operacao":"vender"},'Dólar usado, contratos, vencimentos e índices. Contratos sem dados aparecem em sem_dados_na_fonte.','Sou produtor. Como está o arábica por saca, em cada vencimento?'),
 T('calculadora_cafe','r','Custo, resultado, margem e preço de equilíbrio por saca.',calc('sacas','KC, RC, ICF, CNL, KT','KC'),{"perfil":"exportador","quantidade":1000,"preco_usd":300,"dolar":5,"producao":1200,"frete_porto":25,"preparo":15,"despacho_porto":18,"financeiro_pct":1},'Receita, custos, resultado, margem, preço de equilíbrio e contratos equivalentes.','Vendo 1.000 sacas a US$ 300. Qual é a minha margem?'),
]),
('aco','Aço','As telas do Modo Aço dentro da IA.',1,[
 T('painel_aco','r','Minério, aço, metais, dólar e juros futuros, siderúrgicas, ETFs e moedas do setor.',[p('grupo','opção',0,'Grupo de ativos.','todos, futuros_b3, materias_primas, metais, siderurgia_brasil, siderurgia_global, etfs, cambio','todos'),op],{"grupo":"materias_primas"},'Ativos do grupo, com preço, variações, índice e papel no setor.','Como estão as matérias-primas do aço?'),
 T('calculadora_aco','r','Custo, resultado, margem e preço de equilíbrio por tonelada de minério, aço ou metal.',calc('toneladas','FEF, HRC, SC, HG, ALI','FEF'),{"perfil":"importador","quantidade":500,"referencia":"HRC","frete_internacional_usd":35,"seguro_pct":0.3,"ii_pct":12,"pis_cofins_pct":11.75,"icms_pct":18,"desembaraco":180,"revenda":5200},'CIF, tributos, custo total, resultado, margem e contratos equivalentes.','Quanto custa importar 500 t de bobina a quente?'),
 T('noticias_setor','r','Notícias filtradas só para café ou só para aço, metalurgia e mineração.',[p('mercado','opção',1,'Setor.','cafe, aco'),p('limite','número',0,'Quantidade de notícias.','','10')],{"mercado":"aco"},'Título, link, data e fonte de cada notícia.','O que saiu sobre siderurgia?'),
]),
]
URL='https://mcp.treend.com.br/mcp/SEU_LINK_PESSOAL'
j=lambda o:json.dumps(o,ensure_ascii=False,indent=2)
def code(t,l): return f'<div class="code"><div class="cap"><span>{l}</span><button type="button" class="cp">Copiar</button></div><pre tabindex="0">{esc(t)}</pre></div>'
K={'r':'Consulta','w':'Altera a conta','d':'Altera ou exclui'}
def tool(t,soon):
    sig=[]
    h=f'<article class="tool" id="{t["name"]}"><h3><code>{t["name"]}</code><span class="tag {t["kind"]}">{K[t["kind"]]}</span>{"<span class=\'tag soon\'>Em implantação</span>" if soon else ""}</h3><div class="cols"><div class="txt"><p>{esc(t["desc"])}</p>'
    if t['params']:
        h+='<table><thead><tr><th>Parâmetro</th><th>Descrição</th></tr></thead><tbody>'
        for n,ty,rq,d,v,df in t['params']:
            rq_={1:'obrigatório',0:'opcional','exp':'exportador','imp':'importador'}[rq]
            names=' '.join(f'<code>{x}</code>' for x in n.split(', '))
            h+=f'<tr><td>{names}<small>{ty} · {rq_}</small></td><td>{esc(d)}'
            if v: h+='<div class="vals">'+' '.join(f'<code>{x}</code>' for x in v.split(', '))+'</div>'
            if df: h+=f'<small>Padrão: <code>{df}</code></small>'
            h+='</td></tr>'
        h+='</tbody></table>'
    else: h+='<p class="mut">Sem parâmetros.</p>'
    if t['note']: h+=f'<p class="note">{esc(t["note"])}</p>'
    h+=f'<p><b>Pergunte assim:</b> “{esc(t["ask"])}”</p><p><b>Retorno:</b> {esc(t["ret"])}</p>'
    h+='</div><div class="ex">'
    call='{ "jsonrpc": "2.0", "id": 1, "method": "tools/call",\n  "params": {\n    "name": "'+t["name"]+'",\n    "arguments": '+j(t["args"]).replace("\n","\n    ")+'\n  }\n}'
    curl="curl -s -X POST "+URL+" \\\n  -H 'content-type: application/json' \\\n  -H 'accept: application/json, text/event-stream' \\\n  -d '"+call+"'"
    h+=f'<div class="code"><div class="cap"><span class="tabs"><button type="button" aria-pressed="true">JSON</button><button type="button" aria-pressed="false">cURL</button></span><button type="button" class="cp">Copiar</button></div><pre tabindex="0">{esc(call)}</pre><pre tabindex="0" hidden>{esc(curl)}</pre></div>'
    if t['resp']: h+=code(j(t['resp']),'Resposta (resumida)')
    return h+'</div></div></article>'
live=sum(len(s[4]) for s in S if not s[3]); soon=sum(len(s[4]) for s in S if s[3])
nav='<a href="#inicio">Início</a><a href="#conectar">Conectar</a><a href="#indice">Como ler o índice</a><a href="#erros">Erros e limites</a>'
body=''
idx='<table class="idx"><thead><tr><th>Função</th><th>O que faz</th></tr></thead><tbody>'
for sid,n,d,so,ts in S:
    b=' <i>em implantação</i>' if so else ''
    nav+=f'<div class="grp">{n}{b}</div>'+''.join(f'<a class="fn" href="#{t["name"]}">{t["name"]}</a>' for t in ts)
    idx+=f'<tr class="seg"><td colspan="2">{n}{b}</td></tr>'+''.join(f'<tr><td><a href="#{t["name"]}"><code>{t["name"]}</code></a></td><td>{esc(t["desc"])}</td></tr>' for t in ts)
    intro='<p class="note">Estas funções ainda não respondem no servidor. A documentação já descreve como elas vão funcionar.</p>' if so else ''
    body+=f'<section id="seg-{sid}"><h2>{n}</h2><p>{d}</p>{intro}'+''.join(tool(t,so) for t in ts)+'</section>'
idx+='</tbody></table>'
conn='<h3>Claude</h3><p>Em Configurações, abra Conectores e adicione um conector personalizado. Cole o seu link como URL do servidor. Exige plano pago.</p><h3>ChatGPT</h3><p>Ative o modo desenvolvedor nas configurações avançadas de Apps e conectores. Crie um conector com o seu link e escolha “Sem autenticação”. Exige um plano com modo desenvolvedor.</p><h3>Gemini CLI</h3><p>Adicione ao arquivo <code>~/.gemini/settings.json</code>:</p>'+code(j({"mcpServers":{"treend":{"httpUrl":URL}}}),'settings.json')+'<h3>Grok, pela API da xAI</h3><p>Inclua a Treend como ferramenta remota na chamada ao modelo:</p>'+code(j({"tools":[{"type":"mcp","server_label":"treend","server_url":URL}]}),'JSON')+'<h3>Agentes e outros clientes</h3><p>Qualquer cliente compatível com MCP por Streamable HTTP usa o mesmo link:</p>'+code(j({"mcpServers":{"treend":{"type":"http","url":URL}}}),'JSON')+'<p>Para testar no terminal:</p>'+code("curl -s -X POST "+URL+" \\\n  -H 'content-type: application/json' \\\n  -H 'accept: application/json, text/event-stream' \\\n  -d '"+json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"analisar_ativo","arguments":{"ativo":"VALE3"}}})+"'",'curl')
page=f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Documentação do MCP | Treend</title><meta name="description" content="Todas as funções do MCP da Treend, com parâmetros, exemplos de chamada e instruções para Claude, ChatGPT, Gemini, Grok e agentes.">
<link rel="canonical" href="https://novo.treend.com.br/mcp-docs/"><link rel="icon" href="/lp/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&display=swap" rel="stylesheet">
<style>
:root{{--t:#152b51;--t2:#45648f;--b:#385fe1;--s:#f6f9fd;--l:#dde5f1;--bg:#fff;--c:#0f1d38}}
*{{box-sizing:border-box}}html{{scroll-behavior:smooth;scroll-padding-top:24px}}
body{{margin:0;font:16px/1.6 "DM Sans",system-ui,sans-serif;color:var(--t);background:var(--bg)}}
a{{color:var(--b)}}:focus-visible{{outline:2px solid var(--b);outline-offset:2px}}
.wrap{{display:grid;grid-template-columns:272px minmax(0,1fr)}}
aside{{position:sticky;top:0;height:100vh;overflow:auto;border-right:1px solid var(--l);padding:24px 20px;background:var(--s)}}
.brand{{font-size:20px;font-weight:700;color:var(--t);text-decoration:none;display:block;margin-bottom:16px}}
aside input{{width:100%;font:inherit;font-size:16px;padding:8px 12px;border:1px solid var(--l);border-radius:8px;margin-bottom:12px;background:#fff;color:var(--t)}}
nav a{{display:block;padding:5px 8px;border-radius:6px;color:var(--t2);text-decoration:none;font-size:14px;overflow-wrap:anywhere}}nav a:hover{{background:#e6edfb;color:var(--b)}}
.grp{{font-size:14px;font-weight:700;margin:16px 8px 4px}}.grp i,.seg i{{font-weight:400;color:var(--t2)}}
main{{max-width:1240px;width:100%;padding:56px 40px 96px}}#inicio,#conectar,#indice,#erros{{max-width:800px}}.cols{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,440px);gap:40px;align-items:start}}.ex{{position:sticky;top:20px;min-width:0}}.ex pre{{max-height:calc(60vh - 60px)}}.ex .code:first-child{{margin-top:8px}}.tabs{{display:flex;gap:4px}}.tabs button[aria-pressed=false]{{background:none;color:#a9bada}}.cap button:focus-visible{{outline-color:#9db6ff}}@media(max-width:1180px){{.cols{{display:block}}.ex{{position:static}}.ex pre{{max-height:none}}}}
h1{{font-size:40px;line-height:1.1;letter-spacing:-.03em;margin:0 0 16px}}h2{{font-size:28px;letter-spacing:-.02em;margin:72px 0 8px}}h3{{font-size:18px;margin:32px 0 8px}}
.lead{{font-size:18px;color:var(--t2);max-width:60ch}}.mut,small{{color:var(--t2)}}small{{display:block;font-size:13px}}
.btn{{display:inline-block;background:var(--b);color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600}}
code{{font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}}
.tool{{border-top:1px solid var(--l);padding:8px 0 24px;margin-top:24px}}.tool h3{{display:flex;flex-wrap:wrap;gap:8px;align-items:center}}.tool h3 code{{font-size:18px;font-weight:700}}
.tag{{font-size:12px;font-weight:600;padding:2px 8px;border-radius:6px;background:#e8effd;color:#2449ba}}.tag.w{{background:#fff1d6;color:#7a4b00}}.tag.d{{background:#fde7ea;color:#a11d33}}.tag.soon{{background:#eceff4;color:#44546e}}
table{{width:100%;border-collapse:collapse;font-size:15px;margin:16px 0}}th{{text-align:left;font-size:13px;color:var(--t2);font-weight:600}}th,td{{padding:10px 12px 10px 0;border-bottom:1px solid var(--l);vertical-align:top}}td:first-child{{width:34%}}
.vals{{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}}.vals code{{background:var(--s);border:1px solid var(--l);border-radius:4px;padding:0 6px}}.seg td{{font-weight:700;padding-top:22px}}
.note{{background:var(--s);border:1px solid var(--l);border-radius:8px;padding:12px 16px}}
.code{{background:var(--c);color:#e4ecfb;border-radius:10px;margin:12px 0;overflow:hidden}}.cap{{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;font-size:13px;color:#a9bada}}.cap button{{font:inherit;color:#fff;background:#223458;border:0;border-radius:6px;padding:5px 10px;cursor:pointer}}
pre{{margin:0;padding:4px 14px 14px;overflow:auto;font:13px/1.6 ui-monospace,Menlo,Consolas,monospace}}
@media(max-width:860px){{.wrap{{display:block}}aside{{position:static;height:auto;border:0;border-bottom:1px solid var(--l);padding:16px 20px}}nav{{max-height:220px;overflow:auto}}main{{padding:32px 20px 64px}}h1{{font-size:32px}}td:first-child{{width:42%}}.cap button{{min-height:36px}}}}
@media(prefers-reduced-motion:reduce){{html{{scroll-behavior:auto}}}}
@media print{{aside,.btn,.cap button{{display:none!important}}.cols{{display:block}}.ex{{position:static}}.ex pre{{max-height:none}}.tool .cap:has(.tabs)::before{{content:'Chamada'}}.wrap{{display:block}}body{{font-size:11pt}}main{{padding:0;max-width:none}}h2{{margin-top:40px}}.tool{{margin-top:12px;padding-bottom:8px}}.tool h3{{margin-top:16px}}table{{margin:8px 0}}td,th{{padding:6px 10px 6px 0}}#conectar h2,#seg-mercado h2{{break-before:page;margin-top:0}}.tool p{{break-inside:avoid}}h2,h3{{break-after:avoid}}tr,.note{{break-inside:avoid}}pre{{white-space:pre-wrap;overflow-wrap:anywhere;font-size:9pt}}.code{{-webkit-print-color-adjust:exact;print-color-adjust:exact;break-inside:avoid}}.tag{{-webkit-print-color-adjust:exact;print-color-adjust:exact}}table{{font-size:10.5pt}}}}
</style></head><body><div class="wrap"><aside><a class="brand" href="/">Treend</a><input type="search" id="q" aria-label="Filtrar funções" placeholder="Filtrar funções"><nav aria-label="Documentação">{nav}</nav></aside>
<main><section id="inicio"><h1>Documentação do MCP da Treend</h1><p class="lead">Conecte a Treend à sua IA e consulte preços, índices, projeções e alertas em linguagem natural.</p><p>São {live} funções disponíveis e {soon} em implantação, voltadas a café e aço.</p><p><a class="btn" href="/mcp-docs/treend-mcp.pdf">Baixar em PDF</a></p>
<h3>Todas as funções</h3>{idx}</section>
<section id="conectar"><h2>Conectar</h2><p>O acesso usa um link pessoal, enviado por e-mail depois da aprovação. <a href="https://novo.treend.com.br/mcp">Solicite o seu na plataforma</a>.</p><p class="note"><b>Trate o link como uma senha.</b> Quem tiver o link consulta e altera seus ativos, alertas, radares e histórico. Não compartilhe nem publique.</p>{code(URL,'Endereço')}{conn}</section>
<section id="indice"><h2>Como ler o índice</h2><p>O índice Treend vai de 0 a 100. Quanto maior, mais descontado está o preço em relação ao próprio comportamento recente.</p><table><thead><tr><th>Índice</th><th>Zona</th></tr></thead><tbody><tr><td>90 ou mais</td><td>Oportunidade forte</td></tr><tr><td>70 a 89</td><td>Oportunidade</td></tr><tr><td>45 a 69</td><td>Neutro</td></tr><tr><td>21 a 44</td><td>Atenção</td></tr><tr><td>20 ou menos</td><td>Esticado</td></tr></tbody></table><h3>Frequências de operação em café e aço</h3><p>Os painéis de café e aço usam as mesmas frequências da plataforma: última hora, 1x ao dia, 1x na semana, 2x no mês e 1x ao mês. Elas indicam com que frequência você opera, não o tempo gráfico. Por isso, “1x na semana” não é igual ao índice <code>semanal</code> das outras funções.</p><p>Nos FIIs, a leitura cruza o índice com o P/VP.</p></section>
<section id="erros"><h2>Erros e limites</h2><table><thead><tr><th>Situação</th><th>O que fazer</th></tr></thead><tbody><tr><td>Campo <code>erro</code> na resposta</td><td>Leia a mensagem. Em geral, o ativo não foi encontrado ou falta dado para o tempo gráfico pedido.</td></tr><tr><td>Campo <code>observacao</code></td><td>O resultado pode ser de outro ativo ou estar vazio. Confira o <code>simbolo</code>.</td></tr><tr><td>Índice <code>null</code></td><td>Não há dado para aquele tempo gráfico. Nos contratos futuros de commodities, hoje só o diário é preenchido.</td></tr><tr><td>Fonte ou banco indisponível</td><td>Falha temporária. Tente de novo em alguns minutos.</td></tr></tbody></table><p>As funções que alteram a conta agem de verdade. Peça à sua IA para confirmar antes de criar, desligar ou excluir.</p><p>Os exemplos de resposta são de 16/12/2026 e servem só para mostrar o formato. Conteúdo informativo: a Treend não faz recomendação de investimento.</p></section>
{body}</main></div>
<script>
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{{const l=[...b.parentNode.children],i=l.indexOf(b);l.forEach((x,n)=>x.setAttribute('aria-pressed',n===i));b.closest('.code').querySelectorAll('pre').forEach((x,n)=>x.hidden=n!==i)}}));
document.querySelectorAll('.cp').forEach(b=>b.addEventListener('click',async()=>{{try{{await navigator.clipboard.writeText(b.closest('.code').querySelector('pre:not([hidden])').textContent);b.textContent='Copiado'}}catch{{b.textContent='Selecione o texto'}}setTimeout(()=>b.textContent='Copiar',1600)}}));
const q=document.getElementById('q'),n=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();
q.addEventListener('input',()=>{{const v=n(q.value.trim());let g=null,c=0;const end=()=>{{if(g)g.hidden=!!v&&!c}};document.querySelectorAll('nav>*').forEach(e=>{{if(e.classList.contains('grp')){{end();g=e;c=0}}else{{const ok=!v||n(e.textContent+(g?g.textContent:'')).includes(v);e.hidden=!ok;e.style.display=ok?'':'none';if(ok)c++}}}});end()}});
</script></body></html>'''
open('public/mcp-docs/index.html','w').write(page)
print(live,soon)
