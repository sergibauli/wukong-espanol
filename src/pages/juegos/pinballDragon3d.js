// Pinball del dragón · el dragón de oro incrustado en la mesa. Dormido es un relieve bajo; al acertar, una luz recorre
// sus escamas de la cola a la cabeza, abre el ojo y sopla hacia el jugador, donde se forma la palabra (HTML). Al subir
// de nivel el cuerpo entero se levanta del tablero y ondula.
import { BufferGeometry, CatmullRomCurve3, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, SphereGeometry, Vector3, CanvasTexture } from "three";
import { textura } from "./tablero/materiales.js";
import { E, X, Z } from "./pinballFormas3d.js";

/** Lomo del dragón, de la cola a la nuca (coordenadas de la mesa). */
const LOMO = [[84, 176], [70, 214], [96, 254], [170, 276], [256, 284], [312, 318], [306, 372], [240, 392], [150, 392], [84, 408], [64, 446], [78, 484], [112, 502], [140, 511]];
const GROSOR = 16; // medio ancho del cuerpo
const LISO = 0.055; // alto del relieve en reposo
/** Cabeza: recorte de la ilustración, girado para que mire al jugador. px → unidades de mesa. */
const CABEZA = { x: 126, y: 507, escala: 0.56, giro: 0.27, cx: 165, cy: 143 };
const OJO = [295, 168], BOCA = [338, 236];
const enCabeza = ([px, py]) => {
  const { x, y, escala, giro, cx, cy } = CABEZA, a = (px - cx) * escala, b = (py - cy) * escala, c = Math.cos(giro), s = Math.sin(giro);
  return [x + a * c - b * s, y + a * s + b * c];
};
const EJE_X = new Vector3(1, 0, 0);
const suave = (t) => { const k = t < 0 ? 0 : t > 1 ? 1 : t; return k * k * (3 - 2 * k); };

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
    this.u = { uOnda: { value: -1 }, uLuz: { value: 0 }, uBrasa: { value: 0 }, uAlza: { value: 0 }, uFase: { value: 0 } };
    this.uCabeza = { uAlza: { value: 0 }, uLuz: { value: 0 }, uBulto: { value: 0 } };
    this.grupo = new Group();
    mundo.add(this.grupo);
    this.acto = null;
    const curva = new CatmullRomCurve3(LOMO.map(([x, y]) => new Vector3(X(x), 0, Z(y))), false, "centripetal");
    const sombra = this.sombraSuelo = new Mesh(this.sombra(curva), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide }));
    this.grupo.add(sombra, new Mesh(this.cuerpo(curva), this.material({ map: texEscamas() })), new Mesh(this.aletas(curva), this.material({ color: "#d8912a" })));
    const brasa = this.ojo = new Mesh(new SphereGeometry(0.075, 14, 10), new MeshStandardMaterial({ color: "#3a0505", emissive: "#ff3a18", emissiveIntensity: 3 }));
    const [ox, oy] = enCabeza(OJO);
    brasa.position.set(X(ox), 0.12, Z(oy));
    brasa.scale.setScalar(0.001);
    this.grupo.add(brasa);
    const im = new Image();
    im.onload = () => { if (!this.fuera) { this.ponerCabeza(im); pedir(); } };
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
          attribute float aU; varying float vU; uniform float uAlza, uFase;
          float alzado() { return uAlza * mix(0.5 + 0.5 * sin(aU * 15.0 - uFase), 0.8, smoothstep(0.86, 1.0, aU)) * smoothstep(0.0, 0.12, aU); }
          float nuca() { return smoothstep(0.9, 1.0, aU); } // el final del cuello se afina y se mete bajo la cabeza levantada`)
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n float kAlza = 1.0 + max(0.0, alzado()) * 7.0 * (1.0 - 0.85 * nuca()); objectNormal = normalize(vec3(objectNormal.x, objectNormal.y / kAlza, objectNormal.z));")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n vU = aU; transformed.y *= kAlza; transformed.y += max(0.0, alzado()) * 0.85; transformed.x += uAlza * (0.12 * sin(aU * 22.0 - uFase * 1.3) * (1.0 - nuca()) + 0.55 * nuca()); transformed.z -= uAlza * 0.12 * nuca();");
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
    const W = 330, H = 270, ox = 44, oy = 6; // recorte en px de la imagen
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
    const map = new CanvasTexture(c);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const { x, y, escala, giro, cx, cy } = CABEZA, a = (ox + W / 2 - cx) * escala, b = (oy + H / 2 - cy) * escala;
    this.cabeza = new Mesh(geo, this.material({ map, transparent: true, alphaTest: 0.06, metalness: 0.25, roughness: 0.42 }, this.uCabeza, true)); // se levanta entera, sin ondular, y brilla menos: su dibujo ya es claro
    this.cabeza.position.set(X(x + a * Math.cos(giro) - b * Math.sin(giro)), 0.03, Z(y + a * Math.sin(giro) + b * Math.cos(giro)));
    this.cabeza.rotation.y = -giro;
    this.cabeza.renderOrder = 1;
    this.grupo.add(this.cabeza);
    this.ojoBase = this.ojo.position.clone().sub(this.cabeza.position);
  }

  despertar(mayor, quieto) { this.acto = { t: 0, mayor, quieto }; }
  get alzado() { return this.u.uAlza.value > 0.02; }

  /** Avanza la animación; `maquina.halo` pinta el aliento. Devuelve si sigue algo en marcha. */
  latir(dt, maquina, combo) {
    const u = this.u, reposo = 0.1 + Math.min(combo, 6) * 0.05 + maquina.pulso * 0.14;
    u.uBrasa.value += (reposo - u.uBrasa.value) * Math.min(1, dt * 4);
    const a = this.acto;
    let ojo = 0;
    if (a) {
      a.t += dt;
      const dura = a.mayor ? 1.9 : 1.25, k = a.t / dura;
      if (a.quieto) { u.uOnda.value = 1.2; u.uLuz.value = 0; u.uBrasa.value = 0.9; ojo = 1; }
      else {
        const sale = suave((1 - k) / 0.3);
        u.uOnda.value = -0.12 + 1.14 * suave(k / 0.46);
        u.uLuz.value = sale * (a.mayor ? 1.25 : 1);
        u.uAlza.value = a.mayor ? suave(k / 0.16) * suave((0.84 - k) / 0.26) : 0;
        u.uFase.value = a.t * 9;
        ojo = suave((k - 0.34) / 0.1) * sale;
        this.soplar(maquina, k, a.mayor);
      }
      if (k >= 1) { this.acto = null; u.uLuz.value = u.uAlza.value = 0; u.uOnda.value = -1; ojo = 0; }
    }
    this.uCabeza.uLuz.value = u.uLuz.value * 0.4;
    const alza = u.uAlza.value;
    if (this.cabeza) {
      // Sube, se hincha y levanta el hocico hacia el jugador
      this.uCabeza.uBulto.value = alza * 0.62;
      this.cabeza.scale.setScalar(1 + alza * 0.12);
      this.cabeza.position.y = 0.03 + alza * 0.7;
      this.cabeza.rotation.set(-0.2 * alza, -CABEZA.giro, 0);
      this.cabeza.castShadow = alza > 0.02;
      this.ojo.position.copy(this.ojoBase);
      this.ojo.position.y += alza * 0.52;
      this.ojo.position.multiplyScalar(1 + alza * 0.12).applyAxisAngle(EJE_X, -0.2 * alza).add(this.cabeza.position);
    }
    this.sombraSuelo.position.set(alza * 0.45, 0, alza * 0.45);
    this.ojo.scale.setScalar(Math.max(0.001, ojo));
    if (ojo > 0.02) maquina.halo(this.ojo.position.x, this.ojo.position.y + 0.1, this.ojo.position.z, 1.1 + alza, ojo * 1.3, ojo * 0.42, ojo * 0.14);
    return !!this.acto;
  }

  /** Aliento: bocanada de chispas de oro de la boca al hueco delantero, donde se lee la palabra. */
  soplar(maquina, k, mayor) {
    const [bx, by] = enCabeza(BOCA), n = mayor ? 34 : 24;
    for (let i = 0; i < n; i++) {
      const t = (k - 0.36 - (i / n) * 0.22) / 0.34;
      if (t <= 0 || t >= 1) continue;
      const lado = ((i * 0.618) % 1) * 2 - 1, e = 1 - (1 - t) * (1 - t), luz = Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)) * 0.5;
      const x = bx + (187 + lado * 150 - bx) * e * e, y = by + (680 - by) * e;
      maquina.halo(X(x) + Math.sin(t * 7 + i) * 0.08, 0.15 + Math.sin(Math.PI * t) * 0.5, Z(y), 0.5 + t * 1.5, luz, luz * 0.66, luz * 0.25);
    }
  }

  soltar() { this.fuera = true; }
}
