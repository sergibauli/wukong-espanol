// v34 · Mandos de los Ajustes: grandes, con el estado escrito, y siempre fuera del objeto 3D (el reloj solo los refleja).
import * as React from "react";
import { IconoMaterial } from "../../app/IconoMaterial.jsx";
import { IDIOMAS_AYUDA } from "../../../lib/i18n.jsx";
import { minutos } from "./encuadre.js";

const PASO = 30;
const sumar = (hora, d) => { const m = (minutos(hora) + d + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const Pista = ({ on }) => <i className={`re34-aj__pista${on ? " on" : ""}`} aria-hidden="true"><i /></i>;

export function Aviso({ activo, hora, nota, alConmutar, alCambiarHora, alTerminar }) {
  return (
    <section className={`re34-aj__aviso${activo ? " on" : ""}`} aria-label="Recordatorio diario · 每日提醒">
      <button type="button" role="switch" aria-checked={activo} aria-label="Recordatorio diario · 每日提醒" className="re34-aj__fila" onClick={() => alConmutar(!activo)}>
        <IconoMaterial nombre="notifications" relleno={activo} />
        <span><b>Recordatorio diario <span lang="zh">每日提醒</span></b><small>{activo ? `Cada día a las ${hora} · 每天${hora}` : "Apagado · 已关闭"}</small></span>
        <Pista on={activo} />
      </button>
      <div className="re34-aj__hora">
        <button type="button" onClick={() => alCambiarHora(sumar(hora, -PASO), true)} aria-label="Media hora antes · 提前半小时"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
        <input type="time" value={hora} onChange={(e) => e.target.value && alCambiarHora(e.target.value, false)} onBlur={alTerminar} onKeyDown={(e) => e.key === "Enter" && alTerminar()} aria-label="Hora del recordatorio · 提醒时间" />
        <button type="button" onClick={() => alCambiarHora(sumar(hora, PASO), true)} aria-label="Media hora después · 推后半小时"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg></button>
      </div>
      {nota && <p className="re34-aj__nota">{nota}</p>}
    </section>
  );
}

export function Teclas({ lista }) {
  return (
    <section className="re34-aj__teclas" aria-label="Sonido y vibración · 声音和振动">
      {lista.map(({ id, icono, es, zh, largo, on, alConmutar }) => (
        <button key={id} type="button" role="switch" aria-checked={!!on} aria-label={largo || `${es} · ${zh}`} title={largo} className={on ? "on" : ""} onClick={() => alConmutar(!on)}>
          <span className="re34-aj__tecla-sup"><IconoMaterial nombre={icono} /><Pista on={on} /></span>
          <b>{es} <span lang="zh">{zh}</span></b>
          <small>{on ? "Activado" : "Apagado"} <span lang="zh" style={{ whiteSpace: "nowrap" }}>{on ? "已开启" : "已关闭"}</span></small>
        </button>
      ))}
    </section>
  );
}

/** Con sitio, los siete idiomas a la vista (un toque); en el teléfono, una fila que abre la hoja. */
export function Idioma({ ayuda, idioma, ancho, alElegir, alAbrir }) {
  const ref = React.useRef(null);
  if (!ancho) {
    return (
      <button type="button" className="re34-aj__fila re34-aj__idioma-fila" aria-haspopup="dialog" onClick={alAbrir}>
        <IconoMaterial nombre="translate" />
        <span><b>Idioma de ayuda <span lang="zh">辅助语言</span></b><small translate="no">{idioma.nombre} · {idioma.es}</small></span>
        <IconoMaterial nombre="chevron_right" />
      </button>
    );
  }
  const teclado = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = IDIOMAS_AYUDA.length, i = (IDIOMAS_AYUDA.findIndex((l) => l.code === ayuda) + d + n) % n;
    alElegir(IDIOMAS_AYUDA[i].code);
    ref.current.querySelectorAll("[role=radio]")[i].focus();
  };
  return (
    <section className="re34-aj__idiomas">
      <h2 id="re34-aj-idioma"><IconoMaterial nombre="translate" />Idioma de ayuda <span lang="zh">辅助语言</span></h2>
      <div ref={ref} role="radiogroup" aria-labelledby="re34-aj-idioma" translate="no" onKeyDown={teclado}>
        {IDIOMAS_AYUDA.map((l) => {
          const on = l.code === ayuda;
          return <button key={l.code} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} className={on ? "on" : ""} onClick={() => !on && alElegir(l.code)}><b>{l.nombre}</b><small>{l.es}</small></button>;
        })}
      </div>
    </section>
  );
}
