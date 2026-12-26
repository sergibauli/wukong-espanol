// v37 · Mesa 3D de UNO: el disco de los cuatro mundos, que flota delante del paisaje. Su anillo gira para poner delante el
// sello del color en juego; las cartas tienen canto, se lanzan girando y golpean; la palabra se despega de la suya.
// Las posiciones llegan en píxeles (unoDisposicion.js) y aquí se pasan al mundo: lo de la mesa, al disco; las manos, a
// un plano paralelo a la pantalla, para que se lean nítidas y sin deformar. El paisaje es otro lienzo (mundos.js).
import {
  AdditiveBlending, BufferGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NoColorSpace, Object3D, PlaneGeometry, Points, PointsMaterial, Shape, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, Vector3,
} from "three";
import { Mesa3D } from "../tablero/mesa3d.js";
import { azar, laca, losa, oro, papel, textura } from "../tablero/materiales.js";
import { Baraja3D } from "./unoCarta3d.js";
import { alzada } from "./unoDisposicion.js";
import { banda, DETALLE, dibujarCara, MOTIVO, PALO, pintarMotivo, PROPORCION, recorrer, trozosPalabra } from "./unoCaras.js";

const GROSOR = 0.03;
const PILA = 8; // cartas del descarte que se ven
const POR_CARTA = 0.0062; // alto que añade cada carta al mazo
const LUZ_MANO = 0.34; // luz propia de mi mano: la lámpara le da de canto y tiene que leerse
const TAU = Math.PI * 2;

export class MesaUno {
  constructor(canvas) {
    this.m = new Mesa3D(canvas);
    this.cartas = new Map(); // id → { malla, sitio, halo, vuelaHasta }
    this.geo = losa(1, PROPORCION, GROSOR, 0.09, 0.005, 2);
    const movil = Math.min(window.innerWidth, window.innerHeight) < 600;
    this.px = movil ? 336 : 440;
    this.baraja = new Baraja3D(this.px); this.baraja.alCargar = () => this.m.pedir();
    this.canto = oro({ color: "#e8b651", roughness: 0.34 }); // canto dorado
    this.dorso = this.baraja.dorso();
    this.blanca = papel({ color: "#fffaf0" });
    this.matHalo = new MeshBasicMaterial({ map: textura(256, 340, dibujarHalo), transparent: true, depthWrite: false, toneMapped: false });
    this.geoHalo = new PlaneGeometry(1.3, PROPORCION + 0.3).rotateX(-Math.PI / 2);
    this.piezaMotivo = {};
    this.hacerMazo();
    this.hacerDespertar();
    this.hacerDisco();
  }

  /* ---------- mesa y cámara ---------- */
  disponer(d) {
    this.d = d;
    const m = this.m, { mesa } = d;
    if (m.w !== d.W || m.h !== d.H) m.medir();
    const clave = `${d.W}x${d.H}`;
    if (this.claveMesa === clave) return;
    this.claveMesa = clave;
    const { ancho, fondo } = this.tamano();
    this.vista = { ancho: ancho + orla(ancho), fondo: fondo + orla(ancho), centro: [0, 0], inclinacion: mesa.inclinacion, libre: { arriba: mesa.arriba, abajo: mesa.abajo, izq: mesa.lados, der: mesa.lados }, alto: 0.1 };
    m.encuadrar(this.vista);
    // El disco, centrado entre el mazo y el descarte
    const c = this.suelo(d.disco.x, d.disco.y);
    this.disco.position.set(c.x, 0, c.z);
    this.disco.scale.setScalar(d.disco.r / d.wc / RADIO);
    this.luzBajo.position.set(c.x, -0.9, c.z);
    this.luzBajo.scale.setScalar(d.disco.r / d.wc / RADIO);
    m.sol.target.position.set(c.x, 0, c.z); m.sol.position.set(c.x - 5, 13, c.z - 4.5); m.foco.position.set(c.x, 12, c.z + 1); m.foco.target.position.copy(m.sol.target.position);
    this.posar(); // si había una palabra en el aire, se posa ya
    this.recolocar = true; // al girar el móvil, todo salta a su sitio sin animar
  }

  /** Medidas de la mesa para que llene el hueco y la carta del centro mida d.wc píxeles. */
  tamano() {
    const { W, H, wc, mesa } = this.d, lw = W - mesa.lados * 2, lh = H - mesa.arriba - mesa.abajo;
    const inc = (mesa.inclinacion * Math.PI) / 180, tan = Math.tan((this.m.camara.fov * Math.PI) / 360);
    let ancho = lw / wc, fondo = lh / (wc * Math.cos(inc));
    for (let i = 0; i < 14; i++) {
      const o = orla(ancho);
      const c = this.m.calcularCamara({ ancho: ancho + o, fondo: fondo + o, centro: [0, 0], inclinacion: mesa.inclinacion, libre: { arriba: mesa.arriba, abajo: mesa.abajo, izq: mesa.lados, der: mesa.lados }, alto: 0.1 });
      const py = (z) => ((z - c.mz) * Math.cos(inc)) / ((c.d - (z - c.mz) * Math.sin(inc)) * tan) * (H / 2);
      const f = (fondo + o) / 2, usadoY = py(f) - py(-f);
      const usadoX = ((ancho + o) / ((c.d - (f - c.mz) * Math.sin(inc)) * tan)) * (H / 2);
      const escala = H / (2 * tan * c.d) / wc;
      ancho = Math.max(2.4, (ancho + o) * Math.pow((lw / usadoX) * escala, 0.7) - o);
      fondo = Math.max(1.8, (fondo + o) * Math.pow((lh / usadoY) * escala, 0.7) - o);
    }
    return { ancho, fondo };
  }

  /* ---------- el disco ---------- */
  hacerDisco() {
    const m = this.m, g = (this.disco = new Group()), pan = laca("#2a0d1c", { roughness: 0.42 }), mOro = oro({ roughness: 0.3 }), cera = laca("#5c0d20", { roughness: 0.4 });
    const pon = (geo, mat, y = 0, padre = g) => { const x = new Mesh(geo, mat); x.position.y = y; x.castShadow = x.receiveShadow = true; padre.add(x); return x; };
    const toro = (r, t, y, padre = g) => pon(new TorusGeometry(r, t, 10, 96).rotateX(-Math.PI / 2), mOro, y, padre);
    // Plato: laca honda con grabado de oro que toma la luz del color en juego
    this.matPlato = laca("#ffffff", { map: textura(1024, 1024, dibujarPlato), emissiveMap: textura(1024, 1024, dibujarBrillo), roughness: 0.5, clearcoat: 0.45, envMapIntensity: 0.4 });
    this.matPlato.emissiveIntensity = 0.55;
    // Los dos dragones, la perla y el loto (scripts/juegos-arte/disco-uno.py). Mientras llegan, el grabado de siempre
    const cargador = new TextureLoader(), trae = (n, color) => new Promise((ok, no) => cargador.load(`./juegos/uno/${n}.webp`, (t) => { t.colorSpace = color; t.anisotropy = 8; ok(t); }, undefined, no));
    Promise.all([trae("disco", SRGBColorSpace), trae("disco-relieve", NoColorSpace)]).then(([color, relieve]) => {
      if (m.muerta) { color.dispose(); relieve.dispose(); return; }
      const v = this.matPlato; v.map.dispose(); v.emissiveMap.dispose();
      v.map = v.emissiveMap = color; v.normalMap = relieve; v.normalScale.set(1.25, 1.25); v.metalness = 0.35; v.roughness = 0.36; v.envMapIntensity = 0.75; v.needsUpdate = true; m.pedir();
    }).catch(() => {});
    const plato = pon(new CylinderGeometry(1.74, 1.7, 0.2, 80), [pan, this.matPlato, pan], -0.1);
    plato.rotation.y = Math.PI / 2; plato.castShadow = false; // la tapa del cilindro sale girada un cuarto
    toro(1.76, 0.045, -0.005);
    // Anillo que gira, con los cuatro sellos de esmalte
    const a = (this.anillo = new Group()), relAnillo = textura(1024, 1024, (c, w) => dibujarAnillo(c, w, true), { datos: true }); g.add(a);
    this.ponerPetalos(g);
    const domo = new SphereGeometry(0.5, 40, 12, 0, TAU, 0, Math.PI * 0.21), base = 0.5 * Math.cos(Math.PI * 0.21); domo.translate(0, -base, 0); // casquete de la gema
    const vidrio = new MeshPhysicalMaterial({ color: "#000000", transparent: true, blending: AdditiveBlending, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2, depthWrite: false });
    pon(new CylinderGeometry(RADIO, RADIO * 0.93, 0.26, 96), [cera, new MeshStandardMaterial({ map: textura(1024, 1024, dibujarAnillo), bumpMap: relAnillo, bumpScale: 0.9, metalnessMap: relAnillo, metalness: 0.6, roughness: 0.36, envMapIntensity: 0.9 }), pan], -0.19, a).castShadow = false;
    toro(RADIO, 0.05, -0.1, a); toro(RADIO * 0.955, 0.03, -0.3, a);
    this.sellos = {};
    ["yellow", "blue", "green", "red"].forEach((q, i) => {
      const s = new Group(), an = (i * Math.PI) / 2;
      s.position.set(Math.sin(an) * 2.02, -0.06, -Math.cos(an) * 2.02); s.rotation.y = -an;
      const esmalte = laca(PALO[q].claro, { emissive: PALO[q].claro, emissiveIntensity: 0.1, roughness: 0.3 }), tapa = textura(256, 256, (c, w) => dibujarSello(c, w, q)), motivo = laca("#ffffff", { map: tapa, emissive: "#ffffff", emissiveMap: tapa, roughness: 0.35, clearcoat: 0.5, envMapIntensity: 0.35 });
      pon(new CylinderGeometry(0.33, 0.35, 0.16, 40), [esmalte, motivo, esmalte], 0.02, s).rotation.y = Math.PI / 2; toro(0.335, 0.032, 0.1, s);
      const cupula = new Mesh(domo, vidrio); cupula.position.y = 0.1; cupula.scale.set(1.04, 1.25, 1.04); s.add(cupula);
      a.add(s); this.sellos[q] = { s, esmalte, motivo };
    });
    // Resplandor del mundo por debajo y aro del golpe
    const luz = (tam, dibujar, y) => { const x = new Mesh(new PlaneGeometry(tam, tam).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: textura(256, 256, dibujar), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); x.position.y = y; return x; };
    this.luzBajo = luz(8.4, dibujarHaloRedondo, -0.9); this.luzBajo.renderOrder = -1; this.luzBajo.material.opacity = 0.75;
    this.aro = luz(1, dibujarAro, 0.2); this.aro.visible = false;
    m.mundo.add(g, this.luzBajo, this.aro);
    const s = m.sol.shadow.camera; s.left = s.bottom = -4.4; s.right = s.top = 4.4; s.near = 1; s.far = 34; s.updateProjectionMatrix();
    m.foco.angle = 0.42;
  }

  /** La mesa es un loto: dos coronas de pétalos con el filo de oro, por debajo del anillo, que toman el color en juego. */
  ponerPetalos(g) {
    const F = new PlaneGeometry(1, 1, 8, 12), p = F.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2, v = p.getY(i) + 0.5, w = 0.5 * Math.pow(Math.sin(Math.min(1, 0.16 + v * 0.84) * Math.PI), 0.62);
      p.setXYZ(i, u * w, 0.2 * u * u * w * 2 + 0.34 * v * v - 0.1 * v, v); // cuenco, con la punta hacia arriba
    }
    F.computeVertexNormals();
    this.matPetalo = laca("#c8283c", { map: textura(128, 256, dibujarPetalo), emissive: "#ffffff", emissiveMap: textura(128, 256, dibujarFilo), emissiveIntensity: 0.85, side: DoubleSide, roughness: 0.36, clearcoat: 0.5 });
    const n = 20, malla = new InstancedMesh(F, this.matPetalo, n * 2), o = new Object3D();
    for (let k = 0; k < n * 2; k++) {
      const an = ((k % n) + (k < n ? 0 : 0.5)) * (TAU / n), r = k < n ? RADIO * 0.86 : RADIO * 0.82;
      o.position.set(Math.sin(an) * r, k < n ? -0.3 : -0.44, Math.cos(an) * r); o.rotation.set(0, an, 0); o.scale.set(0.86, k < n ? 0.62 : 0.4, k < n ? 0.62 : 0.86); o.updateMatrix(); malla.setMatrixAt(k, o.matrix);
    }
    malla.receiveShadow = true; g.add(malla);
  }

  /** Color en juego: gira el anillo hasta su sello y cambia la luz. Con `desde`, además, golpe y aviso para el paisaje. */
  ponerColor(color, desde, grande, reves) {
    const p = PALO[color], m = this.m, brillo = new Color(p.hilo), luz = new Color("#ffe2b8").lerp(new Color(p.luz), 0.4), bajo = new Color(p.luz);
    const n = (this.turnoOnda = (this.turnoOnda || 0) + 1), quiere = { yellow: 0, blue: 1, green: 2, red: 3 }[color] * (Math.PI / 2) + (this.d.disco.giro || 0);
    const de = this.anillo.rotation.y, sen = reves ? -1 : 1;
    let gira = (quiere - de) % (Math.PI * 2);
    if (sen > 0 && gira < -0.01) gira += Math.PI * 2; if (sen < 0 && gira > 0.01) gira -= Math.PI * 2;
    if (reves && Math.abs(gira) < 1) gira -= Math.PI * 2;
    const a0 = this.matPlato.emissive.clone(), a1 = m.foco.color.clone(), a2 = this.luzBajo.material.color.clone(), a3 = this.matPetalo.color.clone(), petalo = new Color(p.claro).lerp(new Color(p.hondo), 0.3);
    const sello = (k) => { for (const q in this.sellos) { const x = this.sellos[q], v = q === color ? k : Math.min(1 - k, x.k || 0); x.k = v; x.s.position.y = -0.06 + 0.10 * v; x.s.scale.setScalar(1 + 0.24 * v); x.esmalte.emissiveIntensity = 0.06 + 0.75 * v; x.motivo.emissiveIntensity = 0.16 + 0.5 * v; } };
    this.alCaer?.(color, desde ? this.d.descarte : null, grande);
    const poner = (t) => {
      if (n !== this.turnoOnda) return;
      const k = 1 - Math.pow(1 - t, 3), e = t < 1 ? 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2) : 1;
      this.anillo.rotation.y = de + gira * e;
      for (const q in this.sellos) this.sellos[q].s.rotation.y = -this.anillo.rotation.y; // el dibujo, siempre derecho
      this.matPlato.emissive.copy(a0).lerp(brillo, k); m.foco.color.copy(a1).lerp(luz, k); this.luzBajo.material.color.copy(a2).lerp(bajo, k); this.matPetalo.color.copy(a3).lerp(petalo, k);
      m.foco.intensity = 60 * (1 + (desde ? (grande ? 1 : 0.5) * Math.sin(Math.PI * t) : 0));
      sello(k);
    };
    if (m.quieto || !desde) { poner(1); m.pedir(); return; }
    m.paso(grande ? 1100 : 850, poner);
    // El golpe: la mesa acusa el peso y un aro de luz corre por el disco
    const F = grande ? 0.16 : 0.08;
    this.aro.position.set(desde.x, 0.2, desde.z); this.aro.material.color.set(p.luz);
    m.paso(520, (t) => {
      m.mundo.position.y = -F * Math.sin(t * Math.PI * 3) * Math.pow(1 - t, 2); m.mundo.rotation.z = 0.35 * F * Math.sin(t * Math.PI * 4) * Math.pow(1 - t, 2) * (n % 2 ? 1 : -1);
      this.aro.visible = t < 1; this.aro.scale.setScalar(1.2 + 5.4 * (1 - Math.pow(1 - t, 2.4))); this.aro.material.opacity = Math.pow(1 - t, 1.5);
    });
  }

  /** Por dónde se mira (−1…1): el paisaje de dentro de las cartas se desplaza y el oro cambia de brillo. */
  mirar(x, y) {
    const v = this.baraja.u.uMira.value, n = (this.nMira = (this.nMira || 0) + 1), a = v.x, b = v.y;
    if (this.m.quieto) return;
    this.m.paso(320, (t) => { if (n === this.nMira) { const k = 1 - (1 - t) * (1 - t); v.set(a + (x - a) * k, b + (y - b) * k); } });
  }
  /** Empieza mi turno: un destello barre las cartas que valen y sus paisajes se asoman. */
  destello() {
    const u = this.baraja.u, n = (this.nBarre = (this.nBarre || 0) + 1);
    if (this.m.quieto) return;
    this.m.paso(1500, (t) => { if (n !== this.nBarre) return; u.uBrillo.value = t; u.uGiro.value = 0.25 * (1 - Math.pow(1 - t, 3)); if (!this.nMira) u.uMira.value.set(Math.sin(t * TAU) * 0.8 * (1 - t), 0); });
  }

  /* ---------- arrastrar una carta con el dedo o el ratón ---------- */
  arrastrar(id, x, y) {
    const p = this.cartas.get(id), m = this.m;
    if (!p) return;
    if (this.llevo?.id !== id) { for (const v of m.movs) if (v.obj === p.malla) { m.movs.delete(v); v.ok(false); } this.llevo = { id, x, y, vx: 0, a: x, b: y }; }
    this.llevo.x = x; this.llevo.y = y;
    m.alLatir = (dt) => {
      const q = this.llevo;
      if (!q) return false;
      const k = 1 - Math.exp(-dt / 45), a = q.a;
      q.a += (q.x - q.a) * k; q.b += (q.y - q.b) * k; q.vx += ((q.a - a) / Math.max(8, dt) - q.vx) * 0.25;
      const f = this.frente({ x: q.a, y: q.b, w: Math.max(this.d.mano.w * 1.12, this.d.wc * 1.05), giro: Math.max(-0.5, Math.min(0.5, q.vx * 0.35)) }, 45);
      p.malla.position.set(f.x, f.y, f.z); p.malla.rotation.set(f.rx - 0.16, f.ry, f.rz); p.malla.scale.setScalar(f.e); p.malla.visible = true;
      return Math.abs(q.x - q.a) + Math.abs(q.y - q.b) + Math.abs(q.vx) * 40 > 0.6;
    };
    m.pedir();
  }
  soltar() { const p = this.cartas.get(this.llevo?.id); this.llevo = null; this.m.alLatir = null; if (p) p.clave = ""; }

  /* ---------- píxeles → mundo ---------- */
  rayoDe(px, py) {
    const c = this.m.camara, o = c.position, v = new Vector3((px / this.d.W) * 2 - 1, 1 - (py / this.d.H) * 2, 0.5).unproject(c).sub(o).normalize();
    return { o, v };
  }
  suelo(px, py, y = 0) {
    const { o, v } = this.rayoDe(px, py), k = (y - o.y) / v.y;
    return { x: o.x + v.x * k, y, z: o.z + v.z * k };
  }
  /** Carta frente a la cámara: w en píxeles, giro en el plano, capa = orden de solape. */
  frente({ x, y, w, giro = 0 }, capa = 0, cerca = 0.62) {
    const c = this.m.camara, inc = this.m.cam.inc, { o, v } = this.rayoDe(x, y);
    const e = (D) => (w * 2 * D * Math.tan((c.fov * Math.PI) / 360)) / this.d.H;
    let D = this.m.cam.d * cerca;
    D -= capa * GROSOR * 1.5 * e(D);
    const adelante = new Vector3(0, -Math.cos(inc), -Math.sin(inc)), k = D / v.dot(adelante);
    return { x: o.x + v.x * k, y: o.y + v.y * k, z: o.z + v.z * k, rx: inc, ry: -giro, rz: 0, e: e(D) };
  }

  /* ---------- cartas ---------- */
  hacerMazo() {
    const rayas = textura(8, 256, (c, w, h) => { // cantos dorados, carta a carta
      c.fillStyle = "#f0c465"; c.fillRect(0, 0, w, h);
      const r = azar(4);
      for (let y = 0; y < h; y += 5) { c.fillStyle = `rgba(90,40,8,${0.3 + r() * 0.45})`; c.fillRect(0, y, w, 1.8); c.fillStyle = `rgba(255,246,200,${r() * 0.6})`; c.fillRect(0, y + 2, w, 1.2); }
    }, { repetir: [1, 1] });
    this.mazo = new Mesh(losa(1, PROPORCION, 1, 0.09, 0), [this.dorso, papel({ map: rayas, roughness: 0.4, metalness: 0.15, emissive: "#ffffff", emissiveMap: rayas, emissiveIntensity: 0.38 }), this.canto]);
    this.mazo.castShadow = this.mazo.receiveShadow = true;
    this.haloMazo = new Mesh(this.geoHalo, this.matHalo);
    this.haloMazo.visible = false;
    this.m.mundo.add(this.mazo, this.haloMazo);
  }
  altoMazo(n) { return Math.max(0.0001, n * POR_CARTA); }

  crear(carta) {
    const malla = new Mesh(this.geo, [this.blanca, this.canto, this.dorso]);
    malla.castShadow = malla.receiveShadow = true;
    const halo = new Mesh(this.geoHalo, this.matHalo);
    halo.position.y = -0.004;
    halo.visible = false;
    malla.add(halo);
    this.m.mundo.add(malla);
    const pieza = { carta, malla, halo, sitio: "", vuelaHasta: 0 };
    this.cartas.set(carta.id, pieza);
    return pieza;
  }
  /** La cara se pinta la primera vez que se va a ver; las del Rey Mono no se pintan nunca antes de tiempo. */
  darCara(pieza) {
    if (pieza.cara) return;
    pieza.enPantalla = this.d.letraCarta;
    pieza.cara = this.baraja.cara(pieza.carta, pieza.enPantalla);
    pieza.malla.material = [pieza.cara, this.canto, this.dorso];
  }
  /** Vuelve a pintar la cara con el hueco de la palabra más o menos encendido (0 = con su palabra). */
  ahuecar(pieza, hueco) {
    if (!pieza?.cara || (pieza.hueco || 0) === hueco) return;
    pieza.hueco = hueco;
    const l = pieza.cara.map.image;
    dibujarCara(l.getContext("2d"), l.width, l.height, pieza.carta, pieza.enPantalla, hueco);
    pieza.cara.map.needsUpdate = true;
  }
  quitar(id) {
    const p = this.cartas.get(id);
    this.cartas.delete(id);
    this.m.mundo.remove(p.malla);
    p.cara?.map.dispose(); p.cara?.dispose();
  }

  /** Lleva cada carta a donde dice el estado. Solo se mueve lo que ha cambiado de sitio. */
  sincronizar(estado, { elegida, jugables, activa, quien, encima }) {
    const d = this.d, ahora = performance.now(), reparto = estado.suceso.tipo === "reparto" && this.paso !== estado;
    const nuevoSuceso = this.paso !== estado;
    this.paso = estado;
    const vistos = new Set();
    let nuevas = 0;
    const enMazo = this.suelo(d.mazo.x, d.mazo.y);
    const poner = (carta, sitio, destino, { visible, alto = 0, ms = 420, capaMs = 0 }) => {
      let p = this.cartas.get(carta.id), sale = false;
      if (!p) {
        p = this.crear(carta);
        sale = true;
        p.malla.position.set(enMazo.x, this.altoMazo(estado.mazo.length + 2), enMazo.z);
        p.malla.rotation.set(0, 0, Math.PI);
      }
      vistos.add(carta.id);
      if (visible) this.darCara(p);
      const clave = `${sitio}|${destino.x.toFixed(3)}|${destino.y.toFixed(3)}|${destino.z.toFixed(3)}|${destino.e.toFixed(3)}`;
      if (this.llevo?.id === carta.id) { if (zonaDe(sitio) === p.zona) return p; this.soltar(); }
      if (clave === p.clave && !sale) return p;
      const zona = sitio.split(":")[0], cambia = p.zona !== zona;
      p.clave = clave; p.zona = zona;
      if (this.recolocar && !sale) { this.m.mover(p.malla, destino, { ms: 0 }); return p; }
      let retraso = capaMs, dura = ms, arco = alto;
      if (sale) {
        retraso = reparto ? nuevas * 62 : (estado.suceso.tipo === "juega" ? (estado.suceso.robadas > 2 && !this.m.quieto ? 1700 : 860) : 40) + nuevas * 150;
        nuevas++; dura = 460; arco = 1.1;
        if (!reparto && estado.suceso.tipo === "juega") { dura = 620; arco = 2.3; p.malla.rotation.y = -Math.PI * 2; } // cartas que te lanzan
        p.vuelaHasta = ahora + retraso + dura;
      } else if (!cambia) {
        // Recolocarse en la mano; si aún viene volando del mazo, conserva su salida
        const queda = p.vuelaHasta - ahora;
        if (queda > 0) { retraso = Math.max(0, queda - 460); dura = Math.min(460, queda); arco = 0.5; } else { dura = 200; arco = 0; }
      } else { p.vuelaHasta = ahora + dura; if (zona === "descarte" && !this.recolocar) p.malla.rotation.y -= Math.PI * 2; } // se lanza girando
      this.m.mover(p.malla, destino, { ms: dura, retraso, alto: arco, curva: cambia && !sale ? "sale" : "suave" });
      return p;
    };

    // Descarte: pila desordenada; lo que sobra por debajo se retira
    const pila = estado.descarte.slice(-PILA);
    pila.forEach((carta, i) => {
      const azarId = Math.sin(carta.id * 12.9898) * 43758.5453, r = azarId - Math.floor(azarId), cima = i === pila.length - 1, lio = d.desorden || 1;
      const s = this.suelo(d.descarte.x, d.descarte.y);
      const destino = { x: s.x + (cima ? 0 : (r - 0.5) * 0.34 * lio), y: 0.004 + i * (GROSOR + 0.002), z: s.z + (cima ? 0 : (((r * 7) % 1) - 0.5) * 0.24 * lio), rx: 0, ry: cima ? (r - 0.5) * 0.12 : (r - 0.5) * 0.95 * lio, rz: 0, e: 1 };
      const p = poner(carta, "descarte", destino, { visible: true, alto: 1.5, ms: 440 });
      p.halo.visible = false;
      p.malla.visible = true;
      p.cara.userData.u.uVale.value = 0;
      p.cara.color.set(cima ? "#ffffff" : "#d8cbb8");
      p.cara.emissiveIntensity = 0.06;
    });
    // Mi mano
    estado.manos[0].forEach((carta, i) => {
      const h = d.mano.cartas[i];
      if (!h) return;
      const sube = carta.id === elegida, vale = jugables?.has(carta.id);
      const px = sube
        ? alzada(d, h)
        : { ...h, y: h.y - (vale ? h.h * (d.mano.filas > 1 ? 0.03 : 0.07) : 0) };
      const p = poner(carta, "mano", this.frente(px, sube ? 40 : i), { visible: true, alto: 0.4 });
      p.halo.visible = !!vale;
      p.cara.userData.u.uVale.value = vale ? 1 : 0;
      p.malla.visible = !(h.fuera && d.bajo); // al deslizar en apaisado, nada asoma por debajo de los botones
      // Las que no valen se apagan un poco, pero se leen igual
      p.cara.color.set(!activa ? "#e6dccd" : vale || sube ? "#ffffff" : "#e2dacd");
      p.cara.emissiveIntensity = LUZ_MANO * (vale || sube ? 1 : 0.72);
    });
    // Mano del Rey Mono
    estado.manos[1].forEach((carta, i) => {
      const f = this.frente(d.rival[i], i, 0.97);
      poner(carta, "rival", { ...f, rz: Math.PI }, { visible: false });
    });
    for (const [id, p] of this.cartas) if (!vistos.has(id)) {
      if (estado.mazo.some((c) => c.id === id) && !this.recolocar && !reparto) {
        this.cartas.delete(id);
        this.m.mover(p.malla, { x: enMazo.x, y: 0.3, z: enMazo.z, rx: 0, ry: 0, rz: Math.PI, e: 1 }, { ms: 420, alto: 0.8 }).then(() => { this.m.mundo.remove(p.malla); p.cara?.map.dispose(); p.cara?.dispose(); });
      } else this.quitar(id);
    }
    // Mazo
    this.mazo.position.set(enMazo.x, 0.004, enMazo.z);
    this.mazo.rotation.y = 0.05;
    this.mazo.visible = estado.mazo.length > 0;
    this.mazo.scale.set(1, this.altoMazo(estado.mazo.length), 1);
    this.haloMazo.position.set(enMazo.x, 0.012, enMazo.z);
    this.haloMazo.rotation.y = 0.05;
    this.haloMazo.visible = quien === "roba";
    if (encima !== undefined) this.matPlato.emissiveIntensity = encima ? 1.25 : 0.55;
    this.recolocar = false;

    if (nuevoSuceso) {
      const s = estado.suceso;
      if (estado.turno === 0 && estado.fin === null) setTimeout(() => !this.m.muerta && this.destello(), s.tipo === "reparto" ? 1100 : 500);
      if (s.tipo === "juega") {
        const grande = s.robadas > 0 || estado.fin !== null;
        this.despertar(estado, grande);
      } else if (s.tipo === "reparto") this.ponerColor(estado.color);
    }
    this.m.pedir();
  }

  /* ---------- el momento: la palabra despierta ---------- */
  hacerDespertar() {
    // Esmalte del color del palo con el canto de oro
    this.matMotivo = new MeshStandardMaterial({ roughness: 0.3, emissiveIntensity: 0.3 });
    this.matOro = new MeshStandardMaterial({ color: "#ffd777", metalness: 0.7, roughness: 0.3, emissive: "#b8781a", emissiveIntensity: 0.5 });
    const n = 44, g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(new Float32Array(n * 3), 3));
    this.chispas = new Points(g, new PointsMaterial({ size: 0.16, map: textura(64, 64, dibujarChispa), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
    this.chispas.frustumCulled = false;
    this.chispas.visible = false;
    this.m.mundo.add(this.chispas);
  }
  /** Relieve del motivo, de pie y con canto: se construye una vez por palo. */
  motivo(palo, detalle) {
    const clave = palo + (detalle ? "+" : "");
    if (!this.piezaMotivo[clave]) {
      const formas = (detalle ? DETALLE : MOTIVO)[palo].map((t) => { const s = new Shape(); recorrer(s, t, 0, 0, 0.42, -0.42); return s; });
      this.piezaMotivo[clave] = new ExtrudeGeometry(formas, { depth: detalle ? 0.13 : 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: detalle ? 0.01 : 0.035, bevelSegments: 2, curveSegments: 10 });
    }
    return this.piezaMotivo[clave];
  }

  /**
   * La palabra se despega de la carta: la banda de papel impresa, con su tinta en el mismo sitio, sale volando en arco,
   * crece hasta ser la tarjeta y se posa; el símbolo del palo salta con ella y la sella. La carta guarda el hueco
   * encendido y recupera su palabra después. Al posarse, la tarjeta HTML (idéntica) toma el relevo: alPosar().
   */
  despertar(estado, grande) {
    const { color } = estado.suceso, carta = estado.descarte[estado.descarte.length - 1];
    const m = this.m, p = PALO[color], donde = this.suelo(this.d.descarte.x, this.d.descarte.y);
    this.posar();
    this.ahuecar(this.ultimoHueco, 0);
    const turno = (this.turnoDespertar = (this.turnoDespertar || 0) + 1), vigente = () => turno === this.turnoDespertar;
    if (m.quieto) { this.ponerColor(color); this.alPosar?.(); return; }
    const caida = 420;
    m.paso(1, () => vigente() && this.ponerColor(color, donde, grande, estado.suceso.carta.type === "reverse"), caida);
    const pieza = this.cartas.get(carta.id);
    if (carta.word && pieza) m.paso(1, () => vigente() && this.despegar(pieza, color, grande, vigente), caida);
    else this.alPosar?.();
    // Chispas del palo: saltan desde el canto de la carta hacia fuera, nunca por encima de su número
    const pos = this.chispas.geometry.attributes.position, r = azar(turno * 31 + 7), n = pos.count, base = PILA * GROSOR;
    const vuelo = Array.from({ length: n }, () => {
      const a = r() * TAU, dx = Math.cos(a), dz = Math.sin(a), k = Math.min(0.5 / Math.max(0.01, Math.abs(dx)), 0.71 / Math.max(0.01, Math.abs(dz)));
      return { x: dx * k, z: dz * k, dx, dz, v: 0.5 + r() * (grande ? 2.3 : 1.2), s: dz > 0 ? 0.1 + r() * 0.3 : 0.3 + r() * (grande ? 1.8 : 1), f: r() * TAU };
    });
    this.chispas.material.color.set(p.luz);
    m.paso(900, (t) => {
      if (!vigente()) return;
      this.chispas.visible = t > 0 && t < 1;
      const k = 1 - Math.pow(1 - t, 2.4), cae = color === "red" || color === "yellow" ? 0.1 : 1.4;
      vuelo.forEach((q, i) => pos.setXYZ(i, donde.x + q.x + q.dx * q.v * k + Math.sin(q.f + t * 7) * 0.05, Math.max(0.03, base + q.s * k - cae * t * t), donde.z + q.z + q.dz * q.v * k));
      pos.needsUpdate = true;
      this.chispas.material.opacity = Math.min(1, (1 - t) * 1.8);
      this.chispas.material.size = (grande ? 0.26 : 0.18) * (1 - t * 0.4);
    }, caida);
  }

  /** Dónde queda cada trozo de texto en la tarjeta HTML, en píxeles desde su centro (la medida exacta del relevo). */
  medirTarjeta() {
    const campo = this.m.canvas.closest(".jt34-uno-campo"), caja = campo?.querySelector(".jt34-uno-tarjeta:not(.es-seva)"), b = caja?.querySelector(".jt34-uno-texto b"), zh = caja?.querySelector(".jt34-uno-texto > span");
    if (!b?.firstChild) return null;
    const r = caja.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, rango = document.createRange();
    const medir = (nodo, i, j) => {
      rango.setStart(nodo, Math.min(i, nodo.length)); rango.setEnd(nodo, Math.min(j, nodo.length));
      const q = rango.getClientRects()[0];
      return q && { x: q.left + q.width / 2 - cx, y: q.top + q.height / 2 - cy, w: q.width, h: q.height };
    };
    const lineas = [], nodo = zh?.firstChild;
    if (nodo?.nodeType === 3) for (let i = 0; i < nodo.length; i++) {
      const q = medir(nodo, i, i + 1), ult = lineas[lineas.length - 1];
      if (!q) continue;
      if (ult && Math.abs(ult.y - q.y) < 4) ult.j = i + 1; else lineas.push({ y: q.y, i, j: i + 1 });
    }
    return {
      palabra: (a, z) => medir(b.firstChild, a, z), letra: parseFloat(getComputedStyle(b).fontSize),
      chino: lineas.map((l) => ({ ...medir(nodo, l.i, l.j), texto: nodo.data.slice(l.i, l.j), letra: parseFloat(getComputedStyle(zh).fontSize), tinta: getComputedStyle(zh).color })),
    };
  }

  despegar(pieza, color, grande, vigente) {
    const m = this.m, d = this.d, W = d.palabra.w, H = d.palabra.h, destino = this.medirTarjeta(), p = PALO[color];
    if (!destino) { this.alPosar?.(); return; }
    const wc = d.wc, dpr = m.renderer.getPixelRatio(), grupo = new Group(), B = banda(1), quitables = [];
    const plano = (w, h, dibujar, y, extra) => {
      const mat = new MeshBasicMaterial({ map: textura(Math.min(1024, Math.ceil(w * dpr * 1.3)), Math.min(512, Math.ceil(h * dpr * 1.3)), dibujar), transparent: true, depthWrite: false, toneMapped: false, ...extra });
      const malla = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat);
      malla.position.y = y; malla.scale.set(w, 1, h);
      malla.renderOrder = 3;
      grupo.add(malla); quitables.push(malla);
      return malla;
    };
    const letra = (c, w, h, texto, tinta, peso) => {
      // El renglón se dibuja para llenar justo su caja: ancho y alto los pone la malla
      c.font = `${peso} 100px 'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif`;
      const q = c.measureText(texto), alto = q.fontBoundingBoxAscent + q.fontBoundingBoxDescent;
      c.setTransform(w / q.width, 0, 0, h / alto, 0, 0);
      c.fillStyle = tinta; c.textBaseline = "alphabetic"; c.fillText(texto, 0, q.fontBoundingBoxAscent);
    };
    // La banda de papel: grosor de cartulina, sombra de verdad
    const G = 5, papelMat = papel({ color: "#fffaf0", roughness: 0.6 });
    papelMat.emissive.set("#fff3dc"); papelMat.emissiveIntensity = 0.06;
    const hoja = new Mesh(losa(W, H, G, 12, 1, 2), [papelMat, this.canto, this.canto]);
    hoja.castShadow = true;
    grupo.add(hoja); quitables.push({ geometry: hoja.geometry, material: papelMat });
    // Lo que tiene la tarjeta y no tenía la carta (filete y sello) aparece en el camino
    const s = d.sello, sx = s.x - d.palabra.x, sy = s.y - d.palabra.y;
    const adorno = plano(W, H, (c, w, h) => {
      c.scale(w / W, h / H);
      c.strokeStyle = "rgba(178,124,30,.55)"; c.lineWidth = 1; c.beginPath(); c.roundRect(5.5, 5.5, W - 11, H - 11, 7); c.stroke();
      const g = c.createRadialGradient(sx - s.s * 0.18, sy - s.s * 0.26, 0, sx, sy, s.s * 0.62); g.addColorStop(0, p.claro); g.addColorStop(1, p.hondo);
      c.fillStyle = "#d9a53a"; c.beginPath(); c.arc(sx, sy, s.s / 2 + 2, 0, TAU); c.fill();
      c.fillStyle = g; c.beginPath(); c.arc(sx, sy, s.s / 2, 0, TAU); c.fill();
    }, G + 1);
    const trozos = trozosPalabra(pieza.carta.word, this.px, pieza.enPantalla).map((t) => {
      const a = destino.palabra(t.a, t.b);
      if (!a) return null;
      // El alto de la caja del renglón es siempre 1,26 veces la letra (métrica de la fuente): se deduce de la propia tarjeta
      const razon = a.h / destino.letra, sube = razon * 0.824;
      const de = { x: (t.x - 0.5) * wc, y: (t.base - t.z * sube + (t.z * razon) / 2 - (B.y + B.h / 2)) * wc, w: t.ancho * wc, h: t.z * razon * wc };
      return { malla: plano(a.w, a.h, (c, w, h) => letra(c, w, h, t.texto, "#2b1510", 800), G + 1.8), de, a };
    }).filter(Boolean);
    const chino = destino.chino.map((l) => plano(l.w, l.h, (c, w, h) => letra(c, w, h, l.texto, l.tinta, 600), G + 1.8)).map((malla, i) => { malla.position.x = destino.chino[i].x; malla.position.z = destino.chino[i].y; return malla; });

    // Tres posturas: impresa en la carta → en el aire, grande y de frente → posada donde está la tarjeta
    const c0 = pieza.malla, giro = c0.rotation.y, cz = B.y + B.h / 2 - PROPORCION / 2;
    const de = { x: c0.position.x + Math.sin(giro) * cz, y: c0.position.y + GROSOR - G / wc + 0.012, z: c0.position.z + Math.cos(giro) * cz, rx: 0, ry: giro, e: 1 / wc };
    const px = d.palabra.x + W / 2, py = d.palabra.y + H / 2;
    const orilla = d.bajo ? 26 : 3; // en apaisado bajo, la tarjeta en el aire no llega a rozar el borde
    const crece = Math.min(grande ? 1.34 : 1.2, (d.W - orilla * 2) / W), altoAire = H * crece;
    const pyAire = d.pieza ? Math.min(py - H * 0.1, d.estado.y - altoAire / 2 - 5) : py - H * 0.12;
    const pxAire = Math.max((W * crece) / 2 + orilla, Math.min(d.W - (W * crece) / 2 - orilla, px + (d.pieza ? 0 : W * (crece - 1) * 0.35)));
    const aire = this.frente({ x: pxAire, y: pyAire, w: crece }, 0, 0.74), fin = this.frente({ x: px, y: py, w: 1 }, 0, 0.94);
    // El símbolo nace en el medallón y acaba siendo el sello
    const inc = m.cam.inc, simbolo = new Group(), malla = new Mesh(this.motivo(color), [this.matMotivo, this.matOro]);
    malla.castShadow = true;
    if (DETALLE[color].length) malla.add(new Mesh(this.motivo(color, true), this.matOro));
    this.matMotivo.color.set(color === "red" ? "#b80f26" : p.claro);
    this.matMotivo.emissive.set(p.claro);
    simbolo.add(malla);
    const mz = PROPORCION * (0.335 - 0.5);
    const sDe = { x: c0.position.x + 0.06, y: c0.position.y + GROSOR, z: c0.position.z + mz, e: 0.42 };
    const tam = Math.min(s.s * 1.3, sx * 1.8) / 0.9, sAire = this.frente({ x: pxAire + (sx - W / 2) * crece, y: pyAire - (d.pieza ? 6 : 10), w: tam * crece }, 0, 0.7);
    const sFin = this.frente({ x: s.x, y: s.y, w: (s.s * 0.6) / 0.84 }, 0, 0.92);
    this.ahuecar(pieza, 1);
    m.mundo.add(grupo, simbolo);
    this.enVuelo = { pieza, soltar: () => { m.mundo.remove(grupo, simbolo); for (const q of quitables) { q.geometry.dispose(); q.material.map?.dispose(); q.material.dispose(); } } };

    const VUELO = 420, QUIETA = grande ? 230 : 130, BAJA = 130, total = VUELO + QUIETA + BAJA;
    const entre = (a, b, k) => a + (b - a) * k, suave = (k) => k * k * (3 - 2 * k), tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const poner = (o, a, b, k, alto) => { o.position.set(entre(a.x, b.x, k), entre(a.y, b.y, k) + alto, entre(a.z, b.z, k)); };
    const volar = (q) => {
      if (!vigente() || !this.enVuelo) return;
      const t = q * total, k = suave(tramo(t, 0, VUELO)), b = tramo(t, VUELO + QUIETA, total), cae = b * b, forma = suave(tramo(t, 50, VUELO)), varias = trozos.length > 1, corre = varias ? suave(tramo(t, 40, 330)) : forma, sube = varias ? suave(tramo(t, 270, VUELO)) : forma;
      // Primero se despega por el borde de abajo (se levanta hacia el jugador) y luego vuela
      if (t < VUELO + QUIETA) {
        poner(grupo, de, aire, k, Math.sin(Math.PI * k) * 0.55);
        const flota = tramo(t, VUELO, VUELO + QUIETA);
        grupo.rotation.set(entre(de.rx, aire.rx, k) - Math.sin(Math.PI * tramo(t, 0, VUELO * 0.75)) * 0.5, entre(de.ry, 0, k), Math.sin(Math.PI * k) * (d.pieza ? 0.16 : -0.16));
        grupo.scale.setScalar(entre(de.e, aire.e, k) * (1 + Math.sin(Math.PI * flota) * 0.025));
      } else { poner(grupo, aire, fin, cae, 0); grupo.rotation.set(inc, 0, 0); grupo.scale.setScalar(entre(aire.e, fin.e, cae)); }
      hoja.scale.set(entre(B.w * wc / W, 1, forma), 1, entre(B.h * wc / H, 1, forma));
      // Al acercarse a los ojos deja de depender de la luz de la seda: llega con el mismo crema que la tarjeta
      papelMat.emissiveIntensity = 0.06 + 0.64 * k; papelMat.color.set("#fffaf0").multiplyScalar(1 - 0.68 * k);
      for (const z of trozos) {
        // Si en la carta iba en dos renglones, cada palabra corre primero a su hueco y sube después: nunca se pisan
        z.malla.position.x = entre(z.de.x, z.a.x, corre); z.malla.position.z = entre(z.de.y, z.a.y, sube);
        z.malla.scale.set(entre(z.de.w, z.a.w, corre), 1, entre(z.de.h, z.a.h, corre));
      }
      adorno.scale.set(hoja.scale.x * W, 1, hoja.scale.z * H);
      adorno.material.opacity = tramo(t, 170, VUELO);
      for (const z of chino) z.material.opacity = tramo(t, 260, VUELO + 40);
      // El símbolo salta un poco antes y más alto, y cae el último: sella la tarjeta
      const ks = suave(tramo(t, 0, VUELO * 0.95)), bs = tramo(t, VUELO + QUIETA - 10, total);
      if (bs <= 0) { poner(simbolo, sDe, sAire, ks, Math.sin(Math.PI * ks) * 0.8); simbolo.position.z -= Math.sin(Math.PI * ks) * 0.7; } else poner(simbolo, sAire, sFin, bs * bs, 0);
      malla.rotation.x = -Math.PI / 2 + inc * ks;
      this.vida(malla, color, Math.min(1, t / total), bs <= 0 ? entre(sDe.e, sAire.e, ks) : entre(sAire.e, sFin.e, bs * bs));
      if (q >= 1) {
        this.enVuelo.entera = true;
        this.posar();
        // La carta recupera su palabra poco a poco
        let ultimo = 1;
        m.paso(320, (v) => { const n = Math.ceil((1 - v) * 4) / 4; if (n !== ultimo) { ultimo = n; this.ahuecar(pieza, n); } }, 120);
      }
    };
    volar(0); // ya en su sitio exacto antes del primer fotograma
    m.paso(total, volar);
  }
  /** Fin del vuelo (o corte, si pasa otra cosa antes): fuera lo que volaba y la tarjeta HTML ocupa su sitio. */
  posar() {
    const v = this.enVuelo;
    if (!v) return;
    this.enVuelo = null;
    if (!v.entera) this.ahuecar(v.pieza, 0); // vuelo cortado: la carta recupera su palabra ya
    v.soltar();
    this.alPosar?.();
    this.ultimoHueco = v.pieza;
  }
  /** Cada motivo se mueve a su manera: la llama tiembla, el bambú crece, la ola avanza, el sol gira. */
  vida(malla, color, t, e) {
    if (color === "red") { malla.scale.set(e * (1 + Math.sin(t * 38) * 0.05), e * (1 + Math.sin(t * 31 + 1) * 0.09), e); malla.rotation.z = Math.sin(t * 24) * 0.06; }
    else if (color === "green") { malla.scale.set(e, e * Math.min(1.08, 0.25 + t * 2.6), e); malla.rotation.z = Math.sin(t * 9) * 0.05; }
    else if (color === "blue") { malla.scale.setScalar(e); malla.position.x = (-1 + Math.min(1, t * 2.4)) * 0.12; malla.rotation.z = 0.2 * Math.cos(t * 8) * Math.max(0, 1 - t * 1.4); }
    else { malla.scale.setScalar(e); malla.rotation.z = -Math.min(1, t / 0.8) * (Math.PI / 3) * 2; }
  }

  /** Final: las cartas del descarte se abren en abanico sobre la mesa. */
  celebrar(gana) {
    if (!gana) return;
    const m = this.m, piezas = [...this.cartas.values()].filter((p) => p.zona === "descarte");
    piezas.forEach((p, i) => {
      const a = ((i / Math.max(1, piezas.length - 1)) * 2 - 1) * 1.05;
      const w = Math.min(this.d.W * 0.2, 150);
      const f = this.frente({ x: this.d.W / 2 + Math.sin(a) * w * 1.5, y: this.d.H * 0.46 - Math.cos(a) * w * 0.8, w, giro: a }, i, 0.7);
      p.clave = "final";
      m.mover(p.malla, f, { ms: 700, retraso: 1150 + i * 45, alto: 0.6 });
    });
  }

  destruir() {
    this.alPosar = null;
    this.posar();
    for (const p of this.cartas.values()) this.m.mundo.remove(p.malla), p.cara?.map.dispose(), p.cara?.dispose();
    this.baraja.soltar();
    Object.values(this.piezaMotivo).forEach((g) => g.dispose());
    this.alCaer = null;
    [this.canto, this.blanca, this.dorso, this.dorso.map, this.matHalo, this.matHalo.map, this.geo, this.geoHalo, this.matMotivo, this.matOro].forEach((x) => x.dispose());
    this.m.destruir();
  }
}

const RADIO = 2.3; // el disco, en anchos de carta
const zonaDe = (sitio) => sitio.split(":")[0];
const bordeDe = (ancho) => Math.min(0.5, ancho * 0.07);
const orla = (ancho) => bordeDe(ancho) * 2 + 0.38; // lo que sobresale el marco de laca y madera

function dibujarHalo(c, w, h) {
  const mx = (0.15 / 1.3) * w, my = (0.15 / (PROPORCION + 0.3)) * h, r = 0.09 / 1.3 * w;
  c.shadowColor = "rgba(255,196,64,.95)"; c.shadowBlur = w * 0.075;
  c.fillStyle = "#ffcf5a";
  c.beginPath(); c.roundRect(mx - 3, my - 3, w - mx * 2 + 6, h - my * 2 + 6, r + 3);
  c.fill(); c.fill();
  c.shadowBlur = 0;
  c.beginPath(); c.roundRect(mx - 6, my - 6, w - mx * 2 + 12, h - my * 2 + 12, r + 5);
  c.fillStyle = "#ffe9a6"; c.fill();
}
function dibujarChispa(c, w) {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.28, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, w, w);
}
function dibujarHaloRedondo(c, w) {
  const g = c.createRadialGradient(w / 2, w / 2, w * 0.12, w / 2, w / 2, w / 2);
  g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(0.5, "rgba(255,255,255,.32)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, w, w);
}
function dibujarAro(c, w) {
  const g = c.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2);
  g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.72, "rgba(255,255,255,.4)"); g.addColorStop(0.86, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, w, w);
}
/** Grabado del plato: rosetón de doce pétalos, anillo de nubes y los cuatro motivos. */
function grabado(c, w, tinta) {
  const o = w / 2;
  c.strokeStyle = c.fillStyle = tinta;
  for (const [r, a] of [[0.487, 7], [0.468, 2.5], [0.352, 2.5], [0.338, 5], [0.12, 4]]) { c.lineWidth = a; c.beginPath(); c.arc(o, o, w * r, 0, TAU); c.stroke(); }
  c.lineWidth = 3;
  for (let i = 0; i < 12; i++) { c.save(); c.translate(o, o); c.rotate((i * TAU) / 12); c.beginPath(); c.moveTo(0, -w * 0.12); c.bezierCurveTo(w * 0.075, -w * 0.2, w * 0.06, -w * 0.29, 0, -w * 0.335); c.bezierCurveTo(-w * 0.06, -w * 0.29, -w * 0.075, -w * 0.2, 0, -w * 0.12); c.stroke(); c.restore(); }
  c.lineWidth = 4; c.lineCap = "round";
  for (let i = 0; i < 24; i++) {
    c.save(); c.translate(o, o); c.rotate((i * TAU) / 24); c.translate(0, -w * 0.411);
    if (i % 6 === 0) pintarMotivo(c, ["yellow", "blue", "green", "red"][i / 6], 0, 0, w * 0.042, tinta);
    else for (const [x, y, r] of [[-20, 8, 17], [6, -4, 24], [30, 10, 14]]) { c.beginPath(); c.arc(x, y, r, Math.PI, TAU * 0.98); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.5, Math.PI, TAU * 0.98); c.stroke(); }
    c.restore();
  }
}
function dibujarPlato(c, w) {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "#4a1830"); g.addColorStop(0.7, "#2c0d20"); g.addColorStop(1, "#1a0714");
  c.fillStyle = g; c.fillRect(0, 0, w, w); grabado(c, w, "#c08a34");
}
/** Sello del anillo: esmalte hondo y el motivo del palo en marfil, para que se reconozca de lejos. */
function dibujarSello(c, w, q) {
  const o = w / 2, g = c.createRadialGradient(o, o * 0.7, 0, o, o, o); g.addColorStop(0, PALO[q].claro); g.addColorStop(1, PALO[q].hondo);
  c.fillStyle = g; c.fillRect(0, 0, w, w);
  c.strokeStyle = "rgba(255, 236, 190, .55)"; c.lineWidth = w * 0.014; c.beginPath(); c.arc(o, o, w * 0.41, 0, TAU); c.stroke();
  c.shadowColor = "rgba(20, 4, 10, .6)"; c.shadowBlur = w * 0.03; c.shadowOffsetY = w * 0.014;
  pintarMotivo(c, q, o, o, w * 0.27, "#fff3d2");
}
function dibujarBrillo(c, w) {
  c.fillStyle = "#000"; c.fillRect(0, 0, w, w);
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "#5a5a5a"); g.addColorStop(0.75, "#1c1c1c"); g.addColorStop(1, "#303030"); c.fillStyle = g; c.fillRect(0, 0, w, w);
  grabado(c, w, "#fff");
}
/** Pétalo: hondo en la base, claro en la punta, con sus venas; el filo de oro va aparte para que no se tiña. */
function dibujarPetalo(c, w, h) {
  const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, "#3a3a3a"); g.addColorStop(0.45, "#9a9a9a"); g.addColorStop(1, "#ffffff"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = "rgba(0,0,0,.22)"; c.lineWidth = 2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(w / 2 + i * 6, h); c.quadraticCurveTo(w / 2 + i * 22, h * 0.45, w / 2 + i * 12, 0); c.stroke(); }
  filoPetalo(c, w, h, "#000");
}
function dibujarFilo(c, w, h) { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); filoPetalo(c, w, h, "#e0a040"); }
function filoPetalo(c, w, h, tinta) { c.fillStyle = tinta; c.fillRect(0, 0, w * 0.075, h); c.fillRect(w * 0.925, 0, w * 0.075, h); c.fillRect(0, 0, w, h * 0.045); }
/** Anillo de fuera: laca roja con greca de oro. */
function dibujarAnillo(c, w, relieve) {
  const o = w / 2;
  c.fillStyle = relieve ? "#000" : "#5c0d20"; c.fillRect(0, 0, w, w); c.strokeStyle = relieve ? "#fff" : "#f0bc55"; c.lineCap = "square";
  c.lineWidth = 4; for (const r of [0.485, 0.392]) { c.beginPath(); c.arc(o, o, w * r, 0, TAU); c.stroke(); }
  c.lineWidth = 5;
  for (let i = 0; i < 56; i++) { c.save(); c.translate(o, o); c.rotate((i * TAU) / 56); c.translate(0, -w * 0.438); c.beginPath(); [[-22, 26], [-22, -26], [18, -26], [18, 14], [-6, 14], [-6, -8]].forEach(([x, y], k) => c[k ? "lineTo" : "moveTo"](x, y)); c.stroke(); c.restore(); }
}
