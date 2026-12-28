// Segunda mitad del Viaje: el dragón de hielo, el duelo, las casillas y la cima. Sigue el reloj de viaje60.js.
import { partida, DURA } from "./viaje60-partida.js"; import * as M from "./motor.js"; import * as F from "./efectos.js"; import { golpe } from "./efectos-uno.js"; import { lienzo, onda, prisa, rayo, esquirlas, pieza, hoja, aire, grito, regla, nota, temblor, calma, luces, pon, fijo, curva, cuadro, V, X, B } from "./viaje60.js";
const { THREE, texto, dado, baston, tr, sal, ent, io, reb, lim, mez, azar, NT } = M;
const HIELO = ["#e8f8ff", "#5aa8ff", "#0a1a4a"], I1 = 19.5 * X, I2 = I1 + 1.5 * X, I3 = I2 + DURA, I4 = I3 + 4.5 * X, I5 = I4 + 5 * X - B; // el último pulso es la entrada del gong

// ═════════ 7 · la tirada del rival: el dragón de hielo ═════════
const hielo = { id: "vj-hielo", ini: I1, fin: I2, mundo: "nubes", clips: [["vj-hielo", 320]],
  monta(E) { luces(E, HIELO, 1.4); E.L = lienzo(E); E.t = grito(E, "冰龙出击！", { alto: 2.1, y: 5.6, estilo: "blanco", cuerpo: "#0a3a8c" }); E.r = nota(E, "对手也来*掷骰子*", { alto: 0.5, fondo: ["#1250b0", "#071f5c"], borde: "#a8e0ff" }); E.es = esquirlas(E, "hielo", 80, 3); E.on = onda(E, "#9fe0ff"); E.ni = aire(E, "nieve", 160, { color: "#e8f7ff", vel: 4 }); E.pr = prisa(E, "#c8ecff"); E.im = hoja(E, "impacto-hielo", 15, 4, 2, 8, 122); },
  marcos: (t) => [cuadro(K.hielo, t)],
  pinta(E, t) { const v = E.v; calma(v); const [z, cx, cy, g] = curva(K.hieloCam, t); E.L.cam(z, cx, cy, g); E.L.u.te.value = 0.6; E.L.u.co.value.set("#04102a");
    const G = 3 * B; E.t.vive(t, G - 0.1, 2.7, "lado", "vuela"); E.r.vive(t, 0.6, 2.7, 3.7); E.ni.u.uT.value = t; E.es.pon(t - G, 0.2, -2.6, 1, 9, 4, 1.3); E.on.pulsa(t, G, 0.2, -2.8, 22, 0.55, 0.7); { const q = (t - G) * 22; E.im.visible = q >= 0 && q < 8; E.im.paso(Math.min(7, Math.max(0, q) + 1)); E.im.position.set(0.2, -2.6, 1); } temblor(v, t, G, 0.55, 0.5); v.flash += golpe(t, G, 0.2) * 0.4 + golpe(t, 0, 0.25) * 0.35; v.croma = 0; E.pr.pinta(t, tr(t, 0.9, 1.2) * (1 - tr(t, 1.8, 2.1)) * 0.5 + golpe(t, G, 0.6) * 0.7); v.zoom += tr(t, 2.65, 2.81) * 0.35; } };

// 8 · el duelo está en viaje60-partida.js

// ═════════ 9 · las casillas: seis sorpresas, cada una con tiempo de leer su nombre ═════════
const P2 = 3 * B, SORP = [["cofre", 94, 30, 60, "宝箱"], ["farol", 80, 16, 42, "凤凰灯笼"], ["pozo", 85, 26, 52, "龙井"], ["agujero", 98, 52, 80, "黑洞"], ["talisman", 82, 42, 66, "定身符"], ["piedra", 100, 60, 92, "石龙"]];
const casillas = { id: "vj-casillas", ini: I3, fin: I4, mundo: "nubes", clips: SORP.map(([n, k]) => ["vj-" + n + (n === "piedra" ? "-gris" : ""), k]),
  monta(E) { luces(E); E.P = lienzo(E, 0, -91); E.L = lienzo(E, 0, -90); E.t = grito(E, "每一格，都有惊喜", { alto: 1.75, y: 5.75, paso: 0.09 }); E.n = SORP.map((s, i) => nota(E, `*${s[4]}*`, { alto: 0.95 })); E.pr = prisa(E); E.or = SORP.map((_, i) => esquirlas(E, ["oro", "fuego", "hielo", "hielo", "oro", "oro"][i], i === 3 || i === 5 ? 1 : 26, i)); },
  marcos: (t) => SORP.map(([, , a, b], i) => cuadro([[i * P2, a], [(i + 1.1) * P2, b]], t)),
  pinta(E, t) { const v = E.v; calma(v); v.glow = 0.5; const i = Math.min(5, Math.floor(t / P2 + 1e-6)), f = (t / P2 - i) * 2, p = i ? sal(tr(f, 0, 0.42)) : 1, d = [1, 0, -1, 0, 1, 0][i], h = d ? 0 : i % 4 === 1 ? 1 : -1; E.L.de(i); E.L.cam(1.22 - 0.07 * f + golpe(f, 0, 0.5) * 0.2, 0.5, 0.52, (i % 2 ? -1 : 1) * 0.05 * (1 - f / 2)); E.L.position.set((1 - p) * d * 12.4, (1 - p) * h * 22, 0); E.L.u.vx.value = (1 - p) * d * 0.5; E.L.u.vy.value = (1 - p) * h * 0.5; E.L.u.te.value = 0.6; E.P.visible = i > 0 && p < 1; if (E.P.visible) { E.P.de(i - 1); E.P.cam(1.1, 0.5, 0.52); E.P.position.set(-p * d * 4, -p * h * 6, 0); E.P.u.osc.value = 1 - p * 0.6; }
    E.t.vive(t, 0.05, 6 * P2 - 0.08, "pulso", "vuela"); SORP.forEach((_, k) => { E.n[k].vive(t, k * P2 + 0.07, (k + 1) * P2 - 0.08, -4.9); E.or[k].pon(t - k * P2 - 0.08, 0, -1.5, 1, 7, 4, 0.8); v.zoom += golpe(t, k * P2, 0.16) * 0.12; }); v.flash += golpe(f, 0, 0.3) * 0.16; E.pr.pinta(t, 0.3); } };

// ═════════ 10 · los últimos pasos y la cima ═════════
const CA = 1.5 * X, CB = 2.5 * X, CF = 5 * X - B; // cortes: últimos pasos · la copa, antes de que salgan los dragones · fiesta en el tablero, con el mono de la partida
const cima = { id: "vj-cima", ini: I4, fin: I5, mundo: "nubes", clips: [["vj-cima", 282], ["vj-copa", 68], ["vj-cima", 282]],
  monta(E) { luces(E); E.L = lienzo(E); E.r = regla(E, "五", "正好走到60，登顶！", -5.0); E.t = grito(E, "大圣登顶！", { alto: 2.3, y: 5.6 }); E.q = grito(E, "你能第一个登顶吗？", { alto: 1.75, y: 5.6, max: 8.6 }); E.or = [0, 1, 2].map((i) => esquirlas(E, "oro", 80, i * 3 + 1)); E.on = [0, 1, 2].map(() => onda(E)); E.ab = fijo(E, F.abanico(30, "#ffd27a", 14)); E.ab.renderOrder = 100; E.ab.material.depthTest = false; E.pe = aire(E, "petalo", 110, { color: "#ff9cc4", vel: 3 }); E.ch = aire(E, "chispa", 200, { color: "#ffe39a", vel: 3 }); E.pr = prisa(E); },
  marcos: (t) => [cuadro(K.cima, t), cuadro([[CA, 2], [CB, 60]], t), cuadro([[CB, 150], [CF, 150 + (CF - CB) * 30]], t)],
  pinta(E, t) { const v = E.v; calma(v); v.glow = t >= CA && t < CB ? 0.26 : 0.42; const s = t < CA ? 0 : t < CB ? 1 : 2, u = t - [0, CA, CB][s]; E.L.de(s); if (s === 0) { const [z, cx, cy, g] = curva(K.cimaCam, t); E.L.cam(z, cx, cy, g); } else if (s === 1) { const p = lim(u / (CB - CA)); E.L.cam(1.3 + 0.75 * sal(p), 0.5, 0.86 - 0.08 * p, 0.05 * (1 - p)); } else { const p = sal(lim(u / 2.2)); E.L.cam(mez(1.9, 1.04, p), mez(0.44, 0.5, p), mez(0.58, 0.5, p), 0.04 * (1 - p)); }; E.L.u.te.value = 0.6;
    E.r.vive(t, 0.1, CA - 0.05); E.t.vive(t, CA + 0.12, CB - 0.02, "estampa", "vuela"); E.q.vive(t, CB + 1.3, CF + 1, "abre"); E.on.forEach((o, i) => o.pulsa(t, [0, CA, CB][i] + 0.02, 0, i ? 1 : -2, 24, 0.7)); E.or.forEach((o, i) => o.pon(t - [CA, CA + 0.75 * X, CB + 0.05][i], [0, 2, -1][i], [-1, 2, 0][i], 1, 10, 5, 1.8));
    E.ab.u.T.value = t * 2; E.ab.u.a.value = [0, 0.1, 0.22][s]; E.ab.position.set(0, 0, -0.5); E.pe.u.uT.value = t; E.ch.u.uT.value = t; E.ch.u.uA.value = s ? 1 : 0.3; for (const [i, f] of [[0, 0.3], [1, 0.6], [2, 0.5]]) { const c = [0, CA, CB][i]; temblor(v, t, c, f, 0.5); v.flash += golpe(t, c, 0.22) * f * 0.6; v.zoom += golpe(t, c, 0.3) * 0.12; } E.pr.pinta(t, golpe(t, CA, 0.7) * 0.8 + golpe(t, CB, 0.7) * 0.6); v.flash += tr(t, CF - 0.16, CF) * 0.9; } };

const G3 = 3 * B;
// fotogramas de cada toma y encuadres: [segundo, fotograma] y [segundo, aumento, cx, cy, giro]
const K = { hielo: [[0, 8], [0.45, 24], [G3, 57], [2.2, 88], [2.62, 112], [2.8125, 121]], hieloCam: [[0, 1.12, 0.55, 0.42, 0.03], [0.45, 1.3, 0.6, 0.38, 0], [1.0, 1.95, 0.6, 0.27, -0.05], [G3 - 0.03, 2.1, 0.62, 0.26, -0.06], [G3 + 0.28, 1.12, 0.52, 0.5, 0.02], [2.3, 1.2, 0.5, 0.55, 0], [2.81, 1.5, 0.48, 0.68, -0.02]],
  cima: [[0, 40], [2.8125, 111]], cimaCam: [[0, 1.5, 0.55, 0.55, 0.05], [1.3, 1.2, 0.55, 0.52, -0.02], [1.7, 1.02, 0.5, 0.5, 0], [2.8125, 1.34, 0.55, 0.42, 0]] };
export const ESCENAS = [hielo, ...partida(I2), casillas, cima];
