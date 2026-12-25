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
function signo(c, carta, x, y, t, color, filo) {
  c.save();
  c.translate(x, y);
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [tinta, mas] of filo ? [[filo, t * 0.13], [color, 0]] : [[color, 0]]) {
    c.fillStyle = c.strokeStyle = tinta;
    if (carta.type === "skip") {
      c.lineWidth = t * 0.14 + mas;
      c.beginPath(); c.arc(0, 0, t * 0.36, 0, 7); c.moveTo(-t * 0.25, t * 0.25); c.lineTo(t * 0.25, -t * 0.25); c.stroke();
    } else if (carta.type === "reverse") {
      c.lineWidth = t * 0.13 + mas;
      for (const k of [1, -1]) {
        c.save(); c.scale(k, k); c.beginPath();
        c.moveTo(-t * 0.34, t * 0.02); c.quadraticCurveTo(-t * 0.34, -t * 0.22, -t * 0.08, -t * 0.22); c.lineTo(t * 0.32, -t * 0.22);
        c.moveTo(t * 0.16, -t * 0.4); c.lineTo(t * 0.34, -t * 0.22); c.lineTo(t * 0.16, -t * 0.04); c.stroke(); c.restore();
      }
    } else if (carta.type === "wild") {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const r = t * (i % 2 ? 0.19 : 0.44), g = (i * Math.PI) / 5 - Math.PI / 2; c[i ? "lineTo" : "moveTo"](Math.cos(g) * r, Math.sin(g) * r); }
      c.closePath(); c.fill(); if (mas) { c.lineWidth = mas; c.stroke(); }
    } else {
      const texto = { draw2: "+2", wild4: "+4" }[carta.type] || String(carta.value);
      c.font = `900 ${t}px Cinzel, Georgia, serif`;
      c.textAlign = "center"; c.textBaseline = "alphabetic";
      const m = c.measureText(texto), base = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      if (mas) { c.lineWidth = mas; c.strokeText(texto, 0, base); }
      c.fillText(texto, 0, base);
      if (carta.type === "number" && (carta.value === 6 || carta.value === 9)) { const e = mas / 2; c.fillRect(-t * 0.2 - e, t * 0.43 - e, t * 0.4 + e * 2, t * 0.07 + e * 2); }
    }
  }
  c.restore();
}

/* --- la ventana de la carta: un trozo de la pintura de su mundo (public/juegos/uno/carta-*.webp) --- */
export const ARTE = {};
let trayendo = null;
export const arteListo = () => (trayendo ||= Promise.all(["red", "green", "blue", "yellow"].map((k) => new Promise((ok) => { const i = new Image(); i.onload = () => { ARTE[k] = i; ok(); }; i.onerror = ok; i.src = `./juegos/uno/carta-${k}.webp`; }))));
/** Pinta el mundo de un palo cubriendo la caja; sin la imagen, su esmalte de color con el motivo. */
function ventana(c, palo, x, y, w, h) {
  const p = PALO[palo], i = ARTE[palo], g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, p.claro); g.addColorStop(1, p.hondo); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (!i) { c.globalAlpha = 0.22; pintarMotivo(c, palo, x + w * 0.7, y + h * 0.45, w * 0.24, "#fff3d0"); c.globalAlpha = 1; return; }
  const e = Math.max(w / i.width, h / i.height), iw = w / e, ih = h / e;
  c.drawImage(i, (i.width - iw) / 2, (i.height - ih) * 0.4, iw, ih, x, y, w, h);
}

const caja = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

/** Cara de una carta. w manda; h = w × PROPORCION. enPantalla: px a los que se verá (para no bajar de 13 px de letra mientras quepa).
 * hueco: de 0 a 1, la banda sin su palabra, encendida (mientras la palabra está fuera de la carta). */
export function dibujarCara(c, w, h, carta, enPantalla = 88, hueco = 0) {
  const p = PALO[carta.color], comodin = carta.color === "wild", b = banda(w), m = w * 0.045;
  c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h);
  // Ventana al mundo del palo; el comodín se asoma a los cuatro
  c.save();
  caja(c, m, m, w - m * 2, h - m * 2, w * 0.075); c.clip();
  if (comodin) {
    const cx = w / 2, cy = (m + b.y) / 2, L = w;
    [["yellow", -1, -1, 1, -1], ["blue", 1, -1, 1, 1], ["green", 1, 1, -1, 1], ["red", -1, 1, -1, -1]].forEach(([palo, x1, y1, x2, y2]) => {
      c.save(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + x1 * L, cy + y1 * L * 0.8); c.lineTo(cx + x2 * L, cy + y2 * L * 0.8); c.closePath(); c.clip();
      ventana(c, palo, m, m, w - m * 2, b.y - m); c.fillStyle = PALO[palo].claro; c.globalAlpha = 0.5; c.fillRect(0, 0, w, b.y); c.restore();
      c.strokeStyle = "#ffe6a4"; c.lineWidth = w * 0.012; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + x1 * L, cy + y1 * L * 0.8); c.stroke();
    });
  } else {
    ventana(c, carta.color, m, m, w - m * 2, b.y - m);
    // El color manda: velo del palo por la izquierda, donde va la cifra
    const v = c.createLinearGradient(m, 0, w * 0.86, 0); v.addColorStop(0, p.claro); v.addColorStop(0.42, p.claro + "b8"); v.addColorStop(1, p.claro + "00");
    c.fillStyle = v; c.fillRect(0, 0, w, b.y);
    const s = c.createLinearGradient(0, b.y - w * 0.3, 0, b.y); s.addColorStop(0, p.hondo + "00"); s.addColorStop(1, p.hondo + "c0"); c.fillStyle = s; c.fillRect(0, 0, w, b.y);
  }
  c.restore();
  c.strokeStyle = "rgba(255,230,160,.95)"; c.lineWidth = w * 0.01;
  caja(c, m * 1.7, m * 1.7, w - m * 3.4, h - m * 3.4, w * 0.052); c.stroke();
  // La cifra, enorme, y el sello del palo
  const medio = (m + b.y) / 2, marfil = c.createLinearGradient(0, -w * 0.25, 0, w * 0.25); marfil.addColorStop(0, "#ffffff"); marfil.addColorStop(1, "#ffe9b4");
  c.save(); c.shadowColor = "rgba(20,4,0,.5)"; c.shadowBlur = w * 0.04; c.shadowOffsetY = w * 0.02;
  signo(c, carta, comodin ? w / 2 : w * (carta.type === "draw2" ? 0.36 : 0.335), medio, w * (carta.type === "number" ? 0.62 : comodin ? 0.5 : carta.type === "draw2" ? 0.44 : 0.5), marfil, comodin ? "#3a1408" : p.hondo);
  c.restore();
  if (!comodin) {
    const x = w * 0.795, y = b.y - w * 0.165, r = w * 0.112;
    c.save(); c.shadowColor = "rgba(20,5,0,.5)"; c.shadowBlur = w * 0.03; c.shadowOffsetY = w * 0.012; c.beginPath(); c.arc(x, y, r * 1.13, 0, 7); c.fillStyle = "#e8b64a"; c.fill(); c.restore();
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = p.hondo; c.fill();
    pintarMotivo(c, carta.color, x, y, r * 0.66, "#fff3d6");
  }
  // Banda con la palabra entera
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

/** Dorso: noche de laca con los cuatro mundos en rosetón alrededor de una estrella de oro. */
export function dibujarDorso(c, w, h) {
  c.fillStyle = "#f7ead0"; c.fillRect(0, 0, w, h);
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
