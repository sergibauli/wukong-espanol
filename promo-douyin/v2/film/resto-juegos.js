// Entrada a los 17 juegos (sustituye 4034–4146; dura 281 fotogramas, tres compases más): el fondo es 3D de Blender (blender/juegos.py); aquí van títulos y chispas.
// Golpes: cae el 1 en 0,53 · cae el 7 en 0,77 · se abre en 1,0 · parejas gigantes que saltan del agua: 水/AGUA 1,94, 猫/GATO 2,41, 家/CASA 2,88 · se apilan (3,64–4,20, una cada 0,07) y 龙 cierra en 4,28 · se abren 4,69 · la ruleta sale 4,75, frena y se para 6,16 con fuegos · la gradería se eleva 6,95 · los 17 se encienden (6,95–7,55) · el de cartas viene desde 8,72
import { particulas, tr, ent, mez, pon, golpe, luces, lienzo, titulo, frase, calma } from "./resto.js"; import { onda } from "./efectos-uno.js";
const N = 281, FIN = N / 30, JU = [[2.0, "宫殿*麻将*", 4.66], [4.95, "单词*轮盘*", 6.9]];
export const ESCENAS = [
  { id: "juegos", ini: 0, fin: FIN, mundo: "nubes", clips: [["juegos3d", N]], marcos: (t) => [Math.min(N - 1, Math.round(t * 30))],
    monta(E) { luces(E, 1.2); E.L = lienzo(E); E.on = pon(E, onda("#ffe08a")); E.t1 = titulo(E, "17*款小游戏*", { alto: 2.1, brillo: false }); E.f1 = frase(E, "边玩边*记单词*", 4.2, { alto: 0.95 }); E.no = JU.map(([, n]) => frase(E, n, 4.2, { alto: 0.95 })); E.ch = pon(E, particulas("chispa", 120, { color: "#ffe49a", vel: 1.4 })); },
    pinta(E, t) { const v = E.v; calma(v); v.glow = 0.28 + (golpe(t, 0.53, 0.3) + golpe(t, 0.77, 0.3)) * 0.2; v.flash = golpe(t, 0.53, 0.12) * 0.05 + golpe(t, 0.77, 0.14) * 0.06 + ent(tr(t, 9.24, FIN)) * 0.3; v.zoom = golpe(t, 1.05, 0.45) * 0.08;
      const te = (golpe(t, 0.53, 0.3) + golpe(t, 0.77, 0.3)) * 0.012; E.L.cam(1 + te, 0.5 + te * 0.3 * Math.sin(t * 80), 0.5 + te * 0.3 * Math.sin(t * 67));
      E.on.pon(t - 0.53, -1.6, -2.4, -2, 7); E.t1.vive(t, 1.6, 9.2); E.f1.vive(t, 7.35, 9.1); JU.forEach(([a, , b], i) => E.no[i].vive(t, a + 0.02, b)); E.ch.u.uT.value = t; E.ch.u.uA.value = mez(0.2, 0.5, tr(t, 1, 1.6)); } },
];
