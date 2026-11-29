#!/bin/sh
# Instala agentes y herramientas para usarlos en cualquier carpeta de tu ordenador.
#   sh scripts/instalar-agentes.sh                    # agentes + herramientas
#   sh scripts/instalar-agentes.sh --vault /ruta/vault # además copia la plantilla IA/ al vault (sin sobrescribir)
set -e
cd "$(dirname "$0")/.."
H="$HOME/.claude/herramientas"
mkdir -p "$HOME/.claude/agents" "$H"
cp .claude/agents/incidencias.md .claude/agents/revisor.md .claude/agents/mejora-skills.md \
   .claude/agents/evaluador.md .claude/agents/barrido.md "$HOME/.claude/agents/"
cp scripts/delegar.mjs scripts/jira.mjs scripts/puente-mcp.mjs scripts/google.mjs scripts/puente.ejemplo.json "$H/"
[ -f "$H/puente.json" ] || cp scripts/puente.ejemplo.json "$H/puente.json"
if [ ! -f "$H/.env" ]; then
  cat > "$H/.env" <<'ENV'
# Gemma local (Ollama)
OLLAMA_URL=http://localhost:11434
GEMMA_MODEL=gemma3
# DeepSeek: SOLO para código o texto sin datos de clientes
DEEPSEEK_API_KEY=
# Jira (token: id.atlassian.com → Security → API tokens)
JIRA_SITE=https://altima.atlassian.net
JIRA_EMAIL=
JIRA_API_TOKEN=
# Airtool MCP para el puente (URL y token los da Deister)
AIRTOOL_PRO_URL=
AIRTOOL_PRE_URL=
AIRTOOL_TOKEN=
# Google (Gmail/Drive): ID de cliente OAuth de escritorio; luego: node ~/.claude/herramientas/google.mjs login
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
# Vault de Obsidian (carpeta que contiene IA/)
OBSIDIAN_VAULT=
ENV
fi
chmod 600 "$H/.env"
if [ "$1" = "--vault" ] && [ -n "$2" ]; then
  mkdir -p "$2"
  cp -Rn obsidian/IA "$2/" 2>/dev/null || cp -R -n obsidian/IA "$2/"
  grep -q '^OBSIDIAN_VAULT=.\+' "$H/.env" || sed -i.bak "s|^OBSIDIAN_VAULT=.*|OBSIDIAN_VAULT=$2|" "$H/.env"
  rm -f "$H/.env.bak"
  echo "Plantilla copiada en $2/IA"
fi
echo "Instalado en ~/.claude. Rellena $H/.env y comprueba:"
echo "  node $H/delegar.mjs probar"
echo "  node $H/puente-mcp.mjs servidores"
