// v34 · Une el modelo con la bandeja: qué conectores aparecen de verdad en el texto y qué función cumple cada parte.
const letra = /[\p{L}\p{N}]/u;

/** Apariciones reales (texto igual, sin distinguir mayúsculas), las más largas primero y sin pisarse. */
function apariciones(texto, palabras) {
  const t = texto.toLowerCase(), libres = new Uint8Array(texto.length), out = [];
  for (const w of [...palabras].sort((a, b) => b.length - a.length)) {
    const q = w.toLowerCase();
    for (let i = t.indexOf(q); i >= 0; i = t.indexOf(q, i + 1)) {
      const f = i + q.length;
      if ((i && letra.test(t[i - 1]) && letra.test(q[0])) || (letra.test(t[f] || "") && letra.test(q.at(-1)))) continue;
      if (libres.subarray(i, f).some(Boolean)) continue;
      libres.fill(1, i, f);
      out.push({ i, f, palabra: w });
    }
  }
  return out.sort((a, b) => a.i - b.i);
}

/**
 * Modelo troceado en partes según la función (categoría de la bandeja) del primer conector de cada frase.
 * → { partes: [{ categoria: índice | null, trozos: [{ texto, clave?, conector? }] }], enTexto: Set de conectores de la bandeja }
 * `clave` es la palabra que se resalta; `conector`, la de la bandeja con la que enlaza (null si la bandeja no la tiene).
 */
export function leerModelo(tipo) {
  const bandeja = tipo.categories.flatMap((c, k) => c.items.map((it) => ({ palabra: it.word, k })));
  const deBandeja = (w) => {
    const q = w.toLowerCase();
    return bandeja.find((b) => b.palabra.toLowerCase() === q) || bandeja.filter((b) => q.includes(b.palabra.toLowerCase())).sort((a, b) => b.palabra.length - a.palabra.length)[0];
  };
  const texto = tipo.sampleText, marcas = apariciones(texto, new Set([...tipo.connectorsInText, ...bandeja.map((b) => b.palabra)]));
  const partes = [], enTexto = new Set();
  // frases: hasta . ! ? seguidos de espacio (la frase se queda con su espacio)
  const cortes = [...texto.matchAll(/[.!?]["”»]?\s+(?=[¿¡"“«]?\p{Lu})/gu)].map((m) => m.index + m[0].length);
  let ini = 0;
  for (const fin of [...cortes, texto.length]) {
    const trozos = []; let pos = ini, categoria = null;
    for (const m of marcas.filter((q) => q.i >= ini && q.f <= fin)) {
      const b = deBandeja(m.palabra);
      if (m.i > pos) trozos.push({ texto: texto.slice(pos, m.i) });
      trozos.push({ texto: texto.slice(m.i, m.f), clave: m.palabra, conector: b?.palabra || null });
      if (b) { enTexto.add(b.palabra); categoria ??= b.k; }
      pos = m.f;
    }
    if (pos < fin) trozos.push({ texto: texto.slice(pos, fin) });
    const ultima = partes.at(-1);
    if (ultima && (categoria === null || categoria === ultima.categoria)) ultima.trozos.push(...trozos);
    else partes.push({ categoria, trozos });
    ini = fin;
  }
  return { partes, enTexto };
}
