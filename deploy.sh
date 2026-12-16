#!/bin/sh
# Builds and publishes to the gh-pages branch (GitHub Pages).
set -e
cd "$(dirname "$0")"
# Content pages, sitemap and llms.txt (easyIndex): generated before Vite copies public/.
node scripts/build-pages.mjs
npm run build
node scripts/fetch-fii.mjs dist/fii.json || curl -sf https://novo.treend.com.br/fii.json -o dist/fii.json || echo 'aviso: fii.json não atualizado'
cp /tmp/gt/b3-dividends.json dist/b3-dividends.json 2>/dev/null || curl -sf https://novo.treend.com.br/b3-dividends.json -o dist/b3-dividends.json || echo 'aviso: b3-dividends.json ausente'
cp /tmp/gt/og-map.json dist/og-map.json 2>/dev/null || true
cp /tmp/gt/gnews-map.json dist/gnews-map.json 2>/dev/null || curl -sf https://novo.treend.com.br/gnews-map.json -o dist/gnews-map.json || true
GNEWS_MAP=dist/gnews-map.json node scripts/fetch-news.mjs dist/news.json || echo 'aviso: feed de notícias não atualizado'
GNEWS_MAP=dist/gnews-map.json node scripts/fetch-asset-news.mjs dist/news-assets.json || curl -sf https://novo.treend.com.br/news-assets.json -o dist/news-assets.json || echo 'aviso: notícias por ativo não atualizadas'
for L in en es; do
  GNEWS_MAP=dist/gnews-map.json node scripts/fetch-news-intl.mjs $L dist/news-$L.json || curl -sf https://novo.treend.com.br/news-$L.json -o dist/news-$L.json || echo "aviso: news-$L.json não atualizado"
  NEWS_LANG=$L GNEWS_MAP=dist/gnews-map.json node scripts/fetch-asset-news.mjs dist/news-assets-$L.json || curl -sf https://novo.treend.com.br/news-assets-$L.json -o dist/news-assets-$L.json || echo "aviso: news-assets-$L.json não atualizado"
done
# /lp sai do ar: só a página. Os arquivos de /lp/assets continuam, pois /offer os usa.
rm -f dist/lp/index.html
cp dist/index.html dist/404.html   # SPA deep links on GitHub Pages
# The app shell is now only the SPA fallback; "/" is the public static home.
cp .home/index.html dist/index.html
touch dist/.nojekyll
cd dist
git init -q -b gh-pages
git add -A
git commit -qm "deploy $(date '+%Y-%m-%d %H:%M')"
git push -f "$(git -C .. remote get-url origin)" gh-pages
rm -rf .git
echo "Publicado."
