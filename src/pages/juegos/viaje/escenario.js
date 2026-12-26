// v47 · Viaje del Rey Mono · una sola montaña para la entrada y la partida: al pasar de una a otra el lienzo cambia de sitio y no se
// vuelve a cargar nada. Quien la toma recibe `alSeguir` y `alListo`; al soltarla espera un poco por si la toma la pantalla siguiente.
let viva = null, caja = null, fin = 0;

/** Pone la montaña dentro de `sitio`. Devuelve una función para soltarla. `alFallar`: el equipo no puede con ella. */
export function tomarMontana(sitio, { alSeguir, alListo, alTener, alFallar }) {
  let fuera = false, mia = null; clearTimeout(fin);
  const dar = () => { mia = viva; mia.alSeguir = alSeguir; sitio.append(caja); alTener?.(mia); mia.mesa.medir(); if (mia.lista) alListo?.(); else mia.alListo = alListo; mia.mesa.pedir(); };
  if (viva) dar();
  else import("./montana.js").then(({ Montana }) => {
    if (fuera) return; if (viva) return dar();
    caja = document.createElement("div"); caja.className = "vj-lienzo"; const lienzo = document.createElement("canvas"); lienzo.setAttribute("aria-hidden", "true"); caja.append(lienzo); sitio.append(caja);
    try { viva = new Montana(lienzo); } catch (e) { caja.remove(); caja = null; throw e; }
    dar();
  }).catch(() => { if (!fuera) alFallar?.(); });
  return () => {
    fuera = true; if (!mia || mia !== viva || mia.alSeguir !== alSeguir) return;
    mia.alSeguir = mia.alListo = null; clearTimeout(fin); fin = setTimeout(() => { caja?.remove(); viva?.destruir(); viva = caja = null; }, 700);
  };
}
/** ¿Hay ya una montaña pintada? Entonces la partida no enseña la espera. */
export const montanaLista = () => Boolean(viva?.lista);
