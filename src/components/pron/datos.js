// Datos unificados de Pronunciación: familias (pronunciacion.json) + material del antiguo Templo de las Sílabas
import BASE from "../../data/pronunciacion.json";
import { EJEMPLOS, PISTAS, SUAVES, TITULOS_ZH, existe } from "./correcciones.js";
import { normalizar } from "./textos.jsx";
// Del Templo de las Sílabas (370 KB) solo se incluyen de entrada las sílabas que forman familias; el resto del material
// (más palabras, frases y textos) llega con cargarSilabas() en cuanto la página está en reposo o se abre una familia.
import SILABAS_BASE from "virtual:silabas-templo?solo=ge,gi,ha,he,hi,ho,hu";

let SILABAS = SILABAS_BASE;
let carga = null;
export const silabasCargadas = () => SILABAS !== SILABAS_BASE;
export function cargarSilabas() {
  carga ??= import("../../data/silabas-templo.js")
    .then((m) => {
      SILABAS = m.default;
      return true;
    })
    .catch(() => {
      carga = null;
      return false;
    });
  return carga;
}

// «bajo/矮» → «矮»
export const traduccion = (texto) => (texto && texto.includes("/") ? texto.split("/")[1] : texto || "");

// Sílaba que solo existía en el templo → mismo formato que las de pronunciacion.json
function silabaDelTemplo(s) {
  const t = SILABAS[s];
  const [ej, zh] = t.palabras[0] || [s, s];
  return {
    s,
    ej,
    ejZh: traduccion(zh),
    palabras: t.palabras.slice(1, 7).map(([es, z]) => ({ es, zh: traduccion(z) })),
    frases: t.frases.slice(0, 2).map((f) => ({ es: f.es, zh: f.ch })),
  };
}

const EXTRA_GGJ = ["ge", "gi"].filter((s) => SILABAS[s]).map(silabaDelTemplo);
const FAMILIA_H = {
  id: "h",
  titulo: "H muda",
  tituloZh: "不发音的h",
  dificil: true,
  silabas: ["ha", "he", "hi", "ho", "hu"].filter((s) => SILABAS[s]).map(silabaDelTemplo),
};

// Lo primero de todo: las cinco vocales solas (audio: scripts/vocales-pron.py)
const vocal = (s, [ej, ...mas]) => ({ s, ej: ej[0], ejZh: ej[1], palabras: mas.map(([es, zh]) => ({ es, zh })), frases: [], propio: true });
const FAMILIA_VOCALES = {
  id: "vocales",
  titulo: "Vocales",
  tituloZh: "元音",
  dificil: false,
  silabas: [
    vocal("a", [["casa", "房子；家"], ["mapa", "地图"], ["agua", "水"], ["árbol", "树"]]),
    vocal("e", [["leche", "牛奶"], ["mesa", "桌子"], ["elefante", "大象"], ["espejo", "镜子"]]),
    vocal("i", [["cine", "电影院"], ["silla", "椅子"], ["iglesia", "教堂"], ["invierno", "冬天"]]),
    vocal("o", [["ojo", "眼睛"], ["oso", "熊"], ["foto", "照片"], ["ocho", "八"]]),
    vocal("u", [["luna", "月亮"], ["uva", "葡萄"], ["fruta", "水果"], ["música", "音乐"]]),
  ],
};

// Corregida: pista por familia, ejemplos que llevan la sílaba y nada que no exista (correcciones.js)
const pares = (lista) => lista.map(([es, zh]) => ({ es, zh }));
// En «guerra» o «guitarra» la u no suena: no sirven para practicar «gu»
const laLleva = (es, s) => (s === "gu" ? /gu(?![eiéí])/ : new RegExp(s)).test(normalizar(es));
function corregirSilaba(f, s) {
  const [ej, ejZh] = EJEMPLOS[`${f.id} ${s.s}`] || [s.ej, s.ejZh], suave = f.id === "r-suave" && SUAVES[s.s];
  if (suave) return { ...s, ej, ejZh, palabras: pares(suave.palabras), frases: pares(suave.frases), propio: true };
  return { ...s, ej, ejZh, palabras: s.palabras.filter((p) => existe(p.es) && (s.s !== "gu" || laLleva(p.es, "gu"))), frases: s.frases.filter((p) => existe(p.es)) };
}
const corregir = (f) => ({ ...f, pista: PISTAS[f.id][0], consejoZh: PISTAS[f.id][1], tituloZh: TITULOS_ZH[f.id] || f.tituloZh, silabas: f.silabas.map((s) => corregirSilaba(f, s)) });

export const FAMILIAS = [FAMILIA_VOCALES, ...BASE.map((f) => (f.id === "ge-gi-j" ? { ...f, silabas: [...EXTRA_GGJ, ...f.silabas] } : f)), FAMILIA_H].map(corregir);

// Todo el material de una sílaba: palabras, frases y textos (sin repetir)
export function materialDe(silaba) {
  const t = silaba.propio ? null : SILABAS[silaba.s]; // en el templo, «ra re ri ro ru» son todas de r inicial (rr)
  const unicos = (lista) => {
    const vistos = new Set();
    return lista.filter((x) => {
      const k = x.es.toLowerCase();
      if (vistos.has(k) || !existe(x.es)) return false;
      vistos.add(k);
      return true;
    });
  };
  return {
    palabras: unicos([{ es: silaba.ej, zh: silaba.ejZh }, ...(silaba.palabras || []), ...(t?.palabras || []).filter(([es]) => laLleva(es, silaba.s)).map(([es, zh]) => ({ es, zh: traduccion(zh) }))]),
    frases: unicos([...(silaba.frases || []), ...(t?.frases || []).map((f) => ({ es: f.es, zh: f.ch }))]),
    textos: unicos((t?.textos || []).map((x) => ({ es: x.es, zh: x.ch }))),
  };
}
