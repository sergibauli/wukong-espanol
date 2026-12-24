// v34 · Cómo se articula cada sonido del español de España. Sin three: lo usan la cabeza 3D (voz/3d/boca.js), su
// alternativa en SVG y los rótulos. Unidades ≈ centímetros en el plano medio de la cabeza: x hacia la cara, y hacia
// arriba, (10,2 , 0) = donde se juntan los labios.

export const mezcla = (a, b, t) => a + (b - a) * t;
const pinza = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const curvaS = (t) => ((t = pinza(t)), t * t * (3 - 2 * t));

/* ---------- Anatomía (contornos en reposo) ---------- */
// Perfil de la cara, de la coronilla al labio, y del labio al cuello
export const CARA_SUP = [[-1.5, 17.6], [2.6, 17.0], [5.9, 15.1], [7.9, 12.7], [8.85, 10.4], [9.1, 8.9], [9.02, 8.0], [8.62, 7.0], [9.05, 6.0], [10.0, 4.8], [11.15, 3.65], [11.62, 3.08], [11.4, 2.58], [10.75, 2.32], [10.12, 2.12], [10.12, 1.6], [10.35, 1.05], [10.78, 0.62], [10.78, 0.28], [10.3, 0]];
export const CARA_INF = [[10.25, 0], [10.62, -0.28], [10.62, -0.72], [10.28, -1.25], [10.0, -1.75], [10.02, -2.5], [10.18, -3.15], [9.9, -3.9], [9.0, -4.52], [7.2, -4.95], [5.5, -5.45], [4.7, -6.2], [4.65, -7.2], [4.2, -8.6], [4.1, -10.6], [4.7, -12.4]];
export const NUCA = [[-1.5, 17.6], [-5.2, 16.8], [-8, 14.4], [-9.3, 10.8], [-9.4, 7.4], [-8.6, 4.2], [-7.5, 1.6], [-6.8, -1], [-6.6, -4], [-6.7, -7], [-7, -10], [-7.5, -12.4]];
// Paredes de la vía del aire
export const FARINGE = [[-1.05, -12.4], [-1.0, -9], [-1.0, -5], [-1.05, -2], [-0.95, 1.5], [-0.65, 3.4], [0.3, 5.1]];
export const TECHO_NASAL = [[0.3, 5.1], [1.8, 6.2], [4, 7.05], [6.4, 7.2], [8.1, 6.4], [9.3, 5.0], [10.4, 3.75], [10.95, 3.1], [11.1, 2.56]];
export const SUELO_NASAL = [[3.5, 3.98], [5, 4.05], [7.5, 4.0], [9.2, 3.72], [10.05, 3.1], [10.45, 2.42]];
export const PALADAR = [[3.4, 3.18], [4.5, 3.3], [6, 3.15], [7.2, 2.62], [8.0, 1.8], [8.45, 1.42], [8.95, 1.3]];
export const LABIO_DENTRO = [[9.55, 1.55], [9.72, 1.4], [9.85, 0.5], [10.3, 0]];
export const SUELO_BOCA = [[1.45, -12.4], [1.4, -10], [1.38, -8.4], [1.62, -7.2], [1.5, -6.2], [1.75, -5.2], [3, -4.3], [5.5, -3.7], [7.4, -2.9], [8.15, -1.95], [8.45, -1.1]];
export const LABIO_INF_DENTRO = [[9.2, -1.1], [9.36, -1.25], [9.58, -1.0], [9.8, -0.35], [10.25, 0]];
export const INCISIVO_SUP = [[8.95, 1.3], [9.0, 0.7], [9.38, -0.02], [9.62, -0.08], [9.72, 0.25], [9.62, 1.0], [9.55, 1.55]];
export const INCISIVO_INF = [[8.45, -1.1], [8.78, -0.5], [9.12, 0.02], [9.36, 0.04], [9.42, -0.3], [9.32, -0.8], [9.2, -1.1]];
export const GLOTIS = -7.3;
export const EJE_MANDIBULA = [0.3, 4.2];
export const GIRO_MANDIBULA = 0.2; // radianes con la mandíbula abierta del todo

// Velo del paladar: línea media levantado (cierra la nariz) y bajado (deja pasar el aire a la nariz)
export const VELO = { alto: [[3.7, 3.58], [2.5, 3.78], [1.1, 3.72], [-0.02, 3.3], [-0.32, 2.45]], bajo: [[3.7, 3.58], [2.8, 3.2], [1.95, 2.4], [1.35, 1.35], [1.15, 0.45]] };
export const GROSOR_VELO = [0.4, 0.42, 0.42, 0.36, 0.2];

/* ---------- Lengua: ocho puntos del dorso, de la raíz a la punta ---------- */
const L = {
  a: [1.3, -4.2, 1.5, -2.6, 2.4, -1.25, 3.8, -0.6, 5.2, -0.75, 6.6, -1.15, 7.7, -1.6, 8.35, -2.0],
  e: [1.9, -4.2, 2.3, -2.3, 3.3, -0.3, 4.7, 1.0, 6.0, 1.3, 7.2, 0.7, 8.0, -0.4, 8.5, -1.1],
  i: [2.2, -4.2, 2.7, -2.2, 3.6, 0.3, 4.9, 2.1, 6.2, 2.42, 7.3, 1.5, 8.05, 0.2, 8.5, -0.6],
  o: [1.2, -4.2, 1.1, -2.4, 1.8, -0.2, 3.0, 1.0, 4.4, 0.9, 5.8, 0.0, 7.0, -0.9, 7.7, -1.4],
  u: [1.5, -4.2, 1.4, -2.2, 1.9, 0.3, 3.0, 1.95, 4.4, 1.8, 5.7, 0.6, 6.9, -0.5, 7.7, -1.1],
  dental: [1.9, -4.2, 2.2, -2.3, 3.1, -0.5, 4.5, 0.45, 6.0, 0.6, 7.4, 0.75, 8.35, 0.92, 8.98, 0.72],
  entre: [1.9, -4.2, 2.2, -2.4, 3.1, -0.8, 4.5, 0.1, 6.0, 0.25, 7.5, 0.2, 8.8, 0.02, 9.85, -0.08],
  n: [1.9, -4.2, 2.2, -2.3, 3.1, -0.6, 4.5, 0.3, 6.0, 0.55, 7.3, 0.95, 8.05, 1.42, 8.62, 1.34],
  l: [1.7, -4.2, 1.9, -2.3, 2.9, -0.7, 4.4, 0.05, 6.0, 0.0, 7.25, 0.5, 8.0, 1.2, 8.62, 1.36],
  s: [1.9, -4.2, 2.2, -2.3, 3.1, -0.4, 4.5, 0.55, 6.0, 0.5, 7.2, 0.4, 7.95, 0.72, 8.45, 1.06],
  ch: [2.0, -4.2, 2.4, -2.2, 3.4, 0.1, 4.8, 1.75, 6.2, 2.35, 7.25, 2.5, 8.0, 1.55, 8.6, 0.55],
  chSuelta: [2.0, -4.2, 2.4, -2.2, 3.4, 0.0, 4.8, 1.5, 6.2, 2.0, 7.25, 2.02, 8.0, 1.12, 8.6, 0.25],
  y: [2.1, -4.2, 2.6, -2.2, 3.6, 0.35, 4.9, 2.2, 6.15, 2.62, 7.25, 2.05, 8.05, 0.5, 8.55, -0.4],
  ñ: [2.1, -4.2, 2.6, -2.1, 3.5, 0.6, 4.8, 2.72, 6.1, 3.08, 7.2, 2.5, 8.05, 0.9, 8.55, -0.2],
  k: [1.7, -4.2, 1.7, -1.9, 2.15, 1.2, 3.2, 3.16, 4.5, 2.85, 5.9, 1.1, 7.2, -0.3, 8.0, -0.9],
  g_: [1.7, -4.2, 1.7, -1.9, 2.15, 0.9, 3.2, 2.72, 4.5, 2.4, 5.9, 0.8, 7.2, -0.4, 8.0, -0.9],
  j: [1.4, -4.2, 1.2, -1.8, 1.45, 1.1, 2.4, 2.82, 3.9, 2.3, 5.5, 0.6, 6.9, -0.6, 7.8, -1.1],
  r: [1.7, -4.2, 1.8, -2.3, 2.8, -0.6, 4.3, 0.2, 5.9, 0.05, 7.1, 0.35, 7.85, 1.05, 8.42, 1.44],
  baja: [1.7, -4.2, 1.9, -2.4, 2.9, -0.8, 4.4, 0.0, 5.9, 0.0, 7.1, -0.2, 7.9, -0.6, 8.4, -0.9],
};
// Cara de abajo de la lengua (fija salvo cerca de la punta, que se calcula)
export const LENGUA_BASE = [2.6, -4.9, 3.7, -4.75, 4.9, -4.3, 6.0, -3.75, 6.9, -3.0];

/* ---------- Posición de cada sonido ---------- */
// man: mandíbula 0–1 · ls/li: labio de arriba/abajo (sube +) · ade: labios adelantados · red: redondeados
// len: lengua (null = la de la vocal que sigue) · vel: velo bajado 0–1 · est: lengua estrecha (aire por los lados)
// aire: cierre | roce | nariz | lados | toque | vibra | libre · toca: dónde se junta · son: cuerdas vocales
const B = { man: 0.12, ls: 0, li: 0, ade: 0, red: 0, len: null, vel: 0, est: 0 };
const f = (o) => ({ ...B, ...o });
export const FONEMAS = {
  a: f({ man: 0.95, ls: 0.25, len: "a", aire: "libre", son: true }),
  e: f({ man: 0.45, ls: 0.22, li: -0.15, ade: -0.1, len: "e", aire: "libre", son: true }),
  i: f({ man: 0.2, ls: 0.2, li: -0.22, ade: -0.25, len: "i", aire: "libre", son: true }),
  o: f({ man: 0.46, ls: 0.05, li: 0.15, ade: 0.65, red: 0.7, len: "o", aire: "libre", son: true }),
  u: f({ man: 0.22, ls: 0.02, li: 0.1, ade: 0.95, red: 1, len: "u", aire: "libre", son: true }),
  b: f({ man: 0.14, ls: -0.05, li: 0.3, aire: "cierre", toca: [10.45, 0.02], son: true }),
  β: f({ man: 0.16, ls: 0.02, li: 0.16, aire: "roce", toca: [10.45, 0.02], son: true }),
  p: f({ man: 0.14, ls: -0.05, li: 0.3, aire: "cierre", toca: [10.45, 0.02], son: false }),
  m: f({ man: 0.14, ls: -0.05, li: 0.3, vel: 1, aire: "nariz", toca: [10.45, 0.02], son: true }),
  f: f({ man: 0.12, ls: 0.34, li: 0.42, ade: 0.02, muerde: 1, aire: "roce", toca: [9.72, 0.02], son: false }),
  t: f({ man: 0.2, ls: 0.24, li: -0.12, len: "dental", aire: "cierre", toca: [8.95, 0.85], son: false }),
  d: f({ man: 0.2, ls: 0.24, li: -0.12, len: "dental", aire: "cierre", toca: [8.95, 0.85], son: true }),
  ð: f({ man: 0.28, ls: 0.24, li: -0.12, len: "entre", aire: "roce", toca: [9.45, 0.02], son: true }),
  θ: f({ man: 0.3, ls: 0.26, li: -0.14, len: "entre", aire: "roce", toca: [9.5, 0.02], son: false }),
  s: f({ man: 0.16, ls: 0.24, li: -0.16, ade: -0.1, len: "s", aire: "roce", toca: [8.5, 1.28], son: false }),
  ʧ: f({ man: 0.16, ls: 0.22, li: -0.16, ade: 0.25, len: "ch", aire: "cierre", africada: "chSuelta", toca: [7.4, 2.5], son: false }),
  n: f({ man: 0.2, ls: 0.24, li: -0.12, len: "n", vel: 1, aire: "nariz", toca: [8.5, 1.38], son: true }),
  ɲ: f({ man: 0.2, ls: 0.24, li: -0.12, len: "ñ", vel: 1, aire: "nariz", toca: [6.0, 3.12], son: true }),
  ʝ: f({ man: 0.2, ls: 0.24, li: -0.14, len: "y", aire: "roce", toca: [6.3, 2.95], son: true }),
  l: f({ man: 0.25, ls: 0.24, li: -0.12, len: "l", est: 1, aire: "lados", toca: [8.55, 1.38], son: true }),
  ɾ: f({ man: 0.24, ls: 0.24, li: -0.12, len: "r", aire: "toque", toca: [8.42, 1.44], son: true }),
  r: f({ man: 0.24, ls: 0.24, li: -0.12, len: "r", aire: "vibra", toca: [8.42, 1.44], son: true }),
  k: f({ man: 0.26, ls: 0.22, li: -0.1, len: "k", aire: "cierre", toca: [3.1, 3.2], son: false }),
  g: f({ man: 0.26, ls: 0.22, li: -0.1, len: "k", aire: "cierre", toca: [3.1, 3.2], son: true }),
  ɣ: f({ man: 0.28, ls: 0.22, li: -0.1, len: "g_", aire: "roce", toca: [3.1, 3.1], son: true }),
  x: f({ man: 0.3, ls: 0.24, li: -0.1, len: "j", aire: "roce", toca: [2.3, 3.15], son: false }),
  _: f({ man: 0.08, ls: 0, li: 0.1, len: "baja", vel: 0.7, aire: "calla", son: false }),
};

/* ---------- Las 22 familias: rótulos y secuencia ---------- */
const lugar = { labios: ["Labio con labio", "双唇"], labiodental: ["Labio con dientes", "上齿与下唇"], dental: ["Lengua con dientes", "舌尖抵上齿背"], inter: ["Lengua entre los dientes", "舌尖在上下齿间"], alveolar: ["Lengua detrás de los dientes", "舌尖对上齿龈"], palatal: ["Lengua con el paladar", "舌面抵硬腭"], velar: ["Fondo de la lengua", "舌根对软腭"], vocal: ["Sin consonante", "只发元音"] };
const modo = { explosion: ["cierra y suelta", "闭合后爆破"], roce: ["el aire roza", "气流摩擦"], nariz: ["sale por la nariz", "气流从鼻腔出"], lados: ["sale por los lados", "气流从舌两侧出"], toque: ["un solo golpe", "弹一下"], vibra: ["golpea varias veces", "连续颤动"], africada: ["cierra y luego roza", "先闭合再摩擦"], ks: ["primero k, luego s", "先k后s"], muda: ["la h no suena", "h不发音"] };
const F = (c, l, m, nota) => ({ c, lugar: lugar[l], modo: modo[m], nota });
export const ARTICULACION = {
  b: F(["b"], "labios", "explosion", ["Entre vocales, los labios solo se acercan.", "在元音之间，双唇只靠近，不闭合。"]),
  v: F(["b"], "labios", "explosion", ["La v suena igual que la b: los dientes no tocan el labio.", "v与b同音：上齿不碰下唇。"]),
  p: F(["p"], "labios", "explosion", ["Sin soplo de aire detrás.", "不送气。"]),
  f: F(["f"], "labiodental", "roce"),
  t: F(["t"], "dental", "explosion", ["Sin soplo de aire detrás.", "不送气。"]),
  d: F(["d"], "dental", "explosion", ["Entre vocales se afloja: la lengua no llega a cerrar.", "在元音之间变轻，舌尖不完全闭合。"]),
  s: F(["s"], "alveolar", "roce"),
  z: F(["θ"], "inter", "roce"),
  "ce-ci-z": F(["θ"], "inter", "roce"),
  ch: F(["ʧ"], "palatal", "africada"),
  "r-suave": F(["ɾ"], "alveolar", "toque"),
  rr: F(["r"], "alveolar", "vibra"),
  m: F(["m"], "labios", "nariz"),
  n: F(["n"], "alveolar", "nariz"),
  ñ: F(["ɲ"], "palatal", "nariz"),
  "c-qu": F(["k"], "velar", "explosion", ["Sin soplo de aire detrás.", "不送气。"]),
  "g-gu": F(["g"], "velar", "explosion", ["Entre vocales se afloja.", "在元音之间变轻。"]),
  "ge-gi-j": F(["x"], "velar", "roce"),
  x: F(["k", "s"], "velar", "ks"),
  l: F(["l"], "alveolar", "lados"),
  "ll-y": F(["ʝ"], "palatal", "roce"),
  h: F([], "vocal", "muda"),
};
export const sonora = (id) => (ARTICULACION[id]?.c.length ? ARTICULACION[id].c.every((c) => FONEMAS[c].son) : true);

const VOCAL = { a: "a", e: "e", i: "i", o: "o", u: "u" };
const sinTilde = (t) => String(t).toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/\u0308/g, "\u0002").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ");

/** Texto en español → sonidos en orden («queso» → k e s o). Pausas como «_». */
export function sonidosDe(texto) {
  const t = sinTilde(texto), o = [];
  const vocal = (c) => c !== undefined && "aeiou".includes(c);
  const flojo = () => o.length && !"_mnɲl".includes(o[o.length - 1]); // tras vocal o consonante no nasal, b d g se aflojan
  for (let i = 0; i < t.length; i++) {
    const c = t[i], s = t[i + 1];
    if (vocal(c)) o.push(c);
    else if (c === "y") o.push(vocal(s) ? "ʝ" : "i");
    else if (c === "c") { if (s === "h") { o.push("ʧ"); i++; } else o.push(s === "e" || s === "i" ? "θ" : "k"); }
    else if (c === "q") { o.push("k"); if (s === "u") i++; }
    else if (c === "g") {
      if (s === "e" || s === "i") o.push("x");
      else { o.push(flojo() ? "ɣ" : "g"); if (s === "u" && (t[i + 2] === "e" || t[i + 2] === "i")) i++; }
    } else if (c === "l") { if (s === "l") { o.push("ʝ"); i++; } else o.push("l"); }
    else if (c === "r") { if (s === "r") { o.push("r"); i++; } else o.push(!o.length || "_nls".includes(o[o.length - 1]) ? "r" : "ɾ"); }
    else if (c === "b" || c === "v") o.push(flojo() ? "β" : "b");
    else if (c === "d") o.push(o.length && !"_nl".includes(o[o.length - 1]) ? "ð" : "d");
    else if (c === "x") { o.push("k"); o.push("s"); }
    else if (c === "z") o.push("θ");
    else if (c === "j") o.push("x");
    else if (c === "ñ") o.push("ɲ");
    else if (c === "w") o.push("u");
    else if (FONEMAS[c] && c !== "_" && c !== "x") o.push(c);
    else if (/[\s.,;:!?…—-]/.test(c) && o.length && o[o.length - 1] !== "_") { if (c !== " " || /[.,;:!?…]/.test(t[i - 1] || "")) o.push("_"); }
  }
  while (o[o.length - 1] === "_") o.pop();
  return o;
}
/** Sonidos de una sílaba de una familia (la familia manda: «ra» de R suave es un solo golpe). */
export function sonidosDeSilaba(familia, silaba) {
  const v = [...sinTilde(silaba)].reverse().find((c) => VOCAL[c]) || "a";
  return [...(ARTICULACION[familia]?.c || []), v];
}

/* ---------- Tiempo ---------- */
// Duración de cada sonido a cámara lenta: [llegar, sostener] en segundos
const LENTO = { cierre: [0.5, 0.85], roce: [0.5, 1.15], nariz: [0.5, 1.2], lados: [0.5, 1.1], toque: [0.55, 0.42], vibra: [0.5, 2.3], libre: [0.42, 1.15], calla: [0.3, 0.2] };
const NORMAL = { cierre: [0.45, 0.65], roce: [0.4, 1], nariz: [0.4, 0.9], lados: [0.4, 0.8], toque: [0.3, 0.2], vibra: [0.4, 1.3], libre: [0.45, 1.3], calla: [0.5, 0.9] };
/** Partitura: cuándo empieza y acaba de sostenerse cada sonido. `lenta` en segundos; si no, en 0–1 de la voz. */
export function partitura(sonidos, lenta) {
  const tabla = lenta ? LENTO : NORMAL;
  let t = 0;
  const notas = sonidos.map((s, i) => {
    const [va, queda] = tabla[FONEMAS[s].aire];
    const ini = t + (i || lenta ? va : 0), fin = ini + queda;
    t = fin;
    return { s, ini, fin };
  });
  if (!lenta) for (const n of notas) { n.ini /= t; n.fin /= t; }
  return { notas, dura: lenta ? t : 1 };
}

const NUMS = ["man", "ls", "li", "ade", "red", "vel", "est", "muerde"];
export const posturaVacia = () => ({ man: 0, ls: 0, li: 0, ade: 0, red: 0, vel: 0, est: 0, muerde: 0, len: new Float32Array(16) });
function meta(notas, i, destino, k) {
  const p = FONEMAS[notas[i]?.s || "_"];
  for (const q of NUMS) destino[q] = p[q] || 0;
  // los labios ya se redondean antes de la «o» o la «u», y la lengua se adelanta a la vocal
  const v = notas[i + 1] && FONEMAS[notas[i + 1].s];
  if (v?.red && p.aire !== "libre" && !p.muerde) { destino.red = Math.max(destino.red, v.red * 0.6); destino.ade = Math.max(destino.ade, v.ade * 0.55); }
  const len = p.len || v?.len || (i > 0 && FONEMAS[notas[i - 1].s].len) || "baja", a = L[k && p.africada ? p.africada : len] || L.baja;
  for (let j = 0; j < 16; j++) destino.len[j] = p.len ? a[j] : mezcla(L.baja[j], a[j], 0.7);
  return destino;
}
const mA = posturaVacia(), mB = posturaVacia();
/**
 * Postura en el instante t de una partitura. Escribe en `o` la postura y devuelve qué pasa con el aire:
 * { i, nota, dentro (0–1 dentro del sonido), cerrado, golpe }.
 */
export function posturaEn(par, t, o, aletea = 9) {
  const N = par.notas;
  let i = 0;
  while (i < N.length - 1 && t > N[i].fin) i++;
  const n = N[i], p = FONEMAS[n?.s || "_"];
  let dentro = 0, cerrado = false, golpe = 0;
  const previo = i ? N[i - 1] : null;
  if (n && t < n.ini) {
    // de camino: tras un cierre la boca se abre de golpe; al acercarse, con suavidad
    const a = previo ? previo.fin : n.ini - Math.min(n.ini, 0.6) - 1e-4, q = pinza((t - a) / Math.max(1e-4, n.ini - a));
    const suelta = previo && FONEMAS[previo.s].aire === "cierre";
    if (previo) meta(N, i - 1, mA, 1); else meta(N, -1, mA);
    meta(N, i, mB);
    mezclar(o, mA, mB, suelta ? 1 - (1 - q) ** 2.4 : curvaS(q));
  } else if (n && t <= n.fin) {
    dentro = (t - n.ini) / Math.max(1e-4, n.fin - n.ini);
    meta(N, i, mA);
    if (p.africada) { meta(N, i, mB, 1); mezclar(o, mA, mB, curvaS((dentro - 0.5) / 0.14)); cerrado = dentro < 0.52; }
    else { mezclar(o, mA, mA, 0); cerrado = p.aire === "cierre"; }
  } else {
    if (n) meta(N, i, mA, 1); else meta(N, -1, mA);
    mezclar(o, mA, meta(N, -1, mB), n ? curvaS((t - n.fin) / (par.dura > 1.01 ? 0.7 : 0.35)) : 1);
    dentro = 1;
  }
  // la punta de la lengua: un golpe (r) o varios (rr)
  if (n && (p.aire === "vibra" || p.aire === "toque") && t >= n.ini && t <= n.fin) {
    const w = p.aire === "vibra" ? 0.5 + 0.5 * Math.cos((t - n.ini) * aletea) : Math.sin(Math.PI * dentro) ** 0.6;
    golpe = w;
    cerrado = w > 0.86;
    const baja = 1 - w;
    o.len[15] -= 1.25 * baja; o.len[14] += 0.12 * baja;
    o.len[13] -= 0.62 * baja; o.len[11] -= 0.16 * baja;
  }
  return { i, nota: n, fonema: p, dentro, cerrado, golpe, pasado: t > (N[N.length - 1]?.fin ?? 0), antes: !!n && t < n.ini, previo: previo && FONEMAS[previo.s] };
}
function mezclar(o, a, b, t) {
  for (const q of NUMS) o[q] = mezcla(a[q], b[q], t);
  for (let j = 0; j < 16; j++) o.len[j] = mezcla(a.len[j], b.len[j], t);
}

/* ---------- Curvas ---------- */
/** Curva suave (Catmull-Rom centrípeta) por los puntos; n tramos por segmento. */
export function curva(p, n = 6) {
  const o = [], N = p.length;
  const pt = (i) => (i < 0 ? [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]] : i >= N ? [2 * p[N - 1][0] - p[N - 2][0], 2 * p[N - 1][1] - p[N - 2][1]] : p[i]);
  const d = (a, b) => Math.max(1e-3, Math.hypot(a[0] - b[0], a[1] - b[1]) ** 0.5);
  for (let i = 0; i < N - 1; i++) {
    const a = pt(i - 1), b = pt(i), c = pt(i + 1), e = pt(i + 2), t1 = d(a, b), t2 = t1 + d(b, c), t3 = t2 + d(c, e);
    for (let k = 0; k < n; k++) {
      const t = t1 + ((t2 - t1) * k) / n, q = [0, 0];
      for (let j = 0; j < 2; j++) {
        const A1 = (a[j] * (t1 - t) + b[j] * t) / t1, A2 = (b[j] * (t2 - t) + c[j] * (t - t1)) / (t2 - t1), A3 = (c[j] * (t3 - t) + e[j] * (t - t2)) / (t3 - t2);
        const B1 = (A1 * (t2 - t) + A2 * t) / t2, B2 = (A2 * (t3 - t) + A3 * (t - t1)) / (t3 - t1);
        q[j] = (B1 * (t2 - t) + B2 * (t - t1)) / (t2 - t1);
      }
      o.push(q);
    }
  }
  o.push(p[N - 1].slice());
  return o;
}

/** Desplaza un punto del plano medio según la postura. lado +1 = pieza de arriba, −1 = pieza de abajo; z = lejanía del corte. */
export function mover(x, y, z, lado, p, o) {
  const az = Math.abs(z), lejos = curvaS((az - 0.8) / 2.1); // en la comisura los dos labios se unen
  let peso = lado < 0 ? 1 : 0;
  if (lejos > 0) peso = mezcla(peso, 1 - curvaS((y + 1.7) / 3.6), lejos);
  peso *= curvaS((y + 7.6) / 4.4) * curvaS((x - 0.5) / 6);
  if (peso > 0) {
    const g = -p.man * GIRO_MANDIBULA * peso, c = Math.cos(g), s = Math.sin(g), dx = x - EJE_MANDIBULA[0], dy = y - EJE_MANDIBULA[1];
    x = EJE_MANDIBULA[0] + dx * c - dy * s;
    y = EJE_MANDIBULA[1] + dx * s + dy * c;
  }
  const y0 = o[3] ?? y, x0 = o[4] ?? x; // posición en reposo, para el peso de los labios
  const wy = (y0 - lado * 0.35) / 0.95, wx = (x0 - 10.35) / 0.95;
  const w = Math.exp(-wy * wy - (wx < 0 ? wx * wx * 1.6 : wx * wx * 0.4)) * (1 - curvaS((az - 1.2) / 1.9));
  if (w > 0.002) {
    x += w * (p.ade * 0.95 - (lado < 0 ? p.muerde * 0.5 : 0));
    y += w * (lado > 0 ? p.ls : p.li);
  }
  const wr = Math.exp(-wy * wy * 0.5) * curvaS((x0 - 8) / 2) * (az < 4.5 ? 1 - az / 4.5 : 0);
  o[0] = x; o[1] = y; o[2] = z * (1 - 0.34 * p.red * wr);
  return o;
}
const tmp = [0, 0, 0, 0, 0];
const movida = (pts, lado, p) => pts.map(([x, y]) => { tmp[3] = y; tmp[4] = x; mover(x, y, 0, lado, p, tmp); return [tmp[0], tmp[1]]; });

/** Contorno de la lengua: dorso y cara de abajo, `n` puntos cada uno, de la raíz a la punta. */
export function lengua(p, n = 6) {
  const D = [], A = [];
  for (let i = 0; i < 8; i++) D.push([p.len[i * 2], p.len[i * 2 + 1]]);
  for (let i = 0; i < 5; i++) A.push([LENGUA_BASE[i * 2], LENGUA_BASE[i * 2 + 1] - p.man * 0.35 * (i / 4)]);
  const t = D[7], q = D[6], dx = t[0] - q[0], dy = t[1] - q[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
  A.push([mezcla(q[0], 7.5, 0.55) + nx * 0.7, Math.min(q[1] - 1.05, mezcla(q[1], -2.3 - p.man * 0.4, 0.5))]);
  A.push([mezcla(q[0], t[0], 0.45) + nx * 0.62, mezcla(q[1], t[1], 0.45) + ny * 0.72]);
  A.push([t[0] + (dx / l) * 0.16 + nx * 0.2, t[1] + (dy / l) * 0.16 + ny * 0.24]);
  return [curva(D, n), curva(A, n)];
}
/** Línea media del velo según lo bajado que esté. */
export const velo = (v) => VELO.alto.map((a, i) => [mezcla(a[0], VELO.bajo[i][0], v), mezcla(a[1], VELO.bajo[i][1], v)]);

const yEn = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return mezcla(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / Math.max(1e-4, pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
};
const PAL = curva(PALADAR, 5);
/** Camino del aire por la boca y por la nariz: puntos [x, y, medio hueco]. */
export function caminos(p, dorso) {
  const V = velo(p.vel), suelta = [];
  const garganta = [[0.2, -12.2, 0.8], [0.2, -9.6, 0.8], [0.25, GLOTIS, 0.35], [0.2, -5.6, 0.7]];
  const oral = garganta.slice();
  const xf = yEn(dorso.map(([x, y]) => [y, x]).slice(0, 14), -2.2);
  oral.push([(xf - 1.0) / 2, -2.4, Math.max(0.1, (xf + 1) / 2)]);
  oral.push([Math.min(1.2, (dorso[12][0] - 0.95) / 2), Math.min(1.2, dorso[12][1] + 0.6), 0.5]);
  let ult = -9;
  for (const x of [2.2, 3.2, 4.5, 5.8, 7, 8, 8.8]) {
    const techo = x < 3.5 ? yEn(V.map(([a, b]) => [a, b - 0.4]).reverse(), x) : x > 8.9 ? 0.4 : yEn(PAL, x);
    const i = dorso.findIndex((d) => d[0] >= x), suelo = i < 0 ? Math.max(-3.2, dorso[dorso.length - 1][1] - 0.6) : dorso[i][1];
    const hueco = Math.max(0.02, (techo - suelo) / 2), y = techo - hueco;
    ult = y;
    oral.push([x, y, hueco * 0.85]);
  }
  tmp[3] = -0.2; tmp[4] = 10.4;
  mover(10.4, -0.2, 0, -1, p, tmp);
  const bajo = tmp[1] + 0.2, alto = p.ls * 0.95, medio = (bajo + alto) / 2, h = Math.max(0.03, (alto - bajo) / 2);
  oral.push([9.6, mezcla(ult, medio, 0.7), Math.max(0.05, h * 0.8)], [10.6 + p.ade * 0.9, medio, h], [12.6, medio - 0.05, h + 0.35], [15, medio + 0.25, h + 0.95], [18.5, medio + 1.0, h + 1.9]);
  const nasal = garganta.concat([[0.1, -2.2, 0.8], [0.1, 1.2, 0.6], [0.35, 3.5, 0.55], [1.6, 5.1, 0.6], [4.2, 5.6, 0.95], [7, 5.5, 0.95], [9.3, 4.35, 0.5], [10.6, 3.0, 0.22], [11.05, 2.1, 0.2], [12.0, 0.6, 0.5], [13.6, -1.2, 0.9], [16, -2.6, 1.6]]);
  return { oral, nasal, suelta };
}

/** Dibujo 2D de una postura (alternativa sin WebGL): trazos SVG listos. */
export function dibujo(sonido, siguiente) {
  const p = posturaVacia(), par = { notas: [{ s: sonido, ini: 0, fin: 1 }, ...(siguiente ? [{ s: siguiente, ini: 2, fin: 3 }] : [])], dura: 3 };
  posturaEn(par, 0.4, p);
  const d = (pts, fin = "") => "M" + pts.map(([x, y]) => `${x.toFixed(2)} ${(-y).toFixed(2)}`).join("L") + fin;
  const [dor, aba] = lengua(p, 5), V = curva(velo(p.vel), 4);
  const arriba = curva(CARA_SUP, 6), fuera = arriba.filter(([, y], i) => i > 0 && y >= 2.5), labio = arriba.filter(([, y]) => y < 2.5);
  const lado = (s) => V.map(([x, y], i) => { const a = V[Math.max(0, i - 1)], b = V[Math.min(V.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = 0.42 - 0.2 * (i / V.length); return [x - ((b[1] - a[1]) / l) * g * s, y + ((b[0] - a[0]) / l) * g * s]; });
  return {
    craneo: d([...fuera.reverse(), ...curva(NUCA, 6), ...curva(FARINGE, 6), ...curva(TECHO_NASAL, 6)], "Z"),
    maxilar: d([...movida(labio, 1, p), ...movida(curva(LABIO_DENTRO, 5).reverse(), 1, p), ...curva(PALADAR, 5).reverse(), ...curva(SUELO_NASAL, 5)], "Z"),
    mandibula: d([...movida(curva(CARA_INF, 6), -1, p), ...movida(curva(SUELO_BOCA, 5), -1, p), ...movida(curva(LABIO_INF_DENTRO, 5), -1, p)], "Z"),
    lengua: d([...dor, ...aba.reverse()], "Z"),
    velo: d([...lado(1), ...lado(-1).reverse()], "Z"),
    dienteSup: d(curva(INCISIVO_SUP, 3), "Z"),
    dienteInf: d(movida(curva(INCISIVO_INF, 3), -1, p), "Z"),
    toca: FONEMAS[sonido].toca,
  };
}
