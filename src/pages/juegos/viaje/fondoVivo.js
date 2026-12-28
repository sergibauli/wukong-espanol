// v43 · Viaje del Rey Mono · el cielo de detrás: un panorama por mundo (cielo-1…4.webp, pintados por el dueño de la app, en bucle) que gira
// con la torre y se funde con el siguiente al subir. Encima, en vivo y a menos resolución (`lienzo`, con su transparencia): bancos de nubes,
// estrellas, fugaces y tormenta. Las islas (lejania.js) toman de aquí la paleta y los bancos de nubes (`capas`).
import { arte } from "./arte.js";
import { Lejania } from "./lejania.js";
import { Color, DataTexture, LinearFilter, Mesh, OrthographicCamera, LinearMipmapLinearFilter, PlaneGeometry, RedFormat, RepeatWrapping, ShaderMaterial, TextureLoader, Vector2, Vector3, Vector4, VideoTexture, WebGLRenderTarget } from "three";

const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }";
const COMUN = /* glsl */ `
precision highp float;
uniform sampler2D ruido, capas; uniform float t, asp, fi, radio, alto, hora, mal; uniform vec3 chispa; uniform vec4 mundo;
float az(float n){ return fract(sin(n * 91.345) * 47453.5453); }
float r2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(ruido, (i + f + .5) / 256.).r; }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * r2(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= .5; } return s / .9375; }
vec3 cuatro(vec3 a, vec3 b, vec3 c, vec3 d){ return a * mundo.x + b * mundo.y + c * mundo.z + d * mundo.w; }
vec3 arriba, medio, bajo, luz, sombra;
void paleta(){
  arriba = cuatro(vec3(.30, .62, .84), vec3(.20, .55, .84), vec3(.42, .12, .15), vec3(.07, .09, .22)); medio = cuatro(vec3(.66, .84, .93), vec3(.55, .80, .94), vec3(.88, .32, .15), vec3(.42, .36, .62)); bajo = cuatro(vec3(1., .88, .82), vec3(.95, .95, .92), vec3(1., .70, .32), vec3(.92, .70, .72));
  luz = cuatro(vec3(1., .97, .94), vec3(1., .99, .96), vec3(1., .66, .40), vec3(.90, .74, .88)); sombra = cuatro(vec3(.66, .76, .88), vec3(.58, .76, .88), vec3(.45, .14, .15), vec3(.27, .20, .44));
  arriba = mix(arriba, vec3(.05, .03, .12), mal * .9); medio = mix(medio, vec3(.15, .09, .27), mal * .9); bajo = mix(bajo, vec3(.35, .16, .42), mal * .85); luz = mix(luz, vec3(.43, .33, .66), mal * .85); sombra = mix(sombra, vec3(.07, .04, .16), mal * .85);
}
// Cuatro bancos de nubes, del más lejano al más cercano; «capas» guarda de cada uno (luz, cobertura)
float distancia(int k){ return k == 0 ? 92. : k == 1 ? 56. : k == 2 ? 36. : 21.; }
vec2 capa(int k, vec2 s){ float x = clamp(s.x, .002, .998) * .5 + (k > 1 ? .5 : 0.); vec4 c = texture2D(capas, vec2(x, s.y)); return k == 0 || k == 2 ? c.rg : c.ba; }
vec3 colorNube(int k, float l){ return mix(mix(sombra, bajo, k == 0 ? .42 : k == 1 ? .28 : k == 2 ? .14 : .04), luz, l); }
`;
// Banco de nubes: (luz, cobertura). El relieve sale de comparar la densidad hacia el sol; dos escalas para que tengan grumos
const CAPAS = /* glsl */ `${COMUN}varying vec2 v;
vec2 banco(int k, vec2 p, float hor){
  float d0 = distancia(k), e = d0 * .044, f = float(k), pan = -fi * 1.74 * (d0 - radio) / d0, y0 = hor - (3.6 + alto * 4.2) / (d0 * .573) + .015, vel = .05 + mal * .1;
  vec2 L = normalize(vec2(mix(.6, -.6, smoothstep(.5, .9, hora)), .8)), q = vec2((p.x + pan) * e + t * vel, p.y * e * 2.) + f * 13.7; q += (vec2(r2(q * .7 + t * vel * .6), r2(q * .7 + 40. - t * vel * .4)) - .5) * 1.1;
  float a = fbm(q), b = fbm(q + L * .30), g = fbm(q * 2.7 + 9.), d = y0 - p.y + ((a - .5) * 1.05 + (g - .5) * .28) / e, al = smoothstep(0., .16 / e, d);
  return vec2(clamp(.40 + (a - b) * 5.2 + (g - .5) * .5 + (.12 - d * e * .45) * .75, 0., 1.), al * (k == 3 ? 1. : .95));
}
void main(){ float m = step(.5, v.x); vec2 s = vec2(fract(v.x * 2.), v.y), p = vec2((s.x - .5) * asp, s.y); float hor = .47 - alto * .13; vec2 a = m < .5 ? banco(0, p, hor) : banco(2, p, hor), b = m < .5 ? banco(1, p, hor) : banco(3, p, hor); gl_FragColor = vec4(a, b); }`;
const FRAG = /* glsl */ `${COMUN}varying vec2 v; vec4 c;
void capaDe(vec3 col, float a){ c = vec4(mix(c.rgb, col, a), c.a + (1. - c.a) * a); } // color ya multiplicado por su cobertura
void main(){
  c = vec4(0.); vec2 p = vec2((v.x - .5) * asp, v.y); float hor = .47 - alto * .13, y = p.y - hor, noche = mundo.w * (1. - mal);
  paleta();
  if (noche > .01) { // estrellas que parpadean y una fugaz de vez en cuando, sobre las pintadas
    vec2 e = vec2(p.x + -fi * 1.45, p.y);
    for (float k = 0.; k < 2.; k++) { vec2 g = e * (40. + k * 34.), i = floor(g); float h = az(i.x * 1.3 + i.y * 57.7 + k * 9.); vec2 f = fract(g) - .5 - (vec2(az(h * 91.), az(h * 57.)) - .5) * .6; if (h > .86) c.rgb += noche * smoothstep(.12 * (h - .76) * 5., 0., length(f)) * pow(.5 + .5 * sin(t * (.8 + h * 2.5) + h * 90.), 3.) * smoothstep(.12, .4, y); }
    float f = fract(t / 7.); vec2 a0 = vec2((az(floor(t / 7.)) - .3) * asp * .8, .97), d = normalize(vec2(-.85, -.34)), w = p - a0 - d * f * 5.; float l = dot(w, -d); c.rgb += noche * smoothstep(.0035, 0., abs(dot(w, vec2(-d.y, d.x)))) * step(0., l) * exp(-l * 9.) * step(f, .3) * 1.2;
  }
  // Aurora de jade y amatista en la noche
  if (noche > .01) { float x = p.x * 1.4 - fi * .6; for (float k = 0.; k < 2.; k++) { float o = hor + .27 + k * .10 + (r2(vec2(x * 1.3 + t * .05, k * 9. + t * .03)) - .5) * .26, d = p.y - o, r = .55 + .45 * r2(vec2(x * 16. + t * .25, k * 5.)); c.rgb += mix(vec3(.10, .85, .62), vec3(.55, .28, .95), clamp(d * 5. + k * .4, 0., 1.)) * smoothstep(-.04, .12, d) * exp(-max(d, 0.) * 9.) * r * noche * .34; } }
  // Chispas de luz que suben: polen de oro, gotas de agua, brasas o polvo de amatista según el mundo
  { vec3 tc = cuatro(vec3(1., .72, .92), vec3(.45, 1., .92), vec3(1., .42, .10), vec3(.74, .60, 1.)); for (float k = 0.; k < 22.; k++) { float h = az(k + 41.), s = fract(az(k * 5.1 + 2.) + t * (.012 + .03 * h) * (1. + mundo.z * 1.6)); vec2 o = vec2(mod(az(k * 2.3 + 7.) * 2.6 - fi * (.7 + .6 * h) + sin(t * (.3 + h * .4) + k) * .05, 2.6) - 1.3, -.05 + s * 1.1), d = p - o; float l = length(d), r = .0022 + .0034 * h; if (l < .06) c.rgb += tc * (smoothstep(r, r * .3, l) + exp(-l * 85.) * .5) * smoothstep(0., .15, s) * smoothstep(1., .75, s) * (.55 + .45 * sin(t * (1.5 + h * 2.) + k * 4.)); } }
  // Tormenta: nubarrones que cierran el cielo
  if (mal > .01) { vec2 h = vec2(p.x * 1.5 - fi * .5 + t * .012, p.y * 6.5); h.x += fbm(h * .8) * .9; capaDe(vec3(.16, .11, .27) + fbm(h * 1.6 + t * .1) * .24, mal * smoothstep(.30, .62, fbm(h * .7 + t * .05)) * .85); }
  for (int k = 0; k < 4; k++) { vec2 q = capa(k, v); capaDe(colorNube(k, q.x), q.y * (k < 2 ? .22 + .4 * mal : .8)); }
  c.rgb += chispa * (.35 + .65 * smoothstep(-.3, .5, y));
  gl_FragColor = c;
}`;
// El panorama va a resolución completa. Solo se leen los que pesan. El grano rompe las bandas de los degradados
const TELON = /* glsl */ `${COMUN}varying vec2 v; uniform sampler2D f, c1, c2, c3, c4, v1, v2; uniform vec4 listo; uniform vec2 vivos;
void main(){
  vec2 p = vec2((v.x - .5) * asp, v.y); float hor = .47 - alto * .13, y = p.y - hor; vec2 q = vec2((p.x - fi * 1.45) * .403 + .5, clamp(.42 + y * .86, .002, .998));
  paleta(); vec3 c = vec3(0.), g = mix(mix(bajo, medio, smoothstep(-.02, .24, y)), arriba, smoothstep(.18, .62, y)); vec4 w = mundo * listo;
  float calor = (r2(vec2(q.x * 60., q.y * 90. - t * 1.6)) - .5) * .0022; // el aire tiembla sobre la lava
  // Los vídeos del dueño (nubes, cascadas, grullas) van encima de su mismo trozo de panorama, con los bordes fundidos
  float vx = (fract(q.x) - .08333) * 1.2; float mv = smoothstep(0., .07, vx) * smoothstep(1., .93, vx); vec2 qv = vec2(clamp(vx, .002, .998), q.y);
  if (w.x > .004) { vec3 a = texture2D(c1, q).rgb; if (vivos.x > 0.) a = mix(a, texture2D(v1, qv).rgb, mv * vivos.x); c += a * w.x; } if (w.y > .004) { vec3 a = texture2D(c2, q).rgb; if (vivos.y > 0.) a = mix(a, texture2D(v2, qv).rgb, mv * vivos.y); c += a * w.y; }
  if (w.z > .004) { vec3 a = texture2D(c3, q + vec2(calor * smoothstep(.75, .2, q.y), 0.)).rgb; float lava = smoothstep(.80, 1., a.r) * smoothstep(.75, .35, a.b) * smoothstep(.62, .5, q.y); a += vec3(.34, .15, .03) * lava * (r2(vec2(q.x * 90., q.y * 70. + t * .9)) - .35) * 1.6; c += a * w.z; }
  if (w.w > .004) { vec3 a = texture2D(c4, q).rgb; a = min(a, .52) + max(a - .52, 0.) * vec3(.40, .37, .33); c += a * w.w; } // la luna, sin quemar
  c += g * max(0., 1. - dot(w, vec4(1.))); c = mix(c, c * vec3(.34, .27, .52), mal * .9);
  vec4 n = texture2D(f, v); c = c * (1. - n.a) + n.rgb; vec3 ex = max(c - .90, 0.); c = min(c, .90) + ex * .5;
  gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160., 1.);
}`;

export class FondoVivo {
  constructor(m) {
    this.m = m; const d = new Uint8Array(65536); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s & 255; }
    this.ruido = new DataTexture(d, 256, 256, RedFormat); this.ruido.wrapS = this.ruido.wrapT = RepeatWrapping; this.ruido.minFilter = this.ruido.magFilter = LinearFilter; this.ruido.needsUpdate = true;
    this.u = { ruido: { value: this.ruido }, t: { value: 0 }, asp: { value: 1 }, fi: { value: 0 }, radio: { value: 14 }, capas: { value: null }, alto: { value: 0 }, hora: { value: 0 }, mal: { value: 0 }, mundo: { value: new Vector4(1, 0, 0, 0) }, chispa: { value: new Vector3() } };
    this.camara = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.lienzo = new WebGLRenderTarget(2, 2, { depthBuffer: false }); this.escala = m.movil ? 0.42 : 0.5; this.tam = new Vector2();
    this.capas = new WebGLRenderTarget(2, 2, { depthBuffer: false }); this.nubes = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: CAPAS, uniforms: { ...this.u, capas: { value: null } }, depthTest: false, depthWrite: false })); this.nubes.frustumCulled = false; this.u.capas.value = this.capas.texture;
    this.cuadro = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, depthTest: false, depthWrite: false })); this.cuadro.frustumCulled = false;
    const listo = this.listo = new Vector4(), l = new TextureLoader(); this.cielos = [1, 2, 3, 4].map((n, i) => { const x = l.load(arte(`${m.base}juegos/viaje/cielo-${n}.webp`), () => { listo.setComponent(i, 1); m.mesa.pedir(); }); x.wrapS = RepeatWrapping; x.minFilter = LinearMipmapLinearFilter; return x; });
    const c = this.cielos; this.telon = new Mesh(this.cuadro.geometry, new ShaderMaterial({ vertexShader: VERT, fragmentShader: TELON, uniforms: { ...this.u, f: { value: this.lienzo.texture }, c1: { value: c[0] }, c2: { value: c[1] }, c3: { value: c[2] }, c4: { value: c[3] }, listo: { value: listo }, v1: { value: this.ruido }, v2: { value: this.ruido }, vivos: { value: (this.vivos = new Vector2()) } }, depthTest: false, depthWrite: false }));
    this.telon.frustumCulled = false; this.telon.renderOrder = -1000; m.mesa.mundo.add(this.telon); this.luz = new Vector3(); this.cA = new Color();
    this.peliculas = []; this.valle = new Lejania(m, this, { glsl: COMUN, base: m.base });
  }
  /** Cielo en movimiento, solo en el segundo mundo y tras 3 s seguidos en él: ni la entrada ni el paseo inicial de la cámara enseñan vídeo (es de 720p y se nota al lado del panorama).
   *  Sin él (red, ahorro, equipo lento) queda el panorama. */
  animar(dt) {
    const m = this.m, w = this.u.mundo.value; this.espera = w.y > 0.9 ? (this.espera || 0) + dt : 0; if (m.quieto || navigator.connection?.saveData) return;
    [0, w.y].forEach((k, i) => {
      const toca = k > 0.02 && (this.cada || 1) < 3 && (this.espera > 3 || this.vivos.getComponent(i) > 0); let x = this.peliculas[i];
      if (toca && !x) { x = this.peliculas[i] = document.createElement("video"); Object.assign(x, { muted: true, loop: true, playsInline: true, preload: "auto", src: `${m.base}juegos/viaje/cine-cielo-${i + 1}.mp4` }); x.onplaying = () => { if (x.tex || !this.telon.parent) return; x.tex = new VideoTexture(x); this.telon.material.uniforms[`v${i + 1}`].value = x.tex; }; }
      if (!x) return; if (toca && x.paused && !x.pide) { x.pide = true; x.play().catch(() => { x.roto = true; }).finally(() => { x.pide = x.roto || false; }); } else if (!toca && !x.paused) x.pause();
      const v = this.vivos.getComponent(i); this.vivos.setComponent(i, Math.max(0, Math.min(1, v + (x.tex && toca ? dt : -dt) * 0.8)));
    });
  }
  /** Fogonazo que ilumina las nubes: rayos y fuegos artificiales. */
  fogonazo(color, k = 0.5) { if (this.m.quieto) return; /* sin repintar, se quedaría encendido */ this.cA.set(color); this.luz.x = Math.min(0.8, this.luz.x + this.cA.r * k); this.luz.y = Math.min(0.8, this.luz.y + this.cA.g * k); this.luz.z = Math.min(0.8, this.luz.z + this.cA.b * k); }
  pintar(dt) {
    const m = this.m, r = m.mesa.renderer, u = this.u, c = m.cam; if (!c) return;
    const t = r.getDrawingBufferSize(this.tam), w = Math.max(2, Math.round(t.x * this.escala)), h = Math.max(2, Math.round(t.y * this.escala)); if (this.lienzo.width !== w || this.lienzo.height !== h) this.lienzo.setSize(w, h);
    // El giro se acumula sin saltos: la cámara puede dar varias vueltas
    const fi = c.fi + (m.arrastreFi || 0); if (this.fi == null) this.giro = 0; else { let d = fi - this.fi; d = Math.atan2(Math.sin(d), Math.cos(d)); this.giro += d; } this.fi = fi;
    const alto = m.altura || 0, R = Math.min(17, Math.max(9, c.d + 1)), asp = w / h; u.fi.value = this.giro; u.radio.value = R; u.alto.value = alto; u.asp.value = asp; this.valle.mover(this.giro, R, alto, 0.47 - alto * 0.13, m.mesa.camara.fov, asp);
    const s4 = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, a = s4((alto - 0.2) / 0.1), b = s4((alto - 0.45) / 0.1), d4 = s4((alto - 0.7) / 0.1); u.mundo.value.set(1 - a, a * (1 - b), b * (1 - d4), d4);
    this.animar(dt); this.va = (this.va || 0) + 1; this.pasado = (this.pasado || 0) + dt; if (this.va % (this.cada || 1) && this.lienzo.width === this.hecho) return; // en equipos lentos no se repinta en cada fotograma
    dt = this.pasado; this.pasado = 0; this.hecho = this.lienzo.width;
    this.luz.multiplyScalar(Math.exp(-dt * 5)); u.chispa.value.copy(this.luz);
    u.t.value = m.quieto ? 0 : m.t; u.hora.value = Math.max(m.hora, m.fiesta || 0); u.mal.value += ((m.tormenta || 0) - u.mal.value) * Math.min(1, dt * 4);
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; const cw = Math.round(w * 0.72) * 2, ch = Math.round(h * 0.72); if (this.capas.width !== cw || this.capas.height !== ch) this.capas.setSize(cw, ch); r.setRenderTarget(this.capas); r.render(this.nubes, this.camara); r.setRenderTarget(this.lienzo); r.render(this.cuadro, this.camara); r.setRenderTarget(null); r.shadowMap.autoUpdate = s;
  }
  soltar() { for (const x of this.peliculas) if (x) { x.pause(); x.tex?.dispose(); x.removeAttribute("src"); x.load(); } this.valle.soltar(); for (const c of this.cielos) c.dispose(); this.nubes.geometry.dispose(); this.nubes.material.dispose(); this.capas.dispose(); this.telon.removeFromParent(); this.telon.material.dispose(); this.cuadro.material.dispose(); this.cuadro.geometry.dispose(); this.lienzo.dispose(); this.ruido.dispose(); }
}
