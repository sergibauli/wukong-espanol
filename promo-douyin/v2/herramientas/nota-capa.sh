#!/bin/bash
# La nota de la clave, en capa aparte, sobre los trozos de los exámenes: nota-capa.sh CARPETA_RENDER NOTA.png CARPETA_SALIDA
# Solo rehace los trozos donde se ve (33,775–43,775 y 48,975–54,075 s); los demás son enlaces. Para quitarla, montar con CARPETA_RENDER.
set -e; mkdir -p "$3"
for f in "$1"/t_?????.mp4; do b=$(basename "$f"); k=$((10#${b:2:5})); a=$(python3 -c "print($k/30)"); o="$3/$b"; rm -f "$o"
  if python3 -c "import sys;a=$k/30;b=a+2;sys.exit(0 if a<43.8 and b>33.7 or a<54.1 and b>48.9 else 1)"; then
    # alfa de la nota en cada fotograma: 0,3 s de entrada y de salida
    A="(min(1\,max(0\,(T-33.775)/0.3))*min(1\,max(0\,(43.775-T)/0.3))+min(1\,max(0\,(T-48.975)/0.3))*min(1\,max(0\,(54.075-T)/0.3)))"
    ffmpeg -v error -y -i "$f" -loop 1 -framerate 30 -i "$2" -filter_complex "[0]setpts=N/30/TB+$a/TB[v];[1]setpts=N/30/TB+$a/TB,format=yuva444p,geq=lum='p(X,Y)':cb='p(X,Y)':cr='p(X,Y)':a='alpha(X,Y)*$A'[n];[v][n]overlay=shortest=1:format=yuv444,setpts=PTS-STARTPTS,format=yuv420p" -r 30 -c:v libx264 -preset veryfast -crf 8 -threads 4 "$o"
  else ln -s "$(realpath "$f")" "$o"; fi; done
