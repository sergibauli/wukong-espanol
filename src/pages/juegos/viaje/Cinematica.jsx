// v56 · Cinemáticas de las casillas: los vídeos del dueño (uno por casilla especial, la llegada a la cima y la celebración de quien gana) a pantalla completa, con el personaje o el premio encima.
// Se descargan de uno en uno al empezar la partida; si al llegar a la casilla el suyo no está listo, la partida sigue con el efecto 3D de siempre. Se saltan tocando.
// La del duelo («reto») no depende de ningún vídeo y sale siempre: con lo que haya (tambor y campo en WebGL, o el VS con su campo pintado) y con su propio reloj.
import { arte } from "./arte.js";
import * as React from "react";
import { QUIEN } from "./personajes.js";
import { preparar } from "./cuerpo.js";
import { Versus } from "./Versus.jsx";
import { EscenaTambor, Mundo, TAMBOR, cargarTambor, hayMundo, hayTambor, olvidarTambor } from "./tamborGL.js";
import "../../../styles/v67-viaje-tambor.css";

const GANA = { golpes: [0.7, 1.75, 2.3] };
/** `golpes`: segundos en que suena o vibra algo. El reto abre con la escena del tambor (tamborGL.js) y sus segundos cuentan desde ahí; no usa vídeo: detrás del tambor está ya el campo del duelo (Mundo). */
export const CINES = { cofre: { golpes: [0.35, 0.8] }, agujero: { golpes: [0.05, 1.7, 2.6] }, piedra: { golpes: [0.3, 1.0, 2.15] }, reto: { golpes: [...TAMBOR.golpes, 3.15, 4.25] }, cima: { golpes: [0.5, 1.6, 2.5] }, "gana-yumimi": { golpes: [0.8, 2.0, 2.6] }, "gana-mono": GANA, "gana-luz": GANA, "gana-nube": GANA, "gana-hoja": GANA, melo: { golpes: [0.3, 1.1] },
  nube: { golpes: [0.3, 1.35] }, puente: { golpes: [0.35, 1.7] }, pagoda: { golpes: [0.75, 1.3] }, pozo: { golpes: [0.35, 2.4] }, farol: { golpes: [0.3, 0.7] }, espejo: { golpes: [0.8, 2.0] }, talisman: { golpes: [0.2, 0.75, 2.15] } };
/** Qué pose lleva el personaje que sale en la escena (`color`) y, si lo hay, el segundo (`otro`). */
const POSE = { agujero: "salto", nube: "triunfo", puente: "salto", pozo: "salto", espejo: "salto", talisman: "triste" };
const lote = new Map(), vistos = new Set(); let vivo = 0; // `vistos`: la segunda vez va más rápida
const fuente = (n) => `./juegos/viaje/cine-${n}.mp4`;
const CAMINO = ["melo", "nube", "puente", "cofre", "pagoda", "farol", "pozo", "talisman", "agujero", "piedra", "espejo"], cola = [];
/** Los dibujos de los que se baten: lo primero que baja al empezar la partida. */
export const prepararRivales = (colores) => Promise.race([Promise.all(colores.map((k) => preparar(`${QUIEN[k]}-a1`).catch(() => {}))), new Promise((ok) => setTimeout(ok, 15000))]);
/** Baja los vídeos en segundo plano, de uno en uno y en el orden en que salen en el camino. Con ahorro de datos o menos movimiento, ninguno. */
export async function prepararCines(cuales = CAMINO) {
  const yaEsta = []; if (!matchMedia("(prefers-reduced-motion: reduce)").matches) yaEsta.push(cargarTambor().catch(() => {})); // lo primero, los rivales y su campo: un seis puede traer un duelo en la primera tirada
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
  cola.push(...cuales.filter((n) => CINES[n] && !lote.has(n) && !cola.includes(n))); if (vivo) return; const yo = (vivo = Math.random()); await Promise.race([Promise.all(yaEsta), new Promise((ok) => setTimeout(ok, 40000))]); // los vídeos, después: con red lenta no le quitan sitio al duelo
  while (cola.length && yo === vivo) { const n = cola[0]; try { const r = await fetch(fuente(n)), b = r.ok && await r.blob(); if (yo !== vivo) return; if (b) lote.set(n, URL.createObjectURL(b)); } catch { /* sin red: esa casilla usa su efecto 3D */ } cola.shift(); }
  if (yo === vivo) vivo = 0;
}
export const soltarCines = () => { vivo = 0; cola.length = 0; for (const u of lote.values()) URL.revokeObjectURL(u); lote.clear(); vistos.clear(); olvidarTambor(); };
export const hayCine = (n) => n === "reto" ? !matchMedia("(prefers-reduced-motion: reduce)").matches : lote.has(n);
/** Da un último margen a las láminas de la entrada del duelo. Pasado, sale igual con lo que haya. */
export const esperarReto = (ms = 900) => Promise.race([cargarTambor().catch(() => {}), new Promise((ok) => setTimeout(ok, ms))]);

/** En pantallas anchas, los bordes del vídeo se prolongan por los lados: sin costura. */
export const bordes = (g, x) => { const w = x.videoWidth, h = x.videoHeight; g.drawImage(x, w * 0.07, 0, w * 0.09, h, 0, 0, 1, 16); g.drawImage(x, w * 0.84, 0, w * 0.09, h, 1, 0, 1, 16); };

/** `c`: { n, color?, otro?, premio?: { signo, es, zh }, alGolpe(i), alFin(visto), versus?: [reta, rival], desde?: segundo en que empieza }. */
export function Cinematica({ c }) {
  const v = React.useRef(null), luz = React.useRef(null), caja = React.useRef(null), parche = React.useRef(null), campo = React.useRef(null), [va, pon] = React.useState(false), [cierra, cerrar] = React.useState(false), [paso, pasar] = React.useState(0), fin = React.useRef(false);
  const [tambor, ponTambor] = React.useState(() => c.n === "reto" && !c.desde && hayTambor()), [abierto, abrir] = React.useState(false); // la escena del tambor va delante del campo, escondido hasta el tercer golpe (`abierto`)
  const [mundo, ponMundo] = React.useState(() => c.n === "reto" && hayMundo()), reloj = React.useRef(null); // el campo del duelo, vivo. `reloj`: el segundo por el que va la entrada del duelo
  const acabar = React.useCallback((visto, ya) => { if (fin.current) return; fin.current = true; if (ya) { c.alFin(visto); return; } cerrar(true); setTimeout(() => c.alFin(visto), 330); }, [c]);
  /** Tambor (si toca), campo del duelo, rivales y VS, todo con un solo reloj `T`, que cuenta como en TAMBOR. Al acabar, el campo se queda puesto y se lo cede al duelo.
   *  Si el tambor o el campo fallan (sin WebGL, láminas sin bajar, el navegador quita la memoria), la entrada sigue por donde iba con el campo pintado del VS. */
  const conMundo = (m, escena) => {
    const G = CINES.reto.golpes, prisa = vistos.has("reto") ? 1.25 : 1; let T = reloj.current ?? (escena ? 0 : TAMBOR.entra), i = 0, r = 0, antes = 0, lento = 0, n = 0, visto = false; while (G[i] < T) i++; vistos.add("reto"); pon(true); if (!escena) abrir(true);
    const sinCampo = (e) => { e?.preventDefault?.(); if (!m) return; const viejo = m; m = null; try { viejo.soltar(); } catch { /* ya perdido */ } ponMundo(false); }, sinTambor = () => { if (!escena) return; const vieja = escena; escena = null; try { vieja.soltar(); } catch { /* ya perdido */ } ponTambor(false); abrir(true); T = Math.max(T, TAMBOR.golpes[2]); }, lienzos = [[campo.current, sinCampo], [parche.current, sinTambor]].filter(([l]) => l); for (const [l, f] of lienzos) l.addEventListener("webglcontextlost", f);
    const mira = (ahora) => {
      r = requestAnimationFrame(mira); const dt = antes ? Math.min(ahora - antes, 100) : 0; antes = ahora; T += (dt / 1000) * prisa; reloj.current = T; const abre = T > TAMBOR.golpes[2];
      if (escena && T >= TAMBOR.fin) { escena.soltar(); escena = null; ponTambor(false); lento = 0; n = 4; }
      if (n++ > 3) lento += dt; if (n % 8 === 0) { if (lento / 8 > 26) { if (escena) escena.aligerar(); if (abre) m?.aligerar(); } lento = 0; } // si el móvil no llega, menos puntos (antes de pintar: cambiar de tamaño borra el lienzo)
      if (abre || fin.current) try { m?.pintar(T, (dt / 1000) * prisa); } catch { sinCampo(); } try { escena?.pintar(T); } catch { sinTambor(); }
      if (!visto && T > TAMBOR.golpes[2] - 0.15) { visto = true; abrir(true); }
      while (i < G.length && T >= G[i] && !fin.current) { if (i > 1) m?.golpe([1.8, 2.2, 1.2][i - 2]); c.alGolpe?.(i); i++; }
      if (!fin.current) { pasar(TAMBOR.pasos.filter((p) => T >= p).length); if (T >= TAMBOR.acaba) acabar(true); }
    };
    r = requestAnimationFrame(mira); const mide = () => { try { m?.medir(); m?.pintar(T, 0); } catch { sinCampo(); } try { escena?.medir(); escena?.pintar(T); } catch { sinTambor(); } }; window.addEventListener("resize", mide);
    return () => { window.removeEventListener("resize", mide); cancelAnimationFrame(r); for (const [l, f] of lienzos) l.removeEventListener("webglcontextlost", f); escena?.soltar(); const sitio = m?.lienzo.closest(".vj-zona"); if (fin.current && sitio?.isConnected) m.despedir(sitio); else m?.soltar(); acabar(false, true); };
  };
  React.useEffect(() => { if (!va || cierra) return undefined; const t = setTimeout(() => c.tapa?.(true), 340); return () => { clearTimeout(t); c.tapa?.(false); }; }, [c, va, cierra]); // ya opaca, la montaña deja de pintarse por debajo
  React.useEffect(() => {
    const x = v.current; if (c.n === "reto") {
      let escena = null, m = null; if (mundo) try { m = new Mundo(campo.current, !tambor); } catch { m = null; ponMundo(false); }
      if (tambor) try { escena = new EscenaTambor(parche.current); escena.pintar(0); } catch { escena?.soltar(); escena = null; ponTambor(false); }
      return conMundo(m, escena);
    }
    let r = 0, i = 0, tope = 0; x.muted = true; const g = luz.current.offsetWidth ? luz.current.getContext("2d") : null, prisa = vistos.has(c.n) ? 1.35 : 1, G = CINES[c.n].golpes;
    if (g) g.imageSmoothingQuality = "high"; if (c.desde) { x.currentTime = c.desde; while (G[i] < c.desde) i++; }
    const mira = () => {
      if (g) bordes(g, x); while (i < G.length && x.currentTime >= G[i]) { c.alGolpe?.(i); i++; }
      if (x.ended || (x.duration && x.currentTime > x.duration - 0.05)) { if (c.premio) r = setTimeout(() => acabar(true), 1000); else acabar(true); return; } r = requestAnimationFrame(mira);
    };
    const falla = setTimeout(() => acabar(false, true), 1500); // no arranca: sigue la partida
    x.play().then(() => { clearTimeout(falla); if (fin.current) return; pon(true); vistos.add(c.n); if (prisa > 1) { x.playbackRate = prisa; requestAnimationFrame(() => caja.current?.getAnimations({ subtree: true }).forEach((a) => { a.playbackRate = prisa; })); } tope = setTimeout(() => acabar(true), 7000); r = requestAnimationFrame(mira); }).catch(() => acabar(false, true));
    return () => { clearTimeout(falla); clearTimeout(tope); cancelAnimationFrame(r); clearTimeout(r); x.pause(); acabar(false, true); };
  }, [c, acabar]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`vj-cine es-${c.n}${va ? " es-lista" : ""}${cierra ? " es-fuera" : ""}${mundo ? " es-mundo" : ""}${tambor ? ` es-tambor${abierto ? "" : " es-tapado"}` : ""}`} onClick={() => va && acabar(true)}>
      <canvas ref={luz} width="2" height="16" aria-hidden="true" />
      <div className="vj-cine__caja" ref={caja}>
        <video ref={v} src={c.n === "reto" ? undefined : lote.get(c.n)} muted playsInline preload="auto" aria-hidden="true" />
        {va && [c.color, c.otro].map((k, i) => k && <img key={i} className={`vj-cine__ser${i ? " es-otro" : ""}`} src={arte(`./juegos/viaje/personajes/${QUIEN[k]}-${POSE[c.n]}.webp`)} alt="" />)}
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
