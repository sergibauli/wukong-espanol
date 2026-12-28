#!/bin/bash
# Corto general de principio a fin, desde promo-douyin/ y con el servidor 8765 en marcha: bash v2/herramientas/corto-general.sh planos|sonido|pinta|monta CARPETA [ESCALA]
# planos: saca de las escenas ya hechas los planos sin rótulos. cg-j1 son los 200 primeros fotogramas de la pieza de juegos de la v5.
set -e; export NODE_PATH=$(npm root -g); D=$2; E=${3:-1}; mkdir -p $D
case $1 in
planos) cd v2; V='viaje.html?lista=viaje60.js,viaje60-fin.js'; p() { node herramientas/plano-limpio.cjs "$1" capturas/cg-$2 $3 $4 $5; }
  p "$V" a1 25.0 26.5 36; p "$V" a3 60.1 61.7 36; p "$V" c1 41.9 44.2 36; p "$V" b1 6.2 13.7 78; p "$V" h1 48.85 50.95 42; p "$V" h2 50.95 51.75 48
  p index.html i1 4.4 7.0 90; p index.html d2 138.5 139.6 32; p index.html d2b 140.85 142.0 26; p index.html d4 152.0 154.1 54; p index.html e1 82.2 84.9 46; p index.html e2 85.3 87.2 48; p index.html f1 103.9 105.35 34; p index.html f2 101.6 103.6 64
  mkdir -p capturas/cg-p1 capturas/cg-i2; ffmpeg -v error -framerate 24 -i capturas/puertav/f_%03d.jpg -vf "trim=end_frame=88,setpts=PTS-STARTPTS,minterpolate=fps=32:mi_mode=mci:mc_mode=aobmc:me_mode=bidir,cas=0.5" -start_number 0 -q:v 2 -y capturas/cg-p1/f_%03d.jpg
  ffmpeg -v error -start_number 0 -i capturas/cg-i1/f_%03d.jpg -vf "cas=0.9,unsharp=9:9:0.9:5:5:0,eq=contrast=1.08:saturation=1.12" -start_number 0 -q:v 2 -y capturas/cg-i2/f_%03d.jpg
  CURVA='[[0,49.0],[14,49.75],[28,50.96],[29,50.99],[33,51.05],[46,51.55],[46.01,54.35],[60,54.85],[70,55.30],[71,55.33],[75,55.39],[88,56.05],[88.01,59.05],[112,59.95],[119,60.5],[126,61.39],[127,61.42],[133,61.52],[148,62.25],[148.01,64.12],[169,65.3]]' p "$V" bat 0 1 170   # el duelo, frenado en cada golpe
  echo "falta cg-vuelo: LISTA=vuelo:… PUERTO=(vite) CERCA=.55 node herramientas/viaje60.cjs casillas capturas/cg-vuelo (94 fotogramas)"
  echo "falta cg-cinep: los 74 fotogramas de public/juegos/viaje/…/cine-puente.mp4 (origin/main), desde f_000"
  echo "falta cg-puente: LISTA=puente:5:6 PUERTO=(vite) MAXF=260 node herramientas/viaje60.cjs casillas capturas/cg-puente"
  echo "falta cg-j2: cg-j1 con el cielo desenfocado entre y=170 y y=628 desde el fotograma 34 (tapa el título viejo)"
  echo "falta cg-j1: ffmpeg -i v5-juegos-20.mp4 -frames:v 200 -start_number 0 -q:v 2 capturas/cg-j1/f_%03d.jpg";;
sonido) (cd $D && python3 $OLDPWD/v2/audio/corto-general.py $D/corto-general.wav $D);;
pinta) PAGINA='viaje.html?lista=corto-general.js&' node v2/herramientas/render.cjs $D/t 0 45.9375 4 $E;;
monta) (cd $D/t; ls t_*.mp4 | sed "s/.*/file '&'/" > l.txt); W=$(python3 -c "print(round(1080*$E/2)*2)"); H=$((W*16/9)); G=$(ffmpeg -hide_banner -i $D/corto-general.wav -af ebur128 -f null - 2>&1 | grep 'I:' | tail -1 | awk '{print -14.1-$2}')
  ffmpeg -v error -f concat -i $D/t/l.txt -i salida/tramos/corto-final-qr.mp4 -i $D/corto-general.wav -filter_complex "[0:v]fps=30,scale=$W:$H,setsar=1[a];[1:v]fps=30,scale=$W:$H:flags=lanczos,setsar=1[b];[a][b]concat=n=2:v=1[v];[2:a]volume=${G}dB,alimiter=limit=0.8:level=false:attack=2:release=60[s]" -map '[v]' -map '[s]' -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 256k -ar 48000 -y $D/corto-general.mp4;;
esac
