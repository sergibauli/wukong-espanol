#!/bin/sh
# Instala los agentes y herramientas para usarlos en cualquier carpeta de tu ordenador.
#   sh scripts/instalar-agentes.sh
set -e
cd "$(dirname "$0")/.."
mkdir -p ~/.claude/agents ~/.claude/herramientas
cp .claude/agents/incidencias.md .claude/agents/revisor.md .claude/agents/mejora-skills.md ~/.claude/agents/
cp scripts/delegar.mjs scripts/jira.mjs ~/.claude/herramientas/
if [ ! -f ~/.claude/herramientas/.env ]; then
  cat > ~/.claude/herramientas/.env <<'ENV'
DEEPSEEK_API_KEY=
JIRA_SITE=https://altima.atlassian.net
JIRA_EMAIL=
JIRA_API_TOKEN=
OLLAMA_URL=http://localhost:11434
GEMMA_MODEL=gemma3
OBSIDIAN_VAULT=
ENV
  chmod 600 ~/.claude/herramientas/.env
fi
echo "Instalado. Rellena ~/.claude/herramientas/.env y prueba: node ~/.claude/herramientas/delegar.mjs probar"
