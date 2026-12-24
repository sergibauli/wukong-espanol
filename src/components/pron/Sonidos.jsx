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

/** Piedra con la letra de un sonido; se dora a medida que el alumno escucha sus sílabas. */
function Piedra({ letra, activa, parte, dificil, apagada, hecha, nombre, onClick }) {
  return (
    <button type="button" className={`mp35-piedra${hecha ? " is-hecha" : ""}${apagada ? " is-apagada" : ""}`} style={{ "--p": parte }} aria-current={activa || undefined} onClick={onClick} aria-label={nombre} title={nombre}>
      <b translate="no">{letra}</b>
      {dificil && <i translate="no" aria-hidden="true">难</i>}
    </button>
  );
}

/** Una isla flotante por sala: su objeto dice con qué parte de la boca se hace el sonido. */
function Isla({ sala, n, familia, silaba, oidas, dominadas, dificiles, elegir }) {
  const suyas = sala.familias.map((id) => FAMILIAS.find((f) => f.id === id)).filter(Boolean), todas = suyas.flatMap((f) => f.silabas), logradas = todas.filter((s) => dominadas.has(s.s)).length, aqui = suyas.includes(familia);
  const vocales = sala.id === "vocales" && suyas[0];
  return (
    <section className={`mp35-isla${aqui ? " is-aqui" : ""}${logradas === todas.length ? " is-lograda" : ""}`} style={{ "--n": n, "--luz": logradas / todas.length }} aria-label={`${sala.es} · ${sala.zh}`}>
      <div className="mp35-vista" aria-hidden="true">
        <img src={`./theme/valle/isla-${sala.id}.webp`} alt="" width="460" height="460" loading={n < 4 ? "eager" : "lazy"} draggable="false" />
        {aqui && <span className="mp35-mono"><img src="./theme/bienvenida/mono.webp" alt="" draggable="false" /></span>}
      </div>
      <div className="mp35-datos">
        <h3>{sala.rasgo} <span lang="zh-Hans">{sala.rasgoZh}</span></h3>
        <div className="mp35-piedras" role="group" aria-label={`${sala.rasgo} · ${sala.rasgoZh}`} onKeyDown={conFlechas}>
          {vocales
            ? vocales.silabas.map((s) => <Piedra key={s.s} letra={s.s} activa={s === silaba} parte={oidas.has(s.s) ? 1 : 0} hecha={dominadas.has(s.s)} apagada={dificiles} nombre={`${s.s} · 元音`} onClick={() => elegir(vocales, s)} />)
            : suyas.map((f) => { const h = f.silabas.filter((s) => oidas.has(s.s)).length; return <Piedra key={f.id} letra={letraDe(f)} activa={f === familia} parte={h / f.silabas.length} hecha={f.silabas.every((s) => dominadas.has(s.s))} dificil={f.dificil} apagada={dificiles && !f.dificil} nombre={`${f.titulo} · ${f.tituloZh}${f.dificil ? " · difícil 难点" : ""} · ${h}/${f.silabas.length}`} onClick={() => elegir(f, f.silabas[0])} />; })}
        </div>
        <p>{logradas ? <><b>{logradas}</b> de {todas.length} dominadas <span lang="zh-Hans">已掌握</span></> : aqui ? <>Estás aquí <span lang="zh-Hans">你在这里</span></> : n === 0 ? <>Empieza aquí <span lang="zh-Hans">从这里开始</span></> : <>{todas.length} sílabas <span lang="zh-Hans">音节</span></>}</p>
      </div>
    </section>
  );
}

export function Tablero({ familia, silaba, todas, oidas, dominadas, elegir, buscador, volver }) {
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
        <button type="button" className="mp35-volver" onClick={volver}><ArrowLeftIcon size={20} aria-hidden="true" /> <span>Volver <span lang="zh-Hans">返回</span></span></button>
        <h2 className="mp35-titulo">El mapa de los sonidos <span lang="zh-Hans">发音地图</span></h2>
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
        <div className="mp35-islas">
          {SALAS.map((sala, n) => <Isla key={sala.id} sala={sala} n={n} familia={familia} silaba={silaba} oidas={oidas} dominadas={dominadas} dificiles={dificiles} elegir={elegir} />)}
        </div>
      )}
    </div>
  );
}
