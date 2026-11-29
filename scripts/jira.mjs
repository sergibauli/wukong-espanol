#!/usr/bin/env node
// Lee una incidencia de Jira (campos, descripción, comentarios y adjuntos de texto) sin pasar por Claude,
// para que DeepSeek o Gemma la resuman y a Claude solo le llegue el resumen.
//
//   node scripts/jira.mjs ALT-123                         # texto compacto por stdout
//   node scripts/jira.mjs ALT-123 --adjuntos /tmp/ALT-123 # además descarga los adjuntos de texto ahí
//   node scripts/jira.mjs ALT-123 | node scripts/delegar.mjs auto "Resume la incidencia: …" -
//
// Configuración (variables de entorno o .env; nunca en el código):
//   JIRA_SITE       por defecto https://altima.atlassian.net
//   JIRA_EMAIL      tu email de Atlassian
//   JIRA_API_TOKEN  token de https://id.atlassian.com/manage-profile/security/api-tokens
// Si falta algo o Jira falla: código 3 y «FALLBACK: …» por stderr (entonces el agente usa el conector de Atlassian).

import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const aqui = dirname(fileURLToPath(import.meta.url));
for (const f of [resolve(aqui, "..", ".env"), resolve(aqui, ".env"), join(homedir(), ".claude", "herramientas", ".env")]) {
  if (!existsSync(f)) continue;
  for (const linea of readFileSync(f, "utf8").split("\n")) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]] && m[2]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const fallback = (motivo) => {
  process.stderr.write(`FALLBACK: ${motivo}\n`);
  process.exit(3);
};

const args = process.argv.slice(2);
const clave = args.find((a) => /^[A-Z][A-Z0-9_]+-\d+$/.test(a));
const iAdj = args.indexOf("--adjuntos");
const dirAdjuntos = iAdj >= 0 ? args[iAdj + 1] : null;
if (!clave) {
  console.error("Uso: node scripts/jira.mjs CLAVE-123 [--adjuntos <carpeta>]");
  process.exit(2);
}

const SITE = (process.env.JIRA_SITE || "https://altima.atlassian.net").replace(/\/$/, "");
const { JIRA_EMAIL, JIRA_API_TOKEN } = process.env;
if (!JIRA_EMAIL || !JIRA_API_TOKEN) fallback("faltan JIRA_EMAIL o JIRA_API_TOKEN en .env");
const AUTH = "Basic " + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64");

async function jira(ruta, binario = false) {
  const r = await fetch(ruta.startsWith("http") ? ruta : SITE + ruta, {
    headers: { Authorization: AUTH, Accept: binario ? "*/*" : "application/json" },
    signal: AbortSignal.timeout(60000),
  });
  if (!r.ok) throw new Error(`Jira ${r.status} en ${ruta.replace(SITE, "")}: ${(await r.text()).slice(0, 150)}`);
  return binario ? Buffer.from(await r.arrayBuffer()) : r.json();
}

// Atlassian Document Format → texto plano
function adf(nodo) {
  if (!nodo) return "";
  if (typeof nodo === "string") return nodo;
  if (nodo.type === "text") return nodo.text || "";
  if (nodo.type === "hardBreak") return "\n";
  if (nodo.type === "mention") return nodo.attrs?.text || "@?";
  if (nodo.type === "inlineCard") return nodo.attrs?.url || "";
  const hijos = (nodo.content || []).map(adf).join("");
  switch (nodo.type) {
    case "paragraph":
    case "heading":
      return hijos + "\n";
    case "listItem":
      return "- " + hijos;
    case "codeBlock":
      return "```\n" + hijos + "\n```\n";
    case "tableRow":
      return (nodo.content || []).map(adf).map((c) => c.trim()).join(" | ") + "\n";
    default:
      return hijos;
  }
}

const ES_TEXTO = /^(text\/|application\/(json|xml|sql|javascript|x-sh|x-yaml))/;
const EXT_TEXTO = /\.(txt|log|sql|json|xml|csv|js|xsql|xdbl|md|ya?ml|ini|properties)$/i;

try {
  const campos =
    "summary,status,priority,issuetype,assignee,reporter,created,updated,labels,components,description,comment,attachment,environment";
  const i = await jira(`/rest/api/3/issue/${clave}?fields=${campos}`);
  const f = i.fields;
  const salida = [
    `# ${clave}: ${f.summary}`,
    `Tipo: ${f.issuetype?.name} · Estado: ${f.status?.name} · Prioridad: ${f.priority?.name || "-"}`,
    `Asignado: ${f.assignee?.displayName || "-"} · Informador: ${f.reporter?.displayName || "-"}`,
    `Creada: ${f.created?.slice(0, 16)} · Actualizada: ${f.updated?.slice(0, 16)}`,
    f.labels?.length ? `Etiquetas: ${f.labels.join(", ")}` : "",
    f.components?.length ? `Componentes: ${f.components.map((c) => c.name).join(", ")}` : "",
    f.environment ? `Entorno: ${adf(f.environment).trim()}` : "",
    "",
    "## Descripción",
    adf(f.description).trim() || "(vacía)",
  ];

  const comentarios = f.comment?.comments || [];
  if (comentarios.length) {
    salida.push("", `## Comentarios (${comentarios.length})`);
    for (const c of comentarios) salida.push(`### ${c.author?.displayName} · ${c.created?.slice(0, 16)}`, adf(c.body).trim());
  }

  const adjuntos = f.attachment || [];
  if (adjuntos.length) {
    salida.push("", `## Adjuntos (${adjuntos.length})`);
    if (dirAdjuntos) mkdirSync(dirAdjuntos, { recursive: true });
    for (const a of adjuntos) {
      const texto = ES_TEXTO.test(a.mimeType || "") || EXT_TEXTO.test(a.filename);
      let nota = `${a.filename} (${a.mimeType}, ${Math.round(a.size / 1024)} KB)`;
      if (texto && a.size <= 300 * 1024) {
        const datos = await jira(a.content, true);
        if (dirAdjuntos) {
          const ruta = join(dirAdjuntos, basename(a.filename));
          writeFileSync(ruta, datos);
          nota += ` → ${ruta}`;
        }
        salida.push(`### ${nota}`, "```", datos.toString("utf8").slice(0, 20000), "```");
      } else if (dirAdjuntos && a.size <= 20 * 1024 * 1024) {
        const ruta = join(dirAdjuntos, basename(a.filename));
        writeFileSync(ruta, await jira(a.content, true));
        salida.push(`- ${nota} → ${ruta} (no es texto: ábrelo si hace falta, p. ej. una captura)`);
      } else {
        salida.push(`- ${nota}`);
      }
    }
  }

  process.stdout.write(salida.filter((l) => l !== "").join("\n").replace(/\n{3,}/g, "\n\n") + "\n");
} catch (e) {
  fallback(e.name === "TimeoutError" ? "Jira no responde" : e.message);
}
