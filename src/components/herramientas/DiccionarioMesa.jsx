import * as React from "react";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, HeartIcon, QuoteIcon, SearchIcon, SnailIcon, Volume2Icon, XIcon } from "lucide-react";
import { speak } from "../lesson/fx.js";
import { temaZh } from "../../lib/temasDiccionario.js";
import { puede3d } from "../tres/index.jsx";
import { HojaInferior } from "../app/HojaInferior.jsx";
import { useModalAccesible } from "../../lib/useModalAccesible.js";
import { LibroVivo } from "../voz/LibroVivo.jsx";
import { useAltoUtil, useModo } from "../voz/useAltoUtil.js";
import { useLanguage } from "../../lib/i18n.jsx";
import { Segmentos, escribiendo, sinMovimiento } from "./comun.jsx";

// Diccionario en todos los tamaños. Se busca en los cuatro tomos a la vez; el libro 3D pasa hojas hasta la palabra y la
// escribe al ritmo de la voz. PC y tableta: una mesa entera con el libro en medio; sus uñeros son el índice y las palabras
// son tiras de papel (PC: una fila que corre · tableta: dos columnas) · móvil: lista + hoja inferior.
const SEDA = { A1: "#1d5a38", A2: "#a3182c", B1: "#3a3a48", B2: "#4b2578" };
const LIBRO_ENTERO = { zh: "西汉词典", color: "#16305e" };
const SUGERENCIAS = ["hola", "familia", "viaje", "comer", "cultura", "salud"];
const ALTO = 60; // alto fijo de cada fila: solo se pintan las que se ven
const TIRA = 184; // PC: ancho de cada tira
const GRUPOS = ["ABCD", "EFGH", "IJKLM", "NÑOPQ", "RSTUV", "WXYZ"]; // los uñeros del libro (UNEROS en voz/3d/tomo.js)
const ALTO_DIA = 196; // palabra del día, al principio de la lista del móvil
const ALFABETO = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
const colador = new Intl.Collator("es", { sensitivity: "base" });
const soloLetras = (t) => String(t || "").replace(/^[^\p{L}]+/u, "");
const empiezaPorLetra = (e) => !/^[^\p{L}]*\d/u.test(e.w.es); // «11-M» va con la M, pero no es la primera palabra de la M
const sinArticulo = (n) => n.replace(/^(el|la|los|las|un|una)\s+/, "");
// iPhone y iPad solo dejan sonar dentro del toque: ahí la voz no espera a que el libro llegue a la página
const EN_EL_TOQUE = typeof navigator !== "undefined" && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

// En la página del libro el tema va en una línea: en los dos idiomas solo si cabe
const rotuloTema = (t) => (t && temaZh(t) && t.length + temaZh(t).length < 22 ? `${t} ${temaZh(t)}` : temaZh(t) || t || "");

/** Cuanto menor, mejor coincide: exacta, empieza por, empieza una palabra, contiene. */
function rango(e, q, qZh) {
  const base = sinArticulo(e.n);
  if (e.n === q || base === q || e.w.zh === qZh) return 0;
  // Una sola letra: primero las palabras que empiezan por ella; con artículo delante, después
  if (/^\p{L}$/u.test(q) && soloLetras(e.n).startsWith(q) && empiezaPorLetra(e)) return 0.5;
  if (e.n.startsWith(q) || base.startsWith(q)) return 1;
  if (String(e.w.zh).startsWith(qZh)) return 2;
  if (e.n.includes(` ${q}`)) return 3;
  return 4;
}

export function DiccionarioMesa({ tomos, norm, inicial, favoritos }) {
  const { favorites, addFavorite, removeFavorite, isFavorite } = favoritos;
  const modo = useModo();
  const movil = modo === "movil";
  const [datos, setDatos] = React.useState({});
  const [fallo, setFallo] = React.useState(false);
  const [intento, setIntento] = React.useState(0);
  const [ambito, setAmbito] = React.useState("todos");
  const [q, setQ] = React.useState("");
  const [enCampo, setEnCampo] = React.useState(false);
  const [tema, setTema] = React.useState("");
  const [elegida, setElegida] = React.useState(null);
  const [hoja, setHoja] = React.useState(false); // móvil: ficha abierta
  const [voz, setVoz] = React.useState({ n: 0, que: "palabra" });
  const [arriba, setArriba] = React.useState(0);
  const [altoLista, setAltoLista] = React.useState(640);
  const [lupa, setLupa] = React.useState("");
  const raiz = React.useRef(null);
  const lista = React.useRef(null);
  const campo = React.useRef(null);
  const mapa = React.useRef(null); // qué parte del libro hay en cada punto (lo pone la escena 3D)
  const { ayuda } = useLanguage();
  useAltoUtil(raiz);

  // Los tomos llegan de uno en uno (A1 primero): se puede buscar desde el primer momento
  React.useEffect(() => {
    let vivo = true;
    setFallo(false);
    (async () => {
      for (const t of tomos) {
        try {
          const palabras = await t.load();
          if (!vivo) return;
          setDatos((d) => (d[t.key] ? d : { ...d, [t.key]: palabras.map((w, i) => ({ id: `${t.key}-${i}`, w, k: t.key, n: norm(w.es), ini: inicial(w.es) })) }));
        } catch {
          if (vivo) setFallo(true);
        }
      }
    })();
    return () => {
      vivo = false;
    };
  }, [tomos, norm, inicial, intento]);

  const todas = React.useMemo(() => tomos.flatMap((t) => datos[t.key] || []).sort((a, b) => colador.compare(soloLetras(a.w.es), soloLetras(b.w.es))), [datos, tomos]);
  const sitios = React.useMemo(() => new Map(todas.map((e, i) => [e.id, i / Math.max(1, todas.length - 1)])), [todas]);
  const delAmbito = React.useMemo(() => {
    if (ambito === "todos") {
      // La misma palabra con la misma traducción sale una vez, con su nivel más bajo
      const vistas = new Map();
      for (const e of todas) {
        const c = `${e.n}|${e.w.zh}`;
        const otra = vistas.get(c);
        if (!otra || e.k < otra.k) vistas.set(c, e);
      }
      return todas.filter((e) => vistas.get(`${e.n}|${e.w.zh}`) === e);
    }
    if (ambito !== "guardadas") return todas.filter((e) => e.k === ambito);
    const guardadas = new Set(favorites.map((f) => norm(f.word)));
    const vistas = new Set();
    return todas.filter((e) => guardadas.has(e.n) && !vistas.has(e.n) && vistas.add(e.n));
  }, [todas, ambito, favorites, norm]);
  const temas = React.useMemo(() => {
    const cuenta = new Map();
    for (const { w } of delAmbito) if (w.theme) cuenta.set(w.theme, (cuenta.get(w.theme) || 0) + 1);
    return [...cuenta].sort((a, b) => colador.compare(a[0], b[0]));
  }, [delAmbito]);

  const qDiferida = React.useDeferredValue(q);
  const texto = norm(qDiferida.trim());
  const textoZh = qDiferida.trim();
  const palabras = React.useMemo(() => {
    const base = tema ? delAmbito.filter((e) => e.w.theme === tema) : delAmbito;
    if (!texto) return base;
    return base
      .filter((e) => e.n.includes(texto) || String(e.w.zh).includes(textoZh))
      .map((e) => [rango(e, texto, textoZh), e])
      .sort((a, b) => a[0] - b[0] || a[1].n.length - b[1].n.length)
      .map((x) => x[1]);
  }, [delAmbito, tema, texto, textoZh]);

  // Con pocos resultados, la fila sigue con las vecinas del diccionario
  const mejor = texto ? palabras[0]?.id : null;
  const filas = React.useMemo(() => {
    if (!mejor || palabras.length > 6) return palabras;
    const vistas = new Set(palabras.map((e) => e.id));
    const i = delAmbito.findIndex((e) => e.id === mejor);
    const cerca = delAmbito.slice(Math.max(0, i - 8), i + 9).filter((e) => !vistas.has(e.id));
    return cerca.length ? [...palabras, { id: "cerca", sep: true }, ...cerca] : palabras;
  }, [palabras, mejor, delAmbito]);

  const palabraDelDia = datos.A1 ? datos.A1[Math.floor(Date.now() / 86400000) % datos.A1.length] : null;
  const actual = elegida || palabraDelDia;
  const indice = actual ? filas.findIndex((e) => e.id === actual.id) : -1;
  const conDia = movil && !texto && !tema && ambito === "todos" && !!palabraDelDia;
  const previo = conDia ? ALTO_DIA : 0;
  const columnas = modo === "tableta" ? 2 : 1;

  const reloj = React.useRef(0);
  React.useEffect(() => () => clearTimeout(reloj.current), []);
  /** Pronuncia y avisa al libro. `paginas`: espera a que las hojas lleguen, para que la palabra se escriba al sonar. */
  const decir = React.useCallback((entrada, { que = "palabra", ritmo, paginas = 0 } = {}) => {
    if (!entrada) return;
    clearTimeout(reloj.current);
    const ya = () => {
      setVoz((v) => ({ n: v.n + 1, que }));
      speak(que === "ejemplo" ? entrada.w.exampleEs : entrada.w.es, ritmo);
    };
    if (!paginas || EN_EL_TOQUE || sinMovimiento() || !puede3d()) ya();
    else reloj.current = setTimeout(ya, paginas);
  }, []);

  const alPrincipio = () => lista.current && ((lista.current.scrollTop = 0), (lista.current.scrollLeft = 0));
  const asomar = (i, centrar) => {
    const caja = lista.current;
    if (!caja || i < 0) return;
    if (modo === "pc") {
      const x = i * TIRA;
      if (centrar || x < caja.scrollLeft || x + TIRA > caja.scrollLeft + caja.clientWidth) caja.scrollTo({ left: x - (caja.clientWidth - TIRA) / 2, behavior: sinMovimiento() || Math.abs(x - caja.scrollLeft) > 3000 ? "auto" : "smooth" });
      return;
    }
    const y = previo + Math.floor(i / columnas) * ALTO;
    if (centrar && columnas === 2) return void (caja.scrollTop = y);
    if (y < caja.scrollTop) caja.scrollTop = y;
    else if (y + ALTO > caja.scrollTop + caja.clientHeight) caja.scrollTop = y + ALTO - caja.clientHeight;
  };
  const elegir = (entrada, { sonar = false, centrar = false } = {}) => {
    if (!entrada || entrada.sep) return;
    const otra = entrada.id !== actual?.id;
    if (otra) {
      clearTimeout(reloj.current); // la voz pendiente de la palabra anterior ya no toca
      setElegida(entrada);
      asomar(filas.findIndex((e) => e.id === entrada.id), centrar);
    }
    if (sonar) decir(entrada, { paginas: otra ? 620 : 0 });
  };
  const abrir = (entrada) => {
    elegir(entrada);
    setHoja(true);
    decir(entrada, { paginas: 1150 }); // la hoja sube y el libro se abre
  };
  const cerrarHoja = React.useCallback(() => {
    clearTimeout(reloj.current);
    setHoja(false);
  }, []);
  // Flechas de la lista: el orden que se ve en ella
  const mover = (n, op) => {
    const orden = filas.filter((e) => !e.sep);
    if (!orden.length) return;
    const i = orden.findIndex((e) => e.id === actual?.id);
    elegir(orden[Math.max(0, Math.min(orden.length - 1, i < 0 ? 0 : i + n))], op);
  };
  // El libro va por orden alfabético: tras buscar, sus páginas de al lado son las vecinas del diccionario, no los resultados
  const paginas = !texto && palabras.length > 1 ? palabras : delAmbito.length > 1 ? delAmbito : todas;
  const pagina = React.useMemo(() => {
    if (!actual) return -1;
    const i = paginas.findIndex((e) => e.id === actual.id);
    return i >= 0 ? i : paginas.findIndex((e) => e.n === actual.n);
  }, [paginas, actual]);
  const pasarPagina = (n, op) => {
    if (pagina < 0) return mover(n, op);
    elegir(paginas[Math.max(0, Math.min(paginas.length - 1, pagina + n))], op);
  };
  const deLetra = (l) => {
    const suyas = paginas.filter((e) => e.ini === l);
    return suyas.find(empiezaPorLetra) || suyas[0];
  };
  // Índice, uñero del libro o letra tecleada en la lista: a la primera palabra de esa letra
  const irALetra = (l, op) => {
    const otra = deLetra(l);
    if (!otra) return;
    if (q) (setQ(""), (saltar.current = otra.id));
    else asomar(palabras.indexOf(otra), true);
    elegir(otra, { ...op, centrar: true });
  };
  // Cada toque en un uñero pasa a la letra siguiente de su grupo
  const tocarUnero = (grupo, op) => {
    const suyas = grupo.split("").filter((l) => letras.has(l));
    if (suyas.length) irALetra(suyas[(suyas.indexOf(actual?.ini) + 1) % suyas.length], op);
  };
  const cambiarAmbito = (k) => {
    setAmbito(k);
    setTema("");
    alPrincipio();
    const primera = (k === "todos" || k === "guardadas" ? null : todas.find((e) => e.k === k)) || null;
    if (primera && !texto && !movil) setElegida(primera);
  };
  const buscar = (t) => {
    setQ(t);
    alPrincipio();
  };
  // La búsqueda abre sola la mejor coincidencia
  React.useEffect(() => {
    if (!texto) return;
    alPrincipio();
    if (palabras[0] && !movil) setElegida(palabras[0]);
  }, [mejor, texto]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useLayoutEffect(() => {
    const caja = lista.current;
    if (!caja || typeof ResizeObserver === "undefined") return undefined;
    const obs = new ResizeObserver(() => setAltoLista(modo === "pc" ? caja.clientWidth : caja.clientHeight));
    obs.observe(caja);
    // PC: la rueda del ratón corre la fila de tiras
    const rueda = (e) => {
      if (modo !== "pc" || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      caja.scrollLeft += e.deltaY;
    };
    caja.addEventListener("wheel", rueda, { passive: false });
    return () => {
      obs.disconnect();
      caja.removeEventListener("wheel", rueda);
    };
  }, [modo]);

  // La palabra elegida queda a la vista cuando cambia el orden (se borra la búsqueda, llega otro tomo)
  const saltar = React.useRef(null);
  React.useEffect(() => {
    if (modo === "movil" || texto) return;
    const i = filas.findIndex((e) => e.id === (saltar.current || actual?.id));
    saltar.current = null;
    if (i >= 0) asomar(i, true);
  }, [filas, modo]); // eslint-disable-line react-hooks/exhaustive-deps

  const atajos = React.useRef(null);
  atajos.current = { mover, pasar: (n) => pasarPagina(n, { sonar: hoja }), sonar: () => decir(actual), hoja };
  React.useEffect(() => {
    const alPulsar = (e) => {
      const { mover: ir, pasar, sonar, hoja: enHoja } = atajos.current;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return; // las flechas sobre el libro ya las atiende él
      if (enHoja) {
        if (e.key === "ArrowRight") pasar(1);
        else if (e.key === "ArrowLeft") pasar(-1);
        return;
      }
      if (escribiendo(e)) return;
      if (e.key === "/") (e.preventDefault(), campo.current?.focus(), campo.current?.select());
      else if (e.key === "ArrowDown") (e.preventDefault(), ir(1));
      else if (e.key === "ArrowUp") (e.preventDefault(), ir(-1));
      else if (e.key === "ArrowRight") (e.preventDefault(), pasar(1));
      else if (e.key === "ArrowLeft") (e.preventDefault(), pasar(-1));
      else if (e.key === "Enter" && !e.target.closest?.("button, a")) sonar();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);

  // Índice alfabético (en el canto en el móvil, tumbado sobre las palabras en PC y tableta): se pulsa o se recorre
  // arrastrando; al soltar, el libro va a esa letra. Las letras sin palabras no responden
  const letras = React.useMemo(() => new Set(paginas.map((e) => e.ini)), [paginas]);
  const letraDe = React.useRef("");
  const recorrerIndice = (e) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture?.(e.pointerId);
    else if (!e.buttons) return;
    // de la primera letra a la última, sin contar el relleno de los extremos
    const a = e.currentTarget.firstElementChild.getBoundingClientRect(), z = e.currentTarget.lastElementChild.getBoundingClientRect();
    const donde = movil ? (e.clientY - a.top) / (z.bottom - a.top) : (e.clientX - a.left) / (z.right - a.left);
    let i = Math.max(0, Math.min(ALFABETO.length - 1, Math.floor(donde * ALFABETO.length)));
    if (movil) while (i > 0 && !letras.has(ALFABETO[i])) i--;
    const l = ALFABETO[i];
    if (l === letraDe.current || !letras.has(l)) return;
    letraDe.current = l;
    setLupa(l);
    const k = palabras.indexOf(deLetra(l));
    if (k < 0 || !lista.current) return;
    if (movil) lista.current.scrollTop = previo + k * ALTO;
    else asomar(k, true);
  };
  const soltarIndice = (e) => {
    const l = letraDe.current;
    letraDe.current = "";
    setLupa("");
    if (l && !movil && e.type === "pointerup") irALetra(l);
  };
  const teclaIndice = (e) => {
    const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    const hay = ALFABETO.filter((l) => letras.has(l));
    const l = n ? hay[Math.max(0, Math.min(hay.length - 1, hay.indexOf(actual?.ini) + n))] : e.key === "Home" ? hay[0] : e.key === "End" ? hay.at(-1) : e.key.length === 1 ? inicial(e.key) : "";
    if (!l || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    irALetra(l);
  };
  const y0 = Math.max(0, arriba - previo);
  const paso = modo === "pc" ? TIRA : ALTO;
  const primera = Math.max(0, Math.floor(y0 / paso) - 4) * columnas;
  const visibles = filas.slice(primera, primera + (Math.ceil(altoLista / paso) + 8) * columnas);
  const sitioDe = (i) => (modo === "pc" ? `translateX(${i * TIRA}px)` : columnas === 2 ? `translate(${(i % 2) * 100}%, ${Math.floor(i / 2) * ALTO}px)` : `translateY(${i * ALTO}px)`);
  const letraActual = palabras[Math.min(palabras.length - 1, Math.floor(y0 / ALTO))]?.ini;
  const cargando = !datos.A1 && !fallo;

  // Sin resultados el libro se cierra. Al teclear deprisa solo pasa hoja con la palabra en la que se para
  const mostrada = texto && !palabras.length && !movil ? null : actual;
  const [enLibro, setEnLibro] = React.useState(null);
  React.useEffect(() => {
    if (!(texto && enCampo)) return void setEnLibro(mostrada);
    const t = setTimeout(() => setEnLibro(mostrada), 160);
    return () => clearTimeout(t);
  }, [mostrada]); // eslint-disable-line react-hooks/exhaustive-deps
  const tomoAmbito = tomos.find((t) => t.key === ambito);
  const seda = tomoAmbito ? { zh: tomoAmbito.nombreZh, color: SEDA[tomoAmbito.key] } : LIBRO_ENTERO;
  // El libro es un lienzo y el traductor de la web solo cambia el HTML: con otro idioma de ayuda se lee de él lo ya traducido
  const leido = React.useRef(null);
  const [traducida, setTraducida] = React.useState(null);
  React.useEffect(() => {
    const nodo = leido.current;
    if (ayuda === "zh" || movil || !enLibro || !nodo) return undefined;
    const leer = () => {
      const [zh, ejemplo] = ["zh", "ej"].map((k) => nodo.querySelector(`[data-l="${k}"]`)?.textContent);
      if (nodo.dataset.id === enLibro.id) setTraducida((v) => (v?.id === enLibro.id && v.zh === zh && v.ejemplo === ejemplo ? v : { id: enLibro.id, zh, ejemplo, tipo: enLibro.w.theme, e: enLibro }));
    };
    const t = setTimeout(leer, 90);
    const obs = new MutationObserver(() => setTimeout(leer, 90));
    obs.observe(nodo, { characterData: true, subtree: true });
    return () => {
      clearTimeout(t);
      obs.disconnect();
    };
  }, [enLibro, ayuda, movil]);
  const paraLibro = (e, t) => e && { es: e.w.es, zh: t?.zh || e.w.zh, nivel: e.k, letra: e.ini, sitio: Math.round((sitios.get(e.id) || 0) * 200) / 200, tipo: t ? t.tipo : rotuloTema(e.w.theme), ejemplo: e.w.exampleEs, ejemploZh: t?.ejemplo || e.w.exampleZh };
  const enPagina = ayuda === "zh" || movil || !enLibro ? paraLibro(enLibro) : paraLibro(traducida?.e, traducida);

  const guardada = actual ? isFavorite(actual.w.es) : false;
  const alternar = (e) => (isFavorite(e.w.es) ? removeFavorite(e.w.es) : addFavorite(e.w.es, e.w.zh, `Diccionario ${e.k}`, e.k));
  const parientes = React.useMemo(() => {
    if (!actual) return [];
    const mismas = (datos[actual.k] || []).filter((e) => e.w.theme === actual.w.theme);
    const i = mismas.findIndex((e) => e.id === actual.id);
    return mismas.length > 1 ? Array.from({ length: Math.min(8, mismas.length - 1) }, (_, n) => mismas[(i + 1 + n) % mismas.length]) : [];
  }, [actual, datos]);

  const tocarLibro = (ev) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const z = ev.detail && mapa.current?.((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
    if (z && z.unero >= 0) tocarUnero(GRUPOS[z.unero], { sonar: movil });
    else if (mostrada) decir(mostrada, { que: z?.ejemplo ? "ejemplo" : "palabra" });
  };
  const opPaso = { sonar: movil, centrar: true };
  const escenario = (
    <div className="vz34-mesa">
      <LibroVivo palabra={enPagina} tomo={seda} voz={voz} mapa={mapa} onPasar={(n) => pasarPagina(n, opPaso)} onClick={tocarLibro} />
      <button type="button" className="vz34-paso is-ant" onClick={() => pasarPagina(-1, opPaso)} disabled={pagina <= 0 && !!palabras.length} aria-label="Anterior · 上一个">
        <ChevronLeftIcon size={26} aria-hidden="true" />
      </button>
      <button type="button" className="vz34-paso is-sig" onClick={() => pasarPagina(1, opPaso)} disabled={pagina === paginas.length - 1} aria-label="Siguiente · 下一个">
        <ChevronRightIcon size={26} aria-hidden="true" />
      </button>
    </div>
  );
  const ficha = mostrada && (
    <article className="vz34-ficha">
      {movil ? (
        <header key={mostrada.id}>
          <h2 style={{ "--l": Math.max(7, Math.min(30, mostrada.w.es.length)) }}>{mostrada.w.es}</h2>
          <p lang="zh-Hans">{mostrada.w.zh}</p>
        </header>
      ) : (
        // La palabra ya se lee en el libro: esto es para lectores de pantalla y para cuando no hay 3D
        <div key={mostrada.id} ref={leido} data-id={mostrada.id} className="vz34-leido">
          <h2 style={{ "--l": Math.max(7, Math.min(30, mostrada.w.es.length)) }}>{mostrada.w.es}</h2>
          <p lang="zh-Hans" data-l="zh">
            {mostrada.w.zh}
          </p>
          {mostrada.w.exampleEs && <p>{mostrada.w.exampleEs}</p>}
          {mostrada.w.exampleZh && (
            <p lang="zh-Hans" data-l="ej">
              {mostrada.w.exampleZh}
            </p>
          )}
        </div>
      )}
      <div className="vz34-ficha__mandos">
        <button type="button" className="vz34-oro" onClick={() => decir(mostrada)}>
          <Volume2Icon size={21} aria-hidden="true" /> Escuchar · 听发音
        </button>
        <button type="button" className="vz34-linea" onClick={() => decir(mostrada, { ritmo: 0.6 })}>
          <SnailIcon size={19} aria-hidden="true" /> Lento · 慢速
        </button>
        {!movil && mostrada.w.exampleEs && (
          <button type="button" className="vz34-linea" onClick={() => decir(mostrada, { que: "ejemplo" })}>
            <QuoteIcon size={18} aria-hidden="true" /> Ejemplo · 例句
          </button>
        )}
        <button type="button" className={`vz34-linea is-cor${guardada ? " is-on" : ""}`} aria-pressed={guardada} aria-label={guardada ? "Guardada · 已收藏" : "Guardar · 收藏"} onClick={() => alternar(mostrada)}>
          <HeartIcon size={20} fill={guardada ? "currentColor" : "none"} aria-hidden="true" />
        </button>
      </div>
      {mostrada.w.explanation && (
        <p className="vz34-ficha__explica" lang="zh-Hans">
          {!elegida && !movil && <small>Palabra del día · 每日一词</small>}
          {mostrada.w.explanation}
        </p>
      )}
      {movil && mostrada.w.exampleEs && (
        <button type="button" className="vz34-frase" onClick={() => decir(mostrada, { que: "ejemplo" })} aria-label={`Escuchar el ejemplo · 听例句: ${mostrada.w.exampleEs}`}>
          <Volume2Icon size={20} aria-hidden="true" />
          <span>
            {mostrada.w.exampleEs}
            <small lang="zh-Hans">{mostrada.w.exampleZh}</small>
          </span>
        </button>
      )}
      {parientes.length > 0 && (
        <section className="vz34-familia">
          <h3>
            <span>{mostrada.w.theme}</span> {temaZh(mostrada.w.theme) && <span lang="zh-Hans">{temaZh(mostrada.w.theme)}</span>}
          </h3>
          <ul>
            {parientes.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => elegir(e, { sonar: true, centrar: true })}>
                  <b>{e.w.es}</b> <span lang="zh-Hans">{e.w.zh}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );

  const sugerencias = (
    <div className="vz34-sugiere" onPointerDown={(e) => e.preventDefault()}>
      <span>Prueba · 试试</span>
      {SUGERENCIAS.map((s) => (
        <button key={s} type="button" onClick={() => buscar(s)}>
          {s}
        </button>
      ))}
    </div>
  );

  return (
    <div ref={raiz} className="vz34-dicc gm-no-adapt" data-modo={modo}>
      <h1 className="vz34-oculto">
        Diccionario <span lang="zh-Hans">西汉词典</span>
      </h1>
      <label className="vz34-buscar">
        <SearchIcon size={21} aria-hidden="true" />
        <input
          ref={campo}
          type="search"
          value={q}
          onChange={(e) => buscar(e.target.value)}
          onFocus={() => setEnCampo(true)}
          onBlur={() => setEnCampo(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") (e.preventDefault(), mover(1));
            else if (e.key === "ArrowUp") (e.preventDefault(), mover(-1));
            else if (e.key === "Enter") {
              e.preventDefault();
              if (!movil) decir(actual);
              else if (texto && palabras[0]) (e.currentTarget.blur(), abrir(palabras[0]));
            } else if (e.key === "Escape") buscar("");
          }}
          placeholder="Español o chino · 西语或中文"
          aria-label="Buscar palabra · 搜索单词"
          aria-controls="vz34-lista"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
        />
        {q ? (
          <button type="button" onClick={() => (buscar(""), campo.current?.focus())} aria-label="Borrar · 清除">
            <XIcon size={19} />
          </button>
        ) : (
          modo === "pc" && <kbd aria-hidden="true">/</kbd>
        )}
      </label>
      <Segmentos
        className="vz34-niveles"
        etiqueta="Nivel · 级别"
        valor={ambito}
        onCambiar={cambiarAmbito}
        opciones={[
          { clave: "todos", es: "Todo", zh: modo === "pc" ? "全部" : undefined, etiqueta: "Todo · 全部" },
          ...tomos.map((t) => ({ clave: t.key, es: t.key, etiqueta: `${t.key} · ${t.nombre} · ${t.nombreZh}` })),
          { clave: "guardadas", icono: <HeartIcon size={18} fill={ambito === "guardadas" ? "currentColor" : "none"} aria-hidden="true" />, etiqueta: "Guardadas · 已收藏" },
        ]}
      />
      <div className="vz34-cuenta">
        {!q && enCampo && modo !== "pc" ? (
          sugerencias
        ) : (
          <>
            <span aria-live="polite">
              {tomoAmbito && movil && <b>{tomoAmbito.nombreZh} · </b>}
              {cargando ? "Abriendo… · 正在打开" : `${palabras.length.toLocaleString("es-ES")} ${palabras.length === 1 ? "palabra" : "palabras"} · 个单词`}
            </span>
            <label className="vz34-tema">
              <span>{tema ? temaZh(tema) || tema : "Temas · 主题"}</span>
              <ChevronDownIcon size={17} aria-hidden="true" />
              <select value={tema} onChange={(e) => (setTema(e.target.value), alPrincipio())} aria-label="Temas · 主题">
                <option value="">Todos los temas · 全部主题</option>
                {temas.map(([t, n]) => (
                  <option key={t} value={t}>
                    {t}
                    {temaZh(t) && ` · ${temaZh(t)}`} ({n})
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>

      <section className="vz34-indice" aria-label="Palabras · 单词">
        <div
          ref={lista}
          id="vz34-lista"
          className="vz34-lista"
          role="listbox"
          aria-label="Resultados · 结果"
          tabIndex={0}
          aria-activedescendant={indice >= 0 ? `hd-${actual.id}` : undefined}
          onScroll={(e) => setArriba(modo === "pc" ? e.currentTarget.scrollLeft : e.currentTarget.scrollTop)}
          onKeyDown={(e) => {
            // teclear una letra salta a ella
            const l = inicial(e.key);
            if (e.key.length === 1 && ALFABETO.includes(l) && !e.ctrlKey && !e.metaKey && !e.altKey) return void irALetra(l);
            if (movil && e.key === "Enter" && e.target === e.currentTarget && actual) (e.preventDefault(), abrir(actual));
          }}
        >
          {conDia && (
            <div className="vz34-dia" role="presentation">
              <LibroVivo mini palabra={paraLibro(palabraDelDia)} tomo={LIBRO_ENTERO} onClick={() => abrir(palabraDelDia)} etiqueta={`Palabra del día: ${palabraDelDia.w.es}. Abrir · 每日一词：${palabraDelDia.w.zh}`} />
              <div>
                <small>Palabra del día</small>
                <small lang="zh-Hans">每日一词</small>
                <b style={{ "--l": Math.max(7, ...palabraDelDia.w.es.split(" ").map((p) => p.length)) }}>{palabraDelDia.w.es}</b>
                <span lang="zh-Hans">{palabraDelDia.w.zh}</span>
              </div>
            </div>
          )}
          <div className="vz34-filas" style={modo === "pc" ? { width: filas.length * TIRA } : { height: Math.ceil(filas.length / columnas) * ALTO }}>
            {visibles.map((e, i) =>
              e.sep ? (
                <p key={e.id} role="presentation" className="vz34-cerca" style={{ transform: sitioDe(primera + i) }}>
                  Al lado <span lang="zh-Hans">邻近单词</span>
                </p>
              ) : (
              <div
                key={e.id}
                id={`hd-${e.id}`}
                role="option"
                aria-selected={e.id === actual?.id}
                className={`vz34-fila${e.id === actual?.id && !movil ? " is-on" : ""}`}
                style={{ transform: sitioDe(primera + i) }}
                onClick={() => (movil ? abrir(e) : elegir(e, { sonar: true }))}
              >
                <span className="vz34-fila__es">
                  <Marcado texto={e.w.es} normal={e.n} q={texto} />
                </span>
                <span className="vz34-fila__zh" lang="zh-Hans">
                  {e.w.zh}
                </span>
                {isFavorite(e.w.es) && <HeartIcon size={15} fill="currentColor" className="vz34-fila__fav" aria-label="Guardada · 已收藏" />}
                <i className={`vz34-nivel is-${e.k.toLowerCase()}`} translate="no">
                  {e.k}
                </i>
              </div>
              ),
            )}
          </div>
          {!cargando && !palabras.length && (
            <div className="vz34-vacio">
              {fallo && !todas.length ? (
                <>
                  <p>
                    No se ha podido abrir el diccionario. Comprueba la conexión. <span lang="zh-Hans">词典加载失败，请检查网络。</span>
                  </p>
                  <button type="button" onClick={() => setIntento((n) => n + 1)}>
                    Reintentar · 重试
                  </button>
                </>
              ) : ambito === "guardadas" && !q ? (
                <p>
                  Aún no has guardado palabras. Pulsa el corazón de una ficha y aparecerá aquí. <span lang="zh-Hans">还没有收藏单词。点击词条上的爱心即可收藏。</span>
                </p>
              ) : (
                <>
                  <p>
                    No hay ninguna palabra con «{q}». Prueba con menos letras o en chino. <span lang="zh-Hans">没有找到，试试更短的词或中文。</span>
                  </p>
                  {sugerencias}
                  {(ambito !== "todos" || tema) && (
                    <button type="button" onClick={() => cambiarAmbito("todos")}>
                      Buscar en todos los tomos · 在全部中搜索
                    </button>
                  )}
                </>
              )}
            </div>
          )}
          {fallo && todas.length > 0 && (
            <div className="vz34-vacio is-parcial">
              <p>
                Falta algún tomo por cargar. <span lang="zh-Hans">部分词卷未加载。</span>
              </p>
              <button type="button" onClick={() => setIntento((n) => n + 1)}>
                Reintentar · 重试
              </button>
            </div>
          )}
        </div>
        {(movil ? !texto && palabras.length > 40 : letras.size > 0) && (
          <div
            className="vz34-abc"
            data-sin-recarga=""
            translate="no"
            onPointerDown={recorrerIndice}
            onPointerMove={recorrerIndice}
            onPointerUp={soltarIndice}
            onPointerCancel={soltarIndice}
            {...(movil
              ? { "aria-hidden": true }
              : { role: "slider", tabIndex: 0, "aria-label": "Letra · 字母", "aria-valuemin": 1, "aria-valuemax": ALFABETO.length, "aria-valuenow": ALFABETO.indexOf(actual?.ini) + 1, "aria-valuetext": actual?.ini, onKeyDown: teclaIndice })}
          >
            {ALFABETO.map((l) => (
              <span key={l} className={`${letras.has(l) ? "" : "is-nada"}${(lupa || (movil ? letraActual : actual?.ini)) === l ? " is-on" : ""}`}>
                {l}
              </span>
            ))}
          </div>
        )}
        {lupa && (
          <b className="vz34-lupa" style={movil ? undefined : { left: `${((ALFABETO.indexOf(lupa) + 0.5) / ALFABETO.length) * 100}%` }} aria-hidden="true" translate="no">
            {lupa}
          </b>
        )}
      </section>

      {!movil && (
        <>
          <span className="vz34-tablero" aria-hidden="true" />
          {escenario}
          {ficha || <div className="vz34-ficha" />}
        </>
      )}
      {movil && (
        <HojaInferior abierta={hoja} onCerrar={cerrarHoja} className="vz34-dhoja gm-no-adapt" etiqueta={`${actual?.w.es} · ${actual?.w.zh}`}>
          <Interior onMover={(n) => pasarPagina(n, { sonar: true })}>
            <button type="button" className="vz34-cerrar" onClick={cerrarHoja} aria-label="Cerrar · 关闭">
              <XIcon size={22} aria-hidden="true" />
            </button>
            {escenario}
            {ficha}
          </Interior>
        </HojaInferior>
      )}
    </div>
  );
}

/** Contenido de la hoja del móvil: Tab no sale de ella y deslizar a los lados cambia de palabra. */
function Interior({ children, onMover }) {
  const ref = React.useRef(null);
  const ini = React.useRef(null);
  useModalAccesible(ref);
  return (
    <div
      ref={ref}
      className="vz34-interior"
      onTouchStart={(e) => {
        ini.current = e.touches.length === 1 && !e.target.closest(".vz34-mesa") ? [e.touches[0].clientX, e.touches[0].clientY] : null;
      }}
      onTouchEnd={(e) => {
        if (!ini.current) return;
        const dx = e.changedTouches[0].clientX - ini.current[0];
        const dy = e.changedTouches[0].clientY - ini.current[1];
        ini.current = null;
        if (Math.abs(dx) > 56 && Math.abs(dx) > 1.8 * Math.abs(dy)) onMover(dx < 0 ? 1 : -1);
      }}
    >
      {children}
    </div>
  );
}

function Marcado({ texto, normal, q }) {
  const i = q && normal.length === texto.length ? normal.indexOf(q) : -1;
  if (i < 0) return texto;
  return (
    <>
      {texto.slice(0, i)}
      <mark>{texto.slice(i, i + q.length)}</mark>
      {texto.slice(i + q.length)}
    </>
  );
}
