// Pinball del dragón · el dragón de oro incrustado en la mesa. Dormido es un relieve bajo; al acertar, una luz recorre
// sus escamas de la cola a la cabeza, abre el ojo y sopla hacia el jugador, donde se forma la palabra (HTML). Al subir
// de nivel el cuerpo entero se levanta del tablero y ondula.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, SphereGeometry, Vector3, CanvasTexture } from "three";
import { textura } from "./tablero/materiales.js";
import { E, X, Z } from "./pinballFormas3d.js";
import { TIEMPOS, gesto, suave } from "./pinballMomento.js";

/** Lomo del dragón, de la cola a la nuca (coordenadas de la mesa). */
const LOMO = [[84, 176], [70, 214], [96, 254], [170, 276], [256, 284], [312, 318], [306, 372], [240, 394], [150, 398], [88, 416], [70, 458], [88, 502], [120, 522], [146, 531]];
const GROSOR = 16; // medio ancho del cuerpo
const LISO = 0.055; // alto del relieve en reposo
/** Cabeza: recorte de la ilustración, girado para que mire al jugador. px → unidades de mesa. */
const CABEZA = { x: 132, y: 527, escala: 0.56, giro: 0.27, cx: 165, cy: 143 };
const OJO = [295, 168], BOCA = [334, 226], QUIJADA = [262, 188]; // la quijada gira sobre su bisagra
const RECORTE = { W: 330, H: 270, ox: 44, oy: 6 }; // px de la imagen
/** Mandíbula y barba: lo que se abre al soplar. */
const MANDIBULA = [[160, 199], [222, 203], [262, 186], [279, 190], [296, 207], [306, 225], [319, 224], [333, 216], [350, 236], [344, 268], [160, 268]];
/** Comisura → punta del labio: por aquí se separan las dos mandíbulas. */
const LABIO = [[256, 189], [268, 187], [281, 191], [296, 206], [308, 221], [321, 222], [333, 215]];
const enCabeza = ([px, py]) => {
  const { x, y, escala, giro, cx, cy } = CABEZA, a = (px - cx) * escala, b = (py - cy) * escala, c = Math.cos(giro), s = Math.sin(giro);
  return [x + a * c - b * s, y + a * s + b * c];
};
const punto = new Vector3();
/** Punto de la imagen → sitio en el plano de la cabeza. */
const enPlano = ([px, py], alto = 0) => [(px - RECORTE.ox - RECORTE.W / 2) * CABEZA.escala * E, alto, (py - RECORTE.oy - RECORTE.H / 2) * CABEZA.escala * E];

function texEscamas() {
  return textura(256, 256, (g, W, H) => {
    // v (vertical): vientre claro abajo, escamas en el lomo
    const f = g.createLinearGradient(0, 0, 0, H);
    f.addColorStop(0, "#6b3a08"); f.addColorStop(0.3, "#b9731c"); f.addColorStop(0.66, "#6b3a08"); f.addColorStop(0.76, "#f6cf80"); f.addColorStop(1, "#a86a1a");
    g.fillStyle = f;
    g.fillRect(0, 0, W, H);
    const paso = 64, alto = 46;
    for (let j = 4; j >= -1; j--) for (let i = -1; i <= 5; i++) {
      const x = i * paso + (j % 2 ? paso / 2 : 0), y = j * alto * 0.92;
      if (y > H * 0.66) continue;
      const e = g.createRadialGradient(x - 2, y - 6, 3, x + 2, y, 42);
      e.addColorStop(0, "#f7c45c"); e.addColorStop(0.5, "#b9731c"); e.addColorStop(1, "#5a2c06");
      g.fillStyle = e;
      g.beginPath();
      g.moveTo(x - 30, y - 25); g.quadraticCurveTo(x + 26, y - 27, x + 38, y); g.quadraticCurveTo(x + 26, y + 27, x - 30, y + 25);
      g.closePath();
      g.fill();
      g.strokeStyle = "#ffe08c"; g.lineWidth = 4; g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const x = i * (W / 6);
      g.strokeStyle = "#8a5512"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, H * 0.7); g.quadraticCurveTo(x + 16, H * 0.85, x + 4, H); g.stroke();
      g.strokeStyle = "#fff0bd"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + 4, H * 0.7); g.quadraticCurveTo(x + 20, H * 0.85, x + 8, H); g.stroke();
    }
  }, { repetir: 1 });
}

export class Dragon {
  constructor(mundo, pedir) {
    this.mundo = mundo;
    this.pedir = pedir;
    this.u = { uOnda: { value: -1 }, uLuz: { value: 0 }, uBrasa: { value: 0 }, uAlza: { value: 0 }, uFase: { value: 0 }, uCuello: { value: 0 }, uTira: { value: new Vector3() } };
    this.uCabeza = { uAlza: { value: 0 }, uCuello: { value: 0 }, uTira: { value: new Vector3() }, uLuz: { value: 0 }, uBulto: { value: 0 } };
    this.grupo = new Group();
    mundo.add(this.grupo);
    this.gesto = null;
    const curva = new CatmullRomCurve3(LOMO.map(([x, y]) => new Vector3(X(x), 0, Z(y))), false, "centripetal");
    const sombra = this.sombraSuelo = new Mesh(this.sombra(curva), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide }));
    this.grupo.add(sombra, new Mesh(this.cuerpo(curva), this.material({ map: texEscamas() })), new Mesh(this.aletas(curva), this.material({ color: "#d8912a" })));
    const brasa = this.ojo = new Mesh(new SphereGeometry(0.075, 14, 10), new MeshStandardMaterial({ color: "#3a0505", emissive: "#ff3a18", emissiveIntensity: 3 }));
    brasa.position.set(...enPlano(OJO, 0.09));
    brasa.scale.setScalar(0.001);
    const [cx, cy] = enCabeza([RECORTE.ox + RECORTE.W / 2, RECORTE.oy + RECORTE.H / 2]);
    this.sitio = new Vector3(X(cx), 0.03, Z(cy));
    this.cabeza = new Group(); // cráneo, quijada, garganta y ojo: se mueven juntos
    this.cabeza.position.copy(this.sitio);
    this.cabeza.rotation.y = -CABEZA.giro;
    this.cabeza.add(brasa);
    this.grupo.add(this.cabeza);
    const im = new Image();
    this.lista = new Promise((bien) => { im.onload = () => { if (!this.fuera) { this.ponerCabeza(im); pedir(); } bien(); }; im.onerror = bien; });
    im.src = "./theme/dragon-luz.webp";
  }

  /** Oro con dos añadidos en el sombreador: la luz que recorre el cuerpo (uOnda) y el alzado en ondas (uAlza). */
  material(opciones, propios = {}, bulto = false) {
    const m = new MeshStandardMaterial({ metalness: 0.55, roughness: 0.34, envMapIntensity: 1.25, ...opciones });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u, propios);
      // La cabeza, además, se hincha: aBulto = [alto, pendiente x, pendiente z] de una cabeza redondeada
      if (bulto) s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\n attribute vec3 aBulto; uniform float uBulto;")
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n objectNormal = normalize(objectNormal - vec3(aBulto.y, 0.0, aBulto.z) * uBulto * objectNormal.y);")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.y += aBulto.x * uBulto;");
      s.vertexShader = s.vertexShader
        .replace("#include <common>", `#include <common>
          attribute float aU; varying float vU; uniform float uAlza, uFase, uCuello; uniform vec3 uTira;
          float alzado() { return uAlza * mix(0.5 + 0.5 * sin(aU * 15.0 - uFase), 0.8, smoothstep(0.86, 1.0, aU)) * smoothstep(0.0, 0.12, aU); }
          float nuca() { return smoothstep(0.9, 1.0, aU); } // el final del cuello se afina y se mete bajo la cabeza levantada
          float cerca() { return smoothstep(0.66, 1.0, aU); } // el cuello acompaña a la cabeza cuando se alza, recula y golpea`)
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n float kAlza = 1.0 + (max(0.0, alzado()) * 7.0 + uCuello * cerca() * 5.0) * (1.0 - 0.85 * nuca()); objectNormal = normalize(vec3(objectNormal.x, objectNormal.y / kAlza, objectNormal.z));")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n vU = aU; transformed.y *= kAlza; transformed.y += max(0.0, alzado()) * 0.85 + uCuello * cerca() * 0.8; transformed.xz += uTira.xz * cerca(); transformed.x += uAlza * 0.12 * sin(aU * 22.0 - uFase * 1.3) * (1.0 - nuca()) + max(uAlza, uCuello) * 0.55 * nuca(); transformed.z -= max(uAlza, uCuello) * 0.12 * nuca();");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\n varying float vU; uniform float uOnda, uLuz, uBrasa;")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          float dOnda = vU - uOnda;
          float frente = exp(-dOnda * dOnda * 150.0);
          float rastro = step(dOnda, 0.0) * exp(dOnda * 3.2);
          totalEmissiveRadiance += diffuseColor.rgb * (vec3(1.0, 0.6, 0.16) * (frente * 2.1 + rastro * 0.7) * uLuz + vec3(1.0, 0.7, 0.35) * uBrasa);`);
    };
    return m;
  }

  ancho(u) { return GROSOR * E * (u < 0.55 ? 0.12 + 0.88 * suave(u / 0.55) : 1 - 0.1 * suave((u - 0.55) / 0.45)); }

  cuerpo(curva) {
    const N = 170, M = 12, pos = [], nor = [], uv = [], au = [], ind = [], largo = curva.getLength() / (GROSOR * 2 * E);
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = curva.getPointAt(u), t = curva.getTangentAt(u), w = this.ancho(u), h = LISO * (0.35 + 0.65 * (w / (GROSOR * E)));
      for (let j = 0; j <= M; j++) {
        const a = Math.PI * (j / M), c = Math.cos(a), s = Math.sin(a);
        pos.push(p.x - t.z * c * w, s * h + 0.004, p.z + t.x * c * w);
        const n = new Vector3(-t.z * c / w, s / h, t.x * c / w).normalize();
        nor.push(n.x, n.y, n.z);
        uv.push(u * largo, j / M);
        au.push(u);
        if (i && j) { const k = i * (M + 1) + j, q = k - M - 1; ind.push(q - 1, k - 1, q, k - 1, k, q); }
      }
    }
    return this.geometria(pos, nor, uv, au, ind);
  }

  /** Llamas del lomo: una fila de aletas curvas en el lado de fuera y dos barbas en la cola. */
  aletas(curva) {
    const pos = [], nor = [], uv = [], au = [], ind = [];
    const n = 46;
    for (let i = 2; i < n; i++) {
      const u = i / n, p = curva.getPointAt(u), t = curva.getTangentAt(u), w = this.ancho(u), l = w * (0.75 + 0.3 * (i % 2)), nx = t.z, nz = -t.x, k = pos.length / 3;
      const en = (a, b, y) => { pos.push(p.x + t.x * a + nx * b, y, p.z + t.z * a + nz * b); nor.push(nx * 0.4, 0.9, nz * 0.4); uv.push(0, 0); au.push(u); };
      en(-w * 0.35, w * 0.86, 0.012); en(w * 0.42, w * 0.86, 0.012); en(-w * 0.18, w + l * 0.5, 0.05); en(-w * 0.75, w + l, 0.02);
      ind.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    return this.geometria(pos, nor, uv, au, ind);
  }

  /** Sombra blanda pegada al tablero: separa el oro de la laca. */
  sombra(curva) {
    const N = 90, pos = [], ind = [], col = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = curva.getPointAt(u), t = curva.getTangentAt(u), w = this.ancho(u) * 1.75;
      for (let j = 0; j <= 2; j++) { const c = j - 1; pos.push(p.x - t.z * c * w + 0.05, 0.005, p.z + t.x * c * w + 0.08); col.push(0.06, 0, 0.01, j === 1 ? 0.9 : 0); }
      if (i) for (let j = 1; j <= 2; j++) { const k = i * 3 + j, q = k - 3; ind.push(q - 1, k - 1, q, k - 1, k, q); }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new Float32BufferAttribute(col, 4));
    g.setIndex(ind);
    return g;
  }

  geometria(pos, nor, uv, au, ind) {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    g.setAttribute("aU", new Float32BufferAttribute(au, 1));
    g.setIndex(ind);
    return g;
  }

  /** Cabeza en relieve: la ilustración da el color y su claridad, difuminada, el alto. */
  ponerCabeza(im) {
    const { W, H, ox, oy } = RECORTE;
    const c = document.createElement("canvas");
    c.width = W * 2; c.height = H * 2;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(im, ox, oy, W, H, 0, 0, W * 2, H * 2);
    // Se borra el cuello del dibujo: lo sigue el cuerpo en 3D
    g.globalCompositeOperation = "destination-out";
    g.filter = "blur(5px)";
    g.beginPath();
    for (const [x, y] of [[0, 122], [96, 116], [134, 118], [152, 134], [160, 172], [176, 170], [190, 186], [150, 300], [0, 300]]) g.lineTo((x - ox) * 2, (y - oy) * 2);
    g.closePath();
    g.fill();
    g.filter = "none";
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "rgba(150,72,0,.26)"; // más oro y menos crema, como el resto del cuerpo
    g.fillRect(0, 0, W * 2, H * 2);
    // Párpado cerrado
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#7a430c";
    g.beginPath(); g.ellipse((OJO[0] - ox) * 2, (OJO[1] - oy) * 2, 15, 9, 0.35, 0, 7); g.fill();
    const nx = 66, ny = 54, d = document.createElement("canvas");
    d.width = nx + 1; d.height = ny + 1;
    const dg = d.getContext("2d", { willReadFrequently: true });
    dg.drawImage(c, 0, 0, nx + 1, ny + 1);
    const px = dg.getImageData(0, 0, nx + 1, ny + 1).data;
    const geo = new PlaneGeometry(W * CABEZA.escala * E, H * CABEZA.escala * E, nx, ny).rotateX(-Math.PI / 2);
    const p = geo.attributes.position, au = new Float32Array(p.count).fill(1);
    for (let i = 0; i < p.count; i++) {
      const k = i * 4, claro = (px[k] * 0.4 + px[k + 1] * 0.6) / 255, a = px[k + 3] / 255;
      p.setY(i, a * (0.03 + claro * 0.075));
    }
    geo.setAttribute("aU", new Float32BufferAttribute(au, 1));
    geo.computeVertexNormals();
    // Volumen: la silueta muy difuminada da una bóveda y la claridad media marca cejas, hocico y cuernos
    const b0 = document.createElement("canvas");
    b0.width = nx + 1; b0.height = ny + 1;
    const bg = b0.getContext("2d", { willReadFrequently: true });
    bg.filter = "blur(3.2px)";
    bg.drawImage(d, 0, 0);
    const bp = bg.getImageData(0, 0, nx + 1, ny + 1).data, alto = new Float32Array(p.count), bulto = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const k = i * 4, a = bp[k + 3] / 255, claro = (bp[k] * 0.4 + bp[k + 1] * 0.6) / 255;
      alto[i] = suave((a - 0.3) / 0.7) * (0.42 + claro * 0.62);
    }
    const pasoX = (W * CABEZA.escala * E) / nx, pasoZ = (H * CABEZA.escala * E) / ny;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const v = (q, r) => alto[Math.min(ny, Math.max(0, r)) * (nx + 1) + Math.min(nx, Math.max(0, q))];
      bulto.set([v(i, j), (v(i + 1, j) - v(i - 1, j)) / (2 * pasoX), (v(i, j + 1) - v(i, j - 1)) / (2 * pasoZ)], (j * (nx + 1) + i) * 3);
    }
    geo.setAttribute("aBulto", new Float32BufferAttribute(bulto, 3));
    // Cráneo y quijada comparten relieve y cada uno lleva su trozo del dibujo
    const trozo = (quijada) => {
      const t = document.createElement("canvas");
      t.width = W * 2; t.height = H * 2;
      const q = t.getContext("2d");
      const linea = (pts) => { q.beginPath(); for (const [x, y] of pts) q.lineTo((x - ox) * 2, (y - oy) * 2); };
      if (quijada) { // un poco más grande que el hueco y difuminada: se mete por debajo del cráneo sin canto
        q.filter = "blur(4px)";
        linea(MANDIBULA); q.closePath();
        q.lineWidth = 7; q.lineJoin = "round";
        q.fill(); q.stroke();
        q.filter = "none";
        q.globalCompositeOperation = "source-in";
        q.drawImage(c, 0, 0);
        // Encía: el labio se oscurece hacia dentro y la pieza deja de parecer un recorte plano
        q.globalCompositeOperation = "source-atop";
        q.lineCap = "round";
        for (const [w, blur, color] of [[24, 8, "rgba(110,36,4,.5)"], [9, 4, "rgba(74,8,6,.85)"]]) { q.filter = `blur(${blur}px)`; q.lineWidth = w; q.strokeStyle = color; linea(LABIO); q.stroke(); }
        q.filter = "none";
      } else {
        q.drawImage(c, 0, 0);
        q.globalCompositeOperation = "destination-out";
        q.filter = "blur(4px)";
        linea(MANDIBULA); q.closePath();
        q.fill();
        q.filter = "none";
      }
      const map = new CanvasTexture(t);
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 8;
      const m = new Mesh(geo, this.material({ map, transparent: true, alphaTest: 0.06, metalness: 0.25, roughness: 0.42 }, this.uCabeza, true)); // brilla menos que el cuerpo: su dibujo ya es claro
      m.renderOrder = quijada ? 2 : 3;
      return m;
    };
    const bisagra = enPlano(QUIJADA);
    this.craneo = trozo(false);
    this.quijada = trozo(true);
    this.quijada.position.set(-bisagra[0], -0.025, -bisagra[2]);
    this.gozne = new Group();
    this.gozne.position.set(...bisagra);
    this.gozne.add(this.quijada);
    // Garganta: un cuenco entre las dos mandíbulas, casi negro al fondo y de encía junto a los labios
    const cols = LABIO.length, filas = 7, col = [], ind = [], negro = [0.045, 0.003, 0.006], encia = [0.46, 0.06, 0.03];
    for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) {
      const v = Math.pow(Math.abs((j / (filas - 1)) * 2 - 1), 1.7), k = v * (0.35 + 0.65 * (i / (cols - 1)));
      col.push(...negro.map((n, q) => n + (encia[q] - n) * k));
      if (i && j) { const p = i * filas + j; ind.push(p - filas - 1, p - 1, p - filas, p - 1, p, p - filas); }
    }
    const g3 = new BufferGeometry();
    g3.setAttribute("position", new BufferAttribute(new Float32Array(cols * filas * 3), 3));
    g3.setAttribute("color", new Float32BufferAttribute(col, 3));
    g3.setIndex(ind);
    this.garganta = new Mesh(g3, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, transparent: true, depthWrite: false }));
    this.garganta.renderOrder = 1;
    this.garganta.frustumCulled = this.garganta.visible = false;
    this.cabeza.add(this.garganta, this.gozne, this.craneo);
  }

  /** Con el dragón en alto, la bola se pinta por encima de él. */
  get alzado() { return this.u.uAlza.value > 0.02 || this.u.uCuello.value > 0.02; }

  /** Punto del que sale el fuego, en coordenadas de la mesa. */
  boca() { return this.mundo.worldToLocal(this.cabeza.localToWorld(punto.set(...enPlano(BOCA, 0.1 + this.uCabeza.uBulto.value * 0.5)))); }

  /** ¿Queda la bola detrás de la cabeza, vista desde la cámara? */
  tapa(bola, camara) {
    const k = (this.cabeza.position.y + 0.3 - bola.y) / (camara.y - bola.y);
    punto.copy(camara).sub(bola).multiplyScalar(k).add(bola);
    this.cabeza.worldToLocal(this.mundo.localToWorld(punto));
    const { W, H } = RECORTE, l = CABEZA.escala * E;
    return Math.hypot(punto.x / (W * l * 0.52), punto.z / (H * l * 0.55)) < 1;
  }

  abrir(k) {
    if (!this.gozne) return;
    const giro = -0.6 * k, c = Math.cos(giro), s = Math.sin(giro), h = 0.04 + this.uCabeza.uBulto.value * 0.42;
    this.gozne.rotation.y = giro;
    this.garganta.visible = k > 0.03;
    if (!this.garganta.visible) return;
    const p = this.garganta.geometry.attributes.position, o = enPlano(QUIJADA), filas = p.count / LABIO.length;
    LABIO.forEach(([x, y], i) => {
      const [ax, , az] = enPlano([x, y - 7]), [qx, , qz] = enPlano([x, y + 7]), a = qx - o[0], b = qz - o[2];
      const bx = o[0] + a * c + b * s, bz = o[2] - a * s + b * c;
      for (let j = 0; j < filas; j++) { const v = j / (filas - 1); p.setXYZ(i * filas + j, ax + (bx - ax) * v, h - 0.05 - Math.sin(Math.PI * v) * 0.22, az + (bz - az) * v); }
    });
    // El fuego la alumbra por dentro
    this.garganta.material.color.setRGB(1 + k * 1.1, 1 + k * 0.7, 1 + k * 0.4);
    p.needsUpdate = true;
  }

  /** Coloca el dragón; `momento` = { t, mayor, quieto } con el reloj de la máquina, o null si duerme. */
  latir(dt, maquina, combo, momento) {
    const u = this.u, reposo = 0.1 + Math.min(combo, 6) * 0.05 + maquina.pulso * 0.14;
    u.uBrasa.value += (reposo - u.uBrasa.value) * Math.min(1, dt * 4);
    let ojo = 0, alza = 0, g = null;
    u.uLuz.value = 0; u.uOnda.value = -1;
    if (momento?.quieto) { u.uBrasa.value = 0.9; ojo = 1; }
    else if (momento) {
      const { t, mayor } = momento, T = TIEMPOS[mayor ? "mayor" : "corto"];
      g = gesto(t, mayor);
      u.uOnda.value = g.onda;
      u.uLuz.value = g.luz * (mayor ? 1.25 : 1.1);
      u.uFase.value = t * 0.009;
      if (mayor) alza = suave(t / T.alza) * suave((T.fin - t) / 500);
      ojo = suave((t - T.alza * 0.4) / 90) * g.luz;
    }
    const sube = g?.sube || 0, atras = g?.atras || 0, golpe = g?.golpe || 0;
    // Se alza y recula cargando aire; luego lanza la cabeza hacia delante y abajo
    const dx = -0.3 * atras + 0.12 * golpe, dz = -1.25 * atras - 0.05 * golpe, alto = sube * (1.35 - 0.75 * golpe);
    u.uAlza.value = alza;
    u.uCuello.value = sube * (alza ? 0.45 : 1) * (1 - 0.35 * golpe);
    u.uTira.value.set(dx, 0, dz);
    this.uCabeza.uLuz.value = u.uLuz.value * 0.4;
    this.uCabeza.uBulto.value = sube * 0.62;
    this.cabeza.position.set(this.sitio.x + dx, 0.03 + alto + alza * 0.25, this.sitio.z + dz);
    this.cabeza.rotation.set(0.4 * atras - 0.06 * golpe, -CABEZA.giro + 0.1 * atras, 0);
    this.cabeza.scale.setScalar(1 + sube * 0.1 + golpe * 0.07);
    this.abrir(g?.boca || 0);
    for (const m of [this.craneo, this.quijada]) if (m) m.castShadow = sube > 0.02;
    this.sombraSuelo.position.set(alza * 0.45, 0, alza * 0.45);
    this.ojo.position.y = 0.09 + this.uCabeza.uBulto.value * 0.8;
    this.ojo.scale.setScalar(Math.max(0.001, ojo));
    if (ojo > 0.02) { this.mundo.worldToLocal(this.ojo.getWorldPosition(punto)); maquina.halo(punto.x, punto.y + 0.1, punto.z, 1.1 + sube * 0.7, ojo * 1.2, ojo * 0.42, ojo * 0.14); }
    if (g) this.soplar(maquina, momento.t, momento.mayor);
  }

  /** Chorro continuo de fuego, de la boca a la banda del delantal; el resplandor de la boca alumbra la mesa. */
  soplar(maquina, t, mayor) {
    const T = TIEMPOS[mayor ? "mayor" : "corto"], n = mayor ? 150 : 120, vuelo = 210;
    if (t < T.fuego || t > T.fuegoFin + vuelo) return;
    const b = this.boca(), x0 = b.x, y0 = b.y, z0 = b.z, x1 = X(187), z1 = Z(708);
    for (let i = 0; i < n; i++) {
      const azar = (i * 0.618034) % 1, lado = ((i * 0.754878) % 1) * 2 - 1, u = ((t / vuelo + i / n) % 1);
      const nace = t - u * vuelo;
      if (nace < T.fuego || nace > T.fuegoFin) continue;
      const abre = u * u, onda = Math.sin(t * 0.02 + i * 2.4 + u * 6) * 0.13 * u;
      const x = x0 + (x1 - x0) * abre + lado * (0.08 + abre * (mayor ? 3.9 : 3.3)) + onda;
      const z = z0 + (z1 - z0) * (1 - (1 - u) * (1 - u) * 0.8 - 0.2 * (1 - u)) - Math.abs(lado) * abre * 0.25;
      const y = y0 + (0.22 - y0) * u + Math.sin(Math.PI * u) * 0.22 * azar;
      const v = (1 - u * 0.45) * (0.2 + azar * 0.2) * (u > 0.86 ? (1 - u) / 0.14 : 1);
      maquina.halo(x, y, z, 0.55 + u * 1.25 + azar * 0.35, v * 1.15, v * (0.62 - u * 0.34), v * (0.24 - u * 0.21));
    }
    const k = suave((t - T.fuego) / 60) * suave((T.fuegoFin + 60 - t) / 120);
    maquina.halo(x0, y0 + 0.05, z0, 1.7, k * 0.8, k * 0.46, k * 0.16);
    maquina.luzGolpe.position.set(x0 + 0.2, 1.3, z0 + 0.9);
    maquina.luzGolpe.intensity = k * 34;
  }

  soltar() { this.fuera = true; }
}
