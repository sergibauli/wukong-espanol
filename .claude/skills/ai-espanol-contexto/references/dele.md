# Exámenes DELE

- Audios de exámenes: voces de España por examen → skill `voz` (sección «Audios de los exámenes»).
- Sala de examen (oficiales, práctica): piezas en `src/components/examen/` (`SalaExamen`, `MaterialLectura`, `AudioPregunta`) y estilos `src/styles/v30-examen-*.css` (`--exs-top` = alto de la barra de la app). Un solo reproductor, `src/lib/reproductorExamen.js` (por encima de `audioExamen.jsx`); qué audio va con qué pregunta lo decide `src/lib/audioPreguntas.js`: si los datos no lo dejan claro, el audio se muestra para el grupo, nunca se adivina. `ExamRunner` (unidad, generados, deberes) solo comparte el aspecto.
- Exámenes de práctica (`/examenes/:nivel/:id`, `pages/dele/ExamDetailPage.jsx`): usan la misma sala que los oficiales (`components/examen/nueva/`, portal `.de34n`) y, encima, lo propio de cada destreza en `components/examen/taller/` (tablillas, piezas, tiras de bambú, lámina oral, dictado, balance) con `styles/v36-practica-sala.css` (prefijo `pr36-`; `data-practica` = sección). Se comprueba pregunta a pregunta. Lo hecho se guarda por examen y cuenta en `ai-espanol:practica-v1` (`lib/practica.js`; solo en ese dispositivo, no se sincroniza): de ahí salen «Seguir», el balance, las marcas de la estantería y la destreza floja de `/examenes` y `/examenes-nivel` (`styles/v36-practica-entrada.css`).
- Sala nueva de los exámenes oficiales (`#/oficial/NIVEL/N`, prefijo `de34n-`): `components/examen/nueva/` (`Marco` = cabecera, bandeja y menú; `Pliego` = lectura; `Pregunta`; `Gong` = auditiva; `Escribania` = escritura), montada en `OficialExamPage.jsx`; estilos `v34-dele-nueva-sala.css`. El arte de cada nivel se cambia solo en `v34-dele-nueva-arte.css` + `public/theme/sala/`; botones, tarjetas y fichas (cristal, color por nivel) en `v34-dele-nueva-moderna.css`; nieve y fondo vivo en `nueva/Ambiente.jsx`; guiones de los fondos en `scripts/sala-arte/`.
- Texto del audio que se ilumina (exámenes oficiales y de práctica): `components/examen/TranscripcionViva.jsx` (aspecto) + `lib/transcripcionViva.js` (lógica); tiempos por palabra en `public/audio/dele-tiempos/`, que genera `scripts/tiempos-voces-dele.mjs` a partir de los MP3 (repetir tras cambiar audios). En modo examen no se abre hasta entregar.
- Tareas de relacionar de la auditiva: el texto de las opciones y la clave salen de `src/data/oficial/enunciados.json` (correctos por audio + sobrantes), que `scripts/enunciados-dele.mjs` aplica al compilar sobre los modelos originales. Tras tocarlo: `node scripts/verificar-enunciados-dele.mjs`.
- DELE por nivel (`/oficial/A1…B2`): cada nivel es un mundo (bambú, linternas, tinta, Ciudad Prohibida) con escenario SVG (`components/dele/EscenasNivel.jsx`), partículas (`ParticulasNivel`) y tarjetas propias (`styles/dele-niveles.css`). Unidades usa los mismos mundos.

## Paisajes de los niveles (entrada y mesa de modelos)
- Las cuatro puertas (`tres/biombo.js`) y la mesa (`components/dele/PaisajeNivel.jsx`) enseñan los mismos fondos 3D que la sala de examen. Se sacan todos con `python3 scripts/sala-arte/paisajes.py` (`sala/<nivel>/paisaje.webp`, `agua.webp` y `sala/comun/puertas.webp`): si cambia un fondo, vuelve a lanzarlo y después `node scripts/esperas-3d.mjs biombo`.
- El clima (faroles, luciérnagas, chispas, bruma, grullas) es `useClima` de `examen/nueva/Ambiente.jsx`, compartido con la sala. Las grullas no salen en el examen, para no distraer.

## Sala de examen: lo añadido en v36
- `styles/v36-sala-dele.css` lo importa `nueva/Marco.jsx`: vale para la sala oficial y para la de práctica. Tras tocarlo, mira las dos.
- `Viga` con `onModo`: el rótulo es el botón que abre Práctica/Examen. `Pregunta` con `tocaComprobar`: lo dorado es «Comprobar»; al comprobar, la columna vuelve arriba y las opciones que no cuentan se ocultan.
- `useSigueAbajo` (Marco) pone `data-mas` en una columna que sigue por debajo, para desvanecer el borde.
- `nueva/Plan.jsx`, «Qué te conviene ahora» del resultado: solo datos de ese examen. Con un no apto mira únicamente los grupos que no llegan a 30; «N aciertos más» sale solo si las preguntas bastan en todos ellos. El simulacro que recomienda es el primero del nivel con esa destreza sin terminar.

## Rendimiento y clases (v37)
- Con la sala abierta (`html.de34n-abierta`) la página de debajo no se pinta (`content-visibility: hidden` en `#root`, sin seda ni nieve). La capa se quita en un `useLayoutEffect`: si no, al salir se ve un fotograma vacío.
- `useClima` va a 30 imágenes por segundo con `setTimeout` + `requestAnimationFrame`; pedir un fotograma cada vez y saltarse la mitad cuesta casi lo mismo que pintarlos todos.
- Nada de `:has(…[style*=…])`: cada cambio de estilo en línea (la seda, 30 veces por segundo) obligaba a recalcular toda la página. Las clases de raíz `hay-*` las pone `lib/clasesRaiz.js`.
- Las hojas de una pantalla siguen cargadas al pasar a otra: `.de34-…` es de las listas de práctica y `.de34g-…` del generador. Repetir un nombre rompe la segunda pantalla solo si se visitó la primera.

## Exámenes modelo (`/oficial`, `/oficial/:nivel`): lo añadido en v36
- `lib/oficialMio.js` lee lo que guarda la sala: a medias, entregado, media por destreza. «A medias» = algo hecho sin lectura y auditiva corregidas, una redacción de la última semana sin corregir, o un Examen con el reloj en marcha. Manda sobre «Te toca».
- Práctica o Examen se elige en la ficha: `/oficial/A2/4?modo=examen`. La sala lo ignora si `trabajoDe(...).hay`: nunca cambia el modo ni el reloj de un examen empezado.
- `PulsoNivel`: media de lectura y auditiva en ese nivel; solo señala la floja si hay datos de las dos.
- El paisaje usa la clase `.de34paisaje`. No la llames `.de34p`: es el prefijo de Mi progreso y sus estilos se quedan cargados al cambiar de página.
- Estilos en `styles/v36-oficial-lista.css`, encima de `v34-dele-oficial.css`.

## Herramientas con memoria (v36): audición, examinador, prueba de nivel, Mi progreso y generador
- `lib/memoriaDele.js` solo lee `ai-espanol:dele-v1`: `nivelAlumno()` (el nivel más frecuente en las últimas 60 respuestas posteriores a la prueba de nivel; con menos de 8, el de la prueba; `null` = alumno nuevo), `programasOidos()` y `oralesHechos()`. Las cinco pantallas abren por ese nivel.
- Audición guarda las tres respuestas de un programa juntas, al terminar, aunque se comprueben una a una: `programasOidos` cuenta con ello. «Oír la frase» solo sale con todo corregido, para no saltarse el límite de dos escuchas.
- `components/voz/pistasAudicion.js` dice en qué línea del diálogo está cada respuesta. Si cambia `audicion-acentos.json`, hay que repasarlo.
- El asunto de una prueba oral (`asuntoOral`) se guarda cortado a 80 letras y así se busca: no cambiar su texto, o se pierden las notas por tema.
- `/mi-dele?ver=errores` abre esa pestaña. Las tareas del plan que apuntaban a `/examenes` abren su destreza en el primer simulacro sin terminar.
- Las respuestas del generador no se guardan en `ai-espanol:dele-v1`: no mueven la media por destreza.
