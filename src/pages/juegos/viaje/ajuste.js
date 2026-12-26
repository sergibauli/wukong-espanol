// v41 · Que ninguna pregunta salga cortada: se prueba a una o dos columnas y, si no cabe, más apretada y algo más pequeña
// (nunca por debajo de 13 px). Una palabra jamás se parte por la mitad.
import * as React from "react";

const MINIMO = 13;
/** Coloca `q` (la sección .vj-q) en la primera disposición que cabe entera. */
export function ajustar(q, dos) {
  const ops = q.querySelector(".vj-q__ops"); if (!ops) return;
  const pon = (c, prieto, k) => { ops.dataset.cols = c; q.toggleAttribute("data-prieto", prieto); q.style.zoom = k === 1 ? "" : k; };
  q.dataset.midiendo = ""; pon(1, false, 1);
  const letra = Math.min(...[...q.querySelectorAll("p, small, .vj-q__ops button")].map((e) => parseFloat(getComputedStyle(e).fontSize))), suelo = Math.min(1, MINIMO / letra);
  const parte = () => q.scrollWidth > q.clientWidth + 1 || [...ops.querySelectorAll("button > span"), q.querySelector("h2 > span")].some((e) => e && e.scrollWidth > e.clientWidth + 1), sobra = () => q.scrollHeight - q.clientHeight;
  const a = dos ? [2, 1] : [1, 2], pruebas = [];
  for (const [prieto, k] of [[false, 1], [true, 1], [true, 0.92], [true, 0.85], [true, 0.78]]) for (const c of a) if (k >= suelo || k === 1) pruebas.push([c, prieto, k]);
  if (suelo < 1) for (const c of a) pruebas.push([c, true, Math.round(suelo * 1000) / 1000]);
  let mejor = null;
  for (const p of pruebas) { pon(...p); const roto = parte(), s = Math.max(0, sobra()); if (!roto && s <= 1) { mejor = p; break; } const nota = s + (roto ? 1e4 : 0); if (!mejor || nota < mejor.nota) mejor = Object.assign([...p], { nota }); }
  pon(...mejor); delete q.dataset.midiendo; q.toggleAttribute("data-sigue", sobra() > 1); // si ni así cabe, un degradado avisa de que hay más
}
/** Vuelve a ajustar al cambiar de pregunta, de tamaño o de letra. */
export function useAjuste(ref, dos, cambia) {
  React.useLayoutEffect(() => {
    const q = ref.current, panel = q?.closest(".vj-zona"); if (!q) return undefined;
    let vivo = true; const f = () => vivo && ajustar(q, dos); f();
    document.fonts?.ready.then(f); if (!panel) return () => { vivo = false; };
    let w = panel.clientWidth, h = panel.clientHeight; const ro = new ResizeObserver(() => { if (panel.clientWidth !== w || panel.clientHeight !== h) { w = panel.clientWidth; h = panel.clientHeight; f(); } }); ro.observe(panel);
    return () => { vivo = false; ro.disconnect(); };
  }, [ref, dos, cambia]);
}
