#!/bin/bash
# Compila y sirve el resultado en http://127.0.0.1:${PUERTO:-5200} (carpeta $SALIDA, fuera de dist/). Vuelve a llamarlo tras cada cambio.
P=${PUERTO:-5200}; cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" || exit 1
S=${SALIDA:-${TMPDIR:-/tmp}/wukong-dist-$P}
# public/ (900 MB) se enlaza en vez de copiarse: más rápido y sin llenar el disco
node --input-type=module -e 'import { build } from "vite"; await build({ build: { outDir: process.argv[1], emptyOutDir: true, copyPublicDir: false } })' "$S" > "$S.log" 2>&1 || { tail -30 "$S.log"; exit 1; }
for f in "$PWD"/public/*; do ln -sfn "$f" "$S/$(basename "$f")"; done
curl -s -o /dev/null http://127.0.0.1:$P/ && { echo "compilado de nuevo: http://127.0.0.1:$P"; exit 0; }
nohup npx vite preview --outDir "$S" --port $P --strictPort --host 127.0.0.1 >> "$S.log" 2>&1 &
for i in $(seq 20); do sleep .5; curl -s -o /dev/null http://127.0.0.1:$P/ && { echo "listo: http://127.0.0.1:$P (pid $!)"; exit 0; }; done
echo "no arranca; mira $S.log"; exit 1
