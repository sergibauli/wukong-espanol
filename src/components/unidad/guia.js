// v34 · De la teoría de una clase a la guía que se estudia. Solo ordena y une; los datos no se tocan.
//   punto → { id, n, titulo, zh, idea, secciones: [{ id, titulo, zh, regla, bloques }] }
//   bloque → sub · p · tabla · pares · aviso · y las listas: defs, frases, vocab, pasos, cambio, conj, regla
// Reglas de unión, para que nada salga dos veces:
//   · dos listas que explican las mismas expresiones («Buenos días» al empezar y en la nota) → una fila con las dos explicaciones
//   · una frase de «Ejemplos» que ya está en el punto no se repite, y los ejemplos de la clase van con los del texto
//   · un verbo que ya está en la tabla de irregulares no sale además en la lista de los regulares
import { analizarTeoria, emparejar, soloEspanol } from "./teoria.js";
import { EJEMPLOS, HAN, clave, desnudo, frase, limpio, partirTitulo, sinParentesis, tipoLista, traducciones } from "./teoria-tipos.js";

const AVISOS = ["note", "tip", "error"];
const NOTA_SUELTA = /^(NOTAS?( IMPORTANTES?)?|IMPORTANTE|REGLA IMPORTANTE|OJO|ATENCIÓN|RECUERDA)$/i;
const SOLO_EJEMPLOS = /^EJEMPLOS?$/i;

// «Chao / Chau» se reconoce por cualquiera de sus formas
const formas = (t) => [clave(t), ...limpio(t).split(/\s*\/\s*/).map(clave)].filter(Boolean);

// «• Soy María. = 我是玛丽亚。» debajo de una línea
const subtitulos = (es, zh) => (es && zh?.length === es.length ? zh.map((l, i) => (clave(l.split(/\s*[=＝]\s*/)[0]) === clave(es[i]) ? limpio(l.split(/\s*[=＝]\s*/).slice(1).join(" = ")) : HAN.test(l) ? limpio(l) : "")) : null);

/** Cada lista, con su tipo, su rótulo y la traducción de cada línea ya emparejada. */
function preparar(pares) {
  let ej = false;
  let rotulo = null;
  return pares.map(([b, z]) => {
    if (b.type === "h") {
      ej = EJEMPLOS.test(b.text);
      rotulo = { es: b.text, zh: z?.text };
    } else if (AVISOS.includes(b.type)) ej = false;
    if (b.type !== "list" && b.type !== "pares") return { b, z, ej, rotulo };
    const trs = traducciones(b.items, z?.items);
    const iguales = z?.items?.length === b.items.length;
    const items = b.items.map((x, i) => ({ ...x, tr: trs[i] || (iguales ? limpio(z.items[i].raw ?? z.items[i].term) : ""), subZh: iguales ? subtitulos(x.sub, z.items[i].sub) : null, extra: [] }));
    // Sin pareja línea a línea, la traducción va entera al pie de la lista
    const zhPie = z?.items && !iguales && items.some((x) => !x.tr) ? z.items.map((x) => limpio(x.raw ?? x.term)) : null;
    if (zhPie) items.forEach((x) => (x.tr = ""));
    let tipo = b.type === "pares" ? "pares" : tipoLista(b, ej);
    // Una lista de palabras sueltas («comer», «beber») no es una conversación
    if (tipo === "frases" && items.every((x) => /^\p{L}+$/u.test(limpio(x.raw ?? x.term)))) tipo = "vocab";
    return { b, z, ej, rotulo, tipo, items, zhPie };
  });
}

/** Une lo que se repite dentro de un punto. */
function unir(partes) {
  const fuera = new Set();
  const listas = partes.filter((p) => p.items);
  listas.forEach((A, i) => {
    if (!["defs", "vocab", "pasos", "regla"].includes(A.tipo)) return;
    listas.slice(i + 1).forEach((B) => {
      if (fuera.has(B) || fuera.has(A) || !["defs", "pasos", "regla", "frases"].includes(B.tipo) || B.items.length < 2 || B.zhPie || !B.items.every((x) => x.def)) return;
      const sitio = B.items.map((x) => A.items.findIndex((y) => formas(y.term).some((f) => formas(x.term).includes(f))));
      const n = new Set(sitio.filter((k) => k >= 0)).size;
      if (n < sitio.length * 0.7 || n < A.items.length * 0.4) return;
      const rotulo = B.rotulo && !NOTA_SUELTA.test(limpio(B.rotulo.es)) ? { es: frase(B.rotulo.es), zh: limpio(B.rotulo.zh) } : null;
      B.items.forEach((x, k) => {
        if (sitio[k] < 0) A.items.push(x);
        else A.items[sitio[k]].extra.push({ es: x.def, sub: x.sub, subZh: x.subZh, tr: x.tr, rotulo });
      });
      A.cita ||= B.items.some((x) => x.cita);
      A.tipo = "defs";
      fuera.add(B);
    });
  });
  const celdas = partes.filter(({ b }) => b.type === "table").flatMap(({ b }) => b.rows.slice(1));
  const dichas = new Set();
  listas.forEach((p) => {
    if (fuera.has(p)) return;
    const antes = p.items.length;
    if (p.tipo === "cambio") p.items = p.items.filter((x) => !celdas.some((r) => desnudo(r[0]) === desnudo(x.term) && desnudo(r[1]) === desnudo(x.def)));
    if (["frases", "regla"].includes(p.tipo)) {
      const suyas = p.items.map((x) => desnudo(x.raw ?? x.term));
      if (p.ej && antes > 1) p.items = p.items.filter((x) => !dichas.has(desnudo(x.raw ?? x.term)));
      suyas.forEach((x) => dichas.add(x));
    }
    if (antes && !p.items.length) fuera.add(p);
  });
  // Un título que se queda sin nada debajo se va con lo suyo
  partes.forEach((p, i) => {
    if (!fuera.has(p) || partes[i - 1]?.b.type !== "h") return;
    const sigue = partes.slice(i + 1).find((x) => !fuera.has(x));
    if (!sigue || sigue.b.type === "h" || AVISOS.includes(sigue.b.type)) fuera.add(partes[i - 1]);
  });
  return partes.filter((p) => !fuera.has(p));
}

function bloqueDe({ b, z, tipo, items, zhPie, cita }) {
  if (items) return { tipo, items, zhPie, cita: cita || items.some((x) => x.cita) };
  if (b.type === "h") return { tipo: "sub", es: frase(b.text), zh: limpio(z?.text) };
  if (b.type === "p") return { tipo: "p", es: b.text, zh: limpio(z?.text) };
  if (b.type === "table") return { tipo: "tabla", filas: b.rows, zh: z?.rows };
  const iguales = z?.lines?.length === b.lines.length;
  return {
    tipo: "aviso",
    clase: b.type,
    titulo: b.titulo ? frase(b.titulo) : "",
    zh: limpio(z?.titulo),
    lineas: b.lines.map((es, k) => ({ es, zh: limpio(iguales ? z.lines[k] : k === b.lines.length - 1 ? (z?.lines || []).join(" ") : "") })),
  };
}

// «Nota importante», «Truco para recordar»…: el rótulo y lo que cuelga de él van juntos en un recuadro
const NOTA = /^(nota|importante|ojo\b|atención|recuerda|truco|consejo|regla importante|diferencia (importante|clave))/i;
function recuadros(bloques) {
  const salida = [];
  let caja = null;
  bloques.forEach((b, i) => {
    if (b.tipo === "sub" || b.tipo === "aviso") caja = null;
    if (b.tipo === "sub" && NOTA.test(b.es) && bloques[i + 1] && !["sub", "aviso"].includes(bloques[i + 1].tipo)) salida.push((caja = { tipo: "recuadro", titulo: b.es, zh: b.zh, bloques: [] }));
    else (caja?.bloques || salida).push(b);
  });
  return salida;
}

const abreSeccion = (b) => b.type === "h" && b.nivel === 1 && !EJEMPLOS.test(b.text);

export function puntoDe(original, n, tr) {
  const t = tr?.descripcion ? { ...original, descripcionChino: tr.descripcion, tituloChino: tr.titulo || original.tituloChino } : original;
  const partes = unir(preparar(emparejar(soloEspanol(analizarTeoria(t.descripcion)), analizarTeoria(t.descripcionChino))));

  // La idea del punto: su primera frase, o el rótulo que la dice («En español usamos diferentes saludos según el momento del día:»)
  let idea = null;
  const [p0, p1] = partes;
  if (p1 && (p0.b.type === "p" || (p0.b.type === "h" && p0.b.nivel === 2 && (p0.b.text.length > 32 || p1.b.type === "h")))) {
    if (desnudo(p0.b.text) !== desnudo(t.titulo)) idea = { es: p0.b.text, zh: limpio(p0.z?.text) };
    partes.shift();
  }

  const secciones = [];
  partes.forEach((p, i) => {
    const ultima = secciones.at(-1);
    if (abreSeccion(p.b) && partes[i + 1]) {
      const [titulo, regla] = partirTitulo(p.b.text);
      secciones.push({ titulo, regla, zh: limpio(p.z?.text), bloques: [] });
    } else if (ultima) ultima.bloques.push(bloqueDe(p));
    else secciones.push({ titulo: null, bloques: [bloqueDe(p)] });
  });

  secciones.forEach((s) => (s.bloques = recuadros(s.bloques)));

  // Los ejemplos de la clase que no estén ya en el texto
  const enCuerpo = new Set(partes.flatMap(({ b, items }) => (items ? items.flatMap((x) => [x.raw ?? x.term, sinParentesis(x.def)].map(desnudo)) : b.type === "table" ? b.rows.flat().map(desnudo) : [])));
  const deLaClase = new Map((t.ejemplos || []).map((e) => [desnudo(e.espanol), e.chino]));
  secciones.forEach((s) => s.bloques.forEach((b) => b.tipo === "frases" && b.items.forEach((x) => (x.tr ||= deLaClase.get(desnudo(x.raw ?? x.term)) || ""))));
  // El ejemplo ya está en una explicación o en una tabla: no se repite, pero su traducción se queda con él
  partes.forEach(({ items }) =>
    items?.forEach((x) => {
      const zh = x.def && deLaClase.get(desnudo(sinParentesis(x.def)));
      if (zh && !desnudo(x.tr).includes(desnudo(zh))) x.tr = x.tr ? `${x.tr} · ${zh}` : zh;
    }),
  );
  secciones.forEach((s) => s.bloques.forEach((b) => b.tipo === "tabla" && (b.ejemplos = deLaClase)));
  const nuevos = (t.ejemplos || []).filter((e) => !enCuerpo.has(desnudo(e.espanol))).map((e) => ({ term: e.espanol, raw: e.espanol, def: "", tr: e.chino, extra: [] }));
  if (nuevos.length) {
    const suyo = secciones.flatMap((s) => s.bloques.filter((b, i) => b.tipo === "frases" && !b.zhPie && s.bloques[i - 1]?.tipo === "sub" && SOLO_EJEMPLOS.test(s.bloques[i - 1].es))).at(-1);
    if (suyo) suyo.items = [...suyo.items, ...nuevos];
    else {
      // El error típico y el consejo cierran el punto, detrás de los ejemplos
      const s = secciones.at(-1);
      const cierre = [];
      while (s && s.bloques.length > 1 && s.bloques.at(-1).tipo === "aviso" && s.bloques.at(-1).clase !== "note") cierre.unshift(s.bloques.pop());
      // con su rótulo, si lo tenía
      if (cierre.length && s.bloques.length > 1 && s.bloques.at(-1).tipo === "sub") cierre.unshift(s.bloques.pop());
      secciones.push({ titulo: "Ejemplos", zh: "例句", bloques: [{ tipo: "frases", items: nuevos }, ...cierre] });
    }
  }
  return { id: t.id, n, titulo: limpio(t.titulo), zh: limpio(t.tituloChino), idea, secciones: secciones.map((s, i) => ({ ...s, id: `${n}-${i}`, punto: n })) };
}
