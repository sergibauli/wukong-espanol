# Encargo común · juegos de tablero v34 (lee esto entero antes de tocar nada)
Repo: /home/user/wukong-espanol (rama claude/diseno-juegos-tablero, NO cambies de rama, NO hagas commit ni push: lo hace la directora). Lee CLAUDE.md, docs/equipos-diseno.md y docs/diseno-escritorio.md.
Otros agentes trabajan a la vez en el mismo árbol en otros juegos: toca SOLO tus ficheros. No toques `components/juegos/`, `components/tres/`, `App.jsx`, `overrides.css`, ni `pages/juegos/tablero/{mesa3d,materiales}.js`, `MarcoPartida.jsx`, `v34-juegos-tablero-marco.css` (base común; si necesitas un cambio ahí, dilo en tu informe o resuélvelo por fuera).

## Base común ya hecha (úsala)
- `src/pages/juegos/tablero/MarcoPartida.jsx`: marco a pantalla completa (portal, sin menú ni scroll), `Dato`, `BotonMarco`, `BotonPartida`, `HojaPartida` (hoja inferior en móvil, diálogo centrado en PC).
- `src/pages/juegos/tablero/mesa3d.js` (`Mesa3D`): mesa WebGL con sombras, encuadre automático a la zona libre, `mover` con arco y muelle, `aPantalla`/`caja` para poner HTML accesible encima, `tocar`, pintado bajo demanda, `destruir`. Cárgala con `import()` diferido.
- `src/pages/juegos/tablero/materiales.js`: `losa` (cartas y fichas), `textura`, `escribir` (texto completo que nunca se trunca), laca, oro, jade, hueso, papel, seda, madera. `demo-mesa.html` en la raíz es una demo temporal de uso.
- `puede3d()` de `src/components/tres/index.jsx`: sin WebGL tiene que poderse jugar igual (versión HTML/CSS sencilla y digna).

## Qué se exige
1. La partida va a pantalla completa y cabe ENTERA sin scroll en 1440×900, 820×1180, 390×844 y también 1180×820, 844×390 si es razonable, y 360×640. El tablero se dispone de otra manera en vertical que en horizontal: aprovecha el espacio, nada de una mesita en medio de un vacío.
2. Material de verdad, luz y sombra coherentes (luz arriba-izquierda), movimiento con peso; cada jugada tiene respuesta clara (visual y sonora). Nada que parezca plantilla. Un solo objeto protagonista: la mesa.
3. La parte de español tan cuidada como el juego: la palabra jugada se ve grande, entera (sin «…»), con su traducción al chino y un botón para oírla (`speak` de `components/lesson/fx.js`, respetando `soundEnabled`).
4. Controles al alcance del pulgar en móvil (≥44 px) y teclado completo en PC (flechas, Enter, atajos anotados en la ayuda). Foco visible. Lectores de pantalla: botones HTML reales sobre las piezas 3D, con aria-label.
5. Texto ≥13 px siempre (también `small`, etiquetas y texto pintado en las piezas), contraste AA, español + chino en todo texto visible, sin emojis como iconos, `prefers-reduced-motion`.
6. NO cambies reglas ni puntuaciones. Si ves un fallo de lógica claro, arréglalo y dilo expresamente. No pierdas nada de lo que funcionaba (ayuda, tutorial, sonido, XP, récord, cambiar de unidad, resultado con palabras). No toques claves `dele_*`.
7. La pantalla de entrada del juego (la que sale con ?m=3, no el selector de unidad): compacta, tipo app, con «Jugar» visible sin scroll en los tres tamaños; las reglas largas van a una HojaPartida.
8. CSS nuevo en `src/styles/v34-juegos-tablero-<juego>.css`, prefijo `jt34-<juego>`; borra las reglas viejas que ya no uses si son solo de tu juego (comprueba con grep que nadie más las usa). Nada de `!important` para tapar. Fuentes: Plus Jakarta Sans; Cinzel (`Cinzel`) solo títulos y números de honor. Oro lleno solo en la acción principal.
9. Código nuevo legible, con nombres en español; al tocar ficheros descompilados, renombra lo que toques. Sin dependencias nuevas.
10. Rendimiento: móvil de gama media; pocas llamadas de dibujo (comparte geometrías y materiales), texturas ≤1024, todo liberado al salir, nada animándose en reposo salvo algo muy leve.

## Probar
Servidor ya en marcha en http://127.0.0.1:5190 (Vite; NO lo pares ni lances otro). `node SCRATCHPAD/jugar.cjs SALIDA juego [pc,tableta,movil]` captura entrada, partida y jugada (cópialo a tu propia carpeta del scratchpad y adáptalo a tus selectores). Usa Chromium de Playwright con `--use-gl=swiftshader --enable-unsafe-swiftshader`. Capturas «antes» en `…/scratchpad/antes/`. Máquina de 4 núcleos compartida entre 3 agentes: como mucho 2-3 páginas a la vez, y scripts de menos de un minuto cada uno. MIRA tus capturas con Read a tamaño real, sé crítico/a y repite hasta que tú le pondrías 8,5/10. Juega una partida entera de principio a fin con un script, incluidos final y «otra partida», sin errores de consola.
Compila al final con `npx vite build --outDir SCRATCHPAD/dist-<juego>` y borra después esa carpeta (es tuya).

## Informe final (breve)
Ficheros tocados, qué cambia para el alumno, fallos de lógica corregidos, medidas (sobra scroll, desborde, letra, táctil), capturas finales en `scratchpad/<juego>/despues/<juego>-{intro,juego,jugada,final}-{pc,tableta,movil}.jpg`, y lo que NO está hecho o no has podido comprobar.

## Listón subido (manda sobre lo anterior)
Corregir defectos es el suelo. Comparando «antes» y «después» sin explicación tiene que notarse otra categoría de producto (≥ 9/10 según revisor independiente). Cada juego necesita además UN momento memorable propio, en 3D o animado, fluido y ligado a la palabra que se aprende. Entrégalo como secuencia de 5-6 fotogramas en `scratchpad/<juego>/despues/momento-*.jpg`. Con `prefers-reduced-motion`, su versión quieta.
- La transición entre pantallas la pone el marco de la app: no añadas animación de entrada a la pantalla completa ni view-transition-name en la raíz. Lo que navega debe ser a, button o role=button.

## Lo que ha tumbado a otros juegos en la primera revisión (evítalo desde el principio)
- La palabra del momento memorable cae encima de otros textos, piezas o del mono. Resérvale una zona limpia en los seis tamaños, y nunca dos capas de texto a la vez.
- Piezas grandes animadas que salen de la pantalla o se amontonan con jugadas rápidas.
- El mono o el globo cortados o tapados. Botones que pisan la mesa. Botón desactivado con poco contraste y sin decir qué falta.
- Texto de piezas vecinas muy desigual o por debajo de unos 15 px en móvil; texto que toca el borde de la pieza.
- Pantalla final que parece plantilla o tapa el resultado; chino partido en botones; última fila cortada por el pie.
- Paneles blancos rectangulares y fondos de cuadrícula: parecen plantilla.
