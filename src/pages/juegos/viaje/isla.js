// v46 · Viaje del Rey Mono · la isla vista por fuera, como en el vídeo del dueño de la app: bloques de piedra bajo el prado, arroyo
// que cruza la hierba y cae por el borde, y el mar de nubes que la rodea (nubes-mar.webp: tres nubes recortadas de ese vídeo).
import { arte } from "./arte.js";
import { BoxGeometry, Color, Euler, Float32BufferAttribute, Matrix4, MeshStandardMaterial, Quaternion, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { azar } from "../tablero/materiales.js";
import { Lote } from "./vida.js";

const TAU = Math.PI * 2, P = (fi, r, y, v) => v.set(Math.cos(fi) * r, y, -Math.sin(fi) * r);
const _v = new Vector3(), _c = new Color(), GRIS = [new Color("#8b93a4"), new Color("#a29d9c"), new Color("#747e92")];

/** Un bloque de cantos gastados: caja que se estrecha hacia abajo, con las caras algo abombadas. */
function bloque(r, an, al, fo) {
  let g = new BoxGeometry(1, 1, 1, 4, 5, 3); g.deleteAttribute("uv"); g.deleteAttribute("normal"); g = mergeVertices(g); const p = g.attributes.position, f = [r() * 9, r() * 9, r() * 9], quita = 0.12 + r() * 0.3, sesgo = (r() - 0.5) * 0.25;
  for (let i = 0; i < p.count; i++) {
    _v.fromBufferAttribute(p, i); const e = Math.hypot(_v.x, _v.z) * 2, canto = Math.max(0, e - 1) * 0.3 + Math.max(0, Math.abs(_v.y) - 0.35) * Math.max(0, e - 0.6) * 0.7, k = 1 - canto - (0.5 - _v.y) * quita, b = Math.sin(_v.x * 7 + f[0] + _v.y * 3) * Math.sin(_v.y * 6 + f[1]) * 0.045;
    p.setXYZ(i, (_v.x * k + b + (_v.y > 0 ? 0 : _v.y * sesgo)) * an, (_v.y + Math.sin(_v.x * 5 + f[2]) * 0.05 * (_v.y < 0 ? 1 : 0.3)) * al, (_v.z * k + b) * fo);
  }
  g = g.toNonIndexed(); g.computeVertexNormals(); return g;
}
/** `orilla(a)`: radio del prado en cada ángulo. Devuelve la geometría de todos los bloques, ya con su color. */
export function bloquesIsla(orilla, cauces) {
  const r = azar(77), l = [], q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), m = new Matrix4(), uno = new Vector3(1, 1, 1);
  const fila = (n, k, y0, al0, al1, ancho, hondo, oscuro) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + (r() - 0.5) * 0.45) / n) * TAU, R = orilla(a) * k, cae = cauces.some((c) => Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))) < 0.13), al = al0 + r() * (al1 - al0), an = ((TAU * R) / n) * (0.9 + r() * ancho), fo = hondo * (0.8 + r() * 0.5), g = bloque(r, an, al, fo);
      q.setFromEuler(e.set(-0.1 - r() * 0.2 - (1 - k) * 0.35, a + Math.PI / 2, (r() - 0.5) * 0.12)); m.compose(P(a, R - fo * 0.42 - (cae ? 0.3 : r() * 0.25), y0 - al / 2 - r() * 0.14, new Vector3()), q, uno); g.applyMatrix4(m);
      const p = g.attributes.position, nn = g.attributes.normal, c = new Float32Array(p.count * 3), base = _c.copy(GRIS[Math.floor(r() * 3)]).multiplyScalar((0.82 + r() * 0.3) * oscuro).clone();
      for (let j = 0; j < p.count; j++) { const y = p.getY(j), musgo = Math.max(0, nn.getY(j) - 0.35) * 1.3 * (y > -0.7 ? 1 : 0.35), som = 0.62 + 0.38 * Math.min(1, Math.max(0, (y - (y0 - al)) / al)); _c.copy(base).multiplyScalar(som).lerp(new Color("#6f9a3c"), Math.min(0.9, musgo)); c.set([_c.r, _c.g, _c.b], j * 3); }
      g.setAttribute("color", new Float32BufferAttribute(c, 3)); l.push(g);
    }
  };
  fila(46, 0.985, -0.3, 1, 2.1, 0.18, 1.3, 1); fila(34, 0.86, -1.1, 1.5, 2.7, 0.3, 1.7, 0.86); fila(24, 0.64, -2.5, 1.5, 2.9, 0.35, 2.2, 0.72); fila(13, 0.38, -3.9, 1.5, 3, 0.4, 2.6, 0.6);
  return mergeGeometries(l);
}
/** La roca pintada por el dueño (roca-isla.webp), proyectada por el lado que mejor mira cada cara; sus cristales dan luz. */
export function materialBloques(pintura) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, envMapIntensity: 0.6 });
  m.onBeforeCompile = (s) => {
    s.uniforms.pintura = { value: pintura }; s.vertexShader = `varying vec3 vB, vBn;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vB = position; vBn = normal;")}`;
    s.fragmentShader = `uniform sampler2D pintura; varying vec3 vB, vBn; vec3 roca; float cristal;\n${s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 w = pow(abs(vBn), vec3(5.)); w /= w.x + w.y + w.z; roca = texture2D(pintura, vB.zy * .34).rgb * w.x + texture2D(pintura, vB.xz * .34).rgb * w.y + texture2D(pintura, vB.xy * .34).rgb * w.z;
        cristal = smoothstep(.10, .34, roca.g - roca.r * .55 - .05); diffuseColor.rgb = roca * (1.9 + diffuseColor.rgb * 7.); }`).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += (vec3(.10, .75, .85) + roca) * cristal * 1.5;")}`;
  };
  return m;
}

// Tinte de las nubes en cada mundo: valle, cascadas, fuego, noche
const TINTES = [[1.02, 1.06, 1.14], [1, 1.08, 1.2], [1.05, 0.56, 0.4], [0.5, 0.46, 0.78]], N = 30;
/** Mar de nubes: corona de nubes que derivan despacio alrededor de la isla, siempre de cara, pintadas de lejos a cerca en una sola pieza. */
export class MarNubes {
  constructor(m) {
    this.m = m; const r = azar(23), t = new TextureLoader().load(arte(`${m.base}juegos/viaje/nubes-mar.webp`), () => { this.lista = true; this.lote.o.visible = true; m.mesa.pedir(); });
    this.lote = new Lote(m.mesa.mundo, t, N, { marcos: 3 }); this.lote.o.visible = false; this.lote.o.renderOrder = 2; t.anisotropy = 4; t.colorSpace = SRGBColorSpace; this.lote.o.material.fog = false;
    this.l = Array.from({ length: N }, (_, i) => { const fuera = i % 3; return { a: ((i + r() * 0.6) / N) * TAU, R: [10.6, 13, 15.6][fuera] + r() * 1.4, y: [-4.3, -5, -5.9][fuera] - r() * 0.7, e: [7, 9, 11][fuera] + r() * 2.4, v: 0.008 + r() * 0.012, f: r() * TAU, k: Math.floor(r() * 3), espejo: r() < 0.5 ? -1 : 1, op: 0.94, d: 0 }; });
  }
  /** `fi`: desde dónde se mira · `d`: a qué distancia · `mundo`: peso de cada mundo · `mal`: tormenta */
  mover(fi, d, t, mundo, mal, camR, camY) {
    if (!this.lista) return; const ux = Math.cos(fi), uz = -Math.sin(fi), der = [-uz, ux], w = mundo.toArray(), c = [0, 1, 2].map((j) => w.reduce((s, x, i) => s + x * TINTES[i][j], 0) * (1 - mal * 0.5));
    for (const n of this.l) { n.b = n.a + t * n.v; n.x = Math.cos(n.b) * n.R; n.z = -Math.sin(n.b) * n.R; n.d = n.x * ux + n.z * uz; }
    this.l.sort((p, q) => p.d - q.d);
    this.l.forEach((n, i) => {
      const cerca = Math.min(1, Math.max(0, (camR - n.d - 3) / 4)), s = n.e * (1 + 0.03 * Math.sin(t * 0.25 + n.f)), lejos = 0.9 + 0.1 * Math.min(1, Math.max(0, (n.d + 12) / 24));
      this.lote.poner(i, n.x, n.y + 0.18 * Math.sin(t * 0.3 + n.f) + s * 0.27, n.z, der, s * n.espejo, s * 0.533, 0, [c[0] * lejos, c[1] * lejos, c[2] * lejos], n.op * cerca, n.k);
    });
    this.lote.listo();
  }
  soltar() { this.lote.soltar(); }
}
