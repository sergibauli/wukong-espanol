// Los mundos del vídeo: pintura con profundidad, dónde está el sol y el color de la luz.
import { mundo, TH } from "./motor.js";
const M = "/promo-douyin/v2/film/mundos/", BM = TH + "botica/mundos/", LG = TH + "unidades/lago/";
const lago = (k, sol, sol3, propio) => () => ({ malla: mundo({ img: (propio ? M : LG) + k + "-alto.webp", mapa: (propio ? M : LG) + k + "-alto-mapa.webp", sol }), fov: 58, shift: -0.56, sol3, km: 0.22, kx: 0.5, kz: 0.05 });
const botica = (k, sol3) => () => ({ malla: mundo({ img: BM + k + "-alto.webp", mapa: BM + k + "-alto-mapa.webp", k: 40, F: 0.694, hor: 0.5, agua: 0 }), fov: 64, sol3 });
export const MUNDOS = {
  lagoA1: lago("A1", [0.59, 0.3], [0.12, 0.14, -1], true), lagoA2: lago("A2", [0.5, 0.3], [0.1, 0.2, -1], true), lagoB1: lago("B1", [0.5, 0.3], [0.1, 0.2, -1], true), lagoB2: lago("B2", [0.5, 0.3], [0.1, 0.2, -1], true),
  bambu: botica("A1", [0.05, 0.25, -1]), ciudad: botica("A2", [0.1, 0.3, -1]), nieve: botica("B1", [0.1, 0.3, -1]), palacio: botica("B2", [0.1, 0.3, -1]),
  valle: () => ({ malla: mundo({ img: TH + "valle/fondo-movil.webp", mapa: M + "valle-mapa.png", k: 24, F: 0.9, asp: 960 / 2080, hor: 0.42, agua: 0 }), fov: 43, shift: -0.05, sol3: [0.2, 0.25, -1] }),
  salon: () => ({ malla: mundo({ img: TH + "sala/b2/fondo-movil.webp", plano: 20, F: 1.072, asp: 1080 / 2340, hor: 0.5, agua: 0 }), fov: 37, sol3: [0.15, 0.3, -1] }),
  nubes: () => ({ malla: mundo({ img: TH + "puerta/mundo.webp", mapa: M + "nubes-mapa.png", k: 24, F: 1.072, asp: 2048 / 1152, hor: 0.4, agua: 0 }), fov: 47, shift: -0.2, sol3: [-0.42, 0.24, -1] }),
};
export const LUZ = { A1: ["#fff8dc", "#b9d08a", "#17543a"], A2: ["#ffe3c4", "#a36bd0", "#24104f"], B1: ["#ffffff", "#9cc4e8", "#244a78"], B2: ["#ffe9b8", "#f07a4a", "#5a0d24"], ORO: ["#fff3d6", "#d99a4a", "#5a1420"] };
