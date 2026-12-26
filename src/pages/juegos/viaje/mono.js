// Fichas del Viaje: ilustraciones de la app (el Rey Mono de public/mono y los personajes de los diálogos), recortadas, de pie
// y articuladas (huesos.js). Siempre miran a la cámara (lo hace montana.js).
import { CanvasTexture, DoubleSide, Group, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { articular } from "./huesos.js";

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

/** `rutas`: { pose: imagen }. `alCambiar`: avisa de que hay que repintar (cada pose llega cuando se descarga). */
function figura(rutas, alto, alCambiar) {
  const g = new Group(), poses = {}, base = Object.keys(rutas)[0]; let actual = base, muerta = false;
  const m = new Mesh(new PlaneGeometry(1, 1, 36, 44), new MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: DoubleSide, toneMapped: false })); m.castShadow = true; m.visible = false; m.frustumCulled = false; g.add(m); const huesos = articular(m.material);
  const poner = () => { const p = poses[actual] || poses[base]; if (!p) return; if (!m.material.map) m.material.needsUpdate = true; m.material.map = p.t; huesos.figura(poses[actual] ? actual : base, p.as); m.scale.set(p.ancho, alto, 1); m.position.set(p.dx, 0.012 + alto / 2, 0.03); m.visible = true; alCambiar?.(); };
  for (const n in rutas) recortar(rutas[n], alto).then((p) => { if (muerta) { p.t.dispose(); return; } poses[n] = p; if (n === actual || n === base) poner(); }).catch(() => {});
  return {
    g, mover: huesos.mover, adelanta: huesos.adelanta, alumbra: huesos.alumbra, pose(n) { actual = n; poner(); },
    /** Con la noche se apaga un poco, sin perderse. */
    /** `calor` 0–1: la racha lo baña de luz cálida, sin quemar los blancos. */
    /** `tinte`: el color de la hora. */
    luz(k, calor = 0, tinte) { m.material.color.setRGB(k * (1 + calor * 0.12), k * (1 + calor * 0.05), k * (1 - calor * 0.1)); if (tinte) m.material.color.multiply(tinte); },
    soltar() { muerta = true; for (const p of Object.values(poses)) p.t.dispose(); m.geometry.dispose(); m.material.dispose(); },
  };
}
export const reyMono = (base, alCambiar) => figura(Object.fromEntries(["feliz", "poder", "serio", "trofeo", "guino"].map((n) => [n, `${base}mono/${n}.webp`])), 1.72, alCambiar);
export const caminante = (base, color, alCambiar) => figura({ [color]: `${base}juegos/viaje/ficha-${color}.webp` }, color === "jade" ? 1.42 : 1.98, alCambiar);
