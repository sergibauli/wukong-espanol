# Relevo · equipo DELE (24-12-2026)

Rama `claude/diseno-dele`. Base usada: `claude/charming-keller-9uofex` en 70e050d1.

## Entregado
- Ya en la base: `/examenes`, `/examenes-nivel/:nivel`, `/mi-dele`, `/oficial`, `/oficial/:nivel`, `/examenes/generador`, `/diagnostico`.
- Examen inexistente: commit propio. Revisor 8 / 9 / 9 (visual, uso, salto): pasa.
- Sala de examen y resultado: un solo commit, porque comparten página y estilos.
  - Resultado 9 / 8,5 / 9: pasa.
  - Sala mientras se contesta 8 / 8,5 / 7: ningún defecto bloquea; no llega al listón de salto (9), sobre todo en PC.

## Pendientes de la sala y del resultado: cerrados en v36
Rama `claude/diseno-practica-v36`. La sala no se corre (`overflow: clip`), la pregunta sigue a la vista al elegir y al comprobar, el modo se cambia desde la viga y el resultado dice cuánto falta y qué conviene hacer (`Plan.jsx`). Estilos en `v36-sala-dele.css`.
Queda: en el móvil tumbado y en 360 × 640 hay que bajar para leer entero el porqué; teclas de acentos de 30 px de ancho en el móvil.

## Limpieza del CSS viejo (sin empezar en la base)
Clases de las pantallas anteriores: `in-md-*`, `in-dg-*`, `v3p-dg*`. Están en `app-pantallas.css`, `v30-progreso.css`, `movil-dele.css`, `usabilidad.css` y `v12-inicio.css`, entre otros.
La rama trae parte de esos borrados sin revisar: no copiarlos, porque la base ha seguido cambiando. En `app-pantallas.css` y `v30-progreso.css` la rama ya lleva la versión de la base. Antes de borrar una clase, buscarla en `src/` (también formada por partes).

## Sin comprobar
Corrección real con IA, micrófono, PDF tras la contraseña, lector de pantalla, teléfono real y fluidez del 3D en un equipo real. Sin captura para el revisor: modo Examen, y apto y no apto en tableta.

## Cuidado
- El borrador se guarda 0,6 s después de responder y al salir de la página; las claves `dele_oficial_borrador_*` y `oficial_res_*` no cambian de forma.
- `sello.js` acepta `texto` y `dorado`; sin ellos se comporta como antes.
- `AudioPregunta.jsx` y `v30-examen-audio.css` (radio lacada, de otro equipo) solo cambian en el rótulo de escuchas.
