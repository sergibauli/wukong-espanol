# Estado (para seguir si se corta la sesión)
Encargo en curso: actualizar el tráiler con la web nueva, que sea más espectacular, sin nada cortado al acercar, con revisor externo tramo a tramo.
- Película nueva: 125 compases (234,4 s). Tras el lago entran `torre`, `guiaviva`, `tesoros`, `teatro`, luego `dialogo` y `sala` (al final de `film/guion.js` se corre todo lo de detrás).
- Planos de cine: `blender/cine3d.py` → SALIDA/f_NNN.jpg; se enlazan como `capturas/cine-torre|teatro|puerta`.
- Clips nuevos en `herramientas/clips.cjs`: rueda, abaco, cajones, nichos (se reproduce al revés: las puertas se abren), telon.
- Sonido ya cosido para 125 compases (`audio/musica.py`, `audio/mezcla.py`).
- Juegos: 17 (se retiró Dragón de jade).
- Revisor: sesión «Revisor de arte · tráiler Wukong Español». Se le mandan tramos en `promo-douyin/salida/tramos/`.
- Reglas del revisor: en reposo todo lo legible cabe en x 60–940 e y 250–1520; un objeto sale entero o al menos un 60 %; golpes de luz solo en tres momentos.
- Hecho: cortes arreglados en juegos, cierre, diccionario, exámenes; `dialogo` rehecho con `telonv` (vertical) y voces reales marta/javier.
- 26-dic: el usuario pide «aún más espectacular» en animaciones y diseño. Render final parado (`fotogramas-s/` guarda los trozos que valían). Plan: más planos de Blender (entrada a los juegos y final), transiciones distintas por sección, cámara más atrevida.
- Sesiones de render en la nube (suben MP4 a `salida/tramos/`): cine-torre, cine-puerta, cine-lago, cine-feria, cine-mundos, cine-letras-b (fotogramas 58–115; 0–57 se hacen aquí en `$S/cine/letras`). El plano `islas` quedó descartado: vale `letras`. El teatro ya está hecho en `$S/cine/teatro`.
- Render final por trozos en `fotogramas-s/` (guion v7). Después: tramo al revisor → `herramientas/monta.sh` (1420k para bajar de 50 MB) → portada (235,3) → entrega.
- Plano `letras` (pronunciación): al juntar las dos mitades, pasar por `ffmpeg -vf eq=contrast=1.12:saturation=1.18` antes de dejarlo en `capturas/cine-letras`. Trozos a hacer después: 90–96.

## Corrección tras el informe del revisor (A 8,2 · B 7,6 · C 7,7)
- Hechos en `film/guion.js`: ruleta sin barra de menú, cartas/gong/sopa enteros (cabecera del juego tapada con `h`/`hc` en `escenario`), oral en oro, carpas (`arte/carpa.webp`), aros con chispas, tesoros en fila, 猫 a pincel (`E.ga`), lupas a líneas completas, sello 对. Piezas a cámara solo en cartas y tornillos (parejas, menos).
- Sonido: `audio/mezcla.py` baja la música antes de cada puerta y en 138–216.
- Torre definitiva: `salida/tramos/cine-torre.mp4` + filtro (contrast 1.16, saturation 1.38, colorbalance) → `$S/cine/torre2`.
- Render en curso: 138–156, 190–214, 94–112, 114–130, 12–36, 42–52. Después: letras, lago, puerta y mundos; reenviar al revisor.
