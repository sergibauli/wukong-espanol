// Pinball del dragón · la máquina de laca, oro y jade en 3D. Solo pinta: lee el estado de MotorPinball en cada
// fotograma. Se monta sobre Mesa3D (render, luz, entorno y encuadre de los juegos de tablero).
// Unidades: la mesa lógica (400 × 720) pasa a 10 × 18; x → X, y → Z (hacia el jugador), alto → Y.
import {
  AdditiveBlending, BackSide, BufferGeometry, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DoubleSide,
  ExtrudeGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, PMREMGenerator, PointLight, Quaternion, Scene, Shape,
  Path, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { Mesa3D } from "./tablero/mesa3d.js";
import { losa, oro, textura } from "./tablero/materiales.js";
import { ARCO, BOCA_RAMPA, CARRILES, CARRIL_CHAR, LARGO_FLIPPER, LUCES, POSTES, RADIO, RAMPA, limitar, puntoRampa, repartos } from "./pinballMotor.js";
import { Dragon } from "./pinballDragon3d.js";
import { E, X, Z, barrer, fundir, girarAlSuelo, placaDe, placaEnMesa } from "./pinballFormas3d.js";

const ALTO_RIEL = 0.4;
const LETRA = "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
const CALIGRAFIA = "STKaiti, KaiTi, 'Songti SC', 'Noto Serif SC', serif";
const suave = (t) => { const k = limitar(t, 0, 1); return k * k * (3 - 2 * k); };

/** Altura de la bola en la rampa del dragón: sube al entrar, vuela y baja al final. */
const alturaRampa = (t) => 1.1 * suave(t / 0.2) * suave((1 - t) / 0.16);

// ---------- Texturas ----------
function texTablero() {
  return textura(1024, 1024, (g, W, H) => {
    g.scale(W / 400, H / 720);
    const laca = g.createRadialGradient(187, 380, 20, 187, 400, 470);
    laca.addColorStop(0, "#c81a30");
    laca.addColorStop(0.45, "#a80f25");
    laca.addColorStop(0.8, "#730819");
    laca.addColorStop(1, "#3d040d");
    g.fillStyle = laca;
    g.fillRect(0, 0, 400, 720);
    // Nubes talladas en la laca: surco oscuro con canto claro
    const nube = (x, y, s) => {
      for (const [dy, color] of [[1, "rgba(255,130,115,.10)"], [0, "rgba(60,0,10,.24)"]]) {
        g.strokeStyle = color;
        g.lineWidth = 1.6;
        for (const [cx, cy, r] of [[0, 0, 11], [17, -7, 14], [35, 0, 10]]) {
          for (let k = 0; k < 3; k++) {
            g.beginPath();
            g.arc(x + cx * s, y + dy + cy * s, Math.max(1.5, (r - k * 4) * s), Math.PI * 0.92, Math.PI * 2.3);
            g.stroke();
          }
        }
        g.beginPath();
        g.moveTo(x - 26 * s, y + dy + 11 * s);
        g.quadraticCurveTo(x + 16 * s, y + dy + 19 * s, x + 60 * s, y + dy + 9 * s);
        g.stroke();
      }
    };
    for (let j = 0; j < 13; j++) for (let i = 0; i < 5; i++) nube(10 + i * 84 + (j % 2) * 42, 40 + j * 50, 0.82);
    // Filetes de oro incrustados siguiendo el contorno
    const filete = (d, ancho, color) => {
      g.strokeStyle = color;
      g.lineWidth = ancho;
      g.beginPath();
      g.moveTo(12 + d, 528 - d * 0.4);
      g.lineTo(12 + d, ARCO.y);
      g.arc(ARCO.x, ARCO.y, ARCO.r - d, Math.PI, 0);
      g.stroke();
    };
    filete(23, 2.4, "#d9a13a");
    filete(27.5, 0.9, "#a87421");
    g.strokeStyle = "#d9a13a";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(339, 262);
    g.lineTo(339, 440);
    g.stroke();
    // Sombra de contacto junto a las paredes
    g.strokeStyle = "rgba(20,0,4,.34)";
    for (const w of [34, 20, 10]) {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(12, 716);
      g.lineTo(12, ARCO.y);
      g.arc(ARCO.x, ARCO.y, ARCO.r, Math.PI, 0);
      g.stroke();
    }
    // Carril de lanzamiento y desagüe
    const canal = g.createLinearGradient(362, 0, 395, 0);
    canal.addColorStop(0, "#160205");
    canal.addColorStop(0.5, "#4a0d17");
    canal.addColorStop(1, "#160205");
    g.fillStyle = canal;
    for (let i = 0; i < 24; i++) { g.globalAlpha = (i + 1) / 24; g.fillRect(364, 196 + i * 4, 32, 4.2); }
    g.fillRect(364, 292, 32, 430);
    const pozo = g.createLinearGradient(0, 615, 0, 716);
    pozo.addColorStop(0, "rgba(12,0,3,0)");
    pozo.addColorStop(1, "rgba(12,0,3,.92)");
    g.fillStyle = pozo;
    g.fillRect(104, 615, 166, 105);
    // Flechas hacia la rampa
    g.fillStyle = "#e6b24a";
    for (let i = 0; i < 3; i++) {
      const y = 352 + i * 17;
      g.globalAlpha = 1 - i * 0.24;
      g.beginPath();
      g.moveTo(36, y - 9); g.lineTo(48, y + 4); g.lineTo(36, y - 1); g.lineTo(24, y + 4);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

/** Jade: verde hondo con vetas lechosas. */
const texJade = () => textura(256, 256, (g, W, H) => {
  g.fillStyle = "#23845a";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 34; i++) {
    const x = (i * 97) % W, y = (i * 61) % H, r = 26 + ((i * 13) % 38), m = g.createRadialGradient(x, y, 0, x, y, r);
    m.addColorStop(0, i % 3 ? "rgba(170,240,200,.26)" : "rgba(4,60,36,.4)");
    m.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = m;
    g.fillRect(0, 0, W, H);
  }
  g.strokeStyle = "rgba(220,255,236,.32)";
  for (let i = 0; i < 9; i++) { g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(-10, i * 32); g.bezierCurveTo(80, i * 32 + 40, 160, i * 32 - 44, 270, i * 32 + 18); g.stroke(); }
}, { repetir: 1 });

const texHalo = () => textura(64, 64, (g) => {
  const h = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  h.addColorStop(0, "rgba(255,255,255,1)");
  h.addColorStop(0.18, "rgba(255,255,255,.62)");
  h.addColorStop(0.5, "rgba(255,255,255,.16)");
  h.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = h;
  g.fillRect(0, 0, 64, 64);
});

/** Inserto luminoso del tablero: medallón con un signo. */
function texInserto(signo, { rombo = false, letra = CALIGRAFIA, tam = 74 } = {}) {
  return textura(128, 128, (g) => {
    g.translate(64, 64);
    const forma = (r) => {
      g.beginPath();
      if (rombo) { g.moveTo(0, -r); g.lineTo(r, 0); g.lineTo(0, r); g.lineTo(-r, 0); g.closePath(); } else g.arc(0, 0, r, 0, 7);
      g.fill();
    };
    g.fillStyle = "#e0ab45"; forma(62);
    g.fillStyle = "#5a0a14"; forma(rombo ? 52 : 54);
    g.fillStyle = "#ffe3a0";
    g.font = `800 ${tam}px ${letra}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(signo, 0, 5);
  });
}

function texCartel(texto, ancho, alto, { letra = LETRA, tam = 30, fondo = "#2a060b", tinta = "#ffe3a0", canto = "#d9a13a" } = {}) {
  return textura(ancho * 4, alto * 4, (g) => {
    g.scale(4, 4);
    g.fillStyle = canto;
    g.fillRect(0, 0, ancho, alto);
    g.fillStyle = fondo;
    g.beginPath(); g.roundRect(2, 2, ancho - 4, alto - 4, 4); g.fill();
    g.fillStyle = tinta;
    g.font = `800 ${tam}px ${letra}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(texto, ancho / 2, alto / 2 + 1, ancho - 8);
  });
}

/** Reparte una palabra en una o dos líneas y calcula la letra más grande que cabe (en unidades de mesa). */
const regla = document.createElement("canvas").getContext("2d");
function componer(texto, ancho) {
  const opciones = repartos(texto);
  let mejor = null;
  for (const lineas of opciones) {
    regla.font = `800 100px ${LETRA}`;
    const w = Math.max(...lineas.map((l) => regla.measureText(l).width)) / 100;
    const tope = lineas.length > 1 ? 22 : 23;
    // hasta un 12 % se estrecha la letra antes de encogerla
    const tam = Math.min(tope, ancho / (w * 0.88));
    // a igualdad de letra gana el reparto más equilibrado
    if (mejor?.lineas.length === 1 && mejor.tam >= 20.4) break; // si en una línea ya se lee bien, una línea
    if (!mejor || tam > mejor.tam + 0.4 || (mejor.lineas.length > 1 && tam > mejor.tam - 0.01 && w < mejor.w)) mejor = { lineas, tam, w, aprieta: Math.min(1, ancho / (w * tam)) };
  }
  mejor.alto = mejor.lineas.length > 1 ? mejor.tam * 1.86 + 6 : 34;
  return mejor;
}

const ESTADOS = {
  normal: { fondo: ["#fffaf0", "#f0dfbd"], tinta: "#3a0a12", canto: "#8f0c21" },
  bien: { fondo: ["#2f9a62", "#125331"], tinta: "#ffffff", canto: "#bff5d4" },
  mal: { fondo: ["#c8213a", "#6d0a18"], tinta: "#ffffff", canto: "#ffc2b8" },
};
function pintarCara(g, W, H, comp, ancho, estado) {
  const e = ESTADOS[estado], k = W / ancho;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const f = g.createLinearGradient(0, 0, 0, H);
  f.addColorStop(0, e.fondo[0]);
  f.addColorStop(1, e.fondo[1]);
  g.fillStyle = f;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = e.canto;
  g.lineWidth = 1.5 * k;
  g.beginPath(); g.roundRect(2.6 * k, 2.6 * k, W - 5.2 * k, H - 5.2 * k, 4 * k); g.stroke();
  g.fillStyle = e.tinta;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 ${comp.tam * k}px ${LETRA}`;
  comp.lineas.forEach((l, i) => {
    g.setTransform(comp.aprieta, 0, 0, 1, W / 2, H / 2 + (i - (comp.lineas.length - 1) / 2) * comp.tam * 0.88 * k + 0.4 * k);
    g.fillText(l, 0, 0);
  });
}

// ---------- Máquina ----------
const MAX_HALOS = 340;
const aux = new Object3D();
const color = new Color();

export class MaquinaPinball {
  /** alColocar({ palabra, frente, fondo }): dónde caen en pantalla el aliento del dragón, la barra delantera y la trasera. */
  constructor(canvas, motor, { alColocar } = {}) {
    this.motor = motor;
    this.alColocar = alColocar;
    this.libre = { arriba: 100, abajo: 40, izq: 0, der: 0 };
    this.modo = "reposo"; // reposo | juego | quieto
    this.reloj = 0;
    this.pulso = 0;
    this.puntosVistos = 0;
    this.placas = new Map();
    const mesa = (this.mesa = new Mesa3D(canvas));
    mesa.sol.intensity = 2.3;
    mesa.foco.intensity = 46;
    mesa.foco.position.set(-1, 13, 2);
    mesa.foco.angle = 0.75;
    if (import.meta.env.DEV) this.dibujos = () => mesa.renderer.info.render;
    const s = mesa.sol.shadow.camera;
    s.left = -9; s.right = 9; s.top = 11; s.bottom = -11; s.near = 1; s.far = 32;
    s.updateProjectionMatrix();
    this.luzGolpe = new PointLight("#ffb45a", 0, 7, 1.6);
    this.luzGolpe.position.y = 1.2;
    mesa.mundo.add(this.luzGolpe);
    this.mats = {
      oro: oro({ roughness: 0.24 }),
      lacaNegra: new MeshStandardMaterial({ color: "#2b0509", roughness: 0.3, envMapIntensity: 1.1 }),
      laca: new MeshPhysicalMaterial({ color: "#240509", roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 0.7 }),
      jade: new MeshPhysicalMaterial({ map: texJade(), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5, emissive: "#1c9a5c", emissiveIntensity: 0.12 }),
    };
    this.construirMueble();
    this.construirRieles();
    this.construirRampa();
    this.construirFaroles();
    this.construirInsertos();
    this.construirMandos();
    this.construirBola();
    this.construirLuces();
    this.dragon = new Dragon(mesa.mundo, () => mesa.pedir());
    mesa.alMedir = () => this.encuadrar(false);
    mesa.alLatir = (dt, ahora) => this.latir(dt, ahora);
    mesa.quieto = motor.reducido;
    this.encuadrar();
  }

  pieza(geometria, material, { sombra = true, recibe = true, y = 0 } = {}) {
    const m = new Mesh(geometria, material);
    m.castShadow = sombra;
    m.receiveShadow = recibe;
    m.position.y = y;
    this.mesa.mundo.add(m);
    return m;
  }

  // ---- Mueble: tablero hundido, cubierta de laca con filo de oro y frontal ----
  construirMueble() {
    const { oro: mOro, laca, lacaNegra } = this.mats;
    const tablero = this.pieza(new PlaneGeometry(400 * E, 720 * E).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: texTablero(), roughness: 0.34, envMapIntensity: 0.9 }), { sombra: false });
    tablero.position.set(X(200), 0, 0);
    const cubierta = new Shape();
    const x0 = -16, x1 = 422, y0 = -18, y1 = 830, r = 26;
    cubierta.moveTo((x0 + r) * E, y0 * E);
    cubierta.lineTo((x1 - r) * E, y0 * E);
    cubierta.quadraticCurveTo(x1 * E, y0 * E, x1 * E, (y0 + r) * E);
    cubierta.lineTo(x1 * E, y1 * E);
    cubierta.lineTo(x0 * E, y1 * E);
    cubierta.lineTo(x0 * E, (y0 + r) * E);
    cubierta.quadraticCurveTo(x0 * E, y0 * E, (x0 + r) * E, y0 * E);
    const hueco = new Path();
    hueco.moveTo(12 * E, 716 * E);
    hueco.lineTo(12 * E, ARCO.y * E);
    hueco.absarc(ARCO.x * E, ARCO.y * E, ARCO.r * E, Math.PI, Math.PI * 2, false);
    hueco.lineTo(395 * E, 716 * E);
    hueco.closePath();
    cubierta.holes.push(hueco);
    this.pieza(girarAlSuelo(new ExtrudeGeometry(cubierta, { depth: 0.42, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 40 }), 0.45), laca, { sombra: true });
    // Barra delantera (sobre ella van los botones) y frontal del mueble
    this.pieza(placaEnMesa([[-18, 746], [424, 746], [424, 832], [-18, 832]], 0.5, 0.06), lacaNegra, { y: 0.12 });
    const frente = this.pieza(new PlaneGeometry(444 * E, 9), lacaNegra, { sombra: false });
    frente.position.set(X(203), -4.05, Z(833));
    const filos = [
      barrer([[-15, 830], [-15, 8], [-9, -9], [8, -16], [398, -16], [415, -9], [421, 8], [421, 830]], 2.4, 0.56),
      barrer([[-17, 748], [423, 748]], 1.8, 0.68),
      barrer([[-17, 830], [423, 830]], 2.2, 0.68),
    ];
    // Volutas de nube en las cuatro esquinas de la cubierta
    const voluta = (x, y, s, giro) => {
      for (const [cx, cy, rr, de, a] of [[0, 0, 9, 0.2, 5], [15, 5, 7, -0.6, 4.2], [-3, 15, 7, 1.6, 4.4], [0, 0, 4, 1, 4.6]]) {
        const t = new TorusGeometry(rr * s * E, 1.15 * E, 6, 20, a).rotateZ(de).translate(cx * s * E, cy * s * E, 0).rotateZ(giro);
        filos.push(t.toNonIndexed().rotateX(Math.PI / 2).translate(X(x), 0.46, Z(y)));
      }
    };
    voluta(24, 24, 1.5, 0);
    voluta(382, 24, 1.5, Math.PI / 2);
    filos.push(barrer([[3, 720], [3, 205], [12, 140]], 0.9, 0.465), barrer([[405, 720], [405, 205], [396, 140]], 0.9, 0.465));
    this.pieza(fundir(filos), mOro);
    // Cristal: un reflejo oblicuo apenas visible
    const cristal = this.pieza(new PlaneGeometry(384 * E, 712 * E).rotateX(-Math.PI / 2), new MeshBasicMaterial({
      map: textura(256, 256, (g) => {
        const b = g.createLinearGradient(0, 40, 200, 230);
        for (const [p, a] of [[0, 0], [0.34, 0], [0.4, 0.7], [0.5, 0.45], [0.53, 0], [0.62, 0], [0.65, 0.35], [0.69, 0], [1, 0]]) b.addColorStop(p, `rgba(255,244,225,${a})`);
        g.fillStyle = b;
        g.fillRect(0, 0, 256, 256);
      }), transparent: true, opacity: 0.075, depthWrite: false, depthTest: false, blending: AdditiveBlending,
    }), { sombra: false, recibe: false, y: 1.3 });
    cristal.position.x = X(203);
    cristal.renderOrder = 20;
  }

  construirRieles() {
    const { oro: mOro, lacaNegra, jade } = this.mats;
    const arco = [];
    for (let i = 0; i <= 44; i++) {
      const a = Math.PI + (Math.PI * i) / 44;
      arco.push([ARCO.x + Math.cos(a) * ARCO.r, ARCO.y + Math.sin(a) * ARCO.r]);
    }
    const rieles = [
      barrer([[12, 716], [12, 460], ...arco, [395, 460], [395, 716]], 2.5, 0.5),
      barrer([[362, 716], [362, 264]], 2.5, ALTO_RIEL),
      barrer([[12, 532], [106, 624], [106, 716]], 3, ALTO_RIEL),
      barrer([[362, 532], [268, 624], [268, 716]], 3, ALTO_RIEL),
      barrer([[48, 452], [48, 530], [94, 566], [48, 452]], 2.4, ALTO_RIEL),
      barrer([[326, 452], [326, 530], [280, 566], [326, 452]], 2.4, ALTO_RIEL),
      ...POSTES.map((x) => barrer([[x, 102], [x, 62]], 4, 0.36)),
    ];
    this.pieza(fundir(rieles), mOro);
    this.pieza(fundir([
      placaEnMesa([[14, 538], [104, 627], [104, 716], [14, 716]], 0.3, 0.02),
      placaEnMesa([[360, 538], [270, 627], [270, 716], [360, 716]], 0.3, 0.02),
    ]), lacaNegra);
    this.jades = [[[51, 462], [51, 528], [88, 559]], [[323, 462], [323, 528], [286, 559]]].map((p) => {
      const m = jade.clone();
      this.pieza(placaEnMesa(p, 0.33, 0.03), m);
      return m;
    });
  }

  construirRampa() {
    const puntos = [];
    const N = 60;
    for (let i = 0; i <= N; i++) { const p = puntoRampa(i / N); puntos.push([p.x, p.y, alturaRampa(i / N)]); }
    const borde = (signo) => new CatmullRomCurve3(puntos.map(([x, y, h], i) => {
      const a = puntos[Math.max(0, i - 1)], b = puntos[Math.min(N, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return new Vector3(X(x + (-(b[1] - a[1]) / l) * 10 * signo), h + 0.14, Z(y + ((b[0] - a[0]) / l) * 10 * signo));
    }));
    const lados = [borde(-1), borde(1)];
    const tubos = lados.map((c) => new TubeGeometry(c, 90, 0.05, 6));
    for (const i of [14, 26, 38, 50]) {
      const [x, y, h] = puntos[i];
      tubos.push(new CylinderGeometry(0.045, 0.06, h, 6).translate(X(x), h / 2, Z(y)));
      tubos.push(new TorusGeometry(10 * E, 0.035, 5, 14, Math.PI).rotateZ(Math.PI).rotateY(Math.atan2(-(puntos[i + 1][0] - puntos[i][0]), -(puntos[i + 1][1] - puntos[i][1]))).translate(X(x), h + 0.14, Z(y)));
    }
    const { x1, x2, y1 } = BOCA_RAMPA;
    tubos.push(new TorusGeometry(((x2 - x1) / 2) * E, 0.07, 8, 24, Math.PI).translate(X((x1 + x2) / 2), 0.05, Z(y1 + 20)));
    this.pieza(fundir(tubos), this.mats.oro, { recibe: false });
    const pos = [], ind = [], a = lados[0].getPoints(70), b = lados[1].getPoints(70);
    a.forEach((p, i) => { pos.push(p.x, p.y - 0.1, p.z, b[i].x, b[i].y - 0.1, b[i].z); if (i) { const k = i * 2; ind.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const suelo = new BufferGeometry();
    suelo.setAttribute("position", new Float32BufferAttribute(pos, 3));
    suelo.setIndex(ind);
    suelo.computeVertexNormals();
    this.pieza(suelo, new MeshStandardMaterial({ color: "#ff6a3a", emissive: "#8f1a10", emissiveIntensity: 0.5, roughness: 0.15, transparent: true, opacity: 0.38, side: DoubleSide, depthWrite: false }), { sombra: false, recibe: false }).renderOrder = 6;
    const cartel = this.pieza(new PlaneGeometry(46 * E, 25 * E), new MeshStandardMaterial({ map: texCartel("龙道", 46, 25, { letra: CALIGRAFIA, tam: 20 }), roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0.25 }), { recibe: false });
    cartel.material.emissiveMap = cartel.material.map;
    cartel.position.set(X((x1 + x2) / 2), 0.78, Z(y1 + 22));
    cartel.rotation.x = -0.75;
  }

  construirFaroles() {
    // Cuerpo de seda con costillas: esfera achatada con gajos
    const r = 22 * E;
    const perfil = [];
    for (let i = 0; i <= 14; i++) { const a = -1.12 + (2.24 * i) / 14; perfil.push(new Vector2(Math.cos(a) * r, 0.36 + Math.sin(a) * 0.36)); }
    const cuerpo = new LatheGeometry(perfil, 48);
    const p = cuerpo.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 - 0.07 * Math.pow(Math.abs(Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 6)), 6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    cuerpo.computeVertexNormals();
    const tapa = new CircleGeometry(0.3, 28).rotateX(-Math.PI / 2);
    const mTapa = new MeshStandardMaterial({ map: texInserto("福", { tam: 78 }), roughness: 0.35 });
    mTapa.emissive = new Color("#ffffff"); mTapa.emissiveMap = mTapa.map; mTapa.emissiveIntensity = 0.35;
    const aros = [new TorusGeometry(0.3, 0.05, 8, 30), new TorusGeometry(0.4, 0.05, 8, 30)];
    aros[0].rotateX(Math.PI / 2).translate(0, 0.7, 0);
    aros[1].rotateX(Math.PI / 2).translate(0, 0.05, 0);
    const mAros = fundir(aros);
    this.faroles = this.motor.linternas.map((l) => {
      const g = new Group();
      const seda = new MeshStandardMaterial({ color: "#d01a2e", roughness: 0.42, emissive: "#ff5a1c", emissiveIntensity: 0.35 });
      const c = new Mesh(cuerpo, seda), t = new Mesh(tapa, mTapa), a = new Mesh(mAros, this.mats.oro);
      c.castShadow = a.castShadow = true;
      t.position.y = 0.71;
      g.add(c, t, a);
      g.position.set(X(l.x), 0, Z(l.y));
      this.mesa.mundo.add(g);
      return { g, seda };
    });
  }

  construirInsertos() {
    const inserto = (map, w, h, x, y) => {
      const m = this.pieza(new PlaneGeometry(w * E, h * E).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.12, roughness: 0.3, transparent: true }), { sombra: false, y: 0.012 });
      m.position.x = X(x);
      m.position.z = Z(y);
      return m.material;
    };
    this.insCarril = CARRILES.map((x, i) => inserto(texInserto(CARRIL_CHAR[i], { tam: 84 }), 29, 29, x, 82));
    this.insMult = [2, 3, 4, 5].map((m, i) => inserto(texInserto(`×${m}`, { rombo: true, letra: LETRA, tam: 56 }), 37, 37, 168 + (i % 2) * 38, 127 + Math.floor(i / 2) * 33));
    // Tarjetas de reglas sobre los faldones, como en las máquinas de verdad
    for (const [x, arriba, abajo] of [[58, "龙道 ×3", "Bola +1"], [317, "福禄寿", "Mult. +1"]]) {
      const m = inserto(textura(336, 256, (g) => {
        g.scale(4, 4);
        g.textAlign = "center"; g.textBaseline = "middle";
        g.strokeStyle = "#d9a13a"; g.lineWidth = 1.4;
        g.beginPath(); g.roundRect(1.5, 1.5, 81, 61, 6); g.stroke();
        g.fillStyle = "#ffd98a"; g.font = `800 20px ${LETRA}`; g.fillText(arriba, 42, 20);
        g.fillStyle = "#fff3d6"; g.font = `800 18px ${LETRA}`; g.fillText(abajo, 42, 44);
      }), 84, 64, x, 676);
      m.emissiveIntensity = 0.75;
      (this.tarjetas ||= []).push(m);
      this.mesa.mundo.children.at(-1).position.y = 0.315;
    }
    this.insSalva = inserto(texCartel("Salvabola 保球", 156, 28, { tam: 19, fondo: "#0f3d26", tinta: "#d6ffe6", canto: "#8fe0b0" }), 156, 28, 187, 684);
  }

  construirMandos() {
    const { oro: mOro, jade } = this.mats;
    const s = new Shape(), L = LARGO_FLIPPER * E, a = 10 * E, b = 6 * E;
    s.absarc(0, 0, a - 0.04, Math.PI / 2 - 0.07, Math.PI * 1.5 + 0.07, false);
    s.absarc(L, 0, b - 0.04, -Math.PI / 2 + 0.07, Math.PI / 2 - 0.07, false);
    s.closePath();
    const hoja = placaDe(s, 0.34, 0.045, 4), funda = placaDe(s, 0.12, 0.01);
    funda.scale(1.05, 1, 1.18);
    const eje = new CylinderGeometry(0.11, 0.11, 0.1, 20);
    this.palas = this.motor.flippers.map((f) => {
      const g = new Group(), h = new Mesh(hoja, jade), c = new Mesh(funda, mOro), e = new Mesh(eje, mOro);
      h.castShadow = true;
      h.position.y = 0.08;
      e.position.y = 0.45;
      g.add(h, c, e);
      g.position.set(X(f.p.x), 0.02, Z(f.p.y));
      this.mesa.mundo.add(g);
      return g;
    });
    this.embolo = new Group();
    this.embolo.add(new Mesh(new CylinderGeometry(0.3, 0.3, 0.16, 24).rotateX(Math.PI / 2), mOro));
    this.embolo.position.set(X(378.5), 0.24, 0);
    const vueltas = [];
    for (let i = 0; i <= 90; i++) vueltas.push(new Vector3(Math.cos(i * 0.5) * 0.2, Math.sin(i * 0.5) * 0.2, i / 90));
    this.muelle = new Mesh(new TubeGeometry(new CatmullRomCurve3(vueltas), 130, 0.03, 5), mOro);
    this.muelle.position.set(X(378.5), 0.24, 0);
    this.mesa.mundo.add(this.embolo, this.muelle);
  }

  construirBola() {
    // Entorno propio: abajo la laca roja, arriba la noche con los faroles; así el acero «refleja» la mesa
    const s = new Scene(), pm = new PMREMGenerator(this.mesa.renderer);
    const punto = (col, r, x, y, z) => { const m = new Mesh(new SphereGeometry(r, 12, 8), new MeshBasicMaterial({ color: new Color(...col) })); m.position.set(x, y, z); s.add(m); };
    s.add(new Mesh(new SphereGeometry(20, 16, 12), new MeshBasicMaterial({ color: new Color(0.4, 0.39, 0.42), side: BackSide })));
    const suelo = new Mesh(new CircleGeometry(19, 24).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: new Color(0.7, 0.09, 0.08) }));
    suelo.position.y = -3;
    s.add(suelo);
    punto([9, 8, 6.5], 3, -8, 12, -4);
    punto([3.2, 1.9, 0.8], 1.6, 9, 5, -7);
    punto([3, 1.5, 0.6], 1.3, -10, 3, 7);
    punto([1.8, 2, 2.6], 2.4, 8, 9, 8);
    this.rtBola = pm.fromScene(s, 0.01, 0.1, 60);
    s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    pm.dispose();
    // Banda de oro y nubes grabadas: se nota que rueda
    const mapa = textura(256, 128, (g, w, h) => {
      g.fillStyle = "#eef1f4";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#e2a93c";
      g.fillRect(0, h / 2 - 7, w, 14);
      g.strokeStyle = "#75808c";
      g.lineWidth = 3;
      for (let i = 0; i < 6; i++) for (const y of [30, 98]) { g.beginPath(); g.arc(i * 43 + 20, y, 11, 0.4, 5.2); g.stroke(); }
    });
    const mat = new MeshStandardMaterial({ map: mapa, metalness: 1, roughness: 0.09, envMap: this.rtBola.texture, envMapIntensity: 1.5, transparent: true }); // transparente siempre: si no, el sombreador ignora la opacidad
    this.bola = this.pieza(new SphereGeometry(RADIO * 1.12 * E, 32, 20), mat, { recibe: false });
    this.bola.renderOrder = 9;
    this.bolaAntes = null;
    this.giro = new Quaternion();
    this.eje = new Vector3();
    this.trozos = new InstancedMesh(new IcosahedronGeometry(0.1, 0), mat, 16);
    this.trozos.frustumCulled = false;
    this.trozos.visible = false;
    this.rumbos = Array.from({ length: 16 }, (_, i) => ({ a: (i / 16) * 6.28 + (i % 3) * 0.3, v: 0.9 + ((i * 7) % 5) * 0.32, h: 1.1 + ((i * 5) % 4) * 0.4, g: 4 + (i % 5) }));
    this.mesa.mundo.add(this.trozos);
  }

  construirLuces() {
    this.bombillas = [...LUCES.map((l) => [l.x, l.y, 0.05]), ...[23, 36, 49].map((x) => [x, 334, 0.05])];
    const n = this.bombillas.length;
    this.bulbos = new InstancedMesh(new SphereGeometry(0.075, 10, 6), new MeshBasicMaterial(), n);
    this.bombillas.forEach(([x, y, h], i) => { aux.position.set(X(x), h, Z(y)); aux.rotation.set(0, 0, 0); aux.scale.setScalar(i >= n - 3 ? 1.7 : 1); aux.updateMatrix(); this.bulbos.setMatrixAt(i, aux.matrix); this.bulbos.setColorAt(i, color.set("#4a1810")); });
    this.halos = new InstancedMesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texHalo(), transparent: true, depthWrite: false, blending: AdditiveBlending }), MAX_HALOS);
    for (let i = 0; i < MAX_HALOS; i++) this.halos.setColorAt(i, color.set("#000"));
    this.halos.renderOrder = 8;
    this.bulbos.frustumCulled = this.halos.frustumCulled = false;
    this.mesa.mundo.add(this.bulbos, this.halos);
  }

  halo(x, y, z, tam, r, g, b) {
    if (this.nHalos >= MAX_HALOS) return;
    aux.position.set(x, y, z);
    aux.quaternion.copy(this.mesa.camara.quaternion);
    aux.scale.setScalar(tam);
    aux.updateMatrix();
    this.halos.setMatrixAt(this.nHalos, aux.matrix);
    this.halos.setColorAt(this.nHalos++, color.setRGB(r, g, b));
  }

  // ---- Encuadre ----
  /** Margen de pantalla que tapan el marcador y los botones (px). */
  reservar(libre, { sinBarra = false, ms = 0 } = {}) {
    this.libre = { arriba: 0, abajo: 0, izq: 0, der: 0, ...libre };
    this.sinBarra = sinBarra;
    this.encuadrar(true, ms);
  }

  /** Cuanto más ancho es el hueco, más se tumba la mirada: la mesa llena siempre el alto y, si puede, el ancho. */
  encuadrar(aplicar = true, ms = 0) {
    const m = this.mesa, abajo = this.sinBarra ? 735 : 824, arriba = -20;
    const vista = { ancho: 440 * E, fondo: (abajo - arriba) * E, centro: [X(203), Z((abajo + arriba) / 2)], libre: this.libre, alto: 0.5 };
    const hueco = m.w - (this.libre.izq || 0) - (this.libre.der || 0);
    const tan = Math.tan((m.camara.fov * Math.PI) / 360);
    let inc = 16;
    for (; inc < 43; inc += 1.5) {
      const c = m.calcularCamara({ ...vista, inclinacion: inc });
      const prof = c.d - (Z(abajo) - c.mz) * Math.sin(c.inc);
      if (((440 * E) / (prof * tan)) * (m.h / 2) >= hueco * 0.985) break;
    }
    this.inclinacion = (inc * Math.PI) / 180;
    m.vista = { ...vista, inclinacion: inc };
    if (aplicar) m.encuadrar({ ...m.vista, ms });
    if (ms) m.paso(ms, () => { this.colocar = true; });
    this.colocar = true;
  }

  avisarSitio() {
    const m = this.mesa, p = (x, y, h) => m.aPantalla(X(x), h, Z(y));
    const izq = p(-16, 793, 0.6), der = p(422, 793, 0.6), ai = p(-16, -18, 0.5), ad = p(422, -18, 0.5);
    // El pergamino ocupa el delantal: de la punta de los flippers a la barra de botones
    const de = p(203, 679, 0.3), a = p(16, 700, 0.3), b = p(359, 700, 0.3), hasta = p(203, 744, 0.5), letrero = p(203, 150, 0.4);
    this.alColocar?.({
      frente: { x: izq.x, y: izq.y, ancho: der.x - izq.x },
      fondo: { x: ai.x, y: ai.y, ancho: ad.x - ai.x },
      palabra: { x: (a.x + b.x) / 2, y: de.y, alto: hasta.y - de.y, ancho: b.x - a.x },
      letrero: { x: letrero.x, y: letrero.y },
    });
  }

  // ---- Placas ----
  ponerPlacas() {
    const vivas = new Set(this.motor.dianas);
    for (const [d, v] of this.placas) if (!vivas.has(d)) this.quitarPlaca(d, v);
    for (const d of vivas) {
      if (this.placas.has(d)) continue;
      const comp = componer(d.texto, d.ancho - 9);
      const w = d.ancho * E, h = comp.alto * E;
      const tex = textura(512, Math.round((512 * comp.alto) / d.ancho), (g, W, H) => pintarCara(g, W, H, comp, d.ancho, "normal"));
      const cara = new MeshStandardMaterial({ map: tex, roughness: 0.4, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.22 });
      const g = new Group();
      const losaP = new Mesh(losa(w, h, 0.2, 0.13, 0.035), [cara, this.mats.oro, this.mats.oro]);
      losaP.position.set(0, 0, -h / 2); // la bisagra es el canto delantero
      losaP.castShadow = true;
      g.add(losaP);
      this.mesa.mundo.add(g);
      this.placas.set(d, { g, losaP, cara, tex, comp, estado: "normal", caida: 0 });
    }
    this.listaVista = this.motor.dianas;
  }

  quitarPlaca(d, v) {
    this.mesa.mundo.remove(v.g);
    v.losaP.geometry.dispose();
    v.tex.dispose();
    v.cara.dispose();
    this.placas.delete(d);
  }

  moverPlacas(dt) {
    const pie = 0.5 * this.inclinacion, recoger = this.motor.dianas.some((d) => d.estado === "bien");
    for (const [d, v] of this.placas) {
      const estado = this.enseñar && d.correcta && d.estado === "normal" ? "bien" : d.estado;
      if (estado !== v.estado) {
        v.estado = estado;
        const c = v.tex.image;
        pintarCara(c.getContext("2d"), c.width, c.height, v.comp, d.ancho, estado);
        v.tex.needsUpdate = true;
        v.cara.emissiveIntensity = 0.5;
      }
      // Tras el acierto se recogen todas: la mesa queda libre para el dragón y ninguna engaña hasta la palabra siguiente
      if (d.estado === "bien") v.caida = Math.min(1, v.caida + dt * 3.2);
      else if (recoger) v.caida = Math.min(1, v.caida + dt * 4.5);
      const sube = suave(d.aparece);
      const cae = v.caida * v.caida;
      const tiembla = d.golpe > 0 && d.estado === "mal" ? Math.sin(d.golpe * 60) * 0.06 : 0;
      v.g.position.set(X(d.x) + tiembla, 0.03 + (1 - sube) * 0.9 - Math.max(0, cae - 0.5) * 1.2, Z(d.y) + (v.comp.alto / 2) * E);
      v.g.visible = v.caida < 1 && sube > 0.01;
      v.g.scale.setScalar(0.55 + 0.45 * sube); // caen desde arriba: no atraviesan al dragón
      // las de dos líneas se levantan menos: si no, pisan la letra de la fila de detrás
      v.g.rotation.x = (v.comp.lineas.length > 1 ? Math.min(pie, 0.12) : pie) * sube * (1 - cae);
    }
  }

  // ---- Momentos ----
  /** El dragón despierta y dice la palabra; `mayor`: sube de nivel y el cuerpo entero se levanta del tablero. */
  despertar(mayor = false) { this.momento = { t: 0, mayor, quieto: this.motor.reducido }; this.antes = this.salto = 0; this.mesa.pedir(); }

  /** Adelanta el momento con tiempo real (aunque caigan fotogramas) y avisa a la página, que cuelga de él letras y ronda. */
  seguirMomento(ahora) {
    const q = this.momento;
    if (!q || this.motor.pausado) { this.antes = 0; return null; }
    const pasa = this.antes ? Math.min(250, ahora - this.antes) : 0;
    q.t += pasa;
    this.salto = pasa / 1000;
    this.antes = ahora;
    return q;
  }
  enseñarCorrecta(si) { this.enseñar = si; }
  jugar(modo) { this.modo = modo; this.antes = 0; clearInterval(this.goteo); if (modo === "reposo" && !this.motor.reducido) this.goteo = setInterval(() => this.mesa.pedir(), 110); this.mesa.pedir(); }

  // ---- Fotograma ----
  latir(ms, ahora) {
    const m = this.motor, dt = ms / 1000, jugando = this.modo === "juego" && !m.pausado && !m.fin;
    if (jugando) { m.avanzar(dt); this.regularCalidad(ms); }
    this.reloj += this.modo === "reposo" ? 0.11 : dt;
    this.mesa.quieto = m.reducido;
    if (m.dianas !== this.listaVista) this.ponerPlacas();
    if (m.puntos > this.puntosVistos) this.pulso = Math.min(1, this.pulso + 0.25 + (m.puntos - this.puntosVistos) / 2500);
    this.puntosVistos = m.puntos;
    this.pulso = Math.max(0, this.pulso - dt * 1.3);
    this.nHalos = 0;
    const real = this.momento ? Math.max(dt, this.salto || 0) : dt; // placas y rótulos se retiran al compás del dragón
    this.moverPlacas(real);
    this.moverMandos();
    this.moverBola(dt);
    this.encender(real);
    const q = this.seguirMomento(ahora);
    if (q || !this.momento) this.dragon.latir(dt, this, m.combo, q);
    for (let i = this.nHalos; i < (this.halosAntes || 0); i++) this.halos.setColorAt(i, color.setRGB(0, 0, 0));
    this.halosAntes = this.nHalos;
    this.halos.count = Math.max(1, this.nHalos);
    this.halos.instanceMatrix.needsUpdate = this.halos.instanceColor.needsUpdate = true;
    const t = m.sacudida * 0.0075;
    this.mesa.mundo.position.set((Math.random() - 0.5) * t, 0, (Math.random() - 0.5) * t);
    if (jugando && !m.reducido) this.mesa.mirar(limitar((m.bola.x - 200) / 420, -0.45, 0.45), limitar((m.bola.y - 400) / 900, -0.4, 0.4));
    if (this.colocar && this.mesa.cam) { this.colocar = false; this.avisarSitio(); }
    if (q) {
      const b = this.dragon.boca();
      this.alMomento?.(q, this.mesa.aPantalla(b.x, b.y, b.z));
    }
    return jugando || !!q;
  }

  /** Si el equipo no llega a 50 imágenes por segundo, baja la resolución por escalones. */
  regularCalidad(ms) {
    this.media = (this.media || 16) * 0.97 + ms * 0.03;
    this.cuadros = (this.cuadros || 0) + 1;
    if (this.cuadros > 90 && this.media > 21 && this.mesa.dprMax > 1 && window.devicePixelRatio > 1) {
      this.mesa.dprMax = Math.max(1, Math.min(this.mesa.dprMax, window.devicePixelRatio) - 0.35);
      this.cuadros = 0;
      this.media = 16;
      this.mesa.medir();
    }
  }

  moverMandos() {
    const m = this.motor;
    m.flippers.forEach((f, i) => { this.palas[i].rotation.y = f.lado < 0 ? -f.ang : f.ang - Math.PI; });
    const y = 690 + m.embolo * 26;
    this.embolo.position.z = Z(y + 3);
    this.muelle.position.z = Z(y + 5);
    this.muelle.scale.z = Math.max(0.05, (726 - y) * E);
    this.jades.forEach((j, i) => { j.emissiveIntensity = 0.12 + Math.max(0, m.slingLuz[i]) * 2.2; });
    m.linternas.forEach((l, i) => {
      const k = Math.max(0, l.luz), f = this.faroles[i], g = f.g;
      f.seda.emissiveIntensity = 0.42 + k * 2.4 + this.pulso * 0.25;
      g.scale.set(1 + k * 0.1, 1 - k * 0.14, 1 + k * 0.1);
      this.halo(X(l.x), 0.5, Z(l.y), 2.3 + k * 1.5, 0.34 + k * 0.7, 0.12 + k * 0.4, 0.04 + k * 0.1);
      if (k > 0.85) { this.luzGolpe.position.set(X(l.x), 1.2, Z(l.y)); this.luzGolpe.intensity = 26; }
    });
  }

  moverBola(dt) {
    const m = this.motor, b = m.bola, r = RADIO * E;
    const rota = b.rota > 0;
    this.bola.visible = !rota && b.y < 742;
    this.trozos.visible = rota;
    const y = b.rampa ? r + 0.03 + alturaRampa(b.rampa.t) : r;
    this.bola.position.set(X(b.x), y, Z(b.y));
    // El dragón levantado nunca tapa la bola: se pinta la última, después de la cabeza (que es transparente)
    this.bola.material.depthTest = !this.dragon.alzado;
    // Cuando pasa por detrás de la cabeza levantada se queda en un reflejo: ni tapa al dragón ni se pierde de vista
    const tapa = this.dragon.alzado && this.dragon.tapa(this.bola.position, this.mesa.camara.position);
    this.tenue = (this.tenue ?? 1) + ((tapa ? 0.28 : 1) - (this.tenue ?? 1)) * Math.min(1, dt * (tapa ? 30 : 22));
    this.bola.material.opacity = this.tenue;
    const brillo = Math.max(0, (this.tenue - 0.3) / 0.7); // tras la cabeza, sin resplandor que corte sus piezas
    if (this.bolaAntes && !rota) {
      const dx = (b.x - this.bolaAntes.x) * E, dz = (b.y - this.bolaAntes.y) * E, l = Math.hypot(dx, dz);
      if (l > 0.0005 && l < 3) { this.eje.set(dz / l, 0, -dx / l); this.bola.quaternion.premultiply(this.giro.setFromAxisAngle(this.eje, l / r)); }
    }
    this.bolaAntes = { x: b.x, y: b.y };
    if (rota) {
      const t = 0.9 - b.rota;
      this.rumbos.forEach((q, i) => {
        aux.position.set(X(b.x) + Math.cos(q.a) * q.v * t * 2, Math.max(0.05, r + q.h * t * 3 - 6.5 * t * t), Z(b.y) + Math.sin(q.a) * q.v * t * 2);
        aux.rotation.set(t * q.g, t * q.g * 0.7, 0);
        aux.scale.setScalar(1.1 - t * 0.7);
        aux.updateMatrix();
        this.trozos.setMatrixAt(i, aux.matrix);
      });
      this.trozos.instanceMatrix.needsUpdate = true;
      this.halo(X(b.x), 0.3, Z(b.y), 3.2, b.rota * 0.8, b.rota * 0.16, b.rota * 0.1);
    } else {
      m.estela.forEach((e, i) => { const a = (i + 1) / m.estela.length; this.halo(X(e.x), y - 0.05, Z(e.y), 0.32 + a * 0.4, a * 0.42 * brillo, a * 0.3 * brillo, a * 0.12 * brillo); });
      this.halo(X(b.x), y, Z(b.y), 1.5, 0.5 * brillo, 0.44 * brillo, 0.34 * brillo);
    }
    if (this.luzGolpe.intensity > 0) this.luzGolpe.intensity = Math.max(0, this.luzGolpe.intensity - dt * 70);
    for (const p of m.particulas) {
      if (this.nHalos > MAX_HALOS - 24) break;
      const v = Math.max(0, p.vida);
      color.set(p.color);
      this.halo(X(p.x), 0.25 + v * (1 - v) * 3.4, Z(p.y), p.r * 0.13 * (0.5 + v), color.r * v * 1.6, color.g * v * 1.6, color.b * v * 1.6);
    }
  }

  encender(dt) {
    const m = this.motor, t = this.reloj, n = LUCES.length, quieto = m.reducido;
    const fiesta = m.destello?.color === "oro" && m.destello.vida > 0.25;
    const cabeza = quieto ? -99 : Math.floor(t * (10 + this.pulso * 16)) % n;
    this.bombillas.forEach(([x, y], i) => {
      let k;
      if (i >= n) k = i - n < m.rampas ? 1 : 0.12;
      else {
        const dist = (cabeza - i + n) % n;
        k = fiesta ? 1 : quieto ? 0.5 : dist < 6 ? 1 - dist * 0.14 : i % 7 === Math.floor(t * 1.4) % 7 ? 0.45 : 0.16;
        k = Math.min(1, k + this.pulso * 0.4);
      }
      this.bulbos.setColorAt(i, color.setRGB(0.28 + k * 1.1, 0.09 + k * 0.72, 0.04 + k * 0.28));
      if (k > 0.3) this.halo(X(x), 0.1, Z(y), 0.75, k * 0.4, k * 0.23, k * 0.07);
    });
    this.bulbos.instanceColor.needsUpdate = true;
    this.insCarril.forEach((x, i) => { x.emissiveIntensity = m.carriles[i] ? 1.3 : 0.22; });
    this.insMult.forEach((x, i) => { x.emissiveIntensity = m.mult >= i + 2 ? 1.3 : 0.14; });
    const salva = m.salvabola > 0 && m.lanzada;
    // Mientras se lee la palabra soplada, los rótulos del delantal se apagan: una sola capa de texto
    this.callado = limitar((this.callado || 0) + (this.callar ? dt * 9 : -dt * 4), 0, 1);
    for (const x of this.tarjetas) x.opacity = 1 - this.callado;
    this.insSalva.opacity = salva ? 1 - this.callado : 0;
    this.insSalva.emissiveIntensity = salva ? (quieto || Math.floor(t * 4) % 2 === 0 ? 0.95 : 0.4) : 0;
  }

  /** Letra real de las placas en px de pantalla (para las pruebas). */
  letraPlacas() {
    return [...this.placas].map(([d, v]) => {
      const a = this.mesa.aPantalla(-0.5, 0.2, 0, v.losaP), b = this.mesa.aPantalla(0.5, 0.2, 0, v.losaP);
      return { texto: d.texto, px: +(((b.x - a.x) * E) * v.comp.tam).toFixed(1), aprieta: +v.comp.aprieta.toFixed(2) };
    });
  }

  destruir() {
    clearInterval(this.goteo);
    for (const [d, v] of [...this.placas]) this.quitarPlaca(d, v);
    this.dragon.soltar();
    this.rtBola.dispose();
    for (const i of [this.bulbos, this.halos, this.trozos]) i.dispose();
    this.mesa.destruir();
  }
}
