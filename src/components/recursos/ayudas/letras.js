// v34 · Letra de pincel española (bastarda) por trayectorias propias: cada letra son los trazos que hace la mano, en su orden.
// Trazo = puntos «x,y» unidos por una curva; * marca una esquina y | levanta el pincel. Línea base y = 0, la «x» mide 50, las altas 100.
const PANZA = "35,45 25,50 13,44 4,27 5,9 13,0 24,8 33,28";
const LETRAS = { // [ancho, trazos]
  a: [47, `${PANZA} 36,49* 34,26 35,6 40,0 49,8`], b: [44, "9,100 6,60 5,20 9,4 20,0 33,8 38,26 33,44 23,50 12,41 6,26"], c: [37, "34,41 26,50 14,45 5,28 5,11 14,0 25,1 36,10"],
  d: [47, `${PANZA} 38,62 41,100* 36,50 35,6 40,0 49,8`], e: [38, "5,23 20,27 32,36 29,48 19,49 8,39 4,22 8,6 18,0 28,3 38,12"], f: [31, "40,91 33,100 24,93 19,70 14,20 9,-18 2,-35 -8,-34|3,48 18,50 34,50"],
  g: [44, `${PANZA} 36,49* 34,10 30,-18 20,-35 6,-36 -3,-26`], h: [44, "10,100 8,50 5,0* 10,28 21,46 31,49 34,38 32,12 36,0 45,8"], i: [20, "1,41 9,49* 6,20 8,3 14,0 22,8|11,69 14,65"], "ı": [20, "1,41 9,49* 6,20 8,3 14,0 22,8"],
  j: [20, "1,41 10,49* 8,10 4,-18 -4,-34 -15,-33|13,69 16,65"], k: [40, "10,100 8,50 5,0|36,45 27,48 9,24* 21,12 31,1 42,4"], l: [20, "11,100 7,50 8,8 14,0 22,7"],
  m: [64, "1,41 9,49* 6,0* 10,28 19,45 27,49 31,38 28,0* 32,28 41,45 50,49 54,38 52,12 56,0 65,8"], n: [44, "1,41 9,49* 6,0* 10,28 21,46 31,49 34,38 32,12 36,0 45,8"], o: [41, "24,50 12,45 4,28 5,9 15,0 28,5 36,22 34,41 24,50"],
  p: [43, "1,41 9,49* 7,0 3,-42|8,30 18,46 29,49 38,36 34,14 22,1 9,4"], q: [44, `${PANZA} 36,49* 34,0 31,-42`], r: [32, "1,41 9,49* 6,0* 10,28 19,44 28,50 35,44"], s: [33, "30,42 21,50 10,45 10,34 20,26 29,15 24,3 12,0 2,8"],
  t: [27, "14,74 8,30 10,6 17,0 28,7|0,49 13,50 29,50"], u: [47, "1,41 8,49* 5,20 8,3 17,0 28,14 36,48* 34,20 36,3 41,0 49,8"], v: [37, "1,41 8,49* 12,20 17,0* 28,22 36,40 34,50"], w: [56, "1,41 8,49* 11,20 15,0* 26,24 32,44* 34,20 38,0* 50,24 56,42 53,50"],
  x: [39, "3,46 11,49 19,28 28,4 38,3|37,48 20,26 2,2"], y: [44, "1,41 8,49* 6,20 9,4 18,1 28,14 36,48* 33,8 27,-20 15,-36 0,-33"], z: [37, "4,46 18,49 34,49* 18,24 2,1* 18,2 36,1"],
  A: [57, "40,95 22,45 2,0|40,95 47,50 55,0|14,32 32,34 51,33"], B: [50, "13,92 10,50 7,2|3,86 20,95 38,90 40,72 28,54 12,51* 34,47 46,30 38,8 20,0 4,4"], C: [55, "54,79 42,94 24,88 9,64 7,32 18,6 36,0 54,14"], D: [62, "13,92 10,50 8,2|2,88 24,95 48,82 57,50 45,16 22,0 3,3"],
  E: [45, "13,92 10,50 8,2* 24,1 43,5|12,92 28,94 46,92|11,50 24,51 37,50"], F: [41, "13,92 10,50 7,0|4,89 26,94 47,92|11,49 24,50 36,49"], G: [59, "54,79 42,94 24,88 9,64 7,32 18,5 34,0 50,10|36,40 53,41* 51,20 49,-3"], H: [60, "13,94 10,50 7,0|53,94 50,50 47,0|9,48 30,50 50,49"],
  I: [28, "15,94 12,50 9,0|3,91 15,94 28,93|-1,2 10,0 23,2"], J: [34, "28,94 25,40 18,6 6,-4 -5,4"], K: [51, "13,94 10,50 7,0|48,92 28,66 11,46* 26,26 40,4 53,2"], L: [43, "13,94 10,50 8,2* 24,1 43,5"], M: [74, "7,0 13,48 19,93* 26,50 35,14* 48,52 63,93* 63,48 66,0"],
  N: [65, "7,0 11,48 15,93* 30,50 48,2* 53,48 58,94"], O: [66, "36,94 16,84 6,54 8,22 24,0 44,6 59,34 56,70 36,94"], P: [46, "13,92 10,50 7,0|3,85 20,95 40,90 46,70 36,50 13,44"], Q: [66, "36,94 16,84 6,54 8,22 24,0 44,6 59,34 56,70 36,94|32,20 46,3 66,-9"],
  R: [53, "13,92 10,50 7,0|3,85 20,95 40,90 45,71 35,53 13,46* 30,24 43,4 57,2"], S: [47, "45,81 33,94 17,88 13,70 26,54 40,38 40,14 24,0 3,11"], T: [49, "31,93 28,50 25,0|2,86 15,94 35,92 58,96"], U: [60, "11,94 7,40 12,8 26,0 42,10 51,46 56,94"],
  V: [54, "6,94 16,44 26,0* 42,50 57,94"], W: [74, "6,94 12,44 20,0* 34,48 42,80* 46,40 52,0* 66,50 77,94"], X: [52, "6,92 26,48 50,2|52,92 26,46 2,2"], Y: [52, "4,92 14,70 28,48|56,94 28,46 14,14 4,0"], Z: [51, "6,90 26,93 51,92* 28,48 4,3* 26,2 52,4"],
  ",": [16, "8,5 9,-3 2,-15"], ".": [16, "6,5 9,1"], ":": [18, "9,42 12,38|6,5 9,1"], "…": [48, "6,5 9,1|22,5 25,1|38,5 41,1"], "/": [30, "33,100 2,-8"], "-": [30, "4,24 25,26"], "?": [40, "6,78 18,94 34,88 36,68 22,48 18,26|14,5 17,1"], "¿": [38, "23,48 26,44|21,25 17,8 4,-8 5,-28 20,-37 36,-28"], "!": [20, "14,94 8,28|5,5 8,1"], "¡": [20, "14,48 17,44|11,24 5,-38"],
};
const TILDES = { "\u0301": "8,82 -5,64", "\u0303": "-14,65 -6,73 4,67 13,75", "\u0308": "-9,70 -6,66|7,70 10,66" };
const AIRE = 3, INCLINADA = 0.15, ESPACIO = 24, PLUMA = 5.8, FINO = 0.33, ANGULO = 0.72; // caída de la letra; media anchura de la punta plana y su giro

/** Curva por los puntos del trazo: [x, y] seguidos, con paso de unas 4 unidades. */
function curva(texto) {
  const p = texto.split(" ").map((t) => { const [x, y] = t.split(","); return { x: +x, y: parseFloat(y), esquina: y.endsWith("*") }; }), out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const b = p[i], c = p[i + 1], a = (!b.esquina && p[i - 1]) || b, d = (!c.esquina && p[i + 2]) || c, n = Math.max(2, Math.ceil(Math.hypot(c.x - b.x, c.y - b.y) / 4));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
      out.push([q("x"), q("y")]);
    }
  }
  const u = p.at(-1); out.push([u.x, u.y]);
  return out;
}
const hechas = new Map();
function letra(c) { // { ancho, trazos } con sus tildes ya puestas
  if (hechas.has(c)) return hechas.get(c);
  const [base, ...marcas] = c.normalize("NFD"), forma = LETRAS[marcas.length && base === "i" ? "ı" : base];
  let g = null;
  if (forma) {
    const trazos = forma[1].split("|").map(curva), alta = base !== base.toLowerCase() ? 42 : 0;
    for (const m of marcas) for (const t of (TILDES[m] || "").split("|").filter(Boolean)) trazos.push(curva(t).map(([x, y]) => [x + forma[0] / 2 + (alta ? 2 : 0), y + alta]));
    g = { ancho: forma[0] + AIRE, trazos };
  }
  hechas.set(c, g);
  return g;
}
const medir = (t) => [...t].reduce((s, c) => s + (letra(c)?.ancho ?? ESPACIO), 0);

/** Reparto en `n` renglones lo más parejos posible. */
function partir(palabras, n) {
  if (n === 1) return [palabras.join(" ")];
  let mejor = null, coste = Infinity;
  for (let i = 1; i <= palabras.length - n + 1; i++) {
    const r = [palabras.slice(0, i).join(" "), ...partir(palabras.slice(i), n - 1)], c = Math.max(...r.map(medir));
    if (c < coste) { coste = c; mejor = r; }
  }
  return mejor;
}

const ALTO_X = 50, PASO = 130;
/**
 * Coloca la frase en una caja de ancho × alto centrada en (0, 0): prueba de uno a cuatro renglones y se queda con la letra más grande.
 * → { trazos: [[[x, z], …]], pauta: [[x0, x1, z base, z de la «x»]], r } en las unidades de la caja, con z hacia abajo.
 */
export function componer(frase, ancho, alto, tope = 0.0062) {
  const palabras = frase.trim().split(/\s+/);
  let k = 0, renglones = [];
  for (let n = 1; n <= Math.min(4, palabras.length); n++) {
    const r = partir(palabras, n), e = Math.min(tope, ancho / Math.max(...r.map(medir)), alto / (PASO * (n - 1) + 126));
    if (e > k * 1.04) { k = e; renglones = r; }
  }
  const trazos = [], pauta = [], z0 = ((-PASO * (renglones.length - 1)) / 2 + 34) * k;
  renglones.forEach((t, i) => {
    const w = medir(t), z = z0 + i * PASO * k; let x = -w / 2;
    pauta.push([-ancho / 2, ancho / 2, z, z - ALTO_X * k]);
    for (const c of t) {
      const g = letra(c);
      for (const q of g?.trazos || []) trazos.push(q.map(([a, b]) => [(x + a + (b - 25) * INCLINADA) * k, z - b * k]));
      x += g?.ancho ?? ESPACIO;
    }
  });
  return { trazos, pauta, r: Math.max(PLUMA * k, Math.min(0.0245, 7.2 * k)) }; // la letra menuda, algo más cargada de tinta
}

/** Lo que mancha la punta plana al ir de a hasta b: cuatro esquinas, siempre en el mismo sentido para que no se anulen al sumarse. */
export function barrido(a, b, r) {
  const nx = Math.cos(ANGULO) * r, nz = -Math.sin(ANGULO) * r, q = [[a[0] - nx, a[1] - nz], [a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz]];
  return (b[0] - a[0]) * nz - (b[1] - a[1]) * nx > 0 ? q.reverse() : q;
}
export const filo = (r) => r * FINO * 2; // grosor mínimo del trazo
