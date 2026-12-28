// v43 · Viaje del Rey Mono · el bosque: seis árboles ilustrados por el dueño de la app en un solo atlas (public/juegos/viaje/arboles.webp,
// 3 × 2), de cara a la cámara y en un único dibujado. La copa se mece con el viento y el tronco se queda quieto.
import { arte } from "./arte.js";
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader, Vector2 } from "three";
// Celda del atlas y parte de la celda que ocupa el dibujo de alto
const ESPECIE = { cerezo: [0, 0.827], durazno: [1, 0.777], pino: [2, 0.791], arce: [3, 0.884], bambu: [4, 0.8], cristal: [5, 0.906] };
const LADOS = [[-0.5, 0], [0.5, 0], [-0.5, 1], [0.5, 1]];

/** `lista`: [{ n: especie, x, y, z, alto, espejo, luz, aparta }]. `aparta`: se encoge si queda entre la cámara y el sendero. */
export function sembrar(mundo, lista, { movil, base, alCargar }) {
  const N = lista.length, u = { gFi: { value: 0 }, gCerca: { value: 1 }, gT: { value: 0 }, der: { value: new Vector2(1, 0) } };
  const pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), esq = new Float32Array(N * 16), col = new Float32Array(N * 12), idx = [], sp = new Float32Array(N * 12), su = new Float32Array(N * 8);
  lista.forEach((e, i) => {
    const [c, lleno] = ESPECIE[e.n], lado = e.alto / lleno, cx = c % 3, cy = Math.floor(c / 3), m = 0.003;
    LADOS.forEach(([a, b], k) => {
      const j = i * 4 + k, s = e.espejo ? -a : a; pos.set([e.x, e.y, e.z], j * 3); uv.set([(cx + s + 0.5) / 3 + (s < 0 ? m : -m), 1 - (cy + 1 - b) / 2 + (b ? -m : m)], j * 2);
      esq.set([a * lado, b * lado - lado * 0.015, i * 1.7, e.aparta ? 1 : 0], j * 4); col.fill(e.luz || 1, j * 3, j * 3 + 3);
      sp.set([e.x + a * lado * 0.62, e.y + 0.085, e.z + (b - 0.5) * lado * 0.62], j * 3); su.set([a + 0.5, b], j * 2);
    });
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
  });
  const geo = (p, t, extra) => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("uv", new BufferAttribute(t, 2)); for (const k in extra) g.setAttribute(k, extra[k]); g.setIndex(idx); return g; };
  const map = new TextureLoader().load(arte(`${base}juegos/viaje/arboles.webp`), alCargar); map.colorSpace = SRGBColorSpace; map.minFilter = LinearMipmapLinearFilter; map.anisotropy = movil ? 2 : 6;
  const mat = new MeshBasicMaterial({ map, vertexColors: true, alphaTest: 0.3, transparent: true, depthWrite: true, side: DoubleSide, toneMapped: false });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `attribute vec4 aE; uniform vec2 der; uniform float gFi, gCerca, gT;\n${s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      { float k = 1.; if (aE.w > .5) { float d = abs(mod(atan(-position.z, position.x) - gFi + 3.14159, 6.28318) - 3.14159); k = 1. - gCerca * .74 * (1. - smoothstep(.45, .9, d)); }
        float x = aE.x * k, y = aE.y * k; x += (sin(gT * 1.2 + aE.z) + .4 * sin(gT * 2.7 + aE.z * 2.)) * .02 * y * uv.y; transformed += vec3(der.x * x, y, der.y * x); }`).replace("#include <project_vertex>", "#include <project_vertex>\n  vec4 oP = projectionMatrix * (mvPosition + vec4(0., 0., .35, 0.)); gl_Position.z = oP.z / oP.w * gl_Position.w; // la pared curva no lo corta")}`;
  };
  const o = new Mesh(geo(pos, uv, { aE: new BufferAttribute(esq, 4), color: new BufferAttribute(col, 3) }), mat); o.frustumCulled = false; mundo.add(o);
  // Sombra de contacto
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), d = x.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, "rgba(20,16,30,.5)"); d.addColorStop(0.5, "rgba(20,16,30,.24)"); d.addColorStop(1, "rgba(20,16,30,0)"); x.fillStyle = d; x.fillRect(0, 0, 64, 64);
  const sombra = new Mesh(geo(sp, su), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); sombra.frustumCulled = false; mundo.add(sombra);
  const tono = new Color();
  return {
    /** `fi`: ángulo de la cámara · `t`: reloj de la brisa · `cerca`: 0 en el plano general. */
    girar(fi, t = 0, cerca = 1) { u.gFi.value = fi; u.gT.value = t; u.gCerca.value = cerca; u.der.value.set(-Math.sin(fi), -Math.cos(fi)); },
    luz(k, tinte) { mat.color.setScalar(k); if (tinte) mat.color.multiply(tono.copy(tinte)); },
  };
}
