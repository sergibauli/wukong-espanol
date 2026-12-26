// v39 · Viaje del Rey Mono · el Templo del Oeste: la ilustración cobra vida (luz dentro, brillo que recorre los tejados de oro),
// con un gran halo de loto girando detrás. En la victoria se abre: la luz sale por la puerta y sube al cielo.
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SRGBColorSpace, TextureLoader } from "three";
import { CIMA, TAU } from "./montanaForma.js";

const ALTO = 3.7, ANCHO = (ALTO * 1044) / 960;
const lienzo = (n, dibuja) => { const c = document.createElement("canvas"); c.width = c.height = n; dibuja(c.getContext("2d"), n); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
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

const FRAG = `
varying vec2 v; uniform sampler2D f; uniform float t, abre, noche; uniform vec3 aire; uniform float bruma;
void main() {
  vec4 c = texture2D(f, v); vec3 k = c.rgb; float a = c.a;
  // Tejados: una luz que los recorre de lado a lado
  float oro = smoothstep(.35, .8, k.r) * smoothstep(.12, .5, k.g) * (1. - smoothstep(.25, .6, k.b)) * step(.36, v.y), pasa = fract(t * .11) * 2.6 - .5, b = v.x + v.y * .45 - pasa;
  k *= .90 + .10 * smoothstep(.0, .5, v.y); k += vec3(1., .74, .32) * oro * (exp(-b * b * 90.) * .9 + abre * .25);
  // Dentro: luz cálida entre las columnas y claridad en la puerta
  float hueco = step(.145, v.x) * step(v.x, .865) * step(.135, v.y) * step(v.y, .41) * (1. - smoothstep(.2, .6, a));
  if (hueco > 0.) {
    vec2 q = vec2((v.x - .507) * 1.08, v.y - .24); float puerta = smoothstep(.10, .06, abs(q.x)), vela = .92 + .05 * sin(t * 5.1) + .03 * sin(t * 11.7);
    float reja = 1. - .28 * step(.86, fract(v.x * 46.)) - .2 * step(.9, fract(v.y * 60.)); reja = mix(reja, 1., puerta);
    vec3 den = mix(vec3(.62, .10, .015), vec3(1., .52, .12), exp(-dot(q, q) * 14.)) * reja; den = mix(den, vec3(1., .86, .52), puerta * (.55 + .45 * abre) * exp(-q.y * q.y * 30.)); den *= vela * (.75 + .35 * noche + abre * .6);
    k = mix(k, den, hueco); a = max(a, hueco);
  }
  if (a < .34) discard;
  gl_FragColor = vec4(mix(k, aire, bruma), smoothstep(.3, .62, a));
  #include <colorspace_fragment>
}`;

export class Templo {
  constructor(m, base, alCargar) {
    this.m = m; const g = this.g = new Group(); g.position.y = CIMA.y - 0.04; this.abre = 0;
    const mapa = new TextureLoader().load(`${base}juegos/viaje/templo.webp`, () => { this.casa.visible = true; alCargar?.(); }); mapa.colorSpace = SRGBColorSpace; mapa.anisotropy = 8;
    this.u = { f: { value: mapa }, t: { value: 0 }, abre: { value: 0 }, noche: { value: 0 }, aire: { value: new Color("#fff") }, bruma: { value: 0 } };
    this.casa = new Mesh(new PlaneGeometry(ANCHO, ALTO).translate(0, ALTO / 2, 0), new ShaderMaterial({ uniforms: this.u, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: FRAG, side: DoubleSide, alphaToCoverage: true })); this.casa.position.z = 0.3; this.casa.visible = false;
    const aro = (loto, z, r) => { const o = new Mesh(new PlaneGeometry(r, r), new MeshBasicMaterial({ map: mandala(loto), color: "#ffc75e", transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false, side: DoubleSide })); o.position.set(0, 2.15, z); g.add(o); return o; };
    this.rayos = aro(false, -0.5, 5.9); this.loto = aro(true, -0.46, 5.9);
    this.haz = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), new MeshBasicMaterial({ map: haz(), transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false, fog: false, side: DoubleSide })); this.haz.position.set(0, 1.6, -0.3); this.haz.scale.set(2.4, 12, 1);
    g.add(this.haz, this.casa); m.mesa.mundo.add(g);
  }
  /** Se abre para recibir a quien llega (0–1). */
  abrir(si = true) { this.meta = si ? 1 : 0; if (this.m.quieto) this.abre = this.meta; }
  mover(fi, t, dt, hora) {
    const u = this.u, e = this.abre = this.abre + ((this.meta || 0) - this.abre) * Math.min(1, dt * 1.6), n = Math.min(1, hora * 1.5), late = 0.92 + 0.08 * Math.sin(t * 1.4);
    this.g.rotation.y = fi + Math.PI / 2; u.t.value = t; u.abre.value = e; u.noche.value = n;
    this.rayos.rotation.z = t * 0.05; this.loto.rotation.z = -t * 0.035; const s = 1 + e * 0.28; this.rayos.scale.setScalar(s); this.loto.scale.setScalar(s);
    this.loto.material.opacity = (0.34 + n * 0.42 + e * 0.24) * late; this.rayos.material.opacity = 0.26 + n * 0.36 + e * 0.3; this.haz.material.opacity = (n * 0.1 + e * 0.62) * late; this.haz.scale.x = 2.4 + e * 0.8;
  }
  soltar() { this.g.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); this.u.f.value.dispose(); this.g.removeFromParent(); }
}
