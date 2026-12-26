// v44 · Viaje del Rey Mono · los objetos de las casillas especiales: ilustraciones del dueño de la app con volumen de verdad. El atlas
// (objetos.webp, 4 × 4) da el color y objetos-volumen.webp, la profundidad de cada punto (0,5 celda = blanco): con las dos se levanta una
// figura con cara y espalda que flota sobre su losa y gira despacio a un lado y a otro, siempre hacia quien mira. Cuando llega un personaje se aparta hacia la pared.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, ShaderMaterial, TextureLoader, Vector3 } from "three";
// Celda del atlas y lado del dibujo en el mundo
const DIBUJO = { cofre: [0, 0.86], abierto: [1, 1.05], reto: [2, 0.84], espejo: [3, 0.84], pagoda: [4, 0.98], melocoton: [5, 0.76], pozo: [6, 0.86], linterna: [7, 0.88], hechizo: [8, 0.8], puente: [9, 0.98], viento: [10, 0.86], laberinto: [11, 0.9], nube: [12, 0.98] };
const VERT = /* glsl */ `
attribute vec3 aP; attribute vec4 aE; // sitio · celda, lado, fase, aparición
uniform sampler2D volumen; uniform float reloj, mira, quieto; varying vec2 vU, vL; varying vec3 vN, vV; varying float vCara;
void main(){
  vec2 c = vec2(mod(aE.x, 4.), floor(aE.x / 4.)), l = uv; vL = l; vCara = position.z; vU = vec2((c.x + l.x) / 4., 1. - (c.y + 1. - l.y) / 4.);
  float d = texture2D(volumen, vU).r * .5, g = sin(reloj * .62 + aE.z) * .62; // gira a un lado y a otro: de perfil se vería que el dibujo solo tiene una cara
  g = mix(g, 0., quieto) + mira; vec3 q = vec3(l - .5, d * position.z) * aE.y * aE.w; float s = sin(g), k = cos(g);
  float sube = .20 + aE.y * .5 + (1. - quieto) * .05 * sin(reloj * 1.4 + aE.z * 2.);
  vec3 p = aP + vec3(q.x * k + q.z * s, q.y + sube, -q.x * s + q.z * k);
  vN = vec3(k, 0., -s); vec4 mv = modelViewMatrix * vec4(p, 1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform sampler2D mapa, volumen; uniform vec3 tinte, borde; uniform float reloj; varying vec2 vU, vL; varying vec3 vN, vV; varying float vCara;
void main(){
  vec4 c = texture2D(mapa, vU); if (c.a < .5) discard;
  vec2 e = vec2(1. / 512., 0.); float dx = texture2D(volumen, vU + e.xy).r - texture2D(volumen, vU - e.xy).r, dy = texture2D(volumen, vU + e.yx).r - texture2D(volumen, vU - e.yx).r;
  vec3 ex = vN, ez = vec3(-ex.z, 0., ex.x), n = normalize(-ex * dx * 32. - vec3(0., 1., 0.) * dy * 32. + ez * vCara); // pendiente del volumen, en el mundo
  vec3 nv = normalize(mat3(viewMatrix) * n), v = normalize(vV), L = normalize(vec3(-.55, .75, .6)), H = normalize(L + v);
  float dif = max(0., dot(nv, L)), roce = pow(1. - max(0., dot(nv, v)), 3.), metal = smoothstep(.10, .34, c.g - c.b) * smoothstep(.30, .6, c.g), claro = smoothstep(.55, .9, min(c.r, min(c.g, c.b)));
  vec3 o = c.rgb * tinte * (.62 + .52 * dif * (1. - claro * .55) + .10 * nv.y); o += c.rgb * metal * pow(max(0., dot(nv, H)), 26.) * 1.3 + pow(max(0., dot(nv, H)), 60.) * .20 * (1. - claro); o += borde * roce * .30 * (1. - claro * .7);
  gl_FragColor = vec4(o, 1.);
}`;

/** `puestos`: [{ s, tipo, p (centro de la losa), a (sitio junto a la pared), e (escala) }]. */
export class Objetos {
  constructor(mundo, puestos, { base, alCargar, movil }) {
    this.puestos = puestos.filter((o) => DIBUJO[o.tipo]); const n = this.puestos.length, X = movil ? 18 : 26, Y = movil ? 22 : 32, pos = [], uv = [], idx = [];
    for (const z of [1, -1]) { const o = pos.length / 3; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) { pos.push(0, 0, z); uv.push(i / X, j / Y); } for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = o + j * (X + 1) + i, b = a + X + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.instanceCount = n;
    g.setAttribute("aP", this.aP = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage)); g.setAttribute("aE", this.aE = new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage));
    const carga = (f, mip) => { const t = new TextureLoader().load(`${base}juegos/viaje/${f}.webp`, alCargar); t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.generateMipmaps = !!mip; if (mip) t.anisotropy = movil ? 2 : 6; return t; };
    this.u = { mapa: { value: carga("objetos", true) }, volumen: { value: carga("objetos-volumen") }, reloj: { value: 0 }, mira: { value: 0 }, quieto: { value: 0 }, tinte: { value: new Color(1, 1, 1) }, borde: { value: new Color("#dcecff") } };
    this.o = new Mesh(g, new ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, toneMapped: false })); this.o.frustumCulled = false; mundo.add(this.o);
    // Sombra en la losa, más pequeña cuanto más se aparta
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), d = x.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, "rgba(24,10,20,.7)"); d.addColorStop(0.5, "rgba(24,10,20,.34)"); d.addColorStop(1, "rgba(24,10,20,0)"); x.fillStyle = d; x.fillRect(0, 0, 64, 64);
    const sg = new BufferGeometry(), su = new Float32Array(n * 8), si = []; this.sp = new BufferAttribute(new Float32Array(n * 12), 3); this.puestos.forEach((_, i) => { su.set([0, 0, 1, 0, 0, 1, 1, 1], i * 8); si.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); });
    sg.setAttribute("position", this.sp); sg.setAttribute("uv", new BufferAttribute(su, 2)); sg.setIndex(si);
    this.sombra = new Mesh(sg, new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.sombra.frustumCulled = false; mundo.add(this.sombra);
    this.v = new Vector3(); this.puestos.forEach((o, i) => { o.k = 0; o.dibujo = o.tipo; this.poner(i); });
  }
  poner(i) {
    const o = this.puestos[i], k = o.k * o.k * (3 - 2 * o.k), v = this.v.lerpVectors(o.p, o.a, k), [celda, lado] = DIBUJO[o.dibujo], r = lado * o.e * 0.36, y = v.y + 0.115 * (1 - k) + 0.02;
    this.aP.setXYZ(i, v.x, v.y, v.z); this.aE.setXYZW(i, celda, lado * o.e, o.s * 1.7, 1 - 0.12 * k); this.aP.needsUpdate = this.aE.needsUpdate = this.sp.needsUpdate = true;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], q) => this.sp.setXYZ(i * 4 + q, v.x + a * r, y, v.z + b * r));
  }
  /** Se apartan de quien llega. `casillas`: dónde está cada personaje (con decimales). */
  apartar(casillas, dt, quieto) { let vivo = false; this.puestos.forEach((o, i) => { const m = casillas.some((s) => Math.abs(s - o.s) < 0.75) ? 1 : 0; if (o.k === m) return; o.k = quieto ? m : m ? Math.min(1, o.k + dt * 4) : Math.max(0, o.k - dt * 2); this.poner(i); vivo = true; }); return vivo; }
  /** El cofre de la casilla `s` se abre; sin casilla, se cierran todos. */
  abrir(s) { this.puestos.forEach((o, i) => { if (o.tipo === "cofre" && (s == null || o.s === s)) { o.dibujo = s == null ? "cofre" : "abierto"; this.poner(i); } }); }
  girar(fi, t, quieto) { this.u.mira.value = fi + Math.PI / 2; this.u.reloj.value = t; this.u.quieto.value = quieto ? 1 : 0; }
  luz(k, tinte, borde) { this.u.tinte.value.setScalar(k); if (tinte) this.u.tinte.value.multiply(tinte); if (borde) this.u.borde.value.copy(borde); }
  soltar() { this.u.mapa.value.dispose(); this.u.volumen.value.dispose(); for (const o of [this.o, this.sombra]) { o.removeFromParent(); o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }
}
