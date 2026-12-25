// v34 · Dónde va cada cosa de la mesa de UNO, en píxeles del hueco de juego. Lo usan por igual la mesa 3D, la versión
// sin WebGL y los botones HTML de encima: así nada se corta en ninguna pantalla.
import { PROPORCION } from "./unoCaras.js";

// Ancho de carta por debajo del cual la palabra ya no se lee: en el teléfono, donde más cartas se apretan, 84 px (13 px de letra)
const MINIMA = 72, MINIMA_MOVIL = 84;

/**
 * Reparte n cartas en una o dos filas con la carta más grande que quepa sin tapar a la vecina. Si ni a `minima` caben,
 * la mano se desliza: `desde` es la primera columna a la vista, y asoma parte de la siguiente para que se note que hay más.
 */
function repartirMano(n, x0, ancho, y0, alto, tope, { maxFilas = 2, desde = 0, asoma = 0.5, minima = MINIMA } = {}) {
  let mejor = null;
  if (maxFilas > 1) minima = Math.max(MINIMA, Math.min(minima, (alto - 7) / 2 / PROPORCION)); // pantalla baja: manda el alto
  for (const filas of [1, 2]) {
    if (filas > maxFilas || (filas > 1 && n < 5)) continue;
    const k = Math.ceil(n / filas), w = Math.min(tope, ancho, (alto - (filas - 1) * 7) / filas / PROPORCION, k > 1 ? ancho / (1 + (k - 1) * 0.985) : tope);
    if (w >= minima && (!mejor || w > mejor.w)) mejor = { filas, k, w, paso: k > 1 ? Math.min(w * 1.05, (ancho - w) / (k - 1)) : 0 };
  }
  let desliza = null;
  if (!mejor) {
    const filas = maxFilas > 1 && (alto - 7) / 2 / PROPORCION >= 60 ? 2 : 1, k = Math.ceil(n / filas);
    const caben = Math.min(k - 1, Math.max(1, Math.floor((ancho - minima * asoma) / (minima * 1.04)))), max = k - caben;
    let paso = (ancho - minima * asoma) / caben;
    const w = Math.min((alto - (filas - 1) * 7) / filas / PROPORCION, paso / 1.04, 92);
    if (asoma > 0.1) paso = Math.min(paso, w * 1.06); // el sitio que sobra es para que asome más la siguiente
    desliza = { max, caben, paso, desde: Math.max(0, Math.min(max, desde)) };
    mejor = { filas, k, paso, w };
  }
  const { filas, k, w, paso } = mejor, h = w * PROPORCION, pasoY = h + 7;
  const cartas = [], usado = filas === 1 ? h : pasoY + h, arriba = y0 + (alto - usado) / 2;
  // Deslizada: la primera a la izquierda del todo; al final, la última a la derecha del todo
  const corre = desliza ? x0 + w / 2 - Math.min(desliza.desde * paso, (k - 1) * paso + w - ancho) : 0;
  for (let i = 0; i < n; i++) {
    const f = Math.floor(i / k), enFila = f === filas - 1 ? n - k * (filas - 1) : k, j = i - f * k;
    const d = enFila > 1 ? (j - (enFila - 1) / 2) / ((enFila - 1) / 2) : 0;
    const arco = filas === 1 && !desliza ? Math.min(h * 0.06, 12) : 0;
    const x = desliza ? corre + j * paso : x0 + ancho / 2 + (j - (enFila - 1) / 2) * paso;
    cartas.push({ x, y: arriba + h / 2 + f * pasoY + d * d * arco - arco / 2, w, h, giro: arco ? d * 0.055 : 0, fila: f, fuera: !!desliza && (x < x0 - w * 0.2 || x > x0 + ancho + w * 0.2) });
  }
  return { cartas, w, h, filas, porFila: k, y: arriba, desliza };
}

export function disponer({ W, H, nMano, nRival, desde = 0 }) {
  const apaisado = W > H * 1.05, bajo = H < 430, ancha = W >= 1100;
  const d = { W, H, apaisado, bajo, ancha, chico: !apaisado && H < 660 };
  if (apaisado) {
    const lado = bajo ? 122 : W * (nMano > 9 ? 0.05 : 0.13);
    const altoMano = bajo ? 126 : Math.min(236, H * 0.275), yMano = H - altoMano - (bajo ? 2 : 14);
    d.mano = repartirMano(nMano, lado, W - lado * 2, yMano, altoMano, 158, { maxFilas: 1, desde, asoma: bajo ? 0.04 : 0.5, minima: bajo ? MINIMA_MOVIL : MINIMA });
    // En PC: robar, turno y jugar forman una sola fila sobre el tapete, encima de la mano
    const wb = Math.min(210, W * 0.155), we = Math.min(440, W * 0.33), fila = yMano - 72;
    d.botones = bajo ? { x: 8, w: lado - 12, y: H - 60, ancho: W } : { x: W / 2 - we / 2 - wb - 14, w: wb, y: fila, ancho: we + wb * 2 + 28 };
    d.botones.lados = true;
    d.estado = bajo ? { x: 8, y: yMano + 2, w: lado - 12, h: 58 } : { x: W / 2 - we / 2, y: fila, w: we, h: 52 };
    const cielo = bajo ? 0 : H * 0.14, suelo = bajo ? yMano : fila;
    d.wc = bajo ? 74 : Math.min(158, (suelo - cielo) * 0.31);
    const cy = bajo ? suelo - d.wc * 0.8 : cielo + (suelo - cielo) * 0.63;
    const cx = bajo ? W * 0.4 : W * (W < 1280 ? 0.42 : 0.5);
    d.mazo = { x: cx - d.wc * 0.75, y: cy };
    d.descarte = { x: cx + d.wc * 0.75, y: cy };
    d.wr = bajo ? 34 : Math.min(62, H * 0.074);
    d.mono = bajo ? { x: 84, y: 0, h: 96 } : { x: W / 2, y: 0, h: Math.min(180, H * 0.205) };
    d.abanico = { x: d.mono.x, ancho: bajo ? 150 : 330 };
    d.placa = bajo ? { x: 160, y: 3, w: 300 } : { x: W / 2 + d.mono.h * 0.5 + (ancha ? 70 : 50), y: 14, w: Math.min(320, W * 0.27) };
    const xp = d.descarte.x + d.wc * (bajo ? 0.75 : 1.75);
    d.palabra = bajo ? { x: xp, y: suelo - 116, w: Math.min(336, W - xp - 14), h: 90 } : { x: xp, y: cy - 60, w: Math.min(360, W - xp - 24), h: 120 };
    d.color = bajo ? null : { x: d.descarte.x, y: cy + d.wc * 0.86 };
    d.cuentaCorre = !bajo && d.wc < 112 ? -34 : 0; // mesa baja: el contador se aparta del rótulo del color
    // Lista de palabras: dentro de la seda (el borde real lo afina la mesa 3D) y solo con las filas que caben enteras
    const yl = Math.max(cy - 112, d.mono.h * 0.9 + 54), filas = Math.min(4, Math.floor((fila - 14 - yl - 38) / 52));
    d.lista = W >= 1280 && filas > 0 ? { x: 28, y: yl, w: Math.min(290, d.mazo.x - d.wc * 1.75 - 28), h: 38 + filas * 52, filas } : null;
    d.mesa = { arriba: bajo ? 44 : d.mono.h * 0.9, abajo: bajo ? -20 : 26, lados: bajo ? -20 : 16, inclinacion: bajo ? 20 : 31 };
    if (bajo) d.mesa.abajo = 6;
  } else {
    const chico = H < 660, margen = W < 600 ? 8 : 28;
    const barra = 50, yBarra = H - barra - 12;
    const altoMano = Math.min(H * (chico ? 0.41 : 0.36), W < 600 ? 262 : 440), yMano = yBarra - altoMano - 10;
    d.mano = repartirMano(nMano, margen, W - margen * 2, yMano, altoMano, 150, W < 600 ? { desde, asoma: 0.28, minima: MINIMA_MOVIL } : { desde });
    d.botones = { x: margen, w: W - margen * 2, alto: barra, y: yBarra, lados: false };
    // La palabra y el turno son una sola pieza: papel arriba y, en su canto, la laca con el turno
    const movil = W < 600, wp = movil ? W - 28 : Math.min(580, W * 0.72);
    d.estado = { x: (W - wp) / 2, y: d.mano.y - (chico ? 56 : movil ? 62 : 72), w: wp, h: 50 };
    d.pieza = true;
    d.wr = W < 600 ? (chico ? 38 : 46) : 64;
    d.mono = { x: W * (chico ? 0.17 : 0.2), y: 0, h: chico ? 62 : W < 600 ? 104 : 166 };
    d.abanico = { x: d.mono.x, ancho: W * 0.4 };
    d.placa = { x: W * (W < 600 ? 0.42 : 0.46), y: chico ? 6 : 12, w: W * (W < 600 ? 0.56 : 0.48) };
    const hp = chico ? 60 : W < 600 ? 84 : 108;
    d.palabra = { x: d.estado.x, y: d.estado.y - hp, w: wp, h: hp };
    d.mesa = { arriba: chico ? 14 : d.mono.h * 0.86, abajo: 2, lados: W < 600 ? -10 : -6, inclinacion: W < 600 ? 17 : 22 };
    // La mano del Rey Mono queda a la izquierda, así que el centro se corre a la derecha y puede subir más
    const cielo = d.mesa.arriba + (chico ? 48 : movil ? 34 : 52), suelo = d.palabra.y - (chico ? 25 : movil ? 32 : 42);
    d.wc = Math.max(56, Math.min(W * (movil ? 0.225 : 0.185), (suelo - cielo) / 1.4));
    const cy = suelo - d.wc * 0.66;
    d.mazo = { x: W * (movil ? 0.475 : 0.5), y: cy };
    d.descarte = { x: W * (movil ? 0.72 : 0.74), y: cy };
    if (movil) d.desorden = 0.5; // la pila, más recogida: el marco queda cerca
    d.color = movil ? null : { x: d.descarte.x, y: cy + d.wc * 0.8 + 1 };
    d.lista = null;
  }
  // El disco: centro entre mazo y descarte, radio en píxeles y qué sello queda a la vista (giro del anillo)
  d.disco = { x: (d.mazo.x + d.descarte.x) / 2, y: d.mazo.y, r: d.wc * (apaisado ? (bajo ? 1.9 : 2.08) : W < 600 ? 1.64 : 1.85), giro: -Math.PI / 2 };
  // Ancho con el que se calcula la letra impresa: el menor que tendrá la carta en el teléfono, no el de ahora
  d.letraCarta = bajo || W < 600 ? Math.min(MINIMA_MOVIL, d.mano.w) : d.mano.w;
  // Tarjeta de la palabra: sello del palo a la izquierda, texto a su derecha. Al despertar, el motivo crece sobre el sello
  const s = d.chico ? 40 : bajo ? 46 : apaisado ? 54 : W < 600 ? 46 : 66, pad = W < 600 || bajo ? 13 : 18;
  d.sello = { x: d.palabra.x + pad + s / 2, y: d.palabra.y + d.palabra.h / 2, s };
  d.texto = { x: pad * 2 + s - 2, w: d.palabra.w - pad * 2 - s - (W < 600 || bajo ? 66 : 78), letra: d.chico ? 23 : W < 600 ? 26 : bajo ? 24 : apaisado ? Math.min(33, W * 0.025) : 36, minimo: d.chico ? 18 : 21 };
  // Mano del Rey Mono: abanico de dorsos, por debajo de su barbilla y sin llegar al mazo
  d.abanico.y = d.mono.h * (d.chico ? 1.02 : 0.98) + d.wr * PROPORCION * 0.5;
  if (!apaisado || bajo) d.abanico.ancho = Math.min(d.abanico.ancho, 2 * Math.min(d.abanico.x - 9, d.mazo.x - d.wc * 0.62 - 8 - d.abanico.x));
  const paso = Math.min(d.wr * 0.52, (d.abanico.ancho - d.wr) / Math.max(1, nRival - 1));
  d.rival = Array.from({ length: nRival }, (_, i) => {
    const k = i - (nRival - 1) / 2, e = nRival > 1 ? k / ((nRival - 1) / 2) : 0;
    return { x: d.abanico.x + k * paso, y: d.abanico.y + e * e * d.wr * 0.16, w: d.wr, h: d.wr * PROPORCION, giro: e * Math.min(0.3, nRival * 0.045) };
  });
  return d;
}

/** La carta elegida se levanta y crece, sin meterse bajo la franja del turno ni salirse por los lados o por abajo. */
export function alzada(d, h) {
  const tope = d.bajo ? 0 : d.estado.y + d.estado.h + 5;
  const e = Math.min(d.bajo ? 1.14 : 1.2, (d.H - 6 - tope) / h.h), w = h.w * e, medio = w / 2 + 4;
  return { x: Math.max(medio, Math.min(d.W - medio, h.x)), y: Math.min(d.H - 4 - (h.h * e) / 2, Math.max(h.y - h.h * (d.bajo ? 0.12 : 0.2), tope + (h.h * e) / 2)), w, giro: 0 };
}
