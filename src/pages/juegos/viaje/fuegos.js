// v47 · Viaje del Rey Mono · fuegos artificiales del final. Cada chispa es una estela fina que calcula la tarjeta gráfica:
// sale del estallido, frena en el aire, cae con su peso y se apaga titilando. Tipos: 0 peonía · 1 anillo · 2 sauce de oro · 3 «福».
import { AdditiveBlending, Color, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Sprite, SpriteMaterial, Vector3 } from "three";

const TAU = Math.PI * 2, SEG = 9, azar = (a, b) => a + Math.random() * (b - a);
const COLORES = [["#ffb21f", "#ff3a2a"], ["#ff2f55", "#ffc04a"], ["#19d97a", "#e8ffb0"], ["#3a8bff", "#b9f0ff"], ["#ff4fc0", "#ffd0f0"], ["#8f5bff", "#5fd0ff"]];
const VERT = /* glsl */ `attribute vec3 dir; attribute vec4 az; uniform float t, sube, tam, cola, vida, peso, roza; uniform vec3 c, D, K; varying vec2 v; varying float k, bri;
vec3 ruta(float s){ float f = (1. - exp(-roza * s)) / roza; vec3 q = D * dir.x + vec3(0., dir.y, 0.) + K * dir.z; return c + q * tam * f * roza - vec3(0., peso * tam * (s - f) / roza, 0.); }
vec3 cohete(float s){ float q = clamp(1. + s / sube, 0., 1.); return c - vec3(0., tam * 2.4 * (1. - q) * (1. - q), 0.) + D * (sin(q * 9. + az.y * 6.3) * .02 + (az.x - .5) * .014) * tam; }
void main(){
  float u = position.y, L = vida * (.7 + .5 * az.x); vec3 p, a; bri = 0.;
  if (t < 0.) { float s = t - az.z * .32; p = cohete(s - u * .07); a = cohete(s - u * .07 - .02); k = 0.; bri = step(-sube, s) * step(az.w, .3) * (1. - az.z) * .8; }
  else { float s = max(0., t - u * cola * min(1., t * 2.5)); p = ruta(s); a = ruta(s + .012); k = clamp(t / L, 0., 1.); bri = (1. - smoothstep(.45, 1., k)) * mix(.4, 1., smoothstep(.05, .5, t)) * mix(1., step(.5, fract(az.y * 9. + t * (7. + az.z * 9.))) * 1.5, smoothstep(.55, .75, k)); }
  vec4 m = viewMatrix * vec4(p, 1.); vec2 h = (viewMatrix * vec4(a, 1.)).xy - m.xy; h = length(h) > 1e-5 ? normalize(h) : vec2(0., 1.); v = vec2(position.x, u);
  m.xy += vec2(-h.y, h.x) * position.x * tam * .0135 * (1. - u * .75) * (.8 + .5 * az.w); gl_Position = projectionMatrix * m;
}`;
const FRAG = /* glsl */ `uniform vec3 A, B; varying vec2 v; varying float k, bri; void main(){ float f = pow(1. - abs(v.x), 1.6), n = f * f * (1. - v.y); vec3 c = mix(A, B, smoothstep(.25, .75, k)); gl_FragColor = vec4((c * f * pow(1. - v.y, 1.3) * 1.5 + vec3(1., .96, .86) * n * n * (1.4 - k)) * bri, 1.); }`;

function direcciones(tipo, n) {
  const d = [];
  if (tipo === 3) { // los trazos del carácter, muestreados de un lienzo
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.font = "700 58px STKaiti, KaiTi, 'Noto Serif SC', 'PingFang SC', serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("福", 32, 34);
    const p = x.getImageData(0, 0, 64, 64).data, l = []; for (let i = 0; i < 4096; i++) if (p[i * 4 + 3] > 128) l.push([(i % 64) / 32 - 1, 1 - Math.floor(i / 64) / 32]);
    for (let i = 0; i < n; i++) { const [a, b] = l[Math.floor(((i + 0.5) / n) * l.length)] || [0, 0]; d.push(a * 0.95, b * 0.95, 0); } return d;
  }
  for (let i = 0; i < n; i++) {
    if (tipo === 1) { const a = (i / n) * TAU, fuera = i % 3; d.push(Math.cos(a) * (fuera ? 1 : 0.5), Math.sin(a) * (fuera ? 0.94 : 0.47), Math.sin(a) * 0.3); continue; }
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, v = i % 4 ? azar(0.9, 1.02) : azar(0.45, 0.62); d.push(Math.cos(a) * r * v, y * v, Math.sin(a) * r * v); // reparto en espiral: sin huecos ni grumos
  }
  return d;
}

export class Fuegos {
  constructor(m) {
    this.m = m; this.n = m.movil ? 130 : 220; this.hasta = 0; this.sigue = 0; this.cuenta = 0;
    this.formas = [0, 1, 2, 3].map((tipo) => { const g = new InstancedBufferGeometry(), p = [], idx = []; for (let i = 0; i <= SEG; i++) { p.push(-1, i / SEG, 0, 1, i / SEG, 0); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setIndex(idx); g.setAttribute("dir", new InstancedBufferAttribute(new Float32Array(direcciones(tipo, this.n)), 3)); g.setAttribute("az", new InstancedBufferAttribute(Float32Array.from({ length: this.n * 4 }, Math.random), 4)); g.instanceCount = this.n; return g; });
    this.l = Array.from({ length: m.movil ? 5 : 8 }, () => { const o = new Mesh(this.formas[0], new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, side: 2, uniforms: Object.fromEntries(Object.entries({ t: 0, sube: 0.75, tam: 1, cola: 0.3, vida: 2, peso: 0.2, roza: 2, c: new Vector3(), D: new Vector3(), K: new Vector3(), A: new Color(), B: new Color() }).map(([k, value]) => [k, { value }])) })); o.frustumCulled = false; o.visible = false; const b = new Sprite(new SpriteMaterial({ map: m.tHalo, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false })); b.visible = false; m.mesa.mundo.add(o, b); return { o, b }; });
  }
  empezar(ms) { this.hasta = this.m.t + ms / 1000; this.sigue = this.m.t; this.cuenta = 0; }
  /** Un fotograma. `d` y `cam`: derecha de la cámara y hacia la cámara · `T`: adónde mira · `caja`: cuánto se ve. */
  latir(dt, d, cam, T, caja) {
    const t = this.m.t; let vivos = false;
    if (t < this.hasta && t >= this.sigue) {
      const f = this.l.find((q) => !q.o.visible), n = this.cuenta++;
      this.sigue = t + (n % 6 < 3 ? azar(0.22, 0.42) : azar(0.7, 1.3)); // salvas de tres y un respiro
      if (f) {
        const u = f.o.material.uniforms, tipo = n % 7 === 3 ? 3 : n % 3 === 2 ? 2 : n % 4 === 1 ? 1 : 0, lado = n % 2 ? 1 : -1, [a, b] = tipo === 2 ? ["#ffb03a", "#ff7a1c"] : tipo === 3 ? ["#ffcf4a", "#ff5a3a"] : COLORES[Math.floor(Math.random() * COLORES.length)], x = lado * azar(0.42, 1.05) * caja, z = azar(-4.5, -2.5);
        u.tam.value = caja * (tipo === 3 ? 0.46 : azar(0.36, 0.5)); u.vida.value = tipo === 2 ? 3 : tipo === 3 ? 2.6 : 1.9; u.cola.value = tipo === 2 ? 0.75 : tipo === 3 ? 0.07 : 0.34; u.peso.value = tipo === 2 ? 0.55 : 0.2; u.roza.value = tipo === 2 ? 2.2 : 3; u.t.value = -u.sube.value;
        u.A.value.set(a); u.B.value.set(b); u.D.value.set(d[0], 0, d[1]); u.K.value.set(cam[0], 0, cam[1]); u.c.value.set(T.x + d[0] * x + cam[0] * z, T.y + azar(0.2, 0.75) * caja, T.z + d[1] * x + cam[1] * z);
        f.o.geometry = this.formas[tipo]; f.o.visible = true; f.b.material.color.set(a); f.b.position.copy(u.c.value);
      }
    }
    for (const { o, b } of this.l) {
      if (!o.visible) continue; vivos = true; const u = o.material.uniforms, antes = u.t.value, s = (u.t.value += dt);
      if (antes < 0 && s >= 0) this.m.fondo.fogonazo(u.A.value, 0.14);
      b.visible = s > 0 && s < 0.5; b.material.opacity = 0.75 * (1 - s / 0.5) ** 2; b.scale.setScalar(u.tam.value * (1 + s * 3));
      if (s > u.vida.value * 1.2) o.visible = b.visible = false;
    }
    return vivos;
  }
  callar() { this.hasta = 0; for (const { o, b } of this.l) o.visible = b.visible = false; }
  soltar() { for (const { o, b } of this.l) { o.removeFromParent(); b.removeFromParent(); o.material.dispose(); b.material.dispose(); } this.formas.forEach((g) => g.dispose()); }
}
