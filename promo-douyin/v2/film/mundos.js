// Los mundos del vídeo: pintura con profundidad, dónde está el sol y el color de la luz.
import { mundo, TH } from "./motor.js";
const M = "/promo-douyin/v2/film/mundos/", BM = TH + "botica/mundos/", LG = TH + "unidades/lago/";
const lago = (k, sol, sol3, propio) => () => ({ malla: mundo({ img: (propio ? M : LG) + k + "-alto.webp", mapa: (propio ? M : LG) + k + "-alto-mapa.webp", sol }), fov: 60, shift: -0.56, sol3 });
export const MUNDOS = {
  lagoA1: lago("A1", [0.59, 0.3], [0.12, 0.14, -1], true),
};
export const LUZ = { A1: ["#fff8dc", "#b9d08a", "#17543a"], A2: ["#ffe3c4", "#a36bd0", "#24104f"], B1: ["#ffffff", "#9cc4e8", "#244a78"], B2: ["#ffe9b8", "#f07a4a", "#5a0d24"], ORO: ["#fff3d6", "#d99a4a", "#5a1420"] };
