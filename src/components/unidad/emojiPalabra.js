// Ilustración (emoji 3D) de una palabra del vocabulario, si la tiene
import VOCAB_EMOJI from "../../data/vocab-emoji.json";

const MIN = Object.fromEntries(Object.entries(VOCAB_EMOJI).map(([k, v]) => [k.toLowerCase(), v]));
export const sinArticulo = (w) => String(w || "").replace(/^(el|la|los|las|un|una)\s+/i, "");
export function emojiDe(palabra) {
  const w = String(palabra || "").trim();
  return VOCAB_EMOJI[w] || MIN[w.toLowerCase()] || MIN[sinArticulo(w).toLowerCase()] || null;
}
