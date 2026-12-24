#!/bin/sh
# Pasa los PNG de botica.py a WebP ligeros en public/theme/botica/. Uso: publicar.sh CARPETA_PNG
set -e; A="$1"; B="$(dirname "$0")/../../public/theme/botica"; mkdir -p "$B"
w() { convert "$A/$1.png" $3 -define webp:alpha-quality=90 -define webp:method=6 -quality "$2" "$B/$1.webp"; }
for i in A1 A2 B1 B2 ebano; do w cajon-$i 80 "-resize 760x"; done
for i in A1 A2 B1 B2; do w abierto-$i 80; done
w puerta 76 "-resize 640x"; for k in A1 A2 B1 B2; do w cielo-$k 80; done; w aro 82; w rama 82 "-resize 800x"; w farol 84 "-resize 240x"; w pincel 86 "-resize 300x"
w etiqueta 82 "-resize 640x -level 0,88% -modulate 100,88"; w placa 84 "-resize 120x"; w anilla 86 "-resize 120x"; w laton 82; w mortero 82 "-resize 340x"; w tarro 82 "-resize 300x"
w armario 82; w papel 80 "-level 0,82% -modulate 102,66,97.5"
for k in A1 A2 B1 B2; do w tablilla-$k 84 "-resize 480x"; done; w borla 82 "-resize 60x"
ls -la "$B"
