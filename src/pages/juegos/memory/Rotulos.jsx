// v37 · Memory: los rótulos animados. Título de cada nivel, racha a brochazos y pergamino que se abre al final.
import { ChevronRightIcon } from "lucide-react";

const letras = (t, desde, paso) => [...t].map((l, i) => <u key={i} style={{ "--i": `${desde + i * paso}ms` }}>{l === " " ? "\u00A0" : l}</u>);

/** Nombre del cuadro, letra a letra, mientras se reparten las cartas */
export function TituloNivel({ nivel, cuadro }) {
  return (
    <div className="mm-titulo" aria-hidden="true" translate="no">
      <small>Nivel {nivel} · 第 {nivel} 关</small>
      <b>{letras(cuadro.zh, 250, 130)}</b>
      <i>{cuadro.es}</i>
    </div>
  );
}

const ELOGIO = { 3: "好", 4: "妙", 5: "绝", 6: "神", 7: "牛" };
// cerdas del brochazo: [y, principio, final, grosor]
const CERDAS = [[20, 34, 372, 9], [31, 14, 392, 13], [44, 4, 384, 15], [58, 10, 398, 16], [72, 0, 388, 15], [85, 16, 396, 13], [97, 30, 366, 10], [107, 60, 330, 5], [12, 80, 300, 4]];

export function Racha({ n, onFin }) {
  return (
    <div className={`mm-racha${n >= 5 ? " is-alta" : ""}`} aria-hidden="true" translate="no" onAnimationEnd={(e) => e.target === e.currentTarget && onFin()}>
      <svg viewBox="0 0 400 120" preserveAspectRatio="none">{CERDAS.map(([y, a, b, g], i) => <path key={y} d={`M${a} ${y + 3} Q ${(a + b) / 2} ${y - 7 + (i % 3) * 3} ${b} ${y - 2}`} strokeWidth={g} />)}</svg>
      {Array.from({ length: 12 }, (_, i) => <s key={i} style={{ "--a": `${i * 30 + 8}deg`, "--l": `${88 + (i % 3) * 34}px` }} />)}
      <b>{ELOGIO[n] || "无敌"}</b>
      <span><strong>¡Racha ×{n}!</strong><em>{n} 连击</em></span>
    </div>
  );
}

/** Pergamino que se desenrolla con el nombre del cuadro despierto */
export function Rollo({ cuadro }) {
  return (
    <span className="mm-rollo">
      <span className="mm-rollo__papel">
        <small><span>¡El cuadro ha despertado!</span> <span>画卷苏醒了！</span></small>
        <b>{cuadro.es}</b>
        <i translate="no" aria-label={cuadro.zh}>{letras(cuadro.zh, 1150, 140)}</i>
        <em>Ver resultado · 查看成绩 <ChevronRightIcon size={18} aria-hidden="true" /></em>
      </span>
      <span className="mm-rollo__vara" /><span className="mm-rollo__vara" />
    </span>
  );
}
