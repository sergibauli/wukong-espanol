// Hoja de control: los dos personajes del juego en todos los dibujos que se usan en la película, a la misma escala.
import * as M from "./motor.js"; import { luchador } from "./mono-juego.js"; import { mira, V3 } from "./arena.js"; const N = ["frente", "lanza", "salto", "triunfo", "triste"];
const s = (tipo, ini) => ({ id: "ctl-" + tipo, ini, fin: ini + 10, mundo: "nubes", async monta(E) { E.f = luchador(E, tipo, 5.6); await E.f.listo; }, pinta(E, t) { const v = E.v; v.luz = v.foco = v.rayos = 0; v.glow = 0.15; const i = Math.floor(t); E.f.pon(1.2, [[0, N[i % 5]]], {}); E.f.luz(V3(4, 5, 5), "#ff8a3a", i > 4 ? 1 : 0); mira(E, V3(0, 3, 18), V3(0, 2.8, 0), 0, 32); } });
export const ESCENAS = [s("mono", 0), s("yumimi", 10)];
