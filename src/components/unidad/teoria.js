// v23 · Convierte el texto de teoría de una unidad (con sus emojis, viñetas, «=» y tablas markdown) en bloques con jerarquía:
//   h (título de apartado) · p (párrafo) · pares (equivalencias «20 = veinte») · list (viñetas, con sub-viñetas)
//   table (tabla markdown) · note / tip / error (tablillas colgadas)
// El chino se analiza con la misma función para emparejar cada bloque con su traducción (mismo tipo y orden).

const BULLET = /^([•\-–*→✅▪◦·]|\d+(?:[.)]|º(?!\s*[=→]))(?=\s)|\p{Extended_Pictographic}️?)\s*/u;
const EMOJI_INICIAL = /^(\p{Extended_Pictographic}|️|‍|\s)+/u;
const NOTA = /^📌/u;
const ERROR = /^❌/u;
const CONSEJO = /^(💡|✅\s*CONSEJO|⭐)/u;
const TITULO_EMOJI = /^(🔹|🔸|📊|📖|📝|🎯|🗣️?|🧩|📚|🔑|⚠️?)/u;

// «20 = veinte», «Disculpe (usted) = Formal», «yo → hablo», «Masculino: veintiún años»
export function separar(texto) {
  // «"Buenos días" se usa hasta las 12:00» → la expresión y, aparte, cuándo se usa
  const cita = texto.match(/^["«“]([^"»”]{2,42})["»”]\s*(?:[=→:]\s*)?([^\s,;.)].{5,})$/);
  if (cita) return { term: cita[1].trim(), def: cita[2].charAt(0).toUpperCase() + cita[2].slice(1), cita: true };
  // «Irregulares: leer → leyendo, dormir → durmiendo»: el rótulo va hasta los dos puntos
  const m = texto.match(/^([^:：=→⇒]{5,40})[:：]\s([^'"«“¿].*\s(?:=|→|⇒)\s.+)$/) || texto.match(/^(.{1,60}?)\s(?:=|→|⇒)\s(.+)$/) || texto.match(/^(.{1,40}?)\s[–-]\s(.+)$/) || texto.match(/^([^:：]{2,36})[:：]\s(.+)$/);
  // «El siglo veinte (no "el vigésimo siglo")»: la aclaración es el cuerpo de la ficha, entera
  const nota = texto.match(/^([^()（）=→≠:]{2,45}?)\s+\((no\s.{6,})\)$/i);
  if (nota) return { term: nota[1], def: nota[2].charAt(0).toUpperCase() + nota[2].slice(1) };
  // Un guion dentro de un paréntesis no separa nada
  if (m && (m[1].match(/[(（]/g) || []).length > (m[1].match(/[)）]/g) || []).length) return { term: texto, def: "" };
  return m ? { term: m[1].trim(), def: m[2].trim() } : { term: texto, def: "" };
}
const esPar = (l) => /^[^:：]{1,40}?\s(=|→)\s.+$/.test(l) && l.length <= 90;
const limpiarTitulo = (l) => l.replace(EMOJI_INICIAL, "").replace(/[:：]\s*$/, "").trim();

export function analizarTeoria(texto) {
  const bloques = [];
  let cur = null;
  const cerrar = () => (cur = null);
  const lineas = String(texto || "")
    .replace(/：[ \t]*$/gm, ":")
    // Un «❌ ERROR COMÚN» o un «💡 CONSEJO» escrito a continuación, en la misma línea, lleva su propia tablilla;
    // el ❌ de «Yo estar comer» ❌ → «Estoy comiendo» ✅ no abre nada: dice que esa frase está mal
    .replace(/([.!?。！？»"”)）])[ \t]*(?=(?:💡|📌|❌(?!\s*[→(]))\s)/gu, "$1\n")
    .split("\n");
  for (const crudo of lineas) {
    const sangria = crudo.match(/^\s*/)[0].length;
    const l = crudo.trim();
    if (!l) {
      if (cur && !["list", "table", "pares"].includes(cur.type)) cerrar();
      continue;
    }
    // Tablas markdown
    if (l.startsWith("|")) {
      if (/^\|[\s|:-]+\|?$/.test(l)) continue;
      const celdas = l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (cur?.type !== "table") bloques.push((cur = { type: "table", rows: [] }));
      cur.rows.push(celdas);
      continue;
    }
    // 📌 TÍTULO: → subtítulo; 📌 texto largo → nota
    if (NOTA.test(l)) {
      const resto = l.replace(EMOJI_INICIAL, "").trim();
      if (/[:：]$/.test(resto) && resto.length <= 100) {
        bloques.push({ type: "h", nivel: 2, text: limpiarTitulo(resto) });
        cerrar();
      } else {
        const [cab, ...cuerpo] = resto.split(/[:：]\s/);
        bloques.push((cur = { type: "note", titulo: cuerpo.length && cab.length < 40 ? cab : "", lines: [cuerpo.length && cab.length < 40 ? cuerpo.join(": ") : resto].filter(Boolean) }));
      }
      continue;
    }
    // «✅ primera vez» y «❌ primer vez» dentro de un aviso son su ejemplo bueno y el malo, no avisos nuevos
    if (cur?.type === "error" && (/^✅/u.test(l) || (ERROR.test(l) && /^[✓✗]/.test(cur.lines.at(-1) || "")))) {
      cur.lines.push(`${ERROR.test(l) ? "✗" : "✓"} ${l.replace(EMOJI_INICIAL, "").replace(/^(in)?correcto:\s*|\s*\((in)?correcto\)$/gi, "")}`);
      continue;
    }
    if (ERROR.test(l) || CONSEJO.test(l)) {
      const tipo = ERROR.test(l) ? "error" : "tip";
      const resto = l.replace(EMOJI_INICIAL, "").replace(/^(ERROR(ES)? COMÚN(ES)?|CONSEJO|ATENCIÓN|OJO|TRUCO)\s*[:：]?\s*/i, "").trim();
      bloques.push((cur = { type: tipo, titulo: /[:：]$/.test(resto) ? limpiarTitulo(resto) : "", lines: resto && !/[:：]$/.test(resto) ? [resto] : [] }));
      continue;
    }
    if (cur && ["note", "error", "tip"].includes(cur.type)) {
      cur.lines.push(l.replace(BULLET, ""));
      continue;
    }
    // Títulos: «🔹 REGLA 1: …», «Las decenas en español:»
    if (TITULO_EMOJI.test(l) || (/[:：]$/.test(l) && l.length <= 80 && !BULLET.test(l))) {
      bloques.push({ type: "h", nivel: TITULO_EMOJI.test(l) ? 1 : 2, text: limpiarTitulo(l) });
      cerrar();
      continue;
    }
    // Sub-viñeta (sangrada) → cuelga del último punto de la lista
    if (sangria >= 2 && BULLET.test(l) && cur?.type === "list" && cur.items.length) {
      (cur.items[cur.items.length - 1].sub ||= []).push(l.replace(BULLET, ""));
      continue;
    }
    // «🚗 COCHE / AUTO / CARRO:» no es una palabra más: encabeza las que siguen
    if (sangria < 2 && BULLET.test(l) && /[:：]$/.test(l) && l.length <= 60 && !/^\d/.test(l)) {
      bloques.push({ type: "h", nivel: 2, text: limpiarTitulo(l.replace(BULLET, "")) });
      cerrar();
      continue;
    }
    if (BULLET.test(l)) {
      const ordenada = /^\d+[.º)]\s/.test(l);
      if (cur?.type !== "list") bloques.push((cur = { type: "list", ordenada, items: [] }));
      cur.items.push({ ...separar(l.replace(BULLET, "")), raw: l.replace(BULLET, ""), ...(ordenada && { n: parseInt(l, 10) }) });
      continue;
    }
    // Líneas seguidas tipo «20 = veinte» → tabla de equivalencias
    if (esPar(l)) {
      if (cur?.type !== "pares") bloques.push((cur = { type: "pares", items: [] }));
      cur.items.push({ ...separar(l), raw: l });
      continue;
    }
    if (/^\.\.\.|^…/.test(l) && cur?.type === "pares") {
      cur.items.push({ term: "…", def: "" });
      continue;
    }
    bloques.push(VEREDICTO.test(l) ? { type: "error", titulo: "", lines: [l] } : { type: "p", text: l });
    cerrar();
  }
  for (const b of bloques) if (b.lines) b.lines = b.lines.flatMap(partirAviso);
  return bloques;
}

// Yo estar comer ❌ → Estoy comiendo ✅. Y no se usa… → «✗ Yo estar comer», «✓ Estoy comiendo» y lo demás, sin perder qué está mal
const VEREDICTO = /»\s*❌/u;
const suelto = (s) => {
  const t = s.replace(/^[\s.,:;。：，；]*(→\s*)?/, "").replace(/\s*→\s*$/, "").replace(/\s*✅/gu, "").trim();
  return t && t.charAt(0).toUpperCase() + t.slice(1);
};
function veredictos(linea) {
  if (!VEREDICTO.test(linea)) return linea;
  // «Estoy fiebre» o «Soy resfriado» ❌ (traducción literal): están mal las dos, y la aclaración va debajo, sin tachar
  return linea
    .split(/((?:«[^»]+»\s*(?:o|或者?)\s*)?«[^»]+»\s*❌(?:\s*[(（][^)）]*[)）])?|(?<=→\s*)«[^»]+»\s*✅)/u)
    .flatMap((x, i) => {
      if (i % 2 === 0) return suelto(x);
      const nota = x.match(/[(（]([^)）]*)[)）]$/)?.[1];
      const citas = [...x.matchAll(/«([^»]+)»/g)].map((m) => `${/❌/u.test(x) ? "✗" : "✓"} ${m[1]}`);
      return nota ? [...citas, `${suelto(nota)}.`] : citas;
    })
    .filter(Boolean)
    .join("\n");
}

// «✗ Quizás que venga. ✓ Quizás venga. Después de «quizás» no se pone «que».» → mal, bien y por qué, cada cosa en su línea
function partirAviso(linea) {
  return veredictos(linea)
    .split(/\n|\s*(?=[✗✓]\s)/)
    .filter(Boolean)
    .flatMap((l) => {
      const m = l[0] === "✓" && l.match(/^(.+?[.!?…»)]+(?:\s\/\s.+?[.!?…»)]+)*)\s+(?=[A-ZÁÉÍÓÚÑ¿«])(.+)$/);
      return m ? [m[1], m[2]] : [l];
    });
}

/** Empareja cada bloque español con el bloque chino del mismo tipo y orden */
export function emparejar(es, zh) {
  const cuenta = {};
  const orden = es.map((b) => (cuenta[b.type] = (cuenta[b.type] ?? -1) + 1));
  const zhPorTipo = {};
  zh.forEach((b) => (zhPorTipo[b.type] ||= []).push(b));
  return es.map((b, i) => [b, zh[i] && zh[i].type === b.type ? zh[i] : zhPorTipo[b.type]?.[orden[i]] || null]);
}

// Glosas en inglés que arrastra la teoría («rojo (red)», «instituto: secondary school»): el alumno ve español y, si
// quiere, su traducción. Se reconocen por letras y finales que el español no tiene.
const LETRAS_INGLESAS = /w|k(?!g|m)|th|sh|gh|ck|ph|tt|ff|ss|pp|mm|dd|bb|zz|[aeo]ys?$|(?<!^)[bcfghmptvj]$|[^aeiouáéíóú]y$|tion|sion$|[rtnl]ed$|ings?$|[ptcklmdbg]s$/i;
const PALABRAS_INGLESAS = /^(red|blue|sky|light|tan|brown|hair|dark|skin|to|of|the|and|for|from|at|by|in|on|it|last|next|times?|day|month|year|he|she|his|hers|you|menu|extra|more|best|doctorate|clothes|online|bone|place|store|nurse|house|room|table|chair|plane|train|bike|bread|rice|wine|cheese|fire|water|price|cheap|name|age|people|smile|nose|face|leg|arm|hand|eyes?|exact|location|gas|meat|cured|global|circular|economy|there|this|every|each|good|palm|easter|monday|friday|sunday|april|awards|championship|spanish|only|christmas|eve|take|use|buy|create[dr]?|follow|account|describe|yourself|passport|control|security|check|movie|original|version|large|degrees|games|current|present|language|university|virtual|reality|success|pregnant|remember|disappointment|festival|film|false|friends|sports|season|ticket)$/i;
const FRASES_INGLESAS = /^(his\/hers\/yours.*|(nosotros - )?"?let's not"?|informal plural - spain|principal \/ director|(secondary school \/ )?high school( \/ sixth form)?|doctorate \/ phd|once a \w+|individual sports|internet vocabulary|hispanic day|april fools)$/i;
// Con una sola de estas palabras ya es español («red social», «pared con pared», «ciento once»)
const SENAL_ESPANOLA = /(^|[^a-z])(de|del|la|el|los|las|con|en|para|por|un|una|se|al|que|es|y|o|once|social|km|kg|pm|am|https?|pared|informal|formal)(?![a-z])/i;
const NEUTRAS = /^(hay|muy|soy|doy|voy|estoy|ley|rey|hoy|usted|internet|club|zoom|whatsapp|croac)$/i;
export function enIngles(texto) {
  const t = String(texto || "").replace(/^[¡¿\s]+/, "").trim();
  if (FRASES_INGLESAS.test(t)) return true;
  if (/^more formal$/i.test(t)) return true;
  // Sílabas («ON-ce»), terminaciones («com-»), fórmulas («he + participio») y siglas no son inglés
  if (/[áéíóúñü¿¡\u3400-\u9fff+]|[a-z]-[A-Z]|[A-Z]-[a-z]|-(\s|$|\/)/.test(t) || SENAL_ESPANOLA.test(t)) return false;
  // Un nombre propio («Instagram», «Wimbledon») no cuenta; sí «Good Friday»
  const w = (t.match(/[A-Za-z']{2,}/g) || []).filter((x) => !NEUTRAS.test(x) && !/^[A-Z]{2,}\d?$/.test(x));
  const inglesas = w.filter((x) => PALABRAS_INGLESAS.test(x) || (!/^[A-Z]/.test(x) && LETRAS_INGLESAS.test(x))).length;
  return w.length > 0 && inglesas / w.length > 0.5 && (!t.includes(" / ") || t.split(" / ").every((x) => enIngles(x) || w.length === 1));
}
const quitarParentesis = (t) => t.replace(/\s*\(([^()]+)\)/g, (todo, dentro) => (enIngles(dentro) ? "" : todo));

/** La teoría en español, sin glosas en inglés ni traducciones al chino («habitación = 房间»: esa sale al pedirla). */
export function soloEspanol(original) {
  const bloques = original.map((b) => (b.items ? { ...b, items: b.items.map((x) => (/[\u3400-\u9fff]/.test(x.def) ? { ...x, def: "", raw: x.term } : x)) } : b));
  // Los «falsos amigos» comparan las dos lenguas: ahí el inglés es la lección
  if (/falsos? amigos?|\binglés\b|\bingleses?\b/i.test(JSON.stringify(bloques))) return bloques;
  return bloques.map((b) => {
    if (b.type === "h") return { ...b, text: quitarParentesis(b.text) };
    if (b.type !== "list" && b.type !== "pares") return b;
    const items = b.items.map((x) => {
      const term = quitarParentesis(x.term);
      const sobra = x.def && !x.cita && !/→/.test(x.raw || "") && enIngles(x.def);
      const def = sobra ? "" : x.def && quitarParentesis(x.def);
      return { ...x, term, def, raw: sobra ? term : quitarParentesis(x.raw || "") || term, ...(x.sub && { sub: x.sub.map(quitarParentesis) }) };
    });
    return { ...b, items };
  });
}
