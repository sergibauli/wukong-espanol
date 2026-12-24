// v34 · Reglas de UNO, sin nada de pantalla: funciones puras que reciben un estado y devuelven otro.
// Mazo clásico de 108 cartas; cada carta lleva una palabra de la unidad. Jugador 0 = alumno, 1 = Rey Mono.
export const PALOS = ["red", "green", "blue", "yellow"];
export const YO = 0;
export const MONO = 1;

export function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

let ultimoId = 0;

/** 4 palos × (un 0, dos del 1 al 9, 2 saltos, 2 cambios de sentido, 2 «+2») + 4 comodines + 4 «+4». */
export function crearMazo(palabras) {
  const mazo = [];
  const poner = (color, type, value, palabra) => mazo.push({ id: ++ultimoId, color, type, value, word: palabra?.es, translation: palabra?.zh, voz: palabra?.voz || palabra?.es });
  PALOS.forEach((color, k) => {
    const suyas = palabras.filter((_, i) => i % 4 === k);
    const palabra = (n) => suyas[n % Math.max(suyas.length, 1)] || palabras[n % Math.max(palabras.length, 1)];
    poner(color, "number", 0, palabra(0));
    for (let n = 1; n <= 9; n++) for (let j = 0; j < 2; j++) poner(color, "number", n, palabra(n * 2 + j + 1));
    for (let j = 0; j < 2; j++) {
      poner(color, "skip", 0, palabra(20 + j));
      poner(color, "reverse", 0, palabra(22 + j));
      poner(color, "draw2", 0, palabra(24 + j));
    }
  });
  for (let i = 0; i < 4; i++) poner("wild", "wild", 0, palabras[i % Math.max(palabras.length, 1)]);
  for (let i = 0; i < 4; i++) poner("wild", "wild4", 0, palabras[(i + 4) % Math.max(palabras.length, 1)]);
  return barajar(mazo);
}

export function sePuede(carta, cima, color) {
  return (
    carta.color === "wild" ||
    carta.color === color ||
    (carta.type === cima.type && carta.type !== "number") ||
    (carta.type === "number" && cima.type === "number" && carta.value === cima.value)
  );
}

export const cimaDe = (estado) => estado.descarte[estado.descarte.length - 1];
export const jugablesDe = (estado, quien) => estado.manos[quien].filter((c) => sePuede(c, cimaDe(estado), estado.color));

/** Partida nueva: 7 cartas a cada uno, alternando, y una de color boca arriba. */
export function repartir(palabras) {
  const mazo = crearMazo(palabras);
  const manos = [[], []];
  for (let i = 0; i < 7; i++) { manos[YO].push(mazo.pop()); manos[MONO].push(mazo.pop()); }
  let cima = mazo.pop();
  while (cima.color === "wild") { mazo.unshift(cima); cima = mazo.pop(); }
  return { mazo, descarte: [cima], manos, color: cima.color, turno: YO, sentido: 1, turnos: 0, fin: null, vistas: [], paso: 0, suceso: { tipo: "reparto" } };
}

/** Saca n cartas; si el mazo se acaba, baraja el descarte (menos la carta de arriba) y sigue. */
function sacar(mazo, descarte, n) {
  const cartas = [];
  while (cartas.length < n) {
    if (!mazo.length) {
      if (descarte.length <= 1) break;
      mazo = barajar(descarte.slice(0, -1));
      descarte = descarte.slice(-1);
    }
    cartas.push(mazo[mazo.length - 1]);
    mazo = mazo.slice(0, -1);
  }
  return { mazo, descarte, cartas };
}

const anotar = (vistas, carta) =>
  !carta.word || vistas.some((v) => v.es === carta.word && v.zh === carta.translation) ? vistas : [...vistas, { es: carta.word, zh: carta.translation || "", voz: carta.voz }];

/** Tirar una carta. Salto, sentido, +2 y +4 dan otro turno a quien tira (somos dos). */
export function jugar(estado, quien, carta, colorElegido) {
  const color = carta.color === "wild" ? colorElegido : carta.color;
  const manos = [...estado.manos];
  manos[quien] = manos[quien].filter((c) => c.id !== carta.id);
  let { mazo } = estado;
  let descarte = [...estado.descarte, carta];
  const robadas = carta.type === "draw2" ? 2 : carta.type === "wild4" ? 4 : 0;
  if (robadas) {
    const r = sacar(mazo, descarte, robadas);
    ({ mazo, descarte } = r);
    manos[1 - quien] = [...manos[1 - quien], ...r.cartas];
  }
  const repite = robadas > 0 || carta.type === "skip" || carta.type === "reverse";
  const fin = manos[quien].length === 0 ? quien : null;
  return {
    ...estado, mazo, descarte, manos, color, fin,
    sentido: carta.type === "reverse" ? -estado.sentido : estado.sentido,
    turno: fin === null && !repite ? 1 - quien : quien,
    turnos: fin === null ? estado.turnos + 1 : estado.turnos,
    vistas: anotar(estado.vistas, carta),
    paso: estado.paso + 1,
    suceso: { tipo: "juega", quien, carta, color, robadas, repite },
  };
}

/** Robar una carta: si se puede tirar, sigue siendo su turno; si no, pasa. */
export function robar(estado, quien) {
  const { mazo, descarte, cartas } = sacar(estado.mazo, estado.descarte, 1);
  const carta = cartas[0];
  const manos = [...estado.manos];
  if (carta) manos[quien] = [...manos[quien], carta];
  const jugable = !!carta && sePuede(carta, cimaDe(estado), estado.color);
  return {
    ...estado, mazo, descarte, manos,
    turno: jugable ? quien : 1 - quien,
    turnos: jugable ? estado.turnos : estado.turnos + 1,
    paso: estado.paso + 1,
    suceso: { tipo: "roba", quien, carta, jugable },
  };
}

/** Turno del Rey Mono: primero números, luego acciones, y el comodín solo si no le queda otra. */
export function turnoMono(estado) {
  const posibles = jugablesDe(estado, MONO);
  if (!posibles.length) return robar(estado, MONO);
  const alAzar = (l) => l[Math.floor(Math.random() * l.length)];
  const deColor = posibles.filter((c) => c.color !== "wild");
  const numeros = deColor.filter((c) => c.type === "number");
  const carta = numeros.length ? alAzar(numeros) : deColor.length ? alAzar(deColor) : posibles[0];
  return jugar(estado, MONO, carta, carta.color === "wild" ? colorQueMasTiene(estado.manos[MONO]) : undefined);
}

export function colorQueMasTiene(mano) {
  let mejor = "red", max = 0;
  for (const p of PALOS) {
    const n = mano.filter((c) => c.color === p).length;
    if (n > max) { max = n; mejor = p; }
  }
  return mejor;
}

/** Estrellas del final (igual que siempre): ganar 2, o 3 en 20 turnos; perder con 5 palabras vistas, 1. */
export const estrellasDe = (estado) => (estado.fin === YO ? (estado.turnos <= 20 ? 3 : 2) : estado.vistas.length >= 5 ? 1 : 0);
