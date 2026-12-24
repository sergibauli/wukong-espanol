// API IA de cada alumno: su propia clave de DeepSeek, guardada en su cuenta.
//
// - Con cuenta de Clerk va en `user.unsafeMetadata.apiIA`: solo la lee y la cambia ese usuario, y le sigue a todos sus
//   dispositivos. No pasa por nuestro Worker ni por el progreso sincronizado.
// - El admin local no tiene cuenta: su clave se queda en este navegador.
// - Antes de guardarla se comprueba con /user/balance, que no gasta saldo.

const CLAVE_LOCAL = "ai-espanol:api-ia";
const SALDO_URL = "https://api.deepseek.com/user/balance";
export const PAGINA_CLAVES = "https://platform.deepseek.com/api_keys";
export const PAGINA_SALDO = "https://platform.deepseek.com/top_up";

const usuario = () => window.Clerk?.user || null;

export function claveIA() {
  const u = usuario();
  if (u) return String(u.unsafeMetadata?.apiIA?.clave || "");
  try {
    return localStorage.getItem(CLAVE_LOCAL) || "";
  } catch {
    return "";
  }
}
export const hayIA = () => Boolean(claveIA());

// ---------- Avisos a la interfaz ----------
const CAMBIO = "api-ia:cambio";
const PEDIR = "api-ia:pedir";
export const avisarCambioIA = () => window.dispatchEvent(new Event(CAMBIO));
export function alCambiarIA(f) {
  window.addEventListener(CAMBIO, f);
  window.addEventListener("storage", f);
  return () => (window.removeEventListener(CAMBIO, f), window.removeEventListener("storage", f));
}
/** Abre la ventana «API IA». motivo: uno de los códigos de FALLOS_API, o nada si la abre el alumno */
export const pedirApiIA = (motivo = null) => window.dispatchEvent(new CustomEvent(PEDIR, { detail: { motivo } }));
export function alPedirApiIA(f) {
  const g = (e) => f(e.detail?.motivo || null);
  window.addEventListener(PEDIR, g);
  return () => window.removeEventListener(PEDIR, g);
}

// ---------- Fallos que se arreglan desde esa ventana ----------
export const FALLOS_API = {
  sin_api: { es: "Para usar la IA, añade tu API IA.", zh: "使用 AI 功能前，请先添加你的 API 密钥。" },
  api_rechazada: { es: "DeepSeek ya no acepta tu clave. Pon una nueva.", zh: "DeepSeek 不再接受此密钥，请更换。" },
  sin_saldo: { es: "Tu cuenta de DeepSeek no tiene saldo. Recárgala.", zh: "你的 DeepSeek 账户余额不足，请充值。" },
};
export const esFalloApi = (codigo) => Object.hasOwn(FALLOS_API, codigo || "");
export const textoFalloApi = (codigo) => `${FALLOS_API[codigo].es} ${FALLOS_API[codigo].zh}`;

// ---------- Comprobar y guardar ----------
/** Deja solo la clave aunque se pegue con espacios, comillas o «Bearer» */
export const limpiarClave = (texto) => String(texto || "").trim().replace(/^bearer\s+/i, "").replace(/^["'`]+|["'`]+$/g, "").trim();

/**
 * Pregunta a DeepSeek si la clave vale.
 * @returns {Promise<{estado: "valida", conSaldo: boolean, saldo: string} | {estado: "incorrecta" | "sin-respuesta"}>}
 */
export async function comprobarClave(clave) {
  if (!/^[\x21-\x7e]{10,200}$/.test(clave)) return { estado: "incorrecta" };
  try {
    const res = await fetch(SALDO_URL, { headers: { Authorization: `Bearer ${clave}` }, cache: "no-store", signal: AbortSignal.timeout(20000) });
    if (res.status === 401 || res.status === 403) return { estado: "incorrecta" };
    if (!res.ok) return { estado: "sin-respuesta" };
    const datos = await res.json();
    const saldos = Array.isArray(datos.balance_infos) ? datos.balance_infos : [];
    return { estado: "valida", conSaldo: datos.is_available !== false, saldo: saldos.map((s) => `${s.total_balance} ${s.currency}`).join(" · ") };
  } catch {
    return { estado: "sin-respuesta" };
  }
}

async function escribir(clave) {
  const u = usuario();
  if (u) await u.update({ unsafeMetadata: { ...u.unsafeMetadata, apiIA: clave ? { proveedor: "deepseek", clave } : null } });
  else if (clave) localStorage.setItem(CLAVE_LOCAL, clave);
  else localStorage.removeItem(CLAVE_LOCAL);
  avisarCambioIA();
}
/** Guardan o quitan la clave en la cuenta. Fallan (rechazan) si la cuenta no responde. */
export const guardarClaveIA = (clave) => escribir(clave);
export const quitarClaveIA = () => escribir("");
