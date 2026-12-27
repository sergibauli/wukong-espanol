// v75 · Viaje del Rey Mono · el dado del duelo va en las manos de quien tira: el cuerpo vivo (Cuerpo.jsx) dice dónde las tiene y cuándo suelta, y la escena (montana.js) lleva el dado ahí. Uno por lado: 0 fuego, 1 hielo.
/** x, y: centro del hueco entre las manos, en píxeles de pantalla · r: lo que cabe en él · t: cuándo se midió · va: la escena pide que lance · suelta: ya ha salido de sus manos. */
export const manos = Object.assign([{ t: -1e9 }, { t: -1e9 }], { manda: false });
