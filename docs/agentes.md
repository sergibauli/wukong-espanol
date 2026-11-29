# Agentes de Claude Code (en tu ordenador)

| Agente | Modelo / esfuerzo | Hace |
|---|---|---|
| `experto-ia` | Opus · bajo | Principal. Obsidian primero, luego código; delega a Gemma → DeepSeek → él mismo; sube a medio/alto con sub-agentes (nunca más). |
| `revisor` | Opus · medio | Comprueba el trabajo contra el código y responde `HECHO` o `FALTA` con la lista exacta. |
| `mejora-skills` | Opus · bajo | Deja propuestas de mejora en `Propuestas/` del vault. No cambia nada. |

## Puesta en marcha
1. `git pull` en tu copia local de `ai-espanol`.
2. En `.env` (no se sube a git): `OBSIDIAN_VAULT=/ruta/a/tu/vault`, `DEEPSEEK_API_KEY=…`, y si tu modelo no se llama `gemma3`, `GEMMA_MODEL=<nombre de ollama list>`.
3. Con Ollama abierto: `node scripts/delegar.mjs probar` → debe decir `funciona` para gemma y deepseek.
4. En Claude Code: «usa el agente experto-ia: revisa el ticket X».

## Vista de propuestas en Obsidian
Crea `Propuestas.base` en el vault:

```yaml
filters:
  and:
    - file.inFolder("Propuestas")
views:
  - type: table
    name: Pendientes
    filters:
      and:
        - estado == "pendiente"
    order: [file.name, skill, fecha]
```

Para aprobar una, cambia `estado` a `aprobada` y pide a Claude «aplica las propuestas aprobadas».
