// v37 · Sopa de letras: el momento de cada palabra. Sale de las fichas quien la dice, su dibujo o su sello, con la palabra, la
// traducción y los puntos, y vuela a su sitio del álbum. No tapa el juego: no recibe toques, y al empezar otro trazo se va deprisa.
import * as React from "react";
import { createPortal } from "react-dom";
import { FlameIcon } from "lucide-react";
import { sinMovimiento } from "../../../components/juegos/JuegoFx.jsx";

export function Arte({ s, mini = false }) {
  if (s.tipo === "sello") return <span className="sl-sello" lang="zh-CN" translate="no" data-n={s.texto.length}>{s.texto}</span>;
  return <img src={mini ? s.mini : s.src} alt="" draggable="false" decoding="async" />;
}

/** m: { id, es, zh, suma, combo, arte, x, y, caja } · destino: () => elemento del álbum · prisa: cambia cuando el alumno sigue jugando */
export function Momento({ m, destino, alLlegar }) {
  const raiz = React.useRef(null), arte = React.useRef(null), llegar = React.useRef(alLlegar);
  llegar.current = alLlegar;
  React.useLayoutEffect(() => {
    const el = raiz.current, a = arte.current;
    let hecho = false;
    const fin = () => { if (!hecho) { hecho = true; llegar.current(m.id); } };
    if (sinMovimiento()) { const t = setTimeout(fin, 1900); return () => { clearTimeout(t); fin(); }; }
    // cartel: entra, se lee y se va; el dibujo sigue hasta el álbum
    const cartel = el.querySelector(".sl-momento__texto").animate([
      { transform: "translateY(26px) scale(.6)", opacity: 0 }, { transform: "translateY(-3px) scale(1.05)", opacity: 1, offset: 0.13 }, { transform: "none", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1, offset: 0.86 }, { transform: "translateY(-12px)", opacity: 0 },
    ], { duration: 2000, delay: 420, fill: "both", easing: "ease-out" });
    const luna = el.querySelector(".sl-momento__luna").animate([
      { transform: "scale(.1) rotate(-40deg)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1, offset: 0.16 }, { transform: "scale(1)", opacity: 1, offset: 0.24 }, { transform: "scale(1)", opacity: 1, offset: 0.82 }, { transform: "scale(.5)", opacity: 0 },
    ], { duration: 1950, delay: 380, fill: "both", easing: "cubic-bezier(.2,.7,.3,1)" });
    const b = a.getBoundingClientRect(), d = destino()?.getBoundingClientRect(), dx = d ? d.left + d.width / 2 - b.left - b.width / 2 : 0, dy = d ? d.top + d.height / 2 - b.top - b.height / 2 : 0, s = d ? d.width / b.width : 0.2;
    const vuelo = a.animate([
      { transform: "translateY(70px) scale(.1) rotate(-14deg)", opacity: 0 },
      { transform: "translateY(-14px) scale(1.14) rotate(4deg)", opacity: 1, offset: 0.14 },
      { transform: "translateY(0) scale(1) rotate(0)", opacity: 1, offset: 0.23 },
      { transform: "translateY(-7px) scale(1.02)", opacity: 1, offset: 0.68, easing: "cubic-bezier(.5,-.3,.9,.6)" },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 46}px) scale(${(1 + s) * 0.52}) rotate(-8deg)`, opacity: 1, offset: 0.86, easing: "cubic-bezier(.3,.3,.7,1)" },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 1 },
    ], { duration: 2350, delay: 360, fill: "both", easing: "cubic-bezier(.2,.7,.3,1)" });
    vuelo.onfinish = fin;
    // si el alumno ya está con la siguiente, el dibujo se aparta: el juego manda
    const prisa = (e) => { if (!e.target.closest?.("[role=grid]")) return; for (const q of [cartel, luna, vuelo]) q.playbackRate = 3.2; };
    addEventListener("pointerdown", prisa, true);
    return () => { removeEventListener("pointerdown", prisa, true); fin(); };
  }, [m.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <div ref={raiz} className={`sl-momento sl-momento--${m.arte.tipo} gm-no-adapt`} style={{ left: m.x, top: m.y, "--calor": m.color, "--d": `${Math.round(Math.max(118, Math.min(270, m.d)))}px` }} role="status">
      <span className="sl-momento__luna" aria-hidden="true"><i /></span>
      <span ref={arte} className="sl-momento__arte" aria-hidden="true"><Arte s={m.arte} /></span>
      <span className="sl-momento__texto">
        <b lang="es" translate="no">{m.es}</b>
        <i lang="zh-CN" translate="no">{m.zh}</i>
        <em>+{m.suma}{m.combo > 1 && <small><FlameIcon size={16} fill="currentColor" aria-hidden="true" /> x{m.combo}</small>}</em>
      </span>
    </div>,
    document.body,
  );
}
