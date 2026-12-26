// v34 · Viaje del Rey Mono · lo que se lee: la pregunta, el turno del Rey Mono y el final con las palabras que repasar.
import { HEROES, imagen } from "./personajes.js";
import * as React from "react";
import { BookOpenIcon, CheckIcon, LightbulbIcon, PointerIcon, Volume2Icon, XIcon, RotateCcwIcon } from "lucide-react";
import { speak } from "../../../components/lesson/fx.js";
import { sinAcentos } from "../jbComun.jsx";
import { BotonPartida } from "../tablero/MarcoPartida.jsx";
import { useAjuste } from "./ajuste.js";
import { META, ETIQUETA } from "../viajeLogica.js";

const MOTIVO = {
  tirar: null,
  pozo: ["Acierta para salir del pozo", "答对才能出井"],
  linterna: ["Acierta otra y tiras otra vez", "再答对一题就再掷一次"],
  laberinto: ["Acierta para encontrar la salida", "答对才能找到出口"],
  reto: ["Reto: acierta para ganar", "挑战：答对才能赢"],
  espejo: ["Acierta para usar el espejo", "答对才能使用宝镜"],
};
const ESTRELLAS = [[7, 14], [18, 40], [30, 9], [71, 12], [86, 33], [94, 10], [5, 66], [95, 62], [50, 52], [38, 80], [64, 88]];
const CLAVE = new Set(["elegir", "vf", "completar", "frase"]); // en estas la pregunta de verdad (o media) va en la línea china
const FALLO = { tirar: ["Pasa el turno", "换人"], pozo: ["Sigues en el pozo", "还在井里"], linterna: ["Seguir", "继续"], laberinto: ["Seguir", "继续"], reto: ["Seguir", "继续"], espejo: ["Seguir", "继续"] };

/** La pregunta, con lo importante en oro: la palabra entre «» y el hueco, que al responder se llena con la respuesta correcta. */
function Enunciado({ texto, correcta, hecha }) {
  const uno = (texto.match(/_{2,}/g) || []).length === 1;
  return texto.split(/(«[^»]+»|_{2,})/).map((t, i) => (/^_{2,}$/.test(t) ? <span key={i} className={`vj-hueco${hecha && uno ? " es-lleno" : ""}`} lang="es">{hecha && uno ? correcta : "\u00a0"}</span> : /^«/.test(t) ? <em key={i}>{t}</em> : <React.Fragment key={i}>{t}</React.Fragment>));
}

export function Pregunta({ q, varios, onResponder, onSeguir, onTirar, onPista }) {
  const { p, jugador, motivo, elegida, ok, vuelta, quitadas } = q, hecha = elegida != null, m = MOTIVO[motivo], titulo = React.useRef(null);
  const cortas = p.opciones.every((o) => o.length <= 14), caja = React.useRef(null);
  useAjuste(caja, !hecha && cortas, `${hecha}${!!onTirar}`);
  React.useEffect(() => { titulo.current?.focus({ preventScroll: true }); }, []);
  const opciones = p.opciones.map((o, i) => ({ o, i, bien: sinAcentos(o) === sinAcentos(p.correcta) })).filter((x) => !hecha || x.bien || x.o === elegida);
  return (
    <div className={`vj-rollo es-tablilla${hecha ? (ok ? " es-bien" : " es-mal") : ""}${onTirar ? " es-tirar" : ""}`} onClick={onTirar ? (ev) => { if (!ev.target.closest("button:not(:disabled)")) onTirar(); } : undefined}>
    <span className="vj-fondo" aria-hidden="true">{ESTRELLAS.map(([x, y], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * -0.7}s` }} />)}</span>
    <span className="vj-blason" aria-hidden="true"><i /><b key={hecha ? "r" : "p"} translate="no">{hecha ? (ok ? "对" : "错") : p.sello === "错" ? "辨" : p.sello}</b></span>
    <section ref={caja} className={`vj-q${hecha ? (ok ? " es-bien" : " es-mal") : ""}`} aria-label="Pregunta · 题目">
      <p className="vj-q__tipo">
        <span>{m ? <><b>{m[0]}</b> {m[1]}</> : vuelta ? <><b>Esta ya la viste</b> 这题见过</> : ETIQUETA[p.tipo]}</span>
        {!hecha && p.opciones.length > 2 && (jugador.pistas > 0 || quitadas.length > 0) && <button type="button" className="vj-pista" onClick={onPista} disabled={quitadas.length > 0} aria-label={`Pista del maestro: quita opciones falsas. Te quedan ${jugador.pistas} · 师父提示`}><LightbulbIcon size={18} aria-hidden="true" /> Pista <span lang="zh-CN">提示</span> <b>×{jugador.pistas}</b></button>}
        {varios && <span className="vj-q__quien"><span className={`vj-punto es-${jugador.color}`} />{jugador.nombre}</span>}
      </p>
      <h2 ref={titulo} tabIndex={-1} className={p.es.length > 60 ? "es-largo" : ""}>
        <span><Enunciado texto={p.es} correcta={p.correcta} hecha={hecha} /></span>
        {p.audio && !p.escuchar && (p.tipo === "traducir" || hecha) && <button type="button" className="vj-oir" onClick={() => speak(p.audio, 0.85)} aria-label="Escuchar · 听"><Volume2Icon size={20} aria-hidden="true" /></button>}
      </h2>
      {p.zh && (!hecha || CLAVE.has(p.tipo)) && <p className={`vj-q__zh${CLAVE.has(p.tipo) && /elige|verdad|cuál/i.test(p.es) ? " es-clave" : ""}`}>{p.zh}</p>}
      {p.escuchar && <button type="button" className="vj-escucha" onClick={() => speak(p.audio, 0.85)}><Volume2Icon size={26} aria-hidden="true" /> Escuchar <span>再听一遍</span></button>}
      <div className="vj-q__ops">
        {opciones.map(({ o, i, bien }) => (
          <button key={o + i} type="button" style={{ "--i": i }} className={`es-gema${i % 4}${hecha ? (bien ? " es-bien" : " es-mal") : quitadas.includes(o) ? " es-fuera" : ""}`} disabled={hecha || quitadas.includes(o)} onClick={() => onResponder(o)}>
            <i aria-hidden="true">{hecha ? bien ? <CheckIcon size={20} /> : <XIcon size={20} /> : "ABCD"[i]}</i>
            <span>{o}</span>
          </button>
        ))}
      </div>
      {hecha && (
        <div className="vj-q__pie" role="alert">
          <p lang="zh-CN"><b>{ok ? "¡Correcto! 答对了！" : "正确答案："}{!ok && <span lang="es">{p.correcta}</span>}</b> {p.explicacion}</p>
          {onTirar && <p className="vj-toca"><PointerIcon size={26} aria-hidden="true" /><span>Toca para tirar el dado<small>点一下，掷骰子</small></span></p>}
          {!ok && (<BotonPartida tono="papel" autoFocus onClick={onSeguir}>{FALLO[motivo][0]} · {FALLO[motivo][1]}</BotonPartida>)}
        </div>
      )}
    </section>
    {ok && hecha && <span className="vj-gloria" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ "--a": `${i * 20 + (i % 3) * 7}deg`, "--r": `${110 + (i % 4) * 46}px`, "--d": `${(i % 5) * 28}ms` }} />)}</span>}
    </div>
  );
}

const DICE = {
  piensa: ["piensa…", "在思考……", "serio"],
  acierta: ["«¡Esta me la sé!»", "“这题我会！”", "poder"],
  falla: ["«Uy… no me acuerdo»", "“哎呀……我忘了”", "guino"],
};
export function MonoPiensa({ mono, color }) {
  const [es, zh, pose] = DICE[mono.fase], h = HEROES[color], piensa = mono.fase === "piensa";
  return (
    <section className={`vj-mono es-${mono.fase}`} role="status">
      <img src={imagen(color, pose)} alt="" />
      <p>{piensa && `${h.el} `}{es}<span>{piensa && h.zh}{zh}</span></p>
    </section>
  );
}

function Palabra({ es, zh, oro }) {
  return <li className={oro ? "es-oro" : undefined}><button type="button" onClick={() => speak(es, 0.85)} aria-label={`Escuchar ${es}`}><Volume2Icon size={18} aria-hidden="true" /><span>{es}{zh && <small>{zh}</small>}</span></button></li>;
}

const titular = (f) => f.ganaHumano ? [f.contra ? "¡Has llegado al Paraíso del Oeste!" : `¡${f.ganador.nombre} llega al Paraíso del Oeste!`, "到达西天，取得真经！"] : [f.faltaron === 1 ? "Te faltó 1 casilla" : `Te faltaron ${f.faltaron} casillas`, `${HEROES[f.ganador.color]?.zh || "对手"}先到了，你只差${f.faltaron}格！`];

/** Lo primero que se ve al acabar: el ganador en la cima y la fiesta, a pantalla completa. Palabras y resultados, solo si se piden. */
export function Cumbre({ f, onOtra, onDetalle }) {
  const titulo = React.useRef(null), [es, zh] = titular(f), n = f.repaso.length || f.pergaminos.length;
  React.useEffect(() => { titulo.current?.focus({ preventScroll: true }); }, []);
  return (
    <section className={`vj-cumbre${f.ganaHumano ? " es-gana" : ""}`} aria-label="Final · 结束">
      <h2 ref={titulo} tabIndex={-1}>{es}<span>{zh}</span></h2>
      <div className="vj-cumbre__pie">
        <button type="button" className="vj-cumbre__mas" onClick={onDetalle} aria-haspopup="true"><BookOpenIcon size={22} aria-hidden="true" /><span>{f.repaso.length ? "Repasar" : n ? "Mis palabras" : "Resultados"}<i>{f.repaso.length ? "要复习的词" : n ? "我的单词" : "成绩"}</i></span>{n > 0 && <b>{n}</b>}</button>
        <BotonPartida tono="oro" onClick={onOtra}><RotateCcwIcon size={20} aria-hidden="true" /> <span className="vj-cumbre__otra">{f.ganaHumano ? "Otra subida" : "Revancha"} <i>{f.ganaHumano ? "再来一局" : "再战一局"}</i></span></BotonPartida>
      </div>
    </section>
  );
}

export function Final({ f, jugadores, onOtra, onUnidad, onSalir, onCerrar }) {
  const titulo = React.useRef(null);
  React.useEffect(() => { titulo.current?.focus({ preventScroll: true }); }, []);
  const [es, zh] = titular(f);
  return (
    <section className={`vj-final${f.ganaHumano ? " es-gana" : ""}`} aria-label="Final · 结束">
      <div className="vj-final__cabeza">
        <img src={imagen(f.ganador.color, f.ganaHumano ? "trofeo" : "guino")} alt="" />
        <h2 ref={titulo} tabIndex={-1}>{es}<span>{zh}</span></h2>
        <button type="button" className="vj-final__cerrar" onClick={onCerrar} aria-label="Volver a la cima · 看风景"><XIcon size={24} aria-hidden="true" /></button>
      </div>
      {!f.contra && <ol className="vj-final__podio">{[...jugadores].sort((a, b) => b.pos - a.pos).map((j) => <li key={j.id}><span className={`vj-punto es-${j.color}`} />{j.nombre}<b>{j.pos >= META ? "Templo · 终点" : j.pos}</b></li>)}</ol>}
      <p className="vj-final__datos">
        <span><b>{f.aciertos}</b> aciertos 答对</span><span><b>{f.fallos}</b> fallos 答错</span><span><b>{f.mejor}</b> mejor racha 连对</span><span className="es-xp"><b>+{f.xp}</b> XP</span>
      </p>
      {(f.nuevoRecord || f.subeNivel) && <p className="vj-final__record">{f.nuevoRecord && "¡Récord de aciertos en esta unidad! 本单元新纪录！"} {f.subeNivel && "¡Subes de nivel! 升级了！"}</p>}
      <div className="vj-final__listas">
        {f.repaso.length > 0 && <div className="es-repaso"><h3>Para repasar <span>要复习</span></h3><ul>{f.repaso.map((r) => <Palabra key={r.es} {...r} />)}</ul></div>}
        {f.pergaminos.length > 0 && <div><h3>Tus pergaminos <span>你赢得的词</span></h3><ul>{f.pergaminos.map((r) => <Palabra key={r.es} {...r} />)}</ul></div>}
      </div>
      <div className="vj-final__botones">
        <BotonPartida tono="oro" onClick={onOtra}><RotateCcwIcon size={20} aria-hidden="true" /> {f.ganaHumano ? "Otra subida · 再来一局" : "Revancha · 再战一局"}</BotonPartida>
        <BotonPartida tono="papel" onClick={onUnidad}>Otra unidad · 换单元</BotonPartida>
        <BotonPartida tono="hueco" onClick={onSalir}>Juegos · 游戏</BotonPartida>
      </div>
    </section>
  );
}
