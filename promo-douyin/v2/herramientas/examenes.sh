#!/bin/bash
# Prueba suelta de los exámenes: examenes.sh CARPETA_RENDER SONIDO.wav SALIDA.mp4 [NOTA.png]
# Render: desde promo-douyin, PAGINA='viaje.html?lista=examenes.js&' node v2/herramientas/render.cjs CARPETA_RENDER 0 63.75 3
set -e; L=$(mktemp); for f in "$1"/t_?????.mp4; do echo "file '$(realpath "$f")'" >> "$L"; done
CO="-r 30 -c:v libx264 -preset slow -crf 15 -maxrate 14M -bufsize 20M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart"
if [ -n "$4" ]; then
  # la nota sale mientras se ve la corrección de escritura y la del oral
  ffmpeg -v error -y -f concat -safe 0 -i "$L" -i "$2" -loop 1 -framerate 30 -t 63.75 -i "$4" -filter_complex "[2]format=rgba,split[a][b];[a]fade=in:st=31.9:d=.3:alpha=1,fade=out:st=41.6:d=.3:alpha=1[n1];[b]fade=in:st=47.1:d=.3:alpha=1,fade=out:st=51.9:d=.3:alpha=1[n2];[0][n1]overlay=enable='between(t,31.9,41.9)'[x];[x][n2]overlay=enable='between(t,47.1,52.2)',format=yuv420p[v]" -map "[v]" -map 1:a $CO -t 63.75 "$3"
else ffmpeg -v error -y -f concat -safe 0 -i "$L" -i "$2" -map 0:v -map 1:a $CO -t 63.75 "$3"; fi; rm "$L"
