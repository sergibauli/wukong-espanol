// Hoja (móvil) o panel lateral (desde 768 px) para elegir las unidades de las que sale el examen.
import * as React from "react";
import { createPortal } from "react-dom";
import { CheckIcon, SearchIcon, XIcon } from "lucide-react";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { COLOR_NIVEL } from "./TuboPalillos.jsx";

const llano = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const corto = (s) => s.split(" - ")[0];

export function ElegirUnidades({ abierta, onCerrar, catalogo, niveles, elegidas, onCambio }) {
  const [visible, setVisible] = React.useState(false);
  const [busca, setBusca] = React.useState("");
  const [nivel, setNivel] = React.useState("");
  const panel = React.useRef(null);
  const cuerpo = React.useRef(null);
  const arrastre = React.useRef(null);
  useCapaAtras(abierta, onCerrar);

  React.useEffect(() => {
    if (abierta) { setVisible(true); setBusca(""); return undefined; }
    const t = setTimeout(() => setVisible(false), 260); // deja salir a la hoja
    return () => clearTimeout(t);
  }, [abierta]);

  React.useEffect(() => {
    if (!abierta || !visible) return undefined;
    const antes = document.activeElement, raiz = document.documentElement, scroll = raiz.style.overflow;
    raiz.style.overflow = "hidden";
    panel.current?.focus({ preventScroll: true });
    const teclado = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); onCerrar(); return; }
      if (e.key !== "Tab") return;
      const f = [...panel.current.querySelectorAll("button, input")].filter((x) => !x.disabled), a = document.activeElement;
      if (e.shiftKey ? a === f[0] || a === panel.current : a === f[f.length - 1]) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    };
    document.addEventListener("keydown", teclado, true);
    return () => {
      document.removeEventListener("keydown", teclado, true);
      raiz.style.overflow = scroll;
      antes?.focus?.({ preventScroll: true });
    };
  }, [abierta, visible, onCerrar]);

  if (!visible) return null;

  const q = llano(busca.trim());
  const casa = (m) => !q || String(m.numero) === q || llano(m.titulo).includes(q) || m.tituloChino.includes(busca.trim());
  const grupos = niveles.filter((n) => !nivel || n === nivel).map((n) => [n, catalogo.filter((m) => m.nivel === n && casa(m))]).filter(([, l]) => l.length);
  const marcadas = new Set(elegidas);
  const poner = (numeros, si) => {
    const s = new Set(elegidas);
    for (const n of numeros) si ? s.add(n) : s.delete(n);
    onCambio([...s].sort((a, b) => a - b));
  };

  // el asa y la cabecera se pueden arrastrar hacia abajo para cerrar (solo como hoja)
  const bajar = (e) => { if (window.innerWidth < 768 && !e.target.closest("button, input")) { arrastre.current = { y: e.clientY, d: 0 }; e.currentTarget.setPointerCapture(e.pointerId); } };
  const mover = (e) => {
    const a = arrastre.current;
    if (!a) return;
    a.d = Math.max(0, e.clientY - a.y);
    panel.current.style.transition = "none";
    panel.current.style.transform = `translateY(${a.d}px)`;
  };
  const soltar = () => {
    const a = arrastre.current;
    arrastre.current = null;
    if (!a) return;
    panel.current.style.transition = panel.current.style.transform = "";
    if (a.d > 110) onCerrar();
  };

  return createPortal(
    <div className={`de34-capa ${abierta ? "" : "sale"}`}>
      <div className="de34-capa__velo" onClick={onCerrar} aria-hidden="true" />
      <div className="de34-hoja" role="dialog" aria-modal="true" aria-labelledby="de34-hoja-t" ref={panel} tabIndex={-1}>
        <header className="de34-hoja__cab" onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
          <span className="de34-hoja__asa" aria-hidden="true" />
          <h2 id="de34-hoja-t">Unidades <span lang="zh">单元</span></h2>
          <span className="de34-hoja__n" aria-live="polite">{elegidas.length} de {catalogo.length}</span>
          <button type="button" className="de34-icono" onClick={onCerrar} aria-label="Cerrar · 关闭"><XIcon size={20} /></button>
        </header>
        <div className="de34g-busca">
          <SearchIcon size={18} aria-hidden="true" />
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Tema o número · 搜索主题" aria-label="Buscar unidades · 搜索单元" />
        </div>
        <div className="de34-filtro" role="group" aria-label="Ver nivel · 按级别查看">
          {["", ...niveles].map((n) => (
            <button key={n} type="button" aria-pressed={nivel === n} onClick={() => { setNivel(n); cuerpo.current?.scrollTo(0, 0); }}>
              {n || <>Todos <span lang="zh">全部</span></>}
            </button>
          ))}
        </div>
        <div className="de34-hoja__lista" ref={cuerpo}>
          {grupos.map(([n, lista]) => {
            const si = lista.filter((m) => marcadas.has(m.numero)).length;
            return (
              <section key={n} style={{ "--nivel": COLOR_NIVEL[n] }} aria-label={`${n}: ${si} de ${lista.length}`}>
                <div className="de34-grupo">
                  <b>{n}</b>
                  <span>{si} de {lista.length}</span>
                  <button type="button" disabled={si === lista.length} onClick={() => poner(lista.map((m) => m.numero), true)}>Todas <span lang="zh">全选</span></button>
                  <button type="button" disabled={!si} onClick={() => poner(lista.map((m) => m.numero), false)}>Ninguna <span lang="zh">清空</span></button>
                </div>
                {lista.map((m) => {
                  const on = marcadas.has(m.numero);
                  return (
                    <button key={m.numero} type="button" role="checkbox" aria-checked={on} className="de34-unidad" onClick={() => poner([m.numero], !on)}>
                      <span className="de34-unidad__n">{m.numero}</span>
                      <span className="de34-unidad__t"><b>{corto(m.titulo)}</b><span lang="zh">{corto(m.tituloChino)}</span></span>
                      <span className="de34-unidad__c" aria-hidden="true">{on && <CheckIcon size={16} strokeWidth={3} />}</span>
                    </button>
                  );
                })}
              </section>
            );
          })}
          {!grupos.length && <p className="de34-nada">Ninguna unidad con «{busca}». <span lang="zh">没有找到相关单元</span></p>}
        </div>
        <footer className="de34-hoja__pie">
          <button type="button" className="de34-lleno" onClick={onCerrar}>Listo <span lang="zh">完成</span></button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
