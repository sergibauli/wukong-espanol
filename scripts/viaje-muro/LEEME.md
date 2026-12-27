# Pared pintada del Viaje del Rey Mono (`public/juegos/viaje/muro.webp`)

> Desde la v59 el juego no usa `muro.webp` (la torre es de cristal, ver `piedra.js`). Se conserva por si se quiere volver a pintar la pared.
1. `1-laminas.cjs`: saca láminas de la torre 3D desde cámaras fijas. Se repintan en Doubao sin mover la forma.
2. `2-registra.py`: alinea cada pintura con su lámina (error < 1 px).
3. `3-proyecta.cjs`: proyecta la pintura sobre la malla y la despliega en vueltas × altura. Necesita un `_three.js` temporal en `src/pages/juegos/viaje` con `export * from "three"`.
4. `4-une.py` y `5-rellena.py`: juntan las vistas y tejen los huecos con la propia pintura. Después, a 4096 × 1366 y WebP 82.

Herramientas de taller: las rutas y la página de prueba (`fx.cjs`) son las de la sesión que lo hizo; ajústalas antes de usarlas.
