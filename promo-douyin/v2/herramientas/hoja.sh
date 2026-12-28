#!/bin/bash
# hoja de fotogramas sueltos: bash hoja.sh SALIDA.jpg columnas t1 t2 …  (PAGINA y ESC opcionales)
S=$1; C=$2; shift 2; D=$(mktemp -d); export NODE_PATH=$(npm root -g); node "$(dirname "$0")/vistazo.cjs" $D ${ESC:-0.35} "$@" | grep -v " ms " ; ffmpeg -v error -y -pattern_type glob -i "$D/*.jpg" -vf "tile=${C}x$(( ($# + C - 1) / C )):padding=2" -frames:v 1 $S; rm -r $D
