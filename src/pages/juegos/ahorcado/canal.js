// El canal de la noche de los faroles (Ahorcado): ciudad pintada con agua viva, luces que titilan y farolillos que suben al cielo.
// Todo sale de una foto y de dos programas WebGL. Metas: luz (faroles que quedan, 0–1), gloria (palabras resueltas, 0–1).
const ruta = (f) => new URL(`${import.meta.env.BASE_URL}theme/sala/a2/${f}.webp`, document.baseURI).href; // absoluta: también se usa desde el CSS
export const FOTOS = { movil: ruta("fondo-movil"), ancha: ruta("paisaje") };
const N = 72;
export const VERT = `attribute vec2 p; varying vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `
precision highp float; varying vec2 v; uniform sampler2D uFoto; uniform vec4 uMarco; uniform float uT, uLuz, uGloria, uRafaga, uFiesta, uAgua, uFin, uClara, uFoma; uniform vec2 uRes;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main() {
  vec2 q = vec2(v.x, 1. - v.y) * uMarco.xy + uMarco.zw;
  // agua: más movida cuanto más cerca, y mucho más cuando llega una ráfaga
  float a = smoothstep(uAgua, uAgua + .12, q.y) * (1. - smoothstep(uFin - .02, uFin, q.y)), k = (.6 + a * 1.4) * (1. + uRafaga * 3.);
  // la barca y la barandilla (oscuras) no ondulan: solo el agua
  if (uClara > 1.) a *= .3;
  vec2 o = vec2(ru(vec2(q.x * 9., q.y * 90. - uT * 1.1)) - .5, (ru(vec2(q.x * 5. + 7., q.y * 46. + uT * .7)) - .5) * .5) * .013 * a * k;
  vec3 c = texture2D(uFoto, q + o).rgb;
  // la luna: la foto comprimida hace escalones ahí, se suaviza
  if (q.y < .5) { float lu = smoothstep(.3, .5, c.b) * smoothstep(.35, .6, c.g); if (lu > 0.) { vec3 m = c; for (int i = 0; i < 12; i++) { float an = float(i) * 2.4, r = .004 + .0011 * float(i); m += texture2D(uFoto, q + vec2(cos(an), sin(an) * uFoma) * r).rgb; } c = mix(c, m / 13., lu); } }
  float brillo = pow(ru(vec2(q.x * 26., q.y * 170. - uT * 1.6)), 7.) * a;
  // ventanas y faroles de la ciudad: titilan y dependen de los que siguen encendidos
  float calor = smoothstep(.16, .55, c.r - c.b * .85), tit = .9 + .16 * ru(vec2(floor(q.x * 34.) * 3.7, uT * 1.3 + floor(q.y * 40.))) - uRafaga * .5 * ru(vec2(q.x * 12., uT * 9.));
  float vida = mix(.34, 1., uLuz) * mix(.86, 1.16, uGloria) + uFiesta * .22;
  vec3 frio = vec3(dot(c, vec3(.4, .4, .2))) * vec3(.42, .56, 1.12);
  c = mix(frio, c, mix(.28, 1., uLuz));
  c = pow(c, vec3(1. / uClara)); c *= vida * mix(1., tit * 1.12, calor);
  c += vec3(1., .62, .3) * brillo * (.35 + .5 * uLuz + uFiesta);
  c = c / (1. + .55 * max(vec3(0.), c - .55)); // las luces fuertes no se queman
  // niebla baja sobre el canal
  float ni = ru(vec2(q.x * 3. - uT * .05, q.y * 9.)) * .6 + ru(vec2(q.x * 8. - uT * .09, q.y * 21.)) * .4;
  c += vec3(.36, .22, .42) * ni * .20 * exp(-pow((q.y - uAgua) * 9., 2.)) * (.5 + .5 * uLuz);
  c *= 1. - .5 * smoothstep(.45, 1.05, length((v - vec2(.5, .55)) * vec2(1.15, 1.)));
  c += (h(v * uRes + fract(uT)) - .5) * .014;
  gl_FragColor = vec4(c, 1.);
}`;
// Tipo 0: farolillo de papel que sube · tipo 1: hoja que cruza con la ráfaga
const VP = `
attribute vec4 s; uniform float uT, uTipo, uPx, uRafaga, uViento, uCuantos; uniform vec2 uRes; varying float g, a, t, b;
void main() {
  vec2 p; float tam; b = s.z; t = uTipo;
  if (uTipo < .5) {
    float y = fract(s.y + uT * (.010 + .016 * s.z)); p = vec2(s.x + sin(uT * .35 + s.w * 40.) * .02 + y * .05 + uRafaga * .03 * s.z, .34 + y * .78);
    tam = 8. + 34. * s.z * s.z; g = sin(uT * .8 + s.w * 30.) * .12 + uRafaga * .5; a = smoothstep(0., .10, y) * smoothstep(1., .85, y) * smoothstep(s.w - .04, s.w + .04, uCuantos) * (.55 + .45 * s.z);
  } else {
    float x = fract(s.x + uViento * (.55 + .7 * s.z)); p = vec2(1.1 - x * 1.2, s.y * .8 + .15 + sin(uViento * 7. + s.w * 20.) * .05);
    tam = 7. + 11. * s.z; g = uViento * 14. * (s.w - .5) + s.w * 9.; a = uRafaga * .9;
  }
  gl_Position = vec4(p * 2. - 1., 0., 1.); gl_PointSize = tam * uPx * (uTipo < .5 ? 2. : 1.);
}`;
const FP = `
precision highp float; varying float g, a, t, b; uniform float uT;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.; float s = sin(g), o = cos(g); p = vec2(p.x * o - p.y * s, p.x * s + p.y * o);
  if (t < .5) {
    p *= 2.; float w = mix(.40, .60, smoothstep(.75, -.45, p.y)) * sqrt(max(0., 1. - pow(max(0., (-p.y - .30) / .46), 2.)));
    float cuerpo = smoothstep(w, w - .07, abs(p.x)) * smoothstep(.76, .70, p.y) * step(-.76, p.y), llama = exp(-dot(p - vec2(0., .62), p - vec2(0., .62)) * vec2(2.6).x);
    vec3 c = mix(vec3(.80, .20, .07), vec3(1., .80, .38), clamp(llama * 1.25, 0., 1.)); c *= .86 + .14 * smoothstep(.0, .3, abs(abs(p.x / max(w, .01)) - .45));
    float halo = exp(-dot(p, p) * 1.5) * .34 * (.9 + .1 * sin(uT * 5. + b * 40.));
    gl_FragColor = vec4(c * cuerpo + vec3(1., .5, .2) * halo * (1. - cuerpo), cuerpo * .94) * a;
  } else { p.y *= 1.5; float f = smoothstep(.34, .2, abs(p.y) + p.x * p.x * .42); gl_FragColor = vec4(mix(vec3(.62, .16, .18), vec3(.98, .55, .42), p.x * .5 + .5), 1.) * f * a; }
}`;

/** Compila un programa; `u.uX` busca su uniforme una sola vez */
export function programa(gl, v, f, at) {
  const p = gl.createProgram();
  for (const [tipo, txt] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, at); gl.linkProgram(p);
  return { p, u: new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(p, n))) }) };
}
export const lista = (gl, d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };

/** También es la base del patio del Palacio de las palabras (palacio/patio.js) */
export class Canal {
  constructor(lienzo, { quieto, rutas = FOTOS }) {
    const gl = lienzo.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) throw new Error("sin WebGL");
    Object.assign(this, { lienzo, gl, quieto, rutas, t: 20, meta: { luz: 1, gloria: 0 }, val: { luz: 1, gloria: 0 }, rafaga: 0, viento: 0, fiesta: 0, fotos: {}, escala: 1, lentos: 0 });
    this.montar();
    this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(lienzo.parentElement);
    this.alVer = () => { this.antes = 0; this.pedir(); };
    this.alPerder = (e) => { e.preventDefault(); this.perdido = true; };
    this.alVolver = () => { this.perdido = false; this.fotos = {}; this.montar(); this.medir(); };
    document.addEventListener("visibilitychange", this.alVer);
    lienzo.addEventListener("webglcontextlost", this.alPerder); lienzo.addEventListener("webglcontextrestored", this.alVolver);
    this.medir();
  }
  montar() {
    const gl = this.gl;
    this.fondo = programa(gl, VERT, FRAG, "p"); this.polvo = programa(gl, VP, FP, "s");
    this.cuadro = lista(gl, [-1, -1, 3, -1, -1, 3]);
    this.semillas = lista(gl, Array.from({ length: N * 4 }, (_, i) => { const x = Math.sin((i + 1) * 78.233) * 43758.5453; return x - Math.floor(x); }));
    gl.enableVertexAttribArray(0);
  }
  foto() {
    const cual = this.vertical ? "movil" : "ancha", ya = this.fotos[cual];
    if (ya) return ya.lista ? ya : null;
    const f = (this.fotos[cual] = { lista: false }), img = new Image();
    img.decoding = "async"; img.src = this.rutas[cual];
    img.decode().then(() => {
      if (this.muerto || this.perdido) return;
      const gl = this.gl; f.tex = gl.createTexture(); f.w = img.width; f.h = img.height;
      gl.bindTexture(gl.TEXTURE_2D, f.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      f.lista = true; this.pedir();
    }).catch(() => {});
    return null;
  }
  medir() {
    const { clientWidth: w, clientHeight: h } = this.lienzo.parentElement; if (!w || !h) return;
    this.vertical = w / h < 0.95; this.px = Math.min(devicePixelRatio || 1, 1.6) * this.escala;
    this.lienzo.width = Math.round(w * this.px); this.lienzo.height = Math.round(h * this.px); this.pedir();
  }
  poner(m) { Object.assign(this.meta, m); if (this.quieto) Object.assign(this.val, this.meta); this.pedir(); }
  soplar() { if (!this.quieto) this.rafaga = 1; }
  celebrar() { if (!this.quieto) this.fiesta = 1; }
  pedir() { if (!this.raf && !this.muerto) this.raf = requestAnimationFrame((t) => this.paso(t)); }
  paso(t) {
    this.raf = 0; if (this.muerto || this.perdido || document.hidden) return;
    const crudo = this.antes ? (t - this.antes) / 1000 : 0.016, dt = Math.min(0.05, crudo); this.antes = t;
    // Aparato justo: baja la resolución del fondo antes que perder fluidez
    if (crudo > 0.03 && crudo < 0.4) { if (++this.lentos > 40 && this.escala > 0.5) { this.escala *= 0.72; this.lentos = 0; this.medir(); } } else this.lentos = Math.max(0, this.lentos - 1);
    if (!this.quieto) {
      this.t += dt; for (const k of ["luz", "gloria"]) this.val[k] += (this.meta[k] - this.val[k]) * Math.min(1, dt * 2.6);
      this.rafaga *= Math.exp(-dt * 1.5); this.viento += dt * (0.1 + this.rafaga); this.fiesta *= Math.exp(-dt * 1.1); this.avanzar?.(dt);
    }
    this.pintar(); if (!this.quieto) this.pedir();
  }
  pintar() {
    const f = this.foto(); if (!f) return;
    const gl = this.gl, { width: W, height: H } = this.lienzo, { u } = this.fondo, r = W / H, rf = f.w / f.h, mx = Math.min(1, r / rf), my = Math.min(1, rf / r);
    gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(this.fondo.p); gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cuadro); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform4f(u.uMarco, mx, my, (1 - mx) * 0.55, (1 - my) * 0.6); gl.uniform2f(u.uRes, W, H);
    gl.uniform1f(u.uAgua, this.vertical ? 0.56 : 0.76); gl.uniform1f(u.uFin, this.vertical ? 1.1 : 0.9);
    gl.uniform1f(u.uFoma, rf); gl.uniform1f(u.uClara, this.vertical ? 1 : 1.16); gl.uniform1f(u.uT, this.t); gl.uniform1f(u.uLuz, this.val.luz); gl.uniform1f(u.uGloria, this.val.gloria); gl.uniform1f(u.uRafaga, this.rafaga); gl.uniform1f(u.uFiesta, this.fiesta);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const p = this.polvo.u; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.polvo.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.semillas); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1f(p.uT, this.t); gl.uniform1f(p.uPx, this.px * (this.vertical ? 1 : 1.35)); gl.uniform1f(p.uRafaga, this.rafaga); gl.uniform1f(p.uViento, this.viento); gl.uniform2f(p.uRes, W, H);
    gl.uniform1f(p.uCuantos, 0.12 + 0.88 * Math.min(1, this.val.gloria + this.fiesta * 0.25));
    gl.uniform1f(p.uTipo, 0); gl.drawArrays(gl.POINTS, 0, this.vertical ? 44 : N);
    if (this.rafaga > 0.03) { gl.uniform1f(p.uTipo, 1); gl.drawArrays(gl.POINTS, 0, 40); }
    this.lienzo.classList.add("esta-lista");
  }
  cerrar() {
    this.muerto = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); document.removeEventListener("visibilitychange", this.alVer);
    this.lienzo.removeEventListener("webglcontextlost", this.alPerder); this.lienzo.removeEventListener("webglcontextrestored", this.alVolver);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
