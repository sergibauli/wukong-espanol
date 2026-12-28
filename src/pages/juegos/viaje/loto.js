// v40 · Viaje del Rey Mono · la meta: un loto gigante en 3D que flota sobre la cima. Se va abriendo según sube la partida y, en la
// victoria, florece del todo y entrega el pergamino sagrado (真经). Detrás, un halo de oro; alrededor, polen de luz en espiral.
import { arte } from "./arte.js";
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Points, Quaternion, ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, Euler } from "three";
import { CIMA, TAU } from "./montanaForma.js";

const lienzo = (n, dibuja, h = n) => { const c = document.createElement("canvas"); c.width = n; c.height = h; dibuja(c.getContext("2d"), n, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
/** Mandala de oro. `loto`: la capa de pétalos; sin él, la de rayos y cuentas. */
const mandala = (loto) => lienzo(1024, (x, n) => {
  x.translate(n / 2, n / 2); x.strokeStyle = x.fillStyle = "#ffd98a"; x.shadowColor = "#ff9c2e"; x.shadowBlur = 16;
  const aro = (r, g) => { x.lineWidth = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); };
  const petalo = (r0, r1, a) => { x.beginPath(); x.moveTo(r0, 0); x.bezierCurveTo(r0 + (r1 - r0) * 0.25, -a, r1 - (r1 - r0) * 0.3, -a, r1, 0); x.bezierCurveTo(r1 - (r1 - r0) * 0.3, a, r0 + (r1 - r0) * 0.25, a, r0, 0); x.stroke(); };
  if (loto) {
    aro(300, 4); aro(424, 6); x.lineWidth = 4;
    for (let i = 0; i < 16; i++) { x.save(); x.rotate((i / 16) * TAU); petalo(300, 424, 52); x.globalAlpha = 0.55; petalo(316, 396, 26); x.restore(); }
  } else {
    aro(446, 3); aro(476, 7);
    for (let i = 0; i < 72; i++) { x.save(); x.rotate((i / 72) * TAU); x.beginPath(); x.arc(461, 0, i % 3 ? 3.5 : 7, 0, TAU); x.fill(); x.restore(); }
    for (let i = 0; i < 48; i++) { x.save(); x.rotate((i / 48) * TAU); x.globalAlpha = i % 2 ? 0.25 : 0.55; x.beginPath(); x.moveTo(120, -1); x.lineTo(286, i % 2 ? -2 : -5); x.lineTo(286, i % 2 ? 2 : 5); x.lineTo(120, 1); x.fill(); x.restore(); }
  }
});
const haz = () => lienzo(256, (x, n) => { const g = x.createLinearGradient(0, 0, n, 0); for (let i = 0; i <= 14; i++) g.addColorStop(i / 14, `rgba(255,232,170,${Math.sin((Math.PI * i) / 14) ** 3})`); x.fillStyle = g; x.fillRect(0, 0, n, n); x.globalCompositeOperation = "destination-in"; const v = x.createLinearGradient(0, 0, 0, n); v.addColorStop(0, "transparent"); v.addColorStop(0.75, "rgba(0,0,0,.8)"); v.addColorStop(1, "#000"); x.fillStyle = v; x.fillRect(0, 0, n, n); });


// --- pétalos ---
// Anillos de dentro afuera: cuántos, largo, ancho, radio de la base, ángulo cerrado y abierto
const ANILLOS = [[7, 1.02, 0.36, 0.1, -0.06, 0.34], [9, 1.24, 0.43, 0.17, 0.02, 0.74], [11, 1.36, 0.47, 0.24, 0.12, 1.12], [11, 1.2, 0.46, 0.28, 0.3, 1.5]];
/** Un pétalo de base en el origen, que crece hacia arriba y se comba hacia fuera (+z). */
function petalo(largo, ancho) {
  const g = new PlaneGeometry(2, 1, 14, 22).translate(0, 0.5, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i), w = ancho * Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.94) ** 0.82) ** 0.78 * (1 - v ** 9 * 0.4);
    p.setXYZ(i, u * w, v * largo, (1 - u * u) * 0.24 * Math.sin(Math.PI * (0.1 + v * 0.85)) - 0.2 * v * v + 0.16 * v ** 6);
  }
  g.computeVertexNormals(); return g;
}
/** Seda del pétalo: corazón dorado, rosa hacia la punta, nervios finos y canto de oro. */
const seda = (brilla) => lienzo(256, (x, w, h) => {
  const g = x.createLinearGradient(0, h, 0, 0);
  for (const [a, c] of brilla ? [[0, "#ffcf70"], [0.25, "#ff9a6a"], [0.6, "#b8587a"], [1, "#7d2f5a"]] : [[0, "#ffe9b0"], [0.2, "#fff1e2"], [0.55, "#ffd3de"], [0.85, "#ff94b4"], [1, "#ee5f8f"]]) g.addColorStop(a, c);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = -11; i <= 11; i++) { x.strokeStyle = brilla ? "rgba(255,214,150,.22)" : `rgba(214,70,120,${0.1 + 0.05 * (i % 2)})`; x.lineWidth = 1.4; x.beginPath(); x.moveTo(w / 2 + i * 5, h); x.bezierCurveTo(w / 2 + i * 13, h * 0.6, w / 2 + i * 12, h * 0.3, w / 2 + i * 4, 0); x.stroke(); }
  for (const s of [0, 1]) { const o = x.createLinearGradient(s ? w : 0, 0, s ? w - 13 : 13, 0); o.addColorStop(0, "rgba(255,205,96,1)"); o.addColorStop(0.55, "rgba(255,205,96,.9)"); o.addColorStop(1, "rgba(255,205,96,0)"); x.fillStyle = o; x.fillRect(0, 0, w, h); }
}, 512);

const _m = new Matrix4(), _q = new Quaternion(), _q2 = new Quaternion(), _v = new Vector3(), _u = new Vector3(1, 1, 1), _y = new Vector3(0, 1, 0), _e = new Euler();
export class Loto {
  constructor(m) {
    this.m = m; const g = this.g = new Group(), flor = this.flor = new Group(), cara = this.cara = new Group(); g.position.y = CIMA.y; this.abre = 0.1; this.k = -1; this.gana = 0;
    this.seda = seda(); this.brillo = seda(true);
    const mat = this.mat = new MeshPhysicalMaterial({ map: this.seda, emissive: "#fff", emissiveMap: this.brillo, emissiveIntensity: 0.25, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, side: DoubleSide, envMapIntensity: 0.75, fog: false });
    this.anillos = ANILLOS.map(([n, l, a], k) => { const o = new InstancedMesh(petalo(l, a), mat, n); o.castShadow = k > 1; o.frustumCulled = false; flor.add(o); return o; });
    // Corazón: semillero de oro con estambres
    const oro = this.oro = new MeshStandardMaterial({ color: "#f6c453", metalness: 0.75, roughness: 0.28, emissive: "#ff9a1e", emissiveIntensity: 0.5, fog: false });
    const pie = new Mesh(new CylinderGeometry(0.27, 0.12, 0.3, 32), oro); pie.position.y = 0.2; const est = this.est = new InstancedMesh(new SphereGeometry(0.026, 8, 6), oro, 48);
    for (let i = 0; i < 48; i++) { const a = i * 2.39996, r = i < 19 ? Math.sqrt(i / 19) * 0.22 : 0.3 + (i % 3) * 0.025; est.setMatrixAt(i, _m.makeTranslation(Math.cos(a) * r, i < 19 ? 0.36 : 0.44 + (i % 4) * 0.035, Math.sin(a) * r)); }
    flor.add(pie, est); flor.scale.setScalar(1.3);
    // Pergamino sagrado, enrollado dentro hasta la victoria
    const p = this.rollo = new Group(), papel = lienzo(512, (x, w, h) => { const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "#fff6d8"); f.addColorStop(1, "#f7dc9c"); x.fillStyle = f; x.fillRect(0, 0, w, h); x.strokeStyle = "#d59a2e"; x.lineWidth = 7; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = "#b4142c"; x.font = "700 200px STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("真", w / 2, h * 0.3); x.fillText("经", w / 2, h * 0.71); }, 640);
    this.hoja = new Mesh(new PlaneGeometry(0.72, 0.9), new MeshBasicMaterial({ map: papel, side: DoubleSide, toneMapped: false, fog: false }));
    this.varas = [1, -1].map((s) => { const v = new Group(), a = new Mesh(new CylinderGeometry(0.055, 0.055, 0.84, 20), oro); a.rotation.z = Math.PI / 2; v.add(a); for (const x of [-0.45, 0.45]) { const b = new Mesh(new SphereGeometry(0.08, 16, 12), oro); b.position.x = x; v.add(b); } v.userData.s = s; p.add(v); return v; }); p.add(this.hoja);
    const lam = (mapa, z, r, color = "#ffc75e") => { const o = new Mesh(new PlaneGeometry(r, r), new MeshBasicMaterial({ map: mapa, color, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false, side: DoubleSide })); o.position.set(0, 0, z); cara.add(o); return o; };
    this.rayos = lam(mandala(false), -0.7, 5.4); this.aro = lam(mandala(true), -0.66, 5.4); this.nucleo = lam(m.tHalo, 0.1, 2.6, "#ffb45a");
    this.haz = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), new MeshBasicMaterial({ map: haz(), color: "#ffd58a", transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false, side: DoubleSide })); this.haz.position.z = -0.4; this.haz.scale.set(1.5, 12, 1); cara.add(this.haz);
    this.suelo = new Mesh(new PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: m.tHalo, color: "#ff9fb0", transparent: true, opacity: 0.4, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false })); this.suelo.position.y = 0.03;
    // El palacio celestial (dibujo del dueño de la app) vive dentro del loto: los pétalos lo rodean por delante y por detrás, y se descubre al abrirse
    const tp = new TextureLoader().load(arte(`${m.base}juegos/viaje/palacio.webp`), () => m.mesa.pedir()); tp.colorSpace = SRGBColorSpace; tp.anisotropy = 8;
    const pal = this.palacio = new Mesh(new PlaneGeometry(1, 0.735).translate(0, 0.3675, 0), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { f: { value: tp }, t: { value: 0 }, n: { value: 0 } },
      vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 v; uniform sampler2D f; uniform float t, n; void main(){ vec4 c = texture2D(f, v); if (c.a < .02) discard;
        float vent = smoothstep(.82, .98, c.r) * smoothstep(.45, .75, c.g) * smoothstep(.75, .35, c.b), pasa = exp(-pow((v.x + v.y * .35 - fract(t * .11) * 2.4 + .5) * 9., 2.)); // ventanas encendidas y un brillo que cruza los tejados
        vec3 col = c.rgb * (.94 - n * .16) + vec3(1., .62, .22) * vent * (.1 + n * .45) * (.85 + .15 * sin(t * 2.3 + v.x * 30.)) + vec3(1., .86, .55) * pasa * .3 * c.r;
        gl_FragColor = vec4(col, c.a); #include <colorspace_fragment>
      }`.replace("; #include", ";\n#include") })); pal.renderOrder = 1; cara.add(pal);
    // Polen de luz: sube en espiral
    const n = m.movil ? 70 : 150, geo = new BufferGeometry(), az = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) az[i] = Math.random(); geo.setAttribute("position", new BufferAttribute(az, 3));
    this.polen = new Points(geo, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 }, px: { value: 1 } },
      vertexShader: "uniform float t, k, px; varying float o; void main(){ float s = fract(position.x + t * (.05 + .05 * position.z)), a = position.y * 6.283 + s * 5. + t * .2, r = mix(1.5, .5 + position.z * 1.6, s) * (1. + k * .5); vec4 q = modelViewMatrix * vec4(cos(a) * r, s * (3.6 + k * 2.), sin(a) * r, 1.); o = sin(3.1416 * s) * (.6 + .4 * sin(t * 5. + position.y * 40.)); gl_Position = projectionMatrix * q; gl_PointSize = px * (.05 + .06 * position.z) * (1. + k) / -q.z; }",
      fragmentShader: "varying float o; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., .8, .45, 1.) * smoothstep(.5, 0., d) * o; }" })); this.polen.frustumCulled = false;
    g.add(flor, cara, p, this.suelo, this.polen); m.mesa.mundo.add(g); this.abrirPetalos(this.abre);
  }
  abrirPetalos(k) {
    if (Math.abs(k - this.k) < 0.002) return; this.k = k;
    ANILLOS.forEach(([n, , , r, a, b], j) => { const o = this.anillos[j], ang = a + (b - a) * Math.min(1, Math.max(0, k * 1.35 - (3 - j) * 0.1)); for (let i = 0; i < n; i++) { const f = ((i + (j % 2) * 0.5) / n) * TAU; _q.setFromAxisAngle(_y, f).multiply(_q2.setFromEuler(_e.set(ang + (i % 3) * 0.035, 0, 0))); o.setMatrixAt(i, _m.compose(_v.set(Math.sin(f) * r, 0.06 - j * 0.03, Math.cos(f) * r), _q, _u)); } o.instanceMatrix.needsUpdate = true; });
  }
  /** Florece para recibir a quien llega. */
  abrir(si = true) { this.meta = si ? 1 : 0; if (this.m.quieto) this.gana = this.meta; }
  mover(fi, t, dt, hora) {
    this.gana += ((this.meta || 0) - this.gana) * Math.min(1, dt * 1.5);
    const e = this.gana, n = Math.min(1, hora * 1.5), quiere = Math.max(0.5 + 0.28 * (this.m.altura || 0), e); this.abre += (quiere - this.abre) * (this.m.quieto ? 1 : Math.min(1, dt * 1.6)); this.abrirPetalos(this.abre);
    const y = 1.05 + Math.sin(t * 0.8) * 0.07 + e * 1.55, // al florecer se eleva: el personaje queda debajo, a la vista
       late = 0.92 + 0.08 * Math.sin(t * 1.4), centro = y + 0.75;
    this.flor.position.y = y; this.flor.rotation.y = t * 0.16; this.flor.scale.setScalar(1.3 * (1 + e * 0.12)); this.cara.rotation.y = fi + Math.PI / 2;
    this.mat.emissiveIntensity = 0.16 + n * 0.42 + e * 0.18; this.oro.emissiveIntensity = 0.45 + n * 0.5;
    this.rayos.position.y = this.aro.position.y = centro + 0.15; this.rayos.rotation.z = t * 0.05; this.aro.rotation.z = -t * 0.035; const s = 1 + e * 0.3; this.rayos.scale.setScalar(s); this.aro.scale.setScalar(s);
    const cerca = Math.max(e, 0.16 + 0.84 * Math.max(0, Math.min(1, ((this.m.altura || 0) - 0.72) / 0.2))); // el halo se enciende al llegar arriba
    this.aro.material.opacity = (0.08 + n * 0.1 + e * 0.1) * late * cerca; this.rayos.material.opacity = (0.03 + n * 0.05 + e * 0.14) * cerca;
    this.nucleo.position.y = centro - 0.1; this.nucleo.material.opacity = (0.12 + n * 0.22 + this.abre * 0.14) * late; this.haz.position.y = centro - 0.3; this.haz.material.opacity = (0.06 + n * 0.14 + e * 0.2) * late; this.haz.scale.x = 1.5 + e * 1.3;
    const asoma = Math.max(0, Math.min(1, (this.abre - 0.1) / 0.3)), pl = this.palacio, g = (2.3 + e * 0.35) * (0.6 + 0.4 * asoma); pl.position.y = y + 0.42 - (1 - asoma) * 0.5; pl.scale.setScalar(g); pl.material.uniforms.t.value = t; pl.material.uniforms.n.value = n;
    this.suelo.material.opacity = 0.2 + n * 0.35 + e * 0.2;
    const r = this.rollo, sale = Math.max(0, Math.min(1, e * 1.5 - 0.35)), lee = Math.max(0, Math.min(1, e * 2.6 - 1.4)); r.visible = sale > 0.01; r.position.y = y + 1 + sale * 2.25; r.rotation.y = fi + Math.PI / 2 + (1 - lee) * 6 * sale + Math.sin(t * 0.9) * 0.16; r.scale.setScalar(1.25 * sale + 0.001);
    this.hoja.scale.y = 0.04 + lee * 0.96; for (const v of this.varas) v.position.y = v.userData.s * (0.06 + lee * 0.42);
    const u = this.polen.material.uniforms; u.t.value = t; u.k.value = e; u.px.value = this.m.mesa.renderer.domElement.height * 1.5;
  }
  soltar() { this.g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); if (o.material && o.material.map !== this.m.tHalo) o.material.map?.dispose(); o.material?.uniforms?.f?.value?.dispose(); o.material?.dispose(); }); this.brillo.dispose(); this.g.removeFromParent(); }
}
