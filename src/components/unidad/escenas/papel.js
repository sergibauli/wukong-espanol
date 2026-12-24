// v34 · Ventana de laca y oro con un mundo de papel dentro. Cada capa se pinta UNA vez en su lienzo (color, fibra, canto iluminado y sombra) y después solo se mueve
// con transform. Colores: --marco1…--marco6, --oro* y --lejos* de v34-unidades-escenas.css, el único sitio donde se cambian.

const azarDe = (s) => {
  let a = (s * 7919 + 11) % 2147483647;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
};

let fibra = null;
function tejido(g) {
  if (!fibra) {
    fibra = document.createElement("canvas");
    fibra.width = fibra.height = 160;
    const c = fibra.getContext("2d");
    const d = c.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random();
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0;
      d.data[i + 3] = Math.abs(v - 0.5) * 34;
    }
    c.putImageData(d, 0, 0);
    // Hebras sueltas del papel de arroz
    c.lineWidth = 0.7;
    for (let i = 0; i < 46; i++) {
      const x = Math.random() * 160;
      const y = Math.random() * 160;
      c.strokeStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.1})`;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.random() * 18 - 9, y + Math.random() * 18 - 9, x + Math.random() * 30 - 15, y + Math.random() * 30 - 15);
      c.stroke();
    }
  }
  return g.createPattern(fibra, "repeat");
}

const lienzo = (c, w, h, q) => {
  c.width = Math.max(1, Math.round(w * q));
  c.height = Math.max(1, Math.round(h * q));
  const g = c.getContext("2d");
  g.setTransform(q, 0, 0, q, 0, 0);
  return g;
};

// Escamas de brocado grabadas en la laca: una luz y una sombra por arco
let escamas = null;
function brocado(g) {
  if (!escamas) {
    escamas = document.createElement("canvas");
    escamas.width = 88;
    escamas.height = 44;
    const c = escamas.getContext("2d");
    const arcos = (dy, tinta) => {
      c.strokeStyle = tinta;
      c.lineWidth = 1.6;
      for (const [x, y] of [[22, 44], [66, 44], [0, 22], [44, 22], [88, 22], [22, 0], [66, 0]])
        for (const r of [21, 14, 7]) {
          c.beginPath();
          c.arc(x, y + dy, r, Math.PI, 0);
          c.stroke();
        }
    };
    arcos(1.4, "rgba(30,0,6,.42)");
    arcos(0, "rgba(255,150,110,.17)");
  }
  return g.createPattern(escamas, "repeat");
}

// Oro pulido: franjas de luz en diagonal
function metal(g, w, h, [sombra, medio, luz]) {
  const l = g.createLinearGradient(0, 0, w, h);
  [sombra, medio, luz, medio, sombra, medio, luz, medio, sombra, medio, luz, medio, sombra].forEach((c, i, t) => l.addColorStop(i / (t.length - 1), c));
  return l;
}

// Una figura de papel: sombra blanda debajo, canto claro arriba y fibra
function recorte(g, ruta, color, { sombra = 20, cae = 9, canto = 0.62, luz, regla = "nonzero", tono = "38, 4, 52", laca, oro, w, h }) {
  // Dos sombras: una larga y blanda, que lo levanta, y otra corta que lo asienta
  const u = g.getTransform().a;
  g.fillStyle = color === "oro" ? metal(g, w, h, oro) : color;
  for (const [a, b, y] of [[0.42, sombra * 1.5, cae * 1.6], [0.5, sombra * 0.28, cae * 0.3]]) {
    g.save();
    g.shadowColor = `rgba(${tono}, ${a})`;
    g.shadowBlur = b * u;
    g.shadowOffsetY = y * u;
    g.fill(ruta, regla);
    g.restore();
  }
  g.save();
  g.clip(ruta, regla);
  const l = g.createLinearGradient(0, 0, 0, h);
  l.addColorStop(0, laca ? "rgba(255,70,50,.1)" : "rgba(255,255,255,.13)");
  l.addColorStop(0.45, "rgba(255,255,255,0)");
  l.addColorStop(1, "rgba(30,0,50,.16)");
  g.fillStyle = l;
  g.fillRect(-w, -h, w * 3, h * 3);
  if (luz) {
    // La luz sale del centro de la ventana
    const c = g.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.3, w / 2, h * 0.46, Math.max(w, h) * 0.62);
    c.addColorStop(0, "rgba(255,236,180,.42)");
    c.addColorStop(0.55, "rgba(255,220,170,.1)");
    c.addColorStop(1, laca ? "rgba(40,0,6,.3)" : "rgba(20,0,50,.26)");
    g.fillStyle = c;
    g.fillRect(-w, -h, w * 3, h * 3);
  }
  if (color !== "oro") {
    g.fillStyle = laca ? brocado(g) : tejido(g);
    g.fillRect(-w, -h, w * 3, h * 3);
  }
  if (oro) {
    // Canto de oro con su grueso: base oscura, metal y un hilo de luz
    for (const [ancho, tinta] of [[11, oro[0]], [8, metal(g, w, h, oro)], [2.4, "rgba(255,250,214,.85)"]]) {
      g.lineWidth = ancho * (w < 620 ? 0.62 : 1);
      g.strokeStyle = tinta;
      g.stroke(ruta);
    }
    g.restore();
    return;
  }
  // El grosor del papel: un filo de luz
  g.lineWidth = 3;
  g.strokeStyle = `rgba(255,255,255,${canto})`;
  g.stroke(ruta);
  g.restore();
}

/** Contorno de festones repartidos por igual alrededor de una ventana; `cuadra` < 1 la hace más cuadrada. */
function festones(cx, cy, rx, ry, paso, r, cuadra) {
  const fino = [];
  let largo = 0;
  for (let i = 0; i <= 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const p = [cx + Math.sign(c) * Math.abs(c) ** cuadra * rx, cy + Math.sign(s) * Math.abs(s) ** cuadra * ry];
    if (i) largo += Math.hypot(p[0] - fino[i - 1][0], p[1] - fino[i - 1][1]);
    fino.push([...p, largo]);
  }
  const n = Math.max(12, Math.round(largo / paso));
  const pts = [];
  const giro = r() * (largo / n);
  let j = 1;
  for (let i = 0; i < n; i++) {
    const d = giro + ((i + (r() - 0.5) * 0.34) / n) * largo;
    const m = ((d % largo) + largo) % largo;
    if (m < fino[j - 1][2]) j = 1;
    while (j < 720 && fino[j][2] < m) j++;
    pts.push(fino[j]);
  }
  const p = new Path2D();
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const cuerda = Math.hypot(dx, dy);
    const R = cuerda * 0.6;
    const h = Math.sqrt(Math.max(0, R * R - (cuerda / 2) ** 2));
    // El centro queda hacia dentro: el arco sale hacia fuera de la ventana
    const mx = (a[0] + b[0]) / 2 - (dy / cuerda) * h;
    const my = (a[1] + b[1]) / 2 + (dx / cuerda) * h;
    p.arc(mx, my, R, Math.atan2(a[1] - my, a[0] - mx), Math.atan2(b[1] - my, b[0] - mx));
  });
  p.closePath();
  return p;
}

/** Un anillo: la hoja entera menos su ventana. `k` va de 0 (el de dentro) a n-1 (el de fuera). */
export function pintarAnillo(c, { W, H, k, n, color, oro, semilla, marco, q }) {
  const M = marco.sangra;
  const g = lienzo(c, W + M * 2, H + M * 2, q);
  g.translate(M, M);
  const r = azarDe(semilla * 31 + k * 97 + 5);
  const u = (n - 1 - k) / (n - 1); // 1 = el de dentro
  const mx = marco.x0 + (marco.x1 - marco.x0) * u;
  const mt = marco.t0 + (marco.t1 - marco.t0) * u;
  const mb = marco.b0 + (marco.b1 - marco.b0) * u;
  const hueco = festones(W / 2, (H + mt - mb) / 2, W / 2 - mx, (H - mt - mb) / 2, marco.paso * (0.86 + 0.09 * k), r, marco.cuadra);
  const hoja = new Path2D();
  hoja.rect(-M - 40, -M - 40, W + M * 2 + 80, H + M * 2 + 80);
  hoja.addPath(hueco);
  recorte(g, hoja, color, { regla: "evenodd", luz: true, laca: true, oro, w: W, h: H, sombra: marco.sombra, cae: marco.sombra * 0.45 });
}

/** Tira de festones: la cresta con la que una hoja entra por encima de la escena anterior (o el fleco con el que se despide). */
export function pintarTira(c, { W, alto, color, oro, semilla, paso, abajo, q }) {
  const g = lienzo(c, W, alto + 40, q);
  const r = azarDe(semilla * 13 + 3);
  const p = new Path2D();
  const n = Math.ceil(W / paso) + 2;
  const y = abajo ? alto * 0.52 : 40 + alto * 0.48;
  p.moveTo(-paso, abajo ? -60 : alto + 100);
  p.lineTo(-paso, y);
  let x = -paso;
  for (let i = 0; i < n; i++) {
    const w = paso * (0.82 + r() * 0.36);
    p.ellipse(x + w / 2, y, w / 2, w * (0.36 + r() * 0.1), 0, Math.PI, abajo ? 0 : Math.PI * 2, !!abajo);
    x += w;
  }
  p.lineTo(x, abajo ? -60 : alto + 100);
  p.closePath();
  recorte(g, p, color, { laca: true, oro, w: W, h: alto, sombra: 16, cae: abajo ? 8 : -3 });
}

const nube = (p, x, y, s) => {
  p.moveTo(x - s * 1.5, y);
  p.arc(x - s * 1.1, y - s * 0.34, s * 0.42, Math.PI * 0.8, Math.PI * 1.6);
  p.arc(x - s * 0.3, y - s * 0.66, s * 0.62, Math.PI * 1.1, Math.PI * 1.85);
  p.arc(x + s * 0.6, y - s * 0.5, s * 0.48, Math.PI * 1.25, Math.PI * 1.95);
  p.arc(x + s * 1.2, y - s * 0.22, s * 0.32, Math.PI * 1.3, Math.PI * 0.4);
  p.lineTo(x - s * 1.5, y);
  p.closePath();
};
const pagoda = (p, x, y, s, pisos) => {
  for (let i = 0; i < pisos; i++) {
    const w = s * (1 - i * 0.15);
    const b = y - i * s * 0.62;
    p.rect(x - w * 0.36, b - s * 0.4, w * 0.72, s * 0.42);
    p.moveTo(x - w * 0.86, b - s * 0.46);
    p.quadraticCurveTo(x - w * 0.42, b - s * 0.42, x - w * 0.34, b - s * 0.7);
    p.lineTo(x + w * 0.34, b - s * 0.7);
    p.quadraticCurveTo(x + w * 0.42, b - s * 0.42, x + w * 0.86, b - s * 0.46);
    p.lineTo(x + w * 0.7, b - s * 0.34);
    p.lineTo(x - w * 0.7, b - s * 0.34);
    p.closePath();
  }
  const cima = y - pisos * s * 0.62;
  p.rect(x - s * 0.035, cima - s * 0.5, s * 0.07, s * 0.55);
  p.moveTo(x + s * 0.1, cima - s * 0.3);
  p.arc(x, cima - s * 0.3, s * 0.1, 0, 7);
};
const cumbres = (W, y, am, n, r) => {
  const p = new Path2D();
  p.moveTo(-60, y + 900);
  p.lineTo(-60, y);
  let x = -60;
  const paso = (W + 120) / n;
  for (let i = 0; i < n; i++) {
    const a = am * (0.45 + r() * 0.75);
    p.bezierCurveTo(x + paso * 0.3, y - a * 0.2, x + paso * 0.32, y - a, x + paso * 0.5, y - a);
    p.bezierCurveTo(x + paso * 0.68, y - a, x + paso * 0.7, y - a * 0.2, x + paso, y - am * 0.12 * r());
    x += paso;
  }
  p.lineTo(W + 60, y + 900);
  p.closePath();
  return p;
};
const olas = (W, y, s, r) => {
  const p = new Path2D();
  p.moveTo(-s, y + 900);
  p.lineTo(-s, y);
  for (let x = -s; x < W + s; x += s) p.arc(x + s / 2, y + (r() - 0.5) * 3, s * 0.52, Math.PI, 0);
  p.lineTo(W + s, y + 900);
  p.closePath();
  return p;
};

/** Lo que se ve al fondo de la ventana. Tres paisajes: 0 montes con pagoda · 1 olas con barca · 2 nubes con faroles. */
export function pintarPaisaje(c, { W, H, motivo, colores, semilla, q, base }) {
  const g = lienzo(c, W, H, q);
  const r = azarDe(semilla * 17 + 9);
  // Los papeles del fondo, aclarados con la luz de dentro: se ven lejos y no compiten con el texto
  const claro = (c, k) => {
    const v = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
    const [m, n] = [v(c), v(colores[0])];
    return `rgb(${m.map((x, i) => Math.round(n[i] + (x - n[i]) * k)).join(",")})`;
  };
  const s = Math.min(W, H * 1.5, 1200);
  const op = { w: W, h: H, sombra: 13, cae: -2, canto: 0.6, tono: "150, 50, 40" };
  let [a, b, d] = colores.slice(1);
  const capa = (k, f) => {
    [a, b, d] = colores.slice(1).map((c) => claro(c, k));
    f();
  };
  const forma = (f) => {
    const p = new Path2D();
    f(p);
    return p;
  };
  // El sol, a un lado
  const sx = motivo === 1 ? W * 0.2 : W * 0.79;
  capa(0.6, () => recorte(g, forma((p) => p.arc(sx, Math.min(H * 0.26, base * 0.4), s * 0.066, 0, 7)), a, { ...op, sombra: 8 }));
  if (motivo === 2) {
    capa(0.5, () => recorte(g, forma((p) => nube(p, W * 0.2, base * 0.36, s * 0.06)), a, op));
    capa(0.42, () => recorte(g, forma((p) => nube(p, W * 0.9, base * 0.62, s * 0.075)), b, op));
    capa(0.5, () => recorte(g, cumbres(W, base, s * 0.07, 9, r), a, op));
    capa(0.62, () => recorte(g, forma((p) => [0.12, 0.33, 0.56, 0.8].forEach((x, i) => nube(p, W * x, base + s * 0.05, s * (0.09 + (i % 2) * 0.03)))), a, op));
    capa(0.72, () => recorte(g, forma((p) => [0.03, 0.24, 0.47, 0.7, 0.93].forEach((x, i) => nube(p, W * x, base + s * 0.1, s * (0.1 + (i % 2) * 0.03)))), b, op));
    return;
  }
  if (motivo === 1) {
    const paso = Math.max(34, s * 0.058);
    capa(0.42, () => recorte(g, cumbres(W, base - paso * 0.1, s * 0.06, 6, r), a, op));
    capa(0.6, () => recorte(g, olas(W, base + paso * 0.5, paso, r), a, op));
    capa(0.8, () =>
      recorte(
        g,
        forma((p) => {
          const x = W * 0.74;
          const y = base + paso * 0.72;
          const z = s * 0.07;
          p.moveTo(x - z * 1.5, y - z * 0.5);
          p.quadraticCurveTo(x, y + z * 0.42, x + z * 1.6, y - z * 0.62);
          p.quadraticCurveTo(x + z * 1.1, y + z * 0.3, x + z * 0.6, y + z * 0.3);
          p.lineTo(x - z * 0.7, y + z * 0.3);
          p.closePath();
          p.moveTo(x - z * 0.6, y - z * 0.1);
          p.quadraticCurveTo(x, y - z * 1.1, x + z * 0.6, y - z * 0.1);
          p.closePath();
        }),
        d,
        op,
      ),
    );
    capa(0.68, () => recorte(g, olas(W + paso, base + paso * 1.15, paso * 1.1, r), b, op));
    capa(0.55, () => recorte(g, olas(W, base + paso * 1.9, paso * 1.2, r), d, op));
    return;
  }
  capa(0.46, () => recorte(g, forma((p) => nube(p, W * 0.17, base * 0.42, s * 0.055)), a, op));
  capa(0.42, () => recorte(g, cumbres(W, base - s * 0.02, s * 0.15, 5, r), a, op));
  capa(0.6, () => recorte(g, forma((p) => pagoda(p, W * 0.755, base + s * 0.02, s * 0.06, 4)), b, op));
  capa(0.62, () => recorte(g, cumbres(W, base + s * 0.045, s * 0.09, 7, r), a, op));
  capa(0.72, () => recorte(g, cumbres(W, base + s * 0.1, s * 0.07, 9, r), b, op));
}

/** Las tintas, leídas del CSS: el marco (de dentro afuera), el oro y los papeles del fondo. */
export const tintas = (el) => {
  const s = getComputedStyle(el);
  const v = (n) => s.getPropertyValue(n).trim();
  return {
    marco: [0, 1, 2, 3, 4, 5, 6].map((i) => (i ? v(`--marco${i}`) : "")),
    oro: [v("--oro1"), v("--oro2"), v("--oro3")],
    lejos: [v("--e0"), v("--lejos1"), v("--lejos2"), v("--lejos3")],
  };
};
export const soltar = (c) => (c.width = c.height = 1);
