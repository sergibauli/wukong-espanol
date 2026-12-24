// Ilustración (emoji 3D) de una palabra del vocabulario, si la tiene
import VOCAB_EMOJI from "../../data/vocab-emoji.json";

const MIN = Object.fromEntries(Object.entries(VOCAB_EMOJI).map(([k, v]) => [k.toLowerCase(), v]));
export const sinArticulo = (w) => String(w || "").replace(/^(el|la|los|las|un|una)\s+/i, "");
// Palabras con dos sentidos: decide el chino. Si no coincide con ninguno, mejor sin dibujo que con uno falso
const SENTIDOS = {
  ratón: [[/鼠标/, "🖱️"]],
  batería: [[/鼓/, "🥁"], [/电/, "🔋"]],
  billete: [[/票/, "🎫"], [/钞|币|钱/, "💵"]],
};
/** `zh`: la traducción, si se tiene, para acertar con el sentido. */
export function emojiDe(palabra, zh) {
  const w = String(palabra || "").trim(), dudosa = zh && SENTIDOS[sinArticulo(w).toLowerCase()];
  if (dudosa) return dudosa.find(([re]) => re.test(zh))?.[1] || null;
  return VOCAB_EMOJI[w] || MIN[w.toLowerCase()] || MIN[sinArticulo(w).toLowerCase()] || null;
}
