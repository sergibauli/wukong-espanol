// v56 · Cinemáticas de las casillas: los vídeos del dueño (uno por casilla especial, la llegada a la cima y la celebración de quien gana) a pantalla completa, con el personaje o el premio encima.
// Se descargan de uno en uno al empezar la partida; si al llegar a la casilla el suyo no está listo, la partida sigue con el efecto 3D de siempre. Se saltan tocando.
import * as React from "react";
import { QUIEN } from "./personajes.js";
import { Versus } from "./Versus.jsx";
import { EscenaTambor, Mundo, TAMBOR, cargarTambor, hayMundo, hayTambor, olvidarTambor } from "./tamborGL.js";
import "../../../styles/v67-viaje-tambor.css";

const GANA = { golpes: [0.7, 1.75, 2.3] };
/** `golpes`: segundos en que suena o vibra algo. El reto abre con la escena del tambor (tamborGL.js) y sus segundos cuentan desde ahí; `solo`, los del vídeo a secas, cuando no hay WebGL2. Con WebGL2 el reto no usa el vídeo: detrás del tambor está ya el campo del duelo (Mundo). */
export const CINES = { cofre: { golpes: [0.35, 0.8] }, agujero: { golpes: [0.05, 1.7, 2.6] }, piedra: { golpes: [0.3, 1.0, 2.15] }, reto: { golpes: [...TAMBOR.golpes, 3.15, 4.25], solo: [0.4, 1.0, 1.9, 2.9, 4.0] }, cima: { golpes: [0.5, 1.6, 2.5] }, "gana-yumimi": { golpes: [0.8, 2.0, 2.6] }, "gana-mono": GANA, "gana-luz": GANA, "gana-nube": GANA, "gana-hoja": GANA, melo: { golpes: [0.3, 1.1] },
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
  while (cola.length && yo === vivo) { const n = cola[0]; if (n === "reto") cargarTambor(); try { const r = await fetch(fuente(n)), b = r.ok && await r.blob(); if (yo !== vivo) return; if (b) lote.set(n, URL.createObjectURL(b)); } catch { /* sin red: esa casilla usa su efecto 3D */ } cola.shift(); }
  if (yo === vivo) vivo = 0;
}
export const soltarCines = () => { vivo = 0; cola.length = 0; for (const u of lote.values()) URL.revokeObjectURL(u); lote.clear(); vistos.clear(); olvidarTambor(); };
export const hayCine = (n) => lote.has(n);

/** En pantallas anchas, los bordes del vídeo se prolongan por los lados: sin costura. */
export const bordes = (g, x) => { const w = x.videoWidth, h = x.videoHeight; g.drawImage(x, w * 0.07, 0, w * 0.09, h, 0, 0, 1, 16); g.drawImage(x, w * 0.84, 0, w * 0.09, h, 1, 0, 1, 16); };

/** `c`: { n, color?, otro?, premio?: { signo, es, zh }, alGolpe(i), alFin(visto), versus?: [reta, rival], desde?: segundo en que empieza }. */
export function Cinematica({ c }) {
  const v = React.useRef(null), luz = React.useRef(null), caja = React.useRef(null), parche = React.useRef(null), campo = React.useRef(null), [va, pon] = React.useState(false), [cierra, cerrar] = React.useState(false), [paso, pasar] = React.useState(0), fin = React.useRef(false);
  const [tambor, ponTambor] = React.useState(() => c.n === "reto" && !c.desde && hayTambor()), [abierto, abrir] = React.useState(false); // la escena del tambor va delante del vídeo, que espera escondido en los dragones hasta el tercer golpe (`abierto`)
  const [mundo, ponMundo] = React.useState(() => c.n === "reto" && hayTambor() && hayMundo()); // el campo del duelo, vivo, en vez del vídeo: la escena entera va entonces con su propio reloj
  const acabar = React.useCallback((visto, ya) => { if (fin.current) return; fin.current = true; if (ya) { c.alFin(visto); return; } cerrar(true); setTimeout(() => c.alFin(visto), 330); }, [c]);
  /** Tambor (si toca), campo del duelo, rivales y VS, todo con un solo reloj `T`, que cuenta como en TAMBOR. Al acabar, el campo se queda puesto y se lo cede al duelo. */
  const conMundo = (m, escena) => {
    const G = CINES.reto.golpes, prisa = vistos.has("reto") ? 1.25 : 1; let T = escena ? 0 : TAMBOR.entra, i = 0, r = 0, antes = 0, lento = 0, n = 0, visto = false; while (G[i] < T) i++; vistos.add("reto"); pon(true); if (!escena) abrir(true);
    const mira = (ahora) => {
      const dt = antes ? Math.min(ahora - antes, 100) : 0; antes = ahora; T += (dt / 1000) * prisa; const abre = T > TAMBOR.golpes[2];
      if (escena && T >= TAMBOR.fin) { escena.soltar(); escena = null; ponTambor(false); lento = 0; n = 4; }
      if (n++ > 3) lento += dt; if (n % 8 === 0) { if (lento / 8 > 26) { if (escena) escena.aligerar(); if (abre) m.aligerar(); } lento = 0; } // si el móvil no llega, menos puntos (antes de pintar: cambiar de tamaño borra el lienzo)
      if (abre || fin.current) m.pintar(T, (dt / 1000) * prisa); escena?.pintar(T);
      if (!visto && T > TAMBOR.golpes[2] - 0.15) { visto = true; abrir(true); }
      while (i < G.length && T >= G[i] && !fin.current) { if (i > 1) m.golpe([1.8, 2.2, 1.2][i - 2]); c.alGolpe?.(i); i++; }
      if (!fin.current) { pasar(TAMBOR.pasos.filter((p) => T >= p).length); if (T >= TAMBOR.acaba) acabar(true); } r = requestAnimationFrame(mira);
    };
    r = requestAnimationFrame(mira); const mide = () => { m.medir(); m.pintar(T, 0); if (escena) { escena.medir(); escena.pintar(T); } }; window.addEventListener("resize", mide);
    return () => { window.removeEventListener("resize", mide); cancelAnimationFrame(r); escena?.soltar(); const sitio = m.lienzo.closest(".vj-zona"); if (fin.current && sitio?.isConnected) m.despedir(sitio); else m.soltar(); acabar(false, true); };
  };
  React.useEffect(() => {
    const x = v.current; if (mundo) { let escena = null, m = null; const suelta = () => { escena?.soltar(); m?.soltar(); }; try { m = new Mundo(campo.current, !tambor); if (tambor) { escena = new EscenaTambor(parche.current); escena.pintar(0); } return conMundo(m, escena); } catch { suelta(); ponMundo(false); return; } }
    let r = 0, i = 0, tope = 0, escena = null; x.muted = true; const g = luz.current.offsetWidth ? luz.current.getContext("2d") : null, prisa = vistos.has(c.n) ? 1.35 : 1;
    if (tambor) { try { escena = new EscenaTambor(parche.current); escena.pintar(0); } catch { escena = null; ponTambor(false); } }
    const G = (!escena && CINES[c.n].solo) || CINES[c.n].golpes, salta = escena ? TAMBOR.corte : c.desde && c.n === "reto" ? Math.max(c.desde, TAMBOR.corte) : c.desde; // los dragones, siempre desde su primer fotograma limpio
    if (g) g.imageSmoothingQuality = "high"; if (salta && !escena) { x.currentTime = salta; while (G[i] < salta) i++; }
    let T = 0, antes = 0, lento = 0, n = 0, visto = false, dragones = !escena; // T: el segundo de la escena del tambor
    const suena = (s) => { while (i < G.length && s >= G[i]) { c.alGolpe?.(i); i++; } };
    const redoble = (ahora) => { // devuelve si la escena sigue
      const dt = antes ? ahora - antes : 0; antes = ahora; T += (Math.min(dt, 100) / 1000) * prisa; if (T >= TAMBOR.fin) { escena.soltar(); escena = null; ponTambor(false); return; }
      if (n++ > 3) lento += dt; if (n % 8 === 0) { if (lento / 8 > 26) escena.aligerar(); lento = 0; } // si el móvil no llega, menos puntos (antes de pintar: cambiar de tamaño borra el lienzo)
      escena.pintar(T);
      if (!visto && T > TAMBOR.golpes[2] - 0.15) { visto = true; abrir(true); }
      if (!dragones && T >= TAMBOR.video) { dragones = true; x.play().then(() => { x.playbackRate = prisa; }).catch(() => acabar(true)); }
    };
    const mira = (ahora) => {
      if (escena) redoble(ahora); if (g) bordes(g, x); suena(!dragones ? T : G === CINES[c.n].solo || c.n !== "reto" ? x.currentTime : Math.max(T, x.currentTime - TAMBOR.corte + TAMBOR.video)); if (c.versus && dragones) pasar(x.currentTime > 4 ? 3 : x.currentTime > 2.85 ? 2 : x.currentTime > 1.85 ? 1 : 0);
      if (dragones && (x.ended || (x.duration && x.currentTime > x.duration - 0.05))) { if (c.premio || c.versus) r = setTimeout(() => acabar(true), c.versus ? 750 : 1000); else acabar(true); return; } r = requestAnimationFrame(mira);
    };
    const falla = setTimeout(() => acabar(false, true), 1500); // no arranca: sigue la partida
    x.play().then(() => { clearTimeout(falla); if (fin.current) return; if (escena) { x.pause(); x.currentTime = salta; } pon(true); vistos.add(c.n); if (prisa > 1) { x.playbackRate = prisa; requestAnimationFrame(() => caja.current?.getAnimations({ subtree: true }).forEach((a) => { a.playbackRate = prisa; })); } tope = setTimeout(() => acabar(true), escena ? 9000 : 7000); r = requestAnimationFrame(mira); }).catch(() => acabar(false, true));
    const mide = () => { if (escena) { escena.medir(); escena.pintar(T); } }; window.addEventListener("resize", mide);
    return () => { window.removeEventListener("resize", mide); clearTimeout(falla); clearTimeout(tope); cancelAnimationFrame(r); clearTimeout(r); x.pause(); escena?.soltar(); acabar(false, true); };
  }, [c, acabar, mundo]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`vj-cine es-${c.n}${va ? " es-lista" : ""}${cierra ? " es-fuera" : ""}${mundo ? " es-mundo" : ""}${tambor ? ` es-tambor${abierto ? "" : " es-tapado"}` : ""}`} onClick={() => va && acabar(true)}>
      <canvas ref={luz} width="2" height="16" aria-hidden="true" />
      <div className="vj-cine__caja" ref={caja}>
        <video ref={v} src={mundo ? undefined : lote.get(c.n)} muted playsInline preload="auto" aria-hidden="true" />
        {va && [c.color, c.otro].map((k, i) => k && <img key={i} className={`vj-cine__ser${i ? " es-otro" : ""}`} src={`./juegos/viaje/personajes/${QUIEN[k]}-${POSE[c.n]}.webp`} alt="" />)}
      </div>
      {mundo && <canvas ref={campo} className="vj-mundo" aria-hidden="true" />}
      {c.versus && <Versus a={c.versus[0]} b={c.versus[1]} paso={paso} campo={abierto} />}
      {tambor && <canvas ref={parche} className="vj-tambor" aria-hidden="true" />}
      {va && c.premio && <p className="vj-cine__premio" role="status"><b translate="no">{c.premio.signo}</b><span>{c.premio.es}<small lang="zh-CN">{c.premio.zh}</small></span></p>}
      {c.n === "agujero" && va && <i className="vj-cine__luz" />}
      <button type="button" className="vj-cine__saltar" onClick={(e) => { e.stopPropagation(); if (va) acabar(true); }}>Saltar <span lang="zh-CN">跳过</span></button>
    </div>
  );
}
