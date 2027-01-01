// v86 · Viaje del Rey Mono · el ataque con el cuerpo: cada uno cruza la arena a su manera, golpea de contacto y vuelve a su roca de un salto. Lo mueve Ataque.jsx.
import { QUIEN } from "./personajes.js";

const TONO = { mono: 25, yumimi: 205, luz: 42, nube: 300, hoja: 115 };
/** El hielo girado a naranja queda de un beige sucio: desde ese lado, los de color cálido atacan con hielo. Lo que hay que girar el color del fuego (lado 0) o del hielo (lado 1) para que el ataque que decide sea del color de cada personaje, en grados. */
export const girado = (color, lado) => (lado && TONO[QUIEN[color]] < 60 ? 0 : ((TONO[QUIEN[color]] - (lado ? 205 : 25) + 540) % 360) - 180);
/** El nombre de su ataque: [español, chino]. */
export const FIRMA = { oro: ["¡Mil monos!", "分身术！"], jade: ["¡Bola de nieve!", "雪球翻滚！"], laca: ["¡Paso de luz!", "光影闪现！"], lapis: ["¡Nube furiosa!", "怒云冲撞！"], hoja: ["¡Caída del bosque!", "森林坠击！"] };

export const PARTE = 1.5, CLAVA = 0.03, VUELTA = 0.6; // s de coreografía: cuándo sale de su roca, cuánto se queda pegado al otro y cuánto tarda en volver
const fre = (x) => Math.max(0, Math.min(1, x)), lenta = (x) => { x = fre(x); return x * x * (3 - 2 * x); };
/** El camino de ida: `s` de 0 a 1, `L` lo que dista el otro, `H` el alto de la pantalla. Devuelve [avance 0–1, altura en px (arriba, positivo), giro en vueltas hacia delante, tamaño, se ve 0–1]. */
const IDA = {
  // Voltereta en el aire, y a la vez sus copias por arriba y por abajo (`COPIAS`)
  mono: (s, L) => [s ** 1.7, Math.sin(Math.PI * s ** 1.2) * L * 0.2, lenta(s * 1.15), 1 + 0.12 * Math.sin(Math.PI * s), 1],
  // Se hace bola, rueda y bota dos veces, cada vez más deprisa
  yumimi: (s, L) => [s ** 1.35, Math.abs(Math.sin(Math.PI * 2 * s ** 1.15)) * L * (0.2 - 0.08 * s), 3 * s ** 1.3, 1 - 0.34 * lenta(s * 6) + 0.2 * lenta((s - 0.85) / 0.15), 1],
  // Desaparece y aparece en tres sitios: arriba, abajo y encima del otro
  luz: (s, L) => { const n = Math.min(3, Math.floor(s * 4)), v = s * 4 - n, [a, h] = [[0, 0.02], [0.34, 0.24], [0.62, -0.05], [0.8, 0.14]][n]; return n === 3 ? [a + (1 - a) * v ** 2, h * (1 - v) * L, 0.06, 1.06, fre(v * 7)] : [a, (h + 0.03 * v) * L, 0.03, 1, fre(Math.min(v * 7, (1 - v) * 7))]; },
  // Toma impulso hacia atrás y embiste con los cuernos, recto y con todo su peso
  nube: (s, L) => (s < 0.34 ? [-0.1 * lenta(s / 0.34), 0, -0.035 * lenta(s / 0.34), 1, 1] : [-0.1 + 1.1 * ((s - 0.34) / 0.66) ** 2, L * 0.03 * Math.sin(Math.PI * (s - 0.34) / 0.66), 0.07 * lenta((s - 0.34) / 0.2), 1 + 0.16 * (s - 0.34), 1]),
  // Sube hasta perderse de vista y cae en picado
  hoja: (s, L, H) => (s < 0.52 ? [0.3 * (s / 0.52) ** 1.5, H * 0.46 * lenta(s / 0.52), -0.05, 1, 1] : [0.3 + 0.7 * lenta((s - 0.52) / 0.3), H * 0.46 * (1 - ((s - 0.52) / 0.48) ** 1.7), 0.16 + 0.84 * lenta((s - 0.52) / 0.48), 1.06, 1]),
};
/** Cuánto se apartan del camino las copias del Rey Mono, en partes de la distancia, y cuánto van por detrás. */
export const COPIAS = { mono: [[0.5, 0.05], [-0.4, 0.04], [0.28, 0.16], [-0.2, 0.14]] };
/** Las veces que pega. */
export const GOLPES = { mono: 4, yumimi: 2, luz: 3, nube: 1, hoja: 1 };
export const ida = (quien, s, L, H) => IDA[quien](fre(s), L, H);
/** La vuelta: un salto hacia atrás con pirueta. */
export const vuelta = (s, L) => [1 - lenta(s), Math.sin(Math.PI * fre(s)) * L * 0.2, -lenta(s), 1, 1];
