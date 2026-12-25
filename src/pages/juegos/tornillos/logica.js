// v38 · Tornillos: niveles, placas que cuelgan y caen, y qué tornillos están libres. Sin React ni gráficos.
import { FORMAS, formasPara } from "./formas.js";

export const R = 0.46; // radio de un tornillo
/** Huecos sueltos de cada nivel: al avanzar hay menos margen */
export const huecosDelNivel = (n) => (n < 4 ? 5 : n < 7 ? 4 : 3);
const mezclar = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Palabras de cada nivel: empieza con tres y llega a ocho */
export const palabrasDelNivel = (n) => Math.min(8, 2 + n);

/** Punto de una placa → tablero, y al revés */
export const aTablero = (p, [x, y]) => { const c = Math.cos(p.a), s = Math.sin(p.a); return [p.x + x * c - y * s, p.y + x * s + y * c]; };
const aPlaca = (p, x, y) => { const c = Math.cos(p.a), s = Math.sin(p.a), a = x - p.x, b = y - p.y; return [a * c + b * s, -a * s + b * c]; };
const cubre = (p, t) => Math.hypot(t.x - p.x, t.y - p.y) < p.f.radio + R && p.f.d(...aPlaca(p, t.x, t.y)) < R * 0.45;

/** ¿Qué placa de encima tapa este tornillo? (la más alta) · null si está libre */
export const tapadoPor = (placas, t) => { for (let i = placas.length - 1; i > t.placa; i--) if (!placas[i].suelta && cubre(placas[i], t)) return placas[i]; return null; };

function repartir(total, r) { // tornillos por placa: de 2 a 4
  const l = []; let q = total;
  while (q > 0) { const n = q <= 4 ? q : Math.min(q - 2, 2 + Math.floor(r() * 3)); l.push(n); q -= n; }
  if (l[l.length - 1] === 1) { l.pop(); const i = l.findIndex((n) => n < 4); if (i >= 0) l[i]++; else { l[0]--; l.push(2); } }
  return mezclar(l, r);
}

function colocar(cuentas, W, H, r) {
  const placas = [], tornillos = []; let antes = null;
  cuentas.forEach((n, i) => {
    const pos = formasPara(n).filter((f) => f !== antes), f = (antes = pos[Math.floor(r() * pos.length)]), uso = f.p.length > n ? mezclar(f.p, r).slice(0, n) : f.p;
    let p = null;
    for (let k = 0; k < 60 && !p; k++) {
      const a = f.nombre === "calabaza" || f.nombre === "nube" || f.nombre === "mariposa" ? (r() - 0.5) * 0.7 : r() * Math.PI * 2;
      const c = { id: i, f, a, x: 0, y: 0, v: 0, vy: 0, quedan: n, suelta: false, pivote: null }, b = f.borde.map((q) => aTablero(c, q)), xs = b.map((q) => q[0]), ys = b.map((q) => q[1]);
      const x0 = -W / 2 - Math.min(...xs), x1 = W / 2 - Math.max(...xs), y0 = -H / 2 - Math.min(...ys), y1 = H / 2 - Math.max(...ys);
      if (x1 < x0 || y1 < y0) continue;
      c.x = x0 + r() * (x1 - x0); c.y = y0 + r() * (y1 - y0); p = c;
    }
    if (!p) return;
    placas.push(p); uso.forEach((q) => { const [x, y] = aTablero(p, q); tornillos.push({ id: tornillos.length, placa: i, local: q, x, y, en: "placa" }); });
  });
  return { placas, tornillos };
}

/** Un orden en que se pueden sacar todos (las placas de encima se van cayendo) */
function orden({ placas, tornillos }, r) {
  const ps = placas.map((p) => ({ ...p })), quedan = new Set(tornillos), l = [];
  while (quedan.size) {
    const libres = [...quedan].filter((t) => !tapadoPor(ps, t)); if (!libres.length) return null;
    // Se tiende a terminar la placa empezada, como hace quien juega
    const t = libres.sort((a, b) => ps[a.placa].quedan - ps[b.placa].quedan)[Math.floor(r() ** 1.6 * libres.length)];
    quedan.delete(t); l.push(t); if (!--ps[t.placa].quedan) ps[t.placa].suelta = true;
  }
  return l;
}

/** Cuántos huecos sueltos hacen falta sacándolos en ese orden, con dos cajas abiertas */
function huecosPara(sec, palabras) {
  let sig = 0, max = 0; const sueltos = [], cajas = [];
  const abrir = () => { while (cajas.length < 2 && sig < palabras.length) cajas.push({ p: palabras[sig++], faltan: null }); cajas.forEach((c) => { c.faltan ??= c.p.sil.map((s, i) => s + i); }); };
  const meter = (k) => { const c = cajas.find((q) => q.faltan.includes(k)); if (!c) return false; c.faltan.splice(c.faltan.indexOf(k), 1); if (!c.faltan.length) { cajas.splice(cajas.indexOf(c), 1); abrir(); for (let i = 0; i < sueltos.length; i++) if (meter(sueltos[i])) { sueltos.splice(i, 1); i = -1; } } return true; };
  abrir();
  for (const k of sec) { if (!meter(k)) sueltos.push(k); max = Math.max(max, sueltos.length); }
  return max;
}

/** Tamaño del tablero con las proporciones del sitio libre: con pocos tornillos es más pequeño, así se ven más grandes */
export const medidas = (tornillos, proporcion = 1) => { const area = 31 + Math.max(0, tornillos - 9) * 2.15, p = Math.max(0.72, Math.min(1.9, proporcion)), H = Math.max(5.1, Math.sqrt(area / p)); return { W: Math.max(5.4, area / H), H }; };

/**
 * Nivel nuevo. `palabras`: [{ es, zh, sil }] · W×H: tablero. Primero se pone el orden de salida y luego se reparten las sílabas
 * siguiéndolo con algo de desorden (más cuanto mayor es `dureza`, 0–1): así siempre hay una solución que deja al menos un hueco suelto libre.
 */
export function crearNivel(palabras, { W = 8, H = 9, r = Math.random, dureza = 0, huecos = 5 } = {}) {
  const total = palabras.reduce((s, p) => s + p.sil.length, 0); let mejor = null;
  for (let v = 0; v < 220; v++) {
    const t = colocar(repartir(total, r), W, H, r); if (t.tornillos.length !== total) continue;
    const libres = t.tornillos.filter((q) => !tapadoPor(t.placas, q)).length / total;
    // Que llenen la puerta: cuántos puntos de una rejilla quedan sin placa
    let vacio = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = ((i + 0.5) / 8 - 0.5) * W * 0.92, y = ((j + 0.5) / 8 - 0.5) * H * 0.92; if (!t.placas.some((p) => p.f.d(...aPlaca(p, x, y)) < 0)) vacio++; }
    const nota = Math.abs(libres - (total < 10 ? 0.6 : 0.5)) + (vacio / 64) * 1.6 + r() * 0.03;
    const o = (!mejor || nota < mejor.nota) && orden(t, r); if (o) mejor = { ...t, nota, o };
  }
  if (!mejor) return null;
  const fichas = palabras.flatMap((p) => mezclar(p.sil.map((s, i) => ({ sil: s, pos: i })), r)); let sec = fichas;
  const pide = total < 8 ? 0 : Math.min(huecos - 1, Math.round(1 + dureza * 4)), tope = huecos - 1; let cerca = 99;
  for (let v = 0; v < 240 && cerca; v++) {
    const s = fichas.map((f, i) => ({ f, k: i + r() * (3 + dureza * 16) * (1 - v / 300) })).sort((a, b) => a.k - b.k).map((q) => q.f), h = huecosPara(s.map((f) => f.sil + f.pos), palabras);
    if (h <= tope && Math.abs(h - pide) < cerca) { cerca = Math.abs(h - pide); sec = s; }
  }
  mejor.o.forEach((t, i) => Object.assign(t, sec[i]));
  return { placas: mejor.placas, tornillos: mejor.tornillos, palabras, W, H };
}

/** Sale un tornillo de su placa: si solo queda uno (aunque ya esté saliendo), la placa cuelga de él; si no queda ninguno, cae. */
export function aflojar(nivel, t) {
  const p = nivel.placas[t.placa]; t.en = "fuera"; p.quedan--;
  if (p.quedan === 1) { const u = nivel.tornillos.find((q) => q.placa === t.placa && q.en !== "fuera"); p.pivote = { l: u.local, x: u.x, y: u.y }; p.v += (Math.random() - 0.5) * 0.4; }
  if (!p.quedan) { p.suelta = true; p.pivote = null; p.v += (Math.random() - 0.5) * 1.6; p.vy = -1.2; }
  return p;
}

/** Avanza el peso de las placas. Devuelve true si algo se mueve. */
export function pesar(nivel, dt, quieto) {
  let mueve = false; const h = Math.min(0.02, dt);
  for (const p of nivel.placas) {
    if (p.fuera) continue;
    if (p.suelta) { if (quieto) p.fuera = true; else { p.vy += 26 * dt; p.y += p.vy * dt; p.a += p.v * dt; p.fuera = p.y > nivel.H / 2 + 9; } mueve = true; continue; }
    if (!p.pivote) continue;
    const { l, x, y } = p.pivote, dx = p.f.cg[0] - l[0], dy = p.f.cg[1] - l[1]; if (Math.hypot(dx, dy) < 0.12) continue;
    const base = Math.atan2(dx, dy); // ángulo del centro de gravedad respecto a «abajo» con la placa sin girar
    const fase = () => { const q = base - p.a; return Math.atan2(Math.sin(q), Math.cos(q)); };
    if (quieto) { if (Math.abs(fase()) < 0.001) continue; p.a = base; p.v = 0; mueve = true; }
    else { if (Math.abs(fase()) < 0.004 && Math.abs(p.v) < 0.012) continue; for (let s = 0; s < dt; s += h) { p.v += (17 * Math.sin(fase()) - 1.7 * p.v) * h; p.a += p.v * h; } mueve = true; }
    const c = Math.cos(p.a), s = Math.sin(p.a); p.x = x - (l[0] * c - l[1] * s); p.y = y - (l[0] * s + l[1] * c);
  }
  return mueve;
}
export { FORMAS };
