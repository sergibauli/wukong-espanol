#!/bin/sh
# Monta los giros de piezas.py: NOMBRE.webp (de frente) y NOMBRE-giro.webp (36 vistas en 6 × 6). Uso: publicar-piezas.sh CARPETA
set -e; B="$(dirname "$0")/../../public/theme/botica/piezas"; mkdir -p "$B"
for d in "$1"/*/; do n=$(basename "$d"); [ -f "$d/35.png" ] || [ -n "$BORRADOR" ] || continue
  convert "$d/00.png" -define webp:alpha-quality=90 -define webp:method=6 -quality 84 "$B/$n.webp"
  [ -f "$d/35.png" ] && montage "$d"/[0-9][0-9].png -background none -tile 6x6 -geometry 200x200+0+0 miff:- | convert - -define webp:alpha-quality=80 -define webp:method=6 -quality 74 "$B/$n-giro.webp"
done; du -ch "$B"/* | tail -1
