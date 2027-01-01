// v67 · Viaje del Rey Mono · los rivales del duelo, vivos. Cada dibujo es una malla de 36×36 con esqueleto: los pesos salen de su propia silueta
// (el calor se reparte por dentro del dibujo, así la mano no arrastra la oreja que tiene al lado) y el volumen también (se «infla» el recorte).
// Las posturas pasan por muelles: de ahí la inercia y el rebote. Aquí no hay React; Cuerpo.jsx lo enchufa. WebGL2 a pelo.
import { AGUANTA, VUELO, VUELTA_EN, VUELTA_YA } from "./embestida.js";
import { arte } from "./arte.js";
import { QUIEN } from "./personajes.js";

const V = (t, n = 2) => { const s = t.trim().split(/\s+/).map(Number), r = []; for (let i = 0; i < s.length; i += n) r.push(s.slice(i, i + n)); return r; };
/** Articulaciones de un dibujo, en fracción de la imagen desde arriba a la izquierda. `u`: píxeles que mide el personaje de pie a esa escala (iguala el tamaño entre dibujos).
 *  pies: suela izquierda y derecha · tronco: cadera y cuello · cara: centro y radios · a / b: hombro, codo y mano de delante / de detrás · orejas, cola, ala: base y punta · pelo · ojos, boca: centro y radios
 *  tono: ganancia por color · ancho, alto: pares altura → factor y altura → altura, para que las láminas antiguas tengan la talla de la guardia (a1)
 *  aire: solo vale en pleno salto · vuelta: mira al revés, se pinta en espejo · planta: `b` es un bastón apoyado en el suelo · ga: cuánto se deja girar el brazo */
const F = (u, pies, tronco, cara, o) => ({ u, pies: V(pies), tronco: V(tronco), cara: V(cara, 4)[0], ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v !== "string" ? v : k === "ojos" || k === "boca" ? V(v, 4) : k === "bola" ? V(v, 3)[0] : V(v)])) });
const DIBUJOS = {
  // Los seis del dueño para el duelo (y la risa), a 600 píxeles de alto: ya vienen sentados, encogidos o en el aire
  "yumimi-triste": F(656, ".3 .965 .75 .965", ".54 .82 .52 .56", ".42 .38 .22 .17", { tono: [1, 1.06, 1.16], a: ".27 .62 .25 .7 .27 .79", b: ".72 .62 .62 .72 .47 .78", ga: 0.3, gb: 0.2, oi: ".25 .1 .04 .42", od: ".6 .08 .95 .38" }),
  "yumimi-golpe": F(545, ".37 .95 .78 .98", ".6 .8 .5 .56", ".38 .33 .2 .17", { tono: [1, 1.06, 1.16], a: ".3 .58 .28 .64 .3 .68", b: ".68 .56 .55 .64 .42 .63", ga: 0.2, gb: 0.2, oi: ".2 .16 .04 .3", od: ".5 .1 .95 .08" }),
  "yumimi-rie": F(545, ".37 .95 .78 .98", ".6 .8 .5 .56", ".38 .33 .2 .17", { tono: [1, 1.06, 1.16], a: ".3 .58 .28 .64 .3 .68", b: ".68 .56 .55 .64 .42 .63", ga: 0.2, gb: 0.2, oi: ".2 .16 .04 .3", od: ".5 .1 .95 .08", boca: ".283 .394 .05 .035" }),
  "yumimi-triunfo": F(530, ".46 .98 .8 .91", ".56 .78 .45 .5", ".36 .33 .2 .16", { tono: [1, 1.06, 1.16], aire: 1, x: 0.55, a: ".2 .55 .12 .45 .07 .34", b: ".72 .55 .8 .42 .84 .29", oi: ".28 .16 .08 .12", od: ".52 .17 .95 .05", ojos: ".213 .333 .028 .04 .425 .305 .045 .04", boca: ".31 .385 .055 .045" }),
  "mono-triste": F(648, ".3 .945 .68 .985", ".45 .74 .38 .56", ".27 .42 .18 .12", { x: 0.48, a: ".27 .6 .24 .7 .2 .83", b: ".64 .6 .58 .7 .45 .79", ga: 0.2, gb: 0.2, od: ".52 .33 .63 .29", cola: ".72 .88 .95 .85 .87 .74", pelo: ".25 .1 .25 .02" }),
  "luz-golpe": F(610, ".25 .92 .67 .985", ".45 .74 .4 .5", ".33 .34 .24 .11", { r: 0.06, x: 0.5, a: ".2 .55 .12 .55 .06 .55", b: ".55 .56 .42 .58 .3 .56", ga: 0.3, gb: 0.2, oi: ".45 .14 .66 .03", od: ".62 .19 .93 .08", ala: ".62 .54 .8 .48 .9 .45" }),
  "nube-golpe": F(608, ".45 .97 .7 .86", ".38 .75 .36 .54", ".32 .35 .2 .1", { aire: 1, x: 0.45, a: ".18 .55 .1 .5 .1 .44", b: ".5 .56 .36 .5 .2 .46", ga: 0.2, gb: 0.2, oi: ".32 .13 .3 .05", od: ".66 .16 .76 .14", ala: ".8 .3 .9 .24 .96 .22" }),
  "hoja-golpe": F(640, ".3 .97 .7 .985", ".48 .76 .45 .5", ".28 .36 .13 .12", { a: ".22 .56 .16 .5 .14 .42", b: ".5 .52 .4 .56 .26 .56", ga: 0.15, gb: 0.15, ala: ".6 .34 .8 .15 .9 .03", pelo: ".36 .12 .42 .06" }),
  "mono-golpe": F(537, ".23 .945 .6 .985", ".32 .68 .33 .42", ".31 .3 .16 .1", { a: ".2 .44 .06 .5 .22 .5", b: ".5 .45 .4 .55 .15 .57", ga: 0.15, gb: 0.15, od: ".6 .35 .68 .33", cola: ".55 .7 .8 .45 .96 .41", pelo: ".55 .08 .62 .02" }),
  "mono-triunfo": F(534, ".37 .93 .7 .97", ".38 .7 .38 .5", ".37 .35 .16 .11", { aire: 1, x: 0.5, a: ".22 .42 .12 .28 .11 .16", b: ".6 .52 .74 .6 .73 .68", gb: 0.3, od: ".68 .37 .76 .34", cola: ".66 .71 .82 .5 .95 .57", pelo: ".6 .08 .64 .02", ojos: ".305 .31 .035 .028 .46 .33 .05 .032", boca: ".37 .405 .07 .03" }),
  "luz-triste": F(575, ".37 .965 .52 .97", ".45 .8 .42 .63", ".38 .46 .22 .11", { tono: [1.11, 0.92, 0.89], r: 0.075, b: ".68 .6 .68 .72 .66 .9", a: ".25 .65 .23 .74 .23 .79", ga: 0.6, gb: 0.6, oi: ".2 .25 .05 .06", od: ".52 .25 .7 .04", ala: ".75 .62 .9 .66 .97 .71", ojos: ".19 .51 .045 .038 .42 .51 .07 .042" }),
  "luz-triunfo": F(555, ".3 .985 .69 .985", ".47 .8 .5 .54", ".44 .33 .21 .12", { tono: [1.07, 0.87, 0.84], r: 0.075, a: ".33 .52 .15 .47 .08 .36", b: ".72 .52 .85 .47 .9 .36", ga: 0.7, gb: 0.7, oi: ".4 .21 .27 .05", od: ".68 .21 .88 .05", cola: ".27 .64 .2 .67 .18 .7", ala: ".75 .64 .87 .68 .9 .7", boca: ".44 .4 .08 .04" }),
  "nube-rie": F(690, ".37 .985 .69 .985", ".48 .8 .45 .55", ".42 .38 .2 .12", { tono: [1.01, 0.95, 0.96], a: ".32 .62 .2 .6 .07 .57", b: ".65 .62 .68 .66 .48 .7", gb: 0.3, oi: ".33 .15 .26 .08", od: ".66 .17 .79 .07", ala: ".85 .32 .9 .36 .95 .4", ojos: ".287 .385 .05 .055 .525 .385 .062 .055", boca: ".38 .445 .055 .035" }),
  "nube-triste": F(630, ".45 .985 .63 .985", ".5 .8 .42 .61", ".35 .45 .2 .1", { tono: [1.05, 0.98, 1.07], a: ".33 .65 .33 .72 .34 .77", b: ".62 .65 .57 .72 .53 .77", ga: 0.5, gb: 0.5, oi: ".15 .22 .07 .14", od: ".46 .18 .58 .08", ala: ".85 .34 .9 .35 .96 .37" }),
  "nube-triunfo": F(640, ".39 .985 .61 .985", ".5 .82 .5 .56", ".48 .38 .22 .11", { tono: [1.03, 0.98, 1.07], a: ".32 .6 .23 .53 .14 .46", b: ".7 .6 .78 .53 .85 .45", ga: 0.7, gb: 0.7, oi: ".33 .16 .2 .08", od: ".68 .16 .81 .08", cola: ".1 .34 .07 .35 .03 .36", ala: ".9 .34 .93 .35 .97 .36", ojos: ".355 .372 .062 .056 .63 .372 .062 .056", boca: ".48 .44 .065 .035" }),
  "hoja-rie": F(655, ".29 .98 .64 .985", ".45 .78 .42 .43", ".41 .23 .15 .1", { tono: [1.08, 1.14, 0.97], alto: [0, 0, 0.55, 0.5, 1, 0.92], a: ".28 .36 .18 .22 .1 .12", b: ".62 .36 .73 .24 .83 .12", ga: 0.7, gb: 0.7, ala: ".72 .42 .87 .36 .95 .27", pelo: ".45 .08 .45 .03", boca: ".4 .275 .085 .045" }),
  "hoja-triste": F(500, ".44 .975 .57 .985", ".52 .8 .45 .52", ".3 .36 .16 .12", { tono: [1.16, 1.2, 1.07], a: ".55 .55 .5 .65 .4 .67", ga: 0.15, planta: 1, b: ".04 .97 .18 .83 .3 .71", ala: ".82 .55 .9 .65 .97 .75", pelo: ".38 .08 .4 .02" }),
  "hoja-triunfo": F(480, ".3 .98 .63 .985", ".42 .78 .42 .42", ".4 .22 .15 .1", { tono: [1.05, 1.1, 0.97], alto: [0, 0, 0.56, 0.5, 1, 0.92], a: ".24 .35 .15 .22 .09 .12", b: ".65 .35 .76 .22 .87 .12", ga: 0.7, gb: 0.7, ala: ".73 .42 .87 .36 .95 .27", pelo: ".48 .08 .48 .02", boca: ".4 .26 .085 .04" }),
  // El golpe recibido, junto en `<nombre>-vuelo.webp`: 1 lo dobla hacia atrás, 2 y 3 por los aires, 4 y 5 cae dando traspiés
  "mono-v1": F(440, ".33 .955 .74 .985", ".45 .66 .5 .42", ".58 .27 .2 .14", { a: ".36 .43 .23 .47 .07 .53", b: ".69 .4 .8 .42 .83 .48", oi: ".44 .22 .41 .25", od: ".87 .3 .95 .32", cola: ".72 .76 .87 .75 .93 .64", pelo: ".75 .07 .82 .02" }),
  "mono-v2": F(440, ".2 .93 .36 .97", ".25 .5 .4 .33", ".5 .22 .13 .14", { aire: 1, x: 0.52, a: ".33 .29 .3 .25 .29 .2", ga: 0.3, b: ".57 .36 .7 .4 .93 .34", oi: ".37 .2 .35 .22", od: ".7 .27 .77 .28", cola: ".42 .66 .58 .68 .6 .57", pelo: ".68 .07 .72 .02" }),
  "mono-v3": F(440, ".09 .73 .175 .97", ".41 .63 .56 .47", ".61 .27 .14 .16", { aire: 1, x: 0.5, a: ".41 .36 .31 .26 .21 .2", b: ".65 .57 .79 .62 .95 .6", ga: 0.3, gb: 0.3, od: ".8 .42 .84 .46", cola: ".28 .53 .21 .35 .11 .25", pelo: ".88 .12 .94 .1" }),
  "mono-v4": F(440, ".27 .88 .46 .985", ".5 .66 .58 .5", ".66 .36 .17 .13", { x: 0.44, a: ".42 .42 .3 .43 .18 .52", b: ".7 .5 .82 .53 .94 .58", ga: 0.4, gb: 0.4, oi: ".45 .26 .42 .27", od: ".84 .4 .88 .4", cola: ".26 .73 .15 .7 .05 .62", pelo: ".78 .08 .84 .02" }),
  "mono-v5": F(440, ".2 .945 .7 .985", ".37 .68 .4 .47", ".46 .3 .22 .14", { a: ".22 .46 .08 .36 .25 .2", b: ".68 .5 .86 .5 .78 .34", ga: 0.12, gb: 0.12, cola: ".7 .8 .85 .84 .92 .73", pelo: ".8 .07 .87 .02" }), // mareado, con las manos en la cabeza
  "yumimi-v1": F(440, ".15 .93 .45 .96", ".3 .78 .42 .52", ".47 .3 .21 .2", { tono: [1, 1.06, 1.16], a: ".22 .42 .12 .42 .03 .43", b: ".55 .55 .68 .53 .83 .51", oi: ".3 .13 .15 .08", od: ".7 .16 .95 .36" }),
  "yumimi-v2": F(440, ".2 .96 .5 .91", ".32 .82 .32 .58", ".3 .36 .24 .19", { tono: [1, 1.06, 1.16], aire: 1, x: 0.38, a: ".1 .66 .05 .72 .05 .79", ga: 0.3, b: ".48 .58 .62 .57 .76 .58", oi: ".36 .16 .72 .06", od: ".55 .3 .95 .35" }),
  "yumimi-v3": F(440, ".44 .97 .72 .9", ".48 .78 .47 .5", ".53 .3 .19 .19", { tono: [1, 1.06, 1.16], aire: 1, x: 0.5, a: ".32 .36 .22 .3 .16 .24", oi: ".62 .12 .75 .08", od: ".72 .2 .95 .35" }),
  "yumimi-v4": F(440, ".2 .9 .58 .96", ".46 .76 .43 .5", ".43 .3 .26 .19", { tono: [1, 1.06, 1.16], x: 0.46, a: ".22 .5 .14 .52 .05 .52", b: ".68 .46 .82 .52 .92 .57", oi: ".22 .09 .06 .19", od: ".6 .06 .93 .15" }),
  "yumimi-v5": F(440, ".32 .95 .82 .95", ".55 .76 .47 .5", ".47 .33 .26 .19", { tono: [1, 1.06, 1.16], x: 0.54, a: ".3 .53 .22 .6 .2 .68", b: ".7 .48 .83 .54 .93 .6", oi: ".2 .2 .05 .36", od: ".6 .1 .93 .1" }),
  // La defensa de Yumimi y el mono: láminas grandes del dueño, con la cara seria
  "yumimi-cubre": F(800, ".36 .955 .71 .985", ".6 .82 .54 .6", ".4 .48 .22 .19", { tono: [1, 1.03, 1.06], a: ".25 .7 .26 .77 .3 .83", ga: 0.3, b: ".74 .68 .64 .77 .5 .83", gb: 0.2, oi: ".3 .14 .04 .28", od: ".56 .12 .94 .13" }),
  "mono-cubre": F(820, ".21 .9 .75 .82", ".57 .67 .62 .5", ".62 .38 .19 .14", { a: ".42 .5 .36 .6 .47 .72", ga: 0.3, b: ".86 .38 .91 .42 .95 .45", gb: 0.5, oi: ".42 .31 .36 .29", cola: ".3 .66 .14 .62 .13 .69", pelo: ".68 .1 .7 .03" }),
  // El ataque, junto en `<nombre>-ataque.webp`. Seis dibujos (luz, nube, hoja): 1 guardia, 2 reúne energía, 3 y 4 la bola crece, 5 la empuja, 6 ya ha salido.
  // Ocho (yumimi, mono): 1 guardia, 2 se agacha, 3 reúne, 4 la sostiene, 5 la hincha, 6 salta, 7 la lanza en el aire (el cometa va suelto), 8 aterriza. `bola`: centro y radio; `x`: dónde se apoya, si no es entre los pies
  "yumimi-a1": F(400, ".33 .95 .64 .97", ".45 .8 .45 .53", ".37 .3 .19 .18", { tono: [1, 1.06, 1.16], bola: ".35 .8 .06", a: ".2 .55 .17 .64 .18 .73", b: ".74 .55 .78 .65 .77 .74", gb: 0.6, oi: ".25 .11 .05 .2", od: ".62 .09 .94 .18", ojos: ".243 .32 .03 .045 .47 .312 .048 .048", boca: ".342 .383 .045 .028" }),
  "yumimi-a2": F(400, ".46 .93 .8 .96", ".63 .82 .56 .6", ".42 .42 .2 .17", { tono: [1, 1.06, 1.16], bola: ".42 .78 .08", a: ".24 .66 .26 .74 .3 .8", ga: 0.3, b: ".78 .66 .68 .72 .55 .77", gb: 0.2, oi: ".3 .14 .04 .28", od: ".56 .09 .94 .16", ojos: ".268 .478 .034 .052 .498 .453 .05 .055", boca: ".387 .55 .045 .03" }),
  "yumimi-a3": F(400, ".44 .93 .8 .96", ".63 .82 .56 .6", ".42 .42 .2 .17", { tono: [1, 1.06, 1.16], bola: ".41 .795 .085", a: ".24 .66 .26 .74 .3 .8", ga: 0.3, b: ".78 .66 .68 .72 .55 .77", gb: 0.2, oi: ".3 .14 .04 .28", od: ".56 .09 .94 .16", ojos: ".258 .477 .034 .052 .492 .45 .05 .055", boca: ".382 .548 .045 .03" }),
  "yumimi-a4": F(400, ".33 .95 .67 .965", ".5 .82 .5 .52", ".4 .3 .2 .17", { tono: [1, 1.06, 1.16], bola: ".285 .59 .15", a: ".2 .5 .14 .58 .14 .65", ga: 0.15, b: ".74 .56 .6 .6 .46 .61", gb: 0.2, oi: ".27 .11 .05 .23", od: ".6 .08 .94 .17", ojos: ".25 .338 .03 .048 .476 .33 .048 .052", boca: ".352 .402 .045 .028" }),
  "yumimi-a5": F(400, ".52 .94 .83 .96", ".67 .8 .62 .5", ".54 .26 .14 .15", { tono: [1, 1.06, 1.16], bola: ".27 .435 .185", b: ".75 .56 .6 .55 .5 .52", gb: 0.2, oi: ".42 .12 .32 .17", od: ".68 .08 .97 .17", ojos: ".438 .265 .024 .04 .605 .29 .036 .045", boca: ".505 .345 .035 .026" }),
  "yumimi-a6": F(400, ".6 .96 .83 .88", ".63 .78 .58 .48", ".53 .25 .13 .15", { tono: [1, 1.06, 1.16], aire: 1, x: 0.66, bola: ".27 .43 .165", b: ".72 .5 .6 .52 .5 .5", gb: 0.2, oi: ".44 .09 .36 .13", od: ".68 .1 .95 .22", ojos: ".448 .24 .021 .04 .597 .295 .033 .042", boca: ".5 .325 .032 .026" }),
  "yumimi-a7": F(400, ".4 .9 .84 .96", ".57 .8 .52 .53", ".42 .28 .15 .15", { tono: [1, 1.06, 1.16], aire: 1, x: 0.6, bola: "-.167 .179 .254", a: ".33 .47 .2 .38 .08 .32", ga: 0.5, b: ".75 .55 .83 .58 .89 .62", gb: 0.5, oi: ".37 .1 .27 .16", od: ".62 .08 .94 .2", ojos: ".345 .265 .025 .042 .522 .298 .04 .046", boca: ".415 .35 .038 .027" }),
  "yumimi-a8": F(400, ".52 .95 .83 .95", ".64 .8 .6 .53", ".5 .29 .14 .16", { tono: [1, 1.06, 1.16], bola: ".2 .42 .1", a: ".44 .47 .33 .44 .21 .41", ga: 0.5, b: ".8 .54 .88 .58 .94 .62", gb: 0.5, oi: ".42 .11 .3 .18", od: ".67 .09 .95 .17", ojos: ".423 .29 .025 .042 .59 .3 .037 .046", boca: ".495 .358 .035 .026" }),
  "mono-a1": F(410, ".16 .94 .68 .97", ".32 .74 .33 .49", ".33 .31 .26 .13", { bola: ".1 .72 .06", a: ".15 .53 .12 .62 .08 .71", b: ".64 .53 .72 .62 .72 .71", gb: 0.35, oi: ".14 .32 .09 .31", od: ".68 .31 .77 .3", cola: ".78 .78 .93 .75 .9 .66", pelo: ".42 .1 .43 .02", ojos: ".235 .345 .07 .035 .46 .33 .08 .038", boca: ".345 .415 .09 .025" }),
  "mono-a2": F(410, ".16 .97 .71 .88", ".56 .7 .6 .53", ".64 .38 .18 .13", { bola: ".42 .72 .1", a: ".4 .54 .34 .63 .42 .76", ga: 0.3, b: ".85 .38 .92 .43 .95 .47", gb: 0.5, oi: ".42 .31 .34 .3", cola: ".27 .74 .1 .66 .06 .74", pelo: ".68 .08 .7 .03", ojos: ".525 .395 .04 .036 .71 .44 .05 .033", boca: ".61 .505 .06 .028" }),
  "mono-a3": F(410, ".22 .97 .67 .87", ".58 .68 .63 .53", ".67 .36 .17 .13", { bola: ".28 .5 .1", a: ".47 .47 .4 .5 .28 .49", ga: 0.4, b: ".88 .38 .92 .41 .96 .45", gb: 0.5, oi: ".46 .29 .4 .28", cola: ".32 .68 .12 .59 .05 .67", pelo: ".71 .08 .75 .03", ojos: ".575 .375 .04 .038 .76 .42 .05 .034", boca: ".66 .48 .06 .028" }),
  "mono-a4": F(410, ".13 .96 .86 .96", ".51 .68 .6 .5", ".67 .33 .17 .12", { bola: ".265 .27 .2", a: ".68 .5 .48 .5 .33 .43", ga: 0.25, oi: ".53 .24 .47 .21", od: ".9 .35 .95 .35", cola: ".32 .67 .13 .53 .07 .6", pelo: ".82 .07 .87 .03", ojos: ".58 .285 .04 .042 .745 .35 .05 .036", boca: ".655 .405 .07 .03" }),
  "mono-a5": F(410, ".12 .96 .87 .94", ".54 .71 .62 .52", ".68 .35 .16 .12", { bola: ".25 .305 .22", a: ".7 .53 .5 .53 .35 .48", ga: 0.2, oi: ".52 .26 .47 .23", od: ".9 .37 .96 .36", cola: ".3 .71 .12 .57 .05 .62", pelo: ".82 .07 .87 .03", ojos: ".585 .31 .04 .04 .755 .365 .05 .034", boca: ".665 .42 .07 .03" }),
  "mono-a6": F(410, ".28 .85 .44 .87", ".53 .69 .66 .55", ".74 .38 .15 .12", { aire: 1, x: 0.5, bola: ".31 .28 .15", a: ".52 .42 .47 .38 .44 .36", ga: 0.2, b: ".86 .5 .91 .51 .95 .55", gb: 0.4, oi: ".56 .28 .5 .26", pelo: ".83 .08 .87 .04", ojos: ".655 .35 .035 .04 .8 .42 .045 .034", boca: ".71 .46 .06 .03" }),
  "mono-a7": F(410, ".64 .92 .81 .83", ".58 .69 .62 .53", ".59 .36 .16 .12", { aire: 1, x: 0.6, bola: "-.015 .19 .164", a: ".46 .42 .36 .42 .27 .38", ga: 0.5, b: ".83 .36 .88 .4 .93 .44", gb: 0.5, oi: ".46 .31 .4 .3", cola: ".38 .58 .26 .53 .2 .58", pelo: ".66 .07 .7 .03", ojos: ".51 .33 .04 .04 .65 .37 .045 .034", boca: ".575 .445 .06 .028" }),
  "mono-a8": F(410, ".18 .97 .9 .94", ".57 .7 .6 .53", ".56 .38 .18 .12", { bola: ".08 .48 .1", a: ".4 .48 .28 .52 .1 .48", ga: 0.7, b: ".84 .4 .9 .44 .94 .47", gb: 0.5, oi: ".36 .34 .32 .32", od: ".8 .35 .84 .34", cola: ".32 .72 .15 .62 .05 .68", pelo: ".6 .08 .64 .03", ojos: ".455 .35 .045 .036 .63 .375 .05 .033", boca: ".535 .455 .06 .028" }),
  "luz-a1": F(436, ".44 .97 .69 .98", ".45 .78 .42 .56", ".36 .42 .25 .11", { r: 0.06, bola: ".15 .72 .06", a: ".2 .6 .12 .67 .08 .73", b: ".7 .58 .8 .65 .86 .72", oi: ".27 .24 .29 .07", od: ".56 .24 .71 .06", ala: ".68 .55 .85 .5 .95 .47", ojos: ".2 .442 .05 .035 .435 .438 .07 .037" }),
  "luz-a2": F(436, ".33 .93 .84 .97", ".55 .8 .45 .61", ".37 .46 .2 .11", { bola: ".31 .68 .08", a: ".25 .64 .2 .66 .17 .69", ga: 0.2, b: ".7 .62 .6 .7 .47 .69", gb: 0.2, oi: ".25 .26 .2 .08", od: ".54 .26 .69 .06", ala: ".72 .55 .85 .5 .95 .47", ojos: ".243 .51 .045 .033 .455 .506 .06 .035" }),
  "luz-a3": F(436, ".38 .93 .83 .97", ".57 .8 .48 .59", ".43 .44 .2 .11", { bola: ".35 .68 .17", b: ".72 .6 .65 .67 .53 .68", gb: 0.2, oi: ".35 .25 .33 .08", od: ".6 .25 .72 .05", ala: ".75 .55 .87 .5 .95 .47", ojos: ".32 .485 .042 .033 .52 .48 .06 .035" }),
  "luz-a4": F(436, ".14 .83 .4 .98", ".4 .8 .5 .6", ".62 .42 .16 .11", { x: 0.42, bola: ".31 .285 .23", a: ".38 .56 .32 .5 .3 .45", ga: 0.2, b: ".6 .6 .5 .5 .4 .42", gb: 0.2, oi: ".65 .26 .71 .07", od: ".82 .36 .9 .12", ala: ".65 .68 .78 .7 .9 .7", ojos: ".5 .395 .03 .032 .632 .45 .045 .035" }),
  "luz-a5": F(436, ".45 .92 .87 .975", ".67 .8 .62 .55", ".57 .4 .16 .1", { bola: ".195 .395 .165", a: ".47 .53 .38 .48 .3 .45", ga: 0.5, b: ".78 .56 .87 .62 .93 .67", gb: 0.6, oi: ".56 .2 .7 .04", od: ".72 .2 .9 .1", ala: ".78 .54 .87 .5 .94 .47", ojos: ".448 .385 .028 .035 .585 .395 .045 .036" }),
  "luz-a6": F(436, ".38 .94 .93 .965", ".64 .8 .57 .56", ".52 .42 .18 .1", { bola: ".08 .46 .17", a: ".38 .57 .27 .54 .14 .49", ga: 0.7, b: ".76 .58 .86 .63 .93 .69", gb: 0.6, oi: ".5 .2 .63 .05", od: ".67 .21 .9 .1", ala: ".75 .55 .87 .5 .95 .46", ojos: ".37 .415 .035 .035 .535 .42 .055 .036" }),
  "nube-a1": F(485, ".42 .97 .68 .96", ".44 .8 .42 .56", ".36 .42 .22 .1", { bola: ".3 .75 .06", a: ".2 .58 .13 .64 .08 .7", b: ".7 .58 .78 .64 .83 .7", oi: ".24 .13 .14 .07", od: ".58 .13 .75 .08", ala: ".85 .28 .89 .25 .92 .23", ojos: ".215 .4 .035 .043 .455 .405 .048 .045", boca: ".315 .47 .045 .025" }),
  "nube-a2": F(485, ".33 .95 .8 .95", ".55 .82 .48 .62", ".37 .5 .2 .09", { bola: ".36 .79 .1", a: ".24 .66 .22 .74 .27 .81", ga: 0.2, b: ".72 .66 .62 .76 .47 .79", gb: 0.2, oi: ".2 .15 .11 .1", od: ".56 .14 .73 .1", ala: ".85 .26 .89 .23 .9 .21", ojos: ".218 .5 .032 .043 .458 .498 .05 .045", boca: ".33 .58 .045 .025" }),
  "nube-a3": F(485, ".28 .96 .78 .94", ".53 .82 .47 .6", ".4 .45 .2 .1", { bola: ".22 .66 .15", b: ".68 .64 .58 .68 .44 .69", gb: 0.2, oi: ".29 .13 .2 .09", od: ".6 .13 .75 .08", ala: ".84 .28 .88 .25 .89 .23", ojos: ".258 .42 .032 .043 .477 .425 .045 .045", boca: ".355 .495 .043 .024" }),
  "nube-a4": F(485, ".51 .94 .78 .91", ".57 .8 .5 .54", ".44 .4 .16 .1", { x: 0.57, bola: ".17 .54 .19", b: ".68 .58 .52 .6 .38 .58", gb: 0.25, oi: ".35 .12 .27 .08", od: ".58 .13 .7 .08", ala: ".78 .28 .82 .25 .83 .22", ojos: ".32 .372 .026 .04 .49 .39 .036 .045", boca: ".395 .443 .035 .024" }),
  "nube-a5": F(485, ".33 .96 .81 .9", ".6 .8 .54 .54", ".48 .41 .17 .1", { bola: ".13 .53 .115", a: ".43 .57 .35 .56 .27 .56", ga: 0.5, b: ".72 .57 .8 .59 .86 .62", gb: 0.5, oi: ".4 .13 .3 .08", od: ".64 .13 .78 .08", ala: ".86 .28 .9 .25 .91 .22", ojos: ".348 .395 .026 .04 .547 .398 .042 .043", boca: ".425 .46 .04 .024" }),
  "nube-a6": F(485, ".23 .96 .8 .91", ".54 .8 .48 .54", ".42 .4 .19 .1", { bola: ".02 .53 .14", a: ".35 .57 .2 .56 .08 .54", ga: 0.7, b: ".7 .57 .8 .6 .86 .63", gb: 0.5, oi: ".34 .13 .23 .08", od: ".6 .13 .77 .09", ala: ".86 .28 .9 .25 .91 .22", ojos: ".278 .398 .03 .04 .502 .402 .046 .043", boca: ".368 .465 .045 .024" }),
  "hoja-a1": F(372, ".34 .965 .68 .97", ".46 .78 .43 .53", ".28 .37 .15 .12", { bola: ".12 .6 .05", a: ".27 .57 .18 .59 .07 .6", ga: 0.7, b: ".6 .52 .65 .6 .62 .7", gb: 0.2, ala: ".66 .4 .8 .2 .9 .06", pelo: ".4 .12 .43 .04", ojos: ".195 .375 .03 .04 .32 .37 .05 .042" }),
  "hoja-a2": F(372, ".22 .95 .74 .97", ".5 .82 .4 .62", ".26 .46 .16 .11", { bola: ".21 .79 .09", a: ".55 .62 .48 .74 .34 .8", ga: 0.2, b: ".17 .68 .14 .74 .18 .82", gb: 0.2, ala: ".62 .38 .76 .22 .87 .06", pelo: ".32 .2 .35 .12", ojos: ".14 .49 .03 .035 .31 .485 .045 .04" }),
  "hoja-a3": F(372, ".4 .955 .75 .97", ".54 .76 .5 .5", ".38 .36 .14 .12", { bola: ".19 .565 .13", a: ".62 .52 .52 .6 .38 .57", ga: 0.2, ala: ".7 .38 .82 .2 .92 .06", pelo: ".47 .1 .5 .03", ojos: ".292 .365 .025 .04 .41 .355 .042 .04" }),
  "hoja-a4": F(372, ".33 .95 .68 .96", ".45 .76 .48 .54", ".56 .38 .12 .09", { bola: ".28 .26 .19", a: ".58 .56 .47 .48 .39 .38", ga: 0.25, b: ".34 .5 .31 .47 .28 .43", gb: 0.2, ala: ".74 .52 .87 .49 .98 .46", pelo: ".62 .27 .63 .23", ojos: ".487 .345 .02 .03 .577 .388 .035 .03" }),
  "hoja-a5": F(372, ".4 .955 .86 .97", ".6 .78 .56 .47", ".52 .28 .13 .1", { bola: ".155 .27 .13", a: ".63 .48 .48 .43 .34 .34", ga: 0.45, b: ".45 .58 .38 .61 .32 .64", gb: 0.4, ala: ".78 .38 .88 .2 .96 .1", pelo: ".57 .1 .6 .03", ojos: ".417 .295 .022 .035 .525 .293 .035 .035" }),
  "hoja-a6": F(372, ".17 .93 .8 .97", ".53 .76 .5 .47", ".42 .28 .15 .1", { x: 0.53, bola: ".1 .33 .15", a: ".57 .5 .36 .44 .18 .36", ga: 0.45, b: ".3 .52 .2 .53 .08 .53", gb: 0.4, ala: ".74 .4 .86 .25 .95 .13", pelo: ".52 .1 .55 .04", ojos: ".28 .27 .027 .035 .415 .275 .045 .037" }),
};
/** Dónde está cada dibujo del ataque en su hoja: x, y, ancho y alto de los seis u ocho, y el de la bola suelta; los de ocho llevan también el cometa. */
const HOJAS = {
  yumimi: [[0,461,381,436],[430,903,382,391],[818,903,382,387],[387,461,392,434],[884,0,500,443],[359,0,519,444],[0,903,424,411],[785,461,457,416],[1206,903,224,224],[0,0,353,455]],
  mono: [[0,0,239,445],[738,451,317,386],[386,451,346,392],[568,0,341,417],[915,0,334,415],[0,451,380,396],[1255,0,406,414],[245,0,317,419],[1301,451,224,224],[1061,451,234,265]],
  luz: [[886,0,266,456], [0,469,294,445], [693,469,318,444], [474,0,406,460], [0,0,468,463], [300,469,387,445], [1017,469,256,256]],
  nube: [[0,505,346,467], [736,505,349,439], [352,505,378,448], [0,0,479,499], [485,0,435,483], [926,0,381,473], [1091,505,256,256]],
  hoja: [[374,484,358,343], [738,484,297,338], [0,484,368,352], [0,0,445,478], [451,0,432,381], [889,0,331,381], [1041,484,256,256]],
};
/** Lo mismo con el golpe recibido. */
const VUELOS = {
  yumimi: [[0,0,523,452],[529,0,444,528],[979,0,581,514],[1566,0,420,513],[1992,0,404,514]],
  mono: [[0,0,340,502],[346,0,434,516],[786,0,478,355],[1270,0,415,424],[1691,0,284,448]],
};
/** El cometa del dibujo 7: centro y radio de su bola en el recorte, y hacia dónde vuela tal como está dibujado. */
const COMETA = { yumimi: [0.317, 0.293, 0.305, 2.5], mono: [0.328, 0.323, 0.284, 2.66] };
const OCHO = (quien) => !!COMETA[quien];
export const POSES = ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "golpe", "v1", "v2", "v3", "v4", "v5", "triste", "triunfo", "rie", "cubre"];
/** Yumimi y el Rey Mono tienen dibujos propios del duelo; los demás comparten los de la torre. */
export const ruta = (n) => arte(`./juegos/viaje/personajes/${DIBUJOS[n] && OCHO(n.split("-")[0]) && !deHoja(n) && !/ataque|vuelo/.test(n) ? n.replace("-", "-duelo-") : n}.webp`);

/* ───────── Un dibujo: malla, pesos y relieve ───────── */
const N = 36, G = N * 2 + 1, MARGEN = 0.09; // celdas de la malla · nodos de la rejilla de cálculo · aire alrededor, para el resplandor
const PIE_I = 0, PIE_D = 1, CADERA = 2, TRONCO = 3, CABEZA = 4, BRAZO_A = 5, BRAZO_B = 6, OREJA_I = 7, OREJA_D = 8, COLA = 9, ALA = 10, PELO = 11, H = 12;
const hechos = new Map(); // lo calculado se guarda de un duelo a otro; las texturas no

const deHoja = (n) => /-[av]\d$/.test(n), deVuelo = (n) => /-v\d$/.test(n), hojas = new Map();
const traer = (n) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = ruta(n); });
const cargar = (n) => { if (!deHoja(n)) return traer(n); const h = `${n.split("-")[0]}-${deVuelo(n) ? "vuelo" : "ataque"}`; if (!hojas.has(h)) hojas.set(h, traer(h).catch((e) => { hojas.delete(h); throw e; })); return hojas.get(h); };
/** La bola de energía (o el cometa), suelta, sobre negro. */
export const bola = (quien, cual = OCHO(quien) ? 8 : 6) => cargar(`${quien}-a1`).then((i) => { const [x, y, w, h] = HOJAS[quien][cual], c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(i, x, y, w, h, 0, 0, w, h); return c; });
/** Trae el dibujo y calcula su malla (unos milisegundos, una sola vez). */
export function preparar(n) {
  if (!hechos.has(n)) hechos.set(n, cargar(n).then((i) => (i.decode ? i.decode().catch(() => {}).then(() => i) : i)).then((i) => estudiar(n, i)).catch((e) => { hechos.delete(n); throw e; }));
  return hechos.get(n);
}
/** Para adelantar trabajo mientras se ve el cartel. */
export const precargar = (color) => POSES.forEach((p) => DIBUJOS[`${QUIEN[color]}-${p}`] && preparar(`${QUIEN[color]}-${p}`).catch(() => {}));

/** Las posturas del duelo, de una en una y solo cuando `puede` (mientras se lee la pregunta): calcularlas al entrar daba tirones en la primera tirada. `sigue` falso lo deja. */
export async function adelantar(colores, puede, sigue) {
  const falta = POSES.flatMap((p) => colores.map((k) => `${QUIEN[k]}-${p}`)).filter((n) => DIBUJOS[n]);
  while (falta.length && sigue()) { if (puede()) await preparar(falta.shift()).catch(() => {}); await new Promise((ok) => setTimeout(ok, 30)); }
}

/** De un dibujo a otro sin corte (`<quien>-pasos.bin`, lo hace scripts/viaje-movimiento/pasos.py): para cada pareja, cuánto se mueve cada punto de la malla hasta su sitio en el otro dibujo.
 *  Devuelve { "a1>a2": { ida, vuelta, error } } o null si no llega: entonces se cambia de dibujo como antes, con corte. */
const puentes = new Map();
const pasosDe = (quien) => { if (!puentes.has(quien)) puentes.set(quien, fetch(arte(`./juegos/viaje/personajes/${quien}-pasos.bin`)).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { const n = new DataView(b).getUint32(0, true), l = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), L = (N + 1) ** 2 * 2, o = {}; l.forEach(([de, a, error], i) => { const d = new Int16Array(b, 4 + n + i * L * 4, L), v = new Int16Array(b, 4 + n + (i * 2 + 1) * L * 2, L); o[`${de}>${a}`] = { ida: d, vuelta: v, error }; o[`${a}>${de}`] = { ida: v, vuelta: d, error }; }); return o; }).catch(() => { puentes.delete(quien); return null; })); return puentes.get(quien); };
/** Lo que tarda cada cambio, en segundos: lo bastante para que se vea el movimiento y menos de lo que el guion deja hasta el siguiente. */
const DURA = { "a1>a2": 0.2, "a2>a3": 0.3, "a3>a4": 0.38, "a4>a5": 0.42, "a5>a6": 0.15, "a6>a7": 0.13, "a7>a8": 0.22, "a8>a1": 0.34, "a6>a1": 0.34, "a1>cubre": 0.24, "cubre>a1": 0.34, "v1>v2": 0.12, "v2>v3": 0.15, "v3>v2": 0.11, "v3>v4": 0.16, "v4>v5": 0.28, "v5>a1": 0.36, "golpe>a1": 0.34, "golpe>triste": 0.3, "a1>triunfo": 0.15, "triunfo>a1": 0.17, "a8>triunfo": 0.15, "triunfo>a8": 0.18 };
const DURA_SEIS = { "a3>a4": 0.32, "a4>a5": 0.1, "a5>a6": 0.13 }; // los de seis dibujos empujan la bola en dos golpes muy seguidos

export const vacia = (l) => { l.width = l.height = 0; };
function estudiar(n, img) {
  const d = DIBUJOS[n], [ox, oy, w, h] = deHoja(n) ? (deVuelo(n) ? VUELOS : HOJAS)[n.split("-")[0]][n.slice(-1) - 1] : [0, 0, img.naturalWidth, img.naturalHeight], m = Math.round(Math.max(w, h) * MARGEN), W = w + 2 * m, A = h + 2 * m, u = d.u;
  // El dibujo recortado se rehace cada vez que alguien lo pide y se suelta con `vacia`: guardar los de las dieciocho posturas eran decenas de MB en lienzos, y el móvil cierra la página cuando se le acaban
  const pintado = () => { const l = document.createElement("canvas"); l.width = W; l.height = A; const c = l.getContext("2d"); if (d.vuelta) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(img, ox, oy, w, h, m, m, w, h); return l; }, lienzo = pintado();
  const x0 = (d.x ?? (d.pies[0][0] + d.pies[1][0]) / 2) * w, fx = d.vuelta ? -1 : 1, suelo = Math.max(d.pies[0][1], d.pies[1][1]) * h;
  const crudo = (x, y) => [(fx * (x - x0)) / u, (suelo - y) / u], recta = (l, y) => { let i = 0; while (i < l.length - 4 && y > l[i + 2]) i += 2; return l[i + 1] + ((l[i + 3] - l[i + 1]) * (y - l[i])) / (l[i + 2] - l[i]); };
  const c0 = crudo(d.tronco[0][0] * w, d.tronco[0][1] * h), c1 = crudo(d.cara[0] * w, d.cara[1] * h), horma = ([x, y]) => { const e = c0[0] + (c1[0] - c0[0]) * Math.max(0, Math.min(1, (y - c0[1]) / (c1[1] - c0[1]))), a = d.ancho; return [a ? e + (x - e) * pista(y, ...a) : x, d.alto ? recta(d.alto, y) : y]; };
  const P = ([x, y]) => horma(crudo(x * w, y * h)), Q = (l) => l && l.map(P); // a «cuerpos»: el suelo en 0, los pies en el centro, mira a −x
  const uv = ([x, y, a, b]) => { const X = (x * w + m) / W; return [d.vuelta ? 1 - X : X, (y * h + m) / A, (a * w) / W, (b * h) / A]; };
  const pies = Q(d.pies); if (d.vuelta) pies.reverse();
  const j = { pies, cadera: P(d.tronco[0]), cuello: P(d.tronco[1]), cara: P(d.cara), rc: [(d.cara[2] * w) / u, (d.cara[3] * h) / u], a: Q(d.a), b: Q(d.b), oi: Q(d.oi), od: Q(d.od), cola: Q(d.cola), ala: Q(d.ala), pelo: Q(d.pelo), bola: d.bola && [...P(d.bola), (d.bola[2] * w) / u] };
  // Alfa en la rejilla
  const chico = document.createElement("canvas"); chico.width = chico.height = G; const k = chico.getContext("2d", { willReadFrequently: true }); k.imageSmoothingQuality = "high"; k.drawImage(lienzo, 0, 0, G, G); vacia(lienzo);
  const px = k.getImageData(0, 0, G, G).data, T = G * G, dentro = new Uint8Array(T); for (let i = 0; i < T; i++) dentro[i] = px[i * 4 + 3] > 90 ? 1 : 0;
  const X0 = d.vuelta ? -(w - x0 + m) : -(x0 + m), red = new Float32Array(T * 2); for (let i = 0; i < T; i++) { const [x, y] = horma([(X0 + ((i % G) / (G - 1)) * W) / u, (suelo + m - (((i / G) | 0) / (G - 1)) * A) / u]); red[i * 2] = x; red[i * 2 + 1] = y; }
  // Semillas: cada hueso manda del todo en su trozo; entre medias se reparte
  const peso = new Float32Array(T * H), fijo = new Uint8Array(T);
  const siembra = (hueso, a, b, r, ry = r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const i = y * G + x; if (!dentro[i]) continue; const p = red[i * 2], q = red[i * 2 + 1], t = Math.max(0, Math.min(1, ((p - a[0]) * dx + (q - a[1]) * dy) / L)), ex = (p - a[0] - t * dx) / r, ey = (q - a[1] - t * dy) / ry; if (ex * ex + ey * ey > 1) continue; for (let z = 0; z < H; z++) peso[i * H + z] = 0; peso[i * H + hueso] = 1; fijo[i] = 1; } };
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
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const v = y * M + x, i = y * 2 * G + x * 2; f[v * 7] = red[i * 2]; f[v * 7 + 1] = red[i * 2 + 1]; f[v * 7 + 2] = x / N; f[v * 7 + 3] = y / N; let s = 0; for (let z = 0; z < H; z++) s += peso[i * H + z]; if (!s) { peso[i * H + CADERA] = 1; s = 1; } for (let z = 0; z < H; z++) b8[v * 28 + 16 + z] = Math.round((peso[i * H + z] / s) * 255); if (dentro[i] && peso[i * H + COLA] + peso[i * H + ALA] + peso[i * H + OREJA_D] + peso[i * H + OREJA_I] < 0.4) borde.push([f[v * 7], f[v * 7 + 1]]); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let hay = 0; for (let q = -4; q <= 6; q++) for (let p = -4; p <= 6; p++) { const X = x * 2 + p, Y = y * 2 + q; if (X >= 0 && Y >= 0 && X < G && Y < G && dentro[Y * G + X]) hay = 1; } if (!hay) continue; const v = y * M + x; ind.push(v, v + 1, v + M, v + 1, v + M + 1, v + M); }
  const contorno = borde.filter((_, i) => i % 3 === 0); let tras = 0; for (let i = 0; i < T; i++) if (dentro[i]) tras = Math.max(tras, red[i * 2]);
  const ang = d.ojos && d.ojos.length > 1 ? Math.atan2(-(d.ojos[1][1] - d.ojos[0][1]) * h, (d.ojos[1][0] - d.ojos[0][0]) * w) * fx : 0;
  return { n, d, j, pintado, W, A, nor, vert, ind: new Uint16Array(ind), contorno, tras, ang, aspecto: w / h, ojos: (d.ojos || []).map(uv), boca: d.boca && uv(d.boca[0]) };
}

/* ───────── Sombreadores ───────── */
const VERT = `#version 300 es
precision highp float; layout(location=0) in vec2 aP; layout(location=1) in vec2 aU; layout(location=2) in vec4 aA; layout(location=3) in vec4 aB; layout(location=4) in vec4 aC; layout(location=5) in vec2 aD;
uniform vec3 uH[${H * 2}]; uniform vec4 uV; uniform vec3 uOnda; uniform float uMueve; out vec2 vU, vP;
void main() {
  vec3 p = vec3(aP + aD * uMueve, 1.); vec2 r = vec2(0.); float t = 0.;
  for (int i = 0; i < ${H}; i++) { float w = i < 4 ? aA[i] : i < 8 ? aB[i - 4] : aC[i - 8]; if (w < .003) continue; r += w * vec2(dot(uH[i * 2], p), dot(uH[i * 2 + 1], p)); t += w; }
  r /= t; float l = aB.w + dot(aC, vec4(1.)); l *= l;
  r += uOnda.x * l * vec2(.5, 1.) * sin(uOnda.y - aP.x * 13. + aP.y * uOnda.z);
  vU = aU; vP = r; gl_Position = vec4(r * uV.xy + uV.zw, 0., 1.);
}`;
const FRAG = `#version 300 es
precision highp float; in vec2 vU, vP; out vec4 sale;
uniform sampler2D uT, uN; uniform vec4 uOjo[2], uBoca; uniform float uVe, uCierra, uAbre, uFulgor, uFlash, uGris, uTinte; uniform vec2 uMira, uPx, uBarre; uniform vec3 uAura, uOtro, uTono, uPenumbra, uFoco, uLuz; uniform mat3 uGira;
void main() {
  vec2 u = vU, dx = dFdx(vU), dy = dFdy(vU); float raya = 0., tapa = 0.; vec4 piel = vec4(0.);
  // Párpado: baja desde arriba con el color de la piel que rodea al ojo, y su pestaña en el filo
  for (int i = 0; i < 2; i++) { vec4 o = uOjo[i]; if (o.z <= 0.) continue; vec2 e = (u - o.xy) / o.zw; float l = length(e); if (l >= 1.12) continue;
    if (uCierra > .01) { vec2 q = e / max(l, .001) * 1.16; vec4 borde = textureLod(uT, o.xy + q * o.zw, 3.), arriba = textureLod(uT, o.xy + vec2(e.x * .5, 1.3) * o.zw, 2.5), lados = (textureLod(uT, o.xy + vec2(1.16, .15) * o.zw, 2.) + textureLod(uT, o.xy + vec2(-1.16, .15) * o.zw, 2.)) * .5;
      vec4 claro = dot(arriba.rgb, vec3(1.)) > dot(lados.rgb, vec3(1.)) ? arriba : lados; borde.rgb = max(borde.rgb, claro.rgb * .93); piel = mix(claro, borde, smoothstep(.5, 1.2, l) * .7); // la piel más clara de alrededor: ni pestañas ni cejas la ensucian
      piel.rgb *= 1. + .05 * (1. - l) - .06 * smoothstep(.2, -.8, e.y);
      float filo = mix(-1.3, .66, uCierra) - (.55 * uCierra - .2) * e.x * e.x, dentro = 1. - smoothstep(.98, 1.1, l); tapa = dentro * smoothstep(.06, -.06, e.y - filo); raya = exp(-pow((e.y - filo) * 11., 2.)) * (1. - smoothstep(.62, .9, abs(e.x))) * smoothstep(.05, .3, uCierra); }
    u -= uMira * o.zw * (1. - smoothstep(.15, .95, l)); }
  if (uBoca.z > 0.) { vec2 e = (u - uBoca.xy) / uBoca.zw; float l = length(e); if (l < 1.) u.y = uBoca.y + uBoca.w * e.y * mix(1. / (1. + uAbre), 1., smoothstep(.25, 1., l)); }
  vec4 c; bool corre = dot(uBarre, uBarre) > 1e-7; // a toda velocidad, desenfoque en la dirección del gesto
  if (corre) { c = vec4(0.); for (int i = 0; i < 11; i++) c += textureLod(uT, u + uBarre * (float(i) / 10. - .5), 1.); c /= 11.; } else c = textureGrad(uT, u, dx * .66, dy * .66);
  c = mix(c, piel, tapa); float a = corre ? c.a : smoothstep(.12, .9, c.a); c.rgb *= a / max(c.a, .004); c.rgb = min(c.rgb * uTono, vec3(a));
  // Relieve: la silueta inflada, más lo que cuenta la luz del propio dibujo (pliegues, pelo)
  vec3 n = texture(uN, vU).xyz; n = normalize(vec3(n.xy * 2. - 1.0039, n.z + .05)); vec2 d = uPx * 2.5; const vec3 L = vec3(.3, .55, .15);
  float gx = dot(textureLod(uT, u - vec2(d.x, 0.), 1.5).rgb - textureLod(uT, u + vec2(d.x, 0.), 1.5).rgb, L), gy = dot(textureLod(uT, u + vec2(0., d.y), 1.5).rgb - textureLod(uT, u - vec2(0., d.y), 1.5).rgb, L);
  n = normalize(n + vec3(gx, gy, 0.) * .7 * n.z * (1. - tapa));
  float canto = 1. - n.z, frente = max(0., dot(n, normalize(vec3(-.86, .2, .25)))), abajo = max(0., -n.y);
  c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(.3, .59, .11))), uGris * .55) * (1. - uGris * .38);
  // Penumbra de noche por la espalda, y el color de su campo por delante, por el canto y desde el suelo
  float claro = smoothstep(-.75, .7, dot(n, normalize(vec3(-.62, .42, .5))));
  vec3 luz = mix(uPenumbra, vec3(1., .98, .96), claro) * mix(vec3(1.), uAura * 1.05 + .22, .15 + .13 * uFulgor);
  vec3 r = c.rgb * luz; float viva = 1. - uGris * .7, cabe = 1. - .62 * dot(r, vec3(.33)) / max(a, .01); // lo blanco no se quema
  r += a * uAura * viva * cabe * (frente * frente * (.08 + .14 * uFulgor) + canto * canto * frente * (.55 + .4 * uFulgor));
  // El incendio (o la ventisca) que tiene detrás: filo encendido en todo el contorno, y rebote desde el suelo que se apaga al subir
  float filo = smoothstep(.3, .92, canto), espalda = max(0., n.x), arriba = max(0., n.y);
  r += a * uAura * viva * filo * filo * (.3 + .3 * espalda + .22 * arriba) * (.55 + .55 * uFulgor) * (.55 + .45 * cabe);
  r += (c.rgb * .75 + a * .1) * uAura * viva * smoothstep(.05, .8, abajo + canto * .25) * (.5 + .5 * uFulgor) * (1. - smoothstep(.12, .85, vP.y));
  r += (c.rgb * .4 + a * .12) * uAura * frente * uFulgor * .3 * cabe;
  // La bola alumbra de verdad: pecho, cara y manos, según lo cerca que estén y hacia dónde miren
  if (uFoco.z > .01) { vec2 q = uFoco.xy - vP; float lejos = dot(q, q), cae = 1. / (1. + lejos * 9.), da = max(0., dot(n, normalize(vec3(q, .22)))) * .8 + .2;
    r += (c.rgb * 1.05 + a * (.05 + .3 * canto)) * uLuz * uFoco.z * cae * cae * da * (.35 + .65 * cabe);
    float l = max(r.r, max(r.g, r.b)); r = mix(r, max(vec3(0.), uGira * r), smoothstep(.34, .13, sqrt(lejos)) * smoothstep(.5, .85, l)); } // la bola dibujada, del color del dragón
  // El golpe: luz del color del otro que entra por delante y va muriendo hacia la espalda; los rasgos siguen ahí
  float da = smoothstep(-.55, .85, -n.x) * (.45 + .55 * smoothstep(0., .8, frente + canto * .5)), g = min(.6, uFlash * .6 + uTinte * .22) * da;
  r = mix(r, min(vec3(a), c.rgb * (uOtro * 1.25 + .3) + a * uOtro * (.12 + .75 * canto)), g);
  r = mix(r, r * vec3(.2, .13, .13), raya); r = min(r, vec3(a));
  // Resplandor alrededor
  float h = textureLod(uT, vU, 4.).a * .55 + textureLod(uT, vU, 5.2).a * .45; h = h * h * (1. - a) * (.5 + .35 * uFulgor) * viva;
  sale = vec4(r + uAura * h, a + h * .35) * uVe;
}`;
// Sombra y polvo: manchas blandas
const VERT2 = `#version 300 es
layout(location=0) in vec2 aP; uniform vec4 uV, uM; out vec2 v; void main() { v = aP; gl_Position = vec4((uM.xy + aP * uM.zw) * uV.xy + uV.zw, 0., 1.); }`;
const FRAG2 = `#version 300 es
precision mediump float; in vec2 v; uniform vec4 uC; out vec4 sale; void main() { float d = max(0., 1. - dot(v, v)); sale = uC * d * d; }`;

// La bola: el dibujo del dueño girando sobre sí mismo en dos capas contrarias, que suman luz
const FRAG3 = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uT; uniform vec3 uG; uniform vec4 uC; uniform mat3 uGira; out vec4 sale;
vec3 capa(float g, float k) { float s = sin(g), c = cos(g); vec2 q = vec2(c * v.x - s * v.y, s * v.x + c * v.y) * k; return max(vec3(0.), uGira * texture(uT, q * .5 + .5).rgb) * step(max(abs(q.x), abs(q.y)), 1.); }
void main() { float d = dot(v, v), borde = smoothstep(1., .72, d); vec3 c = capa(uG.x, 1.) * .6 + capa(uG.y, 1.16) * .3; c *= mix(uC.rgb + .22, vec3(1.), .45); c += uC.rgb * (exp(-d * 9.) * .3 + exp(-d * 3.2) * .1) + exp(-d * 34.) * .4; c *= borde * uC.a; float l = max(c.r, max(c.g, c.b)); sale = vec4(min(c, vec3(1.)), min(1., l * uG.z)); }`;
// El cometa: el lanzamiento dibujado por el dueño, que gira hacia donde vuela
const VERT4 = `#version 300 es
layout(location=0) in vec2 aP; uniform vec4 uV, uM; uniform vec4 uR; out vec2 v; void main() { v = aP; vec2 q = (aP - uR.zw) * uM.zw; gl_Position = vec4((uM.xy + vec2(uR.x * q.x - uR.y * q.y, uR.y * q.x + uR.x * q.y)) * uV.xy + uV.zw, 0., 1.); }`;
const FRAG4 = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uT; uniform float uC; uniform mat3 uGira; out vec4 sale; void main() { vec3 c = max(vec3(0.), uGira * texture(uT, vec2(v.x, -v.y) * .5 + .5).rgb) * uC; sale = vec4(c, max(c.r, max(c.g, c.b)) * .72); }`;
/** Matriz que gira el color `g` grados, igual que hue-rotate en CSS (por columnas, para WebGL). */
export const matiz = (g) => { const a = (g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [0.213 + c * 0.787 - s * 0.213, 0.213 - c * 0.213 + s * 0.143, 0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 - s * 0.715, 0.715 + c * 0.285 + s * 0.14, 0.715 - c * 0.715 + s * 0.715, 0.072 - c * 0.072 + s * 0.928, 0.072 - c * 0.072 - s * 0.283, 0.072 + c * 0.928 + s * 0.072]; };
const tine = (m, [r, g, b]) => [0, 1, 2].map((i) => Math.max(0, m[i] * r + m[i + 3] * g + m[i + 6] * b));
const LUZ = { yumimi: [1, 0.66, 0.46], mono: [0.32, 0.72, 1], luz: [1, 0.7, 0.24], nube: [1, 0.42, 0.95], hoja: [0.5, 1, 0.2] };

/* ───────── Actuación ───────── */
const TAU = Math.PI * 2, clava = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = (x) => { x = clava(x); return x * x * (3 - 2 * x); };
/** Valor de una pista de claves [t, v, t, v…] en el instante `t`, con entrada y salida suaves. */
const pista = (t, ...k) => { if (t <= k[0]) return k[1]; for (let i = 2; i < k.length; i += 2) if (t < k[i]) return k[i - 1] + (k[i + 1] - k[i - 1]) * suave((t - k[i - 2]) / (k[i] - k[i - 2])); return k[k.length - 1]; };
const salto = (t, t0, T, h) => { const s = (t - t0) / T; return s > 0 && s < 1 ? 4 * h * s * (1 - s) : 0; }; // caída libre
const golpe = (t, t0, d) => (t < t0 ? 0 : Math.exp(-(t - t0) / d));
// Canal: [frecuencia en Hz, amortiguación]. Los que no están van directos.
const MUELLES = { sq: [5.2, 0.42], hx: [4.2, 0.62], hy: [4.6, 0.55], to: [4, 0.55], tl: [5, 0.6], ce: [3.4, 0.45], cx: [4, 0.6], cy: [4.2, 0.45], aa: [4.6, 0.5], as: [5.5, 0.5], ab: [3.8, 0.45], ojo: [13, 1], mx: [9, 1], my: [9, 1], abre: [8, 0.7], viento: [2.6, 1], gris: [1.6, 1], fulgor: [4, 1], tinte: [2, 1] };
const CERO = { x: 0, y: 0, giro: 0, sq: 0, hx: 0, hy: 0, to: 0, tl: 0, ce: 0, cx: 0, cy: 0, aa: 0, as: 0, ab: 0, ojo: 0, mx: 0, my: 0, abre: 0, viento: 0, gris: 0, fulgor: 0, tinte: 0, flash: 0, bola: 0, crece: 0, cometa: 0, tiembla: 0, punta: 0, derrapa: 0 };

/** El lienzo de cada lado, en cuerpos: sobra por delante para la bola que sale, y al rival, que la lanza hacia abajo, también por debajo de los pies. */
export const LIENZO = [{ delante: 1.95, detras: 1.05, alto: 2.05, suelo: 0.14 }, { delante: 1.95, detras: 1.05, alto: 2.2, suelo: 0.5 }];

/** Sentado y encogido en la roca, apenas ladeado: hombros que suben y bajan, cabeza que se vence y se rehace. `k`: cuánto. */
const vencido = (q, t, k, baja = 1) => { const c = (t % 2.3) / 2.3, su = Math.sin(Math.min(1, c * 1.9) * Math.PI); q.hy -= k * 0.105 * baja; q.sq += k * (0.09 * baja - 0.018 * su); q.tl += k * (0.034 * su - 0.02); q.to -= k * (0.07 + 0.035 * su); q.ce += k * (0.15 - 0.09 * su + 0.02 * Math.sin(t * 0.8)); q.cy -= k * (0.02 - 0.012 * su); q.aa += k * 0.05 * su; q.ab -= k * 0.05 * su; q.ojo = Math.max(q.ojo, k * (0.5 + 0.2 * Math.sin(t * 0.9))); q.my += k * 0.12; q.mx *= 1 - k; q.gris = k * 0.42; };

/** El ataque con el cuerpo (embestida.js lo lleva por la arena): reúne la energía, se la traga, se agacha y sale con los brazos por delante. Aquí, solo la postura. */
const arranca = (t, q, m) => {
  const c = suave(t / 1.3), late = Math.sin(t * TAU * (1.5 + 1.1 * c)) * (t < 1.36 ? 1 : 0), va = suave((t - 1.5) / 0.12);
  q.hy -= pista(t, 0, 0, 0.14, 0.05, 0.4, 0.015, 1.2, 0.03, 1.44, 0.12, 1.54, 0) - 0.006 * late; q.hx += pista(t, 0, 0, 0.3, 0.03, 1.25, 0.06, 1.44, 0.1, 1.56, -0.08); q.sq += pista(t, 0, 0, 0.14, 0.09, 0.32, -0.03, 1.2, 0.03, 1.44, 0.16, 1.55, -0.12, 1.8, -0.05);
  q.to += pista(t, 0, 0, 0.2, 0.05, 0.8, -0.03, 1.44, -0.16, 1.58, 0.2, 2.3, 0.16) + 0.014 * late; q.ce += pista(t, 0, 0, 1.2, 0.04, 1.44, 0.1, 1.58, -0.12); q.as += 0.16 * va; q.aa += 0.03 * late + 0.1 * va; q.ab += 0.03 * late - 0.08 * va; q.abre += pista(t, 0.6, 0, 1.4, 0.2, 1.6, 0.7); q.ojo = Math.max(q.ojo, pista(t, 0.6, 0, 1.2, 0.3, 1.5, 0)); q.tiembla = pista(t, 0.3, 0, 1.42, 1.3, 1.52, 0);
  q.bola = pista(t, 0.05, 0, 0.3, 0.6, 0.7, 0.9, 1.2, 1, 1.5, m.ocho ? 0.5 : 0, 1.6, 0); q.crece = 0.05 * late + 0.2 * c - pista(t, 1.2, 0, 1.42, 0.7); q.cometa = 0; q.viento += 0.35 + 0.7 * c + 0.9 * va; q.fulgor += 0.3 + 0.6 * c + 0.9 * pista(t, 1.2, 0, 1.45, 1, 2.3, 0.6); m.cae(t, 0.14, 0.3);
  if (m.quien === "luz" && t > 1.5) { const n = Math.min(3, Math.floor((t - 1.5) / 0.2)); q.giro = [0.1, -0.16, 0.14, -0.1][n]; q.aa += [0.1, -0.3, 0.2, 0.25][n]; q.ab += [0.2, 0.1, -0.35, -0.2][n]; return ["a5", "a2", "a6", "a6"][n]; } // en cada sitio, otra postura
  if (m.quien === "nube" && t > 1.5) { const z = (t - 1.5) / 0.15, bota = Math.abs(Math.sin(z * Math.PI)), corre = suave((t - 1.74) / 0.1); q.hy += 0.06 * bota - 0.03; q.sq += 0.1 * (0.5 - bota); q.to += 0.1 + 0.09 * Math.sin(z * Math.PI); q.ce += 0.3 * suave((t - 1.5) / 0.3); q.aa += 0.35 * Math.sin(z * Math.PI); q.ab -= 0.35 * Math.sin(z * Math.PI); if (corre < 1) { for (let i = 0; i < 2; i++) m.cae(t, 1.55 + 0.11 * i, 0.9); } return t > 2.16 ? "a6" : Math.floor(z) % 2 ? "a5" : "a6"; } // rasca el suelo y galopa, con la cabeza baja
  if (m.quien === "hoja" && t > 1.56) { const sube = t < 1.82; q.to += sube ? -0.12 : 0.22; q.aa += sube ? -0.3 : 0.3 * Math.sin(t * 30); q.viento += 1; return sube ? "a2" : t < 2.12 ? "a5" : "a6"; }
  return m.ocho ? (t < 0.24 ? "a2" : t < 0.55 ? "a3" : t < 0.95 ? "a4" : t < 1.42 ? "a5" : t < 1.52 ? "a6" : "a7") : t < 0.24 ? "a2" : t < 0.6 ? "a3" : t < 1.46 ? "a4" : t < 1.58 ? "a5" : "a6";
};
/** Ha pegado: se queda plantado, tenso, mirando cómo cae el otro; salta de vuelta a su roca, aterriza y, si ha ganado, lo celebra. */
const planta = (t, q, m) => {
  const V = m.final ? VUELTA_EN : VUELTA_YA, a = V + 0.56, aire = suave((t - V) / 0.1) * (1 - suave((t - a + 0.08) / 0.1)); q.hy -= pista(t, 0, 0.03, 0.1, 0.07, V - 0.2, 0.05, V - 0.04, 0.12, V + 0.06, 0, a, 0, a + 0.08, 0.12, a + 0.32, 0.02, a + 0.5, 0); q.sq += pista(t, 0, -0.1, 0.07, 0.12, 0.25, 0.02, V - 0.12, 0.03, V - 0.03, 0.14, V + 0.08, -0.12, a - 0.05, -0.03, a + 0.05, 0.16, a + 0.25, -0.02, a + 0.4, 0);
  q.to += pista(t, 0, 0.26, 0.1, 0.34, 0.4, 0.2, V, 0.05, V + 0.2, -0.1, a, 0.08, a + 0.4, 0); q.ce += pista(t, 0, -0.12, 0.5, 0, V, 0); q.as += pista(t, 0, 0.3, 0.12, 0.2, 0.5, 0); q.aa += pista(t, 0, 0, 0.2, 0.3, 0.42, 0.38, V, 0); q.ab += pista(t, 0.1, 0, 0.35, -0.22, V, 0); q.hx += pista(t, 0, 0, 0.16, 0.03, V, 0); /* el brazo sigue de largo y el cuerpo se afloja */ q.aa += 0.3 * aire * Math.sin(t * 19) - 0.1 * aire; q.ab -= 0.25 * aire; q.abre += pista(t, 0, 0.9, 0.5, 0.4, V, 0.2); q.viento += pista(t, 0, 1.4, 0.5, 0.2) + aire; q.fulgor += pista(t, 0, 1.4, V, 0.4, a, 0.1); q.tiembla = pista(t, 0, 0.9, 0.3, 0); m.cae(t, a, 1.6);
  if (m.final && t > a + 0.42) { const s = t - a - 0.42; q.y = salto(s, 0.08, 0.4, (m.abajo ? 0.14 : 0.18) * clava((m.techo - 1.36) / 0.36, 0.25, 1)); q.aa -= 0.2 * Math.sin(s * 11); m.cae(t, a + 0.9, 0.6); return "triunfo"; }
  return t < V + 0.02 ? (m.ocho ? "a8" : "a6") : t < a ? (m.ocho ? "a2" : "a6") : t < a + 0.26 ? "a2" : "a1";
};
/** El ataque de ocho dibujos. `k`: cuándo entra cada uno del 2 al 8 y cuándo vuelve a la guardia. Se agacha, reúne, la sostiene, la hincha, SALTA, la lanza en el aire y cae en cuclillas. */
const vuela = (t, q, m, k) => {
  const [, k3, k4, k5, k6, k7, k8, fin] = k, lento = k5 - k4 > 0.3 ? 1 : 0, c = suave((t - k3) / (k6 - k3)), late = Math.sin(t * TAU * (1.5 + 1.1 * c)) * lento * (t < k6 ? 1 : 0), sube = k6 + 0.03, T = k8 + 0.05 - sube, H = m.abajo ? 0.27 : 0.33, tiro = k7 + 0.115;
  q.y = salto(t, sube, T, H); q.x = pista(t, k5, 0, k6 - 0.04, 0.05, k7 + 0.06, -0.13, k8 + 0.05, -0.16, ...(fin < 5 ? [k8 + 0.35, -0.16, fin + 0.1, 0] : [9, -0.16]));
  q.sq += pista(t, 0, 0, 0.1, 0.1, k3 + 0.08, 0.05, k4 + 0.1, -0.03, k5, 0, k6 - 0.1, 0.07, k6 - 0.02, 0.15, k6 + 0.07, -0.13, k7 + 0.05, -0.02, k7 + 0.12, -0.07, k8 + 0.03, -0.03, k8 + 0.09, 0.17, k8 + 0.3, 0.05, k8 + 0.55, 0);
  q.hy -= pista(t, 0, 0, 0.12, 0.05, k4, 0.02, k5, 0.01, k6 - 0.05, 0.06, k6 + 0.05, 0, k8, 0, k8 + 0.12, 0.05, k8 + 0.45, 0.01, k8 + 0.7, 0) - 0.006 * late; q.hx += pista(t, 0, 0, k4, 0.02, k6 - 0.06, 0.05, k6 + 0.06, 0);
  q.to += pista(t, 0, 0, 0.14, 0.07, k4, 0.02, k5, -0.02, k6 - 0.04, -0.1, k6 + 0.08, 0.05, k7 + 0.03, -0.12, tiro, 0.15, k8, 0.1, k8 + 0.12, 0.15, k8 + 0.6, 0) + 0.014 * late; q.ce += pista(t, k5, 0, k6 - 0.05, 0.08, k7 + 0.02, 0.08, tiro, -0.08, k8 + 0.1, 0.1, k8 + 0.5, 0);
  q.giro = m.abajo ? pista(t, k6 + 0.04, 0, k7 + 0.02, 0.2, tiro, 0.44, k8 - 0.02, 0.24, k8 + 0.06, 0) : pista(t, k6 + 0.04, 0, k7, -0.1, tiro, 0.06, k8 + 0.05, 0);
  q.aa += 0.03 * late + pista(t, k7, 0, k7 + 0.04, -0.12, tiro, 0.12, k8, 0.06, k8 + 0.12, 0.12, k8 + 0.5, 0); q.as += pista(t, k7 + 0.05, 0, tiro, 0.14, k8, 0.02); q.ab += pista(t, k6, 0, k7 + 0.04, 0.2, tiro, -0.18, k8 + 0.1, 0.12, k8 + 0.5, 0);
  q.abre += pista(t, k4, 0, k6, 0.25, tiro, 0.7, k8 + 0.4, 0.1); q.ojo = Math.max(q.ojo, pista(t, k3, 0, k4, 0.2, k6 - 0.03, 0.32, k6 + 0.05, 0)); q.tiembla = lento * pista(t, k3, 0, k6 - 0.1, 1.1, k6, 0);
  q.bola = t < k7 + 0.05 ? pista(t, 0.05, 0, k3, 0.55, k4, 0.8, k6, 1) : 0; q.crece = 0.05 * late + 0.1 * c + pista(t, k5, 0, k6, 0.1); q.cometa = t < tiro ? 1 : 0;
  q.viento += pista(t, 0, 0, k5, 0.5, k6, 0.9, k6 + 0.1, 1.5, k8, 1.2, k8 + 0.5, 0); q.fulgor += 0.5 * q.bola + 0.6 * c * (t < k7 ? 1 : 0) + 1.1 * golpe(t, tiro, 0.3) + (fin < 5 ? pista(t, k8 + 0.2, 0, k8 + 0.6, 0.75, 3, 0.75, 3.8, 0) : 0.5);
  m.dispara(t, tiro); if (t >= sube && t - m.dt < sube) m.polvo(8, 1.2); m.cae(t, k8 + 0.05, 1.5); m.cae(t, 0.1, 0.2);
  return t < k3 ? "a2" : t < k4 ? "a3" : t < k5 ? "a4" : t < k6 ? "a5" : t < k7 ? "a6" : t < k8 ? "a7" : t < fin ? "a8" : "a1";
};

/** Los guiones. Cada uno recibe el tiempo desde que empezó, los canales `q` (ya con la respiración puesta) y `m`, el motor; escribe la postura y devuelve qué dibujo toca.
 *  Ángulos positivos: hacia el rival. Brazo de delante: negativo sube. Medidas en cuerpos. */
/** El tiempo de su guion cuando lo lleva por los aires Ataque.jsx: `cae`, el segundo del guion en que toca el suelo. */
const enAire = (t, cae) => { const v = t - AGUANTA; return v < 0 ? 0 : v < VUELO ? (v / VUELO) * cae : cae + v - VUELO; };
const PARADA = 0.08; // s que se congela el golpe
const GUIONES = {
  /** Entra de un salto desde su esquina (la hoja de estilos lo trae deslizando). */
  llega(t, q, m) { q.y = 0.34 * (t < 0.46 ? 1 - (t / 0.46) ** 2 : 0); q.sq += pista(t, 0, -0.07, 0.44, -0.05, 0.47, 0.17, 0.6, 0.1, 0.8, 0); q.to += pista(t, 0, 0.16, 0.45, 0.2, 0.7, 0); q.aa += pista(t, 0, -0.5, 0.45, -0.35, 0.75, 0); q.ab += pista(t, 0, 0.5, 0.45, 0.35, 0.75, 0); m.cae(t, 0.46); return "a1"; },
  normal(t, q, m) {
    if (m.pose === "salto") { q.sq += pista(t, 0, 0.13, 0.1, 0.13, 0.13, -0.11, 0.4, -0.02, 0.47, 0.14, 0.62, 0); q.y = salto(t, 0.11, 0.38, 0.2); q.aa += pista(t, 0, 0.35, 0.14, -0.22, 0.4, -0.16, 0.55, 0); q.ab -= pista(t, 0, 0.3, 0.14, -0.22, 0.4, -0.16, 0.55, 0); q.ce -= pista(t, 0.1, 0, 0.25, 0.1, 0.55, 0); q.abre += 0.3; m.cae(t, 0.49); }
    else if (m.pose === "piensa") { q.x = pista(t, 0, 0, 0.12, 0.13, 0.7, 0.13, 1, 0); q.to += pista(t, 0, -0.26, 0.16, -0.16, 0.4, 0.05, 0.7, 0); q.ojo = Math.max(q.ojo, pista(t, 0, 1, 0.22, 1, 0.34, 0)); q.tinte += pista(t, 0, 1, 0.5, 0); q.derrapa = t < 0.3 ? 1 : 0; q.ce += t > 0.5 ? 0.1 * Math.sin((t - 0.5) * 7) * Math.exp(-(t - 0.5) * 1.6) : 0.12; q.mx += t > 0.5 ? 0.14 * Math.sin((t - 0.5) * 7) : 0; q.aa -= pista(t, 0.4, 0, 0.7, 0.35, 1.3, 0.2); }
    else if (m.pose === "lanza") { if (t < 0.25 && (m.trae === "a6" || m.trae === "a8")) return m.trae; const f = Math.sin(t * TAU * 1.35); q.hy -= 0.012 + 0.01 * f; q.aa += 0.09 * Math.sin(t * TAU * 1.35 - 0.9); q.to += 0.03 + 0.015 * f; q.fulgor += 0.1; }
    return "a1";
  },
  /** Mira cómo tira el otro: se echa adelante, curiosea y golpea el suelo con el pie. */
  espera(t, q) { q.to += 0.035 + 0.025 * Math.sin(t * 0.8); q.ce += 0.06 * Math.sin(t * 1.3); q.cx -= 0.012; q.mx -= 0.08; const c = t % 3.6; if (c > 1.7) q.punta = Math.max(0, Math.sin((c - 1.7) * TAU * 2.1)) * (c < 3.1 ? 1 : 0); return "a1"; },
  /** Sostiene el dado entre las manos y se balancea. Al tocarlo, se encoge, salta y lo arroja con todo el cuerpo: aquí no hay bola de energía, lo que vuela es el dado (manos.js). */
  tira(t, q, m) {
    if (m.tl == null) { q.bola = q.cometa = 0; const f = t * TAU * 1.1; q.hy -= 0.012 + 0.012 * Math.sin(f * 2); q.hx += 0.02 * Math.sin(f); q.to -= 0.02 + 0.025 * Math.sin(f); q.aa += 0.1 * Math.sin(f * 2 - 0.7); q.ab += 0.1 * Math.sin(f * 2 - 1); q.ce += 0.04 * Math.sin(f - 0.5); q.mx -= 0.1; q.viento += 0.15; return m.ocho ? "a4" : "a3"; } // el dado (montana.js) flota entre sus manos
    if (m.ocho) { const p = vuela(m.t - m.tl, q, m, [0, 0.04, 0.15, 0.34, 0.5, 0.68, 1.55, 2.1]); q.bola = q.cometa = 0; return p === "a2" || p === "a3" ? "a4" : p; }
    const s = m.t - m.tl; // se agacha y reúne · crece · se la echa atrás · la empuja · sale · acompaña y vuelve a la guardia
    q.hy -= pista(s, 0, 0, 0.14, 0.04, 0.3, 0.012, 0.5, 0.03, 0.62, -0.015, 0.8, 0.02, 1.2, 0); q.hx += pista(s, 0, 0, 0.16, 0.03, 0.5, 0.055, 0.64, -0.08, 0.9, -0.05, 1.35, 0); q.sq += pista(s, 0, 0, 0.14, 0.08, 0.3, -0.03, 0.5, 0.05, 0.62, -0.09, 0.76, 0.05, 1, 0); q.to += pista(s, 0, 0, 0.16, 0.05, 0.5, -0.1, 0.64, 0.17, 0.95, 0.08, 1.35, 0); q.ce += pista(s, 0, 0, 0.5, 0.07, 0.66, -0.09, 1, 0);
    q.aa += pista(s, 0.5, 0, 0.6, 0.14, 0.68, -0.12, 0.85, 0.08, 1.2, 0); q.as += pista(s, 0.56, 0, 0.67, 0.16, 0.95, 0.02, 1.2, 0); q.ab += pista(s, 0, 0, 0.55, -0.12, 0.68, 0.2, 1.1, 0); q.y = salto(s, 0.6, 0.2, 0.05); q.abre += pista(s, 0.5, 0, 0.62, 0.45, 1, 0); q.ojo = Math.max(q.ojo, pista(s, 0, 0, 0.15, 0.3, 0.5, 0.2, 0.62, 0));
    q.bola = pista(s, 0.04, 0, 0.2, 0.6, 0.45, 0.9, 0.62, 1); if (s > 0.66) q.bola = 0; q.crece = 0.06 * Math.sin(s * 30) + pista(s, 0.3, 0, 0.6, 0.1); q.fulgor += q.bola * 0.5 + 0.9 * golpe(s, 0.64, 0.3) + pista(s, 1, 0, 1.4, 0.75, 2.7, 0.75, 3.5, 0); q.viento += 0.4 * q.bola + 0.9 * golpe(s, 0.64, 0.35); q.bola = 0; m.dispara(s, 0.66); m.cae(s, 0.8, 0.5);
    return s < 0.38 ? "a3" : s < 0.57 ? "a4" : s < 0.67 ? "a5" : s < 1.8 ? "a6" : "a1";
  },
  /** El choque: carga la bola, la sostiene mientras late y crece, y la suelta justo antes del golpe (CHOQUE, en Ataque.jsx, 2,3 s). */
  ataca(t, q, m) {
    if (m.embiste) return arranca(t, q, m);
    if (m.ocho) return vuela(t, q, m, [0, 0.24, 0.6, 1.05, 1.6, 1.78, 2.08, 9]);
    const c = suave(t / 1.9), late = Math.sin(t * TAU * (1.5 + 1.1 * c)), al = suave((t - 0.6) / 0.25) * (t < 1.92 ? 1 : 0);
    q.hy -= pista(t, 0, 0, 0.18, 0.045, 0.4, 0.01, 0.75, 0.02, 1.86, 0.045, 1.98, -0.02, 2.3, 0.02) + 0.006 * al * late; q.hx += pista(t, 0, 0, 0.2, 0.03, 0.8, 0.035, 1.86, 0.075, 2, -0.09, 2.3, -0.06); q.to += pista(t, 0, 0, 0.2, 0.05, 0.8, -0.04, 1.86, -0.13, 2, 0.18, 2.3, 0.12) + 0.014 * al * late; q.ce += pista(t, 0, 0, 0.8, 0.02, 1.86, 0.08, 2.02, -0.1);
    q.sq += pista(t, 0, 0, 0.16, 0.08, 0.34, -0.03, 0.7, 0, 1.86, 0.05, 1.97, -0.09, 2.15, 0.03); q.aa += 0.03 * al * late + pista(t, 1.86, 0, 1.94, 0.14, 2.03, -0.12, 2.25, 0); q.as += pista(t, 1.9, 0, 2.02, 0.17, 2.3, 0.05); q.ab += 0.03 * al * late; q.tiembla = pista(t, 0.3, 0, 1.8, 1.15, 1.98, 0.3); q.ojo = Math.max(q.ojo, pista(t, 0.6, 0, 0.9, 0.22, 1.85, 0.34, 1.98, 0)); q.abre += pista(t, 0.6, 0, 1.8, 0.3, 2, 0.6);
    q.bola = pista(t, 0.05, 0, 0.3, 0.6, 0.7, 0.9, 1.8, 1); if (t > 1.92) q.bola = 0; q.crece = 0.05 * late * (0.5 + 0.5 * c) + 0.24 * c; q.viento += 0.35 + 0.9 * c; q.fulgor += 0.3 + 0.7 * c + 0.18 * late * al; m.dispara(t, 1.92); m.cae(t, 0.2, 0.3); return t < 0.28 ? "a2" : t < 0.68 ? "a3" : t < 1.9 ? "a4" : t < 2.01 ? "a5" : "a6";
  },
  /** Le toca aguantar: ve venir el golpe, se agazapa, cruza las patas delante del pecho y aprieta los ojos justo antes de que llegue. */
  cubre(t, q, m) {
    if (m.temen) { const ya = pista(t, 2.05, 0, 2.28, 1); q.x += 0.07 * ya; q.sq += 0.09 * ya; q.ojo = Math.max(q.ojo, pista(t, 2.1, 0, 2.2, 1)); q.ce -= 0.1 * ya; } // lo tiene encima
    const e = m.mono ? 0.15 : m.ocho ? 0.45 : 1 /* su dibujo ya está agachado */, c = e * suave((t - 0.25) / 0.5), v = e * suave((t - 1.75) / 0.4), late = Math.sin(t * TAU * 1.4); q.hy -= 0.055 * c + 0.035 * v + 0.006 * late * c; q.hx += 0.05 * c + 0.05 * v; q.to -= 0.07 * c + 0.07 * v; q.ce += 0.06 * c + 0.09 * v; q.sq += e * pista(t, 0.2, 0, 0.42, 0.09, 0.7, 0.03, 1.8, 0.04, 2.15, 0.1); q.x = pista(t, 0.25, 0, 0.55, 0.05, 1.8, 0.05, 2.1, 0.08) - (m.mono ? (0.24 * c) / e : 0);
    q.aa += 0.05 * late * c; q.ojo = Math.max(q.ojo, 0.22 * c + 0.12 * v); q.abre -= 0.3 * c; q.tiembla = 0.5 * c + 1.1 * v; q.fulgor += 0.35 * c + 0.5 * v; q.viento += 0.2 * c + 0.8 * v; q.mx -= 0.12; q.bola = 0; m.cae(t, 0.42, 0.4); return t < 0.3 ? "a1" : m.ocho ? "cubre" : t < 1.45 || !m.listos.golpe ? "a1" : "golpe"; // quien no tiene dibujo de cubrirse se queda en guardia y se protege al verlo venir
  },
  /** El golpe da en su escudo: sigue agazapado, el choque lo empuja hacia atrás, aguanta y solo entonces se levanta. */
  encaja(t, q, m) {
    const v = 1 - suave((t - 0.75) / 0.45), e = (m.mono ? 0.15 : m.ocho ? 0.45 : 1) * v; q.hy -= 0.09 * e; q.hx += 0.1 * e; q.to -= 0.14 * e; q.ce += 0.15 * e; q.sq += 0.06 * e + pista(t, 0, 0.12, 0.09, 0.14, 0.24, -0.02, 0.4, 0); q.x = pista(t, 0, 0.08, 0.08, 0.15, 0.45, 0.12, 0.8, 0.08, 1.25, 0) - (m.mono ? 0.24 * v : 0); q.tiembla = 1.6 * Math.max(0, 1 - t / 0.55) + 0.4 * v; q.ojo = Math.max(q.ojo, pista(t, 0, 0.3, 0.5, 0.22, 0.9, 0)); q.abre -= 0.3 * v; q.fulgor += 0.8 * v; q.viento += pista(t, 0, 1.3, 0.5, 0); q.bola = 0;
    return t < 1 ? (m.ocho ? "cubre" : m.listos.golpe ? "golpe" : "a3") : "a1";
  },
  /** Su golpe llega: último empujón, y luego se yergue orgulloso. */
  remata(t, q, m) {
    if (m.embiste) return planta(t, q, m);
    if (m.ocho) { q.x = pista(t, 0, -0.16, 0.5, -0.16, 0.95, 0); q.hy -= pista(t, 0, 0.05, 0.12, 0.06, 0.5, 0.02, 0.9, 0); q.sq += pista(t, 0, 0.09, 0.22, 0.02, 0.5, 0); q.to += pista(t, 0, 0.16, 0.12, 0.2, 0.5, 0.1, 0.95, -0.05); q.ce += pista(t, 0, -0.06, 0.5, -0.05, 0.9, 0.05); q.as += pista(t, 0, 0.1, 0.12, 0.18, 0.5, 0.05, 0.8, 0); q.aa += pista(t, 0, 0.1, 0.4, -0.06, 0.8, 0); q.abre += pista(t, 0, 0.6, 0.5, 0.4, 0.9, 0.1); q.viento += pista(t, 0, 1.2, 0.8, 0); q.fulgor += pista(t, 0, 1.4, 1, 0.1); q.tiembla = pista(t, 0, 0.7, 0.3, 0); q.y = salto(t, 1, 0.34, 0.08) + salto(t, 1.36, 0.24, 0.03); q.sq += pista(t, 0.88, 0, 0.98, 0.1, 1.06, -0.07, 1.34, 0.11, 1.5, 0); m.cae(t, 1.34, 0.5); return t < 0.72 ? "a8" : "a1"; } // un botecito de orgullo
    q.hx += pista(t, 0, -0.1, 0.1, -0.14, 0.45, -0.11, 0.85, 0.01); q.to += pista(t, 0, 0.25, 0.08, 0.36, 0.45, 0.26, 0.9, -0.06); q.ce += pista(t, 0, -0.1, 0.45, -0.1, 0.9, 0.05); q.as += pista(t, 0, 0.15, 0.1, 0.28, 0.4, 0.12, 0.8, 0); q.aa += pista(t, 0, -0.1, 0.5, -0.05, 0.9, 0); q.sq += pista(t, 0, -0.03, 0.1, -0.07, 0.4, 0); q.abre += pista(t, 0, 0.8, 0.5, 0.5, 0.9, 0.1); q.viento += pista(t, 0, 1.2, 0.8, 0); q.fulgor += pista(t, 0, 1.4, 1, 0.1); q.tiembla = pista(t, 0, 0.7, 0.35, 0);
    q.tl += t > 0.8 ? 0.015 : 0; if (t > 1) q.hy += 0.012 * Math.abs(Math.sin((t - 1) * TAU * 1.2)); if (t < 0.02) m.polvo(3); return t < 0.75 ? "a6" : "a1";
  },
  /** Con los dibujos del vuelo, la postura ya va en ellos: el esqueleto solo la remata. `k`: cuándo entran el 2, el 3, el 4 y el 5, y cuándo acaba. */
  vuelo(t, q, m, k, fin) {
    if (!m.listos.v3) return m.listos.golpe && t < k[4] ? "golpe" : fin; const n = t < k[0] ? 1 : t < k[1] ? 2 : t < k[2] ? 3 : t < k[3] ? 4 : t < k[4] ? 5 : 0; if (!n) return fin; if (!m.listos[`v${n}`]) return m.listos.golpe ? "golpe" : fin;
    const e = n < 4 ? 0.3 : 0.7; q.to *= e; q.ce *= e; q.aa *= 0.5; q.ab *= 0.5; if (n === 2 || n === 3) { q.aa += 0.16 * Math.sin(t * 34); q.ab += 0.16 * Math.sin(t * 31 + 1); } return `v${n}`;
  },
  /** Recibe: destello, sale por los aires, derrapa, se rehace y vuelve a su sitio. */
  herido(t0, q, m) {
    const t = m.volado ? enAire(t0, 0.34) : Math.max(0, t0 - PARADA); q.sq += pista(t0, 0, 0.13, PARADA, 0.15, PARADA + 0.06, 0); // se queda clavado un instante, aplastado, y entonces sale despedido
    const X = Math.max(0, m.hueco); q.x = t < 0.34 ? X * 0.72 * (t / 0.34) ** 0.8 : pista(t, 0.34, X * 0.72, 0.72, X, 1.05, X, 1.6, 0); q.y = salto(t, 0, 0.34, m.listos.v3 && !m.mono ? 0.21 : 0.14); if (m.volado) q.x = q.y = 0; q.flash = 0.5 * (t < 0.09 ? 1 : golpe(t, 0.09, 0.12)); q.derrapa = t < 0.75 ? 1 : 0; q.tinte += pista(t, 0, 1, 0.2, 1, 1.1, 0);
    q.to += pista(t, 0, -0.42, 0.2, -0.36, 0.36, 0.05, 0.5, 0.2, 0.8, 0.13, 1.15, 0.1, 1.5, 0); q.ce += pista(t, 0, 0.4, 0.14, 0.3, 0.35, -0.16, 0.55, 0.16, 0.9, 0.05); q.sq += pista(t, 0, 0.06, 0.08, -0.08, 0.32, -0.02, 0.36, 0.17, 0.5, 0.06, 0.8, 0); q.aa += pista(t, 0, -0.6, 0.25, -0.5, 0.45, 0.1, 0.8, 0); q.ab += pista(t, 0, 0.6, 0.25, 0.5, 0.45, 0, 0.8, 0); q.hy -= pista(t, 0.34, 0, 0.42, 0.045, 0.9, 0.02, 1.2, 0);
    q.ojo = Math.max(q.ojo, pista(t, 0, 1, 0.62, 1, 0.74, 0.3, 1.2, 0)); if (t > 0.78 && t < 1.12) { q.cx += 0.02 * Math.sin((t - 0.78) * TAU * 5.5); q.ojo = 1; } q.sq += pista(t, 1.35, 0, 1.5, 0.06, 1.72, -0.01, 1.9, 0.045, 2.1, 0); q.viento += pista(t, 0, 1.6, 0.5, 0); q.gris = pista(t, 0, 0, 0.3, 0.2, 1.4, 0); m.cae(t, 0.34, 1); if (t > 0.36 && t < 0.66) m.reguero(); return t > (m.volado && !m.listos.v3 ? 0.65 : 2.1) ? "a1" : GUIONES.vuelo(t, q, m, m.mono ? [0.035, 0.14, 0.4, 0.74, 1.8] /* se queda un rato mareado */ : [0.035, 0.17, 0.34, 0.56, 0.92], m.listos.golpe ? "golpe" : "triste");
  },
  /** El rayo lo recorre: parpadea en blanco y tiembla entero antes de rehacerse. */
  electro(t, q, m) { const r = GUIONES.herido(t, q, m), v = 1 - suave((t - 0.3) / 0.5); q.x *= 0.45; if (t < 0.36) q.flash = t % 0.11 < 0.05 ? 1 : 0.08; q.tiembla = 3.4 * v; q.aa += 0.2 * v * Math.sin(t * 71); q.ab -= 0.2 * v * Math.sin(t * 63); return t < 0.52 && m.listos.v1 ? "v1" : t < 2.1 ? r : "a1"; },
  /** El vendaval: aguanta, se lo lleva en círculos cada vez más deprisa, lo suelta y cae mareado. */
  soplado(t, q, m) {
    const s = clava((t - 0.28) / 1.22), giro = TAU * (0.6 * s + 2.1 * s * s), fuera = suave(s * 4) * (1 - suave((t - 1.42) / 0.16)); const alto = m.abajo ? 0.15 : 0.28 * clava((m.techo - 1.36) / 0.36, 0.12, 1); /* sin que la cabeza se salga por arriba */ q.y = t < 1.4 ? alto * suave((t - 0.26) / 0.5) + 0.02 * Math.sin(giro * 2) * fuera : alto * (1 - clava((t - 1.4) / 0.17) ** 2);
    q.x = 0.21 * Math.sin(giro) * fuera; q.giro = 0.42 * Math.sin(giro + 0.9) * fuera; q.to += pista(t, 0, 0, 0.18, 0.16, 0.34, -0.2, 1.4, -0.12, 1.6, 0.1, 2, 0); q.sq += pista(t, 0.08, 0, 0.22, 0.1, 0.34, -0.09, 1.54, -0.05, 1.58, 0.165, 1.7, 0.165, 1.9, 0.02, 2.1, 0); q.ce += 0.16 * Math.sin(giro - 1) * fuera + (t > 1.62 ? 0.2 * Math.sin((t - 1.62) * 9) * Math.exp(-(t - 1.62) * 1.2) : 0); if (t > 1.6) { const v = 0.16 * Math.sin((t - 1.6) * 9 - 0.6) * Math.exp(-(t - 1.6) * 1.1); q.to += v; q.hx += 0.05 * Math.sin((t - 1.6) * 9); }
    q.aa += -0.35 * fuera + 0.12 * Math.sin(t * 23) * fuera; q.ab += 0.4 * fuera + 0.12 * Math.sin(t * 19) * fuera; q.viento += 2.1 * fuera; q.ojo = Math.max(q.ojo, t > 0.2 && t < 2.2 ? 1 : 0); m.cae(t, 1.57, 2.2); if (t < 0.24 || t > 2.2) return "a1"; if (!m.listos.v3 || t > 1.98) return m.listos.golpe ? "golpe" : "triste"; if (t > 1.52) return m.listos.v5 ? (t < 1.74 ? "v4" : "v5") : "golpe"; q.to *= 0.4; return Math.sin(giro + 0.6) > 0 ? "v2" : "v3"; // en el remolino, cada media vuelta, otra postura
  },
  /** Renace: un solo salto, enorme, suspendido en las alas del fénix, y cae plantado. */
  renace(t, q, m) {
    const h = 0.36 * clava((m.techo - 1.36) / 0.36, 0.25, 1); q.y = t < 0.86 ? h * suave((t - 0.1) / 0.42) : h * (1 - clava((t - 0.86) / 0.24) ** 2); q.sq += pista(t, 0, 0.13, 0.1, 0.15, 0.2, -0.12, 0.5, -0.01, 1.05, -0.05, 1.12, 0.165, 1.24, 0.12, 1.5, 0); q.to += pista(t, 0, 0.1, 0.25, -0.08, 0.95, -0.03, 1.12, 0.08, 1.5, 0);
    q.aa += -0.2 * suave(t * 4) + 0.08 * Math.sin(t * 9); q.ab += 0.2 * suave(t * 4); q.abre += 0.45; q.fulgor += pista(t, 0, 0.4, 0.4, 1.3, 1.3, 1, 2, 0.2); q.viento += pista(t, 0, 0.4, 0.3, 1.6, 1.5, 0.8, 1.9, 0); m.cae(t, 1.1, 2); return t < 1.16 ? "triunfo" : m.brazos ? "a8" : "a1";
  },
  /** Última vida: el golpe lo empuja hacia atrás con estela y polvo, rebota en la roca y ahí se queda, sentado y vencido. */
  ko(t0, q, m) {
    const t = m.volado ? enAire(t0, 0.4) : Math.max(0, t0 - PARADA * 1.4); q.sq += pista(t0, 0, 0.14, PARADA * 1.4, 0.16, PARADA * 1.4 + 0.06, 0);
    const X = Math.min(m.hueco, 0.2), X1 = Math.max(X * 0.8, 0.03); q.x = t < 0.4 ? X1 * (t / 0.4) ** 0.8 : pista(t, 0.4, X1, 0.85, X); m.xCaido = q.x; q.y = salto(t, 0, 0.4, 0.17) + salto(t, 0.4, 0.2, 0.04); if (m.volado) m.xCaido = q.x = q.y = 0; q.flash = t < 0.11 ? 1 : golpe(t, 0.11, 0.16); q.tinte += pista(t, 0, 1, 0.4, 1, 1.5, 0); q.derrapa = t < 0.9 ? 1 : 0; q.viento += pista(t, 0, 1.6, 0.6, 0);
    if (!m.volado) q.giro = pista(t, 0, 0, 0.2, -0.2, 0.4, -0.12, 0.55, 0); q.to += pista(t, 0, -0.35, 0.3, -0.24, 0.42, 0.1, 0.62, -0.1, 0.9, 0); q.ce += pista(t, 0, 0.38, 0.3, 0.2, 0.42, -0.15, 0.62, 0.14, 0.9, 0); q.sq += pista(t, 0, 0.05, 0.08, -0.08, 0.36, -0.03, 0.42, 0.16, 0.6, 0.02, 0.9, 0); q.aa += pista(t, 0, -0.6, 0.35, -0.5, 0.5, 0.15, 0.9, 0); q.ab += pista(t, 0, 0.6, 0.35, 0.4, 0.5, -0.1, 0.9, 0);
    vencido(q, t, suave((t - 0.55) / 0.5), m.hunde); m.cae(t, 0.4, 1.5); m.cae(t, 0.6, 0.7); if ((t > 0.03 && t < 0.2) || (t > 0.41 && t < 0.8)) m.reguero(); return GUIONES.vuelo(t, q, m, [0.04, 0.2, 0.4, 0.58, 0.58], "triste");
  },
  /** Ha perdido: sigue hundido donde cayó, y respira cansado. */
  pierde(t, q, m) { q.x = m.caido ? m.xCaido : Math.min(0, m.hueco) * suave(t / 0.6); vencido(q, t + 3, m.caido ? 1 : suave(t / 0.6), m.hunde); return "triste"; },
  /** Ha ganado: salta de verdad, aterriza y no para quieto. Con «rie», se ríe del otro. */
  gana(t, q, m) {
    q.fulgor += 0.25;
    if (m.pose === "rie" && m.rie) { const r = Math.sin(t * TAU * 3.4), v = 0.65 + 0.35 * Math.sin(t * 2.4); q.hy += 0.011 * r * v; q.to -= 0.07 - 0.02 * r * v; q.ce -= 0.05 + 0.035 * Math.sin(t * TAU * 3.4 - 0.9) * v; q.abre += 0.25 + 0.3 * r * v; q.aa += 0.1 * Math.sin(t * TAU * 1.7); q.as += 0.06 * Math.max(0, Math.sin(t * TAU * 1.7)); q.ab += 0.05 * r; q.ojo = Math.max(q.ojo, 0.35); return "rie"; }
    const g = m.brazos ? "a8" : m.enAire ? "a1" : "triunfo", S = [[0.16, 0.62, 0.36], [0.92, 0.46, 0.17], [1.5, 0.42, 0.13]], n = t < 2.05 ? 0 : Math.floor((t - 2.05) / 1.25) + 1, T = n ? [2.05 + (n - 1) * 1.25 + 0.7, 0.4, 0.1] : null; let aire = false;
    const cabe = clava((m.techo - 1.36) / 0.36, 0.25, 1); for (const [a, d, h0] of T ? [...S, T] : S) { const h = h0 * cabe; q.y += salto(t, a, d, h); if (t > a + 0.01 && t < a + d - 0.03) aire = true; const e = h / 0.36; q.sq += pista(t, a - 0.15, 0, a - 0.05, 0.06 + 0.07 * e, a + 0.02, -0.05 - 0.08 * e, a + d * 0.5, 0.0, a + d - 0.02, -0.04 * e, a + d + 0.03, 0.05 + 0.08 * e, a + d + 0.2, 0); q.to += pista(t, a - 0.12, 0, a - 0.03, 0.08, a + 0.08, -0.05, a + d, 0); m.cae(t, a + d, 0.4 + e); }
    const o = Math.sin(t * TAU * 1.8); q.aa += -0.12 + 0.17 * o; q.ab -= -0.12 + 0.17 * Math.sin(t * TAU * 1.8 - 0.5); q.ce += 0.05 * Math.sin(t * TAU * 0.9); q.abre += 0.2 + 0.2 * Math.max(0, o); if (!aire) q.hx += 0.018 * Math.sin(t * TAU * 0.9); return aire || g === "triunfo" ? "triunfo" : g;
  },
};
const APENDICES = [["oi", OREJA_I, 2.6, 0.2, 1], ["od", OREJA_D, 2.45, 0.2, 1], ["cola", COLA, 1.7, 0.24, 1.25], ["ala", ALA, 2.1, 0.22, 1.1], ["pelo", PELO, 3.6, 0.22, 1]];

/** Monta un rival en `canvas`. `lado` 0 fuego (mira a la derecha), 1 hielo. Devuelve null si no hay WebGL2. */
export function crearCuerpo(canvas, { color, lado, azar = Math.random }) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" }); if (!gl) return null;
  const quien = QUIEN[color], AURA = [[1, 0.5, 0.17], [0.32, 0.68, 1]], sombras = [], programa = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); sombras.push(o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error("cuerpo:", gl.getProgramInfoLog(p), sombras.map((o) => gl.getShaderInfoLog(o)).join()); return null; } const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const { name } = gl.getActiveUniform(p, i); u[name.replace("[0]", "")] = gl.getUniformLocation(p, name); } return { p, u }; };
  const P = programa(VERT, FRAG), S = P && programa(VERT2, FRAG2), E = S && programa(VERT2, FRAG3), K = E && programa(VERT4, FRAG4); if (!K) return null;
  const cuadro = gl.createVertexArray(), bCuadro = gl.createBuffer(); gl.bindVertexArray(cuadro); gl.bindBuffer(gl.ARRAY_BUFFER, bCuadro); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
  const listos = {}; let muerto = false;
  const subir = (f) => {
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), t = gl.createTexture(), nt = gl.createTexture();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, f.vert, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f.ind, gl.STATIC_DRAW);
    [[2, gl.FLOAT, 0], [2, gl.FLOAT, 8], [4, gl.UNSIGNED_BYTE, 16], [4, gl.UNSIGNED_BYTE, 20], [4, gl.UNSIGNED_BYTE, 24]].forEach(([n, k, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, k, k !== gl.FLOAT, 28, o); }); gl.bindVertexArray(null);
    const cl = [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]];
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const l = f.pintado(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l); vacia(l); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [...cl, [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindTexture(gl.TEXTURE_2D, nt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, G, G, 0, gl.RGBA, gl.UNSIGNED_BYTE, f.nor); for (const [a, b] of [...cl, [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    return { ...f, vao, vb, ib, t, nt, soltar() { gl.deleteVertexArray(vao); gl.deleteBuffer(vb); gl.deleteBuffer(ib); gl.deleteTexture(t); gl.deleteTexture(nt); } };
  };
  // Los dibujos, de uno en uno y empezando por los que se ven primero
  const cola = POSES.map((p) => `${quien}-${p}`).filter((n) => DIBUJOS[n]); cola.forEach((n) => { cargar(n).catch(() => {}); });
  const fotos = [];
  const deLuz = (cual, pon) => bola(quien, cual).then((c) => { if (muerto || gl.isContextLost()) return; fotos[cual ? 1 : 0] = c; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); pon(t); }).catch(() => {});
  let tb = null, tk = null; deLuz(undefined, (t) => { tb = t; }); if (OCHO(quien)) deLuz(9, (t) => { tk = t; });
  pasosDe(quien).then((p) => { if (!muerto) puente = p; });
  const moviles = new Map(), movil = (f, clave, datos) => { // el desplazamiento de cada punto, en la tarjeta; se sube la primera vez que hace falta
    let b = moviles.get(clave); gl.bindVertexArray(f.vao); if (!b) { moviles.set(clave, (b = gl.createBuffer())); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW); } else gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 2, gl.SHORT, false, 0, 0); gl.bindVertexArray(null); };
  const listo = (async () => { for (const n of cola) { try { const f = await preparar(n); if (muerto || gl.isContextLost()) return; listos[n.split("-")[1]] = subir(f); } catch { /* se queda con el que haya */ } await new Promise((r) => setTimeout(r)); } })();

  const q = {}, val = { ...CERO }, vel = {}, ap = APENDICES.map(() => ({ an: 0, v: 0, px: null, py: 0, vx: 0, vy: 0 })), huesos = new Float32Array(H * 6), mat = Array.from({ length: H }, () => [1, 0, 0, 1, 0, 0]), motas = [];
  const pie = [0, 1].map(() => ({ en: 0, desde: 0, t: 1, off: 0, alza: 0 }));
  let puente = null, cruza = null, act = null, sal = null, mez = 1, ritmo = 0.17, guion = "llega", reloj = azar() * 20, guiño = 1.4 + azar() * 2, mira = [0, 0], cambia = 1, U = 200, D = 1, pw = 1, ph = 1, mundo = 0, antes = null, veloz = 0, ruido = 0, tiro = null, ultima = null, orilla = 0, cajaAntes = 0, surf = 0;
  const m = {
    t: 0, tl: null, pose: "lanza", quien, ocho: OCHO(quien), mono: quien === "mono", abajo: !!lado, borde: 1, ancho: 9, techo: 9, get hueco() { return clava(m.borde - orilla - (listos.triste?.tras ?? 0.5) * 1.07 - 0.07, -0.3, 0.34); }, caido: false, xCaido: 0, hunde: quien === "luz" || OCHO(quien) ? 0.08 : 1, rie: !!DIBUJOS[`${quien}-rie`], enAire: quien === "yumimi" || quien === "mono", brazos: quien === "yumimi", // celebra con los brazos abiertos de su dibujo nuevo
     listo, listos,
    /** Aterrizaje: polvo, una vez, al pasar por el instante `en`. */
    cae(t, en, f = 1) { if (t >= en && t - m.dt < en) m.polvo(Math.round(3 + 4 * f), f); },
    polvo(n, f = 1) { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; motas.push({ x: val.x + s * (0.1 + azar() * 0.12), y: 0.015, vx: s * (0.35 + azar() * 0.6) * f, vy: 0.12 + azar() * 0.25, r: 0.04 + azar() * 0.045, t: 0, d: 0.45 + azar() * 0.3 }); } },
    /** Suelta la bola hacia el rival, una vez, al pasar por `en`. */
    dispara(t, en) { if (guion === "tira") { if (t >= en) m.suelta = true; return; } if (t >= en && t - m.dt < en && ultima) { tiro = { t: 0, x: ultima[0], y: ultima[1], r: ultima[2], g: val.giro, mudo: guion === "ataca" && !!m.alSoltar?.({ x: ultima[0], y: ultima[1], r: ultima[2], foto: fotos[1] || fotos[0], cola: fotos[1] && COMETA[quien] }) }; m.polvo(4, 0.7); } }, // en el choque, el vuelo lo pinta Ataque.jsx, que llega hasta el rival
    reguero() { ruido += m.dt; if (ruido > 0.035) { ruido = 0; motas.push({ x: val.x - 0.05 + azar() * 0.12, y: 0.015, vx: -0.3 - azar() * 0.4, vy: 0.15 + azar() * 0.25, r: 0.035 + azar() * 0.05, t: 0, d: 0.5 + azar() * 0.25 }); } },
    /** `estado` nuevo (o la misma tanda de golpe otra vez). */
    pon(estado, pose, clave) { const id = `${estado}|${pose}|${clave}`; if (id === m.id) return; const primera = m.id == null; m.id = id; m.pose = pose; m.quiere = GUIONES[estado] ? estado : "normal"; if (primera) return; const e = estado === "normal" && guion === "llega" && m.t < 0.8 ? "llega" : GUIONES[estado] ? estado : "normal"; if (e === "llega") return; if (e === "pierde") { m.caido = guion === "ko"; m.xCaido = val.x; } m.trae = act?.nombre; guion = e; m.t = 0; m.tl = null; if ((e === "herido" || e === "electro" || e === "ko") && (listos.v1 || listos.golpe)) { const c = listos.v1 ? "v1" : "golpe"; act = { nombre: c, f: listos[c] }; sal = cruza = null; mez = 1; } }, // el dolor sale en el mismo fotograma del contacto
    /** Suelta el dado. */
    lanza() { if (guion === "tira" && m.tl == null) { m.tl = m.t; m.suelta = false; } },
    /** El hueco entre las manos mientras tira: x, y y radio, en cuerpos. */
    get mano() { return guion === "tira" ? ultima : null; },
    get cargando() { return guion === "tira" && m.tl == null; }, get segundos() { return m.t; }, get dibujo() { return act?.nombre; },
    /** `u`: píxeles CSS que mide el personaje de pie; `dpr`; ancho y alto del lienzo en píxeles CSS; ancho de la pantalla, en cuerpos; techo: del suelo al filo de arriba. */
    mide(u, dpr, w, h, ancho = 9, techo = 9) { U = u; D = dpr; pw = Math.round(w * dpr); ph = Math.round(h * dpr); if (canvas.width !== pw) canvas.width = pw; if (canvas.height !== ph) canvas.height = ph; m.ancho = ancho; m.techo = techo; },
    /** Un fotograma. `sitio`: dónde está en pantalla (en cuerpos, hacia la derecha), para que los pies no patinen si la caja se mueve. Devuelve false mientras no haya dibujo. */
    paso(dt, sitio = 0) {
      if (muerto || gl.isContextLost()) return false; const hay = act || listos.a1 || Object.values(listos)[0]; if (!hay) return false; m.dt = dt; m.t += dt; reloj += dt; const t = m.t, R = reloj;
      // 1 · Base: respira, cambia el peso, mira y parpadea
      Object.assign(q, CERO); const br = Math.sin(R * 2.5), pe = Math.sin(R * 1.15) + 0.35 * Math.sin(R * 0.53 + 1);
      q.tl = 0.011 * br; q.cy = 0.005 * Math.sin(R * 2.5 - 0.5); q.hx = 0.013 * pe; q.to = -0.018 * Math.sin(R * 1.15 - 0.35); q.ce = 0.028 * Math.sin(R * 1.15 - 1) + 0.012 * Math.sin(R * 2.5 - 0.9); q.aa = -0.03 - 0.035 * Math.sin(R * 2.5 - 0.6); q.ab = 0.03 + 0.035 * Math.sin(R * 2.5 - 0.8); q.viento = 0.16; q.fulgor = 0.1;
      if ((cambia -= dt) < 0) { cambia = 0.7 + azar() * 2; mira = azar() < 0.62 ? [-0.1, 0] : [azar() * 0.3 - 0.17, azar() * 0.2 - 0.1]; } q.mx = mira[0]; q.my = mira[1];
      if ((guiño -= dt) < -0.15) guiño = azar() < 0.2 ? 0.12 : 1.5 + azar() * 3; if (guiño < 0 && !/ataca|cubre|encaja|remata/.test(guion)) q.ojo = 1;
      let toca = GUIONES[guion](t, q, m) || act?.nombre; if (!listos[toca] && toca !== act?.nombre) toca = "a1"; if (guion === "llega" && t > 0.85) { guion = m.quiere || "normal"; m.t = 0; }
      // 2 · Qué dibujo. Uno se convierte en el otro punto a punto (pasosDe): es movimiento de verdad, no un cambio de foto. Sin esos datos, el viejo se lanza hacia la postura del nuevo y se corta a medio camino
      const nuevo = listos[toca]; if (!act) { act = { nombre: nuevo ? toca : Object.keys(listos).find((k) => listos[k] === hay), f: nuevo || hay }; } else if (nuevo && toca !== act.nombre && (!sal || mez > 0.93)) {
        sal = act; act = { nombre: toca, f: nuevo }; mez = 0; const par = `${sal.nombre}>${toca}`, x = puente?.[par]; cruza = x || null;
        ritmo = /^v/.test(toca) ? 0.075 : nuevo.d.aire || sal.f.d.aire || guion === "herido" || guion === "ko" || (nuevo.d.bola && sal.f.d.bola) ? 0.11 : 0.17;
        if (x) { ritmo = (!m.ocho && DURA_SEIS[par]) || DURA[par] || 0.22; if (guion === "tira" && m.tl != null) ritmo = Math.min(ritmo, 0.15); movil(sal.f, par, x.ida); movil(act.f, `${par}<`, x.vuelta); }
      }
      if (mez < 1) mez = Math.min(1, mez + dt / ritmo); else sal = cruza = null;
      // 3 · Muelles
      const n = Math.max(1, Math.ceil(dt / 0.009)), h = dt / n; for (const k in CERO) { const s = MUELLES[k]; if (!s) { val[k] = q[k]; continue; } const w = TAU * s[0]; let v = vel[k] || 0, x = val[k]; for (let i = 0; i < n; i++) { v += (w * w * (q[k] - x) - 2 * s[1] * w * v) * h; x += v * h; } val[k] = x; vel[k] = v; }
      const P1 = { ...val }; if (P1.tiembla) { P1.hx += P1.tiembla * 0.0035 * Math.sin(R * 97); P1.to += P1.tiembla * 0.007 * Math.sin(R * 83 + 1); P1.ce += P1.tiembla * 0.007 * Math.sin(R * 71 + 2); P1.aa += P1.tiembla * 0.02 * Math.sin(R * 89); }
      if (sal && !cruza && !/ataca|cubre|encaja|remata/.test(guion) && !(sal.f.d.bola && act.f.d.bola)) P1.ojo = Math.max(P1.ojo, suave(2.1 - Math.abs(mez - 0.48) * 4.2)); P1.ojo = clava(P1.ojo); P1.abre = clava(P1.abre, -0.3, 0.9); P1.sq = clava(P1.sq, -0.12, 0.165);
      // 4 · Pies clavados en su roca: si el cuerpo se desplaza sobre ella, da pasos; si es la roca la que se mueve, se inclina para no caerse
      const gir = lado ? 1 : -1; mundo = val.x; const caja = sitio * gir; if (antes == null) { antes = mundo; cajaAntes = caja; } let vc = dt ? (caja - cajaAntes) / dt : 0; cajaAntes = caja; if (Math.abs(vc) > 7) vc = 0; surf += (vc - surf) * Math.min(1, dt * 7); P1.to += clava(surf * 0.09, -0.16, 0.16); P1.hy -= Math.min(0.03, Math.abs(surf) * 0.02); P1.ce -= clava(surf * 0.04, -0.08, 0.08); P1.viento += clava(-surf * 0.25, -0.6, 0.6); const vm = dt ? (mundo - antes) / dt : 0; antes = mundo; veloz += (vm - veloz) * Math.min(1, dt * 14); const aire = val.y > 0.012 || Math.abs(val.giro) > 0.05, suelto = aire || val.derrapa || Math.abs(vm) > 6;
      pie.forEach((p, i) => { const otro = pie[1 - i]; if (suelto) { p.en = mundo; p.t = 1; p.off *= Math.exp(-dt * 20); p.alza *= Math.exp(-dt * 20); return; } if (p.t < 1) { p.t = Math.min(1, p.t + dt / 0.13); const meta = clava(veloz * 0.05, -0.07, 0.07), o = p.desde + (meta - p.desde) * suave(p.t); p.off = o; p.en = mundo + o; p.alza = Math.sin(Math.PI * p.t) * 0.045; } else { p.off = p.en - mundo; p.alza = 0; if (Math.abs(p.off) > 0.06 && otro.t >= 1 && Math.abs(p.off) >= Math.abs(otro.off) - 0.001) { p.t = 0; p.desde = p.off; } p.off = clava(p.off, -0.16, 0.16); } });
      if (!suelto && (pie[0].t < 1 || pie[1].t < 1)) { P1.hy += 0.012; P1.to += clava(-veloz * 0.05, -0.08, 0.08); }
      // Si la espalda (el ala, la cola, una oreja) no cabe en la pantalla, se arrima a ella lo justo
      m.borde = lado ? m.ancho - sitio : sitio; orilla += (clava(m.borde - Math.max(listos.a1?.tras ?? 0, act?.f.tras ?? 0) - 0.03, -0.3, 0) - orilla) * (dt ? Math.min(1, dt * 6) : 1);
      // 5 · Pinta
      gl.viewport(0, 0, pw, ph); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const vx = (2 * U * D) / pw, vy = (2 * U * D) / ph, C = LIENZO[lado], y0 = -1 + (2 * C.suelo * U * D) / ph, vista = [gir * vx, vy, -1 + ((lado ? C.delante : C.detras) * 2 * U * D) / pw + gir * vx * orilla, y0];
      if (sal && cruza) { // los dos dibujos, deformados a la misma postura intermedia, se funden en un instante: más corto cuanto peor casan
        const e = ritmo < 0.16 ? mez : (mez + suave(mez)) / 2, an = clava(0.24 - (cruza.error - 0.1) * 1.05, 0.05, 0.24), s = suave((e - 0.5 + an) / (2 * an)), jm = entremedias(sal.f.j, act.f.j, e), [A, B] = [sal.f, act.f]; let pone = dt;
        gl.blendFunc(gl.ONE, gl.ONE); if (s < 1) { figura(A, P1, vista, B, 0, pone, { j: jm, e, mueve: e, ve: 1 - s }); pone = 0; } if (s > 0) figura(B, P1, vista, A, 0, pone, { j: jm, e: 1 - e, mueve: 1 - e, ve: s });
        gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); sombra(vista, P1, jm); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      } else if (sombra(vista, P1), sal && mez < 0.5) figura(sal.f, P1, vista, act.f, mez, dt); else figura(act.f, P1, vista, sal?.f, sal ? 1 - mez : 0, dt);
      energia(vista, P1, dt); polvareda(vista, dt); return true;
    },
    /** Cuánto mide de ancho por cada alto el dibujo de frente (para colocarlo). */
    get aspecto() { return ({ yumimi: 1.076, mono: 0.72, luz: 0.7, nube: 0.79, hoja: 0.92 })[quien]; },
    soltar() { muerto = true; for (const f of Object.values(listos)) f.soltar(); for (const b of moviles.values()) gl.deleteBuffer(b); gl.deleteBuffer(bCuadro); gl.deleteVertexArray(cuadro); for (const o of sombras) gl.deleteShader(o); gl.deleteProgram(P.p); gl.deleteProgram(S.p); gl.deleteProgram(E.p); gl.deleteProgram(K.p); if (tb) gl.deleteTexture(tb); if (tk) gl.deleteTexture(tk); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };

  // Matrices 2×3 [a, b, c, d, x, y]: x' = a·x + c·y + x…
  const giraEn = (o, r, p, an, dx = 0, dy = 0, sx = 1, sy = sx) => { const s = Math.sin(an), c = Math.cos(an), a = c * sx, b = s * sx, e = -s * sy, f = c * sy, x = p[0] + dx - a * p[0] - e * p[1], y = p[1] + dy - b * p[0] - f * p[1]; return por(o, r, a, b, e, f, x, y); };
  const por = (o, r, a, b, c, d, x, y) => { const [A, B, C, E, X, Y] = r; o[0] = A * a + C * b; o[1] = B * a + E * b; o[2] = A * c + C * d; o[3] = B * c + E * d; o[4] = A * x + C * y + X; o[5] = B * x + E * y + Y; return o; };
  const lleva = (r, p) => [r[0] * p[0] + r[2] * p[1] + r[4], r[1] * p[0] + r[3] * p[1] + r[5]], raiz = [1, 0, 0, 1, 0, 0], vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const brazo = (l) => [Math.atan2(l[2][1] - l[0][1], l[2][0] - l[0][0]), Math.hypot(l[2][0] - l[0][0], l[2][1] - l[0][1])];

  /** Articulaciones a medio camino entre dos dibujos. Lo que falta en uno se toma del otro; el bastón apoyado y la bola son de cada cual. */
  const entremedias = (a, b, e) => { const punto = (p, q) => p.map((v, i) => v + (q[i] - v) * e), o = {}; for (const c in a) { const p = a[c], q = b[c]; if (c === "bola") continue; o[c] = !p || !q ? p || q : Array.isArray(p[0]) ? p.slice(0, Math.min(p.length, q.length)).map((v, i) => punto(v, q[i])) : punto(p, q); }
    const de = (f) => ({ ...o, bola: f.j.bola, ...(f.d.planta ? { b: f.j.b } : null) }); de.pies = o.pies; return de; };

  /** Coloca el esqueleto del dibujo `f` y lo pinta. Con `o` (el otro dibujo de un cambio) se estira un tanto `e` hacia su postura. */
  function figura(f, p, vista, o, e, dt, paso) { // `paso`: la malla ya va a medio camino del otro dibujo, con el esqueleto intermedio
    e = suave(e); const { d } = f, j = paso ? paso.j(f) : f.j, k = !paso && o && o.j, dif = (a, b) => [(b[0] - a[0]) * e, (b[1] - a[1]) * e];
    // Raíz: aplasta contra el suelo, gira apoyándose y se desplaza
    const sy = 1 - p.sq, sx = 1 + p.sq * 0.62, g = p.giro; let ry = p.y, rx = p.x;
    if (g) { const c = Math.cos(g), s = Math.sin(g); let baja = 9; for (const [a, b] of f.contorno) baja = Math.min(baja, a * s + b * c); if (paso) { let otra = 9; for (const [a, b] of o.contorno) otra = Math.min(otra, a * s + b * c); baja += (otra - baja) * paso.e; } ry -= Math.min(0, baja) - 0.012 * Math.min(1, Math.abs(g)); rx -= -Math.sin(g) * 0.48; raiz[0] = c * sx; raiz[1] = s * sx; raiz[2] = -s * sy; raiz[3] = c * sy; } else { raiz[0] = sx; raiz[1] = 0; raiz[2] = 0; raiz[3] = sy; } raiz[4] = rx; raiz[5] = ry;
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
      if (dt) { // una vez por fotograma
        const [bx, by] = lleva(padre, l[0]), X = bx + (val.derrapa ? 0 : mundo - val.x); if (s.px == null) { s.px = X; s.py = by; } let nx = (X - s.px) / dt, ny = (by - s.py) / dt; s.px = X; s.py = by; const f1 = Math.min(1, dt * 22); if (Math.abs(nx) > 12 || Math.abs(ny) > 12) { nx = s.vx; ny = s.vy; } const oxv = s.vx, oyv = s.vy; s.vx += (nx - s.vx) * f1; s.vy += (ny - s.vy) * f1;
        const Fx = clava(-(s.vx - oxv) / dt, -45, 45) * 1.5 + p.viento * (34 + 16 * Math.sin(reloj * 9 + i * 1.7)), Fy = clava(-(s.vy - oyv) / dt, -45, 45) * 1.5 + p.viento * 6, w = TAU * hz, par = ux * Fy - uy * Fx + 13 * am * 4 * Math.sin(reloj * (1.5 + i * 0.23) + i * 2) * (z === COLA ? 1.6 : 1); const n = Math.ceil(dt / 0.009), h = dt / n; for (let q0 = 0; q0 < n; q0++) { s.v += (-w * w * s.an - 2 * am * w * s.v + par * ga) * h; s.an = clava(s.an + s.v * h, -0.5, 0.5); }
      }
      const tumba = suave(-p.giro / 1.2) * (z === COLA ? 0.6 : z === ALA && quien !== "nube" ? -0.85 : z === OREJA_D && quien === "yumimi" ? -0.8 : 0); // tendido, no se le clavan en el suelo
      giraEn(mat[z], padre, l[0], s.an * (z === ALA ? d.gl ?? 1 : 1) + tumba, 0, 0, 1 - 0.22 * Math.abs(tumba));
    });
    for (let i = 0; i < H; i++) { const r = mat[i]; huesos.set([r[0], r[2], r[4], r[1], r[3], r[5]], i * 6); }
    const u = P.u, aura = AURA[lado], llama = 1 + 0.13 * Math.sin(reloj * 11.3) * Math.sin(reloj * 7.1 + 1) + 0.07 * Math.sin(reloj * 23);
    gl.useProgram(P.p); gl.bindVertexArray(f.vao); gl.uniform3fv(u.uH, huesos); gl.uniform4fv(u.uV, vista); gl.uniform1f(u.uMueve, paso ? paso.mueve / 1e4 : 0); gl.uniform1f(u.uVe, paso ? paso.ve : 1); gl.uniform3f(u.uOnda, 0.007 + 0.011 * p.viento, reloj * (4 + 9 * Math.min(1, p.viento)), 9);
    gl.uniform4fv(u.uOjo, [...(f.ojos[0] || [0, 0, 0, 0]), ...(f.ojos[1] || [0, 0, 0, 0])]); gl.uniform4fv(u.uBoca, f.boca || [0, 0, 0, 0]); gl.uniform1f(u.uAbre, p.abre); gl.uniform1f(u.uCierra, p.ojo); gl.uniform2f(u.uMira, p.mx, p.my); gl.uniform2f(u.uPx, 1 / f.W, 1 / f.A);
    { const suyo = tine(matiz(m.gira || 0), LUZ[quien]), s = m.embiste || guion === "ataca" ? 0.85 : 0, baja = m.embiste ? 0.55 : 1; gl.uniform3f(u.uAura, ...aura.map((x, i) => (x * (1 - s) + suyo[i] * s) * llama * baja)); } // al atacar arde de su color, no del de su lado
     gl.uniform3fv(u.uOtro, AURA[1 - lado]); gl.uniform1f(u.uFulgor, Math.max(0, p.fulgor) * llama * (quien === "yumimi" ? 0.65 : 1)); gl.uniform1f(u.uFlash, clava(p.flash)); gl.uniform1f(u.uGris, clava(p.gris)); gl.uniform1f(u.uTinte, clava(p.tinte)); gl.uniform3fv(u.uTono, d.tono || [1, 1, 1]); gl.uniform3fv(u.uPenumbra, lado ? [0.27, 0.36, 0.66] : [0.6, 0.4, 0.4]);
    { // cuánto y hacia dónde barre el gesto en el instante del corte
      let bx = 0, by = 0; if (k) { const s = Math.exp(-(((mez - 0.5) / 0.14) ** 2)), sg = f === act.f ? -1 : 1; bx = sg * ((k.cara[0] - j.cara[0]) * 0.7 + (k.cadera[0] - j.cadera[0]) * 0.3); by = sg * ((k.cara[1] - j.cara[1]) * 0.7 + (k.cadera[1] - j.cadera[1]) * 0.3); const L = Math.hypot(bx, by) || 1, l = s * clava(0.02 + L * 0.25, 0, 0.045) / L; bx *= l; by *= l; }
      gl.uniform2f(u.uBarre, (bx * d.u * (d.vuelta ? -1 : 1)) / f.W, (-by * d.u) / f.A);
    }
    { // la bola que lleva (o que acaba de soltar) lo ilumina
      const b = tiro ? null : j.bola, g = tiro ? 1.7 * Math.max(0, 1 - tiro.t / 0.3) : ((val.cometa || m.embiste) && f === listos.a7 ? 1 : val.bola) * (1 + 0.12 * Math.sin(reloj * 17)) * (0.85 + p.crece * 1.6), [x, y] = tiro ? [tiro.x, tiro.y] : b ? lleva(raiz, b) : [0, 0]; gl.uniform3f(u.uFoco, x, y, b || tiro ? g * (quien === "yumimi" ? 0.6 : 1.2) : 0); const giro = matiz(m.gira || 0); gl.uniform3fv(u.uLuz, tine(giro, LUZ[quien])); gl.uniformMatrix3fv(u.uGira, false, giro);
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, f.nt); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.uniform1i(u.uT, 0); gl.uniform1i(u.uN, 1); gl.drawElements(gl.TRIANGLES, f.ind.length, gl.UNSIGNED_SHORT, 0);
  }
  const mancha = (vista, x, y, a, b, c) => { gl.uniform4fv(S.u.uV, vista); gl.uniform4f(S.u.uM, x, y, a, b); gl.uniform4fv(S.u.uC, c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  /** Sombra de contacto: una mancha amplia y otra bajo cada pie; en el aire se encoge y se aclara. */
  function sombra(vista, p, medio) {
    if (canvas.parentElement?.dataset.aire) return; // Ataque.jsx lo lleva por el aire: no hay suelo debajo
    gl.useProgram(S.p); gl.bindVertexArray(cuadro); const j = medio || act.f.j, alto = clava(p.y / 0.4), k = 1 - 0.5 * alto, tumba = suave(Math.abs(p.giro) / 1.2), an = clava((j.pies[1][0] - j.pies[0][0]) / 2 + 0.2, 0.24, 0.42);
    mancha(vista, p.x + p.hx * 0.6, 0.004, (an + 0.2 * tumba) * k * (1 + p.sq * 0.5), 0.062 * k, [0, 0, 0, 0.5 * (1 - 0.6 * alto)]);
    if (tumba < 0.5) j.pies.forEach((q0, i) => mancha(vista, p.x + (q0[0] + pie[i].off) * (1 - 0.3 * alto), 0.004, 0.15 * k, 0.034, [0, 0, 0, 0.85 * (1 - clava(alto * 3)) * (1 - tumba * 2) * (1 - clava(pie[i].alza * 12))]));
  }
  /** La bola en las manos, las motas que atrae y, al soltarla, su vuelo hacia el rival con la estela. */
  function energia(vista, p, dt) {
    const de = (f) => { const b = f?.j.bola; if (!b) return b; const [x, y] = lleva(raiz, b); return [x + p.hx - p.to * (b[1] - 0.25), y + p.hy, b[2]]; }, b = de(act.f), a = de(sal?.f), k = suave(mez), c = tine(matiz(m.gira || 0), LUZ[quien]), siete = act.nombre === "a7" && (!sal || mez >= 0.5);
    if (b) ultima = a ? b.map((x, i) => a[i] + (x - a[i]) * k) : b; if (tk && siete && val.cometa && !tiro) ultima = b; const hay = b && val.bola > 0.01 && !siete, lleno = tk && siete && val.cometa && !tiro; if (!tb || (!hay && !tiro && !lleno)) return;
    const pinta = (x, y, r, luz, tapa) => { gl.uniformMatrix3fv(E.u.uGira, false, matiz(m.gira || 0)); gl.uniform4f(E.u.uM, x, y, r * 1.36, r * 1.36); gl.uniform4f(E.u.uC, c[0], c[1], c[2], luz); gl.uniform3f(E.u.uG, reloj * 1.9, -reloj * 1.3 + 1, tapa); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const [kx, ky, kr, ka] = COMETA[quien] || [], cometa = (x, y, r, g, luz) => { const [, , w, h] = HOJAS[quien][9], e = r / (kr * w); gl.useProgram(K.p); gl.uniform4fv(K.u.uV, vista); gl.uniform1i(K.u.uT, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tk); gl.uniform4f(K.u.uM, x, y, (e * w) / 2, (e * h) / 2); gl.uniform4f(K.u.uR, Math.cos(g), Math.sin(g), kx * 2 - 1, 1 - ky * 2); gl.uniform1f(K.u.uC, luz); gl.uniformMatrix3fv(K.u.uGira, false, matiz(m.gira || 0)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    gl.bindVertexArray(cuadro); if (lleno) cometa(ultima[0], ultima[1], ultima[2], val.giro, 1);
    if (hay) { gl.useProgram(S.p); for (let i = 0; i < 9; i++) { const s = (reloj * 1.5 + i * 0.381) % 1, g = i * 2.4 + reloj * 0.7 + s * 1.6, d = (1 - s * s) * (0.2 + ultima[2] * 1.5), l = val.bola * Math.sin(Math.PI * s) * 0.9, r = 0.011 + 0.012 * s; mancha(vista, ultima[0] + Math.cos(g) * d, ultima[1] + Math.sin(g) * d, r, r, [c[0] * l, c[1] * l, c[2] * l, l * 0.3]); } }
    gl.useProgram(E.p); gl.uniform4fv(E.u.uV, vista); gl.uniform1i(E.u.uT, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tb);
    if (hay) pinta(ultima[0], ultima[1], ultima[2] * (1 + p.crece), val.bola * (quien === "yumimi" ? 0.12 : quien === "nube" ? 0.6 : 0.8) * (0.4 + 0.12 * Math.sin(reloj * 17)), 0.2);
    if (tiro) {
      tiro.t += dt; const s = tiro.t / 0.4; if (s >= 1) { tiro = null; return; } const sube = lado ? -0.36 : 0.36, L = LIENZO[lado].delante + orilla, rumbo = Math.PI - Math.atan(sube), en = (z) => { z = clava(z); const l = (L - 0.2 - Math.abs(tiro.x)) * z ** 1.25; return [tiro.x - l, tiro.y + l * sube]; }, vive = 1 - suave((s - 0.62) / 0.38);
      gl.useProgram(E.p); gl.bindTexture(gl.TEXTURE_2D, tb);
      if (!tiro.mudo) for (let i = 9; i >= 0; i--) { const z = s - i * 0.035 - i * i * 0.0022; if (z < 0 && i) continue; const [x, y] = en(z), e = 1 - i / 10; pinta(x, y, tiro.r * (i ? 0.8 * e + 0.1 : 1.08), vive * (i ? (tk ? 0.45 : 0.26) * e * e : tk ? 0.22 : 1), i ? 0.1 : tk ? 0.2 : 0.8); }
      if (tk && !tiro.mudo) { const [x, y] = en(s); cometa(x, y, tiro.r * (1 + (lado ? 0.45 : 0.12) * s), tiro.g + (rumbo - ka - tiro.g) * suave(s / 0.35), vive); gl.useProgram(E.p); gl.bindTexture(gl.TEXTURE_2D, tb); }
      if (s < 0.3) pinta(tiro.x, tiro.y, tiro.r * (1 + 3.2 * s), (1 - s / 0.3) ** 2 * (tk ? 0.35 : 0.8), 0.1); // el fogonazo de la mano
    }
  }
  function polvareda(vista, dt) {
    if (!motas.length) return; gl.useProgram(S.p); gl.bindVertexArray(cuadro); const c = lado ? [0.62, 0.8, 1] : [1, 0.66, 0.42];
    for (let i = motas.length - 1; i >= 0; i--) { const o = motas[i]; o.t += dt; if (o.t > o.d) { motas.splice(i, 1); continue; } const s = o.t / o.d; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-dt * 4); o.vy *= Math.exp(-dt * 3); const r = o.r * (0.6 + 1.3 * Math.sqrt(s)), a = 0.34 * (1 - s) * Math.min(1, s * 8); mancha(vista, o.x, o.y, r * 1.25, r, [c[0] * a, c[1] * a, c[2] * a, a * 0.55]); }
  }
  return m;
}
