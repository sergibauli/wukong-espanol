# Fondos de la sala de examen (arte)
- `referencia-A2.jpg`: fondo del A2 terminado. Es el listón de calidad.
- `escenas/esc-*.js`: escenas en Three.js de los cuatro niveles (geometría de partida).
- `blender/exp.cjs`: pasa una escena a GLB (ajusta las rutas absolutas del principio). `blender/lago.py`: materiales, luz y render del A2 en Blender (`pip install bpy`). `nodos.py`, `mats.py`, `sala.py`, `piezas.py`: materiales y piezas del decorado.

## A1, B1 y B2 (todo por código, sin GLB)
- `blender/a1.py` (bambú), `b1.py` (montañas a tinta) y `b2.py` (Ciudad Prohibida). Piezas comunes: `comun.py` (mallas, materiales, niebla, cámara, render), `chino.py` (tejados, dougong, faroles) y `relieve.py` (losa tallada del B2: nubes y olas; sin dragones ni figuras).
- Necesitan Python con `bpy`, `numpy` y `pillow`; el rótulo del B2, una fuente china instalada.
- Escena: `python blender/b1.py f=pc w=2560 n=32 o=salida` (`f=movil w=1080` = encuadre vertical propio). Prueba rápida: `w=720 n=8`. Un trozo al 100 %: `rec=u0,v0,u1,v1`.
- Solo el A1 lleva una segunda capa con los rayos de luz: el mismo comando con `capa=rayos`.
- Revelado a WebP con tope de peso en KB: `python blender/acabado.py salida.exr fondo.webp 2560 1600 250 clave=valor…`

| Fondo | Opciones del revelado |
|---|---|
| A1 PC | `rayos=… ray=9 raypot=1.6 rayc=#ffe2a0 curva=.25 bloom=.3 vin=.2 expo=.55 nit=.2` |
| A1 móvil | `rayos=… ray=9 raypot=1.6 rayc=#ffe2a0 curva=.25 bloom=.3 vin=.2 expo=.25 luces=.5 suave=.75 nit=0` |
| B1 PC / móvil | `expo=.3 curva=.35 bloom=.3 vin=.2 nit=.3` (móvil `nit=.2`) |
| B2 PC / móvil | `expo=.3 curva=.3 bloom=.3 vin=.2 nit=.2` (móvil `nit=.1`) |
