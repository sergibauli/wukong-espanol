// Mapa mental · 思维导图 (v34): un árbol en maceta que crece. Dos retos (colgar cada palabra de su rama, unir español y chino)
// y un lienzo libre con zoom, ramas y fichas donde el alumno dibuja su propio mapa y lo guarda como imagen.
import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowRightIcon, CheckIcon, PlusIcon, MinusIcon, LocateFixedIcon, Trash2Icon, DownloadIcon, RotateCcwIcon, ShuffleIcon, PencilIcon, XIcon, ChevronUpIcon, ChevronDownIcon, LeafIcon } from "lucide-react";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { addXp } from "../../lib/gamification.js";
import { useContenidoJA, SelectorUnidadJA, chispasOro, barajar, reducido } from "./ja-comun.jsx";
import { categoriaPorReglas, claveCategoria } from "../../lib/categoriaReglas.js";
import CATEGORIAS_REVISADAS from "../../data/categorias-palabras.json";
import { MarcoPartida, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { useJuegoFx, CapaJuegoFx, PantallaFinal, BotonFx } from "../../components/juegos/JuegoFx.jsx";
import { Arbol, Paisaje, TintesMapa, cinta } from "../../components/juegos/ArbolMapa.jsx";
import "../../styles/v34-juegos-palabras-letras.css";
import "../../styles/v34-juegos-palabras-mapa.css";

// ---------- Colores imperiales de los nodos ----------
const COLORES = {
  laca: { fill: "#c8102e", stroke: "#f2c14e", text: "#fff8e7", sub: "#ffe08a", nombre: "Laca · 漆红" },
  jade: { fill: "#1d6339", stroke: "#f2c14e", text: "#f3fff9", sub: "#d5f5e6", nombre: "Jade · 玉" },
  oro: { fill: "#f2c14e", stroke: "#8f0c21", text: "#3b2416", sub: "#8f0c21", nombre: "Oro · 金" },
  tinta: { fill: "#3b2416", stroke: "#c8961e", text: "#fbf1d9", sub: "#f2c14e", nombre: "Tinta · 墨" },
  papel: { fill: "#fbf3df", stroke: "#c8961e", text: "#3b2416", sub: "#8f0c21", nombre: "Papel · 纸" },
};
const COLORES_RAMA = ["laca", "jade", "tinta", "oro"];
const FUENTE_UI = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const FUENTE_ZH = 'STKaiti, KaiTi, "Kaiti SC", "Noto Serif SC", "Songti SC", serif';

// ---------- Medida y reparto del texto ----------
let medidor = null;
function anchoTexto(texto, fuente) {
  if (typeof document === "undefined") return texto.length * 8;
  medidor ||= document.createElement("canvas").getContext("2d");
  medidor.font = fuente;
  return medidor.measureText(texto).width;
}
function partir(texto, max, fuente, maxLineas = 3) {
  const limpio = String(texto || "").trim();
  if (!limpio) return [];
  const cjk = /[㐀-鿿]/.test(limpio) && !/\s/.test(limpio);
  const piezas = cjk ? [...limpio] : limpio.split(/\s+/);
  const lineas = [];
  let actual = "";
  for (const pieza of piezas) {
    const prueba = actual ? (cjk ? actual + pieza : `${actual} ${pieza}`) : pieza;
    if (anchoTexto(prueba, fuente) > max && actual) {
      lineas.push(actual);
      actual = pieza;
    } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  if (lineas.length > maxLineas) {
    const cortadas = lineas.slice(0, maxLineas);
    cortadas[maxLineas - 1] = `${cortadas[maxLineas - 1].replace(/.$/, "")}…`;
    return cortadas;
  }
  return lineas;
}
const ESTILO = {
  centro: { es: `800 18px ${FUENTE_UI}`, zh: `700 17px ${FUENTE_ZH}`, max: 230, pad: 22, lh: 22, lz: 21, rx: 28 },
  rama: { es: `800 15px ${FUENTE_UI}`, zh: `700 15px ${FUENTE_ZH}`, max: 190, pad: 16, lh: 19, lz: 19, rx: 18 },
  palabra: { es: `700 15px ${FUENTE_UI}`, zh: `500 13px ${FUENTE_ZH}`, max: 170, pad: 14, lh: 19, lz: 17, rx: 14 },
  zh: { es: `700 19px ${FUENTE_ZH}`, zh: `500 12px ${FUENTE_UI}`, max: 150, pad: 14, lh: 23, lz: 15, rx: 14 },
  libre: { es: `700 15px ${FUENTE_UI}`, zh: `500 13px ${FUENTE_ZH}`, max: 180, pad: 14, lh: 19, lz: 17, rx: 14 },
};
const cacheGeo = new Map();
function geometria(nodo) {
  const clave = `${nodo.tipo}|${nodo.texto}|${nodo.sub || ""}`;
  if (cacheGeo.has(clave)) return cacheGeo.get(clave);
  const e = ESTILO[nodo.tipo] || ESTILO.libre;
  const lineasEs = partir(nodo.texto, e.max, e.es);
  const lineasZh = partir(nodo.sub, e.max, e.zh, 2);
  const ancho = Math.max(...lineasEs.map((l) => anchoTexto(l, e.es)), ...lineasZh.map((l) => anchoTexto(l, e.zh)), nodo.tipo === "centro" ? 150 : 56);
  const geo = { w: Math.ceil(ancho + e.pad * 2), h: Math.ceil(lineasEs.length * e.lh + lineasZh.length * e.lz + e.pad * 1.3), lineasEs, lineasZh, e };
  cacheGeo.set(clave, geo);
  return geo;
}

// ---------- Categorías gramaticales derivadas del vocabulario ----------
const CATEGORIAS = {
  verbo: { es: "Verbos", zh: "动词", pista: "-ar · -er · -ir" },
  sust: { es: "Sustantivos", zh: "名词", pista: "el · la · un · una" },
  adj: { es: "Adjetivos", zh: "形容词", pista: "¿cómo es?" },
  expr: { es: "Expresiones", zh: "表达 · 短语", pista: "frases hechas · adverbios" },
};
// Clasificación fiable: tabla revisada a mano (scripts/build-categorias.mjs) y, si no está, reglas
// de src/lib/categoriaReglas.js (precisión medida con 657 palabras revisadas: ver el script).
function categoria(palabra) {
  return CATEGORIAS_REVISADAS[claveCategoria(palabra)] || categoriaPorReglas(palabra);
}

// ---------- Mapa libre: disposición inicial y guardado ----------
let contador = 0;
const nuevoId = (p = "n") => `${p}${Date.now().toString(36)}${(contador++).toString(36)}`;
/** Primer mapa: el título de la unidad en la base y un tema a cada lado, como un árbol. En el teléfono, dos columnas estrechas. */
function mapaLibreInicial(contenido, estrecho) {
  const teoria = contenido.teoria.slice(0, 6);
  const filas = Math.ceil(teoria.length / 2);
  return {
    nodos: [
      { id: "centro", tipo: "centro", texto: contenido.titulo, sub: contenido.tituloChino, x: 0, y: 0, color: "laca" },
      ...teoria.map((t, i) => {
        const fila = Math.floor(i / 2), lado = i % 2 ? 1 : -1;
        return { id: `t${i}`, tipo: "rama", texto: t.titulo, sub: t.tituloChino, x: lado * (estrecho ? 104 : 330 - Math.abs(fila - (filas - 1) / 2) * 60), y: -(estrecho ? 122 : 84) - fila * (estrecho ? 108 : 104), color: COLORES_RAMA[i % 4] };
      }),
    ],
    aristas: teoria.map((_, i) => ({ id: `a${i}`, de: "centro", a: `t${i}` })),
  };
}

const claveLibre = (c) => `dele_mapa_mental_m${c.numero}_${c.clase ? `c${c.clase}` : "u"}`;

// ---------- Geometría de las flechas ----------
function lado(n, hacia) {
  const g = geometria(n);
  const dx = hacia.x - n.x;
  const dy = hacia.y - n.y;
  if (Math.abs(dx) / (g.w / 2 + 30) > Math.abs(dy) / (g.h / 2 + 30)) return { x: n.x + Math.sign(dx) * (g.w / 2), y: n.y, eje: "x", s: Math.sign(dx) };
  return { x: n.x, y: n.y + Math.sign(dy || 1) * (g.h / 2), eje: "y", s: Math.sign(dy || 1) };
}
function curva(a, b) {
  const distancia = Math.max(40, Math.hypot(b.x - a.x, b.y - a.y) * 0.45);
  const c1 = a.eje === "x" ? { x: a.x + a.s * distancia, y: a.y } : { x: a.x, y: a.y + a.s * distancia };
  const c2 = b.eje === "x" ? { x: b.x + b.s * distancia, y: b.y } : b.eje === "y" ? { x: b.x, y: b.y + b.s * distancia } : b;
  return `M${a.x.toFixed(1)},${a.y.toFixed(1)} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
}
/** Los cuatro puntos de la rama entre dos nodos */
function puntosRama(origen, destino) {
  const a = lado(origen, destino), b = lado(destino, origen);
  const q = Math.max(30, Math.hypot(b.x - a.x, b.y - a.y) * 0.45);
  const c = (n) => (n.eje === "x" ? [n.x + n.s * q, n.y] : [n.x, n.y + n.s * q]);
  return [[a.x, a.y], c(a), c(b), [b.x, b.y]];
}
function nodoEn(nodos, p) {
  for (let i = nodos.length - 1; i >= 0; i--) {
    const n = nodos[i];
    const g = geometria(n);
    if (Math.abs(p.x - n.x) <= g.w / 2 + 6 && Math.abs(p.y - n.y) <= g.h / 2 + 6) return n;
  }
  return null;
}
// Busca un hueco libre (en espiral) cerca de p para un nodo de tamaño geo
function huecoLibre(p, geo, nodos) {
  const choca = (q) =>
    nodos.some((n) => {
      const g = geometria(n);
      return Math.abs(q.x - n.x) < (g.w + geo.w) / 2 + 10 && Math.abs(q.y - n.y) < (g.h + geo.h) / 2 + 8;
    });
  if (!choca(p)) return p;
  for (let paso = 1; paso < 40; paso++) {
    const radio = 26 * paso;
    const intentos = 6 + paso * 2;
    for (let i = 0; i < intentos; i++) {
      const a = (Math.PI * 2 * i) / intentos + paso;
      const q = { x: p.x + Math.cos(a) * radio * 1.4, y: p.y + Math.sin(a) * radio };
      if (!choca(q)) return q;
    }
  }
  return p;
}
function limites(nodos) {
  if (!nodos.length) return { x0: -200, y0: -150, x1: 200, y1: 150 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of nodos) {
    const g = geometria(n);
    x0 = Math.min(x0, n.x - g.w / 2);
    x1 = Math.max(x1, n.x + g.w / 2 + 14);
    y0 = Math.min(y0, n.y - g.h / 2);
    y1 = Math.max(y1, n.y + g.h / 2);
  }
  return { x0, y0, x1, y1 };
}

// ---------- Nodo SVG: placa esmaltada con filo de oro ----------
const NodoSVG = React.memo(function NodoSVG({ nodo, seleccionado }) {
  const g = geometria(nodo);
  const c = COLORES[nodo.color] || COLORES.papel;
  const e = g.e;
  const caja = { x: -g.w / 2, y: -g.h / 2, width: g.w, height: g.h, rx: e.rx };
  const altoTexto = g.lineasEs.length * e.lh + g.lineasZh.length * e.lz;
  let y = -altoTexto / 2 + e.lh * 0.72;
  return (
    <g data-nodo={nodo.id} transform={`translate(${nodo.x},${nodo.y})`} className="jp34-nodo">
      <g className={nodo.nuevo ? "jp34-nodo__cuerpo is-nuevo" : "jp34-nodo__cuerpo"}>
        <rect {...caja} y={caja.y + 5} fill="#2a1208" fillOpacity="0.45" />
        {seleccionado && <rect className="jp34-nodo__aro jp34-solo-pantalla" x={caja.x - 6} y={caja.y - 6} width={g.w + 12} height={g.h + 12} rx={e.rx + 6} fill="none" />}
        <rect {...caja} fill={c.fill} />
        <rect {...caja} fill="url(#jp34-n-luz)" stroke="url(#jp34-m-oro)" strokeWidth={nodo.tipo === "centro" ? 4 : 2.6} />
        <rect x={caja.x + 5} y={caja.y + 5} width={g.w - 10} height={g.h - 10} rx={Math.max(4, e.rx - 5)} fill="none" stroke={c.stroke} strokeOpacity="0.4" />
        {g.lineasEs.map((l, i) => {
          const yy = y;
          y += e.lh;
          return <text key={`e${i}`} x="0" y={yy} textAnchor="middle" fill={c.text} style={{ font: e.es }}>{l}</text>;
        })}
        {g.lineasZh.map((l, i) => {
          const yy = y - e.lh + e.lz;
          y += e.lz;
          return <text key={`z${i}`} x="0" y={yy} textAnchor="middle" fill={c.sub} style={{ font: e.zh }}>{l}</text>;
        })}
      </g>
      {/* yema: se arrastra hasta otro nodo para hacer crecer una rama */}
      <g data-asa={nodo.id} className="jp34-asa jp34-solo-pantalla" transform={`translate(${g.w / 2},0)`}>
        <circle r="24" fill="transparent" />
        <circle r="10" fill="#2f9a5e" stroke="#ffe08a" strokeWidth="2.5" />
        <path d="M-4,0 h8 M0,-4 v8" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </g>
  );
});

// ---------- Modal para crear o editar un nodo de texto ----------
function ModalTexto({ inicial, onGuardar, onCerrar }) {
  const [texto, setTexto] = React.useState(inicial?.texto || "");
  const [sub, setSub] = React.useState(inicial?.sub || "");
  const ref = React.useRef(null);
  React.useEffect(() => ref.current?.focus(), []);
  return createPortal(
    <div className="jp34-modal gm-no-adapt" onClick={onCerrar}>
      <form
        className="jp34-modal__hoja"
        role="dialog"
        aria-modal="true"
        aria-label="Nodo de texto · 文本节点"
        onKeyDown={(e) => e.key === "Escape" && onCerrar()}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (texto.trim()) onGuardar(texto.trim(), sub.trim());
        }}
      >
        <button type="button" className="jp34-modal__cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭">
          <XIcon size={20} />
        </button>
        <p className="jp34-modal__titulo">{inicial ? "Editar nodo · 编辑节点" : "Nuevo nodo · 新节点"}</p>
        <label className="jp34-campo">
          <span>Texto en español · 西班牙语</span>
          <input ref={ref} value={texto} maxLength={80} onChange={(e) => setTexto(e.target.value)} placeholder="p. ej. Profesiones" />
        </label>
        <label className="jp34-campo">
          <span>Nota en chino (opcional) · 中文备注（可选）</span>
          <input value={sub} maxLength={40} onChange={(e) => setSub(e.target.value)} placeholder="例如：职业" />
        </label>
        <button type="submit" className="jp34-accion" disabled={!texto.trim()}>
          <CheckIcon size={20} aria-hidden="true" /><span>Guardar · 保存</span>
        </button>
      </form>
    </div>,
    document.body,
  );
}

// ---------- Página ----------
const MODOS = [
  { id: "ramas", es: "Ramas", zh: "分类" },
  { id: "pares", es: "Parejas", zh: "配对" },
  { id: "libre", es: "Mi mapa", zh: "创作" },
];

export default function MapaMentalPage() {
  const { contenido, elegir, quitar } = useContenidoJA();
  if (!contenido)
    return (
      <SelectorUnidadJA
        titulo="Mapa mental"
        tituloZh="思维导图"
        sello="图"
        descripcion="Cuelga cada palabra de su rama, une español y chino o crea tu propio mapa. · 把词语挂到对应的分支，连接中西文，或自己画导图。"
        onElegir={elegir}
      />
    );
  return <MapaMental key={contenido.numero} contenido={contenido} onCambiar={quitar} />;
}

function MapaMental({ contenido, onCambiar }) {
  const hayCategorias = React.useMemo(() => new Set(contenido.vocabulario.map(categoria)).size >= 2, [contenido]);
  const [modo, setModo] = React.useState(hayCategorias ? "ramas" : "pares");
  const [ronda, setRonda] = React.useState(0);
  const [marco, setMarco] = React.useState({}); // marcador, progreso y acciones que pone cada modo
  const { playClick } = useSound();
  const comun = { contenido, ponerMarco: setMarco, onRonda: () => setRonda((r) => r + 1) };
  return (
    <MarcoPartida juego="mapa" titulo="Mapa mental" tituloZh="思维导图" onUnidad={() => {}} soloUnidad data-modo={modo} {...marco} fondo={<Paisaje />}>
      <div className="jp34-mapa">
        <div className="jp34-modos" role="group" aria-label="Modo · 模式">
          {MODOS.filter((m) => m.id !== "ramas" || hayCategorias).map((m) => (
            <button key={m.id} type="button" aria-pressed={modo === m.id} onClick={() => (playClick(), setMarco({}), setModo(m.id))}><b>{m.es}</b> <i lang="zh">{m.zh}</i></button>
          ))}
        </div>
        {modo === "libre" ? <MapaLibre key={ronda} {...comun} /> : <Reto key={`${modo}${ronda}`} modo={modo} {...comun} onCambiar={onCambiar} />}
      </div>
    </MarcoPartida>
  );
}

/** Tamaño de un elemento, al día */
function useMedida() {
  const ref = React.useRef(null);
  const [tam, setTam] = React.useState(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    const medir = () => setTam({ w: el.clientWidth || 390, h: el.clientHeight || 400 });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, tam];
}

// ---------- Retos: colgar cada ficha de su rama ----------
const ESMALTES = ["#b3122f", "#1d4a86", "#7a2a7e", "#94570a"];

function prepararReto(contenido, modo) {
  const total = window.innerWidth < 700 || window.innerHeight < 520 ? 6 : 8;
  if (modo === "pares") {
    const elegidas = barajar(contenido.vocabulario).slice(0, total);
    return {
      ramas: elegidas.map((v, i) => ({ id: `r${i}`, es: v.espanol, zh: "", clave: v.chino, cupo: 1 })),
      fichas: barajar(elegidas.map((v, i) => ({ id: `z${i}`, texto: v.chino, lengua: "zh", clave: v.chino, es: v.espanol, zh: v.chino }))),
    };
  }
  const porCategoria = {};
  for (const palabra of contenido.vocabulario) (porCategoria[categoria(palabra)] ||= []).push(palabra);
  const cats = Object.keys(CATEGORIAS).filter((c) => porCategoria[c]?.length);
  // Ronda equilibrada: se reparte entre las categorías presentes
  const elegidas = [];
  const tope = window.innerHeight < 520 ? 4 : 5; // por rama, para que el racimo quepa entero
  const colas = cats.map((c) => barajar(porCategoria[c]).slice(0, tope));
  for (let i = 0; elegidas.length < total && colas.some((q) => q.length); i++) {
    const q = colas[i % colas.length];
    if (q.length) elegidas.push(q.pop());
  }
  return {
    ramas: cats.map((c, i) => ({ id: `r${i}`, es: CATEGORIAS[c].es, zh: CATEGORIAS[c].zh, clave: c, cupo: elegidas.filter((p) => categoria(p) === c).length, esmalte: ESMALTES[i % 4] })),
    fichas: barajar(elegidas).map((p, i) => ({ id: `f${i}`, texto: p.espanol, lengua: "es", clave: categoria(p), es: p.espanol, zh: p.chino })),
  };
}

/** Sitio de cada rótulo en el hueco del árbol: en el teléfono, dos columnas; en ancho, en abanico */
function repartir(n, { w, h }, porRama) {
  const ancho = w >= 620;
  const cols = ancho ? (n <= 4 ? n : Math.ceil(n / 2)) : 2;
  const filas = Math.ceil(n / cols);
  const margen = h < 330 ? 26 : ancho ? 66 : 46;
  const util = h - margen - 8;
  return Array.from({ length: n }, (_, i) => {
    const fila = Math.floor(i / cols);
    const enFila = fila === filas - 1 ? n - fila * cols : cols;
    const col = i - fila * cols;
    const centro = (enFila - 1) / 2;
    const cae = ancho ? (Math.abs(col - centro) / Math.max(1, centro)) * (filas > 1 ? 34 : Math.min(120, h * 0.2)) : (col % 2) * Math.min(24, h * 0.04);
    const colAncho = (w - 8) / cols;
    const x = enFila === 1 && !ancho ? w * 0.27 : w / 2 + (col - centro) * colAncho;
    return { x, y: margen + (util / filas) * fila + cae, ancho: Math.min(colAncho - 8, porRama === 1 ? 210 : 230) };
  });
}

function Reto({ contenido, modo, ponerMarco, onRonda, onCambiar }) {
  const { playCorrect, playWrong, playWin, playClick } = useSound();
  const [{ ramas, fichas }] = React.useState(() => prepararReto(contenido, modo));
  const [colgadas, setColgadas] = React.useState({}); // ficha → rama
  const [elegida, setElegida] = React.useState(fichas[0]?.id);
  const [falladas, setFalladas] = React.useState(() => new Set());
  const [errores, setErrores] = React.useState(0);
  const [racha, setRacha] = React.useState(0);
  const [aviso, setAviso] = React.useState(null); // { bien, texto, zh }
  const [mal, setMal] = React.useState(null); // { rama, n }
  const [pulso, setPulso] = React.useState(null);
  const [fantasma, setFantasma] = React.useState(null);
  const [sobre, setSobre] = React.useState(null);
  const [fin, setFin] = React.useState(false);
  const [florido, setFlorido] = React.useState(false);
  const [visto, setVisto] = React.useState(false); // ya vio el resultado: contempla su árbol
  const [zonaRef, tam] = useMedida();
  const relojes = React.useRef([]);
  const luego = (ms, fn) => relojes.current.push(setTimeout(fn, ms));
  React.useEffect(() => () => relojes.current.forEach(clearTimeout), []);
  const fx = useJuegoFx({ inicio: ["", ""] });
  const siguienteUnidad = useSiguienteUnidad(() => {});
  const total = fichas.length;
  const hechas = Object.keys(colgadas).length;
  const libres = fichas.filter((f) => !colgadas[f.id]);
  const activa = libres.find((f) => f.id === elegida) || libres[0];

  React.useEffect(() => {
    ponerMarco({
      progreso: total ? hechas / total : 0,
      marcador: [
        { icono: <LeafIcon size={17} />, valor: `${hechas}/${total}`, es: "Palabras", zh: "词语", tono: "jade" },
        { icono: <XIcon size={17} strokeWidth={3} />, valor: errores, es: "Fallos", zh: "错误", tono: "rojo" },
      ],
      acciones: [{ icono: <ShuffleIcon size={20} />, es: "Otras palabras", zh: "换一批词", onClick: () => (playClick(), onRonda()), disabled: florido && !visto }],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hechas, errores, total, florido, visto, ponerMarco]);

  const sitios = React.useMemo(() => (tam ? repartir(ramas.length, tam, ramas[0]?.cupo || 1) : []), [tam, ramas]);
  const vista = ramas.map((r, i) => ({ ...r, ...sitios[i], hechas: Object.values(colgadas).filter((x) => x === r.id).length }));

  const colgar = (ficha, idRama, desde) => {
    if (!ficha || florido) return;
    // si esa rama ya está llena y hay otra gemela con hueco (dos palabras con la misma traducción), va a la gemela
    const tocada = ramas.find((r) => r.id === idRama);
    const cabe = (r) => Object.values(colgadas).filter((x) => x === r.id).length < r.cupo;
    const rama = tocada && !cabe(tocada) ? ramas.find((r) => r.clave === tocada.clave && cabe(r)) || tocada : tocada;
    if (!rama || colgadas[ficha.id]) return;
    if (rama.clave === ficha.clave) {
      const nuevas = { ...colgadas, [ficha.id]: rama.id };
      const completo = Object.keys(nuevas).length === total;
      setColgadas(nuevas);
      setPulso({ id: rama.id, n: Object.keys(nuevas).length });
      setRacha((x) => x + 1);
      setAviso({ bien: true, texto: ficha.es, zh: ficha.zh });
      setElegida(libres.find((f) => f.id !== ficha.id)?.id);
      playCorrect();
      fx.acierto({ decir: false, desde, racha: racha + 1 });
      speak(ficha.es, 0.9, "m");
      addXp(completo ? 12 : 2); // 2 por palabra y 10 más al completar el árbol
      if (completo) {
        // El árbol entero florece antes de la pantalla final
        luego(reducido() ? 50 : 900, () => {
          setFlorido(true);
          playWin();
          fx.mono("trofeo");
          const r = zonaRef.current?.getBoundingClientRect();
          if (r) [0.25, 0.75, 0.5].forEach((x, i) => luego(i * 220, () => chispasOro(r.left + r.width * x, r.top + r.height * (0.25 + i * 0.1), 30)));
        });
        luego(reducido() ? 100 : 3500, () => setFin(true));
      }
    } else {
      playWrong();
      fx.fallo({});
      setRacha(0);
      setErrores((n) => n + 1);
      setFalladas((s) => new Set(s).add(ficha.id));
      setElegida(ficha.id);
      setMal({ rama: rama.id, n: Date.now() });
      setAviso(modo === "pares" ? { texto: `«${rama.es}» no es ${ficha.texto}`, zh: "不是一对，再试试" } : { texto: `«${ficha.texto}» no va en ${rama.es}`, zh: `不属于${rama.zh}` });
    }
  };

  const elegir = (f) => {
    setElegida(f.id);
    setAviso(null);
    if (f.lengua === "es") speak(f.texto, 0.9, "m");
    else playClick();
  };
  // Tocar elige la ficha; arrastrarla hasta una rama la cuelga
  const pulsar = (e, f) => {
    if (e.button) return;
    const inicio = { x: e.clientX, y: e.clientY };
    let arrastra = false;
    const ramaEn = (ev) => document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.("[data-rama]")?.dataset.rama || null;
    const mover = (ev) => {
      if (!arrastra && Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) > 8) {
        arrastra = true;
        setElegida(f.id);
        setAviso(null);
      }
      if (arrastra) {
        setFantasma({ f, x: ev.clientX, y: ev.clientY });
        setSobre(ramaEn(ev));
      }
    };
    const soltar = (ev) => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      setFantasma(null);
      setSobre(null);
      if (arrastra && ev.type === "pointerup") {
        const r = ramaEn(ev);
        if (r) colgar(f, r, { x: ev.clientX, y: ev.clientY });
        // el clic que sigue a un arrastre no cuenta
        const tragar = (c) => c.stopPropagation();
        window.addEventListener("click", tragar, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", tragar, true), 60);
      }
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  };

  const estrellas = Math.max(1, 3 - falladas.size);
  return (
    <>
      <div className="jp34-bosque" ref={zonaRef} data-modo={modo} data-florido={florido || undefined}>
        {tam && <Arbol w={tam.w} h={tam.h} ramas={vista} avance={total ? hechas / total : 0} pulso={pulso} florido={florido} />}
        {tam && vista.map((r) => {
          const suyas = fichas.filter((f) => colgadas[f.id] === r.id);
          return (
            <div key={r.id} data-rama={r.id} className={`jp34-rama${sobre === r.id ? " is-sobre" : ""}`} style={{ left: r.x, top: r.y, width: r.ancho, "--c": r.esmalte }} onClick={(e) => !e.target.closest("[data-colgada]") && colgar(activa, r.id, e.target)}>
              <button key={mal?.rama === r.id ? mal.n : "q"} type="button" className={`jp34-rama__placa${mal?.rama === r.id ? " jp34-tiembla" : ""}`} data-largo={r.es.length > 15 || undefined}>
                <b lang="es">{r.es}</b>{r.zh && <i lang="zh">{r.zh}</i>}
              </button>
              <ul>
                {suyas.map((f) => (
                  <li key={f.id}>
                    <button type="button" data-colgada className="jp34-jade" onClick={() => speak(f.es, 0.85, "m")} aria-label={`${f.es}, ${f.zh}. Escuchar · 听`}>
                      {modo === "ramas" && <b lang="es">{f.es}</b>}<i lang="zh">{f.zh}</i>
                    </button>
                  </li>
                ))}
                {Array.from({ length: r.cupo - suyas.length }, (_, i) => <li key={`h${i}`} className="is-hueco" aria-hidden="true"><span /></li>)}
              </ul>
            </div>
          );
        })}
        {florido && !visto && <div className="jp34-petalos" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ "--x": (i * 37) % 100, "--i": i, "--t": 2.4 + (i % 5) * 0.35 }} />)}</div>}
      </div>

      <div className="jp34-bandeja">
        <div className="jp34-bandeja__aviso" data-tono={aviso ? (aviso.bien ? "bien" : "mal") : undefined} aria-live="polite">
          <img key={fx.estado.mono.id} src={`./mono/${fx.estado.mono.pose}.webp`} alt="" aria-hidden="true" />
          {florido ? <p><b>¡Tu árbol ha florecido!</b> <span lang="zh">你的树开花了！</span></p>
            : aviso ? <p><b>{aviso.texto}</b> <span lang="zh">{aviso.zh}</span></p>
              : modo === "ramas" ? <p>Cuelga <b>{activa?.texto}</b> en su rama <span lang="zh">把词语挂到对应的树枝</span></p>
                : <p>Cuelga <b lang="zh">{activa?.texto}</b> en su palabra <span lang="zh">挂到对应的西语词</span></p>}
        </div>
        {visto ? <button type="button" className="jp34-accion" onClick={onRonda}><ShuffleIcon size={20} aria-hidden="true" /><span>Otra ronda · 再来一轮</span></button> : <div className="jp34-bandeja__fichas" role="group" aria-label="Fichas · 词卡">
          {fichas.map((f, i) => (
            <button key={f.id} type="button" className={`jp34-ficha${fantasma?.f.id === f.id ? " is-fuera" : ""}`} data-usada={!!colgadas[f.id] || undefined} disabled={!!colgadas[f.id]} aria-pressed={activa?.id === f.id} style={{ "--i": i }} onPointerDown={(e) => pulsar(e, f)} onClick={() => elegir(f)}>
              <span lang={f.lengua}>{f.texto}</span>
            </button>
          ))}
        </div>}
      </div>

      {fantasma && createPortal(<div className="jp34-fantasma" style={{ transform: `translate(${fantasma.x}px, ${fantasma.y}px)` }} aria-hidden="true"><span>{fantasma.f.texto}</span></div>, document.body)}
      <CapaJuegoFx fx={fx} conMono={false} />
      {fin && (
        <PantallaFinal
          estrellas={estrellas}
          sello="图"
          titulo={estrellas === 3 ? "¡Árbol perfecto!" : "¡Árbol completo!"}
          tituloZh={estrellas === 3 ? "完美的导图！" : "导图完成了！"}
          datos={[
            { etiqueta: "Palabras · 词语", valor: total },
            { etiqueta: "Fallos · 错误", valor: errores },
            { etiqueta: "XP · 经验", valor: total * 2 + 10 },
          ]}
          repaso={fichas.map((f) => ({ es: f.es, zh: f.zh, ok: !falladas.has(f.id), conFallos: falladas.has(f.id) }))}
        >
          <BotonFx tono="oro" onClick={onRonda}><ShuffleIcon size={18} aria-hidden="true" /> Otra ronda · 再来一轮</BotonFx>
          {siguienteUnidad && <BotonFx tono="laca" onClick={siguienteUnidad.jugar}><ArrowRightIcon size={18} aria-hidden="true" /> Unidad {siguienteUnidad.numero} · 下一单元</BotonFx>}
          <BotonFx tono="claro" onClick={() => (setFin(false), setVisto(true))}><CheckIcon size={18} aria-hidden="true" /> Ver mi árbol · 看我的树</BotonFx>
          <BotonFx tono="claro" onClick={onCambiar}>Otra unidad · 其他单元</BotonFx>
        </PantallaFinal>
      )}
    </>
  );
}

// ---------- Mapa libre: lienzo con zoom, ramas que se tienden de un nodo a otro y todas las palabras de la unidad ----------
function MapaLibre({ contenido, ponerMarco, onRonda }) {
  const { playCorrect, playWrong, playClick } = useSound();
  const svgRef = React.useRef(null);
  const [lienzoRef, medida] = useMedida();
  const tam = medida || { w: 390, h: 500 };
  const [mapa, setMapa] = React.useState({ nodos: [], aristas: [] });
  const [fichas, setFichas] = React.useState([]);
  const [vista, setVista] = React.useState({ x: 200, y: 400, k: 1 });
  const [sel, setSel] = React.useState(null); // {tipo:'nodo'|'arista', id}
  const [cable, setCable] = React.useState(null); // rama en curso {de, x, y}
  const [fantasma, setFantasma] = React.useState(null); // ficha arrastrada {ficha, x, y}
  const [cajonAbierto, setCajonAbierto] = React.useState(true);
  const [modal, setModal] = React.useState(null); // {inicial?, idEditar?}
  const vistaRef = React.useRef(vista);
  vistaRef.current = vista;
  const mapaRef = React.useRef(mapa);
  mapaRef.current = mapa;

  // Encuadra el mapa; en mapas muy grandes no baja del tamaño en que se lee
  const encuadrar = React.useCallback((nodos, w = tam.w, h = tam.h) => {
    const b = limites(nodos);
    const k = Math.max(w < 600 ? 0.62 : 0.5, Math.min(w < 600 ? 1.2 : 1.6, (w - 28) / (b.x1 - b.x0 || 1), (h - 40) / (b.y1 - b.y0 || 1)));
    setVista({ k, x: w / 2 - ((b.x0 + b.x1) / 2) * k, y: h / 2 - ((b.y0 + b.y1) / 2) * k });
  }, [tam.w, tam.h]);

  // Carga el mapa guardado o el primero
  const medido = !!medida;
  React.useEffect(() => {
    if (!medido) return;
    let guardado = null;
    try {
      guardado = JSON.parse(localStorage.getItem(claveLibre(contenido)) || "null");
    } catch {}
    const base = guardado?.nodos?.length ? guardado : mapaLibreInicial(contenido, tam.w < 600);
    setMapa({ nodos: base.nodos, aristas: base.aristas || [] });
    const usados = new Set(base.nodos.map((n) => n.vocab).filter(Boolean));
    setFichas(contenido.vocabulario.map((v, i) => ({ id: `v${i}`, texto: v.espanol, sub: v.chino, tipo: "palabra", habla: v.espanol })).filter((f) => !usados.has(f.texto)));
    encuadrar(base.nodos);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contenido, medido]);

  // Guardar el mapa libre
  React.useEffect(() => {
    if (!mapa.nodos.length) return undefined;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(claveLibre(contenido), JSON.stringify(mapa));
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [mapa, contenido]);

  const aMundo = React.useCallback((cx, cy) => {
    const r = svgRef.current.getBoundingClientRect();
    const v = vistaRef.current;
    return { x: (cx - r.left - v.x) / v.k, y: (cy - r.top - v.y) / v.k };
  }, []);
  const aPantalla = React.useCallback((p) => {
    const r = svgRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
    const v = vistaRef.current;
    return { x: r.left + v.x + p.x * v.k, y: r.top + v.y + p.y * v.k };
  }, []);

  const conectar = React.useCallback((de, a) => {
    if (!de || !a || de === a) return false;
    const { aristas } = mapaRef.current;
    if (aristas.some((x) => (x.de === de && x.a === a) || (x.de === a && x.a === de))) return false;
    setMapa((m) => ({ ...m, aristas: [...m.aristas, { id: nuevoId("a"), de, a, nueva: true }] }));
    return true;
  }, []);

  // ---------- Gestos sobre el lienzo ----------
  const punteros = React.useRef(new Map());
  const gesto = React.useRef(null);

  const alPulsar = (e) => {
    const svg = svgRef.current;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      svg.setPointerCapture(e.pointerId);
    } catch {}
    if (punteros.current.size === 2) {
      const [p1, p2] = [...punteros.current.values()];
      gesto.current = { tipo: "pinza", d0: Math.hypot(p1.x - p2.x, p1.y - p2.y), v0: { ...vistaRef.current }, m0: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 } };
      setCable(null);
      return;
    }
    const asa = e.target.closest?.("[data-asa]");
    const nodoEl = e.target.closest?.("[data-nodo]");
    const aristaEl = e.target.closest?.("[data-arista]");
    if (asa) {
      const p = aMundo(e.clientX, e.clientY);
      gesto.current = { tipo: "asa", de: asa.getAttribute("data-asa") };
      setCable({ de: gesto.current.de, x: p.x, y: p.y });
      playClick?.();
      return;
    }
    if (nodoEl) {
      const id = nodoEl.getAttribute("data-nodo");
      const n = mapaRef.current.nodos.find((x) => x.id === id);
      const p = aMundo(e.clientX, e.clientY);
      gesto.current = { tipo: "nodo", id, dx: p.x - n.x, dy: p.y - n.y, sx: e.clientX, sy: e.clientY, movido: false, fijo: n.fijo };
      return;
    }
    if (aristaEl) {
      gesto.current = { tipo: "toque-arista", id: aristaEl.getAttribute("data-arista"), sx: e.clientX, sy: e.clientY };
      return;
    }
    gesto.current = { tipo: "pan", sx: e.clientX, sy: e.clientY, v0: { ...vistaRef.current }, movido: false };
  };

  const alMover = (e) => {
    if (!punteros.current.has(e.pointerId)) return;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (!g) return;
    if (g.tipo === "pinza" && punteros.current.size >= 2) {
      const [p1, p2] = [...punteros.current.values()];
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const k = Math.max(0.3, Math.min(2.6, g.v0.k * (d / g.d0)));
      const r = svgRef.current.getBoundingClientRect();
      const m = { x: (p1.x + p2.x) / 2 - r.left, y: (p1.y + p2.y) / 2 - r.top };
      const m0 = { x: g.m0.x - r.left, y: g.m0.y - r.top };
      const wx = (m0.x - g.v0.x) / g.v0.k;
      const wy = (m0.y - g.v0.y) / g.v0.k;
      setVista({ k, x: m.x - wx * k, y: m.y - wy * k });
    } else if (g.tipo === "pan") {
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 4) g.movido = true;
      setVista({ ...g.v0, x: g.v0.x + e.clientX - g.sx, y: g.v0.y + e.clientY - g.sy });
    } else if (g.tipo === "nodo") {
      if (!g.movido && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 6) return;
      g.movido = true;
      if (g.fijo) return;
      const p = aMundo(e.clientX, e.clientY);
      setMapa((m) => ({ ...m, nodos: m.nodos.map((n) => (n.id === g.id ? { ...n, x: Math.round(p.x - g.dx), y: Math.round(p.y - g.dy) } : n)) }));
    } else if (g.tipo === "asa") {
      const p = aMundo(e.clientX, e.clientY);
      setCable({ de: g.de, x: p.x, y: p.y });
    }
  };

  const alSoltar = (e) => {
    punteros.current.delete(e.pointerId);
    const g = gesto.current;
    if (!g) return;
    if (g.tipo === "pinza") {
      if (punteros.current.size < 2) gesto.current = null;
      return;
    }
    gesto.current = null;
    if (g.tipo === "asa") {
      const destino = nodoEn(mapaRef.current.nodos, aMundo(e.clientX, e.clientY));
      setCable(null);
      if (destino && conectar(g.de, destino.id)) playClick?.();
    } else if (g.tipo === "nodo") {
      if (!g.movido) {
        setSel({ tipo: "nodo", id: g.id });
        const n = mapaRef.current.nodos.find((x) => x.id === g.id);
        if (n?.habla) speak(n.habla, 0.9, "m");
        else playClick?.();
        const ahora = Date.now();
        if (g.id === ultimoToque.current.id && ahora - ultimoToque.current.t < 380) setModal({ idEditar: g.id, inicial: n });
        ultimoToque.current = { id: g.id, t: ahora };
      }
    } else if (g.tipo === "toque-arista") {
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 8) setSel({ tipo: "arista", id: g.id });
    } else if (g.tipo === "pan" && !g.movido) setSel(null);
  };
  const ultimoToque = React.useRef({ id: null, t: 0 });

  // Rueda: zoom alrededor del cursor (escucha no pasiva para poder cancelar el scroll)
  React.useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const rueda = (e) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      const v = vistaRef.current;
      const k = Math.max(0.3, Math.min(2.6, v.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))));
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      setVista({ k, x: mx - ((mx - v.x) / v.k) * k, y: my - ((my - v.y) / v.k) * k });
    };
    svg.addEventListener("wheel", rueda, { passive: false });
    return () => svg.removeEventListener("wheel", rueda);
  }, []);

  const zoom = (factor) => {
    const v = vistaRef.current;
    const k = Math.max(0.3, Math.min(2.6, v.k * factor));
    setVista({ k, x: tam.w / 2 - ((tam.w / 2 - v.x) / v.k) * k, y: tam.h / 2 - ((tam.h / 2 - v.y) / v.k) * k });
  };

  // Desplaza la vista (animada) para que un punto del mundo quede dentro del lienzo
  const asegurarVisible = React.useCallback(
    (p, medio = { w: 160, h: 50 }) => {
      const v = vistaRef.current;
      const sx = v.x + p.x * v.k;
      const sy = v.y + p.y * v.k;
      const mx = Math.min((medio.w / 2) * v.k + 24, tam.w / 3);
      const my = Math.min((medio.h / 2) * v.k + 24, tam.h / 3);
      const dx = sx < mx ? mx - sx : sx > tam.w - mx ? tam.w - mx - sx : 0;
      const dy = sy < my ? my - sy : sy > tam.h - my ? tam.h - my - sy : 0;
      if (!dx && !dy) return;
      if (reducido()) return setVista({ ...v, x: v.x + dx, y: v.y + dy });
      const t0 = performance.now();
      const paso = (ahora) => {
        const t = Math.min(1, (ahora - t0) / 320);
        const s = 1 - Math.pow(1 - t, 3);
        setVista({ ...v, x: v.x + dx * s, y: v.y + dy * s });
        if (t < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    },
    [tam.w, tam.h],
  );

  // ---------- Fichas ----------
  const colocarFicha = (ficha, punto, destino) => {
    const geoFicha = geometria({ tipo: ficha.tipo, texto: ficha.texto, sub: ficha.sub });
    let pos = punto;
    if (destino) {
      // Encima de un nodo (o con un nodo seleccionado): se coloca a su lado y se une
      const fuera = Math.abs(destino.x) < 60 ? 1 : Math.sign(destino.x);
      const hermanos = mapaRef.current.aristas.filter((a) => a.de === destino.id || a.a === destino.id).length;
      pos = { x: destino.x + fuera * (geometria(destino).w / 2 + 46 + geoFicha.w / 2), y: destino.y + (hermanos % 4) * (geoFicha.h + 8) - (geoFicha.h + 8) };
    } else if (!pos) {
      const v = vistaRef.current;
      pos = { x: (tam.w / 2 - v.x) / v.k + Math.random() * 80 - 40, y: (tam.h / 2 - v.y) / v.k + Math.random() * 80 - 40 };
    }
    pos = huecoLibre(pos, geoFicha, mapaRef.current.nodos);
    asegurarVisible(pos, geoFicha);
    const nodo = { id: nuevoId("p"), tipo: ficha.tipo, texto: ficha.texto, sub: ficha.sub, x: Math.round(pos.x), y: Math.round(pos.y), color: "papel", habla: ficha.habla, vocab: ficha.texto, nuevo: true };
    setMapa((m) => ({ ...m, nodos: [...m.nodos, nodo] }));
    setFichas((f) => f.filter((x) => x.id !== ficha.id));
    if (destino) setTimeout(() => conectar(destino.id, nodo.id), 0);
    speak(ficha.habla, 0.9, "m");
  };
  const nodoElegido = () => (sel?.tipo === "nodo" ? mapaRef.current.nodos.find((n) => n.id === sel.id) : null);

  const pulsarFicha = (e, ficha) => {
    if (e.button) return;
    const inicio = { x: e.clientX, y: e.clientY };
    let arrastrando = false;
    const mover = (ev) => {
      if (Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) > 7) arrastrando = true;
      if (arrastrando) setFantasma({ ficha, x: ev.clientX, y: ev.clientY });
    };
    const soltar = (ev) => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      setFantasma(null);
      if (ev.type === "pointercancel") return; // el dedo estaba deslizando la fila
      if (!arrastrando) return colocarFicha(ficha, null, nodoElegido());
      const r = svgRef.current.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
      const p = aMundo(ev.clientX, ev.clientY);
      colocarFicha(ficha, p, nodoEn(mapaRef.current.nodos, p));
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  };

  // ---------- Acciones ----------
  const borrar = React.useCallback(() => {
    if (!sel) return;
    if (sel.tipo === "arista") setMapa((m) => ({ ...m, aristas: m.aristas.filter((x) => x.id !== sel.id) }));
    else {
      const n = mapaRef.current.nodos.find((x) => x.id === sel.id);
      if (!n || n.tipo === "centro") return;
      setMapa((m) => ({ nodos: m.nodos.filter((x) => x.id !== n.id), aristas: m.aristas.filter((a) => a.de !== n.id && a.a !== n.id) }));
      // La palabra vuelve a la bandeja
      if (n.vocab) setFichas((f) => [{ id: nuevoId("f"), texto: n.texto, sub: n.sub, tipo: n.tipo, habla: n.habla }, ...f]);
    }
    setSel(null);
    playClick?.();
  }, [sel, playClick]);

  React.useEffect(() => {
    const tecla = (e) => {
      if (modal || /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === "Delete" || e.key === "Backspace") borrar();
      if (e.key === "Escape") setSel(null);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [borrar, modal]);

  const pintar = (color) => {
    if (sel?.tipo !== "nodo") return;
    setMapa((m) => ({ ...m, nodos: m.nodos.map((n) => (n.id === sel.id && n.tipo !== "centro" ? { ...n, color } : n)) }));
    playClick?.();
  };

  const guardarModal = (texto, sub) => {
    if (modal?.idEditar) setMapa((m) => ({ ...m, nodos: m.nodos.map((n) => (n.id === modal.idEditar ? { ...n, texto, sub } : n)) }));
    else {
      const v = vistaRef.current;
      const base = nodoElegido();
      const geo = geometria({ tipo: "libre", texto, sub });
      const pos = huecoLibre({ x: base ? base.x + geometria(base).w / 2 + 120 : (tam.w / 2 - v.x) / v.k, y: base ? base.y + 40 : (tam.h / 2 - v.y) / v.k + 60 }, geo, mapaRef.current.nodos);
      asegurarVisible(pos, geo);
      const nodo = { id: nuevoId("p"), tipo: "libre", texto, sub, x: Math.round(pos.x), y: Math.round(pos.y), color: "jade", nuevo: true };
      setMapa((m) => ({ ...m, nodos: [...m.nodos, nodo] }));
      if (base) setTimeout(() => conectar(base.id, nodo.id), 0);
      setSel({ tipo: "nodo", id: nodo.id });
    }
    setModal(null);
  };

  const reiniciarLibre = () => {
    if (!window.confirm("¿Borrar tu mapa y empezar de nuevo? · 要清除导图重新开始吗？")) return;
    try {
      localStorage.removeItem(claveLibre(contenido));
    } catch {}
    onRonda();
  };

  // ---------- Exportar PNG ----------
  const exportar = async () => {
    const svg = svgRef.current;
    if (!svg) return;
    const copia = svg.cloneNode(true);
    copia.querySelectorAll(".jp34-solo-pantalla").forEach((el) => el.remove());
    const capa = copia.querySelector("[data-capa]");
    const b = limites(mapaRef.current.nodos);
    const m = 40;
    const ancho = Math.ceil(b.x1 - b.x0 + m * 2);
    const alto = Math.ceil(b.y1 - b.y0 + m * 2 + 50);
    capa.setAttribute("transform", `translate(${m - b.x0},${m + 50 - b.y0})`);
    copia.setAttribute("width", ancho);
    copia.setAttribute("height", alto);
    copia.setAttribute("viewBox", `0 0 ${ancho} ${alto}`);
    copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copia.removeAttribute("class");
    const fondo = copia.querySelector("[data-fondo]");
    fondo?.setAttribute("width", ancho);
    fondo?.setAttribute("height", alto);
    const ns = "http://www.w3.org/2000/svg";
    const titulo = document.createElementNS(ns, "text");
    titulo.setAttribute("x", 24);
    titulo.setAttribute("y", 36);
    titulo.setAttribute("fill", "#8f0c21");
    titulo.setAttribute("style", `font: 800 18px ${FUENTE_UI}`);
    titulo.textContent = `Wukong Español · ${contenido.nivel} · U${contenido.numero} · 思维导图`;
    copia.insertBefore(titulo, capa);
    const datos = new XMLSerializer().serializeToString(copia);
    const img = new Image();
    const url = URL.createObjectURL(new Blob([datos], { type: "image/svg+xml;charset=utf-8" }));
    try {
      await new Promise((ok, mal) => {
        img.onload = ok;
        img.onerror = mal;
        img.src = url;
      });
      const escala = 2;
      const lienzo = document.createElement("canvas");
      lienzo.width = ancho * escala;
      lienzo.height = alto * escala;
      const ctx = lienzo.getContext("2d");
      ctx.scale(escala, escala);
      ctx.drawImage(img, 0, 0);
      const enlace = document.createElement("a");
      enlace.download = `mapa-mental-U${contenido.numero}.png`;
      enlace.href = lienzo.toDataURL("image/png");
      enlace.click();
      playCorrect?.();
    } catch {
      playWrong?.();
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const accionesRef = React.useRef({});
  accionesRef.current = { exportar, reiniciarLibre };
  React.useEffect(() => {
    ponerMarco({
      acciones: [
        { icono: <DownloadIcon size={20} />, es: "Guardar como imagen", zh: "导出图片", onClick: () => accionesRef.current.exportar() },
        { icono: <RotateCcwIcon size={20} />, es: "Empezar de nuevo", zh: "重置", onClick: () => accionesRef.current.reiniciarLibre() },
      ],
    });
  }, [ponerMarco]);

  // ---------- Render ----------
  const porId = React.useMemo(() => Object.fromEntries(mapa.nodos.map((n) => [n.id, n])), [mapa.nodos]);
  const origenCable = cable ? porId[cable.de] : null;
  const nodoSel = sel?.tipo === "nodo" ? porId[sel.id] : null;
  const puedeBorrar = sel && (sel.tipo === "arista" || (nodoSel && nodoSel.tipo !== "centro"));

  return (
    <>
      <div className="jp34-lienzo" ref={lienzoRef}>
        <svg ref={svgRef} className={cable ? "is-cableando" : undefined} width={tam.w} height={tam.h} onPointerDown={alPulsar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar} role="application" aria-label="Lienzo del mapa mental · 思维导图画布">
          <TintesMapa />
          <defs>
            <pattern id="jp34-n-seda" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform={`translate(${vista.x},${vista.y}) scale(${vista.k})`}><path d="M22 4 L40 22 L22 40 L4 22Z M22 14 L30 22 L22 30 L14 22Z" fill="none" stroke="#a9834a" strokeOpacity="0.17" /></pattern>
            <linearGradient id="jp34-n-luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.28" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.22" /></linearGradient>
          </defs>
          <rect data-fondo="" x="0" y="0" width={tam.w} height={tam.h} fill="#f3e4c1" />
          <rect className="jp34-solo-pantalla" x="0" y="0" width={tam.w} height={tam.h} fill="url(#jp34-n-seda)" />
          <g data-capa="" transform={`translate(${vista.x},${vista.y}) scale(${vista.k})`}>
            {mapa.aristas.map((a) => {
              const de = porId[a.de], hacia = porId[a.a];
              if (!de || !hacia) return null;
              const p = puntosRama(de, hacia);
              const elegida = sel?.tipo === "arista" && sel.id === a.id;
              return (
                <g key={a.id} data-arista={a.id} className="jp34-tallo">
                  <path className="jp34-solo-pantalla" d={cinta(p, 30, 30, 0)} fill="transparent" />
                  {elegida && <path className="jp34-solo-pantalla" d={cinta(p, 24, 14, 0)} fill="#ffcf4a" />}
                  <path d={cinta(p, de.tipo === "centro" ? 17 : 10, de.tipo === "centro" ? 7 : 5)} fill="url(#jp34-m-rama)" stroke="#3a1a0a" strokeWidth="1" />
                </g>
              );
            })}
            {origenCable && <path className="jp34-solo-pantalla" d={curva(lado(origenCable, cable), { x: cable.x, y: cable.y, eje: "p" })} fill="none" stroke="#2f9a5e" strokeWidth="6" strokeDasharray="2 12" strokeLinecap="round" />}
            {mapa.nodos.map((n) => <NodoSVG key={n.id} nodo={n} seleccionado={sel?.tipo === "nodo" && sel.id === n.id} />)}
          </g>
        </svg>
        <div className="jp34-zoom" role="group" aria-label="Zoom · 缩放">
          <button type="button" onClick={() => zoom(1.2)} aria-label="Acercar · 放大"><PlusIcon size={22} aria-hidden="true" /></button>
          <button type="button" onClick={() => zoom(1 / 1.2)} aria-label="Alejar · 缩小"><MinusIcon size={22} aria-hidden="true" /></button>
          <button type="button" onClick={() => encuadrar(mapa.nodos)} aria-label="Centrar · 居中"><LocateFixedIcon size={22} aria-hidden="true" /></button>
        </div>
      </div>

      <div className="jp34-bandeja jp34-bandeja--libre">
        <div className="jp34-herramientas" data-nodo={(nodoSel && nodoSel.tipo !== "centro") || undefined}>
          <button type="button" className="jp34-herramienta" onClick={() => setModal({})}><PlusIcon size={20} strokeWidth={3} aria-hidden="true" /><span>Idea · 想法</span></button>
          {nodoSel && <button type="button" className="jp34-herramienta" onClick={() => setModal({ idEditar: nodoSel.id, inicial: nodoSel })} aria-label="Editar · 编辑"><PencilIcon size={20} aria-hidden="true" /></button>}
          {puedeBorrar && <button type="button" className="jp34-herramienta" onClick={borrar} aria-label="Borrar · 删除"><Trash2Icon size={20} aria-hidden="true" /></button>}
          {nodoSel && nodoSel.tipo !== "centro" ? (
            <div className="jp34-colores" role="group" aria-label="Color · 颜色">
              {Object.entries(COLORES).map(([c, v]) => <button key={c} type="button" aria-pressed={nodoSel.color === c} onClick={() => pintar(c)} aria-label={v.nombre}><span style={{ background: v.fill }} /></button>)}
            </div>
          ) : !sel && <p>Toca una palabra para añadirla <span lang="zh">点词语添加</span></p>}
          <button type="button" className="jp34-herramienta jp34-herramienta--cajon" onClick={() => setCajonAbierto((a) => !a)} aria-expanded={cajonAbierto} aria-label={`Palabras · 词语 (${fichas.length})`}><b>{fichas.length}</b>{cajonAbierto ? <ChevronDownIcon size={20} aria-hidden="true" /> : <ChevronUpIcon size={20} aria-hidden="true" />}</button>
        </div>
        {cajonAbierto && (
          <div className="jp34-bandeja__fichas" role="group" aria-label="Palabras · 词语">
            {fichas.length === 0 && <p>¡Todas las palabras están en tu mapa! · 所有词语都在导图上了！</p>}
            {fichas.map((f) => (
              <button key={f.id} type="button" className={`jp34-ficha${fantasma?.ficha.id === f.id ? " is-fuera" : ""}`} onPointerDown={(e) => pulsarFicha(e, f)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); colocarFicha(f, null, nodoElegido()); } }}>
                <span lang="es">{f.texto}<small lang="zh">{f.sub}</small></span>
              </button>
            ))}
          </div>
        )}
      </div>

      {fantasma && createPortal(<div className="jp34-fantasma" style={{ transform: `translate(${fantasma.x}px, ${fantasma.y}px)` }} aria-hidden="true"><span>{fantasma.ficha.texto}</span></div>, document.body)}
      {modal && <ModalTexto inicial={modal.inicial} onGuardar={guardarModal} onCerrar={() => setModal(null)} />}
    </>
  );
}
