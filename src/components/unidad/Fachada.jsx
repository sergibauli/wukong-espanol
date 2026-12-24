// v34 · Los seis lugares de la clase son los seis pabellones del lago (la imagen la pinta Lago.jsx): biblioteca, taller, academia, teatro, patio y torre del examen.
// Aquí van sus botones, colocados encima con la misma cámara: el nombre al pie, la señal del que toca ahora y el sello de los terminados.
import * as React from "react";
import { ArrowDownIcon } from "lucide-react";
import { LUGARES, encaja } from "../unidades/lugares.js";
import { SALAS } from "./salas.js";

// Hojas de la puerta. Todas las medidas van en --u, así la misma pieza sirve pequeña en la fachada y enorme al cruzarla
export function Hojas() {
  return ["izq", "der"].map((lado) => (
    <span key={lado} className={`un34u-hoja ${lado}`} aria-hidden="true">
      <i className="un34u-hoja__celosia" />
      <i className="un34u-hoja__tabla" />
      <i className="un34u-hoja__aldaba" />
      <i className="un34u-hoja__sombra" />
    </span>
  ));
}

function Lugar({ s, sitio, e = {}, toca, recien, onEntrar }) {
  const clases = ["un34p-lugar", toca && "toca", e.hecho && "sellada", recien && "recien"].filter(Boolean).join(" ");
  // en % de la imagen: el botón es la caja del edificio; dentro, el hueco de la puerta
  const [x, y, w, h] = sitio.caja, [px, py, pw, ph] = sitio.puerta, [sx, sy] = sitio.nombre;
  return (
    <button
      type="button"
      id={`tab-${s.id}`}
      className={clases}
      style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
      aria-haspopup="dialog"
      aria-label={`${s.es} · ${s.zh}. ${e.cuenta || ""}${e.hecho ? ". Sellada · 已完成" : toca ? ". Toca ahora · 现在学" : ""}`}
      onClick={(ev) => onEntrar(s.id, ev.currentTarget.querySelector(".un34u-vano"))}
    >
      {/* el hueco de la puerta: de aquí sale la cámara al entrar */}
      <i className="un34u-vano" aria-hidden="true" style={{ left: `${((px - x) / w) * 100}%`, top: `${((py - y) / h) * 100}%`, width: `${(pw / w) * 100}%`, height: `${(ph / h) * 100}%` }} />
      {e.hecho && (
        <span className="un34p-sello" translate="no" aria-hidden="true">
          成
        </span>
      )}
      {toca && (
        <span className="un34p-toca" aria-hidden="true" style={{ "--nx": `${((sx - x) / w) * 100}%`, "--ny": `${((sy - y) / h) * 100}%` }}>
          Ahora <ArrowDownIcon size={18} strokeWidth={3.2} />
        </span>
      )}
      <span className="un34p-lugar__txt" aria-hidden="true" style={{ left: `${((sx - x) / w) * 100}%`, top: `${((sy - y) / h) * 100}%` }}>
        <b>
          {s.es} <span lang="zh">{s.zh}</span>
        </b>
        <small>{e.cuenta}</small>
      </span>
    </button>
  );
}

/** Los seis pabellones. Al pulsar uno, la cámara entra por su puerta a pantalla completa. */
export const Fachada = React.memo(function Fachada({ estados, toca, recien, onEntrar }) {
  const raiz = React.useRef(null), [c, setC] = React.useState(null);
  React.useLayoutEffect(() => {
    const escena = raiz.current.parentElement, mira = () => setC(encaja(escena.clientWidth, escena.clientHeight));
    mira();
    const ro = new ResizeObserver(mira);
    ro.observe(escena);
    return () => ro.disconnect();
  }, []);
  const sitios = LUGARES[c?.alto ? "alto" : "ancho"];
  return (
    <div className="un34p-lugares" id="u-pestanas" role="group" aria-label="Salas de la clase · 本课六个环节" ref={raiz}>
      <div className="un34p-lugares__plano" style={c && { height: `${c.h}px` }}>
        {SALAS.map((s) => (
          <Lugar key={s.id} s={s} sitio={sitios[s.id]} e={estados[s.id]} toca={toca === s.id} recien={recien === s.id} onEntrar={onEntrar} />
        ))}
      </div>
    </div>
  );
});
