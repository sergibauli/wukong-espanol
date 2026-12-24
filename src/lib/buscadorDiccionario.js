// Buscador del diccionario: español (sin tildes, con erratas), chino y pinyin (completo o solo iniciales).
// Es puro (sin React ni DOM): pruebas en scripts/test-buscador.mjs.

export const sinTildes = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const limpia = (t) => sinTildes(t).replace(/[¿?¡!.,;:«»"()]/g, "").replace(/\s+/g, " ").trim();
const sinArticulo = (n) => n.replace(/^(el|la|los|las|un|una|unos|unas)\s+(?=\S)/, "");
const HANZI = /[\u3400-\u9fff]/;

/** Inicial de la palabra sin signos ni tildes; la Ñ se conserva. */
export function inicialDe(t) {
  const l = String(t || "").replace(/^[^\p{L}]+/u, "")[0] || "";
  return l.toUpperCase() === "Ñ" ? "Ñ" : sinTildes(l).toUpperCase();
}

/** Distancia de edición con intercambio de letras vecinas; corta en cuanto pasa de `max`. */
export function distancia(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let dos = [], una = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const fila = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(una[j] + 1, fila[j - 1] + 1, una[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, dos[j - 2] + 1);
      fila[j] = v;
      if (v < menor) menor = v;
    }
    if (menor > max) return max + 1;
    dos = una;
    una = fila;
  }
  return una[b.length];
}

// Letras que suenan igual en español: «ola» encuentra «hola», «beber» y «veber», «cocer» y «coser»
const sonido = (n) => n.replace(/h/g, "").replace(/v/g, "b").replace(/ll/g, "y").replace(/z/g, "s").replace(/c(?=[ei])/g, "s").replace(/g(?=[ei])/g, "j").replace(/qu/g, "k").replace(/c/g, "k");

const NIVELES = ["A1", "A2", "B1", "B2"];

export const partesZh = (zh) => zh.split(/\s*[/；]\s*/).filter(Boolean);
/** «房子» no es otra acepción si ya está «房子/家»: sus notas y ejemplos pasan a la que la contiene. */
function juntaUsos(usos) {
  const quedan = [];
  for (const u of usos) {
    const p = partesZh(u.zh), otra = usos.find((x) => x !== u && !x.ido && partesZh(x.zh).length > p.length && p.every((y) => partesZh(x.zh).includes(y)));
    if (!otra) { quedan.push(u); continue; }
    u.ido = true;
    otra.notas.push(...u.notas.filter((x) => !otra.notas.includes(x)));
    otra.ejemplos.push(...u.ejemplos.filter((x) => !otra.ejemplos.some((y) => y.es === x.es)));
    if (NIVELES.indexOf(u.k) < NIVELES.indexOf(otra.k)) otra.k = u.k;
  }
  return quedan;
}

/**
 * Junta las palabras de los tomos: una entrada por palabra, con sus acepciones (una por traducción distinta).
 * tomos: [["A1", [{ es, zh, explanation, theme, exampleEs, exampleZh }]], …] del nivel más bajo al más alto.
 * → [{ id, es, n, base, ini, k (nivel más bajo), niveles, temas, sitios («A1|Colores»), zhs, usos: [{ zh, k, notas, ejemplos, temas }] }]
 */
export function reunir(tomos) {
  const mapa = new Map();
  for (const [k, palabras] of tomos)
    for (const w of palabras) {
      const id = w.es.trim().toLowerCase();
      let e = mapa.get(id);
      if (!e) {
        const n = limpia(w.es);
        mapa.set(id, (e = { id, es: w.es.trim(), n, base: sinArticulo(n), ini: inicialDe(w.es), k, niveles: new Set(), temas: new Set(), sitios: new Set(), zhs: [], usos: [] }));
      }
      e.niveles.add(k);
      if (w.theme) (e.temas.add(w.theme), e.sitios.add(`${k}|${w.theme}`));
      let u = e.usos.find((x) => x.zh === w.zh);
      if (!u) (e.usos.push((u = { zh: w.zh, k, notas: [], ejemplos: [], tema: w.theme })), e.zhs.push(w.zh));
      if (w.explanation && w.explanation !== w.zh && !u.notas.includes(w.explanation)) u.notas.push(w.explanation);
      if (w.exampleEs && !u.ejemplos.some((x) => x.es === w.exampleEs)) u.ejemplos.push({ es: w.exampleEs, zh: w.exampleZh });
    }
  for (const e of mapa.values()) if (e.usos.length > 1) e.usos = juntaUsos(e.usos);
  return [...mapa.values()];
}

// [pinyin seguido, iniciales] de cada traducción de la entrada
function pinyinDe(e, pinyin) {
  if (e.pyDe !== pinyin) {
    e.pyDe = pinyin;
    e.py = e.zhs.map((zh) => pinyin[zh] || "").filter(Boolean).map((p) => [p.replace(/\s/g, ""), p.split(" ").map((x) => x[0] || "").join("")]);
  }
  return e.py;
}

/**
 * Busca en `entradas`. Devuelve { directas, segura, parecidas, enEjemplos }:
 * - directas: coinciden en español, chino o pinyin, de mejor a peor
 * - segura: la primera directa responde de verdad a lo escrito (se puede abrir sola)
 * - parecidas: erratas y palabras que lo llevan dentro («quizá buscabas»)
 * - enEjemplos: la forma escrita sale en su frase de ejemplo («hablo» → hablar)
 */
export function buscarPalabras(entradas, consulta, pinyin) {
  const q = limpia(consulta);
  const vacio = { directas: [], segura: false, parecidas: [], enEjemplos: [] };
  if (!q) return vacio;
  const enChino = HANZI.test(consulta);
  const qZh = consulta.replace(/\s/g, "");
  const qBase = sinArticulo(q) || q;
  // ü se teclea «ü», «v» o «u»
  const qPy = sinTildes(consulta.toLowerCase().normalize("NFC").replace(/[üǖǘǚǜ]/g, "v")).replace(/[\s']/g, ""), conV = qPy.includes("v");
  const soloPinyin = /^[ln]v/.test(qPy); // ninguna palabra española empieza así
  const hayPinyin = !enChino && !!pinyin && /^[a-z]+$/.test(qPy) && qPy.length > 1;
  const directas = [], dentro = [];
  const son = qBase.length > 2 ? sonido(qBase) : "";
  for (const e of entradas) {
    let r = 99;
    if (enChino) {
      for (const zh of e.zhs) r = Math.min(r, zh === qZh ? 0 : zh.startsWith(qZh) ? 1 : zh.includes(qZh) ? 2 : 99);
      if (r === 99 && e.usos.some((u) => u.notas.some((x) => x.includes(qZh)))) r = 6;
    } else {
      if (soloPinyin) r = 99;
      else if (e.n === q || e.base === qBase) r = 0;
      else if (e.base.startsWith(qBase)) r = 1;
      else if (e.n.startsWith(q)) r = 1.5;
      else if (e.n.includes(` ${qBase}`)) r = 3;
      else if (q.length > 2 && e.n.includes(qBase)) r = 5;
      if (r > 1 && son && !soloPinyin && (e.son ??= sonido(e.base)) === son) r = 0.8; // «ola» → hola
      if (r > 0.5 && hayPinyin)
        for (const [t, ini] of pinyinDe(e, pinyin)) {
          const todo = conV ? t : t.replace(/v/g, "u");
          if (todo === qPy) r = Math.min(r, 0.5);
          else if ((qPy.length > 2 || soloPinyin) && todo.startsWith(qPy)) r = Math.min(r, 2);
          else if (ini.length > 1 && ini === qPy) r = Math.min(r, 4);
          else if (qPy.length > 4 && todo.includes(qPy)) r = Math.min(r, 5);
        }
    }
    if (r < 99) (r === 5 && !enChino ? dentro : directas).push([r, (enChino ? e.zhs[0].length : e.n.length) + NIVELES.indexOf(e.k) * 2, e]);
  }
  const orden = (a, b) => a[0] - b[0] || a[1] - b[1];
  directas.sort(orden);
  const mejor = directas[0]?.[0] ?? 99;
  const res = { ...vacio, directas: directas.map((x) => x[2]), segura: enChino ? mejor < 99 : mejor < 2 || mejor === 3 || (mejor === 2 && (qPy.length > 3 || soloPinyin)) };
  if (enChino) return res;

  const flojas = mejor > 2 && !soloPinyin;
  if (flojas && qBase.length > 2) {
    const max = qBase.length > 7 ? 2 : 1, ya = new Set(res.directas);
    const cerca = [];
    for (const e of entradas) {
      if (ya.has(e)) continue;
      // La consulta puede estar a medio escribir: también se compara con el principio de la palabra
      const d = Math.min(
        distancia(qBase, e.base, max),
        e.base.length > qBase.length + 1 && qBase.length > 4 ? distancia(qBase, e.base.slice(0, qBase.length), 1) + 0.6 : 99,
        qBase.length > 4 && e.base.includes(" ") ? Math.min(...e.base.split(" ").filter((p) => p.length > 3).map((p) => distancia(qBase, p, 1) + 0.8), 99) : 99,
      );
      if (d <= max) cerca.push([d - (e.base[0] === qBase[0] ? 0.2 : 0), e.base.length, e]);
    }
    res.parecidas = cerca.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 12).map((x) => x[2]);
  }
  const vistas = new Set(res.parecidas);
  res.parecidas.push(...dentro.sort(orden).map((x) => x[2]).filter((e) => !vistas.has(e)).slice(0, 12));
  if (flojas && !qBase.includes(" ") && qBase.length > 2) {
    const ya = new Set([...res.directas, ...res.parecidas]);
    const palabra = new RegExp(`(?<![\\p{L}])${qBase.replace(/[^\p{L}\d-]/gu, "")}(?![\\p{L}])`, "u");
    for (const e of entradas) {
      if (ya.has(e)) continue;
      e.ej ??= sinTildes(e.usos.flatMap((u) => u.ejemplos.map((x) => x.es)).join(" "));
      if (e.ej.includes(qBase) && palabra.test(e.ej)) res.enEjemplos.push(e);
      if (res.enEjemplos.length >= 12) break;
    }
  }
  return res;
}

/** Trozo de `texto` (con tildes) que coincide con la consulta: [antes, coincide, después]; null si ninguno. */
export function trozo(texto, consulta) {
  const q = limpia(consulta);
  if (!q) return null;
  let i = sinTildes(texto).indexOf(q), largo = q.length;
  if (i < 0) {
    const b = sinArticulo(q);
    i = sinTildes(texto).indexOf(b);
    largo = b.length;
  }
  return i < 0 ? null : [texto.slice(0, i), texto.slice(i, i + largo), texto.slice(i + largo)];
}
