// v34 · Láminas del primer plano de la Ruta. Cada una se dibuja por código como SVG (con textura estática) una sola vez
// por nivel y variante y se sirve como imagen: el navegador la rasteriza y la reutiliza en todas las unidades.
import { azar } from "./geometria.js";

const BASE = import.meta.env.BASE_URL || "./";
const n = (v) => Math.round(v * 10) / 10;
const mezcla = (a, b, t) => a + (b - a) * t;
const cubica = (p, t) => {
  const u = 1 - t;
  const c = (k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k];
  const d = (k) => 3 * u * u * (p[1][k] - p[0][k]) + 6 * u * t * (p[2][k] - p[1][k]) + 3 * t * t * (p[3][k] - p[2][k]);
  return [c(0), c(1), Math.atan2(d(1), d(0))];
};
const dado = (semilla) => {
  let k = semilla * 97 + 3;
  return (a = 0, b = 1) => mezcla(a, b, azar((k += 1.37)));
};
/** Hoja lanceolada con nervio: contorno desde (x, y) en el ángulo a */
const hoja = (x, y, a, largo, ancho, cae = 0) => {
  const tx = x + Math.cos(a) * largo;
  const ty = y + Math.sin(a) * largo + cae;
  const nx = -Math.sin(a) * ancho;
  const ny = Math.cos(a) * ancho;
  const mx = x + Math.cos(a) * largo * 0.4;
  const my = y + Math.sin(a) * largo * 0.4 + cae * 0.1;
  return `M${n(x)} ${n(y)}Q${n(mx + nx)} ${n(my + ny)} ${n(tx)} ${n(ty)}Q${n(mx - nx)} ${n(my - ny)} ${n(x)} ${n(y)}Z`;
};
const svg = (w, h, defs, cuerpo) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 1.5}" height="${h * 1.5}" viewBox="0 0 ${w} ${h}"><defs>${defs}<filter id="r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs>${cuerpo}</svg>`)}`;

/** Máscara que funde el pie de la lámina con el paisaje */
const DESVANECE = (h, desde) => `<linearGradient id="d" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${n(h * desde)}" y2="${h}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="900" height="900"><rect x="-20" y="-20" width="900" height="900" fill="url(#d)"/></mask>`;

/* A1 · Rama de pino cargada de nieve */
function pino(v) {
  const r = dado(11 + v * 7);
  const eje = v ? [[-10, 40], [70, 34], [150, 78], [232, 128]] : [[-10, 96], [64, 40], [150, 60], [246, 104]];
  const capas = { fondo: "", medio: "", luz: "", madera: "", nieveS: "", nieve: "", brillo: "" };
  const ramita = (x, y, a, largo, k) => {
    const fin = [x + Math.cos(a) * largo, y + Math.sin(a) * largo + largo * 0.12];
    capas.madera += `M${n(x)} ${n(y)}L${n(fin[0])} ${n(fin[1])}`;
    const pasos = Math.round(largo / 2.6);
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos;
      const px = mezcla(x, fin[0], t);
      const py = mezcla(y, fin[1], t);
      const l = mezcla(21, 11, t) * r(0.8, 1.15);
      [-1, 1].forEach((lado) => {
        const b = a + lado * mezcla(1.05, 0.45, t) + r(-0.14, 0.14);
        const linea = `M${n(px)} ${n(py)}L${n(px + Math.cos(b) * l)} ${n(py + Math.sin(b) * l + 2)}`;
        const q = r();
        if (q < 0.42) capas.fondo += `M${n(px + 1)} ${n(py + 4)}L${n(px + Math.cos(b) * l * 1.12)} ${n(py + Math.sin(b) * l * 1.12 + 7)}`;
        if (q > 0.62 && lado * Math.cos(a) < 0) capas.luz += linea;
        else capas.medio += linea;
      });
    }
    // Nieve: cordón irregular sobre la ramita, más gordo en el centro
    const m = 5;
    for (let i = 0; i < m; i++) {
      const t0 = 0.08 + (i / m) * 0.8 + r(0, 0.03);
      const t1 = t0 + 0.13;
      const seg = (dy) => `M${n(mezcla(x, fin[0], t0))} ${n(mezcla(y, fin[1], t0) - 3 + dy)}Q${n(mezcla(x, fin[0], (t0 + t1) / 2))} ${n(mezcla(y, fin[1], (t0 + t1) / 2) - 7 + dy)} ${n(mezcla(x, fin[0], t1))} ${n(mezcla(y, fin[1], t1) - 3 + dy)}`;
      if (r() < 0.82 && k) { capas.nieveS += seg(2.6); capas.nieve += seg(0); capas.brillo += seg(-2.4); }
    }
  };
  for (let i = 0; i < 11; i++) {
    const t = 0.05 + i * 0.09;
    const [x, y, a] = cubica(eje, Math.min(1, t));
    const largo = mezcla(82, 38, t) * r(0.85, 1.1);
    ramita(x, y, a + (i % 2 ? 0.75 : -0.7) + r(-0.1, 0.1), largo, 1);
  }
  const [fx, fy, fa] = cubica(eje, 0.98);
  ramita(fx, fy, fa, 40, 1);
  const tronco = `M${eje[0]}C${eje[1]} ${eje[2]} ${eje[3]}`;
  return { w: 330, h: 240, src: svg(330, 240, `<linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe9fb"/></linearGradient>`,
    `<g fill="none" stroke-linecap="round" transform="translate(4 14)"><path d="${capas.fondo}" stroke="#071c1c" stroke-width="2.2" opacity=".85"/><path d="${tronco}" stroke="#1d110b" stroke-width="10"/><path d="${tronco}" stroke="#5b3a24" stroke-width="5" transform="translate(0 -2)"/><path d="${capas.madera}" stroke="#2c1a10" stroke-width="3"/><path d="${capas.medio}" stroke="#14443c" stroke-width="1.7"/><path d="${capas.luz}" stroke="#4c927a" stroke-width="1.4"/><g filter="url(#r)"><path d="${capas.nieveS}" stroke="#8ea6d6" stroke-width="9"/><path d="${tronco}" stroke="#9db3de" stroke-width="7" stroke-dasharray="34 12 58 9" transform="translate(0 -4)"/><path d="${tronco}" stroke="#f5f9ff" stroke-width="5.4" stroke-dasharray="34 12 58 9" transform="translate(0 -6.4)"/><path d="${capas.nieve}" stroke="#eaf1ff" stroke-width="8"/><path d="${capas.brillo}" stroke="#fff" stroke-width="3.6"/></g></g>`) };
}

/* A2 · Roca de arenisca con cañas al sol poniente */
function roca(v) {
  const r = dado(31 + v * 5);
  const W = 300;
  const H = 300;
  let atras = "";
  let delante = "";
  let filo = "";
  let plumaS = "";
  let pluma = "";
  let plumaL = "";
  const cana = (x, y, alto, inc, capa) => {
    const tx = x + inc;
    const ty = y - alto;
    const d = `M${n(x - 1.6)} ${n(y)}Q${n(x + inc * 0.15)} ${n(y - alto * 0.6)} ${n(tx)} ${n(ty)}Q${n(x + inc * 0.15 + 2)} ${n(y - alto * 0.55)} ${n(x + 1.6)} ${n(y)}Z`;
    if (capa) delante += d;
    else atras += d;
    // penacho: barbas finas que caen con el viento
    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const px = tx - inc * 0.3 * (1 - t) + 14 * t * t;
      const py = ty + 58 * (1 - t) - 14;
      const l = Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) * 24 * r(0.6, 1.1) + 5;
      const lado = i % 3 ? 1 : -0.5;
      const b = `M${n(px)} ${n(py)}q${n(l * 0.45 * lado)} ${n(-9)} ${n(l * lado)} ${n(r(-3, 7))}`;
      const q = r();
      if (q < 0.4) plumaS += b;
      else if (q < 0.78) pluma += b;
      else plumaL += b;
    }
  };
  [[34, 216, 26, 0], [62, 176, 34, 0], [96, 206, 44, 1], [128, 132, 40, 1], [16, 150, 14, 1], [158, 96, 34, 0]].forEach(([x, a, i, c]) => cana(x + r(-6, 6), 262, a * r(0.94, 1.06), i, c));
  for (let i = 0; i < 46; i++) {
    const x = r(-6, 218);
    const l = r(30, 80) * (x > 150 ? 0.6 : 1);
    const a = -Math.PI / 2 + r(-0.55, 0.65);
    const d = hoja(x, 272, a, l, 2.6, 8);
    if (i % 3 === 0) atras += d;
    else if (i % 3 === 1) delante += d;
    else filo += d;
  }
  const piedra = "M-10 300V232Q2 206 30 204L58 188Q84 182 104 196L142 200Q172 214 182 238L214 262Q232 276 236 300Z";
  const caras = "M30 204L58 188Q84 182 104 196L92 222L48 230Z";
  const sombra = "M92 222L104 196L142 200Q172 214 182 238L150 256L112 250ZM150 256L182 238L214 262Q232 276 236 300H160Z";
  return { w: W, h: H, src: svg(W, H, `<linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e79a5a"/><stop offset=".45" stop-color="#a9552f"/><stop offset="1" stop-color="#4b1c22"/></linearGradient>${DESVANECE(H, 0.8)}<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .16" numOctaves="4" seed="${3 + v}"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .07  0 0 0 0 .08  0 0 0 2.6 -1.15"/><feComposite in2="SourceGraphic" operator="in"/></filter>`,
    `<g mask="url(#m)"><path d="${atras}" fill="#4a2a1c"/><g fill="none" stroke-linecap="round"><path d="${plumaS}" stroke="#8a4a30" stroke-width="2"/><path d="${pluma}" stroke="#d99a5c" stroke-width="1.8"/><path d="${plumaL}" stroke="#fff0c6" stroke-width="1.5"/></g><path d="${delante}" fill="#7a4a22"/><g filter="url(#r)"><path d="${piedra}" fill="url(#p)"/><path d="${caras}" fill="#f7bf7e" opacity=".75"/><path d="${sombra}" fill="#3a1420" opacity=".42"/><path d="${piedra}" filter="url(#g)" opacity=".8"/><path d="M-10 232Q2 206 30 204L58 188Q84 182 104 196L142 200" fill="none" stroke="#ffe0a6" stroke-width="2.4" stroke-linecap="round"/><path d="M-10 262Q60 246 112 250T236 296M-10 282Q80 268 220 290" fill="none" stroke="#4b1c22" stroke-width="2" opacity=".55"/></g><path d="${filo}" fill="#d08f3f"/></g>`) };
}

/* B1 · Cortina de sauce con luz de farol por detrás */
function sauce(v) {
  const r = dado(53 + v * 9);
  const W = 260;
  const H = 400;
  const capa = [{ t: "", h: "" }, { t: "", h: "" }, { t: "", h: "", f: "" }];
  for (let i = 0; i < 21; i++) {
    const k = i < 7 ? 0 : i < 14 ? 1 : 2;
    const x0 = r(-24, v ? 170 : 200);
    const largo = r(0.55, 1) * mezcla(385, 130, Math.max(0, x0) / 210);
    const cae = r(14, 46);
    const p = [[x0, -14], [x0 + cae, largo * 0.25], [x0 + cae * 1.1, largo * 0.6], [x0 + cae * 0.5, largo]];
    capa[k].t += `M${p[0]}C${p[1]} ${p[2]} ${p[3].map(n)}`;
    const hojas = Math.round(largo / 9);
    for (let j = 1; j <= hojas; j++) {
      const [x, y, a] = cubica(p, j / hojas);
      const lado = j % 2 ? 1 : -1;
      const l = r(17, 27) * (j > hojas - 4 ? 0.7 : 1);
      const d = hoja(x, y, a + lado * r(0.28, 0.62), l, 3.1, 4);
      capa[k].h += d;
      if (k === 2 && r() > 0.5) capa[2].f += hoja(x, y, a + lado * 0.45, l * 0.9, 1.1, 4);
    }
  }
  return { w: W, h: H, src: svg(W, H, `<linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1f2c"/><stop offset="1" stop-color="#1b4a50"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#12383f"/><stop offset=".6" stop-color="#2f7a6c"/><stop offset="1" stop-color="#7fbf8c"/></linearGradient>`,
    `<g fill="none" stroke-linecap="round" stroke="#081a24" stroke-width="1.5"><path d="${capa[0].t}"/><path d="${capa[1].t}" stroke="#143a40"/></g><path d="${capa[0].h}" fill="#071722" opacity=".9"/><path d="${capa[1].h}" fill="url(#a)"/><path d="${capa[2].t}" fill="none" stroke="#3b6a4c" stroke-width="1.4"/><path d="${capa[2].h}" fill="url(#b)"/><path d="${capa[2].f}" fill="#ffcf86" opacity=".6"/>`) };
}

/* B2 · Cañas de bambú gruesas con hojas */
function bambu(v) {
  const r = dado(71 + v * 13);
  const W = 260;
  const H = 520;
  let cuerpos = "";
  let detras = "";
  let medio = "";
  let luz = "";
  let nervio = "";
  const cana = (x, gr, inc, y0, osc) => {
    const px = (y) => x + inc * ((H - y) / H) ** 1.4;
    let y = H + 10;
    let paso = 92;
    while (y > y0) {
      const y1 = Math.max(y0, y - paso);
      const a = px(y);
      const b = px(y1);
      cuerpos += `<path d="M${n(a - gr)} ${n(y)}Q${n((a + b) / 2 - gr * 0.88)} ${n((y + y1) / 2)} ${n(b - gr)} ${n(y1)}L${n(b + gr)} ${n(y1)}Q${n((a + b) / 2 + gr * 0.88)} ${n((y + y1) / 2)} ${n(a + gr)} ${n(y)}Z" fill="url(#${osc ? "o" : "c"})"/>`;
      cuerpos += `<path d="M${n(b - gr - 1.5)} ${n(y1)}q${n(gr + 1.5)} 5 ${n(gr * 2 + 3)} 0" stroke="#16361f" stroke-width="3.4" fill="none"/><path d="M${n(b - gr - 1)} ${n(y1 + 3.4)}q${n(gr + 1)} 5 ${n(gr * 2 + 2)} 0" stroke="#e2efb8" stroke-width="1.7" fill="none" opacity=".8"/>`;
      if (y1 > y0 + 10 && y1 < H - 40) mata(b + gr * (r() > 0.3 ? 1 : -1), y1, osc);
      y = y1;
      paso *= 0.95;
    }
    mata(px(y0), y0, osc);
  };
  const mata = (x, y, osc) => {
    const m = osc ? 6 : 9;
    for (let i = 0; i < m; i++) {
      const a = mezcla(-0.5, 1.9, i / (m - 1)) + r(-0.16, 0.16);
      const l = r(38, 74);
      const ox = x + Math.cos(a) * r(4, 20);
      const oy = y + Math.sin(a) * r(2, 12) + 4;
      const d = hoja(ox, oy, a, l, 7.2, l * 0.22);
      if (osc || i % 3 === 0) detras += d;
      else if (i % 3 === 1) medio += d;
      else luz += d;
      if (!osc && i % 3) nervio += `M${n(ox)} ${n(oy)}L${n(ox + Math.cos(a) * l * 0.85)} ${n(oy + Math.sin(a) * l * 0.85 + l * 0.14)}`;
    }
  };
  if (v) { cana(104, 6, 34, 70, true); cana(18, 11, 22, 12, false); cana(62, 9, 30, 150, false); }
  else { cana(66, 6, 60, 36, true); cana(34, 12, 30, 60, false); cana(-2, 10, 22, 6, false); cana(110, 7, 20, 262, true); }
  return { w: W, h: H, src: svg(W, H, `<linearGradient id="c"><stop offset="0" stop-color="#1f4d2b"/><stop offset=".28" stop-color="#b9d67e"/><stop offset=".45" stop-color="#6fa653"/><stop offset="1" stop-color="#173b24"/></linearGradient><linearGradient id="o"><stop offset="0" stop-color="#17402a"/><stop offset=".4" stop-color="#3f7a48"/><stop offset="1" stop-color="#0f2c1e"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#cbe58a"/><stop offset="1" stop-color="#4c8f3e"/></linearGradient>${DESVANECE(H, 0.72)}`,
    `<g mask="url(#m)"><path d="${detras}" fill="#123a26"/>${cuerpos}<path d="${medio}" fill="#2f7038"/><path d="${luz}" fill="url(#h)"/><path d="${nervio}" stroke="#eef8c2" stroke-width=".9" opacity=".5" fill="none"/></g>`) };
}

const PINTOR = { A1: pino, A2: roca, B1: sauce, B2: bambu };
const hechas = new Map();
const lamina = (nivel, v) => {
  const clave = `${nivel}${v}`;
  if (!hechas.has(clave)) hechas.set(clave, PINTOR[nivel](v));
  return hechas.get(clave);
};
// Dónde se apoya cada una (% del alto de la unidad) y qué ancho ocupa
const SITIO = {
  A1: { y: [3, 62, 8], ancho: "clamp(130px, 27%, 270px)" },
  A2: { y: [64, 60, 67], ancho: "clamp(120px, 25%, 230px)" },
  B1: { y: [-4, 6, 0], ancho: "clamp(100px, 20%, 190px)" },
  B2: { y: [10, 24, 2], ancho: "clamp(90px, 18%, 170px)" },
};
const NUBES = { A1: ["A1/nube1", 540, 252], A2: ["B2/nube1", 570, 229], B2: ["B2/nube1", 570, 229] };

/** Láminas de la unidad `idx`: silueta (lado, altura y variante alternos) y jirón de nubes en la costura */
export function laminasPrimerPlano(nivel, idx, movil) {
  const nv = PINTOR[nivel] ? nivel : "A1";
  if (movil) return [];
  const lado = idx % 2 ? "izq" : "der";
  const otro = idx % 2 ? "der" : "izq";
  const sitio = SITIO[nv];
  const out = [{ ...lamina(nv, idx % 2), tipo: "silueta", lado, y: sitio.y[idx % 3], ancho: sitio.ancho, vel: 74 }];
  const nube = NUBES[nv];
  if (nube) out.push({ src: `${BASE}theme/ruta/mundo/${nube[0]}.webp`, w: nube[1], h: nube[2], tipo: "nube", lado: idx % 3 === 1 ? lado : otro, y: 86, ancho: "clamp(170px, 35%, 320px)", vel: 34 });
  return out;
}
