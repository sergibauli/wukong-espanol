// Qué imagen de espera toca en cada pieza de las pantallas DELE y a qué tamaño (components/tres/espera.jsx).
// Las fotos salen de scripts/esperas-3d.mjs. La cámara de casi todas se aleja según la proporción de su caja: aquí se repite
// esa cuenta (función `encuadre`, `redim` o `lente` de cada pieza) para que la foto caiga donde caerá el 3D.
import * as React from "react";
import { medidasEspera } from "../tres/espera.jsx";
import { MUNDO } from "../tres/rolloDibujos.js";

const NIVELES = ["A1", "A2", "B1", "B2"];
const tan = (grados) => Math.tan((grados * Math.PI) / 360);
const mat = (m) => `matrix(${m.join(" ")})`;

/* --- biombo (tres/biombo.js) --- */
const PASO = 1.234, VISTO = 2.62 + 0.6 * tan(19); // separación de las hojas y unidades que se ven a lo alto
const ancho4 = (as) => { const t = tan(19); return Math.max(2.62 / (2 * t), 5.276 / (2 * t * as)) + 0.3; };
export const hojaBajo = (x, w, h) => { // sin 3D: qué hoja hay en x (px)
  if (w / h <= 1.5) return -1;
  const i = Math.round(((x - w / 2) / h) * VISTO * (ancho4(w / h) / ancho4(9)) / PASO + 1.5);
  return i >= 0 && i < 4 ? i : -1;
};
/** Clavos de oro de los modelos hechos, en su sitio del zócalo. */
function Clavos({ datos, planos }) {
  return datos.map((d, i) => {
    const m = planos?.[i];
    if (!m || !d.hechos) return null;
    const f1 = Math.ceil(d.total / 2), dx = 1 / (f1 - 1);
    return (
      <g key={d.nivel} transform={mat(m)}>
        {Array.from({ length: d.hechos }, (_, k) => {
          const fila = k < f1 ? 0 : 1, n = fila ? d.total - f1 : f1, x = ((fila ? k - f1 : k) - (n - 1) / 2) * dx, y = 0.272 - fila * 0.07;
          return <circle key={k} cx={x} cy={y} r="0.028" fill="#ffc84a" stroke="#fff0b8" strokeWidth="0.008" />;
        })}
      </g>
    );
  });
}
export const esperaBiombo = (datos, elegido) => ({ w, h, quieto }) => {
  const todas = w / h > 1.5, n = NIVELES[elegido];
  const nombre = todas ? (quieto ? `biombo-abierto-${n}` : "biombo") : `biombo-${quieto ? "abierto-uno-" : ""}${n}`;
  const planos = medidasEspera(nombre)?.planos;
  return { nombre, alto: todas ? (h * ancho4(9)) / ancho4(w / h) : h, capa: datos.some((d) => d.hechos) && <Clavos datos={datos} planos={todas ? planos : planos?.map((p, i) => (i === elegido ? p : null))} /> };
};

/* --- rollo (tres/rollo.js) --- */
let medidor;
const anchoTexto = (t, fuente) => { medidor ||= document.createElement("canvas").getContext("2d"); medidor.font = fuente; return medidor.measureText(t).width; };
const CINZEL = "Cinzel, Georgia, serif", SERIF = '"Source Serif 4", Georgia, serif', KAI = '"Kaiti SC", STKaiti, KaiTi, "Noto Serif SC", "Songti SC", serif';
const numero2 = (n) => String(n).padStart(2, "0");
const cabe = (t, px, max, letra) => Math.min(px, (px * max) / anchoTexto(t, `700 ${px}px ${letra}`));
function partir(texto, fuente, max) {
  const lineas = [""];
  for (const p of texto.split(" ")) {
    const l = lineas.length - 1, junta = `${lineas[l]} ${p}`.trim();
    if (lineas[l] && anchoTexto(junta, fuente) > max) lineas.push(p); else lineas[l] = junta;
  }
  return lineas;
}
function Escrito({ planos, nivel, numero, titulo = "", tituloZh }) {
  if (numero == null || !planos) return null;
  const n = numero2(numero), tinta = MUNDO[nivel].tinta;
  if (planos.etiqueta) return <text transform={mat(planos.etiqueta)} x="128" y="200" textAnchor="middle" fontWeight="700" fontFamily={CINZEL} fontSize={cabe(n, 118, 186, CINZEL)} fill={tinta} fillOpacity="0.68">{n}</text>;
  let t = 136, lineas;
  for (; t > 44; t -= 4) { const f = `700 ${t}px ${SERIF}`; lineas = partir(titulo, f, 632); if (lineas.length <= 3 && lineas.length * t * 1.02 <= 360 && lineas.every((l) => anchoTexto(l, f) <= 632)) break; }
  const z = tituloZh ? cabe(tituloZh, 92, 632, KAI) : 0, y = (635 - lineas.length * t * 1.02 - z * 1.3) / 2 - t * 0.2, c = cabe(n, 216, 236, CINZEL);
  return (
    <g transform={mat(planos.papel)} fontWeight="700" fill="#24140d">
      <text x="862" y={74 + c * 0.72} textAnchor="middle" fontFamily={CINZEL} fontSize={c} fill={tinta}>{n}</text>
      {lineas.map((l, i) => <text key={i} x="88" y={y + (i + 1) * t * 1.02} fontFamily={SERIF} fontSize={t}>{l}</text>)}
      {z > 0 && <text x="88" y={y + lineas.length * t * 1.02 + z * 1.32} fontFamily={KAI} fontSize={z} fill="#8f0c18">{tituloZh}</text>}
    </g>
  );
}
export const esperaRollo = (v) => ({ w, h, quieto }) => {
  const as = w / h, t = 2 * tan(24);
  if (v.pose === "nicho") {
    if (as >= 0.3) return { nombre: `rollo-nicho-${v.nivel}` };
    // en un nicho estrecho el rollo se alarga con la proporción de la caja: la foto vale para el tope, que es lo normal en móvil
    return as > 0.192 ? null : { nombre: `rollo-nicho-largo-${v.nivel}`, alto: (h * (0.68 / 0.16 / t + 0.35)) / (0.68 / as / t + 0.35) };
  }
  const abierto = quieto && v.abierto, ref = 2.8 / t + 0.2, nombre = `rollo-${abierto ? "abierto-" : ""}${v.nivel}`;
  return { nombre, alto: (h * ref) / (Math.max(2.8, (abierto ? 4.12 : 1.6) / as) / t + 0.2), capa: <Escrito planos={medidasEspera(nombre)?.planos} {...v} /> };
};

/* --- tubo de palillos (tres/palillos.js) --- */
export const esperaPalillos = (palillos) => ({ w, h, quieto, raiz }) => {
  const bajo = h < 560, alto = bajo ? 3.08 : 3.42, visto = Math.max(alto, ((w < 400 ? 1.8 : 1.9) * h) / w), y = bajo ? 1.21 : 1.3 + (visto - alto) * 0.2, d = 9.4, s = Math.sin(0.3), c = Math.cos(0.3);
  // el canto de la mesa lo pinta el CSS y su altura la da la cámara: la misma desde el principio
  const py = -0.13 - y - s * d, pz = -1.25 - c * d;
  raiz?.style.setProperty("--mesa", `${(((1 - (py * c - pz * s) / ((-py * s - pz * c) * (visto / 2 / d))) / 2) * h).toFixed(0)}px`);
  const dy = (y0) => ((y - y0) * c * h) / visto;
  if (quieto) {
    const n = {};
    for (const p of palillos) n[p.nivel] = (n[p.nivel] || 0) + p.n;
    const mas = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
    return { nombre: mas ? `palillos-lleno-${mas}` : "palillos", alto: (h * 3.42) / visto, dy: dy(1.3) };
  }
  return { nombre: bajo ? "palillos-bajo" : "palillos", alto: (h * alto) / visto, dy: bajo ? 0 : dy(1.3) };
};

/* --- brújula (tres/sinan.js) --- */
const LADO = 2.25, MARGEN = 0.97 / 1.16;
function lejos(as) { // distancia de la cámara para que el tablero quepa en la caja
  const e = 0.93, t = tan(19) * MARGEN, tx = t * as, s = Math.sin(e), c = Math.cos(e), puntos = [-1, 1].flatMap((z) => [-0.42, -0.07].map((y) => [y * s + z * LADO * c, y * c - z * LADO * s]));
  let d = 0, c0 = 0;
  for (let r = 0; r < 3; r++) {
    d = Math.max(...puntos.map(([h, v]) => h + Math.max(LADO / tx, Math.abs(v - c0) / t)));
    const k = puntos.map(([h, v]) => (v - c0) / (d - h));
    c0 += ((Math.min(...k) + Math.max(...k)) / 2) * d;
  }
  return d;
}
export const esperaSinan = (indice, modo) => ({ w, h, quieto }) => {
  const as = w / h, n = indice == null ? "x" : NIVELES[indice], ancha = as > 1.06;
  const nombre = modo === "fin" ? `sinan-fin-${n}` : quieto ? `sinan-quieta-${n}` : `sinan-${ancha ? "ancha-" : ""}${n}`;
  if (as < 0.7 && !quieto) return null; // muy de lejos, el tablero casi no tiene fuga: ninguna foto encaja
  return { nombre, alto: (h * lejos(ancha && !quieto && modo !== "fin" ? 670 / 540 : 700 / 795)) / lejos(as) };
};

/* --- pabellón (tres/pabellon.js): solo sin notas; con ellas cada alumno tiene el suyo y entra con el fundido --- */
export const esperaPabellon = (notas, elegida) => ({ w, h, quieto }) => {
  if (quieto || elegida < 0 || notas.some((v) => v != null)) return null;
  const movil = w < 500, bajo = movil ? 0.84 : 1.12, tope = 6.1, base = (tope + bajo) / 2 + (movil ? 0.03 : 0.12), as = w / h;
  return { nombre: `pabellon-${movil ? "movil-" : ""}${elegida}`, alto: (h * base) / Math.max(base, (as < 1.32 && !movil ? 5.06 : 4.95) / as) };
};
