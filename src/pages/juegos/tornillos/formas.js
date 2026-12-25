// v38 · Tornillos: siluetas de las placas. Cada una es la unión suave de círculos y cápsulas (campo de distancias), así el mismo
// dato sirve para dibujarla, para su canto y para saber si tapa un tornillo. Unidades: 1 ≈ ancho de un tornillo. +y hacia abajo.
const capsula = (ax, ay, bx, by, r) => (x, y) => { const px = x - ax, py = y - ay, dx = bx - ax, dy = by - ay, h = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - dx * h, py - dy * h) - r; };
const circulo = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
const une = (k, ...f) => (x, y) => { let d = f[0](x, y); for (let i = 1; i < f.length; i++) { const b = f[i](x, y), h = Math.max(k - Math.abs(d - b), 0) / k; d = Math.min(d, b) - h * h * k * 0.25; } return d; };
const polar = (n, r, g = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [Math.cos(g + (i / n) * Math.PI * 2) * r, Math.sin(g + (i / n) * Math.PI * 2) * r]);
const T = polar(3, 1.2), P5 = polar(5, 1.12);

const DEF = {
  barra: { d: capsula(-0.85, 0, 0.85, 0, 0.74), p: [[-0.85, 0], [0.85, 0]] },
  larga: { d: capsula(-1.75, 0, 1.75, 0, 0.7), p: [[-1.75, 0], [1.75, 0], [0, 0]] },
  escuadra: { d: une(0.5, capsula(-0.85, -1.25, -0.85, 0.75, 0.7), capsula(-0.85, 0.75, 1.25, 0.75, 0.7)), p: [[-0.85, -1.25], [1.25, 0.75], [-0.85, 0.75]] },
  cruz: { d: une(0.5, capsula(-1.4, 0, 1.4, 0, 0.68), capsula(0, -1.4, 0, 1.4, 0.68)), p: [[0, -1.4], [0, 1.4], [-1.4, 0], [1.4, 0]] },
  triangulo: { d: une(0.9, ...T.map(([x, y], i) => capsula(x, y, ...T[(i + 1) % 3], 0.68)), circulo(0, 0, 0.8)), p: T },
  disco: { d: circulo(0, 0, 1.78), p: [[0, -1.08], [0, 1.08], [-1.08, 0], [1.08, 0]] },
  nube: { d: une(0.35, circulo(-1.25, 0.25, 0.78), circulo(-0.35, -0.42, 0.9), circulo(0.6, -0.25, 0.8), circulo(1.35, 0.32, 0.72), capsula(-1.2, 0.42, 1.3, 0.42, 0.62)), p: [[-1.25, 0.32], [1.3, 0.36], [0.05, -0.38]] },
  calabaza: { d: une(0.5, circulo(0, -1.15, 0.84), circulo(0, 0.72, 1.32)), p: [[0, -1.15], [-0.66, 0.78], [0.66, 0.78]] },
  flor: { d: une(0.4, circulo(0, 0, 1), ...P5.map(([x, y]) => circulo(x, y, 0.74))), p: P5 },
  mariposa: { d: une(0.45, circulo(-1.12, -0.72, 0.86), circulo(1.12, -0.72, 0.86), circulo(-0.82, 0.86, 0.74), circulo(0.82, 0.86, 0.74), circulo(0, 0, 0.6)), p: [[-1.15, -0.74], [1.15, -0.74], [-0.82, 0.88], [0.82, 0.88]] },
};

/** Contorno a `margen` del borde (negativo: hacia dentro). Todas las siluetas se ven enteras desde su centro. */
function contorno(d, margen = 0, n = 112) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 3.6;
    for (let r = hi; r > 0; r -= 0.06) if (d(c * r, s * r) < margen) { lo = r; hi = r + 0.06; break; }
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (d(c * m, s * m) < margen) lo = m; else hi = m; }
    return [c * lo, s * lo];
  });
}
const centro = (p) => { let A = 0, x = 0, y = 0; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], q = a * d - c * b; A += q; x += (a + c) * q; y += (b + d) * q; }); return [x / (3 * A), y / (3 * A)]; };

export const FORMAS = Object.fromEntries(Object.entries(DEF).map(([k, f]) => {
  const borde = contorno(f.d);
  return [k, { ...f, nombre: k, borde, dentro: contorno(f.d, -0.085), cg: centro(borde), radio: Math.max(...borde.map(([x, y]) => Math.hypot(x, y))) }];
}));
export const formasPara = (n) => Object.values(FORMAS).filter((f) => f.p.length >= n && f.p.length <= n + 1);
