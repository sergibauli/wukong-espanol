// El taller 3D de Unidades: convierte las figuras de piezas.js en objetos con volumen (esmalte alveolado: laca, jade, porcelana y oro, con hilo
// de oro en el contorno) y hace el marco de la puerta de luna, sus hojas, el muro y los edificios. Se usa solo desde scripts/arte-unidades.mjs.
import * as T from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { COLOR, PIEZAS } from "/src/components/unidades/piezas.js";

const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.toneMapping = T.ACESFilmicToneMapping;
R.toneMappingExposure = 0.92;
R.shadowMap.enabled = true;
R.shadowMap.type = T.PCFSoftShadowMap;
R.setClearColor(0, 0);
// Lo que se refleja: una sala oscura de laca con un ventanal arriba a la izquierda, una rendija a la derecha y el suelo encendido
const sala = new T.Scene();
{
  const pon = (w, h, x, y, z, c, k) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    sala.add(m);
  };
  sala.add(new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.MeshBasicMaterial({ color: 0x6b3416, side: 1 })));
  pon(34, 20, -20, 26, 24, "#ffeccb", 5.5);
  pon(6, 40, 34, 6, 14, "#ff9a4a", 5);
  pon(110, 34, 0, 14, 40, "#ffcf92", 1.35);
  pon(70, 30, 0, -34, 14, "#8a2a10", 1.4);
  pon(16, 30, -40, -4, 0, "#ffc884", 2.4);
}
const entorno = new T.PMREMGenerator(R).fromScene(sala, 0.02).texture;
// Las caras planas de un esmalte no son planas del todo: una panza suave hace correr la luz por ellas
const panza = { value: 0 };
const abomba = (m) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.panza = panza;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSitio;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSitio = (modelMatrix * vec4(position, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vSitio;\nuniform float panza;").replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(normal + vec3((vSitio.xy - vec2(0.0, 48.0)) * panza, 0.0));\nnonPerturbedNormal = normal;");
  };
  return m;
};

// ---------- Materiales: cada uno, el suyo ----------
const M = (o) => abomba(new T.MeshPhysicalMaterial(o));
const oro = (o) => M({ color: 0xffbe48, metalness: 1, roughness: 0.27, clearcoat: 0.5, clearcoatRoughness: 0.2, ...o });
const TIPO = {
  laca: (c) => M({ color: c, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.09 }),
  jade: (c) => M({ color: c, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 1, sheenColor: 0x9dffce, sheenRoughness: 0.4, emissive: c, emissiveIntensity: 0.16 }),
  porcelana: (c) => M({ color: c, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.05 }),
  madera: (c) => M({ color: c, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
  metal: (c) => M({ color: c, metalness: 0.85, roughness: 0.32 }),
  piel: (c) => M({ color: c, roughness: 0.62 }),
};
const CLASE = { rojo: "laca", granate: "laca", rosa: "porcelana", naranja: "laca", negro: "laca", tinta: "laca", lila: "laca", jade: "jade", jade2: "jade", hoja: "jade", azul: "porcelana", azul2: "porcelana", cielo: "porcelana", marfil: "porcelana", papel: "porcelana", cana: "porcelana", madera: "madera", madera2: "madera", gris: "metal", gris2: "metal", piel: "piel", piel2: "piel" };
const mats = new Map();
const material = (c, luce) => {
  const k = `${c}|${luce || ""}`;
  if (!mats.has(k)) {
    const col = new T.Color(COLOR[c] || c);
    mats.set(k, luce ? M({ color: 0x000000, emissive: new T.Color("#ffcf5c"), emissiveIntensity: 1.5, roughness: 0.4 }) : c === "oro" ? oro() : c === "ocre" ? oro({ color: 0xd08a28, roughness: 0.36 }) : TIPO[CLASE[c] || "porcelana"](col));
  }
  return mats.get(k);
};
const hilo = oro({ roughness: 0.22 });

// ---------- De figura plana a objeto ----------
const lector = new SVGLoader();
const leeRuta = (d) => lector.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];
const cajaDe = (o) => new T.Box3().setFromObject(o);
const letras = (t, k, color, capas = 2, gordo = 0) => {
  const c = document.createElement("canvas"), g = c.getContext("2d"), q = 8;
  const f = `900 ${k * q}px "Source Serif 4"`;
  g.font = f;
  c.width = Math.ceil(g.measureText(t).width + 16 * q);
  c.height = Math.ceil(k * 1.7 * q);
  g.font = f;
  g.textAlign = "center";
  g.fillStyle = "#fff";
  g.fillText(t, c.width / 2, k * 1.2 * q);
  if (gordo) {
    g.lineJoin = "round";
    g.lineWidth = gordo * 2 * q;
    g.strokeStyle = "#fff";
    g.strokeText(t, c.width / 2, k * 1.2 * q);
  }
  const x = new T.CanvasTexture(c);
  x.anisotropy = 8;
  const m = (COLOR[color] || color) === COLOR.oro ? oro({ metalness: 0.75, roughness: 0.35 }) : M({ color: COLOR[color] || color, roughness: 0.4, clearcoat: 0.6 });
  m.alphaMap = x;
  m.transparent = true;
  m.alphaTest = 0.03;
  const w = c.width / q, h = c.height / q, geo = new T.PlaneGeometry(w, h), o = new T.Group();
  const canto = m.clone();
  canto.color.multiplyScalar(0.45);
  for (let i = 0; i <= capas; i++) {
    const p = new T.Mesh(geo, i === capas ? m : canto);
    p.position.set(0, k * 1.2 - h / 2, i * 0.32);
    p.castShadow = i === capas && capas > 2;
    p.receiveShadow = true;
    p.renderOrder = i;
    if (p.castShadow) p.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: x, alphaTest: 0.5 });
    o.add(p);
  }
  return o;
};
/** Una figura → grupo con su cara trasera en z = 0. Devuelve { o, frente } */
function solido(f, sola) {
  const o = new T.Group();
  if (f.palabra) {
    // letras de oro macizo, sueltas y algo ladeadas
    const g = document.createElement("canvas").getContext("2d");
    g.font = '900 58px "Source Serif 4"';
    const ls = [...f.palabra], an = ls.map((l) => g.measureText(l).width);
    let x = -an.reduce((a, b) => a + b, 0) / 2;
    ls.forEach((l, i) => {
      const borde = letras(l, 58, f.c === "oro" ? "granate" : "oro", 9, 3), cara = letras(l, 58, f.c, 12);
      cara.position.z = 3;
      const p = new T.Group();
      p.add(borde, cara);
      p.position.set(x + an[i] / 2, 8 + (i % 2 ? -3 : 2), 0);
      p.rotation.z = -(((i * 37) % 9) - 4) * 0.018;
      o.add(p);
      x += an[i];
    });
    return { o, frente: 6 };
  }
  if (f.t !== undefined) {
    const p = letras(f.t, f.k, f.c, f.s === 0 ? 1 : 5);
    p.position.x = f.x;
    p.position.y += -f.y;
    o.add(p);
    return { o, frente: 0.4, plana: true };
  }
  const ruta = leeRuta(f.d), mat = material(f.c, f.luce), plana = f.s === 0;
  if (f.a) {
    o.userData.a = f.a;
  }
  const pon = (geo, m, z = 0) => {
    geo.scale(1, -1, 1);
    // al reflejar en Y se da la vuelta a las caras
    const i = geo.index, pos = geo.attributes.position;
    if (i) for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 2)); i.setX(k + 2, a); }
    else for (const at of Object.values(geo.attributes)) for (let k = 0; k < pos.count; k += 3) for (let e = 0; e < at.itemSize; e++) { const a = at.array[k * at.itemSize + e]; at.array[k * at.itemSize + e] = at.array[(k + 2) * at.itemSize + e]; at.array[(k + 2) * at.itemSize + e] = a; }
    geo.computeVertexNormals();
    const h = new T.Mesh(geo, m);
    h.position.z = z;
    h.castShadow = !f.luce;
    h.receiveShadow = true;
    o.add(h);
    return h;
  };
  const tubo = (sub, r, m, z, chato = 1) => {
    const pts = sub.getPoints(14).map((p) => new T.Vector3(p.x, p.y, 0)).filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 0.05);
    if (pts.length < 2) return;
    const cerrada = pts[0].distanceTo(pts.at(-1)) < 0.2;
    if (cerrada && pts.length > 3) pts.pop();
    const c = new T.CatmullRomCurve3(pts, cerrada && pts.length > 2, "catmullrom", 0.02), l = c.getLength();
    const g = new T.TubeGeometry(c, Math.min(400, Math.max(12, Math.round(l * 1.6))), r, 10, cerrada && pts.length > 2);
    const h = pon(g, m, z);
    h.scale.z = chato;
    if (!cerrada && r > 0.8)
      for (const p of [pts[0], pts.at(-1)]) {
        const b = new T.Mesh(new T.SphereGeometry(r, 14, 10), m);
        b.position.set(p.x, -p.y, z);
        b.scale.z = chato;
        b.castShadow = true;
        o.add(b);
      }
  };
  if (f.w) {
    const r = f.w / 2, chato = plana ? 0.45 : 1;
    if (f.g) { // línea de puntos
      for (const s of ruta.subPaths) { const n = Math.round(s.getLength() / 12); for (let i = 0; i < n; i++) { const p = s.getPointAt((i + 0.5) / n), b = new T.Mesh(new T.SphereGeometry(r * 1.1, 12, 8), mat); b.position.set(p.x, -p.y, r * 0.4); o.add(b); } }
      return { o, frente: r, plana };
    }
    for (const s of ruta.subPaths) tubo(s, r, mat, r * chato * 0.8, chato);
    return { o, frente: r * 1.7 * chato, plana };
  }
  // un círculo sin nada encima es una bola
  const bola = f.d.match(/^M(-?[\d.]+) (-?[\d.]+)a([\d.]+) ([\d.]+) 0 1 0/);
  if (bola && sola && !plana) {
    const [, x, y, rx, ry] = bola.map(Number), z = Math.min(rx, ry) * 0.62, b = new T.Mesh(new T.SphereGeometry(1, 48, 32), mat);
    b.scale.set(rx, ry, z);
    b.position.set(x + rx, -y, z * 0.55);
    b.castShadow = b.receiveShadow = true;
    o.add(b);
    return { o, frente: z * 1.4, plana };
  }
  const formas = SVGLoader.createShapes(ruta);
  const caja = new T.Box2().setFromPoints(formas.flatMap((s) => s.getPoints(10))), t = caja.getSize(new T.Vector2()), fino = Math.min(t.x, t.y);
  const bisel = plana ? Math.min(0.5, fino * 0.1) : Math.min(2.2, fino * 0.16), hondo = plana ? 0.5 : Math.min(9, 2.4 + fino * 0.3);
  for (const s of formas) pon(new T.ExtrudeGeometry(s, { depth: hondo, curveSegments: 20, bevelEnabled: bisel > 0.06, bevelSize: bisel, bevelOffset: -bisel, bevelThickness: bisel * 0.9, bevelSegments: 5 }), mat, bisel * 0.9);
  const frente = hondo + bisel * 1.8;
  // el hilo de oro del esmalte
  if (!plana && fino > 9 && f.c !== "oro" && f.c !== "ocre" && !f.luce) for (const s of ruta.subPaths) tubo(s, Math.min(1.05, fino * 0.05), hilo, frente - bisel * 1.5);
  return { o, frente, plana };
}
const solapa = (a, b) => a.min.x < b.max.x - 0.6 && b.min.x < a.max.x - 0.6 && a.min.y < b.max.y - 0.6 && b.min.y < a.max.y - 0.6;
/** Apila las figuras como un relieve: cada una delante de las que tapa */
export function modela(figuras, puestas = [], m = new T.Matrix4()) {
  const g = new T.Group();
  const llano = [];
  const aplana = (fs, mat) => fs.forEach((f) => (f.grupo ? aplana(f.grupo, mat.clone().multiply(new T.Matrix4().makeTranslation(f.x, -f.y, 0)).multiply(new T.Matrix4().makeRotationZ((-(f.g || 0) * Math.PI) / 180)).multiply(new T.Matrix4().makeScale(f.k || 1, f.k || 1, f.k || 1))) : llano.push([f, mat])));
  aplana(figuras, m);
  const cajas = llano.map(([f, mat]) => {
    if (f.palabra) return new T.Box3(new T.Vector3(-150, 0, 0), new T.Vector3(150, 60, 1)).applyMatrix4(mat);
    if (f.t !== undefined) { const a = String(f.t).length * f.k * 0.3; return new T.Box3(new T.Vector3(f.x - a, -f.y, 0), new T.Vector3(f.x + a, -f.y + f.k * 0.7, 1)).applyMatrix4(mat); }
    const b = new T.Box3();
    leeRuta(f.d).subPaths.forEach((s) => s.getPoints(8).forEach((p) => b.expandByPoint(new T.Vector3(p.x, -p.y, 0))));
    if (f.w) b.expandByScalar(f.w / 2);
    return b.applyMatrix4(mat);
  });
  llano.forEach(([f, mat], i) => {
    const encima = cajas.slice(i + 1).some((c) => solapa(cajas[i], c) && (c.max.x - c.min.x) * (c.max.y - c.min.y) > 0.02 * (cajas[i].max.x - cajas[i].min.x) * (cajas[i].max.y - cajas[i].min.y));
    const s = solido(f, !encima), e = mat.getMaxScaleOnAxis();
    const suelo = puestas.reduce((z, p) => (solapa(p.caja, cajas[i]) ? Math.max(z, p.z) : z), 0);
    const z = s.plana ? suelo + 0.12 : Math.max(0, suelo - s.frente * e * 0.45);
    s.o.applyMatrix4(mat);
    s.o.position.z = z;
    if (s.o.userData.a) s.o.traverse((h) => { if (h.material) { h.material = h.material.clone(); h.material.transparent = true; h.material.opacity = s.o.userData.a; } });
    puestas.push({ caja: cajas[i], z: Math.max(suelo + 0.1, z + s.frente * e) });
    g.add(s.o);
  });
  return g;
}

// ---------- Foto ----------
export function luces(s, k = 1) {
  s.environment = entorno;
  s.environmentIntensity = 0.95;
  const a = new T.DirectionalLight(0xffe6bd, 2.7);
  a.position.set(-70 * k, 130 * k, 150 * k);
  a.castShadow = true;
  a.shadow.mapSize.set(2048, 2048);
  Object.assign(a.shadow.camera, { left: -110 * k, right: 110 * k, top: 150 * k, bottom: -60 * k, near: 1, far: 460 * k });
  a.shadow.radius = 5;
  a.shadow.bias = -0.0008;
  a.shadow.normalBias = 0.25 * k;
  const b = new T.DirectionalLight(0xff9b6a, 0.9);
  b.position.set(120 * k, 20 * k, 60 * k);
  s.add(a, a.target, b, new T.AmbientLight(0xffe2c0, 0.25));
}
export const foto = (s, cam, w, h, q = 2) => {
  R.setPixelRatio(q);
  R.setSize(w, h);
  R.render(s, cam);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(R.domElement, 0, 0, w, h);
  return c;
};
/** Cámara plana, algo girada para que se vea el grosor. `caja`: [x, y, ancho, alto] con el origen en el suelo y la y hacia abajo */
export function camaraDe([x, y, w, h], gx = 0.13, gy = -0.2) {
  const c = new T.OrthographicCamera(x, x + w, -y, -y - h, 1, 900), d = new T.Vector3(Math.sin(gy) * Math.cos(gx), Math.sin(gx), Math.cos(gy) * Math.cos(gx));
  c.position.copy(d.multiplyScalar(400));
  c.lookAt(0, 0, 0);
  // corrige el escorzo para que las medidas del plano no cambien
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  c.projectionMatrix.multiply(new T.Matrix4().makeScale(1 / Math.cos(gy), 1 / Math.cos(gx), 1));
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  return c;
}
/** `figuras` por grupos: el primero es la base; cada grupo sale en su propia foto, pero todos se apilan juntos */
export function pieza(grupos, orden, caja, w) {
  panza.value = 0.0075;
  const puestas = [], g = [];
  for (const i of orden) g[i] = modela(grupos[i], puestas);
  return grupos.map((_, i) => {
    const s = new T.Scene();
    luces(s);
    s.add(g[i]);
    const c = foto(s, camaraDe(caja), w, Math.round((w * caja[3]) / caja[2]));
    s.remove(g[i]);
    return c;
  });
}
export { panza, PIEZAS, T, oro, entorno, TIPO, material, M, R as pintor };
