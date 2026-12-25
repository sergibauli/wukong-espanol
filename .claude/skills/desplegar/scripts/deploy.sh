#!/bin/bash
# Uso: deploy.sh nombre=/ruta … → une main, compila, prueba, envía HEAD a main, espera a GitHub Pages y repasa la web
set -o pipefail
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" || exit 1
API="repos/$(git remote get-url origin | sed -E 's#.*[:/]([^/]+/[^/]+)$#\1#; s#\.git$##')/actions/runs"; T=$(mktemp -d)
mal() { echo "NO PUBLICADO: $1"; exit 1; }
[ $# -gt 0 ] || mal "indica al menos una ruta que repasar, p. ej. dele=/oficial/A2/1"
[ -z "$(git status --porcelain --untracked-files=no)" ] || mal "hay cambios sin guardar"
git fetch -q origin main && git merge --no-edit origin/main || mal "conflicto al unir main"
npm run -s build > "$T/build.log" 2>&1 || mal "no compila ($T/build.log)"
npm run -s test:sync | tail -1 || mal "falla test:sync"
libre=; for i in $(seq 60); do
  st=$(gh api "$API?branch=main&per_page=1" --jq '.workflow_runs[0].status'); [ "$st" = completed ] && { libre=1; break; }; sleep 15
done; [ $libre ] || mal "el despliegue anterior no termina"
git push origin HEAD:main || mal "main ha avanzado; repite la orden"
sha=$(git rev-parse HEAD); r=; for i in $(seq 60); do
  r=$(gh api "$API?head_sha=$sha&per_page=5" --jq '[.workflow_runs[]|select(.name|test("Pages"))][0]|"\(.status) \(.conclusion)"'); [[ $r == completed* ]] && break; sleep 12
done
echo "deploy $r"; [ "$r" = "completed success" ] || exit 1
sleep 10; NODE_PATH=$(npm root -g) node scripts/calidad/capturas.cjs --base "https://sergibauli.github.io/wukong-espanol/#" --espera 7000 --salida "$T/web" "$@"; echo "capturas en $T/web"
