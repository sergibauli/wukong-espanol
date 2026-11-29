# Bucle de mejora de los agentes

Copia la carpeta `IA/` dentro de tu vault y pon `OBSIDIAN_VAULT=/ruta/al/vault` en `~/.claude/herramientas/.env`. Abre `Bucle.canvas` para ver el ciclo.

| Paso | Quién | Dónde |
|---|---|---|
| Incidencia real | `incidencias` | escribe una nota en `Registro/` |
| Evaluación online | `revisor` | `veredicto` y `vueltas_revision` en esa nota |
| Barrido semanal | `barrido` | `Barridos/`, casos fallidos → `Evals/` (estado `borrador`) |
| Causa raíz → mejora | `barrido` → `mejora-skills` | `Propuestas/` (estado `pendiente`) |
| Evaluación offline | `evaluador` | `Resultados/`, rellena `puntos_antes` / `puntos_despues` (estado `evaluada`) |
| Comparar y desplegar | **tú** | si mejora, pon `estado: aprobada` y pide «aplica las propuestas aprobadas» |

Reglas:
- Un caso de `Evals/` solo cuenta cuando **tú** confirmas la respuesta correcta y lo pasas a `estado: activo`.
- Nada se aplica sin tu aprobación. Datos de clientes: solo Gemma (local) u Opus.
