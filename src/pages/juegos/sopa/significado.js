// v37 · Sopa de letras: qué se ve al encontrar cada palabra. Tres casos: una persona que la dice (saludos y presentaciones),
// su dibujo (las ilustraciones de public/3d) o, si no tiene dibujo, su traducción estampada como un sello.
// `ambiente` es lo que pasa en el escenario: llueve con «lluvia», cae la noche con «luna»… Los pinta efectos.js.
import INDICE from "../../../data/emoji3d.json";
import { emojiDe } from "../../../components/unidad/emojiPalabra.js";

// Quién la dice. Donde el género importa («encantada», «ella es») manda la palabra
const PERSONAS = [
  [/^(mucho gusto|encantada|ella es|esta es|señora)/i, "rosa"], [/^(encantado|él es|este es|señor)$/i, "estudiante"],
  [/^(hola|chao|qué tal|cómo te va|y tú|tú|me llamo|soy|soy de|yo)$/i, "chico"], [/^(buenos días|buenas tardes|bienvenid)/i, "dependienta"],
  [/^(y usted|usted|es un placer|un placer|igualmente|el gusto es mío)$/i, "azul"], [/^(adiós|hasta (luego|mañana|pronto)|nos vemos)$/i, "senor"],
  [/^(gracias|muchas gracias|mil gracias|por favor|perdón|disculp|lo siento|con permiso|de nada)/i, "rosa"], [/^(mi nombre es|vivo en|cómo estás|te presento a|le presento a)/i, "estudiante"],
  [/^(profesor|maestro)$/i, "maestro"], [/^(vendedor|tendero|camarero|cocinero)$/i, "vendedor"], [/^(alumno|estudiante|universitario)$/i, "estudiante"], [/^(dependienta|recepcionista|azafata)$/i, "dependienta"],
];

const GRUPOS = {
  sol: "☀️🌞🌅🌄🔆🏖️🕶️🥵🌤️🧴", noche: "🌙🌃🌌🌑😴🛏️🛌🕛⭐🌆🥱🔮", lluvia: "🌧️⛈️☔💦🌨️", nieve: "❄️🥶🎿🧣🧤🧊⛄🎄", viento: "🌬️💨🌫️☁️🧥",
  otono: "🍂🌾🍁", agua: "💧🌊🚿🛁🏊🐟🐬🐋🦈🚢⛴️🛳️🧼⛲🏞️", fuego: "🔥🕯️💥🍳🌶️🍖🥘🌡️♨️", amor: "❤️💍👰🤵😍👨‍👩‍👧😊👵👴👶🫃🤰💋", petalos: "🌸💐🌱🌳🌹🌷🦋🐝👗👘💅🥬🥦",
  monedas: "💰💵💳💸🏦🏧🪙💲🧾📈🏷️🛍️🛒👛", musica: "🎵🎶🎸🎹🎷🎻🎤🎧🥁💃🪈🔔", fiesta: "🎉🎊🎆🎂🏆🥇🏅👑🎁🤩🎪💯", vuelo: "✈️🛫🛬🚁🐦🦜🚀🗺️🌍🧳🌐", tiempo: "⏰🕐⏳⌚⏱️🕑🕜🕞🕝📅🗓️📆🕰️⏪⏩⏭️⏮️",
  voz: "👋🗣️💬📢🎤📣🙋🔊🎙️📞📱📻❓❗🤝🙏📛👉🙇", papel: "📝📚📖✉️📰📄✍️🎓📜📋📒📕📓📑🏫🧠💡📤📥✏️", rayo: "⚡🔋🔌💪🏃🏋️⚽🏀🎾🏐🥊🚴", huellas: "🐕🐈🐇🐹🐢🐅🐘🦒🐒🐻🐺🦊🐄🐖🐎🐑🐔🐓🦆🐐🐾🦁🦓",
};
const sinVariante = (e) => e.replace(/\uFE0F/g, "");
const AMBIENTE = new Map();
for (const [clave, lista] of Object.entries(GRUPOS)) {
  for (const { segment } of typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("es", { granularity: "grapheme" }).segment(lista) : [...lista].map((segment) => ({ segment }))) {
    if (!AMBIENTE.has(sinVariante(segment))) AMBIENTE.set(sinVariante(segment), clave);
  }
}

const ficheroDe = (e) => INDICE[e] || INDICE[sinVariante(e || "")];
/** Primeros caracteres de la traducción, sin la aclaración entre paréntesis: «很高兴(男)» → «很高兴» */
export const zhCorto = (zh) => String(zh || "").replace(/[（(][^)）]*[)）]/g, "").split(/[/／；;,，、]/)[0].replace(/[….。？?！!\s]+/g, "").slice(0, 4);

/** { tipo: "persona" | "dibujo" | "sello", src, mini, ambiente, texto } */
export function significado(es, zh, original = es) {
  const persona = PERSONAS.find(([re]) => re.test(es.replace(/[¿?¡!]/g, "").trim()))?.[1];
  const emoji = emojiDe(original, zh) || emojiDe(es, zh), fichero = emoji && ficheroDe(emoji);
  const ambiente = AMBIENTE.get(sinVariante(emoji || "")) || (persona ? "voz" : fichero ? "lluviaPropia" : "oro");
  if (persona) return { tipo: "persona", src: `./dialogo/pj-${persona}.webp`, mini: `./dialogo/cara-${persona}.webp`, ambiente: ambiente === "lluviaPropia" ? "voz" : ambiente };
  if (fichero) return { tipo: "dibujo", src: `./3d/${fichero}.webp`, mini: `./3d/${fichero}.webp`, ambiente };
  return { tipo: "sello", texto: zhCorto(zh), ambiente };
}
