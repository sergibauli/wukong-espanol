// v44 · Viaje del Rey Mono · los objetos de las casillas especiales: ilustraciones del dueño de la app con volumen de verdad. El atlas
// (objetos.webp, 4 × 4) da el color y objetos-volumen.webp, la profundidad de cada punto (0,5 celda = blanco): con las dos se levanta una
// figura con cara y espalda que flota sobre su losa, siempre hacia quien mira. Cuando llega un personaje se aparta hacia la pared.
import { arte } from "./arte.js";
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, TextureLoader, Vector3 } from "three";
// Celda del atlas y lado del dibujo en el mundo
const DIBUJO = { cofre: [0, 0.86], abierto: [1, 1.05], reto: [2, 0.84], espejo: [3, 0.84], pagoda: [4, 0.98], melocoton: [5, 0.76], pozo: [6, 0.86], linterna: [7, 0.88], hechizo: [8, 0.8], puente: [9, 0.98], viento: [10, 0.86], laberinto: [11, 0.9], nube: [12, 0.98] };
// Color de la luz de cada uno y qué dibujo lleva detrás (ver AURA)
const HALO = { cofre: ["#ffc94a", 0], abierto: ["#ffc94a", 0], reto: ["#ff4a34", 1], espejo: ["#b06bff", 2], laberinto: ["#a24dff", 2], pagoda: ["#ffb648", 3], melocoton: ["#ff8fb4", 4], pozo: ["#59c8ff", 5], linterna: ["#ff8a35", 6], hechizo: ["#ffd83d", 7], puente: ["#7ff0d8", 8], viento: ["#9fe6ff", 9], nube: ["#fff2cf", 3] };
// v48 · cada objeto se mueve a su manera: el cofre da brincos, el tambor late, el farol se mece, el talismán ondea, el espejo y la puerta
// lunar giran por dentro, la pagoda enciende sus pisos, el dragón cabecea… Al llegar alguien saltan girando. Solo los redondos (melocotón y farol) dan vueltas enteras: de canto, a los demás se les nota el relieve.
const VIDA = /* glsl */ `
float es(float k, float n){ return step(abs(k - n), .5); }
float latido(float t){ t = fract(t / 1.7) * 1.7; return exp(-t * 9.) + .7 * exp(-abs(t - .26) * 12.) * step(.2, t); }
float brinco(float t){ t = fract(t / 3.4) * 3.4; return t < .5 ? sin(t / .5 * 3.1416) : t < .78 ? .35 * sin((t - .5) / .28 * 3.1416) : 0.; }`;
const VERT = /* glsl */ `
attribute vec3 aP; attribute vec4 aE; attribute float aR; // sitio · celda, lado, fase, aparición · cuándo ha llegado alguien
uniform sampler2D volumen; uniform float reloj, mira, quieto; varying vec2 vL; varying vec3 vN, vV; varying float vCara, vK, vF, vR, vD;
${VIDA}
void main(){
  vec2 c = vec2(mod(aE.x, 4.), floor(aE.x / 4.)), l = uv; vL = l; vCara = position.z; vK = aE.x; vF = aE.z; vec2 u = vec2((c.x + l.x) / 4., 1. - (c.y + 1. - l.y) / 4.);
  float T = reloj + aE.z * 1.3, vivo = 1. - quieto, d = texture2D(volumen, u).r * .5, g = sin(reloj * .62 + aE.z) * .5; vec3 q = vec3(l - .5, d * position.z); float alto = .05 * sin(reloj * 1.4 + aE.z * 2.), K = aE.x;
  float cofre = es(K, 0.), tambor = es(K, 2.), pesca = es(K, 5.), farol = es(K, 7.), papel = es(K, 8.), dragon = es(K, 10.), nube = es(K, 12.), pozo = es(K, 6.);
  float x = reloj - aR, D = vD = dragon * step(.0001, aR) * vivo * smoothstep(.05, .8, x) * (1. - smoothstep(3.3, 4., x)); // el dragón de piedra despierta: crece, ruge y se agrieta de luz
  float b = brinco(T), lt = latido(T), sx = 1., sy = 1., ang = 0.;
  alto += cofre * b * .16 * vivo; ang += cofre * sin(T * 34.) * .07 * smoothstep(2.7, 3., fract(T / 3.4) * 3.4); sy += cofre * (b * .10 - .10 * exp(-pow((fract(T / 3.4) * 3.4 - .5) * 16., 2.)));
  sx += tambor * lt * .10; sy += tambor * lt * .05; q.z *= 1. + tambor * lt * .5;
  float p = sin(T * 2.6); sy += pesca * p * .055; sx -= pesca * p * .045; ang += pesca * sin(T * 1.3) * .10;
  sx += nube * sin(T * 1.7) * .05; sy -= nube * sin(T * 1.7) * .07; q.xy += nube * .016 * vec2(sin(l.y * 9. + T * 2.), cos(l.x * 11. + T * 1.6));
  q.z += papel * .10 * sin(l.y * 7. - T * 3.4) * (1.1 - l.y); q.x += papel * .035 * sin(l.y * 6. - T * 2.8) * (1.1 - l.y); ang += papel * sin(T * 1.1) * .08;
  float cuello = dragon * smoothstep(.2, .8, l.y); q.x -= cuello * (.045 * sin(T * 1.5) + .02); q.y += cuello * .02 * sin(T * 3.); q.z += cuello * .06 * sin(T * 1.1);
  q.x += pozo * smoothstep(.22, .0, l.x) * .03 * sin(T * 5. + l.y * 14.); // las cintas del pozo
  q.xy = vec2(q.x * sx, (q.y + .5) * sy - .5);
  if (farol > .5) ang += sin(T * 1.8) * .20; vec2 eje = farol > .5 ? vec2(0., .48) : vec2(0., -.5); float sa = sin(ang * vivo), ca = cos(ang * vivo); q.xy = eje + mat2(ca, sa, -sa, ca) * (q.xy - eje);
  float w = fract((reloj + aE.z * 2.3) / 12.) * 12., vuelta = smoothstep(0., 1.1, w) * (pesca + farol), r = aR > 0. ? clamp((reloj - aR) / 1.15, 0., 1.) : 1.; vR = 1. - r;
  g = g * vivo + (vuelta * 6.2832 + 6.2832 * (1. - pow(1. - r, 3.)) * (1. - dragon)) * vivo + mira; alto = (alto + sin(vuelta * 3.1416) * .14 + sin(r * 3.1416) * .55 * (1. - dragon) + D * (1.3 + .06 * sin(reloj * 3.))) * vivo; q.xy += D * vec2(sin(reloj * 47.), cos(reloj * 41.)) * .008; q.x -= D * l.y * l.y * .10 * sin(reloj * 2.2);
  q *= aE.y * aE.w * (1. + .28 * sin(r * 3.1416) * vivo * (1. - dragon) + D * 2.3); float s = sin(g), k = cos(g), sube = .20 + aE.y * .5 + alto;
  vec3 pf = aP + vec3(q.x * k + q.z * s, q.y + sube, -q.x * s + q.z * k);
  vN = vec3(k, 0., -s); vec4 mv = modelViewMatrix * vec4(pf, 1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform sampler2D mapa, volumen; uniform vec3 tinte, borde; uniform float reloj, quieto; varying vec2 vL; varying vec3 vN, vV; varying float vCara, vK, vF, vR, vD;
${VIDA}
vec2 celda(vec2 l){ float k = floor(vK + .5); vec2 c = vec2(mod(k, 4.), floor((k + .1) / 4.)); /* redondeado: interpolado llega 11,9999 y saldría la celda de otro */ return vec2((c.x + l.x) / 4., 1. - (c.y + 1. - l.y) / 4.); }
vec3 iris(float h){ return .5 + .5 * cos(6.2832 * (h + vec3(0., .33, .67))); }
void main(){
  vec2 vU = celda(vL); vec4 c = texture2D(mapa, vU); if (c.a < .5) discard; float T = reloj + vF * 1.3; vec3 luz = vec3(0.);
  float lente = 0.; // el remolino del espejo y el de la puerta lunar giran de verdad
  if (es(vK, 3.) + es(vK, 11.) > .5) { bool esp = vK < 5.; vec2 o = vL - (esp ? vec2(.50, .525) : vec2(.48, .415)); float R = esp ? .315 : .200, d = length(o); lente = smoothstep(R, R * .84, d); float a = T * (esp ? .7 : 1.1), s = sin(a), k = cos(a); vec3 g = texture2D(mapa, celda(vL - o + mat2(k, s, -s, k) * o)).rgb; c.rgb = mix(c.rgb, g * 1.12, lente); float an = atan(o.y, o.x); luz += vec3(.75, .45, 1.) * lente * (pow(.5 + .5 * sin(an * 2. - d * 34. + T * 4.), 5.) * .42 + exp(-d * d * 260.) * (.6 + .4 * sin(T * 3.))); }
  vec2 e = vec2(1. / 512., 0.); float dx = texture2D(volumen, vU + e.xy).r - texture2D(volumen, vU - e.xy).r, dy = texture2D(volumen, vU + e.yx).r - texture2D(volumen, vU - e.yx).r;
  vec3 ex = vN, ez = vec3(-ex.z, 0., ex.x), n = normalize(-ex * dx * 32. - vec3(0., 1., 0.) * dy * 32. + ez * vCara); // pendiente del volumen, en el mundo
  vec3 nv = normalize(mat3(viewMatrix) * n), v = normalize(vV), L = normalize(vec3(-.55, .75, .6)), H = normalize(L + v);
  float dif = max(0., dot(nv, L)), roce = pow(1. - max(0., dot(nv, v)), 3.), metal = smoothstep(.10, .34, c.g - c.b) * smoothstep(.30, .6, c.g), claro = smoothstep(.55, .9, min(c.r, min(c.g, c.b)));
  float ascua = smoothstep(.62, .95, c.r) * smoothstep(.30, .62, c.g) * smoothstep(.55, .15, c.b); // lo que ya está pintado como luz: ventanas y llama
  if (es(vK, 4.) > .5) luz += vec3(1., .62, .18) * ascua * (.25 + 1.1 * pow(.5 + .5 * sin(T * 2.2 - floor(vL.y * 5.) * 1.1), 3.)); // los pisos se encienden de abajo arriba
  if (es(vK, 7.) > .5) { float f = .8 + .14 * sin(T * 9.) + .10 * sin(T * 23.); luz += vec3(1., .42, .10) * exp(-dot(vL - vec2(.45, .52), vL - vec2(.45, .52)) * 26.) * f * .75; }
  if (es(vK, 8.) > .5) { float tinta = smoothstep(.42, .16, c.g) * smoothstep(.3, .6, c.r); luz += vec3(1., .35, .10) * tinta * (.3 + 1.2 * pow(.5 + .5 * sin(vL.y * 9. + T * 3.), 4.)); }
  if (es(vK, 9.) > .5) luz += c.rgb * iris(vL.x * .9 - T * .22) * .28;
  if (es(vK, 10.) > .5) { vec2 o = (vL - vec2(.325, .605)) * vec2(1., 1.5); luz += vec3(.35, .95, 1.) * (exp(-dot(o, o) * 1500.) * 2.2 + exp(-dot(vL - vec2(.24, .47), vL - vec2(.24, .47)) * 120.) * .5 * (.6 + .4 * sin(T * 3.))) * (1. + vD * 2.5);
    float gr = dot(c.rgb, vec3(.33)), corre = .55 + .45 * sin(vL.y * 16. - reloj * 7.), boca = exp(-dot(vL - vec2(.24, .47), vL - vec2(.24, .47)) * 70.); luz += vD * (mix(vec3(.0, .38, 1.), vec3(.30, .92, 1.), corre) * smoothstep(.30, .12, gr) * (.35 + .75 * corre) + vec3(.55, .95, 1.) * boca * (.65 + .2 * sin(reloj * 29.))); }
  if (es(vK, 6.) > .5) luz += vec3(.25, .75, 1.) * exp(-dot((vL - vec2(.41, .435)) * vec2(1., 2.1), (vL - vec2(.41, .435)) * vec2(1., 2.1)) * 90.) * (.75 + .35 * sin(T * 2.4));
  if (es(vK, 0.) > .5) luz += vec3(1., .78, .30) * smoothstep(.03, .0, abs(vL.y - .565 - (vL.x - .5) * .02)) * (.35 + .9 * brinco(T));
  float pasa = exp(-pow((vL.x + vL.y * .5 - mod(T, 5.) * 1.1 + .4) * 11., 2.)); // un destello recorre la pieza
  vec3 o = c.rgb * tinte * (.62 + .56 * dif * (1. - claro * .55) + .10 * nv.y); o += c.rgb * metal * pow(max(0., dot(nv, H)), 26.) * 1.5 + pow(max(0., dot(nv, H)), 60.) * .24 * (1. - claro); o += borde * roce * .38 * (1. - claro * .7);
  o += (luz + c.rgb * (metal * .9 + .16) * pasa) * (1. - quieto * .6) + (c.rgb * .5 + .12) * vR * vR + vec3(.25, .75, 1.) * roce * vD * .35;
  gl_FragColor = vec4(o, 1.);
}`;
// Detrás de cada objeto, siempre de cara a quien mira: su luz y un dibujo propio (rayos, ondas del tambor, remolino, pétalos, gotas, brasas, runas, arcoíris, ráfagas)
const AURA = {
  v: /* glsl */ `attribute vec3 aP; attribute vec4 aE; attribute vec4 aC; attribute float aR; uniform float reloj, cerca, quieto; varying vec2 v; varying vec4 vC; varying float vT, vA;
void main(){ v = position.xy * 2.; vC = aC; vT = reloj + aE.z * 1.3; float r = aR > 0. ? clamp((reloj - aR) / 1.15, 0., 1.) : 1.; vA = cerca * aE.w + (1. - r) * .5; vec4 m = modelViewMatrix * vec4(aP + vec3(0., .20 + aE.y * .5 + (1. - quieto) * .05 * sin(reloj * 1.4 + aE.z * 2.) + sin(r * 3.1416) * .55, 0.), 1.); m.xy += position.xy * aE.y * (2.3 + sin(r * 3.1416) * 1.1); gl_Position = projectionMatrix * m; }`,
  f: /* glsl */ `varying vec2 v; varying vec4 vC; varying float vT, vA;
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mota(vec2 p, float n, float vel, float g){ float s = 0.; for (float i = 0.; i < 7.; i++) { float h = az(vec2(i, n)), k = fract(vT * vel * (.6 + h * .6) + h * 9.); vec2 o = vec2((h * 2. - 1.) * .55 + .10 * sin(vT * 2. + i * 2.), -.55 + k * 1.35); s += exp(-dot(p - o, p - o) * g) * sin(k * 3.1416); } return s; }
void main(){
  float r = length(v), a = atan(v.y, v.x), K = vC.a, borde = smoothstep(1., .55, r), l = exp(-r * r * 3.6) * .42, b = 0.; vec3 c = vC.rgb;
  if (K < .5) { float g = pow(.5 + .5 * sin(a * 7. + vT * .5), 3.) * .6 + pow(.5 + .5 * sin(a * 11. - vT * .8 + 1.), 4.) * .5; b = g * exp(-r * 2.2) * .95 + mota(v, 1., .35, 900.) * .9; }
  else if (K < 1.5) { for (float i = 0.; i < 2.; i++) { float k = fract(vT / 1.7 - i * .153); b += smoothstep(.045, 0., abs(r - .38 - k * .62)) * pow(1. - k, 2.) * .9; } }
  else if (K < 2.5) { float s = pow(.5 + .5 * sin(a * 3. - r * 9. + vT * 2.4), 6.); b = s * smoothstep(.40, .62, r) * smoothstep(.98, .66, r) * .75; }
  else if (K < 3.5) { b = smoothstep(.016, 0., abs(r - .72 - .02 * sin(vT * 1.5))) * (.06 + .5 * pow(.5 + .5 * cos(a * 2. - vT), 4.)) + pow(.5 + .5 * sin(a * 12. + vT * .3), 8.) * exp(-abs(r - .6) * 9.) * .35; }
  else if (K < 4.5) b = mota(vec2(v.x, -v.y), 4., .22, 420.) * 1.1;
  else if (K < 5.5) { b = mota(v, 5., .45, 760.) * 1.2; vec2 o = vec2(v.x, (v.y + .45) * 3.2); float d = length(o); b += smoothstep(.05, 0., abs(d - fract(vT * .5) * .95)) * (1. - fract(vT * .5)) * .5; }
  else if (K < 6.5) { l *= 1.7 * (.86 + .1 * sin(vT * 9.) + .06 * sin(vT * 23.)); b = mota(v, 6., .5, 1100.) * 1.3; }
  else if (K < 7.5) { float d = abs(r - .74), n = floor((a / 6.2832 + .5 + vT * .04) * 16.), f = fract((a / 6.2832 + .5 + vT * .04) * 16.); b = smoothstep(.015, 0., abs(r - .82)) * .22 + smoothstep(.055, .03, d) * step(.25, f) * step(f, .75) * step(.35, az(vec2(n, 3.))) * (.35 + .5 * sin(vT * 2. + n)); b = max(b, 0.); }
  else if (K < 8.5) { float d = length(v - vec2(0., -.32)), k = (d - .62) / .30; b = smoothstep(0., .16, k) * smoothstep(1., .84, k) * smoothstep(-.32, .1, v.y) * .26; c = mix(c, .55 + .45 * cos(6.2832 * (k * .8 + vec3(0., .33, .67))), step(.001, b)); }
  else { float y = v.y * 5. + sin(v.x * 3. + vT * 2.) * .7, i = floor(y), h = az(vec2(i, 9.)), x = fract(v.x * .5 + vT * (.7 + h * .6) + h); b = smoothstep(.5, .12, abs(fract(y) - .5)) * smoothstep(0., .5, x) * smoothstep(1., .82, x) * step(.4, h) * .5; }
  vec3 o = c * (l + b) + vec3(1.) * b * .35; float s = borde * vA; gl_FragColor = vec4(o * s, clamp((l * .55 + b * .7) * s, 0., 1.));
}`,
};

/** `puestos`: [{ s, tipo, p (centro de la losa), a (sitio junto a la pared), e (escala) }]. */
export class Objetos {
  constructor(mundo, puestos, { base, alCargar, movil }) {
    this.puestos = puestos.filter((o) => DIBUJO[o.tipo]); const n = this.puestos.length, X = movil ? 18 : 26, Y = movil ? 22 : 32, pos = [], uv = [], idx = [];
    for (const z of [1, -1]) { const o = pos.length / 3; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) { pos.push(0, 0, z); uv.push(i / X, j / Y); } for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = o + j * (X + 1) + i, b = a + X + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.instanceCount = n;
    g.setAttribute("aP", this.aP = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage)); g.setAttribute("aE", this.aE = new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage)); g.setAttribute("aR", this.aR = new InstancedBufferAttribute(new Float32Array(n), 1).setUsage(DynamicDrawUsage));
    const carga = (f, mip) => { const t = new TextureLoader().load(arte(`${base}juegos/viaje/${f}.webp`), alCargar); t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.generateMipmaps = !!mip; if (mip) t.anisotropy = movil ? 2 : 6; return t; };
    this.u = { mapa: { value: carga("objetos", true) }, volumen: { value: carga("objetos-volumen") }, reloj: { value: 0 }, cerca: { value: 1 }, mira: { value: 0 }, quieto: { value: 0 }, tinte: { value: new Color(1, 1, 1) }, borde: { value: new Color("#dcecff") } };
    this.o = new Mesh(g, new ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, toneMapped: false })); this.o.frustumCulled = false; mundo.add(this.o);
    const plano = new PlaneGeometry(1, 1), ag = new InstancedBufferGeometry(), aC = new Float32Array(n * 4), c0 = new Color(); ag.setAttribute("position", plano.attributes.position); ag.setIndex(plano.index); ag.instanceCount = n;
    this.puestos.forEach((o, i) => { const [hex, dib] = HALO[o.tipo]; c0.set(hex); aC.set([c0.r, c0.g, c0.b, dib], i * 4); });
    ag.setAttribute("aP", this.aP); ag.setAttribute("aE", this.aE); ag.setAttribute("aR", this.aR); ag.setAttribute("aC", new InstancedBufferAttribute(aC, 4));
    this.aura = new Mesh(ag, new ShaderMaterial({ uniforms: this.u, vertexShader: AURA.v, fragmentShader: AURA.f, transparent: true, premultipliedAlpha: true, depthWrite: false, toneMapped: false })); this.aura.frustumCulled = false; this.aura.renderOrder = 2; mundo.add(this.aura);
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
  /** Alguien ha caído en la casilla `s`: su objeto salta girando y se enciende. */
  saltar(s) { this.puestos.forEach((o, i) => { if (o.s === s) { this.aR.setX(i, Math.max(0.001, this.u.reloj.value)); this.aR.needsUpdate = true; } }); }
  girar(fi, t, quieto) { this.u.mira.value = fi + Math.PI / 2; this.u.reloj.value = t; this.u.quieto.value = quieto ? 1 : 0; }
  luz(k, tinte, borde) { this.u.tinte.value.setScalar(k); if (tinte) this.u.tinte.value.multiply(tinte); if (borde) this.u.borde.value.copy(borde); }
  soltar() { this.u.mapa.value.dispose(); this.u.volumen.value.dispose(); for (const o of [this.o, this.aura, this.sombra]) { o.removeFromParent(); o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }
}
