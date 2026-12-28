#!/bin/bash
# Quita de dist/ las notas de trabajo (las licencias se quedan) y añade las dos marcas de publicación.
# Uso: preparar-dist.sh [dist] [identificador]
set -euo pipefail
DIST=${1:-dist}; ID=${2:-local}
rm -f "$DIST/palabras/README.md" "$DIST/fuentes/README.md"
: > "$DIST/.nojekyll"                          # GitHub sirve los ficheros tal cual
printf '%s\n' "${ID:0:12}" > "$DIST/publicado.txt" # deploy.sh lo lee para saber qué versión está en la web
