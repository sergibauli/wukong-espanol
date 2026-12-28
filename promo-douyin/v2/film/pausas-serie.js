// La serie en la sala de cine, con su reloj: viaje.html?lista=pausas-serie.js · 350 fotogramas de cine y 20 fotogramas del telón que se abre sobre los juegos (capturas/pel-17). El «1» cae en el 366: pulso 26
import { ESCENAS as G } from "./guion.js"; import * as CUA from "./efectos-cuatro.js"; import { lienzo, calma } from "./viaje60.js";
const F = 350 / 30; export const ESCENAS = [{ ...G.find((e) => e.id === "tv"), ini: 0, fin: F, paso: undefined }, { id: "tv-telon", ini: F, fin: F + 20 / 30, mundo: "nubes", ...CUA.telonAbre({ lienzo, calma }) }];
