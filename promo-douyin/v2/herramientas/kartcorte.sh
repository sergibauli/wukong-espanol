#!/bin/bash
# Tráiler de los karts sin la cara del piloto (hay un único Rey Mono) → capturas/filmkart: 0–20 la recta, 76–104 el aro de fuego a cámara lenta. bash herramientas/kartcorte.sh
cd "$(dirname "$0")/.."; D=capturas/filmkart; mkdir -p $D; rm -f $D/f_*.jpg; V=../../public/turbo-kart/portada-video.mp4; E="scale=1080:1920:flags=lanczos,unsharp=7:7:0.8"
ffmpeg -v error -y -ss 4.7 -i $V -vf "fps=24,$E" -frames:v 24 -q:v 2 -start_number 0 $D/f_%03d.jpg
ffmpeg -v error -y -ss 9.42 -i $V -vf "trim=duration=0.62,setpts=PTS*2.2,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1,$E" -frames:v 34 -q:v 2 -start_number 76 $D/f_%03d.jpg
for i in $(seq 24 75); do ln -f $D/f_023.jpg $D/f_0$i.jpg; done; ls $D | wc -l
