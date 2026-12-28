// Entrada a los 17 juegos (sustituye 4034–4146; dura 168 fotogramas, un compás más): el fondo es 3D de Blender (blender/juegos.py); aquí van títulos, golpes de luz y chispas.
// Golpes: cae el 1 en 0,53 · cae el 7 en 0,77 · se abre en 1,0 · los juegos salen de 1,16 a 1,9 · el de cartas viene a cámara desde 4,95
import { particulas, tr, ent, mez, pon, golpe, luces, lienzo, titulo, frase, calma } from "./resto.js"; import { onda } from "./efectos-uno.js";
const FIN = 168 / 30;
export const ESCENAS = [
  { id: "juegos", ini: 0, fin: FIN, mundo: "nubes", clips: [["juegos3d", 168]], marcos: (t) => [Math.min(167, Math.round(t * 30))],
    monta(E) { luces(E, 1.2); E.L = lienzo(E); E.on = [0, 1].map(() => pon(E, onda("#ffe08a"))); E.t1 = titulo(E, "17*款小游戏*", { alto: 2.1 }); E.f1 = frase(E, "边玩边*记单词*", 4.45, { alto: 0.6 }); E.ch = pon(E, particulas("chispa", 120, { color: "#ffe49a", vel: 1.4 })); },
    pinta(E, t) { const v = E.v; calma(v); v.glow = 0.3 + (golpe(t, 0.53, 0.3) + golpe(t, 0.77, 0.3)) * 0.25; v.flash = golpe(t, 0.53, 0.12) * 0.16 + golpe(t, 0.77, 0.14) * 0.2 + golpe(t, 0, 0.2) * 0.4 + ent(tr(t, 5.45, FIN)) * 0.55; v.zoom = golpe(t, 1.05, 0.5) * 0.1 + ent(tr(t, 5.15, FIN)) * 0.16;
      const te = (golpe(t, 0.53, 0.3) + golpe(t, 0.77, 0.3)) * 0.012; E.L.cam(1 + te, 0.5 + te * 0.3 * Math.sin(t * 80), 0.5 + te * 0.3 * Math.sin(t * 67));
      E.on[0].pon(t - 0.53, -1.6, -2.4, -2, 7); E.on[1].pon(t - 0.77, 1.4, -2.4, -2, 9); E.t1.vive(t, 1.4, 5.2); E.f1.vive(t, 1.8, 5.15); E.ch.u.uT.value = t; E.ch.u.uA.value = mez(0.2, 0.5, tr(t, 1, 1.6)); } },
];
