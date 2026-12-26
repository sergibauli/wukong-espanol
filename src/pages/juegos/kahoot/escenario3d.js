// v37 · El escenario del Kahoot en 3D, detrás de la pregunta: telón de seda morada que se abre y ondea, tarima con candilejas, focos con
// volumen, chispas, fuegos artificiales y una cámara que reacciona. El protagonista es el gong de siempre (components/juegos/tres/kahoot.js).
// Los cinco faroles se encienden con la racha; el gong da una vuelta entre pregunta y pregunta.
// v40: el gong lo toca el Rey Mono (gongista.js), cada golpe sacude telones, faroles y suelo (`choque`), y con cada acierto seguido el
// telón del fondo se abre un poco más a la feria de noche (feriaNoche.js, `APERTURA`).
// Órdenes (inmediatas; la animación corre aparte): hueco · antesala · abrir · cerrar · pregunta · tension · latir · encerrar · acierto · fallo · fiesta · fuera.
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, Quaternion, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from "three";
import { prepararEscena, soltarContexto } from "../../../lib/compilar3d.js";
import crearGong from "../../../components/juegos/tres/kahoot.js";
import { borla, halo, malla, oro, pon, seda as sedaRoja, TAU, texHalo, torno } from "../../../components/juegos/tres/utiles-demo.js";
import { limpiar, tramo } from "../../../components/tres/motor.js";
import { crearGongista } from "./gongista.js";
import { crearFeria } from "./feriaNoche.js";

const az = (a, b) => a + Math.random() * (b - a), mez = (a, b, t) => a + (b - a) * t, tope = (x, a, b) => Math.max(a, Math.min(b, x)), sua = (t) => { t = tope(t, 0, 1); return t * t * (3 - 2 * t); };
const ORO = ["#ffd76a", "#fff3c4", "#ff9a3c"], FIESTA = [ORO, ["#ff4d64", "#ffc2a0", "#ffe9d0"], ["#5fa8ff", "#d9ecff", "#8f7bff"], ["#4fe08f", "#e8ffc8", "#ffe07a"], ["#d07bff", "#ffd0f4", "#ff7ac0"]];
const COLOR = ["#ff4a5c", "#5f9dff", "#ffb23c", "#3fe08a"]; // los cuatro pulsadores del atril
const GY = 1.62; // centro del gong
const nada = () => {}, PUNTA = new Vector3(1.46, 1.8, 1.06), SIN_MONO = { punta: () => PUNTA, entrar: nada, golpear: nada, cargar: nada, caer: nada, calma: nada, bailar: nada, tension: nada, latir: nada, paso: nada, fuera: nada };
const APERTURA = [0.1, 0.3, 0.5, 0.68, 0.85, 1]; // cuánto se abre el telón del fondo según la racha

function entorno(r) {
  const s = new Scene(), p = new PMREMGenerator(r), caja = new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ side: BackSide })); caja.material.color.setRGB(0.07, 0.035, 0.1); s.add(caja);
  for (const [w, h, x, y, z, a, b, c] of [[9, 5, -5, 10, 7, 11, 9.4, 7.4], [2.2, 12, -13, 1, 5, 6, 3.6, 5.4], [1.6, 10, 12, 3, 6, 6, 3.8, 2.6], [16, 3, 0, 13, -7, 5, 4, 3.4], [10, 6, 3, -9, 7, 0.8, 0.3, 0.4], [9, 5, -1.5, 5.4, 12, 3.2, 2.6, 2], [12, 7, 2, -1.5, 14, 1.1, 0.8, 0.7]]) {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ side: DoubleSide })); m.material.color.setRGB(a, b, c); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  const t = p.fromScene(s, 0.015, 0.1, 60); limpiar(s); p.dispose(); return t;
}
function manchaTex(duro) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [q, a] of duro ? [[0, 1], [0.25, 0.95], [0.45, 0.35], [1, 0]] : [[0, 1], [0.3, 0.45], [0.65, 0.1], [1, 0]]) r.addColorStop(q, `rgba(255,255,255,${a})`);
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new CanvasTexture(c);
}


/** Todas las luces sueltas (chispas, estallidos, cohetes, brasas): un único Points con lo vivo delante */
class Luces {
  constructor(n) {
    this.n = n; this.l = []; const g = (this.g = new BufferGeometry());
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.tam = new Float32Array(n);
    g.setAttribute("position", new BufferAttribute(this.pos, 3)); g.setAttribute("color", new BufferAttribute(this.col, 4)); g.setAttribute("tam", new BufferAttribute(this.tam, 1));
    this.u = { alto: { value: 900 }, t: { value: manchaTex(true) } };
    this.o = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: this.u, vertexShader: "attribute vec4 color; attribute float tam; varying vec4 c; uniform float alto; void main(){ c = color; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = clamp(tam * alto / -p.z, 1., 220.); }", fragmentShader: "uniform sampler2D t; varying vec4 c; void main(){ float a = texture2D(t, gl_PointCoord).a; gl_FragColor = vec4(mix(c.rgb, vec3(1.), smoothstep(.75, 1., a) * .6) * a * c.a, a * c.a); }" }));
    this.o.frustumCulled = false; this.o.renderOrder = 20; this.k = new Color();
  }
  pon(q) { if (this.l.length < this.n) { this.k.set(q.c); q.r = this.k.r; q.gg = this.k.g; q.b = this.k.b; q.t ||= 0; this.l.push(q); } }
  estallido(p, { n = 90, v = 4, colores = ORO, g = -3, d = 1.1, tam = 0.09, roce = 1.8, arriba = 0 } = {}) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, h = az(-1, 1), k = Math.sqrt(1 - h * h), f = v * az(0.45, 1); this.pon({ d: d * az(0.55, 1), x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * k * f, vy: h * f + arriba, vz: Math.sin(a) * k * f, g, roce, s: tam * az(0.5, 1.2), c: colores[i % colores.length], bri: Math.random() < 0.3 }); }
  }
  paso(dt) {
    const v = []; let i = 0;
    for (const q of this.l) {
      q.t += dt; const u = q.t / q.d; if (u >= 1) { q.fin?.(q); continue; }
      if (q.t < 0) { v.push(q); continue; }
      const f = q.roce ? Math.exp(-q.roce * dt) : 1; q.vx *= f; q.vz *= f; q.vy = q.vy * f + (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.estela?.(q, dt); v.push(q);
      const a = (1 - u * u) * (q.bri ? 0.45 + 0.55 * Math.sin(q.t * 40 + q.s * 900) : 1) * (q.a ?? 1);
      this.pos.set([q.x, q.y, q.z], i * 3); this.col.set([q.r, q.gg, q.b, Math.max(0, a)], i * 4); this.tam[i++] = q.s * (1 - u * 0.55);
      if (i >= this.n) break;
    }
    this.l = v.slice(0, this.n); this.g.setDrawRange(0, i); for (const k of ["position", "color", "tam"]) this.g.attributes[k].needsUpdate = true;
  }
}

const LLAMA = `varying vec2 v; uniform float t, f, azul; 
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), q = fract(p); q = q*q*(3.-2.*q); return mix(mix(h(i), h(i+vec2(1,0)), q.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), q.x), q.y); }
float b(vec2 p){ return n(p)*.55 + n(p*2.1)*.28 + n(p*4.3)*.17; }
void main(){ vec2 p = v; float y = p.y; float x = (p.x - .5) * 2.; x += (b(vec2(p.x*2.5, y*2.2 - t*1.7)) - .5) * 1.1 * y;
 float an = mix(.62, .05, pow(y, .75)) * (.6 + .4*f); float d = 1. - smoothstep(an*.35, an, abs(x)); float r = b(vec2(p.x*4., y*3. - t*2.6));
 float a = d * smoothstep(1.02, .3, y / (.35 + .65*f) + (r - .5)*.7) * smoothstep(0., .28, y) * step(.01, f);
 vec3 cal = mix(vec3(1., .16, .02), vec3(1., .62, .1), smoothstep(.15, .6, a)); cal = mix(cal, vec3(1., .95, .7), smoothstep(.55, 1., a*(1.15 - y)));
 vec3 fr = mix(vec3(.3, .1, 1.), vec3(.55, .4, 1.), smoothstep(.15, .6, a)); fr = mix(fr, vec3(.95, .9, 1.), smoothstep(.55, 1., a*(1.15 - y)));
 gl_FragColor = vec4(mix(cal, fr, azul) * a * 1.25, a); }`;
const UV = "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";

/** Paño de seda con pliegues; `forma(v)` da el borde de dentro (0 arriba, 1 abajo) en cada fotograma */
class Pano {
  constructor(nx, ny, pliegues, mat, oroAbajo) {
    this.nx = nx; this.ny = ny; this.p = pliegues; const g = new PlaneGeometry(1, 1, nx, ny), c = new Float32Array((nx + 1) * (ny + 1) * 3), A = new Color("#5a22a0"), B = new Color("#f2b84a");
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = oroAbajo && j >= ny - 1 ? B : A; c.set([k.r, k.g, k.b], (j * (nx + 1) + i) * 3); } g.setAttribute("color", new BufferAttribute(c, 3));
    this.m = new Mesh(g, mat); this.m.frustumCulled = false;
  }
  /** x0(v) → x1(v): bordes del paño; de y0 (arriba) a y1; hondo: relieve del pliegue */
  coser(t, x0, x1, y0, y1, hondo, aire = 0, onda = null, ch = null) {
    const { nx, ny } = this, p = this.m.geometry.attributes.position, n = this.m.geometry.attributes.normal;
    for (let j = 0; j <= ny; j++) { const v = j / ny, a = Math.min(x0(v), x1(v)), b = Math.max(x0(v), x1(v)), an = Math.max(0.05, Math.abs(b - a)), y = mez(y0, y1, v); for (let i = 0; i <= nx; i++) {
      const u = i / nx, k = u * this.p * TAU + Math.sin(v * 2.3 + u * 6) * 0.55 + t * 0.45, s = Math.sin(k), q = j * (nx + 1) + i, x = a + (b - a) * u, d = (hondo * this.p * TAU) / an;
      p.setXYZ(q, x + Math.sin(t * 1.2 + v * 3 + u * 2) * aire * v, y + s * 0.03 * v - (onda ? onda(u) * v : 0), (s + 0.25 * Math.sin(k * 2.1 + 1)) * hondo); let m = -Math.cos(k) * d * 0.5, ny2 = 0;
      if (ch) { const X = p.getX(q) - ch.x, Y = p.getY(q) - ch.y, D = Math.hypot(X, Y) || 1, w = (D - ch.r) / ch.an, f = Math.exp(-w * w) * ch.f; if (f > 0.004) { p.setX(q, p.getX(q) + (X / D) * f * ch.an * 0.42); p.setY(q, p.getY(q) + (Y / D) * f * ch.an * 0.2); m += (X / D) * w * f * -2.6; ny2 = (Y / D) * w * f * -2; } } // la onda del gong recorre la tela
      const l = Math.hypot(m, ny2, 1); n.setXYZ(q, m / l, ny2 / l, 1 / l);
    } }
    p.needsUpdate = n.needsUpdate = true;
  }
}

export class Escenario {
  static async crear(lienzo, op) { const p = new Escenario(lienzo, op); try { await p.montar(); } catch (e) { p.fuera(); throw e; } return p; }

  constructor(lienzo, { avisar } = {}) {
    this.c = lienzo; this.avisar = avisar || (() => {}); this.ligero = Math.min(window.innerWidth, window.innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4;
    const r = (this.r = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" }));
    r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.shadowMap.enabled = !this.ligero; r.shadowMap.type = PCFShadowMap; r.setClearColor("#170727"); r.debug.checkShaderErrors = Boolean(import.meta.env.DEV);
    this.dpr = Math.min(this.ligero ? 1.75 : 2, window.devicePixelRatio || 1); this.lentos = 0; this.t = 0; this.tareas = []; this.q = 0; this.racha = 0; this.sacude = 0; this.latido = 0;
    this.oscuro = { x: 0, m: 0 }; this.rojo = { x: 0, m: 0 }; this.telon = { x: 0, m: 0, v: 0 }; this.fuego = { x: 0, m: 0 }; this.raton = { x: 0, y: 0, a: 0, b: 0 }; this.modo = "calma";
    this.abre = { x: 0, m: 0 }; this.choque = 9; this.cam = { azi: 0, alza: 0.1, x: 0, y: 1.6, z: 0, an: 4.6, al: 3.9, giro: 0 }; this.meta = { ...this.cam }; this.vel = 3; this.h = null;
    this.perdido = (e) => { e.preventDefault(); this.roto = true; this.avisar("roto"); }; lienzo.addEventListener("webglcontextlost", this.perdido);
    this.alMover = (e) => { if (e.pointerType !== "touch") { this.raton.x = (e.clientX / innerWidth) * 2 - 1; this.raton.y = (e.clientY / innerHeight) * 2 - 1; } }; window.addEventListener("pointermove", this.alMover);
    this.alVer = () => { this.antes = 0; if (!document.hidden) this.seguir(); }; document.addEventListener("visibilitychange", this.alVer);
  }

  async montar() {
    const e = (this.e = new Scene()), cam = (this.camara = new PerspectiveCamera(30, 1, 0.1, 80)); e.add(cam); this.rt = entorno(this.r); e.environment = this.rt.texture; e.environmentIntensity = 0.9;
    const luzTex = manchaTex(), gong = await crearGong({ quieto: false, sinMaza: true, px: this.ligero ? 400 : 800, alPasar() {}, repintar() {}, muerta: false }, { modo: "juego" }); if (this.fin) return;
    // El Rey Mono y la feria llegan cuando llegan: con la red lenta (o si faltan) se juega igual con el gong y el telón cerrado
    this.mono = SIN_MONO; this.feria = null;
    crearGongista(e, { halo: luzTex, pequeno: this.ligero }).then((m) => { if (this.fin) return m.fuera(); this.mono = m; m.entrar(); }).catch((x) => console.warn("Gongista:", x));
    crearFeria(cam).then((x) => { if (this.fin) return x.fuera(); this.feria = x; }).catch((x) => console.warn("Feria:", x));
    this.gongO = gong; this.gongG = new Group(); this.gongG.add(gong.escena); this.gongG.position.y = 0.32; e.add(this.gongG); if (this.ligero) gong.escena.traverse((o) => { if (o.isLight) o.castShadow = false; });
    // --- tarima de laca morada con candilejas ---
    const mOro = oro(256), brillo = (c, x = {}) => new MeshPhysicalMaterial({ color: c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8, ...x }), noche = brillo("#1b0733"), laca = brillo("#3f1170"), R = 4.1, T = new Group(); e.add(T);
    T.add(malla([torno([[0.001, 0], [2.4, 0]], 90), torno([[3.45, 0], [R - 0.1, 0]], 120)], noche, 2), malla([torno([[2.48, 0], [3.4, 0]], 120), torno([[R - 0.08, -0.12], [R - 0.08, -0.5]], 120)], laca, 2));
    const aros = [2.44, 3.42].map((r) => torno([[r - 0.04, 0], [r - 0.035, 0.012], [r + 0.035, 0.012], [r + 0.04, 0]], 120)); aros.push(torno([[R - 0.14, 0], [R - 0.1, 0.05], [R + 0.03, 0.05], [R + 0.07, -0.02], [R + 0.03, -0.12], [R - 0.08, -0.13]], 120), torno([[R - 0.08, -0.48], [R + 0.06, -0.5], [R + 0.08, -0.6], [R + 0.03, -0.64]], 120));
    T.add(malla(aros, mOro, 2)); const esc = new Group(); esc.position.y = 0.32; e.add(esc);
    esc.add(malla([torno([[0.001, 0], [2.12, 0], [2.12, -0.32]], 90)], laca, 2), malla([torno([[2.04, 0.002], [2.06, 0.03], [2.17, 0.025], [2.18, -0.04], [2.12, -0.07]], 90)], mOro, 2));
    const nB = 52; this.bomb = new InstancedMesh(new SphereGeometry(0.055, 12, 8), new MeshBasicMaterial({ toneMapped: false }), nB); { const m = new Matrix4(); for (let i = 0; i < nB; i++) { const a = (i / nB) * TAU; m.makeTranslation(Math.cos(a) * (R - 0.02), -0.3, Math.sin(a) * (R - 0.02)); this.bomb.setMatrixAt(i, m); this.bomb.setColorAt(i, new Color("#ffcf73")); } } T.add(this.bomb);
    const suelo = new Mesh(new PlaneGeometry(60, 30), new ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: UV, fragmentShader: "varying vec2 v; void main(){ gl_FragColor = vec4(.035, .01, .07, smoothstep(1., .7, v.y)); }" })); suelo.renderOrder = -1; suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, -0.64, 8); e.add(suelo);
    this.anillo = { r: { value: 9 }, f: { value: 0 } }; { const m = new Mesh(new PlaneGeometry(R * 2, R * 2), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: this.anillo, vertexShader: UV, fragmentShader: `varying vec2 v; uniform float r, f; void main(){ float l = length(v - .5) * ${(R * 2).toFixed(2)}, a = exp(-pow((l - r) * 5., 2.)) + .4 * exp(-pow((l - r + .45) * 7., 2.)) + .22 * exp(-pow((l - r) * 1.2, 2.)); gl_FragColor = vec4(vec3(1., .74, .36) * a * f * step(l, ${(R - 0.1).toFixed(2)}), 1.); }` })); m.rotation.x = -Math.PI / 2; m.position.y = 0.334; m.renderOrder = 2; e.add(m); }
    // --- telones: van pegados a la pantalla (siempre en los bordes, gire lo que gire la cámara) ---
    const seda = (x) => new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, sheen: 0.8, sheenColor: "#b072ff", sheenRoughness: 0.45, side: DoubleSide, envMapIntensity: 0.8, ...x });
    this.mFondo = seda({ color: "#8a78a8" }); this.mLado = seda({}); this.mBoca = seda({ depthTest: false, depthWrite: true }); const f = this.ligero ? 0.6 : 1, n = (k) => Math.round(k * f);
    this.fondos = [-1, 1].map(() => new Pano(n(130), 18, 12, this.mFondo)); this.lados = [-1, 1].map(() => new Pano(n(90), 26, 7, this.mLado, true)); this.boca = [-1, 1].map(() => new Pano(n(150), 30, 11, this.mBoca, true));
    this.boca.forEach((b) => { b.m.renderOrder = 30; b.m.material.depthTest = true; }); this.cenefa = new Pano(n(340), 12, 22, this.mLado, true); for (const p of [...this.fondos, this.cenefa, ...this.lados, ...this.boca]) cam.add(p.m);
    this.alza = [-1, 1].map(() => { const m = new Mesh(new TorusGeometry(0.5, 0.12, 10, 40), mOro); cam.add(m); return m; });
    this.brillo = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: manchaTex(), color: "#b98cff", transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, toneMapped: false })); this.brillo.position.set(0, 2.3, -3.2); this.brillo.scale.set(13, 9, 1); this.brillo.renderOrder = 1; e.add(this.brillo);
    // --- focos con volumen ---
    this.haces = []; const cono = new ConeGeometry(1, 1, 40, 1, true); cono.translate(0, -0.5, 0);
    for (let i = 0; i < 6; i++) {
      const u = { c: { value: new Color("#ffe2a6") }, a: { value: 0.2 } }, m = new Mesh(cono, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: u, vertexShader: "varying float y; varying float k; void main(){ y = -position.y; vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); k = abs(dot(n, normalize(p.xyz))); gl_Position = projectionMatrix * p; }", fragmentShader: "varying float y; varying float k; uniform vec3 c; uniform float a; void main(){ float q = pow(k, 1.8) * pow(1. - y, 1.15) * smoothstep(0., .04, y); gl_FragColor = vec4(c * q * a, q * a); }" }));
      m.position.set((i - 2.5) * 1.7, 7.4, -1.2 + (i % 2) * 1.4); m.renderOrder = 12; m.frustumCulled = false; e.add(m); this.haces.push({ m, u, fin: new Vector3(0, 0, 0), meta: new Vector3((i - 2.5) * 1.4, 0, 0), fase: i * 1.7 });
    }
    // --- faroles: uno más encendido con cada acierto seguido ---
    { const cuerpo = torno([[0.1, 0.27], [0.2, 0.24], [0.29, 0.13], [0.31, 0], [0.29, -0.13], [0.2, -0.24], [0.1, -0.27]], 14), tapas = [torno([[0.001, 0.36], [0.04, 0.36], [0.05, 0.32], [0.12, 0.31], [0.12, 0.25], [0.001, 0.25]], 24), torno([[0.001, -0.25], [0.12, -0.25], [0.12, -0.31], [0.05, -0.32], [0.001, -0.33]], 24)], rojo = sedaRoja("#c41128"), tH = texHalo();
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, q = []; for (const [r, y] of [[0.1, 0.27], [0.2, 0.24], [0.29, 0.13], [0.312, 0], [0.29, -0.13], [0.2, -0.24], [0.1, -0.27]]) q.push(new Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); tapas.push(new TubeGeometry(new CatmullRomCurve3(q), 16, 0.006, 5)); }
      this.faroles = [0, 1, 2, 3, 4].map((i) => { const G = new Group(), P = new Group(); G.add(P); const mat = new MeshStandardMaterial({ color: "#a30d22", emissive: "#ff4a14", emissiveIntensity: 0, roughness: 0.55, side: DoubleSide }), l = halo(tH, "#ff9a3c", 2.1, 0); const hilo = new Mesh(new CylinderGeometry(0.006, 0.006, 7, 6), new MeshBasicMaterial({ color: "#3a1458" })); hilo.position.y = 3.85; P.add(new Mesh(cuerpo, mat), malla(tapas.map((g) => g.clone()), mOro, 0), malla([pon(borla(0.34, 12), [0, -0.33, 0])], rojo, 0), hilo, l); e.add(G); return { G, P, mat, l, luz: 0, meta: 0, i, v: 0, a: 0 }; }); }
    // --- llamaradas de la racha, a los lados del gong ---
    this.llamas = [-1, 1].map((s) => { const u = { t: { value: s * 9 }, f: { value: 0 }, azul: { value: 0 } }, m = new Mesh(new PlaneGeometry(1.5, 3.2), new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: u, vertexShader: UV, fragmentShader: LLAMA })); m.position.set(s * 2.45, 1.6, -1.1); m.renderOrder = 10; m.visible = false; e.add(m); return { m, u, s }; });
    // --- efectos ---
    this.luces = new Luces(this.ligero ? 1300 : 2400); e.add(this.luces.o);
    const nC = this.ligero ? 140 : 260; this.conf = new InstancedMesh(new PlaneGeometry(0.11, 0.07), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.35, metalness: 0.35, envMapIntensity: 1.3 }), nC); this.conf.frustumCulled = false; this.conf.visible = false; this.confL = []; const cc = ["#ffc83d", "#ff3d55", "#4b9bff", "#37d07d", "#fff2cf"]; for (let i = 0; i < nC; i++) { this.conf.setColorAt(i, new Color(cc[i % 5])); this.confL.push({ t: 99 }); } e.add(this.conf);
    this.medir();
  }

  // ---------- encuadre ----------
  medir() {
    const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return; this.w = w; this.hh = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.camara.aspect = w / h; this.luces.u.alto.value = h * this.dpr * 1.85;
    if (!this.listoCam) { this.listoCam = true; this.poner("general"); Object.assign(this.cam, this.meta); }
  }
  /** Zona de la pantalla (px) donde va el gong */
  hueco(r) {
    const a = this.h; this.h = r; if (!a) this.hs = { ...r }; this.medir(); this.poner(this.pose || "general"); if (!a) Object.assign(this.cam, this.meta);
    // faroles: en arco sobre el gong si hay alto; si no, repartidos a los lados
    const alto = r.h / r.w > 1.02; this.alto = alto; const P = alto ? [[-1.75, 3.95], [-0.95, 4.3], [0, 4.5], [0.95, 4.3], [1.75, 3.95]] : [[-2.95, 2.75], [-2.3, 3.5], [0, 4.25], [2.3, 3.5], [2.95, 2.75]]; this.faroles.forEach((f, i) => f.G.position.set(P[i][0], P[i][1], alto ? 0.2 : -0.3));
  }
  poner(pose) {
    this.pose = pose; const e = this.h && this.h.h / this.h.w <= 1.02; const { vel, ...m } = { general: { azi: 0.06, alza: 0.1, x: 0.2, y: e ? 2.3 : 2.32, z: 0, an: 4.75, al: e ? 4.75 : 5, giro: 0, vel: 2.6 }, cerca: { azi: -0.16, alza: 0.1, x: 0.55, y: 1.55, z: 0.4, an: 4, al: 3.3, giro: -0.02, vel: 5 },
      bien: { azi: 0.34, alza: 0.03, x: 0.25, y: e ? 2.05 : 2.3, z: 0, an: 4.2, al: e ? 3.7 : 4.6, giro: 0.035, vel: 3.6 }, gala: { azi: 0, alza: 0.02, x: 0, y: 2.35, z: 0, an: 5.6, al: 5.3, giro: 0, vel: 1.8 }, mal: { azi: -0.1, alza: 0.2, x: 0.4, y: 1.8, z: 0, an: 4.8, al: 4.3, giro: -0.045, vel: 2.6 } }[pose]; this.vel = vel; Object.assign(this.meta, m);
  }
  enfocar(dt) {
    const c = this.cam, m = this.meta, k = 1 - Math.exp(-this.vel * dt), t = this.t, H = this.hs || { x: 0, y: 0, w: this.w, h: this.hh }; if (this.hs) for (const q in H) H[q] += (this.h[q] - H[q]) * (1 - Math.exp(-5 * dt)); for (const q in m) c[q] += (m[q] - c[q]) * k;
    const tan = Math.tan((30 * Math.PI) / 360), px = Math.min(H.w / c.an, H.h / c.al), D = (this.hh / (2 * tan * px)) * (1 - 0.13 * this.q * (this.pose === "general" ? 1 : 0)), R = this.raton; R.a += (R.x - R.a) * Math.min(1, dt * 3); R.b += (R.y - R.b) * Math.min(1, dt * 3);
    const nervio = this.pose === "general" ? Math.max(0, this.q - 0.6) : 0, a = c.azi + Math.sin(t * (this.pose === "gala" ? 0.9 : 0.32)) * (this.pose === "gala" ? 0.5 : 0.06) + R.a * 0.09 + nervio * 0.03 * Math.sin(t * 5.1), al = tope(c.alza + Math.sin(t * 0.23) * 0.012 - R.b * 0.03, 0.01, 1.2), C = this.camara; this.sacude *= Math.exp(-dt * 5); const s = this.sacude * 0.08;
    C.position.set(c.x + Math.sin(a) * Math.cos(al) * D + az(-s, s), Math.max(0.35, c.y + Math.sin(al) * D + az(-s, s)), c.z + Math.cos(a) * Math.cos(al) * D); C.up.set(Math.sin(c.giro), Math.cos(c.giro), 0); C.lookAt(c.x, c.y, c.z); this.D = D; this.aziR = a;
    C.setViewOffset(this.w, this.hh, this.w / 2 - H.x - H.w / 2, this.hh / 2 - H.y - H.h / 2, this.w, this.hh); C.updateProjectionMatrix();
  }
  /** Bordes de la pantalla a la distancia d, en metros de la cámara */
  marco(d) { const P = this.camara.projectionMatrix.elements; return { i: (d * (-1 + P[8])) / P[0], d: (d * (1 + P[8])) / P[0], a: (d * (1 + P[9])) / P[5], b: (d * (-1 + P[9])) / P[5] }; }
  telones(dt) {
    const t = this.t, o = this.telon.x, bajo = this.w < this.hh;
    const donde = (d) => { const m = this.marco(d), H = this.hs || { x: 0, y: 0, w: this.w, h: this.hh }, W = m.d - m.i, Al = m.a - m.b; return { m, W, Al, gx: m.i + ((H.x + H.w / 2) / this.w) * W, gy: m.a - ((H.y + H.h / 2) / this.hh) * Al + (GY + 0.32 - this.cam.y) }; };
    const sale = (d, x, y) => { const f = Math.exp(-this.choque * 2.3) * Math.min(1, this.choque * 12); return f < 0.02 ? null : { x, y, r: this.choque * d * 0.62, an: d * 0.085, f }; }; // la onda, a la distancia d
    { const d = this.D + 6.5, { m, W, gx, gy } = donde(d), e = W * 0.1, A = this.abre.x * W * (bajo ? 0.62 : 0.4), ch = sale(d, gx, gy), hueco = (v) => A * (0.62 + 0.38 * sua(v * 1.25)); this.fondos.forEach((f, i) => { f.m.position.z = -d; const s = i ? 1 : -1, borde = i ? m.d + e + A * 0.35 : m.i - e - A * 0.35; f.coser(t * 0.5 + i * 3, i ? (v) => gx + hueco(v) + Math.sin(t * 0.7 + v * 3) * 0.06 : () => borde, i ? () => borde : (v) => gx + s * hueco(v) + Math.sin(t * 0.7 + v * 3 + 1) * 0.06, m.a + 0.4, m.b - 0.4, 0.34, 0, null, ch); }); }
    if (this.feria) { const d = this.D + 9, q = donde(d), metro = d / this.D, R = this.raton; this.feria.m.visible = this.abre.x > 0.01; this.feria.paso(dt, { d, gx: q.gx + this.aziR * metro * 0.9, gy: q.gy, metro, luz: (0.74 - this.oscuro.x * 0.42) * (1 - this.rojo.x * 0.45), fiesta: this.modo === "fiesta" ? 1 : 0, mx: R.a * 0.004 + this.aziR * 0.006, my: R.b * -0.003 }); }
    this.lados.forEach((p, i) => { // recogidos con su alzapaño, como en un teatro
      const d = this.D + 2.6, m = this.marco(d), W = m.d - m.i, H = m.a - m.b, s = i ? 1 : -1, x0 = (s < 0 ? m.i : m.d) + s * W * 0.03, an = W * (bajo ? 0.27 : 0.2), v0 = 0.56, ancho = (v) => an * (v < v0 ? mez(1, 0.4, sua(v / v0) ** 1.3) : mez(0.4, 0.62, sua((v - v0) / 0.44)));
      const g = donde(d); p.m.position.z = -d; p.coser(t, () => x0, (v) => x0 - s * (ancho(v) + Math.sin(t * 0.8 + v * 4 + i * 2) * 0.035 * an), m.a + 0.3, m.b - 0.2, W * 0.011, 0.02, null, sale(d, g.gx, g.gy));
      const A = this.alza[i], r = an * 0.2; A.position.set(x0 - s * r * 0.95, m.a + 0.3 - (H + 0.5) * v0, -d); A.rotation.set(1.3, s * 0.32, 0); A.scale.set(r * 2.25, r * 1.1, r * 1.1);
    });
    { const d = this.D + 2.2, m = this.marco(d), W = m.d - m.i, H = m.a - m.b, k = bajo ? 3 : 5; this.cenefa.m.position.z = -d; this.cenefa.coser(t * 0.7, () => m.i - 0.3, () => m.d + 0.3, m.a + 0.2, m.a - H * (bajo ? 0.115 : 0.1), W * 0.006, 0, (u) => Math.abs(Math.sin(u * Math.PI * k)) ** 0.7 * H * 0.055, sale(d, donde(d).gx, donde(d).gy)); }
    const ver = o < 0.99; this.boca.forEach((p, i) => { p.m.visible = ver; if (!ver) return; const d = 2.2, m = this.marco(d), W = m.d - m.i, s = i ? 1 : -1, c = (m.i + m.d) / 2, fin = (s < 0 ? m.i : m.d) + s * W * 0.02, an = Math.abs(fin - c) + W * 0.015, cola = 4 * o * (1 - o);
      p.m.position.z = -d; p.coser(t, () => fin + s * W * 0.12 * o, (v) => fin - s * (an * (1 - o * 1.02) - cola * W * 0.09 * (v - 0.25)) + s * W * 0.1 * o, m.a + 0.05, m.b - 0.05 + 0.06 * cola, W * mez(0.007, 0.013, o), 0.004); });
  }

  // ---------- órdenes ----------
  luego(ms, fn) { this.tareas.push({ t: this.t + ms / 1000, fn }); }
  gong(luz = null) { this.golpes = (this.golpes || 0) + 1; this.mono.golpear(this.racha); this.gongO.actualizar({ modo: "juego", golpes: this.golpes, luz, toque: this.toque ?? null }); }
  luzDe(luz, toque) { this.toque = toque; this.gongO.actualizar({ modo: "juego", golpes: this.golpes || 0, luz, toque }); }
  cerrar() { this.tareas = []; this.abre.m = 0; this.mono.calma(); Object.assign(this.telon, { x: 0, m: 0, v: 0 }); this.modo = "calma"; this.racha = 0; this.q = 0; this.fuego.m = 0; this.rojo.m = 0; this.oscuro.m = 0; this.giro = null; this.faroles.forEach((f) => { f.meta = 0; }); this.poner("general"); this.luzDe(null, null); }
  /** Portada del juego: se abre el telón y los faroles se encienden uno a uno */
  antesala() { this.telon.m = 1; this.luego(900, () => { this.abre.m = 1; }); this.mono.entrar(); this.luego(1690, () => this.mono.entrar()); this.poner("general"); this.faroles.forEach((f, i) => this.luego(700 + i * 260, () => this.farol(i, true))); this.luego(1700, () => { this.gong(); this.luego(420, () => this.golpe(0.8)); }); }
  farol(i, si) { const f = this.faroles[i]; if (!f || f.meta === (si ? 1 : 0)) return; f.meta = si ? 1 : 0; f.v = si ? 2.4 : -1.6; const p = f.G.position; if (si) this.luces.estallido(p, { n: 36, v: 2.2, d: 0.9, tam: 0.07 }); else for (let k = 0; k < 14; k++) this.luces.pon({ d: az(0.8, 1.6), x: p.x + az(-0.1, 0.1), y: p.y + 0.2, z: p.z, vx: az(-0.2, 0.2), vy: az(0.4, 1), vz: 0, s: az(0.08, 0.16), c: "#7a6a9a", a: 0.35 }); }
  /** Se abre el telón, la cámara baja volando hasta el gong y suena el primer golpe */
  abrir() { this.telon.m = 1; this.abre.m = APERTURA[0]; this.mono.entrar(); this.modo = "fiesta"; this.poner("general"); Object.assign(this.cam, { azi: -0.75, alza: 0.42, an: 8.5, al: 7.5, giro: 0.08 }); this.vel = 2.6; this.gong(); this.luego(420, () => this.golpe(1)); this.luego(1500, () => { if (this.modo === "fiesta") this.modo = "calma"; }); }
  pregunta() { this.mono.calma(); if (this.telon.x > 0.9) this.giro = 0; this.tareas = []; this.telon.m = 1; this.modo = "calma"; this.q = 0; this.rojo.m = 0; this.oscuro.m = 0; this.luzDe(null, null); this.poner("general"); }
  /** q: 0 (empieza) … 1 (se acaba el tiempo) */
  tension(q) { this.q = q; this.mono.tension(q); this.rojo.m = tramo(q, 0.7, 1); this.oscuro.m = tramo(q, 0.4, 1) * 0.45; }
  latir() { this.latido = 1; this.mono.latir(); }
  /** La respuesta elegida sale volando hasta el bastón del Rey Mono, que se carga y se prepara para golpear */
  encerrar(n, desde) {
    this.mono.cargar(); const o = desde && this.mundoDe(desde), d = 0.3; if (o) { const p = this.mono.punta().clone(); this.luces.pon({ d, x: o.x, y: o.y, z: o.z, vx: (p.x - o.x) / d, vy: (p.y - o.y) / d + 0.9, vz: (p.z - o.z) / d, g: -6, s: 0.4, c: COLOR[n], estela: this.rastro(COLOR[n]), fin: () => { this.carga = { c: COLOR[n], t: 0 }; this.luces.estallido(p, { n: 24, v: 1.8, d: 0.45, colores: [COLOR[n], "#fff3c4"], g: 0 }); } }); }
    this.luzDe(null, n); this.modo = "duda"; this.oscuro.m = 0.65; this.rojo.m = 0; this.poner("cerca");
  }
  rastro(c) { return (q, dt) => { for (let i = 0; i < dt * 140; i++) this.luces.pon({ d: 0.45, x: q.x + az(-0.05, 0.05), y: q.y + az(-0.05, 0.05), z: q.z, vx: az(-0.5, 0.5), vy: az(-0.6, 0.3), vz: 0, s: 0.13, c }); }; }
  golpe(f) {
    this.choque = 0; this.feria?.golpe(); this.faroles.forEach((q) => { const x = q.G.position.x; q.v += (x ? Math.sign(x) : az(-1, 1)) * 5.5 * f; }); this.avisar("golpe");
    this.sacude = Math.max(this.sacude, 0.7 * f); this.luces.estallido(this.centro(), { n: (this.ligero ? 70 : 130) * f, v: 4.6, d: 1.3 });
  }
  polvo(p) { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; this.luces.pon({ d: az(0.35, 0.7), x: p.x + Math.cos(a) * 0.2, y: p.y + 0.04, z: p.z + Math.sin(a) * 0.12, vx: Math.cos(a) * az(0.8, 1.7), vy: az(0.1, 0.5), vz: Math.sin(a) * 0.7, roce: 3, s: az(0.1, 0.2), c: "#c9a2ff", a: 0.3 }); } }
  centro() { return new Vector3(0, GY + 0.32, 0.25); }
  /** Acierto: el Rey Mono salta y golpea, la onda lo sacude todo y el telón del fondo se abre un poco más */
  acierto(n, racha) {
    this.racha = racha; this.q = 0; this.rojo.m = 0; this.oscuro.m = 0; this.modo = "fiesta"; this.poner("bien"); this.gong(n); const C = [COLOR[n], "#fff3c4", COLOR[n]], c = this.centro(); this.chispazo(new Vector3((n - 1.5) * 0.655, 0.95, 1.1), C);
    this.luego(520, () => { this.abre.m = APERTURA[Math.min(5, racha)]; }); for (let i = Math.min(5, racha) - 1; i >= 0; i--) this.luego(520, () => this.farol(i, true));
    this.carga = null; this.luego(420, () => { this.golpe(1); this.luces.estallido(c, { n: 60, v: 6, colores: C, d: 1.2 }); });
    if (racha >= 3) { this.fuego.m = Math.min(1, 0.5 + racha * 0.06); this.luego(420, () => { for (const s of [-1, 1]) this.chorro(s * 2.2, 0.1, -0.7, racha); }); this.luego(650, () => this.cohete()); } if (racha >= 5 && racha % 5 === 0) { this.confeti(0.7); for (const k of [900, 1200, 1500]) this.luego(k, () => this.cohete()); }
  }
  chispazo(p, colores) { this.luces.estallido(p, { n: 26, v: 2, d: 0.6, colores }); }
  /** Punto del escenario que se ve en ese sitio de la ventana (a la altura del atril): de ahí sale volando la respuesta */
  mundoDe({ x, y }) { const r = this.c.getBoundingClientRect(), v = new Vector3(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2, 0.5).unproject(this.camara).sub(this.camara.position).normalize(); return this.camara.position.clone().addScaledVector(v, this.D - 1.6); }
  fallo(n) { this.mono.caer(); if (this.carga) this.luces.estallido(this.mono.punta().clone(), { n: 26, v: 1.4, colores: ["#8a5cff", "#5a3a8a"], g: -3, d: 0.7 }); this.carga = null; this.luego(420, () => { this.abre.m = APERTURA[0]; }); this.faroles.forEach((f, i) => this.farol(i, false)); this.racha = 0; this.fuego.m = 0; this.q = 0; this.rojo.m = 0; this.oscuro.m = 0.55; this.modo = "mal"; this.sacude = 1; this.poner("mal"); this.luzDe(n, this.toque ?? null); if (this.toque != null) this.luces.estallido(new Vector3((this.toque - 1.5) * 0.655, 0.9, 1.1), { n: 34, v: 1.8, colores: ["#8a5cff", "#5a3a8a", "#ff6a78"], g: -2.6, d: 0.9 }); }
  /** Final: focos de colores; con victoria, confeti y fuegos artificiales */
  fiesta(gana) { this.tareas = []; this.q = 0; this.rojo.m = 0; this.oscuro.m = gana ? 0 : 0.3; this.modo = gana ? "fiesta" : "calma"; this.poner("gala"); this.carga = null; if (gana) { this.abre.m = 1; this.luego(3000, () => this.mono.bailar()); } else this.mono.calma(); this.faroles.forEach((f, i) => { if (gana) this.luego(i * 130, () => this.farol(i, true)); }); for (const k of gana ? [900, 1800] : []) this.luego(k, () => { this.gong(); this.golpe(1); }); this.fuego.m = gana ? 0.7 : 0; if (gana) { this.gong(); this.confeti(1); for (let i = 0; i < 9; i++) this.luego(300 + i * 480, () => this.cohete()); } }
  chorro(x, y, z, r) { for (let i = 0; i < 46; i++) this.luces.pon({ t: -i * 0.012, d: az(0.7, 1.2), x: x + az(-0.15, 0.15), y, z, vx: az(-0.7, 0.7), vy: az(4, 7), vz: az(-0.4, 0.4), g: -6, roce: 0.6, s: az(0.05, 0.11), c: (r >= 10 ? ["#b18cff", "#e9dcff", "#6f7bff"] : ORO)[i % 3] }); }
  cohete() {
    const C = FIESTA[Math.floor(Math.random() * 5)], x = az(-1, 1) * 2.7, z = -2, y = az(3, 4.6), d = az(0.45, 0.65);
    this.luces.pon({ d, x, y: 0, z, vx: 0, vy: y / d, vz: 0, s: 0.18, c: "#fff0c0", estela: (q, dt) => { if (Math.random() < dt * 70) this.luces.pon({ d: 0.4, x: q.x, y: q.y, z: q.z, vx: az(-0.3, 0.3), vy: -1, vz: 0, s: 0.1, c: "#ffb35c" }); }, fin: (q) => { this.luces.estallido(q, { n: this.ligero ? 70 : 110, v: az(2.8, 4.2), colores: C, g: -1.3, d: 1.7, tam: 0.15, roce: 1.6 }); this.avisar("cohete"); } });
  }
  confeti(f = 1) { this.conf.visible = true; this.confL.forEach((q) => { if (Math.random() > f) return; Object.assign(q, { t: -az(0, 1.4), d: az(3, 5), x: az(-1, 1) * 4.2, y: az(4.2, 5.6), z: az(-1.5, 2.6), vy: -az(0.9, 1.7), a: az(0, 6), b: az(2, 7) }); }); }

  // ---------- fotograma ----------
  paso(dt) {
    this.t += dt; const t = this.t; for (const k of this.tareas.filter((x) => x.t <= t)) k.fn(); this.tareas = this.tareas.filter((x) => x.t > t);
    const hacia = (o, k) => (o.x += (o.m - o.x) * (1 - Math.exp(-k * dt))), osc = hacia(this.oscuro, 7), rojo = hacia(this.rojo, 4), fue = hacia(this.fuego, 3), F = this.modo === "fiesta";
    if (this.telon.m > this.telon.x) { this.telon.v = Math.min(1.15, this.telon.v + dt * 2.6); this.telon.x = Math.min(1, this.telon.x + this.telon.v * dt); }
    { const m = this.feria ? this.abre.m : 0; this.abre.x += (m - this.abre.x) * (1 - Math.exp(-(m > this.abre.x ? 2.1 : 5) * dt)); } this.choque += dt; this.anillo.r.value = 1.2 + this.choque * 4.2; this.anillo.f.value = Math.exp(-this.choque * 2.6) * 0.9;
    this.mono.paso(dt, { oscuro: osc, rojo, azi: this.aziR || 0, alSuelo: (p) => this.polvo(p) });
    if (this.carga) { this.carga.t += dt; const p = this.mono.punta(); if (Math.random() < dt * 60) { const a = az(0, TAU), l = az(0.3, 0.55); this.luces.pon({ d: 0.28, x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l, z: p.z, vx: (-Math.cos(a) * l) / 0.28, vy: (-Math.sin(a) * l) / 0.28, vz: 0, s: 0.12, c: this.carga.c }); } this.luces.pon({ d: 0.05, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, s: 0.55 + 0.12 * Math.sin(this.t * 40), c: this.carga.c, a: 0.8 }); }
    this.latido = Math.max(0, this.latido - dt * 2.6); this.e.environmentIntensity = 0.9 * (1 - osc * 0.6); this.gongO.escena.children.forEach((o) => { if (o.isDirectionalLight) o.intensity = 2.2 * (1 - osc * 0.55); });
    this.gongO.paso(dt); this.gongG.scale.setScalar(1 + this.latido * 0.03);
    if (this.giro != null) { this.giro += dt / 0.85; const u = Math.min(1, this.giro); this.gongG.rotation.y = (1 - (1 - u) ** 3) * TAU; this.gongG.position.y = 0.32 + Math.sin(u * Math.PI) * 0.16; if (u >= 1) { this.giro = null; this.gongG.rotation.y = 0; } }
    for (const f of this.faroles) { f.luz += (f.meta - f.luz) * Math.min(1, dt * (f.meta ? 9 : 4)); f.v += (-14 * f.a - 1.1 * f.v) * dt; f.a += f.v * dt * 0.5; const p = 0.9 + 0.1 * Math.sin(t * 9 + f.i * 5); f.P.rotation.z = f.a * 0.35 + Math.sin(t * 1.1 + f.i * 1.3) * 0.035; f.mat.emissiveIntensity = 0.05 + f.luz * 0.78 * p; f.l.material.opacity = f.luz * 0.4 * p; f.l.visible = f.luz > 0.02; const z = this.racha >= 10; f.mat.emissive.set(z ? "#8a3cff" : "#ff4a14"); f.l.material.color.set(z ? "#b18cff" : "#ff9a3c"); }
    const b = 1 - osc * 0.55; this.mFondo.color.setRGB((0.23 + rojo * 0.7) * b, 0.18 * b * (1 - rojo * 0.7), 0.33 * b * (1 - rojo * 0.6)); this.mLado.color.setRGB((0.68 + rojo * 1.2) * b, 0.68 * b * (1 - rojo * 0.7), 0.72 * b * (1 - rojo * 0.65)); this.brillo.material.color.setRGB(0.72 + rojo * 0.28, 0.5 * (1 - rojo * 0.8) + (F ? 0.2 : 0), F ? 0.75 : 1 - rojo * 0.75); this.brillo.material.opacity = (F ? 0.72 : 0.5) * (1 - osc * 0.6) * (1 - Math.min(1, this.abre.x * 1.8) * 0.96) + this.latido * 0.3 * rojo;
    { const c = new Color(); for (let i = 0; i < this.bomb.count; i++) { const v = F ? 0.35 + 0.65 * (Math.sin(i * 0.9 - t * 11) > 0 ? 1 : 0) : rojo > 0.2 ? 0.25 + 0.75 * this.latido : 0.5 + 0.5 * Math.sin(i * 0.55 - t * 2.6) ** 2; c.setRGB(1, 0.8 - rojo * 0.6, 0.45 - rojo * 0.3).multiplyScalar(v * (1 - osc * 0.5)); this.bomb.setColorAt(i, c); } this.bomb.instanceColor.needsUpdate = true; }
    for (const q of this.llamas) { q.u.t.value += dt * 1.3; q.u.f.value = fue; q.u.azul.value += ((this.racha >= 10 ? 1 : 0) - q.u.azul.value) * Math.min(1, dt * 2); q.m.visible = fue > 0.03; q.m.rotation.y = this.aziR || 0; if (Math.random() < dt * 14 * fue) this.luces.pon({ d: az(0.9, 1.8), x: q.m.position.x + az(-0.3, 0.3), y: 1, z: -0.5, vx: az(-0.4, 0.4), vy: az(1, 2.4), vz: az(-0.3, 0.3), s: az(0.03, 0.06), c: "#ffb84d" }); }
    if (Math.random() < dt * 3) this.luces.pon({ d: az(3, 6), x: az(-3, 3), y: az(0.3, 3.4), z: az(-1.5, 2), vx: az(-0.1, 0.1), vy: az(0.03, 0.16), vz: 0, s: az(0.02, 0.04), c: "#ffe0a0", a: 0.6 }); // motas de polvo en la luz
    this.haces.forEach((h, i) => {
      let I = 0.15; if (this.modo === "duda") { h.meta.set(0, 1.2, 0.2); I = i === 1 || i === 4 ? 0.4 : 0.02; } else if (this.modo === "mal") { h.meta.set((i - 2.5) * 0.9, 0, 0.6); I = 0.06; } else if (F) { h.meta.set(Math.sin(t * 1.6 + h.fase) * 3.4, 0, Math.cos(t * 1.2 + h.fase) * 1.4); I = 0.34; } else h.meta.set((i - 2.5) * 0.9 + Math.sin(t * 0.5 + h.fase) * 0.6, 0, 0.3 + Math.cos(t * 0.4 + h.fase) * 0.5);
      h.u.c.value.set(this.modo === "mal" ? "#8f7bff" : F ? ["#ffd76a", "#ff7a8a", "#8fbcff"][i % 3] : i % 2 ? "#ffe2a6" : "#c9a2ff").lerp(new Color("#ff2a3c"), rojo * 0.85);
      h.fin.lerp(h.meta, 1 - Math.exp(-5 * dt)); h.u.a.value += (I * (1 - this.abre.x * 0.45) * (1 + this.latido * 0.6 * rojo) - h.u.a.value) * Math.min(1, dt * 7); const v = h.fin.clone().sub(h.m.position), L = v.length(); h.m.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), v.normalize()); h.m.scale.set(0.85, L, 0.85);
    });
    if (this.conf.visible) { const m = new Matrix4(), q = new Quaternion(), e = new Vector3(), pos = new Vector3(), eje = new Vector3(); let vivo = false; this.confL.forEach((c, i) => { c.t += dt; const ok = c.t > 0 && c.t < (c.d || 0); if (c.t < (c.d || 0)) vivo = true; if (ok) { c.y += c.vy * dt; pos.set(c.x + Math.sin(c.t * 2 + c.a) * 0.4, c.y, c.z + Math.cos(c.t * 1.6 + c.a) * 0.3); eje.set(Math.sin(c.a), Math.cos(c.a), 0.4).normalize(); q.setFromAxisAngle(eje, c.t * c.b); e.setScalar(Math.min(1, (c.d - c.t) * 3)); } else e.setScalar(0); m.compose(pos, q, e); this.conf.setMatrixAt(i, m); }); this.conf.instanceMatrix.needsUpdate = true; this.conf.visible = vivo; }
    if (this.fiesta && this.estado === "podio") { this.proximo = (this.proximo || 0) - dt; if (this.proximo <= 0) { this.cohete(); this.proximo = t - this.fiesta < 7 ? az(0.25, 0.6) : az(1.6, 3); } }
    this.luces.paso(dt); this.enfocar(dt); this.telones(dt);
  }
  /** Un fotograma a mano (pruebas y vídeo) */
  fotograma(dt) { this.paso(dt); this.r.render(this.e, this.camara); }
  seguir() { if (!this.id && !this.fin && !this.roto && !document.hidden && !this.manual) this.id = requestAnimationFrame(this.latidoRaf); }
  latidoRaf = (ahora) => {
    this.id = 0; if (this.fin) return; const crudo = this.antes ? (ahora - this.antes) / 1000 : 1 / 60; this.antes = ahora; this.fotograma(Math.min(0.1, crudo));
    // el equipo no llega: menos nitidez, nunca menos fluidez
    if (crudo > 0.027 && crudo < 0.5) this.lentos++; else this.lentos = Math.max(0, this.lentos - 0.5); if (this.lentos > 20 && this.dpr > 0.75) { this.dpr = Math.max(0.75, this.dpr * 0.8); this.lentos = 0; this.medir(); }
    this.seguir();
  };
  async listoYa() { await prepararEscena(this.r, this.e, this.camara); }
  fuera() {
    this.fin = true; cancelAnimationFrame(this.id); window.removeEventListener("pointermove", this.alMover); document.removeEventListener("visibilitychange", this.alVer); this.c.removeEventListener("webglcontextlost", this.perdido);
    if (this.e) { this.gongO?.fuera?.(); this.mono?.fuera(); this.feria?.fuera(); limpiar(this.e); } this.rt?.dispose(); this.r.dispose(); this.r.forceContextLoss(); soltarContexto(this.r);
  }
}
