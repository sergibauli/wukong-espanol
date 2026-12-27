// v56 · Cinemáticas de las casillas: los vídeos del dueño (uno por casilla especial, la llegada a la cima y la celebración de quien gana) a pantalla completa, con el personaje o el premio encima.
// Se descargan de uno en uno al empezar la partida; si al llegar a la casilla el suyo no está listo, la partida sigue con el efecto 3D de siempre. Se saltan tocando.
import * as React from "react";
import { QUIEN } from "./personajes.js";
import { Versus } from "./Versus.jsx";

const GANA = { golpes: [0.7, 1.75, 2.3] };
/** `golpes`: segundos en que suena o vibra algo. */
export const CINES = { cofre: { golpes: [0.35, 0.8] }, agujero: { golpes: [0.05, 1.7, 2.6] }, piedra: { golpes: [0.3, 1.0, 2.15] }, reto: { golpes: [0.4, 1.0, 1.9, 2.9, 4.0] }, cima: { golpes: [0.5, 1.6, 2.5] }, "gana-yumimi": { golpes: [0.8, 2.0, 2.6] }, "gana-mono": GANA, "gana-luz": GANA, "gana-nube": GANA, "gana-hoja": GANA, melo: { golpes: [0.3, 1.1] },
  nube: { golpes: [0.3, 1.35] }, puente: { golpes: [0.35, 1.7] }, pagoda: { golpes: [0.75, 1.3] }, pozo: { golpes: [0.35, 2.4] }, farol: { golpes: [0.3, 0.7] }, espejo: { golpes: [0.8, 2.0] }, talisman: { golpes: [0.2, 0.75, 2.15] } };
/** Qué pose lleva el personaje que sale en la escena (`color`) y, si lo hay, el segundo (`otro`). */
const POSE = { agujero: "salto", nube: "triunfo", puente: "salto", pozo: "salto", espejo: "salto", talisman: "triste" };
const lote = new Map(), vistos = new Set(); let vivo = 0; // `vistos`: la segunda vez va más rápida
const fuente = (n) => `./juegos/viaje/cine-${n}.mp4`;
const CAMINO = ["melo", "nube", "puente", "cofre", "pagoda", "farol", "reto", "pozo", "talisman", "agujero", "piedra", "espejo"], cola = [];
/** Baja los vídeos en segundo plano, de uno en uno y en el orden en que salen en el camino. Con ahorro de datos o menos movimiento, ninguno. */
export async function prepararCines(cuales = CAMINO) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
  cola.push(...cuales.filter((n) => CINES[n] && !lote.has(n) && !cola.includes(n))); if (vivo) return; const yo = (vivo = Math.random());
  while (cola.length && yo === vivo) { const n = cola[0]; try { const r = await fetch(fuente(n)), b = r.ok && await r.blob(); if (yo !== vivo) return; if (b) lote.set(n, URL.createObjectURL(b)); } catch { /* sin red: esa casilla usa su efecto 3D */ } cola.shift(); }
  if (yo === vivo) vivo = 0;
}
export const soltarCines = () => { vivo = 0; cola.length = 0; for (const u of lote.values()) URL.revokeObjectURL(u); lote.clear(); vistos.clear(); };
export const hayCine = (n) => lote.has(n);

/** En pantallas anchas, los bordes del vídeo se prolongan por los lados: sin costura. */
export const bordes = (g, x) => { const w = x.videoWidth, h = x.videoHeight; g.drawImage(x, w * 0.07, 0, w * 0.09, h, 0, 0, 1, 16); g.drawImage(x, w * 0.84, 0, w * 0.09, h, 1, 0, 1, 16); };

/** `c`: { n, color?, otro?, premio?: { signo, es, zh }, alGolpe(i), alFin(visto), versus?: [reta, rival], desde?: segundo en que empieza }. */
export function Cinematica({ c }) {
  const v = React.useRef(null), luz = React.useRef(null), caja = React.useRef(null), [va, pon] = React.useState(false), [cierra, cerrar] = React.useState(false), [paso, pasar] = React.useState(0), fin = React.useRef(false);
  const acabar = React.useCallback((visto, ya) => { if (fin.current) return; fin.current = true; if (ya) { c.alFin(visto); return; } cerrar(true); setTimeout(() => c.alFin(visto), 330); }, [c]);
  React.useEffect(() => {
    const x = v.current; let r = 0, i = 0, tope = 0; x.muted = true; const G = CINES[c.n].golpes, g = luz.current.offsetWidth ? luz.current.getContext("2d") : null,  prisa = vistos.has(c.n) ? 1.35 : 1;
    if (g) g.imageSmoothingQuality = "high"; if (c.desde) { x.currentTime = c.desde; while (G[i] < c.desde) i++; } const mira = () => { if (g) bordes(g, x); if (c.versus) pasar(x.currentTime > 2.85 ? 2 : x.currentTime > 1.5 ? 1 : 0); while (i < G.length && x.currentTime >= G[i]) { c.alGolpe?.(i); i++; } if (x.ended || (x.duration && x.currentTime > x.duration - 0.05)) { if (c.premio || c.versus) r = setTimeout(() => acabar(true), c.versus ? 750 : 1000); else acabar(true); return; } r = requestAnimationFrame(mira); };
    const falla = setTimeout(() => acabar(false, true), 1500); // no arranca: sigue la partida
    x.play().then(() => { clearTimeout(falla); if (fin.current) return; pon(true); vistos.add(c.n); if (prisa > 1) { x.playbackRate = prisa; requestAnimationFrame(() => caja.current?.getAnimations({ subtree: true }).forEach((a) => { a.playbackRate = prisa; })); } tope = setTimeout(() => acabar(true), 7000); mira(); }).catch(() => acabar(false, true));
    return () => { clearTimeout(falla); clearTimeout(tope); cancelAnimationFrame(r); clearTimeout(r); x.pause(); acabar(false, true); };
  }, [c, acabar]);
  return (
    <div className={`vj-cine es-${c.n}${va ? " es-lista" : ""}${cierra ? " es-fuera" : ""}`} onClick={() => va && acabar(true)}>
      <canvas ref={luz} width="2" height="16" aria-hidden="true" />
      <div className="vj-cine__caja" ref={caja}>
        <video ref={v} src={lote.get(c.n)} muted playsInline preload="auto" aria-hidden="true" />
        {va && [c.color, c.otro].map((k, i) => k && <img key={i} className={`vj-cine__ser${i ? " es-otro" : ""}`} src={`./juegos/viaje/personajes/${QUIEN[k]}-${POSE[c.n]}.webp`} alt="" />)}
      </div>
      {va && c.versus && <Versus a={c.versus[0]} b={c.versus[1]} paso={paso} />}
      {va && c.premio && <p className="vj-cine__premio" role="status"><b translate="no">{c.premio.signo}</b><span>{c.premio.es}<small lang="zh-CN">{c.premio.zh}</small></span></p>}
      {c.n === "agujero" && va && <i className="vj-cine__luz" />}
      <button type="button" className="vj-cine__saltar" onClick={(e) => { e.stopPropagation(); if (va) acabar(true); }}>Saltar <span lang="zh-CN">跳过</span></button>
    </div>
  );
}
