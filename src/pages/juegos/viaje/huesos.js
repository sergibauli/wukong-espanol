// v39 · Viaje del Rey Mono · articulaciones de las ilustraciones. Cada figura es una malla fina que se deforma por zonas («huesos»):
// pies que pisan por turnos, cabeza, orejas y cola con inercia, brazos y parpadeo. Medidas en fracción de la imagen recortada,
// desde arriba a la izquierda: c centro de la zona, r hasta dónde llega, p punto sobre el que gira.
import { Vector2, Vector3, Vector4 } from "three";
const N = 7;
const mono = (o) => ({ paso: 0.72, gesto: 0.45, pieI: { c: [o.pi, 0.9], r: [0.14, 0.12], p: [o.pi + 0.04, 0.76] }, pieD: { c: [o.pd, 0.9], r: [0.14, 0.12], p: [o.pd - 0.04, 0.76] }, cabeza: { c: [0.5, 0.25], r: [0.62, 0.34], p: [0.5, o.cuello] }, cola: { c: o.cola, r: [0.15, 0.17], p: o.raiz }, brazo: { c: o.brazo, r: o.rb, p: o.hombro }, cara: { c: [(o.ojos[0][0] + o.ojos[1][0]) / 2, o.ojos[0][1] + 0.05], r: [0.26, 0.15] }, ojos: o.ojos, ro: [0.085, 0.092] });
// Poses de los dos héroes (public/juegos/viaje/personajes): andar, salto, triunfo, triste y de espaldas
const yu = (o) => ({ paso: 0.5, gesto: 0.7, ro: [0.05, 0.062], ...o }), mo = (o) => ({ paso: 0.5, gesto: 0.6, ro: [0.058, 0.07], cabeza: { c: [0.5, 0.25], r: [0.58, 0.32], p: [0.5, 0.54] }, ...o }), h = (c, r, p) => ({ c, r, p: p || c });
const yuPaso = (dx) => yu({ cara: h([0.69 + dx, 0.28], [0.22, 0.15]), orejaI: h([0.16, 0.17], [0.17, 0.15], [0.4, 0.07]), orejaD: h([0.93, 0.2], [0.09, 0.14], [0.87, 0.09]), cola: h([0.1, 0.71], [0.1, 0.1], [0.2, 0.73]), brazo: h([0.27, 0.55], [0.13, 0.16], [0.34, 0.43]), pieI: h([0.3, 0.93], [0.14, 0.1], [0.32, 0.82]), pieD: h([0.7, 0.92], [0.16, 0.11], [0.66, 0.8]), ojos: [[0.575 + dx, 0.245], [0.817 + dx, 0.245]] });
const moPaso = (dx) => mo({ cara: h([0.6 + dx, 0.38], [0.24, 0.13]), cola: h([0.1, 0.7], [0.15, 0.16], [0.3, 0.8]), brazo: h([0.25, 0.7], [0.12, 0.14], [0.32, 0.55]), pieI: h([0.27, 0.93], [0.14, 0.1], [0.4, 0.78]), pieD: h([0.72, 0.9], [0.17, 0.12], [0.6, 0.76]), ojos: [[0.55 + dx, 0.345], [0.69 + dx, 0.32]] });
export const HUESOS = {
  "yumimi-paso1": yuPaso(0), "yumimi-paso2": yuPaso(0.02),
  "yumimi-espalda": yu({ orejaI: h([0.12, 0.2], [0.14, 0.16], [0.3, 0.08]), orejaD: h([0.88, 0.2], [0.14, 0.16], [0.7, 0.08]), cola: h([0.47, 0.77], [0.09, 0.1], [0.47, 0.7]), pieI: h([0.35, 0.96], [0.13, 0.08], [0.36, 0.86]), pieD: h([0.63, 0.96], [0.13, 0.08], [0.62, 0.86]) }),
  "yumimi-salto": yu({ orejaI: h([0.2, 0.16], [0.14, 0.14], [0.32, 0.06]), orejaD: h([0.87, 0.16], [0.12, 0.13], [0.72, 0.06]), brazo: h([0.08, 0.3], [0.13, 0.14], [0.22, 0.46]), pieI: h([0.24, 0.9], [0.14, 0.11], [0.32, 0.8]), pieD: h([0.76, 0.87], [0.14, 0.12], [0.68, 0.78]), ojos: [[0.405, 0.23], [0.65, 0.23]] }),
  "yumimi-triunfo": yu({ orejaI: h([0.3, 0.12], [0.12, 0.13], [0.38, 0.05]), brazo: h([0.09, 0.15], [0.13, 0.17], [0.22, 0.34]), pieI: h([0.28, 0.9], [0.14, 0.1], [0.36, 0.8]), pieD: h([0.7, 0.94], [0.14, 0.1], [0.64, 0.82]), ojos: [[0.4, 0.215], [0.645, 0.215]] }),
  "yumimi-triste": yu({ orejaI: h([0.12, 0.22], [0.14, 0.16], [0.3, 0.08]), orejaD: h([0.9, 0.22], [0.14, 0.16], [0.7, 0.08]), ojos: [[0.305, 0.355], [0.595, 0.355]] }),
  "mono-paso1": moPaso(0), "mono-paso2": moPaso(0.04),
  "mono-espalda": mo({ cola: h([0.2, 0.78], [0.18, 0.14], [0.4, 0.8]), pieI: h([0.33, 0.95], [0.14, 0.09], [0.4, 0.8]), pieD: h([0.63, 0.95], [0.14, 0.09], [0.6, 0.8]) }),
  "mono-salto": mo({ cola: h([0.13, 0.77], [0.15, 0.15], [0.28, 0.86]), brazo: h([0.1, 0.33], [0.17, 0.14], [0.3, 0.5]), ojos: [[0.48, 0.317], [0.65, 0.28]] }),
  "mono-triunfo": mo({ cola: h([0.1, 0.7], [0.15, 0.13], [0.25, 0.76]), brazo: h([0.1, 0.12], [0.16, 0.16], [0.3, 0.36]), ojos: [[0.42, 0.225], [0.62, 0.225]] }),
  "mono-triste": mo({ cola: h([0.87, 0.68], [0.17, 0.15], [0.68, 0.78]) }),
  jade: { orejaI: { c: [0.13, 0.2], r: [0.13, 0.15], p: [0.27, 0.12] }, orejaD: { c: [0.88, 0.25], r: [0.16, 0.17], p: [0.72, 0.14] }, brazo: { c: [0.08, 0.5], r: [0.11, 0.14], p: [0.2, 0.57] }, pieI: { c: [0.355, 0.96], r: [0.13, 0.1], p: [0.38, 0.84] }, pieD: { c: [0.645, 0.94], r: [0.13, 0.11], p: [0.62, 0.82] }, estrella: { c: [0.56, 0.56], r: [0.17, 0.16], p: [0.62, 0.62] }, cara: { c: [0.42, 0.3], r: [0.25, 0.16] }, ojos: [[0.308, 0.245], [0.545, 0.263]], ro: [0.062, 0.088] },
  feliz: mono({ pi: 0.34, pd: 0.62, cuello: 0.54, cola: [0.85, 0.78], raiz: [0.66, 0.84], brazo: [0.08, 0.48], rb: [0.34, 0.12], hombro: [0.34, 0.56], ojos: [[0.375, 0.335], [0.59, 0.345]] }),
  poder: mono({ pi: 0.26, pd: 0.71, cuello: 0.58, cola: [0.94, 0.68], raiz: [0.8, 0.8], brazo: [0.36, 0.75], rb: [0.3, 0.13], hombro: [0.45, 0.62], ojos: [[0.335, 0.405], [0.62, 0.385]] }),
  serio: mono({ pi: 0.32, pd: 0.64, cuello: 0.58, cola: [0.83, 0.68], raiz: [0.7, 0.8], brazo: [0.13, 0.61], rb: [0.2, 0.12], hombro: [0.32, 0.6], ojos: [[0.37, 0.405], [0.61, 0.405]] }),
  trofeo: mono({ pi: 0.31, pd: 0.64, cuello: 0.55, cola: [0.82, 0.68], raiz: [0.68, 0.8], brazo: [0.08, 0.5], rb: [0.34, 0.13], hombro: [0.34, 0.57], ojos: [[0.378, 0.345], [0.59, 0.35]] }),
  // Personas de cuerpo entero
  laca: { pieI: { c: [0.42, 0.93], r: [0.17, 0.09], p: [0.44, 0.84] }, pieD: { c: [0.69, 0.93], r: [0.17, 0.09], p: [0.66, 0.84] }, cabeza: { c: [0.56, 0.1], r: [0.26, 0.12], p: [0.56, 0.2] }, brazo: { c: [0.12, 0.22], r: [0.2, 0.13], p: [0.22, 0.38] }, cara: { c: [0.56, 0.1], r: [0.13, 0.06] }, ojos: [[0.51, 0.1], [0.62, 0.1]], ro: [0.05, 0.022] },
  lapis: { pieI: { c: [0.39, 0.95], r: [0.16, 0.07], p: [0.42, 0.88] }, pieD: { c: [0.62, 0.95], r: [0.16, 0.07], p: [0.6, 0.88] }, cabeza: { c: [0.5, 0.1], r: [0.3, 0.12], p: [0.5, 0.2] }, brazo: { c: [0.5, 0.56], r: [0.2, 0.08], p: [0.5, 0.46] }, cara: { c: [0.5, 0.1], r: [0.14, 0.06] }, ojos: [[0.43, 0.095], [0.57, 0.095]], ro: [0.06, 0.02] },
};

const VERT = `
  vec2 hq = vec2(position.x * hAs, position.y), hs = vec2(0.);
  for (int i = 0; i < ${N}; i++) { vec4 a = hA[i], b = hB[i]; if (a.z <= 0.) continue; float w = 1. - smoothstep(.45, 1.35, length((hq - a.xy) / a.zw)); if (w <= 0.) continue; float s = sin(b.z), c = cos(b.z); vec2 d = hq - b.xy; hs += w * (vec2(c * d.x - s * d.y, s * d.x + c * d.y) - d + hO[i]); }
  hq += hs; hq.y += hResp * smoothstep(-.42, .1, position.y) ; hq.x *= 1. + hResp * .8 * (1. - smoothstep(.0, .4, abs(position.y + .1)));
  transformed.xy = vec2(hq.x / hAs, hq.y);`;
const FRAG = `
#ifdef USE_MAP
  vec2 uvM = vMapUv;
  for (int i = 0; i < 2; i++) { vec4 o = hOjo[i]; if (o.z <= 0. || hCierra <= 0.) continue; vec2 e = (uvM - o.xy) / o.zw; if (abs(e.x) < 1. && abs(e.y) < 1.) uvM.y = o.y + o.w * sign(e.y) * pow(abs(e.y), mix(1., .13, hCierra * (1. - smoothstep(.7, 1., abs(e.x))))); }
  diffuseColor *= texture2D(map, uvM);
  // Volumen a partir de la silueta: borde encendido por el lado del sol o la luna y sombra suave por el otro
  vec2 dL = vec2(hSol.x / hAs, hSol.y); float fino = 1. - texture2D(map, uvM + dL * .013).a, ancho = (2. - texture2D(map, uvM - dL * .045).a - texture2D(map, uvM - dL * .085).a) * .5;
  diffuseColor.rgb *= 1. - ancho * .30 * (vec3(1.) - hBorde * .35); diffuseColor.rgb += hBorde * fino * .55;
#endif`;

/** Enchufa los huesos a un material con textura. Devuelve { figura(nombre, aspecto), mover(dt, estado) }. */
export function articular(material) {
  const u = { hAs: { value: 1 }, hA: { value: Array.from({ length: N }, () => new Vector4()) }, hB: { value: Array.from({ length: N }, () => new Vector4()) }, hO: { value: Array.from({ length: N }, () => new Vector2()) }, hOjo: { value: [new Vector4(), new Vector4()] }, hCierra: { value: 0 }, hResp: { value: 0 }, hAde: { value: 0.6 }, hSol: { value: new Vector2(0.8, 0.6) }, hBorde: { value: new Vector3(1, 0.7, 0.35) } };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `uniform float hAs, hResp, hAde; uniform vec4 hA[${N}], hB[${N}]; uniform vec2 hO[${N}];\n${s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>${VERT}`).replace("#include <project_vertex>", "#include <project_vertex>\n  vec4 hP = projectionMatrix * (mvPosition + vec4(0., 0., hAde, 0.)); gl_Position.z = hP.z / hP.w * gl_Position.w;")}`;
    s.fragmentShader = `uniform vec4 hOjo[2]; uniform float hCierra, hAs; uniform vec2 hSol; uniform vec3 hBorde;\n${s.fragmentShader.replace("#include <map_fragment>", FRAG)}`;
  };
  let def = null, sitio = {}, t = Math.random() * 9, guiño = 1 + Math.random() * 3, muelle = 0, impulso = 0, saluda = 0, prox = 4;
  return {
    /** Cuánto se adelanta en profundidad: así una rama de al lado no lo tapa. En el pozo, 0: el suelo sí. */
    adelanta(k) { u.hAde.value = k; },
    /** Por dónde llega la luz (−1 izquierda … 1 derecha) y de qué color. */
    alumbra(x, color) { u.hSol.value.set(x, 0.6); u.hBorde.value.set(color.r, color.g, color.b); },
    figura(nombre, aspecto) {
      def = HUESOS[nombre] || null; sitio = {}; u.hAs.value = aspecto; let i = 0;
      for (const a of u.hA.value) a.set(0, 0, 0, 0); for (const o of u.hOjo.value) o.set(0, 0, 0, 0); if (!def) return;
      const X = (x) => (x - 0.5) * aspecto, Y = (y) => 0.5 - y;
      for (const k of ["cara", "cabeza", "orejaI", "orejaD", "cola", "brazo", "estrella", "pieI", "pieD"]) { const h = def[k]; if (!h || i >= N) continue; const p = h.p || h.c; u.hA.value[i].set(X(h.c[0]), Y(h.c[1]), h.r[0] * aspecto, h.r[1]); u.hB.value[i].set(X(p[0]), Y(p[1]), 0, 0); u.hO.value[i].set(0, 0); sitio[k] = i++; }
      (def.ojos || []).forEach(([a, b], k) => u.hOjo.value[k].set(a, 1 - b, def.ro[0], def.ro[1]));
    },
    /** `marcha` 0–1, `fase` del paso (rad), `vy` velocidad vertical, `alegre`: agita el brazo. */
    mover(dt, { marcha = 0, fase = 0, vy = 0, alegre = 0 }) {
      if (!def) return; t += dt;
      // Muelle: orejas, cola y cabeza llegan tarde a cada movimiento
      const d = Math.min(dt, 0.033); for (let k = 0; k < 2; k++) { impulso += (-(muelle - Math.max(-0.55, Math.min(0.55, vy * 0.17))) * 150 - impulso * 9) * (d / 2); muelle += impulso * (d / 2); }
      if ((prox -= dt) < 0) { saluda = 1.6; prox = 5 + Math.random() * 6; } saluda = Math.max(0, saluda - dt); const sal = Math.max(alegre, Math.min(1, saluda * 3) * (1 - marcha));
      const pon = (k, an, x = 0, y = 0) => { const i = sitio[k]; if (i == null) return; u.hB.value[i].z = an; u.hO.value[i].set(x, y); }, s = Math.sin(fase), c = Math.cos(fase), br = Math.sin(t * 2.1);
      const z = marcha * (def.paso || 1);
      pon("pieI", -s * 0.42 * z, c * 0.05 * z, Math.max(0, s) * 0.085 * marcha); pon("pieD", s * 0.42 * z, -c * 0.05 * z, Math.max(0, -s) * 0.085 * marcha);
      pon("cabeza", Math.sin(t * 0.9) * 0.025 - marcha * 0.05 + s * 0.045 * marcha, 0, -muelle * 0.03); pon("cara", 0, marcha * 0.028 + Math.sin(t * 0.55) * 0.006 * (1 - marcha), marcha * 0.004);
      pon("orejaI", muelle * 0.95 + Math.sin(t * 1.7) * 0.05 + s * 0.15 * marcha); pon("orejaD", -muelle * 0.95 - Math.sin(t * 1.7 + 0.7) * 0.05 + s * 0.15 * marcha);
      pon("cola", Math.sin(t * 2.3) * 0.13 - muelle * 0.45 + c * 0.22 * marcha); pon("brazo", (br * 0.04 + s * 0.34 * marcha + sal * Math.sin(t * 12) * 0.24 - muelle * 0.2) * (def.gesto || 1)); pon("estrella", br * 0.03 - s * 0.09 * marcha, 0, -muelle * 0.02);
      u.hResp.value = br * 0.007 * (1 - marcha);
      guiño -= dt; if (guiño < -0.17) guiño = 1.6 + Math.random() * 3.4; u.hCierra.value = guiño < 0 ? Math.sin((Math.PI * -guiño) / 0.17) : 0;
    },
  };
}
