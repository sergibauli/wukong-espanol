#!/usr/bin/env node
// Puente local: da a Gemma (IA local) acceso a los MCP del ERP (Airtool Pro / Preproducción), Atlassian
// y a Gmail/Drive (google.mjs), sin pasar por Claude. Los datos de clientes no salen de tu ordenador.
//
//   node puente-mcp.mjs servidores                         # qué servidores hay y si responden
//   node puente-mcp.mjs herramientas pro                   # herramientas PERMITIDAS de un servidor
//   node puente-mcp.mjs llamar pro db_query '{"sql":"…"}'   # llama a una herramienta (sin IA)
//   node puente-mcp.mjs preguntar "¿Qué hace el trigger X en Pro?" --servidores pro,pre[,google] [--pasos 12]
//       → Gemma decide qué herramientas usar, las llama aquí y devuelve la respuesta con las pruebas.
//
// Configuración: puente.json junto a este script (o en ~/.claude/herramientas/). Ejemplo en puente.ejemplo.json.
// Seguridad:
//   - Solo se pueden usar las herramientas de "permitidas". Sin esa lista, solo las que el servidor marca
//     como de solo lectura (readOnlyHint). Las marcadas como destructivas no se permiten nunca.
//   - Los tokens van en .env (${VARIABLE} en puente.json), nunca en el JSON.
//   - El modo «preguntar» usa SOLO Gemma (local): son datos de clientes.
// Fallo: código 3 y «FALLBACK: …» por stderr (entonces lo hace Claude con sus conectores).

import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const aqui = dirname(fileURLToPath(import.meta.url));
const carpetas = [resolve(aqui, ".."), aqui, join(homedir(), ".claude", "herramientas")];
for (const d of carpetas) {
  const f = join(d, ".env");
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
const expandir = (v) =>
  typeof v === "string"
    ? v.replace(/\$\{(\w+)\}/g, (_, n) => {
        if (!process.env[n]) throw new Error(`falta ${n} en .env`);
        return process.env[n];
      })
    : v;

function cargarConfig() {
  const f = [process.env.PUENTE_CONFIG, join(aqui, "puente.json"), join(homedir(), ".claude", "herramientas", "puente.json")].find(
    (x) => x && existsSync(x),
  );
  if (!f) fallback("no hay puente.json (copia puente.ejemplo.json y rellénalo)");
  return JSON.parse(readFileSync(f, "utf8")).servidores || {};
}

// ---------- Cliente MCP mínimo (Streamable HTTP, JSON-RPC) ----------
class ClienteMCP {
  constructor(nombre, cfg) {
    this.nombre = nombre;
    this.url = expandir(cfg.url);
    this.cabeceras = Object.fromEntries(Object.entries(cfg.headers || {}).map(([k, v]) => [k, expandir(v)]));
    this.permitidas = cfg.permitidas || null;
    this.sesion = null;
    this.id = 0;
  }
  async rpc(metodo, params, notificacion = false) {
    const cuerpo = { jsonrpc: "2.0", method: metodo, ...(params ? { params } : {}) };
    if (!notificacion) cuerpo.id = ++this.id;
    const r = await fetch(this.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "MCP-Protocol-Version": "2025-06-18",
        ...(this.sesion ? { "Mcp-Session-Id": this.sesion } : {}),
        ...this.cabeceras,
      },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(Number(process.env.PUENTE_TIMEOUT_MS || 90000)),
    });
    this.sesion = r.headers.get("mcp-session-id") || this.sesion;
    if (notificacion) return null;
    if (!r.ok) throw new Error(`${this.nombre}: HTTP ${r.status} ${(await r.text()).slice(0, 150)}`);
    const texto = await r.text();
    const mensajes = (r.headers.get("content-type") || "").includes("text/event-stream")
      ? texto
          .split("\n")
          .filter((l) => l.startsWith("data:"))
          .map((l) => {
            try {
              return JSON.parse(l.slice(5));
            } catch {
              return null;
            }
          })
      : [JSON.parse(texto)];
    const m = mensajes.find((x) => x && x.id === cuerpo.id);
    if (!m) throw new Error(`${this.nombre}: respuesta sin id ${cuerpo.id}`);
    if (m.error) throw new Error(`${this.nombre}: ${m.error.message}`);
    return m.result;
  }
  async iniciar() {
    await this.rpc("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "puente-mcp", version: "1.0" },
    });
    await this.rpc("notifications/initialized", null, true);
  }
  async herramientas() {
    if (this._h) return this._h;
    const todas = [];
    let cursor;
    do {
      const r = await this.rpc("tools/list", cursor ? { cursor } : {});
      todas.push(...(r.tools || []));
      cursor = r.nextCursor;
    } while (cursor);
    this._h = todas.filter((t) => this.permitida(t));
    return this._h;
  }
  permitida(t) {
    if (t.annotations?.destructiveHint === true) return false;
    if (this.permitidas) return this.permitidas.includes(t.name);
    return t.annotations?.readOnlyHint === true;
  }
  async llamar(nombre, args) {
    const h = (await this.herramientas()).find((t) => t.name === nombre);
    if (!h) throw new Error(`${this.nombre}.${nombre} no está permitida (mira «herramientas ${this.nombre}»)`);
    const r = await this.rpc("tools/call", { name: nombre, arguments: args || {} });
    const texto = (r.content || []).map((c) => (c.type === "text" ? c.text : `[${c.type}]`)).join("\n");
    if (r.isError) throw new Error(`${this.nombre}.${nombre}: ${texto.slice(0, 500)}`);
    return texto || JSON.stringify(r.structuredContent ?? r);
  }
}

// ---------- Gmail/Drive como «servidor» más (google.mjs) ----------
async function clienteGoogle() {
  const g = await import(join(aqui, "google.mjs"));
  const defs = g.HERRAMIENTAS;
  return {
    nombre: "google",
    iniciar: async () => g.tokenAcceso(),
    herramientas: async () => defs.filter((d) => d.name !== "gmail_borrador" || process.env.PUENTE_PERMITIR_BORRADOR === "1"),
    llamar: async (n, a) => {
      const d = defs.find((x) => x.name === n);
      if (!d) throw new Error(`google.${n} no existe`);
      return JSON.stringify(await d.run(a || {}), null, 1);
    },
  };
}

async function abrir(nombres) {
  const cfg = cargarConfig();
  const clientes = {};
  for (const n of nombres) {
    const c = n === "google" ? await clienteGoogle() : cfg[n] ? new ClienteMCP(n, cfg[n]) : null;
    if (!c) throw new Error(`servidor desconocido: ${n} (en puente.json: ${Object.keys(cfg).join(", ") || "ninguno"})`);
    await c.iniciar();
    clientes[n] = c;
  }
  return clientes;
}

// ---------- Gemma usando las herramientas ----------
async function gemma(mensajes) {
  const base = (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/$/, "");
  const r = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.GEMMA_MODEL || "gemma3",
      stream: false,
      format: "json",
      options: { temperature: 0.1, num_ctx: Number(process.env.GEMMA_CTX || 16384) },
      messages: mensajes,
    }),
    signal: AbortSignal.timeout(Number(process.env.DELEGAR_TIMEOUT_MS || 180000)),
  });
  if (!r.ok) throw new Error(`Ollama ${r.status}`);
  return (await r.json()).message?.content || "";
}

async function preguntar(tarea, clientes, pasos) {
  const catalogo = [];
  for (const [srv, c] of Object.entries(clientes))
    for (const t of await c.herramientas())
      catalogo.push(`- ${srv}.${t.name}: ${(t.description || "").split("\n")[0].slice(0, 160)} | args: ${JSON.stringify(t.inputSchema?.properties ? Object.keys(t.inputSchema.properties) : [])}`);
  const sistema = `Eres un investigador de incidencias de un ERP (Airtool/Altima). Respondes en español.
Tienes estas herramientas (solo lectura):
${catalogo.join("\n")}
Reglas: "pro" es PRODUCCIÓN y es la fuente de verdad; "pre" es preproducción, solo para comparar. Limita las consultas (WHERE y pocas filas).
En cada turno responde SOLO un JSON:
{"herramienta":"servidor.nombre","argumentos":{...},"motivo":"por qué"}   para usar una herramienta, o
{"respuesta":"texto final","pruebas":["servidor.herramienta(args) → dato clave", ...],"dudas":"lo no comprobado"}   para terminar.
No inventes nombres de tablas ni datos: compruébalos con las herramientas.`;
  const mensajes = [
    { role: "system", content: sistema },
    { role: "user", content: tarea },
  ];
  const traza = [];
  for (let i = 0; i < pasos; i++) {
    const crudo = await gemma(mensajes);
    let accion;
    try {
      accion = JSON.parse(crudo);
    } catch {
      mensajes.push({ role: "assistant", content: crudo }, { role: "user", content: "Responde solo con el JSON pedido." });
      continue;
    }
    if (accion.respuesta) return { ...accion, traza };
    mensajes.push({ role: "assistant", content: JSON.stringify(accion) });
    const [srv, nombre] = String(accion.herramienta || "").split(".");
    let resultado;
    try {
      if (!clientes[srv]) throw new Error(`servidor ${srv} no disponible`);
      resultado = (await clientes[srv].llamar(nombre, accion.argumentos)).slice(0, 8000);
    } catch (e) {
      resultado = `ERROR: ${e.message}`;
    }
    traza.push(`${accion.herramienta}(${JSON.stringify(accion.argumentos || {})}) → ${resultado.slice(0, 200).replace(/\n/g, " ")}`);
    mensajes.push({ role: "user", content: `Resultado de ${accion.herramienta}:\n${resultado}` });
  }
  return { respuesta: null, dudas: `sin conclusión tras ${pasos} pasos`, traza };
}

// ---------- CLI ----------
const [orden, ...resto] = process.argv.slice(2);
const opcion = (n, def) => {
  const i = resto.indexOf(n);
  return i >= 0 ? resto[i + 1] : def;
};
try {
  if (orden === "servidores") {
    const cfg = cargarConfig();
    for (const n of [...Object.keys(cfg), "google"]) {
      try {
        const c = (await abrir([n]))[n];
        console.log(`${n}: OK, ${(await c.herramientas()).length} herramientas permitidas`);
      } catch (e) {
        console.log(`${n}: NO → ${e.cause?.code || e.message}`);
      }
    }
  } else if (orden === "herramientas") {
    const c = (await abrir([resto[0]]))[resto[0]];
    for (const t of await c.herramientas()) console.log(`${t.name}: ${(t.description || "").split("\n")[0].slice(0, 120)}`);
  } else if (orden === "llamar") {
    const [srv, nombre, json] = resto;
    const c = (await abrir([srv]))[srv];
    console.log(await c.llamar(nombre, json ? JSON.parse(json) : {}));
  } else if (orden === "preguntar") {
    const tarea = resto[0];
    const nombres = opcion("--servidores", "pro").split(",");
    const r = await preguntar(tarea, await abrir(nombres), Number(opcion("--pasos", 12)));
    if (!r.respuesta) fallback(`Gemma no llegó a una conclusión. Traza:\n${r.traza.join("\n")}`);
    console.log(`RESPUESTA (Gemma, local):\n${r.respuesta}\n\nPRUEBAS:\n${(r.pruebas || []).map((p) => "- " + p).join("\n")}\n\nDUDAS: ${r.dudas || "-"}\n\nTRAZA:\n${r.traza.map((t) => "- " + t).join("\n")}`);
  } else {
    console.error("Uso: node puente-mcp.mjs <servidores|herramientas SRV|llamar SRV HERR 'json'|preguntar \"tarea\" --servidores pro,pre,google>");
    process.exit(2);
  }
} catch (e) {
  fallback(e.cause?.code ? `${e.message} (${e.cause.code})` : e.message);
}
