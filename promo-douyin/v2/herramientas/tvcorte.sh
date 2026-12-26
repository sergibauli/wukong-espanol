#!/bin/bash
# Planos de la serie SIN dragón para la escena «tv» → capturas/tvcorte (200 fotogramas). Uso: bash herramientas/tvcorte.sh
cd "$(dirname "$0")/.."; D=capturas/tvcorte; mkdir -p $D
r() { ffmpeg -v error -y -ss $2 -i ../../public/tv/rey-mono/s1e0$1.mp4 -vf "$5" -frames:v $3 -q:v 2 -start_number $4 $D/f_%03d.jpg; }
r 2 17.9 40 0 null      # coge la piedra
r 4 12.15 46 40 null    # el guardián
r 4 14.72 36 86 "trim=duration=1.0,setpts=PTS*1.25,fps=30"    # primer plano
r 4 28.25 36 122 "trim=duration=0.4,minterpolate=fps=120:mi_mode=mci"   # abre la puerta (a cámara lenta)
r 3 35.2 42 158 null    # las tres piedras
