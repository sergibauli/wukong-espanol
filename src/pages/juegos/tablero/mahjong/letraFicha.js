// Grabado de las fichas: reparte el texto entero en la cara (nunca «…») con una letra que en pantalla no baje del mínimo (letraMinima).
// Si una palabra larga no cabe a ese tamaño se parte por sílabas con guion, como en un libro.

const VOCAL = /[aeiouáéíóúü]/i;
const PEGADAS = /^(ch|ll|rr|[pbcgf][rl]|[dt]r)$/i;
export const FUENTE_ES = "'Plus Jakarta Sans', sans-serif";
export const FUENTE_ZH = "'Kaiti SC', STKaiti, KaiTi, 'Noto Serif SC', 'Songti SC', 'PingFang SC', 'Noto Sans SC', serif";

/** Sílabas de una palabra española (no separa vocales juntas: así el corte siempre es correcto). */
export function silabas(palabra) {
  const letras = [...palabra], cortes = [];
  const esVocal = (i) => VOCAL.test(letras[i]) || (letras[i] === "y" && i === letras.length - 1);
  let ultima = -1; // última vocal vista
  letras.forEach((_, i) => {
    if (!esVocal(i)) return;
    if (ultima >= 0 && i - ultima > 1) {
      const n = i - ultima - 1; // consonantes entre las dos vocales
      const juntas = n > 1 && PEGADAS.test(letras[i - 2] + letras[i - 1]);
      cortes.push(i - (juntas ? 2 : 1));
    }
    ultima = i;
  });
  const partes = [];
  let desde = 0;
  for (const c of cortes) if (c - desde >= 2 && letras.length - c >= 2) { partes.push(letras.slice(desde, c).join("")); desde = c; }
  partes.push(letras.slice(desde).join(""));
  return partes;
}

const LARGA = 9; // letras: una palabra de hasta 9 nunca se parte
/** Trozos por los que se puede partir el texto: { t, antes: " " | "", guion }. «/» va con lo anterior y «……» es un bloque. */
function trocear(texto, chino, conGuion) {
  const limpio = texto.replace(/\s*\/\s*/g, "/");
  if (chino) return (limpio.match(/(?:[A-Za-zÀ-ÿ0-9]+|…+|\.{2,}|[（(《「『“]?[^\s])[，。！？、；：）)」』”》!?,;:/]*/gu) || [limpio]).map((t) => ({ t, antes: "" }));
  const r = [];
  for (const palabra of limpio.split(/\s+/)) {
    palabra.split(/(?<=\/)/).forEach((parte, i) => {
      const antes = i ? "" : " ";
      if (!conGuion || parte.replace(/[^\p{L}]/gu, "").length <= LARGA) r.push({ t: parte, antes });
      else silabas(parte).forEach((s, k) => r.push({ t: s, antes: k ? "" : antes, guion: k > 0 }));
    });
  }
  return r;
}

function lineasDe(c, trozos, ancho) {
  const lineas = [];
  let linea = "";
  for (const { t, antes, guion } of trozos) {
    const prueba = linea ? linea + antes + t : t;
    if (linea && c.measureText(prueba).width > ancho) {
      lineas.push(linea + (guion ? "-" : ""));
      linea = t;
    } else linea = prueba;
  }
  lineas.push(linea);
  return lineas;
}

const ESTRECHO = 0.88;
/** Pocos tamaños, escalonados: las fichas vecinas se ven de la misma familia. */
const ESCALONES = { es: [1.45, 1.2, 1], zh: [1.75, 1.4, 1.15, 1] };
/** Elige el mayor escalón que cabe. Al mínimo: letra algo más estrecha (88 % como mucho) y, solo en palabras de más de 9 letras, corte por sílabas. Devuelve { px, lineas, estrecho }. */
export function ajustar(c, texto, { ancho, alto, min, chino }) {
  const fuente = (px) => `${chino ? 700 : 800} ${px}px ${chino ? FUENTE_ZH : FUENTE_ES}`;
  const cabe = (px, estrecho, conGuion) => {
    c.font = fuente(px);
    const w = ancho / estrecho, trozos = trocear(texto, chino, conGuion), interlinea = px * (px < min * 1.1 ? 1.03 : 1.08);
    let lineas = lineasDe(c, trozos, w);
    if (lineas.length * interlinea > alto || lineas.some((l) => c.measureText(l).width > w)) return null;
    // Líneas parejas: estrecha la caja mientras no haga falta una línea más
    for (let a = w * 0.95; lineas.length > 1 && a > w * 0.4; a -= w * 0.05) {
      const otras = lineasDe(c, trozos, a);
      if (otras.length > lineas.length) break;
      if (otras.some((l) => c.measureText(l).width > a)) continue;
      lineas = otras;
    }
    return { px, lineas, estrecho, fuente: fuente(px), alto: interlinea };
  };
  // Los textos muy cortos («你呢？», «¿Y tú?») van en una línea aunque la letra baje un escalón
  const corto = [...texto].length <= (chino ? 3 : 6), pasos = ESCALONES[chino ? "zh" : "es"].map((k) => cabe(min * k, 1, false)).filter(Boolean);
  // …y el chino de hasta seis caracteres, en dos: «很高兴认识你» no se trocea en tres
  const lineas = corto ? 1 : chino && [...texto].length <= 6 ? 2 : 9;
  if (pasos.length) return pasos.find((r) => r.lineas.length <= lineas) || pasos[0];
  for (const [e, guion] of [[0.94, false], [ESTRECHO, false], [1, true], [0.94, true], [ESTRECHO, true]]) { const r = cabe(min, e, guion); if (r) return r; }
  // Último recurso (la elección de parejas procura que no se llegue aquí): letra más pequeña, nunca una palabra corta partida
  for (let px = min; px > min * 0.3; px -= Math.max(0.5, min / 26)) { const r = cabe(px, ESTRECHO, true); if (r) return r; }
  return { px: min * 0.3, lineas: [texto], estrecho: 0.6, fuente: fuente(min * 0.3), alto: min * 0.3 };
}

const AREA = { ancho: 0.9, alto: 0.93 }; // parte de la cara que ocupa el texto
let lienzoMedir = null;
/** ¿Se lee el texto a su tamaño mínimo en una cara de ancho × alto px? */
export function seLee(texto, chino, ancho, alto, min) {
  lienzoMedir ||= document.createElement("canvas").getContext("2d");
  return ajustar(lienzoMedir, texto, { ancho: ancho * AREA.ancho, alto: alto * AREA.alto, min, chino }).px >= min;
}

const memoria = new Map();
/** Reparto en líneas para la versión sin 3D: { px, lineas, estrecho }. */
export function repartirTexto(texto, chino, ancho, alto, min) {
  const clave = `${texto}|${ancho.toFixed()}|${alto.toFixed()}|${min}`;
  lienzoMedir ||= document.createElement("canvas").getContext("2d");
  if (!memoria.has(clave)) memoria.set(clave, ajustar(lienzoMedir, texto, { ancho: ancho * AREA.ancho, alto: alto * AREA.alto, min, chino }));
  return memoria.get(clave);
}

const TINTAS = { es: "#21130d", zh: "#a50b20", jade: "#0b5634" };

/** Escribe el texto con aspecto de grabado: borde de luz abajo a la derecha y tinta hundida. Devuelve los px usados. */
export function grabar(c, w, h, { texto, tono, min }) {
  const chino = tono === "zh";
  const a = ajustar(c, texto, { ancho: w * AREA.ancho, alto: h * AREA.alto, min, chino });
  const total = a.lineas.length * a.alto;
  const adorno = h - total > h * 0.42 && h > w * 0.95;
  const y0 = (h - total) / 2 - (adorno ? h * 0.05 : 0), relieve = Math.max(1, w / 150);
  c.font = a.fuente;
  c.textAlign = "center";
  c.textBaseline = "middle";
  const capa = (dx, color) => {
    c.fillStyle = color;
    a.lineas.forEach((l, i) => {
      c.save();
      c.translate(w / 2 + dx, y0 + (i + 0.54) * a.alto + dx);
      c.scale(a.estrecho, 1);
      c.fillText(l, 0, 0);
      c.restore();
    });
  };
  capa(relieve, "rgba(255,255,255,.95)");
  capa(-relieve * 0.5, "rgba(40,16,8,.45)");
  capa(0, TINTAS[tono]);
  if (adorno) dibujarAdorno(c, w, h, tono);
  return a.px;
}

/** Cara ampliada del momento de la fusión: la letra más grande que cabe sin partir ni estrujar palabras. */
export function grabarGrande(c, w, h, { texto, tono }) {
  const chino = tono === "zh", caja = { ancho: w * AREA.ancho, alto: h * 0.84, chino };
  let min = w * 0.3;
  while (min > w * 0.1) {
    const a = ajustar(c, texto, { ...caja, min });
    if (a.px >= min && a.estrecho >= 1 && !a.lineas.some((l) => l.endsWith("-"))) break;
    min *= 0.94;
  }
  // Halo tenue alrededor de la letra: sobre el jade se vuelve sombra verde y despega el oro del fondo
  const a = ajustar(c, texto, { ...caja, min }), y0 = (h - a.lineas.length * a.alto) / 2 - (h - a.lineas.length * a.alto > h * 0.42 && h > w * 0.95 ? h * 0.05 : 0);
  c.save();
  c.font = a.fuente;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.filter = `blur(${w / 40}px)`;
  c.globalAlpha = 0.22;
  c.lineWidth = w / 14;
  c.lineJoin = "round";
  a.lineas.forEach((l, i) => c.strokeText(l, w / 2, y0 + (i + 0.54) * a.alto));
  c.restore();
  return grabar(c, w, h, { texto, tono, min });
}

/** Remate grabado al pie: nube (chino), hoja de bambú (gramática) o trazo con punto (español). */
function dibujarAdorno(c, w, h, tono) {
  c.save();
  c.translate(w / 2, h * 0.9);
  c.strokeStyle = c.fillStyle = TINTAS[tono];
  c.globalAlpha = 0.62;
  c.lineWidth = Math.max(1.2, w / 95);
  c.lineCap = "round";
  const u = w / 100;
  if (tono === "zh") {
    for (const [x, r] of [[-9, 4.5], [0, 6.5], [9, 4.5]]) { c.beginPath(); c.arc(x * u, 0, r * u, Math.PI, 0); c.stroke(); }
    c.beginPath(); c.moveTo(-22 * u, 0); c.lineTo(22 * u, 0); c.stroke();
  } else if (tono === "jade") {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 2 * u); c.quadraticCurveTo(s * 9 * u, -9 * u, s * 20 * u, -3 * u); c.quadraticCurveTo(s * 9 * u, 2 * u, 0, 2 * u); c.fill(); }
  } else {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5 * u, 0); c.lineTo(s * 18 * u, 0); c.stroke(); }
    c.beginPath(); c.arc(0, 0, 2 * u, 0, 7); c.fill();
  }
  c.restore();
}

const GLIFOS = [["中", "zh"], ["●", "jade"], ["福", "jade"], ["≡", "es"], ["龙", "zh"], ["●", "zh"], ["月", "es"], ["≡", "jade"]];
/** Caras de las maquetas de la entrada: honores, círculos y bambúes de un mahjong de verdad. */
export function grabarMaqueta(c, w, h, i) {
  const [g, tono] = GLIFOS[(i * 5) % GLIFOS.length];
  c.fillStyle = c.strokeStyle = TINTAS[tono];
  if (g === "●") {
    for (const [x, y] of [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]]) {
      c.lineWidth = w * 0.05;
      c.beginPath(); c.arc(w * x, h * y, w * 0.13, 0, 7); c.stroke();
      c.beginPath(); c.arc(w * x, h * y, w * 0.045, 0, 7); c.fill();
    }
  } else if (g === "≡") {
    for (const x of [0.28, 0.5, 0.72]) for (const y of [0.3, 0.7]) { c.beginPath(); c.roundRect(w * (x - 0.045), h * (y - 0.15), w * 0.09, h * 0.3, w * 0.045); c.fill(); }
  } else {
    c.font = `700 ${w * 0.66}px ${FUENTE_ZH}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(g, w / 2, h * 0.52);
  }
}
