#!/bin/bash
# Planos de la serie para la escena «serie» (film/serie.js) → capturas/tvserie, a su resolución real (1280×720), sin ampliar ni afilar. Uso: bash herramientas/tvcorte.sh
cd "$(dirname "$0")/.."; D=capturas/tvserie; mkdir -p $D; rm -f $D/f_*.jpg; TV=${TV:-../../public/tv/rey-mono}
r() { ffmpeg -v error -y -ss $2 -i $TV/s1e0$1.mp4 -vf "$5" -frames:v $3 -q:v 1 -qmin 1 -start_number $4 $D/f_%03d.jpg; }
lento() { echo "trim=duration=$1,setpts=PTS-STARTPTS,minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=PTS*$2,fps=30"; }
r 2 17.30 84 0 null                  # coge la piedra
r 4 11.70 57 84 null                 # vuelve el guardián
r 4 14.70 57 141 "$(lento 1.12 1.72)"   # primer plano del mono
r 4 27.80 64 198 "$(lento 1.20 1.80)"   # abre la puerta de luz
r 3 34.40 89 262 null                # las tres piedras
ls $D | wc -l
