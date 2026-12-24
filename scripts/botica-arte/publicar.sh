#!/bin/sh
# Pasa los PNG de botica.py a WebP ligeros en public/theme/botica/. Uso: publicar.sh CARPETA_PNG
set -e; A="$1"; B="$(dirname "$0")/../../public/theme/botica"; mkdir -p "$B"
w() { convert "$A/$1.png" $3 -define webp:alpha-quality=90 -define webp:method=6 -quality "$2" "$B/$1.webp"; }
for i in 1 2 3; do w cajon$i 78 "-resize 760x"; done
w etiqueta 82 "-resize 640x -level 0,88% -modulate 100,88"; w placa 84 "-resize 120x"; w anilla 86 "-resize 120x"; w laton 82; w mortero 82 "-resize 340x"; w tarro 82 "-resize 300x"
w abierto 82; w armario 80; w papel 80 "-level 0,84% -modulate 100,80"
[ -f "$A/fondo.png" ] && w fondo 66 "-blur 0x2.4"
[ -f "$A/fondo-movil.png" ] && w fondo-movil 62 "-blur 0x1.8"
ls -la "$B"
