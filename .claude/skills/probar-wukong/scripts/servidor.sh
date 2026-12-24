#!/bin/bash
# Arranca el servidor de pruebas sin login en http://127.0.0.1:${PUERTO:-5190} si no está ya en marcha
P=${PUERTO:-5190}; U=http://127.0.0.1:$P/
curl -s -o /dev/null $U && { echo "ya en marcha: $U"; exit 0; }
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" || exit 1
VITE_SIN_CLERK=1 nohup npx vite --port $P --strictPort --host 127.0.0.1 > "${TMPDIR:-/tmp}/wukong-vite-$P.log" 2>&1 &
for i in $(seq 25); do sleep 1; curl -s -o /dev/null $U && { echo "listo: $U (pid $!)"; exit 0; }; done
echo "el servidor NO arranca; mira ${TMPDIR:-/tmp}/wukong-vite-$P.log"; exit 1
