// v34 · Qué clase de contenido es cada lista de la teoría: de ello depende cómo se pinta y cuánto ocupa
const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}]/gu;
export const EJEMPLOS = /EJEMPLO|FRASES? (DE|MODELO)|^Ejemplo/i;
export const limpio = (s) => String(s || "").replace(/\*\*/g, "").replace(EMOJI, "").trim();

const esFrase = (t) => /[.!?…»"]$/.test(t) || /^[¿¡«"]/.test(t) || t.split(/\s+/).length >= 6;
export const esConj = (t) => {
  const p = limpio(t).split(/\s*,\s*/);
  return p.length >= 4 && p.length <= 8 && p.every((x) => x && x.length <= 18 && !/\s.*\s/.test(x));
};
// «comer → ¡Come!»: dos formas cortas de la misma palabra
const esCambio = (x, t) => x.def && !x.sub && !x.cita && /→/.test(t) && limpio(x.term).length <= 26 && limpio(x.def).length <= 34;

export function tipoLista(b, enEjemplos) {
  const items = b.items;
  const txt = items.map((x) => limpio(x.raw ?? x.term));
  if (items.every((x, i) => esConj(txt[i]) && !x.sub)) return "conj";
  if (enEjemplos && items.every((x) => !x.sub)) return "frases";
  if (b.ordenada) return "pasos";
  if (items.every((x, i) => esCambio(x, txt[i]))) return "cambio";
  const conDef = items.filter((x) => x.def).length;
  // Palabras sueltas: se mira la palabra, no lo que lleve aclarado entre paréntesis o detrás
  const sola = items.map((x) => limpio(x.term).replace(/\s*[（(][^）)]*[）)]/g, "").trim());
  if (items.length >= 2 && conDef <= items.length * 0.34 && items.every((x, i) => !x.sub && !x.cita && limpio(x.def).length <= 46 && sola[i].length <= 40 && sola[i].split(/[\s/]+/).length <= 5 && !esFrase(sola[i]))) return "vocab";
  if (conDef >= items.length * 0.5) return "defs";
  // Una explicación larga no es una frase para decir en voz alta
  if (txt.reduce((n, t) => n + t.length, 0) / txt.length > 72) return "regla";
  if (items.filter((_, i) => esFrase(txt[i])).length >= items.length * 0.7 && items.every((x) => !x.sub)) return "frases";
  return "regla";
}

export const HAN = /\p{Script=Han}/u;
// Para comparar frases: sin signos, espacios ni mayúsculas
export const desnudo = (s) => limpio(s).replace(/[«»"“”\s.,;¡!¿?]/g, "").toLowerCase();
// Rótulos que ordenan la hoja («Ejemplos», «Para preguntar», «11 al 15»): no son español para decir, no llevan altavoz
export const esRotulo = (s) => /^(ejemplos?|(in)?correcto|\d+ al \d+|para (preguntar|pedir|responder|contestar|saludar|despedirse|expresar|hablar|decir|dar|presentar(se)?)\b[^.:;¿?¡!,]*)$/i.test(limpio(s).trim());
export const sinParentesis = (s) => limpio(s).replace(/\s*[（(][^）)]*[）)]\s*/g, " ").trim();
export const clave = (s) =>
  sinParentesis(s)
    .toLowerCase()
    .replace(/[«»"“”.,;:!?¡¿…]/g, "")
    .replace(/\s+/g, " ")
    .trim();
// «Mascotas comunes» en vez de «MASCOTAS COMUNES»
const PROPIOS = /(?<![\p{L}])(españa|méxico|argentina|colombia|perú|china|madrid|barcelona|sevilla|pekín|américa|europa|navidad)(?![\p{L}])/gu;
export const frase = (s) => {
  const t = limpio(s);
  const sinNotas = t.replace(/\([^)]*\)/g, "");
  return t.length > 3 && sinNotas === sinNotas.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(sinNotas) ? t.charAt(0) + t.slice(1).toLowerCase().replace(PROPIOS, (n) => n[0].toUpperCase() + n.slice(1)).replace(/-[aei]r(?!\p{L})/gu, (x) => x.toUpperCase()) : t;
};


// Traducción de un punto chino: «perro = 狗» → 狗 · «ladrar（狗）= 叫» → 叫（狗） · «我希望…» → tal cual
function traducir(zi) {
  const raw = limpio(zi?.raw ?? (zi ? (zi.def ? `${zi.term} = ${zi.def}` : zi.term) : ""));
  if (!raw || !HAN.test(raw)) return { k: "", tr: "" };
  const m = raw.match(/^(.*?)\s*[=＝→]\s*(.*)$/u);
  if (m && HAN.test(m[2]) && !HAN.test(sinParentesis(m[1]))) {
    const nota = (m[1].match(/[（(]([^）)]*\p{Script=Han}[^）)]*)[）)]/u) || [])[1];
    return { k: clave(m[1]), tr: nota && !m[2].includes(nota) ? `${m[2]}（${nota}）` : m[2] };
  }
  const lat = raw.match(/^([A-Za-zÁÉÍÓÚÑÜáéíóúñü¿¡'\s/,-]{2,}?)\s*[（(:：]?\s*(\p{Script=Han}.*)$/u);
  // «Voseo：在…» o «perro 狗»: la palabra y su explicación. «-AR动词…», «usted 按照 él…»: una frase entera
  const suelta = lat && (/^\s*[（(:：]/.test(raw.slice(lat[1].length)) || (/^\s/.test(raw.slice(lat[1].length)) && lat[2].length <= 12 && !/[a-z]/i.test(lat[2])));
  if (suelta && /[a-z]/i.test(lat[1])) return { k: clave(lat[1]), tr: lat[2].replace(/[）)]$/, ""), raw };
  return { k: "", tr: raw };
}
export function traducciones(esItems = [], zhItems = []) {
  const zs = zhItems.map(traducir);
  const mapa = new Map(zs.filter((z) => z.k).reverse().map((z) => [z.k, z.tr]));
  // Si la línea china empieza por otra palabra («PayPal提供…», «-AR动词»), esa palabra es parte de la frase: va entera
  return esItems.map((x, i) => (zs[i]?.k && [clave(x.raw ?? x.term), clave(x.term)].includes(zs[i].k) && zs[i].tr) || mapa.get(clave(x.raw ?? x.term)) || mapa.get(clave(x.term)) || (zs[i] && (!zs[i].k || zhItems.length === esItems.length) ? zs[i].raw || zs[i].tr : ""));
}

// «VERBOS -ER: quita la -ER, añade -E» → título y regla
export function partirTitulo(t) {
  const m = limpio(t).match(/^([^:]{3,44}):\s+(.{4,})$/);
  // «Verbos regulares (ej: HABLAR)»: los dos puntos de dentro del paréntesis no separan nada
  return m && !/\([^)]*$/.test(m[1]) ? [frase(m[1]), m[2].charAt(0).toUpperCase() + m[2].slice(1)] : [frase(t), null];
}
