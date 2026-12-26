// v40 · UNO · El dragón de los cuatro mundos: toma el color en juego y rodea la mesa, media vuelta por detrás del disco y
// media por delante de las cartas. Las piezas son la pintura de la Ruta (scripts/ruta/dragon.py: cuerpo desenrollado, cabeza,
// garra y cola). `Dragon` calcula la cinta en cada instante y la reparte en dos: lo de detrás lo pinta el lienzo del paisaje
// (mundos.js) y lo de delante, el de los efectos (furia.js). `PintorDragon` la dibuja: uno por lienzo.
const LAMINA = "./theme/ruta/dragon-piezas.webp";
const TRAMOS = 96, BIGOTE = 14, LARGO = 11.5; // largo del cuerpo, en gruesos
const CAMPOS = 6; // x, y, u, v, luz, clase (0 aura · 1 pintura · 2 perla · 3 piel del cuerpo, con v de 0 cresta a 1 vientre y vuelta)
// Sombra, medio y luz de cada mundo; cuánto manda el tinte sobre el oro original; luz del aura
const TONO = {
  red: [[0.20, 0.01, 0.02], [0.86, 0.12, 0.05], [1, 0.84, 0.36], 0.8, [1, 0.36, 0.08]],
  green: [[0.00, 0.12, 0.08], [0.05, 0.50, 0.28], [0.98, 0.92, 0.52], 0.9, [0.45, 1, 0.4]],
  blue: [[0.01, 0.04, 0.22], [0.06, 0.34, 0.82], [1, 0.90, 0.58], 0.92, [0.3, 0.8, 1]],
  yellow: [[0.24, 0.09, 0.0], [0.95, 0.62, 0.12], [1, 0.97, 0.72], 0.5, [1, 0.8, 0.3]],
};
const suave = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export class Dragon {
  constructor() { const n = (TRAMOS * 12 + 6 * 16 + BIGOTE * 12) * CAMPOS; this.atras = new Float32Array(n); this.delante = new Float32Array(n); this.nA = this.nD = 0; }
  get activo() { return !!this.v; }
  /** `puntos`: [x, y, z, escala] en px del campo (z > 0 = por delante de la mesa). Llega al punto `golpe` a los `hasta` ms y sale con `sale` ms. */
  volar({ palo, puntos, grueso, golpe = puntos.length - 1, hasta = 1500, sale = 1100, bruma = 0, perla = true }) {
    const pts = [], marca = [];
    for (let i = 0; i < puntos.length - 1; i++) {
      const a = puntos[i - 1] || puntos[i], b = puntos[i], c = puntos[i + 1], d = puntos[i + 2] || puntos[i + 1];
      marca.push(pts.length);
      for (let k = 0; k < 16; k++) { const t = k / 16; pts.push([0, 1, 2, 3].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
    }
    marca.push(pts.length); pts.push(puntos[puntos.length - 1]);
    let l = 0;
    const largo = pts.map((q, i) => (l += i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0));
    this.v = { palo, pts, largo, total: l, meta: largo[marca[golpe]], grueso, hasta, sale, bruma, perla, t0: performance.now() };
  }
  parar() { this.v = null; this.nA = this.nD = 0; }
  en(s) {
    const { pts, largo, total } = this.v;
    if (s <= 0 || s >= total) {
      const [a, b] = s <= 0 ? [pts[0], pts[1]] : [pts[pts.length - 2], pts[pts.length - 1]], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = s <= 0 ? a : b, r = s <= 0 ? s : s - total;
      return [o[0] + ((b[0] - a[0]) / m) * r, o[1] + ((b[1] - a[1]) / m) * r, o[2], o[3]];
    }
    let i = 0, j = largo.length - 1;
    while (j - i > 1) { const m = (i + j) >> 1; if (largo[m] > s) j = m; else i = m; }
    const k = (s - largo[i]) / (largo[j] - largo[i] || 1);
    return [0, 1, 2, 3].map((c) => pts[i][c] + (pts[j][c] - pts[i][c]) * k);
  }
  /** Rehace la cinta para este instante. Los dos lienzos la piden; solo se calcula una vez por fotograma. */
  calcular() {
    const v = this.v;
    if (!v) return false;
    const ms = this.fijo ?? performance.now() - v.t0;
    if (ms === this.hecho && this.hechoDe === v) return true;
    this.hecho = ms; this.hechoDe = v;
    const base = v.grueso, cuerpo = base * LARGO, t = ms / 1000;
    if (ms > v.hasta + v.sale) { this.parar(); return false; }
    // Arranca con ganas, llega lanzado y sale sin frenar
    const k = ms / v.hasta, s0 = ms < v.hasta ? v.meta * (0.82 * k + 0.18 * k * k) : v.meta + (v.total + cuerpo - v.meta) * (() => { const q = (ms - v.hasta) / v.sale; return 0.75 * q + 0.25 * q * q; })();
    this.nA = this.nD = 0;
    const vert = (z, q) => { const f = z > 0, d = f ? this.delante : this.atras; let n = f ? this.nD : this.nA; for (let i = 0; i < CAMPOS; i++) d[n++] = q[i]; if (f) this.nD = n; else this.nA = n; };
    const cuadro = (z, q) => { for (const i of [0, 1, 2, 2, 1, 3]) vert(z, q[i]); };
    // Punto del lomo a distancia d de la cabeza. `vuelta`: 1 = cresta a la izquierda de la marcha, −1 = a la derecha; en los
    // giros pasa de una a otra rodando sobre sí mismo, y la cresta queda siempre hacia arriba
    const nudo = (d) => {
      const s = s0 - d, a = this.en(s - base * 0.3), b = this.en(s + base * 0.3), q = this.en(s);
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      const nx = dy, ny = -dx, onda = Math.sin(d * 1.55 / base - t * 7.5) * base * 0.13 * Math.min(1, d / (base * 2)) * q[3], c = d / cuerpo;
      const g = base * q[3] * (0.86 + 0.22 * Math.sin(Math.min(1, c * 2.4) * Math.PI * 0.5)) * Math.pow(Math.max(0, 1 - Math.pow(c, 2.1)), 0.8), vuelta = suave(-0.42, 0.42, dx) * 2 - 1;
      return { x: q[0] + nx * onda, y: q[1] + ny * onda, z: q[2], e: q[3], dx, dy, nx, ny, g, vuelta, luz: 0.5 - ny * vuelta * 0.5 };
    };
    const lado = (o) => (o.vuelta < 0 ? -1 : 1) * Math.max(0.35, Math.abs(o.vuelta));
    const paso = cuerpo / TRAMOS, rep = base * 2.75, nudos = Array.from({ length: TRAMOS + 1 }, (_, i) => nudo(i * paso + base * 0.1));
    for (let i = TRAMOS - 1; i >= 0; i--) { // aura
      const o = nudos[i], u = nudos[i + 1], P = (q, h, d) => [q.x + q.nx * q.g * 1.5 * h, q.y + q.ny * q.g * 1.5 * h, d / cuerpo, h, 1, 0];
      cuadro(o.z, [P(o, 1, i * paso), P(o, -1, i * paso), P(u, 1, (i + 1) * paso), P(u, -1, (i + 1) * paso)]);
    }
    const pata = (d, fase, atras) => {
      const o = nudo(d), L = lado(o), T = o.g * 1.12, giro = Math.sin(t * 5 + fase) * 0.24 + (atras ? -0.3 : 0.1), c = Math.cos(giro), s = Math.sin(giro);
      const P = (u, w) => { const a = (u - 0.36) * 0.94 * T, b = (w - 0.14) * T, A = a * c - b * s, B = (a * s + b * c + o.g * 0.16) * L; return [o.x - o.dx * A - o.nx * B, o.y - o.dy * A - o.ny * B, (300 + u * 200) / 512, (192 + w * 213) / 512, (atras ? 0.12 : 0.5) + 0.2 * o.luz, 1]; };
      cuadro(o.z, [P(0, 0), P(1, 0), P(0, 1), P(1, 1)]);
    };
    pata(cuerpo * 0.235, 1.7, true); pata(cuerpo * 0.6, 0.4, true);
    const cola = nudo(cuerpo * 0.955), Tc = base * cola.e * 0.92;
    for (const cara of [-1, 1]) {
      const g = Math.sin(t * 6 + cara) * 0.16 + cara * 0.1, c = Math.cos(g), s = Math.sin(g);
      const P = (u, w) => { const a = (u - 0.1) * 1.45 * Tc, b = (w - 0.4) * 0.7 * Tc * cara, A = a * c - b * s, B = a * s + b * c; return [cola.x - cola.dx * A - cola.nx * B, cola.y - cola.dy * A - cola.ny * B, (302 + u * 145) / 512, (406 + w * 105) / 512, 0.5 + 0.4 * cola.luz, 1]; };
      cuadro(cola.z, [P(0, 0), P(1, 0), P(0, 1), P(1, 1)]);
    }
    const canto = (o, d, izq) => { const cresta = (izq ? 1 + o.vuelta : 1 - o.vuelta) / 2, f = (izq ? 1 : -1) * (0.45 + 0.1 * cresta); return [o.x + o.nx * o.g * f, o.y + o.ny * o.g * f, d / rep, (izq ? 0 : 1) + (1 - o.vuelta) / 2, 0.25 + 0.75 * o.luz, 3]; }; // al rodar, la piel corre de un canto al otro
    for (let i = TRAMOS - 1; i >= 0; i--) { const o = nudos[i], u = nudos[i + 1], d = i * paso, q = [canto(o, d, 1), canto(o, d, 0), canto(u, d + paso, 1), canto(u, d + paso, 0)]; cuadro(o.z, q); if (o.z > 0 !== u.z > 0) cuadro(-o.z || -1, q); } // donde cambia de lienzo se pinta en los dos
    pata(cuerpo * 0.205, 0, false); pata(cuerpo * 0.57, 2.2, false);
    // Cabeza: el cuello pintado va a (0,86 · 0,46) de la lámina
    const o = nudo(base * 0.1), a = this.en(s0 + base * 0.6), T = o.g * 2.3, L = lado(o);
    let hx = a[0] - o.x, hy = a[1] - o.y;
    const m = Math.hypot(hx, hy) || 1; hx /= m; hy /= m;
    const nx = hy * L, ny = -hx * L, P = (u, w) => { const A = (0.86 - u) * 0.88 * T, B = (0.445 - w) * T; return [o.x + hx * A + nx * B, o.y + hy * A + ny * B, (u * 280) / 512, (190 + w * 318) / 512, 0.66, 1]; };
    const bigote = (u0, w0, fase, larga) => {
      const [bx, by] = P(u0, w0); let ax = 0, ay = 0, aa = 0;
      for (let i = 0; i <= BIGOTE; i++) {
        const q = i / BIGOTE, A = -q * larga * T, B = (Math.sin(q * 5.2 - t * 8 + fase) * 0.13 * q - 0.1 * Math.sin(q * 3.1)) * T, x = bx + hx * A + nx * B, y = by + hy * A + ny * B, gr = Math.max(0.6, T * 0.019 * (1 - q * 0.85));
        if (i) { const h = Math.hypot(x - ax, y - ay) || 1, ex = -(y - ay) / h, ey = (x - ax) / h, U = 236 / 512, V = 146 / 512; cuadro(o.z, [[ax + ex * aa, ay + ey * aa, U, V, 0.95, 1], [ax - ex * aa, ay - ey * aa, U, V, 0.5, 1], [x + ex * gr, y + ey * gr, U, V, 0.95, 1], [x - ex * gr, y - ey * gr, U, V, 0.5, 1]]); }
        ax = x; ay = y; aa = gr;
      }
    };
    bigote(0.13, 0.7, 1.9, 0.95);
    cuadro(o.z, [P(0, 0), P(1, 0), P(0, 1), P(1, 1)]);
    bigote(0.1, 0.71, 0, 1.12);
    if (v.perla && ms < v.hasta) { // La perla que persigue: es la que golpea
      const f = this.en(Math.min(v.meta + base * 0.4, s0 + base * 2.7)), R = base * f[3] * 0.85 * suave(0.1, 1.6, (v.meta + base * 0.4 - s0) / base);
      cuadro(f[2], [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([p, q]) => [f[0] + p * R, f[1] + q * R, p, q, 1, 2]));
    }
    return true;
  }
}

const VERT = "attribute vec4 p; attribute vec2 l; uniform vec2 tam, origen; varying vec2 uv, lz; void main() { uv = p.zw; lz = l; vec2 q = (p.xy + origen) / tam; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.); }";
const FRAG = `
precision highp float; varying vec2 uv, lz; uniform sampler2D mapa; uniform vec3 hondo, medio, claro, aura; uniform float tinte, bruma, t;
void main() {
  if (lz.y < .5) { float f = 1. - uv.y * uv.y, o = .75 + .25 * sin(uv.x * 40. - t * 9.); f = f * f * (1. - smoothstep(.75, 1., uv.x)) * smoothstep(0., .03, uv.x) * (1. - bruma); gl_FragColor = vec4(aura * f * f * .5 * o, f * .22); return; }
  if (lz.y > 1.5 && lz.y < 2.5) { float r = length(uv), an = atan(uv.y, uv.x), n = 1. - smoothstep(.30, .36, r); vec3 c = mix(aura, vec3(1.), n * (.55 + .45 * (1. - smoothstep(.0, .5, length(uv - vec2(-.1, -.12)))))); float f = n + exp(-r * r * 9.) * .8 + max(0., .5 + .5 * sin(an * 7. + t * 12.)) * exp(-r * 4.5) * (1. - smoothstep(.4, 1., r)); gl_FragColor = vec4(c * min(f, 1.4), n); return; }
  vec4 c = texture2D(mapa, lz.y > 2.5 ? vec2(uv.x, (3. + (1. - abs(1. - mod(uv.y, 2.))) * 178.) / 512.) : uv); if (c.a < .01) discard;
  vec3 q = c.rgb / c.a; float y = dot(q, vec3(.36, .52, .12));
  vec3 r = y < .42 ? mix(hondo, medio, smoothstep(.02, .42, y)) : mix(medio, claro, smoothstep(.42, .92, y));
  q = mix(q, r, tinte);
  q *= .46 + .66 * lz.x; q += aura * pow(y, 3.) * .1;                       // luz desde arriba y brillo propio en las crestas
  q = mix(q, aura * .55 + vec3(.18), bruma);
  gl_FragColor = vec4(q * c.a, c.a) * (1. - bruma * .45);
}`;

export class PintorDragon {
  constructor(gl) {
    this.gl = gl;
    const p = (this.p = gl.createProgram());
    for (const [tipo, txt] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) || "dragón"); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "l"); gl.linkProgram(p);
    this.u = Object.fromEntries(["tam", "origen", "mapa", "hondo", "medio", "claro", "aura", "tinte", "bruma", "t"].map((n) => [n, gl.getUniformLocation(p, n)]));
    this.buf = gl.createBuffer();
    const img = new Image();
    img.onload = () => {
      if (gl.isContextLost()) return;
      this.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    img.src = LAMINA;
  }
  /** Pinta una mitad del dragón sobre lo que ya haya. w, h: tamaño del lienzo en px de pantalla; ox, oy: dónde cae en él el origen del campo. */
  pintar(dragon, delante, w, h, ox = 0, oy = 0) {
    const n = delante ? dragon.nD : dragon.nA, v = dragon.v;
    if (!this.tex || !v || !n) return;
    const { gl, u } = this, [hondo, medio, claro, tinte, aura] = TONO[v.palo];
    gl.useProgram(this.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, (delante ? dragon.delante : dragon.atras).subarray(0, n), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, CAMPOS * 4, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, CAMPOS * 4, 16);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(u.mapa, 0);
    gl.uniform2f(u.tam, w, h); gl.uniform2f(u.origen, ox, oy); gl.uniform3fv(u.hondo, hondo); gl.uniform3fv(u.medio, medio); gl.uniform3fv(u.claro, claro); gl.uniform3fv(u.aura, aura);
    gl.uniform1f(u.tinte, tinte); gl.uniform1f(u.bruma, v.bruma); gl.uniform1f(u.t, (dragon.hecho || 0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, n / CAMPOS);
    gl.disableVertexAttribArray(1);
  }
}

/* ---------- rutas, en px del campo (d = unoDisposicion.js) ---------- */
const vuelta = (d, desde, hasta, k = 1.16) => { // alrededor del disco: 0° a la derecha, 90° delante
  const { x, y, r } = d.disco, alto = Math.max(0.5, Math.cos((d.mesa.inclinacion * Math.PI) / 180) * 0.8), n = Math.max(2, Math.round(Math.abs(hasta - desde) / 30));
  return Array.from({ length: n + 1 }, (_, i) => { const a = ((desde + ((hasta - desde) * i) / n) * Math.PI) / 180, z = Math.sin(a); return [x + Math.cos(a) * r * k, y + z * r * k * alto, z, 0.86 + 0.26 * z]; });
};
export const gruesoDe = (d) => Math.max(56, Math.min(132, d.disco.r * 0.4));
/** +4: aparece a lo lejos, pasa por detrás de la mesa, la rodea por delante y se lanza sobre quien roba. */
export function rutaCastigo(d, victima, aMi) {
  const r = d.disco.r, g = gruesoDe(d), lejos = [d.disco.x + r * 2.3, d.disco.y - r * 1.5, -1, 0.4];
  const ida = aMi ? [lejos, ...vuelta(d, -62, -205), [victima.x - r * 0.5, victima.y - r * 0.55, 1, 1.15], [victima.x, victima.y, 1, 1.3]] : [lejos, ...vuelta(d, -62, -372), [Math.min(d.W - g, victima.x + r * 0.85), victima.y + r * 0.25, 1, 0.95], [victima.x, victima.y, 1, 0.85]];
  return { puntos: [...ida, aMi ? [victima.x + r * 0.9, d.H + g * 4, 1, 1.35] : [victima.x - r * 0.8, -g * 4, 1, 0.8]], golpe: ida.length - 1, grueso: g };
}
/** Victoria: dos vueltas a la mesa y se va hacia el cielo. */
export function rutaVictoria(d) {
  const r = d.disco.r, p = [[d.disco.x - r * 2.6, d.disco.y - r * 0.4, -1, 0.6], ...vuelta(d, -120, 545, 1.2), [d.disco.x - r * 0.9, -gruesoDe(d) * 4, -1, 0.7]];
  return { puntos: p, grueso: gruesoDe(d) * 1.05 };
}
/** Paseo: cruza el paisaje a lo lejos, siempre por detrás de la mesa. */
export function rutaPaseo(W, H, alReves, e = 0.62) {
  const p = [[-0.2, 0.34], [0.12, 0.2], [0.34, 0.34], [0.58, 0.18], [0.82, 0.3], [1.2, 0.1]].map(([x, y]) => [(alReves ? 1 - x : x) * W, y * H, -1, e]);
  return { puntos: p, grueso: Math.max(58, Math.min(118, Math.min(W, H) * 0.14)) };
}
