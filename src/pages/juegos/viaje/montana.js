// v34 · Viaje del Rey Mono · la escena viva: cámara que acompaña a la ficha, saltos, dado sobre la nube, pergaminos
// con las palabras acertadas y el remolino del demonio que hace retroceder. La partida (reglas y turnos) está en ViajePartida.jsx.
import {
  AdditiveBlending, BackSide, CanvasTexture, CircleGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Euler, RingGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Mesa3D } from "../tablero/mesa3d.js";
import { azar, escribir, laca, oro, textura } from "../tablero/materiales.js";
import { META } from "../viajeLogica.js";
import { CIMA, P, TAU, juntar, levantar, pared, pieza, sitio } from "./montanaForma.js";

const COLOR = { jade: "#2c9a63", oro: "#e8b13a", laca: "#cf2338", lapis: "#2f62c9" };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (t) => t * t * (3 - 2 * t);
const vuelta = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };

function texBlanda(dibujar, w = 128, h = w) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; dibujar(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
const halo = () => texBlanda((x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [q, a] of [[0, 1], [0.15, 0.6], [0.4, 0.18], [1, 0]]) g.addColorStop(q, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, w, w); });
/** Nube de panza blanda con volutas de oro. */
const texNube = (oros) => texBlanda((x, w, h) => {
  const b = [[0.5, 0.5, 0.3], [0.3, 0.6, 0.22], [0.71, 0.6, 0.23], [0.17, 0.7, 0.14], [0.85, 0.7, 0.14], [0.42, 0.68, 0.24], [0.6, 0.7, 0.22]];
  x.beginPath(); x.rect(0, 0, w, h * 0.83); x.clip();
  for (const [a, c, r] of b) { const g = x.createRadialGradient(a * w - r * w * 0.2, c * h - r * w * 0.35, 0, a * w, c * h, r * w * 0.62); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.7, oros ? "rgba(255,238,200,.96)" : "rgba(238,246,255,.8)"); g.addColorStop(1, "rgba(230,240,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  if (oros) { x.strokeStyle = "rgba(214,150,40,.85)"; x.lineWidth = w * 0.012; x.lineCap = "round"; for (const [a, c, r, s] of [[0.4, 0.62, 0.1, 1], [0.64, 0.64, 0.085, -1], [0.22, 0.72, 0.05, 1]]) { x.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, k = r * w * (1 - q * 0.8), t = Math.PI * 0.6 + s * q * 9; x[i ? "lineTo" : "moveTo"](a * w + Math.cos(t) * k, c * h + Math.sin(t) * k); } x.stroke(); } }
}, 256, 160);

/** Imagen sin el aire de alrededor: así la figura pisa la peana. */
async function recortar(ruta) {
  try {
    const i = new Image(); i.src = ruta; await i.decode();
    const w = i.naturalWidth, h = i.naturalHeight, c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0);
    const d = x.getImageData(0, 0, w, h).data; let a = w, b = 0, e = h, f = 0;
    for (let y = 0; y < h; y += 2) for (let k = 0; k < w; k += 2) if (d[(y * w + k) * 4 + 3] > 120) { a = Math.min(a, k); b = Math.max(b, k); e = Math.min(e, y); f = Math.max(f, y); }
    const R = [a, e, b - a + 1, f - e + 1], t = texBlanda((q, W, H) => q.drawImage(i, ...R, 0, 0, W, H), Math.round((512 * R[2]) / R[3]), 512);
    t.anisotropy = 4;
    // Silueta engordada en crema: el canto de una figura de papel troquelado
    const B = 13, W = t.image.width, H = 512; t.silueta = texBlanda((q, w2, h2) => { for (let k = 0; k < 24; k++) q.drawImage(t.image, B + Math.cos((k / 24) * TAU) * B * 0.85, B + Math.sin((k / 24) * TAU) * B * 0.85, W, H); q.globalCompositeOperation = "source-in"; q.fillStyle = "#fff0c4"; q.fillRect(0, 0, w2, h2); }, W + B * 2, H + B * 2);
    return t;
  } catch { return null; }
}

const CARAS_DADO = [3, 4, 5, 2, 1, 6]; // orden de los grupos de la caja: +x −x +y −y +z −z
const NORMALES = { 3: [1, 0, 0], 4: [-1, 0, 0], 5: [0, 1, 0], 2: [0, -1, 0], 1: [0, 0, 1], 6: [0, 0, -1] };
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

export class Montana {
  /** `mono`: rutas de las poses del Rey Mono. `alSeguir(mesa)`: tras cada fotograma (para colocar HTML). */
  constructor(canvas, { alSeguir, alListo, base = "./" } = {}) {
    this.movil = Math.min(innerWidth, innerHeight) < 600;
    const m = this.mesa = new Mesa3D(canvas, { alPintar: () => { alSeguir?.(this); if (!this.lista) { this.lista = true; alListo?.(); } } });
    m.escena.remove(m.foco); m.foco.dispose();
    m.escena.environmentIntensity = 0.62;
    m.sol.intensity = 2.5; m.sol.color.set("#fff0d2");
    m.sol.shadow.mapSize.setScalar(this.movil ? 1024 : 2048); m.sol.shadow.radius = 3;
    this.quieto = m.quieto;
    this.base = base;
    this.t = 0;
    this.vivos = new Set(); // efectos: fn(dt) → sigue
    this.fichas = [];
    this.pergaminos = [];
    this.tHalo = halo();
    Object.assign(this, levantar(m.mundo, { movil: this.movil }));
    this.nubes();
    this.aro = new Mesh(new RingGeometry(0.56, 0.72, 48), new MeshBasicMaterial({ color: "#ffe28a", transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    this.aro.rotation.x = -Math.PI / 2; m.mundo.add(this.aro);
    m.escena.add(m.camara);
    this.crearDado();
    this.cargarMono();
    this.libre = {};
    this.meta = null;
    this.general(true);
    m.alMedir = () => this.recolocar();
    m.alLatir = (dt) => this.latir(dt / 1000);
    m.pedir();
  }

  // ---------- cielo de nubes ----------
  nubes() {
    const r = azar(5), t = this.tNube = texNube(false), g = this.gNubes = new Group();
    const poner = (R, y, s, op) => { const o = new Sprite(new SpriteMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); const a = r() * TAU; o.userData = { a, R, y, v: (0.006 + r() * 0.012) * (r() > 0.5 ? 1 : -1), op }; o.scale.set(s, s * 0.62, 1); P(a, R, y, o.position); g.add(o); };
    for (let i = 0; i < 26; i++) poner(9 + r() * 5, -1.4 - r() * 2.2, 5 + r() * 5, 0.92);
    for (let i = 0; i < 9; i++) poner(7.4 + r() * 2.2, 2.6 + r() * 4.6, 1.8 + r() * 2, 0.75);
    this.mesa.mundo.add(g);
  }

  // ---------- cámara ----------
  /** Márgenes en px que tapa el HTML. */
  ponerLibre(l) { if (JSON.stringify(l) === JSON.stringify(this.libre)) return; this.libre = l; this.recolocar(); }
  /** Plano general de la montaña. */
  general(ya) { this.modo = { tipo: "general" }; this.recolocar(ya); }
  /** Acompaña a la ficha i. `cerca` 0–1. */
  seguir(i, cerca = 0.5) { this.modo = { tipo: "ficha", i, cerca }; this.arrastreFi = 0; this.recolocar(); }
  /** Mira una casilla. */
  mirar(s, cerca = 0.6) { this.modo = { tipo: "casilla", s, cerca }; this.recolocar(); }

  recolocar(ya) {
    const m = this.mesa, W = m.w || 1, H = m.h || 1, { arriba = 0, abajo = 0, izq = 0, der = 0 } = this.libre, lw = Math.max(80, W - izq - der), lh = Math.max(80, H - arriba - abajo), tan = Math.tan((m.camara.fov * Math.PI) / 360);
    const lejos = (an, al) => Math.max((al * H) / lh, (an * H) / lw) / (2 * tan);
    let meta;
    if (this.modo.tipo === "general") {
      const fi = this.cam ? this.cam.fi : -Math.PI / 2 + 0.35;
      // En un hueco bajo (final en el móvil) la montaña entera sería diminuta: se ve la cima con el templo
      meta = lh < 260 ? { fi, r: 0, y: CIMA.y + 0.7, d: lejos(8, 5.6), inc: 0.24 } : { fi, r: 0, y: 4.1, d: lejos(15.2, 14.4), inc: 0.24 };
    } else {
      const s = this.modo.tipo === "ficha" ? this.fichas[this.modo.i]?.s ?? 0 : this.modo.s, q = sitio(s), c = this.modo.cerca, alto = s / META;
      meta = s >= 39.2 ? { fi: q.fi - 0.1, r: 0.4, y: CIMA.y + 0.9, d: lejos(5.4, 5), inc: 0.34 }
        : { fi: q.fi + 0.16, r: q.r * 0.94, y: q.y + 0.75, d: lejos(8 - c * 3, 6.4 - c * 2), inc: 0.44 - alto * 0.06 };
    }
    meta.ox = (der - izq) / 2; meta.oy = (abajo - arriba) / 2;
    this.meta = meta;
    if (ya || !this.cam || this.quieto) { this.cam = { ...meta }; this.ponerCamara(); }
    this.sitioDado();
    m.pedir();
  }
  ponerCamara() {
    const c = this.cam, m = this.mesa, fi = c.fi + (this.arrastreFi || 0), o = P(fi, 1, 0, new Vector3()), T = P(fi, c.r, c.y, new Vector3());
    m.camara.position.set(T.x + o.x * c.d * Math.cos(c.inc), T.y + c.d * Math.sin(c.inc), T.z + o.z * c.d * Math.cos(c.inc));
    m.camara.lookAt(T);
    m.camara.near = 0.3; m.camara.far = 90;
    m.camara.far = Math.max(120, c.d + 60); // si se aleja mucho, que la montaña no quede tras el plano lejano
    m.camara.setViewOffset(m.w, m.h, c.ox, c.oy, m.w, m.h);
    m.camara.updateMatrixWorld();
    // El sol acompaña a la cámara: la cara que se mira siempre está iluminada, por la izquierda
    const a = fi - 0.75, e = lim(c.d * 0.42, 5, 11), s = m.sol.shadow.camera;
    m.sol.target.position.copy(T); P(a, 11, c.y + 13, m.sol.position);
    if (s.right !== e) { s.left = -e; s.right = e; s.top = e; s.bottom = -e; s.near = 1; s.far = 40; s.updateProjectionMatrix(); }
    this.altura = lim((c.y - 1) / 8, 0, 1);
  }
  /** Girar la montaña con el dedo: vuelve sola a su sitio al empezar un movimiento. */
  arrastrar(dx) { this.arrastreFi = (this.arrastreFi || 0) - dx * 0.006; this.ponerCamara(); this.mesa.pedir(); }

  // ---------- fichas ----------
  cargarMono() {
    this.poses = {};
    for (const p of ["feliz", "guino", "poder", "serio", "trofeo"]) recortar(`${this.base}mono/${p}.webp`).then((t) => { if (!t || this.mesa.muerta) return; this.poses[p] = t; for (const f of this.fichas) if (f.mono) this.pose(this.fichas.indexOf(f), f.pose); this.mesa.pedir(); });
  }
  pose(i, nombre) {
    const f = this.fichas[i]; if (!f?.mono) return;
    f.pose = nombre; const t = this.poses[nombre] || this.poses.feliz; if (!t) return;
    const an = 1.62 * (t.image.width / t.image.height);
    for (const o of f.figura.children) if (o.userData.cromo) { const cara = o.userData.cara, m = cara ? t : t.silueta, k = cara ? 1 : 538 / 512; o.material.map = o.material.emissiveMap = m; o.material.needsUpdate = true; o.scale.set(cara ? an : an * ((t.image.width + 26) / t.image.width), 1.62 * k, 1); o.visible = true; }
    this.mesa.pedir();
  }
  ponerFichas(jugadores) {
    for (const f of this.fichas) this.mesa.mundo.remove(f.g);
    this.fichas = jugadores.map((j) => {
      const g = new Group(), figura = new Group(), color = COLOR[j.color]; g.add(figura);
      const peana = new Mesh(new LatheGeometry([[0, 0.09], [0.24, 0.09], [0.3, 0.05], [0.3, 0], [0, 0]].map(([a, b]) => new Vector2(a, b)).reverse(), 36), oro()); peana.castShadow = true;
      figura.add(peana);
      if (j.cpu) {
        for (let k = 0; k < 2; k++) { const o = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ alphaTest: 0.45, side: DoubleSide, color: "#fff", roughness: 0.7, emissive: "#ffffff", emissiveIntensity: k ? 0.42 : 0.3, envMapIntensity: 0.6 })); o.position.set(0, 0.87, k * 0.03 + 0.04); o.userData.cromo = true; o.userData.cara = !!k; o.visible = false; o.castShadow = !!k; figura.add(o); }
      } else {
        // Caminante con sombrero de paja (斗笠), capa de su color y bastón de peregrino
        const mCapa = laca(color, { roughness: 0.38 }), torno = (p, m, n = 40) => { const o = new Mesh(new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)).reverse(), n), m); o.castShadow = true; figura.add(o); return o; };
        torno([[0, 0.98], [0.1, 0.96], [0.17, 0.84], [0.22, 0.55], [0.29, 0.2], [0.3, 0.1], [0, 0.09]], mCapa);
        torno([[0.175, 0.86], [0.2, 0.82], [0.2, 0.74], [0.17, 0.7]], oro());
        const piel = new Mesh(new SphereGeometry(0.185, 24, 18), new MeshStandardMaterial({ color: "#f5cfa4", roughness: 0.6 })); piel.position.y = 1.06; piel.castShadow = true; figura.add(piel);
        const rasgo = (geo, color, x, y, z) => { const o = new Mesh(geo, new MeshBasicMaterial({ color })); o.position.set(x, y, z); figura.add(o); return o; };
        for (const x of [-0.07, 0.07]) {
          rasgo(new SphereGeometry(0.034, 14, 10).scale(1, 1.25, 0.5), "#2a140c", x, 1.055, 0.172); rasgo(new SphereGeometry(0.011, 8, 6), "#ffffff", x + 0.01, 1.075, 0.19);
          rasgo(new SphereGeometry(0.032, 12, 8).scale(1.1, 0.7, 0.3), "#f09a8a", x * 1.75, 1.0, 0.145);
        }
        rasgo(new TorusGeometry(0.036, 0.0085, 6, 16, Math.PI).rotateZ(Math.PI), "#7a2a1c", 0, 1.005, 0.176);
        // Fajín y ribete de oro: la capa no queda lisa
        torno([[0.262, 0.4], [0.285, 0.37], [0.29, 0.31], [0.274, 0.29]], oro()); torno([[0.3, 0.17], [0.318, 0.15], [0.318, 0.11], [0.3, 0.09]], oro());
        torno([[0.03, 1.46], [0.09, 1.41], [0.38, 1.17], [0.39, 1.14], [0.36, 1.14], [0.05, 1.3]], new MeshStandardMaterial({ color: "#e9c67c", roughness: 0.7, side: DoubleSide }), 48);
        torno([[0.1, 1.42], [0.19, 1.35], [0.2, 1.32], [0.1, 1.38]], mCapa);
        const vara = new Mesh(new CylinderGeometry(0.02, 0.026, 1.35, 8), new MeshStandardMaterial({ color: "#6b4128", roughness: 0.7 })); vara.position.set(0.32, 0.7, 0.1); vara.castShadow = true; figura.add(vara);
        const pomo = new Mesh(new TorusGeometry(0.07, 0.018, 8, 24), oro()); pomo.position.set(0.32, 1.43, 0.1); figura.add(pomo);
      }
      const luz = new Sprite(new SpriteMaterial({ map: this.tHalo, color: "#ffcf5a", transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); luz.scale.setScalar(2.6); luz.position.set(0, 0.75, -0.2); g.add(luz);
      const burbuja = new Mesh(new SphereGeometry(0.86, 32, 20), new MeshPhysicalMaterial({ color: "#ffd0dc", transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, emissive: "#ff8fb0", emissiveIntensity: 0.18, depthWrite: false })); burbuja.position.y = 0.75; burbuja.visible = false; g.add(burbuja);
      this.mesa.mundo.add(g);
      return { g, figura, luz, burbuja, mono: !!j.cpu, pose: "feliz", s: j.pos || 0, lado: 0, hop: 0, hunde: 0, color };
    });
    this.fichas.forEach((f, i) => { if (f.mono) this.pose(i, "feliz"); });
    this.repartir(true);
  }
  /** Fichas que comparten casilla se ponen una junto a otra. */
  repartir(ya) {
    this.fichas.forEach((f) => {
      const juntos = this.fichas.filter((o) => Math.abs(o.s - f.s) < 0.4), k = juntos.indexOf(f);
      f.ladoMeta = juntos.length > 1 ? (k - (juntos.length - 1) / 2) * (f.s >= META || f.s < 0.5 ? 0.95 : 0.8) : 0;
      if (ya) f.lado = f.ladoMeta;
    });
    this.colocarFichas(); this.mesa.pedir();
  }
  colocarFichas() {
    for (const f of this.fichas) {
      if (f.libre) continue;
      const q = sitio(f.s), pegado = Math.abs(f.lado) > 0.05 ? 0.12 : 0;
      P(q.fi + f.lado / q.r, q.r + pegado, q.y + 0.1 + f.hop - f.hunde, f.g.position);
      f.g.rotation.y = (f.mono && this.cam ? this.cam.fi + (this.arrastreFi || 0) : q.fi) + Math.PI / 2 + (f.giro || 0); // el Rey Mono es un recorte: siempre de cara
    }
  }
  /** Salta casilla a casilla. `alPisar(n, i)` al posarse en cada una. */
  async andar(i, camino, { ms = 300, alPisar, golpe } = {}) {
    const f = this.fichas[i];
    f.ladoMeta = 0;
    this.seguir(i, 0.6);
    for (let k = 0; k < camino.length; k++) {
      const de = f.s, a = camino[k];
      await this.mesa.paso(ms, (t) => {
        f.s = de + (a - de) * (golpe ? t : suave(t)); f.hop = Math.sin(Math.PI * t) * (golpe ? 0.2 : 0.62);
        const e = t < 0.15 ? 1 - t : t > 0.85 ? 1 - (1 - Math.abs(t - 0.93) / 0.07) * 0.14 : 1.05; f.figura.scale.set(2 - e > 1.1 ? 1.1 : 2 - e, e, 2 - e > 1.1 ? 1.1 : 2 - e);
        if (golpe) f.giro = t * TAU;
        this.recolocar();
      });
      f.figura.scale.setScalar(1); f.giro = 0; f.hop = 0;
      alPisar?.(a, k);
      this.onda(a, golpe ? "#ff9a6a" : "#ffe28a");
    }
    this.repartir();
  }
  /** Vuelo por el aire en la nube: rodea la montaña con un arco. */
  async volar(i, destino, ms = 1500) {
    const f = this.fichas[i], de = f.s, a = sitio(de), b = sitio(destino), n = this.nubeVuelo ||= new Sprite(new SpriteMaterial({ map: texNube(true), transparent: true, depthWrite: false, toneMapped: false }));
    n.scale.set(1.9, 1.2, 1); this.mesa.mundo.add(n);
    f.libre = true;
    await this.mesa.paso(ms, (t) => {
      const k = suave(t), arco = Math.sin(Math.PI * k), fi = a.fi + (b.fi - a.fi) * k;
      P(fi, a.r + (b.r - a.r) * k + arco * 1.7, a.y + (b.y - a.y) * k + 0.1 + arco * 1.5, f.g.position);
      f.g.rotation.set(0, fi + Math.PI / 2, -Math.sin(Math.PI * 2 * k) * 0.2);
      n.position.copy(f.g.position); n.position.y -= 0.05; n.material.opacity = Math.min(1, (1 - t) * 6);
      f.s = de + (destino - de) * k;
      this.estela(f.g.position);
      this.recolocar();
    });
    this.mesa.mundo.remove(n); f.libre = false; f.g.rotation.set(0, 0, 0); f.s = destino;
    this.onda(destino, "#bfe0ff"); this.repartir();
  }
  hundir(i, si) { const f = this.fichas[i], de = f.hunde, a = si ? 0.62 : 0; this.mesa.paso(500, (t) => { f.hunde = de + (a - de) * suave(t); this.colocarFichas(); }); }
  escudo(i, si) { this.fichas[i].burbuja.visible = si; this.mesa.pedir(); }
  /** Racha: el caminante va encendido. 0–1 */
  arder(i, k) { const f = this.fichas[i]; if (f) { f.ardor = k; this.mesa.pedir(); } }

  // ---------- luces y chispas ----------
  objetivo(s) { this.destino = s; if (s != null) { const q = sitio(s); P(q.fi, q.r, q.y + 0.14, this.aro.position); } this.aro.material.opacity = s == null ? 0 : 0.9; this.mesa.pedir(); }
  onda(s, color = "#ffe28a", grande) {
    if (this.quieto) return;
    const q = sitio(s), o = new Mesh(this.aro.geometry, this.aro.material.clone()); o.material.color.set(color); o.rotation.x = -Math.PI / 2; P(q.fi, q.r, q.y + 0.13, o.position); this.mesa.mundo.add(o);
    this.mesa.paso(grande ? 750 : 420, (t) => { o.scale.setScalar(0.7 + t * (grande ? 1.9 : 0.8)); o.material.opacity = 0.85 * (1 - t); if (t >= 1) { this.mesa.mundo.remove(o); o.material.dispose(); } });
  }
  estela(p) { if (Math.random() < 0.6) this.chispas(p, { n: 2, color: "#ffe9a8", fuerza: 0.5, vida: 0.7 }); }
  /** Estallido de motas en un punto del mundo. */
  chispas(p, { n = 26, color = "#ffd15a", fuerza = 2.4, vida = 1.1, sube = 1.6, tam = 0.17 } = {}) {
    if (this.quieto) return;
    const l = [];
    for (let i = 0; i < n; i++) { const o = new Sprite(new SpriteMaterial({ map: this.tHalo, color, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })), a = Math.random() * TAU, v = fuerza * (0.3 + Math.random() * 0.7); o.position.copy(p); o.scale.setScalar(tam * (0.5 + Math.random())); l.push({ o, x: Math.cos(a) * v, z: Math.sin(a) * v, y: sube * (0.4 + Math.random()), k: 0.7 + Math.random() * 0.3 }); this.mesa.mundo.add(o); }
    let t = 0;
    this.vivos.add((dt) => {
      t += dt / vida;
      for (const c of l) { c.o.position.x += c.x * dt; c.o.position.y += c.y * dt; c.o.position.z += c.z * dt; c.y -= 3.4 * dt; c.x *= 0.97; c.z *= 0.97; c.o.material.opacity = Math.max(0, 1 - t / c.k); }
      if (t < 1) return true;
      for (const c of l) { this.mesa.mundo.remove(c.o); c.o.material.dispose(); }
      return false;
    });
    this.mesa.pedir();
  }
  destello(s, color, n = 30) { const q = sitio(s); this.chispas(P(q.fi, q.r, q.y + 0.5, new Vector3()), { n, color }); this.onda(s, color, true); }
  /** Rayo de luz suave sobre una casilla: detrás de la ficha, para no taparla. */
  pilar(s, color = "#ffe08a", ms = 1500) {
    if (this.quieto) return;
    const q = sitio(s), o = new Sprite(new SpriteMaterial({ color, map: this.tPilar ||= texBlanda((x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${Math.sin((Math.PI * i) / 10) ** 3})`); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = "destination-in"; const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "transparent"); v.addColorStop(0.75, "#000"); v.addColorStop(0.93, "#000"); v.addColorStop(1, "transparent"); x.fillStyle = v; x.fillRect(0, 0, w, h);
    }, 128, 256), transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    P(q.fi, q.r - 0.35, q.y + 2.4, o.position); this.mesa.mundo.add(o);
    this.mesa.paso(ms, (t) => { o.material.opacity = Math.sin(Math.PI * t) * 0.6; o.scale.set(2.5 - t * 0.7, 5.2, 1); if (t >= 1) { this.mesa.mundo.remove(o); o.material.dispose(); } });
  }

  // ---------- dado sobre la nube ----------
  crearDado() {
    const caras = CARAS_DADO.map((v) => new MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.9, map: textura(160, 160, (x, w) => {
      x.fillStyle = "#fbf3e0"; x.fillRect(0, 0, w, w);
      for (const [a, b] of PIPS[v]) { const rojo = v === 1 || v === 4, r = w * (v === 1 ? 0.17 : 0.095), cx = w / 2 + a * w * 0.25, cy = w / 2 + b * w * 0.25, g = x.createRadialGradient(cx, cy - r * 0.5, r * 0.1, cx, cy, r); g.addColorStop(0, rojo ? "#8f0c21" : "#1a0d08"); g.addColorStop(1, rojo ? "#d8283f" : "#46291b"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
    }) }));
    const g = this.gDado = new Group(), d = this.dado = new Mesh(new RoundedBoxGeometry(1, 1, 1, 5, 0.17), caras);
    const n = this.nubeDado = new Sprite(new SpriteMaterial({ map: texNube(true), transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); n.scale.set(3.1, 1.94, 1); n.position.set(0, -0.72, -0.3); n.renderOrder = 8;
    for (const m of caras) { m.depthTest = true; m.transparent = true; } d.renderOrder = 9;
    this.haloDado = new Sprite(new SpriteMaterial({ map: this.tHalo, color: "#ffd15a", transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: AdditiveBlending, toneMapped: false })); this.haloDado.scale.setScalar(4.4); this.haloDado.renderOrder = 7;
    g.add(this.haloDado, n, d); g.visible = false; g.scale.setScalar(0.001);
    d.quaternion.setFromEuler(new Euler(0.5, 0.65, 0.1));
    this.mesa.camara.add(g);
    this.faseDado = "oculto"; this.agita = 0;
  }
  sitioDado() {
    // Delante de la cámara, en la parte baja del hueco libre; el tamaño es constante en pantalla
    const m = this.mesa, { arriba = 0, abajo = 0, izq = 0, der = 0 } = this.libre, H = m.h || 1, W = m.w || 1, z = 5, u = (2 * z * Math.tan((m.camara.fov * Math.PI) / 360)) / H; // unidades por px
    const lw = W - izq - der, lh = H - arriba - abajo, px = lim(Math.min(lw * 0.2, lh * 0.2), 46, 104);
    this.lado = px * u;
    this.gDado.userData = { x: 0, y: (-lh / 2 + Math.max(px * 1.25, lh * 0.17)) * u, z: -z };
    this.pxDado = px;
    this.gDado.position.set(this.gDado.userData.x, this.gDado.userData.y, -z);
    if (this.faseDado !== "oculto") this.gDado.scale.setScalar(this.lado);
  }
  mostrarDado() {
    this.faseDado = "espera"; this.gDado.visible = true; this.sitioDado();
    this.mesa.paso(380, (t) => { const k = t < 1 ? 1 - Math.exp(-6 * t) * Math.cos(t * 9) : 1; this.gDado.scale.setScalar(Math.max(0.001, this.lado * k)); });
  }
  agitar(si) { this.agita = si ? 1 : 0; this.mesa.pedir(); }
  /** Lanza el dado: sube, gira, rebota dos veces en la nube y queda enseñando `valor`. */
  async lanzar(valor, fuerza = 0.5, alGolpe) {
    this.faseDado = "rodando"; this.agita = 0;
    const d = this.dado, de = d.quaternion.clone(), fin = new Quaternion().setFromUnitVectors(new Vector3(...NORMALES[valor]), new Vector3(0, 0, 1)), inclina = new Quaternion().setFromEuler(new Euler(0.13, -0.15, 0.03)), meta = inclina.multiply(fin);
    const eje = new Vector3(0.8 + Math.random() * 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), giros = (2 + Math.round(fuerza * 2)) * TAU, q = new Quaternion(), alto = 2 + fuerza * 1.5;
    let golpes = 0;
    await this.mesa.paso(900 + fuerza * 350, (t) => {
      const y = t < 0.55 ? Math.sin((Math.PI * t) / 0.55) * alto : t < 0.82 ? Math.sin((Math.PI * (t - 0.55)) / 0.27) * alto * 0.24 : Math.sin((Math.PI * (t - 0.82)) / 0.18) * alto * 0.05;
      if ((golpes === 0 && t >= 0.55) || (golpes === 1 && t >= 0.82)) { alGolpe?.(golpes); golpes++; this.nubeDado.scale.set(3.6, 1.6, 1); }
      this.nubeDado.scale.x += (3.1 - this.nubeDado.scale.x) * 0.12; this.nubeDado.scale.y += (1.94 - this.nubeDado.scale.y) * 0.12;
      const k = 1 - (1 - t) ** 2.4;
      d.position.y = Math.max(0, y); d.quaternion.copy(de).slerp(meta, k).premultiply(q.setFromAxisAngle(eje, giros * (k - 1)));
      if (t >= 1) { d.quaternion.copy(meta); d.position.y = 0; }
    });
    this.faseDado = "resultado";
  }
  ocultarDado() { if (this.faseDado === "oculto") return; this.faseDado = "oculto"; this.mesa.paso(220, (t) => { this.gDado.scale.setScalar(Math.max(0.001, this.lado * (1 - t))); if (t >= 1) this.gDado.visible = false; }); }

  // ---------- pergaminos: las palabras acertadas ----------
  /** Un pergamino se abre sobre la ficha con la palabra; luego viaja con ella hasta donde caiga. */
  pergamino(i, es, zh) {
    const W = 512, H = 176, g = new Group(), hoja = new Mesh(new PlaneGeometry(1, 0.46, 12, 1), new MeshStandardMaterial({ roughness: 0.8, emissive: "#ffffff", emissiveIntensity: 0.55, envMapIntensity: 0.3, map: textura(W, H, (x) => {
      const b = x.createLinearGradient(0, 0, 0, H); b.addColorStop(0, "#fff7de"); b.addColorStop(1, "#f3dda6"); x.fillStyle = b; x.fillRect(0, 0, W, H);
      x.fillStyle = "#c8961e"; x.fillRect(0, 0, W, 9); x.fillRect(0, H - 9, W, 9);
      x.fillStyle = "#8f0c21"; escribir(x, es, { x: W / 2, y: zh ? H * 0.4 : H * 0.5, ancho: W - 50, alto: zh ? H * 0.52 : H * 0.8, max: 78, min: 26, peso: 800 });
      if (zh) { x.fillStyle = "#5b3a1c"; escribir(x, zh, { x: W / 2, y: H * 0.79, ancho: W - 50, alto: H * 0.26, max: 38, min: 20, peso: 700 }); }
    }) }));
    hoja.material.emissiveMap = hoja.material.map; // la tinta se queda oscura aunque el papel brille
    hoja.add(new Mesh(hoja.geometry, this.mReves ||= new MeshStandardMaterial({ color: "#e8cf98", side: BackSide, roughness: 0.9 }))); // por detrás, papel en blanco
    const grande = this.movil ? 1.5 : 1.15; // en el móvil la palabra tiene que leerse igual
    const mRodillo = laca("#b4142c"), lados = [-1, 1].map((s) => { const r = new Group(), a = new Mesh(new CylinderGeometry(0.05, 0.05, 0.52, 14), mRodillo), b = new Mesh(juntar([0.29, -0.29].map((y) => pieza(new SphereGeometry(0.06, 12, 8), "#f0bb4a", [0, y, 0]))), this.mPomo ||= new MeshStandardMaterial({ vertexColors: true, metalness: 0.8, roughness: 0.3 })); a.castShadow = true; r.add(a, b); r.userData.s = s; g.add(r); return r; });
    const luz = new Sprite(new SpriteMaterial({ map: this.tHalo, color: "#ffcf5a", transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); luz.scale.set(3.6, 2.2, 1); luz.position.z = -0.15;
    hoja.castShadow = true; g.add(luz, hoja); this.mesa.mundo.add(g);
    const p = { g, hoja, luz, grande, i, es, zh, abre: (k) => { const an = 0.06 + 1.42 * k; hoja.scale.x = an; for (const r of lados) r.position.x = (r.userData.s * an) / 2; } };
    p.abre(0); g.scale.setScalar(0.001); this.pendiente = p; this.pergaminos.push(p);
    this.llevar();
    const f = this.fichas[i]; if (f) this.chispas(new Vector3(f.g.position.x, f.g.position.y + 1.95, f.g.position.z), { n: 18, fuerza: 1.5, sube: 1 });
    return this.mesa.paso(620, (t) => { g.scale.setScalar(Math.max(0.001, Math.min(1, t * 3) * grande)); p.abre(suave(lim((t - 0.2) / 0.8, 0, 1))); luz.material.opacity = Math.sin(Math.PI * t) * 0.8 + 0.12 * t; });
  }
  /** Partida nueva: la montaña vuelve a quedar sin pergaminos. */
  limpiarPergaminos() { for (const p of this.pergaminos) { this.mesa.mundo.remove(p.g); p.hoja.material.map?.dispose(); p.hoja.material.dispose(); } this.pergaminos = []; this.pendiente = null; this.mesa.pedir(); }
  llevar() {
    const p = this.pendiente; if (!p || p.fijo) return;
    const f = this.fichas[p.i]; if (!f) return;
    p.g.position.set(f.g.position.x, f.g.position.y + (f.mono ? 2.05 : 1.9) + (p.grande - 1) * 0.25 + Math.sin(this.t * 2.4) * 0.05, f.g.position.z); p.g.rotation.y = f.g.rotation.y;
  }
  /** Lo cuelga en la pared, sobre la casilla: ahí se queda toda la partida. */
  async colgar() {
    const p = this.pendiente; if (!p) return;
    this.pendiente = null; p.fijo = true;
    const s = Math.min(39, this.fichas[p.i].s), q = sitio(s), cerca = this.pergaminos.filter((o) => o !== p && o.fijo && Math.abs(o.s - s) < 1.3);
    // Vecinos: tres alturas; si ya están las tres ocupadas, deja sitio el más antiguo
    if (cerca.length > 2) { const v = cerca.shift(); this.mesa.mundo.remove(v.g); this.pergaminos.splice(this.pergaminos.indexOf(v), 1); }
    const piso = [0, 1, 2].find((n) => !cerca.some((o) => o.piso === n)) ?? 0, y = q.y + 1.5 + piso * 0.44, libreAlto = s > 31 ? CIMA.y + 0.5 : 99;
    p.s = s; p.piso = piso; const Y = Math.min(y, libreAlto), r = Math.max(pared(s, Y - q.y), q.r - 0.7) + 0.2, a = p.g.position.clone(), b = P(q.fi, r, Y, new Vector3()), giro = q.fi + Math.PI / 2;
    await this.mesa.paso(480, (t) => { const k = suave(t); p.g.position.lerpVectors(a, b, k); p.g.position.y += Math.sin(Math.PI * k) * 0.35; p.g.rotation.y = giro; p.g.scale.setScalar(p.grande + (0.8 - p.grande) * k); });
    p.luz.material.opacity = 0.28;
    this.chispas(b, { n: 14, fuerza: 1, sube: 0.7, vida: 0.8 });
  }

  // ---------- el viento del demonio (妖风) ----------
  crearViento() {
    const g = new Group(), r = azar(9);
    const tex = this.tViento = texBlanda((x, w, h) => {
      x.lineCap = "round";
      for (let i = 0; i < 15; i++) { const a = r() * w, y = (0.12 + r() * 0.76) * h, l = w * (0.25 + r() * 0.4), n = 26, gr = 1 + r() * 4.5; for (let k = 0; k < n; k++) for (const o of [-w, 0]) { const q = k / n; x.strokeStyle = `rgba(255,255,255,${0.85 * Math.sin(Math.PI * q) ** 1.5})`; x.lineWidth = gr * Math.sin(Math.PI * q) + 0.3; x.beginPath(); x.moveTo(a + o + l * q, y - q * 7); x.lineTo(a + o + l * (q + 1 / n), y - (q + 1 / n) * 7); x.stroke(); } }
    }, 512, 96);
    g.userData.anillos = Array.from({ length: 9 }, (_, i) => {
      const k = i / 8, R = 0.2 + k ** 1.35 * 0.95, o = new Mesh(new CylinderGeometry(R + 0.14, R, 0.62, 44, 1, true), new MeshBasicMaterial({ map: tex, color: i % 3 === 1 ? "#ffe6b0" : i % 3 ? "#cfe6ff" : "#ffffff", transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, toneMapped: false }));
      o.position.y = 0.1 + k * 2.5; o.rotation.y = r() * TAU; o.userData = { v: 11 - k * 5, k }; o.renderOrder = 3; g.add(o); return o;
    });
    const hoja = new CircleGeometry(0.07, 10).scale(1.25, 0.6, 1), mats = ["#f58ea8", "#ffd3dd", "#e9b84c", "#5fae7a"].map((c) => new MeshBasicMaterial({ color: c, side: DoubleSide, transparent: true }));
    g.userData.hojas = Array.from({ length: 34 }, (_, i) => { const o = new Mesh(hoja, mats[i % 4]); o.userData = { a: r() * TAU, k: r(), v: 5 + r() * 4, d: r() * 0.35 }; g.add(o); return o; });
    g.userData.mats = mats;
    return g;
  }
  /** El remolino baja por el camino hasta la casilla y levanta a quien esté en ella. `huye`: el melocotón lo desvía. */
  async viento(s, { huye = false, alGolpe } = {}) {
    if (this.quieto) { alGolpe?.(); return; }
    const q = sitio(s), g = this.gViento ||= this.crearViento(), { anillos, hojas, mats } = g.userData, presa = this.fichas.filter((f) => Math.abs(f.s - s) < 0.4);
    this.mesa.mundo.add(g); this.mirar(s, 0.25);
    let dado = false, antes = 0;
    await this.mesa.paso(2000, (t) => {
      const llega = suave(lim(t / 0.45, 0, 1)), sale = suave(lim((t - 0.62) / 0.38, 0, 1)), dt = (t - antes) * 2; antes = t;
      const c = sitio(Math.min(39, s + (1 - llega) * 3.2)), op = Math.min(1, t * 5) * (1 - sale);
      P(c.fi, c.r + (huye ? 0.75 * llega + sale * 2.6 : 0), c.y + (huye ? sale * 1.8 : 0), g.position);
      g.scale.setScalar(0.55 + 0.45 * llega + sale * 0.25);
      for (const o of anillos) { const u = o.userData; o.rotation.y -= u.v * dt; o.position.x = Math.sin(t * 13 - u.k * 2.6) * 0.13 * u.k; o.position.z = Math.cos(t * 11 - u.k * 2.6) * 0.11 * u.k; o.material.opacity = op * (0.85 - u.k * 0.3); }
      for (const o of hojas) { const u = o.userData; u.a -= u.v * dt; u.k = (u.k + dt * 0.35) % 1; const R = 0.32 + u.k ** 1.35 * 0.95 + u.d; o.position.set(Math.cos(u.a) * R, 0.15 + u.k * 2.6, Math.sin(u.a) * R); o.rotation.set(u.a * 1.7, u.a, u.a * 0.8); }
      for (const m of mats) m.opacity = op;
      if (!dado && t >= 0.42) { dado = true; alGolpe?.(); this.chispas(P(q.fi, q.r, q.y + 0.6, new Vector3()), { n: 20, color: huye ? "#ffb3c6" : "#dff0ff", fuerza: 2.4 }); }
      const e = huye ? 0 : lim((t - 0.42) / 0.5, 0, 1); for (const f of presa) { f.hop = Math.sin(Math.PI * e) * 0.95; f.giro = -suave(e) * TAU * 2; }
      this.tiembla = !huye && t > 0.4 && t < 0.7 ? 0.03 : 0;
    });
    for (const f of presa) { f.hop = 0; f.giro = 0; }
    this.tiembla = 0; this.mesa.mundo.remove(g);
  }

  // ---------- llegada ----------
  /** Recorre la montaña entera, encendiendo a su paso cada pergamino, y se queda en el plano general. */
  async celebrar(i) {
    this.pilar(META, "#ffe08a", 2600);
    const q = sitio(META), c = P(q.fi, q.r, q.y + 1, new Vector3());
    for (let k = 0; k < 4; k++) setTimeout(() => !this.mesa.muerta && this.chispas(c, { n: 30, color: ["#ffd15a", "#ff7a7a", "#8fe0b0", "#9fc8ff"][k], fuerza: 3.6, sube: 3.4, vida: 1.5, tam: 0.24 }), k * 260);
    if (this.fichas[i]?.mono) this.pose(i, "trofeo");
    await this.mesa.paso(1300, () => {});
    this.general();
    this.gira = 0.16;
  }

  // ---------- latido ----------
  latir(dt) {
    let sigue = false;
    this.t += dt;
    const c = this.cam, m = this.meta;
    if (m) {
      const k = 1 - Math.exp(-dt * 4.2);
      let resto = 0;
      if (this.gira && !this.quieto && this.modo.tipo === "general") { m.fi += this.gira * dt; }
      const dfi = vuelta(m.fi - c.fi);
      c.fi += dfi * k; resto += Math.abs(dfi) * 4;
      for (const p of ["r", "y", "d", "inc"]) { const d = m[p] - c[p]; c[p] += d * k; resto += Math.abs(d); }
      for (const p of ["ox", "oy"]) { const d = m[p] - c[p]; c[p] += d * k; resto += Math.abs(d) / 60; }
      if (resto > 0.004 || this.tiembla) { this.ponerCamara(); if (this.tiembla) { this.mesa.camara.position.x += (Math.random() - 0.5) * this.tiembla * 2; this.mesa.camara.position.y += (Math.random() - 0.5) * this.tiembla * 2; } sigue = true; }
    }
    for (const f of this.fichas) {
      const d = (f.ladoMeta || 0) - f.lado; if (Math.abs(d) > 0.003) { f.lado += d * (1 - Math.exp(-dt * 9)); sigue = true; }
      const o = f.ardor ? f.ardor * (0.55 + 0.12 * Math.sin(this.t * 9)) : 0; f.luz.material.opacity += (o - f.luz.material.opacity) * Math.min(1, dt * 6);
    }
    this.colocarFichas(); this.llevar();
    for (const fn of [...this.vivos]) if (fn(dt)) sigue = true; else this.vivos.delete(fn);
    if (this.faseDado === "espera" && !this.quieto) {
      const d = this.dado, a = this.agita;
      d.position.y = 0.06 + Math.abs(Math.sin(this.t * (a ? 16 : 2.6))) * (a ? 0.3 : 0.16); d.position.x = a ? Math.sin(this.t * 39) * 0.14 : 0;
      d.quaternion.premultiply(new Quaternion().setFromEuler(new Euler(dt * (a ? 11 : 0.35), dt * (a ? 14 : 0.7), 0)));
      this.haloDado.material.opacity = 0.3 + 0.16 * Math.sin(this.t * 4) + a * 0.25; sigue = true;
    } else if (this.faseDado !== "oculto") { this.dado.position.x = 0; this.haloDado.material.opacity = this.faseDado === "resultado" ? 0.5 : 0.12; }
    // Vida de fondo: nubes, agua y faroles. Despacio (unos 24 fotogramas por segundo) y nunca con «menos movimiento»
    if (!this.quieto) {
      this.cascada.offset.y = (this.t * 0.42) % 1;
      this.mFarol.emissiveIntensity = 1.05 + Math.sin(this.t * 1.1) * 0.25;
      for (const n of this.gNubes.children) { const u = n.userData; u.a += u.v * dt; P(u.a, u.R, u.y, n.position); if (u.y > 0) { const tapa = this.modo.tipo !== "general" && Math.abs(vuelta(u.a - this.cam.fi)) < 0.75; n.material.opacity += ((tapa ? 0 : u.op) - n.material.opacity) * Math.min(1, dt * 3); } } // las nubes altas se apartan de delante del camino
      if (this.destino != null) { this.aro.material.opacity = 0.65 + 0.35 * Math.sin(this.t * 6); this.aro.scale.setScalar(1 + 0.08 * Math.sin(this.t * 6)); }
      if (!sigue) { clearTimeout(this.reloj); this.reloj = setTimeout(() => this.mesa.pedir(), 40); }
    }
    return sigue;
  }
  /** Centro del dado y de una ficha, en px del lienzo. */
  dondeDado() { return { ...this.mesa.aPantalla(0, 0, 0, this.gDado), px: this.pxDado }; }
  dondeFicha(i, y = 1.7) { const f = this.fichas[i]; return f ? this.mesa.aPantalla(0, y, 0, f.g) : null; }
  destruir() { clearTimeout(this.reloj); this.mesa.muerta = true; if (this.gViento) this.mesa.escena.add(this.gViento); this.mesa.destruir(); [this.tHalo, this.tNube, this.tPilar, this.tViento].forEach((t) => t?.dispose()); }
}
