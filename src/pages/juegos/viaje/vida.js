// v37 · Viaje del Rey Mono · lo que hace que la montaña esté viva: pétalos, hojas y luciérnagas en el aire, grullas, luces que se
// encienden al anochecer, fuegos artificiales y los gestos de los personajes. Con «menos movimiento» nada de esto se mueve.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, DynamicDrawUsage, Mesh, MeshBasicMaterial, Sprite, SpriteMaterial, SRGBColorSpace } from "three";
import { tex } from "./efectos.js";
import { P, TAU } from "./montanaForma.js";

const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (t) => t * t * (3 - 2 * t), azar = (a, b) => a + Math.random() * (b - a);
function lienzo(w, h, dibujar) { const c = document.createElement("canvas"); c.width = w; c.height = h; dibujar(c.getContext("2d"), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }

/** Muchos cuadritos de cara a la cámara en un solo dibujado. La textura es una tira de `marcos` dibujos. */
export class Lote {
  constructor(mundo, map, n, { marcos = 1, aditivo } = {}) {
    this.n = n; this.marcos = marcos;
    const g = this.g = new BufferGeometry(), idx = [], nuevo = (k) => { const a = new BufferAttribute(new Float32Array(n * 4 * k), k); a.setUsage(DynamicDrawUsage); return a; };
    for (let i = 0; i < n; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
    this.p = nuevo(3); this.u = nuevo(2); this.c = nuevo(4); g.setAttribute("position", this.p); g.setAttribute("uv", this.u); g.setAttribute("color", this.c); g.setIndex(idx);
    this.o = new Mesh(g, new MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false, ...(aditivo ? { blending: AdditiveBlending } : null) }));
    this.o.frustumCulled = false; mundo.add(this.o);
  }
  /** `d`: derecha de la cámara [x, z] · `ancho` y `alto` por separado: un pétalo que da la vuelta se estrecha. */
  poner(i, x, y, z, d, ancho, alto, giro, col, op, marco = 0) {
    const co = Math.cos(giro) / 2, se = Math.sin(giro) / 2, p = this.p.array, u = this.u.array, c = this.c.array, m = this.marcos;
    for (let k = 0; k < 4; k++) {
      const a = (k & 1 ? 1 : -1) * ancho, b = (k & 2 ? 1 : -1) * alto, h = a * co - b * se, v = a * se + b * co, j = i * 4 + k;
      p[j * 3] = x + d[0] * h; p[j * 3 + 1] = y + v; p[j * 3 + 2] = z + d[1] * h;
      u[j * 2] = (marco + (k & 1 ? 0.98 : 0.02)) / m; u[j * 2 + 1] = k & 2 ? 1 : 0;
      c[j * 4] = col[0]; c[j * 4 + 1] = col[1]; c[j * 4 + 2] = col[2]; c[j * 4 + 3] = op;
    }
  }
  listo() { this.p.needsUpdate = this.u.needsUpdate = this.c.needsUpdate = true; }
  soltar() { this.o.removeFromParent(); this.g.dispose(); this.o.material.map?.dispose(); this.o.material.dispose(); }
}

// Tira: pétalo de cerezo · hoja de arce
const texHojas = () => lienzo(256, 128, (x) => {
  let g = x.createLinearGradient(0, 14, 0, 116); g.addColorStop(0, "#fff2f6"); g.addColorStop(1, "#ff8fb0"); x.fillStyle = g; x.beginPath(); x.moveTo(64, 116); x.bezierCurveTo(4, 78, 18, 14, 55, 14); x.lineTo(64, 29); x.lineTo(73, 14); x.bezierCurveTo(110, 14, 124, 78, 64, 116); x.fill();
  x.translate(192, 74); g = x.createRadialGradient(0, 0, 4, 0, 0, 62); g.addColorStop(0, "#ffd75e"); g.addColorStop(0.55, "#f58a2a"); g.addColorStop(1, "#d8401f"); x.fillStyle = g; x.beginPath();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.98, l = [40, 54, 62, 54, 40][i], b = a + 0.49; x.lineTo(Math.cos(a - 0.2) * l * 0.62, Math.sin(a - 0.2) * l * 0.62); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.lineTo(Math.cos(a + 0.2) * l * 0.62, Math.sin(a + 0.2) * l * 0.62); if (i < 4) x.lineTo(Math.cos(b) * 20, Math.sin(b) * 20); }
  x.lineTo(5, 14); x.lineTo(3, 48); x.lineTo(-3, 48); x.lineTo(-5, 14); x.closePath(); x.fill();
});
const texLuz = () => lienzo(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, "#fff"); g.addColorStop(0.22, "rgba(255,255,255,.9)"); g.addColorStop(0.5, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const texLlama = () => lienzo(256, 320, (x) => {
  x.filter = "blur(7px)"; const lengua = (cx, an, al, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx - an, 296); x.bezierCurveTo(cx - an * 1.5, 296 - al * 0.45, cx - an * 0.2, 296 - al * 0.6, cx + an * 0.1, 296 - al); x.bezierCurveTo(cx + an * 0.5, 296 - al * 0.62, cx + an * 1.6, 296 - al * 0.4, cx + an, 296); x.closePath(); x.fill(); };
  for (const [cx, an, al] of [[128, 78, 272], [70, 38, 190], [188, 38, 204], [44, 22, 120], [214, 22, 128]]) lengua(cx, an, al, "rgba(255,96,20,.62)");
  for (const [cx, an, al] of [[128, 56, 214], [78, 26, 140], [180, 26, 152]]) lengua(cx, an, al, "rgba(255,176,40,.75)");
  lengua(128, 34, 150, "rgba(255,244,190,.9)");
});

const BLANCO = [1, 1, 1], ROSAS = [[1, 1, 1], [1, 0.9, 0.94], [1, 0.8, 0.88]], OTONO = [[1, 1, 1], [1, 0.86, 0.6], [1, 0.72, 0.62]], FUEGOS = [[1, 0.62, 0.12], [1, 0.16, 0.2], [0.12, 0.95, 0.45], [0.2, 0.5, 1], [1, 0.24, 0.72], [0.62, 0.3, 1]];

export class Vida {
  /** `m`: la montaña. */
  constructor(m) {
    this.m = m; const mundo = m.mesa.mundo, k = m.movil ? 0.6 : 1;
    this.hojas = new Lote(mundo, texHojas(), Math.round(90 * k), { marcos: 2 });
    this.motas = new Lote(mundo, texLuz(), Math.round(56 * k), { aditivo: true });
    this.vuelan = Array.from({ length: this.hojas.n }, () => ({ nace: true, f: azar(0, 9), v: azar(0.35, 0.8), e: azar(0.11, 0.21) }));
    this.brillan = Array.from({ length: this.motas.n }, () => ({ nace: true, f: azar(0, 9), v: azar(0.5, 1.4), e: azar(0.1, 0.24) }));
    this.chispas = []; this.cohetes = [];
    this.grullas();
  }
  grullas() {
    const l = ["a", "b"].map((n) => { const i = new Image(); i.src = `${this.m.base}theme/ruta/mundo/A1/grulla-${n}.webp`; return i; });
    Promise.all(l.map((i) => i.decode())).then(() => {
      if (this.muerta) return;
      const map = lienzo(480, 140, (x) => l.forEach((i, k) => x.drawImage(i, k * 240, 0, 240, 140)));
      this.ave = new Lote(this.m.mesa.mundo, map, 7, { marcos: 2 }); this.m.mesa.pedir();
    }).catch(() => {});
  }
  /** Un fotograma. `fi`: ángulo de la cámara · `hora` 0–1: cuánto ha anochecido. */
  latir(dt, fi, hora) {
    const m = this.m, c = m.cam, t = m.t, T = P(c.fi, c.r, c.y), cam = [Math.cos(fi), -Math.sin(fi)], d = [cam[1], -cam[0]], caja = lim(c.d * 0.42, 3, 9), alto = m.altura;
    // Pétalos abajo, hojas de arce más arriba; en la cima quedan pocas
    const lejos = caja / 4.2;
    this.vuelan.forEach((h, i) => {
      if (h.nace || h.y < T.y - caja || Math.abs(h.y - T.y) > caja * 1.6 || Math.hypot(h.x - T.x, h.z - T.z) > caja * 2) {
        const a = azar(-1.5, 1.5) * caja, b = azar(-0.1, 0.55) * Math.min(c.d, 9); h.x = T.x + d[0] * a + cam[0] * b; h.z = T.z + d[1] * a + cam[1] * b; h.y = T.y + (h.nace ? azar(-1, 1) : azar(0.7, 1.2)) * caja; h.nace = false; h.vida = 0;
        h.hoja = Math.random() < lim((alto - 0.22) * 2.6) ? 1 : 0; h.col = (h.hoja ? OTONO : ROSAS)[Math.floor(Math.random() * 3)]; h.oculta = Math.random() < (alto - 0.6) * 1.6;
      }
      h.vida += dt; const viento = 0.55 + 0.35 * Math.sin(t * 0.35);
      h.x += (d[0] * viento + Math.sin(t * h.v + h.f) * 0.35) * dt * lejos; h.z += (d[1] * viento + Math.cos(t * h.v * 0.8 + h.f) * 0.35) * dt * lejos; h.y -= h.v * dt * lejos;
      const e = h.e * (h.hoja ? 1.35 : 1) * (0.55 + 0.45 * lejos);
      this.hojas.poner(i, h.x, h.y, h.z, d, e * (0.35 + 0.65 * Math.abs(Math.cos(t * h.v * 2.6 + h.f))), e, t * h.v * 1.2 + h.f, h.col, h.oculta ? 0 : Math.min(1, h.vida * 2) * (1 - hora * 0.35), h.hoja);
    });
    this.hojas.listo();
    // Luciérnagas: nacen con la noche
    const noche = Math.max(hora, (m.noche || 0) * 0.7);
    this.motas.o.visible = noche > 0.03;
    if (this.motas.o.visible) {
      this.brillan.forEach((h, i) => {
        if (h.nace || Math.abs(h.y - T.y) > caja * 1.4 || Math.hypot(h.x - T.x, h.z - T.z) > caja * 2) { const a = azar(-1.3, 1.3) * caja, b = azar(-0.1, 0.5) * Math.min(c.d, 9); h.x = T.x + d[0] * a + cam[0] * b; h.z = T.z + d[1] * a + cam[1] * b; h.y = T.y + azar(-1, 1) * caja; h.nace = false; }
        h.x += Math.sin(t * h.v + h.f) * dt * 0.5; h.z += Math.cos(t * h.v * 0.7 + h.f * 2) * dt * 0.5; h.y += (0.12 + Math.sin(t * h.v * 1.3 + h.f) * 0.3) * dt;
        const e = h.e * (0.6 + 0.4 * lejos); this.motas.poner(i, h.x, h.y, h.z, d, e, e, 0, [1, 0.86, 0.42], noche * (0.25 + 0.75 * Math.max(0, Math.sin(t * h.v * 1.7 + h.f)) ** 2));
      });
      this.motas.listo();
    }
    // Grullas en V, dando la vuelta al valle
    if (this.ave) {
      for (let i = 0; i < 7; i++) {
        const q = Math.ceil(i / 2), lado = i % 2 ? 1 : -1, a = fi + 1.2 - ((t * 0.075 + 0.35) % 1) * 2.4 + q * 0.095, R = 10.2 + lado * q * 0.55, y = T.y + caja * 0.42 + Math.sin(t * 0.5 + i) * 0.18 + q * lado * 0.24, v = P(a + Math.PI, R, y); // cruzan el cielo por detrás de la montaña
        const ala = Math.sin(t * 5.4 + i * 0.9) > 0 ? 0 : 1, e = 1.5;
        this.ave.poner(i, v.x, v.y, v.z, d, -e, e * 0.58, 0, [1 - noche * 0.35, 1 - noche * 0.32, 1 - noche * 0.12], 1, ala);
      }
      this.ave.listo();
    }
    if (this.cielo) this.artificio(dt, d, cam, T, caja);
  }

  // ---------- fuegos artificiales ----------
  fiesta(ms = 16000) {
    if (this.m.quieto) return;
    this.cielo ||= new Lote(this.m.mesa.mundo, texLuz(), this.m.movil ? 620 : 1300, { aditivo: true });
    this.hasta = this.m.t + ms / 1000; this.sigue = this.m.t; this.chispas = []; this.cohetes = []; this.cielo.o.visible = true;
    this.deseos ||= new Lote(this.m.mesa.mundo, tex(this.m, "farol"), this.m.movil ? 26 : 44); this.deseos.o.visible = true; this.suben = Array.from({ length: this.deseos.n }, () => ({ a: azar(0, TAU), R: azar(5.4, 10.5), y: azar(-7, 0), v: azar(0.55, 1.05), e: azar(0.45, 0.95), f: azar(0, 6) }));
  }
  artificio(dt, d, cam, T, caja) {
    const t = this.m.t, L = this.cielo, max = L.n;
    if (t < this.hasta && t >= this.sigue) {
      this.sigue = t + azar(0.2, 0.5); const a = azar(-1.05, 1.05) * caja, b = azar(-4.5, -2), x = T.x + d[0] * a + cam[0] * b, z = T.z + d[1] * a + cam[1] * b, y = T.y + azar(0.3, 0.9) * caja;
      this.cohetes.push({ x, z, y0: T.y - caja * 0.6, y, k: 0, col: FUEGOS[Math.floor(Math.random() * FUEGOS.length)], tipo: Math.floor(Math.random() * 3) });
    }
    const esc = caja / 6;
    for (const c of this.cohetes) {
      c.k += dt / 0.7; const y = c.y0 + (c.y - c.y0) * (1 - (1 - Math.min(1, c.k)) ** 2);
      if (c.k < 1) { this.chispas.push({ x: c.x + azar(-0.03, 0.03), y, z: c.z, vx: 0, vy: -0.4, vz: 0, k: 0, vida: 0.45, col: [1, 0.85, 0.5], e: 0.22 * esc }); continue; }
      this.m.fondo.fogonazo(new Color(...c.col), 0.16);
      const n = this.m.movil ? 54 : 96, otro = FUEGOS[Math.floor(Math.random() * FUEGOS.length)];
      for (let i = 0; i < n; i++) { // bola, anillo o palmera
        const an = (i / n) * TAU, el = Math.acos(azar(-1, 1)), v = (c.tipo === 1 ? 4.6 : i % 4 ? azar(3.8, 4.8) : azar(1.6, 3)) * esc, h = c.tipo === 1 ? Math.cos(an) : Math.sin(el) * Math.cos(an * 7), u = c.tipo === 1 ? Math.sin(an) : Math.cos(el);
        const r = v * 0.13; // nacen ya separadas: juntas se suman hasta el blanco
        this.chispas.push({ x: c.x + d[0] * h * r, y: c.y + u * r, z: c.z + d[1] * h * r, vx: d[0] * h * v, vz: d[1] * h * v, vy: u * v + (c.tipo === 2 ? 1.2 * esc : 0), k: 0, vida: azar(1.2, c.tipo === 2 ? 2.3 : 1.8), col: i % 4 ? c.col : otro, e: azar(0.16, 0.26) * esc, brilla: Math.random() < 0.4 });
      }
      this.chispas.push({ x: c.x, y: c.y, z: c.z, vx: 0, vy: 0, vz: 0, k: 0, vida: 0.35, col: c.col.map((q) => q * 0.55), e: 6 * esc });
    }
    this.cohetes = this.cohetes.filter((c) => c.k < 1);
    for (const c of this.chispas) { c.k += dt / c.vida; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const f = Math.exp(-dt * 1.5); c.vx *= f; c.vz *= f; c.vy = c.vy * f - 0.75 * esc * dt; }
    this.chispas = this.chispas.filter((c) => c.k < 1).slice(-max);
    for (let i = 0; i < max; i++) { const c = this.chispas[i]; if (c) { const o = (1 - c.k) ** 0.8 * (c.brilla && c.k > 0.45 ? 0.35 + 0.65 * Math.random() : 1), e = c.e * (1 - c.k * 0.45); const h = c.vx * d[0] + c.vz * d[1], v = Math.hypot(h, c.vy); L.poner(i, c.x, c.y, c.z, d, e * (1 + Math.min(6, v * 1.7)), e, Math.atan2(c.vy, h), c.col, o); } else L.poner(i, 0, -50, 0, d, 0, 0, 0, BLANCO, 0); }
    L.listo();
    // Farolillos de los deseos: suben alrededor de la montaña y se pierden arriba
    const D = this.deseos, op = lim((this.hasta - t) / 2.5); D.o.visible = op > 0;
    if (D.o.visible) { this.suben.forEach((h, i) => { h.y += h.v * dt; if (h.y > caja * 1.5) h.y = -caja; h.a += dt * 0.03; const v = P(h.a, h.R + Math.sin(t * 0.6 + h.f) * 0.2, T.y + h.y); D.poner(i, v.x, v.y, v.z, d, h.e * 0.8, h.e, Math.sin(t * 0.9 + h.f) * 0.1, BLANCO, op * lim((h.y + caja) * 0.8)); }); D.listo(); }
    if (t > this.hasta && !this.chispas.length && !this.cohetes.length) L.o.visible = false;
  }
  callar() { this.hasta = 0; this.chispas = []; this.cohetes = []; if (this.cielo) this.cielo.o.visible = this.deseos.o.visible = false; }
  soltar() { this.muerta = true; if (this.deseos) { this.deseos.o.material.map = null; this.deseos.soltar(); } for (const l of [this.hojas, this.motas, this.ave, this.cielo]) l?.soltar(); this.tLlama?.dispose(); }

  // ---------- personajes ----------
  /** Racha de 3 o más: el caminante sube envuelto en llamas (de oro; desde 5, azules). */
  llamas(f, dt) {
    const k = f.ardor >= 0.7 ? 1 : 0; if (!k && !f.fuego) return;
    f.fuego ||= [0, 1].map((n) => { const o = new Sprite(new SpriteMaterial({ map: this.tLlama ||= texLlama(), transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); o.center.set(0.5, 0.07); o.position.set(n ? 0.1 : -0.1, 0.04, -0.12 - n * 0.05); f.g.add(o); return o; });
    f.fuego.forEach((o, n) => { const t = this.m.t * (n ? 9.5 : 7.3) + n * 2; o.material.opacity += ((k ? (n ? 0.5 : 0.72) : 0) - o.material.opacity) * Math.min(1, dt * 5); o.material.color.set(f.ardor >= 1.2 ? "#79a8ff" : "#ffffff"); o.scale.set(2.1 + Math.sin(t * 1.3) * 0.12, 2.75 + Math.sin(t) * 0.2 + Math.sin(t * 2.3) * 0.1, 1); o.material.rotation = Math.sin(t * 0.7) * 0.035; });
  }
  /** Respiran siempre; además: salta (acierto), triste (fallo), baila (gana), abatido (pierde). */
  animar(f, dt, turno) {
    const t = this.m.t, g = f.persona.g, h = f.gesto; let y = 0, giro = 0, sx = 1, sy = 1, vuelta = 0;
    const r = Math.sin(t * (turno ? 3.4 : 2.3) + f.fase) * (turno ? 0.026 : 0.016); sy += r; sx -= r * 0.7;
    if (h) {
      h.t += dt; const k = h.t / h.dura;
      if (h.tipo === "salta") { const n = h.fuerte ? 1 : 2, q = lim(k) * n, u = q % 1, a = Math.sin(Math.PI * u); y = a * (h.fuerte ? 0.95 : 0.42); const pisa = Math.max(0, 1 - Math.min(u, 1 - u) * 7) * (k < 1 ? 1 : 0); sy += a * 0.1 - pisa * 0.17; sx += pisa * 0.13 - a * 0.06; giro = Math.sin(q * Math.PI * 2) * 0.09; if (h.fuerte) vuelta = -suave(lim((k - 0.12) / 0.7)) * TAU; }
      else if (h.tipo === "triste") { const e = Math.sin(Math.PI * Math.min(1, k * 1.02)) ** 0.5 || 0; sy -= 0.13 * e; sx += 0.07 * e; giro = Math.sin(h.t * 13) * 0.075 * e * (1 - k); }
      else if (h.tipo === "baila") { const u = (h.t * 1.7) % 1, a = Math.sin(Math.PI * u), l = Math.floor(h.t * 1.7) % 2 ? 1 : -1, pisa = Math.max(0, 1 - Math.min(u, 1 - u) * 7); y = a * 0.5; giro = l * a * 0.2; sy += a * 0.08 - pisa * 0.15; sx += pisa * 0.12; }
      else if (h.tipo === "abatido") { const e = Math.min(1, h.t * 2); sy -= 0.12 * e; sx += 0.06 * e; giro = Math.sin(t * 1.3) * 0.03 - 0.06 * e; }
      if (k >= 1 && h.dura < 90) f.gesto = null;
    }
    const medio = 0.78, z = giro + vuelta; // la voltereta gira sobre la barriga, no sobre los pies
    g.position.set(vuelta ? Math.sin(vuelta) * medio : 0, y + (vuelta ? (1 - Math.cos(vuelta)) * medio : 0), 0); g.rotation.set(0, 0, z); g.scale.set(sx, sy, 1);
    this.llamas(f, dt);
  }
}
export const GESTOS = { salta: 0.95, triste: 1.3, baila: 99, abatido: 99 };
