// v60 · Viaje del Rey Mono · el reto 战 es un duelo de dados a pantalla partida, sin preguntas: cada rival en su mitad, con su dragón detrás, y un rayo entre los dos.
// El campo y el rayo son un shader (campo.js) en el lienzo de la montaña, que queda entre DueloEscena (detrás) y DueloFrente (delante). Sin WebGL los dibujan estas piezas.
import * as React from "react";
import { HEROES, QUIEN } from "./personajes.js";
import { Mitades, Rayo, Versus } from "./Versus.jsx";

const LADO = ["255,120,40", "80,170,255"]; // rojo, quien reta; azul, el rival
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const dibujo = (color, pose) => `./juegos/viaje/personajes/${QUIEN[color]}-${pose}.webp`;

/** El dragón en llamas detrás de quien gana (rojo si gana quien reta; azulado, el rival). Si no arranca, se queda el estadio. */
function Gloria({ src, lado }) {
  const v = React.useRef(null), [va, pon] = React.useState(false);
  React.useEffect(() => { const x = v.current; x.muted = true; x.play().then(() => pon(true)).catch(() => {}); return () => x.pause(); }, []);
  return <video ref={v} className={`vj-duelo__gloria es-${lado}${va ? " es-lista" : ""}`} src={src} muted loop playsInline preload="auto" />;
}

/** Detrás del lienzo: las dos mitades en foto fija y el dragón en llamas de quien gana.
 *  `d`: { a, b, fase: cartel (solo si no hay vídeo) | entra | tira | sale | empate | fin, turno (0 o 1), val: [de a, de b], ronda, ganador?, burla? } con `a` quien reta. */
export function DueloEscena({ d, plana }) {
  const gana = d.ganador == null ? null : d.ganador === d.a.id ? "izq" : "der";
  return (
    <div className="vj-duelo" aria-hidden="true">
      <Mitades />
      {gana && !quieto() && <Gloria src={`./juegos/viaje/cine-gloria${gana === "izq" ? "-roja" : ""}.mp4`} lado={gana} />}
      {plana && <Rayo />}
    </div>
  );
}

/** Uno de los dos rivales, en su esquina. */
function Rival({ d, i }) {
  const { fase, turno } = d, j = i ? d.b : d.a, hay = d.ganador != null, mio = d.ganador === j.id;
  const pose = hay ? (mio ? (d.burla && j.color !== "laca" ? "rie" : "triunfo") : "triste") : fase === "empate" ? "piensa" : fase === "tira" && turno !== i ? "frente" : fase === "sale" ? (turno === i ? "salto" : "frente") : "lanza";
  return (
    <div className={`vj-duelo__lado es-${i ? "der" : "izq"}${hay ? (mio ? " es-gana" : " es-pierde") : fase === "tira" ? (turno === i ? " es-tira" : " es-espera") : ""}`} style={{ "--aura": LADO[i] }}>
      <i className="vj-duelo__risco" /><img src={dibujo(j.color, pose)} alt="" />
    </div>
  );
}

const NUMERO = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis"];
/** Delante de los dados: los dos rivales, el sello, los nombres, lo que ha sacado cada uno y a quién le toca. */
export function DueloFrente({ d }) {
  const { fase, turno } = d, quien = turno ? d.b : d.a, g = d.ganador === d.a.id ? d.a : d.b, tu = (j) => j.nombre === "Tú";
  const lema = fase === "tira" ? (quien.cpu ? [`Tira ${quien.nombre}…`, "对手掷骰子"] : tu(quien) ? ["¡Tira tu dado!", "掷你的骰子！"] : [`¡Tira, ${quien.nombre}!`, "轮到你掷！"]) : fase === "empate" ? ["¡Empate! Otra vez", "平局！再来一次"] : fase === "fin" ? (tu(g) ? ["¡Ganas el duelo! +3", "你赢了！前进3格"] : [`¡Gana ${g.nombre}! +3`, "赢了！前进3格"]) : null;
  return (
    <div className={`vj-frente es-${fase}`} role="status">
      {fase !== "cartel" && <><Rival d={d} i={0} /><Rival d={d} i={1} /></>}
      {fase === "cartel" && <Versus a={d.a} b={d.b} solo />}
      {fase === "empate" && <><span className="vj-duelo__vs" key={fase + d.ronda} translate="no" aria-hidden="true"><b>平</b></span><i className="vj-duelo__golpe" key={`g${fase}${d.ronda}`} /></>}
      {fase === "fin" && <i className="vj-duelo__golpe" />}
      {lema && <p className={`vj-duelo__lema es-turno${d.turno ?? ""}`} key={lema[0]}><b>{lema[0].replace(/ \+3$/, "")}{/\+3$/.test(lema[0]) && <em> +3</em>}</b><i aria-hidden="true" /><span lang="zh-CN">{lema[1]}</span></p>}
      {fase !== "cartel" && [d.a, d.b].map((j, i) => <p key={i} className={`vj-duelo__nombre es-${i ? "der" : "izq"}`} style={{ "--aura": LADO[i] }}><b>{j.nombre}</b><span>{HEROES[j.color].mote}</span></p>)}
      {[0, 1].map((i) => d.val[i] && <p key={`v${i}${d.ronda}`} className={`vj-duelo__num es-${i ? "der" : "izq"}${fase === "fin" ? (d.val[i] > d.val[1 - i] ? " es-gana" : " es-pierde") : ""}`}><b>{d.val[i]}</b><span>{NUMERO[d.val[i]]}</span></p>)}
    </div>
  );
}
