// v34 · Materiales de las mesas de juego: texturas dibujadas por código (nada descargado) y geometrías de cartas y fichas.
import {
  CanvasTexture, ExtrudeGeometry, Float32BufferAttribute, MeshPhysicalMaterial, MeshStandardMaterial,
  RepeatWrapping, Shape, SRGBColorSpace, NoColorSpace,
} from "three";

/** Azar con semilla: la mesa es siempre la misma mesa. */
export function azar(semilla = 7) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lienzo → textura. `dibujar(ctx, ancho, alto)`. `datos`: true para rugosidad o relieve (sin sRGB). */
export function textura(ancho, alto, dibujar, { repetir, datos = false, anisotropia = 8 } = {}) {
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  dibujar(lienzo.getContext("2d"), ancho, alto);
  const t = new CanvasTexture(lienzo);
  t.colorSpace = datos ? NoColorSpace : SRGBColorSpace;
  t.anisotropy = anisotropia;
  if (repetir) {
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(...[].concat(repetir, repetir).slice(0, 2));
  }
  return t;
}

/** Rectángulo redondeado (para dibujar caras de cartas y fichas). */
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

/** Escribe un texto entero dentro de una caja: parte en líneas y reduce la letra; nunca pone «…». Devuelve el alto usado. */
export function escribir(c, texto, { x, y, ancho, alto, max = 80, min = 14, fuente = "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif", peso = 800, interlinea = 1.12, centroV = true }) {
  const partes = /[㐀-鿿]/.test(texto) ? texto.match(/[A-Za-zÀ-ÿ0-9¿¡?!.,]+|./gu) || [] : null;
  const unir = partes ? "" : " ";
  const trozos = partes || String(texto).split(/\s+/);
  for (let px = max; ; px -= 2) {
    c.font = `${peso} ${px}px ${fuente}`;
    const lineas = [];
    let linea = "";
    for (const t of trozos) {
      const prueba = linea ? linea + unir + t : t;
      if (linea && c.measureText(prueba).width > ancho) { lineas.push(linea); linea = t; } else linea = prueba;
    }
    lineas.push(linea);
    const total = lineas.length * px * interlinea;
    if ((total <= alto && lineas.every((l) => c.measureText(l).width <= ancho)) || px <= min) {
      c.textAlign = "center";
      c.textBaseline = "middle";
      const y0 = centroV ? y - total / 2 : y;
      lineas.forEach((l, i) => c.fillText(l, x, y0 + (i + 0.5) * px * interlinea));
      return total;
    }
  }
}

function ruido(c, w, h, fuerza, semilla = 3) {
  const d = c.getImageData(0, 0, w, h), r = azar(semilla);
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (r() - 0.5) * fuerza;
    d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n;
  }
  c.putImageData(d, 0, 0);
}

/** Tapete de seda: trama fina con nubes imperiales tejidas tono sobre tono. */
export function texSeda(color = "#17543c", hilo = "rgba(255,236,180,.13)") {
  return textura(1024, 1024, (c, w, h) => {
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    const paso = 256;
    c.lineCap = "round";
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(i * paso + (j % 2 ? 0 : paso / 2) + 0, j * paso + paso / 2);
      for (const dx of [0, -w, w]) {
        c.save();
        c.translate(dx, 0);
        c.strokeStyle = hilo;
        c.lineWidth = 5;
        for (const [x, y, r] of [[-34, 0, 26], [8, -16, 34], [48, 2, 24]]) {
          for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x, y, r - k * 9, Math.PI * 0.95, Math.PI * 2.35); c.stroke(); }
        }
        c.beginPath(); c.moveTo(-92, 28); c.quadraticCurveTo(0, 44, 100, 24); c.stroke();
        c.restore();
      }
      c.restore();
    }
    for (let y = 0; y < h; y += 3) { c.fillStyle = y % 6 ? "rgba(255,255,255,.028)" : "rgba(0,0,0,.07)"; c.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 4) { c.fillStyle = "rgba(0,0,0,.035)"; c.fillRect(x, 0, 1, h); }
    ruido(c, w, h, 13);
  }, { repetir: 1 });
}

/** Madera oscura (hongmu) con veta. */
export function texMadera(base = "#4a1d12", veta = "24,6,4") {
  return textura(1024, 512, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    const r = azar(21);
    for (let i = 0; i < 230; i++) {
      const y0 = r() * h, a = 3 + r() * 12, f = 0.002 + r() * 0.004, fase = r() * 6;
      c.strokeStyle = r() > 0.3 ? `rgba(${veta},${0.05 + r() * 0.17})` : `rgba(255,170,110,${0.02 + r() * 0.05})`;
      c.lineWidth = 0.6 + r() * 2.6;
      c.beginPath();
      for (let x = 0; x <= w; x += 16) c.lineTo(x, y0 + Math.sin(x * f + fase) * a);
      c.stroke();
    }
    ruido(c, w, h, 12, 5);
  }, { repetir: [2, 1] });
}

export const laca = (color = "#8f0c21", extra) => new MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 0.7, ...extra });
export const oro = (extra) => new MeshStandardMaterial({ color: "#e0a93c", metalness: 1, roughness: 0.27, envMapIntensity: 1.2, ...extra });
export const jade = (color = "#2c8a5a", extra) => new MeshPhysicalMaterial({ color, roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.5, sheenColor: "#aef0c8", ...extra });
export const hueso = (extra) => new MeshPhysicalMaterial({ color: "#f4ead2", roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, ...extra });
export const papel = (extra) => new MeshStandardMaterial({ color: "#ffffff", roughness: 0.62, envMapIntensity: 0.55, ...extra });

export function formaRedondeada(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/**
 * Losa redondeada, tumbada en la mesa: ancho en X, alto en Z (la parte de arriba de la cara mira a −Z), grosor en Y,
 * apoyada en y = 0. Tres materiales, en este orden: [cara de arriba, canto, cara de abajo]. UV de 0 a 1 en las caras.
 * Cartas: losa(1, 1.5, 0.02, 0.09, 0.004). Fichas de mahjong: losa(1, 1.32, 0.5, 0.12, 0.06).
 */
export function losa(ancho, alto, grosor, radio = 0.1, bisel = 0.02, pasos = 3) {
  const g = new ExtrudeGeometry(formaRedondeada(ancho - bisel * 2, alto - bisel * 2, Math.max(0.001, radio - bisel)), {
    depth: Math.max(0.0001, grosor - bisel * 2), bevelEnabled: bisel > 0, bevelThickness: bisel, bevelSize: bisel, bevelSegments: pasos, curveSegments: 7,
  });
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  const orden = [[], [], []];
  for (let i = 0; i < p.count; i += 3) {
    const nz = (n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)) / 3;
    orden[nz > 0.6 ? 0 : nz < -0.6 ? 2 : 1].push(i);
  }
  const pos = [], nor = [], coord = [];
  g.clearGroups();
  let inicio = 0;
  orden.forEach((lista, k) => {
    for (const t of lista) for (let i = t; i < t + 3; i++) {
      const x = p.getX(i), y = p.getY(i);
      pos.push(x, y, p.getZ(i) + bisel);
      nor.push(n.getX(i), n.getY(i), n.getZ(i));
      coord.push(k === 1 ? uv.getX(i) : k === 2 ? 0.5 - x / ancho : x / ancho + 0.5, k === 1 ? uv.getY(i) : y / alto + 0.5);
    }
    g.addGroup(inicio, lista.length * 3, k);
    inicio += lista.length * 3;
  });
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(coord, 2));
  g.rotateX(-Math.PI / 2);
  return g;
}
