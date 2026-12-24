import * as React from "react";

// Subrayador de la lectura, como el lápiz en el cuadernillo del examen. Con él puesto: arrastrar subraya lo elegido y un
// toque subraya la frase entera; otro toque la borra. Usa los resaltados CSS del navegador (no cambia el HTML del texto);
// si no los tiene, el botón no sale. Lo subrayado dura lo que la pestaña abierta.

const NOMBRE = "de34n-lapiz";
export const haySubrayador = typeof CSS !== "undefined" && !!CSS.highlights && typeof Highlight === "function";

let puesto = false;
const oyentes = new Set();
const suscribir = (o) => (oyentes.add(o), () => oyentes.delete(o));
export function useLapiz() {
  const activo = React.useSyncExternalStore(suscribir, () => puesto);
  return [activo, () => ((puesto = !puesto), oyentes.forEach((o) => o()))];
}

const guardado = (clave) => {
  try {
    return JSON.parse(sessionStorage.getItem(clave)) || [];
  } catch {
    return [];
  }
};

// Posiciones contadas sobre el texto fijo: lo que se rellena en los huecos (botones) no cuenta
function nodosDe(raiz) {
  const nodos = [];
  let total = 0;
  raiz.querySelectorAll(".td").forEach((td) => {
    const paseo = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest("button") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
    for (let n = paseo.nextNode(); n; n = paseo.nextNode()) {
      nodos.push({ n, desde: total, hasta: total + n.length });
      total += n.length;
    }
  });
  return nodos;
}
const lugar = (nodos, nodo, i) => {
  const x = nodos.find((q) => q.n === nodo);
  return x ? x.desde + i : -1;
};
const texto = (nodos) => nodos.map((q) => q.n.data).join("");
const parrafo = (n) => n.parentElement.closest("p, li, h3, .td");

/** Junta las marcas que se pisan */
const unir = (marcas) =>
  [...marcas].sort((a, b) => a[0] - b[0]).reduce((r, m) => {
    const u = r.at(-1);
    if (u && m[0] <= u[1]) u[1] = Math.max(u[1], m[1]);
    else r.push([...m]);
    return r;
  }, []);

/** clave: identifica el texto. Devuelve los manejadores para la hoja. */
export function useSubrayado(hojaRef, clave) {
  const [lapiz] = useLapiz();
  const [marcas, setMarcas] = React.useState(() => guardado(clave));
  React.useEffect(() => {
    try {
      sessionStorage.setItem(clave, JSON.stringify(marcas));
    } catch {
      /* sin almacenamiento: solo mientras se ve */
    }
  }, [clave, marcas]);
  // Tras cada pintado: React puede haber cambiado los nodos de texto
  React.useLayoutEffect(() => {
    if (!haySubrayador || !hojaRef.current) return;
    const trozos = [];
    const nodos = marcas.length ? nodosDe(hojaRef.current) : [];
    for (const [a, z] of marcas)
      for (const { n, desde, hasta } of nodos) {
        if (hasta <= a || desde >= z) continue;
        const r = new Range();
        r.setStart(n, Math.max(0, a - desde));
        r.setEnd(n, Math.min(n.length, z - desde));
        trozos.push(r);
      }
    CSS.highlights.set(NOMBRE, new Highlight(...trozos));
  });
  React.useEffect(() => () => void (haySubrayador && CSS.highlights.delete(NOMBRE)), []);

  const onClick = (e) => {
    if (!lapiz || !haySubrayador || e.target.closest("button")) return;
    const nodos = nodosDe(hojaRef.current);
    const todo = texto(nodos);
    const sel = window.getSelection();
    if (sel.rangeCount && !sel.isCollapsed) {
      const r = sel.getRangeAt(0);
      const dentro = nodos.filter((q) => r.intersectsNode(q.n));
      if (!dentro.length) return;
      let a = lugar(nodos, r.startContainer, r.startOffset);
      let z = lugar(nodos, r.endContainer, r.endOffset);
      if (a < 0) a = dentro[0].desde;
      if (z < 0) z = dentro.at(-1).hasta;
      // A palabras completas
      while (a > 0 && /[\p{L}\p{N}]/u.test(todo[a - 1]) && /[\p{L}\p{N}]/u.test(todo[a])) a -= 1;
      while (z < todo.length && /[\p{L}\p{N}]/u.test(todo[z]) && /[\p{L}\p{N}]/u.test(todo[z - 1])) z += 1;
      sel.removeAllRanges();
      if (z > a) setMarcas((m) => unir([...m, [a, z]]));
      return;
    }
    const c = document.caretPositionFromPoint?.(e.clientX, e.clientY);
    const v = c ? null : document.caretRangeFromPoint?.(e.clientX, e.clientY);
    const nodo = c?.offsetNode || v?.startContainer;
    const p = lugar(nodos, nodo, c ? c.offset : v?.startOffset || 0);
    if (p < 0) return;
    if (marcas.some(([a, z]) => p >= a && p <= z)) return setMarcas((m) => m.filter(([a, z]) => p < a || p > z));
    // La frase tocada, sin salir de su párrafo
    const suyos = nodos.filter((q) => parrafo(q.n) === parrafo(nodo));
    let a = p;
    let z = p;
    const [ini, fin] = [suyos[0].desde, suyos.at(-1).hasta];
    while (a > ini && !/[.!?…]\s/.test(todo.slice(a - 1, a + 1))) a -= 1;
    while (a < p && /\s/.test(todo[a])) a += 1;
    while (z < fin && !/[.!?…]/.test(todo[z])) z += 1;
    while (z < fin && /[.!?…»”"')]/.test(todo[z])) z += 1;
    if (z > a) setMarcas((m) => unir([...m, [a, z]]));
  };
  return { lapiz: lapiz && haySubrayador, onClick };
}
