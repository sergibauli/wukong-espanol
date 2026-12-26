// v40 · Ruleta de palabras · «la rueda de fuego» (打铁花): la feria entera en una escena a pantalla completa.
// La rueda es la de components/juegos/tres/ruleta.js; aquí están la cámara, la luz, el fuego y lo que pasa en cada momento.
// La página manda `poner(valores)` (estado) y `suceso(tipo, datos)` (golpes: letra, fallo, completa, final). No decide nada del juego.
import { Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, BackSide, Scene, SphereGeometry, Vector3, WebGLRenderer, NoToneMapping, PCFShadowMap } from "three";
import crearRueda from "../../../components/juegos/tres/ruleta.js";
import { laca, oro } from "../../../components/juegos/tres/taller-feria.js";
import { muelle, suave, tramo } from "../../../components/tres/motor.js";
import { esMovilLigero } from "../../../lib/latido.js";
import { prepararEscena, soltarContexto } from "../../../lib/compilar3d.js";
import { Chispas } from "./chispas.js";
import { Decorado, Pergamino, SUELO } from "./decorado.js";
import { Fondo, Revelado } from "./luz.js";
import * as son from "./sonidos.js";

const DIST = 9, REPOSO = new Vector3(0, -0.14, 0), PUNTERO = new Vector3(0, 0.74, 0.08), TINTES = ["oro", "rojo", "jade", "oro", "rosa", "plata"];
const s1 = (x) => ({ x, v: 0 }), entre = (a, b, t) => a + (b - a) * t;

/** Lo que refleja el oro: cielo azul verdoso, dos calles de farolillos y las ventanas de luz del taller */
function entorno(r) {
  const s = new Scene(), p = new PMREMGenerator(r), pon = (w, h, x, y, z, a, b, c) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ side: 2 })); m.material.color.setRGB(a, b, c); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const cielo = new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ side: BackSide })); cielo.material.color.setRGB(0.05, 0.075, 0.085); s.add(cielo);
  pon(9, 5, -5, 10, 7, 11, 9.2, 7); pon(2.2, 12, -13, 1, 5, 6.5, 4.4, 2.6); pon(1.6, 10, 12, 3, 6, 3.2, 4.8, 5.6); pon(16, 3, 0, 13, -7, 5, 4, 3); pon(10, 6, 3, -9, 7, 1.1, 0.42, 0.16); pon(9, 5, -1.5, 5.4, 12, 3.2, 2.6, 1.9); pon(12, 7, 2, -1.5, 14, 1.2, 0.86, 0.56);
  for (let i = 0; i < 16; i++) pon(0.9, 1.1, (i % 2 ? 1 : -1) * (5 + (i >> 1) * 1.1), 1.4 + Math.sin(i * 2) * 1.2, 13 - (i >> 1) * 2.4, 9, 4.2, 1.2);
  const rt = p.fromScene(s, 0.012, 0.1, 60); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); p.dispose(); return rt;
}

export class Feria3D {
  constructor(lienzo, { quieto, ruta, caja, valores, alPasar, alListo, alFallar }) {
    Object.assign(this, { lienzo, quieto, ruta, caja, alPasar, alListo, alFallar });
    const r = (this.renderer = new WebGLRenderer({ canvas: lienzo, alpha: false, antialias: false, powerPreference: "high-performance" }));
    r.debug.checkShaderErrors = Boolean(import.meta.env.DEV); r.toneMapping = NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setClearColor(0x03161c, 1);
    this.ligero = esMovilLigero() || Math.min(innerWidth, innerHeight) < 600; this.escala = 1; this.lentos = 0;
    this.escena = new Scene(); this.camara = new PerspectiveCamera(24, 1, 0.4, 60);
    this.rt = entorno(r); this.escena.environment = this.rt.texture; this.escena.environmentIntensity = 1;
    this.fondo = new Fondo(() => this.pedir()); this.escena.add(this.fondo.malla);
    this.escena.add(new HemisphereLight("#7fb4c0", "#7a3412", 0.35));
    this.contra = new DirectionalLight("#6fd0e6", 0.9); this.contra.position.set(3.5, 3, -4); this.escena.add(this.contra);
    this.lumbre = new PointLight("#ff9a3c", 0, 7, 1.5); this.lumbre.position.set(0, -1.1, 1.35); this.escena.add(this.lumbre);
    const mats = { oro: oro(), laca: laca("#7d0a1e"), ligero: this.ligero };
    this.decorado = new Decorado(this.escena, mats); this.pergamino = new Pergamino(this.escena, mats);
    this.chispas = new Chispas(this.ligero ? 1100 : 2200, SUELO); this.escena.add(this.chispas.malla);
    this.chispas.alEstallar = (c) => { this.destello(c.tinte === "jade" ? "#4dffa0" : c.tinte === "rojo" ? "#ff5a3c" : "#ffb45a", 0.5); this.tiembla(1.5); if (this.t - (this.ultimoFuego || 0) > 0.25) { this.ultimoFuego = this.t; son.fuego(0.7); } };
    this.revelado = new Revelado(r, 4);
    // cámara: escala (px por unidad), dónde cae el centro en la pantalla, acercamiento, órbita
    this.c = { ppu: s1(0), x: s1(0), y: s1(0), z: s1(0), yaw: s1(0.24), pit: s1(0.1) }; this.meta = null; this.mx = this.my = 0;
    this.t = 0; this.luz = s1(0.15); this.temblor = 0; this.onda = 9; this.brasa = new Color(0, 0, 0); this.calor = 0; this.foco = 0; this.fiesta = 0; this.fiestaMeta = 0; this.papel = null; this.valores = valores; this.toque = performance.now();
    this.alVer = () => { this.antes = 0; this.pedir(); };
    this.alPerder = (e) => { e.preventDefault(); this.perdido = true; this.alFallar?.(); };
    document.addEventListener("visibilitychange", this.alVer); lienzo.addEventListener("webglcontextlost", this.alPerder);
    this.montar().catch((e) => { if (!this.muerta) this.alFallar?.(e); });
  }
  async montar() {
    const yo = this;
    const vista = { canvas: this.lienzo, px: this.ligero ? 480 : 900, motor: { renderer: this.renderer }, quieto: this.quieto, get muerta() { return !!yo.muerta; }, repintar: () => this.pedir(), alPasar: (a) => this.aviso(a), feria: { escena: this.escena, camara: this.camara, caja: this.caja } };
    this.rueda = await crearRueda(vista, this.valores);
    if (this.muerta) { this.rueda.fuera?.(); this.soltarRecursos(); return; }
    const s = this.rueda.sol; Object.assign(s.shadow.camera, { left: -2.3, right: 2.3, top: 2.2, bottom: -2.4 }); s.shadow.camera.updateProjectionMatrix();
    this.medir(); await this.fondo.lista; if (this.muerta) return;
    await prepararEscena(this.renderer, this.escena, this.camara, { destino: this.revelado.grande }); if (this.muerta) return;
    this.lista = true; this.rueda.actualizar(this.valores, true); this.aplicar(this.valores); this.asentar(); this.dibujar(0.016);
    if (this.muerta) return; this.alListo?.(); this.pedir();
  }
  /** Encuadre que pide la página: rectángulo libre para la rueda, en px del lienzo. `sol`: solo tiene que verse la mitad de arriba */
  encuadrar(q) { this.rect = q; this.calcular(); this.toque = performance.now(); if (this.quieto) this.asentar(); this.pedir(); }
  calcular() {
    const q = this.rect; if (!q || !this.w) return;
    let ppu = Math.min(q.w / (q.suelto ? 2.5 : 3.25), q.h / 3.34), y = q.y + q.h / 2 + 0.02 * ppu;
    if (q.sol) { const g = Math.min(q.w / 2.46, q.h / 1.75); if (g > ppu) { ppu = g; y = q.y + 1.5 * ppu; } }
    this.meta = { ppu, x: q.x + q.w / 2, y };
    if (!this.c.ppu.x) this.asentar();
  }
  asentar() { if (!this.meta) return; for (const k of ["ppu", "x", "y"]) { this.c[k].x = this.meta[k]; this.c[k].v = 0; } }
  medir() {
    const { clientWidth: w, clientHeight: h } = this.lienzo.parentElement || {}; if (!w || !h) return;
    this.w = w; this.h = h; const tope = this.ligero ? 1.8 : 1.6, dpr = Math.min(devicePixelRatio || 1, tope, Math.sqrt(3.4e6 / (w * h))) * this.escala;
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); this.revelado.medir(); this.fondo.medir(w, h, this.ruta); this.calcular();
    if (this.lista && !this.perdido) { if (this.quieto) this.asentar(); this.dibujar(0); } this.pedir();
  }
  poner(v) { const antes = this.valores; this.valores = v; if (!this.lista) return; this.rueda.actualizar(v, false); this.aplicar(v, antes); this.toque = performance.now(); this.pedir(); }
  aplicar(v, antes) {
    this.luzMeta = v.luz ?? 0.2; this.rueda.cargar(v.carga ?? 0); this.rueda.apurar(v.apuro ? 1 : 0); this.rueda.girarSinFin(!!v.final); this.fiestaMeta = v.final ? 1 : 0;
    if (this.quieto) this.luz.x = this.luzMeta;
    if (v.giro && v.giro.id !== antes?.giro?.id) { this.papel = null; this.pergamino.g.visible = false; if (!this.quieto) { son.arranque(); this.salida = 0.36; } }
    if (v.fase === "escribir" && antes?.fase !== "escribir") { this.rueda.vaciar(false); if (this.papel) this.papel.vuela = 0.0001; }
    if (v.fase === "hecha" || v.fase === "girar") this.rueda.vaciar(false);
  }
  aviso(a) {
    if (a.tipo === "clic") { const v = a.vel; son.clavija(v); if (!this.quieto && this.lista) { const f = Math.min(1, Math.abs(v) / 8); this.chispas.chorro(2 + 7 * f, [0.02, 0.86, 0.16], [this.rueda.sentido * 0.8, 0.35, 0.5], 1.1 + 2.4 * f, 0.4, { vida: 0.35 + 0.4 * f, tam: 0.007 + 0.004 * f }); } return; }
    if (a.tipo === "parada" && !this.quieto) this.parada();
    this.alPasar?.(a);
  }
  parada() {
    son.parada(); this.tiembla(9); this.destello("#ffb050", 0.55); this.onda = 0.02; this.luzOnda = true;
    for (const s of [-1, 1]) this.chispas.chorro(70, [s * 0.08, 1.16, 0.2], [s * 0.85, 0.85, 0.35], 2.7, 0.3, { vida: 0.9 });
    if (this.valores.modo !== "juego") return; // en la entrada solo hay fuego
    this.papel = { t: 0, vuela: 0 }; this.pergamino.escribir(this.valores.sectores?.[this.valores.giro?.indice]?.texto || ""); this.rueda.vaciar(true);
  }
  tiembla(k) { if (!this.quieto) this.temblor = Math.max(this.temblor, k); }
  destello(color, k) { if (this.quieto) return; const c = new Color(color).multiplyScalar(k); this.brasa.r = Math.max(this.brasa.r, c.r); this.brasa.g = Math.max(this.brasa.g, c.g); this.brasa.b = Math.max(this.brasa.b, c.b); }
  suceso(tipo, d = {}) {
    if (!this.lista) return; this.toque = performance.now(); this.pedir();
    if (tipo === "frenar") { if (this.rueda.frenar()) son.freno(); return; }
    if (tipo === "letra") { son.letra(d.racha || 0); if (this.quieto) return; const a = (d.carga || 0) * Math.PI * 2; for (let i = 0; i < 3; i++) { const b = a - i * 0.24; this.chispas.chorro(12, [Math.sin(b) * 1.07, Math.cos(b) * 1.07, 0.14], [Math.sin(b), Math.cos(b), 0.5], 1.5, 0.35, { vida: 0.6, tam: 0.009 }); } this.destello("#ff9a3c", 0.12); return; }
    if (tipo === "fallo") { son.fallo(); this.rueda.fallo(); this.tiembla(6); this.destello("#ff2a10", 0.2); return; }
    if (tipo === "completa") {
      son.fuego(1); if (this.quieto) return; this.rueda.celebrar(3, 2.1); this.tiembla(8); this.destello("#ffb050", 0.6); this.onda = 0.02; this.chispas.flor(0, 1.2, 0.2, 3.9, 300);
      const n = Math.min(5, 2 + (d.hechas || 0) % 4), k = this.w / this.h; son.cohete(); for (let i = 0; i < n; i++) this.chispas.cohete((i % 2 ? 1 : -1) * (0.8 + Math.random() * 1.6) * Math.min(2, k + 0.35), 1.9 + Math.random() * 1.5, -5.5 - Math.random() * 2, TINTES[(i + (d.hechas || 0)) % TINTES.length], 0.1 + i * 0.28);
      return;
    }
    if (tipo === "final" && !this.quieto) { son.parada(); son.fuego(1); this.destello("#ffd080", 1); this.chispas.flor(0, 1.2, 0.2, 4.2, 420); this.siguiente = 0.3; }
  }
  puntero(x, y) { this.mx = x; this.my = y; }
  pulsar() { this.rueda?.pulsar(); this.toque = performance.now(); this.pedir(); }
  arrastre(...a) { if (this.lista && !this.quieto) { this.rueda.arrastre(...a); this.toque = performance.now(); this.pedir(); } }

  pedir() { if (!this.raf && !this.muerta && this.lista && !this.manual) this.raf = requestAnimationFrame((t) => this.latido(t)); }
  latido(t) {
    this.raf = 0; if (this.muerta || this.perdido || document.hidden) return;
    const crudo = this.antes ? (t - this.antes) / 1000 : 0.016;
    if (!this.quieto && t - this.toque > 7000 && crudo < 0.03 && !this.rueda.vel && !this.chispas.habia) { this.pedir(); return; } // en reposo, a 30 por segundo
    this.antes = t; this.ritmo(crudo, t); this.dibujar(Math.min(0.12, crudo));
    if (!this.quieto) this.pedir();
  }
  /** Aparato justo: antes que perder fluidez, menos nitidez y menos chispas */
  ritmo(dt, t) {
    if (this.quieto || window.__feriaSinAhorro || t - this.toque > 7000 || dt > 0.6) return;
    this.lentos = Math.max(0, this.lentos + (dt > 0.026 ? 1 : -0.5)); if (this.lentos < 24 || this.escala <= 0.5) return;
    this.lentos = 0; this.escala *= 0.8; this.chispas.densidad *= 0.75; this.medir();
  }
  dibujar(dt) {
    const { c, rueda, quieto } = this; if (!this.meta) return; this.t += dt; const t = this.t;
    if (dt) rueda.paso(dt); const vel = rueda.vel, V = Math.abs(vel), resta = rueda.resta, gira = resta < Infinity, v = this.valores;
    if (!quieto && dt) {
      // --- cámara: retrocede al lanzar, y en los últimos segundos se acerca a la lengüeta ---
      const presenta = this.papel && !this.papel.vuela, zMeta = v.final ? -0.12 : gira ? (resta < 2.1 ? 0.95 : -0.14) : presenta ? 0.42 : v.fase === "hecha" ? 0.06 : 0;
      muelle(c.z, zMeta, dt, gira ? 5.5 : 26, gira ? 4.4 : 9);
      const calma = 1 - Math.min(1, V / 6), yawMeta = v.final ? Math.sin(t * 0.35) * 0.3 : (gira ? (resta < 2.1 ? 0.3 : -0.12) : 0.24) + Math.sin(t * 0.33) * 0.05 * calma + this.mx * 0.1;
      muelle(c.yaw, yawMeta, dt, 7, 5); muelle(c.pit, (gira && resta >= 2.1 ? 0.02 : 0.1) + Math.sin(t * 0.27) * 0.014 - this.my * 0.05, dt, 7, 5);
      for (const k of ["ppu", "x", "y"]) muelle(c[k], this.meta[k], dt, 42, 12.4);
      this.temblor *= Math.exp(-dt * 6); this.luz.x += (this.luzMeta - this.luz.x) * Math.min(1, dt * 1.1); this.onda += dt * 0.75; this.brasa.multiplyScalar(Math.exp(-dt * 3.2));
      this.calor += (Math.min(1, V / 11) - this.calor) * Math.min(1, dt * 4); this.foco += (((gira && resta < 2.1) || presenta ? 1 : 0) - this.foco) * Math.min(1, dt * 2.4); this.fiesta += (this.fiestaMeta - this.fiesta) * Math.min(1, dt * 1.4);
      this.ruedaDeFuego(dt, V); this.fuegosDelFinal(dt);
      this.chispas.paso(dt);
    }
    this.decorado.paso(dt, { luz: this.luz.x, vel, ancho: this.w / this.h, fiesta: this.fiesta, quieto });
    this.camarear(); this.llevarPapel(quieto ? 0 : dt);
    const u = this.fondo.u, z = Math.max(0, c.z.x); u.t.value = t; u.luz.value = Math.min(1, this.luz.x + this.fiesta); u.foco.value = this.foco * 0.9; u.mira.value.set(-(c.yaw.x - 0.24) * 0.05, (c.pit.x - 0.1) * 0.05); u.rueda.value.set(this.cx / this.w, this.cy / this.h, z); u.onda.value = this.onda; u.calor.value = this.calor; u.destello.value.set(this.brasa.r, this.brasa.g, this.brasa.b);
    this.lumbre.intensity = 0.4 + this.calor * 2.2 + (this.brasa.r + this.brasa.g) * 1.8; this.lumbre.color.setRGB(1, 0.6 - 0.25 * Math.min(1, Math.max(0, this.brasa.r - this.brasa.g * 1.8) * 5), 0.24);
    this.decorado.charco.material.opacity = 0.16 + this.calor * 0.5 + this.brasa.r * 0.5;
    this.escena.environmentIntensity = 0.74 - 0.2 * this.foco; this.escena.environmentRotation.y = c.yaw.x * 1.6; this.contra.intensity = 0.9 + this.brasa.b * 3;
    const f = this.revelado.fin.uniforms; f.veloz.value = this.calor > 0.25 ? (this.calor - 0.25) * 0.3 : 0; f.centro.value.set(this.cx / this.w, 1 - this.cy / this.h); f.vin.value = 0.42 + 0.3 * this.foco; f.seg.value = (t * 60) % 97; this.revelado.fuerza = 0.3 + 0.08 * this.calor + 0.06 * this.fiesta;
    this.revelado.pintar(this.escena, this.camara);
  }
  /** Rueda de fuego: con velocidad, el aro suelta hierro fundido por la tangente */
  ruedaDeFuego(dt, V) {
    if (this.salida > 0 && (this.salida -= dt) <= 0) { this.tiembla(5); this.chispas.chorro(90, [0.1, 0.95, 0.16], [0.9, 0.5, 0.45], 3, 0.35, { vida: 0.9 }); this.destello("#ff9a3c", 0.35); }
    if (V < 4.5) return; const n = Math.min(1, (V - 4.5) / 9) * dt * 620, s = this.rueda.sentido, bocas = 6;
    for (let i = this.chispas.cuantas(n); i--;) {
      const a = this.rueda.ang + (Math.floor(Math.random() * bocas) / bocas) * Math.PI * 2 + (Math.random() - 0.5) * 0.12, x = Math.sin(a), y = Math.cos(a), f = V * (0.24 + Math.random() * 0.16);
      this.chispas.echar(x * 1.0, y * 1.0, 0.16, s * y * f + x * 0.7, -s * x * f + y * 0.7, 0.25 + Math.random() * 0.7, 0.45 + Math.random() * 0.55, 0.006 + Math.random() * 0.007, undefined, 2.4, 0.8, 2.8);
    }
  }
  fuegosDelFinal(dt) {
    if (!this.valores.final || (this.siguiente -= dt) > 0) return; const k = Math.min(2, this.w / this.h + 0.35), i = (this.cuenta = (this.cuenta || 0) + 1); this.siguiente = 0.42 + Math.random() * 0.3; son.cohete();
    this.chispas.cohete((i % 2 ? 1 : -1) * (0.7 + Math.random() * 2) * k, 1.6 + Math.random() * 2, -5 - Math.random() * 3, TINTES[i % TINTES.length]); if (i % 4 === 0) this.chispas.flor((Math.random() - 0.5) * 2.2, SUELO + 0.1, 0.5, 4.4, 160);
  }
  camarear() {
    const { c, camara: k, w, h } = this, z = c.z.x, zp = Math.max(0, z), dist = DIST * (1 - 0.46 * zp) * (z < 0 ? 1 - z * 0.6 : 1), foc = this.pf ||= new Vector3(); foc.lerpVectors(REPOSO, PUNTERO, zp);
    const cy = Math.cos(c.pit.x), dir = this.dir ||= new Vector3(); dir.set(Math.sin(c.yaw.x) * cy, Math.sin(c.pit.x), Math.cos(c.yaw.x) * cy);
    k.position.copy(foc).addScaledVector(dir, dist); k.lookAt(foc);
    const te = this.temblor, tx = Math.sin(this.t * 71) * te, ty = Math.cos(this.t * 83) * te; this.cx = c.x.x; this.cy = c.y.x;
    const alto = Math.min(this.rect.h, h * 0.8), sy = entre(c.y.x, this.rect.y + Math.max(alto * 0.4, 0.42 * c.ppu.x), zp);
    k.aspect = w / h; k.fov = (Math.atan(h / (2 * DIST * c.ppu.x)) * 360) / Math.PI; k.setViewOffset(w, h, w / 2 - c.x.x - tx, h / 2 - sy - ty, w, h); k.updateMatrixWorld();
  }
  /** El pergamino sale del sector premiado, se desenrolla ante la cámara y vuela hasta su sitio en el panel */
  llevarPapel(dt) {
    const p = this.papel, g = this.pergamino.g; g.visible = !!p; if (!p) return; p.t += dt; if (p.vuela) p.vuela += dt;
    const { w, h, camara: k } = this, sale = suave(tramo(p.t, 0.12, 0.62)), abre = 1 - (1 - tramo(p.t, 0.3, 0.75)) ** 3, va = p.vuela ? suave(tramo(p.vuela, 0, 0.36)) : 0; if (p.vuela > 0.46) { this.papel = null; g.visible = false; return; }
    const a = (this.va ||= new Vector3()).set(0, 0.55, 0.06).project(k), x0 = ((a.x + 1) / 2) * w, y0 = ((1 - a.y) / 2) * h, an1 = Math.min(w * 0.8, this.c.ppu.x * 2.1), x1 = this.c.x.x, y1 = this.rect.y + Math.min(this.rect.h * 0.52, this.c.ppu.x * 1.5), d = p.destino || (p.vuela ? (p.destino = this.destinoPapel?.()) : null) || { x: x1, y: y1, w: an1 * 0.8 };
    const x = entre(entre(x0, x1, sale), d.x, va), y = entre(entre(y0, y1, sale), d.y, va) - Math.sin(Math.PI * va) * 30, an = entre(entre(this.c.ppu.x * 0.5, an1, sale), d.w, va), D = 2.4;
    const q = this.vb ||= new Vector3(); q.set((x / w) * 2 - 1, 1 - (y / h) * 2, 0.5).unproject(k).sub(k.position).normalize(); const frente = this.vc ||= new Vector3(); k.getWorldDirection(frente);
    g.position.copy(k.position).addScaledVector(q, D / q.dot(frente)); const porPx = (2 * D * Math.tan((k.fov * Math.PI) / 360)) / h; g.scale.setScalar((an * porPx) / 2.1);
    g.quaternion.copy(k.quaternion); g.rotateZ((1 - sale) * -1.57); g.rotateY((1 - sale) * 2.6 + Math.sin(p.t * 2.4) * 0.05); g.rotateX(Math.sin(p.t * 1.9) * 0.05); this.pergamino.abrir(abre);
  }
  cerrar() {
    this.muerta = true; cancelAnimationFrame(this.raf); document.removeEventListener("visibilitychange", this.alVer); this.lienzo.removeEventListener("webglcontextlost", this.alPerder);
    this.rueda?.fuera?.(); this.soltarRecursos();
  }
  soltarRecursos() {
    const ya = new Set(), fuera = (x) => { if (x && !ya.has(x)) { ya.add(x); x.dispose?.(); } };
    this.escena.traverse((o) => { fuera(o.geometry); for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture) fuera(m[k]); fuera(m); } if (o.isLight || o.isInstancedMesh) o.dispose?.(); });
    this.fondo.soltar(); this.revelado.soltar(); this.rt.dispose(); this.renderer.dispose(); soltarContexto(this.renderer);
  }
}
