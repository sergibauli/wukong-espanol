// v34 · TV: vistos, punto guardado y estrenos. Mismas claves y formas que siempre:
// vistos en dele_tv_vistos (["rey-mono-1", …]); dónde se quedó cada episodio en dele_tv_progreso ({clave: segundos}).
import * as React from "react";

export const CLAVE_VISTOS = "dele_tv_vistos";
export const CLAVE_PROGRESO = "dele_tv_progreso";
const DIAS_NUEVO = 7;

function leerJson(clave, porDefecto) {
  try { return JSON.parse(localStorage.getItem(clave) || "null") ?? porDefecto; } catch { return porDefecto; }
}
function guardarJson(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch {}
}
// Un episodio con `estreno` futuro (AAAA-MM-DD) sale bloqueado con cuenta atrás y se abre solo ese día
export const fechaEstreno = (e) => (e.estreno ? new Date(`${e.estreno}T00:00:00`) : null);
export const estaEstrenado = (e, ahora) => !e.estreno || fechaEstreno(e).getTime() <= ahora;
export const esNuevo = (e, ahora) => { const f = fechaEstreno(e); return !!f && f.getTime() <= ahora && ahora - f.getTime() < DIAS_NUEVO * 864e5; };
export function cuentaAtras(fecha, ahora) {
  const min = Math.max(0, Math.floor((fecha.getTime() - ahora) / 6e4)), d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60;
  return d > 0 ? { es: `${d} d ${h} h`, zh: `${d}天${h}小时` } : { es: `${h} h ${String(m).padStart(2, "0")} min`, zh: `${h}小时${m}分钟` };
}
export const aSegundos = (t) => t.split(":").reduce((s, p) => s * 60 + Number(p), 0);

export function useTv(serie) {
  const [ahora, setAhora] = React.useState(() => Date.now());
  const [vistos, setVistos] = React.useState(() => new Set(leerJson(CLAVE_VISTOS, [])));
  const [progreso, setProgreso] = React.useState(() => leerJson(CLAVE_PROGRESO, {}));
  const refs = React.useRef(null);
  refs.current = { vistos, progreso };
  const claveDe = (e) => `${serie.id}-${e.n}`;
  const emitidos = serie.episodios.filter((e) => estaEstrenado(e, ahora));
  const pendientes = serie.episodios.filter((e) => !estaEstrenado(e, ahora));
  // Emitidos, después los que tienen estreno futuro y, si no hay ninguno, la tarjeta «Próximamente»
  const tarjetas = [
    ...emitidos.map((episodio) => ({ tipo: "emitido", episodio })),
    ...pendientes.map((episodio) => ({ tipo: "pendiente", episodio })),
    ...(serie.proximamente && !pendientes.length ? [{ tipo: "pronto" }] : []),
  ];
  // El reloj solo hace falta para la cuenta atrás de los estrenos
  React.useEffect(() => {
    if (!pendientes.length) return undefined;
    const reloj = setInterval(() => setAhora(Date.now()), 30000);
    return () => clearInterval(reloj);
  }, [pendientes.length]);
  const guardarPunto = (e, segundos) => {
    const nuevo = { ...refs.current.progreso };
    if (segundos === null) delete nuevo[claveDe(e)]; else nuevo[claveDe(e)] = Math.round(segundos);
    refs.current.progreso = nuevo;
    setProgreso(nuevo);
    guardarJson(CLAVE_PROGRESO, nuevo);
  };
  const marcarVisto = (e) => {
    const nuevos = new Set(refs.current.vistos).add(claveDe(e));
    setVistos(nuevos);
    guardarJson(CLAVE_VISTOS, [...nuevos]);
    guardarPunto(e, null);
  };
  const visto = (e) => vistos.has(claveDe(e));
  const punto = (e) => refs.current.progreso[claveDe(e)] || 0;
  const fraccion = (e) => (visto(e) ? 1 : Math.min(1, punto(e) / (aSegundos(e.duracion) || 1)));
  return { ahora, emitidos, pendientes, tarjetas, visto, punto, fraccion, guardarPunto, marcarVisto, numVistos: emitidos.filter(visto).length };
}
