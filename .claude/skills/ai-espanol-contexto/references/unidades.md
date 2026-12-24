# Unidades, clases y guía

- Clases (sesiones de 50–60 min dentro de cada unidad): `node scripts/build-clases.mjs` regenera `src/data/modulos/clases.json` (reparto determinista de teoría, vocabulario, diálogos, ejercicios y plus). Ejecútalo tras cambiar el contenido de una unidad o añadir unidades.
- Clases: `src/lib/clases.js` (`clasesDe`, `moduloDeClase(mod, n)` = mismo módulo filtrado a la clase n, `plusDeClase`, `progresoUnidad`). Unidad `#/modulos/modulo-N?clase=K`; progreso por clase en `dele_class_progress` (`modulo-N#cK`); la clase 1 usa los ids de lección de siempre (`mN-lI`), las demás `mN-cK-lI`.
- En la guía de cada unidad, el botón «Traducción» muestra la explicación completa debajo, en el idioma de ayuda (`TraduccionGuia` en `UnitPage.jsx`).
- Guía de la unidad: `components/unidad/salas/SalaGuia.jsx` (lectura seguida, índice y marcas de leído), `teoria.js` (texto → bloques; de los hijos de `.gx-cuerpo` depende lo leído), `GuiaBloques.jsx` (fichas), `Portada.jsx` (rótulo, capítulos y final), `Adornos.jsx` y `Mundo.jsx` (paisaje del nivel; `--s` = avance de la lectura), que se apoya en `mundoMotor.js`, `mundoNiveles.js`, `mundoDibujos.js`, `Aire.jsx` y `movimiento.js`. Estilos: `v34-unidades-teoria.css` (portada, capítulos, índice), `v34-unidades-fichas.css` (fichas) y `v34-unidades-escena.css` (paisaje). Solo se ve español; el chino sale con doble toque o «Traducción».
- Guía contada con escenas (de momento, solo la unidad 44): `components/unidad/escenas/` (`unidades.js` = qué unidades la usan, `PuntoEscenas.jsx`, `palabraGigante.js` = palabras de oro en 3D, `papel.js`) y `v34-unidades-escenas.css`. Sin WebGL o con movimiento reducido sale la versión de papel.

## Menú de unidades (`/modulos`): el sistema de planetas (v36)
- `UnidadesPage.jsx` calcula el progreso; `components/unidades/Sistema.jsx` es la pantalla (ficha, lista, búsqueda, teclado) y `sistema.js` la escena: un sol, un planeta por nivel y un país por unidad. Estilos en `v36-unidades-planeta.css`, prefijo `pla-`.
- La escena usa el motor único (`tres/EscenaBase.jsx`). Los botones de países (`data-pais`) y planetas (`data-planeta`) son DOM: la escena solo los coloca y los oculta tras el horizonte. Lo que React le pide entra en `valores`: `vuelo` cambia para ir a la unidad elegida, `sistema` para salir a los cuatro planetas, `zoom` con + y −.
- Quien no tiene progreso empieza en el sistema; los demás aterrizan donde lo dejaron. Sin WebGL, o si fallan los mapas, sale la lista (la misma que con el botón «Lista»).
- El área del planeta lleva `data-no-section-swipe`: sin eso, pellizcar en el móvil cambia de sección (App.jsx).
- El fondo está en `cielo.js` (nebulosa del color de cada nivel, galaxia, fugaces, faroles, pétalos, nieve; estelas al volar). Queda siempre detrás de los planetas. Sin personajes: el dragón 3D que hubo se quitó porque al usuario le pareció infantil.
- **Arte** en `public/theme/islas/`: `N.webp` (símbolo grande, sirve para la portada de la unidad), `N-mini.webp`, y por planeta color, costa y países. Se hace con `scripts/unidades-arte/`: `islas.py` + `temas.py` (Blender, una función por unidad), `planetas.py` y `publicar.py`, que también escribe `paises.js` (sitio de cada país; no lo edites a mano).
- Una unidad nueva necesita su función en `temas.py` y rehacer el planeta de su nivel.

## Fluidez y pruebas de la sección
- Prueba repetible: `node scripts/calidad/recorrido-unidades.cjs --base http://127.0.0.1:PUERTO/#` (con `scripts/calidad/servidor-compilado.sh`): lección entera fallando y acertando, sin vidas, recargar, «atrás», las seis salas y pestañas, diálogo, examen, minijuegos, `/clase` y sin red. Con la máquina cargada, por partes (`--solo movil --parte dentro`).
- `html.sala-abierta` (la pone `Sala.jsx` al acabar de entrar) y `html.lp-abierta`: lo de detrás no se pinta ni se anima. Una capa nueva a pantalla completa debe hacer lo mismo.
- No animes nada dentro de `.un34u-vano`: es un contenedor de medidas y cada fotograma recalcula sus estilos. La luz de la puerta que toca va en `.un34u-puerta.toca::before`.
- Sistema de planetas: `vista.nitidez(tope)` baja los puntos si al moverse no llega a ~40 imágenes por segundo; en reposo la cadencia sigue al coste de pintar y, si cada imagen pasa de 60 ms, se queda quieto hasta que se toca.
- Ejercicios (`lib/lessons.js`): `paresDe` y `choice` quitan parejas y opciones que se confunden (dos palabras con la misma traducción). No armes parejas ni opciones a mano.
- El examen de una unidad baja solo esa unidad (`generateExam`, hasta 12 unidades); el resultado para una semilla es el mismo.
