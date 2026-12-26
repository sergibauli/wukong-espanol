// v39 · UNO · la furia de los cuatro mundos: capa transparente por delante de la mesa. Cada color golpea con su elemento
// (rojo cometa de fuego, verde vendaval de hojas, azul ola, amarillo rayo) y al ganar estallan fuegos artificiales.
// Un solo rectángulo de WebGL que únicamente trabaja mientras dura el efecto. Con «menos movimiento» no se crea.
import { PintorDragon } from "./dragon.js";
const TIPO = { red: 0, green: 1, blue: 2, yellow: 3 };
const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
const FRAG = `
precision highp float;
uniform vec2 uRes, uA, uB; uniform float uE, uTipo, uModo, uR, uT;
float az(float n) { return fract(sin(n * 78.233) * 43758.5453); }
float az2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1, 0)), f.x), mix(az2(i + vec2(0, 1)), az2(i + 1.), f.x), f.y); }
float fbm(vec2 p) { return ru(p) * .55 + ru(p * 2.1 + 5.) * .28 + ru(p * 4.3 + 9.) * .17; }
vec3 fuego(float k) { return vec3(1.7, 1.15, .75) * vec3(smoothstep(.0, .45, k), smoothstep(.22, .85, k), smoothstep(.6, 1.15, k)); }
mat2 gira(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
vec3 tono() { return uTipo < .5 ? vec3(1., .42, .1) : uTipo < 1.5 ? vec3(.62, 1., .3) : uTipo < 2.5 ? vec3(.3, .82, 1.) : vec3(1., .84, .36); }
float hoja(vec2 q, float a, float giro) { q = gira(a) * q; q.y /= .25 + .75 * abs(cos(giro)); float f = .32 * (1. - q.x * q.x); return smoothstep(f, f - .16, abs(q.y)) * step(abs(q.x), 1.) * (.72 + .28 * smoothstep(.02, .07, abs(q.y))); }
vec4 mas(vec4 a, vec3 c) { return vec4(a.rgb + c, a.a); }
vec4 sobre(vec4 a, vec3 c, float k) { return vec4(mix(a.rgb, c, k), max(a.a, k)); }
// Estallido del elemento en el origen de q; e: 0..1; R: radio que alcanza
vec4 estalla(vec2 q, float e, float R) {
  vec4 s = vec4(0.); if (e <= 0. || e >= 1.) return s;
  float l = length(q) / R, an = atan(q.y, q.x), x = 1. - pow(1. - e, 3.), fin = 1. - smoothstep(.45, 1., e);
  s = mas(s, tono() * exp(-l * l * 9.) * pow(1. - e, 5.) * 2.6);                                  // fogonazo
  if (uTipo < .5) {
    float n = fbm(vec2(an * 2.6, l * 3.2 - e * 5.)) , d = l - x * .92, k = (n * 1.7 - .35) * smoothstep(.42, .0, abs(d + .12)) * fin + .25 * exp(-d * d * 60.) * fin;
    s = mas(s, fuego(k));
    float c = floor((an + 3.1416) / 6.2832 * 34.), h = az(c + 3.), r2 = x * (.55 + .8 * h), da = fract((an + 3.1416) / 6.2832 * 34.) - .5; s = mas(s, vec3(1.5, .9, .35) * exp(-pow(da * l * 9., 2.) - pow((l - r2) * 11., 2.)) * fin);
  } else if (uTipo < 1.5) {
    float g = sin(an * 3. + l * 11. - e * 17.) * .5 + .5; s = mas(s, vec3(.75, 1., .62) * pow(g, 14.) * smoothstep(.45, .0, abs(l - x * .8)) * fin * .55);
    for (float i = 0.; i < 16.; i++) { float h = az(i + 1.), a = i / 16. * 6.2832 + e * 2.6 * (1.3 - h), r = R * x * (.35 + .8 * h); vec2 c = vec2(cos(a), sin(a)) * r - vec2(0., e * e * R * .25), w = (q - c) / (R * (.10 + .10 * h)); if (dot(w, w) < 1.6) s = sobre(s, mix(vec3(.10, .42, .12), vec3(.62, .85, .18), h), hoja(w, e * 9. * (h - .5) + i, e * 14. + i) * fin); }
  } else if (uTipo < 2.5) {
    float o = ru(vec2(an * 5., e * 4.)) * .16 + ru(vec2(an * 15., e * 7.)) * .06, d = l - x * .86 - o + .1, cr = smoothstep(.05, -.02, d) * smoothstep(-.34, -.02, d);
    s = sobre(s, mix(vec3(.02, .26, .62), vec3(.80, .97, 1.), clamp(smoothstep(-.09, .02, d) + .5 * smoothstep(.10, .0, abs(fbm(q / R * 4. + e * 2.) - .5)), 0., 1.)), cr * fin * (.35 + .6 * smoothstep(-.3, .0, d)));
    for (float i = 0.; i < 18.; i++) { float h = az(i + 4.), a = h * 6.2832, r = R * x * (.6 + .75 * az(i + 9.)); vec2 c = vec2(cos(a), sin(a)) * r + vec2(0., R * (.7 * e - 1.1 * e * e)), w = (q - c) / (R * (.022 + .04 * h)); float m = dot(w, w); if (m < 1.) s = sobre(s, mix(vec3(.25, .72, 1.), vec3(1.), smoothstep(.5, .0, length(w - vec2(-.3, .35)))), .85 * fin * smoothstep(1., .7, m)); }
  } else {
    float ra = pow(.5 + .5 * sin(an * 9. + e * 2.), 10.) + .6 * pow(.5 + .5 * sin(an * 14. - e * 3. + 1.), 16.); s = mas(s, vec3(1.3, 1.02, .5) * ra * smoothstep(x * 1.05, x * .25, l) * fin * .9);
    float d = l - x * .9; s = mas(s, vec3(1.4, 1., .4) * exp(-d * d * 900.) * fin);
    for (float i = 0.; i < 5.; i++) { float a = i * 1.2566 + az(i + floor(uT * 14.)) * .9; vec2 w = gira(a) * q / R; float z = (ru(vec2(w.x * 9., i * 7. + floor(uT * 22.))) - .5) * .28 * smoothstep(0., .3, w.x); s = mas(s, vec3(1.5, 1.25, .75) * .011 / (abs(w.y - z) + .007) * step(0., w.x) * smoothstep(x, x * .5, w.x) * fin * fin); }
  }
  return s;
}
// El elemento vuela de A a B; h: por dónde va la cabeza (0..1), v: lo que queda de fuerza
vec4 vuela(vec2 p, float h, float v) {
  vec4 s = vec4(0.); vec2 ab = uB - uA; float L = length(ab); vec2 u = ab / L, n = vec2(-u.y, u.x), q = p - uA; float x = dot(q, u) / L, arco = sin(clamp(x, 0., 1.) * 3.1416) * L * .13, y = (dot(q, n) - arco) / uR, cola = h - .55, dentro = smoothstep(cola, h, x) * step(x, h + .02);
  vec2 cab = p - (uA + ab * h + n * sin(h * 3.1416) * L * .13); float lc = length(cab) / uR;
  if (uTipo < .5) { float an = .30 * dentro + .02, k = (1. - smoothstep(0., an, abs(y + (fbm(vec2(x * L / uR * 3. - uT * 5., uT)) - .5) * .28 * (1. - dentro * .5)))) * (.45 + fbm(vec2(x * L / uR * 4. - uT * 9., y * 5.))) * dentro; s = mas(s, fuego(k * 1.15) * v); s = mas(s, fuego(1.25 * exp(-lc * lc * 22.)) * v); }
  else if (uTipo < 1.5) { for (float i = 0.; i < 3.; i++) { float z = sin(x * L / uR * 5. - uT * 11. + i * 2.1) * .26 * dentro; s = mas(s, vec3(.8, 1., .66) * max(0., .007 / (abs(y - z) + .008) - .03) * dentro * dentro * smoothstep(h + .02, h - .06, x) * v); } for (float i = 0.; i < 15.; i++) { float f = h - .5 * az(i + 2.), a = i * 2.4 + uT * 9.; if (f < 0.) continue; vec2 c = uA + ab * f + n * (sin(f * 3.1416) * L * .13 + sin(a) * uR * .3 * (.3 + az(i))), w = (p - c) / (uR * (.09 + .09 * az(i + 7.))); if (dot(w, w) < 1.6) s = sobre(s, mix(vec3(.10, .42, .12), vec3(.66, .88, .2), az(i + 5.)), hoja(w, a, a * .7) * v); } }
  else if (uTipo < 2.5) { float an = .30 * dentro + .015, o = (fbm(vec2(x * L / uR * 3. - uT * 6., 2.)) - .5) * .22, m = smoothstep(an, an * .72, abs(y + o)) * dentro, br = smoothstep(.45, 1., abs(y + o) / an) + .8 * smoothstep(.09, .0, abs(fbm(vec2(x * L / uR * 2.4 - uT * 7., y * 4.)) - .5)); s = sobre(s, mix(vec3(.02, .30, .70), vec3(.82, .98, 1.), clamp(br, 0., 1.)), m * v * .92); s = mas(s, vec3(.35, .8, 1.) * exp(-lc * lc * 16.) * 1.3 * v); }
  else { float b = floor(uT * 26.); for (float i = 0.; i < 3.; i++) { float z = ((ru(vec2(x * 9., b + i * 13.)) - .5) * .9 + (ru(vec2(x * 27., b + i * 31.)) - .5) * .35) * smoothstep(0., .12, x) * smoothstep(1., .88, x) * (.5 + i * .35); float g = max(0., (i < .5 ? .06 : .013) / (abs(y - z) + .014) - .09); s = mas(s, mix(vec3(1.3, .78, .2), vec3(1.5, 1.42, 1.15), smoothstep(.8, 2.6, g)) * min(g * g * .6 + g * .35, 3.) * smoothstep(-.01, .03, x) * smoothstep(0., -.05, x - min(1.02, h * 1.6)) * v * .8); } }
  return s;
}
vec3 fuegos(vec2 p, vec2 tam) {
  vec3 c = vec3(0.);
  for (float i = 0.; i < 9.; i++) {
    float t0 = i * .38 + az(i) * .15, e = (uE - t0) / 1.7; if (e < 0. || e > 1.) continue;
    vec2 o = vec2(.12 + .76 * fract(i * .618 + .2), .60 + .30 * az(i + 11.)) * tam, q = p - o + vec2(0., e * e * uR * .35); float R = uR * (.75 + .6 * az(i + 5.)), l = length(q) / R, a = atan(q.y, q.x), x = 1. - pow(1. - e, 4.);
    vec3 col = i < 1. ? vec3(1., .8, .3) : .55 + .45 * cos(6.2832 * (az(i + 2.) + vec3(0., .33, .67)));
    for (float k = 0.; k < 3.; k++) { float n = 30. - k * 8., z = a / 6.2832 * n + k * .5, id = floor(z), h = az(id + k * 40. + i * 7.), r = x * (1. - k * .28) * (.86 + .2 * h), da = (fract(z) - .5) * 6.2832 / n * l; c += (col + .35) * (exp(-pow(da * 60., 2.) - pow((l - r) * 26., 2.)) + .5 * exp(-pow(da * 90., 2.)) * smoothstep(r - .3 * (1. - e), r, l) * step(l, r)) * (1. - e) * (.6 + .4 * sin(uT * 30. * h + h * 40.)) * 1.7; }
    c += (col + .5) * exp(-l * l * 40.) * pow(1. - e, 9.) * 2.5;
  }
  return c;
}
void main() {
  vec2 p = gl_FragCoord.xy; vec4 s = vec4(0.);
  if (uModo < .5) s = estalla(p - uA, uE / .85, uR * .85);
  else if (uModo < 1.5) {
    s = estalla(p - uA, uE / .6, uR * .6);
    float h = clamp((uE - .12) / .42, 0., 1.); h *= h * (2. - h); vec4 b = vuela(p, h, smoothstep(.10, .16, uE) * (1. - smoothstep(.56, .78, uE))); s = vec4(mix(s.rgb, b.rgb, b.a) + b.rgb * (1. - b.a), max(s.a, b.a));
    b = estalla(p - uB, (uE - .54) / 1.05, uR * 1.15); s = vec4(mix(s.rgb, b.rgb, b.a) + b.rgb * (1. - b.a), max(s.a, b.a));
  } else if (uModo < 2.5) {
    vec2 q = p - uA; float e = uE / 1.5, l = length(q) / uR, a = atan(q.y, q.x), x = 1. - pow(1. - min(e, 1.), 4.), ra = pow(.5 + .5 * sin(a * 8. + uE), 6.) + .5 * pow(.5 + .5 * sin(a * 13. - uE * 1.4), 9.);
    s = mas(s, vec3(1.2, .82, .3) * ra * exp(-l * .95) * x * (1. - e) * smoothstep(.2, .6, l)); float d = l - x * 2.2; s = mas(s, vec3(1.3, .9, .4) * exp(-d * d * 30.) * (1. - e) * .8);
  } else s = mas(s, fuegos(p, uRes));
  vec3 c = 1. - exp(-max(s.rgb, 0.) * 2.1);
  float k = max(s.a, max(c.r, max(c.g, c.b)));
  // El mundo se apaga un instante y solo brilla el golpe
  float o = uModo < .5 ? 0. : uModo < 1.5 ? .56 * smoothstep(0., .14, uE) * (1. - smoothstep(.8, 1.5, uE)) : uModo < 2.5 ? .42 * smoothstep(0., .15, uE) * (1. - smoothstep(.7, 1.5, uE)) : .34 * smoothstep(0., .5, uE) * (1. - smoothstep(4.4, 5.3, uE));
  vec3 no = uTipo < .5 ? vec3(.10, .015, .02) : uTipo < 1.5 ? vec3(.01, .07, .05) : uTipo < 2.5 ? vec3(.0, .03, .12) : vec3(.09, .04, .02); if (uModo > 2.5) no = vec3(.03, .02, .10);
  float r = k + o * (1. - k); gl_FragColor = vec4(min(c, vec3(k)) + no * o * (1. - k), r);
}`;
const DURA = [0.85, 1.6, 1.5, 5.4];

export class Furia {
  constructor(canvas) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, premultipliedAlpha: true }); if (!gl) throw new Error("sin WebGL");
    Object.assign(this, { canvas, gl, t: 0, escala: 0.75, cola: [] });
    const p = gl.createProgram();
    for (const [tipo, txt] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "furia"); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); gl.useProgram(p);
    this.u = Object.fromEntries(["uRes", "uA", "uB", "uE", "uTipo", "uModo", "uR", "uT"].map((n) => [n, gl.getUniformLocation(p, n)]));
    this.p = p; this.cuadro = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.cuadro); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    canvas.addEventListener("webglcontextlost", () => this.destruir());
  }
  /** Lanza un efecto: `modo` 0 estallido, 1 vuelo de `a` a `b`, 2 «¡UNO!», 3 fuegos. Puntos en px del lienzo; `radio`, en px. */
  lanzar(modo, palo, a, b, radio) { this.ef = { modo, tipo: TIPO[palo] ?? 3, a, b: b || a, radio, e: 0 }; this.antes = 0; this.encender(); }
  encender() { this.canvas.style.display = "block"; if (!this.raf) this.raf = requestAnimationFrame(this.latido); }
  /** La mitad del dragón que pasa por delante de la mesa (dragon.js). */
  conDragon(dragon) { this.dragon = dragon; try { this.pintor ||= new PintorDragon(this.gl); } catch (e) { console.warn("UNO sin dragón:", e); } this.antes = 0; this.encender(); }
  latido = (ahora) => {
    this.raf = 0; const f = this.ef, vuela = this.dragon?.activo; if ((!f && !vuela) || this.muerto) { this.canvas.style.display = "none"; return; }
    const dt = this.antes ? (ahora - this.antes) / 1000 : 0; this.antes = ahora; if (f) f.e += Math.min(dt, 0.12); this.t += Math.min(dt, 0.12);
    if (dt > 0.045 && this.escala > 0.45 && ++this.lentos > 5) { this.escala -= 0.15; this.lentos = 0; } else if (dt < 0.03) this.lentos = 0;
    if (f && f.e >= DURA[f.modo]) this.ef = null;
    this.pintar(); this.raf = requestAnimationFrame(this.latido);
  };
  lentos = 0;
  pintar() {
    const { gl, u, canvas: c, ef: f } = this, w = c.clientWidth, h = c.clientHeight, k = f ? this.escala * Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2) /* el dragón solo pesa poco: nítido */, W = Math.round(w * k), H = Math.round(h * k); if (!W || !H) return;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (f) {
      gl.useProgram(this.p); gl.disable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, this.cuadro); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uA, f.a.x * k, (h - f.a.y) * k); gl.uniform2f(u.uB, f.b.x * k, (h - f.b.y) * k);
      gl.uniform1f(u.uE, f.e); gl.uniform1f(u.uT, this.t); gl.uniform1f(u.uTipo, f.tipo); gl.uniform1f(u.uModo, f.modo); gl.uniform1f(u.uR, f.radio * k); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (this.pintor && this.dragon?.calcular()) this.pintor.pintar(this.dragon, true, w, h);
  }
  destruir() { this.muerto = true; cancelAnimationFrame(this.raf); this.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
}
