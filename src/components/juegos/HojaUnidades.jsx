// v34 · Hoja para cambiar de unidad (antesala y partida): hoja inferior que se arrastra en el teléfono,
// panel lateral en tableta y PC. Nivel → lista, búsqueda en todos los niveles y flechas arriba/abajo.
import * as React from "react";
import { CheckIcon, SearchIcon, ShuffleIcon, XIcon } from "lucide-react";
import CATALOGO from "../../data/modulos/catalog.json";
import { HojaInferior } from "../app/HojaInferior.jsx";
import { cargarUnidadJuego } from "../../lib/unidadJuego.js";
import "../../styles/v34-juegos-palabras-hoja.css";
import "../../styles/v41-juegos-varias-unidades.css";

const NIVELES = [["A1", "入门"], ["A2", "初级"], ["B1", "中级"], ["B2", "中高级"]];
const sinAcentos = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * <HojaUnidades abierta onCerrar={…} actual={3} onElegir={(n) => …} onTodas={…} progreso={{ 3: 40 }} bloqueadas={Map} />
 * - `onTodas` (opcional): primera fila «Mezclar todas las unidades» · `progreso` (opcional): % por unidad
 * - `varias` (opcional): { max, elegidas } → se marcan varias unidades y se confirma con un botón: `onVarias(lista)`, ordenada
 */
export function HojaUnidades({ abierta, onCerrar, actual = null, onElegir, onTodas, progreso = {}, bloqueadas = null, varias: pedidas = null, onVarias }) {
  const nivelActual = CATALOGO.find((u) => u.numero === actual)?.nivel || "A1";
  const [nivel, setNivel] = React.useState(nivelActual);
  const [busqueda, setBusqueda] = React.useState("");
  const listaRef = React.useRef(null);
  // Mientras la hoja se cierra, `pedidas` ya no llega: se conserva para que no cambie a la vista
  const guardadas = React.useRef(null);
  if (abierta) guardadas.current = pedidas;
  const varias = guardadas.current;
  const [marcadas, setMarcadas] = React.useState([]);
  React.useEffect(() => {
    if (abierta && pedidas) setMarcadas(pedidas.elegidas);
  }, [abierta]); // eslint-disable-line react-hooks/exhaustive-deps
  const llena = !!varias && marcadas.length >= varias.max;
  const marcar = (n) => setMarcadas((l) => (l.includes(n) ? l.filter((x) => x !== n) : l.length < varias.max ? [...l, n].sort((a, b) => a - b) : l));
  React.useEffect(() => {
    if (!abierta) return;
    setNivel(nivelActual);
    setBusqueda("");
  }, [abierta, nivelActual]);
  // Al cerrar, el foco vuelve al botón que la abrió
  React.useLayoutEffect(() => {
    if (!abierta) return undefined;
    const antes = document.activeElement;
    return () => setTimeout(() => antes?.isConnected && antes.focus?.({ preventScroll: true }), 0);
  }, [abierta]);
  // Se abre con la unidad actual a la vista y, con teclado, con el foco en ella
  React.useEffect(() => {
    if (!abierta) return undefined;
    const t = setTimeout(() => {
      const fila = listaRef.current?.querySelector("[aria-current], [aria-checked=true]") || listaRef.current?.querySelector("button");
      fila?.scrollIntoView({ block: "center" });
      if (!window.matchMedia("(pointer: coarse)").matches) fila?.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(t);
  }, [abierta]);

  const texto = sinAcentos(busqueda.trim());
  const unidades = texto ? CATALOGO.filter((u) => sinAcentos(`${u.numero} ${u.titulo} ${u.tituloChino}`).includes(texto)) : CATALOGO.filter((u) => u.nivel === nivel);

  const teclas = (e) => {
    const cuerpo = e.currentTarget;
    if (e.key === "Tab") {
      // el foco no sale de la hoja
      const f = [...cuerpo.querySelectorAll("button:not(:disabled), input")];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) {
        e.preventDefault();
        f[e.shiftKey ? f.length - 1 : 0]?.focus();
      }
      return;
    }
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    const filas = [...(listaRef.current?.querySelectorAll("button:not(:disabled)") || [])];
    const i = filas.indexOf(document.activeElement);
    e.preventDefault();
    filas[Math.max(0, Math.min(filas.length - 1, i + d))]?.focus();
  };

  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} className="jp34-hoja gm-no-adapt" etiqueta={varias ? "Elegir varias unidades · 选择多个单元" : "Elegir unidad · 选择单元"}>
      <div className="jp34-hoja__todo" onKeyDown={teclas}>
        <div className="jp34-hoja__fijo">
          <div className="jp34-hoja__cab">
            <h2>{varias ? "Elige varias" : "Elige la unidad"} <span>{varias ? "选择多个单元" : "选择单元"}</span></h2>
            <button type="button" className="jp34-hoja__cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭"><XIcon size={22} aria-hidden="true" /></button>
          </div>
          <label className="jp34-buscar">
            <SearchIcon size={18} aria-hidden="true" />
            <input type="text" inputMode="search" enterKeyHint="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Tema o número · 主题或编号" aria-label="Buscar unidad · 搜索单元" />
            {busqueda && <button type="button" onClick={() => setBusqueda("")} aria-label="Borrar la búsqueda · 清除"><XIcon size={18} aria-hidden="true" /></button>}
          </label>
          <div className="jp34-niveles" role="group" aria-label="Nivel · 级别">
            {NIVELES.map(([lv, zh]) => (
              <button key={lv} type="button" aria-pressed={!texto && lv === nivel} data-nivel={lv} onClick={() => { setNivel(lv); setBusqueda(""); listaRef.current?.scrollIntoView({ block: "nearest" }); }}>
                <b>{lv}</b> <span>{zh}</span>
              </button>
            ))}
          </div>
        </div>
        <ul className="jp34-lista" ref={listaRef}>
          {onTodas && !texto && (
            <li>
              <button type="button" className="jp34-fila jp34-fila--todas" onClick={onTodas}>
                <span className="jp34-fila__sello" aria-hidden="true"><ShuffleIcon size={20} /></span>
                <span className="jp34-fila__txt"><b>Mezclar todas las unidades</b><i>混合全部单元</i></span>
              </button>
            </li>
          )}
          {unidades.map((u) => {
            const pega = bloqueadas?.get(u.numero);
            const pct = progreso[u.numero] || 0;
            const puesta = varias ? marcadas.includes(u.numero) : u.numero === actual;
            return (
              <li key={u.numero}>
                <button type="button" className="jp34-fila" data-nivel={u.nivel} disabled={!!pega || (llena && !puesta)} {...(varias ? { role: "checkbox", "aria-checked": puesta } : { "aria-current": puesta || undefined })} onPointerDown={() => cargarUnidadJuego(u.numero)} onClick={() => (varias ? marcar(u.numero) : onElegir(u.numero))}>
                  <span className="jp34-fila__sello" translate="no" style={{ "--pct": pct }}>{u.numero}</span>
                  <span className="jp34-fila__txt">
                    <b>{u.titulo}</b>
                    <i translate="no">{u.tituloChino}</i>
                    {pega && <em>{pega.es} · <span translate="no">{pega.zh}</span></em>}
                  </span>
                  {varias ? <span className="jp34-fila__casilla" aria-hidden="true">{puesta && <CheckIcon size={18} strokeWidth={3} />}</span> : puesta ? <CheckIcon size={22} className="jp34-fila__si" aria-hidden="true" /> : pct > 0 ? <small>{pct} %</small> : null}
                </button>
              </li>
            );
          })}
        </ul>
        {unidades.length === 0 && <p className="jp34-vacio">No hay unidades con «{busqueda}» · 没有找到相关单元</p>}
        {varias && (
          <div className="jp34-hoja__pie">
            <p role="status">
              {marcadas.length ? marcadas.map((n) => `U${n}`).join(" · ") : "Toca las unidades que quieras · 点选单元"}
              {llena && <span>Máximo {varias.max} · 最多{varias.max}个</span>}
            </p>
            <div>
              <button type="button" className="jp34-hoja__quitar" disabled={!marcadas.length} onClick={() => setMarcadas([])}>Quitar todas <i>清空</i></button>
              <button type="button" className="jp34-hoja__listo" disabled={!marcadas.length} onClick={() => onVarias(marcadas)}>Listo ({marcadas.length}) <i>好了</i></button>
            </div>
          </div>
        )}
      </div>
    </HojaInferior>
  );
}
