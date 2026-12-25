// v38 · Tornillos: parte una palabra o una expresión corta en sílabas (reglas del español).
const FUERTES = "aeoáéó", VOCAL = /[aeiouáéíóúü]/i, GRUPOS = /^([pbfcgkt]r|[pbfcgk]l|dr|ch|ll|rr)$/i;
const esVocal = (l) => VOCAL.test(l);
/** ¿Dos vocales seguidas van en sílabas distintas? (hiato) */
const hiato = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); return "íú".includes(a) || "íú".includes(b) || (FUERTES.includes(a) && FUERTES.includes(b)); };

export function silabas(palabra) {
  const l = [...palabra], nucleos = [];
  for (let i = 0; i < l.length; i++) {
    const y = /y/i.test(l[i]) && i === l.length - 1 && i > 0 && esVocal(l[i - 1]); // «muy», «hoy»: la y final es vocal
    if (!esVocal(l[i]) && !y) continue;
    const q = l[i - 1] || "", muda = /u/i.test(l[i]) && /[qg]/i.test(q) && /[eéií]/i.test(l[i + 1] || ""); // que, gui
    const u = nucleos[nucleos.length - 1];
    if (u && u.fin === i - 1 && (u.muda || y || !hiato(l[u.fin], l[i]))) { u.fin = i; u.muda = false; } else nucleos.push({ ini: i, fin: i, muda });
  }
  if (nucleos.length < 2) return [palabra];
  const cortes = [0];
  for (let k = 1; k < nucleos.length; k++) {
    const a = nucleos[k - 1].fin + 1, b = nucleos[k].ini, n = b - a, dos = l.slice(b - 2, b).join("");
    cortes.push(n <= 1 ? a : GRUPOS.test(dos) ? b - 2 : b - 1);
  }
  return cortes.map((c, k) => l.slice(c, cortes[k + 1] ?? l.length).join(""));
}

/** «el médico» → { es, zh, sil: ["el","mé","di","co"] } · null si no sirve para el juego (de 2 a 4 tornillos, de 5 letras como mucho) */
export function pieza({ espanol, chino }) {
  const es = String(espanol || "").trim(), limpio = es.replace(/[¿?¡!.…,]/g, " ").replace(/\s+/g, " ").trim(), zh = String(chino || "").trim();
  if (!zh || !limpio || /[^a-záéíóúüñ ]/i.test(limpio)) return null;
  const sil = limpio.split(" ").flatMap(silabas);
  if (sil.length < 2 || sil.length > 4 || sil.some((s) => s.length > 5)) return null;
  return { es, zh, sil: sil.map((s) => s.toLowerCase()) };
}
