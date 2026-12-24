# Estado equipo DELE (rama claude/diseno-dele)
Coordinadora: session_01BaUMs1SpEkTTfZ6sNF53Kh (send_message de claude-code-remote). Herramientas: cap.cjs, sec.cjs, hoja.cjs, BRIEF.md, REVISOR.md en este scratchpad. Vite en 5190.
- /examenes y /examenes-nivel: hechas, corrigiendo tras revisión 1 (agente a13a6594c4214a7e1).
- /mi-dele: hecha, en revisión (agente constructor ad34d2d4d4b5b1cf7).
- /examenes/generador: hecha, por revisar (agente aa9d125b25b5d1b69).
- Pendiente: /diagnostico (司南), /oficial y /oficial/:nivel (reutiliza RolloExamen; meter dentro los exámenes de Navidad y ocultar allí la pastilla), sala de examen (claridad) y resultado sellado.
- Por pantalla: revisor independiente → build → commit/push → aviso. Textos chinos nuevos: node scripts/traducir.mjs (necesita DeepSeek) al final.
- /dashboard pinta la Ruta (otro equipo): decirlo a la coordinadora.
## Tras revisión 1
- rollos: corrigiendo. mi-dele: corrigiendo (7,5 uso). diagnóstico: en construcción (agente a80b6f9bb4d708553).
- generador: revisado (móvil 7, tableta 7,5); FALTA enviar correcciones a aa9d125b25b5d1b69 cuando se libere un hueco (máx. 3 agentes):
  1 móvil: tubo entero visible en reposo (escenario ~340 px o tubo más pequeño y alto), compactar formatos/destrezas. 2 final: palillo entero y centrado, fondo casi opaco, halo; destrezas y minutos escritos; pasa solo al examen. 3 tableta vertical: tubo arriba a todo el ancho (~40 %), controles debajo, sin hueco. 4 acciones secundarias como fichas táctiles, enlaces como botones. 5 contador con reparto real por nivel (● A1 13 ● B1 12) y «5/23» → «5 de 23 unidades». 6 móvil: tubo volcado no se sale, sin sombra huérfana, sin texto invertido; título de la barra recortado «Generador de exáme…» (acortar solo si el título lo pone la pantalla).

## Revisión 2 (02:30)
- PASAN: /examenes, /examenes-nivel, /mi-dele (visual 9, salto 9,5). Commit propio.
- En curso: generador (correcciones), diagnóstico (construcción), /oficial y /oficial/:nivel (agente a79f4a1df51d7423f).
- Mejoras menores apuntadas: Mi progreso sin datos con menos opciones a la vez; fila «Incluye» en una línea en móvil; no repetir título bajo el rollo.
- Falta: sala de examen (OficialExamPage, ExamDetailPage, SalaExamen) y resultado sellado; traducir.mjs.
