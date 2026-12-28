// Entrada a los 17 juegos (sustituye 4034–4146; dura 224 fotogramas, dos compases más): el fondo es 3D de Blender (blender/juegos.py); aquí van títulos, golpes de luz y chispas.
// Golpes: cae el 1 en 0,53 · cae el 7 en 0,77 · se abre en 1,0 · los juegos salen de 1,16 a 1,9 · el coche pasa derrapando (2,41–3,2) · diez fichas caen (3,34 a 3,92, una cada 0,06) · la ruleta gira y se para (4,28 → 5,0) · se abre el telón (5,38) y entramos · destello 6,13 y los 17 juntos con fuegos · el de cartas viene desde 6,92
import { particulas, tr, ent, mez, pon, golpe, luces, lienzo, titulo, frase, calma } from "./resto.js"; import { onda } from "./efectos-uno.js";
const FIN = 224 / 30, JU = [[2.41, "3D*赛车*"], [3.34, "宫殿*麻将*"], [4.28, "单词*轮盘*"], [5.22, "对话*剧场*"]];
export const ESCENAS = [
  { id: "juegos", ini: 0, fin: FIN, mundo: "nubes", clips: [["juegos3d", 224]], marcos: (t) => [Math.min(223, Math.round(t * 30))],
    monta(E) { luces(E, 1.2); E.L = lienzo(E); E.on = [0, 1].map(() => pon(E, onda("#ffe08a"))); E.t1 = titulo(E, "17*款小游戏*", { alto: 2.1 }); E.f1 = frase(E, "边玩边*记单词*", 4.45, { alto: 0.6 }); E.no = JU.map(([, n]) => frase(E, n, 4.2, { alto: 0.95 })); E.oj = JU.map(() => pon(E, onda("#ffd27a"))); E.ch = pon(E, particulas("chispa", 120, { color: "#ffe49a", vel: 1.4 })); },
    pinta(E, t) { const v = E.v; calma(v); v.glow = 0.3 + (golpe(t, 0.53, 0.3) + golpe(t, 0.77, 0.3)) * 0.25; v.flash = golpe(t, 0.53, 0.12) * 0.07 + golpe(t, 0.77, 0.14) * 0.09 + golpe(t, 0, 0.12) * 0.15 + Math.exp(-(((t - 6.13) / 0.075) ** 2)) * 0.9 + ent(tr(t, 7.3, FIN)) * 0.55; v.zoom = golpe(t, 1.05, 0.5) * 0.1 + JU.reduce((s, [a]) => s + golpe(t, a, 0.18) * 0.09, 0) + ent(tr(t, 7.05, FIN)) * 0.16;
      const te = (golpe(t, 0.53, 0.3) + golpe(t, 0.77, 0.3)) * 0.012; E.L.cam(1 + te, 0.5 + te * 0.3 * Math.sin(t * 80), 0.5 + te * 0.3 * Math.sin(t * 67));
      E.on[0].pon(t - 0.53, -1.6, -2.4, -2, 7); E.on[1].pon(t - 0.77, 1.4, -2.4, -2, 9); E.t1.vive(t, 1.6, 7.15); E.f1.vive(t, 6.3, 7.1); JU.forEach(([a], i) => { E.no[i].vive(t, a + 0.02, a + 0.8); E.oj[i].pon(t - a, -0.4, -1.2, -2, 10); }); E.ch.u.uT.value = t; E.ch.u.uA.value = mez(0.2, 0.5, tr(t, 1, 1.6)); } },
];
