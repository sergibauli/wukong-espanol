# Corto «Viaje del Rey Mono» para Douyin (44,77 s, 1343 fotogramas)

Estado: prueba pequeña (540×960) hecha; con el final del QR; faltan el visto bueno del dueño y el cálculo a 1080×1920.

- Parte de los fotogramas ya calculados del Viaje (`salida/tramos/v2-viaje-*.mp4`), puestos en `capturas/corto/f_N.jpg` (no va a git). Por cada tramo: `ffmpeg -i v2-viaje-A-B.mp4 -q:v 1 -qmin 1 -start_number A capturas/corto/f_%03d.jpg`.
- `film/corto-lista.js`: montaje (pulsos a 128 ppm) y golpes. `film/corto.js`: cámara, ondas, trozos, rayos y rótulos.
- Render: `node herramientas/servidor.cjs 8765` y `PAGINA='viaje.html?lista=corto.js&' node v2/herramientas/render.cjs CARPETA 0 44.7667 3 ESCALA` (0.5 prueba, 1 final).
- Sonido: `v2/herramientas/corto-voces.cjs` (sonidos del juego) y `v2/audio/corto-son.py`.
- Los últimos 4 s (fotogramas 1223–1342) son el final común: `salida/tramos/corto-final-qr.mp4` de la rama claude/promo-douyin-v2 (9a1e5cfa). Se une con `v2/herramientas/corto-une.sh RENDER QR.mp4 SONIDO.wav SALIDA.mp4 ANCHO CRF`, que también iguala el color.
- No se usan el dragón de piedra ni el farol del fénix.

## Prueba 3 (puente del arcoíris y duelo más fuerte)
- La nube de montaje se cambió por la partida real: casilla del arcoíris, 6 → 12. Con la web de main en el 5191: `LISTA=arco:5:6 MAXF=260 ESC=3 node viaje60.cjs casillas TOMA` (181 fotogramas) y `python3 v2/herramientas/corto-puente.py TOMA v2/capturas/corto` (fotogramas 2489 en adelante).
- Duelo: golpes con más fuerza, un instante de parada en el bastón y la ventisca, y el rayo final dura 2 pulsos más, con dos rayos de réplica y cámara lenta. La pregunta dura 2 pulsos menos: el total no cambia.
- Descartado: fotogramas de golpe en blanco y negro (ensucian las caras).
