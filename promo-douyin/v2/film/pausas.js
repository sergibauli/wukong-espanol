// Trozos del Viaje con pausa de lectura, con reloj propio desde 0: viaje.html?lista=pausas.js&lento=1
import { ESCENAS as P } from "./viaje60-partida.js";
const i = P.findIndex((e) => e.id === "du-elige"), k = P[i].ini;
export const ESCENAS = P.slice(i, i + 2).map((e) => ({ ...e, ini: e.ini - k, fin: e.fin - k }));
