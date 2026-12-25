// v36 · Viaje del Rey Mono · quién es cada ficha. Jade = Yumimi (personaje original del dueño de la app), oro = Rey Mono.
export const FICHAS = [{ color: "jade", es: "Yumimi", zh: "Yumimi" }, { color: "oro", es: "Rey Mono", zh: "美猴王" }, { color: "laca", es: "Rojo", zh: "红" }, { color: "lapis", es: "Azul", zh: "蓝" }];
/** Los dos que se pueden elegir contra la máquina; el otro es el rival. `el` y `a`: cómo se nombra en una frase. */
export const HEROES = {
  jade: { nombre: "Yumimi", el: "Yumimi", a: "a Yumimi", zh: "Yumimi" },
  oro: { nombre: "Rey Mono", el: "El Rey Mono", a: "al Rey Mono", zh: "美猴王" },
};
export const otroHeroe = (color) => (color === "oro" ? "jade" : "oro");
/** Ilustración de una ficha; el Rey Mono tiene varias poses. */
export const imagen = (color, pose = "feliz") => (color === "oro" ? `./mono/${pose}.webp` : `./juegos/viaje/ficha-${color}.webp`);
