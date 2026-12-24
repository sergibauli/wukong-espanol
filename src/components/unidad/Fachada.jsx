// v34 · Los seis lugares de la clase: biblioteca, taller, academia, teatro, patio y torre del examen, con tejas y oro,
// al pie del mundo de la unidad. El nombre manda; la que toca ahora está encendida (y hasta ella llega el camino de luz) y las terminadas, selladas.
import * as React from "react";
import { ArrowDownIcon } from "lucide-react";
import { rutaEdificio } from "../unidades/arte.js";
import { LUGARES } from "../unidades/lugares.js";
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

/** El edificio, en tres franjas de la misma foto: se levanta por partes (base, muros y tejado). Las ventanas son otra imagen, que se enciende */
function Edificio({ lugar, viva }) {
  return (
    <>
      <img className="un34p-lugar__reflejo" src={rutaEdificio(lugar)} alt="" draggable="false" />
      {["base", "muros", "tejado"].map((f) => (
        <img key={f} className={`un34p-franja ${f}`} src={rutaEdificio(lugar)} alt="" width="440" height="381" draggable="false" />
      ))}
      {viva && <img className="un34p-lugar__luz" src={rutaEdificio(lugar, true)} alt="" draggable="false" />}
    </>
  );
}

function Lugar({ s, i, e = {}, toca, recien, onEntrar }) {
  const clases = ["un34p-lugar", toca && "toca", e.hecho && "sellada", recien && "recien"].filter(Boolean).join(" ");
  const [x, y, w, h] = LUGARES[s.id].puerta;
  return (
    <button
      type="button"
      id={`tab-${s.id}`}
      className={clases}
      style={{ "--i": i }}
      aria-haspopup="dialog"
      aria-label={`${s.es} · ${s.zh}. ${e.cuenta || ""}${e.hecho ? ". Sellada · 已完成" : toca ? ". Toca ahora · 现在学" : ""}`}
      onClick={(ev) => onEntrar(s.id, ev.currentTarget.querySelector(".un34u-vano"))}
    >
      <span className="un34p-lugar__casa" aria-hidden="true">
        <Edificio lugar={s.id} viva={Boolean(toca || e.hecho)} />
        {/* el hueco de la puerta: de aquí sale la cámara al entrar */}
        <i className="un34u-vano" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />
        {e.hecho && (
          <span className="un34p-sello" translate="no">
            成
          </span>
        )}
        {toca && (
          <span className="un34p-toca">
            Ahora <ArrowDownIcon size={18} strokeWidth={3.2} />
          </span>
        )}
      </span>
      <span className="un34p-lugar__txt" aria-hidden="true">
        <b>
          {s.es} <span lang="zh">{s.zh}</span>
        </b>
        <small>{e.cuenta}</small>
      </span>
    </button>
  );
}

/** Los seis lugares, sobre el suelo de laca. Al pulsar uno, la cámara entra por su puerta a pantalla completa. */
export const Fachada = React.memo(function Fachada({ estados, toca, recien, onEntrar }) {
  const va = SALAS.findIndex((s) => s.id === toca);
  return (
    <div className="un34p-lugares" id="u-pestanas" role="group" aria-label="Salas de la clase · 本课六个环节" style={{ "--va": va < 0 ? 6 : va + 0.5 }}>
      <i className="un34p-senda" aria-hidden="true">
        <i />
      </i>
      {SALAS.map((s, i) => (
        <Lugar key={s.id} s={s} i={i} e={estados[s.id]} toca={toca === s.id} recien={recien === s.id} onEntrar={onEntrar} />
      ))}
    </div>
  );
});
