// Qué imagen de espera toca en cada pieza de las demás secciones (gramática, consejos, forja, vídeos, ayudas, diccionario,
// audición, pronunciación, resultado y medallas) y a qué tamaño (espera.jsx). Las fotos salen de scripts/esperas-3d.mjs.
// Igual que en components/dele/esperasDele.jsx, aquí se repite la cuenta de la cámara de cada pieza (su `redim`).
// Una función que devuelve undefined deja la alternativa de siempre: con esos datos ninguna foto encaja.
import * as React from "react";
import { medidasEspera } from "./espera.jsx";
import { numeroChino, pintarCaligrafia } from "./trazos.js";

const { max, min, sin, cos } = Math;
const tan = (grados) => Math.tan((grados * Math.PI) / 360); // de medio ángulo de visión
const mat = (m) => `matrix(${m.join(" ")})`;
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const KAI = 'STKaiti, KaiTi, "Kaiti SC", "Noto Serif SC", "Songti SC", serif', JAKARTA = '"Plus Jakarta Sans", sans-serif', CINZEL = 'Cinzel, "Times New Roman", serif';
let medidor;
/** Tamaño de letra para que el texto no pase de `tope`, como en las texturas. */
const cabe = (t, px, tope, letra) => { medidor ||= document.createElement("canvas").getContext("2d"); medidor.font = `700 ${px}px ${letra}`; const w = medidor.measureText(t).width; return w > tope ? (px * tope) / w : px; };

/* --- cerrojo (recursos/gramatica/cerrojo.js) --- */
export const esperaCerrojo = (nivel, resuelto, hanzi, partes) => ({ w, h }) => {
  const nombre = `cerrojo-${resuelto ? "hecho-" : ""}${nivel}`, planos = medidasEspera(nombre)?.planos || {};
  const caras = [["p1", partes[0]], ["p2", partes[1]], ["h1", hanzi[0], true], ["h2", hanzi[1], true]];
  return { nombre, alto: h / max(1, (1.12 * h) / w), capa: caras.map(([c, t, zh]) => planos[c] && t && (
    <g key={c} transform={mat(planos[c])}>{[["#c58a35", 4], ["#4f2811", 0]].map(([color, d]) => <text key={d} x={128 + d} y={128 + d + (zh ? 57 : 42)} textAnchor="middle" fontWeight="700" fontFamily={zh ? KAI : JAKARTA} fontSize={cabe(t, zh ? 154 : 118, zh ? 159 : 169, zh ? KAI : JAKARTA)} fill={color}>{t}</text>)}</g>
  )) };
};

/* --- bolsa (recursos/consejos/bolsa.js) --- */
export const esperaBolsa = (id) => ({ w, h }) => ({ nombre: `bolsa-${id}`, alto: (h * 3.42) / max(3.42, (2.95 * h) / w) });

/* --- horno (recursos/generador/horno.js) --- */
export const esperaHorno = (nivel, fase) => (fase === "reposo" ? ({ w, h, quieto }) => ({ nombre: `horno-${quieto ? "vivo-" : ""}${nivel}`, alto: (h * 4.246) / max(4.246, (3.782 * h) / w) }) : undefined);

/* --- diccionario (voz/3d/tomo.js) --- */
const T13 = tan(26), ESQUINAS = [[-1.76, -1.13], [1.8, -1.13], [-1.76, 1.15], [1.8, 1.15]];
const mirando = (e, r, foco) => { // de un punto de la mesa a la pantalla, de -1 a 1 en alto
  const oy = sin(e) * r, oz = cos(e) * r, l = Math.hypot(0.05 - oy, oz), fy = (0.05 - oy) / l, fz = -oz / l;
  return (x, y, z) => { const dy = y - oy, dz = z - oz - foco, d = dy * fy + dz * fz; return [x / d / T13, (dz * fy - dy * fz) / d / T13]; };
};
function encuadreTomo(a, h, arriba) {
  const tapa = min(0.5, (2 * arriba) / h), techo = 0.975 - tapa, centro = (techo - 0.97) / 2, lado = a / (1 - tapa / 2) > 1.72;
  let foco = 0, lejos = 24;
  const medir = (r) => {
    const P = mirando(1.2, r, foco), q = ESQUINAS.flatMap(([x, z]) => [P(x, 0, z), P(x, 0.18, z)]), ys = q.map((p) => p[1]);
    return [max(...q.map((p) => Math.abs(p[0])), lado ? Math.abs(P(-2.36, 0.1, 0.9)[0]) : 0) / a, min(...ys), max(...ys)];
  };
  for (let n = 0; n < 6; n++) {
    let p = 3, q = 24;
    for (let i = 0; i < 18; i++) { const m = (p + q) / 2, [x, y0, y1] = medir(m); if (x > 0.975 || y1 - y0 > techo + 0.97) p = m; else q = m; }
    lejos = q;
    const [, y0, y1] = medir(q);
    foco -= ((y0 + y1) / 2 - centro) * q * T13 * 1.05;
  }
  return { lado, lejos, y: mirando(1.2, lejos, foco)(0, 0.1, 0)[1] };
}
export function esperaTomo(tomo, mini) {
  if (tomo?.zh !== "西汉词典" || sinMovimiento()) return undefined; // sin movimiento se abre ya por la palabra
  if (mini) return ({ w, h }) => { const l = (q) => max(1.72 / (T13 * q), 1.12 / T13) + 0.55; return { nombre: "tomo-mini", alto: (h * 1.24 * l(202 / 196)) / l(w / h) }; };
  return ({ w, h, raiz }) => {
    const arriba = parseFloat(getComputedStyle(raiz).getPropertyValue("--vz34-arriba")) || 0, e = encuadreTomo(w / h, h, arriba);
    if (!e.lado && !arriba) return null; // con el tintero detrás del libro
    const f = e.lado ? encuadreTomo(1160 / 608, 608, 56) : encuadreTomo(708 / 558, 558, 56), alto = (h * f.lejos) / e.lejos;
    return { nombre: e.lado ? "tomo-ancho" : "tomo", alto: alto * 1.24, dy: (f.y * alto - e.y * h) / 2 };
  };
}

/* --- radio (voz/3d/radio.js) --- */
export const esperaRadio = ({ w, h, quieto }) => {
  const t = tan(22), l = (a) => max(2.5 / (t * a), 1.66 / t) + 0.635;
  return { nombre: quieto ? "radio-viva" : "radio", alto: (h * 1.4 * l(9)) / l(w / h) };
};

/* --- busto (voz/3d/boca.js) --- */
export const esperaBoca = (familia, plano, entrada) => ({ w, h, quieto }) => {
  if (entrada !== "nada" && !quieto) return { nombre: "boca", alto: (h * 36.5) / max(36.5, (27 * h) / w) };
  const [an, al] = plano === "busto" ? [27.5, 28.5] : [21, 17.6];
  return { nombre: `boca-${plano === "busto" ? "busto-" : ""}${familia.replace("ñ", "nn")}`, alto: (h * 1.5 * al) / max(al, (an * h) / w) };
};

/* --- máscaras del tutor y del examinador (voz/3d/mascara.js) --- */
export const esperaMascara = (personaje) => ({ w, h }) => {
  const [an, al, estrecho] = personaje === "juez" ? [3.7, 3.95, 3.5] : [3.7, 3.42, 2.75], v = 2 * tan(22);
  const d = (a) => max(al / v, (a < 1.05 ? estrecho : an) / v / a) + 0.55;
  return { nombre: `mascara-${personaje}`, alto: (h * 1.3 * d(700 / 600)) / d(w / h) };
};

/* --- sello del resultado (sello.js) --- */
export const esperaSello = (texto, apto, estampado) => ({ w, h }) => {
  const nombre = estampado ? `sello-${apto ? "apto" : "animo"}` : "sello", m = medidasEspera(nombre)?.planos?.frente, t = cabe(texto, 533, 602, CINZEL);
  return { nombre, alto: (h * tan(25)) / tan(25 * max(1, (1.25 * h) / w)), capa: m && <text transform={mat(m)} x="430" y={510 + t * 0.36} textAnchor="middle" fontWeight="700" fontFamily={CINZEL} fontSize={t} fill="#cf9438">{texto}</text> };
};

/* --- medallón (medallon.js): el número, con la misma caligrafía, en relieve de oro --- */
const numeros = new Map();
function numeroDorado(unidad) {
  const texto = numeroChino(unidad);
  if (!texto || numeros.has(texto)) return numeros.get(texto);
  const S = 400, k = S / 2, lona = () => { const c = document.createElement("canvas"); c.width = c.height = S; return c; };
  const forma = lona(), x = forma.getContext("2d"), n = texto.length;
  pintarCaligrafia(x, texto, k, k, (n > 1 ? 0.62 : 0.72) * k, (n > 2 ? 0.86 : n > 1 ? 0.78 : 0.76) * k);
  const canto = (color, d) => { const c = lona(), y = c.getContext("2d"); y.drawImage(forma, 0, 0); y.globalCompositeOperation = "destination-out"; y.drawImage(forma, d, d); y.globalCompositeOperation = "source-in"; y.fillStyle = color; y.fillRect(0, 0, S, S); return c; };
  const c = lona(), y = c.getContext("2d"), g = y.createLinearGradient(0, S * 0.25, 0, S * 0.75);
  y.drawImage(forma, 0, 0); y.globalCompositeOperation = "source-in"; g.addColorStop(0, "#e9b04a"); g.addColorStop(1, "#c98a2c"); y.fillStyle = g; y.fillRect(0, 0, S, S);
  y.globalCompositeOperation = "source-over";
  for (const d of [2, 4, 6]) { y.globalAlpha = 0.34; y.drawImage(canto("#fff0bf", d), 0, 0); y.drawImage(canto("#5a2f08", -d), 0, 0); }
  numeros.set(texto, c.toDataURL());
  return numeros.get(texto);
}
export const esperaMedalla = (unidad, nivel, pct, canto) => ({ w, h, quieto }) => {
  const deCanto = canto && !quieto, nombre = `medalla-${deCanto ? "canto-" : ""}${nivel}`, m = medidasEspera(nombre)?.planos?.cara, p = deCanto ? 0 : min(100, pct);
  return { nombre, alto: min(w, h), capa: m && (
    <g transform={`${mat(m)} translate(-95 -95)`}>
      <image href={numeroDorado(unidad)} width="200" height="200" style={deCanto ? { filter: "brightness(.75)" } : undefined} />
      {p > 0.3 && [["#8f5a1a", 5.6], ["#f0c468", 2.6]].map(([color, g]) => <circle key={g} cx="100" cy="100" r="85.2" fill="none" stroke={color} strokeWidth={g} pathLength="100" strokeDasharray={`${p} 100`} strokeLinecap="round" transform="rotate(-90 100 100)" />)}
    </g>
  ) };
};

/* --- globo de acentos (recursos/videos/encuadre.js) --- */
export const esperaGlobo = ({ w, h }) => {
  const as = w / h, t = tan(24), corto = as > 1.12, d = (a) => max(4.35 / 2 / t, 4.1 / 2 / t / a) + 0.9;
  return corto ? { nombre: "globo-corto", dx: w < 520 ? w * 0.21 : 0 } : { nombre: "globo", alto: (h * d(666 / 738)) / d(as) };
};
