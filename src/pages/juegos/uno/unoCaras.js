// v34 · Dibujo de las cartas de UNO (lienzo 2D): sirve de textura en la mesa 3D y de imagen en la versión sin WebGL.
// Cada palo tiene color y motivo propio (llama, bambú, ola, sol) para que nunca dependa solo del color.
export const PALO = {
  red: { es: "Rojo", zh: "红色", motivo: "Llama", motivoZh: "火", claro: "#d8283c", hondo: "#8e0d20", tinta: "#8e0d20", luz: "#ff6a4a", pano: "#6d1420", hilo: "#ff9a6a" },
  green: { es: "Verde", zh: "绿色", motivo: "Bambú", motivoZh: "竹", claro: "#2b9a66", hondo: "#0f5535", tinta: "#0d4d30", luz: "#5fe0a0", pano: "#0f4a33", hilo: "#9af0b8" },
  blue: { es: "Azul", zh: "蓝色", motivo: "Ola", motivoZh: "浪", claro: "#2f6cc9", hondo: "#143a83", tinta: "#143a83", luz: "#74aaff", pano: "#17356f", hilo: "#a4c8ff" },
  yellow: { es: "Amarillo", zh: "黄色", motivo: "Sol", motivoZh: "日", claro: "#e9ae34", hondo: "#a56b0c", tinta: "#6f4304", luz: "#ffd257", pano: "#c18d22", hilo: "#fff0b4" },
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

function signo(c, carta, x, y, t, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = c.strokeStyle = color;
  c.lineCap = "round"; c.lineJoin = "round";
  if (carta.type === "skip") {
    c.lineWidth = t * 0.15;
    c.beginPath(); c.arc(0, 0, t * 0.36, 0, 7); c.moveTo(-t * 0.25, t * 0.25); c.lineTo(t * 0.25, -t * 0.25); c.stroke();
  } else if (carta.type === "reverse") {
    c.lineWidth = t * 0.13;
    for (const k of [1, -1]) {
      c.save(); c.scale(k, k); c.beginPath();
      c.moveTo(-t * 0.34, t * 0.02); c.quadraticCurveTo(-t * 0.34, -t * 0.22, -t * 0.08, -t * 0.22); c.lineTo(t * 0.32, -t * 0.22);
      c.moveTo(t * 0.16, -t * 0.4); c.lineTo(t * 0.34, -t * 0.22); c.lineTo(t * 0.16, -t * 0.04); c.stroke(); c.restore();
    }
  } else {
    const texto = { draw2: "+2", wild4: "+4" }[carta.type] || String(carta.value);
    c.font = `900 ${t}px Cinzel, Georgia, serif`;
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    const m = c.measureText(texto);
    c.fillText(texto, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    if (carta.type === "number" && (carta.value === 6 || carta.value === 9)) c.fillRect(-t * 0.2, t * 0.43, t * 0.4, t * 0.07);
  }
  c.restore();
}

function rueda(c, x, y, r) {
  ["red", "blue", "green", "yellow"].forEach((p, i) => {
    c.save(); c.translate(x, y); c.rotate((i * Math.PI) / 2);
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -Math.PI, -Math.PI / 2); c.closePath();
    c.fillStyle = PALO[p].claro; c.fill(); c.strokeStyle = "#fff6dc"; c.lineWidth = r * 0.06; c.stroke();
    c.rotate((-i * Math.PI) / 2);
    const a = Math.PI * 1.25 + (i * Math.PI) / 2;
    pintarMotivo(c, p, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.24, "#fff6dc");
    c.restore();
  });
}

const caja = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

/** Cara de una carta. w manda; h = w × PROPORCION. enPantalla: px a los que se verá (para no bajar de 13 px de letra mientras quepa).
 * hueco: de 0 a 1, la banda sin su palabra, encendida (mientras la palabra está fuera de la carta). */
export function dibujarCara(c, w, h, carta, enPantalla = 88, hueco = 0) {
  const p = PALO[carta.color], comodin = carta.color === "wild";
  c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h);
  // Marco de esmalte con el motivo del palo repetido tono sobre tono
  const m = w * 0.045;
  c.save();
  caja(c, m, m, w - m * 2, h - m * 2, w * 0.075); c.clip();
  const g = c.createLinearGradient(0, 0, w * 0.5, h); g.addColorStop(0, p.claro); g.addColorStop(1, p.hondo);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalAlpha = comodin ? 0.35 : 0.2;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) {
    const palo = comodin ? ["red", "green", "blue", "yellow"][(i + j) % 4] : carta.color;
    pintarMotivo(c, palo, (i + (j % 2 ? 0.5 : 0)) * w * 0.25, w * 0.12 + j * w * 0.22, w * 0.075, comodin ? PALO[palo].claro : "#fff3d0");
  }
  c.globalAlpha = 1;
  c.restore();
  c.strokeStyle = "rgba(255,226,150,.85)"; c.lineWidth = w * 0.009;
  caja(c, m * 1.65, m * 1.65, w - m * 3.3, h - m * 3.3, w * 0.055); c.stroke();
  // Medallón
  const cx = w * 0.56, cy = h * 0.335, r = w * 0.3;
  c.save(); c.shadowColor = "rgba(20,5,0,.45)"; c.shadowBlur = w * 0.04; c.shadowOffsetX = w * 0.008; c.shadowOffsetY = w * 0.018;
  c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = "#d9a53a"; c.fill(); c.restore();
  const gm = c.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r); gm.addColorStop(0, "#fffdf6"); gm.addColorStop(1, "#f3e3bf");
  c.beginPath(); c.arc(cx, cy, r * 0.92, 0, 7); c.fillStyle = gm; c.fill();
  c.beginPath(); c.arc(cx, cy, r * 0.83, 0, 7); c.strokeStyle = "rgba(170,116,24,.55)"; c.lineWidth = w * 0.007; c.stroke();
  if (carta.type === "wild") rueda(c, cx, cy, r * 0.76);
  else {
    if (!comodin) { c.globalAlpha = 0.13; pintarMotivo(c, carta.color, cx, cy, r * 0.72, p.tinta); c.globalAlpha = 1; }
    signo(c, carta, cx, cy, r * (carta.type === "number" ? 1.4 : comodin || carta.type === "draw2" ? 1.02 : 1.25), p.tinta);
  }
  // Pestaña de la esquina: es lo que se ve cuando las cartas se solapan
  c.save(); c.shadowColor = "rgba(20,5,0,.35)"; c.shadowBlur = w * 0.02; c.shadowOffsetY = w * 0.008;
  caja(c, w * 0.045, w * 0.045, w * 0.235, w * 0.46, [w * 0.075, 0, w * 0.075, 0]); c.fillStyle = "#fffaf0"; c.fill(); c.restore();
  if (carta.type === "wild") rueda(c, w * 0.16, w * 0.165, w * 0.085); else signo(c, carta, w * 0.16, w * 0.165, w * (carta.type === "number" ? 0.21 : 0.15), p.tinta);
  if (comodin) ["red", "green", "blue", "yellow"].forEach((q, i) => pintarMotivo(c, q, w * (0.115 + (i % 2) * 0.092), w * (0.33 + (i >> 1) * 0.095), w * 0.04, PALO[q].claro));
  else pintarMotivo(c, carta.color, w * 0.16, w * 0.375, w * 0.078, p.claro, "#fffaf0");
  // Banda con la palabra entera
  const b = banda(w);
  c.save(); caja(c, b.x, b.y, b.w, b.h, [0, 0, w * 0.075, w * 0.075]); c.clip();
  c.fillStyle = "#fffaf0"; c.fillRect(0, b.y, w, b.h);
  if (hueco) {
    // El sitio de la palabra: rehundido y encendido por dentro
    c.globalAlpha = hueco;
    const luz = c.createRadialGradient(w / 2, b.y + b.h / 2, w * 0.03, w / 2, b.y + b.h / 2, w * 0.52);
    luz.addColorStop(0, "#fff6cf"); luz.addColorStop(0.45, "#ffd766"); luz.addColorStop(1, p.hondo);
    c.fillStyle = luz; c.fillRect(0, b.y, w, b.h);
    c.shadowColor = "rgba(30,6,0,.75)"; c.shadowBlur = w * 0.05; c.shadowOffsetY = w * 0.02;
    c.strokeStyle = "rgba(60,14,4,.9)"; c.lineWidth = w * 0.02; caja(c, b.x, b.y, b.w, b.h, [0, 0, w * 0.075, w * 0.075]); c.stroke();
    c.shadowColor = "transparent"; c.globalAlpha = 1;
  }
  c.fillStyle = "#d9a53a"; c.fillRect(0, b.y, w, w * 0.014);
  c.restore();
  if (carta.word && hueco < 1) {
    const { lineas, z, e, y0 } = componerPalabra(c, w, carta.word, enPantalla);
    c.fillStyle = "#2b1510"; c.globalAlpha = 1 - hueco; c.textAlign = "center"; c.textBaseline = "alphabetic";
    lineas.forEach((l, i) => { c.save(); c.translate(w / 2, y0 + i * z * RENGLON); c.scale(e, 1); c.fillText(l, 0, 0); c.restore(); });
    c.globalAlpha = 1;
  }
}

/** Dorso: laca roja con enrejado y sello de oro. */
export function dibujarDorso(c, w, h) {
  c.fillStyle = "#f7ead0"; c.fillRect(0, 0, w, h);
  const m = w * 0.05;
  c.save(); caja(c, m, m, w - 2 * m, h - 2 * m, w * 0.07); c.clip();
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#b81430"); g.addColorStop(1, "#6d0818");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(242,193,78,.42)"; c.lineWidth = w * 0.01;
  const t = w * 0.15;
  for (let j = -1; j < 12; j++) for (let i = -1; i < 9; i++) {
    const x = i * t + (j % 2 ? t / 2 : 0), y = j * t * 0.86;
    c.beginPath(); c.arc(x, y, t * 0.5, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, t * 0.26, 0, 7); c.stroke();
  }
  c.restore();
  c.strokeStyle = "#e6b04a"; c.lineWidth = w * 0.014; caja(c, m * 1.9, m * 1.9, w - m * 3.8, h - m * 3.8, w * 0.045); c.stroke();
  const r = w * 0.27;
  c.beginPath(); c.arc(w / 2, h / 2, r, 0, 7); c.fillStyle = "#e9b84e"; c.fill();
  c.beginPath(); c.arc(w / 2, h / 2, r * 0.87, 0, 7); c.fillStyle = "#8e0d20"; c.fill();
  c.fillStyle = "#ffe2a0"; c.font = `700 ${r * 1.12}px 'Noto Serif SC', 'Songti SC', 'Noto Sans SC', serif`;
  c.textAlign = "center"; c.textBaseline = "alphabetic";
  const q = c.measureText("牌"); c.fillText("牌", w / 2, h / 2 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2);
}

/** Las letras tienen que estar cargadas antes de pintar en un lienzo. */
export const letrasListas = () => Promise.all([document.fonts?.load?.("800 40px 'Plus Jakarta Sans'", "¿Qué?"), document.fonts?.load?.("900 40px Cinzel", "0")]).catch(() => {});
