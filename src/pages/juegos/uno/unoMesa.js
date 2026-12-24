// v34 · Mesa 3D de UNO: tapete de seda que cambia de color desde el punto donde cae la carta, cartas con canto,
// mazo que mengua, abanicos y el «despertar» de la palabra (onda en el hilo, motivo del palo en relieve, chispas).
// Las posiciones llegan en píxeles (unoDisposicion.js) y aquí se pasan al mundo: lo de la mesa, al tapete; las manos, a
// un plano paralelo a la pantalla, para que se lean nítidas y sin deformar.
import {
  AdditiveBlending, BufferGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Points, PointsMaterial,
  Shape, Vector2, Vector3,
} from "three";
import { Mesa3D } from "../tablero/mesa3d.js";
import { azar, losa, papel, textura } from "../tablero/materiales.js";
import { alzada } from "./unoDisposicion.js";
import { DETALLE, dibujarCara, dibujarDorso, MOTIVO, PALO, pintarMotivo, PROPORCION, recorrer } from "./unoCaras.js";

const GROSOR = 0.022;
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
    this.canto = papel({ color: "#efe0c0" });
    this.dorso = papel({ map: textura(256, 364, dibujarDorso), roughness: 0.42 });
    this.blanca = papel({ color: "#fffaf0" });
    this.matHalo = new MeshBasicMaterial({ map: textura(256, 340, dibujarHalo), transparent: true, depthWrite: false, toneMapped: false });
    this.geoHalo = new PlaneGeometry(1.3, PROPORCION + 0.3).rotateX(-Math.PI / 2);
    this.piezaMotivo = {};
    this.hacerMazo();
    this.hacerDespertar();
    this.ondas = { impacto: { value: new Vector2() }, radio: { value: 40 }, viejo: { value: new Color() }, nuevo: { value: new Color() }, hiloV: { value: new Color() }, hiloN: { value: new Color() }, fuerza: { value: 0 } };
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
    if (this.tablero) { m.mundo.remove(this.tablero); soltar(this.tablero); soltar(this.bordado); m.mundo.remove(this.bordado); }
    this.tablero = m.ponerMesa({ ancho, fondo, tapete: "#858585", hilo: "#ffffff", marco: "#650917", radio: Math.min(1.1, ancho * 0.12), borde: bordeDe(ancho) });
    Object.assign(this.tablero.children[2].material, { roughness: 0.66, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.35 });
    this.tenirTapete(this.tablero.children[1].material[0]);
    this.vista = { ancho: ancho + orla(ancho), fondo: fondo + orla(ancho), centro: [0, 0], inclinacion: mesa.inclinacion, libre: { arriba: mesa.arriba, abajo: mesa.abajo, izq: mesa.lados, der: mesa.lados }, alto: 0.1 };
    m.encuadrar(this.vista);
    // Bordado del centro: los cuatro palos alrededor del descarte
    const s = this.suelo(d.descarte.x, d.descarte.y), lado = Math.min(3.5, fondo * 0.8, ancho * 0.72);
    this.bordado = new Mesh(new PlaneGeometry(lado, lado).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: textura(768, 768, dibujarBordado), transparent: true, depthWrite: false, opacity: 0.42, color: this.hiloActual || "#ffffff" }));
    const cabe = (v, medida) => Math.max(-(medida - lado) / 2 + 0.12, Math.min((medida - lado) / 2 - 0.12, v));
    this.bordado.position.set(cabe(s.x, ancho), 0.006, cabe(s.z, fondo));
    m.mundo.add(this.bordado);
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

  tenirTapete(mat) {
    const u = this.ondas;
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uImpacto: u.impacto, uRadio: u.radio, uViejo: u.viejo, uNuevo: u.nuevo, uHiloV: u.hiloV, uHiloN: u.hiloN, uFuerza: u.fuerza });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSuelo;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSuelo = (modelMatrix * vec4(position, 1.)).xz;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vSuelo;\nuniform vec2 uImpacto; uniform float uRadio, uFuerza; uniform vec3 uViejo, uNuevo, uHiloV, uHiloN;\nfloat hiloSeda, ondaSeda, dentroSeda;")
        .replace("#include <map_fragment>", `
          vec4 seda = texture2D(map, vMapUv);
          float dSeda = distance(vSuelo, uImpacto);
          hiloSeda = smoothstep(.34, .72, seda.r);
          dentroSeda = smoothstep(uRadio + .25, uRadio - .55, dSeda);
          ondaSeda = exp(-pow((dSeda - uRadio) / .5, 2.)) * uFuerza;
          diffuseColor.rgb = mix(uViejo, uNuevo, dentroSeda) * (.55 + 1.9 * min(seda.r, .34));`)
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(uHiloV, uHiloN, dentroSeda) * (hiloSeda * (.17 + 2.4 * ondaSeda) + .16 * ondaSeda);");
    };
    mat.customProgramCacheKey = () => "seda-uno";
  }

  /** Color en juego: tapete, hilo y luz. Con `desde`, el color nuevo se extiende en onda desde ese punto. */
  ponerColor(color, desde, grande) {
    const p = PALO[color], u = this.ondas, m = this.m;
    const hilo = new Color(p.hilo), luz = new Color("#ffe2b8").lerp(new Color(p.luz), 0.5);
    u.viejo.value.copy(u.nuevo.value); u.hiloV.value.copy(u.hiloN.value);
    u.nuevo.value.set(p.pano); u.hiloN.value.copy(hilo);
    const luzAntes = m.foco.color.clone(), hiloAntes = this.bordado.material.color.clone(), n = (this.turnoOnda = (this.turnoOnda || 0) + 1);
    this.hiloActual = p.hilo;
    if (!desde || m.quieto) { u.radio.value = 60; u.fuerza.value = 0; m.foco.color.copy(luz); this.bordado.material.color.copy(hilo); m.pedir(); return; }
    u.impacto.value.set(desde.x, desde.z);
    m.paso(grande ? 1150 : 950, (t) => {
      if (n !== this.turnoOnda) return;
      u.radio.value = 0.2 + (1 - Math.pow(1 - t, 2.1)) * (grande ? 13 : 11);
      u.fuerza.value = (grande ? 1.7 : 1) * Math.pow(1 - t, 0.8);
      m.foco.color.copy(luzAntes).lerp(luz, t);
      m.foco.intensity = 70 * (1 + (grande ? 1.1 : 0.45) * Math.sin(Math.PI * t));
      this.bordado.material.color.copy(hiloAntes).lerp(hilo, Math.min(1, t * 3));
      this.bordado.material.opacity = 0.42 + 0.5 * Math.pow(1 - t, 1.5);
      if (t >= 1) { u.radio.value = 60; u.fuerza.value = 0; }
    });
  }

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
    const rayas = textura(8, 256, (c, w, h) => {
      c.fillStyle = "#f1e3c4"; c.fillRect(0, 0, w, h);
      const r = azar(4);
      for (let y = 0; y < h; y += 5) { c.fillStyle = `rgba(110,60,20,${0.25 + r() * 0.35})`; c.fillRect(0, y, w, 1.6); }
    }, { repetir: [1, 1] });
    this.mazo = new Mesh(losa(1, PROPORCION, 1, 0.09, 0), [this.dorso, papel({ map: rayas }), this.canto]);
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
    const w = this.px, h = Math.round(w * PROPORCION);
    pieza.cara = papel({ map: textura(w, h, (c) => dibujarCara(c, w, h, pieza.carta, this.d.mano.w)), roughness: 0.5 });
    pieza.cara.emissiveMap = pieza.cara.map; pieza.cara.emissive.set("#ffffff"); pieza.cara.emissiveIntensity = 0;
    pieza.malla.material = [pieza.cara, this.canto, this.dorso];
  }
  quitar(id) {
    const p = this.cartas.get(id);
    this.cartas.delete(id);
    this.m.mundo.remove(p.malla);
    p.cara?.map.dispose(); p.cara?.dispose();
  }

  /** Lleva cada carta a donde dice el estado. Solo se mueve lo que ha cambiado de sitio. */
  sincronizar(estado, { elegida, jugables, activa, quien }) {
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
      if (clave === p.clave && !sale) return p;
      const zona = sitio.split(":")[0], cambia = p.zona !== zona;
      p.clave = clave; p.zona = zona;
      if (this.recolocar && !sale) { this.m.mover(p.malla, destino, { ms: 0 }); return p; }
      let retraso = capaMs, dura = ms, arco = alto;
      if (sale) {
        retraso = reparto ? nuevas * 62 : (estado.suceso.tipo === "juega" ? 520 : 40) + nuevas * 150;
        nuevas++; dura = 460; arco = 1.1;
        p.vuelaHasta = ahora + retraso + dura;
      } else if (!cambia) {
        // Recolocarse en la mano; si aún viene volando del mazo, conserva su salida
        const queda = p.vuelaHasta - ahora;
        if (queda > 0) { retraso = Math.max(0, queda - 460); dura = Math.min(460, queda); arco = 0.5; } else { dura = 200; arco = 0; }
      } else p.vuelaHasta = ahora + dura;
      this.m.mover(p.malla, destino, { ms: dura, retraso, alto: arco, curva: cambia && !sale ? "sale" : "suave" });
      return p;
    };

    // Descarte: pila desordenada; lo que sobra por debajo se retira
    const pila = estado.descarte.slice(-PILA);
    pila.forEach((carta, i) => {
      const azarId = Math.sin(carta.id * 12.9898) * 43758.5453, r = azarId - Math.floor(azarId), cima = i === pila.length - 1;
      const s = this.suelo(d.descarte.x, d.descarte.y);
      const destino = { x: s.x + (cima ? 0 : (r - 0.5) * 0.34), y: 0.004 + i * (GROSOR + 0.002), z: s.z + (cima ? 0 : (((r * 7) % 1) - 0.5) * 0.24), rx: 0, ry: cima ? (r - 0.5) * 0.12 : (r - 0.5) * 0.95, rz: 0, e: 1 };
      const p = poner(carta, "descarte", destino, { visible: true, alto: 1.5, ms: 440 });
      p.halo.visible = false;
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
    this.recolocar = false;

    if (nuevoSuceso) {
      const s = estado.suceso;
      if (s.tipo === "juega") {
        const grande = s.robadas > 0 || estado.fin !== null;
        this.despertar(s.color, grande);
      } else if (s.tipo === "reparto") this.ponerColor(estado.color);
    }
    this.m.pedir();
  }

  /* ---------- el momento: la palabra despierta ---------- */
  hacerDespertar() {
    // Esmalte del color del palo con el canto de oro
    this.matMotivo = new MeshStandardMaterial({ roughness: 0.3, emissiveIntensity: 0.3 });
    this.matOro = new MeshStandardMaterial({ color: "#ffd777", metalness: 0.7, roughness: 0.3, emissive: "#b8781a", emissiveIntensity: 0.5 });
    this.relieve = new Group();
    this.relieve.visible = false;
    this.m.mundo.add(this.relieve);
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

  despertar(color, grande) {
    const m = this.m, p = PALO[color], donde = this.suelo(this.d.descarte.x, this.d.descarte.y), base = PILA * GROSOR;
    const turno = (this.turnoDespertar = (this.turnoDespertar || 0) + 1);
    if (m.quieto) { this.ponerColor(color); return; }
    const caida = 400;
    m.paso(1, () => turno === this.turnoDespertar && this.ponerColor(color, donde, grande), caida);
    // Motivo en relieve
    this.relieve.clear();
    const malla = new Mesh(this.motivo(color), [this.matMotivo, this.matOro]);
    malla.castShadow = true;
    if (DETALLE[color].length) malla.add(new Mesh(this.motivo(color, true), this.matOro));
    this.matMotivo.color.set(color === "red" ? "#b80f26" : p.claro);
    this.matMotivo.emissive.set(p.claro);
    this.relieve.add(malla);
    // Brota en la carta y va a la zona de la palabra, donde acaba siendo el sello de la tarjeta
    const inc = m.cam.inc, { sello } = this.d, ANCHO = 0.9;
    const meta = this.frente({ x: sello.x, y: sello.y, w: (sello.gran * (grande ? 1.12 : 1)) / ANCHO }, 0, 0.8), fin = (sello.s * 0.6) / (sello.gran * (grande ? 1.12 : 1));
    // En vertical la carta queda al otro lado del texto: el motivo brota ya en su zona, para no cruzarlo
    const origen = this.d.pieza ? this.suelo(sello.x, sello.y) : donde;
    this.relieve.rotation.set(0, 0, 0);
    m.paso(1150, (t) => {
      if (turno !== this.turnoDespertar) return;
      const sale = Math.min(1, t / 0.3), seVa = Math.min(1, Math.max(0, (t - 0.64) / 0.17)), va = 1 - Math.pow(1 - Math.min(1, t / 0.26), 3);
      const brota = 1 + 2.2 * Math.pow(sale - 1, 3) + 1.2 * Math.pow(sale - 1, 2);
      const e = Math.max(0.0001, brota * meta.e * (1 + (fin - 1) * seVa * seVa * (3 - 2 * seVa)));
      this.relieve.visible = t > 0 && t < 0.86;
      this.relieve.position.set(origen.x + (meta.x - origen.x) * va, base + (meta.y - base) * va, origen.z + (meta.z - origen.z) * va);
      // Nace tumbado sobre la carta y se incorpora hacia el jugador
      malla.rotation.x = -Math.PI / 2 + inc * brota;
      this.vida(malla, color, t, e);
    }, caida);
    // Chispas del palo: ascuas, hojas, gotas o destellos
    const pos = this.chispas.geometry.attributes.position, r = azar(this.turnoDespertar * 31 + 7), n = pos.count;
    const vuelo = Array.from({ length: n }, () => ({ a: r() * TAU, v: 0.8 + r() * (grande ? 3.1 : 1.7), s: 1.2 + r() * (grande ? 3.4 : 2.1), f: r() * TAU }));
    this.chispas.material.color.set(p.luz);
    m.paso(1050, (t) => {
      if (turno !== this.turnoDespertar) return;
      this.chispas.visible = t > 0 && t < 1;
      const k = 1 - Math.pow(1 - t, 2);
      vuelo.forEach((q, i) => {
        const cae = color === "red" || color === "yellow" ? 0.2 : 2.3; // las ascuas y los destellos suben; hojas y gotas caen
        pos.setXYZ(i, donde.x + Math.cos(q.a) * q.v * k + Math.sin(q.f + t * 7) * 0.08, Math.max(0.03, base + q.s * k - cae * t * t), donde.z + Math.sin(q.a) * q.v * k * 0.85);
      });
      pos.needsUpdate = true;
      this.chispas.material.opacity = Math.min(1, (1 - t) * 1.8);
      this.chispas.material.size = (grande ? 0.32 : 0.24) * (1 - t * 0.4);
    }, caida);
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
    for (const p of this.cartas.values()) this.m.mundo.remove(p.malla), p.cara?.map.dispose(), p.cara?.dispose();
    Object.values(this.piezaMotivo).forEach((g) => g.dispose());
    [this.canto, this.blanca, this.dorso, this.dorso.map, this.matHalo, this.matHalo.map, this.geo, this.geoHalo, this.matMotivo, this.matOro].forEach((x) => x.dispose());
    this.m.destruir();
  }
}

const bordeDe = (ancho) => Math.min(0.5, ancho * 0.07);
const orla = (ancho) => bordeDe(ancho) * 2 + 0.38; // lo que sobresale el marco de laca y madera

function soltar(grupo) {
  grupo.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } });
}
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
function dibujarBordado(c, w) {
  const o = w / 2;
  c.strokeStyle = c.fillStyle = "#fff";
  for (const [r, a] of [[0.485, 5], [0.455, 2], [0.33, 2]]) { c.lineWidth = a; c.beginPath(); c.arc(o, o, w * r, 0, TAU); c.stroke(); }
  c.lineWidth = 2.5;
  for (let i = 0; i < 48; i++) {
    if (i % 12 < 2 || i % 12 > 10) continue;
    const a = (i / 48) * TAU - Math.PI / 2, x = o + Math.cos(a) * w * 0.392, y = o + Math.sin(a) * w * 0.392;
    for (const r of [0.021, 0.011]) { c.beginPath(); c.arc(x, y, w * r, 0, TAU); c.stroke(); }
  }
  ["red", "green", "blue", "yellow"].forEach((p, i) => pintarMotivo(c, p, o + Math.cos(i * Math.PI / 2 - Math.PI / 2) * w * 0.392, o + Math.sin(i * Math.PI / 2 - Math.PI / 2) * w * 0.392, w * 0.046, "#fff"));
}
