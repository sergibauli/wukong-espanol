// Fichas del Viaje: ilustraciones de la app (el Rey Mono de public/mono y los personajes de los diálogos), recortadas, de pie
// y articuladas (huesos.js). Siempre miran a la cámara (lo hace montana.js).
import { arte } from "./arte.js";
import { CanvasTexture, DoubleSide, Group, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { articular } from "./huesos.js";
import { QUIEN } from "./personajes.js";

/** Imagen sin el aire de alrededor: así pisa la peana y todas las poses miden lo mismo. */
async function recortar(ruta, alto) {
  const i = new Image(); i.src = ruta; await i.decode();
  const w = i.naturalWidth, h = i.naturalHeight, c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, w, h).data; let a = w, b = 0, e = h, f = 0, s = 0, n = 0;
  for (let y = 0; y < h; y++) for (let k = 0; k < w; k++) if (d[(y * w + k) * 4 + 3] > 120) { a = Math.min(a, k); b = Math.max(b, k); e = Math.min(e, y); f = Math.max(f, y); }
  // Centro de los pies: la peana queda debajo de ellos aunque el bastón, la cola o un brazo sobresalgan
  for (let y = Math.max(e, f - Math.round((f - e) * 0.07)); y <= f; y++) for (let k = a; k <= b; k++) if (d[(y * w + k) * 4 + 3] > 120) { s += k; n++; }
  const W = b - a + 1, H = f - e + 1, k = 640 / H, o = document.createElement("canvas"); o.width = Math.round(W * k); o.height = 640;
  const q = o.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(i, a, e, W, H, 0, 0, o.width, 640);
  const t = new CanvasTexture(o); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter;
  return { t, as: W / H, ancho: (W / H) * alto, dx: (0.5 - (s / Math.max(1, n) - a) / W) * (W / H) * alto };
}

/** Poses de acción y su altura respecto a la de reposo: la cabeza mide lo mismo en todas. */
const ALTOS = { frente: { yumimi: 1, mono: 1, luz: 1, hoja: 1, nube: 0.98 }, piensa: { yumimi: 0.99, mono: 0.99, luz: 1, hoja: 1, nube: 0.99 }, lanza: { yumimi: 1.02, mono: 0.99, luz: 0.975, hoja: 0.96, nube: 0.968 }, paso1: { yumimi: 1.02, mono: 1, luz: 1.0, hoja: 1.0, nube: 1.0 }, paso2: { yumimi: 1.02, mono: 1, luz: 1.014, hoja: 0.981, nube: 1.011 }, espalda: { yumimi: 0.99, mono: 1, luz: 0.997, hoja: 0.987, nube: 1.005 }, salto: { yumimi: 0.99, mono: 0.9, luz: 0.922, hoja: 1.03, nube: 0.925 }, triunfo: { yumimi: 1.05, mono: 1.03, luz: 1.01, hoja: 1.028, nube: 0.989 }, rie: { yumimi: 1, mono: 1.02, hoja: 1.03, nube: 1 }, triste: { yumimi: 0.98, mono: 1, luz: 1.002, hoja: 1.009, nube: 0.993 } };
const accion = (base, quien) => Object.fromEntries(Object.keys(ALTOS).filter((n) => quien in ALTOS[n]).map((n) => [n, arte(`${base}juegos/viaje/personajes/${quien}-${n}.webp`)]));
/** `rutas`: { pose: imagen }. `alCambiar`: avisa de que hay que repintar (cada pose llega cuando se descarga). */
function figura(rutas, alto, alCambiar, quien) {
  const g = new Group(), poses = {}, base = Object.keys(rutas)[0]; let actual = base, muerta = false;
  const m = new Mesh(new PlaneGeometry(1, 1, 36, 44), new MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: DoubleSide, toneMapped: false })); m.castShadow = true; m.visible = false; m.frustumCulled = false; g.add(m); const huesos = articular(m.material);
  const poner = () => { const p = poses[actual] || poses[base]; if (!p) return; if (!m.material.map) m.material.needsUpdate = true; m.material.map = p.t; huesos.figura(poses[actual] ? (actual in ALTOS ? `${quien}-${actual}` : actual) : base, p.as); const k = (poses[actual] && ALTOS[actual]?.[quien]) || 1; m.scale.set(p.ancho * k, alto * k, 1); m.position.set(p.dx * k, 0.012 + (alto * k) / 2, 0.03); m.visible = true; alCambiar?.(); };
  for (const n in rutas) recortar(rutas[n], alto).then((p) => { if (muerta) { p.t.dispose(); return; } poses[n] = p; if (n === actual || n === base) poner(); }).catch(() => {});
  return {
    g, mover: huesos.mover, adelanta: huesos.adelanta, alumbra: huesos.alumbra, pose(n) { if (n === actual) return; actual = n; poner(); },
    /** Con la noche se apaga un poco, sin perderse. */
    /** `calor` 0–1: la racha lo baña de luz cálida, sin quemar los blancos. */
    /** `tinte`: el color de la hora. */
    luz(k, calor = 0, tinte) { m.material.color.setRGB(k * (1 + calor * 0.12), k * (1 + calor * 0.05), k * (1 - calor * 0.1)); if (tinte) m.material.color.multiply(tinte); },
    soltar() { muerta = true; for (const p of Object.values(poses)) p.t.dispose(); m.geometry.dispose(); m.material.dispose(); },
  };
}
export const reyMono = (base, alCambiar) => figura({ ...Object.fromEntries(["feliz", "poder", "serio", "trofeo", "guino"].map((n) => [n, `${base}mono/${n}.webp`])), ...accion(base, "mono") }, 1.72, alCambiar, "mono");
export const caminante = (base, color, alCambiar) => { const q = QUIEN[color]; return figura({ ...(color === "jade" ? { jade: arte(`${base}juegos/viaje/ficha-jade.webp`) } : null), ...accion(base, q) }, { yumimi: 1.42, luz: 1.86, hoja: 1.62, nube: 1.8 }[q], alCambiar, q); };
