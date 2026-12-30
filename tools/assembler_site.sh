#!/usr/bin/env bash
# Assemble ce qui est publié en ligne dans _site/ :
#   site/ -> /       (site de présentation)
#   www/  -> /app/   (appli web, avec site/app-config.js à la place de www/config.js)
# Utilisé par GitHub Pages (.github/workflows/pages.yml) et par Cloudflare (wrangler.jsonc).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site
mkdir _site
cp -r site/. _site/
rm _site/app-config.js
cp -r www _site/app
cp site/app-config.js _site/app/config.js
# Numéro de version sur les fichiers de l'appli : après une mise à jour, le navigateur
# recharge les nouveaux fichiers au lieu de garder d'anciens en cache.
SHA=${GITHUB_SHA:-${WORKERS_CI_COMMIT_SHA:-$(git rev-parse HEAD)}}
V=${SHA:0:7}
sed -i -E "s#(src|href)=\"((content/|vendor/)?[A-Za-z0-9.-]+\.(js|css))\"#\1=\"\2?v=$V\"#g" _site/app/index.html
# Numéro de publication : la version web compare le sien à celui en ligne pour proposer de recharger
sed -i "s#<head>#<head>\n<meta name=\"tuply-build\" content=\"$V\">\n<link rel=\"canonical\" href=\"https://tuply.svgstudios.app/app/\">#" _site/app/index.html
echo "$V" > _site/app/build.txt
touch _site/.nojekyll
