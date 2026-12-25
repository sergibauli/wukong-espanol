# Relevo · juegos de tablero y acción (v34)

Encargo: rediseño de `dragon-jade`, `fichas-palacio`, `brisca`, `uno`, `palacio-palabras`, `viaje-mono`, `pincel-magico`, `pinball-dragon` y `turbo-kart`. Listón y método en `docs/equipos-diseno.md`; encargo completo que recibe cada subagente en `docs/relevo-tablero/encargo-subagentes.md` (el puerto y las rutas son de la sesión anterior).

## Estado

| Juego | Estado | Notas |
|---|---|---|
| UNO | **Aprobado y entregado** (`fee89883`) | salto 9,3 · momento 9,1 · tipografía 8,2 (4.ª revisión, limitada) |
| Pinball | **Aprobado y entregado** (`15de650c`) | 3.ª revisión: salto 9,3 · momento 9,0 · concepto 9,2 · detalle 8,7 · composición 8,5 · color 8,8 · tipografía 8,5 · uso 8,6 · app 9,0 |
| Fichas del palacio | **Publicado sin la 3.ª revisión** | 2.ª revisión, NO PASA: salto 9,0 · momento 8,3 · concepto 8,7 · detalle 8,4 · composición 7,8 · color 8,5 · tipografía 7,6 · uso 8,0 · app 8,8 |
| Brisca | Sin empezar | auditoría inicial, visual/uso: 5/5 |
| Palacio de las palabras | Sin empezar | 6/5 |
| Viaje del Rey Mono | Rediseñado en `claude/diseno-juegos-v36`, sin publicar; el usuario aún no lo ha visto entero | 9 salto · 8 visual · 8,5 uso (tercera revisión) |
| Dragón de jade | Sin empezar | 6/6 |
| Pincel mágico | Sin empezar | 6/6, solo la entrada: la unidad 3 no tiene palabras dibujables, probar otra |
| Turbo Kart | Sin empezar | 7/6, sin ver una carrera: la captura se quedó en la elección de circuito |

**El usuario pidió el 24-12-2026 parar los cambios en los juegos.** No empezar los que faltan sin que lo pida. Si se retoma, el orden previsto era Brisca, Palacio y Viaje; después Dragón, Pincel y Kart.

### Fichas: qué falta
La última vuelta corrige los cinco puntos que impedían aprobar (momento al centro y más grande, entrada a 1280×650, fichas ≥ 44 px a 360×640, palabras sin partir, cabecera y hoja final en móvil), pero nadie independiente la ha vuelto a puntuar.
- Unidades 47 y 63: pocas parejas cortas; en 844×390 y 360×640 la letra baja hasta 9,3 px.
- PC 1440×900, disposición Dragón: la ficha elegida de la fila de arriba sube 12 px bajo la cabecera. Móvil 390, Dragón: una pieza se pasa 3 px de su margen.
- Palabras largas llevan guion (helicóp-tero, trans-bordo).
- Se eligen parejas que caben: a 360 px, en Tortuga, se repiten unas 5 de 23.
- Una vez, en tableta, no salió la hoja final mientras el servidor recargaba. Repetida varias veces, sale; causa sin confirmar.
- Sin objeto 3D propio en la antesala.

### Pinball: qué falta
- Una tanda dio avisos `GL_INVALID_OPERATION … sampler type (shadow)` al salir a `#/juegos`; no se repitió en móvil ni en la copia de entrega. Mirarlo en un equipo con GPU.
- `PortadaPinball.jsx` ya no lo usa nadie; no se ha borrado.
- Letra mínima 13,1 px en 360×640 y 844×390. Seis frases largas a la vez tapan parte del dragón.

> v37: UNO pasó de «La mesa del salón de té» a «Los cuatro mundos». La ficha al día está en `.claude/skills/ai-espanol-contexto/references/juegos.md`; lo de abajo es historia.

### UNO: qué falta
- En móvil, unas 20 palabras largas quedan entre 11,3 y 13 px dentro de la carta (al elegirla se leen grandes).
- A 360 px la cabecera muestra solo «UNO». En equipos muy lentos la palabra 3D puede verse duplicada un instante tras la tarjeta.

## Límites del encargo
- Subir solo a `claude/diseno-juegos-tablero`; nunca a `main`, sin forzar y sin PR. Publica la sesión coordinadora.
- No cambiar reglas ni puntuaciones; si se corrige un fallo, decirlo. No tocar `src/data/`, `src/lib/sync*`, acceso ni claves `dele_*`.
- Lo de Juegos de palabras no se toca (`components/juegos/`). Excepción autorizada: una línea por juego en `PIEZAS` de `components/juegos/tres/index.jsx`. Los dos textos de UNO en `SelectorTemaJuego.jsx` fueron un permiso puntual.
- Subagentes: Opus con esfuerzo medio (instrucción del usuario, trasladada por la coordinadora), como mucho 3 a la vez. Máximo 3 revisiones por juego; una más, solo si la coordinadora la acepta.

## Piezas comunes (`src/pages/juegos/tablero/`)
- `MarcoPartida.jsx`: marco a pantalla completa, `Dato`, `BotonMarco`, `BotonPartida`, `HojaPartida`. La coordinadora aceptó mantenerlo porque la mesa 3D se mide contra su cabecera y su bandeja; sus botones deben verse como `.jp34-hud__boton`.
- `mesa3d.js` (`Mesa3D`): escena con sombras, `encuadrar` a la zona libre, `mover`, `paso`, `aPantalla`, `caja`, `tocar`, `destruir`. Pinta solo bajo demanda.
- `materiales.js`: `losa`, `textura`, `escribir`, laca, oro, jade, hueso, papel, seda, madera.
- Objeto 3D de la antesala, uno por juego: `crear(vista, valores)`. Ejemplo: `uno/unoObjeto.js`; utilidades en `components/juegos/tres/utiles-demo.js`.

## Probar
- Servidor: `npm run dev -- --port 5173 --strictPort`. Chromium con `--use-gl=swiftshader --enable-unsafe-swiftshader`. Sesión de prueba: `dele_auth="true"` y `dele_expiry=<ms futuros>` en `sessionStorage`.
- Medidas: `node scripts/calidad/capturas.cjs --salida DIR --base "http://localhost:5173/#" uno=/juegos/uno "partida=/juegos/uno?m=3"`.
- Guiones en `docs/relevo-tablero/`: `jugar.cjs` (capturas de entrada, partida y jugada; sus selectores de UNO, Pinball y Fichas son los antiguos), `partida-*.cjs` (partida entera), `momento-*.cjs` (fotogramas) y `letras-uno.cjs` (letra de todo el vocabulario). `partida-fichas.cjs TAMAÑO UNIDAD [plana]` guarda en una carpeta `medidas/` junto al guion. Revisar puerto y carpeta de salida antes de usarlos.
- Las capturas «antes» no están en el repo. Hacerlas de cada juego nuevo ANTES de tocarlo.

## Entregar un juego
1. Árbol aparte en la última `claude/charming-keller-9uofex` (`git worktree add --detach`), con `node_modules` enlazado.
2. Copiar solo los ficheros de ese juego (y la base común si aún no está), borrar su CSS antiguo, compilar, pasar `capturas.cjs` y jugar una partida entera ahí.
3. Un commit limpio, fusionarlo en `claude/diseno-juegos-tablero`, subir y mandar el identificador a la coordinadora.

## Lo aprendido
- Lo que más ha suspendido: la palabra del momento memorable aparece como un rótulo plano. Tiene que salir de la pieza, con su mismo tamaño y tinta, viajar y convertirse en la tarjeta.
- Un solo reloj para 3D y HTML. Con `setTimeout` en paralelo se separan en equipos lentos.
- Mirar siempre 1280×650, 844×390 y 360×640, unidades de dos cifras («U70 · A2») y frases largas. Ahí han salido casi todos los fallos.
- La letra dibujada en el lienzo no la ve `capturas.cjs`: medirla con todo el vocabulario. Estrechar como mucho al 88 %, no partir palabras cortas, no dejar una letra sola en un renglón.
- Ver el momento fotograma a fotograma: así apareció un destello de color que las capturas sueltas no enseñaban.
- Estados con muchas piezas (mano de 12 o 17 cartas, 6 placas) y hojas de ayuda y final en apaisado.
- Aquí el WebGL va por software: la fluidez hay que probarla en un móvil real. Tampoco se ha comprobado el audio de oído, el contraste con medidor ni un lector de pantalla.

## Pendiente general
- `node scripts/traducir.mjs`: los textos chinos nuevos no están en los otros idiomas de ayuda.
- Restos del diseño antiguo en ficheros compartidos, sin tocar: `.gm-uno-*` (`parchment.css`), `.uno-accion` y `.mj-intro` (`usabilidad.css`). Comprobar si siguen en la base.
