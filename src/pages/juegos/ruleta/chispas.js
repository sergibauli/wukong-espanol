// v40 · Ruleta · fuego: chispas de hierro fundido (打铁花), cohetes y brasas. Todo son trazos de luz en un solo dibujado.
// Cada chispa es un cuadrado que se estira en la dirección en la que vuela; rebota en la tarima y se enfría de blanco a rojo.
import { AdditiveBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial } from "three";

const VERT = `attribute vec3 iPos, iVel, iCol; attribute vec4 iDat; varying vec2 q; varying vec3 c; varying float k;
void main() {
  vec4 p = viewMatrix * vec4(iPos, 1.); vec3 v = mat3(viewMatrix) * iVel; float l = length(v.xy) + 1e-4; vec2 d = v.xy / l, n = vec2(-d.y, d.x);
  float largo = min(l * iDat.z, .5) + iDat.y; q = position.xy * 2.; k = largo / iDat.y;
  p.xy += d * position.x * (largo + iDat.y) - d * largo * .5 + n * position.y * iDat.y * 2.; c = iCol * iDat.x; gl_Position = iDat.x > 0. ? projectionMatrix * p : vec4(2., 2., 2., 1.);
}`;
const FRAG = `varying vec2 q; varying vec3 c; varying float k;
void main() {
  float x = (q.x * .5 + .5), punta = smoothstep(0., .85, x) * smoothstep(1., 1. - .5 / max(1., k), x), f = exp(-q.y * q.y * 5.) - .0067;
  gl_FragColor = vec4(c * punta * f, 1.);
}`;
const TINTES = { oro: [1, 0.4, 0.07], rojo: [1, 0.2, 0.1], jade: [0.25, 1, 0.55], rosa: [1, 0.35, 0.5], plata: [0.8, 0.9, 1] };

export class Chispas {
  constructor(max, suelo) {
    this.max = max; this.suelo = suelo; this.n = 0; this.cohetes = []; this.densidad = 1;
    this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3); this.c = new Float32Array(max * 3); this.d = new Float32Array(max * 4);
    this.vida = new Float32Array(max); this.dura = new Float32Array(max); this.fisica = new Float32Array(max * 2); this.tinte = new Float32Array(max * 3);
    const g = new InstancedBufferGeometry(), b = new PlaneGeometry(1, 1); g.index = b.index; g.setAttribute("position", b.attributes.position);
    for (const [n, a, t] of [["iPos", this.p, 3], ["iVel", this.v, 3], ["iCol", this.c, 3], ["iDat", this.d, 4]]) g.setAttribute(n, new InstancedBufferAttribute(a, t).setUsage(DynamicDrawUsage));
    g.instanceCount = max;
    this.malla = new Mesh(g, new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    this.malla.frustumCulled = false; this.malla.renderOrder = 6;
  }
  /** Una chispa: posición, velocidad, vida en segundos, grosor, tinte, peso (gravedad) y aire (rozamiento) */
  echar(x, y, z, vx, vy, vz, vida, tam = 0.012, tinte = TINTES.oro, peso = 3.4, aire = 0.6, luz = 2.6) {
    const i = this.n = (this.n + 1) % this.max, a = i * 3;
    this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.v[a] = vx; this.v[a + 1] = vy; this.v[a + 2] = vz;
    this.vida[i] = this.dura[i] = vida; this.d[i * 4 + 1] = tam; this.d[i * 4 + 2] = 0.05; this.d[i * 4 + 3] = luz;
    this.fisica[i * 2] = peso; this.fisica[i * 2 + 1] = aire; this.tinte.set(tinte, a);
  }
  cuantas(n) { const q = n * this.densidad; return Math.floor(q) + (Math.random() < q % 1 ? 1 : 0); }
  /** Chorro en una dirección (abanico `ancho`) */
  chorro(n, [x, y, z], [dx, dy, dz], fuerza, ancho = 0.4, { vida = 0.8, tam = 0.011, tinte = "oro", peso = 3.6, luz = 2.6 } = {}) {
    for (let i = this.cuantas(n); i--;) { const f = fuerza * (0.35 + Math.random() * 0.8), r = () => (Math.random() - 0.5) * 2 * ancho * fuerza; this.echar(x, y, z, dx * f + r(), dy * f + r(), dz * f + r() * 0.7, vida * (0.4 + Math.random() * 0.8), tam * (0.6 + Math.random() * 0.8), TINTES[tinte], peso, 0.7, luz); }
  }
  /** Flor de hierro: estalla hacia arriba y cae en paraguas */
  flor(x, y, z, fuerza = 3.4, n = 220, tinte = "oro") {
    for (let i = this.cuantas(n); i--;) { const a = Math.random() * 6.283, e = Math.random() ** 0.7 * 1.25, f = fuerza * (0.45 + Math.random() * 0.65); this.echar(x, y, z, Math.cos(a) * Math.sin(e) * f, Math.cos(e) * f, Math.sin(a) * Math.sin(e) * f * 0.6, 0.9 + Math.random() * 1.1, 0.008 + Math.random() * 0.011, TINTES[tinte], 3.2, 0.55, 3); }
  }
  /** Cohete que sube y estalla en esfera */
  cohete(x, y1, z, tinte = "oro", espera = 0) { this.cohetes.push({ x, y: this.suelo - 0.6, y1, z, tinte, espera, v: 0 }); }
  paso(dt) {
    for (const c of [...this.cohetes]) {
      if ((c.espera -= dt) > 0) continue;
      c.y += (c.y1 + 1 - c.y) * Math.min(1, dt * 2.4);
      for (let i = this.cuantas(dt * 90); i--;) this.echar(c.x + (Math.random() - 0.5) * 0.04, c.y - Math.random() * 0.1, c.z, (Math.random() - 0.5) * 0.3, -0.9, 0, 0.5, 0.02, TINTES.oro, 0.6, 1, 3);
      if (c.y > c.y1) {
        this.cohetes.splice(this.cohetes.indexOf(c), 1); this.alEstallar?.(c);
        const dos = TINTES[c.tinte], n = this.cuantas(150);
        for (let i = 0; i < n; i++) { const u = 2 * ((i + 0.5) / n) - 1, a = i * 2.39996, s = Math.sqrt(1 - u * u), f = (i % 5 ? 3.7 : 2.1) * (0.92 + Math.random() * 0.12); this.echar(c.x, c.y, c.z, Math.cos(a) * s * f, u * f, Math.sin(a) * s * f, 1.3 + Math.random() * 0.7, 0.024, i % 5 ? dos : TINTES.oro, 0.75, 1.5, 2.3); }
      }
    }
    let vivas = 0; const { p, v, c, d } = this;
    for (let i = 0; i < this.max; i++) {
      if (this.vida[i] <= 0) { d[i * 4] = 0; continue; }
      vivas++; this.vida[i] -= dt; const a = i * 3, u = Math.max(0, this.vida[i] / this.dura[i]), roce = Math.exp(-this.fisica[i * 2 + 1] * dt);
      v[a] *= roce; v[a + 1] = v[a + 1] * roce - this.fisica[i * 2] * dt; v[a + 2] *= roce;
      p[a] += v[a] * dt; p[a + 1] += v[a + 1] * dt; p[a + 2] += v[a + 2] * dt;
      if (p[a + 1] < this.suelo && p[a + 1] > this.suelo - 0.25 && v[a + 1] < 0 && p[a] ** 2 + p[a + 2] ** 2 < 4.4) { p[a + 1] = this.suelo + 0.004; v[a + 1] *= -0.36; v[a] *= 0.7; v[a + 2] *= 0.7; }
      const l = d[i * 4 + 3] * (u > 0.15 ? 1 : u / 0.15) * (0.8 + 0.4 * Math.random()), frio = Math.max(0, u - 0.72) * 1.8, t = this.tinte;
      d[i * 4] = l; c[a] = t[a] + (1 - t[a]) * frio * 0.7; c[a + 1] = t[a + 1] * (0.35 + 0.65 * u) + (1 - t[a + 1]) * frio * 0.55; c[a + 2] = t[a + 2] * (0.2 + 0.8 * u) + (1 - t[a + 2]) * frio * 0.4;
    }
    if (vivas || this.habia) for (const n of ["iPos", "iVel", "iCol", "iDat"]) this.malla.geometry.attributes[n].needsUpdate = true;
    this.malla.visible = vivas > 0; this.habia = vivas > 0;
    return vivas;
  }
}
