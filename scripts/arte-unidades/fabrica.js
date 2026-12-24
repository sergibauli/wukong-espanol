// Lo que corre en el navegador para scripts/arte-unidades.mjs: qué hay que hacer y cómo se hace cada cosa.
import { composicion, COMPOSICIONES } from "/src/components/unidades/composiciones.js";
import { anchoPieza, CAJA, CAJA_PJ, despiece, nombrePieza, PERSONAJES } from "/src/components/unidades/arte.js";
import { MANOS } from "/src/components/unidades/gestos.js";
import { pieza as figuras } from "/src/components/unidades/piezas.js";
import { pieza } from "./taller.js";
import { aro, edificio, EDIFICIOS, farolillo, hoja, muro, puerta } from "./obra.js";

const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
const movDe = (comp, i) => [comp.accion, comp.ambiente].find(([, n]) => [n].flat().includes(i))?.[0];
export function lista() {
  const t = new Map();
  for (const u of Object.keys(COMPOSICIONES)) {
    const c = composicion(u);
    c.escena.forEach(([clave, , , k], i) => {
      if (clave.startsWith("pj:")) return;
      for (const mov of [undefined, movDe(c, i)]) if (mov === undefined ? !despiece(clave, movDe(c, i)).partes.length : despiece(clave, mov).partes.length) {
        const n = `piezas/${nombrePieza(clave, mov)}`;
        t.set(n, { n, tipo: "pieza", clave, mov, k: Math.max(k, t.get(n)?.k || 0) });
      }
    });
    t.set(`mini/${u}`, { n: `mini/${u}`, tipo: "mini", u });
  }
  for (const p of Object.keys(PERSONAJES)) t.set(`personajes/${p}`, { n: `personajes/${p}`, tipo: "pj", p });
  for (const e of Object.keys(EDIFICIOS)) t.set(`edificios/${e}`, { n: `edificios/${e}`, tipo: "edificio", e });
  for (const m of ["puerta", "hoja", "muro", "aro", "aro-oro", "farol"]) t.set(m, { n: m, tipo: "marco" });
  return [...t.values()];
}

async function personaje(p) {
  const foto = new Image();
  foto.src = `/dialogo/pj-${p}.webp`;
  await foto.decode();
  const q = 640 / CAJA_PJ.h, { alto, w } = PERSONAJES[p], h = alto * q, an = (h * w) / 1200, W = CAJA_PJ.w * q, x = (W - an) / 2, y = CAJA_PJ.y * q - h;
  const c = lienzo(W, 640), g = c.getContext("2d"), s = lienzo(an, h), t = s.getContext("2d");
  g.imageSmoothingQuality = t.imageSmoothingQuality = "high";
  t.drawImage(foto, 0, 0, s.width, s.height);
  t.globalCompositeOperation = "source-in";
  const o = t.createLinearGradient(0, 0, an, h);
  ["#ffe9ae", "#e9a83a", "#ffdf94", "#c98422", "#f6c65c"].forEach((k, i) => o.addColorStop(i / 4, k));
  t.fillStyle = o;
  t.fillRect(0, 0, s.width, s.height);
  for (let i = 0; i < 24; i++) g.drawImage(s, x + Math.cos((i * Math.PI) / 12) * 3.4, y + Math.sin((i * Math.PI) / 12) * 3.4);
  g.drawImage(foto, x, y, an, h);
  // la luz cálida del aro, por detrás y arriba
  g.globalCompositeOperation = "source-atop";
  const l = g.createLinearGradient(W, 0, W * 0.2, 640);
  l.addColorStop(0, "rgba(255,214,130,.22)");
  l.addColorStop(0.45, "rgba(255,214,130,0)");
  l.addColorStop(1, "rgba(60,0,20,.2)");
  g.fillStyle = l;
  g.fillRect(0, 0, W, 640);
  const r = [["", c]];
  if (MANOS[p])
    for (const trozo of ["mano", "queda"]) {
      const d = lienzo(W, 640), e = d.getContext("2d");
      e.drawImage(c, 0, 0);
      e.globalCompositeOperation = trozo === "mano" ? "destination-in" : "destination-out";
      e.beginPath();
      MANOS[p][trozo].forEach(([a, b]) => e.lineTo(x + (a * h) / 1200, y + (b * h) / 1200));
      e.fill();
      r.push([`.${trozo}`, d]);
    }
  return r;
}
function mini(u) {
  const L = 224, c = lienzo(L, L), g = c.getContext("2d");
  for (const [clave, x, y, k, giro] of composicion(u).mini) {
    const w = anchoPieza(clave), an = (w * k * L) / 100, al = (CAJA.h * k * L) / 100;
    const [f] = pieza([figuras(clave)], [0], [-w / 2, -CAJA.y, w, CAJA.h], Math.max(60, Math.round(an)));
    g.save();
    g.translate((x * L) / 100, (y * L) / 100);
    g.rotate(((giro || 0) * Math.PI) / 180);
    g.shadowColor = "rgba(20,0,10,.6)";
    g.shadowBlur = 9;
    g.shadowOffsetY = 5;
    g.drawImage(f, -an / 2, (-CAJA.y * k * L) / 100, an, al);
    g.restore();
  }
  return c;
}
/** → [[sufijo, datos webp en base64]…] */
export async function hacer(t) {
  let r = [], q = 0.84;
  if (t.tipo === "pieza") {
    const w = anchoPieza(t.clave), px = Math.round((w / CAJA.w) * Math.min(480, Math.max(230, 172 * t.k))), d = despiece(t.clave, t.mov);
    const grupos = d.partes.length ? [d.base, ...d.partes.filter((p) => p.f).map((p) => p.f)] : [figuras(t.clave)];
    const tras = d.partes.filter((p) => p.f).map((p) => !!p.tras), orden = [...grupos.keys()].sort((a, b) => (a && tras[a - 1] ? -1 : 0) - (b && tras[b - 1] ? -1 : 0) || a - b);
    const fotos = pieza(grupos, orden, [-w / 2, -CAJA.y, w, CAJA.h], px);
    let k = 1;
    r = [["", fotos[0]], ...d.partes.flatMap((p, i) => (p.f ? [[`${i}`, fotos[k++]]] : []))];
  } else if (t.tipo === "mini") r = [["", mini(t.u)]];
  else if (t.tipo === "pj") r = await personaje(t.p);
  else if (t.tipo === "edificio") { const [a, b] = edificio(t.e, 440); r = [["", a], [".luz", b]]; }
  else r = [["", { puerta: () => puerta(780), hoja: () => hoja(330), muro: () => muro(176), aro: () => aro(240), "aro-oro": () => aro(240, true), farol: () => farolillo(150) }[t.n]()]];
  if (t.n === "puerta") q = 0.74;
  if (t.n === "muro") q = 0.7;
  return r.map(([s, c]) => [s, c.toDataURL("image/webp", q).split(",")[1]]);
}
