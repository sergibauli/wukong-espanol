// Estantería de simulacros: baldas de diez rollos que se deslizan, segmentos para saltar de balda y buscador por tema.
import * as React from "react";
import { CheckIcon, SearchIcon, XIcon } from "lucide-react";

const llano = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const suave = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

const LEIDO = { medias: ", a medias · 进行中", hecha: ", terminado · 已完成" };

function Lomo({ examen, activo, onElegir, estado }) {
  return (
    <button type="button" className={`de34-lomo ${activo ? "on" : ""}`} aria-pressed={activo} data-id={examen.id} onClick={() => onElegir(examen.id)}>
      <span className="de34-lomo__n">{String(examen.numero).padStart(2, "0")}</span>
      <span className="de34-lomo__t">
        <b>{examen.titulo}</b>
        {examen.zh && <span lang="zh">{examen.zh}</span>}
      </span>
      {LEIDO[estado] && (
        <span className="pr36-lacre" data-estado={estado}>
          {estado === "hecha" && <CheckIcon size={15} strokeWidth={3.4} aria-hidden="true" />}
          <span className="sr-only">{LEIDO[estado]}</span>
        </span>
      )}
    </button>
  );
}

/** baldas: [{ clave, es, zh?, examenes: [{ id, numero, titulo, zh }] }] · elegido: id · onElegir(id) · estados: { id: "nada" | "medias" | "hecha" } · children: encima de la estantería */
export function EstanteRollos({ baldas, elegido, onElegir, estados = {}, children }) {
  const [busca, setBusca] = React.useState("");
  const pista = React.useRef(null);
  const indiceDe = (id) => Math.max(0, baldas.findIndex((b) => b.examenes.some((e) => e.id === id)));
  const [balda, setBalda] = React.useState(() => indiceDe(elegido));
  const q = llano(busca.trim());
  const hallados = q ? baldas.flatMap((b) => b.examenes).filter((e) => llano(e.titulo).includes(q) || e.zh.includes(busca.trim()) || String(e.numero) === q) : null;

  const irA = React.useCallback((i, comportamiento = suave()) => {
    const p = pista.current;
    if (p) p.scrollTo({ left: i * p.clientWidth, behavior: comportamiento });
  }, []);
  // al elegir (también arrastrando el rollo) la balda acompaña; la primera vez, sin animación
  const primera = React.useRef(true);
  React.useLayoutEffect(() => {
    const i = indiceDe(elegido);
    setBalda(i);
    irA(i, primera.current ? "auto" : suave());
    primera.current = false;
  }, [elegido, hallados === null]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    const ro = new ResizeObserver(() => { const p = pista.current; if (p) irA(+p.dataset.balda || 0, "auto"); });
    if (pista.current) ro.observe(pista.current);
    return () => ro.disconnect();
  }, [irA, hallados === null]); // eslint-disable-line react-hooks/exhaustive-deps

  // el segmento activo, siempre entero a la vista
  const segmentos = React.useRef(null);
  React.useLayoutEffect(() => {
    const c = segmentos.current, b = c?.children[balda];
    if (b) c.scrollLeft = b.offsetLeft - c.offsetLeft - (c.clientWidth - b.offsetWidth) / 2;
  }, [balda, hallados === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const parada = React.useRef(0);
  const alDeslizar = () => {
    clearTimeout(parada.current);
    parada.current = setTimeout(() => { const p = pista.current; if (p) setBalda(Math.round(p.scrollLeft / p.clientWidth)); }, 90);
  };
  React.useEffect(() => () => clearTimeout(parada.current), []);
  // flechas dentro de la estantería: de un rollo a otro
  const teclas = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d || !e.target.matches(".de34-lomo")) return;
    const todos = [...e.currentTarget.querySelectorAll(".de34-lomo")], sig = todos[todos.indexOf(e.target) + d];
    if (!sig) return;
    e.preventDefault();
    sig.focus({ preventScroll: true });
    onElegir(+sig.dataset.id);
  };

  return (
    <section className="de34-estante" aria-label="Simulacros · 模拟题">
      <label className="de34-busca">
        <SearchIcon size={18} aria-hidden="true" />
        <input value={busca} onChange={(e) => setBusca(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setBusca("")} aria-label="Buscar simulacro por tema · 按主题搜索" enterKeyHint="search" autoComplete="off" />
        {!busca && (
          <span className="de34-busca__guia" aria-hidden="true">
            Buscar tema <span lang="zh">搜索主题</span>
          </span>
        )}
        {busca && (
          <button type="button" onClick={() => setBusca("")} aria-label="Borrar búsqueda · 清除">
            <XIcon size={18} aria-hidden="true" />
          </button>
        )}
      </label>
      {!hallados && children}
      {hallados ? (
        <div className="de34-hallados" onKeyDown={teclas}>
          <p role="status">
            {hallados.length ? `${hallados.length} ${hallados.length === 1 ? "simulacro" : "simulacros"}` : "Ningún simulacro trata ese tema"} <span lang="zh">{hallados.length ? `找到${hallados.length}套` : "没有相关试卷"}</span>
          </p>
          <div className="de34-balda">
            {hallados.map((e) => <Lomo key={e.id} examen={e} activo={e.id === elegido} onElegir={onElegir} estado={estados[e.id]} />)}
          </div>
        </div>
      ) : (
        <>
          <div className="de34-segmentos" ref={segmentos} role="group" aria-label="Baldas · 书架层">
            {baldas.map((b, i) => (
              <button key={b.clave} type="button" className={i === balda ? "on" : ""} aria-pressed={i === balda} onClick={() => { setBalda(i); irA(i); }}>
                {b.es}
                {b.zh && <span lang="zh">{b.zh}</span>}
              </button>
            ))}
          </div>
          <div className="de34-pista" ref={pista} data-balda={balda} onScroll={alDeslizar} onKeyDown={teclas}>
            {baldas.map((b, i) => (
              <div key={b.clave} className="de34-balda" inert={i !== balda}>
                {b.examenes.map((e) => <Lomo key={e.id} examen={e} activo={e.id === elegido} onElegir={onElegir} estado={estados[e.id]} />)}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
