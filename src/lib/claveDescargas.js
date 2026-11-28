// Contraseña de las descargas (PDF de exámenes y cuadernos de unidad) y del acceso de administración.
// La contraseña NO está en el código: solo su huella PBKDF2-SHA256 (sal aleatoria, 600 000 iteraciones).
// Si hay backend (VITE_API_URL), se comprueba primero en el Worker (/descargas/verificar, secreto DOWNLOAD_PASSWORD);
// si el Worker no responde o no tiene ese endpoint, se comprueba en el navegador con la huella.
// Para cambiarla: genera una huella nueva con scripts/huella-clave.mjs y sustituye SAL y HUELLA (y el secreto del Worker).

const SAL = "a65bedb2d01418405b72516a99ab0619";
const ITERACIONES = 600000;
const HUELLA = "7159e240f067b3dca8f68eb03f37de221028c5ed3531e9525fd0ba482845b45a";

const API = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const CLAVE_SESION = "wk_descargas_ok";
const DURACION_MS = 4 * 3600e3; // desbloqueo válido 4 h en esta pestaña

const hexABytes = (hex) => new Uint8Array(hex.match(/../g).map((par) => parseInt(par, 16)));
const bytesAHex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function huellaLocal(clave) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: hexABytes(SAL), iterations: ITERACIONES }, material, 256);
  return bytesAHex(bits);
}

// Comparación sin atajos (mismo tiempo acierte o no)
function iguales(a, b) {
  if (a.length !== b.length) return false;
  let diferencia = 0;
  for (let i = 0; i < a.length; i++) diferencia |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferencia === 0;
}

// Solo la huella local (acceso de administración sin backend)
export async function comprobarClaveLocal(clave) {
  try {
    return iguales(await huellaLocal(String(clave || "").trim()), HUELLA);
  } catch {
    return false;
  }
}

export async function comprobarClave(clave) {
  const limpia = String(clave || "").trim();
  if (!limpia) return false;
  if (API) {
    try {
      const respuesta = await fetch(`${API}/descargas/verificar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clave: limpia }),
      });
      if (respuesta.ok) return Boolean((await respuesta.json()).ok);
      if (respuesta.status === 403) return false;
    } catch {}
  }
  try {
    return iguales(await huellaLocal(limpia), HUELLA);
  } catch {
    return false;
  }
}

export function descargasDesbloqueadas() {
  try {
    return Date.now() < Number(sessionStorage.getItem(CLAVE_SESION) || 0);
  } catch {
    return false;
  }
}

export function recordarDesbloqueo() {
  try {
    sessionStorage.setItem(CLAVE_SESION, String(Date.now() + DURACION_MS));
  } catch {}
}
