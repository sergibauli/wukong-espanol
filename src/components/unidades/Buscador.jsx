import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { Miniatura } from "./Miniatura.jsx";
import { partes } from "./partes.js";

/** Buscar una unidad por su nombre (español o chino) o su número. Flechas, Intro y Escape. */
export function Buscador({ resumen, luzDe, norm, onElegir, texto, onTexto, campo }) {
  const q = norm(texto.trim());
  const hallados = q ? resumen.flatMap((L) => L.todas.filter((m) => norm(m.titulo + m.tituloChino).includes(q) || String(m.numero) === q).map((m) => ({ m, lv: L.lv }))) : [];
  hallados.sort((a, b) => (String(b.m.numero) === q) - (String(a.m.numero) === q));
  const caja = React.useRef(null);
  const teclas = (e) => {
    const filas = [campo.current, ...caja.current.querySelectorAll(".un34p-hallado")];
    const i = filas.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      filas[Math.max(0, Math.min(filas.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
    } else if (e.key === "Enter" && i === 0 && hallados[0]) onElegir(hallados[0].m.numero);
    else if (e.key === "Escape" && texto) {
      e.stopPropagation();
      onTexto("");
      campo.current?.focus();
    }
  };
  return (
    <div className="un34p-buscador" ref={caja} onKeyDown={teclas}>
      <label className="un34p-campo">
        <SearchIcon size={20} aria-hidden="true" />
        <input ref={campo} type="text" enterKeyHint="search" value={texto} onChange={(e) => onTexto(e.target.value)} placeholder="Buscar · 搜索" aria-label="Buscar unidad · 搜索单元" />
        {texto ? (
          <button type="button" onClick={() => (onTexto(""), campo.current?.focus())} aria-label="Borrar · 清除">
            <XIcon size={18} />
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </label>
      {q && (
        <div className="un34p-hallados">
          {hallados.map(({ m, lv }) => (
            <button key={m.numero} type="button" className="un34p-hallado" onClick={() => onElegir(m.numero)}>
              <Miniatura unidad={m.numero} nivel={lv} luz={luzDe(m.numero)} lado={54} />
              <span>
                <b>{partes(m).titulo}</b>
                <small lang="zh">{partes(m).zh}</small>
              </span>
              <em translate="no">
                {lv}, {m.numero}
              </em>
            </button>
          ))}
          {!hallados.length && (
            <p className="un34p-vacio" role="status">
              Ninguna unidad se llama «{texto}». Prueba con otra palabra o con el número de la unidad.
              <br />
              <span lang="zh">没有找到相关单元，请换个词或输入单元编号。</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
