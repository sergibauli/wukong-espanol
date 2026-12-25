#!/bin/bash
# Hojas de fotogramas para la revisión: hojas.sh VIDEO CARPETA (una imagen por cada 9 s, un fotograma cada 0,75 s con su segundo)
set -e; mkdir -p $2; for i in $(seq 0 19); do ffmpeg -v error -y -ss $((i*9)) -t 9 -copyts -i $1 -vf "fps=4/3,scale=360:-1,drawtext=text='%{pts\:flt}':fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x2" -frames:v 1 $2/h_$(printf %03d $((i*9))).jpg & [ $((i%3)) = 2 ] && wait; done; wait; ls $2
