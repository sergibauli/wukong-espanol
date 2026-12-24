// Elegir el sonido: tira horizontal en el teléfono y tablero completo (con buscador y filtro) en tableta, PC y en la hoja.
import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { SALAS } from "./salas.js";
import { FAMILIAS } from "./datos.js";
import { cortable, normalizar } from "./textos.jsx";

// Letra(s) que representan a la familia: «b», «ch», «ll», «h»…
const LETRAS = { "ge-gi-j": "j", h: "h", "ce-ci-z": "ce" };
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

function Tecla({ f, activa, oidas, onClick }) {
  const hechas = f.silabas.filter((s) => oidas.has(s.s)).length;
  return (
    <button type="button" className="vz34-pr-tecla" style={{ "--p": hechas / f.silabas.length }} aria-current={activa || undefined} onClick={onClick} aria-label={`${f.titulo} · ${f.tituloZh}${f.dificil ? " · difícil 难点" : ""} · ${hechas}/${f.silabas.length}`} title={`${f.titulo} · ${f.tituloZh}`}>
      <b translate="no">{letraDe(f)}</b>
      {f.dificil && (
        <i translate="no" aria-hidden="true">
          难
        </i>
      )}
    </button>
  );
}

export function Tira({ familia, oidas, elegir, alBuscar }) {
  const tira = React.useRef(null);
  // La tecla elegida, siempre a la vista
  React.useLayoutEffect(() => {
    const t = tira.current, b = t?.querySelector("[aria-current]");
    if (b) t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2 });
  }, [familia]);
  return (
    <div className="vz34-pr-tira">
      <button type="button" className="vz34-pr-lupa" onClick={alBuscar} aria-label="Todos los sonidos y buscar · 全部发音与搜索">
        <SearchIcon size={21} aria-hidden="true" />
      </button>
      <div ref={tira} role="group" aria-label="Sonidos · 发音" onKeyDown={conFlechas}>
        {EN_ORDEN.map((f) => (
          <Tecla key={f.id} f={f} activa={f === familia} oidas={oidas} onClick={() => f !== familia && elegir(f, f.silabas[0])} />
        ))}
      </div>
    </div>
  );
}

export function Tablero({ familia, silaba, todas, oidas, elegir, buscador }) {
  const [dificiles, setDificiles] = React.useState(false);
  const [busqueda, setBusqueda] = React.useState("");
  const propio = React.useRef(null), campo = buscador || propio;
  const q = normalizar(busqueda);
  // «ña» solo encuentra ñ; quien no tiene ñ en el teclado y escribe «na» la ve al final
  const sinVirgulilla = (t) => normalizar(t).replace(/ñ/g, "n");
  const orden = ({ silaba: s }) => (s.s.startsWith(q) ? 0 : s.s.includes(q) || normalizar(s.ej).includes(q) ? 1 : !q.includes("ñ") && (sinVirgulilla(s.s).startsWith(q) || sinVirgulilla(s.ej).includes(q)) ? 2 : 9);
  const halladas = q ? todas.filter((x) => orden(x) < 9).sort((a, b) => orden(a) - orden(b)).slice(0, 28) : null;
  return (
    <div className="vz34-pr-tablero">
      <div className="vz34-pr-tablero__cab">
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
        <div className="vz34-pr-teclas" role="group" aria-label="Sonidos · 发音" onKeyDown={conFlechas}>
          {EN_ORDEN.filter((f) => !dificiles || f.dificil).map((f) => (
            <Tecla key={f.id} f={f} activa={f === familia} oidas={oidas} onClick={() => elegir(f, f.silabas[0])} />
          ))}
        </div>
      )}
    </div>
  );
}
