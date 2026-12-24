import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, HeartIcon, LogOutIcon, SearchIcon, XIcon } from "lucide-react";
import { buscarPalabras, inicialDe } from "../../lib/buscadorDiccionario.js";
import { temaZh } from "../../lib/temasDiccionario.js";
import { speakWait, stopSpeak } from "../lesson/fx.js";
import { useModo } from "../voz/useAltoUtil.js";
import { escribiendo, sinMovimiento } from "../herramientas/comun.jsx";
import { Armario } from "./Armario.jsx";
import { Ficha, soloArticulo } from "./Ficha.jsx";
import { Mundo } from "./Mundo.jsx";
import { fotoDe, piezaDe } from "./Pieza.jsx";
import { Salon } from "./Salon.jsx";
import { estela } from "./Vida.jsx";
import { NIVELES, cargarDiccionario, useDiccionario } from "./datos.js";
import { useDireccion } from "./useDireccion.js";

// Diccionario: una botica tradicional china (百子柜). Cada palabra es un cajón; al abrirlo sale la hoja con la ficha.
// PC: armario a la izquierda y hoja a la derecha · tableta: armario arriba y hoja abajo · móvil: armario y hoja encima.
// Mandan los datos: el resultado se pinta al teclear y la animación va aparte, encima, sin retrasarlo.
const Zh = ({ children }) => <span lang="zh-CN">{children}</span>;
const VISTAS = [["", "Temas", "主题"], ["az", "A–Z", "全部"], ["guardadas", "Guardadas", "收藏"]];
const ENSAYOS = ["hola", "familia", "comer", "viaje", "salud"];
const NOMBRE_NIVEL = { A1: ["Nivel A1", "入门"], A2: ["Nivel A2", "基础"], B1: ["Nivel B1", "进阶"], B2: ["Nivel B2", "高级"] };

/** Capa a pantalla completa por encima de la app; con el teclado del móvil abierto mide solo lo que se ve. */
function Capa({ modo, mundo, cierra, children, ...resto }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const html = document.documentElement, app = document.getElementById("root"), vista = window.visualViewport;
    html.classList.add("bt34-abierta");
    if (app) app.inert = true;
    const medir = () => {
      const el = ref.current;
      if (!el || !vista) return;
      const teclado = document.activeElement?.matches?.(".bt34 input") && window.matchMedia("(pointer: coarse)").matches && vista.height < window.screen.height * 0.72;
      el.toggleAttribute("data-teclado", !!teclado);
      el.style.setProperty("--alto-visto", teclado ? `${Math.round(vista.height)}px` : "100dvh");
      el.style.setProperty("--arriba-visto", teclado ? `${Math.round(vista.offsetTop)}px` : "0px");
    };
    const luego = () => setTimeout(medir, 60);
    vista?.addEventListener("resize", medir);
    vista?.addEventListener("scroll", medir);
    document.addEventListener("focusin", luego);
    document.addEventListener("focusout", luego);
    return () => {
      html.classList.remove("bt34-abierta");
      if (app) app.inert = false;
      vista?.removeEventListener("resize", medir);
      vista?.removeEventListener("scroll", medir);
      document.removeEventListener("focusin", luego);
      document.removeEventListener("focusout", luego);
    };
  }, []);
  // La escena acompaña al ratón: cada capa se mueve según lo lejos que está
  React.useEffect(() => {
    if (sinMovimiento() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let marco = 0, x = 0, y = 0;
    const pinta = () => ((marco = 0), ref.current?.style.setProperty("--mx", x.toFixed(3)), ref.current?.style.setProperty("--my", y.toFixed(3)));
    const mueve = (ev) => {
      x = (ev.clientX / window.innerWidth) * 2 - 1;
      y = (ev.clientY / window.innerHeight) * 2 - 1;
      marco ||= requestAnimationFrame(pinta);
    };
    window.addEventListener("pointermove", mueve, { passive: true });
    return () => (window.removeEventListener("pointermove", mueve), cancelAnimationFrame(marco));
  }, []);
  return createPortal(
    <div ref={ref} className="bt34 gm-no-adapt" data-modo={modo} data-mundo={mundo} {...resto}>
      <Mundo mundo={mundo} alto={modo !== "pc"} />
      {children}
      <Puertas cierra={cierra} />
    </div>,
    document.body,
  );
}

/** Las puertas de la botica se abren la primera vez que se entra. No tapan el teclado: al tocar o escribir, desaparecen. */
let abiertas = false, ultimoNivel = "";
function Puertas({ cierra }) {
  const [ver, setVer] = React.useState(() => !abiertas && !sinMovimiento());
  React.useEffect(() => {
    abiertas = true;
    if (!ver) return;
    const fuera = () => setVer(false), t = setTimeout(fuera, 1700);
    window.addEventListener("keydown", fuera);
    window.addEventListener("pointerdown", fuera);
    return () => (clearTimeout(t), window.removeEventListener("keydown", fuera), window.removeEventListener("pointerdown", fuera));
  }, [ver]);
  if (cierra && !sinMovimiento()) return <div className="bt34-puertas is-cierra" aria-hidden="true"><i /><i /></div>;
  return ver ? <div className="bt34-puertas" aria-hidden="true"><b /><i /><i /></div> : null;
}

/** La puerta de luna tras la hoja, con el ciruelo y los faroles por delante; a través se ve el mundo. Solo adorno. */
const Luna = React.memo(function Luna() {
  return (
    <div className="bt34-luna" aria-hidden="true">
      <i className="bt34-luna__aro" />
      <i className="bt34-luna__rama" />
      <i className="bt34-farol" /><i className="bt34-farol" />
      {[...Array(9)].map((_, i) => <i key={i} className="bt34-petalo" style={{ "--p": i }} />)}
    </div>
  );
});

/** Wukong trae el tesoro del cajón tocado al mostrador, con una estela de oro. Solo adorno: el texto de la ficha ya está puesto. */
function vuela(desde, hasta, tema, es) {
  if (!desde || !hasta || sinMovimiento() || !desde.animate) return;
  const a = desde.getBoundingClientRect(), b = hasta.getBoundingClientRect(), n = document.createElement("i");
  n.className = "bt34-vuelo";
  Object.assign(n.style, { left: `${a.left + a.width / 2 - 70}px`, top: `${a.top + a.height / 2 - 60}px` });
  if (tema) n.append(Object.assign(new Image(), { src: fotoDe(tema, es), alt: "", onerror: (ev) => ev.target.remove() }));
  const caja = hasta.closest(".bt34");
  caja.append(n);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * 0.5 - a.top - a.height / 2;
  const v = n.animate(
    [
      { transform: "scale(.45) rotate(-8deg)", opacity: 0 },
      { transform: `translate(${dx * 0.12}px, ${dy * 0.1 - 46}px) scale(1.05) rotate(-4deg)`, opacity: 1, offset: 0.22 },
      { transform: `translate(${dx * 0.62}px, ${b.top - a.top + 6}px) scale(1.25) rotate(3deg)`, opacity: 1, offset: 0.66 },
      { transform: `translate(${dx + b.width * 0.42}px, ${b.top - a.top - 30}px) scale(.6) rotate(8deg)`, opacity: 0 },
    ],
    { duration: 900, easing: "cubic-bezier(.35,.1,.4,1)" },
  );
  estela(caja, n, 760);
  // El tesoro de la ficha espera a que llegue el que trae Wukong
  caja.dataset.vuela = "";
  clearTimeout(vuela.t);
  vuela.t = setTimeout(() => delete caja.dataset.vuela, 500);
  v.onfinish = v.oncancel = () => n.remove();
}

export function Botica({ favoritos }) {
  const { favorites, addFavorite, removeFavorite, isFavorite } = favoritos;
  const modo = useModo(), movil = modo === "movil";
  const { entradas, temas: todosTemas, porId, extras, dia, falta, fallo } = useDiccionario();
  const { estado, cambiar, cerrarFicha, salir } = useDireccion();
  const { q, vista, nivel, tema, p } = estado;
  const campo = React.useRef(null), armario = React.useRef(null), panel = React.useRef(null);
  const [nivelSalon, setNivelSalon] = React.useState(ultimoNivel); // solo elige qué mundo enseña la entrada: no filtra la búsqueda
  const [sonando, setSonando] = React.useState("");
  const [saliendo, setSaliendo] = React.useState(false); // las puertas se cierran mientras carga la pantalla a la que se vuelve
  const origen = React.useRef(null);

  /* ---- qué cajones hay ---- */
  const delNivel = React.useMemo(() => (nivel ? entradas.filter((e) => e.niveles.has(nivel)) : entradas), [entradas, nivel]);
  const qDetras = React.useDeferredValue(q), qLenta = q && !qDetras ? q : qDetras; // la primera letra, sin espera: se pasa del salón a los resultados
  const buscando = !!qLenta.trim();
  const hallado = React.useMemo(() => (buscando ? buscarPalabras(delNivel, qLenta, extras?.pinyin) : null), [delNivel, qLenta, buscando, extras]);
  const enTema = React.useCallback((e, t) => (nivel ? e.sitios.has(`${nivel}|${t}`) : e.temas.has(t)), [nivel]);
  const temas = React.useMemo(
    () => todosTemas.filter((t) => !nivel || t.niveles.includes(nivel)).map((t) => ({ tema: t.tema, k: nivel || t.niveles[0], n: delNivel.reduce((n, e) => n + enTema(e, t.tema), 0) })),
    [todosTemas, delNivel, nivel, enTema],
  );
  const guardadas = React.useMemo(
    () => [...favorites].reverse().map((f) => porId.get(f.word.trim().toLowerCase()) || { id: f.word.trim().toLowerCase(), es: f.word, n: "", base: "", ini: inicialDe(f.word), k: NIVELES.includes(f.level) ? f.level : "", niveles: new Set(), temas: new Set(), sitios: new Set(), zhs: [f.chinese || ""], usos: [{ zh: f.chinese || "", notas: [], ejemplos: [] }] }),
    [favorites, porId],
  );
  const delTema = React.useMemo(() => (tema ? delNivel.filter((e) => enTema(e, tema)) : []), [delNivel, tema, enTema]);

  /* ---- palabra abierta ---- */
  const lista = React.useMemo(() => {
    if (hallado) return [...hallado.directas, ...hallado.parecidas, ...hallado.enEjemplos];
    if (tema) return delTema;
    if (vista === "guardadas") return guardadas;
    return delNivel;
  }, [hallado, tema, delTema, vista, guardadas, delNivel]);
  const elegida = p ? porId.get(p) || guardadas.find((e) => e.id === p) : null;
  const abierta = elegida || (movil ? null : hallado ? (hallado.segura ? lista[0] : null) : dia);
  const enLista = abierta ? lista.findIndex((e) => e.id === abierta.id) : -1;
  // Si la palabra no está en la lista (se llegó por una relacionada), se pasa por orden alfabético
  const orden = enLista >= 0 || !abierta ? lista : entradas;
  const sitio = enLista >= 0 ? enLista : abierta ? entradas.findIndex((e) => e.id === abierta.id) : -1;

  const turno = React.useRef(0);
  const sonar = React.useCallback((e, que = "palabra") => {
    if (!e) return;
    const t = ++turno.current;
    setSonando(que);
    speakWait(que === "palabra" || que === "lento" ? e.es : que, que === "lento" ? 0.6 : 0.9).finally(() => t === turno.current && setSonando(""));
  }, []);
  React.useEffect(() => () => stopSpeak(), []);

  const abrir = React.useCallback(
    (e, desde) => {
      origen.current = desde || null;
      if (desde) campo.current?.blur();
      cambiar({ p: e.id }, movil ? "ficha" : false);
      if (!movil) vuela(desde, panel.current, e.usos[0]?.tema, e.es);
      else if (!sinMovimiento()) setTimeout(() => { const caja = document.querySelector(".bt34"); if (caja?.querySelector(".bt34-tesoro")) estela(caja, null, 0); }, 620);
      sonar(e);
    },
    [cambiar, movil, sonar],
  );
  const irARelacionada = (e) => (cambiar({ p: e.id }, "ficha"), sonar(e));
  const pasar = (n, conVoz = true) => {
    const e = orden[sitio + n];
    if (!e) return;
    cambiar({ p: e.id });
    armario.current?.asomar(e.id);
    if (conVoz) sonar(e);
  };
  const buscar = (t) => cambiar({ q: t, p: "", ...(t && !q ? { tema: "" } : {}) }, !!t && !q); // la primera letra deja un paso: «atrás» vuelve de donde se partió
  const abrirTema = React.useCallback(
    (t) => cambiar({ tema: t, q: "", p: "", ...(nivel && !entradas.some((e) => e.sitios.has(`${nivel}|${t}`)) ? { nivel: "" } : {}) }, true),
    [cambiar, nivel, entradas],
  );
  const alternar = (e) => (isFavorite(e.es) ? removeFavorite(e.es) : addFavorite(e.es, e.zhs[0], `Diccionario ${e.k}`, e.k));

  /* ---- con teclado: al cerrar la ficha o abrir un tema, el foco no se pierde ---- */
  const ultimaFicha = React.useRef("");
  React.useEffect(() => {
    const huerfano = () => !document.activeElement || document.activeElement === document.body, antes = ultimaFicha.current;
    ultimaFicha.current = movil && elegida ? elegida.id : "";
    if (antes && !ultimaFicha.current && huerfano()) document.querySelector(`.bt34-cajon[data-id="${CSS.escape(antes)}"]`)?.focus({ preventScroll: true });
    else if (tema && !elegida && huerfano()) document.querySelector(".bt34-migas")?.focus({ preventScroll: true });
  }, [movil, elegida, tema]);

  /* ---- la hoja del móvil nace en el cajón tocado ---- */
  React.useLayoutEffect(() => {
    const n = panel.current;
    if (!movil || !elegida || !n) return;
    const r = origen.current?.getBoundingClientRect();
    if (r && !sinMovimiento() && n.animate) {
      n.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
      n.animate([{ transform: "scale(.35)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.16,.9,.24,1)" });
    }
    origen.current = null;
    n.focus({ preventScroll: true });
  }, [movil, !!elegida]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- teclado ---- */
  const teclas = React.useRef(null);
  teclas.current = (ev) => {
    if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === "Escape") {
      if (movil && elegida) cerrarFicha();
      else if (q) (buscar(""), campo.current?.focus());
      else if (tema) window.history.back();
      else if (vista) cambiar({ vista: "", nivel: "" }, true);
      return;
    }
    if (escribiendo(ev) && !(movil && elegida)) return;
    if (ev.target.closest?.("[role=slider], [role=radiogroup]")) return;
    if (ev.key === "/") (ev.preventDefault(), campo.current?.focus(), campo.current?.select());
    else if (abierta && ev.key === "ArrowRight") (ev.preventDefault(), pasar(1));
    else if (abierta && ev.key === "ArrowLeft") (ev.preventDefault(), pasar(-1));
  };
  React.useEffect(() => {
    const f = (ev) => teclas.current(ev);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  // PC: se puede escribir nada más entrar
  React.useEffect(() => {
    if (window.matchMedia?.("(pointer: fine)").matches && !p) campo.current?.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- bloques del armario ---- */
  const bloques = React.useMemo(() => {
    if (hallado) {
      const b = [{ clave: "d", palabras: hallado.directas }];
      if (hallado.parecidas.length) b.push({ titulo: hallado.directas.length ? ["Quizá buscabas", "你是不是想找"] : ["No está tal cual. Quizá buscabas", "没有这个词，你是不是想找"] }, { clave: "p", palabras: hallado.parecidas });
      if (hallado.enEjemplos.length) b.push({ titulo: ["Sale en estos ejemplos", "出现在这些例句中"] }, { clave: "e", palabras: hallado.enEjemplos });
      // Con pocos resultados se enseñan también los cajones de al lado
      const primera = hallado.directas[0] || hallado.parecidas[0], todos = [...hallado.directas, ...hallado.parecidas, ...hallado.enEjemplos];
      if (primera && todos.length <= 9) {
        const i = delNivel.indexOf(primera), ya = new Set(todos);
        b.push({ titulo: ["Al lado en el diccionario", "邻近单词"] }, { clave: "v", palabras: delNivel.slice(Math.max(0, i - 8), i + 9).filter((e) => !ya.has(e)).slice(0, 12) });
      }
      return b;
    }
    if (tema) return [{ clave: "t", palabras: delTema }];
    if (vista === "az") return [{ clave: "az", palabras: delNivel }];
    if (vista === "guardadas") return [{ clave: "g", palabras: guardadas }];
    const b = [];
    for (const k of NIVELES) {
      const suyos = temas.filter((t) => t.k === k);
      if (suyos.length) b.push({ titulo: NOMBRE_NIVEL[k], mundo: k }, { clave: k, temas: suyos });
    }
    return b;
  }, [hallado, tema, delTema, vista, delNivel, guardadas, temas]);
  const clave = buscando ? `q:${qLenta}` : `${vista}|${nivel}|${tema}`;
  const nada = !lista.length;

  /* ---- relacionadas ---- */
  const conEsta = React.useMemo(() => {
    if (!abierta || abierta.base.length < 3) return [];
    const re = new RegExp(`(^| )${abierta.base.replace(/[^\p{L}\d ]/gu, ".")}s?( |$)`, "u");
    return entradas.filter((e) => e !== abierta && e.n.includes(abierta.base) && re.test(e.n)).slice(0, 6);
  }, [abierta, entradas]);
  const parientes = React.useMemo(() => {
    const t = abierta?.usos[0].tema;
    if (!t) return [];
    const mismas = entradas.filter((e) => e.temas.has(t)), i = mismas.indexOf(abierta);
    const ya = new Set(conEsta);
    return Array.from({ length: mismas.length - 1 }, (_, n) => mismas[(i + 1 + n) % mismas.length]).filter((e) => !ya.has(e)).slice(0, movil ? 6 : 8);
  }, [abierta, entradas, conEsta, movil]);

  const ficha = abierta && (
    <Ficha
      e={abierta} articulo={extras?.articulo[abierta.id]} dia={!p && !buscando} guardada={isFavorite(abierta.es)} sonando={sonando}
      conEsta={conEsta} delTema={parientes} onSonar={(que) => sonar(abierta, que)} onGuardar={() => alternar(abierta)}
      onPalabra={irARelacionada} onTema={abrirTema} onPaso={pasar} hayAntes={sitio > 0} hayDespues={sitio >= 0 && sitio < orden.length - 1}
    />
  );
  const hogar = !q && !vista && !nivel && !tema && !p && !(falta && fallo), kSalon = nivelSalon || dia?.k || "A1";
  const temasSalon = React.useMemo(
    () => {
      const l = todosTemas.filter((t) => t.niveles.includes(kSalon)).map((t) => ({ tema: t.tema, n: entradas.reduce((n, e) => n + e.temas.has(t.tema), 0) }));
      // Dos figuritas iguales no van seguidas
      for (let i = 1; i < l.length; i++) {
        const j = l.findIndex((t, x) => x > i && piezaDe(t.tema) !== piezaDe(l[i - 1].tema));
        if (piezaDe(l[i].tema) === piezaDe(l[i - 1].tema) && j > 0) l.splice(i, 0, l.splice(j, 1)[0]);
      }
      if (l.length > 4 && piezaDe(l[0].tema) === piezaDe(l.at(-1).tema)) {
        const u = piezaDe(l[0].tema), j = l.findIndex((t, x) => x > 1 && x < l.length - 1 && piezaDe(t.tema) !== u && piezaDe(l[x - 1].tema) !== u);
        if (j > 0) l.splice(j, 0, l.pop());
      }
      return l;
    },
    [todosTemas, entradas, kSalon],
  );
  const encima = movil && !!elegida, mundo = hogar ? kSalon : (!p && !buscando && nivel) || abierta?.k || nivel || "A2";

  return (
    <Capa modo={modo} mundo={mundo} cierra={saliendo} data-ficha={encima || undefined} data-salon={hogar || undefined}>
      <header className="bt34-letrero" inert={encima || undefined}>
        <button type="button" className="bt34-salir" onClick={() => (setSaliendo(true), salir())} aria-label="Salir del diccionario · 退出词典">
          {movil ? <ArrowLeftIcon size={24} aria-hidden="true" /> : <LogOutIcon size={21} aria-hidden="true" />}
          <span>Salir <Zh>退出</Zh></span>
        </button>
        <h1>Diccionario <Zh>词典</Zh></h1>
        <label className="bt34-buscar">
          <SearchIcon size={23} aria-hidden="true" />
          <input
            ref={campo} type="search" value={q} onChange={(ev) => buscar(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.nativeEvent.isComposing) return;
              if (ev.key === "ArrowDown") (ev.preventDefault(), !movil && pasar(1, false));
              else if (ev.key === "ArrowUp") (ev.preventDefault(), !movil && pasar(-1, false));
              else if (ev.key === "Enter") {
                ev.preventDefault();
                if (movil) (ev.currentTarget.blur(), buscando && lista[0] && abrir(lista[0], armario.current?.sitio(lista[0].id)));
                else sonar(abierta);
              }
            }}
            placeholder="Español, 中文 o pinyin" aria-label="Buscar en español, chino o pinyin · 输入西语、中文或拼音" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search"
          />
          {q && <button type="button" onClick={() => (buscar(""), campo.current?.focus())} aria-label="Borrar · 清除"><XIcon size={22} aria-hidden="true" /></button>}
        </label>
      </header>

      {hogar ? (
        <Salon
          k={kSalon} temas={temasSalon} dia={dia} articulo={dia && extras?.articulo[dia.id]} guardadas={favorites.length}
          onNivel={(k) => setNivelSalon((ultimoNivel = k))} onTema={abrirTema} onDia={(e) => (cambiar({ p: e.id }, "ficha"), sonar(e))} onVista={(v) => cambiar({ vista: v }, true)}
        />
      ) : (
      <main className="bt34-tienda" inert={encima || undefined}>
        <Armario
          ref={armario} clave={clave} bloques={bloques} modo={modo} abierta={abierta?.id} esGuardada={isFavorite} q={buscando ? qLenta : ""} onAbrir={abrir} onTema={abrirTema}
          indice={!buscando && !tema && vista === "az"}
          vacio={nada && <Vacio {...{ q: qLenta, buscando, falta, fallo, nivel, vista, tema }} onBuscar={(t) => (buscar(t), movil || campo.current?.focus())} onTodo={() => cambiar({ nivel: "" })} onTemas={() => cambiar({ vista: "temas", tema: "", nivel: "" })} />}
        >
          <div className="bt34-cornisa">
            {buscando ? (
              <p className="bt34-cuenta" aria-live="polite">
                <b>{hallado?.directas.length ?? 0}</b> {hallado?.directas.length === 1 ? "palabra" : "palabras"} <Zh>个单词</Zh>
              </p>
            ) : tema ? (
              <button type="button" className="bt34-migas" onClick={() => (window.history.state?.usr ? window.history.back() : cambiar({ tema: "" }))} aria-label={`Volver a los temas · 返回主题. ${tema}`}>
                <ArrowLeftIcon size={20} aria-hidden="true" /> <span>{tema} <Zh>{temaZh(tema)}</Zh></span>
              </button>
            ) : (
              <div className="bt34-vistas" role="group" aria-label="Qué ver · 查看">
                {VISTAS.map(([v, es, zh]) => (
                  <button key={v} type="button" aria-pressed={vista === v || (!v && vista === "temas")} onClick={() => cambiar({ vista: v || (vista === "temas" && !tema && !nivel ? "" : "temas"), tema: "", p: "", ...(v ? {} : { nivel: "" }) }, true)} aria-label={`${es} · ${zh}`}>
                    {v === "guardadas" && <HeartIcon size={17} fill={favorites.length ? "currentColor" : "none"} aria-hidden="true" />}
                    <span>{es}</span> <Zh>{zh}</Zh>
                    {v === "guardadas" && favorites.length > 0 && <b>{favorites.length}</b>}
                  </button>
                ))}
              </div>
            )}
            {!(vista === "guardadas" && !buscando) && (
              <label className="bt34-elige-nivel" data-on={nivel || undefined}>
                <span aria-hidden="true">{nivel || <>Nivel <Zh>级别</Zh></>}</span>
                <select value={nivel} onChange={(ev) => cambiar({ nivel: ev.target.value })} aria-label="Nivel · 级别">
                  <option value="">Todos los niveles · 全部级别</option>
                  {NIVELES.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </label>
            )}
          </div>
        </Armario>
        {!movil && <div ref={panel} className="bt34-mostrador"><Luna />{ficha || <span className="bt34-bodegon" aria-hidden="true" />}</div>}
      </main>
      )}
      {fallo && !nada && (
        <p className="bt34-aviso" role="status">
          Faltan cajones por cargar. <Zh>部分词条未加载。</Zh>
          <button type="button" onClick={cargarDiccionario}>Reintentar <Zh>重试</Zh></button>
        </p>
      )}
      {encima && (
        <div ref={panel} className="bt34-encima" role="dialog" aria-modal="true" tabIndex={-1} aria-label={`${abierta.es} · ${abierta.zhs[0]}`}>
          <Luna />
          <button type="button" className="bt34-cerrar" onClick={cerrarFicha}><ArrowLeftIcon size={24} aria-hidden="true" /> <span>Volver <Zh>返回</Zh></span></button>
          {ficha}
        </div>
      )}
    </Capa>
  );
}


function Vacio({ q, buscando, falta, fallo, nivel, vista, tema, onBuscar, onTodo, onTemas }) {
  if (fallo && falta && !(vista === "guardadas" && !buscando))
    return (
      <div className="bt34-vacio" role="status">
        <p>No se ha podido abrir el diccionario. Comprueba la conexión. <Zh>词典加载失败，请检查网络。</Zh></p>
        <button type="button" className="bt34-oro" onClick={cargarDiccionario}>Reintentar <Zh>重试</Zh></button>
      </div>
    );
  if (falta && (buscando || vista !== "guardadas"))
    return <div className="bt34-vacio" role="status"><p>Abriendo los cajones… <Zh>正在打开抽屉…</Zh></p></div>;
  if (!buscando && tema)
    return (
      <div className="bt34-vacio" role="status">
        <p>Este tema no tiene palabras de {nivel}. <Zh>该主题没有这个级别的单词。</Zh></p>
        <button type="button" className="bt34-oro" onClick={onTodo}>Ver todos los niveles <Zh>查看全部级别</Zh></button>
      </div>
    );
  if (!buscando)
    return (
      <div className="bt34-vacio">
        <img src="./theme/sala/comun/mono.webp" alt="" />
        <p>Aún no has guardado palabras. Pulsa «Guardar» en una ficha y su cajón aparecerá aquí. <Zh>还没有收藏单词。在词条上点“收藏”，它的抽屉就会出现在这里。</Zh></p>
        <button type="button" className="bt34-oro" onClick={onTemas}>Ver los temas <Zh>浏览主题</Zh></button>
      </div>
    );
  return (
    <div className="bt34-vacio" role="status">
      <img src="./theme/sala/comun/mono.webp" alt="" />
      <p>No hay ningún cajón con «{q.trim()}». Prueba con menos letras o en chino. <Zh>没有找到这个词。试试更短的词或中文。</Zh></p>
      {nivel ? (
        <button type="button" className="bt34-oro" onClick={onTodo}>Buscar en todos los niveles <Zh>搜索全部级别</Zh></button>
      ) : (
        <div className="bt34-ensayos">{ENSAYOS.map((t) => <button key={t} type="button" onClick={() => onBuscar(t)}>{t}</button>)}</div>
      )}
    </div>
  );
}
