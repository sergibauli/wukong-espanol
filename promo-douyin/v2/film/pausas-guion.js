// Trozos del guion con pausa de lectura, con reloj propio desde 0: viaje.html?lista=pausas-guion.js&lento=1
import { ESCENAS as G } from "./guion.js"; const PU = 1.875 / 4;
const de = (id) => G.findIndex((e) => e.id === id), i = de("diccionario"), k = G[i].ini, MAS = 4 * PU;
export const ESCENAS = [{ ...G[i], ini: 0, fin: G[i].fin - k + MAS, paso: undefined }, { ...G[i + 1], ini: G[i + 1].ini - k + MAS, fin: G[i + 1].fin - k + MAS }];
