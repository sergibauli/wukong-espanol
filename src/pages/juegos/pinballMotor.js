// Pinball del dragón · 龙之弹球 — simulación: física con subpasos fijos, reglas y puntuación. No pinta nada:
// la máquina en 3D (pinballMaquina3d.js) y la mesa plana sin WebGL (pinballPintor2d.js) leen su estado.
// Coordenadas lógicas de la mesa: 400 × 720 (vertical), con la y hacia el jugador. React solo escucha eventos.

export const ANCHO = 400;
export const ALTO = 720;
export const RADIO = 9;
const GRAVEDAD = 1150;
const PASO = 1 / 240;
const VEL_MAX = 1700;
const SALVABOLA = 7; // segundos tras el lanzamiento en que la bola caída vuelve gratis
const MAX_BOLAS = 5;

const ORO = "#f2c14e";

export const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------- Geometría de la mesa ----------
export const ARCO = { x: 203.5, y: 205, r: 191.5 };
const PIVOTE_IZQ = { x: 116, y: 632 };
const PIVOTE_DER = { x: 258, y: 632 };
export const LARGO_FLIPPER = 60;
const REPOSO = 0.52;
const ARRIBA = -0.46;
const VEL_FLIPPER = 24; // rad/s

export const LINTERNAS = [
  { x: 132, y: 178, r: 22 },
  { x: 242, y: 178, r: 22 },
  { x: 187, y: 240, r: 22 },
];
export const CARRILES = [147, 187, 227];
export const CARRIL_CHAR = ["福", "禄", "寿"];
export const POSTES = [127, 167, 207, 247];
export const BOCA_RAMPA = { x1: 14, x2: 58, y1: 296, y2: 322 };
const FILAS = [
  { y: 284, min: 72, max: 330, cap: 2 },
  { y: 338, min: 40, max: 334, cap: 2 },
  { y: 392, min: 40, max: 334, cap: 2 },
  { y: 444, min: 104, max: 270, cap: 1 },
];

function seg(ax, ay, bx, by, r = 2.5, e = 0.45, extra = {}) {
  return { ax, ay, bx, by, r, e, ...extra };
}

function construirParedes() {
  const s = [];
  s.push(seg(12, 532, 12, 205));
  const N = 36;
  for (let i = 0; i < N; i++) {
    const a1 = Math.PI + (Math.PI * i) / N;
    const a2 = Math.PI + (Math.PI * (i + 1)) / N;
    s.push(seg(ARCO.x + Math.cos(a1) * ARCO.r, ARCO.y + Math.sin(a1) * ARCO.r, ARCO.x + Math.cos(a2) * ARCO.r, ARCO.y + Math.sin(a2) * ARCO.r, 2.5, 0.35));
  }
  s.push(seg(395, 205, 395, 716));
  s.push(seg(362, 264, 362, 716, 2.5)); // pared del carril de lanzamiento
  s.push(seg(12, 532, 106, 624, 3, 0.3));
  s.push(seg(362, 532, 268, 624, 3, 0.3));
  for (const x of POSTES) s.push(seg(x, 62, x, 102, 4, 0.5));
  // Tirachinas (triángulos de jade): la cara interior da patada
  const tri = (A, B, C, signo) => {
    s.push(seg(A[0], A[1], B[0], B[1], 3, 0.4));
    s.push(seg(B[0], B[1], C[0], C[1], 3, 0.4));
    s.push(seg(A[0], A[1], C[0], C[1], 3, 0.5, { patada: 430, sling: signo }));
  };
  tri([48, 452], [48, 530], [94, 566], -1);
  tri([326, 452], [326, 530], [280, 566], 1);
  return s;
}

const PUERTA = seg(362, 264, 395, 228, 2.5, 0.4);

// Rampa del dragón: dos cúbicas de Bézier muestreadas
function bezier(p0, p1, p2, p3, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    pts.push({
      x: u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      y: u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    });
  }
  return pts;
}
export const RAMPA = [...bezier([36, 316], [16, 200], [36, 96], [118, 62], 28), ...bezier([118, 62], [214, 26], [330, 52], [334, 196], 28).slice(1)];
const LARGO_RAMPA = (() => {
  let l = 0;
  for (let i = 1; i < RAMPA.length; i++) l += Math.hypot(RAMPA[i].x - RAMPA[i - 1].x, RAMPA[i].y - RAMPA[i - 1].y);
  return l;
})();
export function puntoRampa(t) {
  let objetivo = limitar(t, 0, 1) * LARGO_RAMPA;
  for (let i = 1; i < RAMPA.length; i++) {
    const a = RAMPA[i - 1];
    const b = RAMPA[i];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    if (objetivo <= l) return { x: a.x + ((b.x - a.x) * objetivo) / l, y: a.y + ((b.y - a.y) * objetivo) / l };
    objetivo -= l;
  }
  return RAMPA[RAMPA.length - 1];
}

// Luces que recorren la mesa: puntos repartidos por el borde interior
export const LUCES = (() => {
  const luces = [];
  for (let y = 520; y > 215; y -= 26) luces.push({ x: 26, y });
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (Math.PI * i) / n;
    const x = ARCO.x + Math.cos(a) * (ARCO.r - 14);
    if (x > 352) break;
    luces.push({ x, y: ARCO.y + Math.sin(a) * (ARCO.r - 14) });
  }
  for (let y = 290; y < 520; y += 26) luces.push({ x: 349, y });
  return luces;
})();

// ---------- Colisiones ----------
function chocarSegmento(b, ax, ay, bx, by, rad, e, vx0 = 0, vy0 = 0) {
  const abx = bx - ax;
  const aby = by - ay;
  const largo2 = abx * abx + aby * aby || 1;
  const t = limitar(((b.x - ax) * abx + (b.y - ay) * aby) / largo2, 0, 1);
  const px = ax + abx * t;
  const py = ay + aby * t;
  const dx = b.x - px;
  const dy = b.y - py;
  const d2 = dx * dx + dy * dy;
  const min = RADIO + rad;
  if (d2 >= min * min) return null;
  const d = Math.sqrt(d2) || 0.0001;
  const nx = dx / d;
  const ny = dy / d;
  b.x = px + nx * min;
  b.y = py + ny * min;
  const rvx = b.vx - vx0;
  const rvy = b.vy - vy0;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    b.vx -= (1 + e) * vn * nx;
    b.vy -= (1 + e) * vn * ny;
    // rozamiento tangencial leve
    const tx = -ny;
    const ty = nx;
    const vt = (b.vx - vx0) * tx + (b.vy - vy0) * ty;
    b.vx -= vt * 0.015 * tx;
    b.vy -= vt * 0.015 * ty;
  }
  return { nx, ny, vn, px, py };
}

function chocarCirculo(b, cx, cy, r, e) {
  const dx = b.x - cx;
  const dy = b.y - cy;
  const min = r + RADIO;
  const d2 = dx * dx + dy * dy;
  if (d2 >= min * min) return null;
  const d = Math.sqrt(d2) || 0.0001;
  const nx = dx / d;
  const ny = dy / d;
  b.x = cx + nx * min;
  b.y = cy + ny * min;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + e) * vn * nx;
    b.vy -= (1 + e) * vn * ny;
  }
  return { nx, ny, vn };
}

/** Ancho de la tablilla de una palabra: manda en el choque, así que es el mismo se pinte como se pinte la mesa. */
let regla;
/** Maneras de escribir una placa: en una línea o en dos. Una sola palabra muy larga se parte con guion por su sufijo. */
export function repartos(texto) {
  const t = texto.split(" "), r = [[texto]];
  for (let i = 1; i < t.length; i++) {
    const lineas = [t.slice(0, i).join(" "), t.slice(i).join(" ")];
    if (lineas.every((l) => l.replace(/[^\p{L}\d]/gu, "").length > 1)) r.push(lineas); // nunca una letra suelta
  }
  const corte = t.length === 1 && texto.length >= 13 && texto.match(/^(.{4,})(mente|ción|miento|bilidad|unidense|tecnología|seguridad|degradable)$/);
  if (corte) r.push([`${corte[1]}-`, corte[2]]);
  return r;
}
/** Ancho (en unidades de la mesa) para que la palabra se lea bien en el móvil más pequeño, en una línea o en dos. */
const LETRA_MINIMA = 21;
const UNA_LINEA = 120; // las frases cortas («Vivo en…») piden sitio para ir en una sola línea
function anchoLegible(texto) {
  if (!regla.font) return 0;
  regla.font = "800 100px 'Plus Jakarta Sans', sans-serif";
  const anchos = repartos(texto).map((lineas) => (Math.max(...lineas.map((l) => regla.measureText(l).width)) / 100) * LETRA_MINIMA * 0.89 + 9);
  return anchos[0] <= UNA_LINEA ? anchos[0] : Math.min(...anchos);
}
export function medirPlaca(texto, maxAncho = 150) {
  regla ||= typeof document === "undefined" ? { measureText: (t) => ({ width: t.length * 8.6 }) } : document.createElement("canvas").getContext("2d");
  const medir = (tamano) => {
    regla.font = `700 ${tamano}px "Noto Serif", Georgia, serif`;
    return regla.measureText(texto).width;
  };
  let tamano = 17;
  let w = medir(tamano);
  while (w > Math.min(124, maxAncho - 30) && tamano > 10) w = medir(--tamano);
  return Math.max(60, Math.min(maxAncho, Math.max(w + 30, anchoLegible(texto))));
}

// ---------- Motor ----------
export class MotorPinball {
  constructor({ reducido = false, alEvento = () => {} } = {}) {
    this.reducido = reducido;
    this.alEvento = alEvento;
    this.paredes = construirParedes();
    this.flippers = [
      { lado: -1, p: PIVOTE_IZQ, ang: REPOSO, w: 0, activo: false },
      { lado: 1, p: PIVOTE_DER, ang: REPOSO, w: 0, activo: false },
    ];
    this.linternas = LINTERNAS.map((l) => ({ ...l, luz: 0 }));
    this.slingLuz = [0, 0];
    this.carriles = [false, false, false];
    this.dianas = [];
    this.particulas = [];
    this.estela = [];
    this.tiempo = 0;
    this.acum = 0;
    this.sacudida = 0;
    this.ritmo = this.ritmoMeta = 1; // 1 = tiempo normal, 0 = la mesa contiene el aliento (subida de nivel)
    this.destello = null;
    this.corriendo = false;
    this.pausado = false;
    this.cargando = false;
    this.carga = 0;
    this.embolo = 0; // 0..1 dibujado
    this.ultimoT = 0;
    this.raf = 0;
    this.reiniciarPartida();
  }

  reiniciarPartida() {
    this.ritmo = this.ritmoMeta = 1;
    this.puntos = 0;
    this.bolas = 3;
    this.mult = 1;
    this.rampas = 0;
    this.combo = 0;
    this.aciertos = 0;
    this.fallos = 0;
    this.fin = false;
    this.nuevaBola();
  }

  nuevaBola() {
    this.bola = { x: 378.5, y: 680, vx: 0, vy: 0, enCarril: true, rampa: null, rota: 0, quieta: 0 };
    this.puertaCerrada = false;
    this.salvabola = 0;
    this.lanzada = false;
    this.estela = [];
    this.carga = 0;
    this.cargando = false;
  }

  /** Dianas nuevas: lista [{texto, correcta}] y config {movil, velocidad} */
  ponerDianas(lista, config = {}) {
    const filas = FILAS.map((f) => ({ ...f, items: [] }));
    const orden = [1, 2, 0, 3];
    let i = 0;
    const barajadas = [...lista];
    for (let j = barajadas.length - 1; j > 0; j--) {
      const r = Math.floor(Math.random() * (j + 1));
      [barajadas[j], barajadas[r]] = [barajadas[r], barajadas[j]];
    }
    // Las palabras muy largas, primero: les tocan las filas más anchas
    const larga = (d) => Math.max(...d.texto.split(" ").map((t) => t.length)) >= 13;
    barajadas.sort((a, b) => larga(b) - larga(a));
    for (const d of barajadas) {
      let colocada = false;
      for (let intento = 0; intento < 4 && !colocada; intento++) {
        const f = filas[orden[(i + intento) % orden.length]];
        if (f.items.length < f.cap) {
          f.items.push(d);
          colocada = true;
        }
      }
      i++;
    }
    this.dianas = [];
    for (const f of filas) {
      const n = f.items.length;
      if (!n) continue;
      // Cada placa recibe el sitio que pide su palabra y lo que sobra se reparte
      const pide = f.items.map((d) => medirPlaca(d.texto, Math.min(196, f.max - f.min - 6 - (n - 1) * 66)) + 6);
      const sobra = (f.max - f.min - pide.reduce((a, b) => a + b, 0)) / n;
      let desde = f.min;
      const fase = Math.random() * Math.PI * 2;
      f.items.forEach((d, idx) => {
        const tramo = pide[idx] + sobra;
        const ancho = Math.min(pide[idx], tramo) - 6;
        const hw = ancho / 2;
        const lo = desde + 3 + hw;
        const hi = desde + tramo - 3 - hw;
        desde += tramo;
        const holgura = Math.max(0, hi - lo);
        const x = holgura > 0 ? lo + Math.random() * holgura : (lo + hi) / 2;
        const amp = config.movil ? Math.min(holgura / 2, 46) : 0;
        const base = config.movil ? lo + holgura / 2 : x;
        this.dianas.push({
          ...d,
          ancho,
          y: f.y,
          base,
          x: base,
          amp,
          fase,
          vel: config.velocidad || 1,
          hw: Math.max(4, hw - 17),
          estado: "normal",
          aparece: 0,
          golpe: 0,
        });
      });
    }
    this.enfriamiento = 0.35;
  }

  // ---- Controles ----
  flipper(lado, activo) {
    const f = this.flippers[lado < 0 ? 0 : 1];
    if (f.activo === activo) return;
    f.activo = activo;
    if (activo && this.corriendo && !this.pausado) {
      this.alEvento({ tipo: "flipper" });
      // cambio de carril (como en las máquinas clásicas)
      if (lado < 0) this.carriles = [this.carriles[1], this.carriles[2], this.carriles[0]];
      else this.carriles = [this.carriles[2], this.carriles[0], this.carriles[1]];
    }
  }
  cargar(activo) {
    if (activo) {
      const b = this.bola;
      if (b.enCarril && b.y > 650 && Math.abs(b.vy) < 60 && !b.rota) this.cargando = true;
      return;
    }
    if (this.cargando) this.lanzar();
    this.cargando = false;
  }
  lanzar() {
    const b = this.bola;
    if (b.enCarril && b.x > 364 && b.y > 600) {
      b.vy = -(1240 + 560 * this.carga);
      b.vx = 0;
      this.lanzada = true;
      this.salvabola = SALVABOLA;
      this.alEvento({ tipo: "lanzar", carga: this.carga });
    }
    this.carga = 0;
  }

  // ---- Bucle (lo usa la mesa plana; la máquina 3D llama a avanzar desde el suyo) ----
  iniciar(pintar) {
    if (this.corriendo) return;
    this.corriendo = true;
    this.ultimoT = performance.now();
    const bucle = (t) => {
      if (!this.corriendo) return;
      const dt = Math.min(0.05, (t - this.ultimoT) / 1000);
      this.ultimoT = t;
      if (!this.pausado && !this.fin) this.avanzar(dt);
      pintar(this);
      this.raf = requestAnimationFrame(bucle);
    };
    this.raf = requestAnimationFrame(bucle);
  }
  detener() {
    this.corriendo = false;
    cancelAnimationFrame(this.raf);
  }

  /** Frena la bola hasta pararla, y con ella el salvabola y todo lo que cuenta; soltar() la deja seguir igual que iba. */
  contener() { this.ritmoMeta = 0; }
  soltar() { this.ritmoMeta = 1; }

  avanzar(real) {
    if (this.ritmo > this.ritmoMeta) this.ritmo = Math.max(0, this.ritmo - real * 7);
    else if (this.ritmo < this.ritmoMeta) this.ritmo = Math.min(1, this.ritmo + real * 2.4);
    const dt = real * this.ritmo;
    this.tiempo += dt;
    this.acum += dt;
    // carga del émbolo
    if (this.cargando) this.carga = Math.min(1, this.carga + dt * 1.1);
    const objetivoEmbolo = this.cargando ? this.carga : 0;
    this.embolo += (objetivoEmbolo - this.embolo) * Math.min(1, dt * (this.cargando ? 30 : 40));
    if (this.salvabola > 0) this.salvabola -= dt;
    if (this.enfriamiento > 0) this.enfriamiento -= dt;
    // dianas móviles
    for (const d of this.dianas) {
      d.x = d.base + Math.sin(this.tiempo * d.vel + d.fase) * d.amp;
      if (d.aparece < 1) d.aparece = Math.min(1, d.aparece + real * 3);
      if (d.golpe > 0) d.golpe -= real;
    }
    let pasos = 0;
    while (this.acum >= PASO && pasos < 16) {
      this.subpaso(PASO);
      this.acum -= PASO;
      pasos++;
    }
    if (pasos >= 16) this.acum = 0;
    // luces y efectos
    for (const l of this.linternas) if (l.luz > 0) l.luz -= real * 2.4;
    for (let i = 0; i < 2; i++) if (this.slingLuz[i] > 0) this.slingLuz[i] -= real * 4;
    if (this.sacudida > 0) this.sacudida = Math.max(0, this.sacudida - real * 30);
    if (this.destello) {
      this.destello.vida -= real * 2.2;
      if (this.destello.vida <= 0) this.destello = null;
    }
    for (const p of this.particulas) {
      p.x += p.vx * real;
      p.y += p.vy * real;
      p.vy += 300 * real;
      p.vida -= real * p.decae;
    }
    this.particulas = this.particulas.filter((p) => p.vida > 0);
    // estela
    const b = this.bola;
    if (!b.rota && this.lanzada) {
      this.estela.push({ x: b.x, y: b.y });
      if (this.estela.length > (this.reducido ? 4 : 12)) this.estela.shift();
    }
    if (b.rota) {
      b.rota -= dt;
      if (b.rota <= 0) this.perderBola("fallo");
    }
  }

  subpaso(h) {
    // flippers
    for (const f of this.flippers) {
      const objetivo = f.activo ? ARRIBA : REPOSO;
      const antes = f.ang;
      if (f.ang > objetivo) f.ang = Math.max(objetivo, f.ang - VEL_FLIPPER * h);
      else if (f.ang < objetivo) f.ang = Math.min(objetivo, f.ang + VEL_FLIPPER * 0.7 * h);
      f.w = (f.ang - antes) / h;
    }
    const b = this.bola;
    if (b.rota) return;
    if (b.rampa) {
      b.rampa.t += h / 0.85;
      const p = puntoRampa(b.rampa.t);
      b.x = p.x;
      b.y = p.y;
      if (b.rampa.t >= 1) {
        b.rampa = null;
        b.vx = -70;
        b.vy = 180;
      }
      return;
    }
    if (b.enCarril && this.cargando) {
      // la bola se apoya en el émbolo
      b.vx = 0;
      b.vy = 0;
      b.y = 690 + this.embolo * 26 - RADIO - 2.5;
      return;
    }
    b.vy += GRAVEDAD * h;
    const v = Math.hypot(b.vx, b.vy);
    if (v > VEL_MAX) {
      b.vx *= VEL_MAX / v;
      b.vy *= VEL_MAX / v;
    }
    const prevY = b.y;
    b.x += b.vx * h;
    b.y += b.vy * h;

    // paredes
    for (const p of this.paredes) {
      const c = chocarSegmento(b, p.ax, p.ay, p.bx, p.by, p.r, p.e);
      if (c && p.patada && c.vn < -60) {
        b.vx += c.nx * p.patada;
        b.vy += c.ny * p.patada;
        this.slingLuz[p.sling < 0 ? 0 : 1] = 1;
        this.sumar(50);
        this.chispas(c.px, c.py, 6, "#9ff0c0");
        this.alEvento({ tipo: "sling" });
      }
    }
    if (this.puertaCerrada) chocarSegmento(b, PUERTA.ax, PUERTA.ay, PUERTA.bx, PUERTA.by, PUERTA.r, PUERTA.e);
    // émbolo (suelo del carril)
    if (b.x > 362) {
      const py = 690 + this.embolo * 26;
      chocarSegmento(b, 364, py, 393, py, 2.5, 0.2);
    }
    if (b.enCarril && b.y < 262) b.enCarril = false;
    if (!this.puertaCerrada && !b.enCarril && b.x < 350) this.puertaCerrada = true;

    // linternas
    for (const l of this.linternas) {
      const c = chocarCirculo(b, l.x, l.y, l.r, 0.6);
      if (c && c.vn < -20) {
        b.vx += c.nx * 360;
        b.vy += c.ny * 360;
        l.luz = 1;
        this.sumar(100);
        this.chispas(l.x + c.nx * l.r, l.y + c.ny * l.r, 8, "#ffd27a");
        this.alEvento({ tipo: "linterna" });
      }
    }
    // flippers
    for (const f of this.flippers) {
      const tx = f.p.x + (f.lado < 0 ? Math.cos(f.ang) : -Math.cos(f.ang)) * LARGO_FLIPPER;
      const ty = f.p.y + Math.sin(f.ang) * LARGO_FLIPPER;
      // velocidad de la superficie en el punto más cercano
      const abx = tx - f.p.x;
      const aby = ty - f.p.y;
      const t = limitar(((b.x - f.p.x) * abx + (b.y - f.p.y) * aby) / (abx * abx + aby * aby), 0, 1);
      const rx = abx * t;
      const ry = aby * t;
      const w = f.lado < 0 ? f.w : -f.w; // giro en pantalla
      const vx0 = -w * ry;
      const vy0 = w * rx;
      const rad = 10 - 4 * t;
      chocarSegmento(b, f.p.x, f.p.y, tx, ty, rad, 0.32, vx0, vy0);
    }
    // carriles 福禄寿 (sensores)
    if (b.y > 58 && b.y < 104 && prevY !== b.y) {
      CARRILES.forEach((cx, i) => {
        if (Math.abs(b.x - cx) < 12 && !this.carriles[i]) {
          this.carriles[i] = true;
          this.sumar(250);
          this.alEvento({ tipo: "carril", i });
          if (this.carriles.every(Boolean)) {
            this.carriles = [false, false, false];
            if (this.mult < 5) this.mult++;
            this.flash("oro");
            this.alEvento({ tipo: "multiplicador", mult: this.mult });
          }
        }
      });
    }
    // boca de la rampa (solo subiendo)
    if (b.vy < -180 && b.x > BOCA_RAMPA.x1 && b.x < BOCA_RAMPA.x2 && b.y > BOCA_RAMPA.y1 && b.y < BOCA_RAMPA.y2) {
      b.rampa = { t: 0 };
      this.rampas++;
      this.sumar(750);
      this.alEvento({ tipo: "rampa", rampas: this.rampas });
      if (this.rampas >= 3) {
        this.rampas = 0;
        this.bolaExtra("rampa");
      }
      return;
    }
    // dianas con palabras
    if (this.enfriamiento <= 0) {
      for (const d of this.dianas) {
        if (d.estado !== "normal" || d.aparece < 0.6) continue;
        const c = chocarSegmento(b, d.x - d.hw, d.y, d.x + d.hw, d.y, 17, 0.55);
        if (!c) continue;
        if (d.correcta) {
          d.estado = "bien";
          b.vx += c.nx * 240;
          b.vy += c.ny * 240;
          this.acertar(d);
        } else {
          d.estado = "mal";
          this.fallar(d);
        }
        d.golpe = 0.6;
        break;
      }
    }
    // desagüe
    if (b.y > ALTO + 24) {
      if (this.salvabola > 0 && this.lanzada) {
        this.nuevaBola();
        this.alEvento({ tipo: "salvabola" });
      } else this.perderBola("desague");
      return;
    }
    // bola atascada: empujoncito
    if (!b.enCarril && Math.hypot(b.vx, b.vy) < 12) {
      b.quieta += h;
      if (b.quieta > 2.5) {
        b.vy = -320;
        b.vx = (Math.random() - 0.5) * 200;
        b.quieta = 0;
      }
    } else b.quieta = 0;
  }

  sumar(p) {
    this.puntos += Math.round(p * this.mult);
  }

  acertar(d) {
    this.combo++;
    this.aciertos++;
    const base = 1000 * Math.min(this.combo, 5);
    this.sumar(base);
    this.sacudida = this.reducido ? 0 : 7;
    this.flash("oro");
    this.chispas(d.x, d.y, this.reducido ? 10 : 46, ORO, 1.6);
    this.chispas(d.x, d.y, this.reducido ? 0 : 20, "#9ff0c0", 1.2);
    if (this.combo % 5 === 0) this.bolaExtra("combo");
    this.enfriamiento = 0.9;
    this.alEvento({ tipo: "acierto", texto: d.texto, combo: this.combo, x: d.x, y: d.y });
  }

  fallar(d) {
    this.combo = 0;
    this.fallos++;
    const b = this.bola;
    b.rota = 0.9;
    b.vx = 0;
    b.vy = 0;
    this.sacudida = this.reducido ? 0 : 12;
    this.flash("rojo");
    this.chispas(b.x, b.y, this.reducido ? 10 : 40, "#ff6b5a", 1.4);
    this.chispas(b.x, b.y, this.reducido ? 0 : 16, ORO, 1);
    this.enfriamiento = 2;
    this.alEvento({ tipo: "fallo", texto: d.texto, x: d.x, y: d.y });
  }

  bolaExtra(motivo) {
    if (this.bolas < MAX_BOLAS) this.bolas++;
    this.alEvento({ tipo: "bolaExtra", motivo });
  }

  perderBola(motivo) {
    this.bolas--;
    this.combo = 0;
    this.mult = 1;
    this.carriles = [false, false, false];
    if (this.bolas <= 0) {
      this.bolas = 0;
      this.fin = true;
      this.alEvento({ tipo: "fin", motivo });
      return;
    }
    this.nuevaBola();
    this.alEvento({ tipo: "bolaPerdida", motivo });
  }

  flash(color) {
    if (this.reducido) return;
    this.destello = { color, vida: 1 };
  }

  chispas(x, y, n, color, fuerza = 1) {
    for (let i = 0; i < n; i++) {
      if (this.particulas.length > 320) this.particulas.shift();
      const a = Math.random() * Math.PI * 2;
      const v = (60 + Math.random() * 260) * fuerza;
      this.particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, vida: 1, decae: 1.4 + Math.random() * 1.2, r: 1.2 + Math.random() * 2.4, color });
    }
  }
}
