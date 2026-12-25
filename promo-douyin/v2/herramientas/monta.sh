#!/bin/bash
# Monta los trozos con el sonido: monta.sh TROZOS CARPETA_SONIDO SALIDA
set -e; T=$1; A=$2; O=$3; mkdir -p $O; : > $T/lista.txt; for f in $T/t_?????.mp4; do echo "file '$(realpath $f)'" >> $T/lista.txt; done
ffmpeg -v error -y -f concat -safe 0 -i $T/lista.txt -c:v libx264 -preset slow -b:v 1760k -maxrate 6500k -bufsize 9000k -pix_fmt yuv420p -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -pass 1 -passlogfile $T/pase -an -f null /dev/null
ffmpeg -v error -y -f concat -safe 0 -i $T/lista.txt -i $A/completa.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1760k -maxrate 6500k -bufsize 9000k -pix_fmt yuv420p -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -pass 2 -passlogfile $T/pase -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/promo-wukong-v2.mp4
ffmpeg -v error -y -i $O/promo-wukong-v2.mp4 -i $A/sin-musica.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/promo-wukong-v2-sin-musica.mp4
ls -la $O/*.mp4
