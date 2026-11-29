#!/usr/bin/env node
// Delega una tarea pesada a DeepSeek (API) o a Gemma (local, vía Ollama) para ahorrar tokens de Claude.
//
//   node scripts/delegar.mjs deepseek "Resume estos ficheros en 10 puntos" src/lib/srs.js src/lib/progress.js
//   node scripts/delegar.mjs gemma    "Lista las funciones exportadas" src/lib/clases.js
//   echo "texto largo" | node scripts/delegar.mjs gemma "Resume esto" -     # «-» = leer stdin (solo entonces)
//   node scripts/delegar.mjs auto     "Resume este código…" src/x.js     # DeepSeek y, si falla, Gemma (SIN datos de clientes)
//   node scripts/delegar.mjs privado  "Redacta el email…" solucion.md   # datos de clientes: solo Gemma local
//   node scripts/delegar.mjs probar   # comprueba si DeepSeek y Gemma responden
//
// Salida: la respuesta del modelo por stdout.
// Si el modelo no está disponible o falla, sale con código 3 y una línea «FALLBACK: …» por stderr:
// quien llamó (el agente) debe hacer la tarea él mismo con Opus en esfuerzo bajo.
//
// Configuración (variables de entorno o .env en la raíz; nunca claves dentro del código):
//   DEEPSEEK_API_KEY   clave de DeepSeek
//   DEEPSEEK_MODEL     por defecto deepseek-chat
//   OLLAMA_URL         por defecto http://localhost:11434
//   GEMMA_MODEL        por defecto gemma3 (el nombre que muestra `ollama list`)
//   DELEGAR_TIMEOUT_MS por defecto 120000

import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const aqui = dirname(fileURLToPath(import.meta.url));

// .env del repo, junto al script, o en ~/.claude/herramientas (instalación para todos los proyectos)
function cargarEnv() {
  for (const fichero of [resolve(aqui, "..", ".env"), resolve(aqui, ".env"), resolve(homedir(), ".claude", "herramientas", ".env")]) {
    if (!existsSync(fichero)) continue;
    for (const linea of readFileSync(fichero, "utf8").split("\n")) {
      const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (m && !process.env[m[1]] && m[2]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}
cargarEnv();

const TIMEOUT = Number(process.env.DELEGAR_TIMEOUT_MS || 120000);
const MAX_CHARS = 400000; // ~100k tokens: más que esto no compensa enviarlo

const SISTEMA =
  "Eres un asistente experto en programación (React, JavaScript, Node) que trabaja para otro agente. " +
  "Responde solo con el resultado pedido, en el formato pedido, sin introducciones. " +
  "Si algo no se puede saber con lo que te dan, dilo en una línea en vez de inventarlo.";

function fallback(motivo) {
  process.stderr.write(`FALLBACK: ${motivo}\n`);
  process.exit(3);
}

async function conTimeout(url, init) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

async function deepseek(prompt) {
  const clave = process.env.DEEPSEEK_API_KEY;
  if (!clave) throw new Error("falta DEEPSEEK_API_KEY (ponla en .env)");
  const r = await conTimeout("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${clave}` },
    body: JSON.stringify({
      model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
      messages: [
        { role: "system", content: SISTEMA },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
    }),
  });
  if (!r.ok) throw new Error(`DeepSeek respondió ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  const texto = j.choices?.[0]?.message?.content?.trim();
  if (!texto) throw new Error("DeepSeek devolvió una respuesta vacía");
  return texto;
}

async function gemma(prompt) {
  const base = (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/$/, "");
  const r = await conTimeout(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GEMMA_MODEL || "gemma3",
      stream: false,
      options: { temperature: 0.2 },
      messages: [
        { role: "system", content: SISTEMA },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!r.ok) throw new Error(`Ollama respondió ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  const texto = j.message?.content?.trim();
  if (!texto) throw new Error("Gemma devolvió una respuesta vacía");
  return texto;
}

const MODELOS = { deepseek, gemma };
// privado = datos de clientes (Pro, Jira, Gmail, Drive): SOLO Gemma local. Nunca salen a DeepSeek.
const ORDEN = { deepseek: ["deepseek"], gemma: ["gemma"], privado: ["gemma"], auto: ["deepseek", "gemma"] };

async function leerStdin() {
  let datos = "";
  for await (const trozo of process.stdin) datos += trozo;
  return datos;
}

async function probar() {
  for (const [nombre, fn] of Object.entries(MODELOS)) {
    const inicio = Date.now();
    try {
      const r = await fn("Responde exactamente: OK");
      console.log(`${nombre}: funciona (${Date.now() - inicio} ms) → ${r.slice(0, 40)}`);
    } catch (e) {
      console.log(`${nombre}: NO disponible → ${e.cause?.code || e.message}`);
    }
  }
}

async function main() {
  const [modelo, tarea, ...ficheros] = process.argv.slice(2);
  if (modelo === "probar") return probar();
  if (!ORDEN[modelo] || !tarea) {
    console.error('Uso: node scripts/delegar.mjs <privado|auto|deepseek|gemma|probar> "tarea" [ficheros…]');
    process.exit(2);
  }
  let contexto = "";
  for (const f of ficheros) {
    if (f === "-") continue;
    const ruta = resolve(process.cwd(), f);
    if (!existsSync(ruta)) fallback(`no existe el fichero ${f}`);
    contexto += `\n\n=== ${f} ===\n${readFileSync(ruta, "utf8")}`;
  }
  const entrada = ficheros.includes("-") ? await leerStdin() : "";
  if (entrada) contexto += `\n\n=== entrada ===\n${entrada}`;
  if (contexto.length > MAX_CHARS) fallback(`contexto demasiado grande (${contexto.length} caracteres); trocéalo`);

  const prompt = contexto ? `${tarea}\n\nMaterial:${contexto}` : tarea;
  const fallos = [];
  for (const nombre of ORDEN[modelo]) {
    try {
      const texto = await MODELOS[nombre](prompt);
      if (fallos.length) process.stderr.write(`AVISO: ${fallos.join("; ")} → lo hizo ${nombre}\n`);
      process.stdout.write(texto + "\n");
      return;
    } catch (e) {
      fallos.push(`${nombre}: ${e.name === "AbortError" ? "tiempo agotado" : e.cause?.code || e.message}`);
    }
  }
  fallback(`no disponible (${fallos.join("; ")})`);
}

main();
