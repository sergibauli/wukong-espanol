// v34 · Taller común de la rueda (ruleta.js) y la puerta de los faroles (ahorcado.js): encuadre exacto, lacas, oro y nubes talladas.
import {
  AdditiveBlending, CanvasTexture, CatmullRomCurve3, InstancedBufferAttribute, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { lienzo, normales, ruido, textura } from "../../tres/relieve.js";

export const TAU = Math.PI * 2;
export const KAITI = 'STKaiti, KaiTi, "Kaiti SC", "Noto Serif SC", "Songti SC", serif';

/** Coloca la cámara (dirección fija) a la distancia exacta para que todos los puntos ocupen `lleno` del lienzo, y centrados. */
export function encuadrar(camara, puntos, dir, asp, lleno = 0.9) {
  const f = dir.clone().normalize(), der = new Vector3(0, 1, 0).cross(f).normalize(), arr = f.clone().cross(der);
  const t = Math.tan((camara.fov * Math.PI) / 360) * lleno;
  const eje = (e, k) => {
    let p = -Infinity, m = -Infinity;
    for (const q of puntos) { const a = q.dot(e), b = k * q.dot(f); p = Math.max(p, a + b); m = Math.max(m, b - a); }
    return [(p + m) / (2 * k), (p - m) / 2];
  };
  const [dx, cx] = eje(der, t * asp), [dy, cy] = eje(arr, t);
  camara.position.copy(f).multiplyScalar(Math.max(dx, dy)).addScaledVector(der, cx).addScaledVector(arr, cy);
  camara.lookAt(camara.position.clone().sub(f));
  camara.updateMatrixWorld();
}

export const oro = (extra) => new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.27, envMapIntensity: 1.12, ...extra });

/** Laca sobre madera: veta que se intuye bajo una capa de barniz con leve piel de naranja. */
export function laca(color, S = 256, extra) {
  const a = ruido(S, S, 4, 11, 5), b = ruido(S, S, 16, 5, 3), col = new Uint8Array(S * S * 4), alt = new Float32Array(S * S);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
    const v = 0.5 + 0.5 * Math.sin((y / S) * TAU * 9 + a[i] * 13), g = 196 + 30 * v + 60 * (a[i] - 0.5);
    col[i * 4] = Math.min(255, g + 12); col[i * 4 + 1] = col[i * 4 + 2] = g - 6; col[i * 4 + 3] = 255;
    alt[i] = b[i] * 0.7 + v * 0.18;
  }
  return new MeshPhysicalMaterial({
    color, map: textura(col, S, S, { srgb: true, repetir: true }), normalMap: textura(normales(alt, S, S, 0.5), S, S, { repetir: true }),
    normalScale: new Vector2(0.35, 0.35), roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.6, ...extra,
  });
}

/** Funde geometrías de cualquier origen en una sola (posición, normal y uv). */
export function fundir(lista) {
  const l = lista.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k);
    if (n !== g) g.dispose();
    return n;
  });
  const r = mergeGeometries(l);
  l.forEach((g) => g.dispose());
  return r;
}
export const mover = (g, x = 0, y = 0, z = 0, s = 1) => { if (s !== 1) g.scale(s, s, s); return g.translate(x, y, z); };

/** Torno alrededor del eje z: perfil [r, z] de fuera hacia dentro por delante. */
export function torno(perfil, seg = 96) {
  const g = new LatheGeometry(perfil.map(([r, z]) => new Vector2(r, z)), seg);
  return g.rotateX(Math.PI / 2);
}
/** Junquillo: aro de sección redonda. */
export const junquillo = (R, r, z, seg = 120, n = 8) => torno(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU; return [R + Math.cos(a) * r, z + Math.sin(a) * r]; }), seg);

export function tubo(puntos, r, seg = 40, lados = 6, cerrado = false) {
  return new TubeGeometry(new CatmullRomCurve3(puntos.map((p) => new Vector3(p[0], p[1], p[2] || 0)), cerrado), seg, r, lados, cerrado);
}
/** Voluta: arranca en el borde del lóbulo y se enrosca hacia dentro. */
export function voluta(R, sentido = 1, vueltas = 1.35, fase = 0) {
  return Array.from({ length: 22 }, (_, i) => {
    const t = i / 21, a = fase + sentido * t * vueltas * TAU, r = R * (0.8 - 0.66 * Math.pow(t, 0.8));
    return [Math.cos(a) * r, Math.sin(a) * r, 0];
  });
}
/** Nube auspiciosa (祥云): lóbulos solapados con filo y voluta de oro. lobulos: [x, y, r, z, sentido, fase] → [madera, oro] */
export function nubes(lobulos, fondo = 0.2) {
  const m = [], o = [];
  for (const [x, y, r, z, s = 1, f = 0] of lobulos) {
    const b = Math.min(0.03, r * 0.22);
    m.push(mover(torno([[r - 0.012, -fondo], [r, -b], [r - b * 0.3, -b * 0.3], [r - b, 0], [r * 0.45, -0.012], [0, -0.016]], 30), x, y, z));
    o.push(mover(junquillo(r - b * 0.55, 0.0095, -b * 0.1, 32, 6), x, y, z), mover(tubo(voluta(r * 0.98, s, 1.35, f), 0.0095, 34, 5), x, y, z - 0.006));
  }
  return [fundir(m), fundir(o)];
}

/** Halo suave para luces y sombras de contacto. */
export function halo(paradas, S = 128) {
  const c = lienzo(S), x = c.getContext("2d"), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  for (const [t, col] of paradas) g.addColorStop(t, col);
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
export const haloCalido = () => halo([[0, "rgba(255,236,190,1)"], [0.14, "rgba(255,196,104,.55)"], [0.36, "rgba(255,132,40,.17)"], [0.68, "rgba(255,90,20,.035)"], [1, "rgba(255,80,10,0)"]]);
export const matHalo = (extra) => new MeshBasicMaterial({ map: haloCalido(), blending: AdditiveBlending, transparent: true, depthWrite: false, ...extra });

/** Sombra de contacto: una mancha difuminada, sin bordes. */
export function sombraSuelo(w, h, y, op = 0.6) {
  const m = new Mesh(new PlaneGeometry(w, h).rotateX(-Math.PI / 2), new MeshBasicMaterial({
    map: halo([[0, "rgba(4,0,2,1)"], [0.45, "rgba(4,0,2,.78)"], [0.72, "rgba(4,0,2,.25)"], [1, "rgba(4,0,2,0)"]]), transparent: true, opacity: op, depthWrite: false,
  }));
  m.position.y = y;
  m.renderOrder = -1;
  return m;
}

/** Instancias con brillo propio por pieza: atributo aLuz que multiplica al emisivo. */
export function conLuz(geo, mat, n) {
  const m = new InstancedMesh(geo, mat, n);
  m.luz = new InstancedBufferAttribute(new Float32Array(n).fill(1), 1);
  geo.setAttribute("aLuz", m.luz);
  mat.onBeforeCompile = (s) => {
    s.vertexShader = "attribute float aLuz; varying float vLuz;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLuz = aLuz;");
    s.fragmentShader = "varying float vLuz;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance *= vLuz;");
  };
  m.frustumCulled = false;
  return m;
}
