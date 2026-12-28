#!/bin/bash
# Une el corto: 1223 fotogramas del render + el final común con el QR (120), con corte seco, y el sonido.
# Uso: corto-une.sh CARPETA_RENDER FINAL_QR.mp4 SONIDO.wav SALIDA.mp4 ANCHO CRF
set -e
L=$(mktemp); for t in $(ls "$1"/t_*.mp4 | sort); do echo "file '$(realpath "$t")'"; done > "$L"
ffmpeg -v error -y -f concat -safe 0 -i "$L" -i "$2" -i "$3" -filter_complex \
"[0:v]trim=end_frame=1223,setpts=PTS-STARTPTS,scale=$5:-2:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709,setsar=1,format=yuv420p[a];[1:v]setpts=PTS-STARTPTS,scale=$5:-2:flags=lanczos,setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1[v]" \
 -map '[v]' -map 2:a -r 30 -c:v libx264 -preset medium -crf "$6" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -movflags +faststart "$4"
rm "$L"
