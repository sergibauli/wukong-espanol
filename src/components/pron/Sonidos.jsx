// Elegir el sonido: tablero completo con buscador y filtro, dentro de la hoja.
import * as React from "react";
import { ArrowLeftIcon, SearchIcon, XIcon } from "lucide-react";
import { SALAS } from "./salas.js";
import { FAMILIAS } from "./datos.js";
import { cortable, normalizar } from "./textos.jsx";

// Letra(s) que representan a la familia: «b», «ch», «ll», «h»…
const LETRAS = { vocales: "aeiou", "ge-gi-j": "j", h: "h", "ce-ci-z": "ce" };
export const letraDe = (f) => LETRAS[f.id] || f.silabas[0].s.replace(/[aeiouáéíóú]+$/, "") || f.id;
export const EN_ORDEN = SALAS.flatMap((s) => s.familias.map((id) => FAMILIAS.find((f) => f.id === id)).filter(Boolean));
const DIFICILES = EN_ORDEN.filter((f) => f.dificil).length;

/** Flechas dentro de un grupo de botones, también arriba y abajo si hay varias filas. */
export const conFlechas = (e) => {
  const botones = [...e.currentTarget.querySelectorAll("button")], i = botones.indexOf(document.activeElement);
  const columnas = Math.max(1, botones.filter((b) => b.offsetTop === botones[0]?.offsetTop).length);
  const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columnas, ArrowUp: -columnas }[e.key];
  if (i < 0 || !paso) return;
  e.preventDefault();
  botones[Math.max(0, Math.min(botones.length - 1, i + paso))]?.focus();
};

/** La piedra elegida sale volando del mapa hacia el valle, donde cae la letra tallada. Solo adorno: la sílaba ya está abierta. */
function volar(piedra) {
  if (!piedra.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const r = piedra.getBoundingClientRect(), copia = piedra.cloneNode(true), aro = document.createElement("span");
  copia.className = "mp35-vuelo"; copia.removeAttribute("aria-label"); copia.setAttribute("aria-hidden", "true"); copia.tabIndex = -1;
  aro.className = "mp35-aro";
  const color = getComputedStyle(piedra);
  for (const el of [copia, aro]) Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  copia.style.setProperty("--c", color.getPropertyValue("--c")); copia.style.setProperty("--c2", color.getPropertyValue("--c2"));
  document.body.append(aro, copia);
  const ancho = window.innerWidth, x = ancho * (ancho > 900 ? 0.53 : 0.73) - r.left - r.width / 2, y = window.innerHeight * (ancho > 900 ? 0.24 : 0.27) - r.top - r.height / 2, g = Math.min(4.2, ancho / 200);
  aro.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(5)", opacity: 0 }], { duration: 700, easing: "ease-out" }).onfinish = () => aro.remove();
  copia.animate([
    { transform: "none", opacity: 1 },
    { transform: `translate(${x * 0.35}px, ${y * 0.35 - 70}px) scale(${1 + g * 0.35}) rotateY(-28deg)`, opacity: 1, offset: 0.4 },
    { transform: `translate(${x}px, ${y}px) scale(${g}) rotateY(0deg)`, opacity: 0.95, offset: 0.8 },
    { transform: `translate(${x}px, ${y}px) scale(${g * 1.35})`, opacity: 0 },
  ], { duration: 850, easing: "cubic-bezier(.35, .1, .25, 1)" }).onfinish = () => copia.remove();
}

const SALA_DE = Object.fromEntries(SALAS.flatMap((s) => s.familias.map((id) => [id, s])));
// Letra que corona cada montaña y laca de cada parte de la boca (claro, oscuro)
const CAPITAL = { vocales: "A", "ge-gi-j": "J", "ce-ci-z": "CE", "r-suave": "R", "c-qu": "C", "g-gu": "G", "ll-y": "LL" };
const capitalDe = (f) => CAPITAL[f.id] || f.id.toUpperCase();
const LACA = { vocales: ["#ffb52a", "#c8590a"], labios: ["#ff3a30", "#a80a1c"], bambu: ["#1fc97e", "#06613f"], trueno: ["#ff7a2a", "#b83508"], campana: ["#22c4cf", "#07606f"], montana: ["#4a83ff", "#1431a8"], linterna: ["#b765ff", "#5a18a8"] };
const CIMAS = EN_ORDEN.map((f) => ({ id: f.id, letra: capitalDe(f), color: LACA[SALA_DE[f.id].id] }));

/** El valle en 3D detrás de los botones. «foto»: montañas ya dibujadas mientras llega (o si no hay WebGL). */
function useValle(valle, lienzo, fondo, luces, apagadas) {
  const [vista, setVista] = React.useState(""), m = React.useRef(null), hoja = React.useRef("");
  hoja.current = vista;
  React.useLayoutEffect(() => {
    const v = valle.current, cinta = v.parentElement, quieto = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches; let vivo = true, raf = 0, sitio = null, antes = performance.now(), paisaje = null; const mira = { x: 0, y: 0, baja: 0 };
    const medir = () => {
      const o = v.getBoundingClientRect(), celdas = [...v.querySelectorAll("[data-cima]")].map((c) => [c.getBoundingClientRect(), c.firstElementChild.getBoundingClientRect(), c.classList.contains("is-ancha")]); if (!celdas.length || !o.width) return;
      const u = Math.min(...celdas.map(([c, l, ancha]) => Math.min(c.width / (ancha ? 8 : 4.9), l.height / 3.75))), altos = [...new Set(celdas.map(([c]) => Math.round(c.top)))].sort((a, b) => a - b);
      v.style.setProperty("--u", `${u}px`);
      sitio = { W: v.offsetWidth, H: cinta.clientHeight, alto: v.offsetHeight, u, filas: altos.length, cimas: celdas.map(([c, l]) => ({ x: c.left - o.left + c.width / 2, y: l.bottom - o.top - u * 0.55, pie: c.bottom - o.top, fila: altos.indexOf(Math.round(c.top)) })) };
      m.current?.colocar(sitio); paisaje?.medir();
    };
    medir(); const ro = new ResizeObserver(medir); ro.observe(v); ro.observe(cinta);
    const espera = setTimeout(() => vivo && setVista((x) => x || "foto"), 1100);
    const fallo = () => { if (!vivo) return; m.current?.destruir(); m.current = null; paisaje?.destruir(); paisaje = null; fondo.current?.classList.remove("is-vivo"); setVista("foto"); };
    const cuadro = (ahora) => { raf = requestAnimationFrame(cuadro); if (document.hidden || !m.current) return void (antes = ahora); const ms = ahora - antes; antes = ahora; m.current.sinEntrada = hoja.current === "foto" && !m.current.pintados; try { m.current.cuadro(ms / 1000, cinta.scrollTop); mira.baja = cinta.scrollTop / Math.max(1, cinta.scrollHeight); paisaje?.cuadro(ms / 1000, mira); m.current?.medir(ms); } catch (e) { console.error(e); fallo(); } };
    Promise.all([import("./valle/cumbres.js"), import("./valle/paisaje.js")]).then(([{ Cumbres }, { Paisaje }]) => {
      if (!vivo) return;
      const f = fondo.current; paisaje = new Paisaje(f, { // crea su propio lienzo: el buscador desmonta el valle pero no el tablero
        quieto, alto: matchMedia("(orientation: portrait)").matches, alListo: () => f.classList.add("is-vivo") }); paisaje.medir();
      m.current = new Cumbres(lienzo.current, { cimas: CIMAS, quieto, movil: matchMedia("(pointer: coarse)").matches, alListo: () => vivo && setVista("3d"), alFallar: fallo });
      if (import.meta.env.DEV) (window.__cumbres = m.current), (window.__paisaje = paisaje);
      if (sitio) m.current.colocar(sitio); raf = requestAnimationFrame(cuadro);
    }).catch(fallo);
    const raton = (e) => { if (e.pointerType !== "mouse" || quieto) return; mira.x = (e.clientX / window.innerWidth) * 2 - 1; mira.y = (e.clientY / window.innerHeight) * 2 - 1; m.current?.mirar(mira.x, mira.y); }, perdido = (e) => { e.preventDefault(); fallo(); }, c = lienzo.current;
    cinta.addEventListener("pointermove", raton); c.addEventListener("webglcontextlost", perdido);
    return () => { vivo = false; clearTimeout(espera); cancelAnimationFrame(raf); ro.disconnect(); cinta.removeEventListener("pointermove", raton); c.removeEventListener("webglcontextlost", perdido); m.current?.destruir(); m.current = null; paisaje?.destruir(); fondo.current?.classList.remove("is-vivo"); };
  }, []);
  React.useEffect(() => { m.current?.estado(luces, apagadas); }, [vista, luces, apagadas]);
  return [vista, React.useCallback((id, f) => m.current?.sonar(id, f), [])];
}

/** El valle: una montaña por sonido, con su letra (se toca y suena el grupo entero) y todas sus sílabas a la vista. */
function Valle({ fondo, familia, silaba, oidas, dominadas, apagada, elegir, decir, callar }) {
  const valle = React.useRef(null), lienzo = React.useRef(null), serie = React.useRef(0), [suena, setSuena] = React.useState(null);
  const luces = React.useMemo(() => new Map(EN_ORDEN.map((f) => [f.id, f.silabas.filter((s) => dominadas.has(s.s)).length / f.silabas.length])), [dominadas]);
  const apagadas = React.useMemo(() => new Set(EN_ORDEN.filter(apagada).map((f) => f.id)), [apagada]);
  const [vista, sonar] = useValle(valle, lienzo, fondo, luces, apagadas);
  React.useEffect(() => () => void serie.current++, []);
  const oirGrupo = async (f) => {
    const yo = ++serie.current, otra = suena?.f === f; callar?.(); setSuena(null);
    if (otra) return;
    for (const s of f.silabas) { setSuena({ f, s }); sonar(f.id, s === f.silabas[0] ? 1 : 0.55); await decir?.(s.s); if (yo !== serie.current) return; }
    setSuena(null);
  };
  return (
    <div className={`mp35-valle${vista ? ` is-${vista}` : ""}`} ref={valle}>
      <div className="mp35-lienzo" aria-hidden="true"><canvas ref={lienzo} /></div>
      {EN_ORDEN.map((f, n) => {
        const cual = f === familia, muda = apagadas.has(f.id);
        return (
          <section key={f.id} data-cima={f.id} data-sala={SALA_DE[f.id].id} className={`mp35-cima${f.silabas.length > 5 ? " is-ancha" : ""}${cual ? " is-aqui" : ""}${muda ? " is-apagada" : ""}`} style={{ "--n": n }} aria-label={f.silabas.map((s) => s.s).join(", ")}>
            <button type="button" className="mp35-letra" data-foto={((n * 3 + (n >> 2)) % 4)} onClick={() => oirGrupo(f)} aria-pressed={suena?.f === f} aria-label={`Oír ${f.silabas.map((s) => s.s).join(", ")} · 听整组`}>
              <b translate="no" aria-hidden="true">{capitalDe(f)}</b>
              {cual && <span className="mp35-mono" aria-hidden="true"><img src="./theme/bienvenida/mono.webp" alt="" draggable="false" /></span>}
            </button>
            <div className="mp35-piedras" role="group" aria-label={`${SALA_DE[f.id].rasgo} · ${SALA_DE[f.id].rasgoZh}`} onKeyDown={conFlechas}>
              {f.dificil && <i translate="no" aria-hidden="true">难</i>}
              {f.silabas.map((s, i) => (
                <button key={s.s} type="button" className={`mp35-piedra${dominadas.has(s.s) ? " is-hecha" : oidas.has(s.s) ? " is-oida" : ""}${suena?.f === f && suena.s === s ? " is-suena" : ""}`} aria-current={(cual && s === silaba) || undefined} onClick={(e) => (serie.current++, volar(e.currentTarget), elegir(f, s))} style={{ "--i": i }} aria-label={`${s.s}${f.dificil ? " · difícil 难点" : ""}${dominadas.has(s.s) ? " · dominada 已掌握" : oidas.has(s.s) ? " · escuchada 已听" : ""}`}>
                  <b translate="no">{s.s}</b>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function Tablero({ familia, silaba, todas, oidas, dominadas, elegir, buscador, volver, portada, decir, callar }) {
  const [dificiles, setDificiles] = React.useState(false);
  const [busqueda, setBusqueda] = React.useState("");
  const [zona, setZona] = React.useState(""), cinta = React.useRef(null), fondo = React.useRef(null); // parte de la boca que se resalta
  const apagada = React.useCallback((f) => (dificiles && !f.dificil) || (!!zona && SALA_DE[f.id].id !== zona), [dificiles, zona]);
  const resaltar = (id) => {
    setZona(id === zona ? "" : id);
    if (id !== zona) cinta.current?.querySelector(`[data-sala="${id}"]`)?.scrollIntoView({ block: "center", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const propio = React.useRef(null), campo = buscador || propio;
  const q = normalizar(busqueda);
  // «ña» solo encuentra ñ; quien no tiene ñ en el teclado y escribe «na» la ve al final
  const sinVirgulilla = (t) => normalizar(t).replace(/ñ/g, "n");
  const orden = ({ silaba: s }) => (s.s.startsWith(q) ? 0 : s.s.includes(q) || normalizar(s.ej).includes(q) ? 1 : !q.includes("ñ") && (sinVirgulilla(s.s).startsWith(q) || sinVirgulilla(s.ej).includes(q)) ? 2 : 9);
  const halladas = q ? todas.filter((x) => orden(x) < 9).sort((a, b) => orden(a) - orden(b)).slice(0, 28) : null;
  return (
    <div className="vz34-pr-tablero mp35">
      <div className="mp35-paisaje" ref={fondo} aria-hidden="true" />
      <div className="vz34-pr-tablero__cab">
        <button type="button" className="mp35-volver" onClick={volver} aria-label={portada ? "Salir · 退出" : "Volver · 返回"}><ArrowLeftIcon size={20} aria-hidden="true" /> <span>{portada ? "Salir" : "Volver"} <span lang="zh-Hans">{portada ? "退出" : "返回"}</span></span></button>
        <div className="mp35-titulo"><h2>Elige una sílaba <span lang="zh-Hans">选一个音节</span></h2><p>Toca la letra y oye el grupo <span lang="zh-Hans">点字母，听整组</span></p></div>
        <div className="vz34-pr-filtro" role="radiogroup" aria-label="Filtro · 筛选" onKeyDown={conFlechas}>
          {[[false, "Todos", "全部", EN_ORDEN.length], [true, "Difíciles", "难点", DIFICILES]].map(([v, es, zh, n]) => (
            <button key={es} type="button" role="radio" aria-checked={dificiles === v} onClick={() => setDificiles(v)}>
              {es} <small>{zh} {n}</small>
            </button>
          ))}
        </div>
        <label className="vz34-pr-buscar">
          <SearchIcon size={19} aria-hidden="true" />
          <input ref={campo} type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && halladas?.[0]) elegir(halladas[0].familia, halladas[0].silaba); }} placeholder="Sílaba o palabra · 搜索" aria-label="Buscar sílaba o palabra · 搜索音节" />
          {busqueda && (
            <button type="button" onClick={() => (setBusqueda(""), campo.current?.focus())} aria-label="Borrar · 清除">
              <XIcon size={18} />
            </button>
          )}
        </label>
      </div>
      {halladas ? (
        halladas.length ? (
          <div className="vz34-pr-halladas" role="group" aria-label="Resultados · 搜索结果" onKeyDown={conFlechas}>
            {halladas.map((x) => (
              <button key={x.familia.id + x.silaba.s} type="button" aria-current={x.silaba === silaba || undefined} onClick={() => elegir(x.familia, x.silaba)}>
                <b translate="no">{x.silaba.s}</b>
                <small lang="es">{cortable(x.silaba.ej)}</small>
              </button>
            ))}
          </div>
        ) : (
          <p className="vz34-pr-nada">No hay ninguna sílaba con «{busqueda}» · 没有找到这个音节</p>
        )
      ) : (
        <>
          <div className="mp35-zonas" role="group" aria-label="Partes de la boca · 发音部位" onKeyDown={conFlechas}>
            {SALAS.map((sala) => {
              const todas = sala.familias.flatMap((id) => FAMILIAS.find((f) => f.id === id)?.silabas || []);
              return <button key={sala.id} type="button" data-sala={sala.id} aria-pressed={zona === sala.id} onClick={() => resaltar(sala.id)}><i aria-hidden="true" /><span>{sala.rasgo}<small><span lang="zh-Hans">{sala.rasgoZh}</span> <b aria-label={`${todas.filter((s) => dominadas.has(s.s)).length} de ${todas.length} dominadas`}>{todas.filter((s) => dominadas.has(s.s)).length}/{todas.length}</b></small></span></button>;
            })}
          </div>
          <div className="mp35-islas" ref={cinta}>
            <Valle fondo={fondo} familia={familia} silaba={silaba} oidas={oidas} dominadas={dominadas} apagada={apagada} elegir={elegir} decir={decir} callar={callar} />
          </div>
        </>
      )}
    </div>
  );
}
