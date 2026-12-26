// El viaje del Rey Mono · 美猴王之旅 — tablero (espiral 8×8) y fábrica de preguntas de la unidad.
import { barajar, limpiar, sinAcentos, tieneChino, respuestaSeleccionar } from "./jbComun.jsx";

// ---------- Tablero ----------
export const LADO = 8; // tablero plano: cuadrícula 8×8 en espiral, 28 + 20 + 12 = 60 casillas; el centro 2×2 es la meta
export const META = 60;

/** Coordenadas [columna, fila] de las casillas 0…59 en espiral (sentido horario desde la esquina superior izquierda) */
export const CELDAS = (() => {
  const out = [];
  const anillo = (a, b) => {
    for (let c = a; c <= b; c++) out.push([c, a]);
    for (let f = a + 1; f <= b; f++) out.push([b, f]);
    for (let c = b - 1; c >= a; c--) out.push([c, b]);
    for (let f = b - 1; f > a; f--) out.push([a, f]);
  };
  anillo(0, 7);
  anillo(1, 6);
  anillo(2, 5);
  return out;
})();

/** Centro (en % del tablero) de una posición 0…60 */
export function centroDe(pos) {
  if (pos >= META) return { x: 50, y: 50 };
  const [c, f] = CELDAS[pos];
  return { x: ((c + 0.5) / LADO) * 100, y: ((f + 0.5) / LADO) * 100 };
}

/** Los cuatro mundos de la torre: 15 pasos cada uno, con un arco a la entrada. */
export const MUNDOS = [
  { desde: 0, sello: "山", es: "Monte de Flores y Frutos", zh: "花果山" },
  { desde: 15, sello: "水", es: "Cueva de la Cortina de Agua", zh: "水帘洞" },
  { desde: 30, sello: "火", es: "Montañas de Fuego", zh: "火焰山" },
  { desde: 45, sello: "天", es: "Palacio Celestial", zh: "天宫" },
];

// Casillas especiales (mezcla de oca y parchís, con temas del Viaje al Oeste)
const TIPOS = {
  salida: { sello: "山", es: "Monte de Flores y Frutos", zh: "花果山", corto: "Salida" },
  melocoton: { sello: "桃", es: "Melocotón de la inmortalidad", zh: "蟠桃", corto: "Melocotón" },
  nube: { sello: "云", es: "Nube voladora", zh: "筋斗云", corto: "Nube" },
  puente: { sello: "桥", es: "Puente", zh: "仙桥", corto: "Puente" },
  pagoda: { sello: "塔", es: "Pagoda (casilla segura)", zh: "宝塔 · 安全格", corto: "Pagoda" },
  linterna: { sello: "灯", es: "Linterna", zh: "灯笼", corto: "Linterna" },
  pozo: { sello: "井", es: "Pozo", zh: "古井", corto: "Pozo" },
  laberinto: { sello: "迷", es: "Laberinto", zh: "迷宫", corto: "Laberinto" },
  viento: { sello: "风", es: "Viento del demonio", zh: "妖风", corto: "Viento" },
  reto: { sello: "战", es: "Reto al rival", zh: "挑战对手", corto: "Reto" },
  hechizo: { sello: "定", es: "Hechizo de inmovilidad", zh: "定身法", corto: "Hechizo" },
  espejo: { sello: "换", es: "Espejo mágico", zh: "换位宝镜", corto: "Espejo" },
  cofre: { sello: "宝", es: "Cofre del tesoro", zh: "宝箱", corto: "Cofre" },
};
const casilla = (tipo, mas) => ({ tipo, ...TIPOS[tipo], ...mas });
export const ESPECIALES = {
  0: casilla("salida"),
  3: casilla("melocoton"),
  5: casilla("nube"),
  6: casilla("puente", { destino: 12 }),
  8: casilla("cofre"),
  10: casilla("pagoda"),
  12: casilla("puente", { fin: true }),
  13: casilla("nube"),
  16: casilla("linterna"),
  18: casilla("reto"),
  20: casilla("pagoda"),
  22: casilla("nube"),
  24: casilla("pozo"),
  26: casilla("hechizo"),
  28: casilla("laberinto", { destino: 21 }),
  31: casilla("cofre"),
  33: casilla("nube"),
  35: casilla("reto"),
  36: casilla("linterna"),
  38: casilla("pagoda"),
  40: casilla("espejo"),
  42: casilla("viento", { destino: 34 }),
  43: casilla("nube"),
  46: casilla("cofre"),
  48: casilla("pagoda"),
  50: casilla("linterna"),
  51: casilla("hechizo"),
  52: casilla("melocoton"),
  53: casilla("reto"),
  55: casilla("espejo"),
  56: casilla("pagoda"),
  57: casilla("viento", { destino: 49 }),
};
export const NUBES = Object.keys(ESPECIALES)
  .map(Number)
  .filter((n) => ESPECIALES[n].tipo === "nube");
export const esSegura = (pos) => pos === 0 || ESPECIALES[pos]?.tipo === "pagoda";
export const PREMIO_RETO = 3; // pasos que gana quien vence y pierde quien cae
export const RACHA_DOBLE = 3; // cada tantos aciertos seguidos, el dado vale doble

/** Reglas de cada casilla especial (para la ayuda y la leyenda) */
export const REGLAS_CASILLAS = [
  { tipo: "reto", sello: "战", es: "Reto: duelo de dados. Gana el número más alto y, si empatáis, se repite. Quien gana avanza 3 y el otro retrocede 3.", zh: "挑战：掷骰子对决，点数大的赢，平局重掷。赢家前进3格，输家后退3格。" },
  { tipo: "hechizo", sello: "定", es: "Hechizo: tu rival más cercano pierde un turno.", zh: "定身法：离你最近的对手停一回合。" },
  { tipo: "espejo", sello: "换", es: "Espejo: si aciertas, cambias de sitio con quien va primero. Si ya vas en cabeza, avanzas 2.", zh: "宝镜：答对就和领先者互换位置；你已领先就前进2格。" },
  { tipo: "cofre", sello: "宝", es: "Cofre: dado doble, un melocotón o 3 pasos más.", zh: "宝箱：双倍骰子、蟠桃或前进3格。" },
  { tipo: "nube", sello: "云", es: "Nube voladora: vuelas a la siguiente nube y vuelves a jugar.", zh: "筋斗云：飞到下一朵云，再玩一次。" },
  { tipo: "puente", sello: "桥", es: "De puente a puente: del 6 al 12 y vuelves a jugar.", zh: "仙桥：从6号飞到12号，再玩一次。" },
  { tipo: "linterna", sello: "灯", es: "Linterna: responde otra pregunta; si aciertas, tiras otra vez.", zh: "灯笼：再答一题，答对就再掷一次。" },
  { tipo: "pozo", sello: "井", es: "Pozo: para salir necesitas acertar una pregunta extra en tu próximo turno.", zh: "古井：下回合要先答对一道额外的题才能出来。" },
  { tipo: "laberinto", sello: "迷", es: "Laberinto: pregunta extra; si fallas, te pierdes y vuelves al 21.", zh: "迷宫：额外一题，答错就迷路，退回21号。" },
  { tipo: "viento", sello: "风", es: "Viento del demonio: te hace retroceder (42 → 34, 57 → 49).", zh: "妖风：把你吹回去（42→34，57→49）。" },
  { tipo: "melocoton", sello: "桃", es: "Melocotón de la inmortalidad: te protege del próximo viento.", zh: "蟠桃：保护你躲过下一阵妖风。" },
  { tipo: "pagoda", sello: "塔", es: "Pagoda: casilla segura. Aquí nadie te hace retroceder ni te hechiza.", zh: "宝塔：安全格，不会被赶走，也不会被定住。" },
];

// ---------- Fábrica de preguntas ----------
const ARTICULO = /^(el|la|los|las|un|una|unos|unas)\s+(.+)$/i;
const DEFINIDOS = ["el", "la", "los", "las"];
const INDEFINIDOS = ["un", "una", "unos", "unas"];
const PRONOMBRES = /^\s*[•·\-]?\s*(yo|tú|él\/ella\/usted|él\/ella|nosotros\/as|nosotros|vosotros\/as|vosotros|ellos\/ellas\/ustedes|ellos\/as|ellos\/ellas)\s*[:→=]?\s*([a-záéíóúüñ*]+(?: [a-záéíóúüñ*]+)?)\s*(?:$|[=(（,·]|\s-\s)/i;
const PERSONAS = ["yo", "tú", "él/ella/usted", "nosotros/as", "vosotros/as", "ellos/ellas/ustedes"];
const PERSONA_ZH = ["我", "你", "他/她/您", "我们", "你们", "他们/她们/您们"];
const PERSONAS_GUSTAR = ["a mí", "a ti", "a él/ella/usted", "a nosotros/as", "a vosotros/as", "a ellos/ellas/ustedes"]; // «yo me gusta» no se dice
const personaDe = (p) => {
  const t = p.toLowerCase();
  if (t === "yo") return 0;
  if (t === "tú") return 1;
  if (t.startsWith("él")) return 2;
  if (t.startsWith("nosotros")) return 3;
  if (t.startsWith("vosotros")) return 4;
  return 5;
};

// Presente de verbos muy frecuentes: solo se preguntan si la teoría de la unidad trae la conjugación entera (ver `conjugaEntero`)
const VERBOS_BASE = {
  ser: ["soy", "eres", "es", "somos", "sois", "son"],
  estar: ["estoy", "estás", "está", "estamos", "estáis", "están"],
  tener: ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"],
  ir: ["voy", "vas", "va", "vamos", "vais", "van"],
  hablar: ["hablo", "hablas", "habla", "hablamos", "habláis", "hablan"],
  comer: ["como", "comes", "come", "comemos", "coméis", "comen"],
  vivir: ["vivo", "vives", "vive", "vivimos", "vivís", "viven"],
  hacer: ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"],
  querer: ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"],
  poder: ["puedo", "puedes", "puede", "podemos", "podéis", "pueden"],
  llamarse: ["me llamo", "te llamas", "se llama", "nos llamamos", "os llamáis", "se llaman"],
  gustar: ["me gusta", "te gusta", "le gusta", "nos gusta", "os gusta", "les gusta"],
  trabajar: ["trabajo", "trabajas", "trabaja", "trabajamos", "trabajáis", "trabajan"],
  estudiar: ["estudio", "estudias", "estudia", "estudiamos", "estudiáis", "estudian"],
  venir: ["vengo", "vienes", "viene", "venimos", "venís", "vienen"],
  salir: ["salgo", "sales", "sale", "salimos", "salís", "salen"],
};
const VERBO_ZH = { ser: "是", estar: "在/处于", tener: "有", ir: "去", hablar: "说", comer: "吃", vivir: "住", hacer: "做", querer: "想要", poder: "能", llamarse: "叫…名字", gustar: "喜欢", trabajar: "工作", estudiar: "学习", venir: "来", salir: "出去" };

const corta = (t, max = 40) => limpiar(t).length <= max;
const zhONada = (t) => (tieneChino(t) ? limpiar(t) : "");

function opcionesCon(correcta, distractores, n = 4) {
  const vistos = new Set([sinAcentos(correcta)]);
  const otras = [];
  for (const d of barajar(distractores)) {
    const k = sinAcentos(d);
    if (!k || vistos.has(k)) continue;
    vistos.add(k);
    otras.push(limpiar(d));
    if (otras.length >= n - 1) break;
  }
  return otras.length >= 1 ? barajar([limpiar(correcta), ...otras]) : null;
}

/** Tablas de conjugación de la teoría («yo hablo / tú hablas…») */
function tablasDeTeoria(teoria) {
  const tablas = [];
  for (const t of teoria || []) {
    let actual = null;
    for (const linea of String(t?.descripcion || "").split("\n")) {
      const m = linea.match(PRONOMBRES);
      if (!m) continue;
      const forma = m[2].replace(/\*/g, "").toLowerCase();
      if (forma.length < 2 || /-\s*$/.test(m[2])) continue;
      const p = personaDe(m[1]);
      if (!actual || p === 0 || actual.formas[p]) {
        actual = { titulo: limpiar(t.titulo), formas: [] };
        tablas.push(actual);
      }
      actual.formas[p] = forma;
    }
  }
  return tablas.filter((t) => t.formas.filter(Boolean).length >= 4);
}

// Palabras de relleno: no se les pone un hueco salvo que la unidad las enseñe como entrada propia («por», «más»…)
const DE_RELLENO = new Set("unos unas una uno los las del con sin por para que qué como cómo más muy esta este esto está hay son ser fue mis tus sus nos les ".trim().split(" "));
const singular = (w) => (/[^aeiouáéíóú]es$/.test(w) ? w.slice(0, -2) : /[aeiouáéíóú]s$/.test(w) ? w.slice(0, -1) : w);

/** Palabras que la unidad enseña (vocabulario y tablas de su teoría), sueltas y en minúscula */
function palabrasEnsenadas(vocab, tablas) {
  const out = new Set();
  const poner = (texto, relleno) => {
    for (const w of texto.toLowerCase().match(/[a-záéíóúüñ]+/g) || []) if (w.length >= 3 && (relleno || !DE_RELLENO.has(w))) out.add(w);
  };
  for (const v of vocab) for (const parte of v.es.split(/\s*[/,]\s*/)) poner(parte, !parte.includes(" "));
  for (const t of tablas) for (const f of t.formas) if (f && !f.includes(" ")) poner(f, false);
  return out;
}

/** ¿La teoría trae las seis formas juntas (en siete líneas seguidas)? Que salgan sueltas en frases de ejemplo no es enseñar el verbo */
function conjugaEntero(teoria, formas) {
  const busca = formas.map((f) => new RegExp(`(^|[^a-záéíóúüñ])${f}(?![a-záéíóúüñ])`));
  return (teoria || []).some((t) => {
    const lineas = String(t?.descripcion || "").toLowerCase().split("\n");
    return lineas.some((_, i) => {
      const trozo = lineas.slice(i, i + 7).join("\n");
      return busca.every((b) => b.test(trozo));
    });
  });
}

// Preguntas sobre la lectura de la unidad: en el juego no se ve el texto y no se pueden contestar
const SOBRE_LECTURA = /\b(según|en|de) (el texto|la lectura)\b|\bel texto (dice|aconseja|recomienda|menciona)\b|文中|课文|(根据|按照)(文章|阅读|短文)|文章(说|建议)|阅读中/i;
const seEntiende = (...textos) => !SOBRE_LECTURA.test(textos.filter(Boolean).join(" "));

// Los «errores típicos» llevan marcas para el profesor (asterisco, notas en chino) que delatarían la respuesta
const sinMarcas = (t) => limpiar(limpiar(t).replace(/\*/g, "").replace(/[(（][^()（）]*[一-鿿][^()（）]*[)）]?/g, "").replace(/([.?!]) \/ .*$/, "$1"));

/**
 * Crea las preguntas de la unidad. `plus` = datos de src/data/plus/modulo-N.json (o null).
 * Cada pregunta: { tipo, sello, es, zh, opciones, correcta, audio, escuchar?, explicacion (zh), clave }
 */
export function crearPreguntas(c, plus) {
  // Todo sale de la unidad: nunca se completa con palabras de otras
  const vocab = (c.vocabulario || []).map((v) => ({ es: limpiar(v.espanol), zh: limpiar(v.chino) })).filter((v) => v.es && v.zh && tieneChino(v.zh) && corta(v.es, 36));
  const es = vocab.map((v) => v.es);
  const zh = vocab.map((v) => v.zh);
  const grupos = {};
  const add = (p) => {
    if (!p || !p.opciones) return;
    // Al responder no cuentan mayúsculas ni tildes: «Lunes» al lado de «lunes» serían dos respuestas buenas
    p.opciones = p.opciones.filter((o) => o === p.correcta || sinAcentos(o) !== sinAcentos(p.correcta));
    if (p.opciones.length < 2) return;
    if (!p.opciones.some((o) => sinAcentos(o) === sinAcentos(p.correcta))) return;
    // Lo que se guarda en el pergamino y en el repaso final: la palabra de la unidad o, si no hay, la respuesta en español
    p.palabra ||= { es: tieneChino(p.correcta) ? p.audio || "" : p.correcta, zh: "" };
    if (!p.audio && /_{2,}/.test(p.es) && !tieneChino(p.correcta)) p.repaso ||= { es: limpiar(p.es.replace(/_{2,}/, p.correcta)), zh: p.palabra.zh };
    p.repaso ||= { es: p.audio || (tieneChino(p.correcta) ? p.es : p.correcta), zh: p.palabra.zh };
    p.clave = sinAcentos(`${p.tipo}|${p.es}|${p.correcta}`);
    (grupos[p.tipo] ||= []).push(p);
  };

  // Traducir (es → zh) y decir (zh → es)
  for (const v of vocab) {
    add({ palabra: { es: v.es, zh: v.zh }, tipo: "traducir", sello: "译", es: `¿Qué significa «${v.es}»?`, zh: "这个词是什么意思？", opciones: opcionesCon(v.zh, zh), correcta: v.zh, audio: v.es, explicacion: `«${v.es}» 的意思是「${v.zh}」。` });
    add({ palabra: { es: v.es, zh: v.zh }, tipo: "decir", sello: "说", es: `¿Cómo se dice «${v.zh}» en español?`, zh: "用西班牙语怎么说？", opciones: opcionesCon(v.es, es), correcta: v.es, audio: v.es, explicacion: `「${v.zh}」用西班牙语说 «${v.es}»。` });
    // Escuchar y elegir (lo que oyes o su significado)
    if (Math.random() < 0.5) add({ palabra: { es: v.es, zh: v.zh }, tipo: "escuchar", sello: "听", es: "Escucha y elige lo que oyes", zh: "听录音，选出你听到的词", opciones: opcionesCon(v.es, es), correcta: v.es, audio: v.es, escuchar: true, explicacion: `你听到的是 «${v.es}»（${v.zh}）。` });
    else add({ palabra: { es: v.es, zh: v.zh }, tipo: "escuchar", sello: "听", es: "Escucha y elige el significado", zh: "听录音，选出正确的意思", opciones: opcionesCon(v.zh, zh), correcta: v.zh, audio: v.es, escuchar: true, explicacion: `你听到的是 «${v.es}»，意思是「${v.zh}」。` });
  }

  // Artículo correcto
  for (const v of vocab) {
    const m = v.es.match(ARTICULO);
    if (!m || m[2].split(" ").length > 3 || /^(más|menos)$/i.test(m[2])) continue; // «el más / la más» sirve con cualquiera
    const art = m[1].toLowerCase();
    const def = DEFINIDOS.includes(art);
    const serie = def ? DEFINIDOS : INDEFINIDOS;
    const genero = /^(la|las|una|unas)$/.test(art) ? "阴性" : "阳性";
    const numero = /s$/.test(art) ? "复数" : "单数";
    add({ palabra: { es: v.es, zh: v.zh }, tipo: "articulo", sello: "冠", es: `Elige el artículo: ___ ${m[2]}`, zh: `选择正确的冠词（${v.zh}）`, opciones: [...serie], correcta: art, audio: v.es, explicacion: `«${m[2]}» 是${genero}${numero}，所以用 «${art}»：${v.es}（${v.zh}）。` });
  }

  // Conjugar: solo lo que la teoría de la unidad conjuga
  const tablas = tablasDeTeoria(c.teoria);
  for (const [inf, formas] of Object.entries(VERBOS_BASE)) {
    const hecha = tablas.find((t) => formas.every((f, i) => t.formas[i] === f));
    if (hecha) Object.assign(hecha, { infinitivo: inf, verboZh: VERBO_ZH[inf] });
    else if (conjugaEntero(c.teoria, formas)) tablas.push({ titulo: inf, formas, verboZh: VERBO_ZH[inf], infinitivo: inf });
  }
  for (const t of tablas) {
    const quien = t.infinitivo === "gustar" ? PERSONAS_GUSTAR : PERSONAS;
    const llenas = t.formas.map((f, i) => (f ? i : -1)).filter((i) => i >= 0);
    for (const p of barajar(llenas).slice(0, 3)) {
      const pista = llenas.filter((i) => i !== p).slice(0, 2).map((i) => `${quien[i].split("/")[0]} ${t.formas[i]}`).join(" · ");
      const correcta = t.formas[p];
      const opciones = opcionesCon(correcta, t.formas.filter(Boolean));
      const verbo = t.infinitivo ? `«${t.infinitivo}»${t.verboZh ? `（${t.verboZh}）` : ""}` : `«${t.titulo}»`;
      add({
        tipo: "conjugar",
        sello: "变",
        es: `Conjuga ${t.infinitivo ? `«${t.infinitivo}»` : "el verbo"}: ${quien[p]} ___`,
        zh: `动词变位（${pista}）→ ${PERSONA_ZH[p]}`,
        opciones,
        correcta,
        audio: `${quien[p].split("/")[0]} ${correcta}`,
        explicacion: `${verbo}${t.infinitivo ? " 的现在时" : ""}：${quien[p]} → ${correcta}。完整变位：${t.formas.map((f, i) => (f ? `${quien[i].split("/")[0]} ${f}` : "")).filter(Boolean).join("，")}。`,
      });
    }
  }

  // Completar (ejercicios de la unidad y huecos del plus)
  const huecos = [];
  for (const e of c.ejercicios?.completar || []) {
    if (!seEntiende(e?.pregunta, e?.preguntaChino) || !/_{2,}/.test(e?.pregunta || "") || !e?.respuestaCorrecta || !corta(e.respuestaCorrecta, 26)) continue;
    huecos.push({ frase: limpiar(e.pregunta), zh: zhONada(e.preguntaChino) !== limpiar(e.pregunta) ? zhONada(e.preguntaChino) : "", r: limpiar(e.respuestaCorrecta), exp: zhONada(e.explicacion) || zhONada(e.pista) });
  }
  for (const h of plus?.huecos || []) {
    if (!seEntiende(h?.frase) || !/_{2,}/.test(h?.frase || "") || !h?.respuesta || !corta(h.respuesta, 26)) continue;
    huecos.push({ frase: limpiar(h.frase), zh: "", r: limpiar(h.respuesta), exp: zhONada(h.pistaZh) });
  }
  const respuestasHuecos = huecos.map((h) => h.r);
  for (const h of huecos) {
    const largo = h.r.split(" ").length;
    const ops = opcionesCon(h.r, [...respuestasHuecos, ...es.filter((x) => Math.abs(x.split(" ").length - largo) <= 1)]);
    const completa = h.frase.replace(/_{2,}/, h.r);
    add({ tipo: "completar", sello: "填", es: h.frase, zh: h.zh || "填空：选出正确答案", opciones: ops, correcta: h.r, audio: completa, explicacion: `${h.exp ? `${h.exp} ` : ""}正确的句子：«${completa}»` });
  }

  // Elegir (seleccionar de la unidad + banco del plus)
  for (const e of c.ejercicios?.seleccionar || []) {
    const correcta = limpiar(respuestaSeleccionar(e));
    const opciones = [...new Set((e.opciones || []).map(limpiar).filter(Boolean))]; // algunos ejercicios repiten una opción
    if (!correcta || opciones.length < 2 || opciones.some((o) => o.length > 60) || !seEntiende(e.pregunta, e.preguntaChino)) continue;
    const resto = opciones.filter((o) => sinAcentos(o) !== sinAcentos(correcta)).slice(0, 3);
    const pes = limpiar(e.pregunta);
    const pzh = limpiar(e.preguntaChino);
    const soloZh = tieneChino(pes);
    add({ tipo: "elegir", sello: "选", es: soloZh ? "Elige la respuesta correcta" : pes, zh: soloZh ? pes : pzh && pzh !== pes ? pzh : "选择正确答案", opciones: barajar([correcta, ...resto]), correcta, audio: tieneChino(correcta) ? "" : correcta, explicacion: zhONada(e.explicacion) || `正确答案是 «${correcta}»。` });
  }
  for (const b of plus?.banco || []) {
    const todas = (b?.opciones || []).map(limpiar);
    const correcta = typeof b?.correcta === "number" ? todas[b.correcta] : limpiar(b?.correcta);
    const opciones = [...new Set(todas.filter(Boolean))];
    if (!correcta || opciones.length < 2 || opciones.some((o) => o.length > 60) || !b.pregunta || !seEntiende(b.pregunta, b.preguntaZh)) continue;
    add({ tipo: "elegir", sello: "选", es: limpiar(b.pregunta), zh: zhONada(b.preguntaZh) || "选择正确答案", opciones: barajar(opciones.slice(0, 4).includes(correcta) ? opciones.slice(0, 4) : [correcta, ...opciones.filter((o) => o !== correcta).slice(0, 3)]), correcta, audio: tieneChino(correcta) ? "" : correcta, explicacion: zhONada(b.explicacionZh) || `正确答案是 «${correcta}»。` });
  }

  // Errores típicos del plus: ¿cuál está bien?
  for (const e of plus?.errores || []) {
    const correcta = sinMarcas(e?.correcto);
    const mala = sinMarcas(e?.incorrecto);
    // Algunas parejas de los datos son la misma frase dos veces: no hay nada que elegir
    if (!correcta || !mala || !corta(correcta, 60) || sinAcentos(correcta) === sinAcentos(mala)) continue;
    add({ tipo: "error", sello: "错", es: "¿Qué frase es correcta?", zh: "哪个句子是正确的？", opciones: barajar([correcta, mala]), correcta, audio: correcta, explicacion: zhONada(e.explicacionZh) || `正确的是 «${correcta}»。` });
  }

  // Verdadero o falso
  for (const e of c.ejercicios?.verdaderoFalso || []) {
    if (typeof e?.respuestaCorrecta !== "boolean" || !e.pregunta || !corta(e.pregunta, 110) || !seEntiende(e.pregunta, e.preguntaChino)) continue;
    const pes = limpiar(e.pregunta);
    const soloZh = tieneChino(pes);
    const correcta = e.respuestaCorrecta ? "Verdadero · 对" : "Falso · 错";
    add({ palabra: { es: "", zh: "" }, repaso: soloZh ? { es: "", zh: "" } : { es: pes, zh: `${zhONada(e.preguntaChino)}（${e.respuestaCorrecta ? "对" : "错"}）` }, tipo: "vf", sello: "判", es: soloZh ? "¿Verdadero o falso?" : pes, zh: soloZh ? pes : zhONada(e.preguntaChino) || "对还是错？", opciones: ["Verdadero · 对", "Falso · 错"], correcta, audio: "", explicacion: zhONada(e.explicacion) || `答案：${correcta}。` });
  }

  // Frases de la teoría, los diálogos y el plus con un hueco: solo en palabras que la unidad enseña, y con la traducción a la vista
  const frases = [];
  for (const t of c.teoria || []) for (const ej of t?.ejemplos || []) if (ej?.espanol && !tieneChino(ej.espanol)) frases.push({ es: limpiar(ej.espanol), zh: limpiar(ej.chino) });
  for (const d of c.dialogos || []) for (const l of d?.lineas || []) if (l?.texto && !tieneChino(l.texto)) frases.push({ es: limpiar(l.texto), zh: limpiar(l.traduccion) });
  for (const f of plus?.frases || []) if (f?.es) frases.push({ es: limpiar(f.es), zh: limpiar(f.zh) });
  const ensenadas = palabrasEnsenadas(vocab, tablas);
  const raices = new Set([...ensenadas].map(singular));
  const limpia = (p) => p.replace(/[¿?¡!.,;:«»"()—–]/g, "");
  let puestas = 0;
  for (const f of barajar(frases)) {
    if (puestas >= 24) break;
    const partes = f.es.split(" ");
    if (partes.length < 3 || partes.length > 12 || !tieneChino(f.zh)) continue;
    const elegida = barajar(partes.map((p, i) => ({ p: limpia(p), i }))).find(({ p }) => {
      const w = p.toLowerCase();
      return w.length >= 3 && /^[a-záéíóúüñ]+$/.test(w) && p !== p.toUpperCase() && (ensenadas.has(w) || (!DE_RELLENO.has(w) && raices.has(singular(w))));
    });
    if (!elegida) continue;
    puestas++;
    const mayus = /^[A-ZÁÉÍÓÚÑ]/.test(elegida.p);
    const forma = (w) => (mayus ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase());
    const ops = opcionesCon(forma(elegida.p), [...ensenadas].filter((p) => singular(p) !== singular(elegida.p.toLowerCase()) && Math.abs(p.length - elegida.p.length) <= 4).map(forma));
    const hueco = partes.map((p, i) => (i === elegida.i ? p.replace(elegida.p, "_____") : p)).join(" ");
    add({ repaso: { es: f.es, zh: tieneChino(f.zh) ? f.zh : "" }, tipo: "frase", sello: "句", es: hueco, zh: tieneChino(f.zh) ? f.zh : "补全句子", opciones: ops, correcta: forma(elegida.p), audio: f.es, explicacion: `完整的句子：«${f.es}»${tieneChino(f.zh) ? `（${f.zh}）` : ""}。` });
  }

  for (const k of Object.keys(grupos)) grupos[k] = barajar(grupos[k]);
  return grupos;
}

// Peso de cada tipo: más vocabulario, pero siempre variado
const PESO = { traducir: 3, decir: 3, escuchar: 3, conjugar: 3, completar: 3, elegir: 3, articulo: 2, frase: 2, error: 2, vf: 1 };

/**
 * Baraja de preguntas sin repetir en la partida: alterna tipos (nunca dos seguidos del mismo si se puede)
 * y, si se agotan todas, vuelve a barajar avisando con `repetida`.
 * `grupos`: lo que da `crearPreguntas` o, para jugar con varias unidades, una lista de ellos. Con varias, cada
 * ronda saca una pregunta de cada unidad en orden cambiante: todas salen lo mismo, tengan más o menos preguntas.
 */
export function crearMazoPreguntas(grupos) {
  const copia = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, barajar(v)]));
  const unidades = (Array.isArray(grupos) ? grupos : [grupos]).filter((g) => Object.values(g).some((v) => v.length)).map((g) => ({ original: g, colas: copia(g), ronda: 0 }));
  const usadas = new Set(); // compartidas: dos unidades pueden enseñar la misma palabra
  let ultimo = "";
  let turno = [];
  let anterior = null;
  const sacar = (u) => {
    for (const k of Object.keys(u.colas)) u.colas[k] = u.colas[k].filter((p) => !usadas.has(p.clave));
    const tipos = Object.keys(u.colas).filter((k) => u.colas[k].length);
    if (!tipos.length) return null;
    const candidatos = tipos.length > 1 ? tipos.filter((t) => t !== ultimo) : tipos;
    const bolsa = candidatos.flatMap((t) => Array(PESO[t] || 1).fill(t));
    const tipo = bolsa[Math.floor(Math.random() * bolsa.length)];
    const p = u.colas[tipo].shift();
    usadas.add(p.clave);
    ultimo = tipo;
    return { ...p, opciones: barajar(p.opciones), repetida: u.ronda > 0 };
  };
  return {
    total: unidades.reduce((s, u) => s + Object.values(u.original).reduce((n, v) => n + v.length, 0), 0),
    siguiente() {
      if (!unidades.length) return null;
      if (!turno.length) {
        turno = barajar(unidades);
        if (turno.length > 1 && turno[0] === anterior) turno.push(turno.shift());
      }
      const u = turno.shift();
      anterior = u;
      const p = sacar(u);
      if (p) return p;
      // Esta unidad se agotó: nueva ronda solo para ella
      u.ronda++;
      for (const v of Object.values(u.original)) for (const q of v) usadas.delete(q.clave);
      u.colas = copia(u.original);
      return sacar(u);
    },
  };
}

export const ETIQUETA = {
  traducir: "Traducir · 翻译",
  decir: "Decir · 说",
  escuchar: "Escuchar · 听力",
  articulo: "Artículo · 冠词",
  conjugar: "Conjugar · 变位",
  completar: "Completar · 填空",
  elegir: "Elegir · 选择",
  error: "¿Cuál es correcta? · 辨错",
  vf: "¿Verdad? · 判断",
  frase: "Frase · 句子",
};

/** Movimiento con rebote en la meta (como en la oca): lista de posiciones que recorre la ficha */
export function recorrido(desde, pasos) {
  const camino = [];
  let p = desde;
  let dir = 1;
  for (let i = 0; i < pasos; i++) {
    if (p === META) dir = -1;
    p += dir;
    camino.push(p);
  }
  return camino;
}
