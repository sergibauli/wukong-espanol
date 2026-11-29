# Agentes de Claude Code (en tu ordenador)

## Agentes
| Agente | Opus · esfuerzo | Hace |
|---|---|---|
| `incidencias` | bajo (→ medio → alto) | Jira → Gemma resume → Gemma investiga en el ERP → Opus confirma en **Pro** → `revisor` → Gemma redacta → borrador en Gmail → nota en `IA/Registro` |
| `revisor` | medio | Repite él mismo las comprobaciones (Pro manda) y responde `HECHO` o `FALTA` con la corrección exacta. Nunca da deberes. |
| `barrido` | bajo | Semanal: fallos de `IA/Registro` → causas raíz → evals en borrador → propuestas |
| `mejora-skills` | bajo | Escribe propuestas en `IA/Propuestas`. No cambia nada. |
| `evaluador` | bajo | Pasa `IA/Evals` antes y después de una propuesta y la puntúa |
| `experto-ia` | bajo | Preguntas de AI Español (este repo): Obsidian primero, luego código |

## Quién ve qué datos
| Datos | Gemma (local) | DeepSeek (China) | Opus |
|---|---|---|---|
| Jira, Pro, Preproducción, Gmail, Drive (clientes) | sí | **no** | sí |
| Código, documentación, textos sin datos de clientes | sí | sí | sí |

`delegar.mjs privado` = solo Gemma; `delegar.mjs auto` = DeepSeek y, si falla, Gemma.

## Herramientas (`~/.claude/herramientas/`)
- `delegar.mjs`: manda una tarea a Gemma o DeepSeek; si fallan, código 3 y lo hace Opus.
- `jira.mjs`: lee una incidencia y sus adjuntos con tu token de Jira.
- `puente-mcp.mjs`: Gemma usa los MCP del ERP (Pro, Pre) y Atlassian, solo con las herramientas de `puente.json` (por defecto, solo lectura).
- `google.mjs`: Gmail y Drive con tu cuenta; lee y crea borradores, nunca envía.

## Puesta en marcha
1. `git pull` y `sh scripts/instalar-agentes.sh --vault /ruta/a/tu/vault`
2. Rellena `~/.claude/herramientas/.env`:
   - Jira: email + token de API (id.atlassian.com → Security → API tokens).
   - Airtool: URL de los endpoints MCP de Pro y Pre y un token para un cliente que no sea Claude (pídeselo a Deister).
   - Google: ID de cliente OAuth «escritorio» con Gmail API y Drive API activadas; luego `node ~/.claude/herramientas/google.mjs login`.
   - DeepSeek (opcional, solo datos sin clientes).
3. Comprueba: `node ~/.claude/herramientas/delegar.mjs probar` y `node ~/.claude/herramientas/puente-mcp.mjs servidores`.
4. En Claude Code: «usa el agente incidencias con ALT-123».
5. En Obsidian abre `IA/Bucle.canvas`: el ciclo completo y sus vistas (`Evals.base`, `Registro.base`, `Propuestas.base`).
