#!/usr/bin/env node
// Gmail y Drive con TU cuenta de Google, para que Gemma (vía puente-mcp.mjs) o un script lean correos y
// documentos y dejen borradores sin pasar por Claude. Nunca envía correos: solo crea borradores.
//
// Una vez:
//   1. Google Cloud Console → APIs: activa Gmail API y Drive API → Credenciales → ID de cliente OAuth
//      tipo «Aplicación de escritorio». Pon GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en .env.
//   2. node google.mjs login      (abre el navegador; guarda el permiso en google-token.json, solo para ti)
// Uso:
//   node google.mjs gmail-buscar "from:cliente@x.com newer_than:7d" [--max 10]
//   node google.mjs gmail-leer <id>
//   node google.mjs gmail-borrador --para a@b.c --asunto "…" --cuerpo fichero.txt [--hilo <threadId>]
//   node google.mjs drive-buscar "texto"            node google.mjs drive-leer <fileId>
// Permisos pedidos: leer Gmail, crear borradores, leer Drive.

import { readFileSync, writeFileSync, existsSync, chmodSync } from "node:fs";
import { createServer } from "node:http";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { homedir } from "node:os";
import { exec } from "node:child_process";

const aqui = dirname(fileURLToPath(import.meta.url));
for (const f of [resolve(aqui, "..", ".env"), join(aqui, ".env"), join(homedir(), ".claude", "herramientas", ".env")]) {
  if (!existsSync(f)) continue;
  for (const linea of readFileSync(f, "utf8").split("\n")) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]] && m[2]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const TOKEN_URL = process.env.GOOGLE_TOKEN_URL || "https://oauth2.googleapis.com/token";
const API = process.env.GOOGLE_API || "https://www.googleapis.com";
const FICHERO_TOKEN = process.env.GOOGLE_TOKEN_FILE || join(homedir(), ".claude", "herramientas", "google-token.json");
const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/drive.readonly",
].join(" ");

function credenciales() {
  const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secreto } = process.env;
  if (!id || !secreto) throw new Error("faltan GOOGLE_CLIENT_ID o GOOGLE_CLIENT_SECRET en .env");
  return { id, secreto };
}

async function login() {
  const { id, secreto } = credenciales();
  const servidor = createServer();
  await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
  const redirect = `http://127.0.0.1:${servidor.address().port}`;
  const url =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: "code", scope: SCOPES, access_type: "offline", prompt: "consent" });
  console.log(`Abre esta URL y acepta:\n${url}\n`);
  exec(`${process.platform === "darwin" ? "open" : process.platform === "win32" ? "start \"\"" : "xdg-open"} "${url}"`, () => {});
  const codigo = await new Promise((ok, mal) => {
    servidor.on("request", (q, s) => {
      const p = new URL(q.url, redirect).searchParams;
      s.end(p.get("code") ? "Listo, ya puedes cerrar esta pestaña." : "Error: " + p.get("error"));
      p.get("code") ? ok(p.get("code")) : mal(new Error(p.get("error") || "sin código"));
    });
  });
  servidor.close();
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ code: codigo, client_id: id, client_secret: secreto, redirect_uri: redirect, grant_type: "authorization_code" }),
  });
  const j = await r.json();
  if (!j.refresh_token) throw new Error("Google no devolvió refresh_token: " + JSON.stringify(j).slice(0, 200));
  writeFileSync(FICHERO_TOKEN, JSON.stringify({ refresh_token: j.refresh_token }));
  chmodSync(FICHERO_TOKEN, 0o600);
  console.log(`✓ Permiso guardado en ${FICHERO_TOKEN}`);
}

let cache = null;
export async function tokenAcceso() {
  if (cache && cache.exp > Date.now()) return cache.token;
  const { id, secreto } = credenciales();
  if (!existsSync(FICHERO_TOKEN)) throw new Error("sin permiso de Google: ejecuta «node google.mjs login»");
  const { refresh_token } = JSON.parse(readFileSync(FICHERO_TOKEN, "utf8"));
  const r = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ client_id: id, client_secret: secreto, refresh_token, grant_type: "refresh_token" }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error("Google rechazó el permiso (repite login): " + (j.error || r.status));
  cache = { token: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000 };
  return cache.token;
}

async function api(ruta, init = {}, crudo = false) {
  const r = await fetch(API + ruta, {
    ...init,
    headers: { Authorization: `Bearer ${await tokenAcceso()}`, ...(init.headers || {}) },
    signal: AbortSignal.timeout(60000),
  });
  if (!r.ok) throw new Error(`Google ${r.status} en ${ruta.split("?")[0]}: ${(await r.text()).slice(0, 150)}`);
  return crudo ? r.text() : r.json();
}

const b64 = (s) => Buffer.from(s, "base64url").toString("utf8");
const sinHtml = (h) => h.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+\n/g, "\n").replace(/[ \t]{2,}/g, " ");
const cabecera = (m, n) => m.payload?.headers?.find((h) => h.name.toLowerCase() === n)?.value || "";

// Prefiere text/plain en cualquier nivel; si no hay, el primer text/html sin etiquetas.
function buscarParte(parte, tipo) {
  if (!parte) return null;
  if (parte.mimeType === tipo && parte.body?.data) return b64(parte.body.data);
  for (const p of parte.parts || []) {
    const t = buscarParte(p, tipo);
    if (t) return t;
  }
  return null;
}
function cuerpoTexto(parte) {
  const plano = buscarParte(parte, "text/plain");
  if (plano) return plano;
  const html = buscarParte(parte, "text/html");
  return html ? sinHtml(html) : "";
}

export async function gmailBuscar({ q, max = 10 }) {
  const l = await api(`/gmail/v1/users/me/messages?${new URLSearchParams({ q, maxResults: String(Math.min(max, 50)) })}`);
  const salida = [];
  for (const { id } of l.messages || []) {
    const m = await api(`/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`);
    salida.push({ id, hilo: m.threadId, de: cabecera(m, "from"), asunto: cabecera(m, "subject"), fecha: cabecera(m, "date"), extracto: m.snippet });
  }
  return salida;
}

export async function gmailLeer({ id }) {
  const m = await api(`/gmail/v1/users/me/messages/${id}?format=full`);
  const adjuntos = [];
  (function recorrer(p) {
    if (p?.filename) adjuntos.push(p.filename);
    (p?.parts || []).forEach(recorrer);
  })(m.payload);
  return {
    id, hilo: m.threadId, de: cabecera(m, "from"), para: cabecera(m, "to"), asunto: cabecera(m, "subject"), fecha: cabecera(m, "date"),
    cuerpo: cuerpoTexto(m.payload).slice(0, 30000), adjuntos,
  };
}

export async function gmailBorrador({ para, asunto, cuerpo, hilo }) {
  const mime = [`To: ${para}`, `Subject: =?UTF-8?B?${Buffer.from(asunto).toString("base64")}?=`, "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", Buffer.from(cuerpo).toString("base64")].join("\r\n");
  const d = await api("/gmail/v1/users/me/drafts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: { raw: Buffer.from(mime).toString("base64url"), ...(hilo ? { threadId: hilo } : {}) } }),
  });
  return { borrador: d.id, nota: "Borrador creado. No se ha enviado." };
}

export async function driveBuscar({ q, max = 10 }) {
  const consulta = `fullText contains '${q.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}' and trashed = false`;
  const l = await api(`/drive/v3/files?${new URLSearchParams({ q: consulta, pageSize: String(Math.min(max, 50)), fields: "files(id,name,mimeType,modifiedTime,owners(displayName))" })}`);
  return l.files || [];
}

export async function driveLeer({ id }) {
  const f = await api(`/drive/v3/files/${id}?fields=id,name,mimeType,size`);
  const exportar = { "application/vnd.google-apps.document": "text/plain", "application/vnd.google-apps.spreadsheet": "text/csv", "application/vnd.google-apps.presentation": "text/plain" }[f.mimeType];
  if (exportar) return { nombre: f.name, texto: (await api(`/drive/v3/files/${id}/export?mimeType=${encodeURIComponent(exportar)}`, {}, true)).slice(0, 30000) };
  if (/^text\/|json|xml|csv|sql/.test(f.mimeType) && Number(f.size || 0) < 2e6) return { nombre: f.name, texto: (await api(`/drive/v3/files/${id}?alt=media`, {}, true)).slice(0, 30000) };
  return { nombre: f.name, tipo: f.mimeType, nota: "No es texto; ábrelo en Drive." };
}

// Herramientas que puente-mcp.mjs ofrece a Gemma (gmail_borrador solo con PUENTE_PERMITIR_BORRADOR=1)
export const HERRAMIENTAS = [
  { name: "gmail_buscar", description: "Busca correos (sintaxis de búsqueda de Gmail)", inputSchema: { properties: { q: {}, max: {} } }, run: gmailBuscar },
  { name: "gmail_leer", description: "Lee un correo por id", inputSchema: { properties: { id: {} } }, run: gmailLeer },
  { name: "drive_buscar", description: "Busca documentos de Drive por texto", inputSchema: { properties: { q: {}, max: {} } }, run: driveBuscar },
  { name: "drive_leer", description: "Lee un documento de Drive por id", inputSchema: { properties: { id: {} } }, run: driveLeer },
  { name: "gmail_borrador", description: "Crea un borrador (no envía)", inputSchema: { properties: { para: {}, asunto: {}, cuerpo: {}, hilo: {} } }, run: gmailBorrador },
];

// ---------- CLI ----------
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [orden, ...resto] = process.argv.slice(2);
  const op = (n) => {
    const i = resto.indexOf(n);
    return i >= 0 ? resto[i + 1] : undefined;
  };
  const imprimir = (x) => console.log(JSON.stringify(x, null, 1));
  try {
    if (orden === "login") await login();
    else if (orden === "gmail-buscar") imprimir(await gmailBuscar({ q: resto[0], max: Number(op("--max") || 10) }));
    else if (orden === "gmail-leer") imprimir(await gmailLeer({ id: resto[0] }));
    else if (orden === "gmail-borrador")
      imprimir(await gmailBorrador({ para: op("--para"), asunto: op("--asunto"), cuerpo: readFileSync(op("--cuerpo"), "utf8"), hilo: op("--hilo") }));
    else if (orden === "drive-buscar") imprimir(await driveBuscar({ q: resto[0], max: Number(op("--max") || 10) }));
    else if (orden === "drive-leer") imprimir(await driveLeer({ id: resto[0] }));
    else {
      console.error("Uso: node google.mjs <login|gmail-buscar|gmail-leer|gmail-borrador|drive-buscar|drive-leer> …");
      process.exit(2);
    }
  } catch (e) {
    process.stderr.write(`FALLBACK: ${e.message}\n`);
    process.exit(3);
  }
}
