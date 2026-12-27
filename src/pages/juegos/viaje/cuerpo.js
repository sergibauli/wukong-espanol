// v67 · Viaje del Rey Mono · los rivales del duelo, vivos. Cada dibujo es una malla de 36×36 con esqueleto: los pesos salen de su propia silueta
// (el calor se reparte por dentro del dibujo, así la mano no arrastra la oreja que tiene al lado) y el volumen también (se «infla» el recorte).
// Las posturas pasan por muelles: de ahí la inercia y el rebote. Aquí no hay React; Cuerpo.jsx lo enchufa. WebGL2 a pelo.
import { QUIEN } from "./personajes.js";

const V = (t, n = 2) => { const s = t.trim().split(/\s+/).map(Number), r = []; for (let i = 0; i < s.length; i += n) r.push(s.slice(i, i + n)); return r; };
/** Articulaciones de un dibujo, en fracción de la imagen desde arriba a la izquierda. `u`: píxeles que mide el personaje de pie a esa escala (iguala el tamaño entre dibujos).
 *  pies: suela izquierda y derecha · tronco: cadera y cuello · cara: centro y radios · a / b: hombro, codo y mano de delante / de detrás · orejas, cola, ala: base y punta · pelo · ojos, boca: centro y radios
 *  aire: solo vale en pleno salto · vuelta: mira al revés, se pinta en espejo · planta: `b` es un bastón apoyado en el suelo · ga: cuánto se deja girar el brazo */
const F = (u, pies, tronco, cara, o) => ({ u, pies: V(pies), tronco: V(tronco), cara: V(cara, 4)[0], ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v !== "string" ? v : k === "ojos" || k === "boca" ? V(v, 4) : V(v)])) });
const DIBUJOS = {
  "yumimi-frente": F(591, ".365 .985 .635 .985", ".5 .8 .5 .5", ".5 .25 .2 .19", { gb: 0.6, a: ".175 .52 .13 .62 .125 .72", b: ".83 .52 .88 .62 .885 .72", oi: ".25 .1 .04 .3", od: ".75 .1 .96 .28", ojos: ".374 .28 .05 .064 .626 .275 .05 .064", boca: ".5 .335 .06 .04" }),
  "yumimi-lanza": F(595, ".3 .985 .61 .985", ".46 .8 .46 .5", ".5 .27 .2 .18", { gb: 0.6, a: ".13 .56 .22 .54 .39 .53", ga: 0.4, b: ".83 .55 .88 .66 .885 .72", oi: ".28 .07 .05 .22", od: ".74 .1 .95 .33", ojos: ".378 .268 .05 .063 .626 .304 .05 .063", boca: ".5 .335 .06 .04" }),
  "yumimi-rie": F(630, ".34 .98 .67 .98", ".5 .8 .5 .5", ".47 .25 .2 .16", { a: ".85 .6 .72 .52 .53 .42", ga: 0.3, b: ".13 .55 .2 .65 .32 .68", gb: 0.25, oi: ".25 .1 .04 .26", od: ".75 .1 .97 .25", ojos: ".345 .277 .05 .062 .597 .258 .05 .062", boca: ".475 .32 .065 .045" }),
  "yumimi-salto": F(448, ".27 .98 .77 .92", ".5 .78 .5 .48", ".52 .23 .2 .17", { aire: 1, a: ".22 .47 .13 .37 .08 .28", b: ".82 .46 .9 .36 .94 .27", oi: ".3 .07 .1 .18", od: ".73 .07 .92 .18", ojos: ".418 .235 .05 .064 .648 .232 .05 .064", boca: ".535 .28 .055 .035" }),
  "yumimi-triunfo": F(436, ".3 .94 .7 .985", ".5 .78 .5 .5", ".51 .21 .19 .17", { aire: 1, a: ".2 .42 .13 .28 .09 .15", b: ".83 .42 .88 .26 .93 .13", ojos: ".383 .215 .05 .06 .617 .213 .05 .06", boca: ".495 .265 .065 .045" }),
  "yumimi-triste": F(458, ".37 .98 .63 .98", ".5 .82 .5 .58", ".48 .36 .2 .19", { a: ".15 .55 .14 .66 .16 .76", b: ".83 .55 .83 .66 .82 .76", ga: 0.6, gb: 0.6, oi: ".27 .1 .04 .28", od: ".73 .1 .95 .28", ojos: ".328 .377 .05 .066 .58 .375 .05 .066" }),
  "yumimi-piensa": F(584, ".33 .97 .59 .985", ".46 .82 .45 .52", ".4 .25 .2 .17", { a: ".1 .58 .1 .52 .26 .42", ga: 0.2, b: ".75 .52 .76 .65 .77 .75", od: ".67 .1 .95 .3", ojos: ".237 .233 .042 .06 .46 .258 .056 .062" }),
  "mono-frente": F(819, ".315 .985 .655 .985", ".49 .76 .48 .53", ".478 .32 .27 .16", { gb: 0.35, a: ".27 .6 .2 .68 .17 .76", b: ".7 .6 .77 .68 .76 .76", oi: ".17 .36 .04 .36", od: ".8 .36 .92 .35", cola: ".72 .81 .9 .75 .88 .61", pelo: ".48 .1 .47 .02", ojos: ".343 .335 .078 .064 .621 .335 .078 .064", boca: ".485 .425 .1 .035" }),
  "mono-lanza": F(816, ".29 .985 .78 .985", ".47 .77 .47 .53", ".46 .32 .21 .16", { gb: 0.35, a: ".32 .56 .2 .46 .09 .375", b: ".64 .58 .72 .63 .77 .7", od: ".73 .43 .84 .44", cola: ".7 .77 .93 .72 .9 .59", pelo: ".58 .1 .63 .02", ojos: ".347 .313 .052 .058 .533 .343 .062 .062" }),
  "mono-rie": F(652, ".26 .985 .71 .985", ".47 .77 .47 .53", ".47 .32 .23 .16", { a: ".3 .55 .18 .46 .05 .375", b: ".7 .6 .74 .7 .55 .72", gb: 0.3, od: ".76 .43 .86 .43", cola: ".75 .78 .96 .7 .9 .58", pelo: ".6 .1 .64 .02", ojos: ".335 .312 .058 .058 .54 .33 .068 .062", boca: ".41 .42 .1 .04" }),
  "mono-salto": F(533, ".25 .98 .87 .92", ".53 .78 .55 .5", ".56 .32 .2 .15", { aire: 1, vuelta: 1, a: ".75 .48 .85 .4 .93 .31", b: ".34 .5 .22 .42 .09 .33", oi: ".3 .38 .22 .37", cola: ".27 .9 .12 .87 .16 .72", pelo: ".45 .08 .43 .02", ojos: ".482 .328 .05 .058 .652 .305 .05 .06", boca: ".59 .405 .065 .035" }),
  "mono-triste": F(610, ".3 .98 .56 .985", ".42 .78 .42 .58", ".36 .4 .22 .13", { a: ".25 .62 .2 .72 .22 .8", b: ".68 .6 .68 .72 .65 .82", ga: 0.6, gb: 0.6, od: ".7 .33 .78 .3", cola: ".72 .77 .95 .7 .88 .58", pelo: ".3 .08 .29 .02", ojos: ".235 .433 .062 .038 .45 .422 .072 .046" }),
  "mono-triunfo": F(465, ".26 .9 .6 .985", ".47 .68 .52 .42", ".52 .24 .2 .12", { aire: 1, a: ".3 .41 .17 .27 .09 .13", b: ".75 .41 .84 .28 .91 .15", cola: ".22 .76 .06 .72 .14 .63", pelo: ".5 .05 .5 .015", ojos: ".427 .23 .058 .044 .615 .23 .058 .044", boca: ".52 .31 .07 .035" }),
  "mono-piensa": F(812, ".27 .985 .63 .985", ".44 .76 .44 .54", ".42 .3 .22 .14", { a: ".66 .58 .64 .63 .52 .51", ga: 0.2, b: ".24 .6 .18 .68 .18 .77", oi: ".15 .35 .04 .36", od: ".7 .32 .79 .3", cola: ".65 .8 .8 .72 .92 .58", pelo: ".36 .1 .36 .02", ojos: ".318 .335 .072 .052 .562 .3 .062 .056" }),
  "luz-frente": F(775, ".35 .985 .66 .985", ".5 .8 .5 .56", ".5 .39 .25 .12", { r: 0.075, a: ".26 .62 .2 .72 .17 .92", b: ".75 .62 .8 .72 .83 .92", oi: ".31 .24 .1 .06", od: ".68 .24 .9 .06", cola: ".2 .62 .1 .65 .06 .68", ala: ".8 .62 .9 .65 .95 .68", ojos: ".37 .4 .064 .047 .64 .4 .064 .047" }),
  "luz-lanza": F(765, ".4 .985 .8 .985", ".5 .78 .47 .58", ".43 .42 .2 .11", { a: ".35 .62 .22 .62 .08 .6", b: ".73 .65 .82 .72 .86 .75", oi: ".34 .22 .23 .05", od: ".63 .22 .83 .03", ala: ".72 .6 .86 .62 .97 .66", ojos: ".275 .42 .056 .044 .49 .42 .058 .044" }),
  "luz-salto": F(566, ".3 .97 .8 .985", ".53 .76 .5 .57", ".51 .39 .2 .13", { r: 0.075, aire: 1, a: ".35 .62 .2 .58 .08 .47", b: ".72 .57 .82 .53 .92 .4", oi: ".32 .26 .1 .1", od: ".59 .2 .66 .03", cola: ".33 .65 .2 .72 .15 .77", boca: ".555 .435 .08 .045" }),
  "luz-triste": F(575, ".37 .965 .52 .97", ".45 .8 .42 .63", ".38 .46 .22 .11", { r: 0.075, b: ".68 .6 .68 .72 .66 .9", a: ".25 .65 .23 .74 .23 .79", ga: 0.6, gb: 0.6, oi: ".2 .25 .05 .06", od: ".52 .25 .7 .04", ala: ".75 .62 .9 .66 .97 .71", ojos: ".19 .51 .045 .038 .42 .51 .07 .042" }),
  "luz-triunfo": F(555, ".3 .985 .69 .985", ".47 .8 .5 .54", ".44 .33 .21 .12", { r: 0.075, a: ".33 .52 .15 .47 .08 .36", b: ".72 .52 .85 .47 .9 .36", ga: 0.7, gb: 0.7, oi: ".4 .21 .27 .05", od: ".68 .21 .88 .05", cola: ".27 .64 .2 .67 .18 .7", ala: ".75 .64 .87 .68 .9 .7", boca: ".44 .4 .08 .04" }),
  "luz-piensa": F(775, ".3 .985 .64 .985", ".47 .8 .46 .58", ".43 .4 .23 .11", { a: ".25 .64 .22 .66 .35 .58", b: ".68 .64 .65 .66 .5 .59", ga: 0.2, gb: 0.2, oi: ".3 .24 .1 .06", od: ".63 .24 .88 .06", cola: ".2 .62 .12 .68 .1 .7", ala: ".75 .62 .87 .66 .95 .7", ojos: ".28 .43 .06 .045 .56 .42 .062 .045" }),
  "nube-frente": F(697, ".41 .985 .59 .985", ".5 .82 .5 .54", ".5 .38 .24 .12", { a: ".28 .62 .22 .7 .19 .77", b: ".72 .62 .78 .7 .81 .77", oi: ".34 .15 .22 .08", od: ".67 .15 .79 .08", cola: ".13 .36 .1 .37 .05 .38", ala: ".87 .36 .9 .37 .95 .38", ojos: ".38 .385 .058 .054 .645 .385 .058 .054" }),
  "nube-lanza": F(690, ".37 .985 .69 .985", ".48 .8 .45 .55", ".42 .38 .2 .12", { a: ".32 .62 .2 .6 .07 .57", b: ".65 .62 .77 .68 .84 .72", oi: ".33 .15 .26 .08", od: ".66 .17 .79 .07", ala: ".85 .32 .9 .36 .95 .4", ojos: ".293 .385 .05 .055 .533 .388 .062 .055", boca: ".38 .445 .055 .035" }),
  "nube-rie": F(652, ".37 .985 .69 .985", ".48 .8 .45 .55", ".42 .38 .2 .12", { a: ".32 .62 .2 .6 .07 .57", b: ".65 .62 .68 .66 .48 .7", gb: 0.3, oi: ".33 .15 .26 .08", od: ".66 .17 .79 .07", ala: ".85 .32 .9 .36 .95 .4", ojos: ".287 .385 .05 .055 .525 .385 .062 .055", boca: ".38 .445 .055 .035" }),
  "nube-salto": F(580, ".3 .985 .74 .98", ".5 .8 .5 .58", ".47 .4 .21 .12", { aire: 1, a: ".3 .63 .18 .58 .08 .53", b: ".7 .62 .83 .55 .9 .48", oi: ".3 .18 .19 .1", od: ".65 .17 .75 .08", ala: ".88 .34 .92 .36 .97 .4", ojos: ".34 .415 .056 .058 .612 .395 .062 .058", boca: ".47 .47 .065 .04" }),
  "nube-triste": F(595, ".45 .985 .63 .985", ".5 .8 .42 .61", ".35 .45 .2 .1", { a: ".33 .65 .33 .72 .34 .77", b: ".62 .65 .57 .72 .53 .77", ga: 0.5, gb: 0.5, oi: ".15 .22 .07 .14", od: ".46 .18 .58 .08", ala: ".85 .34 .9 .35 .96 .37" }),
  "nube-triunfo": F(603, ".39 .985 .61 .985", ".5 .82 .5 .56", ".48 .38 .22 .11", { a: ".32 .6 .23 .53 .14 .46", b: ".7 .6 .78 .53 .85 .45", ga: 0.7, gb: 0.7, oi: ".33 .16 .2 .08", od: ".68 .16 .81 .08", cola: ".1 .34 .07 .35 .03 .36", ala: ".9 .34 .93 .35 .97 .36", ojos: ".355 .372 .062 .056 .63 .372 .062 .056", boca: ".48 .44 .065 .035" }),
  "nube-piensa": F(704, ".36 .985 .57 .985", ".47 .82 .45 .57", ".42 .39 .22 .1", { a: ".25 .62 .22 .62 .35 .53", b: ".6 .6 .6 .6 .46 .53", ga: 0.2, gb: 0.2, oi: ".32 .15 .22 .08", od: ".67 .16 .82 .1", cola: ".1 .35 .07 .36 .04 .37", ala: ".88 .35 .92 .37 .97 .38", ojos: ".285 .385 .058 .052 .54 .4 .062 .052" }),
  "hoja-frente": F(616, ".36 .985 .61 .985", ".47 .8 .5 .45", ".5 .27 .19 .13", { gl: 0.3, a: ".25 .55 .24 .65 .24 .74", planta: 1, b: ".7 .985 .77 .64 .83 .28", cola: ".22 .36 .1 .3 .05 .18", ala: ".8 .36 .9 .24 .95 .15", pelo: ".5 .12 .5 .02", ojos: ".41 .265 .052 .058 .605 .265 .052 .058" }),
  "hoja-lanza": F(625, ".35 .985 .7 .985", ".48 .82 .4 .52", ".29 .36 .15 .12", { a: ".33 .58 .2 .6 .07 .6", planta: 1, b: ".52 .985 .58 .83 .63 .68", ala: ".62 .35 .8 .25 .9 .08", pelo: ".35 .12 .36 .03", ojos: ".187 .38 .04 .055 .312 .372 .046 .06" }),
  "hoja-rie": F(615, ".29 .98 .64 .985", ".45 .78 .42 .43", ".41 .23 .15 .1", { a: ".28 .36 .18 .22 .1 .12", b: ".62 .36 .73 .24 .83 .12", ga: 0.7, gb: 0.7, ala: ".72 .42 .87 .36 .95 .27", pelo: ".45 .08 .45 .03", boca: ".4 .275 .085 .045" }),
  "hoja-salto": F(430, ".42 .9 .53 .985", ".53 .68 .59 .41", ".6 .22 .15 .11", { aire: 1, vuelta: 1, a: ".75 .45 .85 .38 .95 .32", b: ".43 .45 .3 .4 .18 .33", cola: ".3 .38 .15 .3 .05 .18", ala: ".8 .32 .87 .24 .93 .17", pelo: ".5 .08 .52 .02", ojos: ".543 .2 .05 .054 .685 .19 .045 .054", boca: ".63 .275 .065 .035" }),
  "hoja-triste": F(480, ".44 .975 .57 .985", ".52 .8 .45 .52", ".3 .36 .16 .12", { a: ".55 .55 .5 .65 .4 .67", ga: 0.15, planta: 1, b: ".04 .97 .18 .83 .3 .71", ala: ".82 .55 .9 .65 .97 .75", pelo: ".38 .08 .4 .02" }),
  "hoja-triunfo": F(450, ".3 .98 .63 .985", ".42 .78 .42 .42", ".4 .22 .15 .1", { a: ".24 .35 .15 .22 .09 .12", b: ".65 .35 .76 .22 .87 .12", ga: 0.7, gb: 0.7, ala: ".73 .42 .87 .36 .95 .27", pelo: ".48 .08 .48 .02", boca: ".4 .26 .085 .04" }),
  "hoja-piensa": F(615, ".42 .985 .76 .96", ".58 .78 .6 .46", ".58 .28 .18 .12", { gl: 0.3, vuelta: 1, a: ".78 .55 .82 .55 .72 .43", ga: 0.2, planta: 1, b: ".83 .985 .9 .6 .94 .27", cola: ".22 .38 .1 .28 .05 .15", ala: ".86 .36 .9 .22 .92 .13", pelo: ".5 .1 .5 .02", ojos: ".553 .275 .062 .052 .735 .25 .045 .052" }),
};
export const POSES = ["lanza", "frente", "triste", "salto", "triunfo", "piensa", "rie"];
const ruta = (n) => `./juegos/viaje/personajes/${n}.webp`;

/* ───────── Un dibujo: malla, pesos y relieve ───────── */
const N = 36, G = N * 2 + 1, MARGEN = 0.09; // celdas de la malla · nodos de la rejilla de cálculo · aire alrededor, para el resplandor
const PIE_I = 0, PIE_D = 1, CADERA = 2, TRONCO = 3, CABEZA = 4, BRAZO_A = 5, BRAZO_B = 6, OREJA_I = 7, OREJA_D = 8, COLA = 9, ALA = 10, PELO = 11, H = 12;
const hechos = new Map(); // lo calculado se guarda de un duelo a otro; las texturas no

const cargar = (n) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = ruta(n); });
/** Trae el dibujo y calcula su malla (unos milisegundos, una sola vez). */
export function preparar(n) {
  if (!hechos.has(n)) hechos.set(n, cargar(n).then((i) => (i.decode ? i.decode().catch(() => {}).then(() => i) : i)).then((i) => estudiar(n, i)).catch((e) => { hechos.delete(n); throw e; }));
  return hechos.get(n);
}
/** Para adelantar trabajo mientras se ve el cartel. */
export const precargar = (color) => POSES.forEach((p) => DIBUJOS[`${QUIEN[color]}-${p}`] && preparar(`${QUIEN[color]}-${p}`).catch(() => {}));

function estudiar(n, img) {
  const d = DIBUJOS[n], w = img.naturalWidth, h = img.naturalHeight, m = Math.round(Math.max(w, h) * MARGEN), W = w + 2 * m, A = h + 2 * m, u = d.u;
  const lienzo = document.createElement("canvas"); lienzo.width = W; lienzo.height = A;
  const c = lienzo.getContext("2d"); if (d.vuelta) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(img, m, m);
  const x0 = ((d.pies[0][0] + d.pies[1][0]) / 2) * w, fx = d.vuelta ? -1 : 1, suelo = Math.max(d.pies[0][1], d.pies[1][1]) * h;
  const P = ([x, y]) => [(fx * (x * w - x0)) / u, (suelo - y * h) / u], Q = (l) => l && l.map(P); // a «cuerpos»: el suelo en 0, los pies en el centro, mira a −x
  const uv = ([x, y, a, b]) => { const X = (x * w + m) / W; return [d.vuelta ? 1 - X : X, (y * h + m) / A, (a * w) / W, (b * h) / A]; };
  const pies = Q(d.pies); if (d.vuelta) pies.reverse();
  const j = { pies, cadera: P(d.tronco[0]), cuello: P(d.tronco[1]), cara: P(d.cara), rc: [(d.cara[2] * w) / u, (d.cara[3] * h) / u], a: Q(d.a), b: Q(d.b), oi: Q(d.oi), od: Q(d.od), cola: Q(d.cola), ala: Q(d.ala), pelo: Q(d.pelo) };
  // Alfa en la rejilla
  const chico = document.createElement("canvas"); chico.width = chico.height = G; const k = chico.getContext("2d", { willReadFrequently: true }); k.imageSmoothingQuality = "high"; k.drawImage(lienzo, 0, 0, G, G);
  const px = k.getImageData(0, 0, G, G).data, T = G * G, dentro = new Uint8Array(T); for (let i = 0; i < T; i++) dentro[i] = px[i * 4 + 3] > 90 ? 1 : 0;
  const X0 = d.vuelta ? -(w - x0 + m) : -(x0 + m), ax = (i) => (X0 + (i / (G - 1)) * W) / u, ay = (i) => (suelo + m - (i / (G - 1)) * A) / u;
  // Semillas: cada hueso manda del todo en su trozo; entre medias se reparte
  const peso = new Float32Array(T * H), fijo = new Uint8Array(T);
  const siembra = (hueso, a, b, r, ry = r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * G + x; if (!dentro[i]) continue; const p = ax(x), q = ay(y), t = Math.max(0, Math.min(1, ((p - a[0]) * dx + (q - a[1]) * dy) / L)), ex = (p - a[0] - t * dx) / r, ey = (q - a[1] - t * dy) / ry; if (ex * ex + ey * ey > 1) continue; for (let z = 0; z < H; z++) peso[i * H + z] = 0; peso[i * H + hueso] = 1; fijo[i] = 1; } };
  const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], { cadera, cuello } = j;
  siembra(TRONCO, entre(cadera, cuello, 0.4), entre(cadera, cuello, 0.72), 0.1, 0.05); siembra(CADERA, [cadera[0] - 0.05, cadera[1]], [cadera[0] + 0.05, cadera[1]], 0.06, 0.025);
  j.pies.forEach((p, i) => siembra(i, [p[0], p[1] + 0.01], [p[0], p[1] + 0.02], 0.12, 0.034));
  siembra(CABEZA, j.cara, j.cara, j.rc[0], j.rc[1]);
  for (const [z, l, r] of [[COLA, j.cola, 0.05], [ALA, j.ala, 0.05]]) if (l) siembra(z, l[1], l[2], r);
  for (const [z, l] of [[BRAZO_B, j.b], [BRAZO_A, j.a]]) if (l) siembra(z, z === BRAZO_B && d.planta ? l[0] : entre(l[1], l[2], 0.25), l[2], d.planta && z === BRAZO_B ? 0.03 : d.r || 0.05);
  for (const [z, l] of [[OREJA_I, j.oi], [OREJA_D, j.od]]) if (l) siembra(z, entre(l[0], l[1], 0.62), l[1], 0.055);
  if (j.pelo) siembra(PELO, j.pelo[1], j.pelo[1], 0.07, 0.025);
  // El calor, solo por dentro de la silueta
  const libres = []; for (let i = 0; i < T; i++) if (dentro[i] && !fijo[i]) libres.push(i);
  const vec = (i) => { const x = i % G, y = (i / G) | 0, r = []; if (x) r.push(i - 1); if (x < G - 1) r.push(i + 1); if (y) r.push(i - G); if (y < G - 1) r.push(i + G); return r; };
  const lista = libres.map((i) => vec(i).filter((v) => dentro[v]));
  for (let paso = 0; paso < 70; paso++) for (let q = 0; q < libres.length; q++) { const s = paso & 1 ? libres.length - 1 - q : q, i = libres[s] * H, l = lista[s]; if (!l.length) continue; for (let z = 0; z < H; z++) { let a = 0; for (const v of l) a += peso[v * H + z]; peso[i + z] += 1.6 * (a / l.length - peso[i + z]); } }
  // Relieve: la silueta inflada como un globo
  const alto = new Float32Array(T), carne = []; for (let i = 0; i < T; i++) if (dentro[i]) carne.push(i);
  for (let paso = 0; paso < 90; paso++) for (let q = 0; q < carne.length; q++) { const i = carne[paso & 1 ? carne.length - 1 - q : q]; let a = 0; for (const v of [i - 1, i + 1, i - G, i + G]) a += alto[v] || 0; alto[i] += 1.75 * ((a + 1) / 4 - alto[i]); }
  for (let i = 0; i < T; i++) alto[i] = Math.sqrt(Math.max(0, alto[i]));
  const nor = new Uint8Array(T * 4), sx = W / A; for (let i = 0; i < T; i++) { const x = i % G, y = (i / G) | 0; let a = 0, b = 0; for (const o of [-1, 0, 1]) { const f = o ? 1 : 2, Y = Math.min(G - 1, Math.max(0, y + o)), Xo = Math.min(G - 1, Math.max(0, x + o)); a += f * (alto[Y * G + Math.max(0, x - 1)] - alto[Y * G + Math.min(G - 1, x + 1)]); b += f * (alto[Math.min(G - 1, y + 1) * G + Xo] - alto[Math.max(0, y - 1) * G + Xo]); } a /= 8 * sx; b /= 8; const l = Math.hypot(a, b, 0.34); nor[i * 4] = (a / l) * 127 + 128; nor[i * 4 + 1] = (b / l) * 127 + 128; nor[i * 4 + 2] = (0.34 / l) * 255; nor[i * 4 + 3] = 255; }
  // Fuera de la silueta los pesos se contagian, para que el borde y el resplandor acompañen
  const sabe = Uint8Array.from(dentro); for (let paso = 0; paso < 14; paso++) { const nuevos = []; for (let i = 0; i < T; i++) if (!sabe[i]) { const l = vec(i).filter((v) => sabe[v]); if (!l.length) continue; for (let z = 0; z < H; z++) { let a = 0; for (const v of l) a += peso[v * H + z]; peso[i * H + z] = a / l.length; } nuevos.push(i); } for (const i of nuevos) sabe[i] = 1; }
  // Malla
  const M = N + 1, vert = new ArrayBuffer(M * M * 28), f = new Float32Array(vert), b8 = new Uint8Array(vert), ind = [], borde = [];
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const v = y * M + x, i = y * 2 * G + x * 2; f[v * 7] = ax(x * 2); f[v * 7 + 1] = ay(y * 2); f[v * 7 + 2] = x / N; f[v * 7 + 3] = y / N; let s = 0; for (let z = 0; z < H; z++) s += peso[i * H + z]; if (!s) { peso[i * H + CADERA] = 1; s = 1; } for (let z = 0; z < H; z++) b8[v * 28 + 16 + z] = Math.round((peso[i * H + z] / s) * 255); if (dentro[i] && peso[i * H + COLA] + peso[i * H + ALA] + peso[i * H + OREJA_D] + peso[i * H + OREJA_I] < 0.4) borde.push([f[v * 7], f[v * 7 + 1]]); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let hay = 0; for (let q = -4; q <= 6; q++) for (let p = -4; p <= 6; p++) { const X = x * 2 + p, Y = y * 2 + q; if (X >= 0 && Y >= 0 && X < G && Y < G && dentro[Y * G + X]) hay = 1; } if (!hay) continue; const v = y * M + x; ind.push(v, v + 1, v + M, v + 1, v + M + 1, v + M); }
  const contorno = borde.filter((_, i) => i % 3 === 0);
  const ang = d.ojos && d.ojos.length > 1 ? Math.atan2(-(d.ojos[1][1] - d.ojos[0][1]) * h, (d.ojos[1][0] - d.ojos[0][0]) * w) * fx : 0;
  return { n, d, j, lienzo, W, A, nor, vert, ind: new Uint16Array(ind), contorno, ang, aspecto: w / h, ojos: (d.ojos || []).map(uv), boca: d.boca && uv(d.boca[0]) };
}

/* ───────── Sombreadores ───────── */
const VERT = `#version 300 es
precision highp float; layout(location=0) in vec2 aP; layout(location=1) in vec2 aU; layout(location=2) in vec4 aA; layout(location=3) in vec4 aB; layout(location=4) in vec4 aC;
uniform vec3 uH[${H * 2}]; uniform vec4 uV; uniform vec3 uOnda; out vec2 vU; out float vY;
void main() {
  vec3 p = vec3(aP, 1.); vec2 r = vec2(0.); float t = 0.;
  for (int i = 0; i < ${H}; i++) { float w = i < 4 ? aA[i] : i < 8 ? aB[i - 4] : aC[i - 8]; if (w < .003) continue; r += w * vec2(dot(uH[i * 2], p), dot(uH[i * 2 + 1], p)); t += w; }
  r /= t; float l = aB.w + dot(aC, vec4(1.)); l *= l;
  r += uOnda.x * l * vec2(.5, 1.) * sin(uOnda.y - aP.x * 13. + aP.y * uOnda.z);
  vU = aU; vY = r.y; gl_Position = vec4(r * uV.xy + uV.zw, 0., 1.);
}`;
const FRAG = `#version 300 es
precision highp float; in vec2 vU; in float vY; out vec4 sale;
uniform sampler2D uT, uN; uniform vec4 uOjo[2], uBoca; uniform float uCierra, uAbre, uFulgor, uFlash, uGris, uTinte; uniform vec2 uMira, uPx; uniform vec3 uAura, uOtro, uMez;
void main() {
  vec2 u = vU, dx = dFdx(vU), dy = dFdy(vU); float raya = 0., tapa = 0.; vec4 piel = vec4(0.);
  // Párpado: baja desde arriba con el color de la piel que rodea al ojo, y su pestaña en el filo
  for (int i = 0; i < 2; i++) { vec4 o = uOjo[i]; if (o.z <= 0.) continue; vec2 e = (u - o.xy) / o.zw; float l = length(e); if (l >= 1.12) continue;
    if (uCierra > .01) { vec2 q = e / max(l, .001) * 1.16; vec4 borde = textureLod(uT, o.xy + q * o.zw, 3.), arriba = textureLod(uT, o.xy + vec2(e.x * .5, 1.3) * o.zw, 2.5), lados = (textureLod(uT, o.xy + vec2(1.16, .15) * o.zw, 2.) + textureLod(uT, o.xy + vec2(-1.16, .15) * o.zw, 2.)) * .5;
      piel = mix(mix(arriba, lados, .5), borde, smoothstep(.5, 1.2, l) * .7); piel.rgb *= 1. + .05 * (1. - l) - .06 * smoothstep(.2, -.8, e.y);
      float filo = mix(-1.3, .66, uCierra) - (.55 * uCierra - .2) * e.x * e.x, dentro = 1. - smoothstep(.98, 1.1, l); tapa = dentro * smoothstep(.06, -.06, e.y - filo); raya = exp(-pow((e.y - filo) * 11., 2.)) * (1. - smoothstep(.62, .9, abs(e.x))) * smoothstep(.05, .3, uCierra); }
    u -= uMira * o.zw * (1. - smoothstep(.15, .95, l)); }
  if (uBoca.z > 0.) { vec2 e = (u - uBoca.xy) / uBoca.zw; float l = length(e); if (l < 1.) u.y = uBoca.y + uBoca.w * e.y * mix(1. / (1. + uAbre), 1., smoothstep(.25, 1., l)); }
  vec4 c = textureGrad(uT, u, dx * .66, dy * .66); c = mix(c, piel, tapa); float a = smoothstep(.12, .9, c.a); c.rgb *= a / max(c.a, .004);
  // Relieve: la silueta inflada, más lo que cuenta la luz del propio dibujo (pliegues, pelo)
  vec3 n = texture(uN, vU).xyz; n = normalize(vec3(n.xy * 2. - 1.0039, n.z + .05)); vec2 d = uPx * 2.5; const vec3 L = vec3(.3, .55, .15);
  float gx = dot(textureLod(uT, u - vec2(d.x, 0.), 1.5).rgb - textureLod(uT, u + vec2(d.x, 0.), 1.5).rgb, L), gy = dot(textureLod(uT, u + vec2(0., d.y), 1.5).rgb - textureLod(uT, u - vec2(0., d.y), 1.5).rgb, L);
  n = normalize(n + vec3(gx, gy, 0.) * .7 * n.z * (1. - tapa));
  float canto = 1. - n.z, frente = max(0., dot(n, normalize(vec3(-.86, .2, .25)))), abajo = max(0., -n.y);
  c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(.3, .59, .11))), uGris * .55) * (1. - uGris * .38);
  // Penumbra de noche por la espalda, y el color de su campo por delante, por el canto y desde el suelo
  float claro = smoothstep(-.75, .7, dot(n, normalize(vec3(-.62, .42, .5))));
  vec3 luz = mix(vec3(.36, .33, .54), vec3(1., .98, .96), claro) * mix(vec3(1.), uAura * 1.15 + .2, .13 + .14 * uFulgor);
  vec3 r = c.rgb * luz; float viva = 1. - uGris * .7, cabe = 1. - .62 * dot(r, vec3(.33)) / max(a, .01); // lo blanco no se quema
  r += a * uAura * viva * cabe * (frente * frente * (.16 + .16 * uFulgor) + canto * canto * frente * (.9 + .8 * uFulgor) + canto * abajo * .5 * (1. - smoothstep(.1, .75, vY)));
  r += a * mix(uAura, vec3(.55, .5, 1.), .6) * canto * canto * max(0., n.x * .7 + n.y * .5) * .55;
  r += (c.rgb * .4 + a * .12) * uAura * frente * uFulgor * .3 * cabe; r = mix(r, r * (uOtro * 1.1 + .35) + a * uOtro * (.05 + .5 * canto * canto), uTinte * .62);
  r = mix(r, r * vec3(.2, .13, .13), raya); r = mix(r, vec3(a), uFlash); r = min(r, vec3(a));
  // Resplandor alrededor
  float h = textureLod(uT, vU, 4.).a * .55 + textureLod(uT, vU, 5.2).a * .45; h = h * h * (1. - a) * (.5 + .35 * uFulgor) * viva;
  sale = vec4(r + uAura * h, a + h * .35);
  // Cambio de dibujo: el viejo sigue entero debajo y el nuevo lo tapa de arriba abajo en dos o tres fotogramas
  if (uMez.y > 0.) sale *= smoothstep(0., 1., (uMez.x * 1.35 - 1. + clamp(gl_FragCoord.y * uMez.z, 0., 1.)) / .35); else if (uMez.y < 0.) sale *= 1. - smoothstep(.45, 1., uMez.x);
}`;
// Sombra y polvo: manchas blandas
const VERT2 = `#version 300 es
layout(location=0) in vec2 aP; uniform vec4 uV, uM; out vec2 v; void main() { v = aP; gl_Position = vec4((uM.xy + aP * uM.zw) * uV.xy + uV.zw, 0., 1.); }`;
const FRAG2 = `#version 300 es
precision mediump float; in vec2 v; uniform vec4 uC; out vec4 sale; void main() { float d = max(0., 1. - dot(v, v)); sale = uC * d * d; }`;

/* ───────── Actuación ───────── */
const TAU = Math.PI * 2, clava = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = (x) => { x = clava(x); return x * x * (3 - 2 * x); };
/** Valor de una pista de claves [t, v, t, v…] en el instante `t`, con entrada y salida suaves. */
const pista = (t, ...k) => { if (t <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (t < k[i]) return k[i - 1] + (k[i + 1] - k[i - 1]) * suave((t - k[i - 2]) / (k[i] - k[i - 2])); return k[k.length - 1]; };
const salto = (t, t0, T, h) => { const s = (t - t0) / T; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; }; // caída libre
const golpe = (t, t0, d) => (t < t0 ? 0 : Math.exp(-(t - t0) / d));
// Canal: [frecuencia en Hz, amortiguación]. Los que no están van directos.
const MUELLES = { sq: [5.2, 0.42], hx: [4.2, 0.62], hy: [4.6, 0.55], to: [4, 0.55], tl: [5, 0.6], ce: [3.4, 0.45], cx: [4, 0.6], cy: [4.2, 0.45], aa: [4.6, 0.5], as: [5.5, 0.5], ab: [3.8, 0.45], ojo: [13, 1], mx: [9, 1], my: [9, 1], abre: [8, 0.7], viento: [2.6, 1], gris: [1.6, 1], fulgor: [4, 1], tinte: [2, 1] };
const CERO = { x: 0, y: 0, giro: 0, sq: 0, hx: 0, hy: 0, to: 0, tl: 0, ce: 0, cx: 0, cy: 0, aa: 0, as: 0, ab: 0, ojo: 0, mx: 0, my: 0, abre: 0, viento: 0, gris: 0, fulgor: 0, tinte: 0, flash: 0, tiembla: 0, punta: 0, derrapa: 0 };

/** Los guiones. Cada uno recibe el tiempo desde que empezó, los canales `q` (ya con la respiración puesta) y `m`, el motor; escribe la postura y devuelve qué dibujo toca.
 *  Ángulos positivos: hacia el rival. Brazo de delante: negativo sube. Medidas en cuerpos. */
const GUIONES = {
  /** Entra de un salto desde su esquina (la hoja de estilos lo trae deslizando). */
  llega(t, q, m) { q.y = 0.34 * (t < 0.46 ? 1 - (t / 0.46) ** 2 : 0); q.sq += pista(t, 0, -0.07, 0.44, -0.05, 0.47, 0.17, 0.6, 0.1, 0.8, 0); q.to += pista(t, 0, 0.16, 0.45, 0.2, 0.7, 0); q.aa += pista(t, 0, -0.5, 0.45, -0.35, 0.75, 0); q.ab += pista(t, 0, 0.5, 0.45, 0.35, 0.75, 0); m.cae(t, 0.46); return t < 0.44 ? "salto" : m.pose; },
  normal(t, q, m) {
    if (m.pose === "salto") { q.sq += pista(t, 0, 0.13, 0.1, 0.13, 0.13, -0.11, 0.4, -0.02, 0.47, 0.14, 0.62, 0); q.y = salto(t, 0.11, 0.38, 0.2); q.aa += pista(t, 0, 0.35, 0.12, -0.4, 0.5, 0); q.ab -= pista(t, 0, 0.3, 0.12, -0.35, 0.5, 0); q.abre += 0.25; m.cae(t, 0.49); return t > 0.12 && t < 0.46 ? "salto" : "frente"; }
    if (m.pose === "piensa") { q.x = pista(t, 0, 0, 0.12, 0.13, 0.7, 0.13, 1, 0); q.to += pista(t, 0, -0.26, 0.16, -0.16, 0.4, 0.05, 0.7, 0); q.ojo = Math.max(q.ojo, pista(t, 0, 1, 0.22, 1, 0.34, 0)); q.flash = 0.5 * golpe(t, 0, 0.06); q.derrapa = t < 0.3 ? 1 : 0; q.ce += t > 0.5 ? 0.09 * Math.sin((t - 0.5) * 3) : 0.12; q.mx += t > 0.5 ? 0.12 * Math.sin((t - 0.5) * 5) : 0; return t < 0.09 ? "" : "piensa"; }
    if (m.pose === "lanza") { const r = Math.sin(t * TAU * 1.35); q.hy -= 0.012 + 0.01 * r; q.aa += 0.09 * Math.sin(t * TAU * 1.35 - 0.9); q.to += 0.03 + 0.015 * r; }
    return m.pose;
  },
  /** Mira cómo tira el otro: se echa adelante, curiosea y golpea el suelo con el pie. */
  espera(t, q) { q.to += 0.035 + 0.025 * Math.sin(t * 0.8); q.ce += 0.06 * Math.sin(t * 1.3); q.cx -= 0.012; q.mx -= 0.08; const c = t % 3.6; if (c > 1.7) q.punta = Math.max(0, Math.sin((c - 1.7) * TAU * 2.1)) * (c < 3.1 ? 1 : 0); return "frente"; },
  /** Antes del dado: balanceo de quien va a tirar. Al soltarlo: carga, brazo y acompañamiento. */
  tira(t, q, m) {
    if (m.tl == null) { const f = t * TAU * 1.25; q.hy -= 0.014 + 0.014 * Math.sin(f * 2); q.hx += 0.022 * Math.sin(f); q.to -= 0.05 + 0.03 * Math.sin(f); q.aa += -0.3 + 0.2 * Math.sin(f * 2 - 0.7); q.ab += 0.1 * Math.sin(f * 2 - 0.7); q.ce += 0.04 * Math.sin(f - 0.5); q.my -= 0.1; q.mx -= 0.1; return "frente"; }
    const s = m.t - m.tl; // 0–0,2 carga · 0,2 suelta · luego acompaña
    q.hx += pista(s, 0, 0, 0.17, 0.055, 0.24, -0.075, 0.5, -0.05, 0.95, 0); q.hy -= pista(s, 0, 0, 0.16, 0.065, 0.24, -0.02, 0.36, 0.02, 0.9, 0); q.sq += pista(s, 0, 0, 0.16, 0.07, 0.23, -0.09, 0.4, 0.02, 0.6, 0);
    q.to += pista(s, 0, 0, 0.17, -0.24, 0.26, 0.3, 0.5, 0.16, 1, 0.02); q.ce += pista(s, 0, 0, 0.16, 0.1, 0.27, -0.16, 0.6, 0); q.aa += pista(s, 0, -0.2, 0.17, 0.55, 0.19, 0.5, 0.25, -0.34, 0.42, 0.14, 0.75, 0); q.as += pista(s, 0, 0, 0.2, -0.05, 0.27, 0.24, 0.5, 0.03, 0.8, 0); q.ab += pista(s, 0, 0, 0.17, -0.25, 0.27, 0.32, 0.7, 0);
    q.y = salto(s, 0.21, 0.2, 0.055); q.abre += pista(s, 0.15, 0, 0.24, 0.7, 0.6, 0); q.ojo = Math.max(q.ojo, pista(s, 0, 0, 0.12, 0.45, 0.22, 0)); q.fulgor += 0.8 * golpe(s, 0.22, 0.35); q.viento += 0.7 * golpe(s, 0.22, 0.4); m.cae(s, 0.41, 0.4);
    if (s > 0.9) { q.hy += 0.01; q.ce -= 0.05; q.my -= 0.12; q.hy += 0.012 * Math.sin(s * TAU * 1.6); } // de puntillas, a ver qué sale
    return s < 0.17 ? "frente" : "lanza";
  },
  /** Empuja contra el rival: se echa atrás, embiste y aguanta temblando, a oleadas. */
  ataca(t, q, m) {
    const f = suave((t - 0.22) / 0.12), o = Math.sin(Math.max(0, t - 0.3) * TAU * 1.7), ap = f * (0.75 + 0.25 * suave(t / 2));
    q.hx += pista(t, 0, 0, 0.17, 0.07, 0.28, -0.1) * (f ? 0.8 + 0.2 * ap : 1) - 0.014 * f * o; q.hy -= pista(t, 0, 0, 0.17, 0.05, 0.3, 0.03) + 0.008 * f * o; q.to += pista(t, 0, 0, 0.18, -0.2, 0.28, 0.27) * (f ? ap : 1) + 0.03 * f * o; q.ce += pista(t, 0, 0, 0.18, 0.1, 0.3, -0.13);
    q.aa += pista(t, 0, 0, 0.18, 0.4, 0.28, -0.1) + 0.05 * f * o; q.as += pista(t, 0, 0, 0.18, -0.08, 0.28, 0.13) + 0.04 * f * o; q.ab += pista(t, 0, 0, 0.18, -0.25, 0.3, 0.3); q.tiembla = f * (0.7 + 0.5 * Math.max(0, o) + 0.3 * suave(t / 2)); q.ojo = Math.max(q.ojo, 0.36 * f + 0.14 * f * o); q.abre += 0.35 * f; q.viento += 1.25 * f; q.fulgor += f * (0.75 + 0.25 * o); q.mx -= 0.06; m.cae(t, 0.27, 0.5); return "lanza";
  },
  /** Su golpe llega: último empujón, y luego se yergue orgulloso. */
  remata(t, q, m) {
    q.hx += pista(t, 0, -0.1, 0.1, -0.14, 0.45, -0.11, 0.85, 0.01); q.to += pista(t, 0, 0.25, 0.08, 0.36, 0.45, 0.26, 0.9, -0.06); q.ce += pista(t, 0, -0.1, 0.45, -0.1, 0.9, 0.05); q.as += pista(t, 0, 0.15, 0.1, 0.28, 0.4, 0.12, 0.8, 0); q.aa += pista(t, 0, -0.1, 0.5, -0.05, 0.9, 0); q.sq += pista(t, 0, -0.03, 0.1, -0.07, 0.4, 0); q.abre += pista(t, 0, 0.8, 0.5, 0.5, 0.9, 0.1); q.viento += pista(t, 0, 1.2, 0.8, 0); q.fulgor += pista(t, 0, 1.4, 1, 0.1); q.tiembla = pista(t, 0, 1, 0.35, 0);
    q.tl += t > 0.8 ? 0.015 : 0; if (t > 1) q.hy += 0.012 * Math.abs(Math.sin((t - 1) * TAU * 1.2)); if (t < 0.02) m.polvo(3); return "lanza";
  },
  /** Recibe: destello, sale por los aires, derrapa, se rehace y vuelve a su sitio. */
  herido(t, q, m) {
    const X = m.hueco; q.x = t < 0.34 ? X * 0.72 * (t / 0.34) ** 0.8 : pista(t, 0.34, X * 0.72, 0.72, X, 1.05, X, 1.6, 0); q.y = salto(t, 0, 0.34, 0.15); q.flash = t < 0.07 ? 0.95 : 0.95 * golpe(t, 0.07, 0.05) + (t > 0.17 && t < 0.22 ? 0.35 : 0); q.derrapa = t < 0.75 ? 1 : 0; q.tinte += pista(t, 0, 1, 0.2, 1, 1.1, 0);
    q.to += pista(t, 0, -0.42, 0.2, -0.36, 0.36, 0.05, 0.5, 0.2, 0.8, 0.13, 1.15, 0.1, 1.5, 0); q.ce += pista(t, 0, 0.4, 0.14, 0.3, 0.35, -0.16, 0.55, 0.16, 0.9, 0.05); q.sq += pista(t, 0, 0.06, 0.08, -0.08, 0.32, -0.02, 0.36, 0.17, 0.5, 0.06, 0.8, 0); q.aa += pista(t, 0, -0.6, 0.25, -0.5, 0.45, 0.1, 0.8, 0); q.ab += pista(t, 0, 0.6, 0.25, 0.5, 0.45, 0, 0.8, 0); q.hy -= pista(t, 0.34, 0, 0.42, 0.045, 0.9, 0.02, 1.2, 0);
    q.ojo = Math.max(q.ojo, pista(t, 0, 1, 0.62, 1, 0.74, 0.3, 1.2, 0)); if (t > 0.78 && t < 1.12) { q.cx += 0.02 * Math.sin((t - 0.78) * TAU * 5.5); q.ojo = 1; } q.viento += pista(t, 0, 1.6, 0.5, 0); q.gris = pista(t, 0, 0, 0.3, 0.2, 1.4, 0); m.cae(t, 0.34, 1); if (t > 0.36 && t < 0.66) m.reguero(); return t < 0.035 ? "" : "triste";
  },
  /** Última vida: vuela, cae de espaldas, rebota y ahí se queda. */
  ko(t, q, m) {
    const X = Math.min(m.hueco, 0.3); q.x = t < 0.5 ? X * (t / 0.5) ** 0.85 : X; q.y = salto(t, 0, 0.5, 0.26) + salto(t, 0.5, 0.24, 0.045); q.flash = t < 0.09 ? 1 : golpe(t, 0.09, 0.06) + (t > 0.2 && t < 0.25 ? 0.4 : 0); q.tinte += pista(t, 0, 1, 0.3, 1, 1.4, 0.15); q.derrapa = 1;
    q.giro = pista(t, 0, 0, 0.06, -0.12, 0.5, -1.34, 0.62, -1.2, 0.76, -1.38); q.to += pista(t, 0, -0.35, 0.4, -0.15, 0.52, 0.12, 0.8, 0); q.ce += pista(t, 0, 0.4, 0.3, 0.15, 0.5, -0.2, 0.62, 0.12, 0.8, 0); q.sq += pista(t, 0, 0.05, 0.1, -0.08, 0.48, 0); q.aa += pista(t, 0, -0.6, 0.45, -0.5, 0.56, 0.2, 0.8, 0.1); q.ab += pista(t, 0, 0.6, 0.45, 0.4, 0.56, -0.1, 0.8, 0); q.ojo = 1; q.viento += pista(t, 0, 1.6, 0.6, 0); q.gris = pista(t, 0.3, 0, 1.3, 0.55); m.cae(t, 0.5, 1.4); m.cae(t, 0.74, 0.6); return t < 0.035 ? "" : "triste";
  },
  /** Ha perdido: si estaba en el suelo se levanta despacio; luego, cabizbajo, suspira. */
  pierde(t, q, m) {
    const e = m.caido ? 0.55 : 0, s = t - e; q.gris = 0.75; if (m.caido) { q.giro = -1.38 * (1 - suave(s / 0.55)); q.x = m.xCaido * (1 - suave((s - 0.5) / 0.6)); q.derrapa = s < 0.5 ? 1 : 0; q.hy -= pista(s, 0, 0, 0.4, 0.07, 0.8, 0.02); q.ojo = Math.max(q.ojo, pista(s, 0.2, 1, 0.7, 0.35)); }
    const c = (Math.max(0, s) % 2.6) / 2.6, su = Math.sin(Math.min(1, c * 2.2) * Math.PI); q.tl += 0.022 * su - 0.006; q.ce += 0.1 - 0.07 * su + (s > 0.8 ? 0.02 * Math.sin(s * 1.9) : 0); q.to += 0.05 - 0.05 * su; q.hy -= 0.014; q.ojo = Math.max(q.ojo, 0.3 + 0.2 * Math.sin(t * 0.9)); q.my += 0.12; q.aa += 0.05 * su; return "triste";
  },
  /** Ha ganado: salta de verdad, aterriza y no para quieto. Con «rie», se ríe del otro. */
  gana(t, q, m) {
    q.fulgor += 0.25;
    if (m.pose === "rie") { const r = Math.sin(t * TAU * 3.4), v = 0.65 + 0.35 * Math.sin(t * 2.4); q.hy += 0.011 * r * v; q.to -= 0.07 - 0.02 * r * v; q.ce -= 0.05 + 0.035 * Math.sin(t * TAU * 3.4 - 0.9) * v; q.abre += 0.25 + 0.3 * r * v; q.aa += 0.1 * Math.sin(t * TAU * 1.7); q.as += 0.06 * Math.max(0, Math.sin(t * TAU * 1.7)); q.ab += 0.05 * r; q.ojo = Math.max(q.ojo, 0.35); return "rie"; }
    const g = m.enAire ? "frente" : "triunfo", S = [[0.16, 0.62, 0.36], [0.92, 0.46, 0.17], [1.5, 0.42, 0.13]], n = t < 2.05 ? 0 : Math.floor((t - 2.05) / 1.25) + 1, T = n ? [2.05 + (n - 1) * 1.25 + 0.7, 0.4, 0.1] : null; let aire = false;
    for (const [a, d, h] of T ? [...S, T] : S) { q.y += salto(t, a, d, h); if (t > a + 0.01 && t < a + d - 0.03) aire = true; const e = h / 0.36; q.sq += pista(t, a - 0.15, 0, a - 0.05, 0.06 + 0.07 * e, a + 0.02, -0.05 - 0.08 * e, a + d * 0.5, 0.0, a + d - 0.02, -0.04 * e, a + d + 0.03, 0.05 + 0.08 * e, a + d + 0.2, 0); q.to += pista(t, a - 0.12, 0, a - 0.03, 0.08, a + 0.08, -0.05, a + d, 0); m.cae(t, a + d, 0.4 + e); }
    const o = Math.sin(t * TAU * 1.8); q.aa += -0.12 + 0.17 * o; q.ab -= -0.12 + 0.17 * Math.sin(t * TAU * 1.8 - 0.5); q.ce += 0.05 * Math.sin(t * TAU * 0.9); q.abre += 0.2 + 0.2 * Math.max(0, o); if (!aire) q.hx += 0.018 * Math.sin(t * TAU * 0.9); return aire || g === "triunfo" ? "triunfo" : g;
  },
};
const APENDICES = [["oi", OREJA_I, 2.6, 0.2, 1], ["od", OREJA_D, 2.45, 0.2, 1], ["cola", COLA, 1.7, 0.24, 1.25], ["ala", ALA, 2.1, 0.22, 1.1], ["pelo", PELO, 3.6, 0.22, 1]];

/** Monta un rival en `canvas`. `lado` 0 fuego (mira a la derecha), 1 hielo. Devuelve null si no hay WebGL2. */
export function crearCuerpo(canvas, { color, lado, azar = Math.random }) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" }); if (!gl) return null;
  const quien = QUIEN[color], AURA = [[1, 0.5, 0.17], [0.32, 0.68, 1]], sombras = [], programa = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); sombras.push(o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error("cuerpo:", gl.getProgramInfoLog(p), sombras.map((o) => gl.getShaderInfoLog(o)).join()); return null; } const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const { name } = gl.getActiveUniform(p, i); u[name.replace("[0]", "")] = gl.getUniformLocation(p, name); } return { p, u }; };
  const P = programa(VERT, FRAG), S = P && programa(VERT2, FRAG2); if (!S) return null;
  const cuadro = gl.createVertexArray(), bCuadro = gl.createBuffer(); gl.bindVertexArray(cuadro); gl.bindBuffer(gl.ARRAY_BUFFER, bCuadro); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
  const listos = {}; let muerto = false;
  const subir = (f) => {
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), t = gl.createTexture(), nt = gl.createTexture();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, f.vert, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f.ind, gl.STATIC_DRAW);
    [[2, gl.FLOAT, 0], [2, gl.FLOAT, 8], [4, gl.UNSIGNED_BYTE, 16], [4, gl.UNSIGNED_BYTE, 20], [4, gl.UNSIGNED_BYTE, 24]].forEach(([n, k, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, k, k !== gl.FLOAT, 28, o); }); gl.bindVertexArray(null);
    const cl = [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]];
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.lienzo); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [...cl, [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindTexture(gl.TEXTURE_2D, nt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, G, G, 0, gl.RGBA, gl.UNSIGNED_BYTE, f.nor); for (const [a, b] of [...cl, [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    return { ...f, vao, vb, ib, t, nt, soltar() { gl.deleteVertexArray(vao); gl.deleteBuffer(vb); gl.deleteBuffer(ib); gl.deleteTexture(t); gl.deleteTexture(nt); } };
  };
  // Los dibujos, de uno en uno y empezando por los que se ven primero
  const cola = POSES.map((p) => `${quien}-${p}`).filter((n) => DIBUJOS[n]); cola.forEach((n) => { cargar(n).catch(() => {}); });
  const listo = (async () => { for (const n of cola) { try { const f = await preparar(n); if (muerto || gl.isContextLost()) return; listos[n.split("-")[1]] = subir(f); } catch { /* se queda con el que haya */ } await new Promise((r) => setTimeout(r)); } })();

  const q = {}, val = { ...CERO }, vel = {}, ap = APENDICES.map(() => ({ an: 0, v: 0, px: null, py: 0, vx: 0, vy: 0 })), huesos = new Float32Array(H * 6), mat = Array.from({ length: H }, () => [1, 0, 0, 1, 0, 0]), motas = [];
  const pie = [0, 1].map(() => ({ en: 0, desde: 0, t: 1, off: 0, alza: 0 }));
  let act = null, sal = null, mez = 1, ritmo = 0.17, guion = "llega", reloj = azar() * 20, guiño = 1.4 + azar() * 2, mira = [0, 0], cambia = 1, U = 200, D = 1, pw = 1, ph = 1, mundo = 0, antes = null, veloz = 0, ruido = 0, cajaAntes = 0, surf = 0;
  const m = {
    t: 0, tl: null, pose: "lanza", hueco: 0.3, caido: false, xCaido: 0, enAire: quien === "yumimi" || quien === "mono", listo, listos,
    /** Aterrizaje: polvo, una vez, al pasar por el instante `en`. */
    cae(t, en, f = 1) { if (t >= en && t - m.dt < en) m.polvo(Math.round(3 + 4 * f), f); },
    polvo(n, f = 1) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; motas.push({ x: val.x + s * (0.1 + azar() * 0.12), y: 0.015, vx: s * (0.35 + azar() * 0.6) * f, vy: 0.12 + azar() * 0.25, r: 0.04 + azar() * 0.045, t: 0, d: 0.45 + azar() * 0.3 }); } },
    reguero() { ruido += m.dt; if (ruido > 0.035) { ruido = 0; motas.push({ x: val.x - 0.05 + azar() * 0.12, y: 0.015, vx: -0.3 - azar() * 0.4, vy: 0.15 + azar() * 0.25, r: 0.035 + azar() * 0.05, t: 0, d: 0.5 + azar() * 0.25 }); } },
    /** `estado` nuevo (o la misma tanda de golpe otra vez). */
    pon(estado, pose, clave) { const id = `${estado}|${pose}|${clave}`; if (id === m.id) return; const primera = m.id == null; m.id = id; m.pose = pose; if (primera) return; const e = estado === "normal" && guion === "llega" && m.t < 0.8 ? "llega" : GUIONES[estado] ? estado : "normal"; if (e === "llega") return; if (e === "pierde") { m.caido = guion === "ko" || Math.abs(val.giro) > 0.3; m.xCaido = val.x; } guion = e; m.t = 0; m.tl = null; },
    /** Suelta el dado. */
    lanza() { if (guion === "tira" && m.tl == null) m.tl = m.t; },
    get cargando() { return guion === "tira" && m.tl == null; }, get segundos() { return m.t; },
    /** `u`: píxeles CSS que mide el personaje de pie; `dpr`; ancho y alto del lienzo en píxeles CSS; hueco hasta el borde de la pantalla, en cuerpos. */
    mide(u, dpr, w, h, hueco) { U = u; D = dpr; pw = Math.round(w * dpr); ph = Math.round(h * dpr); if (canvas.width !== pw) canvas.width = pw; if (canvas.height !== ph) canvas.height = ph; m.hueco = clava(hueco, 0.08, 0.34); },
    /** Un fotograma. `sitio`: dónde está en pantalla (en cuerpos, hacia la derecha), para que los pies no patinen si la caja se mueve. Devuelve false mientras no haya dibujo. */
    paso(dt, sitio = 0) {
      if (muerto || gl.isContextLost()) return false; const hay = act || listos[m.pose] || listos.lanza || listos.frente; if (!hay) return false; m.dt = dt; m.t += dt; reloj += dt; const t = m.t, R = reloj;
      // 1 · Base: respira, cambia el peso, mira y parpadea
      Object.assign(q, CERO); const br = Math.sin(R * 2.5), pe = Math.sin(R * 1.15) + 0.35 * Math.sin(R * 0.53 + 1);
      q.tl = 0.011 * br; q.cy = 0.005 * Math.sin(R * 2.5 - 0.5); q.hx = 0.013 * pe; q.to = -0.018 * Math.sin(R * 1.15 - 0.35); q.ce = 0.028 * Math.sin(R * 1.15 - 1) + 0.012 * Math.sin(R * 2.5 - 0.9); q.aa = -0.03 - 0.035 * Math.sin(R * 2.5 - 0.6); q.ab = 0.03 + 0.035 * Math.sin(R * 2.5 - 0.8); q.viento = 0.16; q.fulgor = 0.1;
      if ((cambia -= dt) < 0) { cambia = 0.7 + azar() * 2; mira = azar() < 0.62 ? [-0.1, 0] : [azar() * 0.3 - 0.17, azar() * 0.2 - 0.1]; } q.mx = mira[0]; q.my = mira[1];
      if ((guiño -= dt) < -0.15) guiño = azar() < 0.2 ? 0.12 : 1.5 + azar() * 3; if (guiño < 0) q.ojo = 1;
      const toca = GUIONES[guion](t, q, m) || act?.nombre; if (guion === "llega" && t > 0.85) { guion = "normal"; m.t = 0; }
      // 2 · Qué dibujo. El nuevo nace en la postura del viejo y el viejo se va hacia la del nuevo, con los ojos cerrados a mitad: nunca hay dos caras
      const nuevo = listos[toca]; if (!act) { act = { nombre: nuevo ? toca : Object.keys(listos).find((k) => listos[k] === hay), f: nuevo || hay }; } else if (nuevo && toca !== act.nombre && (mez >= 1 || (mez > 0.75))) { sal = act; act = { nombre: toca, f: nuevo }; mez = 0; ritmo = nuevo.d.aire || sal.f.d.aire || guion === "herido" || guion === "ko" ? 0.12 : 0.2; }
      if (mez < 1) mez = Math.min(1, mez + dt / ritmo); else sal = null;
      // 3 · Muelles
      const n = Math.max(1, Math.ceil(dt / 0.009)), h = dt / n; for (const k in CERO) { const s = MUELLES[k]; if (!s) { val[k] = q[k]; continue; } const w = TAU * s[0]; let v = vel[k] || 0, x = val[k]; for (let i = 0; i < n; i++) { v += (w * w * (q[k] - x) - 2 * s[1] * w * v) * h; x += v * h; } val[k] = x; vel[k] = v; }
      const P1 = { ...val }; if (P1.tiembla) { P1.hx += P1.tiembla * 0.0035 * Math.sin(R * 97); P1.to += P1.tiembla * 0.007 * Math.sin(R * 83 + 1); P1.ce += P1.tiembla * 0.007 * Math.sin(R * 71 + 2); P1.aa += P1.tiembla * 0.02 * Math.sin(R * 89); }
      if (sal) P1.ojo = Math.max(P1.ojo, suave(2.1 - Math.abs(mez - 0.48) * 4.2)); P1.ojo = clava(P1.ojo); P1.abre = clava(P1.abre, -0.3, 0.9); P1.sq = clava(P1.sq, -0.12, 0.165);
      // 4 · Pies clavados en su roca: si el cuerpo se desplaza sobre ella, da pasos; si es la roca la que se mueve, se inclina para no caerse
      const gir = lado ? 1 : -1; mundo = val.x; const caja = sitio * gir; if (antes == null) { antes = mundo; cajaAntes = caja; } let vc = dt ? (caja - cajaAntes) / dt : 0; cajaAntes = caja; if (Math.abs(vc) > 7) vc = 0; surf += (vc - surf) * Math.min(1, dt * 7); P1.to += clava(surf * 0.09, -0.16, 0.16); P1.hy -= Math.min(0.03, Math.abs(surf) * 0.02); P1.ce -= clava(surf * 0.04, -0.08, 0.08); P1.viento += clava(-surf * 0.25, -0.6, 0.6); const vm = dt ? (mundo - antes) / dt : 0; antes = mundo; veloz += (vm - veloz) * Math.min(1, dt * 14); const aire = val.y > 0.012 || Math.abs(val.giro) > 0.05, suelto = aire || val.derrapa || Math.abs(vm) > 6;
      pie.forEach((p, i) => { const otro = pie[1 - i]; if (suelto) { p.en = mundo; p.t = 1; p.off *= Math.exp(-dt * 20); p.alza *= Math.exp(-dt * 20); return; } if (p.t < 1) { p.t = Math.min(1, p.t + dt / 0.13); const meta = clava(veloz * 0.05, -0.07, 0.07), o = p.desde + (meta - p.desde) * suave(p.t); p.off = o; p.en = mundo + o; p.alza = Math.sin(Math.PI * p.t) * 0.045; } else { p.off = p.en - mundo; p.alza = 0; if (Math.abs(p.off) > 0.06 && otro.t >= 1 && Math.abs(p.off) >= Math.abs(otro.off) - 0.001) { p.t = 0; p.desde = p.off; } p.off = clava(p.off, -0.16, 0.16); } });
      if (!suelto && (pie[0].t < 1 || pie[1].t < 1)) { P1.hy += 0.012; P1.to += clava(-veloz * 0.05, -0.08, 0.08); }
      // 5 · Pinta
      gl.viewport(0, 0, pw, ph); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const vx = (2 * U * D) / pw, vy = (2 * U * D) / ph, y0 = -1 + (2 * SUELO * U * D) / ph, vista = [gir * vx, vy, 0, y0];
      sombra(vista, P1);
      if (sal) { figura(sal.f, P1, vista, act.f, mez, -1, dt); figura(act.f, P1, vista, sal.f, 1 - mez, 1, dt); } else figura(act.f, P1, vista, null, 0, 0, dt);
      polvareda(vista, dt); return true;
    },
    /** Cuánto mide de ancho por cada alto el dibujo de frente (para colocarlo). */
    get aspecto() { return ({ yumimi: 1.076, mono: 0.72, luz: 0.7, nube: 0.79, hoja: 0.92 })[quien]; },
    soltar() { muerto = true; for (const f of Object.values(listos)) f.soltar(); gl.deleteBuffer(bCuadro); gl.deleteVertexArray(cuadro); for (const o of sombras) gl.deleteShader(o); gl.deleteProgram(P.p); gl.deleteProgram(S.p); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };

  // Matrices 2×3 [a, b, c, d, x, y]: x' = a·x + c·y + x…
  const giraEn = (o, r, p, an, dx = 0, dy = 0, sx = 1, sy = sx) => { const s = Math.sin(an), c = Math.cos(an), a = c * sx, b = s * sx, e = -s * sy, f = c * sy, x = p[0] + dx - a * p[0] - e * p[1], y = p[1] + dy - b * p[0] - f * p[1]; return por(o, r, a, b, e, f, x, y); };
  const por = (o, r, a, b, c, d, x, y) => { const [A, B, C, E, X, Y] = r; o[0] = A * a + C * b; o[1] = B * a + E * b; o[2] = A * c + C * d; o[3] = B * c + E * d; o[4] = A * x + C * y + X; o[5] = B * x + E * y + Y; return o; };
  const lleva = (r, p) => [r[0] * p[0] + r[2] * p[1] + r[4], r[1] * p[0] + r[3] * p[1] + r[5]], raiz = [1, 0, 0, 1, 0, 0], vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const brazo = (l) => [Math.atan2(l[2][1] - l[0][1], l[2][0] - l[0][0]), Math.hypot(l[2][0] - l[0][0], l[2][1] - l[0][1])];

  /** Coloca el esqueleto del dibujo `f` y lo pinta. Con `o` (el otro dibujo de un cambio) se estira un tanto `e` hacia su postura. */
  function figura(f, p, vista, o, e, mezcla, dt) {
    e = suave(e); const { j, d } = f, k = o && o.j, dif = (a, b) => [(b[0] - a[0]) * e, (b[1] - a[1]) * e];
    // Raíz: aplasta contra el suelo, gira apoyándose y se desplaza
    const sy = 1 - p.sq, sx = 1 + p.sq * 0.62, g = p.giro; let ry = p.y, rx = p.x;
    if (g) { const c = Math.cos(g), s = Math.sin(g); let baja = 9; for (const [a, b] of f.contorno) baja = Math.min(baja, a * s + b * c); ry -= Math.min(0, baja) - 0.012 * Math.min(1, Math.abs(g)); rx -= -Math.sin(g) * 0.48; raiz[0] = c * sx; raiz[1] = s * sx; raiz[2] = -s * sy; raiz[3] = c * sy; } else { raiz[0] = sx; raiz[1] = 0; raiz[2] = 0; raiz[3] = sy; } raiz[4] = rx; raiz[5] = ry;
    const [ch, cv] = k ? dif(j.cadera, k.cadera) : [0, 0];
    j.pies.forEach((q0, i) => { const [a, b] = k ? dif(q0, k.pies[i]) : [0, 0]; const punta = i === 0 && !f.d.aire ? p.punta : 0; giraEn(mat[i], raiz, [q0[0] + 0.05, q0[1]], -punta * 0.22 - pie[i].alza * 2, a + pie[i].off, b + pie[i].alza); });
    giraEn(mat[CADERA], raiz, j.cadera, p.to * 0.3, ch + p.hx, cv + p.hy);
    // El tronco lleva el cuello a donde le toca
    let at = 0, lt = 1 + p.tl; if (k) { const a = [j.cuello[0] - j.cadera[0], j.cuello[1] - j.cadera[1]], b = [k.cuello[0] - k.cadera[0], k.cuello[1] - k.cadera[1]]; at = vuelta(Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])) * e; lt *= (Math.hypot(...b) / Math.hypot(...a)) ** e; }
    giraEn(mat[TRONCO], mat[CADERA], j.cadera, p.to * 0.7 + at, 0, 0, 1 + p.tl * 0.7, lt);
    let [cx, cy] = [0, 0]; if (k) { const a = dif([j.cara[0] - j.cuello[0], j.cara[1] - j.cuello[1]], [k.cara[0] - k.cuello[0], k.cara[1] - k.cuello[1]]); cx = a[0]; cy = a[1]; }
    { // la cabeza no hereda el estirón del tronco: se apoya en el cuello y gira
      const c = lleva(mat[TRONCO], j.cuello), an = p.to + at + p.ce + (k ? vuelta(o.ang - f.ang) * e * 0.8 : 0) - at, s = Math.sin(an), co = Math.cos(an), base = [...raiz]; const X = c[0], Y = c[1], M = mat[CABEZA]; M[0] = base[0] * co + base[2] * s; M[1] = base[1] * co + base[3] * s; M[2] = -base[0] * s + base[2] * co; M[3] = -base[1] * s + base[3] * co; const dx = cx + p.cx, dy = cy + p.cy; M[4] = X + base[0] * dx + base[2] * dy - M[0] * j.cuello[0] - M[2] * j.cuello[1]; M[5] = Y + base[1] * dx + base[3] * dy - M[1] * j.cuello[0] - M[3] * j.cuello[1];
    }
    for (const [z, l, an, es, ga] of [[BRAZO_A, j.a, p.aa, p.as, d.ga ?? 1], [BRAZO_B, j.b, p.ab, 0, d.gb ?? 1]]) {
      if (!l) { mat[z].splice(0, 6, ...mat[TRONCO]); continue; }
      if (z === BRAZO_B && d.planta) { const s = lleva(mat[TRONCO], l[2]), r = lleva(raiz, l[2]); giraEn(mat[z], raiz, l[0], clava((r[0] - s[0]) * 0.8, -0.2, 0.2)); continue; } // bastón: la punta no se mueve del suelo
      let ex = 0, le = 1 + es * ga; const w = k && (z === BRAZO_A ? k.a : k.b); if (w && !(z === BRAZO_B && o.d.planta)) { const [a1, l1] = brazo(l), [a2, l2] = brazo(w); ex = clava(vuelta(a2 - a1), -1, 1) * e * 0.75 * Math.max(0.35, ga); le *= clava(l2 / l1, 0.7, 1.35) ** (e * 0.8); }
      giraEn(mat[z], mat[TRONCO], l[0], an * ga + ex, 0, 0, le);
    }
    // Orejas, cola, alas y pelo: péndulos que tiran del viento y de cada frenazo
    APENDICES.forEach(([nombre, z, hz, am, ga], i) => {
      const l = j[nombre], padre = mat[z === ALA && d.gl ? BRAZO_B : z === COLA || z === ALA ? (quien === "nube" ? CABEZA : quien === "mono" ? CADERA : TRONCO) : CABEZA], s = ap[i]; if (!l) { mat[z].splice(0, 6, ...padre); return; }
      const punta = l[l.length - 1], L = Math.hypot(punta[0] - l[0][0], punta[1] - l[0][1]) || 1, ux = (punta[0] - l[0][0]) / L, uy = (punta[1] - l[0][1]) / L;
      if (mezcla >= 0 && dt) { // una vez por fotograma
        const [bx, by] = lleva(padre, l[0]), X = bx + (val.derrapa ? 0 : mundo - val.x); if (s.px == null) { s.px = X; s.py = by; } let nx = (X - s.px) / dt, ny = (by - s.py) / dt; s.px = X; s.py = by; const f1 = Math.min(1, dt * 22); if (Math.abs(nx) > 12 || Math.abs(ny) > 12) { nx = s.vx; ny = s.vy; } const oxv = s.vx, oyv = s.vy; s.vx += (nx - s.vx) * f1; s.vy += (ny - s.vy) * f1;
        const Fx = clava(-(s.vx - oxv) / dt, -45, 45) * 1.5 + p.viento * (34 + 16 * Math.sin(reloj * 9 + i * 1.7)), Fy = clava(-(s.vy - oyv) / dt, -45, 45) * 1.5 + p.viento * 6, w = TAU * hz, par = ux * Fy - uy * Fx + 13 * am * 4 * Math.sin(reloj * (1.5 + i * 0.23) + i * 2) * (z === COLA ? 1.6 : 1); const n = Math.ceil(dt / 0.009), h = dt / n; for (let q0 = 0; q0 < n; q0++) { s.v += (-w * w * s.an - 2 * am * w * s.v + par * ga) * h; s.an = clava(s.an + s.v * h, -0.5, 0.5); }
      }
      const tumba = suave(-p.giro / 1.2) * (z === COLA ? 0.6 : z === ALA && quien !== "nube" ? -0.85 : z === OREJA_D && quien === "yumimi" ? -0.8 : 0); // tendido, no se le clavan en el suelo
      giraEn(mat[z], padre, l[0], s.an * (z === ALA ? d.gl ?? 1 : 1) + tumba, 0, 0, 1 - 0.22 * Math.abs(tumba));
    });
    for (let i = 0; i < H; i++) { const r = mat[i]; huesos.set([r[0], r[2], r[4], r[1], r[3], r[5]], i * 6); }
    const u = P.u, aura = AURA[lado], llama = 1 + 0.13 * Math.sin(reloj * 11.3) * Math.sin(reloj * 7.1 + 1) + 0.07 * Math.sin(reloj * 23);
    gl.useProgram(P.p); gl.bindVertexArray(f.vao); gl.uniform3fv(u.uH, huesos); gl.uniform4fv(u.uV, vista); gl.uniform3f(u.uOnda, 0.007 + 0.011 * p.viento, reloj * (4 + 9 * Math.min(1, p.viento)), 9);
    gl.uniform4fv(u.uOjo, [...(f.ojos[0] || [0, 0, 0, 0]), ...(f.ojos[1] || [0, 0, 0, 0])]); gl.uniform4fv(u.uBoca, f.boca || [0, 0, 0, 0]); gl.uniform1f(u.uAbre, p.abre); gl.uniform1f(u.uCierra, p.ojo); gl.uniform2f(u.uMira, p.mx, p.my); gl.uniform2f(u.uPx, 1 / f.W, 1 / f.A);
    gl.uniform3f(u.uAura, aura[0] * llama, aura[1] * llama, aura[2] * llama); gl.uniform3fv(u.uOtro, AURA[1 - lado]); gl.uniform1f(u.uFulgor, Math.max(0, p.fulgor) * llama); gl.uniform1f(u.uFlash, clava(p.flash)); gl.uniform1f(u.uGris, clava(p.gris)); gl.uniform1f(u.uTinte, clava(p.tinte)); gl.uniform3f(u.uMez, clava((mez - 0.34) / 0.3), mezcla, 1 / ph);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, f.nt); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.uniform1i(u.uT, 0); gl.uniform1i(u.uN, 1); gl.drawElements(gl.TRIANGLES, f.ind.length, gl.UNSIGNED_SHORT, 0);
  }
  const mancha = (vista, x, y, a, b, c) => { gl.uniform4fv(S.u.uV, vista); gl.uniform4f(S.u.uM, x, y, a, b); gl.uniform4fv(S.u.uC, c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  /** Sombra de contacto: una mancha amplia y otra bajo cada pie; en el aire se encoge y se aclara. */
  function sombra(vista, p) {
    gl.useProgram(S.p); gl.bindVertexArray(cuadro); const { j } = act.f, alto = clava(p.y / 0.4), k = 1 - 0.5 * alto, tumba = suave(Math.abs(p.giro) / 1.2), an = clava((j.pies[1][0] - j.pies[0][0]) / 2 + 0.2, 0.24, 0.42);
    mancha(vista, p.x + p.hx * 0.6, 0.004, (an + 0.2 * tumba) * k * (1 + p.sq * 0.5), 0.062 * k, [0, 0, 0, 0.72 * (1 - 0.6 * alto)]);
    if (tumba < 0.5) j.pies.forEach((q0, i) => mancha(vista, p.x + (q0[0] + pie[i].off) * (1 - 0.3 * alto), 0.004, 0.13 * k, 0.026, [0, 0, 0, 0.62 * (1 - clava(alto * 3)) * (1 - tumba * 2) * (1 - clava(pie[i].alza * 12))]));
  }
  function polvareda(vista, dt) {
    if (!motas.length) return; gl.useProgram(S.p); gl.bindVertexArray(cuadro); const c = lado ? [0.62, 0.8, 1] : [1, 0.66, 0.42];
    for (let i = motas.length - 1; i >= 0; i--) { const o = motas[i]; o.t += dt; if (o.t > o.d) { motas.splice(i, 1); continue; } const s = o.t / o.d; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-dt * 4); o.vy *= Math.exp(-dt * 3); const r = o.r * (0.6 + 1.3 * Math.sqrt(s)), a = 0.34 * (1 - s) * Math.min(1, s * 8); mancha(vista, o.x, o.y, r * 1.25, r, [c[0] * a, c[1] * a, c[2] * a, a * 0.55]); }
  }
  return m;
}
/** El lienzo, en cuerpos: sobra a los lados y por arriba para los saltos y las caídas; el suelo queda a `SUELO` del borde de abajo. */
export const ANCHO = 2.3, ALTO = 1.86, SUELO = 0.14;
