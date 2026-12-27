// v68 · El aliento del dragón, de fuego o de hielo: nace en su boca, dentro del cuadro, da en el dado y lo rodea. No es un vídeo: el chorro se abre por donde está el dado, como el agua en una piedra
// (flujo alrededor de un cilindro), con una capa por detrás de él y otra, más fina, por delante. `u` lo leen también los mundos, para que la luz bañe la escena y el aire tiemble a su paso.
import { Mesh, PlaneGeometry, ShaderMaterial, TextureLoader, Vector2, Vector3 } from "three";
/** Segundos de la tirada: abre la boca, sale el chorro, llega al dado, estalla y se acaba. `foco`, solo para el dragón de malla. */
export const CINE = { boca: 0.5, chorro: 1.3, prende: 1.5, sale: 1.62, estalla: 2.8, fin: 3.8, foco: 0.665 };
export const UNIFORMES = /* glsl */ `uniform vec2 aBoca, aDado; uniform float aRadio, aSale, aCorta, aFuerza;`;
/** `baña(P)`: la luz que echa el chorro en el píxel P; x, cerca del chorro; y, cerca del dado. */
export const BANA = /* glsl */ `vec2 bana(vec2 P){ vec2 D = aDado - aBoca; float L = length(D) + 1., s = clamp(dot(P - aBoca, D) / (L * L), aCorta, max(aCorta, aSale)), r = length(P - aBoca - D * s) / aRadio, q = length(P - aDado) / aRadio; return vec2(exp(-r * .62) * step(.001, aSale) * (1. - aCorta), exp(-q * .42) * smoothstep(.85, 1., aSale) * (1. - aCorta)) * aFuerza; }`;
const VERT = /* glsl */ `uniform vec2 res, aBoca, aDado; uniform float aRadio, larga; void main(){ vec2 m = vec2(aRadio * (4.6 + max(larga, 0.) * 5.)), a = min(aBoca, aDado) - m, b = max(aBoca, aDado) + m; gl_Position = vec4(mix(a, b, uv) / res * 2. - 1., 0., 1.); }`;
const FRAG = (delante) => /* glsl */ `precision highp float; ${UNIFORMES} uniform vec2 res; uniform float t, k, toma, larga; uniform sampler2D niebla, chorro; uniform float hayChorro;
vec3 cuadro(float f, vec2 p){ return texture2D(niebla, vec2((mod(f, 4.) + p.x) * .25, 1. - (floor(f / 4.) + 1. - p.y) * .5)).rgb; } // los ocho instantes de la niebla del dueño (aliento-niebla.webp)
float az(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
const mat2 G = mat2(.8, .6, -.6, .8);
float fb(vec2 p){ float r = 0., a = .5; for (int i = 0; i < 5; i++) { r += a * vn(p); p = G * p * 2.07 + 13.7; a *= .52; } return r; }
vec3 ascua(float x){ return x < .33 ? mix(vec3(.10, .006, .002), vec3(.80, .10, .012), x * 3.) : x < .66 ? mix(vec3(.80, .10, .012), vec3(1., .50, .07), x * 3. - 1.) : mix(vec3(1., .50, .07), vec3(1., .95, .70), min(1., x * 3. - 2.)); }
vec3 helada(float x){ return x < .33 ? mix(vec3(.01, .04, .20), vec3(.05, .27, .82), x * 3.) : x < .66 ? mix(vec3(.05, .27, .82), vec3(.36, .76, 1.), x * 3. - 1.) : mix(vec3(.36, .76, 1.), vec3(.96, 1., 1.), min(1., x * 3. - 2.)); }
void main(){
  vec2 P = gl_FragCoord.xy, D = aDado - aBoca; float L = max(length(D), 1.), R = aRadio; vec2 ax = D / L, per = vec2(-ax.y, ax.x), d = P - aBoca; vec4 sal = vec4(0.);
  float x = dot(d, ax), s = x / L, y = dot(d, per); y += sin(clamp(s, 0., 1.) * 3.1416) * L * .035 * (ax.x > 0. ? -1. : 1.);
  if (aSale > .001 && aCorta < .999) {
    vec2 c = vec2(x - L, y) / R; float rr = dot(c, c), r = sqrt(rr), libra = 1. / max(rr, .62), psi = y / R * (1. - libra), phi = (x - L) / R * (1. + libra); // líneas de corriente alrededor del dado
    float ese = clamp(s, 0., 1.), pasa = max(0., x - L) / R, W = mix(.17, 1.45, pow(ese, .85)) + pasa * mix(.42, -.10, larga), n = psi / W, late = .92 + .08 * sin(t * 31. + s * 5.);
    float esc = mix(2.6, 1.15, ese), vel = 7.5; vec2 q = ${delante ? 'vec2(c.x * .95 - t * vel * .55, c.y * (1.5 - .25 * c.x) + 17.)' : 'vec2((phi + L / R) * mix(1.25, .92, ese) - t * vel * .85, psi * esc * 1.3)'};
    vec2 w = vec2(fb(q * vec2(.8, 1.1) + vec2(0., t * .7)), fb(q * vec2(.8, 1.1) + vec2(5.2, 1.3 - t * .6))) - .48; float a1 = fb(q * vec2(1., 1.35) + w * 3.0), a2 = 1. - abs(2. * fb(q * vec2(2.3, 3.0) + w * 4.4 + 7.) - 1.), hebra = pow(a2, 2.6), masa = mix(a1 * 1.18, hebra, .30);
    float perfil = 1. - n * n * (.80 + .5 * a1), punta = aSale * (1. + 3.4 * R / L), hasta = smoothstep(0., .16, punta - s - (a1 - .5) * .30), desde = smoothstep(-.02, .10, s - aCorta * (1. + 3. * R / L) + (a1 - .5) * .22), cola = exp(-max(0., pasa - .6) * mix(.40, .20, larga)) * (1. - smoothstep(2.6 + larga * 3., 4.4 + larga * 4., pasa + a1));
    float dens = (perfil * .76 + (masa - .50) * mix(.8, 2.2, min(1., ese * .8 + pasa * .5))) * hasta * desde * smoothstep(-.012, .012, s + .004) * late; dens *= mix(1., cola, step(1., s));
    float choca = exp(-pow(r - 1.12, 2.) * 7.) * smoothstep(.35, -1., c.x / max(r, .01)) * smoothstep(.92, 1.04, aSale); dens += choca * .30 * (.3 + masa * 1.4);
    float relieve = clamp((masa - fb(q * vec2(1., 1.35) + w * 3.0 + vec2(.10, sign(n) * .20)) * 1.18) * 2.4 + .5, 0., 1.);
    float calor = clamp(.08 + dens * (.86 - .30 * abs(n)) * mix(1.05, .70, ese) + choca * .16 - .13 * pasa + (relieve - .5) * .42 + (hebra - .34) * .36, 0., 1.), al = smoothstep(.04, .50, dens);
    ${delante ? "float lam = smoothstep(2.1 + min(larga, 0.) * .9, 1.1 + min(larga, 0.) * .15, r) * smoothstep(.50, .86, masa + .15 * smoothstep(.75, 1.2, r) - .13 * smoothstep(1.05, .4, r) + .09 * smoothstep(-.2, -1., c.x)); al = lam * hasta * desde * mix(.12, 1., smoothstep(.74, 1.25, r)); calor = clamp(.20 + lam * .62 + (hebra - .3) * .3, 0., 1.); dens = al;" : ""}
    vec3 col = mix(ascua(calor * .97 + .07), helada(calor * .96 + .10), k) * (1. + .25 * smoothstep(.80, 1., calor)); vec3 humo = mix(vec3(.10, .035, .02), vec3(.55, .78, 1.), k); float hu = step(-.01, larga) * smoothstep(.02, .22, dens) * (1. - al) * (.10 + .22 * k); al *= smoothstep(.04, .44, calor) * .97 + .03; 
    sal = vec4(col * al + humo * hu * (.35 + .65 * relieve), al * mix(.86, .80, k) + hu * .7);
    ${delante ? "" : `if (k > .5 && abs(larga) < .01) { // el cuerpo del aliento helado: bocanadas que se relevan mientras sopla y rodean el dado
      float lleva = aCorta > .01 ? 4. + aCorta * 3. : aSale < 1. ? aSale * 3. : 3. + abs(fract(t * 1.6) * 2. - 1.) * 1.0, f0 = floor(lleva), en = x / (L + R * 3.2); vec2 p = vec2(1. - en, .5 + psi / 6.4) + w * vec2(.05, .07) * smoothstep(0., .4, en); float boq = .03 + max(0., en) * 1.4, acaba = smoothstep(0., .09, en) * smoothstep(boq, boq * .3, abs(p.y - .5)) * smoothstep(1., .72, en) * smoothstep(.488, .36, abs(p.y - .5)); p.x += (fract(t * 1.6) - .5) * .05 * en;
      if (en > 0. && en < 1. && abs(p.y - .5) < .488) { p = clamp(p, .012, .988); vec3 z = mix(cuadro(f0, p), cuadro(min(7., f0 + 1.), p), lleva - f0) * hasta * acaba; z = z * 1.15 + z * z * .5; sal.rgb = sal.rgb * (1. - z.b * .35) + z * .85; sal.a = max(sal.a, min(1., z.b) * .85); } }`}
    ${delante ? "" : `if (hayChorro > .5 && abs(larga) < .01) { // el chorro del dueño (chorro-*.webp): se abre desde la boca sin parar, en dos relevos que crecen, y rodea el dado
      float LL = L + R * 2.1, f1 = fract(t * 2.3), f2 = fract(f1 + .5), m = abs(f1 * 2. - 1.), en = x / LL; vec2 e = vec2(en, (psi * R) / LL * mix(mix(1.35, 2.3, k), mix(1.2, 1.35, k), clamp(en * 1.4, 0., 1.)) + (w.y * .20 + sin(en * 9. - t * 11.) * .022) * smoothstep(0., .35, en));
      vec2 e1 = e * exp(-(f1 - .5) * .75), e2 = e * exp(-(f2 - .5) * .75); vec4 za = texture2D(chorro, vec2(e1.x + .008, .5 + e1.y / .62)), zb = texture2D(chorro, vec2(e2.x + .008, .5 - e2.y / .62)); za.rgb *= za.a; zb.rgb *= zb.a;
      float cono = .07 + max(0., en) * 1.5; vec4 z = mix(za, zb, m) * smoothstep(0., .07, en) * smoothstep(cono, cono * .35, abs(e.y)) /* nace estrecho: el borde de la lámina no se ve */ * hasta * desde * smoothstep(1.06, .70, en) * smoothstep(.31, .24, abs(e.y)); z.rgb *= mix(vec3(1.), mix(vec3(1.05, .74, .38), vec3(.16, .52, .98), k), smoothstep(.45, .85, min(z.r, min(z.g, z.b))) * smoothstep(mix(.42, .30, k), mix(.62, .52, k), a1 + .16 * hebra) * mix(1., .9, k)) * 1.2; sal = vec4(z.rgb + sal.rgb * (1. - z.a * .72), max(sal.a * .8, z.a)); }`}
    for (float i = 0.; i < 2.; i++) { vec2 g = vec2((phi + L / R) * (1.5 + i) - t * vel * (1.7 + i * .8), psi * (3.2 + 2.4 * i)) + i * 9.; vec2 id = floor(g); float h = az(id + i * 31.), h2 = fract(h * 91.7); vec2 f = fract(g) - vec2(.5, .3 + .4 * h2); float lar = mix(2.2, 5., k); float br = exp(-(f.x * f.x * lar + f.y * f.y * mix(70., 160., k)) * 3.) * step(.80, h); sal.rgb += mix(vec3(1., .72, .28), vec3(.86, .97, 1.), k) * br * 1.5 * hasta * desde * cola * smoothstep(1.9, .5, abs(n)) * step(0., s) ${delante ? "* smoothstep(2.6, 1.4, r) * step(abs(larga), .01)" : ""}; } // chispas o agujas de hielo que arrastra
  }
  ${delante ? "" : `float g = length(d) / R; vec3 tono = mix(vec3(1., .50, .12), vec3(.35, .75, 1.), k); float brota = max(toma, step(.001, aSale) * (1. - aCorta) * .9) * step(abs(larga), .01); // la garganta se enciende antes de soplar y se traga las brasas
  sal.rgb += tono * brota * (exp(-g * g * 9.) * .95 + exp(-g * 3.4) * .30) + vec3(1.) * brota * exp(-g * g * 34.) * .65;
  if (toma > .01 && g < 2.6) { float an = atan(d.y, d.x) * 11. / 6.2832, i = floor(an), h = az(vec2(i, 4.)), f = fract(log(g + .04) * 1.1 + t * (.8 + h * .6) + h * 7.), aa = (fract(an) - .5) * g; sal.rgb += tono * exp(-aa * aa * 420.) * smoothstep(.0, .12, f) * smoothstep(.42, .12, f) * toma * smoothstep(2.6, .7, g) * smoothstep(.05, .3, g) * 1.4; }`}
  gl_FragColor = sal * aFuerza; }`;
const lim = (x) => Math.max(0, Math.min(1, x)), suave = (x) => x * x * (3 - 2 * x);
export class Aliento {
  constructor(camara, res, base) {
    const V = (value) => ({ value }); this.u = { res, niebla: V(null), chorro: V(null), hayChorro: V(0), t: V(0), k: V(0), toma: V(0), larga: V(0), aBoca: V(new Vector2()), aDado: V(new Vector2()), aRadio: V(60), aSale: V(0), aCorta: V(0), aFuerza: V(1) }; this.gesto = new Vector3(); if (base != null) new TextureLoader().load(`${base}juegos/viaje/aliento-niebla.webp`, (x) => { x.anisotropy = 4; if (this.fuera) x.dispose(); else this.u.niebla.value = x; }, undefined, () => {});
    this.piezas = [false, true].map((delante) => { const o = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG(delante), uniforms: this.u, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); o.frustumCulled = false; o.renderOrder = delante ? 9.4 : 8.4; o.visible = false; camara.add(o); return o; });
  }
  /** Los dos chorros del dueño (solo la tirada de la torre los usa). */
  traerChorros() { this.chorros = []; ["fuego", "hielo"].forEach((n, i) => new TextureLoader().load(`./juegos/viaje/chorro-${n}.webp`, (x) => { x.anisotropy = 4; if (this.fuera) x.dispose(); else this.chorros[i] = x; }, undefined, () => {})); }
  /** `e`: encaje (mundos.js). `seg`: segundo de la tirada o null si espera. `radio`: medio dado, en partes del alto. */
  poner(e, k, t, seg, radio, brio = 0) {
    const u = this.u, { x: W, y: H } = u.res.value; const ch = this.chorros?.[k]; u.chorro.value = ch || null; u.hayChorro.value = ch ? 1 : 0; u.k.value = k; u.t.value = t % 600; u.aBoca.value.set(e.boca[0] * W, (1 - e.boca[1]) * H); u.aDado.value.set(e.dado[0] * W, (1 - e.dado[1]) * H); u.aRadio.value = Math.max(8, radio * H);
    const s = seg ?? 0; u.toma.value = seg == null ? brio * 0.5 : suave(lim((s - CINE.boca + 0.35) / 0.85)) * (1 - lim((s - CINE.chorro) / 0.12)); u.aSale.value = seg == null ? 0 : lim((s - CINE.chorro) / (CINE.prende - CINE.chorro)); u.aCorta.value = seg == null ? 0 : suave(lim((s - CINE.estalla + 0.12) / 0.42));
    this.gesto.set(u.toma.value, u.aSale.value * (1 - u.aCorta.value), brio); const ver = seg != null ? s < CINE.estalla + 0.32 : brio > 0.02; for (const o of this.piezas) o.visible = ver && (o === this.piezas[0] || (u.aSale.value > 0.5 && u.aCorta.value < 0.98));
  }
  /** El dado cae ardiendo: el aire le viene de frente y la llama lo envuelve y se le queda detrás. `x`, `y` (hacia abajo) y `radio` en partes de la pantalla; `vx`, `vy`: hacia dónde cae; `op` 0–1. `larga`: 1, cae de muy alto; por debajo de 0, una llama corta que no se sale de su campo. */
  cometa(x, y, radio, vx, vy, k, t, op, larga = 1) {
    const u = this.u, { x: W, y: H } = u.res.value, r = radio * H, n = Math.hypot(vx, vy) || 1; for (const o of this.piezas) o.visible = op > 0.01; u.larga.value = larga; u.k.value = k; u.t.value = t % 600; u.aRadio.value = Math.max(8, r); u.aDado.value.set(x * W, (1 - y) * H); u.aBoca.value.set(x * W + (vx / n) * r * 1.5, (1 - y) * H - (vy / n) * r * 1.5); u.aSale.value = 1; u.aCorta.value = 0; u.aFuerza.value = op;
  }
  parar() { this.u.aSale.value = this.u.toma.value = 0; this.gesto.set(0, 0, 0); for (const o of this.piezas) o.visible = false; }
  soltar() { this.fuera = true; for (const x of this.chorros || []) x?.dispose(); this.u.niebla.value?.dispose(); for (const o of this.piezas) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } }
}
