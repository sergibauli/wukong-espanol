# Estado (para seguir si se corta la sesión)

## Tercera versión, en marcha (27 dic 2026)
- El Viaje del Rey Mono se rehace entero con el juego actual de 60 pasos: elegir héroe, torre, pregunta, dado del dragón de fuego, seis saltos, nube, dragón de hielo, duelo, casillas y cima (24 compases, 45 s).
- Grabador: `herramientas/viaje60.cjs` (necesita la web de `main` en local). Escenas: `film/viaje60.js` y `film/viaje60-fin.js`, que se pintan en `film/viaje.html`. Muestras sueltas: `herramientas/vistazo-viaje.cjs`.
- Lo demás de la película se reutiliza de `salida/promo-wukong-v2.mp4` (commit 95bfe952), recortando lo flojo: teatro, faroles, tornillos, parte de las cartas y otras esperas.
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

## Juegos nuevos de la web (26-12, tarde): se regraban seis
Cartas, ruleta (v40), gong (v40), sopa (v38), memory y Viaje. Worktree `$S/web` ya en origin/main bb0bae84, Vite en 5191.
Aquí se graban `unonuevo`, `ruletajuego`, `gongjuego` (registros `$S/g-*.log` con los fotogramas clave). En la nube: `rec-montana.mp4` (session_01BaUMrxe1MktbRG1nD4kjtX), `rec-sopa.mp4` y `rec-memory.mp4` (session_01BaUMrzPnea72KmXUghXy2S). Versiones viejas en `$S/viejas`.
Después: ajustar `TOMAS`/`CAMARA`/`marcos` de `jugando`, `viajemono` y `estelar`, rehacer 138–216 y subir el nivel del resto (problema, revela, guía, tesoros, diálogo, todo, cierre).
Letras de pronunciación: a1 (0–28), a2 (29–57) y b (58–115) en la nube.

## Capa de espectáculo y Viaje
- `FIESTA` al final de `film/guion.js`: fuegos 3D con estela y cometas por escena (segundos relativos). Cierre ahora en noche violeta (`lagoA2`).
- Falta volver a calcular con esa capa: 7–34, 51–63, 94–130 (todo), 128–135, 221–236. El render está parado para dar CPU a las grabaciones.
- Viaje del Rey Mono: el usuario pide sin fuego en la racha (solo luz), pregunta más impresionante y tirar el dado tocando, sin botón. Pasado a la sesión que hace ese juego (session_01HMXTSsoUHfWhuowm3MkdLr). La grabación de pregunta+dado espera a que se publique; la cima se graba ya (`rec-montana-a.mp4`).

## Portada vieja y director de animación
- La portada de `revela` es vieja («Juega en español»); la actual es «Cruza la puerta del español». Un agente local (director de animación) regraba capturas viejas y mejora 0–138 y 216–236. La sesión principal lleva 138–213 (juegos nuevos).
- Revisor: ahora aprueba solo con 9 o más en cada escena.
- Recibidos: cine-puerta (165 f, en `$S/cine/puerta`) y cine-letras-a1 (0–28, en `$S/cine/letras` con color subido). Faltan letras a2 y b, lago, mundos, y las grabaciones montana/sopa/memory.
- Montados ya cartas (240 f), ruleta (210 f) y gong (420 f) nuevos en `jugando` y `estelar`; `estelar` pasa a noche (`lagoA2`) y tiene fuegos en FIESTA. Render con `$S/v12.sh` (138–150 y 190–198, registro r12.txt). En `estelar` faltan sopa y parejas; en `viajemono`, todo.
- Sesión nueva pedida por el usuario: rediseño de la zona de juegos de la web (session_01BaUMrwzxQSLLCj45Pj3mVd, rama claude/zona-juegos-espectacular). Cuando se publique, regrabar el clip `juegos`.

## Director de animación (26 dic)
- Tocado: `film/guion.js` (0–138 y 213–236), `film/motor.js` (solo el borde de la transición de tinta, `modo 1`, que se quemaba), `film/efectos.js` nuevo (`F.abanico`, `circulo`, `columna`, `estallido`, `cielo`, `noche`, `doro`) y `herramientas/clips.cjs` (clips `portada` y `biombo` desde el puerto 5191).
- Rehechas: revela, guiaviva (ábaco y cómoda 3D), tesoros, dialogo, sala, dicc2, tv, todo. Reforzadas: ruta, unidades, lago, torre, pron2, examen, juegos, juegosb, cierre y la imagen de portada.
- `cine-letras` completo en pron2: sílabas quietas desde 93,1 s hasta la transición de 94,2 s.
- `capturas/cine-sala` es un enlace a `$S/cine/sala2` (119 f, apertura interpolada): si se borra el scratchpad, hay que rehacerlo.
- Sin emojis: el tesoro del retrato familiar (14) se cambió por el sillón (15) en unidades y por la guitarra (24) en todo.
- Corregido: `lago` rompía el render en su transición de entrada (índice negativo de `LAGO`).
- Hay que volver a renderizar 7,5–138,2 y 213,2–236,25. Nada de esto se ha renderizado a tamaño final ni visto en movimiento, solo en fotogramas sueltos.

## Relevo (26-12, 09:00 UTC)
- Lista del revisor: `../REVISION-3.md`. Dos agentes la aplican a la vez: bloque UNO (7,5–62,8 s; `film/efectos-uno.js`, `film/escenas-uno.js`) y bloque DOS (62,8–128,4 s; `film/efectos-dos.js`).
- Hecho por la sesión principal: `viajemono` rehecho con `montana` (655 f) y `montanab` (387 f); `lago` con `cine-lago` definitivo (192 f, aclarado con `eq=gamma=1.28:contrast=1.1:saturation=1.22`); cámara nueva en cartas. Render en marcha 168–192 y 34–42 (`r14.txt`).
- Falta: sopa y parejas (`rec-sopa`, `rec-memory` con las figuras 3D de main 8c6e5e64) → `estelar` n=1 y n=2; torre nueva de noche (mismo `cine-torre.mp4`, extraer a la carpeta enlazada en `capturas/cine-torre` con el mismo tratamiento); clip `juegos` cuando se publique la zona de juegos.
- Volver a calcular al acabar los agentes: 6–34, 42–138 y 212–238. No calcular con escenas a medio editar.
- La luz dorada de la racha está grabada (montanab 311–386) pero no cabe en la escena.

## 26-12, 09:20 UTC
- Zona de juegos nueva lista en `claude/zona-juegos-espectacular` (2b007714), SIN publicar: el usuario decide en la otra sesión. Cuando esté en main, regrabar el clip `juegos` (128,4–138,2 s); `herramientas/hub_alta.cjs` apunta a la pantalla antigua.
- Portadas y escenarios que esa rama borra: copiados a `v2/arte/portadas` y `v2/arte/escenarios`.
- Sopa y parejas definitivas montadas. Viaje y lago corregidos (recalcular 36–42, 168–172, 184–188). En curso: `ruta` (agente UNO), `pron`, `examen`, `examen2` (agente DOS), torre de noche en la nube.

## 26-12, 09:45 UTC
- Usuario: la portada salía dos veces (7,8 y 12 s), cosas encimadas, y todo «mucho más espectacular».
- Revisión 4 en `../REVISION-4.md`. En curso: agente UNO (7–42 s y encimados hasta 62,8), agente TRES (168–213,2 s), agente VALLE (pron, pron2, teatro, entrada de examen). Hasta que informen NO recalcular esos tramos.
- Después: recalcular 6–62, 62–68, 78–94, 110–114, 168–214; torre nueva; revisor otra vez; montaje.

## 26-12, 10:00 UTC
- Agentes UNO, TRES y VALLE terminados y en la rama (escenas-uno, efectos-tres, efectos-valle, poses del mono). Revisión 4 aplicada.
- Calculando: 6–42 y 56–62 (r21–r23), 78–92, 62–68, 110–122 (r24–r26), 168–216 (r27–r28), 212–238 y 52–60 (r15). `$S/j.sh DESDE HASTA SALIDA` une con sonido.
- Falta: torre de noche (nube), zona de juegos (usuario la aprueba en su sesión), dragón cian en el clip de karts de `juegosb` (quitar o recortar), limitar audio a −1 dBTP, revisor, montaje.
- Torre de noche recibida (469f463b) y montada: extraer `cine-torre.mp4` con `eq=gamma=1.3:contrast=1.08:saturation=1.2` a `capturas/cine-torre` (210 fotogramas). Calculando 42–54 (r29).
- Agente TRES rehace tv, juegos, juegosb, todo y cierre: después calcular 126–138 y 212–238.

## 26-12, 10:50 UTC · VERSIÓN COMPLETA MONTADA
- `../salida/promo-wukong-v2.mp4` (235,98 s, 48,2 MB, −13,8 LUFS, pico −1,1 dBTP, QR leído en 230/232/233,5 s, sin negros), `../salida/portada-v2.jpg`, texto y sonido sin música.
- Pendiente: revisor de 56–168 y 213–236; pantalla nueva de la zona de juegos (cuando el usuario la apruebe y se publique).
- Voz de ella en `dialogo`: `audio/es/marta.wav` (no va en git) = Fish `s2.1-pro-free`, voz 5e816f5a0658460b960881a24733c418, texto «[alegre] ¿Vienen todos a la cena de Navidad?», temperatura 0.7, sin silencios, `atempo=0.84,volume=1.12` y brillo `equalizer=f=280:t=q:w=1:g=-2.5,equalizer=f=3000:t=q:w=0.9:g=5,highshelf=f=4800:g=9,alimiter=limit=0.6:level=0`. Después, `audio/mezcla.py`.
- Entregada la versión con la revisión 6, voz femenina y bocas nuevas en `dialogo`: 235,98 s, 48,2 MB, −13,8 LUFS, sin negros ni congelados, QR leído. Pendiente: respuesta del usuario; optativos en REVISION-4.md; limpiar `salida/tramos/`.

## 28-12, 02:50 UTC · Viaje por piezas (dueño y revisor deciden; NO montar aún)
- **Ataque del duelo** (6,56 s): `film/viaje60-ataque.js` + `film/duelo-capas.js`. Sale de la partida real grabada por capas: `MANOS=ataque.baston.rayo.escudo/(×3) ESC=4 CAPAS=1 DADOS=4,6 SUYOS=4,3 BOLAS=ataque,baston node herramientas/viaje60.cjs duelo SALIDA` (unos 45 min), enlazada en `capturas/vj-duelo-capas`. Marcas: tirada 608, dado posado 641, choque 718, golpe 853. `film/duelo-bola.js` es la posición de la bola en cada fotograma. Sonido: `audio/son-ataque.py`. Espera el visto bueno del dueño antes de hacer el duelo entero así.
- **Saltos** (28,125–39,375 s del Viaje): `herramientas/coreo-juego.js`, cuarta versión. Humo = textura `vaho` de `film/nubes3d.js` (vapor fino; `cumulos` solo para nubes).
- **Panorámica** (3,75–18,75 s, 15 s): `herramientas/coreo-torre.js`, 451 fotogramas. El Viaje se alargó un compás: `NV = 2433`.
- `film/arena.js` hace falta (efectos). El muñeco 3D y el duelo 3D antiguos ya están borrados.
- Falta: duelo completo, casillas y cima al mismo nivel, dragones a tamaño final, las partes de la otra sesión (`salida/tramos/v3-*.mp4`), montaje y comprobaciones finales.

## 28-12, 05:40 UTC · Montaje entero en pequeño (276,27 s = 8288 fotogramas)
- `herramientas/monta-v3.py lista` enseña el montaje; `monta` junta por piezas y solo rehace las que cambian. PIEZAS = carpeta con enlaces a los renders: `rem` (remates.js, 4,8–10,87 s), `tv` (guion 128–134,6 s), `kart` (guion 213–215,3 s), `viaje-a` (Viaje 0–39,375, a tamaño final), `viaje-b` (39,375–82,97), `re-*.mp4` (`reencuadra.py`) y los `v3-*.mp4` de la otra sesión (`v3-giro-*` 37 f, 212–248, `v3-juegos-*` 281, `v3-pantallas-*` 142, `v3-cierre-*` 343).
- Un único Rey Mono: cine con planos sin el mono de la serie (`tvcorte.sh`, frases reales de cada plano), parejas con reencuadre (`reencuadra.py`), karts con el aro de fuego (`kartcorte.sh`).
- Cima: `viaje60.cjs cima` con `MESA=170 CERCA=1 ESC=3` (la cámara del juego se acerca; sin pergamino ni cartel).
- Falta: sí del dueño al duelo → calcular `viaje-b` a tamaño final; piezas v3 definitivas; montaje a 1920 y comprobaciones.
- 28-12, 06:30 UTC · arreglos tras la nota 7,5 (prueba pequeña, sin quitar secciones): `movil()` en `film/efectos-dos.js` acerca la cámara a las grabaciones nuevas del examen en el móvil (`grabar.cjs lecturam auditivam escribem hablam biombom`, web en 5193); diálogo con cortes al que habla (`arte/dialogo/*-x2.webp`); la cámara entra en la pantalla de la serie (`tvcorte.sh` → `tvllena`); cartel del bambú y barras de vida dentro de la zona segura. Carpetas nuevas en PIEZAS: `dial` (guion 66–74,2 s), `ex` (110–128,5 s) y `tv`. Al calcular el duelo a tamaño final salen ya las barras bajadas (`viaje60-partida.js`, `viaje60-ataque.js`).
- `v3-pantallas-6593-6734.mp4` y el `v3-cierre-6735-7078.mp4` NUEVO van juntos: el cierre de ahora empalma con las pantallas viejas; no mezclar. Golpes de sonido de pantallas (fotogramas del trozo): mono 2 · juegos en el móvil 31–44 · móvil 44 · tableta 73 · ordenador 101 · los tres 115. El silbido del bastón del giro (216–236) ya está en `mezcla-v3.py`.
- 28-12, 08:00 UTC · el dueño dijo «haz el trailer completo»: el Viaje entero está a tamaño final en `salida/tramos/v2-viaje-DESDE-HASTA.mp4` (fotogramas del Viaje, 0–2488; en la película van desde el 4528). Montaje sin recortes a `salida/promo-wukong-v3.mp4`, junto al v2, sin sustituirlo. Faltan v3-juegos, v3-pantallas y v3-cierre nuevo. Para rehacer los demás renders: `dial` guion 66–74,2 · `ex` 110–128,5 · `tv` 128–134,6 · `kart` · `rem`.
- Los cinco arreglos están aceptados: entran en el montaje tal cual. Falta por mirar en la revisión final: lector de «DELE/IA/AI» en el duelo final, remates, karts y piezas de la otra sesión; barra de vida del ataque del bastón (金箍棒) tras bajarla; QR con zxingcpp en el MP4 ya comprimido.
- Montaje ensayado a tamaño final (8288 fotogramas, uniones vistas). A 1300 kbps sale 50,6 MB y se nota pérdida: usar `monta … 1270,2550 1920` (la segunda va a `-alta.mp4`). Giro, pantallas y cierre se vuelven a subir corregidos: descargarlos otra vez antes de montar.
- 28-12, 09:00 UTC · PELÍCULA FINAL montada: `salida/promo-wukong-v3.mp4` (49,4 MB) y `salida/promo-wukong-v3-alta.mp4` (92,5 MB), 8288 fotogramas, con las piezas de claude/promo-resto-v3 en 24c9472f. Sin sustituir el v2. Falta el visto bueno del dueño.
- 28-12, 11:40 UTC · CUARTA VERSIÓN: 8288 fotogramas (276,27 s). MAESTRA para subir a Douyin: H.264 a 14,7 Mb/s, 506 MB, NO va a git (cabe en `monta-v4.py monta PIEZAS SONIDO SALIDA 1265,14500 1920`). En `salida/`: `promo-wukong-v4-h265.mp4` (unos 95 MB) y `promo-wukong-v4.mp4` (menos de 50 MB, se nota la compresión). v2 y v3 se conservan. Falta el visto bueno del dueño.
  - Rehacer: `herramientas/render.cjs CARPETA/gui` con el guion en 0–8, 8,3–62,5, 66,56–107,3 y 138,2–154,8 s (escala 1); `ex` y `tv` como en la v3; `rem` = remates.js 4–10 s tras `monta-v4.py fondos PIEZAS dialogo dicc ruleta`; Viaje entero en `viaje-a` (0–39,4) y `viaje-b` (39,4–82,97); `kart` igual; `v4-giro` = `herramientas/giro-limpio.py` (el v3-giro traía bloques del vídeo antiguo); `v4-gong`, `v4-sopa`, `v4-parejas` y `v4-mundos` de claude/promo-resto-v3 en cc72a2b4. Sonido: `audio/mezcla-v4.py`. Montaje: `monta-v4.py monta PIEZAS SONIDO SALIDA 1265,2500 1920`.
  - Diálogos (regla del dueño): las caras son EXACTAMENTE las del dibujo. `cuerpo()` es plano y mira siempre a la cámara; sin giro de cabeza, mandíbula ni parpadeo. No volver a meter malla ni deformación.
  - Sala del dragón 石龙 en piedra gris: `herramientas/piedra-gris.py`. Másteres comprimidos con poca pérdida en `salida/tramos/v4-*.mp4` (el nombre lleva el primer fotograma del guion).
- 28-12, 12:45 UTC · EXÁMENES NUEVOS (63,75 s), en prueba: `film/examenes.js` con reloj propio (`viaje.html?lista=examenes.js`). Seis pabellones con pantallas reales grabadas en local (`herramientas/clips-examen.cjs` + `grabar.cjs ex-puerta ex-lee ex-oye ex-escribe ex-habla ex-nota`, web en 5193). La respuesta de la corrección está fingida con el formato de la app (`correccion-ejemplo.json`): no se gasta nada. Lectura y auditiva se corrigen con las respuestas del examen; escritura y oral, con la clave del alumno (el oral corrige el texto reconocido, no la pronunciación). Sonido `audio/examenes.py`; nota de la clave en capa aparte `herramientas/nota-clave.cjs`; prueba `herramientas/examenes.sh`. NO montar la película hasta que el dueño la apruebe; sustituirá los fotogramas 3121–3628.
- PAUSAS DE LECTURA para el mismo montaje: con `&lento=1` y reloj propio, `pausas.js` (duelo: las cuatro bolas en grande; 0–4,22 s sustituye a los 2,34 s de `du-elige`) y `pausas-guion.js` (diccionario: 猫 de frente y quieto; empalma desde el segundo 6,4 de la escena; +1,875 s). Cada pausa añade compases enteros para no perder el pulso.
- Las copias `promo-wukong-v4-h265.mp4` y de menos de 50 MB que se citan arriba NO se llegaron a subir: se harán del montaje nuevo.

## Quinta versión (28 dic, tarde)
- El dueño da por bueno todo menos la serie. ANULADO: ritmo más lento, precio y karts. `film/pausas.js`, `pausas-guion.js` y `lento.js` quedan sin usar (no están en la lista de montaje).
- Serie: `film/efectos-cuatro.js` (tv) + `film/pausas-serie.js`, con los originales de 1280×720 (`herramientas/tvcorte.sh`). 370 fotogramas: los 20 últimos ya son el telón abriéndose sobre los juegos. Prueba entregada, a la espera del dueño.
- Exámenes: `film/examenes.js`, 1969 fotogramas. Nada de «Apto», «Supera el mínimo» ni notas sobre 50: el resultado empieza en las casillas y el fondo del oral baja a los errores (`herramientas/clips-examen.cjs`). Nota de la clave en capa aparte: `herramientas/examenes.sh` sin el 4.º argumento la quita.
- Nota de la clave en la película: `herramientas/nota-capa.sh RENDER NOTA.png SALIDA` (solo rehace esos trozos; para quitarla, montar con RENDER).
- Cierre: `film/resto-cierre.js` ya sin dirección y con el rótulo «感兴趣？微信扫码联系». `herramientas/cierre-sin-web.py` mete esos dos cambios en la pieza aprobada (rótulo de `film/cierre-rotulo.js`; hueco de la dirección con el fondo 3D de `blender/cine3d.py cierre --franja=1140,1320`), y lo demás queda idéntico.
- Entrada a los exámenes: el remate `dicc` (`film/remates.js`, 48 fotogramas) sigue 18 fotogramas dentro de los exámenes para que las monedas acaben de caer. Orden: render de `examenes.js&previo=1` 0–1,1667 en PIEZAS/previo → `monta-v5.py fondos` → render de remates.js 6–8,4667 en PIEZAS/rem → `monta-v5.py empalma` → montaje.
- El dueño aprobó las pruebas de serie y exámenes; película completa v5: 9920 fotogramas, 330,667 s. Exámenes 104,03 · serie 169,67 · juegos 182,00 · cierre 319,23.
- Sonido: `audio/mezcla-v5.py`.
- Git: commits en local; consultar antes de cada push.

## Cortos por temas (28 dic)
- Final común de todos los cortos: `salida/tramos/corto-final-qr.mp4` (4 s, 120 fotogramas, sin sonido, sin precio ni dirección web; código leído del fotograma 8 al último y quieto desde 0,5 s). Fuente: `film/corto-final.js` + `herramientas/corto-canal.py` + `herramientas/mono-vivo.py`. Golpes: entrada 0 · clavado 0,45 · mono 0,62 · brillos 1,5 y 3,0. Se empalma con un corte seco: empieza con su propio destello.

### Corto general (49,94 s) · tercera prueba, pendiente de visto bueno
- Escenas en compases: pregunta 0-2, título 2-3,5, torre 3,5-6 (sin texto), puente y vuelo 6-8,25, duelo 8,25-11,75, juegos -15, 发音 -16,25, 词典 -18,25, 模拟考试 -21,25, cierre -24,5 y 4 s de código.
- Torre: `vj-panorama` (coreo-torre). Puente: `cg-cinep` (vídeo del juego) con el mono puesto encima desde sus láminas (`arte/viaje/mono-*.webp`). Vuelo: `cg-vuelo` (grabación, cámara más cerca). Duelo: `cg-bat` (capas grabadas del duelo real, `CURVA` frena el tiempo). `dragon-oro.webp` reteñido.
- `audio/corto-general.py SALIDA CARPETA` escribe además `musica.wav` y `efectos.wav` (suman la mezcla). La voz se mezcla fuera.

- `film/corto-general.js`: gancho, presentación con el nombre, seis secciones con el mismo rótulo e índice de cuentas, mosaico y cierre. `film/corto-examen.js` (plano reutilizable de exámenes, `sinTexto` quita sus rótulos), `audio/corto-general.py` (música y efectos propios), `herramientas/corto-general.sh` (planos, sonido, pinta, monta).
- Piezas nuevas: `arte/resto/dragon-oro.webp` (cabeza de dragón del juego teñida de oro) y `carta-abuelo.png` (recorte de la grabación).
- Los planos salen sin rótulos con `?limpio=1` (`herramientas/plano-limpio.cjs`) a `capturas/cg-*`; el farol y el texto, con `grabar.cjs ex-gira ex-texto`.
- Prueba a 720×1280 calculada; la grande (1080×1920) espera el visto bueno.
