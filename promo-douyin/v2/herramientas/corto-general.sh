#!/bin/bash
# Corto general de principio a fin, desde promo-douyin/ y con el servidor 8765 en marcha: bash v2/herramientas/corto-general.sh planos|sonido|pinta|monta CARPETA [ESCALA]
# planos: saca de las escenas ya hechas los planos sin rótulos. cg-j1 son los 200 primeros fotogramas de la pieza de juegos de la v5.
set -e; export NODE_PATH=$(npm root -g); D=$2; E=${3:-1}; mkdir -p $D
case $1 in
planos) cd v2; V='viaje.html?lista=viaje60.js,viaje60-fin.js'; p() { node herramientas/plano-limpio.cjs "$1" capturas/cg-$2 $3 $4 $5; }
  p "$V" a1 25.0 26.5 36; p "$V" a2 49.2 50.75 36; p "$V" a3 60.1 61.7 36; p "$V" c1 41.9 44.2 36; p "$V" c2 54.9 56.6 36; p "$V" c3 64.2 65.6 38; p "$V" b1 6.2 13.7 78; p "$V" b2 32.1 34.8 50
  p index.html i1 4.4 7.0 90; p index.html d2 138.5 139.6 32; p index.html d2b 140.85 142.0 26; p index.html d4 152.0 154.1 54; p index.html e1 82.2 84.9 46; p index.html e2 85.3 87.2 48; p index.html f1 103.9 105.35 34; p index.html f2 101.6 103.6 64
  echo "falta cg-j1: ffmpeg -i v5-juegos-20.mp4 -frames:v 200 -start_number 0 -q:v 2 capturas/cg-j1/f_%03d.jpg";;
sonido) (cd $D && python3 $OLDPWD/v2/audio/corto-general.py $D/corto-general.wav);;
pinta) PAGINA='viaje.html?lista=corto-general.js&' node v2/herramientas/render.cjs $D/t 0 33.7667 4 $E;;
monta) (cd $D/t; ls t_*.mp4 | sed "s/.*/file '&'/" > l.txt); W=$(python3 -c "print(round(1080*$E/2)*2)"); H=$((W*16/9)); G=$(ffmpeg -hide_banner -i $D/corto-general.wav -af ebur128 -f null - 2>&1 | grep 'I:' | tail -1 | awk '{print -14.1-$2}')
  ffmpeg -v error -f concat -i $D/t/l.txt -i salida/tramos/corto-final-qr.mp4 -i $D/corto-general.wav -filter_complex "[0:v]fps=30,scale=$W:$H,setsar=1[a];[1:v]fps=30,scale=$W:$H:flags=lanczos,setsar=1[b];[a][b]concat=n=2:v=1[v];[2:a]volume=${G}dB,alimiter=limit=0.8:level=false:attack=2:release=60[s]" -map '[v]' -map '[s]' -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 256k -ar 48000 -y $D/corto-general.mp4;;
esac
