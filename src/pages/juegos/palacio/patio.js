// El patio del Palacio de las palabras: de noche está a oscuras y cada palabra lanza una onda de luz que enciende faroles y
// ventanas, del salón hacia fuera. Metas: luz (cuánto palacio arde, 0–1) y gloria (cámara: 0 entrada, 1 partida).
import { Canal, VERT, lista, programa } from "../ahorcado/canal.js";
const ruta = (f) => new URL(`${import.meta.env.BASE_URL}theme/sala/b2/${f}.webp`, document.baseURI).href;
export const FOTOS_PATIO = { movil: ruta("fondo-movil"), ancha: ruta("fondo") };
const POLVO = 60, CHISPAS = 130, COHETES = 5;
const FRAG = `
precision highp float; varying vec2 v; uniform sampler2D uFoto; uniform vec4 uMarco; uniform vec2 uRes, uDe, uSalon; uniform float uT, uLuz, uOnda, uFuerza, uAgua, uForma, uFiesta;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float farol(vec3 c) { return smoothstep(.50, .66, dot(c, vec3(.35, .5, .15))) * smoothstep(.2, .38, c.r - c.b); }
void main() {
  vec2 q = vec2(v.x, 1. - v.y) * uMarco.xy + uMarco.zw;
  // el suelo mojado tiembla
  float a = smoothstep(uAgua, uAgua + .1, q.y);
  q += vec2(ru(vec2(q.x * 12., q.y * 80. - uT * .9)) - .5, ru(vec2(q.x * 6., q.y * 50. + uT * .6)) - .5) * .006 * a;
  vec3 c = texture2D(uFoto, q).rgb;
  float m = farol(c), halo = 0.;
  for (int i = 0; i < 10; i++) { float an = float(i) * 2.4, r = .004 + .0024 * float(i); halo += farol(texture2D(uFoto, q + vec2(cos(an), sin(an) * uForma) * r).rgb) * (1. - float(i) * .07); }
  halo /= 6.5;
  // la luz se abre desde el salón; el borde es irregular, farol a farol
  float d = length((q - uSalon) * vec2(uForma, 1.)) * 1.15 + (ru(q * vec2(17., 9.) + 3.) - .5) * .34;
  float L = smoothstep(0., .2, uLuz * 1.45 - d);
  float lum = dot(c, vec3(.34, .5, .16));
  vec3 noche = lum * vec3(.27, .34, .64) * (.72 + .5 * lum); noche = mix(noche, noche * .55, m); noche += smoothstep(.6, .78, lum) * smoothstep(.3, .12, c.r - c.b) * step(q.y, .3) * vec3(.62, .66, .74);
  float tit = .93 + .12 * ru(vec2(floor(q.x * 40.), uT * 1.6 + floor(q.y * 30.)));
  vec3 dia = c * mix(1.02, 1.34 * tit, m) + vec3(1., .5, .16) * halo * .34 * tit;
  c = mix(noche, dia, L);
  // onda: sale de la palabra y prende lo que toca
  vec2 e = (vec2(v.x, 1. - v.y) - uDe) * vec2(uRes.x / uRes.y, 1.);
  float an = exp(-pow((length(e) - uOnda) * 7., 2.)) * uFuerza;
  c += (c * 1.5 + vec3(.42, .24, .07) * (.25 + lum) + vec3(1., .6, .2) * (m + halo) * .8) * an;
  c += vec3(.5, .2, .08) * uFiesta * .22 * (1. - v.y * .5);
  float ni = ru(vec2(q.x * 3. - uT * .04, q.y * 8.)) * .6 + ru(vec2(q.x * 7. - uT * .08, q.y * 19.)) * .4;
  c += mix(vec3(.10, .12, .26), vec3(.34, .16, .20), L) * ni * .24 * exp(-pow((q.y - uAgua) * 7., 2.));
  c *= 1. - .42 * smoothstep(.45, 1.05, length((v - .5) * vec2(1.1, 1.)));
  c = c / (1. + .5 * max(vec3(0.), c - .6)); c += (h(v * uRes + fract(uT)) - .5) * .014;
  gl_FragColor = vec4(c, 1.);
}`;
// Tipo 0: ascuas doradas que suben · tipo 1: chispas de un cohete
const VP = `
attribute vec4 s; uniform float uT, uTipo, uPx, uLuz, uC; uniform vec2 uO; uniform vec2 uRes; varying float a; varying vec3 c;
void main() {
  vec2 p; float tam;
  if (uTipo < .5) {
    float y = fract(s.y + uT * (.012 + .02 * s.z)); p = vec2(s.x + sin(uT * .5 + s.w * 40.) * .025, y); tam = 3. + 5. * s.z * s.z;
    a = smoothstep(0., .1, y) * smoothstep(1., .6, y) * (.35 + .65 * uLuz) * (.5 + .5 * sin(uT * (1. + s.w * 2.) + s.x * 50.)); c = vec3(1., .72, .32);
  } else {
    float an = s.x * 6.2832, z = s.y * 2. - 1., r = sqrt(1. - z * z), k = 1. - exp(-2.6 * uC); p = uO + vec2(cos(an) * r * uRes.y / uRes.x, z) * k * (.19 + .05 * s.z); p.y -= uC * uC * .05;
    tam = (5. + 4. * s.w) * (1. - uC * .3); a = smoothstep(0., .04, uC) * smoothstep(1.7, .5, uC) * (uC > .7 ? .5 + .5 * sin(uC * 60. + s.w * 40.) : 1.); c = mix(vec3(1., .92, .7), mix(vec3(1., .28, .2), vec3(1., .72, .2), step(.5, fract(uO.x * 7.))), smoothstep(.05, .5, uC));
  }
  gl_Position = vec4(p * 2. - 1., 0., 1.); gl_PointSize = tam * uPx * 2.4;
}`;
const FP = `precision mediump float; varying float a; varying vec3 c; void main() { float d = length(gl_PointCoord * 2. - 1.); float g = exp(-d * d * 5.) + .8 * smoothstep(.28, .1, d); gl_FragColor = vec4(c * g * a * smoothstep(1., .7, d), 0.); }`;

export class Patio extends Canal {
  constructor(lienzo, { quieto }) {
    super(lienzo, { quieto, rutas: FOTOS_PATIO });
    Object.assign(this, { onda: 9, fuerza: 0, de: [0.5, 0.5], cohetes: [] });
  }
  montar() {
    const gl = this.gl;
    this.fondo = programa(gl, VERT, FRAG, "p"); this.polvo = programa(gl, VP, FP, "s");
    this.cuadro = lista(gl, [-1, -1, 3, -1, -1, 3]);
    this.semillas = lista(gl, Array.from({ length: CHISPAS * 4 }, (_, i) => { const x = Math.sin((i + 1) * 78.233) * 43758.5453; return x - Math.floor(x); }));
    gl.enableVertexAttribArray(0);
  }
  /** x, y en 0–1 de la pantalla */
  prender(x, y, fuerza = 1) { if (this.quieto) return; this.de = [x, y]; this.onda = 0; this.fuerza = fuerza; this.pedir(); }
  fuegos() {
    if (this.quieto) return;
    for (let i = 0; i < 9; i++) this.cohetes.push({ x: 0.12 + ((i * 0.37) % 0.78), y: 0.66 + ((i * 0.23) % 0.26), t: -0.25 - i * 0.55 });
    this.pedir();
  }
  avanzar(dt) {
    this.onda += dt * 0.95; this.fuerza *= Math.exp(-dt * 1.15);
    for (const c of this.cohetes) { const antes = c.t; c.t += dt; if (antes < 0 && c.t >= 0) this.fiesta = 0.7; }
    this.cohetes = this.cohetes.filter((c) => c.t < 1.7);
  }
  pintar() {
    const f = this.foto(); if (!f) return;
    const gl = this.gl, { width: W, height: H } = this.lienzo, { u } = this.fondo, r = W / H, rf = f.w / f.h, mov = this.vertical;
    // Cámara: en la partida se acerca al salón para que se vea junto al tablero
    const k = this.val.gloria, z = 1 - k * (mov ? 0.36 : 0.2), mx = Math.min(1, r / rf) * z, my = Math.min(1, rf / r) * z;
    const px = mov ? (1 - mx) * 0.5 : (1 - mx) * (0.6 - 0.6 * k), py = mov ? (1 - my) * (0.5 + 0.45 * k) : (1 - my) * 0.3;
    gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(this.fondo.p); gl.bindTexture(gl.TEXTURE_2D, f.tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cuadro); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform4f(u.uMarco, mx, my, px, py); gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uDe, ...this.de); gl.uniform2f(u.uSalon, mov ? 0.5 : 0.62, mov ? 0.52 : 0.5);
    for (const [n, x] of [["uT", this.t], ["uLuz", this.val.luz], ["uOnda", this.onda], ["uFuerza", this.fuerza], ["uAgua", mov ? 0.68 : 0.8], ["uForma", rf], ["uFiesta", this.fiesta]]) gl.uniform1f(u[n], x);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const p = this.polvo.u; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(this.polvo.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.semillas); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1f(p.uT, this.t); gl.uniform1f(p.uPx, this.px); gl.uniform1f(p.uLuz, this.val.luz); gl.uniform2f(p.uRes, W, H);
    gl.uniform1f(p.uTipo, 0); gl.drawArrays(gl.POINTS, 0, mov ? POLVO / 2 : POLVO);
    gl.uniform1f(p.uTipo, 1);
    for (const c of this.cohetes.filter((x) => x.t > 0).slice(0, COHETES)) { gl.uniform2f(p.uO, c.x, c.y); gl.uniform1f(p.uC, c.t); gl.drawArrays(gl.POINTS, 0, CHISPAS); }
    this.lienzo.classList.add("esta-lista");
  }
}
