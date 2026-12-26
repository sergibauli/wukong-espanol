// v40 · La noche de los faroles en 3D · lo que vuela, salta y flota: chispas y gotas, pétalos, farolillos del cielo, lotos con vela,
// faroles con la palabra dentro y fuegos artificiales.
import {
  AdditiveBlending, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Points, Quaternion, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector2, Vector3,
} from "three";
import { unir } from "./ciudad.js";

const TAU = Math.PI * 2, KAITI = 'STKaiti, KaiTi, "Noto Serif SC", "Noto Sans SC", serif';
const semillas = (n) => new Float32Array(n * 4).map((_, i) => { const x = Math.sin((i + 1) * 78.233) * 43758.5453; return x - Math.floor(x); });

/** Chispas y gotas: una sola nube de puntos con gravedad */
export class Chispas {
  constructor(n) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ t: 1, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, r: 0, s: 0, c: new Color() }));
    const g = new BufferGeometry(); for (const [k, m] of [["position", 3], ["aC", 3], ["aS", 1]]) g.setAttribute(k, new Float32BufferAttribute(new Float32Array(n * m), m).setUsage(DynamicDrawUsage));
    this.u = { uAlto: { value: 800 } };
    this.malla = new Points(g, new ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: "attribute vec3 aC; attribute float aS; uniform float uAlto; varying vec3 c; void main() { c = aC; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = aS * uAlto * projectionMatrix[1][1] / max(.5, -m.z); }",
      fragmentShader: "varying vec3 c; void main() { float d = length(gl_PointCoord * 2. - 1.); float a = smoothstep(1., .0, d); gl_FragColor = vec4(c * (a * a * .9) + mix(c, vec3(1.), .15) * smoothstep(.3, .05, d) * .7, 1.);\n#include <colorspace_fragment>\n}" }));
    this.malla.frustumCulled = false; this.malla.visible = false; this.vivas = 0;
  }
  /** o: { x, y, z, vx, vy, vz, g gravedad, r rozamiento, s tamaño, d duración, c color } */
  echar(o) { const p = this.p[this.i = (this.i + 1) % this.n]; p.t = -(o.en || 0); p.d = o.d; p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx; p.vy = o.vy; p.vz = o.vz; p.g = o.g || 0; p.r = o.r || 0; p.s = o.s; p.c.set(o.c); this.malla.visible = true; }
  estallar(x, y, z, n, { fuerza = 3, color = ["#ffd27a", "#ff8a34", "#fff2c4"], s = 0.09, d = 1, g = 3.2, sube = 0, r = 1.2, plano = 1, en = 0 } = {}) {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = Math.random() * 2 - 1, q = Math.sqrt(1 - e * e), f = fuerza * (0.55 + 0.45 * Math.random()); this.echar({ x, y, z, vx: Math.cos(a) * q * f, vy: e * f * plano + sube, vz: Math.sin(a) * q * f, g, r, s: s * (0.6 + Math.random() * 0.7), d: d * (0.6 + Math.random() * 0.6), c: color[(Math.random() * color.length) | 0], en }); }
  }
  salpicar(x, z, fuerza = 1) { for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, f = 0.5 + Math.random() * 1.5; this.echar({ x: x + Math.cos(a) * 0.3, y: 0.08, z: z + Math.sin(a) * 0.3, vx: Math.cos(a) * f * fuerza, vy: (2.2 + Math.random() * 2.8) * fuerza, vz: Math.sin(a) * f * fuerza, g: 9, r: 0.4, s: 0.05 + Math.random() * 0.06, d: 0.9, c: i % 3 ? "#8fa6e8" : "#ffc58a" }); } }
  paso(dt) {
    if (!this.malla.visible) return; const { position: a, aC: c, aS: s } = this.malla.geometry.attributes; let hay = false;
    this.p.forEach((p, i) => {
      p.t += dt; const k = p.t / p.d; if (k >= 1 || p.t < 0) { s.array[i] = 0; hay ||= p.t < 0; return; } hay = true;
      const f = Math.exp(-p.r * dt); p.vx *= f; p.vz *= f; p.vy = p.vy * f - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.02 && p.g) p.t = p.d;
      a.setXYZ(i, p.x, p.y, p.z); const l = (1 - k) ** 0.7 * 1.05; c.setXYZ(i, p.c.r * l, p.c.g * l, p.c.b * l); s.array[i] = p.s * (1 - k * 0.5);
    });
    a.needsUpdate = c.needsUpdate = s.needsUpdate = true; this.malla.visible = hay;
  }
  soltar() { this.malla.geometry.dispose(); this.malla.material.dispose(); }
}

/** Pétalos que caen siempre y cruzan de golpe cuando llega una ráfaga */
export class Petalos {
  constructor(n) {
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("s", new Float32BufferAttribute(semillas(n), 4));
    this.u = { uT: { value: 0 }, uViento: { value: 0 }, uCam: { value: new Vector3() }, uAlto: { value: 800 }, uLuz: { value: 1 } };
    this.malla = new Points(g, new ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 s; uniform float uT, uViento, uAlto; uniform vec3 uCam; varying float g, k, b;
        void main() { vec3 caja = vec3(20., 9., 22.), v = vec3(s.x * caja.x + uViento * (2. + s.z * 2.) + sin(uT * .8 + s.w * 30.) * .5, s.y * caja.y - uT * (.32 + .4 * s.z) + sin(uViento * 1.4 + s.w * 9.) * .7, s.z * caja.z + uT * .1);
          vec3 c0 = uCam + vec3(0., 1.6, -11.); vec3 p = mod(v - c0, caja) - caja * .5 + c0; vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m;
          k = smoothstep(.02, .6, p.y) * smoothstep(1., 3., -m.z); b = s.w; g = uT * (1. + s.w * 2.) + uViento * 2.5 + s.x * 20.; gl_PointSize = (.10 + .08 * s.w) * uAlto * projectionMatrix[1][1] / max(1., -m.z); }`,
      fragmentShader: `varying float g, k, b; uniform float uLuz; void main() { vec2 p = gl_PointCoord * 2. - 1.; float s = sin(g), o = cos(g); p = vec2(p.x * o - p.y * s, p.x * s + p.y * o); p.y *= 1.3 + 1.2 * abs(sin(g * 1.7)); float f = smoothstep(.62, .5, length(p) + p.x * .16);
        gl_FragColor = vec4(mix(vec3(.78, .30, .42), vec3(1., .70, .78), b) * mix(.32, .9, uLuz), f * k * .92);\n#include <colorspace_fragment>\n}` }));
    this.malla.frustumCulled = false;
  }
  soltar() { this.malla.geometry.dispose(); this.malla.material.dispose(); }
}

/** Perfil de farol volador: boca abierta abajo, panza y copa redonda */
const kongming = (r, h, n) => { const g = new LatheGeometry([[0.66, 0], [0.8, 0.2], [0.95, 0.5], [1, 0.68], [0.93, 0.83], [0.68, 0.95], [0.3, 0.995], [0, 1]].map(([a, b]) => new Vector2(a * r, b * h)), n), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setY(i, p.getY(i) / h); return g; };

/** Farolillos lejanos que suben al cielo: tantos como `cuantos` (0–1) */
export class Farolillos {
  constructor(n) {
    const b = kongming(0.5, 1.15, 10), g = new InstancedBufferGeometry(); g.index = b.index; g.setAttribute("position", b.attributes.position); g.setAttribute("normal", b.attributes.normal); g.setAttribute("s", new InstancedBufferAttribute(semillas(n), 4)); g.instanceCount = n;
    this.u = { uT: { value: 0 }, uZ: { value: 0 }, uCuantos: { value: 0 }, uViento: { value: 0 } };
    this.malla = new Mesh(g, new ShaderMaterial({ uniforms: this.u, side: DoubleSide,
      vertexShader: `attribute vec4 s; uniform float uT, uZ, uCuantos, uViento; varying float y, a, f; varying vec3 n;
        void main() { float sube = fract(s.y + uT * (.006 + .008 * s.z)), lejos = 16. + 62. * s.z; float e = smoothstep(s.w * .96, s.w * .96 + .04, uCuantos) * smoothstep(0., .06, sube) * smoothstep(1., .93, sube) * (1. + .5 * s.x);
          float an = sin(uT * .5 + s.w * 40.) * .16 + uViento * .1; vec3 p = position * e; p.xy = mat2(cos(an), -sin(an), sin(an), cos(an)) * p.xy;
          p += vec3((s.x * 2. - 1.) * lejos * .62 + sin(uT * .2 + s.w * 20.) * 1.2 + uViento * 1.5, 3. + sube * lejos * .62, uZ - lejos); y = position.y; f = s.w; n = normalMatrix * normal; a = lejos; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: `varying float y, a, f; varying vec3 n; uniform float uT; void main() { float l = exp(-y * 1.7) * (.92 + .08 * sin(uT * 6. + f * 60.)); vec3 c = mix(vec3(.36, .035, .008), vec3(1.15, .36, .05), l) * (.7 + .3 * abs(normalize(n).z)); gl_FragColor = vec4(c * mix(1., .72, a / 80.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    this.malla.frustumCulled = false; b.dispose();
  }
  soltar() { this.malla.geometry.dispose(); this.malla.material.dispose(); }
}

/** Lotos de papel con una vela: uno por cada letra acertada */
export class Lotos {
  constructor(n) {
    this.n = n; this.i = 0; this.l = Array.from({ length: n }, () => ({ on: false, t: 0, x: 0, z: 0, g: 0, e: 0, vz: 0 }));
    const petalo = (r, al, ab, ro, y) => { const g = new SphereGeometry(1, 6, 5).scale(ab, al, 0.05).translate(0, al * 0.85, 0).rotateX(ro).translate(0, y, r); return g; }, hojas = [];
    for (const [m, r, al, ab, ro, y, d] of [[9, 0.2, 0.24, 0.12, 1.05, 0.03, 0], [8, 0.14, 0.24, 0.12, 0.62, 0.05, 0.4], [6, 0.08, 0.2, 0.1, 0.28, 0.07, 0]]) for (let i = 0; i < m; i++) hojas.push(petalo(r, al, ab, ro, y).rotateY((i / m) * TAU + d));
    const g = unir(hojas), m = new MeshStandardMaterial({ color: "#e889ae", emissive: "#e0305a", emissiveIntensity: 0.32, roughness: 0.6, side: DoubleSide });
    this.flor = new InstancedMesh(g, m, n); this.vela = new InstancedMesh(new SphereGeometry(0.1, 10, 8).scale(1, 1.5, 1).translate(0, 0.27, 0), new MeshBasicMaterial({ color: new Color(3.2, 1.5, 0.4) }), n);
    this.grupo = new Group(); for (const q of [this.flor, this.vela]) { q.frustumCulled = false; this.grupo.add(q); } this.M = new Matrix4(); this.Q = new Quaternion(); this.V = new Vector3(); this.E = new Vector3(); this.Y = new Vector3(0, 1, 0); this.pintar(0);
  }
  poner(x, z) { const l = this.l[this.i = (this.i + 1) % this.n]; Object.assign(l, { on: true, t: 0, x, z, vz: 0, g: Math.random() * 6 }); }
  /** Todos salen canal adelante */
  partir() { for (const l of this.l) if (l.on) l.vz = -1.4 - Math.random() * 1.6; }
  pintar(t) {
    this.l.forEach((l, i) => { const u = l.t, e = l.on ? Math.min(1, u * 3.2) * (1 + 0.45 * Math.exp(-u * 4) * Math.sin(u * 11)) * 0.95 : 0; this.M.compose(this.V.set(l.x, 0.02 + Math.sin(t * 1.6 + l.g) * 0.03, l.z), this.Q.setFromAxisAngle(this.Y, l.g + t * 0.12), this.E.setScalar(Math.max(1e-4, e))); this.flor.setMatrixAt(i, this.M); this.vela.setMatrixAt(i, this.M); });
    this.flor.instanceMatrix.needsUpdate = this.vela.instanceMatrix.needsUpdate = true;
  }
  paso(dt, t) { for (const l of this.l) if (l.on) { l.t += dt; l.z += (l.vz - 0.05) * dt; l.x += Math.sin(t * 0.5 + l.g) * 0.04 * dt; } this.pintar(t); }
}

/** Parte la palabra en renglones que quepan */
function renglones(x, texto, ancho) { const r = [""]; for (const p of texto.split(/\s+/)) { const n = r.at(-1) ? `${r.at(-1)} ${p}` : p; if (x.measureText(n).width <= ancho || !r.at(-1)) r[r.length - 1] = n; else r.push(p); } return r; }
/** Farol de papel con la palabra en español y en chino, legible de frente */
export function farolConPalabra({ es, zh }) {
  const W = 1536, H = 528, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#8f1d0c"); g.addColorStop(0.28, "#d94f16"); g.addColorStop(0.66, "#f59a35"); g.addColorStop(1, "#ffdc8c"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * W; const q = x.createLinearGradient(a - 20, 0, a + 20, 0); q.addColorStop(0, "rgba(130,30,6,0)"); q.addColorStop(0.5, "rgba(130,30,6,.34)"); q.addColorStop(1, "rgba(130,30,6,0)"); x.fillStyle = q; x.fillRect(a - 20, 0, 40, H); }
  for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(120,30,0,${Math.random() * 0.05})`; x.fillRect(Math.random() * W, Math.random() * H, 30 * Math.random(), 1.5); }
  const cx = W / 2, an = 440; let t = 145, l; do { t -= 5; x.font = `800 ${t}px "Plus Jakarta Sans", sans-serif`; l = renglones(x, es, an); } while (t > 40 && (l.length * t > 285 || l.some((r) => x.measureText(r).width > an)));
  let tz = 84; do { tz -= 3; x.font = `700 ${tz}px ${KAITI}`; } while (tz > 26 && x.measureText(zh).width > an);
  const alto = l.length * t * 1.06 + tz * 1.3; let y = H * 0.5 - alto / 2 + t * 0.8; x.textAlign = "center"; x.fillStyle = "#2c0603"; x.font = `800 ${t}px "Plus Jakarta Sans", sans-serif`; for (const r of l) { x.fillText(r, cx, y); y += t * 1.06; }
  x.font = `700 ${tz}px ${KAITI}`; x.fillStyle = "#4a0c04"; x.fillText(zh, cx, y + tz * 0.2);
  const tx = new CanvasTexture(c); tx.colorSpace = SRGBColorSpace; tx.anisotropy = 8;
  const grupo = new Group(), cuerpo = new Mesh(kongming(1, 2.05, 36), new MeshBasicMaterial({ map: tx, side: DoubleSide, fog: false, toneMapped: false })); cuerpo.rotation.y = Math.PI; cuerpo.scale.z = 0.8;
  const aro = new Mesh(new CylinderGeometry(0.67, 0.67, 0.05, 30, 1, true), new MeshBasicMaterial({ color: "#7a3a10", side: DoubleSide })), llama = new Mesh(new SphereGeometry(0.2, 12, 10).scale(1, 1.5, 1), new MeshBasicMaterial({ color: new Color(3, 1.9, 0.8), fog: false })); llama.position.y = 0.02;
  aro.scale.z = 0.8; grupo.add(cuerpo, aro, llama); grupo.userData.soltar = () => { tx.dispose(); grupo.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); };
  return grupo;
}

/** Fuegos artificiales: cohete, flor y lluvia, todo con las mismas chispas */
export function cohete(ch, x, z, alto, color, en = 0) {
  for (let i = 0; i < 9; i++) ch.echar({ x, y: 0.5 + (alto - 0.5) * (i / 9), z, vx: 0, vy: 3, vz: 0, g: 0, r: 1, s: 0.2, d: 0.35, c: "#ffdca0", en: en + i * 0.045 });
  ch.estallar(x, alto, z, 70, { fuerza: 9.5, color, s: 0.62, d: 1.7, g: 1.7, r: 1.15, en: en + 0.42 }); ch.estallar(x, alto, z, 16, { fuerza: 3, color: ["#ffffff"], s: 0.42, d: 0.8, g: 1, en: en + 0.42 });
}
