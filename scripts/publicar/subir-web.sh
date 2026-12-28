#!/bin/bash
# Sube dist/ al repositorio PÚBLICO como un único commit sin historial. Solo viaja lo que ha cambiado.
# Uso: subir-web.sh <dist> <url-del-repositorio-público> [rama]
# El --force es solo para la rama de la web compilada; antes comprueba que el destino no tiene código fuente.
set -euo pipefail
DIST=$(cd "$1" && pwd); DESTINO=$2; RAMA=${3:-web}
[ -f "$DIST/index.html" ] && [ -f "$DIST/publicado.txt" ] && [ ! -e "$DIST/.git" ] || { echo "::error::$1 no es una web preparada"; exit 1; }

T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
export GIT_DIR="$T/git" GIT_WORK_TREE="$DIST"
git init -q
git config push.negotiate false; git config core.autocrlf false; git config core.safecrlf false; git config core.compression 1; git config gc.auto 0
git remote add origin "$DESTINO"

ramas=$(git ls-remote --heads origin)          # si falla la conexión, set -e para aquí
antes=$(awk -v r="refs/heads/$RAMA" '$2==r{print $1}' <<<"$ramas")
if [ -n "$antes" ]; then
  # Solo los nombres y huellas de la versión anterior, sin descargar su contenido
  git fetch -q --depth=1 --filter=blob:none origin "$antes"
  lista=$(git ls-tree --name-only "$antes")
  if grep -qxE 'src|package\.json|vite\.config\.js|\.github|CLAUDE\.md' <<<"$lista"; then
    echo "::error::El destino contiene código fuente: no se toca"; exit 1
  fi
fi

git add -A -f .
arbol=$(git write-tree)
if [ -n "$antes" ] && [ "$arbol" = "$(git rev-parse "$antes^{tree}")" ]; then echo "Sin cambios: la web ya está al día"; exit 0; fi

# Autor y mensaje neutros: ni nombre, ni correo, ni textos del código
export GIT_AUTHOR_NAME="Wukong Español" GIT_AUTHOR_EMAIL="web@wukong-espanol.invalid"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
nuevo=$(git commit-tree "$arbol" -m "Web publicada")
git push --porcelain --force-with-lease="refs/heads/$RAMA:$antes" origin "$nuevo:refs/heads/$RAMA"
echo "Web subida (${nuevo:0:7})"
