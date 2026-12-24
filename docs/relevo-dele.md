# Relevo · equipo DELE (24-12-2026)

Rama `claude/diseno-dele`. Base usada: `claude/charming-keller-9uofex` en 70e050d1.

## Entregado
- Ya en la base: `/examenes`, `/examenes-nivel/:nivel`, `/mi-dele`, `/oficial`, `/oficial/:nivel`, `/examenes/generador`, `/diagnostico`.
- Examen inexistente: commit propio. Revisor 8 / 9 / 9 (visual, uso, salto): pasa.
- Sala de examen y resultado: un solo commit, porque comparten página y estilos.
  - Resultado 9 / 8,5 / 9: pasa.
  - Sala mientras se contesta 8 / 8,5 / 7: ningún defecto bloquea; no llega al listón de salto (9), sobre todo en PC.

## Pendiente en la sala (del revisor, por impacto)
1. Práctica, lectura y audición, sobre todo en PC: mancha irisada celeste y rosa sobre la pregunta 1. Averiguar si viene de las luces comunes y apagarla en la sala.
2. Móvil y tableta: «Siguiente» no dice adónde va; en PC sí («Tarea 2, pregunta 3»).
3. Móvil y tableta: «24/25 · Corregir» abre el mapa, no entrega; no queda claro.
4. Tableta: la hoja del mapa y la del aviso son más estrechas que la sala y quedan a la izquierda.
5. Oral: la barra corta el micrófono en tableta; en PC, el contador del tutor queda cortado al pie.
6. Práctica en tableta y móvil: pestañas cortadas en los bordes; el «5 s» del audio casi no se ve.

## Pendiente en el resultado
1. No apto en móvil: decir arriba cuánto falta en cada grupo («Te faltan 4,3 y 8,5»). Mirar el caso de total ≥ 60 con un grupo por debajo de 30.
2. La tarjeta de abajo enseña la nota antes que el sello: revelar a la vez.
3. PC: «Repetir» cae solo a una segunda fila. Móvil: los tres botones quedan pegados a la barra.
4. Móvil y tableta: la nota grabada en el sello se ve pequeña.

## Limpieza del CSS viejo (sin empezar en la base)
Clases de las pantallas anteriores: `in-md-*`, `in-dg-*`, `v3p-dg*`. Están en `app-pantallas.css`, `v30-progreso.css`, `movil-dele.css`, `usabilidad.css` y `v12-inicio.css`, entre otros.
La rama trae parte de esos borrados sin revisar: no copiarlos, porque la base ha seguido cambiando. En `app-pantallas.css` y `v30-progreso.css` la rama ya lleva la versión de la base. Antes de borrar una clase, buscarla en `src/` (también formada por partes).

## Sin comprobar
Corrección real con IA, micrófono, PDF tras la contraseña, lector de pantalla, teléfono real y fluidez del 3D en un equipo real. Sin captura para el revisor: modo Examen, y apto y no apto en tableta.

## Cuidado
- El borrador se guarda 0,6 s después de responder y al salir de la página; las claves `dele_oficial_borrador_*` y `oficial_res_*` no cambian de forma.
- `sello.js` acepta `texto` y `dorado`; sin ellos se comporta como antes.
- `AudioPregunta.jsx` y `v30-examen-audio.css` (radio lacada, de otro equipo) solo cambian en el rótulo de escuchas.
