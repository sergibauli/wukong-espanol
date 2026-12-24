// La sílaba o la palabra, tallada en piedra con canto de oro. Copia el sitio exacto del texto (que sigue debajo para lectores de pantalla).
import { ExtrudeGeometry, Group, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2 } from "three";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import datos from "./letras.json";

const V = `varying vec3 vN, vP, vL, vNL; void main() { vL = position; vNL = normal; vN = normalize(mat3(modelMatrix) * normal); vec4 q = modelViewMatrix * vec4(position, 1.); vP = q.xyz; gl_Position = projectionMatrix * q; }`;
const F = `uniform sampler2D uRoca; uniform float uT, uVoz, uViva, uAlfa, uBrillo, uX, uMal; uniform vec2 uSol; varying vec3 vN, vP, vL, vNL;
// cielo del valle, reflejado en el metal: horizonte cálido, alto azul, suelo oscuro
vec3 cielo(vec3 r) { float y = r.y * .5 + .5; vec3 c = mix(vec3(.10, .07, .05), vec3(.55, .30, .12), smoothstep(.1, .46, y)); c = mix(c, vec3(1.5, 1.05, .55), smoothstep(.46, .56, y)); c = mix(c, vec3(.55, .42, .26), smoothstep(.58, .8, y)); return c + vec3(2.4, 1.7, .8) * pow(max(0., dot(r, normalize(vec3(uSol, .75)))), 18.); }
void main() {
  vec3 n = normalize(vN), v = normalize(-vP), r = reflect(-v, n); float cara = smoothstep(.82, .97, vNL.z), lado = 1. - smoothstep(.0, .22, abs(vNL.z));
  vec3 t = texture2D(uRoca, vL.xy * vec2(.42, .5) + uX).rgb; float g = dot(t, vec3(.3, .5, .2)); float veta = smoothstep(.36, .62, g);
  float luz = .62 + .5 * max(0., dot(n, normalize(vec3(uSol, .7))));
  vec3 piedra = mix(mix(vec3(.0015, .014, .017), vec3(.008, .062, .056), veta), mix(vec3(.15, .002, .006), vec3(.40, .010, .016), veta), uViva) * (luz + .5 * smoothstep(0., .7, vL.y));
  piedra += pow(max(0., dot(r, normalize(vec3(uSol, .55)))), 26.) * vec3(1., .85, .6) * .16;
  vec3 oro = cielo(r) * vec3(1., .66, .24) * .85; vec3 canto = mix(oro, vec3(.20, .105, .03) * (.5 + luz), lado * .6);
  vec3 c = mix(canto, piedra, cara);
  // la voz llena la letra de luz, de abajo arriba
  float nivel = uVoz * 1.05 - .08, borde = vL.y + sin(vL.x * 9. + uT * 6.) * .018; float lleno = smoothstep(nivel + .05, nivel - .05, borde) * step(.01, uVoz);
  c = mix(c, mix(vec3(1.5, .55, .10), vec3(1.7, 1.15, .42), smoothstep(nivel - .4, nivel, borde)), lleno * cara * .88); c += vec3(1.6, .9, .3) * exp(-abs(borde - nivel) * 26.) * cara * step(.01, uVoz);
  // destello que recorre la palabra
  float paso = fract(uT * .16) * 7. - 1.5, d = (vL.x + uX) * .9 + vL.y * .5; c += vec3(1., .82, .5) * exp(-pow((d - paso) * 5., 2.)) * (.10 + .75 * (1. - cara)); c += vec3(1., .72, .28) * uBrillo * (.18 + .5 * (1. - cara));
  c = mix(c, c * vec3(.75, .62, .62), uMal);
  gl_FragColor = vec4(pow(c, vec3(1. / 2.2)), uAlfa);
}`;
const HALO = "varying vec2 vUv; uniform float uAlfa; void main() { float d = length((vUv - .5) * 2.); gl_FragColor = vec4(1., .955, .87, uAlfa * pow(max(0., 1. - d), 1.3)); }";
const FOV = 26, SUBE = datos.ascender / (datos.ascender - datos.descender);

export class Letras {
  constructor(roca) {
    this.escena = new Scene(); this.cam = new PerspectiveCamera(FOV, 1, 1, 9000); this.fuente = new Font(datos); this.moldes = new Map(); this.lista = []; this.hay = false;
    this.u = { uRoca: { value: roca }, uT: { value: 0 }, uVoz: { value: 0 }, uBrillo: { value: 0 }, uMal: { value: 0 }, uSol: { value: new Vector2(0.45, 0.62) } };
    this.halo = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uAlfa: { value: 0 } }, vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: HALO }));
    this.halo.renderOrder = -1; this.escena.add(this.halo); this.vuelta = 9;
  }
  molde(c) {
    let g = this.moldes.get(c);
    if (!g) {
      g = new ExtrudeGeometry(this.fuente.generateShapes(c, 1), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.034, bevelOffset: -0.012, bevelSegments: 3, curveSegments: 7 });
      const medio = datos.glyphs[c].ha / 2000; g.translate(-medio, 0, -0.12); this.moldes.set(c, g);
    }
    return g;
  }
  /** Coloca una letra 3D sobre cada letra del texto. `caja` es el rótulo (.ve35-letra); solo sílabas y palabras. */
  poner(caja, lienzo, W, H) {
    const h2 = caja?.querySelector("h2"), texto = (h2?.textContent || "").replace(/\u00ad/g, ""), vale = h2 && texto.length < 15 && [...texto.toLowerCase()].every((c) => datos.glyphs[c]);
    if (!vale) { if (this.hay) (this.quitar(), caja?.removeAttribute("data-tallada")); this.h2 = h2; return; }
    if (h2 === this.h2 && this.hay && this.W === W && this.H === H && (this.cada = (this.cada || 0) + 1) % 30) return;
    if (!caja.dataset.tallada) caja.dataset.tallada = "si";
    const o = lienzo.getBoundingClientRect(), r = h2.getBoundingClientRect(), firma = [r.left - o.left, r.top - o.top, r.width, r.height, W, H].map(Math.round).join();
    if (h2 === this.h2 && firma === this.firma) return;
    const nueva = h2 !== this.h2; this.quitar(); this.h2 = h2; this.firma = firma; this.W = W; this.H = H; this.hay = true; if (nueva) this.nace = 0;
    this.cam.aspect = W / H; this.D = H / 2 / Math.tan((FOV * Math.PI) / 360); this.cam.near = this.D * 0.3; this.cam.far = this.D * 2; this.cam.position.set(0, 0, this.D); this.cam.updateProjectionMatrix();
    const pasa = document.createTreeWalker(h2, NodeFilter.SHOW_TEXT), rango = document.createRange(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, tam = 0;
    for (let n = pasa.nextNode(); n; n = pasa.nextNode()) {
      const padre = n.parentElement;
      [...n.data].forEach((c, k) => {
        if (c === "\u00ad") return;
        rango.setStart(n, k); rango.setEnd(n, k + 1); const q = rango.getBoundingClientRect(), fs = parseFloat(getComputedStyle(padre).fontSize), base = q.top + q.height * SUBE;
        const g = new Group(), m = new Mesh(this.molde(c.toLowerCase()), new ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { ...this.u, uViva: { value: 0 }, uAlfa: { value: 1 }, uX: { value: this.lista.length * 0.6 } }, transparent: true }));
        // gira sobre el centro de la letra, no sobre su pie
        m.position.y = -0.25; g.add(m); g.scale.setScalar(fs); const x = q.left + q.width / 2 - o.left - W / 2, y = H / 2 - (base - o.top) + fs * 0.25;
        this.lista.push({ g, m, x, y, fs, parte: /^(MARK|B|STRONG)$/.test(padre.tagName) ? "marca" : padre.tagName, muda: padre.className === "is-muda" }); this.escena.add(g);
        x0 = Math.min(x0, x - q.width / 2); x1 = Math.max(x1, x + q.width / 2); y0 = Math.min(y0, y - fs * 0.5); y1 = Math.max(y1, y + fs * 0.5); tam = fs;
      });
    }
    this.halo.position.set((x0 + x1) / 2, (y0 + y1) / 2, -tam * 0.4); this.halo.scale.set((x1 - x0) * 1.2 + tam * 1.5, (y1 - y0) * 1.2 + tam * 0.7, 1); this.caja = caja;
  }
  quitar() { for (const l of this.lista) (this.escena.remove(l.g), l.m.material.dispose()); this.lista = []; this.hay = false; }
  girar() { this.vuelta = 0; }
  cuadro(dt, { voz, brillo, mal, mira }) {
    if (!this.hay) return;
    const t = (this.u.uT.value += dt), k = (v) => 1 - Math.exp(-dt * v), en = this.caja.className; this.nace += dt; this.vuelta += dt;
    this.u.uVoz.value += (voz - this.u.uVoz.value) * k(voz > this.u.uVoz.value ? 20 : 7); if (this.u.uVoz.value < 0.012) this.u.uVoz.value = 0; this.u.uBrillo.value = brillo; this.u.uMal.value += ((mal ? 1 : 0) - this.u.uMal.value) * k(4);
    this.halo.material.uniforms.uAlfa.value = Math.min(1, this.nace * 2) * 0.62; const v = this.u.uVoz.value;
    this.lista.forEach((l, i) => {
      const s = Math.max(0, this.nace - 0.05 - i * 0.085) / 0.8, cae = s >= 1 ? 0 : Math.pow(2, -8 * s) * Math.cos(s * 9), g = l.g, giro = Math.max(0, Math.min(1, (this.vuelta - i * 0.1) / 1.1)), ge = 1 - (1 - giro) ** 3;
      const viva = l.parte === "marca" || (l.parte === "I" && /en-(contacto|suelta)/.test(en)) || (l.parte === "EM" && /en-vocal/.test(en)) ? 1 : 0, uv = l.m.material.uniforms.uViva; uv.value += (viva - uv.value) * k(12);
      const salto = Math.sin(Math.PI * giro) * 0.13 + v * 0.05 * (1 + Math.sin(t * 11 + i * 1.7)) + uv.value * (l.parte === "marca" ? 0 : 0.03);
      g.position.set(l.x, l.y + l.fs * (cae * 1.1 + salto + Math.sin(t * 0.9 + i * 0.8) * 0.008), uv.value * (l.parte === "marca" ? 0.04 : 0.12) * l.fs);
      g.rotation.set(-cae * 1.5 + 0.1 + mira.y * 0.14, Math.sin(t * 0.55 + i * 0.35) * 0.16 - 0.24 + mira.x * 0.26 + Math.sin(giro * Math.PI * 3) * (1 - ge) * 0.62, /* balanceo: del revés, una «b» se lee «d» */ cae * 0.35 * (i % 2 ? 1 : -1) + (mal ? Math.sin(t * 34 + i) * 0.03 * Math.exp(-this.vuelta) : 0));
      g.scale.setScalar(l.fs * (1 + v * 0.055)); l.m.material.uniforms.uAlfa.value = l.muda ? 0.38 : 1; g.visible = s > 0;
    });
  }
  pintar(r) { if (!this.hay) return; r.autoClear = false; r.clearDepth(); r.render(this.escena, this.cam); r.autoClear = true; }
  destruir() { this.quitar(); this.caja?.removeAttribute("data-tallada"); this.moldes.forEach((g) => g.dispose()); this.halo.geometry.dispose(); this.halo.material.dispose(); }
}
