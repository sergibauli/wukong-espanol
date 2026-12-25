// v37 · Sopa de letras: final. El paisaje queda abierto a pantalla completa, llega el Rey Mono y las palabras de la partida bajan
// colgadas como tablillas, cada una con su dibujo: se tocan para oírlas, o se escuchan todas seguidas.
import * as React from "react";
import { createPortal } from "react-dom";
import { PauseIcon, PlayIcon, StarIcon, Volume2Icon } from "lucide-react";
import { speakWait, stopSpeak } from "../../../components/lesson/fx.js";
import { sinMovimiento } from "../../../components/juegos/JuegoFx.jsx";
import { Arte } from "./Momento.jsx";

function Cuenta({ valor }) {
  const num = typeof valor === "number", [n, setN] = React.useState(num && !sinMovimiento() ? 0 : valor);
  React.useEffect(() => {
    if (!num || sinMovimiento()) return setN(valor);
    let id = 0; const t0 = performance.now() + 500;
    const paso = (t) => { const q = Math.max(0, Math.min(1, (t - t0) / 1100)); setN(Math.round(valor * (1 - (1 - q) ** 3))); if (q < 1) id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor, num]);
  return n;
}

const TITULOS = [["Seguimos practicando", "继续练习"], ["¡Buen comienzo!", "好的开始！"], ["¡Todas encontradas!", "全部找到了！"], ["¡Todas encontradas!", "全部找到了！"]];

/** palabras: [{ es, zh, arte, found, conPista }] */
export function FinalSopa({ estrellas, completa, puntos, datos, palabras, children }) {
  const raiz = React.useRef(null), botones = React.useRef(null), [suena, setSuena] = React.useState(-1), turno = React.useRef(0);
  const [t, tz] = completa ? TITULOS[3] : TITULOS[estrellas];
  React.useEffect(() => {
    const antes = document.activeElement;
    botones.current?.querySelector("button, a")?.focus({ preventScroll: true });
    return () => { turno.current++; stopSpeak(); antes?.isConnected && antes.focus?.({ preventScroll: true }); };
  }, []);
  const todas = async () => {
    if (suena >= 0) { turno.current++; stopSpeak(); setSuena(-1); return; }
    const mio = ++turno.current;
    for (let i = 0; i < palabras.length && mio === turno.current; i++) {
      setSuena(i);
      raiz.current?.querySelectorAll(".sl-tablilla")[i]?.scrollIntoView({ block: "nearest", behavior: sinMovimiento() ? "auto" : "smooth" });
      await speakWait(palabras[i].es, 0.85);
      await new Promise((r) => setTimeout(r, 380));
    }
    if (mio === turno.current) setSuena(-1);
  };
  const una = (i) => { turno.current++; setSuena(i); const mio = turno.current; speakWait(palabras[i].es, 0.85).then(() => mio === turno.current && setSuena(-1)); };
  const teclas = (e) => {
    if (e.key !== "Tab") return;
    const f = [...raiz.current.querySelectorAll("button:not(:disabled), a[href]")], i = f.indexOf(document.activeElement);
    if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); }
  };
  const repasar = palabras.filter((p) => !p.found || p.conPista).length;
  return createPortal(
    <div ref={raiz} className={`sl-fin gm-no-adapt${completa ? "" : " sl-fin--parte"}`} role="dialog" aria-modal="true" aria-labelledby="sl-fin-t" onKeyDown={teclas}>
      <section className="sl-fin__premio">
        <div className="sl-fin__mono" aria-hidden="true"><i /><img src={completa ? "./theme/puerta/mono-frente.webp" : "./mono/guino.webp"} alt="" /></div>
        <div className="sl-fin__estrellas" role="img" aria-label={`${estrellas} de 3 estrellas · ${estrellas} 颗星`}>{[0, 1, 2].map((i) => <StarIcon key={i} className={i < estrellas ? "is-llena" : ""} style={{ "--i": i }} aria-hidden="true" />)}</div>
        <h2 id="sl-fin-t">{t} <span translate="no">{tz}</span></h2>
        <p className="sl-fin__puntos"><b><Cuenta valor={puntos} /></b> puntos · 分</p>
        <dl>{datos.map((d) => <div key={d.es}><dt>{d.es} <span translate="no">{d.zh}</span></dt><dd>{d.valor}</dd></div>)}</dl>
      </section>
      <section className="sl-fin__album" aria-label="Palabras de la partida · 本局单词">
        <header>
          <h3>{repasar ? `Repasa las ${repasar === 1 ? "marcada" : `${repasar} marcadas`}` : "Tus palabras"} <span>{repasar ? "复习标记的单词" : "本局单词"}</span></h3>
          <button type="button" onClick={todas}>{suena >= 0 ? <PauseIcon size={18} fill="currentColor" aria-hidden="true" /> : <PlayIcon size={18} fill="currentColor" aria-hidden="true" />} {suena >= 0 ? "Parar · 停止" : "Escuchar todas · 全部播放"}</button>
        </header>
        <ul>
          {palabras.map((p, i) => (
            <li key={p.es} className={`sl-tablilla${suena === i ? " is-suena" : ""}${p.found ? "" : " is-falta"}`} style={{ "--i": i }}>
              <button type="button" onClick={() => una(i)} aria-label={`${p.es}, ${p.zh}. ${!p.found ? "Sin encontrar · 未找到" : p.conPista ? "Con pista · 用了提示" : "Encontrada · 已找到"}. Escuchar · 听`}>
                <span className="sl-tablilla__arte" aria-hidden="true"><Arte s={p.arte} mini /></span>
                <b lang="es" translate="no">{p.es}</b>
                <i lang="zh-CN" translate="no">{p.zh}</i>
                {(!p.found || p.conPista) && <em>Repasar <span>复习</span></em>}
                <Volume2Icon className="sl-tablilla__oir" size={17} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className="sl-fin__botones" ref={botones}>{children}</div>
    </div>,
    document.body,
  );
}
