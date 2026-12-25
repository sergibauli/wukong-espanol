#!/bin/bash
# Monta los trozos con el sonido: monta.sh TROZOS CARPETA_SONIDO SALIDA
set -e; T=$1; A=$2; O=$3; mkdir -p $O; : > $T/lista.txt; for f in $T/t_?????.mp4; do echo "file '$(realpath $f)'" >> $T/lista.txt; done
ffmpeg -v error -y -f concat -safe 0 -i $T/lista.txt -i $A/completa.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 3500k -maxrate 6500k -bufsize 9000k -pix_fmt yuv420p -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/promo-wukong-v2.mp4
ffmpeg -v error -y -i $O/promo-wukong-v2.mp4 -i $A/sin-musica.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $O/promo-wukong-v2-sin-musica.mp4
ls -la $O/*.mp4
# corte corto (mismos trozos que C en audio/mezcla.py)
V=$O/promo-wukong-v2.mp4; ffmpeg -v error -y -f concat -safe 0 -i $T/lista.txt -i $A/corto.wav -filter_complex "[0:v]split=4[a][b][c][d];[a]trim=0:6.5625,setpts=PTS-STARTPTS[a1];[b]trim=7.5:10.3125,setpts=PTS-STARTPTS[b1];[c]trim=80.625:85.3125,setpts=PTS-STARTPTS[c1];[d]trim=93.75:99.375,setpts=PTS-STARTPTS[d1];[a1][b1][c1][d1]concat=n=4,fps=30[v]" -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 19 -maxrate 9000k -bufsize 12000k -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O/promo-wukong-v2-corto.mp4; ls -la $O/*corto.mp4
