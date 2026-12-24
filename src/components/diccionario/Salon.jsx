import * as React from "react";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, HeartIcon, LayoutGridIcon } from "lucide-react";
import { temaZh } from "../../lib/temasDiccionario.js";
import { NIVELES } from "./datos.js";
import { sinMovimiento } from "../herramientas/comun.jsx";
import { grandeDe, fotoDe } from "./Pieza.jsx";
import { soloArticulo } from "./Ficha.jsx";

const Zh = ({ children, ...r }) => <span lang="zh-CN" {...r}>{children}</span>;
const APODO = { A1: ["El bosque de bambú", "竹林晨光"], A2: ["El lago de los farolillos", "灯湖月夜"], B1: ["Las montañas nevadas", "雪山孤舟"], B2: ["El palacio dorado", "金殿夕照"] };
const vuelta = (n, m) => ((n % m) + m) % m;
const sitios = new Map(); // en qué tema se quedó cada nivel

/** Entrada: los tesoros de los temas giran en corro ante la puerta de luna. Se arrastra, se toca o se usan las flechas. */
export function Salon({ k, temas, dia, articulo, guardadas, onNivel, onTema, onDia, onVista }) {
  const total = temas.length, corro = React.useRef(null), giro = React.useRef({ pos: sitios.get(k) || 0, meta: sitios.get(k) || 0, marco: 0 });
  const [frente, setFrente] = React.useState(() => vuelta(sitios.get(k) || 0, total || 1));

  const coloca = React.useCallback(() => {
    const g = giro.current, caja = corro.current;
    if (!caja || !total) return;
    const W = caja.clientWidth, H = caja.clientHeight, movil = W < 600, Rx = movil ? W * 0.62 : W < H * 1.5 ? W * 0.6 : Math.min(W * 0.42, H * 1.05); // en vertical, los vecinos asoman por los lados y no detrás del central
    [...caja.children].forEach((n, i) => {
      let d = vuelta(i - g.pos, total);
      if (d > total / 2) d -= total;
      const a = d * (movil ? 0.72 : 0.5), lejos = Math.abs(a), visto = lejos < (movil ? 1.6 : 1.75);
      n.style.visibility = visto ? "visible" : "hidden";
      if (!visto) return;
      const prof = (1 + Math.cos(a)) / 2, frontal = Math.max(0, 1 - Math.abs(d)), e = 0.2 + 0.36 * prof ** 1.6 + 0.44 * frontal ** 1.4;
      n.style.transform = `translate(-50%, 0) translate3d(${Math.sin(a) * Rx}px, ${-H * (0.02 + 0.2 * (1 - prof)) - H * 0.05 * (1 - frontal)}px, 0) scale(${e}) rotateY(${Math.max(-30, Math.min(30, d * -16))}deg)`;
      n.style.zIndex = Math.round(prof * 100 + frontal * 20);
      n.style.opacity = Math.min(1, (1.75 - lejos) * 2.2);
      n.style.setProperty("--f", frontal.toFixed(3));
    });
  }, [total]);

  const mueve = React.useCallback(() => {
    const g = giro.current;
    cancelAnimationFrame(g.marco);
    let antes = performance.now();
    const paso = () => {
      const ya = performance.now(), dt = Math.min(200, Math.max(16, ya - antes)), d = g.meta - g.pos;
      antes = ya;
      g.pos = sinMovimiento() || Math.abs(d) < 0.002 ? g.meta : g.pos + d * (1 - Math.exp(-dt / 90)); // según el tiempo: en un aparato lento tarda lo mismo
      coloca();
      if (g.pos !== g.meta) g.marco = requestAnimationFrame(paso);
    };
    paso();
  }, [coloca]);
  const ir = React.useCallback((meta) => {
    giro.current.meta = meta;
    if (Number.isInteger(meta)) (sitios.set(k, meta), setFrente(vuelta(meta, total || 1)));
    mueve();
  }, [mueve, k, total]);

  // Cada nivel trae sus tesoros y recuerda en cuál se quedó
  React.useLayoutEffect(() => {
    const g = giro.current, n = sitios.get(k) || 0;
    g.pos = sinMovimiento() ? n : n - 1.6;
    ir(n);
    const ro = new ResizeObserver(coloca);
    ro.observe(corro.current);
    return () => (ro.disconnect(), cancelAnimationFrame(g.marco));
  }, [k, ir, coloca]);

  React.useEffect(() => {
    const f = (ev) => {
      if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.target.closest?.("input, select") && ev.target.value)) return;
      if (ev.key === "ArrowRight") (ev.preventDefault(), ir(Math.round(giro.current.meta) + 1));
      else if (ev.key === "ArrowLeft") (ev.preventDefault(), ir(Math.round(giro.current.meta) - 1));
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [ir]);

  const dedo = React.useRef({});
  const rueda = React.useRef(0);
  const actual = temas[frente];
  const toca = (i) => {
    if (dedo.current.movido) return;
    if (i === frente) return onTema(temas[i].tema);
    let d = vuelta(i - giro.current.meta, total);
    if (d > total / 2) d -= total;
    ir(Math.round(giro.current.meta + d));
  };
  return (
    <main className="bt34-salon" data-k={k}>
      <div
        className="bt34-corro-zona"
        onPointerDown={(ev) => {
          if (ev.target.closest(".bt34-flecha, .bt34-placa-tema")) return;
          dedo.current = { x: ev.clientX, de: giro.current.pos, ult: ev.clientX, v: 0, movido: false };
        }}
        onPointerMove={(ev) => {
          const d = dedo.current;
          if (d.x == null) return;
          const dx = ev.clientX - d.x;
          if (Math.abs(dx) > 7 && !d.movido) (d.movido = true, ev.currentTarget.setPointerCapture?.(ev.pointerId));
          if (!d.movido) return;
          d.v = ev.clientX - d.ult;
          d.ult = ev.clientX;
          giro.current.meta = d.de - dx / Math.min(260, ev.currentTarget.clientWidth * 0.42);
          mueve();
        }}
        onPointerUp={() => {
          const d = dedo.current;
          d.x = null;
          if (d.movido) (ir(Math.round(giro.current.meta - d.v * 0.03)), setTimeout(() => (d.movido = false), 0));
        }}
        onPointerCancel={() => ((dedo.current.x = null), ir(Math.round(giro.current.meta)))}
        onWheel={(ev) => {
          const v = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
          if (Math.abs(v) < 8 || ev.timeStamp - rueda.current < 170) return;
          rueda.current = ev.timeStamp;
          ir(Math.round(giro.current.meta) + Math.sign(v));
        }}
      >
        <i className="bt34-portal" aria-hidden="true"><i /><b /></i>
        <i className="bt34-foco" aria-hidden="true" />
        <i className="bt34-ondas" aria-hidden="true"><i /><i /><i /></i>
        <i className="bt34-peana is-reflejo" aria-hidden="true" />
        <i className="bt34-peana" aria-hidden="true" />
        <div ref={corro} className="bt34-corro" key={k}>
          {temas.map((t, i) => {
            let d = Math.abs(i - frente);
            d = Math.min(d, total - d);
            return (
              <button key={t.tema} type="button" className="bt34-joya" tabIndex={-1} aria-hidden="true" data-frente={i === frente || undefined} style={{ "--i": Math.min(d, 4) }} onClick={() => toca(i)}>
                <span className="bt34-joya__luz" />
                {d < 5 && <img src={d < 2 ? grandeDe(t.tema) : fotoDe(t.tema)} alt="" draggable="false" onError={(ev) => (ev.currentTarget.style.visibility = "hidden")} />}
                {d < 5 && <img className="is-reflejo" src={fotoDe(t.tema)} alt="" draggable="false" onError={(ev) => (ev.currentTarget.style.visibility = "hidden")} />}
              </button>
            );
          })}
        </div>
        {actual && (
          <div className="bt34-placa-tema" aria-live="polite">
            <button type="button" className="bt34-flecha" onClick={() => ir(Math.round(giro.current.meta) - 1)} aria-label="Tema anterior · 上一个主题"><ChevronLeftIcon size={30} aria-hidden="true" /></button>
            <button type="button" className="bt34-abre-tema" key={actual.tema} onClick={() => onTema(actual.tema)}>
              <Zh>{temaZh(actual.tema)}</Zh>
              <strong>{actual.tema}</strong>
              <em>{actual.n} palabras <Zh>个单词</Zh> <ArrowRightIcon size={18} aria-hidden="true" /></em>
            </button>
            <button type="button" className="bt34-flecha" onClick={() => ir(Math.round(giro.current.meta) + 1)} aria-label="Tema siguiente · 下一个主题"><ChevronRightIcon size={30} aria-hidden="true" /></button>
          </div>
        )}
      </div>
      <div className="bt34-pie">
        {dia && (
          <button type="button" className="bt34-del-dia" onClick={(ev) => onDia(dia, ev.currentTarget)}>
            <img src={fotoDe(dia.usos[0].tema, dia.es)} alt="" aria-hidden="true" onError={(ev) => (ev.currentTarget.style.visibility = "hidden")} />
            <span><small>Palabra del día <Zh>每日一词</Zh></small><b>{articulo && <i>{soloArticulo(articulo)} </i>}{dia.es}</b> <Zh>{dia.zhs[0]}</Zh></span>
          </button>
        )}
        <div className="bt34-lunas" role="group" aria-label="Nivel · 级别">
          {NIVELES.map((x) => (
            <button key={x} type="button" aria-pressed={x === k} onClick={() => onNivel(x)} data-mundo={x} aria-label={`${x}. ${APODO[x].join(" · ")}`}>
              <i aria-hidden="true" /><b>{x}</b>
            </button>
          ))}
          <p>{APODO[k][0]} <Zh>{APODO[k][1]}</Zh></p>
        </div>
        <div className="bt34-accesos">
          <button type="button" onClick={() => onVista("temas")}><LayoutGridIcon size={20} aria-hidden="true" /><span>Temas <Zh>主题</Zh></span></button>
          <button type="button" onClick={() => onVista("az")}><b aria-hidden="true">Az</b><span>A–Z <Zh>全部</Zh></span></button>
          <button type="button" onClick={() => onVista("guardadas")}><HeartIcon size={20} fill={guardadas ? "currentColor" : "none"} aria-hidden="true" /><span>Guardadas <Zh>收藏</Zh></span>{guardadas > 0 && <u>{guardadas}</u>}</button>
        </div>
      </div>
      {(k === "A2" || k === "B2") && <i className="bt34-primer" aria-hidden="true"><i />{[...Array(8)].map((_, i) => <b key={i} style={{ "--p": i }} />)}</i>}
    </main>
  );
}
