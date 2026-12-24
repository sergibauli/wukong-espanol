import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, HeartIcon, SearchIcon, SnailIcon, Volume2Icon, XIcon } from "lucide-react";
import { speak } from "../lesson/fx.js";
import { temaZh, primerHan } from "../../lib/temasDiccionario.js";
import { LibroDiccionario, puede3d } from "../tres/index.jsx";
import { Segmentos, escribiendo, sinMovimiento, useEscritorio, useInclina } from "./comun.jsx";

// Diccionario en PC y tableta: a la izquierda se busca (en los cuatro tomos a la vez) y a la derecha el libro abierto
// enseña la palabra elegida. Escribir abre ya la mejor coincidencia; ↑ ↓ recorren la lista y Enter la pronuncia.
// Encuadernación del libro 3D: azul para el diccionario completo y un color por tomo
const SEDA = { A1: "#1d5a38", A2: "#a3182c", B1: "#3a3a48", B2: "#4b2578" };
const LIBRO_ENTERO = { zh: "西汉词典", color: "#16305e" };
const ALTO = 60; // alto fijo de cada fila: solo se pintan las que se ven
const ALFABETO = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
const colador = new Intl.Collator("es", { sensitivity: "base" });
const soloLetras = (t) => String(t || "").replace(/^[^\p{L}]+/u, "");
const sinArticulo = (n) => n.replace(/^(el|la|los|las|un|una)\s+/, "");

// En la página del libro el tema va en una línea: en los dos idiomas solo si cabe
const rotuloTema = (t) => (t && temaZh(t) && t.length + temaZh(t).length < 26 ? `${t} · ${temaZh(t)}` : temaZh(t) || t || "");

/** Cuanto menor, mejor coincide: exacta, empieza por, empieza una palabra, contiene. */
function rango(e, q, qZh) {
  const base = sinArticulo(e.n);
  if (e.n === q || base === q || e.w.zh === qZh) return 0;
  if (e.n.startsWith(q) || base.startsWith(q)) return 1;
  if (String(e.w.zh).startsWith(qZh)) return 2;
  if (e.n.includes(` ${q}`)) return 3;
  return 4;
}

export function DiccionarioMesa({ tomos, norm, inicial, TomoArte, favoritos }) {
  const { favorites, addFavorite, removeFavorite, isFavorite } = favoritos;
  const [datos, setDatos] = React.useState({});
  const [fallo, setFallo] = React.useState(false);
  const [intento, setIntento] = React.useState(0);
  const [ambito, setAmbito] = React.useState("todos");
  const [q, setQ] = React.useState("");
  const [tema, setTema] = React.useState("");
  const [elegida, setElegida] = React.useState(null);
  const [paso, setPaso] = React.useState(null); // hoja que pasa: { dir, id }
  const [tapa, setTapa] = React.useState({ k: "A1", id: 0 });
  const [arriba, setArriba] = React.useState(0);
  const [altoLista, setAltoLista] = React.useState(640);
  const lista = React.useRef(null);
  const campo = React.useRef(null);
  const libro = React.useRef(null);
  useInclina(libro);
  // Desde 1024 px y con WebGL, el libro 3D y su ficha en HTML; si no, el libro de CSS (que ya es HTML)
  const con3d = useEscritorio(1024) && puede3d();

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

  const palabraDelDia = datos.A1 ? datos.A1[Math.floor(Date.now() / 86400000) % datos.A1.length] : null;
  const actual = elegida || palabraDelDia;
  const indice = actual ? palabras.findIndex((e) => e.id === actual.id) : -1;
  const tomo = tomos.find((t) => t.key === (actual?.k || "A1"));

  const asomar = (i) => {
    const caja = lista.current;
    if (!caja || i < 0) return;
    const y = i * ALTO;
    if (y < caja.scrollTop) caja.scrollTop = y;
    else if (y + ALTO > caja.scrollTop + caja.clientHeight) caja.scrollTop = y + ALTO - caja.clientHeight;
  };
  const elegir = (entrada, { sonar = false } = {}) => {
    if (!entrada) return;
    if (entrada.id !== actual?.id) {
      const i = palabras.findIndex((e) => e.id === entrada.id);
      if (!sinMovimiento()) setPaso({ dir: i >= 0 && indice >= 0 && i < indice ? "ant" : "sig", id: entrada.id });
      setElegida(entrada);
      asomar(i);
    }
    if (sonar) speak(entrada.w.es);
  };
  const mover = (n) => palabras.length && elegir(palabras[Math.max(0, Math.min(palabras.length - 1, indice < 0 ? 0 : indice + n))]);
  const cambiarAmbito = (k) => {
    setAmbito(k);
    setTema("");
    if (lista.current) lista.current.scrollTop = 0;
    // Otro tomo: su tapa se abre sobre el libro
    if (tomos.some((t) => t.key === k) && !sinMovimiento()) setTapa((t) => ({ k, id: t.id + 1 }));
    const primera = (k === "todos" || k === "guardadas" ? null : todas.find((e) => e.k === k)) || null;
    if (primera && !texto) setElegida(primera);
  };
  // La búsqueda abre sola la mejor coincidencia
  const mejor = texto ? palabras[0]?.id : null;
  React.useEffect(() => {
    if (!texto) return;
    if (lista.current) lista.current.scrollTop = 0;
    if (palabras[0]) setElegida(palabras[0]);
  }, [mejor, texto]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useLayoutEffect(() => {
    const caja = lista.current;
    if (!caja || typeof ResizeObserver === "undefined") return undefined;
    const obs = new ResizeObserver(() => setAltoLista(caja.clientHeight));
    obs.observe(caja);
    return () => obs.disconnect();
  }, []);

  const atajos = React.useRef(null);
  atajos.current = { mover, sonar: () => actual && speak(actual.w.es) };
  React.useEffect(() => {
    const alPulsar = (e) => {
      if (escribiendo(e) || e.defaultPrevented) return; // las flechas sobre el libro 3D ya las atiende él
      if (e.key === "/") (e.preventDefault(), campo.current?.focus(), campo.current?.select());
      else if (e.key === "ArrowDown" || e.key === "ArrowRight") (e.preventDefault(), atajos.current.mover(1));
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") (e.preventDefault(), atajos.current.mover(-1));
      else if (e.key === "Enter" && !e.target.closest?.("button, a")) atajos.current.sonar();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);

  // Índice alfabético del canto: se pulsa o se recorre arrastrando
  const irALetra = (l) => {
    const i = palabras.findIndex((e) => e.ini === l);
    if (i >= 0 && lista.current) lista.current.scrollTop = i * ALTO;
  };
  const recorrerIndice = (e) => {
    if (!e.buttons && e.type !== "pointerdown") return;
    const l = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-letra]")?.dataset.letra;
    if (l) irALetra(l);
  };
  const letras = React.useMemo(() => new Set(palabras.map((e) => e.ini)), [palabras]);
  const primera = Math.max(0, Math.floor(arriba / ALTO) - 4);
  const visibles = palabras.slice(primera, primera + Math.ceil(altoLista / ALTO) + 8);
  const letraActual = palabras[Math.min(palabras.length - 1, Math.floor(arriba / ALTO))]?.ini;
  const cargando = !datos.A1 && !fallo;

  const guardada = actual ? isFavorite(actual.w.es) : false;
  // Sin resultados el libro se cierra. Al teclear deprisa solo pasa hoja con la palabra en la que se para
  const mostrada = texto && !palabras.length ? null : actual;
  const [enLibro, setEnLibro] = React.useState(null);
  React.useEffect(() => {
    const t = setTimeout(() => setEnLibro(mostrada), 140);
    return () => clearTimeout(t);
  }, [mostrada]);
  const tomoAmbito = tomos.find((t) => t.key === ambito);
  const alternar = (e) => (isFavorite(e.w.es) ? removeFavorite(e.w.es) : addFavorite(e.w.es, e.w.zh, `Diccionario ${e.k}`, e.k));
  const parientes = React.useMemo(() => {
    if (!actual) return [];
    const mismas = (datos[actual.k] || []).filter((e) => e.w.theme === actual.w.theme);
    const i = mismas.findIndex((e) => e.id === actual.id);
    return mismas.length > 1 ? Array.from({ length: Math.min(5, mismas.length - 1) }, (_, n) => mismas[(i + 1 + n) % mismas.length]) : [];
  }, [actual, datos]);

  return (
    <div className="hh hd" data-tomo={tomo.key}>
      <section className="hd-panel" aria-label="Buscar palabra · 搜索单词">
        <h1 className="hh-oculto">
          Diccionario <span lang="zh-Hans">西汉词典</span>
        </h1>
        <label className="hh-buscar hd-buscar">
          <SearchIcon size={20} aria-hidden="true" />
          <input
            ref={campo}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") (e.preventDefault(), mover(1));
              else if (e.key === "ArrowUp") (e.preventDefault(), mover(-1));
              else if (e.key === "Enter") (e.preventDefault(), actual && speak(actual.w.es));
              else if (e.key === "Escape") setQ("");
            }}
            placeholder="Español o chino · 西语或中文"
            aria-label="Buscar palabra · 搜索单词"
            aria-controls="hd-lista"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="search"
          />
          {q ? (
            <button type="button" onClick={() => (setQ(""), campo.current?.focus())} aria-label="Borrar · 清除">
              <XIcon size={17} />
            </button>
          ) : (
            <kbd aria-hidden="true">/</kbd>
          )}
        </label>
        <Segmentos
          className="is-ancho"
          etiqueta="Nivel · 级别"
          valor={ambito}
          onCambiar={cambiarAmbito}
          opciones={[
            { clave: "todos", es: "Todo", zh: "全部" },
            ...tomos.map((t) => ({ clave: t.key, es: t.key, etiqueta: `${t.key} · ${t.nombre} · ${t.nombreZh}` })),
            { clave: "guardadas", icono: <HeartIcon size={17} fill={ambito === "guardadas" ? "currentColor" : "none"} aria-hidden="true" />, etiqueta: "Guardadas · 已收藏" },
          ]}
        />
        <div className="hd-cuenta">
          <span aria-live="polite">
            {cargando ? "Abriendo el tomo… · 正在打开" : `${palabras.length.toLocaleString("es-ES")} ${palabras.length === 1 ? "palabra" : "palabras"} · 个单词`}
          </span>
          <select value={tema} onChange={(e) => (setTema(e.target.value), lista.current && (lista.current.scrollTop = 0))} aria-label="Temas · 主题">
            <option value="">Todos los temas · 全部主题</option>
            {temas.map(([t, n]) => (
              <option key={t} value={t}>
                {t}
                {temaZh(t) && ` · ${temaZh(t)}`} ({n})
              </option>
            ))}
          </select>
        </div>
        <div className="hd-lista-marco">
          <div ref={lista} id="hd-lista" className="hd-lista" role="listbox" aria-label="Resultados · 结果" tabIndex={0} aria-activedescendant={indice >= 0 ? `hd-${actual.id}` : undefined} onScroll={(e) => setArriba(e.currentTarget.scrollTop)}>
            <div style={{ height: palabras.length * ALTO }}>
              {visibles.map((e, i) => (
                <div
                  key={e.id}
                  id={`hd-${e.id}`}
                  role="option"
                  aria-selected={e.id === actual?.id}
                  className={`hd-fila${e.id === actual?.id ? " is-on" : ""}`}
                  style={{ transform: `translateY(${(primera + i) * ALTO}px)` }}
                  onClick={() => elegir(e, { sonar: true })}
                >
                  <span className="hd-fila__es">
                    <Marcado texto={e.w.es} normal={e.n} q={texto} />
                  </span>
                  <span className="hd-fila__zh" lang="zh-Hans">
                    {e.w.zh}
                  </span>
                  {isFavorite(e.w.es) && <HeartIcon size={14} fill="currentColor" className="hd-fila__fav" aria-label="Guardada · 已收藏" />}
                  <i className={`hd-nivel is-${e.k.toLowerCase()}`} translate="no">
                    {e.k}
                  </i>
                </div>
              ))}
            </div>
            {!cargando && !palabras.length && (
              <div className="hh-vacio">
                {fallo && !todas.length ? (
                  <>
                    <p>
                      No se ha podido abrir el diccionario. Comprueba la conexión. <span lang="zh-Hans">词典加载失败，请检查网络。</span>
                    </p>
                    <button type="button" className="hh-boton" onClick={() => setIntento((n) => n + 1)}>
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
                    {(ambito !== "todos" || tema) && (
                      <button type="button" className="hh-boton" onClick={() => cambiarAmbito("todos")}>
                        Buscar en todos los tomos · 在全部中搜索
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {!texto && palabras.length > 40 && (
            <div className="hd-abc" aria-hidden="true" translate="no" onPointerDown={recorrerIndice} onPointerMove={recorrerIndice}>
              {ALFABETO.map((l) => (
                <span key={l} data-letra={l} className={`${letras.has(l) ? "" : "is-nada"}${letraActual === l ? " is-on" : ""}`}>
                  {l}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {con3d ? (
        <section className="hd-atril" aria-label="Ficha · 词条">
          <LibroDiccionario
            className="hd-libro3d"
            palabra={enLibro && { es: enLibro.w.es, zh: enLibro.w.zh, tipo: rotuloTema(enLibro.w.theme), ejemplo: enLibro.w.exampleEs, ejemploZh: enLibro.w.exampleZh }}
            tomo={tomoAmbito ? { zh: tomoAmbito.nombreZh, color: SEDA[tomoAmbito.key] } : LIBRO_ENTERO}
            onPasar={mover}
            alternativa={<span className="hd-cerrado">西汉词典</span>}
          />
          {mostrada ? (
            <article className="hd-datos">
              <header>
                <div>
                  <h2 className={mostrada.w.es.length > 26 ? "is-muy-larga" : mostrada.w.es.length > 14 ? "is-larga" : ""}>{mostrada.w.es}</h2>
                  <p lang="zh-Hans">{mostrada.w.zh}</p>
                </div>
                <div className="hd-datos__mandos">
                  <button type="button" className="hh-principal" onClick={() => speak(mostrada.w.es)}>
                    <Volume2Icon size={20} aria-hidden="true" /> Escuchar · 听发音
                  </button>
                  <button type="button" className="hh-boton" onClick={() => speak(mostrada.w.es, 0.6)}>
                    <SnailIcon size={18} aria-hidden="true" /> Lento · 慢速
                  </button>
                  <button type="button" className={`hh-boton${guardada ? " is-guardada" : ""}`} aria-pressed={guardada} onClick={() => alternar(mostrada)}>
                    <HeartIcon size={18} fill={guardada ? "currentColor" : "none"} aria-hidden="true" /> {guardada ? "Guardada · 已收藏" : "Guardar · 收藏"}
                  </button>
                </div>
              </header>
              <div className="hd-datos__cuerpo">
                {mostrada.w.exampleEs && (
                  <button type="button" className="hd-frase" onClick={() => speak(mostrada.w.exampleEs)} aria-label={`Escuchar el ejemplo · 听例句: ${mostrada.w.exampleEs}`}>
                    <Volume2Icon size={18} aria-hidden="true" />
                    <span>
                      {mostrada.w.exampleEs}
                      <small lang="zh-Hans">{mostrada.w.exampleZh}</small>
                    </span>
                  </button>
                )}
                <div>
                  {mostrada.w.explanation && <p className="hd-datos__explica">{mostrada.w.explanation}</p>}
                  {parientes.length > 0 && (
                    <p className="hd-datos__tema">
                      {mostrada.k} · {mostrada.w.theme} {temaZh(mostrada.w.theme) && <span lang="zh-Hans">{temaZh(mostrada.w.theme)}</span>}
                      <span className="hd-datos__otras">
                        {parientes.slice(0, 4).map((e) => (
                          <button key={e.id} type="button" onClick={() => elegir(e, { sonar: true })} title={e.w.zh}>
                            {e.w.es}
                          </button>
                        ))}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </article>
          ) : (
            <div className="hd-datos" />
          )}
        </section>
      ) : (
      <section className="hd-mesa" aria-label="Ficha · 词条">
        <div ref={libro} className="hd-escena">
          <div className="hd-libro">
            {actual && (
              <>
                <article className="hd-pagina is-izq">
                  <div className="hd-hoja" key={`i-${actual.id}`}>
                    <p className="hd-pagina__cab">
                      {tomo.key} · {tomo.nombre} <span lang="zh-Hans">{tomo.nombreZh}</span>
                    </p>
                    <span className="hd-sello" translate="no" aria-hidden="true">
                      {primerHan(actual.w.zh)}
                    </span>
                    <h2 style={{ "--l": Math.max(4, actual.w.es.length / 2.6, ...actual.w.es.split(/\s+/).map((p) => p.length)) }}>{actual.w.es}</h2>
                    <p className="hd-zh" lang="zh-Hans">
                      {actual.w.zh}
                    </p>
                    <div className="hd-audios">
                      <button type="button" className="hh-principal" onClick={() => speak(actual.w.es)}>
                        <Volume2Icon size={20} aria-hidden="true" /> Escuchar · 听发音
                      </button>
                      <button type="button" className="hh-boton is-papel" onClick={() => speak(actual.w.es, 0.6)}>
                        <SnailIcon size={18} aria-hidden="true" /> Lento · 慢速
                      </button>
                    </div>
                    {!elegida && <p className="hd-pagina__dia">Palabra del día · 每日一词</p>}
                  </div>
                </article>
                <article className="hd-pagina is-der">
                  <span className="hd-pagina__arte" aria-hidden="true">
                    <TomoArte k={tomo.key} />
                  </span>
                  <div className="hd-hoja" key={`d-${actual.id}`}>
                    <button type="button" className={`hh-boton is-papel hd-guardar${guardada ? " is-on" : ""}`} aria-pressed={guardada} onClick={() => alternar(actual)}>
                      <HeartIcon size={18} fill={guardada ? "currentColor" : "none"} aria-hidden="true" /> {guardada ? "Guardada · 已收藏" : "Guardar · 收藏"}
                    </button>
                    {actual.w.explanation && (
                      <section>
                        <h3>Explicación · 讲解</h3>
                        <p className="hd-explica">{actual.w.explanation}</p>
                      </section>
                    )}
                    {actual.w.exampleEs && (
                      <section>
                        <h3>Ejemplo · 例句</h3>
                        <button type="button" className="hd-ejemplo" onClick={() => speak(actual.w.exampleEs)} aria-label={`Escuchar el ejemplo · 听例句: ${actual.w.exampleEs}`}>
                          <span className="hd-ejemplo__es">{actual.w.exampleEs}</span>
                          <span className="hd-ejemplo__zh" lang="zh-Hans">
                            {actual.w.exampleZh}
                          </span>
                          <Volume2Icon size={18} aria-hidden="true" />
                        </button>
                      </section>
                    )}
                    {parientes.length > 0 && (
                      <section className="hd-parientes">
                        <h3>
                          {actual.w.theme} {temaZh(actual.w.theme) && <span lang="zh-Hans">{temaZh(actual.w.theme)}</span>}
                        </h3>
                        <div>
                          {parientes.map((e) => (
                            <button key={e.id} type="button" onClick={() => elegir(e, { sonar: true })} title={e.w.zh}>
                              {e.w.es}
                            </button>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                </article>
                {paso && (
                  <span key={paso.id} className={`hd-pasa is-${paso.dir}`} aria-hidden="true" onAnimationEnd={() => setPaso(null)}>
                    <i />
                    <i />
                  </span>
                )}
              </>
            )}
            {tapa && (
              <span key={tapa.id} className={`hd-tapa is-${tapa.k.toLowerCase()}`} aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && setTapa((t) => ({ ...t, fin: true }))} hidden={tapa.fin}>
                <span className="hd-tapa__frente">
                  <b translate="no">{tomos.find((t) => t.key === tapa.k).emblema}</b>
                  <TomoArte k={tapa.k} />
                  <em>{tapa.k}</em>
                </span>
                <span className="hd-tapa__dorso" />
              </span>
            )}
          </div>
        </div>
        <div className="hd-pie">
          <button type="button" className="hh-boton" onClick={() => mover(-1)} disabled={indice === 0 || !palabras.length}>
            <ChevronLeftIcon size={18} aria-hidden="true" /> Anterior · 上一个
          </button>
          <p className="hd-teclas">
            <kbd>↑</kbd>
            <kbd>↓</kbd> elegir · 选词 <kbd>Enter</kbd> escuchar · 听
          </p>
          <button type="button" className="hh-boton" onClick={() => mover(1)} disabled={!palabras.length || indice === palabras.length - 1}>
            Siguiente · 下一个 <ChevronRightIcon size={18} aria-hidden="true" />
          </button>
        </div>
      </section>
      )}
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
