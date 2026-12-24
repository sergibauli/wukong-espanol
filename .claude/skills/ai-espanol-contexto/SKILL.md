---
name: ai-espanol-contexto
description: Mapa de Wukong Español (antes AI Español) - dónde está cada dato, formatos, trampas conocidas y fichas por sección (DELE, impresión, juegos, unidades, marco y 3D, idiomas e IA). Léela antes de tocar código, contenido o audio, y cuando otra skill del proyecto lo pida.
---

# Wukong Español · mapa del proyecto

`CLAUDE.md` ya da la arquitectura general. Aquí está el detalle. **Abre solo la ficha de la sección que vayas a tocar**: `references/{dele,impresion,unidades,pronunciacion,juegos,diccionario,marco-y-3d,idiomas-ia-y-progreso}.md`.

## Datos y formatos
- Unidades: `src/data/modulos/modulos-XX-YY.js` (80: `vocabulario`, `teoria`, `dialogos`, `ejercicios`) y `src/data/modulos/catalog.json` (índice). Pronunciación: `src/data/pronunciacion.json` (21 familias; cada sílaba con `ej`, `palabras`, `frases`). Diccionarios: `src/data/diccionarios/*`. Exámenes de práctica: `src/data/examenes/*` (opción correcta = índice `correctAnswer`). Modelos oficiales: por `src/lib/oficial-loader.js`.
- Son ficheros enormes: busca con grep, no los leas enteros.
- Lecciones: `src/lib/lessons.js` (`buildLesson` con semilla: distintas en cada intento; `buildPractice`; `buildAIChallenge`; `dialogToStory` asigna voz por género con `esMujer`).
- Audio suelto: `speak(texto, velocidad, "m"|"f")` en `src/components/lesson/fx.js`. MP3 en `public/audio/<fnv1a>.mp3`; índices `src/data/audio-index.json` (profesor) y `audio-index-f.json` (femenina, hash de `"F|"+texto`). Si cambias un texto que se lee en voz alta, su MP3 deja de valer: skill `voz`.

## Trampas conocidas
- Páginas antiguas (`LEGACY_LIGHT` en `components/layout/LightShell.jsx`) pasan por `lightAdapter.js`, que oscurece textos claros con estilo en línea `!important`. Si tu texto cambia de color solo, es esto: clase `gm-no-adapt`.
- Dentro de `.app-stage` (juegos) hay `transform`: `position: fixed` no es relativo a la ventana. Los modales van con `createPortal(…, document.body)`.
- La barra inferior del móvil es fija y se oculta sola si hay `.lp-root` o `.pp-overlay` abiertos.
- En iPhone y WeChat solo suena el audio lanzado en el propio toque: nada de `new Audio()` tras un `await` o `setTimeout`.
- Lo que se mide en el navegador (alturas, repartos de página) hay que volver a medirlo cuando llegan las letras: con la red lenta de China llegan tarde y todo cambia de alto.
- Un `useEffect` que observa un `ref` no se entera si el elemento aparece más tarde: pon en sus dependencias lo que lo hace aparecer.
- Los puntos de vocabulario o los textos repartidos por clase salen de `clases.json`: tras cambiar una unidad, `node scripts/build-clases.mjs`.
