// Cambia el chino que muestra la web por el idioma de apoyo elegido (inglés, francés, ruso…).
// Las páginas siguen escribiendo sus textos en español + chino; aquí se sustituyen los trozos en chino del DOM usando
// los diccionarios generados por scripts/traducir.mjs (public/i18n/<idioma>/ui.json, contenido.json, diccionario.json y m<N>.json por unidad).
// Lo que no esté en el diccionario se queda en chino. Al volver al chino se restauran los textos originales.
import { segmentosZh, tieneChino } from "./segmentosZh.js";

const BASE = `${import.meta.env.BASE_URL || "./"}i18n/`;
const ATRIBUTOS = ["title", "placeholder", "aria-label"];
const SALTAR = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE", "PRE", "NOSCRIPT"]);
const CAMPOS = new Set(["INPUT", "TEXTAREA"]);

const cacheFicheros = new Map();
export function cargarI18n(lang, fichero) {
  const clave = `${lang}/${fichero}`;
  if (!cacheFicheros.has(clave)) {
    cacheFicheros.set(
      clave,
      fetch(`${BASE}${clave}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    );
  }
  return cacheFicheros.get(clave);
}

// Teoría larga de una unidad en el idioma de apoyo: { <id>: { titulo, descripcion, ejemplos } } o null
export async function teoriaTraducida(lang, numero) {
  if (!lang || lang === "zh") return null;
  return (await cargarI18n(lang, `m${numero}`))?.teoria || null;
}

const LETRA = /[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Arabic}]/u;
let activo = null;

export function iniciarTraductor(lang) {
  activo?.parar();
  activo = null;
  if (!lang || lang === "zh" || typeof document === "undefined") return () => {};
  const t = crearTraductor(lang);
  activo = t;
  return () => {
    t.parar();
    if (activo === t) activo = null;
  };
}

function crearTraductor(lang) {
  const dic = new Map();
  const originalTexto = new Map(); // nodo de texto → { original, traducido }
  const originalAttr = new Map(); // elemento → { attr: { original, traducido } }
  let parado = false;
  let pendiente = new Set();
  let programado = false;

  const traducir = (s) => {
    const segs = segmentosZh(s);
    if (!segs.length) return s;
    let out = "";
    let pos = 0;
    for (const g of segs) {
      const v = dic.get(g.texto) ?? traducirPorPartes(g.texto);
      out += s.slice(pos, g.inicio);
      if (/[\p{L}\p{N}]$/u.test(out) && LETRA.test(v[0] || "")) out += " ";
      out += v;
      if (LETRA.test(v.at(-1) || "") && /^[\p{L}\p{N}]/u.test(s.slice(g.fin))) out += " ";
      pos = g.fin;
    }
    return out + s.slice(pos);
  };
  // «第3课»: el código tenía «第» y «课» por separado; se traducen las partes chinas entre cifras o palabras latinas
  // Solo si se conocen todas las partes: una mezcla de chino y otro idioma se lee peor que el chino entero
  const traducirPorPartes = (t) => {
    let completo = true;
    const r = t.replace(/[\u3400-\u9fff\uf900-\ufaff][\u3400-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]*/g, (p, i) => {
      const v = dic.get(p);
      if (v == null) return (completo = false), p;
      const ini = LETRA.test(v[0]) && /[\p{L}\p{N}]$/u.test(t.slice(0, i)) ? " " : "";
      const fin = LETRA.test(v.at(-1)) && /^[\p{L}\p{N}]/u.test(t.slice(i + p.length)) ? " " : "";
      return ini + v + fin;
    });
    return completo ? r : t;
  };

  // «5» y «分钟» son dos nodos pegados: en chino no llevan espacio, pero «5minutes» sí lo necesita
  const separar = (n, v, nuevo) => {
    if (nuevo === v) return nuevo;
    const antes = n.previousSibling?.nodeType === 3 ? n.previousSibling.nodeValue : "";
    const despues = n.nextSibling?.nodeType === 3 ? n.nextSibling.nodeValue : "";
    const ini = /[\p{L}\p{N}]$/u.test(antes) && LETRA.test(nuevo[0]) ? " " : "";
    const fin = /^[\p{L}\p{N}]/u.test(despues) && LETRA.test(nuevo.at(-1)) ? " " : "";
    return ini + nuevo + fin;
  };

  const tratarTexto = (n) => {
    const v = n.nodeValue;
    const prev = originalTexto.get(n);
    if (prev && prev.traducido === v) return;
    if (!tieneChino(v)) return;
    const nuevo = separar(n, v, traducir(v));
    if (nuevo !== v) {
      originalTexto.set(n, { original: v, traducido: nuevo });
      n.nodeValue = nuevo;
    }
  };
  const tratarAttrs = (el) => {
    for (const a of ATRIBUTOS) {
      const v = el.getAttribute?.(a);
      if (!v || !tieneChino(v)) continue;
      const reg = originalAttr.get(el) || {};
      if (reg[a]?.traducido === v) continue;
      const nuevo = traducir(v);
      if (nuevo !== v) {
        reg[a] = { original: v, traducido: nuevo };
        originalAttr.set(el, reg);
        el.setAttribute(a, nuevo);
      }
    }
  };
  const recorrer = (raiz) => {
    if (!raiz) return;
    if (raiz.nodeType === 3) return tratarTexto(raiz);
    if (raiz.nodeType !== 1 || raiz.closest?.("[translate=no],[data-sin-traducir]")) return;
    // Campos de texto: no se toca lo que escribe el alumno, pero sí su placeholder, title y aria-label
    if (CAMPOS.has(raiz.tagName)) return tratarAttrs(raiz);
    if (SALTAR.has(raiz.tagName)) return;
    tratarAttrs(raiz);
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => {
        if (n.nodeType !== 1) return NodeFilter.FILTER_ACCEPT;
        if (n.hasAttribute("translate") || n.hasAttribute("data-sin-traducir")) return NodeFilter.FILTER_REJECT;
        if (CAMPOS.has(n.tagName)) return tratarAttrs(n), NodeFilter.FILTER_REJECT;
        return SALTAR.has(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    let n;
    while ((n = w.nextNode())) n.nodeType === 3 ? tratarTexto(n) : tratarAttrs(n);
  };
  const vaciar = () => {
    programado = false;
    if (parado) return;
    const lote = pendiente;
    pendiente = new Set();
    for (const n of lote) if (n.isConnected) recorrer(n);
    // Olvida los nodos que ya no están en la página
    if (originalTexto.size > 4000) for (const n of originalTexto.keys()) if (!n.isConnected) originalTexto.delete(n);
  };
  const programar = (n) => {
    pendiente.add(n);
    if (!programado) {
      programado = true;
      requestAnimationFrame(vaciar);
    }
  };

  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "characterData") programar(m.target);
      else if (m.type === "attributes") programar(m.target);
      else m.addedNodes.forEach(programar);
    }
  });

  // Diccionario de la interfaz + el de la unidad abierta
  const cargados = new Set();
  const cargar = async (fichero) => {
    if (cargados.has(fichero)) return;
    cargados.add(fichero);
    const d = await cargarI18n(lang, fichero);
    const entradas = fichero === "ui" || fichero === "contenido" || fichero === "diccionario" ? d : d?.dict;
    if (!entradas || parado) return;
    for (const [k, v] of Object.entries(entradas)) if (!dic.has(k)) dic.set(k, v);
    programar(document.body);
  };
  const porRuta = () => {
    const m = /#\/(?:modulos|unidad|leccion)\/(?:modulo-)?(\d+)/.exec(location.hash);
    if (m) cargar(`m${m[1]}`);
    // Significados del diccionario ES–ZH y léxico del Palacio: grandes, solo en esas pantallas
    if (/#\/(diccionarios|juegos\/palacio-palabras)/.test(location.hash)) cargar("diccionario");
  };

  // Interfaz primero; después los datos de las secciones (exámenes, gramática, TV…) y la unidad abierta
  cargar("ui").then(() => (porRuta(), cargar("contenido")));
  window.addEventListener("hashchange", porRuta);
  obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });

  return {
    parar() {
      parado = true;
      obs.disconnect();
      window.removeEventListener("hashchange", porRuta);
      for (const [n, r] of originalTexto) if (n.isConnected && n.nodeValue === r.traducido) n.nodeValue = r.original;
      for (const [el, reg] of originalAttr) for (const [a, r] of Object.entries(reg)) if (el.getAttribute(a) === r.traducido) el.setAttribute(a, r.original);
    },
  };
}
