// v41 · Viaje del Rey Mono: efectos de las casillas que miran al rival (reto 战, hechizo 定, espejo 换) y del cofre 宝.
import { Sprite, Vector3 } from "three";
import { textura } from "../tablero/materiales.js";
import { P, TAU, sitio } from "./montanaForma.js";
import { luz, pinta, polvareda, rayos, tex } from "./efectos.js";

const suave = (t) => t * t * (3 - 2 * t), lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const KAI = "STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif";
const guarda = (m, n, w, h, f) => ((m.tEfectos ||= {})[n] ||= textura(w, h, f));

/** Talismán de papel amarillo con el carácter del hechizo. */
const talisman = (m) => guarda(m, "talisman", 256, 512, (x) => {
  x.fillStyle = "#ffd74f"; x.beginPath(); x.roundRect(28, 10, 200, 492, 10); x.fill();
  x.strokeStyle = "#c3182c"; x.lineWidth = 7; x.strokeRect(44, 26, 168, 460); x.fillStyle = "#c3182c"; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = `700 58px ${KAI}`; x.fillText("敕令", 128, 74); x.font = `700 158px ${KAI}`; x.fillText("定", 128, 206);
  x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(128, 296); x.bezierCurveTo(60, 316, 196, 344, 128, 366); x.bezierCurveTo(56, 390, 200, 410, 128, 432); x.lineTo(128, 462); x.stroke();
});
/** Medallón con lo que sale del cofre. */
const medallon = (m, letra) => guarda(m, `med${letra}`, 256, 256, (x) => {
  const g = x.createRadialGradient(100, 84, 10, 128, 128, 122); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.55, "#f2bd42"); g.addColorStop(1, "#a96a12");
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.fillStyle = "#a5122a"; x.beginPath(); x.arc(128, 128, 96, 0, TAU); x.fill();
  x.strokeStyle = "#ffe9a6"; x.lineWidth = 4; x.beginPath(); x.arc(128, 128, 86, 0, TAU); x.stroke();
  x.fillStyle = "#fff3cf"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = letra.length > 1 ? "800 92px 'Plus Jakarta Sans', sans-serif" : `700 124px ${KAI}`; x.fillText(letra, 128, 136);
});
const pon = (m, mat, orden = 7) => { const o = new Sprite(mat); mat.depthTest = false; o.renderOrder = orden; m.mesa.mundo.add(o); return o; };
const quita = (o) => { o.removeFromParent(); o.material.dispose(); };

/** 定身法: el talismán baja girando, se pega y deja al personaje quieto hasta que pierda su turno. */
export async function congelar(m, k) {
  const f = m.fichas[k]; if (!f || f.talisman) return;
  const o = f.talisman = pon(m, pinta(talisman(m), 0)), y = 0.92; f.g.add(o); o.position.set(0.02, y, 0.3);
  if (m.quieto) { o.material.opacity = 1; o.scale.set(0.42, 0.84, 1); f.helado = true; return; }
  let dado = false;
  await m.mesa.paso(1150, (t) => {
    const a = suave(lim(t / 0.55)), b = lim((t - 0.55) / 0.45); o.material.opacity = Math.min(1, t * 6); o.position.y = y + (1 - a) * 3.4; o.material.rotation = (1 - a) * 2.2 + (b > 0 ? Math.sin(b * 14) * 0.12 * (1 - b) : 0);
    const e = 1 + (1 - a) * 1.5 + (b > 0 ? Math.sin(Math.PI * lim(b * 2)) * 0.22 : 0); o.scale.set(0.42 * e * (0.25 + 0.75 * Math.abs(Math.cos((1 - a) * 9))), 0.84 * e, 1);
    if (!dado && t >= 0.55) { dado = true; f.helado = true; m.onda(f.s, "#ffd35e", true); m.sacudir(0.07, 300); m.chispas(P(sitio(f.s).fi, sitio(f.s).r, sitio(f.s).y + 0.9, new Vector3()), { n: 18, color: "#ffd35e", fuerza: 2 }); }
  });
}
/** El talismán se despega y arde. */
export function soltar(m, k) {
  const f = m.fichas[k], o = f?.talisman; if (!o) return; f.talisman = null; f.helado = false;
  const fin = () => quita(o); if (m.quieto) { fin(); return; }
  m.mesa.paso(700, (t) => { o.position.y = 0.92 + t * 1.5; o.position.x = 0.02 + Math.sin(t * 7) * 0.2; o.material.rotation = t * 1.6; o.material.color.setRGB(1, 1 - t * 0.6, 1 - t); o.material.opacity = 1 - t ** 2; if (t >= 1) fin(); });
}
/** 宝: se abre el cofre y el premio sube entre rayos hasta quedarse a la vista. */
export async function cofre(m, i, letra) {
  const f = m.fichas[i]; if (!f || m.quieto) return;
  rayos(m, i, "#ffd35e", 2000, 5.6); m.fondo.fogonazo("#ffcf80", 0.35);
  const o = pon(m, pinta(medallon(m, letra), 0), 8), h = pon(m, luz(m.tHalo, "#ffcf70", 0), 7); m.chispas(f.g.position.clone().setY(f.g.position.y + 0.5), { n: 26, color: "#ffd35e", fuerza: 2.6, sube: 2.4 });
  await m.mesa.paso(1700, (t) => {
    const a = 1 - (1 - lim(t / 0.4)) ** 3, s = lim((t - 0.8) / 0.2); o.position.copy(f.g.position); o.position.y += 0.6 + a * 1.75 - s * 0.9; h.position.copy(o.position);
    const e = 0.95 * a * (1 - s * 0.75); o.scale.set(e * Math.max(0.06, Math.abs(Math.cos((1 - a) * 8))), e, 1); o.material.opacity = Math.min(1, t * 8) * (1 - s ** 3); h.scale.setScalar(2.6 * a); h.material.opacity = 0.6 * (1 - s);
  });
  quita(o); quita(h);
}
/** 换: dos remolinos de jade se tragan a los dos y cada uno sale en el sitio del otro. */
export async function cambiar(m, i, k) {
  const a = m.fichas[i], b = m.fichas[k]; if (!a || !b) return; const [sa, sb] = [a.s, b.s], canje = () => { a.s = sb; b.s = sa; };
  if (m.quieto) { canje(); m.repartir(true); m.recolocar(); return; }
  const anillos = [a, b].map((f) => { const o = pon(m, luz(tex(m, "rayos"), "#7ff0c8", 0), 5); o.userData = { p: f.g.position.clone().setY(f.g.position.y + 0.9) }; return o; });
  const gira = (ms, entra) => m.mesa.paso(ms, (t) => {
    const e = entra ? suave(t) : 1 - suave(t); for (const f of [a, b]) { f.figura.scale.setScalar(Math.max(0.01, e)); f.giro = (1 - e) * TAU * 1.5; }
    for (const o of anillos) { o.position.copy(o.userData.p); o.scale.setScalar(1.2 + (1 - e) * 2.6); o.material.rotation -= 0.09; o.material.opacity = 0.95 * Math.sin(Math.PI * (entra ? 0.5 + t / 2 : t / 2)); }
  });
  await gira(760, false); canje(); m.repartir(true); m.recolocar(); m.fondo.fogonazo("#7ff0c8", 0.3); await m.mesa.paso(520, () => {});
  for (const s of [sa, sb]) { m.onda(s, "#7ff0c8", true); polvareda(m, s, 8, 0.7); } await gira(620, true);
  for (const f of [a, b]) { f.giro = 0; f.figura.scale.setScalar(1); } anillos.forEach(quita); m.mesa.pedir();
}
/** 战: redoble; dos ráfagas, roja y azul, chocan sobre la casilla. */
export async function retar(m, s) {
  if (m.quieto) return; const q = sitio(s), c = P(q.fi, q.r, q.y + 1.1, new Vector3()), fi = m.cam.fi, der = new Vector3(-Math.sin(fi), 0, -Math.cos(fi));
  const l = [["#ff5a3c", -1], ["#4fa8ff", 1]].map(([col, d]) => { const o = pon(m, luz(tex(m, "cola"), col, 0), 8); o.userData = d; o.material.rotation = (d * -Math.PI) / 2; return o; }); let dado = false;
  await m.mesa.paso(820, (t) => { const k = lim(t / 0.55) ** 2; for (const o of l) { o.position.copy(c).addScaledVector(der, o.userData * 3.6 * (1 - k)); o.scale.set(1.1, 2.6, 1); o.material.opacity = Math.min(1, t * 6) * (1 - lim((t - 0.55) / 0.2)); } if (!dado && t >= 0.55) { dado = true; m.chispas(c, { n: 34, color: "#ffe28a", fuerza: 3.4 }); m.onda(s, "#ffd35e", true); m.sacudir(0.12, 420); m.fondo.fogonazo("#ff9f6a", 0.4); } });
  l.forEach(quita);
}
