// v34 · Dibujo de las cartas de UNO (lienzo 2D): sirve de textura en la mesa 3D y de imagen en la versión sin WebGL.
// Cada palo tiene color y motivo propio (llama, bambú, ola, sol) para que nunca dependa solo del color.
export const PALO = {
  red: { es: "Rojo", zh: "红色", motivo: "Llama", motivoZh: "火", lugar: "Montaña de las Llamas", lugarZh: "火焰山", claro: "#d8283c", hondo: "#8e0d20", tinta: "#8e0d20", luz: "#ff6a4a", pano: "#6d1420", hilo: "#ff9a6a" },
  green: { es: "Verde", zh: "绿色", motivo: "Bambú", motivoZh: "竹", lugar: "Bosque de bambú", lugarZh: "竹林", claro: "#2b9a66", hondo: "#0f5535", tinta: "#0d4d30", luz: "#5fe0a0", pano: "#0f4a33", hilo: "#9af0b8" },
  blue: { es: "Azul", zh: "蓝色", motivo: "Ola", motivoZh: "浪", lugar: "Palacio del Dragón", lugarZh: "龙宫", claro: "#2f6cc9", hondo: "#143a83", tinta: "#143a83", luz: "#74aaff", pano: "#17356f", hilo: "#a4c8ff" },
  yellow: { es: "Amarillo", zh: "黄色", motivo: "Sol", motivoZh: "日", lugar: "Palacio Celestial", lugarZh: "天宫", claro: "#e9ae34", hondo: "#a56b0c", tinta: "#6f4304", luz: "#ffd257", pano: "#c18d22", hilo: "#fff0b4" },
  wild: { es: "Comodín", zh: "万能牌", motivo: "", motivoZh: "", claro: "#4a2a1a", hondo: "#1d0e08", tinta: "#2a1209", luz: "#ffd98a", pano: "#3a2015", hilo: "#ffe6b0" },
};
export const PROPORCION = 1.42; // alto / ancho de la carta

export function nombreCarta(c) {
  const signo = { skip: "salto · 跳过", reverse: "cambio de sentido · 反转", draw2: "+2", wild: "elige color · 变色", wild4: "+4" }[c.type] || c.value;
  return `${PALO[c.color].es} ${signo}`;
}

/* --- motivos: contornos en una caja de −1 a 1 (y hacia abajo). M, L, C como en SVG --- */
const elipse = (cx, cy, rx, ry, giro = 0) => {
  const k = 0.5523, s = Math.sin(giro), o = Math.cos(giro), p = (x, y) => [cx + x * rx * o - y * ry * s, cy + x * rx * s + y * ry * o];
  return [["M", ...p(1, 0)], ["C", ...p(1, k), ...p(k, 1), ...p(0, 1)], ["C", ...p(-k, 1), ...p(-1, k), ...p(-1, 0)], ["C", ...p(-1, -k), ...p(-k, -1), ...p(0, -1)], ["C", ...p(k, -1), ...p(1, -k), ...p(1, 0)]];
};
const hoja = (x, y, largo, ancho, giro) => {
  const p = (a, b) => [x + a * largo * Math.cos(giro) - b * ancho * Math.sin(giro), y + a * largo * Math.sin(giro) + b * ancho * Math.cos(giro)];
  return [["M", ...p(0, 0)], ["C", ...p(0.25, -0.7), ...p(0.65, -0.6), ...p(1, 0)], ["C", ...p(0.65, 0.45), ...p(0.25, 0.55), ...p(0, 0)]];
};
const cana = (x, y0, y1, a) => [["M", x - a, y0], ["C", x - a * 0.65, (y0 + y1) / 2, x - a * 0.65, (y0 + y1) / 2, x - a, y1], ["L", x + a, y1], ["C", x + a * 0.65, (y0 + y1) / 2, x + a * 0.65, (y0 + y1) / 2, x + a, y0]];
const rayo = (i) => {
  const a = (i * Math.PI) / 6, p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r], largo = i % 2 ? 0.86 : 1;
  return [["M", ...p(0.62, -0.17)], ["L", ...p(largo, 0)], ["L", ...p(0.62, 0.17)]];
};
export const MOTIVO = {
  red: [
    [["M", 0.08, -1], ["C", 0.12, -0.6, 0.74, -0.28, 0.66, 0.36], ["C", 0.6, 0.8, 0.28, 1, 0, 1], ["C", -0.34, 1, -0.7, 0.76, -0.68, 0.28], ["C", -0.67, -0.08, -0.44, -0.2, -0.42, -0.58], ["C", -0.24, -0.44, -0.14, -0.24, -0.12, -0.04], ["C", 0.08, -0.3, 0.16, -0.62, 0.08, -1]],
  ],
  green: [
    cana(-0.3, 0.42, 0.98, 0.15), cana(-0.3, -0.22, 0.34, 0.14), cana(-0.3, -0.84, -0.3, 0.13),
    cana(0.24, 0.62, 0.98, 0.12), cana(0.24, 0.08, 0.54, 0.11),
    hoja(-0.12, -0.36, 0.95, 0.34, -0.45), hoja(-0.1, -0.24, 0.86, 0.32, 0.3), hoja(-0.46, -0.3, 0.6, 0.28, 3.75), hoja(-0.46, 0.38, 0.52, 0.26, 2.75),
  ],
  blue: [
    [["M", -1, 0.62], ["C", -0.86, -0.12, -0.42, -0.82, 0.22, -0.82], ["C", 0.74, -0.82, 0.98, -0.42, 0.86, -0.08], ["C", 0.78, 0.16, 0.46, 0.18, 0.38, -0.02], ["C", 0.56, -0.02, 0.6, -0.36, 0.28, -0.38], ["C", -0.04, -0.4, -0.12, 0.02, 0.1, 0.26], ["C", 0.34, 0.5, 0.74, 0.46, 1, 0.28], ["L", 1, 0.62], ["C", 0.5, 0.84, -0.4, 0.4, -1, 0.62]],
    [["M", -1, 0.76], ["C", -0.4, 0.54, 0.5, 0.98, 1, 0.76], ["L", 1, 0.94], ["C", 0.5, 1.12, -0.4, 0.72, -1, 0.94]],
    elipse(0.66, 0.24, 0.07, 0.07), elipse(-0.34, -0.84, 0.08, 0.08), elipse(-0.58, -0.6, 0.06, 0.06),
  ],
  yellow: [elipse(0, 0, 0.5, 0.5), ...Array.from({ length: 12 }, (_, i) => rayo(i))],
};
// Detalle interior: en la carta, en otro tono; en el relieve, en oro
export const DETALLE = {
  red: [[["M", 0.04, 0.12], ["C", 0.32, 0.36, 0.34, 0.8, 0, 0.82], ["C", -0.34, 0.8, -0.28, 0.42, 0.04, 0.12]]],
  green: [], blue: [], yellow: [elipse(0, 0, 0.3, 0.3)],
};

/** Recorre un contorno sobre cualquier cosa con moveTo/lineTo/bezierCurveTo (un lienzo o un Shape de three). */
export function recorrer(p, contorno, x = 0, y = 0, s = 1, sy = s) {
  for (const [o, ...n] of contorno) {
    const v = n.map((q, i) => (i % 2 ? y + q * sy : x + q * s));
    if (o === "M") p.moveTo(...v); else if (o === "L") p.lineTo(...v); else p.bezierCurveTo(...v);
  }
  p.closePath?.();
}
export const trazoSvg = (contorno) => contorno.map(([o, ...n]) => o + n.map((v) => v.toFixed(3)).join(" ")).join("") + "Z";

export function pintarMotivo(c, palo, x, y, s, color, detalle) {
  c.fillStyle = color;
  c.beginPath();
  for (const t of MOTIVO[palo]) recorrer(c, t, x, y, s);
  c.fill();
  if (!detalle) return;
  c.fillStyle = detalle;
  c.beginPath();
  for (const t of DETALLE[palo]) recorrer(c, t, x, y, s);
  c.fill();
}

/* --- texto: entero siempre; una palabra larguísima se parte por sílabas con guion --- */
const LETRA = "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif";
function partirPalabra(c, palabra, ancho) {
  const cortes = [];
  const re = /([aeiouáéíóúü])(?=(?:[bcdfgpt][lr]|ch|ll|rr|[bcdfghjklmnñpqrstvxyz])[aeiouáéíóúü])|([aeiouáéíóúü][nsrlcdpbgmx])(?=[bcdfghjklmnñpqrstvxyz][lrh]?[aeiouáéíóúü])/gi;
  for (const m of palabra.matchAll(re)) cortes.push(m.index + m[0].length);
  const trozos = [];
  let desde = 0;
  while (c.measureText(palabra.slice(desde)).width > ancho) {
    const sirve = cortes.filter((k) => k > desde + 1 && k < palabra.length - 1 && c.measureText(palabra.slice(desde, k) + "-").width <= ancho).pop();
    if (!sirve) break;
    trozos.push(palabra.slice(desde, sirve) + "-");
    desde = sirve;
  }
  trozos.push(palabra.slice(desde));
  return trozos;
}
function lineasDe(c, texto, ancho) {
  const lineas = [];
  let linea = "";
  for (const palabra of texto.split(/\s+/)) {
    const trozos = c.measureText(palabra).width > ancho ? partirPalabra(c, palabra, ancho) : [palabra];
    trozos.forEach((t, i) => {
      const prueba = linea && i === 0 ? `${linea} ${t}` : t;
      if (linea && (i > 0 || c.measureText(prueba).width > ancho)) { lineas.push(linea); linea = t; } else linea = prueba;
    });
  }
  lineas.push(linea);
  return lineas;
}
const viuda = (lineas) => lineas.length > 1 && lineas.some((l) => l.length === 1);
const RENGLON = 1.05; // interlínea de la palabra impresa
/**
 * Reparte la palabra en su banda, en uno, dos o tres renglones y siempre entera: la letra más grande que quepa. Si a la
 * mínima legible no cabe una palabra larga, se estrecha un poco la letra; luego baja hasta el suelo; y solo al final, guion.
 */
function componer(c, texto, y, ancho, alto, max, min, suelo) {
  const medir = (z, e, hueco = ancho) => {
    c.font = `800 ${z}px ${LETRA}`;
    const lineas = lineasDe(c, texto, hueco / e);
    return { z, e, lineas, partida: lineas.some((l) => l.endsWith("-")), cabe: ((lineas.length - 1) * RENGLON + 1) * z <= alto && lineas.every((l) => c.measureText(l).width * e <= hueco) };
  };
  const buscar = () => {
    let m;
    // con aire a los lados; tres renglones solo si en dos no llega a la mínima, y sin dejar una letra sola («Te presento / a»)
    for (const tope of [2, 3]) for (let z = max; z >= min; z -= 1) { m = medir(z, 1, ancho * 0.94); if (m.cabe && !m.partida && m.lineas.length <= tope && !viuda(m.lineas)) return m; }
    for (let e = 1; e >= ESTRECHA; e -= 0.02) { m = medir(min, e); if (m.cabe && !m.partida) return m; }
    for (let z = min; z >= suelo; z -= 1) { m = medir(z, ESTRECHA); if (m.cabe && !m.partida) return m; }
    for (let z = min; z >= suelo * 0.8; z -= 1) { m = medir(z, 1); if (m.cabe) return m; }
    return m;
  };
  const m = buscar();
  c.font = `800 ${m.z}px ${LETRA}`;
  return { ...m, y0: y - ((m.lineas.length - 1) * m.z * RENGLON) / 2 + m.z * 0.35 };
}
const ESTRECHA = 0.88;
/** Banda blanca de la palabra, en la unidad de w. */
export const banda = (w) => { const y = w * PROPORCION * 0.585; return { x: w * 0.045, y, w: w * 0.91, h: w * PROPORCION - y - w * 0.045 }; };
/** Cómo queda impresa la palabra: { z, e, lineas, partida }. Exportada también para medirla en las pruebas. */
export function componerPalabra(c, w, palabra, enPantalla) {
  const b = banda(w);
  return componer(c, palabra, b.y + b.h / 2 + w * 0.004, w * 0.885, b.h * 0.92, Math.round(w * 0.2), Math.ceil(w * Math.min(0.19, Math.max(0.118, 13.1 / enPantalla))), Math.round(w * Math.min(0.16, Math.max(0.1, 11.4 / enPantalla))));
}
/** Los trozos de la palabra tal como están impresos (para despegarlos de la carta): medidas en anchos de carta. */
export function trozosPalabra(palabra, w, enPantalla) {
  const c = document.createElement("canvas").getContext("2d"), { lineas, z, e, y0 } = componerPalabra(c, w, palabra, enPantalla), trozos = [];
  let desde = 0;
  lineas.forEach((linea, i) => {
    const izq = w / 2 - (c.measureText(linea).width * e) / 2;
    for (const m of linea.matchAll(/\S+/g)) {
      const guion = m[0].endsWith("-") && i < lineas.length - 1, texto = guion ? m[0].slice(0, -1) : m[0];
      const a = Math.max(0, palabra.indexOf(texto, desde)), x = izq + c.measureText(linea.slice(0, m.index)).width * e, ancho = c.measureText(texto).width * e;
      desde = a + texto.length;
      trozos.push({ texto, a, b: desde, x: (x + ancho / 2) / w, base: (y0 + i * z * RENGLON) / w, ancho: ancho / w, z: z / w });
    }
  });
  return trozos;
}

/** Cifra o signo de la carta. Con `filo`, primero un contorno oscuro: se lee sobre cualquier pintura. */
function signo(c, carta, x, y, t, color, filo, fino = 1, bisel = null) {
  c.save();
  c.translate(x, y);
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [tinta, mas] of filo ? [[filo, t * 0.13], [color, 0]] : [[color, 0]]) {
    c.fillStyle = c.strokeStyle = tinta;
    if (carta.type === "skip") {
      c.lineWidth = t * 0.14 * fino + mas;
      c.beginPath(); c.arc(0, 0, t * 0.36, 0, 7); c.moveTo(-t * 0.25, t * 0.25); c.lineTo(t * 0.25, -t * 0.25); c.stroke();
    } else if (carta.type === "reverse") {
      c.lineWidth = t * 0.13 * fino + mas;
      for (const k of [1, -1]) {
        c.save(); c.scale(k, k); c.beginPath();
        c.moveTo(-t * 0.34, t * 0.02); c.quadraticCurveTo(-t * 0.34, -t * 0.22, -t * 0.08, -t * 0.22); c.lineTo(t * 0.32, -t * 0.22);
        c.moveTo(t * 0.16, -t * 0.4); c.lineTo(t * 0.34, -t * 0.22); c.lineTo(t * 0.16, -t * 0.04); c.stroke(); c.restore();
      }
    } else if (carta.type === "wild") {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const r = t * (i % 2 ? 0.19 : 0.44), g = (i * Math.PI) / 5 - Math.PI / 2; c[i ? "lineTo" : "moveTo"](Math.cos(g) * r, Math.sin(g) * r); }
      c.closePath(); c.fill(); if (mas) { c.lineWidth = mas; c.stroke(); } if (bisel) { c.strokeStyle = bisel.tinta; c.lineWidth = bisel.borde; c.stroke(); }
    } else {
      const texto = { draw2: "+2", wild4: "+4" }[carta.type] || String(carta.value);
      c.font = `900 ${t}px Cinzel, Georgia, serif`;
      c.textAlign = "center"; c.textBaseline = "alphabetic";
      const m = c.measureText(texto), base = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      if (mas) { c.lineWidth = mas; c.strokeText(texto, 0, base); }
      c.fillText(texto, 0, base);
      if (bisel) { c.strokeStyle = bisel.tinta; c.lineWidth = bisel.borde; c.strokeText(texto, 0, base); }
      if (carta.type === "number" && (carta.value === 6 || carta.value === 9)) { const e = mas / 2; c.fillRect(-t * 0.2 - e, t * 0.43 - e, t * 0.4 + e * 2, t * 0.07 + e * 2); }
    }
  }
  c.restore();
}

/* --- la ventana de la carta: un trozo de la pintura de su mundo (public/juegos/uno/carta-*.webp) --- */
export const ARTE = {};
let trayendo = null;
export const arteListo = () => (trayendo ||= Promise.all(["red", "green", "blue", "yellow", "dragon"].map((k) => new Promise((ok) => { const i = new Image(); i.onload = () => { ARTE[k] = i; ok(); }; i.onerror = ok; i.src = `./juegos/uno/carta-${k}.webp`; }))));
/** Láminas del 3D: los cuatro mundos (2 × 2) y su profundidad. */
export const LAMINAS = ["./juegos/uno/cartas-mundos.webp", "./juegos/uno/cartas-hondo.webp"];
// El dragón de +2 y +4, teñido del color de la carta (o en oro), y su relieve en gris
const tenidos = {};
function dragonDe(palo) {
  const i = ARTE.dragon;
  if (!i) return null;
  if (tenidos[palo]) return tenidos[palo];
  const lienzo = () => { const l = document.createElement("canvas"); l.width = i.width; l.height = i.height; return l; }, a = lienzo(), b = lienzo(), ca = a.getContext("2d", { willReadFrequently: true });
  ca.drawImage(i, 0, 0);
  const d = ca.getImageData(0, 0, a.width, a.height), q = d.data, g = new ImageData(a.width, a.height), hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const [hondo, medio, claro] = { red: ["#2a0208", "#c8141e", "#ffdf86"], green: ["#02180e", "#128a50", "#fff0a8"], blue: ["#030d38", "#1c62d8", "#ffedb0"], yellow: ["#3a1602", "#e08a14", "#fff6c4"], wild: ["#2a0e02", "#c97a16", "#fff2b4"] }[palo].map(hex);
  for (let k = 0; k < q.length; k += 4) {
    const y = (q[k] * 0.36 + q[k + 1] * 0.52 + q[k + 2] * 0.12) / 255, [u, v, t] = y < 0.45 ? [hondo, medio, y / 0.45] : [medio, claro, Math.min(1, (y - 0.45) / 0.42)];
    for (let j = 0; j < 3; j++) { q[k + j] = u[j] + (v[j] - u[j]) * t; g.data[k + j] = 70 + y * 185; }
    g.data[k + 3] = q[k + 3];
  }
  ca.putImageData(d, 0, 0); b.getContext("2d").putImageData(g, 0, 0);
  return (tenidos[palo] = { color: a, relieve: b });
}
/** Pinta el mundo de un palo cubriendo la caja; sin la imagen, su esmalte de color con el motivo. */
function ventana(c, palo, x, y, w, h) {
  const p = PALO[palo], i = ARTE[palo], g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, p.claro); g.addColorStop(1, p.hondo); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (!i) { c.globalAlpha = 0.22; pintarMotivo(c, palo, x + w * 0.7, y + h * 0.45, w * 0.24, "#fff3d0"); c.globalAlpha = 1; return; }
  const e = Math.max(w / i.width, h / i.height), iw = w / e, ih = h / e;
  c.drawImage(i, (i.width - iw) / 2, (i.height - ih) * 0.4, iw, ih, x, y, w, h);
}

const caja = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

/* --- piezas en relieve: se dibujan igual en la cara (con su color) y en el relieve (en gris) --- */
const llama = (x, s, d) => [["M", x - s * 0.5, 0.02], ["C", x - s * 0.62, -s * 0.5, x - s * 0.05 * d, -s * 0.62, x + s * 0.2 * d, -s * 1.15], ["C", x + s * 0.24 * d, -s * 0.72, x + s * 0.66, -s * 0.5, x + s * 0.5, 0.02]];
const cresta = (x, s) => [["M", x - s * 0.75, 0.02], ["C", x - s * 0.6, -s * 0.55, x - s * 0.12, -s * 1.02, x + s * 0.3, -s * 0.86], ["C", x + s * 0.66, -s * 0.7, x + s * 0.58, -s * 0.3, x + s * 0.3, -s * 0.34], ["C", x + s * 0.12, -s * 0.38, x + s * 0.16, -s * 0.56, x + s * 0.3, -s * 0.54], ["C", x + s * 0.06, -s * 0.72, x - s * 0.1, -s * 0.2, x + s * 0.75, 0.02]];
/** Cenefa de cada mundo, posada en el filo de la banda (y = 0, hacia arriba en negativo; en anchos de carta). */
const CENEFA = {
  red: [0.1, 0.24, 0.37, 0.5, 0.62, 0.76, 0.9].map((x, i) => llama(x, [0.17, 0.12, 0.15, 0.1, 0.13, 0.11, 0.16][i], i % 2 ? 1 : -1)),
  green: [[0.05, 0.02, 0.26, 0.09, -0.95], [0.05, 0.02, 0.25, 0.09, -0.5], [0.12, 0.03, 0.24, 0.08, -0.16], [0.95, 0.02, 0.24, 0.09, 4.05], [0.95, 0.02, 0.25, 0.09, 3.62], [0.88, 0.03, 0.26, 0.08, 3.3]].map((a) => hoja(...a)),
  blue: [cresta(0.88, 0.13), cresta(0.7, 0.1), cresta(0.52, 0.12), cresta(0.33, 0.1), cresta(0.14, 0.15)],
  yellow: [[0.07, 0.085], [0.93, 0.085], [0.2, 0.06], [0.81, 0.06], [0.32, 0.075], [0.69, 0.07], [0.44, 0.05], [0.56, 0.055]].map(([x, t]) => elipse(x, 0.012, t * 1.15, t)),
  wild: [],
};
function trazar(c, contornos, x, y, s) { c.beginPath(); for (const t of contornos) recorrer(c, t, x, y, s); }
/** Rampa de relieve: la forma llena y, encima, trazos cada vez más finos y bajos por el borde; queda un bisel. */
function biselar(c, w, h, ancho, pintar) {
  const l = document.createElement("canvas"); l.width = w; l.height = h;
  const q = l.getContext("2d"), N = 9;
  pintar(q, "#fff", 0);
  q.globalCompositeOperation = "source-atop";
  for (let i = 0; i < N; i++) { const k = 1 - i / N, v = Math.round(255 * Math.sqrt(1 - (1 - k) * (1 - k))); pintar(q, `rgb(${v},${v},${v})`, ancho * k * 2, true); }
  c.drawImage(l, 0, 0);
}
const medidas = (w, carta) => {
  const comodin = carta.color === "wild", b = banda(w), m = w * 0.045, medio = (m + b.y) / 2, multa = carta.type === "draw2" || carta.type === "wild4";
  return { comodin, b, m, multa, sx: multa ? w * 0.29 : comodin ? w / 2 : w * 0.335, sy: multa ? medio - w * 0.03 : medio - (comodin ? 0 : w * 0.02), t: w * (carta.type === "number" ? 0.64 : carta.type === "wild" ? 0.56 : multa ? 0.4 : 0.52), gx: w * 0.815, gy: b.y - w * 0.065, gr: w * 0.112 };
};
const sitioDragon = (w, b) => ({ x: w * 0.335, y: b.y - w * 0.688, w: w * 0.72, h: w * 0.72 * (372 / 416) });

/** Cara de una carta. w manda; h = w × PROPORCION. enPantalla: px a los que se verá (para no bajar de 13 px de letra mientras quepa).
 * hueco: de 0 a 1, la banda sin su palabra, encendida (mientras la palabra está fuera de la carta). */
export function dibujarCara(c, w, h, carta, enPantalla = 88, hueco = 0) {
  const p = PALO[carta.color], { comodin, b, m, multa, sx, sy, t, gx, gy, gr } = medidas(w, carta), dragon = multa && dragonDe(carta.color);
  // Canto de esmalte del color del palo: el color se reconoce hasta de reojo
  const e = c.createLinearGradient(0, 0, w, h); e.addColorStop(0, p.claro); e.addColorStop(1, p.hondo); c.fillStyle = e; c.fillRect(0, 0, w, h);
  if (comodin) ["yellow", "blue", "green", "red"].forEach((q, i) => { c.fillStyle = PALO[q].claro; c.fillRect(i % 3 ? w / 2 : 0, i > 1 ? h / 2 : 0, w / 2, h / 2); });
  // Ventana al mundo del palo; el comodín se asoma a los cuatro
  c.save();
  caja(c, m, m, w - m * 2, h - m * 2, w * 0.06); c.clip();
  if (comodin) {
    const cx = w / 2, cy = (m + b.y) / 2, L = w;
    [["yellow", -1, -1, 1, -1], ["blue", 1, -1, 1, 1], ["green", 1, 1, -1, 1], ["red", -1, 1, -1, -1]].forEach(([palo, x1, y1, x2, y2]) => {
      c.save(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + x1 * L, cy + y1 * L * 0.8); c.lineTo(cx + x2 * L, cy + y2 * L * 0.8); c.closePath(); c.clip();
      ventana(c, palo, m, m, w - m * 2, b.y - m); c.fillStyle = PALO[palo].claro; c.globalAlpha = 0.35; c.fillRect(0, 0, w, b.y); c.restore();
      c.strokeStyle = "#ffe6a4"; c.lineWidth = w * 0.012; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + x1 * L, cy + y1 * L * 0.8); c.stroke();
    });
  } else {
    ventana(c, carta.color, m, m, w - m * 2, b.y - m);
    const v = c.createRadialGradient(sx, sy, w * 0.05, sx, sy, w * 0.62); v.addColorStop(0, p.claro + "d0"); v.addColorStop(1, p.claro + "00");
    c.fillStyle = v; c.fillRect(0, 0, w, b.y);
  }
  c.restore();
  // Banda con la palabra entera
  c.save(); caja(c, b.x, b.y, b.w, b.h, [0, 0, w * 0.06, w * 0.06]); c.clip();
  const marfilBanda = c.createLinearGradient(0, b.y, 0, b.y + b.h); marfilBanda.addColorStop(0, "#fffdf6"); marfilBanda.addColorStop(1, "#fbedcd"); c.fillStyle = marfilBanda; c.fillRect(0, b.y, w, b.h);
  if (hueco) {
    // El sitio de la palabra: rehundido y encendido por dentro
    c.globalAlpha = hueco;
    const luz = c.createRadialGradient(w / 2, b.y + b.h / 2, w * 0.03, w / 2, b.y + b.h / 2, w * 0.52);
    luz.addColorStop(0, "#fff6cf"); luz.addColorStop(0.45, "#ffd766"); luz.addColorStop(1, p.hondo);
    c.fillStyle = luz; c.fillRect(0, b.y, w, b.h);
    c.shadowColor = "rgba(30,6,0,.75)"; c.shadowBlur = w * 0.05; c.shadowOffsetY = w * 0.02;
    c.strokeStyle = "rgba(60,14,4,.9)"; c.lineWidth = w * 0.02; caja(c, b.x, b.y, b.w, b.h, [0, 0, w * 0.06, w * 0.06]); c.stroke();
    c.shadowColor = "transparent"; c.globalAlpha = 1;
  }
  c.restore();
  // Dragón, cenefa y marco de oro
  if (dragon) { const s = sitioDragon(w, b); c.save(); c.shadowColor = "rgba(20,4,0,.6)"; c.shadowBlur = w * 0.04; c.shadowOffsetX = -w * 0.012; c.shadowOffsetY = w * 0.012; recorteDragon(c, w, b); c.drawImage(dragon.color, s.x, s.y, s.w, s.h); c.restore(); }
  c.save(); caja(c, m, 0, w - m * 2, b.y + w * 0.03, 0); c.clip();
  if (!multa) { const g = c.createLinearGradient(0, b.y - w * 0.17, 0, b.y); g.addColorStop(0, p.luz); g.addColorStop(0.55, p.claro); g.addColorStop(1, p.hondo); for (const t1 of CENEFA[carta.color]) { trazar(c, [t1], 0, b.y, w); c.fillStyle = g; c.fill(); c.strokeStyle = "#ffdf8c"; c.lineWidth = w * 0.011; c.stroke(); } }
  c.restore();
  const metal = c.createLinearGradient(0, 0, w, h); ["#ffe9a6", "#d99a2b", "#fff0bd", "#c98620", "#ffe08c"].forEach((q, i) => metal.addColorStop(i / 4, q));
  c.strokeStyle = metal; c.lineWidth = w * 0.022; caja(c, m, m, w - m * 2, h - m * 2, w * 0.06); c.stroke();
  c.fillStyle = metal; c.fillRect(m, b.y - w * 0.011, w - m * 2, w * 0.022);
  // La cifra, enorme, y la gema del palo
  const marfil = c.createLinearGradient(0, -t * 0.42, 0, t * 0.42); marfil.addColorStop(0, "#ffffff"); marfil.addColorStop(0.5, "#fff3cf"); marfil.addColorStop(1, "#ffcf66");
  c.save(); c.shadowColor = "rgba(20,4,0,.55)"; c.shadowBlur = w * 0.04; c.shadowOffsetY = w * 0.02;
  signo(c, carta, sx, sy, t, marfil, comodin ? "#3a1408" : p.hondo);
  c.restore();
  if (!comodin) {
    c.save(); c.shadowColor = "rgba(20,5,0,.5)"; c.shadowBlur = w * 0.03; c.shadowOffsetY = w * 0.012; c.beginPath(); c.arc(gx, gy, gr * 1.16, 0, 7); c.fillStyle = metal; c.fill(); c.restore();
    const g = c.createRadialGradient(gx - gr * 0.3, gy - gr * 0.4, gr * 0.1, gx, gy, gr); g.addColorStop(0, p.luz); g.addColorStop(0.45, p.claro); g.addColorStop(1, p.hondo);
    c.beginPath(); c.arc(gx, gy, gr, 0, 7); c.fillStyle = g; c.fill();
    pintarMotivo(c, carta.color, gx, gy, gr * 0.64, "#fff6de");
  }
  if (carta.word && hueco < 1) {
    const { lineas, z, e: es, y0 } = componerPalabra(c, w, carta.word, enPantalla);
    c.fillStyle = "#2b1510"; c.globalAlpha = 1 - hueco; c.textAlign = "center"; c.textBaseline = "alphabetic";
    lineas.forEach((l, i) => { c.save(); c.translate(w / 2, y0 + i * z * RENGLON); c.scale(es, 1); c.fillText(l, 0, 0); c.restore(); });
    c.globalAlpha = 1;
  }
}
/** El dragón sale de la banda y se asoma un poco por fuera del marco. */
function recorteDragon(c, w, b) { c.beginPath(); c.rect(0, 0, w * 0.985, b.y); c.clip(); }

/** Relieve de la cara (sirve para todas las cartas del mismo signo): rojo = altura, verde = oro, azul = ventana al mundo. */
export function dibujarRelieve(c, w, h, carta) {
  const { comodin, b, m, multa, sx, sy, t, gx, gy, gr } = medidas(w, carta), dragon = multa && dragonDe(carta.color);
  const capa = (tinta, pintar) => {
    const l = document.createElement("canvas"); l.width = w; l.height = h;
    const q = l.getContext("2d"); q.fillStyle = "#000"; q.fillRect(0, 0, w, h); pintar(q);
    q.globalCompositeOperation = "multiply"; q.fillStyle = tinta; q.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter"; c.drawImage(l, 0, 0);
  };
  const marco = (q, tinta, mas) => { q.strokeStyle = q.fillStyle = tinta; q.lineWidth = w * 0.022 * mas; caja(q, m, m, w - m * 2, h - m * 2, w * 0.06); q.stroke(); q.fillRect(m, b.y - w * 0.011 * mas, w - m * 2, w * 0.022 * mas); };
  const cenefa = (q, tinta, borde) => { q.save(); caja(q, m, 0, w - m * 2, b.y, 0); q.clip(); for (const t1 of CENEFA[carta.color]) { trazar(q, [t1], 0, b.y, w); q.fillStyle = tinta; q.fill(); if (borde) { q.strokeStyle = tinta; q.lineWidth = borde; q.stroke(); } } q.restore(); };
  c.fillStyle = "#000"; c.fillRect(0, 0, w, h);
  capa("#f00", (q) => {
    if (!multa) for (const t1 of CENEFA[carta.color]) biselar(q, w, h, w * 0.03, (k, tinta, borde, solo) => { k.save(); caja(k, m, 0, w - m * 2, b.y, 0); k.clip(); trazar(k, [t1], 0, b.y, w); if (solo) { k.strokeStyle = tinta; k.lineWidth = borde; k.stroke(); } else { k.fillStyle = tinta; k.fill(); } k.restore(); });
    for (let i = 0; i < 6; i++) { const v = Math.round(255 * Math.sqrt(1 - Math.pow(1 - (i + 1) / 6, 2))); marco(q, `rgb(${v},${v},${v})`, 1 - i / 6); }
    if (dragon) { const s = sitioDragon(w, b); q.save(); recorteDragon(q, w, b); q.drawImage(dragon.relieve, s.x, s.y, s.w, s.h); q.restore(); }
    // Contorno hundido y cifra con bisel
    signo(q, carta, sx, sy, t, "#000", "#000");
    if (carta.type === "skip" || carta.type === "reverse") for (let i = 0; i < 9; i++) { const v = Math.round(255 * Math.sqrt(1 - Math.pow(1 - (i + 1) / 9, 2))); signo(q, carta, sx, sy, t, `rgb(${v},${v},${v})`, 0, 1 - i / 9); }
    else biselar(q, w, h, t * 0.055, (k, tinta, borde, solo) => signo(k, carta, sx, sy, t, solo ? "rgba(0,0,0,0)" : tinta, 0, 1, solo && { tinta, borde }));
    if (!comodin) {
      for (let i = 0; i < 5; i++) { const v = 90 + i * 40; q.beginPath(); q.arc(gx, gy, gr * (1.16 - i * 0.025), 0, 7); q.fillStyle = `rgb(${v},${v},${v})`; q.fill(); }
      const g = q.createRadialGradient(gx, gy, 0, gx, gy, gr); for (let i = 0; i <= 8; i++) { const v = Math.round(60 + 195 * Math.sqrt(1 - (i / 8) ** 2)); g.addColorStop(i / 8, `rgb(${v},${v},${v})`); }
      q.beginPath(); q.arc(gx, gy, gr, 0, 7); q.fillStyle = g; q.fill();
    }
  });
  capa("#0f0", (q) => {
    marco(q, "#fff", 1);
    if (dragon) { const s = sitioDragon(w, b); q.save(); recorteDragon(q, w, b); q.globalAlpha = 0.45; q.drawImage(dragon.relieve, s.x, s.y, s.w, s.h); q.restore(); }
    signo(q, carta, sx, sy, t, "#5a5a5a", "#000");
    if (!comodin) { q.fillStyle = "#fff"; q.beginPath(); q.arc(gx, gy, gr * 1.16, 0, 7); q.fill(); q.fillStyle = "#222"; q.beginPath(); q.arc(gx, gy, gr, 0, 7); q.fill(); }
  });
  capa("#00f", (q) => {
    q.save(); caja(q, m, m, w - m * 2, h - m * 2, w * 0.06); q.clip(); q.fillStyle = "#fff"; q.fillRect(0, 0, w, b.y); q.restore();
    marco(q, "#000", 1.15); if (!multa) cenefa(q, "#000", w * 0.012);
    if (dragon) { const s = sitioDragon(w, b); const l = document.createElement("canvas"); l.width = w; l.height = h; const k = l.getContext("2d"); recorteDragon(k, w, b); k.drawImage(dragon.color, s.x, s.y, s.w, s.h); k.globalCompositeOperation = "source-in"; k.fillStyle = "#000"; k.fillRect(0, 0, w, h); q.drawImage(l, 0, 0); }
    signo(q, carta, sx, sy, t, "#000", "#000");
    if (!comodin) { q.beginPath(); q.arc(gx, gy, gr * 1.18, 0, 7); q.fillStyle = "#000"; q.fill(); }
  });
  c.globalCompositeOperation = "source-over";
}
/** Relieve del dorso: rayos, filetes, estrella y las cuatro gemas. */
export function dibujarRelieveDorso(c, w, h) {
  const l = document.createElement("canvas"); l.width = w; l.height = h; dibujarDorso(l.getContext("2d"), w, h, true);
  c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.drawImage(l, 0, 0);
}

/** Dorso: noche de laca con los cuatro mundos en rosetón alrededor de una estrella de oro. */
export function dibujarDorso(c, w, h, relieve) {
  if (relieve) { // rojo = altura, verde = oro
    const m = w * 0.05, cx = w / 2, cy = h / 2;
    c.strokeStyle = "#ff0"; c.lineWidth = w * 0.014; caja(c, m * 1.9, m * 1.9, w - m * 3.8, h - m * 3.8, w * 0.045); c.stroke();
    c.strokeStyle = "#770"; c.lineWidth = w * 0.007; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * w * 0.4, cy + Math.sin(a) * w * 0.4); c.lineTo(cx + Math.cos(a) * w * 0.8, cy + Math.sin(a) * w * 0.8); c.stroke(); }
    c.strokeStyle = "#ff0"; for (const [r, a] of [[0.385, 0.016], [0.355, 0.006]]) { c.lineWidth = w * a; c.beginPath(); c.arc(cx, cy, w * r, 0, 7); c.stroke(); }
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, x = cx + Math.cos(a) * w * 0.215, y = cy + Math.sin(a) * w * 0.215, g = c.createRadialGradient(x, y, 0, x, y, w * 0.103); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgb(${Math.round(40 + 215 * Math.sqrt(1 - (k / 8) ** 2))},30,0)`); c.beginPath(); c.arc(x, y, w * 0.118, 0, 7); c.fillStyle = "#ff0"; c.fill(); c.beginPath(); c.arc(x, y, w * 0.103, 0, 7); c.fillStyle = g; c.fill(); }
    signo(c, { type: "wild" }, cx, cy, w * 0.2, "#ff0");
    return;
  }
  const canto = c.createLinearGradient(0, 0, w, h); ["#ffe9a6", "#d99a2b", "#fff0bd", "#c98620", "#ffe08c"].forEach((q, i) => canto.addColorStop(i / 4, q)); c.fillStyle = canto; c.fillRect(0, 0, w, h);
  const m = w * 0.05, cx = w / 2, cy = h / 2;
  c.save(); caja(c, m, m, w - 2 * m, h - 2 * m, w * 0.07); c.clip();
  const g = c.createRadialGradient(cx, cy, w * 0.05, cx, cy, h * 0.6); g.addColorStop(0, "#5a1430"); g.addColorStop(0.55, "#2c0a26"); g.addColorStop(1, "#14061c");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(242,193,78,.28)"; c.lineWidth = w * 0.007;
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * w * 0.4, cy + Math.sin(a) * w * 0.4); c.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w); c.stroke(); }
  c.restore();
  c.strokeStyle = "#e6b04a"; c.lineWidth = w * 0.014; caja(c, m * 1.9, m * 1.9, w - m * 3.8, h - m * 3.8, w * 0.045); c.stroke();
  for (const [r, a] of [[0.385, 0.016], [0.355, 0.006]]) { c.lineWidth = w * a; c.beginPath(); c.arc(cx, cy, w * r, 0, 7); c.stroke(); }
  ["yellow", "blue", "green", "red"].forEach((q, i) => {
    const a = (i * Math.PI) / 2 - Math.PI / 2, x = cx + Math.cos(a) * w * 0.215, y = cy + Math.sin(a) * w * 0.215;
    c.beginPath(); c.arc(x, y, w * 0.118, 0, 7); c.fillStyle = "#e6b04a"; c.fill();
    c.beginPath(); c.arc(x, y, w * 0.103, 0, 7); c.fillStyle = PALO[q].claro; c.fill();
    pintarMotivo(c, q, x, y, w * 0.066, "#fff3d6");
  });
  signo(c, { type: "wild" }, cx, cy, w * 0.2, "#ffd977");
}

/** Las letras tienen que estar cargadas antes de pintar en un lienzo. */
export const letrasListas = () => Promise.all([arteListo(), document.fonts?.load?.("800 40px 'Plus Jakarta Sans'", "¿Qué?"), document.fonts?.load?.("900 40px Cinzel", "0")]).catch(() => {});
