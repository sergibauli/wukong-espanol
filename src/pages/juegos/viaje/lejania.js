// v41 · Viaje del Rey Mono · el valle de detrás en 3D: pilares de piedra con bosque, cascadas y pagodas repartidos en redondo. Llevan su
// propia proyección (sin inclinar, con el horizonte del cielo) y se dibujan en el fondo de la profundidad: la montaña siempre los tapa.
// Las nubes de `fondoVivo.js` pasan entre ellos según la distancia. Cada especie es una malla instanciada con un solo material.
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, Vector3 } from "three";

const TAU = Math.PI * 2, UP = new Vector3(0, 1, 0);
const semilla = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const sua = (t) => t * t * (3 - 2 * t), mez = (a, b, t) => a + (b - a) * t, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function ruido(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sua(x - X), v = sua(y - Y), w = sua(z - Z), c = (a, b, d) => h3(X + a, Y + b, Z + d); return mez(mez(mez(c(0, 0, 0), c(1, 0, 0), u), mez(c(0, 1, 0), c(1, 1, 0), u), v), mez(mez(c(0, 0, 1), c(1, 0, 1), u), mez(c(0, 1, 1), c(1, 1, 1), u), v), w); }

function texRamas() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), r = semilla(11); x.lineCap = "round";
  for (let i = 0; i < 16; i++) { const cx = 30 + r() * 68, cy = 30 + r() * 68; for (let k = 0; k < 22; k++) { const a = r() * TAU, l = 10 + r() * 20, g = Math.round(150 + r() * 105); x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 3 + r() * 2.5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); } }
  return new CanvasTexture(c);
}
const bolsa = () => ({ p: [], n: [], u: [], c: [], k: [], i: [] });
const punto = (b, p, n, u, c, k) => { b.p.push(...p); b.n.push(...n); b.u.push(...u); b.c.push(...c); b.k.push(k); };
function geometria(b) { const g = new BufferGeometry(); for (const [n, l, t] of [["position", b.p, 3], ["normal", b.n, 3], ["uv", b.u, 2], ["tono", b.c, 3], ["clase", b.k, 1]]) g.setAttribute(n, new BufferAttribute(new Float32Array(l), t)); g.setIndex(b.i); return g; }

// clase: 0 roca · 1 follaje · 2 cascada · 3 ventana · 4 madera y teja
function pilar(s, movil) {
  const b = bolsa(), r = semilla(s * 977 + 5), A = movil ? 26 : 44, H = movil ? 34 : 60, ALTO = 30, R0 = 2.5 + r() * 1.3, chato = 0.72 + r() * 0.35, incl = (r() - 0.5) * 2.4;
  const forma = (a, t, sal) => { // t: 0 cumbre … 1 pie
    const x = Math.cos(a), z = Math.sin(a), y = -t * ALTO, cop = t < 0.075 ? Math.sqrt(1 - (1 - t / 0.075) ** 2.4) : 1, esc = ruido(s * 3, y * 0.42, 1) * 0.7 + ruido(x * 1.4 + s, y * 0.55, z * 1.4) * 0.6;
    const estria = Math.abs(ruido(x * 5.5 + s * 7, y * 0.13, z * 5.5) - 0.5) * 2, R = R0 * cop * (0.62 + t * 0.55 + (ruido(x * 1.3 + s * 5, y * 0.09, z * 1.3) - 0.5) * 0.75 + Math.floor(esc * 5) * 0.055 - (0.35 - Math.min(0.35, estria)) * 0.5 + (ruido(x * 5, y * 0.5, z * 5 + s) - 0.5) * 0.3);
    return sal.set(x * R + Math.sin(t * 2.6) * incl, y + (ruido(x * 3 + s, 7, z * 3) - 0.5) * 1.3 * (1 - t), z * R * chato);
  };
  const v = new Vector3(), n = new Vector3(), e1 = new Vector3(), e2 = new Vector3(), q = new Vector3();
  const normal = (a, t, sal) => { forma(a - 0.06, t, e1); forma(a + 0.06, t, q); e1.sub(q); forma(a, Math.max(0, t - 0.008), e2); forma(a, Math.min(1, t + 0.008), q); e2.sub(q); return sal.crossVectors(e1, e2).normalize(); };
  for (let j = 0; j <= H; j++) for (let i = 0; i <= A; i++) { const a = ((i % A) / A) * TAU, t = (j / H) ** 1.5; forma(a, t, v); normal(a, Math.max(0.004, t), n); const verde = lim((n.y - 0.22) * 2.2) * lim(1.3 - t * 1.6); punto(b, v.toArray(), n.toArray(), [(i / A) * 5, v.y * 0.16], [verde, 0, 0], 0); }
  for (let j = 0; j < H; j++) for (let i = 0; i < A; i++) { const o = j * (A + 1) + i; b.i.push(o, o + 1, o + A + 1, o + 1, o + A + 2, o + A + 1); }
  // Bosque: copas en la cumbre y matas colgadas de las repisas
  const copas = movil ? 24 : 54, ramas = movil ? 8 : 12;
  for (let k = 0; k < copas; k++) {
    const cumbre = k < copas * 0.6, t = cumbre ? 0.002 + r() ** 1.5 * 0.06 : 0.07 + r() * 0.36, a = r() * TAU, R = (cumbre ? 0.4 : 0.28) + r() * 0.34; forma(a, t, v); normal(a, Math.max(0.01, t), n); v.addScaledVector(n, R * 0.35); v.y += R * 0.35; const base = 0.62 + r() * 0.5, calido = r() < 0.16 ? 1 : 0;
    for (let i = 0; i < ramas; i++) {
      n.set(r() - 0.5, r() * 0.95 - 0.28, r() - 0.5).normalize(); const p = v.clone().addScaledVector(n, R * 0.72); p.y = v.y + (p.y - v.y) * 0.75; e1.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(n).normalize(); e2.crossVectors(n, e1); const l = R * (0.62 + r() * 0.3), o = b.p.length / 3, c = [base * (0.62 + 0.5 * (n.y * 0.5 + 0.5)), calido, 0];
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) punto(b, [p.x + (e1.x * x + e2.x * y) * l, p.y + (e1.y * x + e2.y * y) * l, p.z + (e1.z * x + e2.z * y) * l], [n.x, n.y + 0.3, n.z], [(x + 1) / 2, (y + 1) / 2], c, 1);
      b.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
  }
  if (s % 2) for (const a of [0.7, 0.7 + Math.PI]) { // cascada: una cinta que baja pegada a la roca
    const N = 26, o = b.p.length / 3; let r0 = 0; for (let j = 0; j <= N; j++) { const t = 0.045 + (j / N) * 0.8; forma(a, t, v); const R = Math.hypot(v.x - Math.sin(t * 2.6) * incl, v.z); r0 = Math.max(r0, R + 0.16); const an = 0.32 + (j / N) * 0.2; for (const x of [-1, 1]) punto(b, [Math.cos(a) * r0 + Math.sin(t * 2.6) * incl - Math.sin(a) * an * x, v.y, Math.sin(a) * r0 + Math.cos(a) * an * x], [Math.cos(a), 0.2, Math.sin(a)], [(x + 1) / 2, v.y * 0.12], [1, 0, 0], 2); }
    for (let j = 0; j < N; j++) { const p = o + j * 2; b.i.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  }
  return geometria(b);
}
function pagoda() {
  const b = bolsa(), LACA = [0.66, 0.12, 0.15], TEJA = [0.1, 0.4, 0.31], ORO = [0.95, 0.72, 0.28];
  const cara = (l, c, k) => { const o = b.p.length / 3, A = new Vector3(...l[0]), n = new Vector3(...l[1]).sub(A).cross(new Vector3(...l[2]).sub(A)).normalize().toArray(); l.forEach((p, i) => punto(b, p, n, [i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0], c, k)); b.i.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  const giro = (p, q) => { const c = Math.cos(q * TAU / 4), s = Math.sin(q * TAU / 4); return [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s]; };
  [[0, 0.62, 0.62], [0.95, 0.5, 0.56], [1.8, 0.39, 0.5]].forEach(([y, w, al]) => { for (let q = 0; q < 4; q++) { const f = (l) => l.map((p) => giro(p, q)), W = w + 0.42, z = y + al; cara(f([[-w, y, w], [w, y, w], [w, z, w], [-w, z, w]]), LACA, 4); cara(f([[-w * 0.62, y + 0.1, w + 0.02], [w * 0.62, y + 0.1, w + 0.02], [w * 0.62, z - 0.1, w + 0.02], [-w * 0.62, z - 0.1, w + 0.02]]), ORO, 3); cara(f([[-W, z + 0.08, W], [0, z - 0.03, W * 0.94], [0, z + 0.36, w * 0.5], [-w * 0.5, z + 0.36, w * 0.5]]), TEJA, 4); cara(f([[0, z - 0.03, W * 0.94], [W, z + 0.08, W], [w * 0.5, z + 0.36, w * 0.5], [0, z + 0.36, w * 0.5]]), TEJA, 4); } });
  for (let q = 0; q < 4; q++) cara([[-0.06, 2.6, 0.06], [0.06, 2.6, 0.06], [0, 3.35, 0], [0, 3.35, 0]].map((p) => giro(p, q)), ORO, 4);
  return geometria(b);
}

const VERT = /* glsl */ `
attribute vec3 tono; attribute float clase; uniform vec3 ojo, der, adel; uniform float foco, asp, hor, t;
varying vec2 vU; varying vec3 vN, vC, vQ; varying float vK, vD; varying vec2 vS;
void main(){
  vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); if (clase > .5 && clase < 1.5) w.x += sin(t * 1.3 + w.y * 2. + w.z) * .05;
  vec3 n = normalize(mat3(instanceMatrix) * normal), q = w.xyz - ojo; float d = dot(q, adel); vN = vec3(dot(n, der), n.y, -dot(n, adel)); vD = d; vU = uv; vC = tono; vK = clase; vQ = vec3(dot(q, der), q.y, -d);
  gl_Position = vec4(dot(q, der) * foco / asp, q.y * foco + (2. * hor - 1.) * d, .9998 * d - .028, d); vS = gl_Position.xy;
}`;

export class Lejania {
  /** `fondo`: FondoVivo, del que salen la paleta, las nubes y la hora. */
  constructor(m, fondo, { glsl, roca }) {
    this.m = m; this.fondo = fondo; const r = semilla(41), F = fondo.u;
    this.u = { ...F, ojo: { value: new Vector3() }, der: { value: new Vector3() }, adel: { value: new Vector3() }, foco: { value: 3.5 }, hor: { value: 0.47 }, ramas: { value: texRamas() }, capas: { value: fondo.capas.texture } };
    this.material = new ShaderMaterial({ side: DoubleSide, uniforms: this.u, vertexShader: VERT, fragmentShader: `${glsl}
varying vec2 vU; varying vec3 vN, vC, vQ; varying float vK, vD; varying vec2 vS; uniform sampler2D ramas;
void main(){
  paleta(); vec2 s = vS / vD * .5 + .5; float noche = smoothstep(.45, .95, hora); vec3 n = normalize(vN); if (vK < .5) { vec3 cara = normalize(cross(dFdx(vQ), dFdy(vQ))); if (cara.z < 0.) cara = -cara; if (n.z < 0.) n.z = -n.z; n = normalize(mix(n, cara, .75)); } // facetas: piedra cortada, como la montaña
  vec3 L = normalize(mix(vec3(.78, .42, .10), vec3(-.70, .45, .22), noche)); float dif = clamp(dot(n, L) * .75 + .25, 0., 1.), borde = pow(1. - clamp(n.z, 0., 1.), 2.5) * step(0., n.x * L.x + .15), brilla = 0.; vec3 alb;
  if (vK < .5) { alb = mix(vec3(.60, .62, .60), vec3(.74, .68, .58), smoothstep(-.4, .5, n.x)); alb = mix(alb, vec3(.30, .54, .20), smoothstep(.35, .75, vC.r)); }
  else if (vK < 1.5) { vec4 h = texture2D(ramas, vU); if (h.a < .4) discard; alb = mix(vec3(.30, .60, .22), vec3(.98, .50, .58), vC.g) * vC.r * (.35 + h.r * 1.05); dif = dif * .8 + .2; }
  else if (vK < 2.5) { float a = r2(vec2(vU.x * 9., vU.y * 9. + t * 2.1)) * .6 + r2(vec2(vU.x * 21., vU.y * 26. + t * 3.4)) * .4, b = abs(vU.x * 2. - 1.); if (a + .25 < b) discard; alb = mix(vec3(.62, .80, .92), vec3(1.), smoothstep(.35, .75, a)); dif = .75; brilla = .12; }
  else if (vK < 3.5) { alb = vec3(1., .62, .24); brilla = .25 + .9 * smoothstep(.2, .7, hora); }
  else alb = vC;
  vec3 c = alb * (mix(sombra, medio, .3) * .72 + luz * dif * .82) + luz * borde * .20 + alb * brilla; c += chispa * alb * .6;
  float lejos = 1. - exp(-max(0., vD - 18.) / 62.); c = mix(c, mix(medio, bajo, .45), lejos * .80); if (vK > 2.5 && vK < 3.5) c += alb * brilla * .5;
  for (int k = 0; k < 4; k++) { float D = distancia(k); vec2 q = capa(k, s); c = mix(c, colorNube(k, q.x), q.y * (k == 3 ? 1. : smoothstep(D - 7., D + 5., vD))); }
  gl_FragColor = vec4(c, 1.);
}` });
    this.mallas = Array.from({ length: 4 }, (_, i) => this.malla(pilar(i + 1, m.movil), 30)); this.mallas.push(this.malla(pagoda(), 8));
    // Tres coronas, con huecos para que respire el cielo
    this.sitios = []; const q = new Quaternion(), poner = (n, R0, R1, y0, y1, e0) => { for (let i = 0; i < n; i++) { if (r() < 0.12) continue; const a = ((i + (r() - 0.5) * 0.75) / n) * TAU, R = R0 + r() * (R1 - R0), e = e0 * (0.75 + r() * 0.55), v = Math.floor(r() * 4), p = new Vector3(Math.cos(a) * R, y0 + r() ** 1.4 * (y1 - y0), Math.sin(a) * R); q.setFromAxisAngle(UP, r() * TAU); this.sitios.push({ v, p, m: new Matrix4().compose(p, q, new Vector3(e, e, e)) }); if (i % 5 === 2 && R < 60) this.sitios.push({ v: 4, p, m: new Matrix4().compose(p.clone().add(new Vector3(0, -0.15, 0)), q, new Vector3(e, e, e)) }); } };
    poner(9, 25, 31, -1.5, 5, 0.85); poner(17, 38, 50, 1, 11, 1.15); poner(26, 60, 82, 3, 17, 1.6);
  }
  malla(g, n) { const o = new InstancedMesh(g, this.material, n); o.frustumCulled = false; o.renderOrder = -900; o.count = 0; this.m.mesa.mundo.add(o); return o; }
  /** Coloca el ojo y deja en cada malla solo lo que se ve. */
  mover(fi, R, alto, hor, fov, asp) {
    const u = this.u, c = Math.cos(fi), s = -Math.sin(fi), f = 1 / Math.tan((fov * Math.PI) / 360); u.ojo.value.set(c * R, 2.2 + alto * 7, s * R); u.adel.value.set(-c, 0, -s); u.der.value.set(s, 0, -c); u.foco.value = f; u.hor.value = hor;
    const n = this.mallas.map(() => 0), e = u.ojo.value;
    for (const o of this.sitios) { const x = o.p.x - e.x, z = o.p.z - e.z, d = -x * c - z * s, l = Math.abs(x * s - z * c); if (d < 9 || l > (d * asp) / f + 8) continue; this.mallas[o.v].setMatrixAt(n[o.v]++, o.m); }
    this.mallas.forEach((o, i) => { o.count = n[i]; o.visible = n[i] > 0; o.instanceMatrix.needsUpdate = true; });
  }
  soltar() { for (const o of this.mallas) { o.removeFromParent(); o.geometry.dispose(); o.dispose(); } this.u.ramas.value.dispose(); this.material.dispose(); }
}
