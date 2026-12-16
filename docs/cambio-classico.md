# Paridade do câmbio com o app clássico

Verificado em 01/11/2026 a partir dos bundles públicos de app.treend.com.br:
`index-BZqoUvvb.js`, `Dashboard-CuVCN3oh.js`, `useHeatmap-DSSiMaQy.js` e `HeatmapBlock-CNANYDCr.js`.

- App autenticado: `heatmap_scores`, ordenado por `published_at` decrescente, até 5.000 registros; primeiro registro por perfil, moeda e frequência.
- Prévia pública: função `live-heatmaps`, com a mesma chave composta.
- Perfis: Importador, Exportador, Agente de Turismo e Freelancer. A interface também oferece Renda Global à direita de Freelancer, como um segundo nome para o mesmo perfil `freelancer`, sem alterar consultas ou gravações. O backend já calibra `heat_x` por perfil: não inverter o score dos vendedores.
- Frequências: `hourly` = Última hora; `daily` = 1x ao dia; `weekly` = 1x na semana; `biweekly` = 2x no mês; `monthly` = 1x ao mês. Não há frequência anual nessa versão do clássico.
- Moedas com score: USD, EUR, GBP, CNY e USDT.

| Score | Confiança | Cenário |
|---|---|---|
| ≥ 90 | Muito Alta | Cenário Excepcional |
| ≥ 80 e < 90 | Alta | Cenário Interessante |
| ≥ 50 e < 80 | Moderada-Alta | Cenário OK |
| ≥ 45 e < 50 | Moderada | Cenário Neutro |
| ≥ 36 e < 45 | Cautela | Cautela |
| ≥ 20 e < 36 | Atenção | Cautela |
| < 20 | Crítica | Cenário Pessimista |

Busca/análise, mapas, visão geral, cenários e carteira usam a leitura de câmbio por perfil/frequência. Câmbio não usa a conversão de RSI nem as projeções ATR do scanner genérico. Projeções continuam em `rsi_projections`; radares novos em `radar_alerts`. Radares antigos genéricos de FX ficam preservados, mas deixam de disparar pelo RSI genérico.

Os demais mercados mantêm seus cálculos e sua exibição de confiança anteriores.

Validação: `node --test tests/fx*.test.mjs` e `npm run build`.
