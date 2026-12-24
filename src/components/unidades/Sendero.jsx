// v34 · Los medallones: todas las unidades del nivel a la vista, en filas al pie del muro. El oro dice cómo va cada una.
import * as React from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { quieto } from "./Puerta.jsx";
import { Miniatura } from "./Miniatura.jsx";
import { partes } from "./partes.js";

/** Cuántas por fila: las que caben, repartidas para que no quede una fila coja */
const columnas = (W, n) => {
  if (W < 560) return 4;
  const filas = Math.ceil(n / Math.max(6, Math.floor(W / 84)));
  return Math.ceil(n / Math.max(2, filas));
};

// Las palabras muy largas llevan un guion escondido: solo se parten (y con guion) si no caben en su medallón
const partible = (t) => t.replace("Pluscuamperfecto", "Pluscuam\u00ADperfecto").replace(/[A-Za-zÁ-ú]{14,}/g, (w) => w.replace(/^(.{4,8}[aeiouáéíóú])(?=[^aeiouáéíóúlr\u00AD][aeiouáéíóú])/, "$1\u00AD"));

export function Sendero({ L, progresos, luzDe, pctDe, elegida, toca, late, refLista, onElegir, onAbrir }) {
  const [W, setW] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = refLista.current, mira = () => setW(el.clientWidth);
    mira();
    const ro = new ResizeObserver(mira);
    ro.observe(el);
    return () => ro.disconnect();
  }, [refLista]);
  const salto = L.todas.findIndex((m, j) => j > 0 && m.numero !== L.todas[j - 1].numero + 1);
  const sitios = salto < 0 ? L.todas : [...L.todas.slice(0, salto), "cartel", ...L.todas.slice(salto)];
  const cols = columnas(W, sitios.length), chico = W < 560;
  const filas = [];
  for (let i = 0; i < sitios.length; i += cols) filas.push(sitios.slice(i, i + cols));
  // el cartel de la ampliación, siempre delante de sus unidades
  filas.forEach((f, i) => f.length > 1 && f.at(-1) === "cartel" && filas[i + 1]?.length < cols && filas[i + 1].unshift(f.pop()));
  const lado = chico ? Math.min(82, W / 4 - 14) : Math.min(W >= 1300 ? 84 : 72, (W - 20) / cols - 18);

  const alTeclear = (ev) => {
    const huecos = [...refLista.current.querySelectorAll(".un34p-unidad")];
    const i = huecos.indexOf(document.activeElement);
    if (i < 0) return;
    if (ev.key === "Enter") {
      ev.preventDefault();
      return onAbrir(Number(huecos[i].dataset.numero));
    }
    const vecina = (d) => {
      const a = huecos[i].getBoundingClientRect(), paso = a.height * 0.55;
      return huecos
        .map((h, j) => ({ j, r: h.getBoundingClientRect() }))
        .filter(({ r }) => (r.top - a.top) * d > paso)
        .sort((p, q) => Math.round((Math.abs(p.r.top - a.top) - Math.abs(q.r.top - a.top)) / paso) || Math.abs(p.r.left - a.left) - Math.abs(q.r.left - a.left))[0]?.j;
    };
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: ev.key === "ArrowDown" ? vecina(1) : 0, ArrowUp: ev.key === "ArrowUp" ? vecina(-1) : 0, Home: 0, End: huecos.length - 1 }[ev.key];
    if (j == null) return;
    ev.preventDefault();
    if (!huecos[j]) return;
    huecos[j].focus({ preventScroll: true });
    huecos[j].scrollIntoView({ block: "nearest" });
    onElegir(Number(huecos[j].dataset.numero));
  };

  return (
    <div className="un34p-sendero" ref={refLista} onKeyDown={alTeclear} role="group" aria-label={`Unidades de ${L.lv} · ${L.lv} 单元`} style={{ "--cols": cols, "--lado": `${lado}px`, "--letra": `${chico ? 13.5 : W / cols > 96 ? 15 : 14}px` }}>
      {W > 0 &&
        filas.map((fila, f) => (
          <div className="un34p-fila" key={`${L.lv}${f}`}>
            {fila.map((u, i) => {
              if (u === "cartel")
                return (
                  <h3 key="cartel" className="un34p-cartel">
                    <b>
                      Ampliación <span lang="zh">拓展</span>
                    </b>
                  </h3>
                );
              const p = progresos.get(u.numero), { titulo, zh } = partes(u), pct = pctDe(u.numero), es = elegida === u.numero;
              const dice = p.completa ? "hecha · 已完成" : p.pct > 0 ? `en curso, ${p.completadas} de ${p.total} clases · 学习中` : "pendiente · 未开始";
              const clase = ["un34p-unidad", pct >= 100 ? "is-hecha" : pct > 0 ? "is-curso" : "", toca === u.numero && "is-toca", late === u.numero && "late"].filter(Boolean).join(" ");
              return (
                <button
                  key={u.numero}
                  type="button"
                  data-numero={u.numero}
                  className={clase}
                  tabIndex={es ? 0 : -1}
                  aria-current={es ? "true" : undefined}
                  aria-label={`Unidad ${u.numero}: ${titulo} · ${zh}. ${dice}${toca === u.numero ? ". Sigue aquí · 从这里继续" : ""}`}
                  onClick={() => (onElegir(u.numero), window.scrollTo({ top: 0, behavior: quieto() ? "auto" : "smooth" }))}
                  onDoubleClick={() => onAbrir(u.numero)}
                >
                  <span className="un34p-unidad__mundo">
                    <Miniatura unidad={u.numero} nivel={L.lv} luz={luzDe(u.numero)} diferida={f > 1} />
                    {pct >= 100 ? (
                      <i className="un34p-marca">
                        <CheckIcon size={17} strokeWidth={4} />
                      </i>
                    ) : (
                      pct > 0 && <i className="un34p-marca es-curso">{pct} %</i>
                    )}
                    {toca === u.numero && (
                      <i className="un34p-toca">
                        {pct > 0 ? "Sigue" : "Empieza"} <ChevronDownIcon size={16} strokeWidth={3.4} />
                      </i>
                    )}
                  </span>
                  <span className="un34p-unidad__txt">
                    <b lang="es">
                      <i translate="no">{u.numero}</i> {partible(titulo)}
                    </b>
                    <span lang="zh">{zh}</span>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
    </div>
  );
}
