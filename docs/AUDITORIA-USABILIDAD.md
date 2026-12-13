# Auditoría de usabilidad · Wukong Español

Fecha: 21-11-2026 · Rama `claude/auditoria-usabilidad` · Prioridad: móvil (390×844 y 360×780), después escritorio (1366×860).

## Método

- App en local (`VITE_SIN_CLERK=1 npm run dev`, sesión de pruebas) y build de producción (`vite preview`).
- Recorrido automático con Playwright de **46 rutas × 2 tamaños** (móvil táctil y escritorio): errores de consola, desbordes (`scrollWidth > clientWidth`), objetivos táctiles < 44 px, botones sin nombre accesible, texto renderizado y capturas.
- **Partida real de los 17 juegos** en 390×844, 360×780 y 1366×860: elegir unidad → pantalla de juego → elementos tapados por la barra inferior, objetivos < 44 px. Rondas jugadas a mano (Ahorcado, Kahoot, Memory, Palabra desordenada) para ver el feedback de acierto/fallo.
- Navegación: scroll al cambiar de pantalla y al volver atrás, rutas rotas, gesto de deslizar entre secciones.
- Rendimiento con red «4G lenta» (150 ms, 1,6 Mbit/s) y CPU ×4: carga, LCP, CLS, bytes transferidos.

## Resultado general

| Medida | Resultado |
|---|---|
| Desbordes horizontales | **0** en 46 rutas × 2 tamaños y en los 17 juegos |
| Errores de consola / excepciones | **0** |
| CLS (cambio de diseño) | **0** en `/ruta`, `/juegos`, unidad y partidas |
| Carga en 4G lenta + CPU ×4 | ~2,5 s hasta `load`; 0,8–1,4 MB transferidos |
| LCP en 4G lenta | 2,4 s (partida) · 4,6 s (`/ruta`) · 6,3 s (`/juegos`) · 6,7 s (unidad) — lo marcan imágenes **decorativas** de fondo |

La base es sólida (trabajo previo de v14 y «móvil · juegos»): no hay pantallas rotas por desborde ni errores. Los problemas reales estaban en la **barra inferior durante las partidas**, la **gestión del scroll** y **enlaces rotos**.

## Hallazgos priorizados (impacto × esfuerzo)

| # | Impacto | Esfuerzo | Dónde | Hallazgo | Estado |
|---|---|---|---|---|---|
| 1 | Alto | Bajo | Todas las partidas (móvil) | La barra inferior fija (≈90 px) seguía visible jugando: tapaba la fila Q–T del teclado de la **Ruleta**, el botón **«Repartir cartas»** de la Brisca y las disposiciones de **Fichas del palacio**. | ✅ **Modo partida**: en < 1024 px la barra se retira dentro de `/juegos/<juego>` salvo en la elección de unidad (`.jeu`). Cada juego conserva su «←» y la barra superior. |
| 2 | Alto | Bajo | Navegación global | Sin gestión de scroll (HashRouter no trae `ScrollRestoration`): una pantalla nueva podía abrirse a media altura y al volver atrás se perdía la posición (p. ej. lista de unidades, pabellón de juegos). | ✅ `GestorScroll`: arriba al entrar; al volver (atrás/adelante) recupera la posición, reintentando mientras carga la página diferida. |
| 3 | Alto | Bajo | Rutas desconocidas (`#/loquesea`, enlaces viejos) | Pantalla **vacía** con la barra superior e inferior del tema antiguo (azul/morado). | ✅ Ruta comodín → `/ruta` (sin sesión, a la portada). |
| 4 | Medio | Bajo | Brisca (móvil) | El botón principal «Repartir cartas» quedaba fuera de la pantalla bajo el abanico y las reglas. Además `position: sticky` no funcionaba en ningún juego porque `.app-stage` tenía `overflow: hidden`. | ✅ `.app-stage` con `overflow: clip` (mismo recorte) y botón fijo abajo en ≤ 600 px. |
| 5 | Medio | Bajo | Palabra desordenada y demás juegos con el Rey Mono | El bocadillo del Rey Mono tapaba «Comprobar». | ✅ Sin barra inferior, el Mono baja al borde de la pantalla. |
| 6 | Medio | Bajo | Ruleta (móvil) | Rueda grande: el teclado no cabía en la primera pantalla (390×844). | ✅ Rueda ~12 % más pequeña en ≤ 600 px; a 390×844 cabe el teclado completo. A 360×780 asoman 2 filas (al girar, la rueda se compacta). |
| 7 | Medio | Bajo | Gesto de deslizar entre secciones | Recorría un orden distinto al de la barra (`/dashboard → /examenes → /diccionarios…` e incluso `/consejos`, `/ayudas`, ocultas en el menú) y podía dispararse dentro de filas deslizables. | ✅ Mismo orden que la barra inferior (Aprender → Unidades → Práctica → Juegos → TV); se ignora en filas con scroll horizontal y en `canvas`. |
| 8 | Medio | Bajo | Objetivos táctiles en partidas | Pistas de la Sopa 40 px, «Escuchar» de Palabra desordenada 40 px, acciones del UNO 40 px, cabecera del Viaje del Rey Mono 40 px, barra del Pinball 34–36 px. | ✅ 44 px en < 1024 px. |
| 9 | Medio | Bajo | Juegos clásicos con `?m=N` | Abrir a mano (o desde otra pestaña) dos URL `#/juegos/x?m=N` seguidas: la segunda mostraba el selector en vez de la partida (clave «default» compartida). | ✅ La entrada se identifica por clave + ruta. |
| 10 | Medio | Alto | Rendimiento | CSS inicial de **852 KB (161 KB gzip)**; `app.css` (Tailwind compilado, 246 KB) tenía 2.091 de 2.732 clases sin uso. | ✅ Purga al compilar (`scripts/vite-purga-tailwind.mjs`) y hojas de sección con prefijo propio (`v12-examenes`, `v12-juegos-dicc`, `v12-clases`) movidas a sus páginas: CSS inicial **580 KB · 117 KB gzip** (−32 % / −27 %). Comparación píxel a píxel de 18 pantallas × 2 tamaños y recorrido en distinto orden de visita: idénticas. `v12-unidad` se queda en el paquete inicial: comparte elementos con `v13-pergamino` y moverla invertiría su orden. |
| 11 | Medio | Bajo | LCP | El LCP lo marcaban fondos decorativos que se descubrían tarde (`dragon-luz.webp` del pabellón, `papel.jpg` del mapa de la unidad, `saluda.webp` en la ruta). | ✅ `src/lib/precargaLcp.js`: `<link rel=preload fetchpriority=high>` según la ruta de entrada. 4G lenta + CPU ×4: `/ruta` 4,6 → 3,7 s; `/juegos` 6,3 → ~2,5 s. |
| 11b | Alto | Bajo | 8 juegos (Brisca, Dragón de jade, Fichas del palacio, Mapa mental, Palacio de las palabras, Pincel mágico, Teatro, Viaje del Rey Mono) | `contenidoJuego.js` importaba `ALL_MODULES`: para jugar una unidad se descargaban las 90 unidades completas (~1,4 MB transferidos). *Corrección: la página de unidad ya cargaba solo su unidad; su LCP lo marcan las imágenes del mapa.* | ✅ `unidadJuego.js` + `<ConUnidadJuego>` (App.jsx): solo se descarga la unidad del juego (trozo `unidad-NN`). 4G lenta + CPU ×4, tiempo hasta ver la partida: Brisca 9,0 → 4,9 s · Teatro 8,9 → 4,8 s · Fichas 8,0 → 4,9 s · Viaje 8,0 → 5,1 s; 1,3–1,45 MB → ~0,6 MB. |
| 12 | Bajo | Bajo | Teclados de Ruleta/Ahorcado | Teclas de 28–31 px de ancho × 44 px de alto (como un teclado del sistema). | Aceptado: 10 teclas por fila no caben a 44 px en 360 px. |
| 13 | Bajo | Bajo | Barra superior móvil | Logo y «Salir» a 40×40 px. | ⏳ Pendiente (otra sesión rehace portada/marco). |
| 14 | Medio | Bajo | Diccionario | En móvil, 70 objetivos < 44 px: índice A–Z (40 px), estrella «Guardar en Memoria» (40 px), buscador (42 px), sugerencias «Prueba» (40 px); en tableta horizontal A–Z 34 px y estrella 31 px. | ✅ 44 px en toda pantalla táctil (`pointer: coarse`), también tabletas; la estrella conserva su tamaño visible (borde transparente). Escritorio con ratón sin cambios. |
| 15 | Alto | Bajo | Elegir unidad de los juegos (todas las partidas pasan por aquí) | En móvil la primera unidad aparecía a ~650 px (cabecera grande + 4 puertas de 92 px + «Mezcla todo» + buscador). | ✅ Compactado en ≤ 600 px: primera unidad a ~440 px (390×844) y ~455 px (360×780); se ven 3–4 unidades sin desplazar. Escritorio igual. |
| 16 | Bajo | Bajo | Feedback «哦不!» (`Mascot.jsx`) | Tarjeta con degradados del tema antiguo (verde/azul/naranja). No bloquea toques (`pointer-events: none`). | ⏳ Pendiente de rediseño imperial. |

## Bloque 5 · fluidez y acabado (21-11-2026)

| Cambio | Detalle | Verificación |
|---|---|---|
| Fuentes propias | Cinzel, Unbounded, Plus Jakarta Sans, JetBrains Mono y Source Serif 4 en `public/fuentes/` (variables, latino, 25–50 KB). Antes dependían de Google Fonts, **bloqueado en China**: allí la app se veía con fuentes del sistema. Precarga de las dos de la primera pantalla y caché offline de la PWA. | Capturas idénticas a las de Google Fonts |
| Purga de Tailwind | Ver hallazgo 10. | 42 capturas sin diferencias |
| Recálculos de estilo forzados | `GestorScroll`, la cámara 3D de la ruta y `movilLigero` leían la posición de scroll en cada evento: el navegador recalculaba estilos a mitad de fotograma. Ahora se lee una vez por fotograma o al parar. | Traza en `/ruta` (CPU ×4, 3 s de scroll): estilos forzados 1.073 → 630 ms; los manejadores de scroll salen de los costes principales |
| Precarga de juegos | Fichas del palacio, Viaje, Pincel, Pinball y Turbo-kart se precargan al tocar su enlace (los demás ya lo hacían); los datos de la unidad empiezan a bajar al tocar la tablilla. | — |
| Aviso de acierto/fallo («很好! / 哦不!») | Colores imperiales: jade y laca con filete de oro (antes verde-cian-azul y rojo-naranja-rosa del tema antiguo). | Captura en Ahorcado |
| Barra superior móvil | Logo, marcador, idioma y «Salir» a 44 px sin cambiar la altura de la barra (56 px). | Medido a 360 y 390 px |
| Bocadillo del tutor | Se cierra al desplazarse o tocar fuera; ya no tapa fichas del Diccionario ni otras pantallas. | — |

Nota: los fps medidos aquí (Chromium sin GPU) no cambian de forma apreciable; la mejora se ve en la traza (menos trabajo forzado en el hilo principal), que en un móvil con GPU se traduce en un scroll más estable. La ruta sigue construyendo cada unidad (~500 nodos) al acercarse: es intencionado para no cargar el DOM entero.

## Bloque 6 · lo pendiente (21-11-2026)

| Cambio | Detalle | Verificación |
|---|---|---|
| Estilos de sección fuera del paquete inicial | Ver hallazgo 10. | 36 capturas + orden de visita alterado: 0,00 % de diferencia |
| Cámara 3D de la ruta sin «layout thrashing» | `esMovil()` leía `window.innerWidth` (y `objetivo()` `innerHeight`) por tablero en cada fotograma, entre escrituras de transformaciones; ahora se cachea / se lee una vez por fotograma, y las medidas de los tableros se agrupan antes de escribir. | Perfil de CPU al cargar `/ruta`: `esMovil` 210 ms → 0 |
| Panel lateral de la ruta en móvil | ~800 nodos al final de la página: `content-visibility: auto` (no se calcula hasta acercarse). | Capturas idénticas; se ve bien al llegar |
| Probado y descartado | Construir solo la unidad actual al cargar (no sus vecinas): sin mejora medible. Desactivar el ángulo de cámara ligado al scroll en táctil: sin mejora medible. Ambos revertidos. | — |

Límite de la medición: aquí Chromium pinta sin GPU y los fps de desplazamiento varían ±30 % entre ejecuciones del mismo build; solo se dan por buenas las mejoras que se ven en perfiles y trazas. La ruta sigue siendo la pantalla más rica (3 unidades construidas con ~1000 nodos y ~40 animaciones visibles): aligerarla más ya sería quitar decoración, decisión de diseño.

## Bloque 7 · contenido por unidad y segunda auditoría de juegos (21-11-2026)

### Contenido: solo la unidad elegida

Validador en Node contra los datos reales de las 90 unidades (vocabulario, teoría, diálogos y ejercicios).

| Juego | Hallazgo | Corrección |
|---|---|---|
| Kahoot | El banco de preguntas de «Emociones» estaba asignado a la **U26** (Tiempo libre) y, duplicado, a la **U56** (Banco): 40 preguntas de otro tema. | El banco pasa a la U69 (Emociones), la suya; la 26 y la 56 generan sus preguntas con su propio vocabulario. |
| Kahoot | En 267 de 1.180 preguntas, 417 opciones incorrectas eran palabras de **otras unidades** («Por favor», de la U2, en la U1). | Se cambian al empezar por expresiones de la unidad con forma parecida (pregunta por pregunta, mismo nº de palabras) y nunca sinónimos de la respuesta. Simulación sobre todo el banco: 0 opciones ajenas. Las formas erróneas inventadas («Yo llamo») no son de ninguna unidad y se quedan. |
| Pincel mágico | 54 de 90 unidades tenían menos de 4 palabras dibujables y se completaban con palabras **de otras unidades del nivel**. | Solo dibujos de la unidad (partida corta si hay pocos). Las unidades sin ninguno se marcan en el selector («Sin palabras para dibujar») y no se pueden abrir. |
| Dragón de jade, Pinball, Brisca, Viaje del Rey Mono | Con menos de 8 palabras (U47) se rellenaba con otras unidades. | Umbral a 4: ninguna de las 90 unidades lo necesita. |
| Fichas del palacio | Con poco contenido, «respaldo» de todas las unidades. | Repite parejas de la unidad (ya lo hacía después del respaldo). |
| Pestaña de juegos de la unidad | Ofrecía «Palacio de las palabras», que es libre (todo el diccionario). | Fuera de esa lista; se juega desde el pabellón. |
| Ruleta, Ahorcado, Memory, Sopa, Palabra desordenada, UNO, Teatro, Mapa mental, Turbo-kart | Correcto: ya usaban solo la unidad (Turbo-kart solo pide otras unidades para opciones falsas cuando le faltan, y ninguna unidad llega a ese caso). | — |

### Usabilidad y fluidez (17 juegos × móvil 390×844 con CPU ×4 y escritorio 1366×860)

Prueba de estrés: 12–25 s por juego de toques, teclas y gestos al azar sobre lo que está en pantalla («mono test»), midiendo errores, salidas inesperadas del juego, fotogramas y bloqueos del hilo principal. Además: solapes de controles (`elementFromPoint`), botón principal visible en la primera pantalla y teclado en escritorio.

| # | Gravedad | Hallazgo | Corrección |
|---|---|---|---|
| J1 | **Alta** | Dragón de jade (y cualquier juego con flechas/espacio): la página se desplazaba con el teclado; «Pausa» quedaba bajo la barra superior **encima de «Salir»**, y un toque **cerraba la sesión** del alumno (reproducido 30 veces). | El juego bloquea flechas y espacio mientras dura la partida; en el móvil «Salir» no está en la barra superior durante las partidas; cerrar sesión pide confirmación siempre («¿Cerrar sesión? · 确定要退出登录吗？»). |
| J2 | Alta | Fichas del palacio: el botón para empezar estaba a ~1.500 px en el móvil y ~1.000 px en escritorio (no se veía en ningún tamaño). Palacio de las palabras: ~1.200 px en el móvil. | Botón fijo abajo mientras se lee la introducción: visible en la primera pantalla en 360, 390 y 1366 px. |
| J3 | Media | Ruleta, Ahorcado, Kahoot, Memory, Sopa, Palabra desordenada y UNO: la cuadrícula del suelo 3D animaba `background-position` y el navegador repintaba la capa entera en cada fotograma (Ruleta: 1,26 s de cada 3 s solo rasterizando, con el juego parado). | La cuadrícula se mueve con `transform` (GPU) en una capa propia; mismo aspecto (comparación de capturas). Ruleta: rasterizado 1.261 → 128 ms. |
| J4 | Baja | Barra de tiempo de Ruleta y Ahorcado animaba `width` (diseño en cada segundo). | `transform: scaleX`. |
| J5 | Info | UNO: las cartas de la mano se solapan (abanico); zona tocable de cada carta 44–66 px en móvil. | Correcto (≥ 44 px). |
| J6 | Info | Turbo-kart a 1–2 fps aquí: es 3D con WebGL y este navegador de pruebas no tiene GPU. Se monta y responde sin errores. | Probar en un móvil real. |

Resultado de la prueba de estrés tras los cambios: **0 errores de JavaScript, 0 salidas inesperadas y 0 desbordes** en los 17 juegos en móvil y escritorio. Navegación (unidades → unidad → juego → atrás ×2 → barra → juego → elegir unidad → atrás ×2 → ruta inventada): todo vuelve a la pantalla y posición correctas, sin pantallas vacías.

## Bloque 8 · lección, «atrás» y teclado del móvil (04-12-2026)

| # | Gravedad | Hallazgo | Corrección |
|---|---|---|---|
| L1 | **Alta** | «Atrás» del móvil (y el botón del sistema en la app Android) con una lección abierta: no cerraba la lección, sacaba de la unidad y se perdía la lección. Con la hoja «Más» abierta cambiaba de sección. | `src/lib/capaAtras.js` (`useCapaAtras`): al abrir una capa se añade una entrada al historial con la misma URL; «atrás» la cierra. Aplicado a la lección, la hoja «Más» y la ficha de clase de la ruta. `GestorScroll` no mueve el scroll en esas entradas. Probado: atrás cierra la lección y la página sigue en la misma posición. |
| L2 | Media | Salir de una lección a medias (✕) borraba el progreso sin avisar. | Con algún paso hecho, ✕ o «atrás» piden confirmación («¿Salir de la lección?»). En el primer paso o al terminar, sin preguntar. |
| L3 | Media | Teclado del móvil: Chrome Android por defecto lo pone encima de la página; los botones fijos abajo («Comprobar», «Enviar») quedaban tapados al escribir (Pincel, expresión escrita, tutor). | `interactive-widget=resizes-content` en el viewport; mientras se escribe (`html.escribiendo`) la barra inferior y el Rey Mono flotante se apartan y el campo se centra si quedó tapado. En la app Android, `adjustResize` (rama `claude/android-teclado`, se publica junto con la firma del APK). |
| L4 | Baja | Lección: «Salir» 42 px, «Escuchar» 39–40 px, «Pista» 29 px de alto. | 44 px. |
| L5 | Info | Examen oficial: «atrás» sale del examen, pero las respuestas se guardan como borrador y se recuperan al volver. | Correcto. |
| L7 | Media | Sala de examen (móvil): tablero de preguntas 42 px, reloj (pausa/reinicio) y tamaño de letra 40 px, modo Práctica/Examen 42 px; práctica por prueba: 10 botones de audio sin nombre accesible. Mi progreso: filtros 40 px. | 44 px en pantallas táctiles; `aria-label` «Escuchar · 听: palabra». 0 objetivos pequeños y 0 botones sin nombre en las tres pantallas. |
| L6 | Info | Servidor de desarrollo: se caía (ENOSPC) por vigilar las copias de trabajo de agentes y los audios. | `server.watch.ignored` en `vite.config.js`. |

Lección completa recorrida en 390×844: sin desbordes, sin botones fuera de pantalla, sin errores.

## Antes / después

| | Antes | Después |
|---|---|---|
| Ruleta (390×844) | ![](auditoria-usabilidad/antes-ruleta.jpg) | ![](auditoria-usabilidad/despues-ruleta.jpg) |
| Brisca (390×844) | ![](auditoria-usabilidad/antes-brisca.jpg) | ![](auditoria-usabilidad/despues-brisca.jpg) |
| Ruta inexistente | ![](auditoria-usabilidad/antes-ruta-rota.jpg) | Redirige a «Aprender» |
| Palabra desordenada | Bocadillo sobre «Comprobar» | ![](auditoria-usabilidad/despues-scramble.jpg) |
| Elegir unidad (390×844) | ![](auditoria-usabilidad/antes-elegir-unidad.jpg) | ![](auditoria-usabilidad/despues-elegir-unidad.jpg) |

## Juegos: estado tras la auditoría (móvil 390×844)

Los 17 juegos se abren, eligen unidad y llegan a la partida sin errores ni desbordes. Feedback inmediato comprobado: Ahorcado (teclas verdes/atenuadas + «哦不!»), Memory (fichas giradas + aviso), Kahoot (cuenta atrás + respuesta). Todos tienen «←» visible arriba.

| Juego | Antes | Ahora |
|---|---|---|
| Ruleta | Teclado bajo la barra | Visible entero |
| Brisca | «Repartir cartas» oculto | Fijo abajo |
| Fichas del palacio | Disposiciones bajo la barra | Sin barra |
| Sopa, UNO, Palabra desordenada, Viaje, Pinball | Botones de 34–40 px | 44 px |
| Kahoot, Memory, Dragón de jade, Mapa mental, Teatro, Pincel, Turbo-kart, Palacio, Ahorcado | Correctos | Más espacio útil (sin barra) |

## Ficheros tocados

- `src/components/layout/GestorScroll.jsx` (nuevo) · `src/App.jsx` (gestor de scroll, ruta comodín, gesto de deslizar)
- `src/components/layout/LightShell.jsx` (marca `html.en-juego`) · `src/lib/clasesRaiz.js` (marca `hay-jeu`)
- `src/components/juegos/SelectorTemaJuego.jsx` (arranque con `?m=N`)
- `src/styles/usabilidad.css` (nuevo, cargado tras `movil-marco.css`)
- `src/lib/precargaLcp.js` (nuevo) · `src/main.jsx`
- `src/lib/unidadJuego.js` (nuevo) · `src/lib/contenidoJuego.js` · `src/App.jsx` (`ConUnidadJuego`)

Publicado en `main`: bloque 1 (21-11-2026) bloque 2 (elegir unidad compacto + precarga LCP) bloque 3 (juegos con solo su unidad) y bloque 4 (Diccionario a 44 px).

## Pendiente y decisiones para el dueño

1. **CSS inicial (161 KB gzip, bloqueante)**: mover las hojas de cada sección a su página diferida reduciría la primera carga a la mitad, pero cambia el orden de la cascada y obliga a revisar todas las pantallas. Propuesta: hacerlo por secciones (TV, Diccionario, Pronunciación primero), con capturas antes/después.
2. Si se quiere aligerar más la ruta en móviles modestos: menos decoración animada por unidad (decisión de diseño).

## Bloque 9 · App Android con aspecto nativo (v2.1)
- Capa nativa (`src/lib/capacitorNativo.js`): botón «atrás» del sistema (cierra capas, vuelve, «pulsa otra vez para salir» en inicio), vibración háptica, teclado (`html.escribiendo`, `--teclado`), bienvenida oculta al pintar, barra de estado oculta en juegos, pantalla «Sin conexión» propia (`android-web/error.html`), texto sin zoom del sistema (`MainActivity`), `adjustResize`.
- Interfaz de app (`src/styles/app-nativa.css`, `html.app-nativa` en el APK y `html.es-app` en la PWA instalada; probar en escritorio con `?nativa=1`): barra superior con «←» y título, pestañas tipo Material 3, carril lateral en horizontal y tableta, hoja «Más» nativa, esqueleto de carga, transiciones entre pantallas, sin selección, rebote ni barras de desplazamiento.
- Adaptación por secciones (móvil tumbado 844×390, tableta 768/1024): cabeceras compactas, lección y ejercicios en dos columnas, marcador de juegos en una franja. Escritorio sin cambios (diferencia de píxeles 0).

## Bloque 10 · Modo app Material 3 (solo dentro del APK, `html.app-nativa`)
- Barra inferior y superior Material 3 con iconos SVG propios (`src/components/app/`), hojas inferiores, ripple, snackbar, tirar para recargar, botón «Continuar», pantalla `#/ajustes`.
- Inicio, Unidades, unidad, lección, Juegos y DELE con diseño propio de app (`src/styles/app-pantallas.css`, `src/components/pantallas-app/`). Web de escritorio y móvil sin cambios.
- Corregido: empezar una lección desde la ficha de la clase la cerraba al instante (`capaAtras.js`).
- El APK sigue cargando la web publicada (empaquetado local preparado aparte, sin activar).
