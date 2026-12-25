// v38 · Lo que cada escena saca del texto de la guía. No inventa nada: si el texto no trae materia bastante, no hay escena.
import { HAN, limpio, sinParentesis } from "../teoria-tipos.js";

const L = "(?<!\\p{L})", R = "(?!\\p{L})";
const palabra = (x, f = "iu") => new RegExp(`${L}(?:${x})${R}`, f);
const chino = (s) => limpio(s).replace(/\s+/g, " ");
/** La parte china de una traducción, sin aclaraciones: «病人（男）» → «病人». Las siglas pegadas al chino son suyas: «U盘», «T恤». */
export const zhCorto = (s) => (HAN.test(sinParentesis(chino(s))) ? sinParentesis(chino(s)) : (chino(s).match(/[（(]([^）)]+)[）)]/) || [])[1] || "").replace(/[（(][^）)]*[）)]?/g, "").replace(/^(?!.{0,40}?\b[A-Z]{1,3}\p{Script=Han})[^\p{Script=Han}\d]+/u, "").replace(/[。.！!]$/, "").trim();
export const puro = (s) => HAN.test(s) && !/[a-záéíóúñ]{2,}/i.test(s);
const bloques = (p) => p.secciones.flatMap((s) => s.bloques.map((b, i) => ({ b, s, sub: [...s.bloques.slice(0, i)].reverse().find((x) => x.tipo === "sub") })));
const texto = (x) => limpio(x.raw ?? x.term);

/** Frases enteras con su traducción. */
export function frasesDe(p, max = 100) {
  const vistas = new Set();
  return bloques(p).filter(({ b }) => b.tipo === "frases").flatMap(({ b, s }) => b.items.map((x) => ({ es: texto(x), zh: chino(x.tr), sec: s.id })))
    .filter(({ es, zh }) => !vistas.has(es) && vistas.add(es) && es.length <= max && /^[¿¡\p{Lu}]/u.test(es) && /[.!?…]$/.test(es) && !/[→=/()[\]✗✓❌—–"«»:;]|\.\.\.|…|[.!?]\s|^\S+$/.test(es) && puro(zh) && zh.length <= 48);
}

// ---------- Verbos: seis formas, vengan como vengan ----------
const PERSONA = /^(yo|tú|él|ella|usted|nosotros|vosotros|ellos|ustedes)(?:[/,\s]+(?:él|ella|usted|nosotras|vosotras|ellos|ellas|ustedes)(?!\p{L}))*\s+/iu;
const INF = /(?<!\p{L})(\p{L}{1,}(?:[aei]r|ír)(?:se)?)(?!\p{L})/iu;
const nombre = (...ts) => {
  for (const t of ts) {
    const s = limpio(t).replace(/-(?:AR|ER|IR)\b/g, "").replace(/\b(?:AR|ER|IR)\b(?=[/\s]|$)/g, (x) => (/ e IR|^IR$|verbo IR/i.test(limpio(t)) ? x : ""));
    const dentro = s.match(/\((\p{L}+(?:ar|er|ir|ír)(?:se)?)\)/iu) || s.match(/\bcon (\p{L}+(?:ar|er|ir|ír)(?:se)?)\b/iu);
    const m = dentro || s.match(/\bSER e IR\b/) || s.match(INF);
    if (m && !/^(ser|ir|estar) irregular/i.test(m[0])) return (m[1] || m[0]).toLowerCase();
  }
  return "";
};
// «me levanto»: cada palabra se parte por donde deja de ser igual en las seis formas
export function trocear(formas, inf = "") {
  const F = formas.map((f) => f.split(/\s+/));
  const n = F[0].length;
  if (F.some((f) => f.length !== n)) return formas.map((f) => [{ t: f, k: "u" }]);
  const cortes = Array.from({ length: n }, (_, i) => {
    const ps = F.map((f) => f[i]);
    if (ps.every((w) => w === ps[0])) return -1;
    let c = 0;
    while (ps.every((w) => c < w.length && w[c] === ps[0][c])) c++;
    // La raíz del infinitivo manda: «com-ía», no «comía-s»; «estuv-iera», no «estuvi-era». Si no llega a ella, la palabra cambia entera
    const r = inf.replace(/([aeií]r)(se)?$/, "");
    if (inf && ps.every((w) => w.startsWith(inf))) return inf.length;
    if (r.length >= 2 && ps.every((w) => w.startsWith(r))) return r.length;
    if (inf && c > 3 && ps[0][c - 1] === "i" && ps[0][c] === "e") c--;
    return c >= Math.max(2, inf ? r.length : 2) && (!inf || r.length >= 2) ? c : 0;
  });
  return F.map((f) => f.flatMap((w, i) => (cortes[i] < 0 ? [{ t: w, k: "n" }] : cortes[i] === 0 || cortes[i] >= w.length ? [{ t: w, k: "u" }] : [{ t: w.slice(0, cortes[i]), k: "d", pega: true }, { t: w.slice(cortes[i]), k: "u" }])));
}
const lista6 = (s) => {
  const f = limpio(s).split(/\s*,\s*/).map((x) => x.replace(/[.\s]+$/, "").toLowerCase());
  return f.length === 6 && f.every((x) => /^[\p{L}\s]{1,24}$/u.test(x)) ? f : null;
};
export function verbosDe(p) {
  const out = [];
  const mete = (inf, formas, sec) => {
    if (!inf || formas.length !== 6 || out.some((v) => v.nombre === inf)) return;
    const e = formas.map((f) => f.toLowerCase());
    if (e.some((f) => / de$/.test(f))) return;
    if (e[0] === "voy") inf = "ir";
    let base = [{ t: inf, k: "n" }];
    const raiz = trocear(e, inf)[0];
    const r = raiz.length === 2 && raiz[0].pega ? raiz[0].t : "";
    if (r && inf.startsWith(r) && inf.length > r.length) base = [{ t: r, k: "d", pega: true }, { t: inf.slice(r.length), k: "x" }];
    out.push({ nombre: inf, base, formas: trocear(e, inf), sec });
  };
  for (const { b, s, sub } of bloques(p)) {
    if (b.tipo === "conj" || b.tipo === "defs") b.items.forEach((x) => { const f = lista6(x.def || x.term); if (f) mete(x.def ? nombre(x.term) : nombre(sub?.es, s.titulo, p.titulo), f, s.id); });
    if (b.tipo === "frases" || b.tipo === "vocab") {
      const ps = b.items.map((x) => { const t = texto(x).replace(/\s*[（(].*$/, "").replace(/-\s+/g, ""); const m = t.match(PERSONA); return m && { p: m[1].toLowerCase(), f: t.slice(m[0].length).trim() }; });
      for (let i = 0; i + 6 <= ps.length; i++) {
        const seis = ps.slice(i, i + 6);
        if (seis.every(Boolean) && seis[0].p === "yo" && seis[1].p === "tú" && seis[3].p === "nosotros" && seis[4].p === "vosotros" && seis.every((x) => /^[\p{L}\s]{1,24}$/u.test(x.f))) mete(nombre(sub?.es, s.titulo, p.titulo, p.idea?.es), seis.map((x) => x.f), s.id);
      }
    }
  }
  return out;
}

// ---------- De una palabra a otra: chino → china, abrir → abierto ----------
function partir2(a, b) {
  let c = 0;
  while (c < a.length && c < b.length && a[c] === b[c]) c++;
  // En los verbos, o se conserva la raíz entera o la palabra es otra: abrir → abierto
  const raiz = /[aeií]r$/.test(a) && a.slice(0, -2);
  if (raiz) c = c >= raiz.length ? raiz.length : 0;
  if (c < 2) return [[{ t: a, k: "x" }], [{ t: b, k: "u" }]];
  const q = (w, k) => (c < w.length ? [{ t: w.slice(0, c), k: "d", pega: true }, { t: w.slice(c), k }] : [{ t: w, k: "d" }]);
  return [q(a, "x"), q(b, "u")];
}
const UNA = /^[\p{L}]{3,16}$/u;
const pareja = (s) => {
  const m = sinParentesis(limpio(s)).split(/\s*\/\s*/);
  if (m.length !== 2 || !m.every((x) => UNA.test(x)) || !/a$/i.test(m[1]) || /(a|[aeií]r)$/i.test(m[0])) return null;
  const llano = (x) => x.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return llano(m[0]).slice(0, 3) === llano(m[1]).slice(0, 3) ? m : null;
};
/** Parejas masculino / femenino. */
export function parejasDe(p) {
  const out = [];
  for (const { b, s } of bloques(p)) {
    if (!["cambio", "defs", "vocab", "regla", "pares"].includes(b.tipo)) continue;
    b.items.forEach((x) => {
      const linea = [[x.def || x.term, x.def ? x.term : x.tr, x.def ? "" : x.tr], ...(x.sub || []).map((t, i) => [t, x.subZh?.[i], x.subZh?.[i]])];
      if (x.def && UNA.test(limpio(x.term)) && UNA.test(limpio(x.def))) linea.unshift([`${x.term} / ${x.def}`, x.tr, x.tr]);
      linea.forEach(([t, rot, zh]) => {
        const m = pareja(t);
        if (!m || out.some((o) => o.nombre === m[0])) return;
        const [ma, fe] = partir2(m[0], m[1]);
        out.push({ nombre: m[0], pais: rot && !HAN.test(rot) && !/\d/.test(rot) ? limpio(rot) : "", zh: zhCorto(zh || x.tr || "").split(/[\s→/，,]/)[0], formas: [ma.map((q) => (q.k === "x" ? { ...q, k: "m" } : q)), fe.map((q) => (q.k === "u" ? { ...q, k: "f" } : q))], sec: s.id });
      });
    });
  }
  return out;
}
/** «hablar → ¡Habla!», «abrir → abierto». */
export function cambiosDe(p) {
  return bloques(p).filter(({ b }) => b.tipo === "cambio").flatMap(({ b, s }) => b.items.map((x) => {
    const a = limpio(x.term).toLowerCase();
    const m = limpio(x.def).match(/^([¡¿]?)((?:no\s)?)(\p{L}{2,16})([!?]?)$/iu);
    if (!UNA.test(a) || !/r(se)?$/.test(a) || !m) return null;
    const [de, aa] = partir2(a, m[3].toLowerCase());
    return { nombre: a, base: de.map((q) => (q.k === "d" && !q.pega ? { ...q } : q)), formas: [[...(m[2] ? [{ t: "no", k: "y" }] : []), ...aa]], voz: limpio(x.def), zh: zhCorto((String(x.tr).match(/[（(]([^）)]+)/) || [])[1] || ""), regla: s.regla || "", sec: s.id };
  }).filter(Boolean));
}

// ---------- Dos (o tres) opciones que se confunden: la frase pide una ----------
const SER = "soy|eres|es|somos|sois|son|era|eran|fue|fueron", ESTAR = "estoy|estás|está|estamos|estáis|están|estaba|estaban";
const NO_IA = "(?!día|días|todavía|maría|policía|compañía|tía|tías|alegría|categoría|garcía|energía|mía|mías|librería|cafetería|panadería|fría|vacía|economía|fotografía|tecnología|lucía|garantía|mayoría|sofía|psicología|geografía|dirá|autovía)";
const PART = "(?:me |te |se |nos |lo |la )?\\p{L}+(?:ado|ido|ído|to|cho)";
const IMPF = `(?!hab\\p{L}+ \\p{L}+(?:do|to|cho)(?!\\p{L}))${NO_IA}\\p{L}+(?:ía|ías|íamos|íais|ían)|\\p{L}{2,}(?:aba|abas|ábamos|abais|aban)|era|eras|eran|éramos|iba|ibas|iban`;
const INDEF = "(?!qué|porqué|café|bebé|papá|mamá|josé|además|olé)\\p{L}{2,}(?:é|ó|aste|iste|aron|ieron|jeron|imos)|fui|fuiste|fue|fuimos|fueron|vi|vio|di|dio|hice|hizo|tuve|tuvo|estuve|estuvo|vine|vino|quise|quiso|pude|pudo|puse|puso|dije|dijo|supe|supo";
const FUT = "\\p{L}{2,}r(?:é|ás|á|emos|éis|án)";
const op = (n, zh, re) => ({ n, zh, re });
// `ver`: la frase va entera y se pregunta por lo señalado. Se usa donde las dos formas podrían valer («mañana voy a estudiar», «mañana estudiaré»)
const OPCIONES = [
  { u: { 31: [1], 38: [1], 70: [1], 75: [0, 1, 2] }, ops: [op("ser", "本质", SER), op("estar", "状态", ESTAR)] },
  { u: { 76: [0, 1, 2] }, ops: [op("por", "原因·途经", "por"), op("para", "目的", "para")] },
  { u: { 82: [0, 1, 2] }, ops: [op("hay", "有", "hay"), op("está", "在（一个）", "está"), op("están", "在（多个）", "están")] },
  { u: { 42: [3], 86: [0] }, ver: true, ops: [op("imperfecto", "背景·习惯", IMPF), op("indefinido", "完成的动作", INDEF)] },
  { u: { 39: [3] }, ver: true, ops: [op("perfecto", "和现在有关", `(?:he|has|ha|hemos|habéis|han) ${PART}`), op("indefinido", "已结束的过去", INDEF)] },
  { u: { 48: [3] }, ver: true, ops: [op("pluscuamperfecto", "更早发生", `(?:había|habías|habíamos|habían) ${PART}`), op("indefinido", "之后发生", INDEF)] },
  { u: { 34: [3], 43: [3] }, ver: true, ops: [op("ir a + verbo", "计划", "(?:voy|vas|va|vamos|vais|van) a \\p{L}+[aeií]r"), op("futuro", "预测", FUT)] },
  { u: { 46: [3] }, ver: true, ops: [op("condicional", "会……（假设）", "(?!día)\\p{L}{2,}ría(?:s|mos|n)?"), op("futuro", "将会", FUT)] },
  { u: { 26: [1], 81: [0, 1, 2] }, ops: [op("gusta", "单数·动词", "gusta|encanta"), op("gustan", "复数", "gustan|encantan")] },
  { u: { 85: [0] }, ops: [op("duele", "单数", "duele"), op("duelen", "复数", "duelen")] },
  { u: { 33: [0, 1] }, ops: [op("más", "更", "más"), op("menos", "更不", "menos"), op("tan", "一样", "tan")] },
  { u: { 9: [1] }, ver: true, ops: [op("un día", "某一天", "el(?= (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo))"), op("cada semana", "每周", "los(?= (?:lunes|martes|miércoles|jueves|viernes|sábados|domingos))")] },
  { u: { 12: [1] }, ops: [op("primer · tercer", "+ 阳性名词", "primer|tercer"), op("primera · tercera", "+ 阴性名词", "primera|tercera")] },
  { u: { 14: [1] }, ops: [op("mi · tu · su", "一个（人）", "mi|tu|su"), op("mis · tus · sus", "多个（人）", "mis|tus|sus")] },
];
// «actual ≠ actual (real)» y debajo «actual = 当前的»: la palabra elige entre su sentido y el que engaña
function falsosDe(p) {
  const casos = [];
  const todos = bloques(p).filter(({ b }) => b.items);
  todos.forEach(({ b, s }) => b.tipo === "regla" && b.items.forEach((x) => {
    const m = texto(x).match(/^(\p{L}+)\s*≠/u);
    const mal = (chino(x.tr).match(/[（(]([^）)]+)[）)]$/) || [])[1];
    const par = m && todos.flatMap((t) => (t.b.tipo === "pares" ? t.b.items : [])).find((y) => limpio(y.term).toLowerCase() === m[1].toLowerCase());
    const bien = par && zhCorto(par.tr);
    if (!m || !mal || !bien || !puro(mal) || !puro(bien) || mal === bien) return;
    const i = casos.length % 3 === 1 ? 1 : 0;
    casos.push({ es: m[1], zh: "", i, antes: "", pieza: m[1], despues: "", ver: true, sec: s.id, ops: i ? [mal, bien] : [bien, mal] });
  }));
  return casos.length >= 4 ? { sentido: true, sec: casos[0].sec, ops: [{ n: "", i: 0 }, { n: "", i: 1 }], casos: casos.slice(0, 8) } : null;
}
export function puertasDe(puntos, k, unidad, usadas = new Set()) {
  if (unidad === 53) return falsosDe(puntos[k]);
  const o = OPCIONES.find((x) => x.u[unidad]?.includes(k));
  if (!o) return null;
  const banco = (ps) => ps.flatMap((p) => [...frasesDe(p, 70), ...bloques(p).filter(({ b }) => b.tipo === "defs").flatMap(({ b }) => b.items.flatMap((x) => (limpio(x.def).match(/[¿¡\p{Lu}][^.!?→/]+[.!?]/gu) || []).map((es) => ({ es: es.trim(), zh: "" }))).filter((f) => f.es.split(" ").length > 2 && !/[():,]/.test(f.es) && !/^(Se|No sé|Sé|Pregunto|Indica|Expresa|Cuando se)/.test(f.es)))]);
  const casos = [];
  // Primero las de este punto y, si no bastan, las demás de la unidad
  for (const f of [...banco([puntos[k]]), ...banco(puntos.filter((_, i) => i !== k))]) {
    const va = o.ops.map((x) => [...f.es.matchAll(new RegExp(`${L}(?:${x.re})${R}`, "giu"))]);
    if (va.flat().length !== 1 || usadas.has(f.es) || casos.some((c) => c.es === f.es)) continue;
    const i = va.findIndex((x) => x.length);
    const m = va[i][0];
    casos.push({ ...f, i, antes: f.es.slice(0, m.index), pieza: m[0], despues: f.es.slice(m.index + m[0].length) });
  }
  // Que salgan todas las puertas, alternadas
  const por = o.ops.map((_, i) => casos.filter((c) => c.i === i).slice(0, 4));
  if (por.filter((x) => x.length).length < 2) return null;
  const ops = o.ops.map((x, i) => ({ n: x.n, zh: x.zh, i })).filter((x) => por[x.i].length);
  const orden = [0, 1, 2, 3].flatMap((j) => por.map((x) => x[j]).filter(Boolean)).slice(0, 8);
  if (orden.length < 4) return null;
  orden.forEach((c) => usadas.add(c.es));
  return { ops, ver: o.ver, casos: orden };
}

// ---------- Mueble de boticario: palabras con su chino en la etiqueta ----------
export function cajonesDe(p) {
  const grupos = [];
  let sec = null;
  for (const { b, s, sub } of bloques(p)) {
    if (b.tipo !== "vocab") continue;
    const vistas = new Set(grupos.flatMap((g) => g.items.map((x) => x.es)));
    const items = b.items.map((x) => ({ es: sinParentesis(limpio(x.term)), zh: zhCorto(x.tr) })).filter((x) => x.es.length <= 26 && !/^[-…]|\.\.\.|→|=/.test(x.es) && puro(x.zh) && x.zh.length <= 9 && !vistas.has(x.es) && vistas.add(x.es));
    if (items.length < 3) continue;
    sec ??= s.id;
    const t = limpio(sub?.es || s.titulo || p.titulo);
    grupos.push({ t, zh: chino(sub?.es ? sub.zh : s.titulo ? s.zh : p.zh), items });
  }
  // Los grupos pequeños se juntan y los grandes se reparten en cuerpos de ocho cajones
  const cuerpos = [];
  for (const g of grupos) {
    const u = cuerpos.at(-1);
    if (u && u.items.length + g.items.length <= 8) { u.items.push(...g.items); u.t = u.zh = ""; }
    else for (let i = 0, n = Math.ceil(g.items.length / 8), c = Math.ceil(g.items.length / n); i < g.items.length; i += c) cuerpos.push({ ...g, items: g.items.slice(i, i + c) });
  }
  const total = cuerpos.reduce((n, c) => n + c.items.length, 0);
  return total >= 5 ? { sec, cuerpos: cuerpos.slice(0, 9) } : null;
}

// ---------- Faroles: el acertijo es la explicación y la respuesta va escrita en la seda ----------
export function farolesDe(p) {
  let sec = null;
  const items = [];
  for (const { b, s } of bloques(p)) {
    if (b.tipo !== "defs" && b.tipo !== "regla") continue;
    for (const y of b.items) {
      // «La paella es un plato de arroz…»: también es un acertijo
      const es = b.tipo === "regla" && !y.def && texto(y).match(/^((?:El|La|Los|Las) [\p{L}\s]{3,26}?) ((?:es|son) (?:un|una|el|la|unos|unas) .+)$/u);
      const x = es ? { ...y, term: es[1], def: es[2][0].toUpperCase() + es[2].slice(1).split(/(?<=\.)\s/)[0], tr: "" } : y;
      const t = sinParentesis(limpio(x.term)).replace(/[:.]$/, ""), d = limpio(x.def);
      if (!d || t.length > 30 || t.length < 2 || d.length > 120 || d.length < 3 || /^(in)?correcto|^\d|^[-–]|\.\.\.$|→/i.test(t) || /→/.test(d) || lista6(d) || /^[Yy]\s|^\(|^(También|O)\s/.test(d)) continue;
      if (items.some((y) => y.t === t || y.d === d)) continue;
      // Si la explicación dice la respuesta, se tapa
      const tapa = t.split(/\s+\/\s+/).reduce((q, y) => q.replace(palabra(y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu"), "____"), d);
      const zh = chino(x.tr).replace(/^[^：:]{1,20}[：:]\s*/, "");
      items.push({ t, d: tapa, zh: HAN.test(zh) ? zh : "" });
      sec ??= s.id;
    }
  }
  return items.length >= 3 ? { sec, items: items.slice(0, 9) } : null;
}

// ---------- Frases para montar y para escuchar ----------
// Las frases largas van por grupos de palabras: siete piezas como mucho, sin dejar suelto un artículo o una preposición
const FLOJA = /^(el|la|los|las|un|una|unos|unas|de|del|al|a|en|con|por|para|sin|y|e|o|que|se|me|te|le|nos|les|lo|mi|tu|su|mis|tus|sus|no|es|muy|más|ha|he|han)$/i;
export function piezasDeFrase(es) {
  const w = es.split(/\s+/);
  if (w.length <= 7) return w;
  const g = [];
  w.forEach((x) => (g.length && FLOJA.test(g.at(-1).split(" ").at(-1)) ? (g[g.length - 1] += ` ${x}`) : g.push(x)));
  while (g.length > 7) {
    let k = 0;
    for (let i = 1; i < g.length - 1; i++) if (g[i].length + g[i + 1].length < g[k].length + g[k + 1].length) k = i;
    g.splice(k, 2, `${g[k]} ${g[k + 1]}`);
  }
  return g;
}
// Primero las del apartado donde está la escena; si faltan, las de antes
const deAqui = (fs) => { const s = fs.at(-1).sec; return [...fs.filter((f) => f.sec === s), ...fs.filter((f) => f.sec !== s).reverse()].slice(0, 6); };
export function tiposDe(p) {
  const fs = frasesDe(p, 92).filter((f) => f.es.split(/\s+/).length >= 3).map((f) => ({ ...f, piezas: piezasDeFrase(f.es) })).filter((f) => f.piezas.every((x) => x.length <= 24));
  return fs.length >= 2 ? { sec: fs.at(-1).sec, frases: deAqui(fs) } : null;
}
export function campanaDe(p) {
  const vistas = new Set();
  const fs = frasesDe(p, 95).filter((f) => f.zh.length <= 32 && !vistas.has(f.zh) && vistas.add(f.zh));
  return fs.length >= 3 ? { sec: fs.at(-1).sec, frases: deAqui(fs) } : null;
}

// ---------- Lugar ----------
export const SITIOS = [
  ["encima", "encima d", "上面", /(?<!\p{L})(encima|sobre)(?!\p{L})/iu], ["debajo", "debajo d", "下面", /debajo/i], ["dentro", "dentro d", "里面", /dentro/i], ["delante", "delante d", "前面", /delante/i], ["detras", "detrás d", "后面", /detrás/i],
  ["izquierda", "a la izquierda d", "左边", /a la izquierda/i], ["derecha", "a la derecha d", "右边", /a la derecha/i], ["entre", "entre", "之间", /(?<!\p{L})entre(?!\p{L})/i], ["cerca", "cerca d", "附近", /(?<!\p{L})cerca/i], ["lejos", "lejos d", "很远", /lejos/i], ["alrededor", "alrededor d", "周围", /alrededor/i],
];
export function lugarDe(p) {
  if (!/preposici/i.test(p.titulo)) return null;
  const t = JSON.stringify(p.secciones);
  const hay = SITIOS.filter((x) => x[3].test(t));
  return hay.length >= 5 ? { sitios: hay.map((x) => x[0]) } : null;
}
// ---------- Series que dan la vuelta y ordinales ----------
export function ruedaDe(p) {
  const de = (re, n) => {
    for (const { b, s } of bloques(p)) {
      if (!b.items) continue;
      const v = b.items.map((x) => ({ es: sinParentesis(texto(x)).toLowerCase(), pron: (texto(x).match(/\(([^)]*-[^)]*)\)/) || [])[1] || "", zh: zhCorto(x.tr) })).filter((x) => re.test(x.es));
      if (v.length === n) return { sec: s.id, items: v };
    }
    return null;
  };
  return de(/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)$/, 7) || de(/^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)$/, 12);
}
export function torreDe(p) {
  for (const { b, s } of bloques(p)) {
    if (!b.items) continue;
    const v = b.items.map((x) => { const n = limpio(x.term).match(/^(\d{1,2})[ºª.]*$/), d = sinParentesis(limpio(x.def)).split(/\s*\/\s*/); return n && d.length === 2 && { n: Number(n[1]), m: d[0], f: d[1] }; }).filter(Boolean);
    if (v.length === 10) return { sec: s.id, items: v };
  }
  return null;
}
