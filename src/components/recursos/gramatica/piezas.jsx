// Piezas de madera con espiga y mortaja (HTML + CSS) y su física: encajar con peso, chocar y rebotar.
import * as React from "react";
import { Volume2Icon } from "lucide-react";
import { sfx, speak } from "../../lesson/fx.js";
import { vibrar } from "../../../lib/appNativo.js";
import { sinMovimiento } from "../comun.jsx";
import { CHOQUE, golpesDe } from "./tiempos.js";

/** Junta: "cola" (cola de milano), "recta" o "redonda". La espiga sale por la derecha y la mortaja entra por la izquierda. */
export const Pieza = React.forwardRef(function Pieza({ t, r = "zitan", zh, junta = "cola", ini, fin, pega, className = "", as: Nodo = "span", children, ...resto }, ref) {
  const propio = React.useRef(null);
  const antes = React.useRef(t);
  React.useImperativeHandle(ref, () => propio.current);
  // Al cambiar de texto, la pieza nueva entra a golpe en el hueco de la anterior
  React.useLayoutEffect(() => {
    if (antes.current !== t) { antes.current = t; entrar(propio.current); }
  }, [t]);
  return (
    <Nodo ref={propio} className={`gpz gpz-${r} j-${junta} ${ini ? "es-ini" : ""} ${fin ? "es-fin" : ""} ${pega ? "pega" : ""} ${className}`} {...resto}>
      <b className="gpz__t">{t}</b>
      {zh && <small lang="zh" className="gpz__zh">{zh}</small>}
      {children}
    </Nodo>
  );
});

/** Fila de piezas. piezas: [texto, madera, glosa][] · pegadas: índices que se escriben junto a la siguiente (raíz + terminación) · falla: la que no encaja */
export const Frase = React.forwardRef(function Frase({ piezas, junta, pegadas = [], falla, className = "", claves, ...resto }, ref) {
  return (
    <p className={`gfr ${className}`} ref={ref} lang="es" {...resto}>
      {piezas.map(([t, r, zh], i) => (
        <Pieza key={claves ? claves[i] : i} data-k={claves ? claves[i] : i} t={t} r={r} zh={zh} junta={i === falla ? "redonda" : junta} className={i === falla ? "falla" : ""} ini={i === 0} fin={i === piezas.length - 1} pega={pegadas.includes(i)} />
      ))}
    </p>
  );
});

const anima = (n, k, o) => (n && !sinMovimiento() && n.animate ? n.animate(k, o) : null);

/** Entrada corta: cae desde la derecha acelerando, aplasta un poco y asienta. */
export function entrar(n, dx = 34) {
  anima(n, [
    { transform: `translate3d(${dx}px,-7px,0) rotate(2.5deg)`, opacity: 0.2, easing: "cubic-bezier(.6,0,.95,.5)" },
    { transform: "translate3d(-3px,0,0) scaleX(.965)", opacity: 1, offset: 0.55, easing: "ease-out" },
    { transform: "translate3d(1.5px,0,0) scaleX(1.01)", offset: 0.78 },
    { transform: "none", opacity: 1 },
  ], { duration: 300 });
}

// Astillas que saltan del punto de choque
function astillas(caja, x, y, n = 9, oro = false) {
  if (sinMovimiento() || !caja?.animate) return;
  for (let i = 0; i < n; i++) {
    const a = document.createElement("i");
    a.className = `gastilla ${oro ? "es-oro" : ""}`;
    a.setAttribute("aria-hidden", "true");
    a.style.left = `${x}px`; a.style.top = `${y}px`;
    caja.appendChild(a);
    const an = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 26 + Math.random() * 46;
    const dx = Math.cos(an) * v, dy = Math.sin(an) * v, g = Math.random() * 540 - 270;
    a.animate([
      { transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${dx * 0.8}px,${dy}px) rotate(${g * 0.6}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
      { transform: `translate(${dx * 1.3}px,${dy + 62}px) rotate(${g}deg)`, opacity: 0 },
    ], { duration: 520 + Math.random() * 320, easing: "ease-out", fill: "forwards" }).onfinish = () => a.remove();
  }
}

const centroEn = (caja, n, lado) => {
  const c = caja.getBoundingClientRect(), r = n.getBoundingClientRect();
  return [(lado < 0 ? r.left : r.right) - c.left, r.top + r.height / 2 - c.top];
};

/** Montaje completo de una frase: se separa y cada pieza entra en su golpe; la última, con la llave del cerrojo. */
export function montar(caja, alAcabar) {
  const nodos = [...caja.querySelectorAll(".gpz")], golpes = golpesDe(nodos.length), total = 2450;
  if (sinMovimiento()) { alAcabar?.(); return () => {}; }
  const medio = (nodos.length - 1) / 2, relojes = [];
  nodos.forEach((n, i) => {
    const ultima = i === nodos.length - 1, g = golpes[i], o = (ms) => Math.min(1, Math.max(0, ms / total));
    const dx = ultima ? 120 : (i - medio) * 34 - 8, dy = ultima ? 0 : i % 2 ? 58 : -52, giro = ultima ? 3 : (i % 2 ? 1 : -1) * (5 + i);
    const lejos = `translate3d(${dx}px,${dy}px,0) rotate(${giro}deg)`;
    const pasos = [
      { transform: "none", offset: 0, easing: "cubic-bezier(.15,.8,.3,1)" },
      { transform: lejos, offset: o(380), easing: "ease-in-out" },
      { transform: ultima ? `translate3d(${dx + 26}px,0,0) rotate(4deg)` : `translate3d(${dx * 1.06}px,${dy * 1.08}px,0) rotate(${giro * 1.1}deg)`, offset: o(g - (ultima ? 200 : 210)), easing: "cubic-bezier(.7,0,1,.55)" },
      { transform: ultima ? "translate3d(-5px,0,0) scaleX(.95)" : `translate3d(0,${dy > 0 ? -3 : 3}px,0) scaleY(.94)`, offset: o(g), easing: "ease-out" },
      { transform: ultima ? "translate3d(2px,0,0) scaleX(1.02)" : "scaleY(1.02)", offset: o(g + 90) },
      { transform: "none", offset: o(g + 170) },
      { transform: "none", offset: 1 },
    ];
    anima(n, pasos, { duration: total });
    relojes.push(setTimeout(() => { sfx("tap"); vibrar("toque"); if (!ultima) astillas(caja, ...centroEn(caja, n, -1), 4); }, g));
    // la sacudida de la llave recorre toda la fila
    if (!ultima) relojes.push(setTimeout(() => anima(n, [{ transform: "none" }, { transform: `translate3d(${-7 + i * 1.5}px,0,0)` }, { transform: "translate3d(2px,0,0)" }, { transform: "none" }], { duration: 230 }), golpes[golpes.length - 1]));
  });
  const u = nodos[nodos.length - 1];
  relojes.push(setTimeout(() => { sfx("ok"); vibrar("ok"); astillas(caja, ...centroEn(caja, u, -1), 18, true); caja.classList.add("encajada"); alAcabar?.(); }, golpes[golpes.length - 1]));
  return () => { relojes.forEach(clearTimeout); nodos.forEach((n) => n.getAnimations?.().forEach((a) => a.cancel())); };
}

/** El error: la pieza que falla se lanza contra su vecina, topa, salta y se queda separada (clase «choque» en CSS). */
export function chocar(caja, i, { sonido = true } = {}) {
  const nodos = [...caja.querySelectorAll(".gpz")], n = nodos[i];
  if (!n) return;
  if (sinMovimiento()) { if (sonido) sfx("bad"); return; }
  const lado = i === 0 && nodos.length > 1 ? -1 : 1, vecina = nodos[i - lado]; // la primera viene de la izquierda
  const D = CHOQUE.fin, o = (ms) => ms / D, g = CHOQUE.golpe, base = parseFloat(getComputedStyle(n).getPropertyValue("--hueco")) || 0;
  const x = (v) => `translate3d(${lado * (v - base)}px`;
  anima(n, [
    { transform: `${x(base)},0,0)`, offset: 0, easing: "ease-in-out" },
    { transform: `${x(base + 46)},-10px,0) rotate(${lado * 5}deg)`, offset: o(g - 180), easing: "cubic-bezier(.7,0,1,.5)" },
    { transform: `${x(4)},0,0) scaleX(.93)`, offset: o(g), easing: "cubic-bezier(.1,.8,.3,1)" },
    { transform: `${x(base + 34)},-17px,0) rotate(${lado * 11}deg)`, offset: o(g + 190), easing: "cubic-bezier(.6,0,.9,.6)" },
    { transform: `${x(base - 5)},3px,0) rotate(${lado * -2}deg)`, offset: o(g + 380), easing: "ease-out" },
    { transform: `${x(base + 9)},-5px,0) rotate(${lado * 3}deg)`, offset: o(g + 520), easing: "ease-in-out" },
    { transform: `${x(base)},0,0)`, offset: 1 },
  ], { duration: D });
  if (vecina) anima(vecina, [{ transform: "none", offset: 0 }, { transform: "none", offset: o(g - 5) }, { transform: `translate3d(${-lado * 11}px,0,0) rotate(${-lado * 1.5}deg)`, offset: o(g + 70) }, { transform: `translate3d(${lado * 3}px,0,0)`, offset: o(g + 190) }, { transform: "none", offset: o(g + 300) }, { transform: "none", offset: 1 }], { duration: D });
  const t = setTimeout(() => { if (sonido) sfx("bad"); vibrar("error"); if (caja.isConnected) astillas(caja, ...centroEn(caja, n, -lado), 12); }, g);
  return () => clearTimeout(t);
}

/** FLIP: las piezas con data-k viajan desde donde estaban hasta su sitio nuevo. */
export function useViaje(ref, dep) {
  const previo = React.useRef(new Map());
  React.useLayoutEffect(() => {
    const caja = ref.current;
    if (!caja) return;
    const b = caja.getBoundingClientRect(), ahora = new Map();
    caja.querySelectorAll("[data-k]").forEach((n) => {
      n.getAnimations?.().forEach((a) => a.cancel());
      const r = n.getBoundingClientRect(), p = { x: r.left - b.left, y: r.top - b.top };
      ahora.set(n.dataset.k, p);
      const q = previo.current.get(n.dataset.k);
      if (q && Math.hypot(q.x - p.x, q.y - p.y) > 3) {
        const dx = q.x - p.x, dy = q.y - p.y, salto = Math.min(46, Math.abs(dx) * 0.32);
        anima(n, [
          { transform: `translate3d(${dx}px,${dy}px,0)`, zIndex: 3, easing: "cubic-bezier(.4,0,.6,1)" },
          { transform: `translate3d(${dx * 0.45}px,${dy * 0.45 - (dx > 0 ? salto : -salto * 0.4)}px,0) rotate(${dx > 0 ? -4 : 3}deg)`, zIndex: 3, offset: 0.5, easing: "cubic-bezier(.6,0,.9,.5)" },
          { transform: "translate3d(0,2px,0) scaleX(.97)", offset: 0.86 }, { transform: "none" },
        ], { duration: 460 });
      }
    });
    previo.current = ahora;
  }, [dep]);
}

/** Ancho real del nodo, para dibujar SVG en píxeles exactos (la letra no encoge en el móvil). */
export function useMedida() {
  const ref = React.useRef(null);
  const [m, setM] = React.useState([0, 0]);
  React.useLayoutEffect(() => {
    const n = ref.current;
    if (!n) return undefined;
    const medir = () => setM((v) => (v[0] === n.clientWidth && v[1] === n.clientHeight ? v : [n.clientWidth, n.clientHeight]));
    medir();
    const o = new ResizeObserver(medir);
    o.observe(n);
    return () => o.disconnect();
  }, []);
  return [ref, m[0], m[1]];
}

/** Dibujo a tinta que ocupa su hueco: children(ancho, alto) */
export function Dibujo({ children, etiqueta, className = "" }) {
  const [ref, w, h] = useMedida();
  return (
    <div className={`gdib ${className}`} ref={ref}>
      {w > 0 && h > 0 && <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role={etiqueta ? "img" : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true}>{children(w, h)}</svg>}
    </div>
  );
}

/** Mando segmentado; con ← → se mueve entre opciones. ops: [es, zh][] */
export function Segmento({ etiqueta, ops, valor, alCambiar, className = "" }) {
  const tecla = (e) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const n = (valor + d + ops.length) % ops.length;
    alCambiar(n);
    e.currentTarget.children[n]?.focus();
  };
  return (
    <div className={`gseg ${className}`} role="radiogroup" aria-label={etiqueta} onKeyDown={tecla}>
      {ops.map(([es, zh], i) => (
        <button key={es} type="button" role="radio" aria-checked={i === valor} tabIndex={i === valor ? 0 : -1} onClick={() => alCambiar(i)}>
          <span>{es}</span>{zh && <small lang="zh">{zh}</small>}
        </button>
      ))}
    </div>
  );
}

export function Escuchar({ texto, className = "" }) {
  const limpio = texto.replace(/\s*\([^)]*\)/g, "").replace(/[«»]/g, "").replace(/→/g, ",");
  return (
    <button type="button" className={`gvoz ${className}`} onClick={() => speak(limpio)} aria-label={`Escuchar «${limpio}» · 听`}>
      <Volume2Icon size={19} aria-hidden="true" />
    </button>
  );
}

/** Pie común del esquema: la traducción y el altavoz de lo que hay montado. */
export function Lectura({ es, zh }) {
  return (
    <div className="glec" aria-live="polite">
      <Escuchar texto={es} />
      <p><span className="re34-oculto" lang="es">{es}</span><span lang="zh">{zh}</span></p>
    </div>
  );
}
export const junta = (piezas, pegadas = []) => piezas.map(([t], i) => t + (pegadas.includes(i) || i === piezas.length - 1 ? "" : " ")).join("");
