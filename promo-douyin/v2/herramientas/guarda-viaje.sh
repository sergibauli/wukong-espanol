#!/bin/bash
# Guarda el Viaje a tamaño final en trozos de menos de 95 MB: bash guarda-viaje.sh CARPETA_A CARPETA_B (renders viaje-a y viaje-b) → salida/tramos/v2-viaje-DESDE-HASTA.mp4
S=$(cd "$(dirname "$0")/../../salida" && pwd)/tramos; mkdir -p $S
g() { ls $1/t_*.mp4 | sort | awk -v a=$2 -v b=$3 -F't_' '{n=$NF; sub(/.mp4/,"",n); if (n+60>a && n+0<b) print "file \x27" $0 "\x27"}' > /tmp/gv$2.txt; I=$(head -1 /tmp/gv$2.txt | sed "s/.*t_0*//;s/.mp4'//"); I=${I:-0}
  ffmpeg -v error -y -f concat -safe 0 -i /tmp/gv$2.txt -vf "trim=start_frame=$(($2-I)):end_frame=$(($3-I)),setpts=PTS-STARTPTS" -r 30 -c:v libx264 -preset medium -crf 16 -maxrate 45M -bufsize 60M -pix_fmt yuv420p $S/v2-viaje-$2-$(($3-1)).mp4; rm /tmp/gv$2.txt; ls -l $S/v2-viaje-$2-*; }
A=$(realpath $1); B=$(realpath $2); g $A 0 420; g $A 420 800; g $A 800 1181; g $B 1181 1600; g $B 1600 2040; g $B 2040 2489
