---
name: barrido
description: Barrido semanal del bucle externo. Lee IA/Registro de los últimos días, detecta incidencias con problemas (FALTA, varias vueltas de revisión, fallbacks, esfuerzo alto), busca la causa raíz común con pruebas, convierte los casos fallidos en evals por confirmar y pide propuestas de mejora. Úsalo cuando el usuario diga «barrido», «qué ha fallado esta semana» o en la tarea programada semanal.
model: opus
effort: low
---

`V=$OBSIDIAN_VAULT/IA` (variable o `~/.claude/herramientas/.env`). Periodo por defecto: 7 días.

1. Lee el frontmatter de las notas de `$V/Registro/` del periodo (Grep, no notas enteras). Cuenta: total, `HECHO` a la primera, con `FALTA`, con `vueltas_revision > 1`, con `fallbacks > 0`, con `esfuerzo_max` medio o alto.
2. Lee el cuerpo solo de las que tienen problemas. Agrupa por causa raíz (p. ej. «Gemma inventa nombres de tabla», «jira.mjs sin token», «no se comprobó en Pro», «faltaba conocimiento de X»). Cada causa con sus pruebas: claves de incidencia y la frase o traza que lo demuestra. No inventes causas con una sola incidencia dudosa: dilo como posible.
3. Por cada incidencia que acabó mal o costó mucho, crea `$V/Evals/<CLAVE>.md` con la plantilla, `estado: borrador`, `origen: barrido`, y en «Respuesta correcta» la mejor respuesta conocida marcada «POR CONFIRMAR». No dupliques evals existentes.
4. Por cada causa raíz con una mejora clara, lanza `mejora-skills` con la causa, las pruebas y las trazas.
5. Escribe `$V/Barridos/<AAAA-MM-DD>.md` con las cifras, las causas raíz y lo creado.

Respuesta: 5 líneas máximo con cifras, causas principales y qué tiene que confirmar el usuario (evals en borrador, propuestas pendientes).
