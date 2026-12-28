#!/bin/bash
# Prueba suelta de los exámenes: examenes.sh CARPETA_RENDER SONIDO.wav SALIDA.mp4 [NOTA.png]
# Render: desde promo-douyin, PAGINA='viaje.html?lista=examenes.js&' node v2/herramientas/render.cjs CARPETA_RENDER 0 65.625 3
set -e; L=$(mktemp); for f in "$1"/t_?????.mp4; do echo "file '$(realpath "$f")'" >> "$L"; done
CO="-r 30 -c:v libx264 -preset slow -crf 15 -maxrate 10500k -bufsize 16M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart"
if [ -n "$4" ]; then
  # la nota sale mientras se ve la corrección de escritura y la del oral
  ffmpeg -v error -y -f concat -safe 0 -i "$L" -i "$2" -loop 1 -framerate 30 -t 65.625 -i "$4" -filter_complex "[2]format=rgba,split[a][b];[a]fade=in:st=33.775:d=0.3:alpha=1,fade=out:st=43.475:d=0.3:alpha=1[n1];[b]fade=in:st=48.975:d=0.3:alpha=1,fade=out:st=53.775:d=0.3:alpha=1[n2];[0][n1]overlay=enable='between(t,33.775,43.775)'[x];[x][n2]overlay=enable='between(t,48.975,54.075)',format=yuv420p[v]" -map "[v]" -map 1:a $CO -t 65.625 "$3"
else ffmpeg -v error -y -f concat -safe 0 -i "$L" -i "$2" -map 0:v -map 1:a $CO -t 65.625 "$3"; fi; rm "$L"
