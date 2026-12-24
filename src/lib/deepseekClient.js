// Cliente único para DeepSeek. Ningún componente debe llamar a api.deepseek.com directamente.
// La web no lleva ninguna clave: cada alumno usa la suya, guardada en su cuenta (apiIA.js), y paga su consumo.
import { claveIA, esFalloApi, hayIA, pedirApiIA, textoFalloApi } from "./apiIA.js";

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";
// «deepseek-chat» se retiró el 24-jul-2026. Sin razonamiento: responde antes y gasta menos.
const MODELO = "deepseek-flash";

export const isAIAvailable = hayIA;

// Respuestas deterministas (temperatura ≤ 0,3: correcciones, evaluaciones) guardadas en el navegador: repetir la misma
// petición (volver a abrir una corrección, reintentar) no gasta tokens. 40 entradas, 7 días.
const CACHE_KEY = "ai-espanol:ia-cache-v1";
const CACHE_MAX = 40;
const CACHE_TTL = 7 * 864e5;
async function cacheId(body) {
  try {
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
    return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}
function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}
function cacheable(body) {
  try {
    const t = JSON.parse(body || "{}").temperature;
    return typeof t === "number" && t <= 0.3;
  } catch {
    return false;
  }
}

const respuestaError = (codigo, status) => new Response(JSON.stringify({ error: { message: textoFalloApi(codigo), code: codigo } }), { status, headers: { "Content-Type": "application/json" } });

/**
 * Sustituto de fetch() para las llamadas de chat a DeepSeek. Acepta la misma URL/opciones que antes
 * (se ignoran la URL y las cabeceras) y devuelve una Response con el formato de DeepSeek.
 * Si falta la clave, no vale o no tiene saldo, abre la ventana «API IA» y devuelve un error con su código
 * (FALLOS_API). init.automatica = true: la app la pide sola, así que no abre nada.
 */
export async function deepseekFetch(_url, init = {}) {
  const res = await pedir(init);
  if (!res.ok && !init.automatica) {
    const codigo = (await res.clone().json().catch(() => null))?.error?.code;
    if (esFalloApi(codigo)) pedirApiIA(codigo);
  }
  return res;
}

async function pedir(init) {
  const id = cacheable(init.body) ? await cacheId(init.body) : null;
  const guardada = id && readCache()[id];
  if (guardada && Date.now() - guardada.t < CACHE_TTL) {
    return new Response(guardada.r, { status: 200, headers: { "Content-Type": "application/json" } });
  }
  const clave = claveIA();
  if (!clave) return respuestaError("sin_api", 401);
  const res = await fetch(DEEPSEEK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${clave}` },
    body: JSON.stringify(cuerpo(JSON.parse(init.body || "{}"))),
  });
  if (res.status === 401) return respuestaError("api_rechazada", 401);
  if (res.status === 402) return respuestaError("sin_saldo", 402);
  if (id && res.ok) {
    const texto = await res.clone().text();
    try {
      if (JSON.parse(texto)?.choices?.[0]?.finish_reason === "length") return res; // respuesta cortada: no se guarda
      const c = readCache();
      c[id] = { t: Date.now(), r: texto };
      const claves = Object.keys(c).sort((a, b) => c[a].t - c[b].t);
      for (const k of claves.slice(0, Math.max(0, claves.length - CACHE_MAX))) delete c[k];
      localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch {}
  }
  return res;
}

// Para no gastar de más el saldo del alumno: modelo barato, tope de respuesta y solo los últimos 12 mensajes del chat
function cuerpo(b) {
  const mensajes = Array.isArray(b.messages) ? b.messages : [];
  const nSistema = mensajes.findIndex((m) => m.role !== "system");
  return {
    model: MODELO,
    thinking: { type: "disabled" },
    messages: nSistema < 0 ? mensajes : [...mensajes.slice(0, nSistema), ...mensajes.slice(nSistema).slice(-12)],
    temperature: b.temperature ?? 0.7,
    max_tokens: Math.min(8000, Number(b.max_tokens) || 1200),
    ...(b.response_format ? { response_format: b.response_format } : {}),
  };
}
