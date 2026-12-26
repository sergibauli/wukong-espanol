// v40 · Ahorcado · «La noche de los faroles» en 3D: un canal de verdad por el que el Rey Mono navega en su barca de puerta en puerta.
// Un acierto deja un loto encendido en el agua; un fallo trae una ráfaga, y un farol se suelta y cae al canal; con la palabra resuelta
// todo se reenciende y sube un farol con ella; la siguiente palabra es la siguiente puerta. Hay una sola escena para antesala y partida.
import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, Color, DirectionalLight, FogExp2, Group, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, SphereGeometry, SRGBColorSpace, Sprite, SpriteMaterial, Vector3, WebGLRenderer,
} from "three";
import { prepararEscena, soltarContexto } from "../../../lib/compilar3d.js";
import { limpiar, muelle, suave, tramo } from "../../../components/tres/motor.js";
import crearPuerta, { piedra } from "../../../components/juegos/tres/ahorcado.js";
import { reyMono } from "../viaje/mono.js";
import { Brillo } from "../viaje/brillo.js";
import { Agua, Cielo } from "./agua.js";
import { TRAMO, ciudadU, crearBarca, crearCiudad, crearPagoda, matHaz } from "./ciudad.js";
import { Chispas, Farolillos, Lotos, Petalos, cohete, farolConPalabra } from "./luces.js";
import { sonar } from "./sonidos.js";

const ESC = 2, BAJA = -0.25, COL = [-2.02, -0.67, 0.67, 2.02], BARCA = 5.6; // escala de la puerta, lo que se hunde y dónde espera la barca
const mix = (a, b, t) => a + (b - a) * t, campana = (t) => Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
const V = new Vector3(), C = new Color(), DER = new Vector3(), ARR = new Vector3(), ADE = new Vector3();

function entorno(r) {
  const s = new Scene(), p = new PMREMGenerator(r), sala = new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ side: BackSide })); sala.material.color.setRGB(0.05, 0.035, 0.09); s.add(sala);
  for (const [w, h, x, y, z, a, b, c] of [[9, 5, -6, 10, 7, 7, 5, 3.6], [2, 12, -13, 2, 5, 4, 2.4, 1.6], [2, 12, 13, 3, 4, 2, 2.4, 4.4], [18, 4, 0, 11, -8, 2, 2.2, 4], [16, 6, 0, -8, 8, 1.3, 0.45, 0.2]]) { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ side: 2 })); m.material.color.setRGB(a, b, c); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const rt = p.fromScene(s, 0.02, 0.1, 60); limpiar(s); p.dispose(); return rt;
}

export class Noche3D {
  static async crear(quieto) { const n = new Noche3D(quieto); try { await n.construir(); } catch (e) { n.cerrar(); throw e; } return n; }
  constructor(quieto) {
    const ligero = window.matchMedia("(max-width: 1023px), (max-height: 520px)").matches;
    Object.assign(this, { quieto, ligero, t: 0, k: 0, z: 0, viaje: null, estado: "jugando", encendidos: 6, gloria: 0, sonido: () => false, vis: { luz: 1, gloria: 0, pena: 0 }, viento: 0, rafaga: 0, ola: null, palabras: [], gala: null, golpe: 0, ahorro: 0, cuadros: 0, px: 0, py: 0, mx: 0, my: 0, salto: 0, listo: false });
    this.zoom = { x: 0, v: 0 }; this.alza = { x: 0, v: 0 }; this.hop = { x: 0, v: 0 }; this.balanceo = { x: 0, v: 0 }; this.v = null; // v: encuadre que se ve
    const r = (this.renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }));
    r.debug.checkShaderErrors = Boolean(import.meta.env.DEV); r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.setClearColor("#0a0618", 1);
    this.lienzo = r.domElement; this.dpr = Math.min(devicePixelRatio || 1, ligero ? 1.5 : 1.75);
    this.alPerder = (e) => { e.preventDefault(); this.perdido = true; }; this.alVolver = () => { this.perdido = false; this.rtE?.dispose(); this.rtE = entorno(r); this.escena.environment = this.rtE.texture; this.pedir(); };
    this.alVer = () => { this.antes = 0; this.pedir(); }; this.alMover = (e) => { if (e.pointerType !== "mouse") return; this.mx = (e.clientX / innerWidth) * 2 - 1; this.my = (e.clientY / innerHeight) * 2 - 1; };
    this.lienzo.addEventListener("webglcontextlost", this.alPerder); this.lienzo.addEventListener("webglcontextrestored", this.alVolver); document.addEventListener("visibilitychange", this.alVer); if (!quieto) window.addEventListener("pointermove", this.alMover, { passive: true });
  }
  async construir() {
    const e = (this.escena = new Scene()), r = this.renderer, respiro = () => new Promise((s) => setTimeout(s, 0)); this.camara = new PerspectiveCamera(40, 1, 0.4, 320);
    this.rtE = entorno(r); e.environment = this.rtE.texture; e.environmentIntensity = 0.8; e.fog = new FogExp2("#2a1236", 0.0155);
    this.luna = new DirectionalLight("#93a6ff", 1.5); this.luna.position.set(-9, 12, -16); this.frente = new DirectionalLight("#ffcfa0", 1); this.frente.position.set(-5, 7, 15); this.ambiente = new HemisphereLight("#6a58b8", "#33121c", 1.15);
    this.lumbre = new PointLight("#ff9140", 0, 17, 1.35); this.velaBarca = new PointLight("#ffa050", 14, 9, 1.5);
    e.add(this.luna, this.luna.target, this.frente, this.frente.target, this.ambiente, this.lumbre, this.velaBarca);
    this.cielo = new Cielo(); this.agua = new Agua(512); e.add(this.cielo.malla, this.agua.malla);
    // en equipos justos el reflejo se rehace uno de cada `cada` fotogramas
    const refleja = this.agua.malla.onBeforeRender; this.cada = 1; this.agua.malla.onBeforeRender = (...a) => { if (this.cuadros % this.cada === 0) refleja.apply(this.agua.malla, a); };
    await respiro();
    this.u = ciudadU(); this.ciudad = crearCiudad(this.u, this.ligero); this.pagoda = crearPagoda(this.u); e.add(this.ciudad.grupo, this.pagoda);
    await respiro();
    const mP = piedra(128); this.puertas = [];
    for (let i = 0; i < 2; i++) {
      const g = new Group(), vista = { quieto: this.quieto, px: this.ligero ? 400 : 900, repintar() {}, alCaer: (c) => this.alAgua(g, c) }, pieza = await crearPuerta(vista, { modo: "juego", encendidos: 6, agua: (0 - BAJA) / ESC });
      pieza.grupo.scale.setScalar(ESC); pieza.grupo.position.y = BAJA; g.add(pieza.grupo); pieza.grupo.traverse((o) => { o.castShadow = o.receiveShadow = false; });
      for (const x of COL) { const b = new Mesh(new BoxGeometry(1.02, 1.1, 1.02).translate(x * ESC, -0.16, 0), mP), c = new Mesh(new BoxGeometry(0.78, 0.16, 0.78).translate(x * ESC, 0.42, 0), mP); g.add(b, c); }
      g.position.z = -i * TRAMO; e.add(g); this.puertas.push({ g, pieza }); pieza.actualizar({ modo: "juego", encendidos: 6 }, true); await respiro();
    }
    const b = crearBarca(); this.barca = new Group(); this.casco = b.g; this.farolBarca = b.farol; this.barca.add(b.g); e.add(this.barca);
    const llega = new Promise((s) => { this.mono = reyMono(import.meta.env.BASE_URL, () => { if (!this.mono.g.parent) this.barca.add(this.mono.g); this.pedir(); s(); }); }); this.mono.g.scale.setScalar(1.3); // sube a la barca cuando llega su dibujo
    // la puerta que espera a lo lejos no se refleja: es la mitad del trabajo del reflejo
    this.camara.layers.enable(1); this.agua.malla.getReflectionCamera(this.camara).layers.set(0); this.capas();
    const h = matHaz(); this.tHaz = h.map; h.dispose();
    this.haz = [0, 1].map((i) => { const s = new Sprite(new SpriteMaterial({ map: this.tHaz, color: i ? "#ff8a3a" : "#ffb35c", blending: 2, transparent: true, depthWrite: false, fog: false, opacity: 0 })); e.add(s); return s; });
    this.chispas = new Chispas(this.ligero ? 420 : 720); this.petalos = new Petalos(this.ligero ? 60 : 120); this.farolillos = new Farolillos(this.ligero ? 60 : 110); this.lotos = new Lotos(16);
    e.add(this.chispas.malla, this.farolillos.malla, this.lotos.grupo); if (!this.quieto) e.add(this.petalos.malla);
    if (!this.quieto) this.brillo = new Brillo({ renderer: r }); if (this.brillo) { this.brillo.fuerza = 0.62; this.brillo.umbral = 0.8; }
    await Promise.race([llega, new Promise((s) => setTimeout(s, 2500))]);
    this.agua.medir(8, 8); await prepararEscena(r, e, this.camara); if (!this.muerta) await prepararEscena(r, e, this.camara, { destino: this.agua.malla.getRenderTarget() });
  }

  // ---- Tamaño y encuadre ----
  /** `caja`: donde va el lienzo. `hueco()`: rectángulo libre (px de la caja) en el que deben caber la puerta y la barca. */
  montar(caja, hueco) {
    this.caja = caja; this.hueco = hueco; caja.append(this.lienzo); this.ro?.disconnect(); this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(caja); this.medir(); this.listo = true; this.antes = 0; this.pedir();
  }
  desmontar() { this.ro?.disconnect(); this.lienzo.remove(); this.caja = null; cancelAnimationFrame(this.raf); this.raf = 0; }
  medir() {
    const w = this.caja?.clientWidth, h = this.caja?.clientHeight; if (!w || !h) return;
    const q = this.hueco?.() || { x: 0, y: 0, w, h }; this.W = w; this.H = h;
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); const k = [0.6, 0.6, 0.42, 0.32][this.ahorro] * (this.ligero ? 0.85 : 1); this.agua.medir(w * this.dpr * k, h * this.dpr * k);
    const alto = h > w, fov = alto ? 56 : h < 520 ? 44 : 40; this.e = Math.max(0.3, Math.min(0.95, 0.3 + (1.25 - q.w / Math.max(1, q.h)) * 0.75)); for (const p of this.puertas) p.pieza.alzar(this.e);
    const puntos = []; const top = (2.98 + this.e) * ESC + BAJA; for (const s of [-1, 1]) puntos.push([s * 4.85, 0, 1], [s * 4.7, (2.1 + this.e) * ESC, 0.6], [s * 1.9, top - 0.4, 0], [s * 1.35, -0.15, BARCA + 2.2]); puntos.push([0, top, 0]);
    const cam = new PerspectiveCamera(fov, w / h, 0.4, 320), caja = (d) => { this.sitio(cam, d, 0, 0, 0); let a = 9, b = -9, c = 9, f = -9; for (const p of puntos) { V.set(...p).project(cam); a = Math.min(a, V.x); b = Math.max(b, V.x); c = Math.min(c, V.y); f = Math.max(f, V.y); } return [(a + 1) * w / 2, (b + 1) * w / 2, (1 - f) * h / 2, (1 - c) * h / 2]; };
    let lo = 9, hi = 46; for (let i = 0; i < 22; i++) { const d = (lo + hi) / 2, c = caja(d); if (c[1] - c[0] > q.w * 0.98 || c[3] - c[2] > q.h * 0.98) lo = d; else hi = d; }
    const c = caja(hi); this.meta = { d: hi, fov, x: (c[0] + c[1]) / 2 - (q.x + q.w / 2), y: (c[2] + c[3]) / 2 - (q.y + q.h / 2) }; if (!this.v || this.quieto) this.v = { ...this.meta };
    this.pedir(); if (this.quieto && !this.raf) this.raf = requestAnimationFrame((t) => this.paso(t));
  }
  /** Coloca una cámara a distancia `d` de la puerta que está en z. */
  sitio(cam, d, z, giro, baja) { const y = mix(2.9 + d * 0.075, 1.75, baja); cam.position.set(Math.sin(giro) * d, y, z + Math.cos(giro) * d); cam.lookAt(0, mix(2.75, 2.35, baja), z); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); }

  // ---- Lo que pasa en la partida ----
  puerta(k = this.k) { return this.puertas[k % 2]; }
  poner({ encendidos, estado, gloria, viaje, pose }) {
    if (pose) this.mono.pose(pose); if (gloria != null) this.gloria = gloria;
    if (viaje != null && viaje !== this.nViaje) { if (this.nViaje != null) this.viajar(); this.nViaje = viaje; }
    const antes = this.estado; if (estado) this.estado = estado; if (encendidos != null) this.encendidos = encendidos;
    const p = this.puerta().pieza, on = this.estado === "bien" ? 6 : this.encendidos; p.actualizar({ modo: "juego", encendidos: on, derrota: this.estado === "mal" });
    if (antes === "mal" && this.estado === "jugando" && !this.quieto) { this.ola = { r: 0, f: 0.5 }; this.oir("prender"); }
    if (this.quieto) { this.asentar(); this.pedir(); }
  }
  oir(n, ...a) { if (this.sonido() && !this.quieto) sonar[n](...a); }
  asentar() { Object.assign(this.vis, { luz: this.luzMeta(), gloria: this.gloria, pena: this.estado === "mal" ? 1 : 0 }); }
  luzMeta() { return this.estado === "bien" ? 1 : this.estado === "mal" ? 0 : this.encendidos / 6; }
  /** Letra acertada: `n` lotos caen al agua alrededor de la barca */
  acierto(n) {
    if (this.quieto) return; const b = this.barca.position;
    for (let i = 0; i < Math.min(4, n); i++) setTimeout(() => { if (this.muerta) return; const l = Math.random() < 0.5 ? -1 : 1, x = b.x + l * (1.7 + Math.random() * 1.9), z = b.z - 1.6 + Math.random() * 3.2; this.lotos.poner(x, z); this.agua.anillo(x, z, 0.5); this.chispas.estallar(x, 0.5, z, 14, { fuerza: 1.4, s: 0.07, d: 0.9, g: 1.2, sube: 0.9 }); this.oir("loto", this.nLoto = (this.nLoto || 0) + 1); }, 190 + i * 120);
    this.hop.v += 4.2; this.puerta().pieza.pulso(0.5); this.zoom.v += 0.22; this.ola = { r: 0, f: 0.22 };
  }
  /** Letra que no está: ráfaga, sacudida y un farol menos (lo suelta la puerta) */
  fallo() { if (this.quieto) return; this.rafaga = 1; this.golpe = 1; this.balanceo.v += 1.5; this.puerta().pieza.soplar(1.1); this.oir("viento"); }
  alAgua(g, { i, x, z }) { const X = x * ESC, Z = z * ESC + g.position.z; this.agua.anillo(X, Z, 1.5); setTimeout(() => !this.muerta && this.agua.anillo(X, Z, 0.7), 260); this.chispas.salpicar(X, Z, 1); this.balanceo.v += (i % 2 ? 1 : -1) * 0.5; this.oir("agua"); }
  ganar(palabra) {
    if (this.quieto) return; const b = this.barca.position; this.ola = { r: 0, f: 1 }; this.hop.v += 8; this.zoom.v += 0.9; this.puerta().pieza.pulso(1.3); this.puerta().pieza.soplar(-0.8); this.agua.anillo(b.x, b.z, 1.2); this.oir("prender");
    for (const x of COL) this.chispas.estallar(x * ESC, 0.7, this.puerta().g.position.z + 0.7, 26, { fuerza: 1.4, sube: 6.2, plano: 0.5, s: 0.1, d: 1.4, g: 5 });
    this.chispas.estallar(0, 5.4, this.puerta().g.position.z + 0.6, 60, { fuerza: 5, s: 0.13, d: 1.5, g: 2.4, en: 0.15 });
    for (let i = 0; i < 3; i++) { cohete(this.chispas, [-9, 10, 1][i], this.puerta().g.position.z - 24 - i * 5, 12 + i * 2.5, [["#ff5a4a", "#ffb070"], ["#ffd76a", "#fff3c0"], ["#58d6a4", "#c8ffe4"]][i], 0.5 + i * 0.42); this.oir("cohete", 0.5 + i * 0.42); } this.fuegos = [{ en: this.t + 0.92, c: "#ff6a50" }, { en: this.t + 1.34, c: "#ffd070" }, { en: this.t + 1.76, c: "#50d0a0" }];
    this.lotos.partir(); const g = farolConPalabra(palabra); g.visible = false; this.escena.add(g); this.palabras.push({ g, t: 0, desde: b.clone().add(V.set(0, 2.4, 0.3)), k: this.k, x: 0 });
  }
  /** La barca cruza la puerta y sigue hasta la siguiente */
  viajar() {
    this.k++; this.capas(); for (const p of this.palabras) if (p.t < 2.9) p.t = 2.9;
    if (this.quieto) { this.z = -this.k * TRAMO; this.trasViaje(); this.colocarBarca(0); return; }
    this.viaje = { t: 0, z0: this.z, dejada: this.puerta(this.k + 1).pieza, hecho: false }; this.agua.anillo(this.barca.position.x, this.barca.position.z, 1); this.oir("travesia");
  }
  capas() { this.puertas.forEach((p, i) => p.g.traverse((o) => o.layers.set(i === this.k % 2 ? 0 : 1))); }
  trasViaje() { const otra = this.puerta(this.k + 1); otra.g.position.z = -(this.k + 1) * TRAMO; otra.pieza.recoger(0); otra.pieza.reponer(); this.ciudad.situar(this.k); }
  /** Final de la ronda: la cámara mira al cielo y suben juntas todas las palabras acertadas */
  soltarTodas(palabras) {
    if (this.quieto || !this.W) return; for (const p of this.palabras) p.t = Math.max(p.t, 2.9); const n = palabras.length, cols = this.W > this.H ? Math.min(4, n) : Math.min(2, n), filas = Math.ceil(n / cols);
    this.gala = { t: 0, n, cols, filas, f: palabras.map((p, i) => { const g = farolConPalabra(p); g.visible = false; this.escena.add(g); return { g, i }; }) };
    for (let i = 0; i < 5; i++) { cohete(this.chispas, (i % 2 ? 1 : -1) * (6 + i * 3), this.z - 26, 15 + ((i * 5) % 9), [["#ff5a4a", "#ffb070"], ["#ffd76a", "#fff3c0"], ["#58d6a4", "#c8ffe4"], ["#c08aff", "#ffd0ff"]][i % 4], 0.5 + i * 0.55); this.oir("cohete", 0.5 + i * 0.55); }
  }
  acabarGala() { if (!this.gala) return; for (const f of this.gala.f) { this.escena.remove(f.g); f.g.userData.soltar(); } this.gala = null; }

  // ---- Bucle ----
  pedir() { if (!this.raf && !this.muerta && this.caja && !this.manual) this.raf = requestAnimationFrame((t) => this.paso(t)); }
  paso(t) {
    this.raf = 0; if (this.muerta || this.perdido || document.hidden || !this.W) return;
    const crudo = this.antes ? (t - this.antes) / 1000 : 0.016; this.antes = t; this.fotograma(this.quieto ? 0 : Math.min(0.1, crudo)); if (!this.quieto) { this.medirRitmo(crudo); this.pedir(); }
  }
  /** Si el equipo no llega a unos 28 fotogramas por segundo se rebaja por escalones: resplandor, nitidez y reflejos */
  medirRitmo(dt) {
    if (this.sinAhorro || this.t < 3 || dt > 0.6) return; this.ritmo = (this.ritmo ?? 0.016) * 0.96 + dt * 0.04; if (this.ritmo < 0.036 || this.ahorro > 2) return;
    this.ritmo = 0.016; this.ahorro++; if (this.ahorro === 1) { this.brillo?.soltar(); this.brillo = null; this.cada = 2; } else if (this.ahorro === 2) this.dpr = Math.min(this.dpr, 1); else { this.cada = 4; this.dpr = Math.min(this.dpr, 0.8); } this.medir();
  }
  colocarBarca(dt) {
    const vj = this.viaje, q = vj ? suave(tramo(vj.t, 0, 2.25)) : 1, z = vj ? mix(vj.z0, -this.k * TRAMO, q) : -this.k * TRAMO, b = this.barca, m = vj ? campana(tramo(vj.t, 0, 2.3)) : 0, h = this.hop.x;
    const antes = b.position.z; b.position.set(Math.sin(this.t * 0.45) * 0.14 * (1 - m), 0.02 + Math.sin(this.t * 1.25) * 0.035, z + BARCA); this.casco.rotation.set(Math.sin(this.t * 0.9) * 0.012 - m * 0.05, mix(0.42 + Math.sin(this.t * 0.3) * 0.04, 0, Math.min(1, m * 2.5)), Math.sin(this.t * 1.1) * 0.022 + this.balanceo.x * 0.09);
    this.mono.g.position.set(-0.05, 0.31 + Math.max(0, h) * 0.55, 0.55); this.mono.g.rotation.y = Math.atan2(this.camara.position.x - b.position.x, this.camara.position.z - b.position.z); this.mono.g.rotation.z = this.balanceo.x * 0.05; if (dt) this.mono.mover(dt, { vy: this.hop.v * 0.8, alegre: this.estado === "bien" || this.gala ? 1 : 0, marcha: 0 });
    // estela
    if (vj && dt && Math.abs(b.position.z - antes) > 0.02 && (this.estela = (this.estela || 0) + Math.abs(b.position.z - antes)) > 2.6) { this.estela = 0; this.agua.anillo(b.position.x, b.position.z - 1.5, 0.75); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) this.chispas.echar({ x: s * 0.9, y: 0.1, z: b.position.z - 2, vx: s * (1 + Math.random()), vy: 1.4 + Math.random(), vz: 1, g: 8, r: 0.2, s: 0.07, d: 0.6, c: "#a8b6f0" }); }
    this.farolBarca.getWorldPosition(this.velaBarca.position); this.velaBarca.position.y -= 0.3; this.velaBarca.position.z += 0.5; this.velaBarca.intensity = 13 * (1 + 0.08 * Math.sin(this.t * 7));
    this.haz[1].position.copy(this.velaBarca.position); this.haz[1].position.z -= 0.4; this.haz[1].scale.setScalar(2.3); this.haz[1].material.opacity = 0.5;
  }
  fotograma(dt) {
    this.cuadros++; this.t += dt; const { v, vis, meta } = this, ac = (k) => 1 - Math.exp(-dt * k);
    // metas
    vis.luz += (this.luzMeta() - vis.luz) * ac(2.6); vis.gloria += (this.gloria - vis.gloria) * ac(1.5); vis.pena += ((this.estado === "mal" ? 1 : 0) - vis.pena) * ac(1.8);
    this.rafaga *= Math.exp(-dt * 1.3); this.viento += dt * (0.15 + this.rafaga * 7); this.golpe *= Math.exp(-dt * 5);
    if (dt) { muelle(this.zoom, this.estado === "bien" ? 0.13 : this.estado === "mal" ? 0.2 : 0, dt, 22, 7); this.zoom.x = Math.min(0.22, this.zoom.x); muelle(this.alza, this.gala ? 0.5 : this.estado === "bien" && !this.viaje ? 0.035 : 0, dt, 9, 6); muelle(this.balanceo, 0, dt, 26, 2.6); this.hop.v += (-60 * this.hop.x - 7.5 * this.hop.v) * Math.min(dt, 0.03); this.hop.x = Math.min(1.1, this.hop.x + this.hop.v * Math.min(dt, 0.03)); }
    // ola dorada por la ciudad
    const gz = -this.k * TRAMO; if (this.ola) { this.ola.r += dt * 26; const f = this.ola.f * Math.max(0, 1 - this.ola.r / 75); this.u.uOla.value.set(gz, this.ola.r, f); if (f <= 0) this.ola = null; } else this.u.uOla.value.set(0, -99, 0);
    // viaje
    let baja = 0; if (this.viaje) { const j = this.viaje; j.t += dt; const q = suave(tramo(j.t, 0.12, 2.6)); this.z = mix(j.z0, gz, q); baja = campana(tramo(j.t, 0, 2.5)) ** 0.6; j.dejada.recoger(suave(tramo(j.t, 0, 0.3))); if (j.t > 1.3 && !j.hecho) { j.hecho = true; this.ciudad.situar(this.k); } if (j.t >= 2.6) { this.viaje = null; this.trasViaje(); } } else this.z = gz;
    this.colocarBarca(dt); for (const p of this.puertas) if (dt) p.pieza.paso(dt); if (dt) { this.chispas.paso(dt); this.lotos.paso(dt, this.t); this.agua.paso(dt, this.t); }
    // cámara
    const cam = this.camara; if (this.gala) this.gala.t += dt; const lleno = this.gala ? suave(tramo(this.gala.t, 0, 1.2)) : 0; for (const k of ["d", "fov", "x", "y"]) v[k] += (meta[k] - v[k]) * (dt ? ac(3) : 0);
    this.px += (this.mx - this.px) * ac(2.5); this.py += (this.my - this.py) * ac(2.5); cam.fov = v.fov; cam.aspect = this.W / this.H;
    const giro = (this.quieto ? 0.05 : Math.sin(this.t * 0.17) * 0.055 + this.px * 0.05) * (1 - baja), sac = this.golpe * 0.13; this.sitio(cam, v.d * (1 - this.zoom.x * 0.9), this.z, giro, baja); cam.position.x += Math.sin(this.t * 61) * sac; cam.position.y += Math.sin(this.t * 47) * sac * 0.7 - this.py * 0.25; cam.rotateX(this.alza.x); cam.rotateZ(this.balanceo.x * 0.008);
    cam.setViewOffset(this.W, this.H, v.x * (1 - lleno), v.y * (1 - lleno), this.W, this.H); cam.updateMatrixWorld();
    // luces y ambiente
    const luz = vis.luz, fiesta = Math.min(1, (this.estado === "bien" ? 0.5 : 0) + lleno), az = this.puerta().g.position.z; this.lumbre.position.set(0, 3.3 + this.e, (this.viaje ? this.z : az) + 1.9); this.lumbre.intensity = 44 * luz * (1 + 0.5 * fiesta); this.haz[0].position.set(0, 3.4 + this.e, az + 0.2); this.haz[0].scale.set(15, 9, 1); this.haz[0].material.opacity = 0.13 * luz + 0.1 * fiesta;
    this.frente.position.set(-5, 7, this.z + 15); this.frente.target.position.set(0, 2, this.z); this.luna.position.set(-9, 12, this.z - 16); this.luna.target.position.set(0, 2, this.z); this.frente.intensity = mix(0.3, 1.05, luz); this.frente.color.setRGB(mix(0.45, 1, luz), mix(0.55, 0.78, luz), mix(1, 0.56, luz)); this.luna.intensity = mix(2.6, 1.5, luz); this.ambiente.intensity = mix(0.85, 1.15, luz); this.escena.environmentIntensity = mix(0.36, 0.8, luz);
    C.setRGB(mix(0.012, 0.058, luz), mix(0.02, 0.018, luz), mix(0.052, 0.062, luz)); this.escena.fog.color.copy(C); this.escena.fog.density = mix(0.021, 0.0145, luz) + vis.pena * 0.005; this.agua.u.uNiebla.value.copy(C); this.agua.u.uDensidad.value = this.escena.fog.density; this.agua.u.uLuz.value = luz; this.agua.u.uViento.value = this.rafaga; this.agua.malla.position.set(0, 0, this.z - 60);
    this.u.uT.value = this.t; this.u.uCiudad.value = mix(0.12, 0.84, luz) + 0.2 * vis.gloria * luz; this.mono.luz(mix(0.66, 1, luz));
    this.cielo.malla.position.copy(cam.position).setY(0); this.cielo.u.uT.value = this.t; this.cielo.u.uLuz.value = luz; this.cielo.u.uFiesta.value = fiesta; const fg = this.cielo.u.uFogonazo.value.multiplyScalar(Math.exp(-dt * 5)); if (this.fuegos?.length && this.fuegos[0].en < this.t) fg.set(this.fuegos.shift().c).multiplyScalar(0.16);
    this.pagoda.scale.setScalar(1.35); this.pagoda.position.set(7, 0, this.z - mix(92, 66, vis.gloria)); const px = this.H * this.dpr * 0.5; this.chispas.u.uAlto.value = px; Object.assign(this.petalos.u.uT, { value: this.t }); this.petalos.u.uViento.value = this.viento; this.petalos.u.uCam.value.copy(cam.position); this.petalos.u.uAlto.value = px; this.petalos.u.uLuz.value = luz;
    this.farolillos.u.uT.value = this.t; this.farolillos.u.uZ.value = this.z; this.farolillos.u.uCuantos.value = Math.min(1, 0.1 + 0.75 * vis.gloria + 0.12 * fiesta + lleno); this.farolillos.u.uViento.value = this.rafaga;
    this.moverPalabras(dt); if (this.gala) this.moverGala();
    this.renderer.render(this.escena, cam); this.brillo?.pintar(); this.lienzo.classList.add("esta-lista");
  }
  ejes() { this.camara.matrixWorld.extractBasis(DER, ARR, ADE); ADE.negate(); }
  moverPalabras(dt) {
    if (!this.palabras.length) return; this.ejes(); const alto = this.H > this.W;
    this.palabras = this.palabras.filter((p) => {
      p.t += dt; const { g, t } = p; if (t < 0.45) return true; g.visible = true;
      const a = suave(tramo(t, 0.45, 1.35)), s = Math.max(0, t - 2.9), d = 7.2, tan = Math.tan((this.camara.fov * Math.PI) / 360), hueco = this.hueco?.(), wr = hueco ? hueco.w / this.H : 1, e = Math.min(1, wr * tan * d * 0.5, ((hueco?.h || this.H) / this.H) * tan * d * 0.5);
      // delante de la cámara el tiempo justo para leerla; luego, al cielo
      V.copy(this.camara.position).addScaledVector(ADE, d).addScaledVector(ARR, -0.25 * e + this.desvio(1) * tan * d * 2).addScaledVector(DER, this.desvio(0) * tan * d * 2);
      if (s <= 0) { p.at = (p.at || new Vector3()).copy(p.desde).lerp(V, a); g.position.copy(p.at); g.scale.setScalar(mix(0.25, 1, a) * e); g.quaternion.copy(this.camara.quaternion); g.rotateY(Math.sin(this.t * 1.1) * 0.13 * a + (1 - a) * 5); g.rotateZ(Math.sin(this.t * 0.8) * 0.04); return true; }
      if (!p.at) p.at = p.desde.clone(); const vz = this.viaje ? (p.zc ?? this.z) - this.z : 0; p.zc = this.z; p.at.y += dt * (this.viaje ? 3.5 + s * 16 : 0.8 + s * 3); p.at.z -= vz + dt * (3 + s * 5); p.at.x += dt * 0.7; g.position.copy(p.at); g.scale.setScalar(e); g.rotation.y += dt * 0.25;
      if (s < 4.5) return true; this.escena.remove(g); g.userData.soltar(); return false;
    });
  }
  /** Lo que se aparta del centro del hueco el centro óptico (fracción del alto) */
  desvio(eje) { const q = this.hueco?.(); if (!q) return 0; return eje ? (this.H / 2 - (q.y + q.h / 2) - this.v.y) / this.H : (q.x + q.w / 2 - this.W / 2 + this.v.x) / this.H; }
  moverGala() {
    const { t, cols, filas, f, n } = this.gala, d = 4.6, tan = Math.tan((this.camara.fov * Math.PI) / 360), H = 2 * tan * d, W = H * (this.W / this.H), e = Math.min((W * 0.9) / cols / 2.15, (H * 0.76) / filas / 2.35, H * 0.2); this.ejes();
    f.forEach(({ g, i }) => {
      const c = i % cols, r = (i / cols) | 0, enFila = r === filas - 1 ? n - r * cols : cols, u = tramo(t, 0.25 + i * 0.13, 2 + i * 0.13), s = 1 - (1 - u) ** 3; g.visible = u > 0;
      const x = (c - (enFila - 1) / 2) * Math.min((W * 0.94) / cols, e * 2.7), y = ((filas - 1) / 2 - r) * Math.min((H * 0.8) / filas, e * 2.9) - e - H * 0.045 + t * H * 0.006;
      g.position.copy(this.camara.position).addScaledVector(ADE, d).addScaledVector(DER, x + Math.sin(this.t * 0.8 + i) * 0.04).addScaledVector(ARR, mix(-H * 0.95, y, s) + Math.sin(this.t * 1.1 + i * 2) * 0.03); g.scale.setScalar(e); g.quaternion.copy(this.camara.quaternion); g.rotateY(-Math.atan2(x, d) + Math.sin(this.t * 0.9 + i * 1.7) * 0.09 + (1 - s) ** 2 * 1.6); g.rotateZ(Math.sin(this.t * 0.7 + i) * 0.05);
    });
  }
  cerrar() {
    if (this.muerta) return; this.muerta = true; this.desmontar(); document.removeEventListener("visibilitychange", this.alVer); window.removeEventListener("pointermove", this.alMover); this.lienzo.removeEventListener("webglcontextlost", this.alPerder); this.lienzo.removeEventListener("webglcontextrestored", this.alVolver);
    this.acabarGala(); for (const p of this.palabras) p.g.userData.soltar(); this.mono?.soltar(); this.brillo?.soltar(); this.agua?.soltar(); this.tHaz?.dispose(); this.rtE?.dispose(); if (this.escena) limpiar(this.escena); this.renderer.dispose(); soltarContexto(this.renderer);
  }
}

// Una sola noche viva: la antesala y la partida comparten escena, así que al pulsar «Jugar» la cámara sigue donde estaba.
let viva = null, usos = 0, fin = 0;
export function tomarNoche(quieto) { clearTimeout(fin); usos++; viva ||= Noche3D.crear(quieto).then((n) => { if (import.meta.env.DEV) window.__noche = n; return n; }); const esta = viva; esta.catch(() => { if (viva === esta) viva = null; }); return esta; }
export function soltarNoche() { if (--usos > 0) return; fin = setTimeout(() => { const v = viva; viva = null; v?.then((n) => n.cerrar(), () => {}); }, 1500); }
