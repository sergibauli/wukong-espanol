// v34 · Viaje del Rey Mono · la escena viva: cámara que acompaña a la ficha, saltos, dado sobre la nube, pergaminos
// con las palabras acertadas y el remolino del demonio que hace retroceder. La partida (reglas y turnos) está en ViajePartida.jsx.
import { CINE, empuje, encuadre } from "./cine.js";
import { Objetos } from "./objetos.js";
import {
  Color, DirectionalLight, Fog,
  AdditiveBlending, BackSide, CanvasTexture, CircleGeometry, CylinderGeometry, DoubleSide, EquirectangularReflectionMapping, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Euler, RingGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Mesa3D } from "../tablero/mesa3d.js";
import { azar, escribir, laca, textura } from "../tablero/materiales.js";
import { META } from "../viajeLogica.js";
import * as hz from "./hechizos.js";
import { CIMA, P, TAU, juntar, levantar, pared, pieza, sitio } from "./montanaForma.js";
import { caminante, reyMono } from "./mono.js";
import * as fx from "./efectos.js";
import * as portal from "./portales.js";
import { Tirada } from "./dado.js";
import { Campo } from "./campo.js";
import { manos } from "./manos.js";
import { Ruedo, cuelga } from "./ruedo.js";
import { encaje } from "./mundos.js";
import { GESTOS, Lote, Vida } from "./vida.js";
import { Barrido } from "./barrido.js";
import { Brillo } from "./brillo.js";
import { Foto } from "./foto.js";
import { MarNubes } from "./isla.js";
import { FondoVivo } from "./fondoVivo.js";
import { Loto } from "./loto.js";

const COLOR = { jade: "#2c9a63", oro: "#e8b13a", laca: "#cf2338", lapis: "#2f62c9", hoja: "#86c232" };
const PAPEL = { jade: [0.45, 1, 0.68], oro: [1, 0.78, 0.3], laca: [1, 0.46, 0.4], lapis: [0.48, 0.7, 1], hoja: [0.75, 1, 0.4] }; // farolillos del camino, por jugador
const BRUMA = ["#d9e6e2", "#c98a94", "#2c2a70"]; // día, tarde y noche: el color del cielo de detrás
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const suave = (t) => t * t * (3 - 2 * t);
const vuelta = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };

function texBlanda(dibujar, w = 128, h = w) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; dibujar(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
const HALO = [[0, 1], [0.15, 0.6], [0.4, 0.18], [1, 0]], AURA = [[0, 0.95], [0.42, 0.8], [0.62, 0.36], [0.82, 0.1], [1, 0]];
const halo = (paradas = HALO) => texBlanda((x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [q, a] of paradas) g.addColorStop(q, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, w, w); });
/** Nube de panza blanda. */
const texNube = () => texBlanda((x, w, h) => {
  const b = [[0.5, 0.5, 0.3], [0.3, 0.6, 0.22], [0.71, 0.6, 0.23], [0.17, 0.7, 0.14], [0.85, 0.7, 0.14], [0.42, 0.68, 0.24], [0.6, 0.7, 0.22]];
  x.beginPath(); x.rect(0, 0, w, h * 0.83); x.clip();
  for (const [a, c, r] of b) { const g = x.createRadialGradient(a * w - r * w * 0.2, c * h - r * w * 0.35, 0, a * w, c * h, r * w * 0.62); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.7, "rgba(238,246,255,.8)"); g.addColorStop(1, "rgba(230,240,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
}, 256, 160);

const LACA = { roja: ["#d5142f", "#a10a22", "#4a020f", "30,0,6"], azul: ["#2f86f0", "#1246ad", "#05184a", "0,6,34"] };
/** Las caras del dado son de cristal, como en los dibujos del dueño: por dentro arde fuego (o se retuerce el hielo), y al girar se ve que está hondo.
 *  La mirada entra en el cubo y se recoge luz en seis pasos. `reloj`: { value: segundos }. */
const cristal = (reloj, frio) => (o) => {
  o.uniforms.reloj = reloj; o.uniforms.frio = { value: frio ? 1 : 0 };
  o.vertexShader = o.vertexShader.replace("void main() {", "varying vec3 vCubo, vMira;\nvoid main() {\n  vCubo = position; vMira = position - (inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz;");
  o.fragmentShader = o.fragmentShader.replace("void main() {", `varying vec3 vCubo, vMira; uniform float reloj, frio;
float azC(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float ruC(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(azC(i), azC(i + e.yxx), f.x), mix(azC(i + e.xyx), azC(i + e.yyx), f.x), f.y), mix(mix(azC(i + e.xxy), azC(i + e.yxy), f.x), mix(azC(i + e.xyy), azC(i + 1.), f.x), f.y), f.z); }
void main() {`).replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
  float gema = 1. - metalnessFactor; diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.42, .3, .3), vec3(.3, .36, .5), frio), gema);`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  { vec3 rumbo = normalize(normalize(vMira) - normalize(vCubo) * .55), q = vCubo * .97, luz = vec3(0.); float queda = 1.;
    for (int i = 0; i < 6; i++) { q += rumbo * .11; vec3 s = q * 3.4 + vec3(0., -reloj * mix(.75, .16, frio), reloj * .13); float w = ruC(s + 3.), n = ruC(s + w * 2.2 + 11.), v = 1. - abs(n * 2. - 1.); v = pow(v, mix(5., 9., frio)); float nube = smoothstep(.52, .8, ruC(q * 2.3 + vec3(1., -reloj * .22, 4.)) * .65 + w * .35), hondo = smoothstep(.75, .1, length(q));
      vec3 c = mix(mix(vec3(.62, .008, .004), vec3(1., .36, .035), v * v), mix(vec3(.004, .06, .55), vec3(.3, .74, 1.), v * v), frio); luz += c * (v * 1.5 * nube + nube * .28 + hondo * .05) * queda; queda *= .74; }
    vec3 gr = vCubo * 24. + vec3(0., -reloj * 1.2, 0.), id = floor(gr); float brasa = step(.985, azC(id)) * smoothstep(.32, .0, length(fract(gr) - .5)) * (.5 + .5 * sin(reloj * 7. + azC(id + 5.) * 40.)); luz += brasa * mix(vec3(1., .7, .25), vec3(.8, .95, 1.), frio) * 1.6; // chispas redondas que suben por dentro
    totalEmissiveRadiance += luz * gema * (.2 + emissive.r * 1.15); }`);
};
const CARAS_DADO = [3, 4, 5, 2, 1, 6]; // orden de los grupos de la caja: +x −x +y −y +z −z
const NORMALES = { 3: [1, 0, 0], 4: [-1, 0, 0], 5: [0, 1, 0], 2: [0, -1, 0], 1: [0, 0, 1], 6: [0, 0, -1] };
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

const cA = new Color(), cB = new Color(), cC = new Color(), cD = new Color();

/** Dónde cae el dado de cada uno en el duelo, en partes de la pantalla: siempre en su mitad de la diagonal, sin pisar las placas con sus nombres. */
/** Lo que mide de lado, en píxeles, el dado del duelo antes de crecer (CRECE) para enseñar lo que ha salido. */
const pxDuelo = (W, H) => (W < H * 0.9 ? lim(Math.min(W * 0.14, H * 0.085), 42, 104) : lim(Math.min(W * 0.058, H * 0.12), 38, 116)), CRECE = 1.6;
/** Dónde cae el dado de `k` (0 fuego, 1 hielo), en partes de la pantalla: en el centro del campo, cada uno en su lado y los dos a la misma distancia de la frontera (campo.js, EJE), sin tocarla ni pisar rocas, luchadores o placas. `e`: su tamaño; `aparte`: solo en el choque, cuánto se aleja del centro. */
const sitioDuelo = (k, W, H, e = CRECE, aparte = 0) => {
  const R = pxDuelo(W, H) * e * (W < H * 0.9 ? 0.64 : 0.9) + 11, l = k ? -1 : 1;
  if (W < H * 0.9) {
    const sitio = (l) => { const x = 0.5 + l * (aparte ? 0.165 + aparte : l < 0 ? 0.18 : 0.135); return [x, 0.5 + 0.28 * (x - 0.5) + (l * R * Math.hypot(1, (0.28 * H) / W)) / H]; }, [x, y] = sitio(l); if (aparte) return [x, y];
    return [x, y + l * lim(0.875 - (Math.min(W * 0.5, 330) * 0.4 + pxDuelo(W, H) * 0.92 + 14) / H - sitio(1)[1], 0, 0.05)]; // hacia atrás, hasta donde deja la placa de quien reta (bottom: 12.5%)
  }
  const y = k ? (H < 520 ? 0.45 : 0.48) : H < 520 ? 0.61 : 0.64; return [0.5 + 0.32 * (y - 0.5) - l * ((R * Math.hypot(1, (0.32 * W) / H)) / W + (aparte || 0.01)), y];
};
export class Montana {
  /** `mono`: rutas de las poses del Rey Mono. `alSeguir(mesa)`: tras cada fotograma (para colocar HTML). */
  constructor(canvas, { alSeguir, alListo, base = "./" } = {}) {
    Object.assign(this, { alSeguir, alListo }); // los cambia escenario.js al pasar de la entrada a la partida
    this.movil = Math.min(innerWidth, innerHeight) < 600;
    const m = this.mesa = new Mesa3D(canvas, { alPintar: () => { this.devolverTalla(); if (this.salto) return; if (this.brillo) this.brillo.pintar(); this.alSeguir?.(this); if (!this.lista) { this.lista = true; this.prepara = setTimeout(() => this.adelantar(), 900); this.alListo?.(); } } });
    m.escena.remove(m.foco); m.foco.dispose();
    m.escena.environmentIntensity = 0.62;
    m.sol.intensity = 2.5; m.sol.color.set("#fff0d2");
    m.sol.shadow.mapSize.setScalar(this.movil ? 1024 : 2048); m.sol.shadow.radius = 3; m.sol.shadow.normalBias = 0.05;
    this.quieto = m.quieto;
    this.base = base;
    this.t = 0;
    this.vivos = new Set(); // efectos: fn(dt) → sigue
    this.fichas = [];
    this.pergaminos = [];
    this.tHalo = halo(); this.tAura = halo(AURA);
    Object.assign(this, levantar(m.mundo, { movil: this.movil, base, alCargar: () => m.pedir() }));
    this.objetos = new Objetos(m.mundo, this.puestos, { base, movil: this.movil, alCargar: () => m.pedir() });
    this.nubes();
    this.hora = 0;
    m.escena.fog = new Fog(BRUMA[0], 10, 40); // lo que se aleja se funde con el cielo
    this.brillo = new Brillo(m); this.fondo = new FondoVivo(this); this.loto = new Loto(this);
    this.contra = new DirectionalLight("#ffe2b0", 1.5); m.escena.add(this.contra, this.contra.target); // a contraluz: perfila la roca y los tejados
    this.camino(); if (!this.quieto) this.haces();
    this.lumbres = this.lumbres.map(([p, e, c]) => { const o = new Sprite(new SpriteMaterial({ map: this.tHalo, color: c, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); o.userData = { p, e }; o.position.copy(p); o.scale.setScalar(e); o.visible = false; m.mundo.add(o); return o; });
    if (!this.quieto) this.vida = new Vida(this);
    this.aro = new Mesh(new RingGeometry(0.56, 0.72, 48), new MeshBasicMaterial({ color: "#ffe28a", transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    this.aro.rotation.x = -Math.PI / 2; m.mundo.add(this.aro);
    m.escena.add(m.camara);
    this.crearDado();
    this.libre = {};
    this.meta = null;
    this.general(true);
    m.alMedir = () => this.recolocar();
    m.alLatir = (dt) => this.latir(dt / 1000);
    // Mientras se lee la pregunta (`calma`) basta con la mitad de fotogramas: el móvil no se calienta y llega descansado a la tirada
    const late = m.latido; m.latido = (ahora) => { if (this.calma && this.lista && this.modo?.tipo !== "general" && !m.pasos.size && !m.movs.size && !this.vivos.size && ahora - this.ultimo < 28) { m.cuadro = 0; m.pedir(); return; } const pasa = ahora - this.ultimo; if (!this.calma && !this.tapada && pasa > 0) this.mediaCorta = (this.mediaCorta || 16) * 0.7 + Math.min(40, pasa) * 0.3; /* ms entre fotogramas, los últimos cuatro o cinco; tope de 40 para que un parón suelto no cuente como equipo lento */ this.ultimo = ahora; const r = m.renderer, pinta = r.render; this.real = Math.min(50, pasa || 16) / 1000;
      // La mesa avanza como mucho 50 ms por fotograma: en un equipo lento la partida iba a cámara lenta (una tirada de 4 s duraba 15). Lo que falte se da en pasos que no se pintan; tras un parón largo no se salta más de 0,22 s
      if (m.antes && m.lista) { const total = Math.min(220, ahora - m.antes) * this.prisa, pasos = Math.max(1, Math.ceil(total / 50)), cada = total / pasos; if (pasos > 1) { this.salto = true; r.render = () => {}; try { for (let i = 1; i < pasos; i++) { m.antes = ahora - cada; late(ahora); cancelAnimationFrame(m.cuadro); m.cuadro = 0; /* cada paso pide otro fotograma: solo vale el del último */ if (!m.antes) break; } } finally { this.salto = false; r.render = pinta; } } if (m.antes) m.antes = ahora - cada; }
      const rueda = this.faseDado === "rodando" && !this.enArena && !this.quieto, lenta = (this.conFoto = rueda && (this.conFoto || !!this.ahorro || this.mediaCorta > 27)); /* una vez puesta, dura toda la tirada */ if (!lenta) this.foto?.olvidar(); if (!this.tapada && !lenta) return late(ahora); r.render = this.tapada ? () => {} : (e, c) => { if (e !== m.escena || c !== m.camara) return pinta.call(r, e, c); (this.foto ||= new Foto(m)).pintar((x, y) => pinta.call(r, x, y), this.cam?.d); }; try { late(ahora); } finally { r.render = pinta; } /* debajo de una animación a pantalla completa todo avanza, pero no se pinta: no se ve */ };
    // Si el navegador le quita la tarjeta gráfica a la montaña, la partida no se para: los pasos siguen contando, sin pintar, hasta que se la devuelve
    const l = m.canvas; this.alCegar = () => { clearInterval(this.ciega); this.ciega = setInterval(() => { if (m.muerta || !m.perdido) { clearInterval(this.ciega); return; } if (document.hidden) return; m.perdido = false; try { late(performance.now()); } catch { /* sin contexto no se pinta */ } finally { m.perdido = true; } }, 33); }; l.addEventListener("webglcontextlost", this.alCegar); l.addEventListener("webglcontextrestored", () => { this.subidas = null; this.estrenado = this.estrena = false; this.foto?.olvidar(); }); // hay que prepararlo todo otra vez
    m.pedir();
  }

  // ---------- cielo de nubes ----------
  nubes() {
    const t = this.tNube = texNube();
    this.mar = new MarNubes(this);
    this.espuma = [[-0.35, 0.5, 1.1], [0.05, 0.62, 1.4], [0.42, 0.48, 1]].map(([x, y, s], i) => { const o = new Sprite(new SpriteMaterial({ map: t, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })); P(-Math.PI / 2 + x / 5.9, 5.75, y - 0.2, o.position); o.scale.set(s, s * 0.62, 1); o.userData = { y: o.position.y, s, f: i * 2 }; this.mesa.mundo.add(o); return o; }); // vapor al pie de la cascada
  }

  // ---------- el camino recorrido ----------
  /** Cada casilla pisada enciende un farolillo en la barandilla, del color de quien llegó antes. */
  camino() {
    this.papeles = new Lote(this.mesa.mundo, fx.tex(this, "papel"), META); this.auras = new Lote(this.mesa.mundo, this.tHalo, META, { aditivo: true }); this.encendidas = [];
  }
  encender(s, i) { const c = Math.round(s), f = this.fichas[i]; if (c < 1 || c >= META || !f || this.encendidas[c]) return; this.encendidas[c] = { k: this.quieto ? 1 : 0, col: PAPEL[f.quien] || PAPEL.oro }; this.mesa.pedir(); }
  pintarCamino(dt) {
    const fi = this.cam.fi + (this.arrastreFi || 0), d = [-Math.sin(fi), -Math.cos(fi)], v = new Vector3(), lejos = lim((this.cam.d - 14) / 14, 0, 1), todas = this.modo.tipo === "general" || this.fiesta;
    for (let s = 0; s < META; s++) {
      const e = this.encendidas[s]; if (!e) { this.papeles.poner(s, 0, -60, 0, d, 0, 0, 0, [1, 1, 1], 0); this.auras.poner(s, 0, -60, 0, d, 0, 0, 0, [1, 1, 1], 0); continue; }
      const junto = todas || this.fichas.some((f) => f.s - s > -0.2 && f.s - s < 3.6) ? 1 : 0; e.v = e.v == null || this.quieto ? junto : e.v + (junto - e.v) * Math.min(1, dt * 2.5); // de cerca solo los últimos pasos
      e.k = Math.min(1, e.k + dt * 2.2); const q = sitio(s), b = e.k < 1 ? 1 - Math.exp(-6 * e.k) * Math.cos(e.k * 11) : 1, t = this.quieto ? 0 : this.t, y = q.y + 0.66 + (1 - e.k) * 0.5 + Math.sin(t * 1.6 + s) * 0.02, g = 0.5 * b * (1 + lejos * 0.6) * e.v, prende = Math.sin(Math.PI * e.k);
      P(q.fi, q.r + 0.62, y, v); const tapa = v.x * Math.cos(fi) - v.z * Math.sin(fi) > 0 ? 1 : 0;
      this.papeles.poner(s, v.x, v.y, v.z, d, g * 0.8, g, Math.sin(t * 1.3 + s) * 0.08, e.col, 1);
      this.auras.poner(s, v.x, v.y, v.z, d, g * (3 - lejos * 0.8 + prende * 5), g * (3 - lejos * 0.8 + prende * 5), 0, e.col, tapa * ((0.16 + this.hora * 0.34) * (0.88 + 0.12 * Math.sin(t * 3 + s * 2)) + prende * 0.5));
    }
    this.papeles.listo(); this.auras.listo();
  }
  /** Haces de sol que cruzan la escena en diagonal. */
  haces() {
    const t = this.tHaz = texBlanda((x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(255,255,255,${Math.sin((Math.PI * i) / 12) ** 2})`); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "destination-in"; const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "#000"); v.addColorStop(1, "transparent"); x.fillStyle = v; x.fillRect(0, 0, w, h); }, 64, 256);
    this.gHaces = new Group(); this.gHaces.position.z = -6;
    for (const [x, an, f] of [[-2.5, 0.9, 0], [-1.35, 0.45, 2], [-0.5, 1.2, 4], [0.9, 0.55, 1]]) { const o = new Mesh(new PlaneGeometry(1, 5.4).translate(0, -2.7, 0), new MeshBasicMaterial({ map: t, color: "#ffe9bd", transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, blending: AdditiveBlending, toneMapped: false })); o.position.set(x, 2.5, 0); o.rotation.z = 0.52; o.renderOrder = 5; o.userData = { an, f, x }; this.gHaces.add(o); }
    this.mesa.camara.add(this.gHaces);
  }

  // ---------- cámara ----------
  /** Márgenes en px que tapa el HTML. */
  ponerLibre(l) { if (JSON.stringify(l) === JSON.stringify(this.libre)) return; this.libre = l; this.recolocar(); }
  /** Plano general de la montaña. */
  general(ya) { this.modo = { tipo: "general" }; this.podio = null; this.recolocar(ya); }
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
      // Final: primero el ganador en la cima, con el loto y los fuegos; después la torre entera, y vuelta a empezar
      meta = this.podio?.cerca ? { fi, r: 0, y: CIMA.y + 2.2, d: lejos(7.6, 7.8), inc: 0.08 } : lh < 260 ? { fi, r: 0, y: CIMA.y + 0.7, d: lejos(8, 5.6), inc: 0.24 } : { fi, r: 0, y: CIMA.y * 0.56, d: lejos(22, 23), inc: 0.22 };
    } else if (this.modo.tipo === "retrato") { // entrada: el personaje de cerca, a la derecha la cuesta y la torre detrás
      const q = sitio(0), n = this.modo.n, a = this.modo.salta ? 1.25 : 1; meta = { fi: q.fi - 0.98, tf: q.fi + 0.06, r: q.r + 0.15, y: q.y + (this.modo.salta ? 1.45 : 1.15), d: lejos((2.9 + n * 0.95) * a, 3.5 * a), inc: 0.07 };
    } else {
      const s = Math.min(META, (this.modo.tipo === "ficha" ? this.fichas[this.modo.i]?.s ?? 0 : this.modo.s) + (this.modo.adelanta || 0)), q = sitio(s), c = this.modo.cerca, alto = s / META, retrato = H > W && lh > H * 0.75;
      // Subiendo, la cámara va detrás y baja: se ve la cuesta por delante. Parado, vuelve de frente
      meta = this.modo.sube ? { fi: q.fi - (retrato ? 0.62 : 0.72), tf: q.fi + (retrato ? 0.02 : 0.2), r: q.r * 0.96, y: q.y + (retrato ? 1.5 : 1.6), d: retrato ? lejos(3.9, 4.3) : lejos(4.6, 4.3) * 1.32, inc: 0.24 } // en apaisado, sitio arriba para el pergamino
        : { fi: q.fi - (retrato ? 0.56 : 0.5), tf: q.fi + (retrato ? 0.05 : 0.17), r: q.r + (retrato ? 0.6 : 0.3), // de lado: el sendero se aleja hacia el valle
           y: q.y + (H > W && lh > H * 0.75 ? 1.7 : 0.95) + (this.modo.alza || 0), d: lejos(8 - c * 3, 6.4 - c * 2) * (this.modo.vuelo ? 1.35 : 1) * (this.modo.lejos || 1), inc: 0.23 + alto * 0.03 };
      const cima = suave(lim((s - META + 1.3) / 1.1, 0, 1)); // la cumbre entra poco a poco
      if (cima) { const f = { fi: q.fi + 0.3, tf: q.fi + 0.3, r: 0.5, y: CIMA.y + 2.15, d: lejos(6, 7.4), inc: 0.2 }; meta.tf ??= meta.fi; for (const p in f) meta[p] += (f[p] - meta[p]) * cima; }
    }
    this.vaiven = 0; meta.tf ??= meta.fi; meta.ox = (der - izq) / 2; meta.oy = (abajo - arriba) / 2;
    if (this.modo.tipo !== "general" && this.modo.tipo !== "retrato" && !this.modo.adelanta) this.encajar(meta, sitio(this.modo.tipo === "ficha" ? this.fichas[this.modo.i]?.s ?? 0 : this.modo.s));
    this.meta = meta;
    if (ya || !this.cam || this.quieto) { this.cam = { ...meta }; this.ponerCamara(); }
    this.sitioDado();
    m.pedir();
  }
  /** Encuadre seguro: de los pies a la cabeza, el personaje cabe siempre en el hueco libre. */
  encajar(meta, q) {
    const m = this.mesa, H = m.h || 1, { arriba = 0, abajo = 0 } = this.libre, k = (this.sonda ||= m.camara.clone()), o = P(meta.fi, 1, 0, new Vector3()), T = P(meta.tf, meta.r, meta.y, new Vector3());
    k.fov = m.camara.fov; k.aspect = m.camara.aspect; k.clearViewOffset(); k.position.set(T.x + o.x * meta.d * Math.cos(meta.inc), T.y + meta.d * Math.sin(meta.inc), T.z + o.z * meta.d * Math.cos(meta.inc)); k.lookAt(T); k.updateMatrixWorld(); k.updateProjectionMatrix();
    const y = (dy) => (0.5 - P(q.fi, q.r, q.y + dy, new Vector3()).project(k).y / 2) * H - meta.oy, pies = y(-0.12), cabeza = y(1.95), techo = arriba + 8, suelo = H - abajo - 18;
    if (pies > suelo) meta.oy += pies - suelo; else if (cabeza < techo) meta.oy -= Math.min(techo - cabeza, suelo - pies);
  }
  ponerCamara() {
    const c = this.cam, m = this.mesa, fi = c.fi + (this.arrastreFi || 0), o = P(fi, 1, 0, new Vector3()), T = P((c.tf ?? c.fi) + (this.arrastreFi || 0), c.r, c.y, new Vector3());
    m.camara.position.set(T.x + o.x * c.d * Math.cos(c.inc), T.y + c.d * Math.sin(c.inc), T.z + o.z * c.d * Math.cos(c.inc));
    m.camara.lookAt(T);
    m.camara.near = 0.3; m.camara.far = 90;
    m.camara.far = Math.max(120, c.d + 60); // si se aleja mucho, que la montaña no quede tras el plano lejano
    m.camara.setViewOffset(m.w, m.h, c.ox, c.oy, m.w, m.h);
    m.camara.updateMatrixWorld();
    const lejos = this.modo?.tipo === "general"; m.escena.fog.near = c.d + (lejos ? -1 : 0.6); m.escena.fog.far = c.d + (lejos ? 26 : 13);
    this.giro = fi / TAU; this.objetos.girar(fi, this.quieto ? 0 : this.t, this.quieto); this.estampas.girar(fi, this.t, lim((17 - c.d) / 6, 0, 1));
    // El sol acompaña a la cámara: la cara que se mira siempre está iluminada, por la izquierda
    const a = fi - 0.75, e = lim(c.d * 0.42, 5, 11), s = m.sol.shadow.camera;
    m.sol.target.position.copy(T); P(a, 13, c.y + 9, m.sol.position);
    this.contra.target.position.copy(T); P(fi + 2.35, 12, c.y + 5, this.contra.position);
    if (s.right !== e) { s.left = -e; s.right = e; s.top = e; s.bottom = -e; s.near = 1; s.far = 40; s.updateProjectionMatrix(); }
    // En el plano general, el cielo es el del mundo por el que va la partida
    this.altura = Math.max(lejos && !this.bajando && !this.fiesta ? lim(Math.max(0, ...this.fichas.map((f) => f.s)) / META, 0, 1) : lim((c.y - 1) / (CIMA.y - 0.2), 0, 1), this.fiesta || 0);
    this.velo = Math.max(this.fiesta ? this.fiesta * 0.82 : 0, suave(lim((this.altura - 0.6) / 0.4, 0, 1)) * 0.45); // cuánto se apaga el cielo de detrás
    const h = (suave(lim((this.altura - 0.42) / 0.12, 0, 1)) + suave(lim((this.altura - 0.7) / 0.12, 0, 1))) / 2; if (Math.abs(h - this.hora) > 0.008) { this.hora = h; this.iluminar(); }
  }
  /** Girar la montaña con el dedo: vuelve sola a su sitio al empezar un movimiento. */
  arrastrar(dx) { this.arrastreFi = (this.arrastreFi || 0) - dx * 0.006; this.ponerCamara(); this.mesa.pedir(); }

  /** 0 día · 1 noche cerrada: para los faroles y para el demonio. */
  ponerNoche(k) { this.noche = k; this.iluminar(); }
  /** La luz del mundo: `hora` (al subir cae la tarde y luego la noche) y `noche` (los efectos que lo apagan todo un momento). */
  iluminar() {
    const n = this.noche || 0, h = this.hora, m = this.mesa, tarde = 1 - Math.abs(h - 0.5) * 2;
    m.sol.color.set("#fff0d2").lerp(cA.set("#ff9c5c"), Math.max(0, tarde) * 0.75).lerp(cA.set("#aebcff"), suave(lim((h - 0.5) * 2, 0, 1)) * 0.85);
    m.sol.intensity = (2.5 - h * 1.25) * (1 - n * 0.82); m.escena.environmentIntensity = (0.62 - h * 0.24) * (1 - n * 0.62);
    m.escena.fog.color.set(BRUMA[0]).lerp(cA.set(BRUMA[1]), suave(lim(h * 2, 0, 1))).lerp(cA.set(BRUMA[2]), Math.max(n * 0.9, suave(lim(h * 2 - 1, 0, 1))));
    this.contra.color.set("#ffeccb").lerp(cA.set("#ff8b4a"), suave(lim(h * 2, 0, 1))).lerp(cA.set("#8ea6ff"), suave(lim(h * 2 - 1, 0, 1))); this.contra.intensity = (1.5 + tarde * 1.6) * (1 - n * 0.6);
    const os = Math.max(h, n * 0.8); if (this.brillo) { this.brillo.umbral = 0.97 - os * 0.31; this.brillo.fuerza = 0.26 + os * 0.58; }
    this.luzFichas = (1 - n * 0.22) * (1 - h * 0.05); const luna = suave(lim(h * 2 - 1, 0, 1)); cC.set("#ffffff").lerp(cA.set("#ffe6d2"), Math.max(0, tarde)).lerp(cA.set("#cfd2ff"), luna * 0.9); cD.set("#ffd9a0").lerp(cA.set("#ff9a5c"), Math.max(0, tarde)).lerp(cA.set("#8fa6ff"), luna);
    for (const f of this.fichas) { f.persona.luz(this.luzFichas, f.calor, cC); f.persona.alumbra(0.8 - luna * 1.6, cD); } this.objetos.luz(1.02 - n * 0.1, cC, this.contra.color); this.estampas.luz(0.98 - n * 0.14, cC);
    const k = Math.max(h, n * 0.8); for (const o of this.lumbres) { o.visible = k > 0.02; o.material.opacity = k * 0.62; }
    m.pedir();
  }

  // ---------- fichas ----------
  /** Entrada del juego: los elegidos caen del cielo en la salida y saludan. `ya`: sin caída (primera vez). */
  presentar(jugadores, ya) {
    this.arena(false); const id = (this.presenta = {}); this.gira = 0; this.podio = null; this.bajando = null; this.arrastreFi = 0; this.destino = null; this.faseDado = "oculto"; this.gDado.visible = false; this.ponerFichas(jugadores); this.modo = { tipo: "retrato", n: jugadores.length }; this.recolocar(!this.cam || ya);
    if (ya || this.quieto) { if (!ya) this.fichas.forEach((_, i) => this.gesto(i, "salta")); return; }
    fx.rayos(this, 0, "#ffd76a", 1500, 4.6);
    this.fichas.forEach((f, i) => { f.hop = 5; this.mesa.paso(620 + i * 130, (t) => { if (this.presenta !== id) return; const k = lim((t - i * 0.12) / (1 - i * 0.12), 0, 1); f.hop = 5 * (1 - k * k); f.giro = (1 - suave(k)) * TAU; if (t >= 1) { f.hop = f.giro = 0; fx.polvareda(this, 0, 9, 0.7); this.onda(0, "#ffe28a", true); this.sacudir(0.05, 260); this.gesto(i, "salta"); } }); });
  }
  /** Voltereta de celebración antes de empezar: los rayos se abren, dan un salto mortal y caen con chispas. */
  async despedir() {
    if (this.quieto || !this.fichas.length) return;
    this.presenta = {}; this.modo.salta = true; this.recolocar();
    this.fichas.forEach((f, i) => { f.giro = 0; f.gesto = { tipo: "salta", fuerte: true, t: 0, dura: 1.05 }; fx.rayos(this, i, "#ffd76a", 1700, 5.4); });
    this.fondo.fogonazo("#ffe2a0", 0.35); let cae = false;
    await this.mesa.paso(1650, (t) => {
      const k = lim(t / 0.62, 0, 1); for (const f of this.fichas) f.hop = Math.sin(Math.PI * k) * 0.95;
      if (k >= 1 && !cae) { cae = true; this.sacudir(0.09, 320); fx.polvareda(this, 0, 14, 1); this.onda(0, "#ffe28a", true); this.fichas.forEach((f, i) => { this.chispas(f.g.position.clone().setY(f.g.position.y + 0.7), { n: 26, color: "#ffd15a", fuerza: 3, sube: 3.2, vida: 1, tam: 0.15 }); this.gesto(i, "baila"); }); }
    });
    this.fichas.forEach((f) => { f.gesto = null; f.hop = 0; });
  }
  pose(i, nombre) {
    const f = this.fichas[i]; if (!f?.mono) return;
    f.pose = nombre; f.mono.pose(this.accion(f)); this.mesa.pedir();
  }
  ponerFichas(jugadores) {
    this.fiesta = 0; this.loto.abrir(false); this.vida?.callar(); this.encendidas = [];
    for (const f of this.fichas) { this.mesa.mundo.remove(f.g); f.persona.soltar(); }
    this.fichas = jugadores.map((j) => {
      const g = new Group(), figura = new Group(), color = COLOR[j.color]; g.add(figura);
      const sombra = new Mesh(new PlaneGeometry(1.25, 0.8).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.tHalo, color: "#1a0d1e", transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })); sombra.position.y = 0.016; g.add(sombra);
      const nucleo = new Mesh(new PlaneGeometry(0.72, 0.36).rotateX(-Math.PI / 2), sombra.material.clone()); nucleo.position.y = 0.004; sombra.add(nucleo); // contacto con el suelo
      const aro = new Mesh(new RingGeometry(0.4, 0.46, 56).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false })); g.add(aro); // el color de quien juega
      const repintar = () => this.mesa.pedir(), persona = j.color === "oro" ? reyMono(this.base, repintar) : caminante(this.base, j.color, repintar); figura.add(persona.g);
      const luz = new Sprite(new SpriteMaterial({ map: this.tAura, color: "#ffe28f", transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); luz.scale.set(3.5, 3.6, 1); /* sin sumar: así se ve también de día */ luz.position.set(0, 0.9, -0.2); g.add(luz);
      const burbuja = new Mesh(new SphereGeometry(1.16, 40, 26), new MeshPhysicalMaterial({ color: "#ffd0dc", transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, emissive: "#ff8fb0", emissiveIntensity: 0.18, depthWrite: false })); burbuja.position.y = 1.02; burbuja.visible = false; g.add(burbuja);
      this.mesa.mundo.add(g);
      return { quien: j.color, g, figura, luz, aro, sombra, nucleo, y0: 0, marcha: 0, paso: 0, burbuja, persona, mono: j.color === "oro" ? persona : null, pose: "feliz", s: j.pos || 0, lado: 0, hop: 0, hunde: 0, color, fase: Math.random() * 6 };
    });
    this.fichas.forEach((f, i) => { if (f.mono) this.pose(i, "feliz"); });
    this.repartir(true); this.iluminar();
  }
  /** Qué dibujo toca ahora: lo que está haciendo manda sobre el ánimo. */
  accion(f) {
    const g = f.gesto?.tipo;
    if (f.mira) return "espalda"; if (f.marcha > 0.4 || (f.toma && f.hop <= 0.22)) return "anda"; // `toma`: coge impulso del último paso al salto, sin pararse de frente entre medias
    if (f.hunde || g === "triste" || g === "abatido") return "triste"; if (g === "baila") return "triunfo";
    return f.libre || g === "salta" || f.hop > 0.22 ? "salto" : f.postura || { feliz: "frente", serio: "piensa" }[f.pose] || f.pose; // si falta un dibujo, sale el de base
  }
  /** Lo que hace con el cuerpo mientras espera: "piensa", "lanza" o nada. */
  postura(i, cual) { const f = this.fichas[i]; if (!f) return; f.postura = cual || null; f.persona.pose(this.accion(f)); this.mesa.pedir();
  }
  /** Gesto de un personaje: salta, triste, baila o abatido. */
  gesto(i, tipo, fuerte) { const f = this.fichas[i]; if (!f || this.quieto) return; f.gesto = { tipo, fuerte, t: 0, dura: GESTOS[tipo] }; this.mesa.pedir(); }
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
      f.g.rotation.y = (this.cam ? this.cam.fi + (this.arrastreFi || 0) : q.fi) + Math.PI / 2 + (f.giro || 0); // son ilustraciones: siempre de cara
      f.aro.position.y = 0.02 - f.hop; f.sombra.position.y = 0.016 - f.hop; const a = 1 / (1 + Math.max(0, f.hop) * 0.9); f.sombra.scale.setScalar(a); f.sombra.material.opacity = 0.42 * a; f.nucleo.material.opacity = 0.7 * a * a; f.aro.visible = f.sombra.visible = !f.hunde; f.persona.adelanta(f.hunde ? 0 : 0.6);
    }
  }
  /** Salta casilla a casilla. `alPisar(n, i)` al posarse en cada una. */
  async andar(i, camino, { ms = 300, alPisar, golpe } = {}) {
    if (!golpe && !this.quieto) ms *= 1.45; // andando se ven los pasos
    const f = this.fichas[i];
    f.ladoMeta = 0;
    this.seguir(i, golpe ? 0.6 : 1); this.modo.sube = !golpe && !this.quieto; this.recolocar();
    for (let k = 0; k < camino.length; k++) {
      const de = f.s, a = camino[k];
      await this.mesa.paso(ms, (t) => {
        const sale = k === 0, para = k === camino.length - 1; // arranca en la primera losa, frena en la última y por el medio no se para
        f.s = de + (a - de) * (golpe ? t : sale && para ? suave(t) : sale ? t * t * (2 - t) : para ? 1 - (1 - t) ** 2 * (1 + t) : t); f.hop = golpe ? Math.sin(Math.PI * t) * 0.2 : Math.sin(Math.PI * t) * 0.09; f.meta = golpe ? 0 : 1; f.paso = (k + t) * TAU;
        const e = golpe ? 1 : 1 - 0.025 * Math.abs(Math.cos(TAU * t)) ** 6; f.figura.scale.set(2 - e, e, 1);
        f.figura.rotation.z = golpe ? 0 : -0.05 + Math.sin(TAU * t) * 0.02; if (golpe) f.giro = t * TAU;
        this.recolocar();
      });
      f.figura.scale.setScalar(1); f.figura.rotation.z = 0; f.giro = 0; f.hop = 0; if (!golpe) fx.polvareda(this, a, 5, 0.42);
      if (!golpe) { this.encender(a, i); this.pisar(a, 0.7); }
      alPisar?.(a, k);
      this.onda(a, golpe ? "#ff9a6a" : "#ffe28a");
    }
    f.meta = 0;
    this.repartir(); this.modo.sube = false;
    if (!golpe && !this.quieto && f.s < META) await this.llegar(i); else this.recolocar();
  }
  /** Ha llegado: la cámara gira hasta ponerse de frente y el personaje remata con un salto sobre su casilla. */
  async llegar(i) {
    const f = this.fichas[i], s = f.s; let cae = false; this.recolocar();
    await this.mesa.paso(760, (t) => {
      const v = lim((t - 0.12) / 0.5, 0, 1), k = lim((t - 0.62) / 0.38, 0, 1); f.hop = Math.sin(Math.PI * v) * 0.75; f.toma = v < 0.5;
      if (v >= 1 && !cae) { cae = true; this.pisar(s, 1.5); this.onda(s, "#ffd35e", true); fx.polvareda(this, s, 9, 0.6); this.chispas(P(sitio(s).fi, sitio(s).r + 0.3, sitio(s).y + 0.2, new Vector3()), { n: 18, color: "#ffcf5a", fuerza: 1.6, sube: 1.8, vida: 0.8 }); }
      const e = cae ? 1 - 0.2 * (1 - k) ** 2 * Math.cos(k * 9) : v ? 1 + 0.06 * Math.sin(Math.PI * v) : 1 - 0.11 * Math.sin((Math.PI * t) / 0.12); f.figura.scale.set(2 - e, e, 1);
    });
    f.toma = false; f.hop = 0; f.figura.scale.setScalar(1);
  }
  /** Vuelo por el aire: rodea la montaña con un arco, da una voltereta y deja una cinta de luz (`arco`: arcoíris del puente). */
  async volar(i, destino, { ms = 2100, arco: iris } = {}) {
    const f = this.fichas[i], de = f.s, a = sitio(de), b = sitio(destino), n = this.nubeVuelo ||= new Sprite(new SpriteMaterial({ map: fx.nubeOro(this), transparent: true, depthWrite: false, toneMapped: false }));
    n.scale.set(2.5, 1.08, 1); this.mesa.mundo.add(n);
    f.libre = true;
    const alto = iris ? 3 : 2.6, donde = (t, v) => { const k = suave(t), arco = Math.sin(Math.PI * k); return P(a.fi + (b.fi - a.fi) * k, a.r + (b.r - a.r) * k + arco * 1.9, a.y + (b.y - a.y) * k + 0.1 + arco * alto, v); };
    let soltada = 0;
    const cinta = this.quieto ? null : fx.cinta(this, donde, iris), h0 = f.hop;
    const modo = this.modo; modo.vuelo = true;
    await this.mesa.paso(ms, (t) => {
      const k = suave(t), fi = a.fi + (b.fi - a.fi) * k;
      donde(t, f.g.position); f.g.position.y += h0 * (1 - Math.min(1, t * 5)); f.hop = 0;
      f.g.rotation.set(0, (this.cam ? this.cam.fi + (this.arrastreFi || 0) : fi) + Math.PI / 2, -Math.sin(Math.PI * 2 * k) * 0.24);
      const v = iris ? 0 : suave(lim((t - 0.3) / 0.36, 0, 1)); f.figura.rotation.z = -v * TAU; f.figura.position.y = Math.sin(v * Math.PI) * 1.5; // el salto mortal de la 筋斗云: la nube lo recoge
      n.position.copy(f.g.position); n.position.y -= 0.02; n.material.opacity = Math.min(1, (1 - t) * 6);
      modo.alza = Math.sin(Math.PI * k) * alto * 0.7; cinta?.hasta(t); if (t - soltada > 0.045 && t < 0.94) { soltada = t; fx.jiron(this, n.position); }
      f.s = de + (destino - de) * k;
      this.estela(f.g.position); if (f.s > de + 0.5) this.encender(Math.floor(f.s), i);
      this.recolocar();
    });
    f.figura.rotation.z = 0; f.figura.position.y = 0; modo.vuelo = false; modo.alza = 0; cinta?.soltar();
    this.mesa.mundo.remove(n); f.libre = false; f.g.rotation.set(0, 0, 0); f.s = destino;
    this.onda(destino, "#ffe28a", true); fx.polvareda(this, destino); this.sacudir(0.05); this.repartir();
  }
  /** El camino que toca andar se enciende losa a losa. */
  senda(camino) { if (!this.quieto) camino.forEach((s, k) => setTimeout(() => !this.mesa.muerta && this.onda(s, "#fff0b0"), k * 85)); }
  /** Adelantar: `i` salta por encima de `otro` y cae a plomo a su lado. `alGolpe`, en el impacto. */
  async choque(i, otro, alGolpe) {
    const f = this.fichas[i], r = this.fichas[otro]; if (!f || !r || this.quieto) { alGolpe?.(); return; }
    this.repartir(); this.mirar(f.s, 0.95); this.pose(i, "poder"); let dado = false;
    await this.mesa.paso(1050, (t) => {
      const u = lim(t / 0.62, 0, 1), sube = u < 0.6 ? 1 - (1 - u / 0.6) ** 3 : 1 - ((u - 0.6) / 0.4) ** 3; f.hop = sube * 2.1; f.figura.rotation.z = -suave(lim((u - 0.15) / 0.75, 0, 1)) * TAU; f.figura.position.y = Math.sin((f.figura.rotation.z / TAU) * -Math.PI) * 0.75;
      if (!dado && t >= 0.62) { dado = true; alGolpe?.(); fx.impacto(this, f.s); this.sacudir(0.16, 460); }
      const k = lim((t - 0.62) / 0.38, 0, 1); if (dado) { f.figura.scale.set(1 + 0.24 * (1 - k) ** 2, 1 - 0.3 * (1 - k) ** 2, 1); r.hop = Math.sin(Math.PI * k) * 0.55; r.giro = Math.sin(k * Math.PI * 5) * 0.5 * (1 - k); }
    });
    f.hop = r.hop = r.giro = 0; f.figura.rotation.z = 0; f.figura.position.y = 0; f.figura.scale.setScalar(1); this.mesa.pedir();
  }
  /** A media montaña se atraviesan las nubes: todo blanco un instante y, al abrirse, el atardecer. */
  romperNubes(i) { if (this.quieto) return Promise.resolve(); this.modo.alza = 0.5; this.modo.lejos = 1.45; this.recolocar(); return fx.mantoDeNubes(this).then(() => { this.modo.alza = 0; this.modo.lejos = 1; this.recolocar(); fx.rayos(this, i, "#ffd9a0", 1500, 6); }); }
  /** Golpe seco de cámara. */
  /** «La montaña despierta»: una luz de oro recorre el camino hasta la cima y levanta las casillas a su paso. */
  async despertar(i) {
    const f = this.fichas[i]; if (this.quieto || !f) return; const s0 = Math.round(f.s), a = this.largoDe(s0), modo = this.modo; let n = s0;
    this.gesto(i, "salta", true); await this.mesa.paso(420, () => {}); this.onda(s0, "#ffd35e", true); this.fondo.fogonazo("#ffcf80", 0.45); this.pisar(s0, 1.6);
    await this.mesa.paso(2100, (t) => {
      const k = lim(t / 0.72, 0, 1), u = k * k * (3 - 2 * k); this.pulso.value = a + (1.12 - a) * u; const llega = s0 + (META - s0) * u;
      while (n < llega && n < META) { n++; (this.muelles ||= {})[n] = { x: -0.25, v: -17 }; }
      if (this.modo === modo) { modo.adelanta = Math.sin(Math.PI * lim(t * 1.05, 0, 1)) * 6 + 0.001; modo.lejos = 1 + Math.sin(Math.PI * t) * 0.6; modo.alza = Math.sin(Math.PI * t) * 1.1; this.recolocar(); }
      if (t >= 0.7 && !this.corona) { this.corona = true; this.destello(META, "#ffd98a", 46); this.fondo.fogonazo("#ff9fc0", 0.4); }
    });
    this.pulso.value = -1; this.corona = false; modo.adelanta = 0; modo.lejos = 1; modo.alza = 0; if (this.modo === modo) this.recolocar();
  }
  congelar(k, si = true) { if (si) this.seguir(k, 0.8); return si ? hz.congelar(this, k) : hz.soltar(this, k); }
  cerrarAgujero() { this.hoyo?.cerrar(); this.hoyo = null; }
  /** El agujero negro se traga la ficha `i` y la escupe en la casilla `a`. */
  /** Aparece en la casilla `a` sin recorrido: el viaje ya se ha visto en la cinemática. */
  aparecer(i, a) { this.cerrarAgujero(); this.fichas[i].s = a; this.repartir(true); this.seguir(i, 0.7); this.onda(a, "#b98bff", true); this.mesa.pedir(); }
  tragar(i, a) { const h = this.hoyo; this.hoyo = null; return portal.tragar(this, h, i, a); }
  cambiar(i, k) { const h = this.hoyo; this.hoyo = null; return portal.cambiar(this, h, i, k); }
  sacudir(f = 0.05, ms = 260) { if (this.quieto) return; this.mesa.paso(ms, (t) => { this.tiembla = t >= 1 ? 0 : f * (1 - t); }); }
  /** Lo que pasa al caer en una casilla especial. */
  async casilla(tipo, i, alEstallar) {
    const s = Math.round(this.fichas[i].s); if (!this.quieto) this.objetos.saltar(s);
    if (tipo === "cofre") { const s = this.fichas[i]?.s; this.objetos.abrir(s); clearTimeout(this.tapa); this.tapa = setTimeout(() => { if (!this.mesa.muerta) { this.objetos.abrir(null); this.mesa.pedir(); } }, 6000); return hz.cofre(this, i, alEstallar); } // aquí el tercer dato es la letra del premio
    if (tipo === "reto") return hz.retar(this, s);
    if (tipo === "nube") return fx.llamarNube(this, i);
    if (tipo === "melocoton") { const m = this.modo; m.alza = 0.75; this.recolocar(); await fx.melocoton(this, i, alEstallar); m.alza = 0; this.recolocar(); return undefined; }
    if (tipo === "linterna") fx.farolillos(this, s); else if (tipo === "pozo") fx.chapuzon(this, s); else if (tipo === "laberinto" || tipo === "espejo") { if (!this.quieto) { this.cerrarAgujero(); this.hoyo = portal.agujero(this, s); this.sacudir(0.05, 500); this.mirar(s, 0.9); } } else fx.rayos(this, i, tipo === "puente" ? "#8fe8b0" : "#ffd76a");
  }
  hundir(i, si) { const f = this.fichas[i], de = f.hunde, a = si ? 0.62 : 0; this.mesa.paso(500, (t) => { f.hunde = de + (a - de) * suave(t); this.colocarFichas(); }); }
  escudo(i, si) { const b = this.fichas[i].burbuja; b.visible = true; this.mesa.paso(520, (t) => { b.scale.setScalar(si ? 1 - Math.exp(-6 * t) * Math.cos(t * 11) : 1 + t * 0.9); b.material.opacity = si ? 0.24 : 0.24 * (1 - t); if (t >= 1) { b.visible = si; b.scale.setScalar(1); } }); }
  /** Racha: el caminante va encendido (aciertos seguidos / 4). */
  arder(i, k) { const f = this.fichas[i]; if (f) { f.ardor = k; this.mesa.pedir(); } }

  // ---------- luces y chispas ----------
  objetivo(s) { this.destino = s; if (s != null) { const q = sitio(s); P(q.fi, q.r, q.y + 0.14, this.aro.position); } this.aro.material.opacity = s == null ? 0 : 0.9; this.mesa.pedir(); }
  /** La losa se hunde y vuelve. */
  pisar(s, fuerza = 1) { if (this.quieto || s < 0 || s > META) return; (this.muelles ||= {})[Math.round(s)] = { x: 0.25, v: 14 * fuerza }; }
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
    P(q.fi, q.r - 1.05, q.y + 2.4, o.position); // bien por detrás del personaje: si lo cruza, lo parte en dos
    this.mesa.mundo.add(o);
    this.mesa.paso(ms, (t) => { o.material.opacity = Math.sin(Math.PI * t) * 0.6; o.scale.set(2.5 - t * 0.7, 5.2, 1); if (t >= 1) { this.mesa.mundo.remove(o); o.material.dispose(); } });
  }

  // ---------- dado: flota sobre el sello de los ocho trigramas (dado.js) ----------
  /** Laca roja con nubes de filigrana y reflejos, puntos de oro en relieve y armazón dorado. */
  crearDado() {
    const px = this.movil ? 320 : 512, oro = (x, x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "#fff0b4"); g.addColorStop(0.5, "#f0b43c"); g.addColorStop(1, "#b8720f"); return g; };
    const dibuja = (v, metal, [c0, c1, c2, hondo] = LACA.roja) => textura(px, px, (x, w) => {
      if (metal) x.fillStyle = "#000"; else { const g = x.createRadialGradient(w / 2, w * 0.42, w * 0.05, w / 2, w / 2, w * 0.72); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2); x.fillStyle = g; } x.fillRect(0, 0, w, w);
      const tinta = (a) => { x.strokeStyle = x.fillStyle = metal ? `rgba(255,255,255,${a})` : a === 1 ? oro(x, 0, 0, w, w) : `rgba(255,190,84,${a})`; };
      x.lineCap = "round"; x.save(); x.beginPath(); x.roundRect(w * 0.17, w * 0.17, w * 0.66, w * 0.66, w * 0.07); x.clip(); tinta(0.62); x.lineWidth = w * 0.0075; // nubes 祥云
      for (let f = 0; f < 5; f++) for (let c = 0; c < 5; c++) { const cx = w * (0.1 + c * 0.2 + (f % 2) * 0.1), cy = w * (0.14 + f * 0.18), r = w * 0.052; for (const s of [-1, 1]) { x.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * 7.6, q = r * (1 - i / 32), X = cx + s * (r * 0.92 - Math.cos(a) * q), Y = cy - Math.sin(a) * q; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); } x.stroke(); } x.beginPath(); x.moveTo(cx - r * 1.5, cy + r * 1.15); x.quadraticCurveTo(cx, cy + r * 0.5, cx + r * 1.5, cy + r * 1.15); x.stroke(); } x.restore();
      tinta(1); x.lineWidth = w * 0.016; x.beginPath(); x.roundRect(w * 0.135, w * 0.135, w * 0.73, w * 0.73, w * 0.09); x.stroke(); x.lineWidth = w * 0.005; x.beginPath(); x.roundRect(w * 0.165, w * 0.165, w * 0.67, w * 0.67, w * 0.07); x.stroke();
      for (const [a, b] of PIPS[v]) { const r = w * (v === 1 ? 0.2 : 0.1), cx = w / 2 + a * w * 0.215, cy = w / 2 + b * w * 0.215; if (!metal) { const g = x.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.35); g.addColorStop(0, `rgba(${hondo},.95)`); g.addColorStop(1, `rgba(${hondo},0)`); x.fillStyle = g; } else x.fillStyle = "#000"; x.beginPath(); x.arc(cx, cy, r * 1.35, 0, 7); x.fill(); if (v === 1) { tinta(1); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = metal ? "#000" : c1; x.font = `700 ${r * 1.4}px STKaiti, KaiTi, 'Noto Serif SC', serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("福", cx, cy + r * 0.08); } }
    });
    // Lo que el dado refleja: un plató propio, con ventanas de luz cálida arriba, brasa a un lado y hielo al otro. Con el del tablero el oro salía de un solo color
    this.brilloDado = textura(512, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); [[0, "#fff3d8"], [0.22, "#c9974e"], [0.44, "#6a4420"], [0.5, "#20120c"], [0.58, "#744a1e"], [0.8, "#b87c34"], [1, "#f0b45c"]].forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.filter = "blur(5px)"; for (const [a, b, w, h, c] of [[40, 40, 70, 70, "#fffdf4"], [178, 26, 46, 88, "#fff6dc"], [300, 48, 84, 40, "#fffaf0"], [430, 34, 40, 84, "#ffe9c0"], [120, 118, 60, 22, "#ff9a3c"], [360, 116, 74, 24, "#7ec8ff"], [230, 170, 90, 14, "#ffd9a0"], [470, 160, 40, 40, "#ff7a24"]]) { x.fillStyle = c; x.fillRect(a, b, w, h); } x.filter = "none"; });
    this.brilloDado.mapping = EquirectangularReflectionMapping;
    this.hacerCaras = (laca) => CARAS_DADO.map((v) => { const map = dibuja(v, false, laca), metal = dibuja(v, true), m = new MeshPhysicalMaterial({ map, metalnessMap: metal, bumpMap: metal, bumpScale: 1.4, metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMap: this.brilloDado, envMapIntensity: 0.8, emissive: "#fff", emissiveMap: map, emissiveIntensity: 0.3, transparent: true, fog: false }); m.onBeforeCompile = cristal(this.hondo ||= { value: 0 }, laca === LACA.azul); m.customProgramCacheKey = () => "cristal"; return m; }); const caras = this.carasRojas = this.hacerCaras(LACA.roja);
    // Piezas de orfebre, todas a torno: la arista se afina hacia las esquinas, la moldura lleva su cordón y el punto es un cabujón con cerco
    const torno = (p, n = 28) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n), curva = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    const ARISTA = torno(curva(18, (t) => [0.03 + 0.017 * Math.sin(t * Math.PI), -0.37 + 0.74 * t])), MOLDURA = torno([-0.075, 0, 0.075].flatMap((y0, k) => curva(8, (t) => [0.043 + (k === 1 ? 0.024 : 0.013) * Math.sin(t * Math.PI), y0 + (t - 0.5) * (k === 1 ? 0.07 : 0.042)])));
    const PUNTO = torno([...curva(9, (t) => [0.074 * Math.sin((t * Math.PI) / 2), 0.046 * Math.cos((t * Math.PI) / 2)]), ...curva(8, (t) => [0.084 - 0.011 * Math.cos(t * Math.PI), 0.004 + 0.017 * Math.sin(t * Math.PI)])].reverse(), 32).rotateX(Math.PI / 2);
    const g = this.gDado = new Group(), d = this.dado = new Mesh(new RoundedBoxGeometry(1, 1, 1, 5, 0.15), caras), barras = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const q = 0.438, medio = Math.PI / 2; for (const [pos, giro] of [[[a * q, 0, b * q], [0, 0, 0]], [[0, a * q, b * q], [0, 0, medio]], [[a * q, b * q, 0], [medio, 0, 0]]]) { for (const g of [ARISTA, MOLDURA]) barras.push(pieza(g.clone(), "#fff", pos, giro)); }
      for (const c of [-1, 1]) barras.push(pieza(new SphereGeometry(0.1, 32, 22), "#fff", [a * 0.418, b * 0.418, c * 0.418]));
    }
    // Puntos: cabujones de oro en cada cara. `sitioPunto` coloca uno en la cara `v` a la altura `h` sobre ella.
    const mira = new Quaternion(), Z = new Vector3(0, 0, 1), sitioPunto = (v, a, b, h) => new Vector3(a * 0.215, -b * 0.215, 0.5 + h).applyQuaternion(mira.setFromUnitVectors(Z, new Vector3(...NORMALES[v]))); this.sitioPunto = sitioPunto;
    for (const v of [2, 3, 4, 5, 6]) for (const [a, b] of PIPS[v]) { const c = sitioPunto(v, a, b, -0.006), s = PUNTO.clone().applyQuaternion(mira); barras.push(pieza(s, "#fff", [c.x, c.y, c.z])); }
    { const c = torno(curva(14, (t) => [0.208 + 0.02 * Math.cos(t * TAU), 0.02 * Math.sin(t * TAU)]), 48).rotateX(Math.PI / 2).applyQuaternion(mira.setFromUnitVectors(Z, new Vector3(...NORMALES[1]))); barras.push(pieza(c, "#fff", new Vector3(...NORMALES[1]).multiplyScalar(0.5).toArray())); } // el canto de la moneda 福
    d.onBeforeRender = () => { this.hondo.value = (performance.now() / 1000) % 900; };
    const mArmazon = this.mArmazon = new MeshStandardMaterial({ color: "#ffdf96", metalness: 1, roughness: 0.2, emissive: "#6a3c06", emissiveIntensity: 0.22, envMap: this.brilloDado, envMapIntensity: 1.35 }), armazon = new Mesh(juntar(barras), mArmazon); d.add(armazon);
    for (const m of [...caras, mArmazon]) { m.depthTest = true; m.transparent = true; m.fog = false; } d.renderOrder = armazon.renderOrder = 9;
    // Ascuas: el resplandor que enciende los puntos uno a uno cuando sale el número
    const halo = texBlanda((x, w, h) => { const q = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, "#fff"); q.addColorStop(0.22, "rgba(255,244,200,.95)"); q.addColorStop(0.42, "rgba(255,190,80,.45)"); q.addColorStop(1, "rgba(255,140,30,0)"); x.fillStyle = q; x.fillRect(0, 0, w, h); }, 64, 64);
    this.ascuas = Array.from({ length: 6 }, () => { const o = new Mesh(new PlaneGeometry(0.46, 0.46), new MeshBasicMaterial({ map: halo, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false, toneMapped: false })); o.renderOrder = 13; o.visible = false; d.add(o); return o; });
    // Velo: durante el lanzamiento el mundo se apaga y solo queda el dado
    this.velo2 = new Mesh(new PlaneGeometry(40, 40), new MeshBasicMaterial({ color: "#0a0626", transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); this.velo2.position.z = -5.2; this.velo2.renderOrder = 5; this.velo2.visible = false; this.mesa.camara.add(this.velo2);
    this.campo = new Campo(this.mesa, this.base, this.quieto); this.tirada = new Tirada(this); g.add(this.tirada.g, d); this.ruedo = new Ruedo(); g.add(this.ruedo.g);
    this.dentro = new Mesh(d.geometry, new MeshBasicMaterial({ color: "#7a0f0a", transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); this.dentro.renderOrder = 8.95; this.dentro.scale.setScalar(0.94); this.dentro.visible = false; d.add(this.dentro); // en el duelo, el cristal no transparenta: con el fuego y el hielo detrás parecía un marco vacío
    g.visible = false; g.scale.setScalar(0.001); this.selloDado = { giro: 0, v: 0.35, op: 0, abre: 0, onda: 0 };
    d.quaternion.setFromEuler(new Euler(0.5, 0.65, 0.1));
    this.mesa.camara.add(g);
    this.faseDado = "oculto"; this.agita = 0;
  }
  sitioDado() {
    // Delante de la cámara, en la parte baja del hueco libre; el tamaño es constante en pantalla
    const m = this.mesa, { arriba = 0, abajo = 0, izq = 0, der = 0 } = this.libre, H = m.h || 1, W = m.w || 1, z = 5, u = (2 * z * Math.tan((m.camara.fov * Math.PI) / 360)) / H; // unidades por px
    if (this.puesto != null) { // en el duelo cada uno tiene su sitio: a la izquierda (o abajo, en vertical) quien reta
      const k = this.puesto, px = pxDuelo(W, H), [sx, sy] = sitioDuelo(k, W, H), cx = W * sx, cy = H * sy;
      this.lado = px * u; this.pxDado = px; this.altoDado = Math.max(1, cy / px - 1.4); this.gDado.userData = { x: (cx - W / 2) * u, y: (H / 2 - cy) * u, z: -z }; this.gDado.position.set(this.gDado.userData.x, this.gDado.userData.y, -z); if (this.faseDado !== "oculto") this.gDado.scale.setScalar(this.lado); return;
    }
    const lw = W - izq - der, lh = H - arriba - abajo, px = lim(Math.min(lw * 0.21, lh * 0.22), 48, 124);
    this.lado = px * u;
    this.gDado.userData = { x: 0, y: (-lh / 2 + Math.max(px * 1.25, lh * 0.17)) * u, z: -z };
    this.pxDado = px;
    this.altoDado = Math.max(1, (lh * 0.93 + this.gDado.userData.y / u - lh / 2) / px - 1.15); // hasta dónde sube sin salirse
    this.gDado.position.set(this.gDado.userData.x, this.gDado.userData.y, -z);
    if (this.faseDado !== "oculto") this.gDado.scale.setScalar(this.lado);
  }
  // ---------- duelo de dados: el mundo se esconde (detrás se ve la escena de Duelo.jsx) y quedan los dos dados ----------
  arena(si) { if (!si && !this.enArena) return; if (si) this.aliviar(); else this.fuera = null; const cam = this.mesa.camara.children; if (si) this.veian = cam.filter((o) => o.visible); else for (const o of this.veian || []) o.visible = true; this.enArena = this.tirada.sinSello = si; this.tirada.piso = -99; this.mesa.mundo.visible = !si; this.puesto = null; this.limpiarArena(); this.campo.abrir(si); manos.manda = si && !this.quieto; this.capas(si); this.dentro.visible = si; this.ruedo.parar(); if (!si) { this.encima?.remove(); this.encima = null; } if (!si) { this.dado.material = this.carasRojas; this.faseDado = "oculto"; this.gDado.visible = this.velo2.visible = false; this.apagarPuntos(); } this.sitioDado(); this.mesa.pedir(); }
  limpiarArena() { if (this.enArena) this.campo.turno(null); for (const o of this.fijos || []) { o.removeFromParent(); o.traverse((x) => { if (x.userData.propio) x.material.dispose(); }); } this.fijos = []; }
  /** El dragón que lanza el fuego: en el duelo, el de esa mitad del campo; si no, el de jade. */
  get dragonDado() { return this.enArena ? (this.campo.ok ? this.campo : null) : this.tirada.cine?.ok ? this.tirada.cine : null; }
  /** Dónde cabe el dragón, en lados del dado y desde su sitio: centro del anillo, ancho del dragón y tamaño del dado dentro. Si cambia el hueco libre, se desliza (`dt`). */
  nido(dt = 0) {
    const { arriba = 0, abajo = 0, izq = 0, der = 0 } = this.libre, W = this.mesa.w || 1, H = this.mesa.h || 1, px = this.pxDado, u = this.lado / px, d = this.gDado.userData, lw = W - izq - der, lh = H - arriba - abajo, alto = Math.min(lh * 1.26, lw * 1.12 * 1.536), ancho = alto / 1.536, cine = !!this.dragonDado, cx = izq + lw / 2;
    if (this.enArena && this.puesto != null) return this.nidoDuelo(dt, cine);
    const meta = [cx, arriba + Math.max(lh / 2, alto / 2) + 0.059 * alto, ancho], n = (this.nidoPx ||= [...meta]), k = 1 - Math.exp(-dt * 7); for (let i = 0; i < 3; i++) n[i] += (meta[i] - n[i]) * k;
    if (cine) { const c = encuadre(W, H, this.azul ? 1 : 0), [ox, oy] = this.corrido(); return { pantalla: c, x: (c.dadoX * W + ox - (W / 2 + d.x / u)) / px, y: (H / 2 - d.y / u - c.dadoY * H - oy) / px, ancho: (c.w * W) / px, anchos: 1, dado: Math.max(0.85, (Math.min(W, H) * 0.2) / px), radio: (Math.min(W, H) * 0.125) / H, cabeza: this.sitioCabeza(cx, arriba, lw, lh) }; }
    const [ox, oy] = this.corrido(); return { x: (n[0] + ox - (W / 2 + d.x / u)) / px, y: (H / 2 - d.y / u - n[1] - oy) / px, ancho: n[2] / px, anchos: 1, dado: Math.max(0.85, (n[2] * 0.21) / px), cabeza: this.sitioCabeza(cx, arriba, lw, lh) };
  }
  /** En el duelo, el dragón ataca dentro de la mitad de quien tira y el dado flota en su llamarada, hacia el rayo. */
  nidoDuelo(dt, cine) {
    const W = this.mesa.w || 1, H = this.mesa.h || 1, px = this.pxDado, u = this.lado / px, d = this.gDado.userData, k = this.puesto, alto = W < H * 0.9, aw = cine ? (alto ? Math.min(W * 0.9, H * 0.4) : H * 0.72) : alto ? W * 0.62 : Math.min(W * 0.4, H * 0.62);
    const suyo = this.dragonDado === this.campo, sitio = encaje(W, H, k, false).dado, x = W * (suyo ? sitio[0] : alto ? (k ? 0.4 : 0.6) : k ? 0.67 : 0.33), y = H * (suyo ? sitio[1] : alto ? (k ? 0.4 : 0.86) : cine ? 0.7 : 0.55), [ox, oy] = this.corrido();
    return { x: (x + ox - (W / 2 + d.x / u)) / px, y: (H / 2 - d.y / u - y - oy) / px, ancho: aw / px, anchos: cine ? (W * 1.3) / aw : 1, dado: Math.max(0.85, (aw * 0.205) / px), radio: (aw * 0.128) / H, cabeza: this.sitioCabeza(x, alto ? (k ? 0 : H * 0.5) : 0, alto ? W * 0.8 : W * 0.46, alto ? H * 0.5 : H) };
  }
  /** Lo que la cámara ya va desplazada (px) para centrar la escena en el hueco libre. */
  corrido() { const v = this.mesa.camara.view; return v?.enabled ? [v.offsetX, v.offsetY] : [0, 0]; }
  sitioCabeza(cx, arriba, lw, lh) { const { px, x, y } = { px: this.pxDado, x: this.gDado.userData.x, y: this.gDado.userData.y }, u = this.lado / px, W = this.mesa.w || 1, H = this.mesa.h || 1, lado = Math.min(lh * 1.02, lw * 1.12), [ox, oy] = this.corrido(); return { x: (cx + ox - lado * 0.06 - (W / 2 + x / u)) / px, y: (H / 2 - y / u - oy - (arriba + (lw > lh ? lh * 0.5 : lh * 0.42))) / px, lado: lado / px }; }
  /** En el duelo, el dado lo lleva y lo lanza el personaje (manos.js); no hay dragón que lo sople. */
  get enMano() { return this.enArena && this.puesto != null && !this.quieto; }
  /** Pone el dado entre las manos de quien tira. Devuelve [x, y, tamaño], en lados del dado y desde su sitio en la mesa. */
  sitioMano() {
    const M = manos[this.puesto], px = this.pxDado, W = this.mesa.w || 1, H = this.mesa.h || 1, u = this.lado / px, g = this.gDado.userData, [ox, oy] = this.corrido(); if (performance.now() - M.t > 4000) return [0, 0, 1];
    return [(M.x + ox - W / 2 - g.x / u) / px, (H / 2 - M.y - oy - g.y / u) / px, Math.max(34, M.r * 1.75) / px];
  }
  /** La llama que envuelve el dado: va hacia donde vuela (`vx`, `vy`, hacia abajo). */
  arder(vx, vy, op) { const d = this.dado.position, W = this.mesa.w || 1, H = this.mesa.h || 1, px = this.pxDado, u = this.lado / px, g = this.gDado.userData, [ox, oy] = this.corrido(); this.campo.cola.cometa((d.x * px - ox + W / 2 + g.x / u) / W, (H / 2 - g.y / u - oy - d.y * px) / H, (this.dado.scale.x * px * 0.62) / H, vx, vy, this.puesto, this.t, op, -0.6); }
  /** Repite `fn(segundos, dt)` en cada fotograma hasta que devuelva false. */
  mientras(fn) { return new Promise((ok) => { let s = 0; const f = (dt) => { s += dt; const sigue = fn(s, dt); if (!sigue) ok(); return sigue; }; this.vivos.add(f); this.mesa.pedir(); }); }
  /** Lo arroja a su sitio: tiembla en sus manos, sale en un arco corto, gira en el aire rodeado de su elemento, cae a plomo, rompe el suelo, rebota y se asienta. Todo dentro de la mitad de quien tira. `meta`: con qué postura acaba. */
  async arrojar(meta, fuerza, alGolpe) {
    const d = this.dado, T = this.tirada, M = manos[this.puesto], k = this.puesto, R = this.ruedo, gesto = this.campo.aliento.gesto, eje = new Vector3(-1, k ? -0.55 : 0.55, 0.3).normalize(), q = new Quaternion(), qi = new Quaternion(), de = new Quaternion();
    const F = this.creceDado() * 0.94, piso = -cuelga(meta) * F, SUBE = 0.36, GIRA = 0.5, CAE = 0.14, PARA = 0.05, B1 = 0.34, B2 = 0.2, FIN = SUBE + GIRA + CAE + PARA + B1 + B2 + 0.12, QUEDA = 1.45, vueltas = (2 + Math.round(fuerza)) * TAU + QUEDA, tAire = SUBE + GIRA + CAE, sesga = k || (this.mesa.w || 1) < (this.mesa.h || 1) * 0.9 ? 0 : (0.32 * this.mesa.w) / this.mesa.h; // `sesga`: el dado de fuego baja a lo largo de la frontera, siempre a la misma distancia
    let sale = null, n = 0, p0 = [0, 0, 1], xa = 0, ya = 0, h = 0.5;
    R.empezar(k, piso, F); T.piso = piso - F * 0.12; M.suelta = false; M.va = true; this.campo.golpe(0.6);
    await this.mientras((s, dt) => {
      if (sale == null && (M.suelta || s > 1.3 || (s > 0.45 && this.pasado()))) { // sale de sus manos; antes, si el salto ya lo lleva a la raya
        sale = s; p0 = [d.position.x, d.position.y, d.scale.x]; de.copy(d.quaternion); h = this.techoDado(F) - 0.05; alGolpe?.(-1); alGolpe?.(-5); for (const c of document.querySelectorAll(".vj-frente .vj-caja")) c.classList.add("es-ida"); this.campo.golpe(1.2); this.sacudir(0.05, 260); T.soltarChispas(p0[0], p0[1], 0.7, 0.3);
      }
      const a = d.position.x, b = d.position.y, c = suave(lim(s / 0.7, 0, 1)); let brasa = 0, vx = 0, vy = 1;
      if (sale == null) { const [x, y, e] = this.sitioMano(), v = 0.05 * c * e; d.position.set(x + (Math.random() - 0.5) * v, y + (Math.random() - 0.5) * v, 0); d.scale.setScalar(e * (1 + 0.1 * c)); d.quaternion.premultiply(q.setFromAxisAngle(eje, (1 + 9 * c) * dt)); brasa = 0.4 * c; gesto.set(c, 0, c * 0.5); T.luz.visible = false; }
      else {
        const r = s - sale, p = lim(r / SUBE, 0, 1), aire = lim((r - SUBE) / GIRA, 0, 1), cae = lim((r - SUBE - GIRA) / CAE, 0, 1), b1 = lim((r - tAire - PARA) / B1, 0, 1), b2 = lim((r - tAire - PARA - B1) / B2, 0, 1), posa = r - tAire;
        // El giro: rápido y seguido en el aire; choca de canto y, al rebotar, vuelca sobre la cara que ha salido
        const an = posa < 0 ? vueltas + (QUEDA - vueltas) * lim(r / tAire, 0, 1) : posa < PARA ? QUEDA : b1 < 1 ? QUEDA + (0.2 - QUEDA) * b1 : 0.2 * (1 - suave(b2)) * Math.cos(b2 * 5);
        qi.setFromAxisAngle(eje, an).multiply(meta); if (p < 1) { q.copy(de).premultiply(new Quaternion().setFromAxisAngle(eje, -vueltas * p * (SUBE / tAire))); d.quaternion.copy(q).slerp(qi, suave(p)); } else d.quaternion.copy(qi);
        const e = p < 1 ? p0[2] + (F * 1.04 - p0[2]) * (1 - (1 - p) ** 1.7) : F * (1.04 - 0.04 * suave(cae)), pie = piso + cuelga(d.quaternion) * e; let x = p0[0] * (1 - p) ** 1.25; // al posarse, la punta de abajo toca siempre el suelo
        const y = p < 1 ? p0[1] + (h - p0[1]) * (1 - (1 - p) ** 2) : posa < 0 ? h + 0.05 * Math.sin(aire * Math.PI) + (pie - h) * cae ** 2 : pie + (b1 < 1 ? 4 * 0.36 * F * b1 * (1 - b1) : 4 * 0.07 * F * b2 * (1 - b2));
        x -= sesga * Math.max(0, y) * suave(p); d.position.set(x, p < 1 ? Math.min(y, this.techoDado(e, x)) : y, 0); d.scale.setScalar(e); vx = x - a; vy = b - d.position.y;
        brasa = posa < 0 ? 0.24 + 0.4 * cae : 0.85 * (1 - lim(posa / 0.28, 0, 1)); const L = Math.hypot(vx, vy) || 1; xa += (vx / L - xa) * 0.3; ya += (vy / L - ya) * 0.3; vx = posa < 0 ? xa : 0; vy = posa < 0 ? ya : 1;
        gesto.set(0, Math.max(0, 1 - r / 0.9), 0.3 * Math.max(0, 1 - r)); const toca = b2 >= 1 ? 3 : b1 >= 1 ? 2 : posa >= 0 ? 1 : 0;
        while (n < toca) { alGolpe?.(n); if (!n) { R.romper(this.salio === 6 ? 1.2 : 1); T.soltarChispas(0, piso + 0.1, 1.1, 0.55); this.campo.golpe(1.5); this.sacudir(this.salio === 6 ? 0.2 : 0.15, 420); this.fondo.fogonazo(this.azul ? "#8fd0ff" : "#ffcf80", 0.45); } else if (n === 1) { this.sacudir(0.05, 180); T.soltarChispas(0, piso + 0.1, 0.45, 0.45); } n++; }
        const vuela = suave(p) * (1 - lim((posa + 0.03) / 0.12, 0, 1)); R.anillo(vuela, x, y, e, vuela * 0.8 + 0.8 * lim(posa / 0.1 + 1, 0, 1) * (1 - vuela) * 0.6);
        R.poner({ nace: posa < 0 ? 0 : 1 - (1 - lim(posa / 0.22, 0, 1)) ** 3, calor: posa < 0 ? 0 : 0.55 + 1.1 * (1 - lim(posa / 0.9, 0, 1)) ** 1.6, ola: lim(posa / 0.55, 0, 1), sombra: posa < 0 ? 0.75 * suave(p) : 1, alto: Math.max(0, y - pie) });
        const g = lim(posa / 0.6, 0, 1); if (g > 0 && g < 1) T.brillar(this.t, 0, piso * 0.5, 5.2, { golpe: g, fuerza: 0.7 }); else T.luz.visible = false;
        if (r >= FIN) sale = Infinity;
      }
      this.arder(vx, vy, brasa); for (const m of d.material) m.emissiveIntensity = 0.3 + brasa * 0.3; return sale !== Infinity;
    });
    gesto.set(0, 0, 0); this.campo.cola.parar();
  }
  /** ¿Las manos llevan ya el dado más allá de su mitad? */
  pasado() { const [x, y, e] = this.sitioMano(); return y > this.techoDado(e, x) - 0.12; }
  /** Hasta dónde puede subir el dado (en lados, desde su sitio) sin pasar a la otra mitad ni salirse por arriba. */
  techoDado(F, x = null) {
    const W = this.mesa.w || 1, H = this.mesa.h || 1, px = this.pxDado, k = this.puesto, alto = W < H * 0.9, [sx, sy] = sitioDuelo(k, W, H), raya = (0.5 + (sx + ((x || 0) * px) / W - 0.5) * (alto ? 0.28 : 1 / 0.32)) * H, cabe = k ? sy * H - F * px * 0.8 - 4 : sy * H - Math.max(raya + F * px * (alto ? 0.65 : (0.75 * H) / (0.32 * W)), F * px * 0.8) - 4; // `raya`: la frontera de campo.js en la vertical del dado
    return x == null ? lim(cabe / px, 0.12, F * (k ? 0.62 : alto ? 0.2 : 1)) : cabe / px - 0.05;
  }
  /** Cuánto crece el dado para enseñar lo que ha salido. */
  creceDado() { return this.puesto != null ? CRECE : Math.min(1.7, 1 + this.altoDado * 0.28); }
  /** En qué capas de la cámara va cada pieza del dado mientras dura el duelo: 1, lo de detrás; 2, el dado; 3, lo de delante. El dado sigue además en la normal (0), por si la de delante fallara. */
  capas(si) {
    this.gDado.traverse((x) => x.layers.set(0)); if (!si) { for (const o of this.campo.cola.piezas) o.layers.set(0); return; }
    this.dado.traverse((x) => x.layers.enable(2)); this.ruedo.g.traverse((x) => { if (x.userData.capa) x.layers.set(x.userData.capa); }); this.tirada.chispas.layers.set(1); this.campo.cola.piezas.forEach((o, i) => o.layers.set(i ? 9 : 1)); // la llama, solo por detrás: por delante velaba el dado (la 9 no la mira nadie)
  }
  /** Los dados del duelo, el que vuela y los ya posados, se pintan aparte, en un lienzo por delante de los luchadores, de sus rocas y de los carteles: nada los tapa. Si gira deprisa, el dado se pinta varias veces dentro del mismo fotograma y se promedia: es el barrido de una cámara de verdad.
   *  Ojo: `setScissor` va en píxeles CSS (three los multiplica por la densidad) y la vista no se toca. Ponerla en píxeles del lienzo pintaba el dado fuera de la pantalla en todos los móviles. */
  pintarEncima() {
    const m = this.mesa, vuela = this.enArena && this.faseDado !== "oculto", posados = this.enArena ? this.fijos.filter((o) => o.visible) : [];
    if (!vuela && !posados.length) { this.giroAntes = null; if (this.encima && !this.vacio) { this.vacio = true; this.encima.width = 1; } return; }
    const r = m.renderer, l = r.domElement, w = l.width, h = l.height, c = m.camara; if (!w || !h) return;
    if (!this.encima) { this.encima = document.createElement("canvas"); this.encima.className = "vj-dado-encima"; this.encima.setAttribute("aria-hidden", "true"); (m.canvas.closest(".es-duelo") || document.body).append(this.encima); m.escena.traverse((o) => { if (o.isLight) for (const n of [1, 2, 3]) o.layers.enable(n); }); }
    const o = this.encima, x = o.getContext("2d"); if (!x) return; // sin memoria para otro lienzo: queda el de la escena normal
    const quietos = !vuela && !this.quieto && posados.map((g) => `${g.position.x.toFixed(3)},${g.position.y.toFixed(3)},${g.scale.x.toFixed(3)},${g.rotation.z.toFixed(2)}`).join() + w; if (quietos && quietos === this.quietos && ++this.saltados < 3 && !this.vacio) return this.encoger(posados); this.quietos = quietos; this.saltados = 0; // ya posados basta con uno de cada tres: solo late su brasa
    if (o.width !== w || o.height !== h) { o.width = w; o.height = h; } this.vacio = false; const tras = document.querySelector(".vj-frente.es-escoge") ? "1" : ""; if (o.style.zIndex !== tras) o.style.zIndex = tras; // al elegir bola, los dados quedan detrás de las bolas
    const sombra = r.shadowMap.autoUpdate, d = this.dado, W = m.w, H = m.h, f = w / W;
    const marco = (g, y, radio) => { const p = m.aPantalla(0, y, 0, g); return [p.x - radio, p.y - radio, p.x + radio, p.y + radio]; }, corta = ([a, b, e, i]) => { const x0 = lim(Math.floor(a), 0, W), y0 = lim(Math.floor(b), 0, H), x1 = lim(Math.ceil(e), 0, W), y1 = lim(Math.ceil(i), 0, H); return [x0, y0, x1 - x0, y1 - y0]; };
    // Todo se pinta en el lienzo de la montaña (que luego repinta su escena encima) y se copia una sola vez al de delante
    const limpia = r.autoClear, ve = ([a, b, an, al]) => r.setScissor(a, H - b - al, an, al), junta = [W, H, 0, 0], anota = ([a, b, an, al]) => { if (an < 1 || al < 1) return; junta[0] = Math.min(junta[0], a); junta[1] = Math.min(junta[1], b); junta[2] = Math.max(junta[2], a + an); junta[3] = Math.max(junta[3], b + al); };
    const pinta = (capas, caja) => { if (caja[2] < 1 || caja[3] < 1) return; anota(caja); c.layers.mask = capas; ve(caja); r.clearDepth(); r.render(m.escena, c); };
    r.shadowMap.autoUpdate = false; r.autoClear = false; r.setScissorTest(true);
    let barrido = null, p, px, e, todo; if (vuela) {
      p = m.aPantalla(d.position.x, d.position.y, 0, this.gDado); px = this.pxDado; e = d.scale.x * px; const s = m.aPantalla(0, 0, 0, this.gDado), G = Math.max(px * 3.1, e * 1.9); todo = corta([Math.min(p.x, s.x) - G, Math.min(p.y, s.y) - G, Math.max(p.x, s.x) + G, Math.max(p.y, s.y) + G]);
      const antes = this.giroAntes, giro = antes ? d.quaternion.angleTo(antes.q) : 0, k = Math.min(0.42, 0.24 / (giro || 1)), N = this.quieto || this.ahorro > 1 || this.faseDado !== "rodando" || giro < 0.09 || giro > 2.4 ? 1 : lim(Math.ceil((giro * k) / 0.045), 2, this.movil ? 6 : 8);
      if (N > 1) { // primero las posturas del giro, que se suman aparte
        const q = d.quaternion.clone(), pos = d.position.clone(), R = e * 1.05 + Math.hypot(pos.x - antes.p.x, pos.y - antes.p.y) * px, caja = corta([p.x - R, p.y - R, p.x + R, p.y + R]), bw = Math.round(caja[2] * f), bh = Math.round(caja[3] * f);
        if (bw > 0 && bh > 0) {
          for (const g of posados) g.visible = false; const B = (this.barrido ||= new Barrido(r)); r.setScissorTest(false); B.empezar([Math.round(caja[0] * f), h - Math.round((caja[1] + caja[3]) * f), bw, bh]); r.setScissorTest(true); ve(caja); c.layers.mask = 4;
          for (let i = 0; i < N; i++) { const t = (k * i) / (N - 1); d.quaternion.copy(q).slerp(antes.q, t); d.position.copy(pos).lerp(antes.p, t * Math.min(1, (0.12 * e) / (k * px * Math.hypot(pos.x - antes.p.x, pos.y - antes.p.y) || 1))); /* corrido, lo justo: más lo volvería transparente */ c.layers.mask = 4; r.clear(); r.render(m.escena, c); B.sumar(1 / N); }
          d.quaternion.copy(q); d.position.copy(pos); for (const g of posados) g.visible = true; barrido = caja;
        }
      }
    }
    ve([0, 0, W, H]); r.clear();
    for (const g of posados) { const otros = posados.filter((o) => o !== g), se = this.gDado.visible; for (const o of otros) o.visible = false; this.gDado.visible = false; const cola = this.campo.cola.piezas.map((o) => [o, o.visible]); for (const [o] of cola) o.visible = false; pinta(6, corta(marco(g, 0, (this.pxDado * g.scale.x * 3.1) / this.lado))); for (const o of otros) o.visible = true; this.gDado.visible = se; for (const [o, v] of cola) o.visible = v; }
    if (vuela) {
      for (const g of posados) g.visible = false;
      if (!barrido) pinta(14, todo); else { pinta(2, todo); pinta(4, barrido); /* debajo, el dado de ahora, macizo: nunca se transparenta y sus puntos se leen aun girando */ this.barrido.poner(0.6, barrido, W, H); pinta(8, todo); }
      for (const g of posados) g.visible = true; this.giroAntes = { q: d.quaternion.clone(), p: d.position.clone() };
    } else this.giroAntes = null;
    x.clearRect(0, 0, w, h); if (junta[2] > junta[0]) { const X = Math.round(junta[0] * f), Y = Math.round(junta[1] * f), an = Math.min(w, Math.round(junta[2] * f)) - X, al = Math.min(h, Math.round(junta[3] * f)) - Y; if (an > 0 && al > 0) x.drawImage(l, X, Y, an, al, X, Y, an, al); }
    r.autoClear = limpia;
    c.layers.set(0); r.setScissorTest(false); r.setScissor(0, 0, W, H); r.shadowMap.autoUpdate = sombra; this.encoger(posados);
  }
  /** Dice al campo dónde está el dado de cada uno: el rayo se curva y lo rodea, así nunca pisa el color del otro, tampoco mientras vuela. */
  cercar(dt) {
    if (!this.enArena) return; const m = this.mesa, f = m.renderer.domElement.width / (m.w || 1);
    for (const k of [0, 1]) {
      const z = this.campo.u.dados.value[k], vuela = this.puesto === k && this.faseDado !== "oculto" && this.gDado.visible, g = vuela ? this.gDado : this.fijos.find((o) => o.visible && o.userData.k === k), c = vuela ? this.dado : g?.userData.dado; if (!c) { z.z = this.quieto ? 0 : z.z * Math.exp(-dt * 7); continue; }
      const p = m.aPantalla(c.position.x, c.position.y, 0, g), R = (this.pxDado * ((c.scale.x * g.scale.x) / this.lado) * 0.9 + 5) * f; /* girando, la punta llega a √3/2 del lado, y algo más por la perspectiva */ z.set(p.x * f, (m.h - p.y) * f, Math.max(R, z.z * Math.exp(-dt * 7)));
    }
  }
  /** En la escena normal los dados van un poco más pequeños: quedan justo detrás de los de delante, sin asomar, y si aquellos fallaran seguirían a la vista. */
  encoger(posados) { this.tallas = [this.dado, ...posados.map((g) => g.userData.dado)].filter(Boolean).map((o) => { const e = o.scale.clone(); o.scale.multiplyScalar(0.92); return [o, e]; }); }
  devolverTalla() { for (const [o, e] of this.tallas || []) o.scale.copy(e); this.tallas = null; }
  /** Prepara el dado de quien tira: 0, rojo; 1, azul. */
  ponerDado(k) { this.puesto = k; this.campo.turno(k); this.dado.material = k ? (this.carasAzules ||= this.hacerCaras(LACA.azul)) : this.carasRojas; this.dentro.material.color.set(k ? "#0a2a8c" : "#7a0f0a"); this.gDado.position.set(0, 0, -5); }
  /** Deja en la mesa el dado que acaba de salir, con sus puntos encendidos, y libera el otro. */
  fijarDado() {
    this.campo.turno(null);
    for (const o of this.fijos) o.visible = true;
    const c = this.dado.clone(), g = new Group(); c.children.forEach((o, i) => { const de = this.dado.children[i]; if (this.ascuas.includes(de)) { o.material = de.material.clone(); o.userData.propio = true; o.visible = de.visible; } });
    { const de = c.children[this.dado.children.indexOf(this.dentro)]; de.material = de.material.clone(); de.userData.propio = true; }
    const F = this.dado.scale.x; if (!this.ruedo.g.visible) this.ruedo.empezar(this.puesto, -cuelga(this.dado.quaternion) * F, F); this.ruedo.poner({ nace: 1, calor: 0.55, sombra: 1 }); g.add(this.ruedo.copia()); this.ruedo.parar(); g.userData.dado = c; // se queda sobre el suelo que ha roto
    g.add(c); g.position.copy(this.gDado.position); g.scale.copy(this.gDado.scale); g.userData.k = this.puesto; c.traverse((o) => { o.layers.set(0); o.layers.enable(2); }); this.mesa.camara.add(g); this.fijos.push(g); this.faseDado = "oculto"; this.gDado.visible = this.velo2.visible = false; this.apagarPuntos();
  }
  /** Para el choque los dos dados se apartan, más pequeños: cada uno junto a su número y en su campo (v67-viaje-duelo.css los coloca igual). */
  enfrentar(espejo = -1) { // `espejo`: quien devuelve el golpe; su dado deja el sitio al espejo
    const m = this.mesa, W = m.w || 1, H = m.h || 1, u = (10 * Math.tan((m.camara.fov * Math.PI) / 360)) / H, sitio = [0, 1].map((k) => sitioDuelo(k, W, H, CRECE * 0.73, W < H * 0.9 ? 0.045 : 0.008)); // se apartan de la mano que lanza
    if (this.fijos.length > 1) this.campo.golpe(1.3); // el rayo chispea entre los dos
    this.fijos.forEach((g, n) => { if (g.userData.aparte) return; g.userData.aparte = true; const i = g.userData.k ?? n, [x, y] = sitio[i], a = g.position.clone(), b = a.clone().set((x - 0.5) * W * u, (0.5 - y) * H * u, a.z), e = g.scale.x; m.paso(this.quieto ? 1 : 420, (t) => { const k = suave(t); g.position.lerpVectors(a, b, k); g.position.y += Math.sin(Math.PI * k) * e * 0.35; g.scale.setScalar(Math.max(0.001, e * (1 - (i === espejo ? 1 : 0.27) * k))); g.rotation.z = Math.sin(Math.PI * k) * (i ? -0.3 : 0.3); for (const o of g.children) if (o.userData.ruedo) { o.material.uniforms.op.value = 1 - k; o.visible = k < 1; } }); });
  }
  /** El vendaval del abanico se lleva el dado ya tirado de `k`, hacia fuera de su propio campo: el de hielo, por arriba; el de fuego, por abajo. */
  soplar(k) {
    const g = this.fijos.find((o) => (o.userData.k ?? 0) === k); if (!g) return; const a = g.position.clone(), e = g.scale.x, fuera = () => { this.fijos = this.fijos.filter((o) => o !== g); g.removeFromParent(); g.traverse((x) => { if (x.userData.propio) x.material.dispose(); }); this.mesa.pedir(); };
    if (this.quieto) return fuera(); for (const o of g.children) if (o.userData.ruedo) o.visible = false; this.mesa.paso(1150, (t) => { const q = t * t; g.position.set(a.x + Math.sin(t * 13) * e * 0.9 * t, a.y + (k ? 1 : -1) * q * e * 7, a.z); g.rotation.set(t * 9, t * 14, t * 5); g.scale.setScalar(Math.max(0.001, e * (1 - q * 0.75))); if (t >= 1) fuera(); });
  }
  /** Se acaba el duelo: el dragón de `k` se queda con el campo y los dados, que ya no cuentan nada, se van. */
  async premiar(k) {
    this.reponer();    this.campo.ganar(k); if (this.quieto) { for (const g of this.fijos) g.visible = false; return this.mesa.pedir(); }
    const es = this.fijos.map((g) => g.scale.x); for (const g of this.fijos) for (const o of g.children) if (o.userData.ruedo) o.visible = false; await this.mesa.paso(380, (t) => this.fijos.forEach((g, i) => { g.scale.setScalar(Math.max(0.001, es[i] * (1 + 0.5 * t) * (1 - t * t))); g.rotation.y = t * 3; if (t >= 1) g.visible = false; }));
  }
  /** ¿Tira el del dragón de hielo? En el duelo, el lado de la derecha; en su turno, los jugadores pares. */
  get azul() { return this.enArena ? this.puesto === 1 : this.dragonDe === 1; }
  /** Hay una pregunta en pantalla: la montaña va a media marcha y aprovecha para dejar listo lo que hará falta al tirar (así nada se carga a mitad de la animación). */
  /** Cuánto corre el tiempo de la escena: 1, lo normal. */
  prisa = 1;
  leer(si) { this.calma = si && !this.quieto; if (!si) return; clearTimeout(this.prepara); this.prepara = setTimeout(() => this.adelantar(), 400); } // si se contesta deprisa, sigue mientras el dado espera
  /** Una animación tapa la montaña entera (Cinematica.jsx). */
  tapar(si) { this.tapada = si; this.mesa.pedir(); }
  /** Las láminas grandes del valle salen de la memoria gráfica mientras dura el duelo en el móvil, que es cuando más hace falta: si se acaba, el navegador cierra la página. */
  aliviar() {
    if (!this.movil || this.fuera) return; const usa = new Set(), de = (g, f) => g.traverse((o) => { for (const x of [].concat(o.material || [])) { for (const n in x) if (x[n]?.isTexture) f(x[n]); for (const n in x.uniforms) { const v = x.uniforms[n].value; if (v?.isTexture) f(v); } } });
    de(this.mesa.camara, (t) => usa.add(t)); this.fuera = new Set(); de(this.mesa.mundo, (t) => { const i = t.image; if (!usa.has(t) && !t.isRenderTargetTexture && !t.isVideoTexture && !t.isDataTexture && i && (i.naturalWidth || 0) * (i.naturalHeight || 0) > 9e5) this.fuera.add(t); }); for (const t of this.fuera) t.dispose();
  }
  /** Y vuelven, de una en una, cuando el duelo se acaba. */
  reponer() { const l = [...(this.fuera || [])], m = this.mesa; this.fuera = null; const una = () => { const t = l.shift(); if (!t || m.muerta || m.perdido || !this.enArena) return; m.renderer.initTexture(t); this.repone = setTimeout(una, 90); }; this.repone = setTimeout(una, 420); /* cuando acaba el salto de los dados */ }
  adelantar() {
    const m = this.mesa, r = m.renderer, T = this.tirada; if (m.muerta || m.perdido || !this.lista) return; this.carasAzules ||= this.hacerCaras(LACA.azul);
    const subida = (this.subidas ||= new WeakSet()), falta = [], mira = (t) => { if (t?.isTexture && !t.isRenderTargetTexture && !t.isVideoTexture && !t.isFramebufferTexture && t.image && !subida.has(t)) falta.push(t); }, de = (x) => { for (const n in x) if (x[n]?.isTexture) mira(x[n]); for (const n in x.uniforms) mira(x.uniforms[n].value); };
    mira(T.cine?.hojas?.[0]); mira(this.campo.aliento.u.niebla.value); mira(this.campo.aliento.chorros?.[0]); this.gDado.traverse((o) => { if (o.material) [].concat(o.material).forEach(de); }); /* lo de la primera tirada, por delante */ [...(T.cine?.hojas || []), ...(this.campo.aliento.chorros || []), ...(T.laminas || [])].forEach(mira); this.carasAzules.forEach(de); m.camara.traverse((o) => { if (o.material) [].concat(o.material).forEach(de); });
    const una = () => { if (m.muerta || m.perdido) return; if (this.faseDado === "rodando" || this.enArena || this.tapada) { this.prepara = setTimeout(una, 400); return; } const t = falta.shift(); if (!t) { if (!this.estrenado) { this.estrena = true; m.pedir(); } return; } let n = 0; for (let x = t; x && n < 3; x = n < 3 ? falta.shift() : null) if (!subida.has(x)) { subida.add(x); r.initTexture(x); n++; } this.prepara = setTimeout(una, 40); }; una();
  }
  /** La primera vez que se pinta algo, la tarjeta gráfica acaba de prepararlo y se para un momento. Aquí se pinta todo lo de la tirada antes de que haga falta, una pieza por fotograma y en un solo píxel, que la escena tapa enseguida. */
  estrenar() {
    const m = this.mesa, r = m.renderer, c = m.camara; if (!this.piezas) { const una = new Set(); this.piezas = []; this.turnos = []; c.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isPoints) return; this.piezas.push(o); const x = [].concat(o.material)[0], n = x.fragmentShader || x.type + Object.keys(x).filter((k) => x[k]?.isTexture || x[k] === true || (typeof x[k] === "number" && x[k] > 0)).join(); if (!una.has(n)) { una.add(n); this.turnos.push(o); } }); }
    const o = this.turnos.shift(); if (!o) { this.estrena = false; this.estrenado = true; this.piezas = null; (this.foto ||= new Foto(m)).estrenar(); return; }
    const antes = [], pon = (x, si) => { antes.push([x, x.visible]); x.visible = si; }, limpia = r.autoClear, sombra = r.shadowMap.autoUpdate, x = this.dado.material;
    for (const q of this.piezas) pon(q, q === o); for (let q = o; q && q !== c; q = q.parent) pon(q, true); pon(m.mundo, false); r.shadowMap.autoUpdate = false; r.setScissorTest(true); r.setScissor(0, 0, 1, 1);
    try { this.dado.material = this.carasAzules; r.render(m.escena, c); } finally { this.dado.material = x; for (const [q, v] of antes.reverse()) q.visible = v; r.shadowMap.autoUpdate = sombra; r.setScissorTest(false); r.setScissor(0, 0, m.w, m.h); r.autoClear = limpia; }
  }
  mostrarDado(k) {
    if (k != null) this.dragonDe = k; if (!this.enArena) this.dado.material = this.azul ? (this.carasAzules ||= this.hacerCaras(LACA.azul)) : this.carasRojas;
    const z = this.selloDado; this.dado.scale.setScalar(1); this.apagarPuntos(); this.faseDado = "espera"; this.nidoPx = null; this.duerme = this.velando = 0; this.tirada.colorear(this.azul ? -1 : 1); if (this.dragonDado && !this.enArena) for (const o of this.fijos || []) o.visible = false; /* en el duelo, el dado del otro se queda a la vista: hay que ganarle */ this.gDado.visible = true; this.sitioDado(); this.tirada.quieta(); this.tirada.chispas.visible = false; Object.assign(z, { op: 0.95, abre: 0, onda: 0, v: 0.35, fin: null });
    this.mesa.paso(620, (t) => { const q = lim(t / 0.62, 0, 1), k = q < 1 ? 1 - Math.exp(-6 * q) * Math.cos(q * 9) : 1; z.abre = suave(t) * 1.12; this.brota = k; this.gDado.scale.setScalar(this.enMano ? this.lado : Math.max(0.001, this.lado * k)); if (this.quieto) this.tirada.sellar(z.op, z.abre, 0, 0); });
  }
  apagarPuntos() { for (const o of this.ascuas) { o.visible = false; o.material.opacity = 0; } }
  agitar(si) { this.agita = si ? 1 : 0; this.mesa.pedir(); }
  /** Lanza el dado: el sello se enciende y carga, el dado sale en espiral con dos dragones detrás, flota un instante ante la cámara, cae como un rayo, bota, duda sobre una arista y enciende uno a uno los puntos de `valor`.
   *  `alGolpe(n)`: −1 al salir, 0–2 en cada golpe y 10 + i cuando se enciende el punto i. */
  async lanzar(valor, fuerza = 0.5, alGolpe) {
    this.faseDado = "rodando"; this.agita = 0; this.salio = valor;
    const d = this.dado, z = this.selloDado, T = this.tirada, de = d.quaternion.clone(), fin = new Quaternion().setFromUnitVectors(new Vector3(...NORMALES[valor]), new Vector3(0, 0, 1)), inclina = new Quaternion().setFromEuler(new Euler(0.2, -0.24, 0.03)), meta = inclina.multiply(fin);
    const eje = new Vector3(0.8 + Math.random() * 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), giros = (4 + Math.round(fuerza * 3)) * TAU, q = new Quaternion(), arista = new Vector3(1, 0.25, 0).normalize(), alto = Math.min(this.altoDado - 0.35, 2.7 + fuerza * 1.6), seis = valor === 6, k6 = seis ? 1.25 : 1, lado = Math.random() < 0.5 ? -1 : 1;
    const T0 = 0.18, TA = 0.42, T1 = 0.6, T2 = 0.65, T3 = 0.76, T4 = 0.83, golpes = [T2, T3, 0.965]; let n = 0, salido = false; const vel = this.velo2; vel.visible = !this.quieto;
    const enMano = this.enMano, nido = this.quieto || enMano || !(T.hay || this.dragonDado) ? null : this.nido(), cine = nido && this.dragonDado, abrazado = !!nido && (!!cine || this.duerme > 0.4), R0 = cine ? 0.59 : abrazado ? 0.1 : 0.4, p0 = d.position.clone(), e0 = d.scale.x; let nx = nido ? nido.x : 0, sube = nido ? nido.y : alto, grande = nido ? nido.dado : 2.05, rugido = false, antes = 0, tragado = 1; T.colorear(this.azul ? -1 : 1);
    const donde = (t) => { // [x, y, tamaño] del dado en cada momento; arriba, el centro del anillo del dragón
      if (abrazado && t < T1) { const q = suave(lim(t / 0.1, 0, 1)), f = suave(lim((t - 0.1) / (T1 - 0.1), 0, 1)); return [p0.x + (nx - p0.x) * q, p0.y + (sube + Math.sin(f * Math.PI) * 0.12 - p0.y) * q, (e0 + (grande * (1 + f * 0.25) - e0) * q) * tragado]; }
      const v = lim((t - T0) / (TA - T0), 0, 1), cae = lim((t - T1) / (T2 - T1), 0, 1), aire = t < T1 ? 1 - (1 - v) ** 3 : 1 - cae ** 2, flota = lim((t - TA) / (T1 - TA), 0, 1);
      const y = t < T0 ? -0.2 * Math.sin((Math.PI * t) / T0) : t < T2 ? aire * sube : t < T3 ? Math.sin((Math.PI * (t - T2)) / (T3 - T2)) * alto * 0.17 : t < T4 ? Math.sin((Math.PI * (t - T3)) / (T4 - T3)) * alto * 0.05 : 0;
      return [(t < T1 ? lado * Math.sin(v * TAU) * 0.62 * (1 - v * 0.4) : 0) + (t < T2 ? aire * nx : 0), y + Math.sin(flota * Math.PI) * 0.1, 1 + (t < T2 ? aire : 0) * (grande - 1 + flota * 0.3)];
    };
    if (enMano) await this.arrojar(meta, fuerza, alGolpe);
    const DUR = (CINE.estalla / T1) * 1000, F0 = cine ? CINE.chorro / (DUR / 1000) : abrazado ? 0.2 : 0.42, F1 = cine ? 0.57 : 0.53; let abre = false; let prende = false, quema = false; // el aliento: de F0 a F1
    if (!enMano) await this.mesa.paso(cine ? DUR : (abrazado ? 3900 : nido ? 3700 : 2600) + fuerza * 300, (t) => {
      if (nido) { const N = Object.assign(nido, this.nido(antes ? Math.min(0.05, this.t - antes) : 0)); antes = this.t; nx = N.x; sube = N.y; grande = N.dado; if (cine && cine !== this.campo) { const [dx, dy, dentro] = empuje((t * DUR) / 1000), H = (this.mesa.h || 1) / this.pxDado, W = (this.mesa.w || 1) / this.pxDado, P = N.pantalla, B = cine.boca || P.dado; nx += dx * H * (this.azul ? -1 : 1) + dentro * (B[0] - P.dado[0]) * W; sube += dy * H - dentro * (B[1] - P.dado[1]) * H; tragado = 1 - 0.93 * dentro ** 1.3; if (dentro > 0.985) tragado = 0.001; } }
      if (!salido && t >= T0 * 0.02) { salido = true; alGolpe?.(-1); }
      const [x0, y, e] = donde(t); z.v = t < T0 ? 1 + 9 * (t / T0) : t < T2 ? 7 : 1.2;
      while (n < 3 && t >= golpes[n]) { alGolpe?.(n); if (!n && !this.quieto) { T.soltarChispas(0, -0.45, k6); this.fondo.fogonazo(this.azul ? "#8fd0ff" : "#ffcf80", 0.6); this.sacudir(seis ? 0.2 : 0.13, 480); } n++; }
      const k = t < TA ? 0.66 * (1 - (1 - t / TA) ** 1.8) : t < T1 ? 0.66 + 0.07 * ((t - TA) / (T1 - TA)) : 0.73 + 0.27 * (1 - (1 - lim((t - T1) / (T4 - T1), 0, 1)) ** 2), // arriba el tiempo casi se para
        ap = t < T0 ? 1 - 0.24 * Math.sin((Math.PI * t) / T0) : n && t < T2 + 0.06 ? 1 - 0.3 * Math.sin((Math.PI * (t - T2)) / 0.06) : 1, tiembla = t < T0 ? 0.07 * (t / T0) : 0;
      // La arista: se queda en equilibrio, tiembla y cae del lado bueno
      const w = lim((t - T4 + 0.09) / 0.11, 0, 1), x = lim((t - 0.915) / 0.05, 0, 1), beta = suave(w) * (0.72 + Math.sin(t * 110) * 0.05 * (1 - x)) * (1 - x ** 2.2);
      d.position.set(x0 + (Math.random() - 0.5) * tiembla, y + beta * 0.16, 0); d.scale.setScalar(e * ap);
      d.quaternion.copy(de).slerp(meta, k).premultiply(q.setFromAxisAngle(eje, giros * (k - 1))); if (beta) d.quaternion.premultiply(q.setFromAxisAngle(arista, -beta));
      if (this.quieto) return;
      const carga = t < T0 ? suave(t / T0) : lim(1 - (t - T0) / 0.05, 0, 1), aire = lim((t - T0) / 0.04, 0, 1) * lim((T2 + 0.02 - t) / 0.02, 0, 1), golpe = lim((t - T2) / 0.3, 0, 1);
      vel.material.opacity = (nido && !this.enArena ? 0.74 : cine === this.campo ? 0.06 : this.enArena ? 0.34 : 0.66) * (abrazado ? 0.57 + 0.43 * lim(t / T0, 0, 1) : lim(t / T0, 0, 1)) * (t < T2 ? 1 : lim(1 - (t - T2) / 0.12, 0, 1) * 0.65 + 0.35);
      T.energia(Math.max(carga, t > T2 ? (1 - golpe) ** 2 : aire * 0.35), this.t); z.onda = t < T0 ? 1 - ((t / T0) * 2.5) % 1 : golpe * 1.5; // al cargar, la luz corre hacia el centro; al golpear, hacia fuera
      T.salpicar(golpe, k6); if (golpe) T.brillar(this.t, 0, -0.3, 11 * k6, { golpe, fuerza: cine ? 0.7 : 1.1 }); else T.brillar(this.t, x0, y, t < T0 ? 7.5 : 4.4 * e, { carga, rayos: aire * lim((t - T0) / 0.15, 0, 1) * (nido ? 0.12 : 1) });
      if (nido) { // se forma mientras el dado sube, ruge con él en el anillo y se deshace al soltarlo
        const forma = (abrazado ? Math.max(this.duerme, lim(t / 0.1, 0, 1)) : suave(lim((t - 0.03) / 0.33, 0, 1))) * (1 - suave(lim((t - T1 - 0.015) / 0.1, 0, 1))), ruge = Math.sin(Math.PI * lim((t - R0) / (T1 - R0 + 0.01), 0, 1)) ** 0.7;
        if (cine) { const seg = (t * DUR) / 1000; cine.poner(nido, this.t, { seg, forma: Math.max(this.duerme, lim(t / 0.08, 0, 1)), op: 1 - suave(lim((t - 0.74) / 0.12, 0, 1)), mezcla: suave(lim(t / 0.045, 0, 1)), brio: 0.35 * (1 - lim(t / 0.07, 0, 1)) }); if (!abre && seg >= CINE.boca) { abre = true; alGolpe?.(-4); this.sacudir(0.05, 500); } }
        else T.invocar(nido, forma, ruge, this.t, 0.5 * lim((t - T1) / 0.06, 0, 1), suave(lim((t - R0 + 0.04) / 0.07, 0, 1)), abrazado ? 0.8 : 0); const sale = lim((t - F0) / 0.055, 0, 1), corta = lim((t - F1) / 0.06, 0, 1), arde = (cine ? lim((t - T1) / 0.02, 0, 1) : lim((t - F0 - 0.04) / 0.07, 0, 1)) * (1 - suave(lim((t - T2 - 0.1) / 0.16, 0, 1))); // el dado cae ardiendo y sigue en llamas un instante sobre el sello
        if (cine) { const W = this.mesa.w || 1, H = this.mesa.h || 1, px = this.pxDado, u = this.lado / px, g = this.gDado.userData, [ox, oy] = this.corrido(); this.campo.cola.cometa((d.position.x * px - ox + W / 2 + g.x / u) / W, (H / 2 - g.y / u - oy - d.position.y * px) / H, (e * px * 0.62) / H, -nx * 0.6, Math.max(0.5, sube), this.azul ? 1 : 0, this.t, arde * suave(lim((t - T1) / 0.03, 0, 1)) * (1 - lim((t - T2) / 0.24, 0, 1)) ** 1.2); }
        else T.quemar(this.t, d.position.x, d.position.y, e, sale, corta, arde, lim((t - T1) / 0.03, 0, 1), 1 - (1 - lim((t - T2) / 0.14, 0, 1)) ** 2.4); T.dragon.material.uniforms.inhala.value = suave(lim((t - F0 + 0.13) / 0.13, 0, 1)) * (1 - corta); for (const m of d.material) m.emissiveIntensity = 0.3 + arde * 0.12;
        if (!prende && t >= F0) { prende = true; this.campo.golpe(1); alGolpe?.(-3); this.sacudir(0.1, 1300); this.fondo.fogonazo(this.azul ? "#4f9bff" : "#ff8a2a", 0.55); } if (!quema && t >= F0 + 0.055) { quema = true; T.soltarChispas(x0, y, 1.5); this.fondo.fogonazo(this.azul ? "#4f9bff" : "#ff7a1c", 0.7); }
        if (!rugido && t >= R0) { rugido = true; alGolpe?.(-2); this.sacudir(cine ? 0.22 : 0.07, 700); if (cine) { T.soltarChispas(x0, y, 1.9); this.fondo.fogonazo(this.azul ? "#9fd0ff" : "#fff0b8", 0.8); } }
      }
      if (!nido) for (const m of d.material) m.emissiveIntensity = 0.3 + (t < T0 ? t / T0 : t < T2 ? 0.5 : lim(0.5 - (t - T2) * 5, 0, 1)) * 0.5;
    });
    // El número: el dado sube y se acerca, y sus puntos se encienden uno a uno
    d.quaternion.copy(meta); d.position.set(0, 0, 0); d.scale.setScalar(enMano ? this.creceDado() * 0.94 : 1); T.quieta(); this.campo.cola.parar(); z.onda = 0; this.faseDado = "resultado"; z.fin = null;
    const puntos = PIPS[valor], sale = [], recta = new Quaternion().setFromEuler(new Euler(0.1, -0.12, 0)).multiply(fin), crece = this.creceDado(), fuera = enMano ? 0 : 0.3, desde = enMano ? crece * 0.94 : 1, cada = enMano ? 60 : 78, dura = 300 + puntos.length * cada + 160;
    puntos.forEach(([a, b], i) => { const o = this.ascuas[i]; o.position.copy(this.sitioPunto(valor, a, b, 0.06)); o.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(...NORMALES[valor])); o.scale.setScalar(valor === 1 ? 2.2 : 1); });
    await this.mesa.paso(this.quieto ? 200 : dura, (t) => {
      const ms = t * dura, s = suave(lim(ms / 300, 0, 1)), r = 1 + Math.sin(lim(ms / 300, 0, 1) * Math.PI) * 0.1; d.scale.setScalar((desde + (crece - desde) * s) * (enMano ? 1 + (r - 1) * 0.35 : r)); d.position.y = fuera * s; d.quaternion.copy(meta).slerp(recta, s);
      puntos.forEach((_, i) => { const o = this.ascuas[i], q = this.quieto ? 1 : lim((ms - 260 - i * cada) / 130, 0, 1); if (q > 0 && !sale[i]) { sale[i] = true; o.visible = true; if (!this.quieto) alGolpe?.(10 + i); } o.material.opacity = q * (1.5 - q * 0.62); });
    });
    if (seis && (enMano || cine === this.campo)) { // en el duelo, el rayo revienta y el dado brilla
      alGolpe?.(-2); this.campo.golpe(1.6); this.sacudir(0.16, 700); T.soltarChispas(0, 0.3, 1.8); await this.mesa.paso(700, (t) => T.brillar(this.t, 0, d.position.y, 9, { rayos: 1 - t, golpe: t, fuerza: 0.8 })); T.quieta();
    } else if (seis && cine) { // un seis: el dragón en llamas ruge detrás del dado
      alGolpe?.(-2); this.sacudir(0.16, 900); this.fondo.fogonazo(this.azul ? "#4f9bff" : "#ffb04a", 0.5); T.soltarChispas(0, 0.3, 1.8); const N = this.nido();
      await this.mesa.paso(1500, (t) => { const op = suave(lim(t / 0.12, 0, 1)) * (1 - suave(lim((t - 0.78) / 0.22, 0, 1))); cine.poner(N, this.t, { seg: CINE.estalla + 0.12 + t * (CINE.fin - CINE.estalla - 0.15), op }); vel.material.opacity = 0.23 + 0.45 * op; T.brillar(this.t, 0, d.position.y, 9, { rayos: 0.9 * op, golpe: lim(t / 0.5, 0, 1), fuerza: 0.6 }); });
      T.quieta();
    } else if (seis && nido && T.cabeza.material.uniforms.mapa.value) { // un seis: el dragón se asoma y ruge
      alGolpe?.(-2); let fuego = false; const c = this.nido().cabeza, tono = this.enArena && !this.puesto ? 1 : 0, choca = c.y - c.lado * 0.42 < d.position.y + crece * 0.5, y0 = d.position.y; this.asomado = true; if (choca) c.x -= c.lado * 0.2; // si no cabe encima, el dado se aparta a su lado
      await this.mesa.paso(1750, (t) => { if (choca) { const q = suave(lim(t / 0.16, 0, 1)) * (1 - suave(lim((t - 0.84) / 0.16, 0, 1))); d.position.set(c.lado * 0.36 * q, y0 + (c.y - c.lado * 0.3 - y0) * q, 0); d.scale.setScalar(crece * (1 - 0.3 * q)); puntos.forEach((_, i) => { this.ascuas[i].visible = q < 0.02; }); }
        const forma = suave(lim(t / 0.24, 0, 1)) * (1 - suave(lim((t - 0.8) / 0.2, 0, 1))), r = Math.sin(Math.PI * lim((t - 0.2) / 0.62, 0, 1)) ** 0.6; T.asomar(c, forma, r, this.t, tono); if (!fuego && t > 0.26) { fuego = true; this.sacudir(0.16, 900); this.fondo.fogonazo("#ffb04a", 0.5); T.soltarChispas(c.x + c.lado * 0.1, c.y - c.lado * 0.17, 1.6); }
        vel.material.opacity = 0.23 + 0.45 * Math.min(1, forma * 1.4); T.brillar(this.t, c.x + c.lado * 0.1, c.y - c.lado * 0.17, 8, { golpe: lim((t - 0.26) / 0.6, 0, 1), fuerza: 0.6 }); });
      this.asomado = false; d.position.x = 0;
      T.quieta();
    }
    if (!this.quieto) { this.fondo.fogonazo(this.azul ? "#8fd0ff" : seis ? "#ffe08a" : "#ffcf80", seis ? 0.35 : 0.2); if (!this.enArena || seis) T.soltarChispas(0, 0.2, seis ? 1.35 : 0.8); if (seis) this.sacudir(0.08, 300); }
    this.mesa.paso(620, (t) => { z.fin = t; z.onda = t * 1.4; d.scale.setScalar(crece * (1 + 0.1 * Math.exp(-5 * t) * Math.cos(t * 14))); for (const m of d.material) m.emissiveIntensity = 0.3 + Math.sin(Math.PI * t) * 0.5; });
  }
  ocultarDado() { if (this.faseDado === "oculto") return; this.faseDado = "oculto"; this.mesa.paso(220, (t) => { this.gDado.scale.setScalar(Math.max(0.001, this.lado * (1 - t))); const v = this.velo2; if (v.visible) v.material.opacity = Math.min(v.material.opacity, 0.23 * (1 - t)); if (t >= 1) { this.gDado.visible = v.visible = false; this.apagarPuntos(); } }); }

  // ---------- pergaminos: las palabras acertadas ----------
  /** Un pergamino se abre sobre la ficha con la palabra; luego viaja con ella hasta donde caiga. */
  pergamino(i, es, zh) {
    const larga = es.length > 24, W = larga ? 720 : 512, H = 176, ancho = larga ? 2 : 1.42, g = new Group(), hoja = new Mesh(new PlaneGeometry(1, 0.46, 12, 1), new MeshStandardMaterial({ roughness: 0.8, emissive: "#ffffff", emissiveIntensity: 0.55, envMapIntensity: 0.3, map: textura(W, H, (x) => {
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
    const p = { g, hoja, luz, grande, ancho, i, es, zh, abre: (k) => { const an = 0.06 + ancho * k; hoja.scale.x = an; for (const r of lados) r.position.x = (r.userData.s * an) / 2; } };
    p.abre(0); g.scale.setScalar(0.001); this.pendiente = p; this.pergaminos.push(p);
    this.llevar();
    const f = this.fichas[i]; if (f) this.chispas(new Vector3(f.g.position.x, f.g.position.y + 2.5, f.g.position.z), { n: 18, fuerza: 1.5, sube: 1 });
    return this.mesa.paso(620, (t) => { g.scale.setScalar(Math.max(0.001, Math.min(1, t * 3) * grande)); p.abre(suave(lim((t - 0.2) / 0.8, 0, 1))); luz.material.opacity = Math.sin(Math.PI * t) * 0.8 + 0.12 * t; if (t >= 1) p.abierto = true; });
  }
  /** Partida nueva: la montaña vuelve a quedar sin pergaminos. */
  limpiarPergaminos() { for (const p of this.pergaminos) { this.mesa.mundo.remove(p.g); p.hoja.material.map?.dispose(); p.hoja.material.dispose(); } this.pergaminos = []; this.pendiente = null; this.mesa.pedir(); }
  llevar() {
    const p = this.pendiente; if (!p || p.fijo) return;
    const f = this.fichas[p.i]; if (!f) return;
    if (p.abierto && this.cam) { const c = this.mesa.camara; p.g.scale.setScalar(Math.min(p.grande, (0.8 * 2 * Math.tan((c.fov * Math.PI) / 360) * c.aspect * this.cam.d) / (p.ancho + 0.3))); } // que quepa entera en pantallas estrechas
    const a = this.cam?.fi ?? 0; // un poco hacia la cámara: ninguna ficha tapa la palabra
    p.g.position.set(f.g.position.x + Math.cos(a) * 0.42, f.g.position.y + (p.alto = (f.mono ? 2.25 : 2.6 + ({ laca: 0.42, lapis: 0.36, hoja: 0.2 }[f.quien] || 0)) - (this.mesa.camara.aspect > 1 ? 0.4 : 0) + (p.grande - 1) * 0.25) + Math.sin(this.t * 2.4) * 0.05, f.g.position.z - Math.sin(a) * 0.42); p.g.rotation.y = f.g.rotation.y - (f.giro || 0); // aunque la ficha dé vueltas, la palabra sigue de frente
  }
  /** Lo cuelga en la pared, sobre la casilla: ahí se queda toda la partida. */
  async colgar() {
    const p = this.pendiente; if (!p) return;
    this.pendiente = null; p.fijo = true;
    const s = Math.min(META - 1, this.fichas[p.i].s), q = sitio(s), cerca = this.pergaminos.filter((o) => o !== p && o.fijo && Math.abs(o.s - s) < 1.3);
    // Vecinos: tres alturas; si ya están las tres ocupadas, deja sitio el más antiguo
    if (cerca.length > 2) { const v = cerca.shift(); this.mesa.mundo.remove(v.g); this.pergaminos.splice(this.pergaminos.indexOf(v), 1); }
    const piso = [0, 1, 2].find((n) => !cerca.some((o) => o.piso === n)) ?? 0, y = q.y + 1.5 + piso * 0.44, libreAlto = s > META - 9 ? CIMA.y + 0.5 : 99;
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
  async viento(s, { huye = false, alGolpe, alRugir } = {}) {
    if (this.quieto) { alRugir?.(); alGolpe?.(); return; }
    const q = sitio(s), g = this.gViento ||= this.crearViento(), { anillos, hojas, mats } = g.userData, presa = this.fichas.filter((f) => Math.abs(f.s - s) < 0.4);
    this.mirar(s, 0.35); for (const m of mats) m.opacity = 0; this.mesa.mundo.add(g); g.position.y = -90;
    this.objetos.saltar(s); const calma = portal.furia(this, s); fx.anochecer(this, 1, 420); const adios = () => { calma(); fx.anochecer(this, 0, 700); }; this.sacudir(0.06, 900); let rayos = 0; await this.mesa.paso(1000, () => {}); // el dragón de piedra despierta, se agrieta y sale vivo, rugiendo
    const delante = (n) => this.fichas.forEach((f) => f.g.traverse((o) => { o.renderOrder += n; })); delante(3); // los personajes, por delante del dragón
    const asusta = (x) => this.fichas.forEach((f, i) => { if (presa.includes(f)) this.postura(i, x); }), adiosDragon = await portal.dragon(this, s, () => { asusta("triste"); alRugir?.(); }); let ido = false;
    let dado = false, antes = 0; this.tormenta = 1; setTimeout(() => { this.tormenta = 0; }, 2500);
    await this.mesa.paso(2500, (t) => {
      if ((!rayos && t > 0.2) || (rayos === 1 && t > 0.42)) { fx.rayo(this, rayos ? s : Math.max(1, s - 1.6)); rayos++; }
      const llega = suave(lim(t / 0.45, 0, 1)), sale = suave(lim((t - 0.62) / 0.38, 0, 1)), dt = (t - antes) * 2; antes = t;
      const c = sitio(Math.min(META - 1, s + (1 - llega) * 3.2)), op = Math.min(1, t * 5) * (1 - sale);
      P(c.fi, c.r + (huye ? 0.75 * llega + sale * 2.6 : 0), c.y + (huye ? sale * 1.8 : 0), g.position);
      g.scale.setScalar(0.65 + 0.7 * llega + sale * 0.3);
      for (const o of anillos) { const u = o.userData; o.rotation.y -= u.v * dt; o.position.x = Math.sin(t * 13 - u.k * 2.6) * 0.13 * u.k; o.position.z = Math.cos(t * 11 - u.k * 2.6) * 0.11 * u.k; o.material.opacity = op * (0.85 - u.k * 0.3); }
      for (const o of hojas) { const u = o.userData; u.a -= u.v * dt; u.k = (u.k + dt * 0.35) % 1; const R = 0.32 + u.k ** 1.35 * 0.95 + u.d; o.position.set(Math.cos(u.a) * R, 0.15 + u.k * 2.6, Math.sin(u.a) * R); o.rotation.set(u.a * 1.7, u.a, u.a * 0.8); }
      for (const m of mats) m.opacity = op;
      if (!ido && t > 0.3) { ido = true; adiosDragon(); }
      if (!dado && t >= 0.42) { dado = true; alGolpe?.(); this.chispas(P(q.fi, q.r, q.y + 0.6, new Vector3()), { n: 20, color: huye ? "#ffb3c6" : "#dff0ff", fuerza: 2.4 }); }
      const e = huye ? 0 : lim((t - 0.42) / 0.5, 0, 1); for (const f of presa) { f.hop = Math.sin(Math.PI * e) * 0.95; f.giro = -suave(e) * TAU * 2; }
      this.tiembla = !huye && t > 0.4 && t < 0.7 ? 0.06 : 0;
    });
    for (const f of presa) { f.hop = 0; f.giro = 0; }
    this.tiembla = 0; this.mesa.mundo.remove(g); adios(); asusta(null); delante(-3);
  }

  // ---------- salida y llegada ----------
  /** Al empezar: la cámara baja en espiral desde el templo hasta la salida. `cortar()` la termina antes. */
  async bajada(ms = 3600) {
    if (this.quieto) return;
    this.general(true); const fin = { ...this.meta }, id = (this.bajando = {}), d0 = Math.min(fin.d, 11);
    const poner = (t) => { const k = t * t * t * (t * (6 * t - 15) + 10), a = suave(lim((t - 0.45) / 0.55, 0, 1)); this.cam = { ...this.meta, fi: fin.fi - (1 - k) * TAU * 0.92, y: CIMA.y + 1.1 + (this.meta.y - CIMA.y - 1.1) * k, d: d0 + (this.meta.d - d0) * a, inc: 0.12 + (this.meta.inc - 0.12) * k }; this.ponerCamara(); };
    poner(0);
    await this.mesa.paso(ms, (t) => { if (this.bajando !== id) return; poner(t); if (t >= 1) this.bajando = null; });
  }
  /** Recta final: la mirada sube hasta el templo, se queda un momento y vuelve al personaje. */
  async asomarse(ms = 2400) {
    if (this.quieto) return;
    const de = { ...this.cam }, id = (this.bajando = {}), f = this.modo.tipo === "ficha" ? this.fichas[this.modo.i] : null; if (f) f.mira = true; // él también se vuelve a mirar la cima
    await this.mesa.paso(ms, (t) => { if (this.bajando !== id) return; const k = suave(lim(t < 0.7 ? t / 0.38 : (1 - t) / 0.3, 0, 1)); this.cam = { ...de, y: de.y + (CIMA.y + 1.3 - de.y) * k, d: de.d + (Math.max(6.4, de.d * 0.9) - de.d) * k, inc: de.inc + (0.06 - de.inc) * k, fi: de.fi + 0.22 * k }; this.ponerCamara(); if (f && t > 0.72) f.mira = false; if (t >= 1) this.bajando = null; });
    if (f) f.mira = false;
  }
  cortar() { this.bajando = null; for (const f of this.fichas) f.mira = false; this.mesa.pedir(); }
  /** Recorre la montaña entera, encendiendo a su paso cada pergamino, y se queda en el plano general. */
  async celebrar(i) {
    this.loto.abrir(); // su haz ya hace de pilar de luz: dos juntos queman la cara del personaje
    const a = this.cam.fi, c = P(a, -0.9, CIMA.y + 3.6, new Vector3()); // chispas desde el tejado, detrás del personaje
    for (let k = 0; k < 4; k++) setTimeout(() => !this.mesa.muerta && this.chispas(c, { n: 30, color: ["#ffd15a", "#ff7a7a", "#8fe0b0", "#9fc8ff"][k], fuerza: 3.6, sube: 3.4, vida: 1.5, tam: 0.24 }), k * 260);
    if (this.fichas[i]?.mono) this.pose(i, "trofeo");
    this.fichas.forEach((_, k) => this.gesto(k, k === i ? "baila" : "abatido"));
    await this.mesa.paso(1300, () => {});
    for (const p of this.pergaminos) if (p.fijo) { const e = p.g.scale.x; this.mesa.paso(700, (k) => { p.g.scale.setScalar(e + (1.35 - e) * suave(k)); }); } // de lejos se tienen que leer
    this.general(); this.podio = { cerca: true, hasta: this.t + 9 }; this.recolocar(); this.gira = 0.13; this.vida?.fiesta();
    const de = this.altura; this.mesa.paso(1600, (t) => { this.fiesta = de + (1 - de) * suave(t); this.ponerCamara(); }); // cae la noche: es la hora de los fuegos
  }

  // ---------- latido ----------
  latir(dt) {
    let sigue = false;
    this.t += dt;
    if (this.podio && !this.quieto && this.t > this.podio.hasta) { this.podio = { cerca: !this.podio.cerca, hasta: this.t + (this.podio.cerca ? 8 : 11) }; this.recolocar(); }
    const c = this.cam, m = this.meta;
    if (this.bajando) sigue = true;
    else if (m) {
      const k = 1 - Math.exp(-dt * 4.2);
      let resto = 0;
      if (this.gira && !this.quieto && this.modo.tipo === "general") { m.fi += this.gira * dt; }
      if (this.modo.tipo === "retrato" && !this.quieto) { const v = Math.sin(this.t * 0.32) * 0.13; m.fi += v - (this.vaiven || 0); this.vaiven = v; } // la cámara pasea despacio alrededor
      const dfi = vuelta(m.fi - c.fi);
      c.fi += dfi * k; resto += Math.abs(dfi) * 4; const dtf = vuelta(m.tf - (c.tf ?? c.fi)); c.tf = (c.tf ?? c.fi) + dtf * k; resto += Math.abs(dtf);
      for (const p of ["r", "y", "d", "inc"]) { const d = m[p] - c[p]; c[p] += d * k; resto += Math.abs(d); }
      for (const p of ["ox", "oy"]) { const d = m[p] - c[p]; c[p] += d * k; resto += Math.abs(d) / 60; }
      if (resto > (this.conFoto ? 0.04 : 0.004) || this.tiembla) { // con la foto puesta no se repinta el valle por un movimiento que no se ve
        this.ponerCamara(); if (this.tiembla) { this.mesa.camara.position.x += (Math.random() - 0.5) * this.tiembla * 2; this.mesa.camara.position.y += (Math.random() - 0.5) * this.tiembla * 2; } sigue = true; }
    }
    for (const f of this.fichas) {
      const d = (f.ladoMeta || 0) - f.lado; if (Math.abs(d) > 0.003) { f.lado += d * (1 - Math.exp(-dt * 9)); sigue = true; }
      // Racha (desde 2 aciertos): un resplandor suave que respira detrás y el personaje bañado en luz cálida
      const o = f.ardor >= 0.5 ? Math.min(1, 0.4 + f.ardor * 0.6) : 0, c = f.calor || 0;
      if (Math.abs(o - c) > 0.004) { f.calor = c + (o - c) * (1 - Math.exp(-dt * 3.5)); f.persona.luz(this.luzFichas ?? 1, f.calor); sigue = true; }
      f.luz.material.opacity = (f.calor || 0) * (0.9 + (this.quieto ? 0 : 0.1 * Math.sin(this.t * 1.7)));
    }
    // Losas pisadas: muelle amortiguado
    for (const s in this.muelles) { const o = this.muelles[s], d = Math.min(dt, 0.033); o.v += (-o.x * 210 - o.v * 13) * d; o.x += o.v * d; this.pisadas.value[s] = o.x; sigue = true; if (Math.abs(o.x) + Math.abs(o.v) < 0.01) { this.pisadas.value[s] = 0; delete this.muelles[s]; } }
    if (!this.quieto) for (const f of this.fichas) { // cuerpo: pasos, inercia y parpadeo
      const y = f.g.position.y + f.figura.position.y, vy = dt ? (y - f.y0) / dt : 0; f.y0 = y; f.marcha += ((f.meta || 0) - f.marcha) * Math.min(1, dt * 14); f.persona.pose(this.accion(f)); f.persona.mover(dt, { marcha: f.marcha, fase: f.paso, vy, alegre: f.gesto && (f.gesto.tipo === "salta" || f.gesto.tipo === "baila") ? 1 : 0 }); sigue = true;
    }
    this.colocarFichas(); this.llevar(); this.pintarCamino(dt); this.loto.mover(this.cam.fi + (this.arrastreFi || 0), this.quieto ? 0 : this.t, dt, this.hora);
    for (const fn of [...this.vivos]) if (fn(dt)) sigue = true; else this.vivos.delete(fn);
    if (this.faseDado === "espera" && !this.quieto) {
      const d = this.dado, a = this.agita;
      d.position.y = 0.06 + Math.abs(Math.sin(this.t * (a ? 16 : 2.6))) * (a ? 0.3 : 0.16); d.position.x = a ? Math.sin(this.t * 39) * 0.14 : 0;
      d.quaternion.premultiply(new Quaternion().setFromEuler(new Euler(dt * (a ? 11 : 0.35), dt * (a ? 14 : 0.7), 0)));
      sigue = true;
    } else if (this.faseDado !== "oculto" && !this.asomado) this.dado.position.x *= this.faseDado === "rodando" ? 1 : 0;
    if (this.faseDado !== "oculto" && !this.quieto) {
      const z = this.selloDado, T = this.tirada, a = this.agita, seis = this.salio === 6; if (this.faseDado === "espera") { z.v += ((a ? 7 : 0.35) - z.v) * Math.min(1, dt * 6); T.energia(0.16 + a * 0.6, this.t);
        const cine = this.dragonDado; if (this.enMano) { // en sus manos, latiendo, hasta que lo tocan
          const [x, y, e] = this.sitioMano(), late = 0.5 - 0.5 * Math.cos(this.t * 5.24), v = a ? 0.05 : 0; this.duerme = 1; this.dado.position.set(x + (Math.random() - 0.5) * v, y + 0.04 * e * Math.sin(this.t * 2.2) + (Math.random() - 0.5) * v, 0); this.dado.scale.setScalar(Math.max(0.001, e * (this.brota ?? 1) * (1 + 0.1 * late))); T.brillar(this.t, x, y, 3.2 * e, { carga: 0.35 + a * 0.6, rayos: 0.12 + 0.3 * late }); for (const m of this.dado.material) m.emissiveIntensity = 0.2 + late * 0.8;
        } else if (T.hay || cine) { // el dragón se forma dormido, da un respingo, abre los ojos y vela el dado: laten a la vez hasta que lo tocan
          this.duerme = Math.min(1, this.duerme + dt / 0.8); const DESPIERTA = 0.85, w0 = this.velando - DESPIERTA; this.velando += dt; const w = this.velando - DESPIERTA, n = Math.floor(w / 2.3), x = w < 0 ? 1 : (w - n * 2.3) / (n ? 0.5 : 0.75), tic = x < 1 ? Math.sin(Math.PI * x ** 0.55) * (n ? 0.65 : 1) : 0; if (w0 < 0 && w >= 0) { const N = this.nido(); this.sacudir(0.09, 420); T.soltarChispas(N.x, N.y, 1.1); this.fondo.fogonazo(this.azul ? "#8fd0ff" : "#ffd76a", 0.28); }
          const N = this.nido(dt), late = 0.5 - 0.5 * Math.cos(this.t * 5.24), v = this.velo2, d = this.dado, q = suave(Math.min(1, this.duerme * 1.6)); d.position.x += N.x * q; d.position.y = d.position.y * (1 - q) + (N.y + Math.sin(this.t * 1.8) * 0.06) * q; d.scale.setScalar(1 + (N.dado * (1 + late * 0.12 + tic * 0.16) - 1) * q);
          if (cine) cine.poner(N, this.t, { forma: this.duerme, brio: late * 0.10 + tic * 0.35 }); else T.invocar(N, this.duerme, tic * 0.55, this.t * 0.6, late * 0.14 + tic * 0.2, tic, w < 0 ? 0 : Math.min(1, w * 4) * (0.45 + late * 0.55), tic); v.visible = true; v.material.opacity = (this.enArena ? 0.12 : 0.42) * this.duerme; T.brillar(this.t, d.position.x, d.position.y, 5.2 * N.dado, { carga: a * 0.7, rayos: 0.1 + late * 0.35 + tic * 0.4 }); for (const m of d.material) m.emissiveIntensity = 0.2 + late * 1.1 + tic * 0.5;
        } else T.brillar(this.t, 0, this.dado.position.y, 5.6, { carga: a * 0.7, rayos: 0.42 }); }
      if (this.faseDado === "resultado") T.brillar(this.t, 0, 0.22, z.fin < 1 ? (seis ? 11 : 7) : 7, { golpe: z.fin ?? 0, rayos: seis ? 1.2 : 0.35, fuerza: seis ? 0.8 : 0.6 });
      z.giro += dt * z.v; T.sellar(z.op, z.abre, z.giro, this.t, z.onda); if (this.enArena) T.sombra.visible = false; else T.sombrear(this.dado.position.x, this.dado.position.y, this.dado.scale.x, this.faseDado === "espera" && this.dragonDado ? 0.35 : 0.9); if (T.volar(dt)) sigue = true;
    } if (this.enArena && this.ruedo.mover(this.quieto ? 1 : this.t, dt)) sigue = true;
    for (const o of this.lumbres) if (o.visible) { const { p, e } = o.userData, a = this.cam.fi + (this.arrastreFi || 0), k = e > 3 ? 1.9 : 0.1; o.position.set(p.x - Math.cos(a) * k, p.y, p.z + Math.sin(a) * k); } // el resplandor grande va detrás del templo
    // Vida de fondo: nubes, agua y faroles. Despacio (unos 24 fotogramas por segundo) y nunca con «menos movimiento»
    if (!this.quieto) {
      const turno = this.modo.tipo === "ficha" ? this.modo.i : -1; this.fichas.forEach((f, i) => { this.vida.animar(f, dt, i === turno); if (f.gesto && (f.gesto.dura < 90 || this.vida.fuegosVivos)) sigue = true; });
      this.vida.latir(dt, this.cam.fi + (this.arrastreFi || 0), this.hora); if (this.vida.fuegosVivos) sigue = true;
      this.objetos.girar(this.cam.fi + (this.arrastreFi || 0), this.quieto ? 0 : this.t, this.quieto); this.estampas.girar(this.cam.fi + (this.arrastreFi || 0), this.t, lim((17 - this.cam.d) / 6, 0, 1));
      this.brisa.value = this.t;
      for (const o of this.espuma) { const u = o.userData, k = (this.t * 0.45 + u.f) % 1; o.position.y = u.y + k * 0.35; o.material.opacity = 0.75 * Math.sin(Math.PI * k); o.scale.set(u.s * (0.7 + k * 0.6), u.s * 0.62 * (0.7 + k * 0.6), 1); }
      for (const o of this.gHaces.children) { const u = o.userData; o.material.opacity = (0.075 + 0.05 * Math.sin(this.t * 0.5 + u.f)) * (1 - (this.noche || 0)) * (1 - suave(lim(this.hora * 1.5 - 0.5, 0, 1))); o.material.color.set("#ffe9bd").lerp(cB.set("#ff9f6e"), Math.min(1, this.hora * 1.6)); o.scale.x = u.an; o.position.x = u.x * this.mesa.camara.aspect * 0.75 + Math.sin(this.t * 0.17 + u.f) * 0.2; }
      if (this.destino != null) { this.aro.material.opacity = 0.65 + 0.35 * Math.sin(this.t * 6); this.aro.scale.setScalar(1 + 0.08 * Math.sin(this.t * 6)); }
      if (!this.salto) this.medirRitmo(this.real ?? dt, sigue);
      if (!sigue) { clearTimeout(this.reloj); this.reloj = setTimeout(() => this.mesa.pedir(), 40); }
    }
    if (this.objetos.apartar(this.fichas.map((f) => f.s), dt, this.quieto)) this.mesa.pedir(); if (!this.enArena && !this.salto) { this.fondo.pintar(dt); this.nubarrones(); /* en el duelo el valle no se ve */ }
    if (this.enArena) for (const o of this.mesa.camara.children) if (o !== this.gDado && o !== this.velo2 && !this.fijos.includes(o) && !this.campo.piezas.includes(o)) o.visible = false;
    if (this.salto) { this.cercar(dt); this.campo.mover(this.t, dt, this.mesa.renderer.domElement); return sigue; } // un paso que no se pinta
    this.mesa.renderer.shadowMap.autoUpdate = !(this.calma || this.faseDado === "rodando") || !((this.tanda = (this.tanda || 0) + 1) % 3); // con la cámara parada las sombras apenas cambian: una de cada tres
    this.cercar(dt); this.campo.mover(this.t, dt, this.mesa.renderer.domElement); this.pintarEncima(); if (this.estrena && !this.enArena && this.faseDado !== "rodando") this.estrenar();
    return sigue;
  }
  nubarrones() { const c = this.cam, u = this.fondo.u, p = this.mesa.camara.position; if (c) this.mar.mover(c.fi + (this.arrastreFi || 0), c.d, this.quieto ? 20 : this.t, u.mundo.value, u.mal.value, Math.hypot(p.x, p.z), p.y); }
  /** Si el equipo no llega a unos 28 fotogramas por segundo, se rebaja por escalones: resplandor, resolución y ritmo del cielo. */
  medirRitmo(dt, seguido) {
    if (this.calma || this.tapada) this.respiro = 12; // el freno de la pregunta lo ponemos nosotros y tapada no pinta: ni lo uno ni lo otro dicen si el equipo es lento, y tampoco los primeros fotogramas de después
    if (this.respiro > 0) { this.respiro--; this.seguido = false; return; }
    if (!this.seguido || !seguido || this.t < 2 || Montana.sinAhorro) { this.seguido = seguido; return; }
    this.ritmo = (this.ritmo ?? 0.016) * 0.97 + dt * 0.03;
    if (this.ritmo < 0.036 || this.faseDado === "rodando") return; // nunca a mitad de una tirada: cambiar la resolución daba un tirón justo cuando el dragón baja la cabeza
    this.ritmo = 0.016; this.ahorro = (this.ahorro || 0) + 1; const f = this.fondo;
    if (this.ahorro === 1) { this.brillo?.soltar(); this.brillo = null; f.escala *= 0.75; f.cada = 2; } else if (this.ahorro === 2) { this.mesa.dprMax = Math.min(this.mesa.dprMax, 1.25); f.cada = 4; this.mesa.medir(); } else if (this.ahorro === 3) { this.mesa.dprMax = 1; f.escala = 0.25; f.cada = 8; this.gHaces.visible = false; this.mesa.medir(); }
  }
  /** Centro del dado y de una ficha, en px del lienzo. */
  dondeDado() { const d = this.dado, e = this.faseDado === "espera" && this.duerme > 0; return { ...this.mesa.aPantalla(e ? d.position.x : 0, e ? d.position.y : 0, 0, this.gDado), px: this.pxDado * (e ? Math.max(0.8, d.scale.x) : 1) }; }
  dondeFicha(i, y = 1.7) { const f = this.fichas[i]; return f ? this.mesa.aPantalla(0, y, 0, f.g) : null; }
  destruir() { clearInterval(this.ciega); clearTimeout(this.prepara); clearTimeout(this.repone); this.barrido?.soltar(); this.foto?.soltar(); this.tirada.soltar(); this.ruedo.soltar(); this.encima?.remove(); this.campo.soltar(); clearTimeout(this.reloj); clearTimeout(this.tapa); this.objetos.soltar(); this.mesa.muerta = true; if (this.gViento) this.mesa.escena.add(this.gViento); for (const f of this.fichas) f.persona.soltar(); this.vida?.soltar(); this.papeles.soltar(); this.mar.soltar(); this.auras.soltar(); this.brillo?.soltar(); this.fondo.soltar(); this.loto.soltar(); fx.soltarTexturas(this); this.mesa.destruir(); [this.tHalo, this.tAura, this.tNube, this.tPilar, this.tViento, this.tHaz].forEach((t) => t?.dispose()); }
}
