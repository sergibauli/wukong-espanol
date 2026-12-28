import { arte } from "./arte.js";
// v43 · Viaje del Rey Mono · quién es cada ficha. Todos los dibujos son del dueño de la app. `color` identifica al jugador.
export const QUIEN = { jade: "yumimi", oro: "mono", laca: "luz", lapis: "nube", hoja: "hoja" };
/** Los que se pueden elegir. Contra la máquina el rival es el Rey Mono (o Yumimi, si eliges al Rey Mono). `el` y `a`: cómo se nombra en una frase. */
export const HEROES = {
  jade: { nombre: "Yumimi", el: "Yumimi", a: "a Yumimi", zh: "Yumimi", mote: "小伙伴" },
  oro: { nombre: "Rey Mono", el: "El Rey Mono", a: "al Rey Mono", zh: "美猴王", mote: "美猴王" },
  laca: { nombre: "Luz", el: "Luz", a: "a Luz", zh: "小光", mote: "小光" },
  hoja: { nombre: "Hoja", el: "Hoja", a: "a Hoja", zh: "小叶", mote: "小叶" },
  lapis: { nombre: "Nube", el: "Nube", a: "a Nube", zh: "小云", mote: "小云" },
};
/** Partida de 2 a 4 personas: en este orden. */
export const FICHAS = ["jade", "oro", "laca", "lapis"].map((color) => ({ color, es: HEROES[color].nombre, zh: HEROES[color].zh }));
export const otroHeroe = (color) => (color === "oro" ? "jade" : "oro");
/** Ilustración de una ficha; `pose` es la del Rey Mono, y al ganar todos levantan los brazos. */
/** La cara, recortada en cuadrado de su lámina de frente (cara-*.webp): para los marcadores redondos. */
export const cara = (color) => arte(`./juegos/viaje/cara-${QUIEN[color]}.webp`);
export const imagen = (color, pose = "feliz") => (color === "oro" ? `./mono/${pose}.webp` : pose === "trofeo" ? arte(`./juegos/viaje/personajes/${QUIEN[color]}-triunfo.webp`) : color === "jade" ? arte("./juegos/viaje/ficha-jade.webp") : arte(`./juegos/viaje/personajes/${QUIEN[color]}-frente.webp`));
