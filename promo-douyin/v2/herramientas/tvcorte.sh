#!/bin/bash
# Planos de la serie SIN mono de cerca y sin subtítulo grabado para la escena «tv» → capturas/tvcorte (200 fotogramas). Uso: bash herramientas/tvcorte.sh
cd "$(dirname "$0")/.."; D=capturas/tvcorte; mkdir -p $D; rm -f $D/f_*.jpg
r() { ffmpeg -v error -y -ss $2 -i ../../public/tv/rey-mono/s1e0$1.mp4 -vf "$5,scale=1280:720:flags=lanczos,unsharp=5:5:0.6" -frames:v $3 -q:v 2 -start_number $4 $D/f_%03d.jpg; }
r 3 10.75 40 0 "crop=1100:619:90:0"      # el templo entre nubes
r 4 12.05 46 40 "crop=760:428:0:20"      # el puño del guardián
r 3 21.70 36 86 "trim=duration=0.7,setpts=PTS*1.8,fps=30"    # se encienden los ojos de piedra
r 4 31.0 36 122 "trim=duration=0.75,setpts=PTS*1.7,fps=30,crop=720:405:280:0"   # la puerta de luz
r 2 14.25 42 158 "crop=440:248:100:255"  # la piedra
ls $D | wc -l
