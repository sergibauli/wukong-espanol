// v34 · Piezas de papel recortado: el juego con el que se componen los dioramas de las unidades (composiciones.js).
// Cada pieza es una función que devuelve figuras, de atrás adelante. Lienzo: x de -50 a 50, y de -100 (arriba) a 0 (el suelo).
//   P(ruta, color) recorte · L(ruta, color, grosor) tira de papel · T(texto, x, y, cuerpo, color) letras recortadas · {s:0} sin sombra
// Para añadir una pieza: una entrada en PIEZAS. No importa React ni toca el DOM.

export const COLOR = {
  rojo: "#b01528", granate: "#780b20", oro: "#f4b63a", ocre: "#c07818", marfil: "#fdf1d6", papel: "#ecd09a", tinta: "#1d1740", negro: "#1c1626",
  madera: "#9c4a22", madera2: "#5a2414", jade: "#158257", jade2: "#0a4f3c", hoja: "#62a047", azul: "#2668ad", azul2: "#173c7c", cielo: "#8fc3cc",
  rosa: "#e8808a", lila: "#7f4fb4", naranja: "#e56f28", piel: "#ffdcb5", piel2: "#e9ab7a", gris: "#93a0b4", gris2: "#57647c", cana: "#dfe4ee", bronce: "#a8692c", bronce2: "#6e3d17", porcelana: "#eef4f4",
};

export const P = (d, c, o) => ({ d, c, ...o });
export const L = (d, c, w = 3, o) => ({ d, c, w, ...o });
export const T = (t, x, y, k, c, o) => ({ t: String(t), x, y, k, c, ...o });
const n1 = (v) => Math.round(v * 10) / 10;
const bola = (x, y, r, k = r) => `M${x - r} ${y}a${r} ${k} 0 1 0 ${r * 2} 0a${r} ${k} 0 1 0 ${-r * 2} 0Z`;
const caja = (x, y, w, h, r = 3) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
export const C = (x, y, r, c, o) => P(bola(x, y, r, o?.k), c, o);
export const R = (x, y, w, h, r, c, o) => P(caja(x, y, w, h, r), c, o);
const pol = (cx, cy, r, g) => [n1(cx + r * Math.cos((g * Math.PI) / 180)), n1(cy + r * Math.sin((g * Math.PI) / 180))].join(" ");
const estrella = (cx, cy, r, q = 0.45, n = 5, g = -90) => Array.from({ length: n * 2 }, (_, i) => `${i ? "L" : "M"}${pol(cx, cy, i % 2 ? r * q : r, g + (i * 180) / n)}`).join("") + "Z";
const rueda = (cx, cy, r, n, q = 0.8) => Array.from({ length: n * 4 }, (_, i) => `${i ? "L" : "M"}${pol(cx, cy, i % 4 < 2 ? r : r * q, (i * 90) / n)}`).join("") + "Z";
const sector = (cx, cy, r, a, b) => `M${cx} ${cy}L${pol(cx, cy, r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pol(cx, cy, r, b)}Z`;
const corazon = (x, y, s) => `M${x} ${y + s * 0.9}C${x - s * 1.6} ${y - s * 0.1} ${x - s * 0.9} ${y - s * 1.1} ${x} ${y - s * 0.4}C${x + s * 0.9} ${y - s * 1.1} ${x + s * 1.6} ${y - s * 0.1} ${x} ${y + s * 0.9}Z`;
export const plano = { s: 0 };
// alto del borde de arriba de una bandera ondeando, en cada x
const ondea = (x) => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const t = (a + b) / 2, u = 1 - t; -34 * u ** 3 - 42 * u * u * t + 12 * u * t * t + 44 * t ** 3 < x ? (a = t) : (b = t); } const u = 1 - a; return -94 * u ** 3 - 312 * u * u * a - 246 * u * a * a - 94 * a ** 3; };
export const mueve = (lista, x, y, k = 1, g = 0) => ({ grupo: lista, x, y, k, g });
const hojita = (x, y, l, g, c) => mueve([P(`M0 0Q${l * 0.35} ${-l * 0.42} ${l} 0Q${l * 0.35} ${l * 0.42} 0 0Z`, c)], x, y, 1, g);

// ---------- Personas ----------
const cara = (y = -74, gesto = "feliz") => [
  C(-5.6, y, 1.7, "negro", plano), C(5.6, y, 1.7, "negro", plano), C(-9.4, y + 5, 2.7, "rosa", plano), C(9.4, y + 5, 2.7, "rosa", plano),
  L(gesto === "triste" ? `M-3.6 ${y + 8.4}q3.6-3.6 7.2 0` : gesto === "habla" ? bola(0, y + 7, 2) : `M-3.8 ${y + 5.6}q3.8 4.4 7.6 0`, "granate", 1.5, plano),
];
const PELO = {
  corto: () => [P("M-16-74C-20-98 20-98 16-74C13-83 6-86-2-85C-9-84-14-82-16-74Z", "negro")],
  largo: () => [P("M-15-77C-19-98 19-98 15-77C9-87-6-87-15-77Z", "madera2")],
  mono: () => [C(0, -96, 7.5, "negro"), P("M-15.5-75C-20-97 20-97 15.5-75C10-88-10-88-15.5-75Z", "negro")],
  coleta: () => [P("M-15-77C-19-97 19-97 15-77C6-88-6-86-15-77Z", "ocre")],
};
const DETRAS = { largo: [P("M-17-78C-22-100 22-100 17-78C20-62 20-54 17-47H-17C-20-54-20-62-17-78Z", "madera2")], coleta: [P("M10-88C28-92 30-70 22-58C22-70 18-78 10-80Z", "ocre")] };
/** Una persona de papel: { ropa, pelo, brazo: baja|saluda|ofrece|abre, gesto, tono } */
export const persona = ({ ropa = "rojo", cuello = "marfil", pelo = "corto", brazo = "baja", gesto, tono = "piel" } = {}) => [
  ...(DETRAS[pelo] || []),
  L("M-16-52Q-28-40-24-24", ropa, 9.5), C(-24, -21, 5, tono),
  P("M-12-61Q-20-59-22-42L-27-2Q0 5 27-2L22-42Q20-59 12-61Z", ropa),
  P("M-9-62L0-46L9-62Z", cuello, plano), L("M-24-14Q0-8 24-14", cuello, 2.6, { ...plano, a: 0.7 }),
  R(-5, -66, 10, 9, 3, tono, plano), C(0, -76, 15.5, tono), ...cara(-74, gesto), ...PELO[pelo](),
  ...(brazo === "saluda" ? [L("M16-52Q32-54 35-78", ropa, 9.5), C(36, -83, 5.6, tono)] : brazo === "ofrece" ? [L("M15-50Q26-38 40-42", ropa, 9.5), C(43, -43, 5.2, tono)] : brazo === "abre" ? [L("M16-54L42-62", ropa, 9.5), C(46, -63, 5.2, tono)] : [L("M16-52Q28-40 24-24", ropa, 9.5), C(24, -21, 5, tono)]),
];

const casita = (c = "marfil", t = "rojo", puerta = "madera2") => [
  R(-36, -52, 72, 52, 2, c), R(18, -88, 11, 22, 1, "madera"), P("M-46-48L0-90L46-48Z", t), L("M-46-48L0-90L46-48", "oro", 3, plano),
  P("M-9 0V-24Q0-36 9-24V0Z", puerta), C(5, -13, 1.6, "oro", plano),
  ...[-26, 15].flatMap((x) => [R(x - 1, -38, 13, 15, 1.5, "oro"), L(`M${x + 5.5}-38v15M${x - 1}-30.5h13`, "madera2", 1.6, plano)]),
];
const billete = () => [R(-30, -30, 60, 30, 3, "jade"), R(-25, -25, 50, 20, 2, "hoja", plano), C(0, -15, 8, "marfil"), T("€", 0, -10, 13, "jade2", plano)];
const moneda = (x, y, r, t = "€") => [C(x, y, r, "ocre"), C(x, y - 1, r * 0.82, "oro", plano), T(t, x, y + r * 0.36, r * 1.15, "madera2", plano)];
const nube = (x, y, k, c) => P(`M${x - 34 * k} ${y}a${13 * k} ${13 * k} 0 0 1 ${2 * k}-${25 * k}a${18 * k} ${18 * k} 0 0 1 ${32 * k}-${9 * k}a${15 * k} ${15 * k} 0 0 1 ${25 * k} ${12 * k}a${11.5 * k} ${11.5 * k} 0 0 1 ${2 * k} ${22 * k}Z`, c);
const cepillo = (c) => [P("M-4 0h8l1-52h-10Z", c), R(-6, -60, 12, 9, 2, "ocre"), P("M-6-59C-9-74-2-80 1-92C8-80 9-70 6-59Z", "tinta")];
const flor = (x, y, r, c, q = "oro") => [...[0, 72, 144, 216, 288].map((g) => { const [a, b] = pol(x, y, r * 0.62, g - 90).split(" ").map(Number); return C(a, b, r * 0.46, c); }), C(x, y, r * 0.32, q)];
const lazo = (x, y, k, c) => P(`M${x} ${y}C${x - 22 * k} ${y - 22 * k} ${x - 26 * k} ${y + 8 * k} ${x} ${y}C${x + 22 * k} ${y - 22 * k} ${x + 26 * k} ${y + 8 * k} ${x} ${y}Z`, c);
const ancho = (t, k) => Math.max(26, [...t].reduce((s, l) => s + (/[mwMWÑ]/.test(l) ? 0.86 : /[iljt.,¡!'’1 ]/.test(l) ? 0.36 : /[A-ZÁÉÍÓÚ]/.test(l) ? 0.7 : 0.56), 0) * k);

export const PIEZAS = {
  // ---------- Letras ----------
  /** Palabra recortada en papel, una letra algo girada tras otra */
  palabra: (t, c = "rojo") => [{ palabra: t, c }],
  globo: (t = "", c = "marfil", lado = 1) => {
    const w = t ? ancho(t, 25) + 26 : 62, x = -w / 2;
    return [P(`M${x + 14}-74h${w - 28}q14 0 14 14v18q0 14-14 14${lado > 0 ? `H${x + 38}L${x + 16}-6L${x + 20}-28h-6` : `H${-x - 20}L${-x - 16}-6L${-x - 38}-28H${x + 14}`}q-14 0-14-14v-18q0-14 14-14Z`, c), t ? T(t, 0, -42, 25, c === "marfil" ? "granate" : "marfil", plano) : { grupo: [-14, 0, 14].map((a) => C(a, -51, 4.6, c === "marfil" ? "granate" : "marfil", plano)), x: 0, y: 0, k: 1, g: 0 }];
  },
  bloque: (t, c = "azul") => [R(-44, -88, 88, 88, 10, c), R(-36, -80, 72, 72, 6, "marfil"), T(t, 0, -26, t.length > 1 ? Math.min(44, 122 / t.length) : 62, c)],
  // ---------- Cielo ----------
  sol: () => [P(estrella(0, -50, 49, 0.7, 16), "naranja"), C(0, -50, 32, "ocre"), C(0, -50, 28, "oro"), L(bola(0, -50, 18), "ocre", 2.4, plano), P(estrella(0, -50, 13, 0.5, 8), "ocre", plano)],
  luna: () => [P("M12-94A44 44 0 1 0 38-26A36 36 0 0 1 12-94Z", "oro"), P(estrella(26, -70, 9), "marfil"), P(estrella(38, -44, 5), "marfil")],
  lluvia: () => [...[-24, -8, 8, 24].map((x, i) => P(`M${x} ${-30 + (i % 2) * 8}c-6 10-5 16 0 16s6-6 0-16Z`, "azul")), nube(3, -40, 1.25, "gris"), nube(10, -34, 0.95, "marfil")],
  copo: () => [0, 60, 120].map((g) => mueve([L("M0-40V40M-10-32L0-22L10-32M-10 32L0 22L10 32", "marfil", 6)], 0, -50, 1, g)),
  rayo: () => [P("M10-100L-28-42H-4L-14 0L30-60H6L20-100Z", "oro")],
  estrella: (c = "oro") => [P(estrella(0, -48, 48), c), P(estrella(0, -48, 27), "marfil", { ...plano, a: 0.5 })],
  fugaz: () => [P("M-50-6C-34-34-6-54 14-62L22-48C-2-40-30-24-50-6Z", "naranja"), P("M-40-26C-24-48 0-62 14-68L18-58C-2-52-22-42-40-26Z", "oro"), mueve([P(estrella(0, 0, 30), "oro"), P(estrella(0, 0, 16), "marfil", plano)], 22, -66, 1, 14)],
  arcoiris: () => ["rojo", "naranja", "oro", "jade", "azul", "lila"].map((c, i) => L(`M${-44 + i * 6.4} 0V-6A${44 - i * 6.4} ${44 - i * 6.4} 0 0 1 ${44 - i * 6.4}-6V0`, c, 7)),
  pajaro: (c = "azul") => [P("M-46-60L-22-52C-10-74 18-70 26-54L44-48L27-42C20-24-8-20-22-40Z", c), P("M-14-52C-10-84 10-92 18-92C14-74 10-58 2-48Z", "azul2"), C(16, -54, 2.6, "marfil", plano)],
  // ---------- Regalos, tarjetas, papeles ----------
  regalo: (c = "rojo") => [R(-36, -58, 72, 58, 4, c), R(-42, -72, 84, 18, 4, c), R(-8, -72, 16, 72, 0, "oro"), lazo(0, -72, 1.25, "oro"), C(0, -73, 6, "ocre")],
  corazon: (c = "rojo") => [P(corazon(0, -46, 48), c), P("M-30-64Q-26-78-14-76", "marfil", { w: 6, ...plano, a: 0.7 })],
  tarjeta: (t = "Ana") => [R(-50, -70, 100, 66, 8, "marfil"), P("M-50-52V-62Q-50-70-42-70H42Q50-70 50-62V-52Z", "azul"), R(-42, -45, 32, 34, 4, "cielo"), C(-26, -33, 7.5, "piel2", plano), P("M-39-11Q-38-24-26-24T-13-11Z", "rojo", plano), T(t, 21, -26, 20, "granate", plano), L("M0-16H42", "gris", 4, plano), R(-10, -78, 20, 12, 3, "gris2")],
  sobre: () => [R(-48, -68, 96, 64, 5, "papel"), P("M-46-66H46L4-32Q0-28-4-32Z", "marfil"), L("M-46-7L-14-37M46-7L14-37", "ocre", 2, plano), C(0, -30, 10, "rojo"), P(corazon(0, -30, 4.4), "marfil", plano)],
  carta: () => [R(-34, -94, 68, 90, 3, "marfil"), ...[-78, -66, -54, -42].map((y, i) => L(`M-24 ${y}H${i === 3 ? 6 : 24}`, "gris", 4, plano)), L("M-22-20c8-12 12 8 20-2s6 5 12 0", "azul2", 3, plano)],
  cv: () => [R(-37, -98, 74, 96, 4, "marfil"), R(-29, -90, 26, 30, 3, "cielo"), C(-16, -79, 6, "piel2", plano), P("M-27-60Q-26-71-16-71T-5-60Z", "azul2", plano), T("CV", 17, -72, 23, "granate", plano), ...[-48, -37, -26, -15].map((y) => L(`M-27 ${y}H27`, "gris", 4, plano))],
  pergamino: (t = "") => [R(-38, -90, 76, 80, 2, "papel"), R(-46, -98, 92, 14, 7, "madera"), R(-46, -16, 92, 14, 7, "madera"), ...(t ? [T(t, 0, -46, Math.min(30, 150 / t.length), "granate", plano)] : [-72, -60, -48, -36].map((y) => L(`M-27 ${y}H27`, "ocre", 3, plano)))],
  diploma: (t = "DELE") => [R(-50, -80, 100, 70, 4, "marfil"), { d: caja(-43, -73, 86, 56, 2), c: "oro", w: 2.6, s: 0 }, T(t, 0, -42, 27, "granate", plano), L("M-26-32H12", "gris", 4, plano), P("M22-22L18 4L28-3L38 4L34-22Z", "rojo"), P(rueda(28, -24, 13, 9, 0.84), "oro"), C(28, -24, 7, "rojo", plano)],
  periodico: () => [R(-40, -92, 86, 88, 3, "papel"), R(-48, -96, 84, 92, 3, "marfil"), T("NOTICIAS", -6, -78, 16, "negro", plano), R(-40, -70, 36, 28, 2, "cielo", plano), P("M-40-42V-50L-28-62L-18-50L-12-55L-4-46V-42Z", "jade", plano), ...[-66, -57, -48].map((y) => L(`M4 ${y}H28`, "gris2", 3.4, plano)), ...[-33, -24, -15].map((y) => L(`M-40 ${y}H28`, "gris", 3.4, plano))],
  cartel: (t, u = "") => [L("M-26-98V-66M26-98V-66", "madera2", 3), R(-50, -70, 100, u ? 58 : 44, 6, "madera"), R(-44, -64, 88, u ? 46 : 32, 4, "marfil"), T(t, 0, u ? -43 : -41, Math.min(27, 126 / t.length), "granate", plano), ...(u ? [T(u, 0, -23, Math.min(20, 126 / u.length), "azul2", plano)] : [])],
  // ---------- Números y tiempo ----------
  abaco: () => [R(-48, -90, 96, 86, 6, "madera2"), R(-40, -82, 80, 70, 2, "papel"), ...[-70, -54, -38, -22].flatMap((y, i) => [L(`M-40 ${y}H40`, "madera", 3, plano), ...[0, 1, 2, 3, 4].map((k) => C((k < 5 - i ? -34 : 2) + k * 8.4, y, 6.6, ["rojo", "oro", "jade", "azul"][i], { k: 7.4 }))])],
  calendario: (t = "12", c = "rojo", marca) => [R(-42, -84, 84, 82, 7, "marfil"), P("M-42-60V-77Q-42-84-35-84H35Q42-84 42-77V-60Z", c), L("M-22-94V-76M22-94V-76", "gris2", 6), ...(marca ? [L("M-20-32L-5-17L24-46", "jade", 11)] : [T(t, 0, -18, t.length > 2 ? 32 : 44, "negro", plano)])],
  semana: () => [L("M-52-88Q0-70 52-88", "madera2", 3), ...["L", "M", "X", "J", "V", "S", "D"].map((d, i) => { const x = -45 + i * 15, y = -84 + 9 * (1 - ((i - 3) / 3) ** 2); return mueve([R(-7, 0, 14, 36 + (i % 2) * 14, 2, i > 4 ? "rojo" : ["oro", "jade", "azul", "naranja", "lila"][i]), T(d, 0, 23 + (i % 2) * 6, 13, "marfil", plano)], x, y); })],
  reloj: (h = 10, m = 10, c = "rojo") => { const a = (h % 12) * 30 + m / 2 - 90, b = m * 6 - 90; return [C(0, -50, 48, c), C(0, -50, 39, "marfil"), ...Array.from({ length: 12 }, (_, i) => L(`M${pol(0, -50, 35, i * 30)}L${pol(0, -50, i % 3 ? 32 : 28, i * 30)}`, "negro", i % 3 ? 2 : 3.6, plano)), L(`M0-50L${pol(0, -50, 18, a)}`, "negro", 5.5), L(`M0-50L${pol(0, -50, 27, b)}`, "negro", 4), C(0, -50, 4.4, "oro")]; },
  despertador: () => [L("M-22-8L-32 0M22-8L32 0", "madera2", 7), P("M-46-72A20 20 0 0 1-14-92ZM46-72A20 20 0 0 0 14-92Z", "oro"), L("M0-88V-97M-7-97H7", "madera2", 5), C(0, -44, 40, "azul"), C(0, -44, 31, "marfil"), ...[0, 90, 180, 270].map((g) => L(`M${pol(0, -44, 27, g)}L${pol(0, -44, 23, g)}`, "negro", 3.4, plano)), L("M0-44V-62M0-44L-13-36", "negro", 4.6), C(0, -44, 3.8, "rojo")],
  arena: () => [P("M-28-90C-28-62-6-58-6-50C-6-42-28-38-28-10H28C28-38 6-42 6-50C6-58 28-62 28-90Z", "cielo"), P("M-23-74C-18-62-5-58 0-50C5-58 18-62 23-74Z", "oro", plano), P("M-24-10C-22-26-8-30 0-34C8-30 22-26 24-10Z", "oro", plano), L("M0-50V-30", "oro", 2.4, plano), R(-36, -100, 72, 12, 4, "madera"), R(-36, -12, 72, 12, 4, "madera")],
  podio: () => [R(-48, -34, 32, 34, 2, "azul"), R(16, -24, 32, 24, 2, "naranja"), R(-17, -50, 34, 50, 2, "rojo"), T("1", 0, -18, 30, "oro", plano), T("2", -32, -8, 23, "marfil", plano), T("3", 32, -4, 20, "marfil", plano), mueve(PIEZAS.trofeo(), 0, -50, 0.46), C(-32, -45, 10, "cana"), P(estrella(-32, -45, 6), "azul", plano), C(32, -35, 10, "bronce"), P(estrella(32, -35, 6), "granate", plano)],
  trofeo: () => [L("M-26-84C-50-84-44-52-20-52M26-84C50-84 44-52 20-52", "ocre", 7), P("M-28-94H28C28-62 18-46 0-44C-18-46-28-62-28-94Z", "oro"), P(estrella(0, -72, 13), "marfil"), P("M-6-46H6L9-20H-9Z", "ocre"), R(-24, -20, 48, 20, 4, "madera2")],
  medalla: () => [P("M-24-100H-6L10-52H-6ZM24-100H6L-10-52H6Z", "azul"), P(rueda(0, -30, 30, 14, 0.9), "ocre"), C(0, -30, 23, "oro"), P(estrella(0, -30, 14), "marfil", plano)],
  // ---------- Mundo y viajes ----------
  mundo: () => [L("M26-92A46 46 0 0 1 10-10", "ocre", 6), R(-26, -8, 52, 8, 4, "madera2"), L("M4-12V-4", "ocre", 7), C(-3, -54, 38, "azul"), P("M-34-70C-26-86-8-88-4-82C-2-74-14-72-14-64C-10-58-18-46-26-52C-30-58-36-62-34-70ZM2-62C10-68 28-66 32-58C32-44 22-28 12-26C6-34 10-42 4-46C-2-50-4-58 2-62ZM6-86C14-88 22-82 24-78L12-76Z", "hoja")],
  avion: () => [mueve([P("M-46-4L-36 4H38C50 4 50-10 38-12H-28L-40-28H-48Z", "marfil"), P("M-2-4L-22 24H-10L18-4Z", "rojo"), P("M4-12L-8-30H2L20-12Z", "azul"), P("M-40-28H-48L-46-4L-36-12H-28Z", "rojo"), ...[-14, -4, 6, 16].map((x) => C(x, -5, 2.4, "azul2", plano)), P("M30-12h8Q43-10 44-5H31Z", "azul2", plano)], 0, -46, 1, -12)],
  pin: (c = "rojo") => [C(0, 0, 15, "negro", { ...plano, k: 4, a: 0.35 }), P("M0 0C-10-24-32-40-32-66A32 32 0 0 1 32-66C32-40 10-24 0 0Z", c), C(0, -66, 13, "marfil")],
  mapa: () => [P("M-50-66L-18-76V-10L-50 0Z", "papel"), P("M-18-76L16-66V0L-18-10Z", "marfil"), P("M16-66L50-76V-10L16 0Z", "papel"), P("M-50-34C-36-44-28-22-18-30V-10L-50 0Z", "hoja", plano), P("M16-30C28-40 38-26 50-36V-10L16 0Z", "cielo", plano), L("M-38-22C-20-60 0-14 12-38S30-54 36-52", "rojo", 4, { ...plano, g: [7, 5] }), mueve([P("M0 0C-10-24-32-40-32-66A32 32 0 0 1 32-66C32-40 10-24 0 0Z", "rojo"), C(0, -66, 13, "marfil", plano)], 36, -50, 0.42)],
  brujula: () => [C(0, -48, 46, "ocre"), C(0, -48, 37, "marfil"), ...["N", "E", "S", "O"].map((t, i) => { const [x, y] = pol(0, -48, 28, i * 90 - 90).split(" ").map(Number); return T(t, x, y + 4.6, 13, "negro", plano); }), mueve([P("M0-23L7 0H-7Z", "rojo"), P("M0 23L7 0H-7Z", "azul2"), C(0, 0, 3.4, "oro")], 0, -48, 1, 32)],
  maleta: (c = "naranja") => [L("M-14-76V-94H14V-76", "gris2", 6), R(-36, -78, 72, 74, 9, c), L("M-18-76V-6M18-76V-6", "marfil", 4, plano), C(-24, 0, 5, "negro"), C(24, 0, 5, "negro"), mueve([P(estrella(0, 0, 11), "oro")], -2, -52, 1, 10), C(6, -26, 9, "azul"), R(-14, -84, 28, 9, 3, "madera2")],
  palmera: () => [P("M-8 0C-10-30-2-54 6-68L14-64C8-48 4-26 8 0Z", "madera"), ...[-170, -140, -100, -52, -20, 10].map((g, i) => mueve([P("M0 0Q20-18 46 4Q22-4 0 0Z", i % 2 ? "jade2" : "jade")], 10, -68, 1, g + (i > 3 ? 8 : 0))), C(4, -64, 6, "madera2"), C(15, -62, 6, "madera2")],
  tren: () => [P("M-50-8V-66Q-50-74-42-74H12C36-74 50-44 50-24V-8Z", "marfil"), P("M-50-30H49.6Q50-26 50-8H-50Z", "rojo"), ...[-42, -24, -6].map((x) => R(x, -62, 14, 20, 3, "azul2")), P("M14-62C28-60 36-50 40-42H14Z", "azul2"), L("M-50-22H50", "oro", 3, plano), ...[-34, -16, 14, 32].map((x) => C(x, -5, 7, "negro")), C(43, -20, 3.4, "oro", plano)],
  autobus: (c = "oro") => [R(-50, -76, 100, 68, 9, c), R(-44, -68, 88, 26, 4, "azul2"), L("M-22-68V-42M0-68V-42M22-68V-42", c, 4, plano), L("M-50-32H50", "marfil", 5, plano), R(27, -66, 15, 56, 2, "cielo"), C(-28, -8, 11, "negro"), C(-28, -8, 4.6, "gris", plano), C(14, -8, 11, "negro"), C(14, -8, 4.6, "gris", plano), C(-45, -20, 3.4, "rojo", plano)],
  bici: (c = "rojo") => [{ d: bola(-28, -22, 20), c: "negro", w: 5 }, { d: bola(28, -22, 20), c: "negro", w: 5 }, L("M-28-22L-10-52H18L0-22H-28M0-22L-14-60M28-22L14-66L26-70", c, 5.4), L("M-24-62H-6", "madera2", 7), C(0, -22, 5, "oro")],
  barco: () => [R(-34, -58, 22, 16, 1, "rojo"), R(-11, -58, 22, 16, 1, "oro"), R(-34, -42, 22, 16, 1, "jade"), R(-11, -42, 22, 16, 1, "azul"), R(-23, -74, 22, 16, 1, "naranja"), ...[-28, -23, -18, -5, 0, 5].map((x) => L(`M${x}-55v10M${x}-39v10`, "marfil", 1.4, { ...plano, a: 0.6 })), R(16, -68, 24, 42, 3, "marfil"), R(20, -62, 16, 8, 1.5, "azul2", plano), R(23, -84, 9, 16, 1, "rojo"), P("M-50-28H50C46-10 38-4 30-4H-34C-44-6-48-18-50-28Z", "granate"), L("M-46-18H45", "marfil", 3, plano), P("M-54 4q9-14 18 0t18 0t18 0t18 0t18 0t18 0V8H-54Z", "azul")],
  torre: () => [P("M-9-54H9L14 0H-14Z", "marfil"), L("M-11-30H11M-12-14H12", "rojo", 5, plano), P("M-26-78H26L18-54H-18Z", "azul2"), P("M-22-74H22L17-60H-17Z", "cielo", plano), P("M-28-78L-14-88H14L28-78Z", "rojo"), L("M0-88V-100", "negro", 3), C(0, -99, 3.4, "oro")],
  cohete: () => [P("M-12-18C-16-6-6-2 0 4C6-2 16-6 12-18Z", "naranja"), P("M-6-18C-8-10-3-6 0-2C3-6 8-10 6-18Z", "oro", plano), P("M-18-46L-34-18L-16-22ZM18-46L34-18L16-22Z", "azul2"), P("M0-100C24-78 24-40 14-18H-14C-24-40-24-78 0-100Z", "marfil"), P("M0-100C12-89 18-78 20-68H-20C-18-78-12-89 0-100Z", "rojo"), C(0, -52, 11, "azul2"), C(0, -52, 7, "cielo", plano)],
  poste: (a = "", b = "") => [R(-4, -100, 8, 100, 2, "madera2"), P("M-40-92H30L46-77L30-62H-40Z", "rojo"), P("M40-54H-30L-46-39L-30-24H40Z", "azul"), ...(a ? [T(a, 0, -70, Math.min(23, 92 / a.length), "marfil", plano), T(b, 2, -32, Math.min(23, 92 / b.length), "marfil", plano)] : [L("M-24-77H22M12-85L23-77L12-69M24-39H-22M-12-47L-23-39L-12-31", "marfil", 4.5, plano)])],
  senal: (t) => [R(-4, -60, 8, 60, 2, "madera2"), P("M-50-94H28L50-73L28-52H-50Z", "jade"), T(t, -7, -65, Math.min(28, 118 / t.length), "marfil", plano)],
  // Proporciones reales: España, 1-2-1 con el escudo a un tercio; China, la estrella grande y las cuatro pequeñas apuntándola
  bandera: (cual = "es") => {
    const tela = "M-34-94C-14-104 4-82 44-94V-44C4-32-14-54-34-44Z", sube = (x) => ondea(x) - 0.4;
    const palo = [L("M-36 0V-98", "madera2", 5), C(-36, -99, 5, "oro")];
    if (cual === "meta") return [...palo, P(tela, "marfil"), ...Array.from({ length: 8 }, (_, i) => R(-32 + (i % 4) * 19 + (i > 3 ? 9.5 : 0), i > 3 ? -65 : -89, 9.5, 14, 0, "negro", plano))];
    if (cual === "cn") {
      const [gx, gy] = [-20.5, sube(-20.5) + 13];
      return [...palo, P(tela, "rojo"), P(estrella(gx, gy, 8.4, 0.382), "#ffd21f", plano), ...[[10, 2], [12, 4], [12, 7], [10, 9]].map(([u, v]) => {
        const x = -34 + u * 2.6, y = sube(x) + 1 + v * 2.5;
        return P(estrella(x, y, 3.1, 0.382, 5, (Math.atan2(gy - y, gx - x) * 180) / Math.PI), "#ffd21f", plano);
      })];
    }
    const y = sube(-10) + 25;
    return [...palo, P(tela, "#c60b1e"), P("M-34-81.5C-14-91.5 4-69.5 44-81.5V-56.5C4-44.5-14-66.5-34-56.5Z", "#ffc400", plano), ...[-18.6, -3.4].flatMap((x) => [R(x, y - 5.5, 2.2, 12, 0.4, "marfil", plano), R(x - 0.7, y + 6, 3.6, 1.8, 0.4, "#c60b1e", plano), R(x - 0.7, y - 7.2, 3.6, 1.8, 0.4, "#c60b1e", plano)]),
      P(`M-15 ${y - 5}h10v7q0 5.4-5 6.4q-5-1-5-6.4Z`, "#c60b1e", plano), R(-10, y - 5, 5, 5.4, 0, "marfil", plano), P(`M-15 ${y + 0.4}h5v8q-5-1-5-6.4Z`, "#ffc400", plano), P(`M-10 ${y + 0.4}h5v1.6q0 5.4-5 6.4Z`, "#c60b1e", plano),
      L(`M-13.4 ${y + 1}v5M-11.4 ${y + 1}v6.6M-8.4 ${y + 1.6}l2.4 4.4M-6 ${y + 1.6}l-2.4 4.4`, "#8a1020", 0.7, plano), P(`M-15.4 ${y - 5.6}q-1.4-4 1-5q1.6-1.4 4.4-1.6q2.8.2 4.4 1.6q2.4 1 1 5Z`, "#c60b1e", plano), L(`M-15.4 ${y - 5.8}h10.8M-15.4 ${y - 7}q-1-3 1.2-3.8M-4.6 ${y - 7}q1-3-1.2-3.8M-10 ${y - 6}v-7.6`, "#e0a020", 1.1, plano)];
  },
  montana: () => [P("M-52 0L-12-84L10-44L22-60L52 0Z", "gris2"), P("M-12-84L-24-59L-14-64L-8-56L0-62Z", "marfil", plano), P("M22-60L14-49L22-52L28-48Z", "marfil", plano)],
  // ---------- Casa ----------
  casa: () => casita(),
  casaAbierta: () => [R(20, -96, 10, 18, 1, "madera"), P("M-50-60L0-98L50-60Z", "rojo"), R(-46, -62, 92, 62, 2, "papel"), R(-42, -58, 40, 26, 1, "cielo"), R(2, -58, 40, 26, 1, "rosa"), R(-42, -28, 40, 25, 1, "oro"), R(2, -28, 40, 25, 1, "hoja"), R(-38, -41, 30, 8, 2, "azul2"), R(-38, -46, 9, 7, 2, "marfil"), R(8, -42, 5, 10, 0, "madera2"), R(29, -42, 5, 10, 0, "madera2"), R(5, -45, 32, 5, 1, "madera"), P("M-38-4V-14Q-38-20-32-20H-12Q-6-20-6-14V-4Z", "rojo"), L("M-22-28V-24", "negro", 1.6, plano), P("M-27-19L-22-25L-17-19Z", "marfil", plano), P("M15-3V-17Q22-25 29-17V-3Z", "madera2"), C(37, -10, 4.4, "jade2")],
  sofa: (c = "rojo") => [P("M-40-52Q-40-60-32-60H32Q40-60 40-52V-20H-40Z", c), R(-50, -40, 17, 34, 7, c), R(33, -40, 17, 34, 7, c), R(-34, -26, 68, 17, 5, "rosa"), L("M0-58V-28", "granate", 2, plano), mueve([R(-9, -9, 18, 18, 4, "oro")], -20, -34, 1, 14), L("M-38-6V0M38-6V0", "madera2", 6)],
  lampara: () => [R(-18, -5, 36, 5, 2, "madera2"), L("M0-4V-66", "madera2", 4), P("M-16-98H16L28-60H-28Z", "oro"), L("M-26-64H26", "ocre", 3, plano)],
  cama: () => [R(-50, -58, 9, 58, 3, "madera2"), R(42, -36, 8, 36, 3, "madera2"), R(-42, -28, 86, 16, 3, "marfil"), R(-40, -40, 26, 15, 6, "cielo"), P("M-16-32H44V-10H-16Z", "azul"), L("M-8-32V-10", "marfil", 4, plano)],
  mesa: () => [L("M-30-34L-36 0M30-34L36 0", "madera2", 7), R(-46, -42, 92, 10, 4, "madera")],
  silla: () => [L("M-16-34L-20 0M20-34V0", "madera2", 6), R(-22, -40, 46, 9, 3, "rojo"), R(-24, -90, 10, 56, 4, "madera")],
  espejo: () => [L("M0-20V0M-16 0H16", "ocre", 7), P(bola(0, -58, 34, 41), "ocre"), P(bola(0, -58, 27, 34), "cielo"), P("M-23-44L8-90L17-86L-20-32ZM-6-26L22-68L25-60L2-24Z", "porcelana", { ...plano, a: 0.65 }), P(estrella(0, -102, 7, 0.5, 6), "oro"), C(-33, -58, 4, "jade"), C(33, -58, 4, "jade")],
  cepillo: () => [mueve([R(-4, -72, 8, 72, 4, "azul"), R(-5, -98, 10, 28, 3, "azul"), ...[-94, -87, -80].map((y) => R(4, y, 10, 5, 1, "marfil"))], 0, -2, 1, 14)],
  llave: () => [mueve([R(-5, -58, 10, 58, 2, "oro"), R(4, -20, 14, 8, 1, "oro"), R(4, -8, 17, 8, 1, "oro"), C(0, -72, 25, "oro"), C(0, -72, 11, "granate", plano)], 8, -6, 1, 24)],
  puertas: () => [R(-48, -84, 42, 84, 3, "madera2"), R(6, -84, 42, 84, 3, "madera2"), P("M-43-79H-11V0H-43Z", "rojo"), P("M11-79H43V0H11Z", "azul"), C(-17, -38, 3, "oro"), C(17, -38, 3, "oro"), T("SÍ", -27, -48, 22, "marfil", plano), T("NO", 27, -48, 20, "marfil", plano), T("si…", 0, -90, 20, "granate")],
  // ---------- Ciudad ----------
  edificio: (c = "naranja") => [R(-30, -96, 60, 96, 2, c), R(-34, -100, 68, 9, 2, "marfil"), ...[-82, -62, -42].flatMap((y) => [-21, -5, 11].map((x) => R(x, y, 10, 12, 1, (x + y) % 3 ? "oro" : "marfil"))), P("M-8 0V-18Q0-27 8-18V0Z", "madera2"), ...[-66, -46].map((y) => L(`M-23 ${y + 2}H23`, "marfil", 2.4, plano))],
  ciudad: () => [R(-50, -52, 24, 52, 1, "lila"), R(28, -62, 22, 62, 1, "azul"), R(-32, -76, 24, 76, 1, "naranja"), P("M-6 0V-60L8-98L22-60V0Z", "marfil"), P("M-10-58L8-100L26-58Z", "rojo"), C(8, -46, 7, "oro"), ...[-68, -56, -44, -32, -20].flatMap((y) => [-27, -18].map((x) => R(x, y, 5, 7, 0, "oro", plano))), ...[-44, -32, -20].map((y) => R(-45, y, 9, 6, 0, "marfil", plano)), ...[-54, -42, -30, -18].map((y) => R(33, y, 12, 6, 0, "marfil", plano)), P("M2 0V-18Q8-26 14-18V0Z", "madera2")],
  farola: () => [R(-10, -6, 20, 6, 2, "negro"), L("M0-4V-66", "negro", 5), P("M-13-88H13L9-64H-9Z", "oro"), P("M-17-86L0-100L17-86Z", "negro"), L("M-9-64H9", "negro", 4)],
  semaforo: () => [L("M0-30V0", "gris2", 7), R(-17, -100, 34, 72, 8, "negro"), C(0, -86, 8.6, "rojo"), C(0, -65, 8.6, "oro"), C(0, -44, 8.6, "jade")],
  banquito: () => [L("M-34-20V0M34-20V0", "negro", 6), R(-46, -26, 92, 8, 2, "madera"), R(-46, -52, 92, 8, 2, "madera"), R(-46, -40, 92, 8, 2, "madera"), L("M-36-52V-20M36-52V-20", "negro", 5)],
  arbol: (c = "jade") => [P("M-6 0C-4-20-6-30-10-40H10C6-30 4-20 6 0Z", "madera2"), C(-20, -52, 21, "jade2"), C(20, -50, 20, "jade2"), C(0, -72, 27, c), C(-10, -78, 4, "rojo"), C(10, -66, 4, "rojo"), C(-22, -54, 4, "rojo"), C(22, -52, 4, "rojo")],
  tienda: () => [R(-44, -58, 88, 58, 2, "marfil"), R(-36, -38, 32, 26, 2, "cielo"), R(8, -40, 26, 40, 2, "madera"), C(29, -20, 2, "oro", plano), C(-26, -20, 6, "rojo"), C(-14, -20, 6, "oro"), R(-46, -86, 92, 20, 3, "granate"), T("TIENDA", 0, -70, 17, "oro", plano), ...[0, 1, 2, 3, 4, 5].map((i) => P(`M${-50 + i * 16.7}-66h16.7v14a8.3 8 0 0 1-16.7 0Z`, i % 2 ? "marfil" : "rojo"))],
  banco: () => [R(-48, -9, 96, 9, 1, "papel"), R(-42, -16, 84, 8, 1, "marfil"), ...[-34, -14, 6, 26].map((x) => R(x, -52, 9, 37, 1, "marfil")), R(-44, -60, 88, 9, 1, "papel"), P("M-50-60L0-94L50-60Z", "oro"), C(0, -72, 9, "marfil"), T("€", 0, -67, 14, "granate", plano)],
  hotel: () => [R(-34, -78, 68, 78, 2, "rosa"), R(-40, -98, 80, 23, 4, "granate"), T("HOTEL", 0, -80, 20, "oro", plano), ...[-68, -48].flatMap((y) => [-26, -6, 14].map((x) => R(x, y, 12, 14, 1, "oro"))), P("M-12 0V-24H12V0Z", "madera2"), P("M-18-22H18L22-13H-22Z", "rojo"), ...[-34, 34].map((x) => C(x, -7, 8, "jade"))],
  universidad: () => [R(-50, -44, 100, 44, 1, "papel"), P("M-24-58H24V0H-24Z", "marfil"), P("M-30-56L0-80L30-56Z", "naranja"), ...[-18, -6, 7].map((x) => R(x, -44, 5, 36, 0, "ocre")), P("M-4-78V-92H4V-78Z", "marfil"), P("M-7-91L0-100L7-91Z", "rojo"), C(0, -65, 5, "azul2", plano), ...[-43, -33, 28, 38].map((x) => R(x, -34, 6, 14, 2, "azul2", plano))],
  kiosco: () => [L("M-40-66V0M40-66V0", "madera2", 6), R(-46, -34, 92, 34, 3, "madera"), ...[[-34, "rojo"], [-22, "naranja"], [-10, "oro"], [4, "hoja"], [16, "jade"], [29, "lila"]].map(([x, c]) => C(x, -38, 8, c)), ...[[-28, "naranja"], [-16, "rojo"], [10, "hoja"], [22, "lila"]].map(([x, c]) => C(x, -48, 7, c)), ...[0, 1, 2, 3, 4, 5].map((i) => P(`M${-51 + i * 17}-90h17v22a8.5 9 0 0 1-17 0Z`, i % 2 ? "marfil" : "jade")), R(-52, -96, 104, 9, 3, "jade2")],
  molino: () => [P("M-18-66H18L26 0H-26Z", "marfil"), P("M-22-64Q0-98 22-64Z", "granate"), P("M-7 0V-18Q0-26 7-18V0Z", "madera2"), R(-4, -46, 8, 10, 2, "azul2", plano), mueve([0, 90, 180, 270].flatMap((g) => [mueve([L("M0 0V-46", "madera2", 3), R(1, -46, 12, 32, 1, "papel"), L("M1-36H13M1-26H13", "madera", 1.4, plano)], 0, 0, 1, g)]), 0, -66, 1, 18), C(0, -66, 5, "oro")],
  aerogenerador: () => [P("M-3-62H3L6 0H-6Z", "marfil"), mueve([0, 120, 240].map((g) => mueve([P("M-3-3C-8-20-3-36 0-42C4-30 5-14 3-3Z", "marfil")], 0, 0, 1, g)), 0, -62, 1, 16), C(0, -62, 5, "rojo")],
  // ---------- Comida ----------
  cuenco: () => [L("M-14-68c-7-7 7-11 0-19M4-72c-7-8 7-12 0-22", "marfil", 5), P("M14-46L42-98l6 3L24-46ZM26-46L52-92l5 4L34-46Z", "madera2"), P("M-38-46C-38-60-26-64-18-60C-12-70 6-70 12-60C22-66 36-58 36-46Z", "oro"), L("M-30-50q6-8 12 0t12 0t12 0t12 0t12 0", "ocre", 2.6, plano), C(-14, -54, 8, "marfil"), C(-14, -54, 3.8, "naranja", plano), P("M8-50l10-10l9 4l-8 10Z", "jade"), R(-18, -6, 36, 6, 2, "granate"), P("M-46-48H46C46-20 26-4 0-4S-46-20-46-48Z", "rojo"), L("M-40-36q8 8 16 0t16 0t16 0t16 0t16 0", "oro", 3.4, plano)],
  pan: () => [P("M-46-14C-52-36-30-46 0-46S52-36 46-14C40-6-40-6-46-14Z", "ocre"), L("M-24-38L-16-24M-4-41L4-26M16-39L24-25", "papel", 5, plano)],
  manzana: (c = "rojo") => [P("M0-64C-20-78-44-62-40-34C-37-10-18 2-6-2Q0-4 6-2C18 2 37-10 40-34C44-62 20-78 0-64Z", c), L("M0-64Q0-78 8-86", "madera2", 5), hojita(4, -76, 26, -14, "jade"), P("M-26-54Q-32-42-28-32", "marfil", { w: 5, ...plano, a: 0.6 })],
  taza: (c = "azul") => [L("M-12-66c-7-7 7-11 0-19M8-66c-7-7 7-11 0-19", "marfil", 5), { d: "M26-48H34C52-48 50-20 26-22", c, w: 7 }, P("M-34-56H32V-26C32-10 22-4 10-4H-12C-26-4-34-10-34-26Z", c), P(bola(-1, -56, 33, 7), "madera2"), L("M-34-36H32", "marfil", 4, plano)],
  cloche: () => [R(-50, -14, 100, 9, 4, "gris2"), P("M-42-16A42 44 0 0 1 42-16Z", "gris"), P("M-32-26Q-28-48-8-54", "marfil", { w: 5, ...plano }), C(0, -63, 6, "oro"), L("M-22-68c-6-7 6-10 0-18M22-68c-6-7 6-10 0-18", "marfil", 4.4)],
  cubiertos: () => [L("M-32-98V-76Q-32-66-24-66T-16-76V-98M-24-98V0", "gris", 5), P("M18-98C34-90 34-62 26-54V0H18Z", "gris")],
  paella: () => [L("M-46-30L-56-34M46-30L56-34", "negro", 8), P(bola(0, -30, 48, 26), "negro"), P(bola(0, -32, 42, 21), "oro"), ...[[-24, -36], [4, -42], [24, -30]].map(([x, y]) => mueve([P("M-10 2C-10-10 8-12 10-2C6-6-2-6-4 4Z", "naranja")], x, y, 1, x)), ...[[-8, -26], [14, -20], [-26, -22]].map(([x, y]) => P(`M${x} ${y}a8 6 0 0 1 14-4q-4 8-14 4Z`, "negro")), ...[[-14, -42], [16, -40], [-2, -33], [30, -38], [-34, -32], [4, -16]].map(([x, y]) => C(x, y, 2.6, "jade", plano)), mueve([P(sector(0, 0, 13, 180, 360), "oro"), P(sector(0, 0, 8, 180, 360), "marfil", plano)], -4, -46, 1, -10)],
  taco: () => [P("M-40-10C-40-54-22-62 4-62S46-46 44-10Z", "ocre"), ...[-30, -16, -2, 12, 26].map((x, i) => C(x, -50 + Math.abs(i - 2) * 5, 9, ["jade", "rojo", "hoja", "rojo", "jade"][i])), P("M-48-8C-46-46-28-52-4-52S38-40 40-8Q0-2-48-8Z", "oro"), ...[[-26, -24], [-6, -34], [16, -22]].map(([x, y]) => C(x, y, 2.4, "ocre", plano))],
  helado: () => [P("M-20-46H20L0 0Z", "ocre"), L("M-12-44L8-18M12-44L-8-18", "madera", 2, plano), C(-11, -56, 16, "rosa"), C(12, -56, 16, "marfil"), C(0, -75, 16, "jade"), C(0, -94, 5, "rojo")],
  cesta: () => [{ d: "M-32-46C-32-104 32-104 32-46", c: "madera2", w: 6 }, C(-24, -48, 13, "rojo"), C(24, -48, 13, "naranja"), C(0, -54, 14, "hoja"), P("M-14-62C-26-72-20-86-10-90C-14-78-6-70 0-64Z", "oro"), C(12, -64, 7, "lila"), C(20, -68, 7, "lila"), P("M-44-46H44L34-2Q0 4-34-2Z", "madera"), L("M-41-32Q0-26 41-32M-38-17Q0-11 38-17", "papel", 3.6, plano), L("M-20-44L-16-2M0-42V0M20-44L16-2", "madera2", 2.4, plano)],
  palomitas: () => [...[[-22, -70], [-8, -78], [8, -76], [22, -70], [0, -66], [-14, -64], [14, -64]].map(([x, y], i) => C(x, y, 10, i % 2 ? "marfil" : "papel")), P("M-34-64H34L24-2H-24Z", "marfil"), P("M-34-64H-20L-15-2H-24ZM-7-64H7L5-2H-5ZM20-64H34L24-2H15Z", "rojo", plano)],
  // ---------- Ropa ----------
  camiseta: (c = "azul") => [P("M-18-88C-10-78 10-78 18-88L48-72L38-50L28-54V-6H-28V-54L-38-50L-48-72Z", c), { d: "M-18-88C-10-76 10-76 18-88", c: "marfil", w: 4, s: 0 }, P(estrella(0, -44, 14), "oro")],
  vestido: (c = "rosa") => [P("M-16-94L-10-78H10L16-94L22-70L14-54L38-4Q0 8-38-4L-14-54L-22-70Z", c), L("M-15-53H15", "granate", 5), ...[[-16, -26], [4, -34], [18, -18], [-4, -14]].map(([x, y]) => C(x, y, 3.4, "marfil", plano))],
  sombrero: (c = "oro") => [P(bola(0, -20, 50, 15), c), P("M-28-24C-28-62-14-66 0-60C14-66 28-62 28-24Q0-14-28-24Z", c), P("M-28-34Q0-24 28-34V-24Q0-13-28-24Z", "rojo", plano)],
  chistera: () => [P(bola(0, -12, 48, 11), "negro"), P("M-28-14L-32-82Q0-74 32-82L28-14Q0-6-28-14Z", "negro"), P(bola(0, -82, 32, 7), "gris2"), P("M-28.8-28Q0-20 28.8-28L28-14Q0-6-28-14Z", "rojo", plano)],
  gorra: (c = "jade") => [P("M10-28C40-32 56-22 54-12C40-20 26-18 8-16Z", "jade2"), P("M-42-16C-46-64 28-70 28-18Q-6-10-42-16Z", c), C(-8, -58, 4.4, "oro"), L("M-8-56Q-12-34-8-14", "jade2", 2, plano), P(estrella(8, -36, 9), "oro", plano)],
  zapato: (c = "rojo") => [P("M-42-46C-32-40-20-46-16-58L6-56C10-38 26-32 44-26Q52-18 48-6H-42Q-50-26-42-46Z", c), P("M-44-14H49Q52-2 44-1H-38Q-46-2-44-14Z", "marfil"), L("M4-44l9-7M13-37l9-7M23-32l7-7", "marfil", 4, plano)],
  // ---------- Cuerpo y salud ----------
  cuerpo: () => [P("M-34-6Q0-14 34-6V0H-34Z", "madera2"), P("M-9-44C-13-34-10-26-8-20L-7-8H-13V-5H-1L-1-22L0-34L1-22L1-5H13V-8H7L8-20C10-26 13-34 9-44Z", "bronce2"), P("M-13-74C-19-73-20-68-21-62L-25-48L-29-35L-32-29L-28-28L-25-34L-19-46L-14-60ZM13-74C19-73 20-68 21-62L25-48L29-35L32-29L28-28L25-34L19-46L14-60Z", "bronce2"), P("M-3-82H3V-77C8-75 14-76 15-71C16-64 11-58 10-52C9-48 11-44 11-40H-11C-11-44-9-48-10-52C-11-58-16-64-15-71C-14-76-8-75-3-77Z", "bronce2"), P(bola(0, -89, 6.6, 9), "bronce2"), L("M0-96V-42M-9-70Q-5-62-6-44M9-70Q5-62 6-44M-6-40L-5-12M6-40L5-12M-16-70L-22-52L-28-34M16-70L22-52L28-34", "oro", 0.9, plano), ...[[0, -92], [0, -76], [0, -66], [0, -57], [0, -48], [-8, -68], [8, -68], [-22, -52], [22, -52], [-28, -34], [28, -34], [-6, -38], [6, -38], [-5, -22], [5, -22]].map(([x, y]) => C(x, y, 1.7, "marfil", plano))],
  botiquin: () => [L("M-16-72V-86H16V-72", "gris2", 6), R(-46, -72, 92, 68, 9, "marfil"), P("M-9-60H9V-46H23V-29H9V-14H-9V-29H-23V-46H-9Z", "jade"), L("M-46-38H-28M28-38H46", "gris", 4, plano)],
  fonendo: () => [{ d: "M-26-96V-70C-26-42 14-42 14-70V-96M-6-48V-26C-6 4 32 4 32-26V-34", c: "azul2", w: 6 }, C(32, -42, 12, "gris"), C(32, -42, 6, "marfil", plano), C(-26, -96, 4.6, "negro"), C(14, -96, 4.6, "negro")],
  termometro: () => [mueve([R(-9, -84, 18, 72, 9, "marfil"), C(0, -8, 15, "marfil"), C(0, -8, 9.5, "rojo", plano), L("M0-10V-56", "rojo", 6, plano), L("M4-72H8M4-62H8M4-52H8M4-42H8", "gris2", 2, plano)], 0, -10, 1, 16)],
  vendado: () => [C(-14, -28, 28, "marfil"), C(-14, -28, 19, "porcelana"), C(-14, -28, 9, "cielo", plano), P("M-14-56C14-58 40-52 48-50V-26C36-30 24-32 14-30C14-42 2-56-14-56Z", "marfil"), L("M20-50V-32M30-49V-30M40-47V-28", "papel", 1.6, plano), P("M24-46h8v-8h8v8h8v8h-8v8h-8v-8h-8z", "jade")],
  pastillas: () => [R(-22, -62, 44, 60, 7, "naranja"), R(-25, -76, 50, 18, 4, "marfil"), R(-22, -44, 44, 24, 0, "marfil", plano), P("M-4-41H4V-35H10V-28H4V-22H-4V-28H-10V-35H-4Z", "jade", plano), mueve([R(-14, -7, 28, 14, 7, "rojo"), R(0, -7, 14, 14, 7, "marfil", plano)], 36, -8, 1, -18)],
  // ---------- Ocio ----------
  balon: () => [C(0, -46, 45, "marfil"), P(estrella(0, -46, 19, 0.81), "negro"), ...[0, 1, 2, 3, 4].map((i) => { const g = -90 + i * 72; return P(`M${pol(0, -46, 34, g - 14)}L${pol(0, -46, 34, g + 14)}L${pol(0, -46, 44, g + 17)}A44 44 0 0 0 ${pol(0, -46, 44, g - 17)}Z`, "negro", plano); }), ...[0, 1, 2, 3, 4].map((i) => L(`M${pol(0, -46, 19, -90 + i * 72)}L${pol(0, -46, 34, -90 + i * 72)}`, "negro", 2.4, plano))],
  raqueta: (c = "rojo") => [mueve([R(-4, -42, 8, 42, 3, "madera2"), P(bola(0, -68, 24, 29), c), P(bola(0, -68, 18, 23), "marfil"), L("M-10-88V-48M0-91V-45M10-88V-48M-17-78H17M-18-68H18M-17-58H17", "gris", 1.8, plano)], -8, 0, 1, 16), C(32, -16, 9, "hoja")],
  pesa: () => [R(-40, -34, 80, 8, 3, "gris2"), R(-46, -54, 13, 48, 4, "negro"), R(33, -54, 13, 48, 4, "negro"), R(-34, -48, 9, 36, 3, "rojo"), R(25, -48, 9, 36, 3, "rojo")],
  corredor: () => [L("M-50-58H-36M-54-42H-40M-50-26H-38", "marfil", 4), P("M-34-14V-52C-24-44-16-46-8-60L4-54C10-34 46-38 46-14Z", "azul"), P("M-36-16H48Q48-2 38-2H-28Q-36-4-36-16Z", "marfil"), P("M18-36C34-34 46-28 46-14H22Z", "naranja"), L("M-2-46L8-52M4-39L14-44M11-33L20-37", "marfil", 3.4, plano), P("M-20-20C-8-22 4-30 8-38L14-36C10-24-4-16-18-15Z", "oro", plano)],
  guitarra: () => [mueve([P("M-5-52L-6-96H6L5-52Z", "madera2"), R(-9, -106, 18, 14, 3, "negro"), P("M0-56C-20-56-18-40-22-36C-36-24-26 2 0 2S36-24 22-36C18-40 20-56 0-56Z", "naranja"), P("M0-52C-15-52-14-38-18-34C-30-22-20-3 0-3S30-22 18-34C14-38 15-52 0-52Z", "oro", plano), C(0, -34, 8.6, "madera2"), R(-11, -14, 22, 5, 1, "madera2"), L("M-3-96V-12M0-96V-12M3-96V-12", "marfil", 1, plano)], -4, -4, 0.94, 16)],
  tambor: () => [L("M-36-88L0-54M36-88L6-52", "madera", 5), C(-37, -89, 5, "marfil"), C(37, -89, 5, "marfil"), P("M-38-46V-10C-38 6 38 6 38-10V-46Z", "rojo"), L("M-36-40L-22 0L-6-38L8 3L22-38L36-6", "oro", 3, plano), P(bola(0, -46, 38, 11), "marfil")],
  nota: (c = "azul2") => [P("M-14-88L34-98V-82L-6-74V-12H-14Z", c), P("M26-94h8V-26H26Z", c), P(bola(-22, -12, 15, 11), c), P(bola(18, -24, 15, 11), c)],
  camara: () => [R(-20, -72, 36, 16, 4, "negro"), R(-46, -62, 92, 58, 9, "negro"), R(-46, -50, 92, 34, 0, "rojo"), C(0, -33, 24, "gris"), C(0, -33, 17, "azul2"), C(-5, -38, 5.4, "cielo", plano), R(26, -58, 13, 7, 2, "oro", plano)],
  cometa: () => [L("M4-34C16-20-10-12 6 0", "madera2", 2.4), P("M0-100L36-66L4-30L-30-62Z", "rojo"), P("M0-100L36-66L2-64Z", "oro"), P("M4-30L-30-62L2-64Z", "azul"), lazo(8, -18, 0.5, "jade"), lazo(-2, -6, 0.45, "naranja")],
  libro: (c = "rojo") => [P("M0-50C-14-62-32-62-50-56V-4C-32-10-14-9 0 0C14-9 32-10 50-4V-56C32-62 14-62 0-50Z", c), P("M0-54C-13-65-28-65-44-60V-12C-28-17-13-15 0-6Z", "marfil"), P("M0-54C13-65 28-65 44-60V-12C28-17 13-15 0-6Z", "papel"), L("M-36-49c10-2 18-1 27 4M-36-38c10-2 18-1 27 4M-36-27c10-2 18-1 27 4M36-49c-10-2-18-1-27 4M36-38c-10-2-18-1-27 4", "gris", 3, plano)],
  cuento: () => [...PIEZAS.libro("azul2").map((f) => f), mueve([R(-20, -34, 40, 30, 1, "lila"), R(-28, -44, 13, 40, 1, "marfil"), R(15, -44, 13, 40, 1, "marfil"), P("M-32-43L-21.5-62L-11-43ZM11-43L21.5-62L32-43Z", "rojo"), P("M-12-34L0-56L12-34Z", "oro"), P("M-6-4V-14Q0-22 6-14V-4Z", "madera2")], 0, -46, 0.86)],
  libros: () => [R(-44, -18, 84, 18, 3, "azul"), R(-36, -35, 80, 17, 3, "rojo"), R(-42, -52, 76, 17, 3, "oro"), ...[-9, -26.5, -43.5].map((y, i) => L(`M${[-30, -22, -28][i]} ${y}h12`, "marfil", 5, plano)), mueve(PIEZAS.manzana(), 4, -52, 0.44)],
  claqueta: () => [R(-46, -58, 92, 56, 5, "negro"), L("M-36-22H36M-36-10H10", "gris", 3.4, plano), T("CINE", 0, -32, 21, "marfil", plano), mueve([R(0, -17, 92, 17, 3, "marfil"), P("M6 0L18-17H32L20 0ZM34 0L46-17H60L48 0ZM62 0L74-17H88L76 0Z", "negro", plano)], -46, -60, 1, -13), C(-42, -60, 4, "oro")],
  proyector: () => [L("M-10-30L-26 0M10-30L26 0", "negro", 6), P("M28-54L54-70V-26L28-42Z", "gris"), R(-32, -60, 62, 32, 5, "azul2"), C(-16, -76, 18, "rojo"), C(18, -78, 20, "rojo"), C(-16, -76, 5, "marfil", plano), C(18, -78, 5, "marfil", plano), ...[0, 72, 144, 216, 288].flatMap((g) => [C(...pol(-16, -76, 11, g).split(" ").map(Number), 3, "granate", plano), C(...pol(18, -78, 12.5, g).split(" ").map(Number), 3.4, "granate", plano)])],
  radio: () => [L("M20-68L36-98", "gris2", 4), R(-48, -70, 96, 66, 14, "madera"), C(-18, -37, 22, "papel"), L("M-34-46H-2M-38-37H2M-34-28H-2", "madera", 3.4, plano), R(12, -58, 28, 16, 3, "oro"), L("M20-58V-42", "rojo", 2.4, plano), C(18, -24, 7, "marfil"), C(35, -24, 7, "marfil"), L("M-34-4V2M34-4V2", "madera2", 7)],
  tocadiscos: () => [R(-48, -22, 96, 22, 4, "madera"), P("M8-40C-4-74 20-100 50-98C46-76 34-56 18-36Z", "oro"), P(bola(-12, -26, 34, 9), "negro"), P(bola(-12, -26, 11, 3), "rojo", plano), L("M12-38L4-28", "ocre", 5)],
  fotos: () => [mueve([R(-28, -64, 56, 64, 2, "papel"), R(-22, -58, 44, 40, 1, "gris"), P("M-22-18V-30L-8-44L4-30L12-38L22-26V-18Z", "gris2", plano)], -14, -26, 1, -13), mueve([R(-28, -64, 56, 64, 2, "marfil"), R(-22, -58, 44, 42, 1, "oro"), C(-7, -40, 7, "piel2", plano), C(9, -38, 7, "piel", plano), P("M-20-16Q-18-30-7-30T4-16ZM-2-16Q0-28 9-28T20-16Z", "granate", plano)], 14, -4, 1, 9)],
  dado: () => [P("M0-86L38-66L0-46L-38-66Z", "marfil"), P("M-38-66L0-46V-4L-38-24Z", "papel"), P("M38-66L0-46V-4L38-24Z", "rojo"), P(bola(0, -66, 6, 3.6), "granate", plano), ...[[-28, -44], [-10, -22]].map(([x, y]) => P(bola(x, y, 4, 5), "granate", plano)), ...[[28, -44], [19, -35], [10, -24]].map(([x, y]) => P(bola(x, y, 4, 5), "marfil", plano))],
  puzle: (a = "y", b = "pero") => [P("M-50-66H-34C-40-84-16-84-22-66H-4V-50C14-56 14-32-4-38V-20H-50Z", "azul"), T(a, -28, -35, 26, "marfil", plano), mueve([P("M0-66H16C10-84 34-84 28-66H46V-20H0V-38C14-32 14-56 0-50Z", "naranja"), T(b, 26, -34, Math.min(24, 62 / b.length), "marfil", plano)], 6, 12, 1, 7)],
  // ---------- Animales ----------
  perro: () => [L("M26-22Q42-30 40-46", "ocre", 8), P("M-20-44C-6-52 24-44 28-18V0H-20Z", "ocre"), L("M-12-14V0M20-14V0", "ocre", 11), P("M-36-62C-36-86 0-88 4-64C6-46-8-40-18-40S-36-46-36-62Z", "ocre"), P("M-36-74C-52-70-50-46-40-44C-34-52-34-64-30-74ZM2-76C16-74 16-52 8-46C2-54 0-66-4-76Z", "madera2"), P(bola(-17, -53, 11, 8), "marfil", plano), C(-17, -57, 4, "negro", plano), C(-26, -66, 2.6, "negro", plano), C(-8, -66, 2.6, "negro", plano), P("M-20-49h7v5a3.5 4 0 0 1-7 0Z", "rojo", plano), L("M-24-39Q-10-33 2-41", "rojo", 5), C(-10, -34, 4, "oro")],
  gato: (c = "gris2") => [L("M22-8C46-6 44-42 32-48", c, 8), P("M-20 0C-24-34-10-46 2-46S28-34 24 0Z", c), P("M-24-60L-24-88L-8-76H12L28-88V-60C28-44 16-38 2-38S-24-44-24-60Z", c), P("M-20-70V-81L-12-74ZM24-70V-81L16-74Z", "rosa", plano), C(-9, -61, 3.4, "oro", plano), C(13, -61, 3.4, "oro", plano), C(-9, -61, 1.5, "negro", plano), C(13, -61, 1.5, "negro", plano), P("M-1-54H5L2-51Z", "rosa", plano), L("M-32-56L-16-53M-31-48L-16-49M36-56L20-53M35-48L20-49", "marfil", 1.6, plano), P(bola(2, -16, 12, 14), "marfil", plano)],
  panda: () => [C(-22, -82, 11, "negro"), C(22, -82, 11, "negro"), P(bola(0, -24, 34, 26), "marfil"), L("M-26-38Q-38-24-22-16M26-38Q38-24 22-16", "negro", 15), P(bola(-18, -4, 13, 9), "negro"), P(bola(18, -4, 13, 9), "negro"), C(0, -62, 29, "marfil", { k: 26 }), P(bola(-11, -62, 7, 9), "negro", plano), P(bola(11, -62, 7, 9), "negro", plano), C(-10, -63, 2.6, "marfil", plano), C(10, -63, 2.6, "marfil", plano), P(bola(0, -52, 4, 3), "negro", plano), L("M-20-18L30-40", "hoja", 5), hojita(26, -40, 20, -50, "jade")],
  // ---------- Técnica ----------
  portatil: (c = "azul") => [R(-38, -74, 76, 56, 5, "negro"), R(-32, -68, 64, 44, 2, c), mueve([L("M-20-10a28 28 0 0 1 40 0M-12-2a17 17 0 0 1 24 0", "marfil", 5, plano), C(0, 7, 4, "marfil", plano)], 0, -43, 0.8), P("M-42-18H42L52-4Q52 0 48 0H-48Q-52 0-52-4Z", "gris"), R(-12, -9, 24, 5, 2, "gris2", plano)],
  movil: (d = "corazon") => [R(-27, -98, 54, 96, 9, "negro"), R(-21, -88, 42, 74, 3, "cielo"), C(0, -8, 3, "gris", plano), ...(d === "corazon" ? [P(corazon(0, -52, 14), "rojo"), R(-15, -30, 30, 5, 2, "marfil", plano), mueve(PIEZAS.globo("", "rosa", -1), 34, -58, 0.44)] : [[-14, -80, "rojo"], [3, -80, "oro"], [-14, -62, "jade"], [3, -62, "lila"], [-14, -44, "naranja"], [3, -44, "azul"]].map(([x, y, c]) => R(x, y, 12, 12, 3, c)))],
  antena: () => [L("M-14-14a34 34 0 0 1 0-48M14-14a34 34 0 0 0 0-48M-28 0a54 54 0 0 1 0-76M28 0a54 54 0 0 0 0-76", "marfil", 5), P("M-4-34H4L10 0H-10Z", "rojo"), C(0, -38, 8, "oro")],
  telefono: () => [P("M-34-30C-34-52-24-56-20-56H20C24-56 34-52 34-30L44-4Q44 0 40 0H-40Q-44 0-44-4Z", "rojo"), C(0, -27, 18, "marfil"), ...Array.from({ length: 8 }, (_, i) => C(...pol(0, -27, 12, i * 45).split(" ").map(Number), 2.6, "granate", plano)), C(0, -27, 5, "oro", plano), P("M-48-62C-50-92 50-92 48-62C48-52 26-52 26-62V-68C14-74-14-74-26-68V-62C-26-52-48-52-48-62Z", "granate")],
  latas: () => [{ d: "M-22-66Q0-30 22-66", c: "marfil", w: 3 }, mueve([P("M-14-18H14V16H-14Z", "gris"), P(bola(0, -18, 14, 5), "marfil"), R(-14, -8, 28, 14, 0, "rojo", plano)], -34, -66, 1, 32), mueve([P("M-14-18H14V16H-14Z", "gris"), P(bola(0, -18, 14, 5), "marfil"), R(-14, -8, 28, 14, 0, "azul", plano)], 34, -66, 1, -32), mueve(PIEZAS.globo("dice que…", "marfil"), 0, 0, 0.62)],
  tele: () => [L("M0-76L-20-98M0-76L20-98", "gris2", 4), R(-48, -78, 96, 70, 8, "madera2"), R(-41, -71, 68, 56, 5, "cielo"), P("M-41-15V-26Q-7-46 27-26V-15Z", "jade", plano), C(-8, -50, 9, "oro", plano), C(37, -58, 4, "oro"), C(37, -44, 4, "oro"), L("M-30-8V0M30-8V0", "negro", 7)],
  micro: () => [R(-14, -7, 28, 7, 3, "negro"), L("M0-6V-54", "gris2", 5), R(-8, -62, 16, 16, 3, "gris2"), P("M-17-78A17 20 0 0 1 17-78V-70A17 14 0 0 1-17-70Z", "negro"), L("M-16-80H16M-16-71H16M-6-94V-62M6-94V-62", "gris", 1.6, plano)],
  megafono: () => [P("M-14-28L-6-2H8L4-30Z", "madera2"), P("M-34-62L-34-34L-10-30V-66Z", "marfil"), P("M-12-68C10-72 26-82 36-98V-6C26-22 10-28-12-30Z", "rojo"), P(bola(36, -52, 8, 46), "oro"), R(-42, -60, 10, 24, 4, "azul2")],
  microscopio: () => [R(-34, -9, 68, 9, 4, "azul2"), { d: "M-6-72C40-70 40-18 6-10", c: "azul2", w: 9 }, R(-28, -28, 40, 6, 2, "negro"), mueve([R(-9, -52, 18, 40, 4, "gris"), R(-6, -64, 12, 14, 2, "negro"), R(-6, -14, 12, 12, 2, "oro")], -10, -32, 1, -16)],
  matraz: (c = "jade") => [P("M-10-96H10V-62L38-12Q42 0 30 0H-30Q-42 0-38-12L-10-62Z", "cielo"), P("M-21-42H21L34-14Q38-5 28-5H-28Q-38-5-34-14Z", c, plano), R(-15, -100, 30, 9, 4, "marfil"), C(-10, -24, 6, "marfil", plano), C(9, -16, 4, "marfil", plano), C(6, -34, 3.4, "marfil", plano)],
  atomo: () => [0, 60, 120].map((g) => mueve([{ d: bola(0, 0, 44, 16), c: ["rojo", "azul", "jade"][g / 60], w: 4 }], 0, -48, 1, g + 10)).concat([C(0, -48, 9, "oro"), C(-42, -40, 4.6, "rojo"), C(28, -80, 4.6, "azul")]),
  bombilla: () => [P("M0-98C-28-98-38-76-34-58C-31-46-18-40-16-26H16C18-40 31-46 34-58C38-76 28-98 0-98Z", "oro"), L("M-9-28L-12-52L0-44L12-52L9-28", "ocre", 3, plano), R(-15, -26, 30, 9, 3, "gris"), R(-13, -17, 26, 9, 3, "gris2")],
  engranaje: (c = "gris2") => [P(rueda(0, -46, 45, 9, 0.78), c), C(0, -46, 16, "marfil")],
  // ---------- Escuela y trabajo ----------
  maletin: () => [L("M-16-66V-82H16V-66", "madera2", 7), R(-48, -68, 96, 64, 8, "madera"), P("M-48-44V-60Q-48-68-40-68H40Q48-68 48-60V-44Q0-22-48-44Z", "madera2"), R(-9, -44, 18, 18, 4, "oro")],
  obrero: () => [P("M-46-22C-46-74 46-74 46-22Z", "oro"), P("M-9-22V-62Q0-68 9-62V-22Z", "ocre"), L("M-28-24Q-28-48-16-56M28-24Q28-48 16-56", "ocre", 3.4, plano), P("M-50-24H50Q56-12 44-12H-44Q-56-12-50-24Z", "naranja")],
  pizarra: (t = "ñ") => [L("M-30-14L-40 0M30-14L40 0", "madera2", 6), R(-50, -92, 100, 76, 4, "madera"), R(-43, -85, 86, 62, 2, "jade2"), T(t, 0, -44, Math.min(44, 136 / t.length), "marfil", plano), L("M-28-32H20", "marfil", 2.6, { ...plano, a: 0.6 })],
  mochila: () => [L("M-14-80Q0-100 14-80", "azul2", 6), P("M-34-4V-54C-34-80-20-86 0-86S34-80 34-54V-4Q0 4-34-4Z", "azul"), P("M-26-6V-34H26V-6Q0 0-26-6Z", "oro"), L("M-26-26H26", "ocre", 3, plano), L("M-22-56H22", "azul2", 4, plano)],
  birrete: () => [P("M-28-46V-22C-28-8 28-8 28-22V-46Z", "azul2"), P("M0-76L52-54L0-32L-52-54Z", "negro"), L("M0-54L38-44V-18", "oro", 3.4), P("M33-20H43L45 0H31Z", "oro"), C(0, -54, 4, "oro")],
  lapiz: (c = "oro") => [mueve([R(-8, -84, 16, 66, 0, c), L("M-2.6-84V-18M2.6-84V-18", "ocre", 1.4, plano), P("M-8-18H8L0 4Z", "papel"), P("M-3-4.6H3L0 4Z", "negro", plano), R(-8, -92, 16, 9, 0, "gris"), R(-8, -102, 16, 12, 5, "rosa")], 0, -4, 0.96, 18)],
  pluma: () => [mueve([P("M0 4C-6-30-26-52-14-98C10-86 22-46 0 4Z", "marfil"), L("M0 2C0-30-8-66-13-94", "gris", 2.4, plano), P("M-2-10H4L0 8Z", "oro")], 6, -4, 1, 20)],
  tintero: () => [mueve(PIEZAS.pluma(), 4, -28, 0.8), R(-16, -50, 32, 12, 3, "oro"), P("M-20-40H20L30-6Q30 0 24 0H-24Q-30 0-30-6Z", "azul2"), R(-16, -26, 32, 14, 2, "marfil", plano)],
  cuaderno: (t = "", u = "") => [R(-38, -94, 80, 92, 5, "azul2"), R(-34, -92, 74, 88, 3, "marfil"), ...[-82, -66, -50, -34, -18].map((y) => L(`M-42 ${y}h13`, "gris2", 4)), ...[-58, -40, -22].map((y) => L(`M-22 ${y}H34`, "cielo", 2, plano)), T(t, 5, -62, Math.min(24, 88 / Math.max(3, t.length)), "granate", plano), ...(u ? [T(u, 5, -26, Math.min(24, 88 / u.length), "azul2", plano)] : [L("M-20-30q8-10 16 0t16 0t16 0", "azul2", 3, plano)])],
  contrato: () => [R(-37, -98, 74, 96, 4, "marfil"), T("Contrato", 0, -80, 14.5, "granate", plano), ...[-68, -58, -48, -38].map((y) => L(`M-27 ${y}H27`, "gris", 3.4, plano)), L("M-26-14c8-14 14 10 22-3s7 6 12 0", "azul2", 3.4, plano), C(21, -18, 9, "rojo")],
  corbata: () => [P("M-9-98H9L5-82H-5Z", "azul2"), P("M-5-82H5L15-20L0 0L-15-20Z", "azul"), P("M-7.6-66L8.6-76L10-66L-9.4-54ZM-11.4-42L11.8-56L13.4-46L-13-31Z", "oro", plano)],
  // ---------- Compras ----------
  carrito: () => [L("M-52-80H-38L-22-24H34", "negro", 6), R(-14, -92, 26, 24, 2, "ocre"), L("M-1-92V-68", "papel", 5, plano), R(10, -84, 24, 18, 2, "azul"), P("M-36-68H46L36-32H-26Z", "rojo"), L("M-20-66L-14-34M-2-66V-34M16-66L14-34M33-66L27-34M-32-50H40", "marfil", 2.4, plano), C(-14, -9, 8, "negro"), C(26, -9, 8, "negro"), C(-14, -9, 3, "gris", plano), C(26, -9, 3, "gris", plano)],
  paquete: () => [R(-42, -66, 84, 62, 3, "ocre"), R(-8, -66, 16, 62, 0, "papel", plano), R(-34, -28, 22, 16, 1, "marfil", plano), L("M22-14V-30M16-24L22-31L28-24", "madera2", 3, plano)],
  bolsa: (c = "jade") => [{ d: "M-14-66V-78A14 14 0 0 1 14-78V-66", c: "madera2", w: 4 }, P("M-32-68H32L36-2H-36Z", c), P(corazon(0, -34, 12), "marfil")],
  monedas: () => [...[0, 1, 2, 3].map((i) => P(bola(-22, -8 - i * 10, 22, 8), i % 2 ? "oro" : "ocre")), ...[0, 1].map((i) => P(bola(24, -8 - i * 10, 20, 7.5), i % 2 ? "oro" : "ocre")), ...moneda(18, -62, 24)],
  billetes: () => [mueve(billete(), -8, -26, 1, -10), mueve(billete(), 8, -4, 1, 6)],
  balanza: () => [R(-24, -8, 48, 8, 4, "madera2"), R(-4, -88, 8, 82, 2, "ocre"), mueve([R(-46, -4, 92, 8, 4, "oro")], 0, -82, 1, 10), C(0, -90, 7, "rojo"), L("M-45-90L-58-50M-45-90L-32-50M45-74L32-34M45-74L58-34", "madera2", 2), P("M-62-52H-28Q-32-36-45-36T-62-52Z", "azul"), P("M28-36H62Q58-20 45-20T28-36Z", "azul"), mueve(PIEZAS.manzana(), 45, -36, 0.36), hojita(-52, -54, 16, -30, "jade")],
  // ---------- Fiesta, arte, ideas ----------
  pinata: () => [L("M0-100V-78", "madera2", 3), ...[0, 60, 120, 180, 240, 300].map((g, i) => mueve([P("M-11-20L0-46L11-20Z", ["rojo", "oro", "jade", "azul", "lila", "naranja"][i]), L("M0-44v9", "marfil", 2.4, plano)], 0, -50, 1, g + 30)), C(0, -50, 24, "rosa"), C(0, -50, 16, "oro"), C(0, -50, 8, "rojo")],
  guirnalda: () => [L("M-50-90Q0-58 50-90", "madera2", 3), ...[-38, -19, 0, 19, 38].map((x, i) => P(`M${x - 9} ${-84 + 14 * (1 - (x / 46) ** 2)}h18v20l-4.5 7l-4.5-6l-4.5 6l-4.5-7Z`, ["rojo", "oro", "jade", "lila", "naranja"][i]))],
  calavera: () => [P("M-34-54C-34-88 34-88 34-54C34-40 24-38 22-30V-14H-22V-30C-24-38-34-40-34-54Z", "marfil"), ...flor(-14, -53, 10, "rojo"), ...flor(14, -53, 10, "azul"), P("M0-44L5-34H-5Z", "negro", plano), L("M-14-24V-15M-5-24V-15M5-24V-15M14-24V-15", "negro", 2.4, plano), P(corazon(0, -73, 5), "rosa", plano)],
  paleta: () => [P("M0-86C-34-86-50-62-48-40C-46-14-22-2-4-4C12-6 2-20 10-28C20-36 48-22 48-46C48-70 28-86 0-86Z", "madera"), C(-26, -52, 9, "rojo"), C(-10, -70, 9, "oro"), C(14, -71, 9, "jade"), C(32, -54, 9, "azul"), C(-24, -28, 9, "lila"), mueve(cepillo("rojo"), 24, 0, 0.92, 30)],
  cuadro: () => [R(-46, -88, 92, 80, 3, "oro"), R(-38, -80, 76, 64, 1, "azul2"), C(20, -62, 10, "oro", plano), { d: "M-36-58q12-14 22-2t20-4", c: "cielo", w: 5, s: 0 }, P("M-38-16V-34Q-16-48 0-34T38-38V-16Z", "jade", plano), P("M-26-16C-30-40-24-52-20-62C-16-50-10-38-14-16Z", "jade2", plano)],
  mascara: (g = "alegre", c = "oro") => [P("M-36-90Q0-102 36-90C42-52 28-16 0-6C-28-16-42-52-36-90Z", c), ...(g === "alegre" ? [P("M-26-64q10-12 20 0q-10-5-20 0ZM6-64q10-12 20 0q-10-5-20 0Z", "negro", plano), P("M-20-42Q0-34 20-42Q14-20 0-20T-20-42Z", "granate", plano)] : [P("M-26-60q10-3 20-11q-2 13-20 11ZM26-60q-10-3-20-11q2 13 20 11Z", "negro", plano), P("M-18-26Q0-48 18-26Q0-36-18-26Z", "granate", plano)]), C(-26, -46, 5, "rojo", { ...plano, a: 0.6 }), C(26, -46, 5, "rojo", { ...plano, a: 0.6 })],
  carita: (g = "alegre", c = "oro") => {
    const d = c === "oro" ? "rojo" : c === "cielo" ? "azul2" : "negro", b = c === "naranja" ? "rojo" : c === "cielo" ? "porcelana" : "marfil";
    const [ceja, ojo, boca] = {
      alegre: ["M-30-66Q-20-82-7-68L-9-63Q-20-73-30-66ZM30-66Q20-82 7-68L9-63Q20-73 30-66Z", "M-26-56Q-17-66-8-56Q-17-60-26-56ZM26-56Q17-66 8-56Q17-60 26-56Z", "M-17-30Q0-24 17-30Q11-14 0-14T-17-30Z"],
      triste: ["M-30-64Q-14-68-7-80L-5-75Q-14-62-30-60ZM30-64Q14-68 7-80L5-75Q14-62 30-60Z", "M-26-54Q-16-62-8-58Q-14-49-26-54ZM26-54Q16-62 8-58Q14-49 26-54Z", "M-13-18Q0-34 13-18Q0-25-13-18Z"],
      enfado: ["M-32-80Q-16-78-5-64L-8-58Q-20-70-32-74ZM32-80Q16-78 5-64L8-58Q20-70 32-74Z", "M-27-62L-7-53Q-18-48-27-62ZM27-62L7-53Q18-48 27-62Z", "M-16-20L-10-30H10L16-20L8-23H-8Z"],
    }[g];
    return [P("M-38-84Q-46-98-30-100Q0-108 30-100Q46-98 38-84C44-46 24-8 0-2C-24-8-44-46-38-84Z", "oro"), P("M-34-84Q0-102 34-84C40-48 22-14 0-7C-22-14-40-48-34-84Z", b), P("M-34-84Q-6-94-4-66C-4-52-8-46-14-42C-24-38-32-46-35-58ZM34-84Q6-94 4-66C4-52 8-46 14-42C24-38 32-46 35-58Z", c === "naranja" ? "negro" : c, plano), P("M0-94Q7-80 0-68Q-7-80 0-94Z", d, plano), P(ceja, b === "rojo" ? "marfil" : "negro", plano), P(ojo, b === "rojo" ? "marfil" : "negro", plano), P("M-4-56H4L6-40Q0-35-6-40Z", b, plano), P(boca, d === "rojo" ? "rojo" : b === "rojo" ? "marfil" : "granate", plano), L("M-28-34Q-20-24-22-18M28-34Q20-24 22-18", d, 2.6, plano), C(-40, -58, 5, "jade"), C(40, -58, 5, "jade")];
  },
  cabeza: () => [P("M-30-2V-22C-48-38-46-98 2-98C38-98 44-70 40-58L50-40L38-36C40-18 32-14 18-16V-2Z", "lila"), P(corazon(-12, -60, 15), "rojo"), P(estrella(16, -72, 12), "oro"), mueve(PIEZAS.engranaje("cielo"), 14, -28, 0.3)],
  diana: () => [L("M-14-20L-24 0M14-20L24 0", "madera2", 6), C(0, -54, 44, "rojo"), C(0, -54, 33, "marfil"), C(0, -54, 22, "rojo"), C(0, -54, 10, "oro"), L("M2-56L44-92", "azul2", 4), P("M38-88L42-102L48-96L56-94L50-84Z", "azul")],
  lamparaMagica: () => [{ d: "M30-26C54-20 52-52 30-44", c: "ocre", w: 6 }, P("M-52-42C-34-38-30-46-16-50H18C38-44 34-14 10-12H-6C-26-14-36-30-52-42Z", "oro"), P("M-12-50Q0-66 14-50Z", "ocre"), C(1, -62, 4.4, "rojo"), P("M-8-12H12L20 0H-16Z", "ocre"), P("M-50-46C-62-64-30-66-42-80C-54-96-22-102-18-92C-30-94-28-84-26-76C-20-60-46-60-50-46Z", "lila"), P(estrella(-6, -86, 7), "marfil"), P(estrella(14, -78, 4.6), "marfil")],
  pensamiento: () => [C(-34, -6, 6, "marfil"), C(-24, -20, 9, "marfil"), nube(4, -26, 1.45, "marfil"), mueve(PIEZAS.palmera(), 2, -36, 0.5), P("M-26-38q7-8 14 0t14 0t14 0t14 0V-30H-26Z", "azul", plano), C(26, -66, 7, "oro", plano)],
  cadena: () => [{ d: caja(-50, -62, 46, 30, 15), c: "azul", w: 9 }, { d: caja(4, -62, 46, 30, 15), c: "azul", w: 9 }, { d: caja(-24, -62, 48, 30, 15), c: "oro", w: 9 }],
  interrogacion: (c = "rojo") => [T("?", 0, -6, 122, c)],
  signo: (t, c = "rojo") => [T(t, 0, -10, 104, c)],
  nubes: () => [mueve(PIEZAS.pan(), 0, -44, 0.86), nube(0, -10, 1.35, "marfil"), nube(-18, 0, 0.9, "cielo")],
  brote: () => [P("M-40-12C-34-34 34-34 40-12Q0 6-40-12Z", "madera2"), L("M0-26C0-44-2-54 0-66", "jade", 6), hojita(0, -52, 42, -34, "hoja"), hojita(0, -60, 42, -146, "jade")],
  reciclaje: () => [0, 120, 240].map((g) => mueve([P("M-19-23H8L4-34L32-20L12-2L10-12H-12Z", "jade")], 0, -48, 1.12, g)),
  jarron: () => [L("M0-40C-4-60-16-68-20-74M0-40C2-60 0-72 2-80M0-40C6-56 18-64 22-70", "jade", 4), ...flor(-22, -78, 15, "rojo"), ...flor(24, -74, 14, "lila"), ...flor(1, -87, 15, "naranja", "marfil"), P("M-20-46H20C14-36 28-28 24-10Q22 0 12 0H-12Q-22 0-24-10C-28-28-14-36-20-46Z", "azul"), L("M-24-20q6-8 12 0t12 0t12 0t12 0", "marfil", 3, plano)],
  flor: (c = "rosa") => [L("M0 0V-52", "jade", 6), hojita(0, -18, 28, -30, "hoja"), hojita(0, -24, 28, -150, "jade"), ...flor(0, -68, 34, c)],
  otono: () => [mueve([P("M0 0C-26-10-40-34-34-56L-20-48L-16-76L0-60L16-76L20-48L34-56C40-34 26-10 0 0Z", "naranja"), L("M0 14V-54M0-20L-20-38M0-20L20-38", "granate", 3, plano)], 0, -14, 1, 12)],
  paraguas: (c = "rojo") => [{ d: "M0-58V-12C0 2-18 2-18-10", c: "madera2", w: 6 }, P("M-50-50A50 48 0 0 1 50-50Q42-60 33-50Q25-60 17-50Q8-60 0-50Q-8-60-17-50Q-25-60-33-50Q-42-60-50-50Z", c), P("M-17-50C-14-80-6-94 0-98C6-94 14-80 17-50Q8-60 0-50Q-8-60-17-50Z", "oro", plano), L("M0-98V-103", "madera2", 5)],
  barras: () => [L("M-48-98V-2H50", "negro", 5), R(-38, -34, 16, 30, 1, "azul"), R(-16, -50, 16, 46, 1, "jade"), R(6, -66, 16, 62, 1, "oro"), R(28, -84, 16, 80, 1, "rojo"), L("M-34-50L-8-66L14-82L38-98", "granate", 4)],
  tarta: () => [P(sector(0, -48, 45, -60, 120), "azul"), P(sector(0, -48, 45, 120, 215), "oro"), mueve([P(sector(0, -48, 45, 215, 300), "rojo")], -2, -6)],
  familia: () => {
    const busto = (x, y, k, c, mono) => mueve([P("M-17 0C-17-16-8-20 0-20S17-16 17 0Z", c), P(bola(0, -30, 9, 11), "marfil"), ...(mono ? [P("M-10-30C-12-46 12-46 10-30C7-38-7-38-10-30Z", "negro"), C(0, -44, 5, "negro")] : [P("M-10-31C-11-45 11-45 10-31C4-38-4-38-10-31Z", "negro")])], x, y, k);
    return [R(-49, -86, 98, 82, 6, "ocre"), R(-42, -79, 84, 68, 3, "jade2"), busto(-20, -11, 1.12, "azul"), busto(20, -11, 1.08, "rojo", true), busto(0, -11, 0.74, "oro"), P(estrella(0, -89, 8, 0.5, 6), "oro")];
  },
  // ---------- Personas con nombre propio ----------
};

/** "poste:POR:PARA" → figuras de la pieza `poste` con sus argumentos. */
export const pieza = (clave) => {
  const [nombre, ...args] = clave.split(":");
  const f = PIEZAS[nombre];
  if (!f) throw new Error(`Pieza desconocida: ${nombre}`);
  return f(...args.map((a) => (a === "" ? undefined : a)));
};
