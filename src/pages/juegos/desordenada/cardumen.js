// v37 · Palabra desordenada: cómo nadan las carpas. Todo en píxeles de pantalla y sin saber nada del dibujo,
// para que sirva igual con la escena 3D (escena.js) y sin WebGL.
const TAU = Math.PI * 2;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const suave = (q) => q * q * (3 - 2 * q);

export class Cardumen {
  constructor(quieto = false) { this.quieto = quieto; this.peces = []; this.zona = { x0: 0, y0: 0, x1: 1, y1: 1 }; this.fila = { y: 0, cx: 0, paso: 60 }; this.r = 28; this.rFila = 28; this.t = 0; }

  /** zona: agua libre · fila: { cx, y, ancho } · r: radio de la ficha suelta */
  medir({ zona, fila, r }) {
    this.zona = zona; this.r = r; this.fila = fila; this.repartirFila();
    for (const p of this.peces) { if (p.estado === "libre") Object.assign(p, this.dentro(p.x, p.y)); if (p.estado === "fila") this.alHueco(p, true); }
    if (this.quieto) this.colocarQuietas();
  }
  repartirFila() { const n = Math.max(1, this.peces.length); this.fila.paso = Math.min(this.fila.ancho / n, this.r * 2.35); this.rFila = Math.min(this.r * 1.06, this.fila.paso * 0.485); }
  hueco(i) { return { x: this.fila.cx + (i - (this.peces.length - 1) / 2) * this.fila.paso, y: this.fila.y }; }
  dentro(x, y, m = this.r * 1.1) { const z = this.zona; return { x: lim(x, z.x0 + m, Math.max(z.x0 + m, z.x1 - m)), y: lim(y, z.y0 + m, Math.max(z.y0 + m, z.y1 - m)) }; }

  /** Palabra nueva: las carpas entran nadando desde los bordes */
  soltar(letras) {
    const z = this.zona, n = letras.length, sitios = this.rejilla(n);
    this.peces = letras.map((letra, i) => {
      const s = sitios[i], lado = i % 2 ? 1 : -1, fuera = { x: lado > 0 ? z.x1 + this.r * 5 : z.x0 - this.r * 5, y: s.y + (Math.random() - 0.5) * 60 };
      const p = { id: i, letra, x: s.x, y: s.y, ang: lado > 0 ? Math.PI : 0, giro: 0, vel: 0, fase: Math.random() * TAU, brio: 1, estado: "libre", rumbo: Math.random() * TAU, ritmo: 0.8 + Math.random() * 0.4, r: this.r, hueco: -1, semilla: Math.random() };
      if (!this.quieto) { p.x = fuera.x; p.y = fuera.y; this.viaje(p, s, null, 900 + Math.random() * 500); }
      return p;
    });
    this.repartirFila(); if (this.quieto) this.colocarQuietas();
  }
  rejilla(n) {
    const z = this.zona, w = z.x1 - z.x0, h = z.y1 - z.y0; let col = 1, mejor = 0;
    for (let c = 1; c <= n; c++) { const f = Math.ceil(n / c), s = Math.min(w / c, h / f); if (s > mejor) { mejor = s; col = c; } }
    const fil = Math.ceil(n / col), l = [];
    for (let i = 0; i < n; i++) { const f = Math.floor(i / col), enFila = f === fil - 1 ? n - f * col : col, c = i - f * col, d = this.quieto ? 0.05 : 0.16; l.push(this.dentro(z.x0 + ((c + 0.5) / enFila + (Math.random() - 0.5) * d / enFila) * w, z.y0 + ((f + 0.5 + (Math.random() - 0.5) * d) / fil) * h)); }
    return l;
  }
  colocarQuietas() { const l = this.peces.filter((p) => p.estado === "libre"), s = this.rejilla(this.peces.length); l.forEach((p) => Object.assign(p, s[p.id], { ang: -Math.PI / 2 + ((p.id * 37) % 7 - 3) * 0.22, r: this.r })); }

  viaje(p, a, angFin, ms, alAcabar) {
    if (this.quieto) { p.x = a.x; p.y = a.y; if (angFin !== null) p.ang = angFin; p.viaje = null; p.r = p.estado === "fila" ? this.rFila : this.r; alAcabar?.(); return; }
    const d = Math.hypot(a.x - p.x, a.y - p.y), k = Math.min(d * 0.45, 170);
    p.viaje = { t: 0, ms, ax: p.x, ay: p.y, bx: p.x + Math.cos(p.ang) * k, by: p.y + Math.sin(p.ang) * k, cx: a.x + (angFin === null ? 0 : -Math.cos(angFin) * k), cy: a.y + (angFin === null ? 0 : -Math.sin(angFin) * k), dx: a.x, dy: a.y, angFin, alAcabar, r0: p.r };
  }
  /** Coloca en la fila las carpas de `orden` (ids en orden); las demás vuelven al agua */
  ordenar(orden, alLlegar) {
    for (const p of this.peces) {
      const i = orden.indexOf(p.id);
      if (i < 0) { if (p.estado === "fila") { p.estado = "libre"; p.hueco = -1; if (this.quieto) { Object.assign(p, this.rejilla(this.peces.length)[p.id]); p.r = this.r; } else this.viaje(p, this.sitioLibre(), null, 620); } continue; }
      if (p.estado === "fila" && p.hueco === i) continue;
      p.estado = "fila"; p.hueco = i; this.alHueco(p, false, alLlegar);
    }
  }
  alHueco(p, ya, alLlegar) { const h = this.hueco(p.hueco); if (ya) { Object.assign(p, h, { ang: -Math.PI / 2, r: this.rFila, viaje: null }); return; } const d = Math.hypot(h.x - p.x, h.y - p.y); this.viaje(p, h, -Math.PI / 2, lim(260 + d * 0.62, 300, 560), () => alLlegar?.(p)); }
  sitioLibre() { let m = null, md = -1; const z = this.zona; for (let i = 0; i < 14; i++) { const s = this.dentro(z.x0 + Math.random() * (z.x1 - z.x0), z.y0 + Math.random() * (z.y1 - z.y0)); const d = Math.min(...this.peces.map((q) => (q.estado === "libre" ? Math.hypot(q.x - s.x, q.y - s.y) : 1e4))); if (d > md) { md = d; m = s; } } return m; }
  /** Un toque en el agua: las que están cerca dan un coletazo */
  susto(x, y) { for (const p of this.peces) { const d = Math.hypot(p.x - x, p.y - y); if (p.estado === "libre" && !p.viaje && d < this.r * 5) { p.rumbo = Math.atan2(p.y - y, p.x - x); p.brio = 3.2; } } }

  paso(dt) {
    this.t += dt; const { zona: z, r } = this, u = r / 28;
    for (const p of this.peces) {
      const xa = p.x, ya = p.y, aa = p.ang;
      if (p.estado === "mano") {
        const dx = p.mx - p.x, dy = p.my - p.y, k = this.quieto ? 1 : 1 - Math.exp(-dt * 20); p.x += dx * k; p.y += dy * k; p.r += (this.r * 1.12 - p.r) * Math.min(1, dt * 12);
        if (Math.hypot(dx, dy) > 5) p.ang += vuelta(Math.atan2(dy, dx) - p.ang) * Math.min(1, dt * 9);
      } else if (p.viaje) {
        const v = p.viaje; v.t += dt * 1000; const q = suave(Math.min(1, v.t / v.ms)), o = 1 - q, a = o * o * o, b = 3 * o * o * q, c = 3 * o * q * q, d = q * q * q;
        p.x = a * v.ax + b * v.bx + c * v.cx + d * v.dx; p.y = a * v.ay + b * v.by + c * v.cy + d * v.dy; p.r = v.r0 + ((p.estado === "fila" ? this.rFila : this.r) - v.r0) * q;
        if (Math.hypot(p.x - xa, p.y - ya) > 0.4) { const g = Math.atan2(p.y - ya, p.x - xa); p.ang += vuelta(g - p.ang) * Math.min(1, dt * 18); }
        if (v.angFin !== null && q > 0.6) p.ang += vuelta(v.angFin - p.ang) * Math.min(1, dt * 16);
        if (v.t >= v.ms) { p.viaje = null; p.rumbo = p.ang; v.alAcabar?.(p); }
      } else if (p.estado === "fila") {
        p.ang += vuelta(-Math.PI / 2 + Math.sin(this.t * 1.3 + p.fase) * 0.035 - p.ang) * Math.min(1, dt * 8);
        const h = this.hueco(p.hueco); p.x = h.x; p.y = h.y + (this.quieto ? 0 : Math.sin(this.t * 1.7 + p.fase) * 1.6 * u);
      } else if (!this.quieto) {
        p.rumbo += (Math.sin(this.t * 0.5 * p.ritmo + p.semilla * 40) + Math.sin(this.t * 0.23 + p.semilla * 90)) * dt * 0.35;
        let fx = Math.cos(p.rumbo), fy = Math.sin(p.rumbo); const m = r * 2.4;
        if (p.x < z.x0 + m) fx += (z.x0 + m - p.x) / r; if (p.x > z.x1 - m) fx -= (p.x - z.x1 + m) / r; if (p.y < z.y0 + m) fy += (z.y0 + m - p.y) / r; if (p.y > z.y1 - m) fy -= (p.y - z.y1 + m) / r;
        for (const q of this.peces) if (q !== p && q.estado === "libre") { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1, s = r * 3.4; if (d < s) { const f = (1 - d / s) * 2.6; fx += (dx / d) * f; fy += (dy / d) * f; } }
        p.rumbo += vuelta(Math.atan2(fy, fx) - p.rumbo) * Math.min(1, dt * 1.6); p.ang += lim(vuelta(p.rumbo - p.ang), -1.5 * p.brio * dt, 1.5 * p.brio * dt); p.brio += (1 - p.brio) * Math.min(1, dt * 1.8);
        const v = 21 * u * p.ritmo * p.brio; p.x += Math.cos(p.ang) * v * dt; p.y += Math.sin(p.ang) * v * dt; Object.assign(p, this.dentro(p.x, p.y)); p.r += (r - p.r) * Math.min(1, dt * 8);
      }
      const v = Math.hypot(p.x - xa, p.y - ya) / Math.max(dt, 1e-3) / u; p.vel += (Math.min(v, 900) - p.vel) * Math.min(1, dt * 7); p.giro += (lim(vuelta(p.ang - aa) / Math.max(dt, 1e-3), -5, 5) - p.giro) * Math.min(1, dt * 6);
      p.fase += this.quieto ? 0 : dt * (3.2 + Math.min(p.vel, 420) * 0.055);
    }
    // que ninguna ficha tape a otra: empujón suave entre las sueltas
    if (!this.quieto) { const l = this.peces.filter((p) => p.estado === "libre" && !p.viaje); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = r * 2.15 - d; if (f > 0) { const k = (f * Math.min(1, dt * 6)) / d / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } } }
  }
}
