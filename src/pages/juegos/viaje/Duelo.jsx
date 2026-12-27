// v60, v65 · Viaje del Rey Mono · el reto 战 es un duelo de dados en diagonal, sin preguntas: quien reta, abajo a la izquierda y cerca; el rival, arriba a la derecha y al fondo; cada uno con su dragón detrás, y fuego y hielo chocando entre los dos. Se cuenta como un combate por turnos: vida, golpe y caja de texto.
// El campo y la frontera son un shader (campo.js) en el lienzo de la montaña, que queda entre DueloEscena (detrás) y DueloFrente (delante). Sin WebGL los dibujan estas piezas.
import * as React from "react";
import "../../../styles/v67-viaje-duelo.css";
import { HEROES, QUIEN, cara } from "./personajes.js";
import { Ataque } from "./Ataque.jsx";
import { Cuerpo } from "./Cuerpo.jsx";
import { Grieta } from "./Grieta.jsx";
import { Versus } from "./Versus.jsx";

const LADO = ["255,120,40", "80,170,255"]; // rojo, quien reta; azul, el rival
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sin WebGL: el dragón de quien gana, atacando en su mitad (con WebGL lo pinta campo.js). Si no arranca, se queda el campo. */
function Gloria({ src, lado }) {
  const v = React.useRef(null), [va, pon] = React.useState(false);
  React.useEffect(() => { const x = v.current; x.muted = true; x.play().then(() => pon(true)).catch(() => {}); return () => x.pause(); }, []);
  return <video ref={v} className={`vj-duelo__gloria es-${lado}${va ? " es-lista" : ""}`} src={src} muted loop playsInline preload="auto" />;
}

/** Detrás del lienzo: nada, o el campo entero si no hay WebGL.
 *  `d`: { a, b, fase: cartel (solo si no hay vídeo) | entra | ronda | tira | sale | choque | golpe | empate | fin, turno (0 o 1), val: [de a, de b], ronda, tanda, vida: [de a, de b], ganador?, ko?, burla? } con `a` quien reta. */
export function DueloEscena({ d, plana }) {
  const gana = d.ganador == null ? null : d.ganador === d.a.id ? "izq" : "der";
  return (
    <div className="vj-duelo" aria-hidden="true">
      {plana ? <Grieta mundos cede={d.vida ? d.vida[0] - d.vida[1] : 0} lucha={d.fase === "choque" || d.fase === "golpe"} /> : <i className="vj-mundos__noche" />}
      {plana && gana && !quieto() && <Gloria src={`./juegos/viaje/cine-ataca-${gana === "izq" ? "rojo" : "azul"}.mp4`} lado={gana} />}
    </div>
  );
}

/** Uno de los dos rivales, en su esquina. */
function Rival({ d, i }) {
  const [va, vb] = d.vida || [RONDAS, RONDAS], cede = i ? va - vb : vb - va; // el que va perdiendo retrocede hacia su esquina, y el otro avanza
  const { fase, turno } = d, j = i ? d.b : d.a, mio = d.ganador === j.id, fin = fase === "fin", herido = fase === "golpe" && !mio;
  const pose = fin ? (mio ? (d.burla && j.color !== "laca" ? "rie" : "triunfo") : "triste") : herido ? "triste" : fase === "empate" ? "piensa" : fase === "tira" && turno !== i ? "frente" : fase === "sale" ? (turno === i ? "salto" : "frente") : "lanza";
  const estado = fin ? (mio ? "gana" : "pierde") : fase === "tira" ? (turno === i ? "tira" : "espera") : fase === "golpe" ? (mio ? "remata" : d.ko ? "ko" : "herido") : fase === "choque" ? "ataca" : "normal"; // lo que hace su cuerpo (cuerpo.js)
  return (
    <div className={`vj-duelo__lado es-${i ? "der" : "izq"}${fin ? (mio ? " es-gana" : " es-pierde") : fase === "tira" ? (turno === i ? " es-tira" : " es-espera") : herido ? ` es-herido${d.ko ? " es-ko" : ""}` : fase === "choque" ? " es-ataca" : ""}`} style={{ "--aura": LADO[i], "--cede": i ? cede : -cede }}>
      <i className="vj-duelo__risco" /><Cuerpo color={j.color} pose={pose} estado={estado} lado={i} clave={d.tanda} />
    </div>
  );
}

/** Hay que ganar 3 rondas: es la vida de cada uno, en tres tramos. */
export const RONDAS = 3;
function Placa({ j, i, vida, gana, cae }) {
  return (
    <div className={`vj-placa es-${i ? "der" : "izq"} ${i ? "es-zafiro" : "es-fuego"}${vida === 1 && !gana ? " es-poca" : ""}${gana ? " es-campeon" : ""}`} style={{ "--aura": LADO[i] }}>
      <span className={`vj-cara es-${j.color}`}><img src={cara(j.color)} alt="" /></span>
      <p><b>{j.nombre}</b><span lang="zh-CN">{HEROES[j.color].mote}</span></p>
      <div className="vj-placa__vida" role="img" aria-label={`Vida de ${j.nombre}: ${vida} de ${RONDAS}`}>{Array.from({ length: RONDAS }, (_, n) => <i key={n} className={n < vida ? "" : n === vida && cae ? "es-vacia es-cae" : "es-vacia"} />)}</div>
    </div>
  );
}

/** Lo que se lee abajo. Tres carteles vienen ya pintados con su letra (`dibujo`); los demás, el mismo marco sin letra (cartel-marco-*) y el texto encima. `premio`: el sello de las casillas ganadas. */
function Letrero({ texto: [es, zh], dibujo, lado, grande, premio }) {
  return <div className={`vj-caja ${lado ? "es-hielo" : "es-fuego"}${grande ? " es-grande" : ""}${premio ? " es-premio" : ""}`} role="status">{dibujo ? <img src={`./juegos/viaje/cartel-${dibujo}.webp`} alt={es} /> : <b className={es.length > 17 ? "es-larga" : ""}><span>{es}</span></b>}{premio && <em>+{premio}</em>}<i lang="zh-CN">{zh}</i></div>;
}

const NUMERO = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis"], CIFRA = "〇一二三四五六";
// El golpe se llama según lo que ha salido en el dado: [fuego, hielo]
const GOLPES = [[["Chispa", "火花"], ["Llamarada", "烈焰"], ["Tormenta de fuego", "火焰风暴"]], [["Escarcha", "寒霜"], ["Aliento helado", "冰息"], ["Ventisca", "暴风雪"]]], FURIA = ["¡Furia del dragón!", "神龙之怒！"];

/** Lo que cuenta la caja de abajo en cada momento: [español, chino]. */
function narra({ fase, turno, val, a, b, ganador, ronda, vida }) {
  const quien = turno ? b : a, tu = quien.nombre === "Tú", v = val[turno], g = ganador === b.id ? 1 : 0;
  if (fase === "entra") return ["Gana quien vence 3 rondas", "先赢三回合者胜"];
  if (fase === "ronda") return vida[0] === 1 && vida[1] === 1 ? ["¡Ronda decisiva!", "决胜回合！"] : [`Ronda ${ronda}`, `第${CIFRA[ronda]}回合`];
  if (fase === "tira") return quien.cpu ? [`Tira ${quien.nombre}…`, "对手掷骰子……"] : tu ? ["¡Tira tu dado!", "掷你的骰子！"] : [`¡Tira, ${quien.nombre}!`, "轮到你掷！"];
  if (fase === "sale") return [`${tu ? "Sacas" : `${quien.nombre} saca`} un ${NUMERO[v]}`, `掷出${CIFRA[v]}点`];
  if (fase === "golpe") return val[g] > 5 ? FURIA : GOLPES[g][val[g] > 3 ? 2 : val[g] > 1 ? 1 : 0];
  return fase === "empate" ? ["¡Empate! Otra vez", "平局！再来一次"] : ["¡Fuego contra hielo!", "火与冰的对决！"];
}

/** Delante de los dados: los rivales, sus placas de vida, el choque de fuego y hielo y la caja que lo cuenta. */
export function DueloFrente({ d }) {
  React.useEffect(() => { for (const n of ["cartel-marco-fuego", "cartel-marco-hielo", "cartel-choque", "cartel-tormenta", "cartel-furia", "num-fuego", "num-hielo"]) new Image().src = `./juegos/viaje/${n}.webp`; }, []); // que ningún letrero entre sin su marco
  const { fase, turno, val, vida = [RONDAS, RONDAS] } = d, g = d.ganador === d.a.id ? d.a : d.b, k = g === d.b ? 1 : 0, lucha = fase === "choque" || fase === "golpe" || fase === "empate";
  if (fase === "cartel") return <div className="vj-frente es-cartel"><Versus a={d.a} b={d.b} solo /></div>;
  const texto = fase !== "fin" && narra(d), lema = fase === "fin" && (g.nombre === "Tú" ? ["¡Ganas el duelo!", "你赢了！前进3格"] : [`¡Gana ${g.nombre}!`, "赢了！前进3格"]);
  return (
    <div className={`vj-frente es-${fase}`}>
      {lucha && !quieto() && <Ataque key={`c${d.tanda}`} val={val} />}
      <Rival d={d} i={0} /><Rival d={d} i={1} />
      {[d.a, d.b].map((j, i) => <Placa key={i} j={j} i={i} vida={vida[i]} gana={fase === "fin" && i === k} cae={fase === "golpe" && i !== k} />)}
      {(fase === "golpe" || fase === "empate") && <i className="vj-duelo__golpe" />}
      {[0, 1].map((i) => ((fase === "sale" && turno === i) || lucha) && <p key={`v${i}${d.tanda}`} className={`vj-duelo__num es-${i ? "der" : "izq"}${fase === "golpe" ? (i === k ? " es-gana" : " es-pierde") : ""}`} aria-hidden="true"><b style={{ "--n": val[i] - 1 }} /></p>)}
      {lema && <Letrero texto={lema} lado={k} grande premio={3} />}
      {texto && <Letrero key={`${fase}${turno}${d.tanda}`} texto={texto} dibujo={fase === "choque" ? "choque" : fase === "golpe" && k === 0 ? (val[0] === 6 ? "furia" : val[0] > 3 ? "tormenta" : null) : null} lado={fase === "golpe" ? k : turno ?? 0} grande={fase === "golpe" || fase === "empate" || fase === "ronda"} />}
    </div>
  );
}
