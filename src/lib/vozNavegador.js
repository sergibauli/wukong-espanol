// Voz del navegador en español: último recurso cuando falta el MP3 de una locución de examen.
export function vozNavegador() {
  if (typeof window === "undefined") return null;
  const sintesis = window.speechSynthesis;
  return sintesis && typeof sintesis.cancel === "function" && typeof sintesis.speak === "function" ? sintesis : null;
}

const CALIDAD = [
  [/natural|neural|premium|enhanced|plus/i, 8],
  [/google/i, 6],
  [/online|network/i, 4],
  [/m(ó|o)nica|helena|laura|elvira|marina|pablo|jorge|(á|a)lvaro|enriqueta|carlos|diego/i, 3],
  [/desktop|default|predeterminad/i, -2],
  [/espeak|compact|robot|zarvox|albert|bad news|good news|bubbles|cellos|jester|organ|superstar|trinoids|whisper/i, -12],
];
const puntos = (voz) => {
  const nombre = `${voz.name || ""} ${voz.voiceURI || ""}`;
  const base = CALIDAD.reduce((suma, [patron, valor]) => suma + (patron.test(nombre) ? valor : 0), 0);
  return base + (/^es[-_]es/i.test(voz.lang || "") ? 10 : 0); // siempre primero las voces de España
};
function mejorVoz() {
  const voces = (vozNavegador()?.getVoices?.() || []).filter((voz) => /^es\b|^es[-_]/i.test(voz.lang || ""));
  return voces.sort((a, b) => puntos(b) - puntos(a))[0];
}

// alPalabra(carácter): posición de la palabra que empieza, si la voz lo avisa (muchas no lo hacen)
export function decirNavegador(texto, velocidad = 0.9, alPalabra) {
  return new Promise((resolve) => {
    const sintesis = vozNavegador();
    if (!sintesis || typeof window.SpeechSynthesisUtterance !== "function") return resolve();
    const locucion = new window.SpeechSynthesisUtterance(texto);
    const voz = mejorVoz();
    if (voz) locucion.voice = voz;
    locucion.lang = voz?.lang || "es-ES";
    locucion.rate = velocidad;
    if (alPalabra) locucion.onboundary = (e) => (!e.name || e.name === "word") && alPalabra(e.charIndex);
    locucion.onend = () => resolve();
    locucion.onerror = () => resolve();
    sintesis.speak(locucion);
  });
}
