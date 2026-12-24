// v34 · Cómo se mueve cada pieza. composiciones.js solo dice el movimiento («girar», 0); aquí está de qué manera lo hace cada una: entera,
// o soltando una parte (la tapa, las aspas, la mano) que es otra imagen encima del resto. Todo es transform u opacity; los fotogramas
// están en v34-unidades-presentacion.css como un34p-g-<anim>. Las partes que salen de aquí las dibuja scripts/arte-unidades.mjs:
// si cambias qué figuras lleva una parte, vuelve a generar esa pieza.
import { R } from "./piezas.js";

/** El vocabulario de composiciones.js → anim: fotogramas, t: segundos del bucle, eje: punto fijo [x, y] en unidades de pieza, d: retraso entre piezas */
export const MOVIMIENTOS = {
  cruzar: { anim: "cruza", t: 15 },
  encender: { anim: "destella", t: 9 },
  saludar: { anim: "inclina", t: 8, eje: [0, 0], d: 1.2 },
  girar: { anim: "gira", t: 24, eje: [0, -50] },
  abrir: { anim: "destapa", t: 9, eje: [40, -14] },
  brotar: { anim: "brota", t: 11, eje: [0, -4], d: 1.4 },
  flotar: { anim: "flota", t: 7, d: 0.8 },
  contar: { anim: "salta", t: 8, eje: [0, 0], d: 0.42 },
  latir: { anim: "late", t: 6, eje: [0, -46] },
  mecer: { anim: "mece", t: 6, eje: [0, 0], d: 0.5 },
  sonar: { anim: "suena", t: 7, eje: [0, -20], d: 0.3 },
  llover: { anim: "llueve", t: 1.8 },
  humear: { anim: "humea", t: 5 },
  apuntar: { anim: "apunta", t: 5, d: 0.6 },
  brincar: { anim: "bota", t: 7, eje: [0, 0] },
};

const sin = (f, ...i) => f.filter((_, k) => !i.includes(k));
const luz = "#fff0a0";
const brillo = (figs) => figs.map((f) => ({ ...f, c: luz, s: 0, luce: 1 }));
// Ventanas que se encienden en dos tandas: debajo quedan apagadas
const ventanas = (son, apagada = "azul2") => (f) => {
  const v = f.filter((_, i) => son(i, f));
  return { base: f.map((x, i) => (son(i, f) ? { ...x, c: apagada } : x)), partes: [0, 1].map((g) => ({ f: brillo(v.filter((_, i) => (i * 7 + (i >> 1)) % 2 === g)), anim: "enciende", t: 10, d: g * 0.9 })) };
};
const foco = (x, y, r, t = 7) => (f) => ({ base: f, partes: [{ halo: [x, y, r], anim: "alumbra", t }] });
// Una parte que se separa del resto
const parte = (i, o) => (f) => ({ base: sin(f, ...i), partes: [{ f: i.map((k) => f[k]).filter(Boolean), ...o }] });
// La pieza entera, a su manera
const entera = (anim, t, eje) => (f) => ({ base: f, partes: [], entera: { anim, t, eje } });

/** pieza → movimiento → (figuras) ⇒ { base, partes, entera }. Lo que no está aquí se mueve entero como diga MOVIMIENTOS. */
export const PARTES = {
  abaco: { contar: (f) => ({ base: sin(f, ...[0, 1, 2, 3].map((i) => 7 + 5 * i)), partes: [0, 1, 2, 3].map((i) => ({ f: [f[7 + 5 * i]], anim: "corre", t: 9, d: i * 0.55 })) }) },
  semana: { contar: (f) => ({ base: [f[0]], partes: f.slice(1).map((x, i) => ({ f: [x], anim: "salta", t: 9, d: i * 0.42, eje: [-45 + i * 15, -80] })) }) },
  mundo: { girar: (f) => ({ base: sin(f, 4), partes: [{ f: [f[4]], anim: "rueda", t: 14, disco: [-3, -54, 37] }] }) },
  reloj: { girar: parte([15, 16], { anim: "vuelta", t: 14, eje: [0, -50] }) },
  brujula: { girar: parte([6], { anim: "aguja", t: 9, eje: [0, -48] }) },
  sol: { girar: (f) => ({ base: f.slice(1), partes: [{ f: [f[0]], anim: "gira", t: 40, eje: [0, -50], tras: 1 }] }) },
  molino: { girar: parte([4, 5], { anim: "gira", t: 18, eje: [0, -66] }) },
  aerogenerador: { girar: parte([1, 2], { anim: "gira", t: 9, eje: [0, -62] }) },
  atomo: { girar: entera("gira", 20, [0, -48]) },
  reciclaje: { girar: entera("gira", 20, [0, -48]) },
  cabeza: { girar: parte([3], { anim: "gira", t: 10, eje: [14, -41.8] }) },
  monedas: { girar: (f) => ({ base: f.slice(0, 6), partes: [{ f: f.slice(6), anim: "moneda", t: 7, eje: [18, -62] }] }) },
  arena: { girar: entera("vuelca", 12, [0, -50]) },
  dado: { girar: entera("tira", 7, [0, -45]) },
  // Tapas, puertas, solapas
  cloche: { abrir: parte([1, 2, 3], { anim: "destapa", t: 9, eje: [44, -14] }) },
  sobre: { abrir: parte([1, 3, 4], { anim: "solapa", t: 9, eje: [0, -66] }) },
  regalo: { abrir: (f) => ({ base: [f[0], f[2]], partes: [{ f: [f[1], R(-8, -72, 16, 18, 0, "oro"), f[3], f[4]], anim: "destapa", t: 9, eje: [40, -56] }] }) },
  puertas: { abrir: (f) => ({ base: [f[0], f[1], { ...f[2], c: luz, s: 0, luce: 1 }, { ...f[3], c: "cielo", s: 0 }, f[8]], partes: [{ f: [f[2], f[4], f[6]], anim: "puerta", t: 10, eje: [-43, 0] }, { f: [f[3], f[5], f[7]], anim: "puerta2", t: 10, d: 5, eje: [43, 0] }] }) },
  claqueta: { abrir: parte([4], { anim: "claqueta", t: 6, eje: [-42, -60] }) },
  tarta: { abrir: parte([2], { anim: "saca", t: 8 }) },
  puzle: { abrir: parte([2], { anim: "encaja", t: 9, eje: [6, 12] }) },
  // Luces
  hotel: { encender: ventanas((i) => i > 2 && i < 9, "granate") },
  edificio: { encender: ventanas((i) => i > 1 && i < 11) },
  ciudad: { encender: ventanas((i) => i > 5 && ![16, 17, 18].includes(i)) },
  universidad: { encender: ventanas((i, f) => i > f.length - 5) },
  casaAbierta: { encender: (f) => ({ base: f, partes: [[-22, -44], [22, -44], [-22, -16], [22, -16]].map(([x, y], d) => ({ halo: [x, y, 26], anim: "alumbra", t: 11, d: d * 0.7 })) }) },
  tienda: { encender: foco(-20, -25, 26) },
  farola: { encender: foco(0, -76, 40) },
  lampara: { encender: foco(0, -72, 46) },
  torre: { encender: foco(0, -66, 34) },
  tele: { encender: foco(-7, -43, 44) },
  camara: { encender: (f) => ({ base: f, partes: [{ halo: [32, -55, 44], anim: "flash", t: 6 }] }) },
  antena: { encender: parte([0], { anim: "enciende", t: 3.4 }) },
  pizarra: { encender: parte([4, 5], { anim: "enciende", t: 9 }) },
  // Lo que crece
  barras: { brotar: (f) => ({ base: [f[0]], partes: [...f.slice(1, 5).map((x, i) => ({ f: [x], anim: "crece", t: 10, d: i * 0.28, eje: [0, -4] })), { f: [f[5]], anim: "enciende", t: 10, d: 0.9 }] }) },
  brote: { brotar: parte([1, 2, 3], { anim: "crece", t: 12, eje: [0, -20] }) },
  cuento: { brotar: (f) => ({ base: f.slice(0, -1), partes: [{ f: f.slice(-1), anim: "crece", t: 11, eje: [0, -46] }] }) },
  calendario: { brotar: (f) => ({ base: f.slice(0, -1), partes: [{ f: f.slice(-1), anim: "brota", t: 9, eje: [2, -30] }] }) },
  // Vapor, humo, burbujas y gotas
  cuenco: { humear: parte([0], { anim: "humea", t: 5 }) },
  taza: { humear: parte([0], { anim: "humea", t: 5 }) },
  lamparaMagica: { humear: parte([5, 6, 7], { anim: "humea", t: 7 }) },
  matraz: { humear: parte([3, 4, 5], { anim: "humea", t: 4 }) },
  lluvia: { llover: (f) => ({ base: f.slice(4), partes: [[0, 2], [1, 3]].map((g, d) => ({ f: g.map((i) => f[i]), anim: "llueve", t: 1.8, d: d * 0.9, tras: 1 })) }) },
  // Lo que se menea
  palmera: { mecer: (f) => ({ base: [f[0]], partes: [{ f: f.slice(1), anim: "mece", t: 6, eje: [10, -68] }] }) },
  bandera: { mecer: (f) => ({ base: f.slice(0, 2), partes: [{ f: f.slice(2), anim: "ondea", t: 4.5, eje: [-34, -70] }] }) },
  balanza: { mecer: (f) => ({ base: [f[0], f[1], f[3]], partes: [{ f: [f[2], ...f.slice(4)], anim: "mece", t: 7, eje: [0, -82] }] }) },
  gato: { mecer: (f) => ({ base: f.slice(1), partes: [{ f: [f[0]], anim: "cola", t: 5, eje: [22, -8], tras: 1 }] }) },
  perro: { mecer: (f) => ({ base: f.slice(1), partes: [{ f: [f[0]], anim: "cola", t: 3.6, eje: [26, -22], tras: 1 }] }) },
  jarron: { mecer: (f) => ({ base: f.slice(-2), partes: [{ f: f.slice(0, -2), anim: "mece", t: 7, eje: [0, -44], tras: 1 }] }) },
  telefono: { sonar: (f) => ({ base: f.slice(0, -1), partes: [{ f: f.slice(-1), anim: "suena", t: 5, eje: [0, -66] }] }) },
  movil: { latir: parte([3], { anim: "late", t: 5, eje: [0, -52] }) },
  podio: { latir: parte([6], { anim: "bota", t: 7, eje: [0, -50] }) },
  // Lo que señala o se lanza
  poste: { apuntar: (f) => { const [a, b] = f.length === 5 ? [[1, 3], [2, 4]] : [[1, 3], [2]]; return { base: [f[0]], partes: [{ f: b.map((i) => f[i]), anim: "apunta2", t: 6, d: 3 }, { f: a.map((i) => f[i]), anim: "apunta", t: 6 }] }; } },
  senal: { apuntar: parte([1, 2], { anim: "apunta", t: 5 }) },
  diana: { cruzar: parte([5, 6], { anim: "flecha", t: 7 }) },
  // Viajes
  avion: { cruzar: entera("vuela", 15) },
  cohete: { cruzar: (f) => ({ base: f.slice(2), partes: [{ f: [f[0], f[1]], anim: "llama", t: 0.5, eje: [0, -18], tras: 1 }], entera: { anim: "despega", t: 13 } }) },
  fugaz: { cruzar: entera("fugaz", 9) },
  barco: { cruzar: entera("navega", 12, [0, 0]) },
  carrito: { cruzar: entera("rodea", 9) },
  // Colgados: el eje está arriba
  ...Object.fromEntries(Object.entries({ pinata: -100, cartel: -98, guirnalda: -90, camiseta: -90, vestido: -94, corbata: -98, luna: -50 }).map(([n, y], i) => [n, { mecer: entera("mece", 5 + (i % 3), [0, y]) }])),
};

// La mano de los personajes que la tienen levantada: recorte sobre la imagen (px de 1200 de alto) y la muñeca
export const MANOS = {
  chico: { mano: [[-60, 90], [150, 90], [150, 262], [100, 296], [84, 340], [52, 358], [36, 344], [26, 300], [-60, 250]], queda: [[-60, 90], [150, 90], [150, 250], [92, 290], [70, 318], [44, 318], [26, 290], [-60, 250]], eje: [62, 332], anim: "saluda" },
  vendedor: { mano: [[-60, 280], [100, 280], [150, 372], [152, 392], [136, 434], [118, 428], [40, 422], [-60, 390]], queda: [[-60, 280], [100, 280], [136, 366], [128, 420], [40, 422], [-60, 390]], eje: [134, 402], anim: "ofrece" },
};

