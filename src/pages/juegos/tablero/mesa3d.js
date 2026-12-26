// v34 · Mesa 3D de los juegos de tablero a pantalla completa. Un WebGLRenderer propio (permitido en juegos a pantalla
// completa), luz de lámpara con sombra, tapete de seda en marco de laca y oro, movimientos con peso y pintado bajo
// demanda: si nada se mueve, no se gasta batería. Unidades: 1 = ancho de una carta. Y hacia arriba; +Z hacia el jugador.
import {
  NeutralToneMapping, AmbientLight, BackSide, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene, SphereGeometry, SpotLight, SRGBColorSpace,
  Vector2, Vector3, WebGLRenderer, DoubleSide, ExtrudeGeometry, Path,
} from "three";
import { prepararEscena, soltarContexto } from "../../../lib/compilar3d.js";
import { formaRedondeada, laca, losa, oro, texMadera, texSeda } from "./materiales.js";

export const CURVAS = {
  suave: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  sale: (t) => 1 - Math.pow(1 - t, 3),
  cae: (t) => t * t,
  rebote: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
};
export const sinMovimiento = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function entorno(renderer) {
  const s = new Scene(), pm = new PMREMGenerator(renderer);
  const sala = new Mesh(new SphereGeometry(30, 24, 16), new MeshBasicMaterial({ side: BackSide }));
  sala.material.color.setRGB(0.075, 0.05, 0.045);
  s.add(sala);
  for (const [w, h, x, y, z, r, g, b] of [[9, 5, -6, 11, 4, 5.5, 4.7, 3.7], [2, 14, -14, 3, 0, 4, 3, 2.1], [2, 12, 14, 4, 2, 2.4, 2.8, 3.6], [18, 3, 0, 9, -12, 3.6, 2.7, 1.9]]) {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ side: DoubleSide }));
    m.material.color = new Color().setRGB(r, g, b);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  const rt = pm.fromScene(s, 0.02, 0.1, 80);
  s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  pm.dispose();
  return rt;
}

export class Mesa3D {
  /**
   * @param canvas  lienzo que ocupa su contenedor (la mesa sigue su tamaño sola)
   * @param opciones { fondo: color CSS o null (transparente), alPintar(mesa): tras cada fotograma (para recolocar HTML) }
   */
  constructor(canvas, { fondo = null, alPintar, sombras = true } = {}) {
    this.canvas = canvas;
    const movil = Math.min(window.innerWidth, window.innerHeight) < 600;
    this.renderer = new WebGLRenderer({ canvas, alpha: !fondo, antialias: true, powerPreference: "high-performance" });
    const r = this.renderer;
    r.debug.checkShaderErrors = Boolean(import.meta.env.DEV); // pedir el informe de cada sombreador para la página: solo al desarrollar
    r.outputColorSpace = SRGBColorSpace;
    r.toneMapping = NeutralToneMapping;
    r.toneMappingExposure = 1;
    r.shadowMap.enabled = sombras;
    r.shadowMap.type = PCFShadowMap;
    this.escena = new Scene();
    if (fondo) this.escena.background = new Color(fondo);
    this.rt = entorno(r);
    this.escena.environment = this.rt.texture;
    this.escena.environmentIntensity = 0.42;
    this.camara = new PerspectiveCamera(32, 1, 0.1, 200);
    this.mundo = new Group();
    this.escena.add(this.mundo);
    this.escena.add(new AmbientLight("#fff3e2", 0.5));
    // Lámpara: arriba, a la izquierda y un poco detrás; todas las sombras caen hacia el jugador por la derecha
    this.sol = new DirectionalLight("#fff7e8", 2.15);
    this.sol.position.set(-5, 13, -4.5);
    this.sol.castShadow = sombras;
    this.sol.shadow.mapSize.setScalar(movil ? 1024 : 2048);
    this.sol.shadow.bias = -0.0004;
    this.sol.shadow.normalBias = 0.012;
    this.sol.shadow.radius = 4;
    this.escena.add(this.sol, this.sol.target);
    this.foco = new SpotLight("#ffe2b8", 70, 40, 0.62, 0.9, 1.6);
    this.foco.position.set(0, 12, 1);
    this.escena.add(this.foco, this.foco.target);
    this.dprMax = movil ? 2 : 1.75;
    this.quieto = sinMovimiento();
    this.movs = new Set();
    this.pasos = new Set();
    this.alPintar = alPintar;
    this.vista = null;
    this.rayo = new Raycaster();
    this.ro = new ResizeObserver(() => this.medir());
    this.ro.observe(canvas.parentElement);
    this.alOcultar = () => { this.antes = 0; if (!document.hidden) this.pedir(); };
    document.addEventListener("visibilitychange", this.alOcultar);
    this.alPerder = (e) => { e.preventDefault(); this.perdido = true; };
    this.alVolver = () => { this.perdido = false; this.rt = entorno(this.renderer); this.escena.environment = this.rt.texture; this.pedir(); };
    canvas.addEventListener("webglcontextlost", this.alPerder);
    canvas.addEventListener("webglcontextrestored", this.alVolver);
    this.medir();
  }

  /** Mesa rectangular centrada en el origen: tapete hundido, filete de oro y marco de laca sobre madera. */
  ponerMesa({ ancho, fondo, tapete = "#17543c", hilo, marco = "#8f0c21", radio = 0.7, borde = 0.55 }) {
    const g = new Group();
    const seda = texSeda(tapete, hilo);
    const lado = Math.max(ancho, fondo);
    seda.repeat.set(ancho / 7, fondo / 7);
    const pieza = (w, h, alto, r, b, y, mats) => {
      const m = new Mesh(losa(w, h, alto, r, b), mats);
      m.position.y = y;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const mLaca = laca(marco), mOro = oro(), mMadera = new MeshStandardMaterial({ map: texMadera(), roughness: 0.5 });
    const mSeda = new MeshStandardMaterial({ map: seda, roughness: 0.92, envMapIntensity: 0.35 });
    pieza(ancho + borde * 2 + 0.34, fondo + borde * 2 + 0.34, 0.5, radio + borde + 0.1, 0.12, -0.72, mMadera);
    pieza(ancho, fondo, 0.1, radio, 0.01, -0.1, [mSeda, mSeda, mSeda]);
    // El marco es un anillo: así el tapete queda hundido y recibe la sombra del borde
    g.add(this.anillo(ancho + 0.1, fondo + 0.1, radio + 0.05, borde, 0.34, -0.2, mLaca));
    g.add(this.anillo(ancho, fondo, radio, 0.07, 0.2, -0.12, mOro));
    g.add(this.anillo(ancho + borde * 2 - 0.02, fondo + borde * 2 - 0.02, radio + borde, 0.06, 0.16, -0.12, mOro));
    this.mundo.add(g);
    const s = this.sol.shadow.camera, m = lado / 2 + borde + 1;
    s.left = -m; s.right = m; s.top = m; s.bottom = -m; s.near = 1; s.far = 34;
    s.updateProjectionMatrix();
    this.foco.angle = Math.min(1, Math.atan(lado / 2 / 12) * 1.15);
    this.pedir();
    return g;
  }

  /** Anillo redondeado de sección biselada: hueco interior w×h, `borde` hacia fuera, `alto` desde y. */
  anillo(w, h, r, borde, alto, y, material) {
    const g = anilloGeo(w, h, r, borde, alto);
    const m = new Mesh(g, material);
    m.position.y = y;
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  /**
   * Encuadre: hace que el rectángulo del mundo (centrado en `centro`) quepa entero en la parte libre del lienzo.
   * inclinacion: grados desde la vertical (0 = cenital). libre: márgenes en px que tapa el HTML.
   */
  encuadrar({ ancho, fondo, centro = [0, 0], inclinacion = 32, libre = {}, ms = 0, alto = 0.4 }) {
    this.vista = { ancho, fondo, centro, inclinacion, libre, alto };
    const meta = this.calcularCamara(this.vista);
    if (!ms || this.quieto || !this.cam) { this.cam = meta; this.aplicarCamara(); this.pedir(); return; }
    const de = this.cam;
    this.paso(ms, (t) => {
      const k = CURVAS.suave(t);
      this.cam = { d: de.d + (meta.d - de.d) * k, inc: de.inc + (meta.inc - de.inc) * k, mx: de.mx + (meta.mx - de.mx) * k, mz: de.mz + (meta.mz - de.mz) * k, ox: meta.ox, oy: meta.oy };
      this.aplicarCamara();
    });
  }

  calcularCamara({ ancho, fondo, centro, inclinacion, libre, alto }) {
    const W = this.w || 1, H = this.h || 1, { arriba = 0, abajo = 0, izq = 0, der = 0 } = libre;
    const lw = Math.max(60, W - izq - der), lh = Math.max(60, H - arriba - abajo);
    const inc = (inclinacion * Math.PI) / 180, tan = Math.tan((this.camara.fov * Math.PI) / 360);
    const esquinas = [];
    for (const x of [-ancho / 2, ancho / 2]) for (const z of [-fondo / 2, fondo / 2]) for (const y of [0, alto]) esquinas.push([x, y, z]);
    // Punto de mira en Z ajustado para que quede centrado a pesar de la perspectiva
    let d = 10, mz = 0;
    const caja = (d, mz) => {
      let a = Infinity, b = -Infinity, c = 0;
      for (const [x, y, z] of esquinas) {
        const dz = z - mz, prof = d - (y * Math.cos(inc) + dz * Math.sin(inc));
        const sy = (y * Math.sin(inc) - dz * Math.cos(inc)) / (Math.max(0.1, prof) * tan);
        a = Math.min(a, sy); b = Math.max(b, sy);
        c = Math.max(c, Math.abs(x) / (Math.max(0.1, prof) * tan)); // en unidades de media altura
      }
      return { a, b, c };
    };
    let lo = 1, hi = 120;
    for (let i = 0; i < 40; i++) {
      d = (lo + hi) / 2;
      mz = 0;
      for (let k = 0; k < 6; k++) { const q = caja(d, mz); mz -= ((q.a + q.b) / 2) * d * tan / Math.max(0.35, Math.cos(inc)); }
      const q = caja(d, mz);
      const cabe = d - Math.sin(inc) * (fondo / 2 + Math.abs(mz)) > 0.5 && (q.b - q.a) * H / 2 <= lh && q.c * H <= lw;
      if (cabe) hi = d; else lo = d;
    }
    return { d: hi, inc, mx: centro[0], mz: mz + centro[1], ox: (der - izq) / 2, oy: (abajo - arriba) / 2 };
  }

  aplicarCamara() {
    const c = this.cam, v = this.vaiven || { x: 0, y: 0 };
    if (!c) return;
    const inc = c.inc + v.y * 0.03, giro = v.x * 0.035;
    const s = Math.sin(inc) * c.d;
    this.camara.position.set(c.mx + Math.sin(giro) * s, Math.cos(inc) * c.d, c.mz + Math.cos(giro) * s);
    if (c.inc < 0.01) this.camara.up.set(0, 0, -1); else this.camara.up.set(0, 1, 0);
    this.camara.lookAt(c.mx, 0, c.mz);
    this.camara.setViewOffset(this.w, this.h, c.ox, c.oy, this.w, this.h);
    this.camara.updateMatrixWorld();
  }

  /** Inclina la mesa un pelo con el puntero (−1…1). */
  mirar(x, y) { if (this.quieto) return; this.meta = { x, y }; this.vaiven ||= { x: 0, y: 0 }; this.pedir(); }

  medir() {
    const p = this.canvas.parentElement;
    if (!p) return;
    const w = p.clientWidth, h = p.clientHeight;
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.dprMax));
    this.renderer.setSize(w, h, false);
    this.canvas.style.width = "100%";
    this.canvas.style.height = "100%";
    this.camara.aspect = w / h;
    this.camara.updateProjectionMatrix();
    this.alMedir?.(w, h);
    if (this.vista) { this.cam = this.calcularCamara(this.vista); this.aplicarCamara(); }
    this.pedir();
  }

  /** Animación genérica: fn(t de 0 a 1). Devuelve una promesa. Con «menos movimiento» salta al final. */
  paso(ms, fn, retraso = 0) {
    return new Promise((ok) => {
      if (this.quieto || ms <= 0) { fn(1); this.pedir(); ok(); return; }
      this.pasos.add({ ms, fn, retraso, t: 0, ok });
      this.pedir();
    });
  }

  /**
   * Lleva un objeto a otro sitio con peso. destino: { x, y, z, rx, ry, rz, e } (solo lo que cambia; ángulos en radianes).
   * alto: arco que describe por encima de la recta. Un movimiento nuevo del mismo objeto sustituye al anterior.
   */
  mover(obj, destino, { ms = 420, retraso = 0, alto = 0, curva = "suave" } = {}) {
    for (const m of this.movs) if (m.obj === obj) { this.movs.delete(m); m.ok(false); }
    const leer = () => ({ x: obj.position.x, y: obj.position.y, z: obj.position.z, rx: obj.rotation.x, ry: obj.rotation.y, rz: obj.rotation.z, e: obj.scale.x });
    const poner = (v) => { obj.position.set(v.x, v.y, v.z); obj.rotation.set(v.rx, v.ry, v.rz); obj.scale.setScalar(v.e); };
    if (this.quieto || ms <= 0) { poner({ ...leer(), ...destino }); this.pedir(); return Promise.resolve(true); }
    return new Promise((ok) => {
      this.movs.add({ obj, leer, poner, destino, ms, retraso, alto, curva: CURVAS[curva] || curva, t: 0, ok });
      this.pedir();
    });
  }

  pedir() { if (!this.cuadro && !this.muerta && !document.hidden) this.cuadro = requestAnimationFrame(this.latido); }

  latido = (ahora) => {
    this.cuadro = 0;
    if (this.muerta || this.perdido) return;
    if (!this.lista) {
      // Antes del primer fotograma, los sombreadores se preparan aparte; la mesa aparece en cuanto están
      this.espera ||= prepararEscena(this.renderer, this.escena, this.camara).then(() => { this.lista = true; this.pedir(); });
      return;
    }
    const dt = this.antes ? Math.min(50, ahora - this.antes) : 16;
    this.antes = ahora;
    let sigue = false;
    for (const m of [...this.movs]) {
      if (m.retraso > 0) { m.retraso -= dt; sigue = true; continue; }
      if (!m.de) { m.de = m.leer(); m.a = { ...m.de, ...m.destino }; }
      m.t = Math.min(1, m.t + dt / m.ms);
      const k = m.curva(m.t), v = {};
      for (const c in m.a) v[c] = m.de[c] + (m.a[c] - m.de[c]) * k;
      v.y += Math.sin(Math.PI * m.t) * m.alto;
      m.poner(v);
      if (m.t >= 1) { this.movs.delete(m); m.ok(true); }
      sigue = true;
    }
    for (const p of [...this.pasos]) {
      if (p.retraso > 0) { p.retraso -= dt; sigue = true; continue; }
      p.t = Math.min(1, p.t + dt / p.ms);
      p.fn(p.t);
      if (p.t >= 1) { this.pasos.delete(p); p.ok(); }
      sigue = true;
    }
    if (this.meta) {
      const v = this.vaiven, k = 1 - Math.exp(-dt / 140);
      v.x += (this.meta.x - v.x) * k; v.y += (this.meta.y - v.y) * k;
      this.aplicarCamara();
      if (Math.abs(this.meta.x - v.x) + Math.abs(this.meta.y - v.y) > 0.004) sigue = true;
    }
    if (this.alLatir?.(dt, ahora)) sigue = true;
    this.renderer.render(this.escena, this.camara);
    this.alPintar?.(this);
    if (sigue || this.movs.size || this.pasos.size) this.pedir(); else this.antes = 0;
  };

  /** Punto del mundo (o de un objeto, en sus coordenadas locales) → px dentro del lienzo. */
  aPantalla(x, y, z, obj) {
    const v = new Vector3(x, y, z);
    if (obj) { obj.updateWorldMatrix(true, false); v.applyMatrix4(obj.matrixWorld); }
    v.project(this.camara);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }

  /** Rectángulo en px que ocupa una losa de ancho×alto (para poner encima un <button> HTML transparente y accesible). */
  caja(obj, ancho, alto, y = 0) {
    const p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.aPantalla((a * ancho) / 2, y, (b * alto) / 2, obj));
    const xs = p.map((q) => q.x), ys = p.map((q) => q.y);
    const x = Math.min(...xs), t = Math.min(...ys);
    return { x, y: t, w: Math.max(...xs) - x, h: Math.max(...ys) - t, puntos: p };
  }

  /** Objeto bajo un punto de la ventana (clientX, clientY) entre los dados. */
  tocar(cx, cy, objetos) {
    const r = this.canvas.getBoundingClientRect();
    this.rayo.setFromCamera(new Vector2(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2), this.camara);
    return this.rayo.intersectObjects(objetos, true)[0] || null;
  }

  destruir() {
    this.muerta = true;
    cancelAnimationFrame(this.cuadro);
    this.ro.disconnect();
    document.removeEventListener("visibilitychange", this.alOcultar);
    this.canvas.removeEventListener("webglcontextlost", this.alPerder);
    this.canvas.removeEventListener("webglcontextrestored", this.alVolver);
    const vistos = new Set(), fuera = (x) => { if (x && !vistos.has(x)) { vistos.add(x); x.dispose?.(); } };
    this.escena.traverse((o) => {
      fuera(o.geometry);
      for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture) fuera(m[k]); fuera(m); }
      if (o.isLight) o.dispose?.();
    });
    this.rt.dispose();
    this.renderer.dispose();
    soltarContexto(this.renderer);
    for (const m of [...this.movs, ...this.pasos]) m.ok(false);
    this.movs.clear(); this.pasos.clear();
  }
}

function anilloGeo(w, h, r, borde, alto) {
  const b = Math.min(0.05, borde / 3), fuera = formaRedondeada(w + borde * 2 - b * 2, h + borde * 2 - b * 2, r + borde - b);
  fuera.holes.push(new Path(formaRedondeada(w + b * 2, h + b * 2, r + b).getPoints(10).reverse()));
  const g = new ExtrudeGeometry(fuera, { depth: alto - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, b);
  g.rotateX(-Math.PI / 2);
  return g;
}
