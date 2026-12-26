// v41 · UNO · Material de las cartas 3D: la carta es una ventana honda a su mundo. La pintura tiene profundidad (los mundos
// de cartas-mundos.webp con su cartas-hondo.webp), y cifra, marco, cenefa, dragón y gema son relieve de oro y esmalte que
// toma la luz. Al volar, al inclinar el móvil o al mover el ratón, el paisaje se desplaza por dentro del marco.
import { Color, ShaderChunk, SRGBColorSpace, NoColorSpace, TextureLoader, Vector2 } from "three";
import { papel, textura } from "../tablero/materiales.js";
import { dibujarCara, dibujarDorso, dibujarRelieve, dibujarRelieveDorso, LAMINAS, PALO, PROPORCION } from "./unoCaras.js";

const CUAL = { red: 0, green: 1, blue: 2, yellow: 3, wild: -1 };
const CABEZA = `
uniform sampler2D uMundos, uHondo, uRelieve; uniform vec2 uMira, uPaso; uniform float uCual, uListo, uBrillo, uVale, uGiro; uniform vec3 uVelo;
vec3 cartaN; float cartaOro;
vec2 cuadrante(float k, vec2 q) { q = clamp(q, .012, .988); return (vec2(mod(k, 2.), 1. - floor(k / 2.)) + q) * .5; }
vec3 mundo(float k, vec2 q, vec2 P) {
  float d = .6; for (int i = 0; i < 4; i++) d = mix(d, texture2D(uHondo, cuadrante(k, (q - P * (.25 + d)) * .84 + .08)).r, .7);
  return texture2D(uMundos, cuadrante(k, (q - P * (.25 + d)) * .84 + .08)).rgb;
}`;
const COLOR = `
#include <map_fragment>
{
  vec2 cu = vMapUv; vec3 rel = texture2D(uRelieve, cu).rgb;
  // Ejes de la carta en la vista: valen para cualquier geometría con UV
  vec3 cx = dFdx(-vViewPosition), cy = dFdy(-vViewPosition); vec2 ux = dFdx(cu), uy = dFdy(cu);
  float de = ux.x * uy.y - uy.x * ux.y, sg = de < 0. ? -1. : 1.;
  vec3 T = normalize((cx * uy.y - cy * ux.y) * sg), B = normalize((cy * ux.x - cx * uy.x) * sg), N0 = normalize(vNormal), V = normalize(vViewPosition);
  vec2 P = clamp(vec2(dot(V, T), dot(V, B)) / max(.35, dot(V, N0)), -.7, .7) * .16 + uMira * .075;
  float hx = texture2D(uRelieve, cu + vec2(uPaso.x, 0.)).r - texture2D(uRelieve, cu - vec2(uPaso.x, 0.)).r, hy = texture2D(uRelieve, cu + vec2(0., uPaso.y)).r - texture2D(uRelieve, cu - vec2(0., uPaso.y)).r;
  vec2 n = -vec2(hx, hy) * 1.5; cartaN = normalize(T * n.x + B * n.y + N0); cartaOro = rel.g;
  vec3 c = diffuseColor.rgb;
  if (uCual > -1.5 && rel.b > .01) {
    vec2 q = vec2((cu.x - .045) / .91, 1. - (1. - cu.y - .0317) / .5533); vec3 m;
    if (uCual > -.5) { m = mundo(uCual, q, P); float l = distance(vec2(cu.x, cu.y * 1.42), vec2(.335, 1.03)); m = mix(m, uVelo, .62 * smoothstep(.52, .08, l)); }
    else { // comodín: los cuatro mundos en remolino
      vec2 r = vec2(cu.x - .5, (cu.y - .692) * 1.42); float a = atan(r.y, r.x) / 6.28318 + length(r) * .42 + uGiro, k = fract(a) * 4., f = fract(k), g = min(f, 1. - f) * length(r) * 1.57;
      float cual = floor(k); m = mundo(cual < .5 ? 3. : cual < 1.5 ? 2. : cual < 2.5 ? 1. : 0., q, P);
      vec3 tz = cual < .5 ? vec3(1., .74, .20) : cual < 1.5 ? vec3(.16, .48, 1.) : cual < 2.5 ? vec3(.16, .74, .30) : vec3(1., .20, .14); // cada gajo, de su color
      m = mix(m, tz * (.30 + 1.1 * dot(m, vec3(.3, .55, .15))), .62);
      m = mix(m * 1.12, vec3(1., .82, .4), 1. - smoothstep(.007, .012, g));
    }
    // Sombra del relieve y del marco sobre el fondo del cajón
    vec2 s = vec2(-.012, .014) - P * .10; float o = 0.;
    o += 1. - texture2D(uRelieve, cu + s).b; o += 1. - texture2D(uRelieve, cu + s * 1.7 + vec2(.008, 0.)).b; o += 1. - texture2D(uRelieve, cu + s * 1.7 - vec2(0., .008)).b; o += 1. - texture2D(uRelieve, cu + s * 2.6).b;
    m *= 1. - o * .15;
    c = mix(c, m * diffuse, rel.b * uListo);
  }
  // Luz de taller, siempre desde arriba a la izquierda: el relieve se lee aunque la carta mire de frente
  float luz = dot(normalize(vec3(n, 1.)), normalize(vec3(-.5, .75, .75))) - .64; c *= 1. + clamp(luz, -.5, .5) * 1.5;
  c += vec3(1., .86, .5) * pow(max(0., luz + .02), 2.) * 2.2 * (.25 + rel.g);
  // Lámina: el oro cambia con el ángulo, y un destello barre las cartas que se pueden jugar
  float f = cu.x * .8 + cu.y * .55 + P.x * 5. + P.y * 3.; vec3 iris = .5 + .5 * cos(6.283 * (f * 1.3 + vec3(0., .33, .67)));
  c += rel.g * (iris * .20 + .35 * pow(max(0., sin(f * 6.283)), 14.)) * vec3(1., .85, .55);
  float ba = smoothstep(.16, 0., abs(cu.x * .75 + (1. - cu.y) * .5 - uBrillo * 1.7 + .22)); c += ba * uVale * (vec3(.30, .27, .18) + iris * .12) * (.45 + rel.b * .4 + rel.g);
  diffuseColor.rgb = c;
}`;

/** Lo que comparten todas las cartas de una mesa. */
export class Baraja3D {
  constructor(px, renderer) {
    const cargar = (ruta, color) => { const t = new TextureLoader().load(ruta, () => { if (--faltan === 0) { this.u.uListo.value = 1; this.alCargar?.(); } }); t.colorSpace = color; t.anisotropy = 4; return t; };
    let faltan = 2;
    this.px = px; this.relieves = new Map();
    this.u = { uMundos: { value: cargar(LAMINAS[0], SRGBColorSpace) }, uHondo: { value: cargar(LAMINAS[1], NoColorSpace) }, uListo: { value: 0 }, uMira: { value: new Vector2() }, uBrillo: { value: 0 }, uGiro: { value: 0 } };
  }
  vestir(mat, relieve, cual, velo) {
    const propios = (mat.userData.u = { uRelieve: { value: relieve }, uPaso: { value: new Vector2(1.2 / relieve.image.width, 1.2 / relieve.image.height) }, uCual: { value: cual }, uVelo: { value: new Color(velo) }, uVale: { value: 0 } });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u, propios);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>${CABEZA}`).replace("#include <map_fragment>", COLOR)
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness + cartaOro * .55;").replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, .28, cartaOro);")
        .replace("#include <normal_fragment_maps>", "normal = cartaN;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= diffuseColor.rgb;");
    };
    mat.customProgramCacheKey = () => "carta-uno";
    return mat;
  }
  relieve(carta) {
    const clave = `${carta.color}|${carta.type}|${carta.value}`, w = Math.round(this.px * 0.8), h = Math.round(w * PROPORCION);
    if (!this.relieves.has(clave)) this.relieves.set(clave, textura(w, h, (c) => dibujarRelieve(c, w, h, carta), { datos: true, anisotropia: 4 }));
    return this.relieves.get(clave);
  }
  cara(carta, enPantalla) {
    const w = this.px, h = Math.round(w * PROPORCION);
    return this.vestir(papel({ map: textura(w, h, (c) => dibujarCara(c, w, h, carta, enPantalla)), roughness: 0.46, emissive: "#ffffff", emissiveIntensity: 0 }), this.relieve(carta), CUAL[carta.color], PALO[carta.color].claro);
  }
  dorso(w = 300) {
    const h = Math.round(w * PROPORCION);
    this.relDorso ||= textura(w, h, dibujarRelieveDorso, { datos: true });
    return this.vestir(papel({ map: textura(w, h, (c) => dibujarDorso(c, w, h)), roughness: 0.4 }), this.relDorso, -2, "#ffffff");
  }
  soltar() { for (const t of this.relieves.values()) t.dispose(); this.relieves.clear(); this.relDorso?.dispose(); this.u.uMundos.value.dispose(); this.u.uHondo.value.dispose(); }
}
