#!/bin/bash
# El dragón de la portada a cámara lenta y sin tirones: fotogramas 100–129 de capturas/film, por tres → capturas/portadadragon (85). Uso: bash herramientas/portada-dragon.sh
cd "$(dirname "$0")/.."; D=capturas/portadadragon; mkdir -p $D
ffmpeg -v error -y -framerate 10 -start_number 100 -i capturas/film/f_%03d.jpg -frames:v 85 -vf "trim=end_frame=30,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1" -q:v 2 -start_number 0 $D/f_%03d.jpg
