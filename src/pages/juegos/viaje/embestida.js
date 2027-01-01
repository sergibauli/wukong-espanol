// v86 · Viaje del Rey Mono · el ataque con el cuerpo: cada uno cruza la arena a su manera, golpea de contacto y vuelve a su roca de un salto. Lo mueve Ataque.jsx.
import { QUIEN } from "./personajes.js";

const TONO = { mono: 25, yumimi: 205, luz: 42, nube: 300, hoja: 115 };
/** El hielo girado a naranja queda de un beige sucio: desde ese lado, los de color cálido atacan con hielo. Lo que hay que girar el color del fuego (lado 0) o del hielo (lado 1) para que el ataque que decide sea del color de cada personaje, en grados. */
export const girado = (color, lado) => (lado && TONO[QUIEN[color]] < 60 ? 0 : ((TONO[QUIEN[color]] - (lado ? 205 : 25) + 540) % 360) - 180);
/** El nombre de su ataque: [español, chino]. */
export const FIRMA = { oro: ["¡Mil monos!", "分身术！"], jade: ["¡Bola de nieve!", "雪球翻滚！"], laca: ["¡Paso de luz!", "光影闪现！"], lapis: ["¡Nube furiosa!", "怒云冲撞！"], hoja: ["¡Caída del bosque!", "森林坠击！"] };

export const PARTE = 1.5, VUELTA = 0.56, AGUANTA = 0.1, VUELO = 0.62; // s de coreografía: cuándo sale de su roca, cuánto tarda en volver, cuánto aguanta clavado quien recibe y cuánto pasa por el aire
export const VUELTA_YA = 0.22, VUELTA_EN = 0.75; // s desde el golpe en que salta de vuelta: enseguida, o después de ver caer al otro si es el que decide
const fre = (x) => Math.max(0, Math.min(1, x)), lenta = (x) => { x = fre(x); return x * x * (3 - 2 * x); };
/** El camino de ida: `s` de 0 a 1, `L` lo que dista el otro, `H` el alto de la pantalla. Devuelve [avance 0–1, altura en px (arriba, positivo), giro en vueltas hacia delante, tamaño, se ve 0–1]. */
const IDA = {
  // Voltereta en el aire, y a la vez sus copias por arriba y por abajo (`COPIAS`)
  mono: (s, L) => [s ** 1.7, Math.sin(Math.PI * s ** 1.2) * L * 0.1, lenta(s * 1.15), 1 + 0.12 * Math.sin(Math.PI * s), 1],
  // Se hace bola, rueda y bota dos veces, cada vez más deprisa
  yumimi: (s, L) => [s ** 1.35, Math.abs(Math.sin(Math.PI * 2 * s ** 1.15)) * L * (0.2 - 0.08 * s), 3 * s ** 1.3, 1 - 0.34 * lenta(s * 6) + 0.2 * lenta((s - 0.85) / 0.15), 1],
  // Desaparece y aparece en tres sitios: arriba, abajo y encima del otro
  luz: (s, L) => { const n = Math.min(3, Math.floor(s * 4)), v = s * 4 - n, [a, h] = [[0, 0.02], [0.34, 0.24], [0.62, -0.05], [0.8, 0.14]][n]; return n === 3 ? [a + (1 - a) * v ** 2, h * (1 - v) * L, 0.06, 1.06, fre(v * 7)] : [a, (h + 0.03 * v) * L, 0.03, 1, fre(Math.min(v * 7, (1 - v) * 7))]; },
  // Toma impulso hacia atrás y embiste con los cuernos, recto y con todo su peso
  nube: (s, L) => (s < 0.22 ? [-0.07 * lenta(s / 0.22), 0, -0.035 * lenta(s / 0.22), 1, 1] : [-0.07 + 1.07 * ((s - 0.22) / 0.78) ** 1.8, L * 0.03 * Math.sin(Math.PI * (s - 0.22) / 0.78), 0.07 * lenta((s - 0.22) / 0.2), 1 + 0.14 * (s - 0.22), 1]),
  // Sube hasta perderse de vista y cae en picado
  hoja: (s, L, H) => (s < 0.4 ? [0.3 * (s / 0.4) ** 1.5, H * 0.29 * lenta(s / 0.4), -0.05, 1, 1] : [0.3 + 0.7 * lenta((s - 0.4) / 0.36), H * 0.29 * (1 - ((s - 0.4) / 0.6) ** 1.9), 0.16 + 0.84 * lenta((s - 0.4) / 0.5), 1.06, 1]),
};
/** Las copias del Rey Mono: [cuánto se apartan del camino, en partes de la distancia; segundos que llegan después; giro que llevan de más, en vueltas]. Pegan una tras otra. */
export const COPIAS = { mono: [[0.3, 0.05, 0.3], [-0.12, 0.1, -0.25], [0.18, 0.15, 0.55]] };
/** Quien recibe: clavado un instante, por los aires con una voltereta, contra la roca, un bote y se queda. `w`, s desde el golpe; `al`, lo que mide. [hacia atrás, altura, giro en vueltas]. `ko`: cae de espaldas, se queda tendido un momento y se incorpora donde ha caído; si no, vuelve a su sitio. `cabe`: lo que puede retroceder sin salirse de la pantalla. */
export const despedido = (w, al, ko, cabe = al) => {
  const t = w - AGUANTA, a = t / VUELO, b = (t - VUELO) / 0.3; if (t < 0) return [0.03 * al * lenta(w / 0.05), 0, 0]; const X = Math.min((ko ? 0.28 : 0.34) * al, cabe * 0.8), desliza = Math.min((ko ? 0.09 : 0.06) * al, cabe * 0.2), alza = lenta((t - VUELO - 0.42) / 0.34);
  if (a < 1) return [X * a, 4 * a * (1 - a) * al * (ko ? 0.78 : 0.5), ko ? -1.2 * lenta(a * 1.05) : -0.09 * Math.sin(Math.PI * a)]; const x = X + desliza * lenta(b * 0.8); return [ko ? x : x * (1 - lenta((t - VUELO - 0.5) / 0.4)), b < 1 ? 4 * b * (1 - b) * al * (ko ? 0.2 : 0.11) - (ko ? 0.17 * al * lenta(b * 2) : 0) : ko ? -0.17 * al * (1 - alza) : 0, ko ? -1.2 + 0.2 * alza : 0];
};
/** Las veces que pega. */
export const GOLPES = { mono: 4, yumimi: 2, luz: 3, nube: 1, hoja: 1 };
export const ida = (quien, s, L, H) => IDA[quien](fre(s), L, H);
/** La vuelta: un salto hacia atrás con pirueta. */
export const vuelta = (s, L, arco = 0.09) => [1 - lenta(s), Math.sin(Math.PI * fre(s)) * L * arco, -lenta(s), 1, 1];
