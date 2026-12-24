// v36 · El cielo del sistema de las unidades: nebulosa que fluye, galaxia que gira, estrellas fugaces y lo que flota en cada mundo
// (pétalos, faroles, nieve, pan de oro). Hubo un dragón en 3D y se quitó: al usuario le pareció infantil.
// Todo queda siempre detrás: nunca tapa un país ni un botón. Todo se mueve en la tarjeta gráfica: aquí solo se cambian unos valores.
import {
  AdditiveBlending, BackSide, BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, PlaneGeometry, Points,
  SphereGeometry, Vector3, Vector4,
} from "three";

const color = (h) => new Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
// fondo, dos colores de nebulosa, cuánta aurora hay y qué flota (0 polvo de estrellas, 1 pétalos, 2 faroles, 3 nieve, 4 pan de oro)
const MUNDOS = {
  sistema: { c: ["#070822", "#5a2a9c", "#d8643c"], aurora: 0.12, flota: 0 },
  A1: { c: ["#041a24", "#0f7f78", "#5fd08a"], aurora: 1, flota: 1 },
  A2: { c: ["#120a30", "#5b2fb0", "#f0782e"], aurora: 0, flota: 2 },
  B1: { c: ["#061632", "#2f74c8", "#a8dcff"], aurora: 0.55, flota: 3 },
  B2: { c: ["#1e0618", "#a81f3c", "#f5a83a"], aurora: 0, flota: 4 },
};
for (const m of Object.values(MUNDOS)) m.c = m.c.map(color);

const NEBULOSA_V = "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position * 130.0 + cameraPosition, 1.0); }";
const NEBULOSA_F = /* glsl */ `
  precision highp float; uniform sampler2D ruido; uniform float t, aurora, alto, borde; uniform vec3 c0, c1, c2; varying vec3 vD;
  void main() {
    vec3 d = normalize(vD);
    // tres planos mezclados según hacia dónde se mira: sin costuras ni polos
    vec3 p = d * d; p /= p.x + p.y + p.z;
    vec2 u = p.x > 0.0 ? d.zy : d.xy;
    #define N(k, m) (texture2D(ruido, d.zy * k + m).r * p.x + texture2D(ruido, d.xz * k + m).r * p.y + texture2D(ruido, d.xy * k + m).r * p.z)
    float w = N(0.42, vec2(t * 0.0022, -t * 0.0014));
    float a = N(0.62, vec2(w * 0.55 + t * 0.0034, w * 0.4));
    float b = N(1.5, vec2(-w * 0.5, w * 0.6 - t * 0.0046));
    float nube = smoothstep(0.38, 0.82, a * 0.72 + b * 0.36), hilo = pow(1.0 - abs(a - b) * 2.2, 5.0) * smoothstep(0.3, 0.7, a);
    vec3 c = c0 * (0.75 + 0.5 * w);
    c += c1 * nube * 0.62;
    c += c2 * (smoothstep(0.55, 0.95, b * 0.6 + a * 0.5) * nube * 0.55 + max(hilo, 0.0) * 0.20);
    // aurora: cortinas de luz que ondean
    if (aurora > 0.01) {
      float g = atan(d.x, d.z) * 1.9099, e = texture2D(ruido, vec2(g * 0.333, t * 0.004)).r;
      float y = d.y - 0.06 - (e - 0.5) * 0.55, raya = texture2D(ruido, vec2(g * 2.0 + e * 0.35, t * 0.007)).r;
      float cort = smoothstep(0.0, 0.035, y) * exp(-max(y, 0.0) * 6.5) * (0.35 + 1.1 * raya * raya);
      c += mix(vec3(0.20, 0.95, 0.62), vec3(0.45, 0.42, 1.0), smoothstep(0.0, 0.32, y)) * cort * aurora * 0.62;
    }
    // en teléfono y tableta el cielo se deshace en el fondo de la página, sin corte
    float f = gl_FragCoord.y / alto, m = borde > 0.5 ? smoothstep(0.0, 0.10, f) * smoothstep(1.0, 0.90, f) : 1.0;
    gl_FragColor = vec4(min(c, vec3(0.80)), m);
  }`;

const azar = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function crearCielo({ escena, material, t, px, ruido, tan }) {
  const c0 = { value: new Vector3() }, c1 = { value: new Vector3() }, c2 = { value: new Vector3() };
  const uNeb = { ruido, t, c0, c1, c2, aurora: { value: 0 }, alto: { value: 1 }, borde: { value: 0 } };
  const domo = new Mesh(new SphereGeometry(1, 24, 16), material({ uniforms: uNeb, vertexShader: NEBULOSA_V, fragmentShader: NEBULOSA_F, side: BackSide, transparent: true, depthWrite: false }));
  domo.renderOrder = -4;
  domo.frustumCulled = false;
  escena.add(domo);

  // lo que sigue va con la cámara, con un poco de retraso: parece lejísimos y nunca se sale de la vista
  const lejos = new Group();
  escena.add(lejos);

  // --- galaxia: tres brazos de estrellas ---
  const pos = [], dato = [];
  for (let i = 0; i < 3000; i++) {
    const f = azar(i, 1) ** 1.6, r = 0.04 + f * 0.96, a = (i % 3) * 2.0944 + r * 5.2 + (azar(i, 2) - 0.5) * (0.9 - r * 0.45), g = (azar(i, 3) - 0.5) * 0.16 * (1 - r);
    pos.push(Math.cos(a) * r, g, Math.sin(a) * r);
    dato.push(r, azar(i, 4));
  }
  const gg = new BufferGeometry();
  gg.setAttribute("position", new Float32BufferAttribute(pos, 3));
  gg.setAttribute("dato", new Float32BufferAttribute(dato, 2));
  const uNucleo = { value: 60 }; // px del resplandor del corazón
  const uGal = { t, px, c1, c2, r: { value: 10 }, v: { value: 0.6 }, gota: { value: 1 } }, uDis = { ...uGal, r: { value: 7.6 }, v: { value: 1 }, gota: { value: 1.25 } };
  const estrellas = (uniforms) => new Points(gg, material({
    uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute vec2 dato; uniform float t, px, r, v, gota; uniform vec3 c1, c2; varying vec4 c; void main() {
      float a = t * 0.045; vec3 p = position; p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p * r, 1.0); gl_PointSize = px * gota * (1.6 + 3.0 * dato.y * dato.y * dato.y);
      c = vec4(mix(vec3(1.0, 0.88, 0.62), mix(c1, c2, dato.y) + 0.35, smoothstep(0.05, 0.6, dato.x)), (1.0 - dato.x * 0.72) * (0.65 + 0.35 * sin(t * 1.3 + dato.y * 50.0)) * v); }`,
    fragmentShader: "varying vec4 c; void main() { gl_FragColor = c * smoothstep(1.0, 0.2, length(gl_PointCoord - 0.5) * 2.0); }",
  }));
  const galaxia = estrellas(uGal);
  // y la grande: en el sistema, el sol es su corazón y los planetas van dentro
  const disco = estrellas(uDis);
  disco.position.y = -0.35;
  disco.renderOrder = -2.2;
  disco.frustumCulled = false;
  escena.add(disco);
  // la bruma de sus brazos
  const uBru = { t, ruido, c1, c2, r: uDis.r, v: uDis.v };
  const bruma = new Mesh(new PlaneGeometry(2, 2), material({
    uniforms: uBru, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    vertexShader: "uniform float r; varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * r, 0.0, position.y * r, 1.0); }",
    fragmentShader: `precision highp float; uniform sampler2D ruido; uniform float t, v; uniform vec3 c1, c2; varying vec2 vP; void main() {
      float d = length(vP), g = t * 0.045, a = atan(vP.y, vP.x) - g - d * 5.2; vec2 q = mat2(cos(g), -sin(g), sin(g), cos(g)) * vP;
      float n = texture2D(ruido, q * 0.55 + 0.3).r * 0.65 + texture2D(ruido, q * 1.5).r * 0.45, b = pow(0.5 + 0.5 * cos(a * 3.0), 1.6);
      float k = b * smoothstep(0.25, 0.85, n) * smoothstep(1.0, 0.25, d) * smoothstep(0.02, 0.2, d);
      gl_FragColor = vec4(mix(vec3(1.0, 0.62, 0.30), mix(c1 * 1.5, c2, n * 0.5) + 0.08, smoothstep(0.1, 0.55, d)), k * 0.62 * v); }`,
  }));
  bruma.position.y = -0.4;
  bruma.renderOrder = -2.3;
  escena.add(bruma);

  // --- al volar de un sitio a otro, las estrellas se estiran ---
  const pv = [], iv = [];
  for (let i = 0; i < 150; i++) { for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, 1]]) pv.push(x, y, i); iv.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4)); }
  const gv = new BufferGeometry(), uVel = { t, v: { value: 0 }, tan: { value: tan } };
  gv.setAttribute("position", new Float32BufferAttribute(pv, 3));
  gv.setIndex(iv);
  const velocidad = new Mesh(gv, material({
    uniforms: uVel, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    vertexShader: `uniform float t, v, tan; varying vec3 c; varying vec2 vP; float h(float n) { return fract(sin(n) * 43758.5453); } void main() {
      float i = position.z, a = h(i * 1.7) * 6.2832, r = 0.25 + fract(h(i * 5.3) + t * (0.5 + h(i * 2.9))) * 2.2; vec2 u = vec2(cos(a), sin(a));
      vec2 p = u * (r + position.x * v * 0.75 * r) + vec2(-u.y, u.x) * position.y * 0.0035 * r; float d = 88.0 * tan;
      vP = position.xy; c = mix(vec3(0.65, 0.8, 1.0), vec3(1.0, 0.85, 0.55), h(i * 9.1)) * v * smoothstep(0.25, 0.7, r);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p * d, -88.0, 1.0); }`,
    fragmentShader: "varying vec3 c; varying vec2 vP; void main() { gl_FragColor = vec4(c, vP.x * (1.0 - vP.y * vP.y)); }",
  }));
  velocidad.renderOrder = -2.1;
  velocidad.frustumCulled = false;
  lejos.add(velocidad);
  // su corazón: un resplandor de oro
  const corazon = new BufferGeometry();
  corazon.setAttribute("position", new Float32BufferAttribute([0, 0, 0], 3));
  const nucleo = new Points(corazon, material({
    uniforms: { px, tam: uNucleo, c1 }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: "uniform float px, tam; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = px * tam; }",
    fragmentShader: "uniform vec3 c1; void main() { float d = 1.0 - min(length((gl_PointCoord - 0.5) * vec2(2.0, 2.6)), 1.0); gl_FragColor = vec4(mix(c1 + 0.2, vec3(1.0, 0.86, 0.6), d), d * d * 0.5); }",
  }));
  nucleo.renderOrder = -3;
  nucleo.frustumCulled = false;
  galaxia.add(nucleo);
  galaxia.rotation.set(0.85, 0, 0.42);
  galaxia.renderOrder = -3;
  galaxia.frustumCulled = false;
  lejos.add(galaxia);

  // --- lo que flota en cada mundo ---
  const pf = [], df = [];
  for (let i = 0; i < 130; i++) { pf.push(azar(i, 5) * 2 - 1, azar(i, 6) * 2 - 1, azar(i, 7)); df.push(azar(i, 8), azar(i, 9)); }
  const gf = new BufferGeometry();
  gf.setAttribute("position", new Float32BufferAttribute(pf, 3));
  gf.setAttribute("dato", new Float32BufferAttribute(df, 2));
  const uFlo = { t, px, tipo: { value: 0 }, v: { value: 1 }, amp: { value: new Vector4(1, 1, 1, 1) } };
  const flota = new Points(gf, material({
    uniforms: uFlo, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `attribute vec2 dato; uniform float t, px, tipo; uniform vec4 amp; varying float vG, vR, vL; void main() {
      float z = position.z, sube = tipo == 2.0 ? 1.0 : tipo == 0.0 ? 0.15 : -0.8, h = 1.25;
      float y = mod(position.y + h + t * sube * (0.014 + 0.02 * dato.x) * (1.5 - z), 2.0 * h) - h;
      float x = position.x * 1.15 + 0.05 * sin(t * (0.25 + 0.3 * dato.y) + dato.x * 30.0) * (tipo == 2.0 ? 0.5 : 1.0);
      float d = mix(34.0, 85.0, z), k = d * amp.z; vec4 m = modelViewMatrix * vec4(x * k * amp.x, y * k, -d, 1.0);
      gl_Position = projectionMatrix * m;
      gl_PointSize = px * amp.w * (tipo == 2.0 ? 1.0 : tipo == 0.0 ? 0.16 : tipo == 3.0 ? 0.24 : 0.42) * (0.6 + 0.7 * dato.y) * (34.0 / d);
      vG = dato.x * 6.28 + t * (dato.y - 0.5) * 1.6; vR = dato.y; vL = 0.62 + 0.38 * sin(t * (1.2 + dato.x * 2.0) + dato.y * 40.0); }`,
    fragmentShader: /* glsl */ `precision highp float; uniform float tipo, v; varying float vG, vR, vL; void main() {
      vec2 p = (gl_PointCoord - 0.5) * 2.0; p.y = -p.y; vec4 c = vec4(0.0); float r = length(p);
      vec2 q = mat2(cos(vG), sin(vG), -sin(vG), cos(vG)) * p; q.x /= 0.35 + 0.6 * abs(cos(vG * 1.7));
      if (tipo == 1.0) { float d = length(vec2(q.x * (1.55 + q.y * 0.55), q.y)); c = vec4(mix(vec3(1.0, 0.62, 0.76), vec3(1.0, 0.93, 0.95), smoothstep(-0.8, 0.8, q.y)), smoothstep(0.95, 0.80, d) * 0.92); }
      else if (tipo == 2.0) { // farol del cielo: papel encendido por dentro, con la llama abajo
        float an = mix(0.30, 0.44, smoothstep(-0.55, 0.35, p.y)), cu = smoothstep(an, an - 0.05, abs(p.x)) * smoothstep(-0.58, -0.53, p.y) * smoothstep(0.62, 0.55, p.y + p.x * p.x * 0.7);
        vec3 k = mix(vec3(1.0, 0.86, 0.42), vec3(0.93, 0.30, 0.08), smoothstep(-0.55, 0.6, p.y)) + 0.35 * smoothstep(0.45, 0.0, length(p + vec2(0.0, 0.42)));
        k *= 1.0 - 0.22 * smoothstep(0.03, 0.0, abs(abs(p.x) - an * 0.52));
        float halo = pow(max(1.0 - r, 0.0), 2.0) * 0.55 * vL; c = mix(vec4(1.0, 0.55, 0.18, halo), vec4(k, 0.96), cu); }
      else if (tipo == 3.0) { float an = atan(p.y, p.x) + vG * 0.3, e = pow(abs(cos(an * 3.0)), 14.0); c = vec4(0.93, 0.98, 1.0, max(smoothstep(0.35, 0.0, r), e * smoothstep(0.95, 0.5, r) * step(0.55, vR)) * 0.95); }
      else if (tipo == 4.0) { float d = max(abs(q.x) * 0.9 + abs(q.y) * 0.5, abs(q.y)); c = vec4(mix(vec3(0.85, 0.45, 0.10), vec3(1.0, 0.90, 0.52), 0.5 + 0.5 * sin(vG * 3.0)), smoothstep(0.75, 0.62, d) * 0.95); }
      else c = vec4(1.0, 0.86, 0.60, smoothstep(1.0, 0.0, r) * vL);
      gl_FragColor = vec4(c.rgb, c.a * v); }`,
  }));
  flota.renderOrder = -2.5;
  flota.frustumCulled = false;
  lejos.add(flota);

  // --- estrellas fugaces: tres trazos que salen de vez en cuando ---
  const gc = new BufferGeometry(), pc = [], uc = [], ic = [];
  for (let i = 0; i < 3; i++) { for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, 1]]) (pc.push(x, y, i), uc.push(x, y)); ic.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4)); }
  gc.setAttribute("position", new Float32BufferAttribute(pc, 3));
  gc.setIndex(ic);
  const cometas = new Mesh(gc, material({
    uniforms: { t, amp: uFlo.amp }, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    vertexShader: /* glsl */ `uniform float t; uniform vec4 amp; varying vec2 vP; varying float vA; float h(float n) { return fract(sin(n) * 43758.5453); } void main() {
      float i = position.z, ciclo = 5.0 + i * 2.7, q = (t + 2.0 + i * 5.3) / ciclo, n = floor(q), f = fract(q) * ciclo / 1.5;
      vec2 a = vec2(h(n * 3.1 + i) * 2.0 - 0.6, 0.35 + 0.75 * h(n * 7.7 + i)), dir = normalize(vec2(-1.0, -0.32 - 0.3 * h(n + i * 2.0)));
      vec2 p = a + dir * (f * 1.1 - position.x * 0.42) + vec2(-dir.y, dir.x) * position.y * 0.010;
      vP = position.xy; vA = f < 1.0 ? sin(f * 3.1416) : 0.0; float d = 95.0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x * d * amp.z * amp.x, p.y * d * amp.z, -d, 1.0); }`,
    fragmentShader: "varying vec2 vP; varying float vA; void main() { float k = pow(1.0 - vP.x, 2.5) * (1.0 - vP.y * vP.y); gl_FragColor = vec4(mix(vec3(0.6, 0.8, 1.0), vec3(1.0, 0.95, 0.8), 1.0 - vP.x), k * vA); }",
  }));
  cometas.renderOrder = -2.8;
  cometas.frustumCulled = false;
  lejos.add(cometas);

  let lonAntes = null, lonSuma = 0, listo = false;
  const ahora = { c: MUNDOS.sistema.c.map((x) => x.clone()), aurora: 0 };
  return {
    // W, H: tamaño en px · ancho: parte libre a la izquierda de la ficha · k: 0 en un planeta, 1 en el sistema
    paso(camara, { lon, lat, k, lv, W, H, ancho, dt, quieto, borde, prisa }) {
      const m = k > 0.5 ? MUNDOS.sistema : MUNDOS[lv], f = quieto || !listo ? 1 : 1 - Math.exp(-dt * 1.7);
      listo = true;
      ahora.c.forEach((x, i) => x.lerp(m.c[i], f));
      ahora.aurora += (m.aurora - ahora.aurora) * f;
      [c0, c1, c2].forEach((u, i) => u.value.copy(ahora.c[i]));
      uNeb.aurora.value = ahora.aurora;
      uNeb.alto.value = H * px.value;
      uNeb.borde.value = borde ? 1 : 0;
      // lo que flota se apaga, cambia y se vuelve a encender
      if (uFlo.tipo.value !== m.flota) { uFlo.v.value -= quieto ? 1 : dt * 1.6; if (uFlo.v.value <= 0) { uFlo.v.value = 0; uFlo.tipo.value = m.flota; } }
      else if (uFlo.v.value < 1) uFlo.v.value = Math.min(1, uFlo.v.value + (quieto ? 1 : dt * 0.9));
      if (lonAntes !== null) lonSuma += ((((lon - lonAntes + 180) % 360) + 360) % 360) - 180;
      lonAntes = lon;
      lejos.position.copy(camara.position);
      lejos.quaternion.copy(camara.quaternion);
      lejos.rotateY(0.30 * Math.sin(lonSuma * 0.022)).rotateX(-0.0022 * (lat - 22 * k));
      const libre = ancho / H; // proporción de la zona libre: la escena está centrada en ella
      uFlo.amp.value.set(Math.max(W / H, libre * 1.2), 1, tan, Math.min(64, Math.max(26, H * 0.062)));
      disco.visible = bruma.visible = k > 0.03;
      uVel.v.value += (prisa - uVel.v.value) * Math.min(1, dt * 8);
      velocidad.visible = uVel.v.value > 0.02;
      uDis.v.value = k;
      galaxia.visible = k < 0.97;
      uGal.v.value = 0.55 * (1 - k);
      const d = 100;
      const g = Math.min(0.62, 0.24 + libre * 0.34);
      galaxia.position.set(-d * tan * libre * 0.70, d * tan * 0.58, -d);
      uGal.r.value = d * tan * g;
      uNucleo.value = Math.min(220, H * g * 0.42);
    },
  };
}
