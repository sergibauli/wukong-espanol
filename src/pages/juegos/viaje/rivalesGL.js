// v67 · Los dos rivales del VS, vivos: respiran, se mecen y aprietan el puño, arden a lenguas en su propio fuego o hielo y reciben en el filo la luz del contrario.
// Un solo lienzo WebGL2 para los dos, encima del vídeo y debajo de los nombres. Sin WebGL2, Versus.jsx deja los dibujos de siempre.
import { ruidoBase } from "./tamborGL.js";

const VERT = `#version 300 es
in vec2 p; uniform vec2 med; uniform vec4 zona; out vec2 P; void main(){ P = zona.xy + (p * .5 + .5) * zona.zw; gl_Position = vec4(P.x / med.x * 2. - 1., 1. - P.y / med.y * 2., 0., 1.); }`;
// `caja`: dónde cae el dibujo con su margen (x, y, ancho, alto) · `k`: 0 fuego, 1 hielo · `x`: segundos desde que entra · `y`: segundos desde que cae el VS
const FRAG = /* glsl */ `#version 300 es
precision highp float; in vec2 P; out vec4 sale; uniform sampler2D ser, ruido; uniform vec4 caja; uniform float k, x, y, t, m, lado;
float vn(vec2 p){ return texture(ruido, p).r; } float vl(vec2 p){ return clamp((textureLod(ruido, p, 3.2).r - .5) * 1.5 + .5, 0., 1.); } // vl: sin grano, para formas grandes
vec3 llama(float v, float q){ vec3 f = mix(mix(vec3(.45, .03, 0.), vec3(1., .32, .03), smoothstep(0., .5, v)), vec3(1., .86, .45), smoothstep(.5, 1., v)), h = mix(mix(vec3(.02, .07, .5), vec3(.08, .45, 1.), smoothstep(0., .5, v)), vec3(.72, .95, 1.), smoothstep(.5, 1., v)); return mix(f, h, q); }
void main(){
  float ent = 1. - pow(1. - clamp(x / .30, 0., 1.), 3.), vel = pow(1. - clamp(x / .30, 0., 1.), 2.), cae = x > .26 ? exp(-(x - .26) * 7.) * cos((x - .26) * 19.) : 0., gol = y > 0. ? exp(-y * 6.) : 0., gb = y > 0. ? gol * cos(y * 23.) : 0.;
  vec2 u = (P - caja.xy) / caja.zw; u.x -= lado * ((1. - ent) * 1.35 + gb * .045); if (lado < 0.) u.x = 1. - u.x; // en el dibujo, el puño siempre queda a la izquierda
  // El cuerpo: pesa en los pies y se mueve más cuanto más arriba
  float a = clamp((.86 - u.y) / .72, 0., 1.), resp = sin(t * 3.3 + k * 1.7), sy = 1. + .017 * resp - .13 * cae - .05 * gb; vec2 w = u; w.y = .86 - (.86 - u.y) / sy; w.x = .5 + (u.x - .5) * (1. + .012 * resp * a + (sy - 1.) * .6);
  w.x += a * a * (.020 * sin(t * 1.9 + k * 2.4) + .05 * cae + .05 * gb); float del = smoothstep(.52, .16, w.x) * smoothstep(.10, .5, a) * smoothstep(1., .7, a); w += vec2(.018 * sin(t * 4.1 + 1.), .012 * sin(t * 4.1)) * del; w += vec2(vn(vec2(w.y * .9, t * .45 + k)) - .5, 0.) * .022 * a * a; w.y += (vn(vec2(w.x * .8, t * .5)) - .5) * .014 * a * a;
  vec4 c = vec4(0.); if (vel > .01) { float ju = fract(sin(dot(P, vec2(12.99, 78.23))) * 43758.5); for (int i = 0; i < 10; i++) { float f = float(i) + ju; c += texture(ser, w + vec2(f * vel * .042, 0.)) * (1. - f / 11.); } c /= 5.4; c = min(c, 1.); } else c = texture(ser, w, -.4);
  // El fuego: cada punto mira hacia abajo y hacia dentro, por un camino que serpentea, a qué distancia queda el contorno (dis). Las lenguas, estrechas, llegan más o menos lejos según un ruido que sube; dentro llevan hebras y se apagan sin borde
  float n1 = vl(vec2(w.x * .8 + k * .37, w.y * .5 + t * .42)), n2 = vl(vec2(w.x * 1.9 + .2, w.y * 1.3 + t * .85)), dis = 0., ll = 0., v = 0.; const float LEJOS = .34;
  if (c.a < .985) { vec2 sen = vec2(-(w.x - .5) * .70 + (n1 - .5) * 1.1 + (n2 - .5) * .55, 1.); for (int i = 0; i < 14; i++) { float h = (float(i) + .5) / 14. * LEJOS; dis += 1. - smoothstep(.10, .85, textureLod(ser, w + sen * h, 3.3 + 3.5 * h).a); } dis /= 14.;
    float x1 = w.x * 2.1 + (n1 - .5) * .55 + (n2 - .5) * .18, le = vl(vec2(x1, w.y * .22 + t * .55)), le2 = vl(vec2(x1 * 2.3 + .4, w.y * .5 + t * 1.05)), al = .07 + 1.05 * pow(clamp(le * .72 + le2 * .5 - .16, 0., 1.), 1.7), f = clamp(1. - dis / al, 0., 1.); // al: hasta dónde llega la lengua en esta columna
    float heb = vl(vec2(w.x * 4.6 + (n2 - .5) * .9 + (n1 - .5), w.y * .75 + t * 1.3)), heb2 = vn(vec2(w.x * 5.5 + (n2 - .5) * 1.2, w.y * .9 + t * 1.75)), ve = heb * .62 + heb2 * .38; v = pow(f, 1.25) * (.42 + .95 * ve); ll = smoothstep(0., .62, f * (.30 + 1.25 * ve) - .06 * (1. - f)) * smoothstep(1., .55, dis) * smoothstep(.97, .78, u.y) * mix(.45, 1., smoothstep(.25, .6, ve)); }
  float s2 = textureLod(ser, w + vec2(0., .02), 5.4).a, viva = (.88 + .5 * gol + .4 * exp(-max(x - .2, 0.) * 5.)) * ent, hal = s2 * s2 * .20 * smoothstep(0., .25, min(u.x, 1. - u.x)) * smoothstep(1., .82, u.y); vec3 fu = llama(v, k) * ll * viva + mix(vec3(1., .26, .04), vec3(.05, .34, 1.), k) * hal * viva; float af = clamp(ll * .70 + hal * .8, 0., 1.) * min(viva, 1.);
  { vec2 g = vec2(u.x * 11., u.y * 9. + t * 1.9 + sin(u.x * 9. + t) * .3), nn = floor(g); float h1 = fract(sin(dot(nn, vec2(127.1, 311.7))) * 43758.5), h2 = fract(h1 * 57.3); vec2 e = fract(g) - vec2(.25 + .5 * h1, .25 + .5 * h2); float ch = exp(-dot(e, e) * (260. - 160. * h2)) * step(.66, h1) * smoothstep(.05, .35, textureLod(ser, w + vec2(0., .10), 6.).a); fu += llama(.75 + .3 * h2, k) * ch * viva * (.6 + .4 * sin(t * 9. + h1 * 40.)); } // chispas que se sueltan
  // La luz: propia por la espalda, la del contrario por delante, y los pies en la sombra
  vec3 b = c.a > .004 ? c.rgb / c.a : vec3(0.); float d1 = textureLod(ser, w + vec2(.030, -.014), 3.2).a, d2 = textureLod(ser, w + vec2(-.030, -.008), 3.2).a, fl = .85 + .3 * vn(vec2(t * .8, w.y * .5)); vec3 mio = mix(vec3(1., .46, .10), vec3(.18, .58, 1.), k), otro = mix(vec3(.24, .60, 1.), vec3(1., .50, .16), k);
  float vol = textureLod(ser, w, 5.5).a; b = pow(b, vec3(1.10)) * mix(vec3(.74), vec3(.98), smoothstep(.95, .25, u.y)); b *= mix(vec3(1.), mix(vec3(1.10, .93, .80), vec3(.82, .95, 1.14), k), .75); b += mio * pow(clamp(1. - d1, 0., 1.), 1.9) * .92 * fl + otro * pow(clamp(1. - d2, 0., 1.), 2.2) * (.62 + 1.1 * gol) * fl; b += mio * .10 * (1. - vol); b = mix(b, mio * .22, smoothstep(.76, .92, u.y) * .6); b += vec3(1., .96, .9) * gol * .28;
  vec3 r = fu * (1. - c.a) + min(b, 1.) * c.a; float al = c.a + af * (1. - c.a);
  // Polvo al plantarse
  float z = max(x - .24, 0.); vec2 e = (u - vec2(.5, .87)) * vec2(1., 2.6); float pr = length(e), po = z > 0. ? smoothstep(.16, .0, abs(pr - .10 - .42 * (1. - exp(-z * 4.)))) * exp(-z * 3.2) * smoothstep(.30, .72, vn(u * vec2(1.4, 2.4) + vec2(0., z * .3))) * smoothstep(.0, .12, min(u.x, 1. - u.x)) * smoothstep(1., .90, u.y) : 0.; r = mix(r, mix(vec3(.90, .52, .30), vec3(.50, .70, 1.), k), po * .8); al = max(al, po * .8);
  sale = vec4(r, al); }`;

export class Rivales {
  /** `seres`: [{ img, caja: [x, y, ancho, alto] }] en píxeles CSS del lienzo; el primero va con el fuego y mira a la derecha. Lanza un error si no hay WebGL2. */
  constructor(lienzo, seres) {
    const gl = (this.gl = lienzo.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })); if (!gl) throw new Error("sin WebGL2"); this.lienzo = lienzo;
    const p = gl.createProgram(); for (const [c, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const x = gl.createShader(c); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`rivales: ${gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" ")}`);
    gl.useProgram(p); const u = (this.u = {}); for (const n of ["med", "zona", "caja", "k", "x", "y", "t", "m", "lado", "ser", "ruido"]) u[n] = gl.getUniformLocation(p, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = (i, borde) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, borde], [gl.TEXTURE_WRAP_T, borde]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
    tex(2, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, ruidoBase()); gl.generateMipmap(gl.TEXTURE_2D); gl.uniform1i(u.ruido, 2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    // Cada dibujo, en un cuadrado con aire alrededor: así el aura y el filo no se cortan
    this.seres = seres.map(({ img, caja: [x, y, w, h] }, i) => { const L = 640, l = document.createElement("canvas"), c = l.getContext("2d"), e = Math.min((L * 0.72) / img.naturalWidth, (L * 0.72) / img.naturalHeight), a = img.naturalWidth * e, b = img.naturalHeight * e; l.width = l.height = L; c.imageSmoothingQuality = "high"; c.drawImage(img, (L - a) / 2, L * 0.86 - b, a, b); tex(i, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l); gl.generateMipmap(gl.TEXTURE_2D);
      const f = Math.min(w / a, h / b), T = L * f; return [x + w / 2 - T / 2, y + h - T * 0.86, T, T]; }); // `contain`, con los pies en el borde de abajo
    const W = (this.W = lienzo.clientWidth), H = (this.H = lienzo.clientHeight), d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1.3e6 / (W * H))); lienzo.width = Math.round(W * d); lienzo.height = Math.round(H * d); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  /** `x`: segundos desde que entran · `y`: desde que cae el VS (negativo, todavía no). */
  pintar(x, y) {
    const { gl, u, W, H } = this; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.med, W, H); gl.uniform1f(u.m, Math.min(W, H)); gl.uniform1f(u.y, y); gl.uniform1f(u.t, x + 3);
    this.seres.forEach((c, i) => { const xi = x - i * 0.1; if (xi <= 0) return; gl.uniform1i(u.ser, i); gl.uniform4f(u.caja, ...c); gl.uniform4f(u.zona, c[0] - (i ? 0 : c[2] * 1.4), c[1] - c[3] * 0.25, c[2] * 2.4, c[3] * 1.25); gl.uniform1f(u.k, i); gl.uniform1f(u.lado, i ? 1 : -1); gl.uniform1f(u.x, xi); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
  }
  soltar() { this.gl?.getExtension("WEBGL_lose_context")?.loseContext(); this.gl = null; this.lienzo.width = this.lienzo.height = 1; }
}
