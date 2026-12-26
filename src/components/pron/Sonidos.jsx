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

/** Una isla por parte de la boca, con todas sus sílabas a la vista: una fila por sonido. */
function Isla({ sala, n, familia, silaba, oidas, dominadas, dificiles, elegir }) {
  const suyas = sala.familias.map((id) => FAMILIAS.find((f) => f.id === id)).filter(Boolean), todas = suyas.flatMap((f) => f.silabas), logradas = todas.filter((s) => dominadas.has(s.s)).length, aqui = suyas.includes(familia);
  return (
    <section className={`mp35-isla${aqui ? " is-aqui" : ""}`} data-sala={sala.id} style={{ "--n": n, "--luz": logradas / todas.length }} aria-label={`${sala.es} · ${sala.zh}`}>
      <header>
        <div className="mp35-vista" aria-hidden="true">
          <img src={`./theme/valle/isla-${sala.id}.webp`} alt="" width="460" height="460" loading={n < 4 ? "eager" : "lazy"} draggable="false" />
          {aqui && <span className="mp35-mono"><img src="./theme/bienvenida/mono.webp" alt="" draggable="false" /></span>}
        </div>
        <h3>{sala.rasgo} <span lang="zh-Hans">{sala.rasgoZh}</span></h3>
        <p aria-label={`${logradas} de ${todas.length} dominadas · 已掌握`}><b>{logradas}</b>/{todas.length}</p>
      </header>
      <div className="mp35-piedras" role="group" aria-label={`${sala.rasgo} · ${sala.rasgoZh}`} onKeyDown={conFlechas}>
        {suyas.map((f) => f.silabas.map((s, i) => (
          <button key={f.id + s.s} type="button" className={`mp35-piedra${i ? "" : " is-primera"}${dominadas.has(s.s) ? " is-hecha" : oidas.has(s.s) ? " is-oida" : ""}${dificiles && !f.dificil ? " is-apagada" : ""}`} aria-current={s === silaba || undefined} onClick={(e) => (volar(e.currentTarget), elegir(f, s))} style={{ "--i": i + suyas.indexOf(f) }} aria-label={`${s.s}${f.dificil ? " · difícil 难点" : ""}${dominadas.has(s.s) ? " · dominada 已掌握" : oidas.has(s.s) ? " · escuchada 已听" : ""}`}>
            <b translate="no">{s.s}</b>
            {f.dificil && !i && <i translate="no" aria-hidden="true">难</i>}
          </button>
        )))}
      </div>
    </section>
  );
}

export function Tablero({ familia, silaba, todas, oidas, dominadas, elegir, buscador, volver, portada }) {
  const [dificiles, setDificiles] = React.useState(false);
  const [busqueda, setBusqueda] = React.useState("");
  const propio = React.useRef(null), campo = buscador || propio;
  const q = normalizar(busqueda);
  // «ña» solo encuentra ñ; quien no tiene ñ en el teclado y escribe «na» la ve al final
  const sinVirgulilla = (t) => normalizar(t).replace(/ñ/g, "n");
  const orden = ({ silaba: s }) => (s.s.startsWith(q) ? 0 : s.s.includes(q) || normalizar(s.ej).includes(q) ? 1 : !q.includes("ñ") && (sinVirgulilla(s.s).startsWith(q) || sinVirgulilla(s.ej).includes(q)) ? 2 : 9);
  const halladas = q ? todas.filter((x) => orden(x) < 9).sort((a, b) => orden(a) - orden(b)).slice(0, 28) : null;
  return (
    <div className="vz34-pr-tablero mp35">
      <div className="vz34-pr-tablero__cab">
        <button type="button" className="mp35-volver" onClick={volver} aria-label={portada ? "Salir · 退出" : "Volver · 返回"}><ArrowLeftIcon size={20} aria-hidden="true" /> <span>{portada ? "Salir" : "Volver"} <span lang="zh-Hans">{portada ? "退出" : "返回"}</span></span></button>
        <h2 className="mp35-titulo">Elige una sílaba <span lang="zh-Hans">选一个音节</span></h2>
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
        <div className="mp35-islas"><div>
          {SALAS.map((sala, n) => <Isla key={sala.id} sala={sala} n={n} familia={familia} silaba={silaba} oidas={oidas} dominadas={dominadas} dificiles={dificiles} elegir={elegir} />)}
        </div></div>
      )}
    </div>
  );
}
