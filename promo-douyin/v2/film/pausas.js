// Trozos del Viaje con pausa de lectura y reloj propio desde 0: viaje.html?lista=pausas.js&lento=1&pieza=bola|pregunta
import { ESCENAS as P } from "./viaje60-partida.js"; import { ESCENAS as V } from "./viaje60.js";
const Q = new URLSearchParams(location.search).get("pieza") === "pregunta", L = Q ? V : P, i = L.findIndex((e) => e.id === (Q ? "vj-pregunta" : "du-elige")), k = L[i].ini;
export const ESCENAS = L.slice(i, i + 2).map((e, j) => ({ ...e, ini: e.ini - k, fin: e.fin - k, paso: j ? e.paso : undefined }));
