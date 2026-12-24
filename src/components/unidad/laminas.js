// v34 · Parte la teoría de un punto en láminas del alto de la pantalla, sin tocar el contenido: corta por secciones y,
// si una sección no cabe, por bloques o por elementos de lista. El peso es una estimación del alto en píxeles.
import { columnas, EJEMPLOS, tipoLista } from "./teoria-tipos.js";

const lineas = (texto, porLinea) => Math.max(1, Math.ceil(String(texto || "").length / porLinea));

function pesoItem(b, x, enEjemplos, ancho) {
  const cpl = ancho / 8.6;
  const txt = x.raw ?? `${x.term} ${x.def || ""}`;
  const tipo = tipoLista(b, enEjemplos);
  if (tipo === "vocab") return 156 / Math.max(2, Math.floor((ancho + 10) / 160));
  const col = ancho > 480 && (tipo === "cambio" || tipo === "defs") ? Math.min(ancho < 560 ? 2 : 3, columnas(b.items, tipo === "defs" ? 90 : 0)) : 1;
  if (tipo === "cambio") return col > 1 ? 128 / col : 66;
  if (tipo === "frases") return 34 + lineas(txt, (ancho - 90) / 9) * 26;
  if (tipo === "conj") return ancho < 560 ? 170 : 92;
  if (tipo === "defs" && col > 1) return (78 + lineas(x.def, cpl / col - 5) * 25) / col;
  if (tipo === "defs") return ancho < 560 ? 48 + lineas(x.def, cpl) * 26 + 24 : 30 + lineas(x.def, cpl * 0.62) * 26 + 22;
  if (tipo === "pasos") return 18 + lineas(txt, cpl - 6) * 27;
  return 22 + lineas(txt, cpl - 5) * 27 + (x.sub ? x.sub.length * 27 : 0);
}
function pesoBloque(b, enEjemplos, ancho) {
  const cpl = ancho / 8.6;
  if (b.type === "h") return b.nivel === 1 ? 62 : 36;
  if (b.type === "p") return 16 + lineas(b.text, cpl) * 27;
  if (b.type === "table") return b.rows.length * 46 + 14;
  if (b.type === "pares") return Math.ceil(b.items.length / Math.max(1, Math.floor(ancho / 258))) * 62 + 14;
  if (b.type === "list") return b.items.reduce((n, x) => n + pesoItem(b, x, enEjemplos, ancho), 14);
  return 52 + (b.lines || []).slice(0, 8).reduce((n, l) => n + lineas(l, cpl - 9) * 26, 0);
}

// Listas y tablas: cortes con las mismas posiciones en español y en chino, para no descolocar la traducción
function cortar([b, z], desde, hasta, tipo) {
  const campo = b.type === "table" ? "rows" : b.lines ? "lines" : "items";
  const cab = b.type === "table";
  const total = b[campo].length;
  if (desde === (cab ? 1 : 0) && hasta === total) return [b, z];
  const igual = z?.[campo]?.length === total;
  const corta = (o) => ({ ...o, [campo]: cab ? [o[campo][0], ...o[campo].slice(desde, hasta)] : o[campo].slice(desde, hasta) });
  return [{ ...corta(b), inicio: (b.inicio || 0) + desde, tipo: b.tipo || tipo }, z ? (igual ? corta(z) : z) : z];
}

/** @returns [{ bloques, seccion, enEjemplos, sigue }] — `seccion` = nº de la sección con la que empieza la lámina */
export function enLaminas(bloques, { ancho, alto, cabecera = 0 }) {
  const laminas = [];
  const HUECO = 14;
  let actual = null;
  let peso = cabecera; // la primera lámina lleva además el título del punto
  let seccion = -1;
  let enEjemplos = false;
  let titulo = null; // último título de sección, para repetirlo si la sección continúa en otra lámina
  const nueva = (sigue) => {
    // Un título nunca se queda solo al final de la lámina: pasa a la siguiente con lo suyo
    const cola = [];
    while (actual?.bloques.length && actual.bloques.at(-1)[0].type === "h") cola.unshift(actual.bloques.pop());
    if (actual?.bloques.length) laminas.push(actual);
    const conSeccion = cola.some(([b]) => b.nivel === 1);
    actual = { bloques: cola, seccion, enEjemplos, sigue: sigue && !conSeccion };
    peso = cola.reduce((n, [b]) => n + pesoBloque(b, false, ancho) + HUECO, 0);
    if (actual.sigue && titulo) {
      actual.titulo = titulo;
      peso += 40;
    }
  };
  const poner = (par, p) => {
    if (!actual) actual = { bloques: [], seccion, enEjemplos, sigue: false };
    actual.bloques.push(par);
    peso += p + HUECO;
  };
  // La frase de entrada sube a la portada: no cuenta como contenido
  const conContenido = () => actual?.bloques.some(([b]) => b.type !== "h" && !(b.type === "p" && b.text.length <= 150));

  // Las notas se pintan de ocho en ocho líneas: las más largas siguen en otra tablilla, para que no se pierda nada
  bloques = bloques.flatMap((par) => {
    const n = par[0].lines?.length || 0;
    if (n <= 8) return [par];
    return Array.from({ length: Math.ceil(n / 8) }, (_, k) => cortar(par, k * 8, Math.min(n, k * 8 + 8)));
  });

  bloques.forEach((par) => {
    const b = par[0];
    const esSeccion = b.type === "h" && b.nivel === 1 && !EJEMPLOS.test(b.text);
    if (b.type === "h") enEjemplos = EJEMPLOS.test(b.text);
    else if (["note", "tip", "error"].includes(b.type)) enEjemplos = false;
    if (esSeccion) {
      // Cada apartado abre su propia lámina, con su portada
      if (conContenido()) nueva(false);
      seccion++;
      titulo = par;
      return poner(par, 62);
    }
    if (b.type === "h" && conContenido() && peso > alto * 0.45) nueva(false);
    const p = pesoBloque(b, enEjemplos, ancho);
    if (peso + p <= alto) return poner(par, p);
    if (!["list", "pares", "table"].includes(b.type)) {
      if (conContenido()) nueva(seccion >= 0);
      return poner(par, p);
    }
    // No cabe entera: se rellena lo que queda y sigue en la lámina siguiente
    const cab = b.type === "table";
    const total = b[cab ? "rows" : "items"].length;
    const uno = (k) => (b.type === "list" ? pesoItem(b, b.items[k], enEjemplos, ancho) : p / total);
    const tipo = b.type === "list" ? tipoLista(b, enEjemplos) : undefined;
    let desde = cab ? 1 : 0;
    while (desde < total) {
      const sitio = alto - peso - HUECO - (cab ? 46 : 0);
      let hasta = desde;
      let suma = 0;
      while (hasta < total && suma + uno(hasta) <= sitio) suma += uno(hasta++);
      // Lo que queda para la última se reparte a medias, y así ninguna lámina se queda con un solo elemento
      if (hasta < total && total - hasta < hasta - desde) hasta = desde + Math.ceil((total - desde) / 2);
      const quedan = total - hasta;
      if (quedan > 0 && hasta - desde < 2 && conContenido()) {
        nueva(seccion >= 0);
        continue;
      }
      if (hasta === desde) hasta = desde + 1;
      poner(cortar(par, desde, hasta, tipo), suma || uno(desde));
      desde = hasta;
      if (desde < total) nueva(seccion >= 0);
    }
    return undefined;
  });
  if (actual?.bloques.length) laminas.push(actual);
  return laminas;
}

const esTitulo = ([b]) => b.type === "h";
const esSeccionPar = ([b]) => b.type === "h" && b.nivel === 1 && !EJEMPLOS.test(b.text);
const nota = (b) => ["note", "tip", "error"].includes(b.type);

/**
 * Parte en dos una lámina que, ya medida en pantalla, no cabe. `cabe` = fracción del contenido que sí cabe (0–1).
 * Devuelve null si es un solo bloque indivisible: entonces la lámina se lee bajando.
 */
export function partirLamina(l, cabe, ancho) {
  if (!l.bloques) {
    const { ejemplos = [] } = l;
    if (ejemplos.length < 2) return null;
    const n = Math.min(ejemplos.length - (ejemplos.length > 3 ? 2 : 1), Math.max(1, Math.floor(ejemplos.length * cabe)));
    return [{ ...l, ejemplos: ejemplos.slice(0, n) }, { ...l, ejemplos: ejemplos.slice(n), primera: false }];
  }
  // Los ejemplos que se habían unido a la lámina son lo primero que sale
  if (l.ejemplos?.length) return [{ ...l, ejemplos: undefined }, { t: l.t, punto: l.punto, ejemplos: l.ejemplos, primera: false }];
  let ej = l.enEjemplos;
  const pesos = l.bloques.map(([b]) => {
    if (b.type === "h") ej = EJEMPLOS.test(b.text);
    else if (nota(b)) ej = false;
    return { ej, p: pesoBloque(b, ej, ancho) + 14 };
  });
  // Lo que se pasa por poco se parte por la mitad: dos láminas llenas mejor que una llena y otra vacía
  const limite = pesos.reduce((n, x) => n + x.p, 0) * (cabe > 0.55 ? 0.55 : cabe);
  let suma = 0;
  let i = 0;
  while (i < pesos.length - 1 && suma + pesos[i].p <= limite) suma += pesos[i++].p;

  // ¿Se puede cortar por dentro el bloque que se sale?
  const [b] = l.bloques[i];
  const campo = b.type === "table" ? "rows" : b.lines ? "lines" : b.items ? "items" : null;
  const ini = b.type === "table" ? 1 : 0;
  const total = campo ? b[campo].length : 0;
  const antes = l.bloques.slice(0, i).some((x) => !esTitulo(x));
  let a = null;
  let z = null;
  if (total - ini > 1) {
    let n = ini + Math.floor((total - ini) * Math.max(0, (limite - suma) / pesos[i].p));
    n = Math.min(total - 1, n);
    if (n - ini < 1 && !antes) n = ini + 1;
    if (n - ini >= 1) {
      const tipo = b.type === "list" ? tipoLista(b, pesos[i].ej) : undefined;
      a = [...l.bloques.slice(0, i), cortar(l.bloques[i], ini, n, tipo)];
      z = [cortar(l.bloques[i], n, total, tipo), ...l.bloques.slice(i + 1)];
    }
  }
  if (!a) {
    let corte = antes ? i : i + 1;
    // Un título no se queda solo al final
    while (corte > 0 && esTitulo(l.bloques[corte - 1])) corte--;
    if (corte === 0 || corte >= l.bloques.length) return null;
    a = l.bloques.slice(0, corte);
    z = l.bloques.slice(corte);
  }
  const secciones = a.filter(esSeccionPar);
  const empieza = esSeccionPar(z[0]);
  return [
    { ...l, bloques: a, ejemplos: undefined },
    { ...l, bloques: z, primera: false, seccionInicial: l.seccionInicial + secciones.length, enEjemplos: esTitulo(z[0]) ? false : pesos[Math.min(i, pesos.length - 1)].ej, sigue: !empieza, titulo: empieza ? null : secciones.at(-1) || l.titulo },
  ];
}

export const abreApartado = (l) => Boolean(l.bloques && esSeccionPar(l.bloques[0]));

/** Lo que sobra de una lámina, delante de la siguiente del mismo punto. */
export const unirLaminas = (a, b) => ({ ...a, bloques: [...a.bloques, ...(b.bloques || [])], ejemplos: b.ejemplos });
