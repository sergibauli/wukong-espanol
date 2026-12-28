# Corto «Viaje del Rey Mono» para Douyin (44,77 s, 1343 fotogramas)

Estado: prueba pequeña (540×960) hecha; falta el visto bueno del dueño, el final común con el QR y el cálculo a 1080×1920.

- Parte de los fotogramas ya calculados del Viaje (`salida/tramos/v2-viaje-*.mp4`), puestos en `capturas/corto/f_N.jpg` (no va a git). Por cada tramo: `ffmpeg -i v2-viaje-A-B.mp4 -q:v 1 -qmin 1 -start_number A capturas/corto/f_%03d.jpg`.
- `film/corto-lista.js`: montaje (pulsos a 128 ppm) y golpes. `film/corto.js`: cámara, ondas, trozos, rayos y rótulos.
- Render: `node herramientas/servidor.cjs 8765` y `PAGINA='viaje.html?lista=corto.js&' node v2/herramientas/render.cjs CARPETA 0 44.7667 3 ESCALA` (0.5 prueba, 1 final).
- Sonido: `v2/herramientas/corto-voces.cjs` (sonidos del juego) y `v2/audio/corto-son.py`.
- Los últimos 4 s son un cartel provisional: ahí va el final común con el QR, sin precio ni dirección web.
- No se usan el dragón de piedra ni el farol del fénix.
