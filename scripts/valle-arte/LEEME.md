# Arte del Valle del eco (Pronunciación)

Se genera con Blender como módulo de Python (`pip install bpy`, 5.3) y Cycles. No hace falta para compilar la web.

1. `python valle.py f-pc.png 1920 1200 40 pc` · `python valle.py f-movil.png 960 2080 36 movil`
2. `python piezas.py roca f-roca.png 1400 560 40` · `tambor` 440×440 · `pino1..3` 260×260 · `tabla` 480×480 · `boton` y `laton` 360×144
3. `python3 exportar.py CARPETA_PNG public/theme/valle` los pasa a WebP ligero.
4. `python islas.py CARPETA_PNG 460 32` hace siete islas (ahora las usan los juegos, no el mapa); `python letras.py` saca los contornos de las letras talladas.
5. Mapa de los sonidos: `python cimas.py CARPETA 44 72` (cuatro montañas y sus máscaras) · `python ocaso.py CARPETA 1920 1200 32 pc` · `python ocaso.py CARPETA 900 1900 32 movil` · `SOLO_ENTORNO=1 python ocaso.py CARPETA 512 256 48 pc` (reflejos de las letras). Luego `node ocaso.cjs exportar CARPETA`. `node ocaso.cjs texturas` rehace las nubes y el agua. Unos 8 minutos en total.
