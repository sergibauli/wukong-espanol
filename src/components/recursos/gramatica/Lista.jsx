// Lista de temas: nivel, buscador y filas con la miniatura de su esquema. ↑ ↓ para moverse, Enter para abrir.
import * as React from "react";
import { CheckIcon, SearchIcon, XIcon } from "lucide-react";
import { ESQUEMAS } from "./esquemas.js";
import { Glifo } from "./glifos.jsx";
import { Segmento } from "./piezas.jsx";

const limpio = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function Lista({ grupos, nombres, nivel, setNivel, activo, resueltos, alAbrir, cabecera }) {
  const [busca, setBusca] = React.useState(""), q = limpio(busca.trim()), lista = React.useRef(null);
  const niveles = Object.keys(grupos);
  const vistos = q ? niveles.flatMap((n) => grupos[n]).filter((t) => limpio([t.title, t.titleCn, t.id, t.category || "", ...t.examples.map((x) => x.es)].join(" ")).includes(q)) : grupos[nivel];
  const mover = (ev) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[ev.key];
    if (!d && ev.key !== "Home" && ev.key !== "End") return;
    const filas = [...lista.current.querySelectorAll(".gfila")];
    if (!filas.length || (ev.target.tagName === "INPUT" && ev.key !== "ArrowDown")) return;
    ev.preventDefault();
    const i = filas.indexOf(document.activeElement);
    filas[ev.key === "Home" ? 0 : ev.key === "End" ? filas.length - 1 : i < 0 ? 0 : Math.max(0, Math.min(filas.length - 1, i + d))].focus();
  };
  return (
    <nav className="glista" aria-label="Temas de gramática · 语法主题" data-nivel={nivel} onKeyDown={mover}>
      {cabecera}
      <Segmento etiqueta="Nivel · 级别" className="es-nivel" ops={niveles.map((n) => [n, `${grupos[n].length} 个主题`])} valor={niveles.indexOf(nivel)} alCambiar={(i) => { setNivel(niveles[i]); setBusca(""); }} />
      <label className="gbusca">
        <SearchIcon size={18} aria-hidden="true" />
        <input type="search" value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar tema · 搜索" aria-label="Buscar tema · 搜索主题" />
        {busca && <button type="button" onClick={() => setBusca("")} aria-label="Borrar · 清除"><XIcon size={18} /></button>}
      </label>
      <h2 className="glista__tit">{q ? <>Resultados <span lang="zh">{vistos.length} 个结果</span></> : <>{nombres[nivel].label} <span lang="zh">{nombres[nivel].labelCn}</span></>}</h2>
      <ul ref={lista}>
        {vistos.map((t) => {
          const n = niveles.find((x) => grupos[x].includes(t));
          return (
            <li key={t.id}>
              <button type="button" className="gfila" data-nivel={n} aria-current={activo === t.id ? "true" : undefined} onClick={() => alAbrir(t.id)}>
                <Glifo familia={ESQUEMAS[t.id].familia} />
                <span className="gfila__t"><b lang="es">{t.title}</b><span lang="zh">{t.titleCn}</span></span>
                {resueltos.has(t.id) ? <CheckIcon size={19} className="gfila__ok" aria-label="Resuelto · 已完成" /> : q ? <small>{n}</small> : null}
              </button>
            </li>
          );
        })}
      </ul>
      {!vistos.length && <div className="gnada"><p>Ningún tema con «{busca}» <span lang="zh">没有找到相关主题</span></p><button type="button" className="gbtn" onClick={() => setBusca("")}>Ver todos <span lang="zh">查看全部</span></button></div>}
    </nav>
  );
}
