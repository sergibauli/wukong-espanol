// v60, v65 · Viaje del Rey Mono · el reto 战 es un duelo de dados en diagonal, sin preguntas: quien reta, abajo a la izquierda y cerca; el rival, arriba a la derecha y al fondo; cada uno con su dragón detrás, y fuego y hielo chocando entre los dos. Se cuenta como un combate por turnos: vida, golpe y caja de texto.
// El campo y la frontera son un shader (campo.js) en el lienzo de la montaña, que queda entre DueloEscena (detrás) y DueloFrente (delante). Sin WebGL los dibujan estas piezas.
import * as React from "react";
import "../../../styles/v67-viaje-duelo.css";
import { HEROES, QUIEN, cara } from "./personajes.js";
import { Ataque } from "./Ataque.jsx";
import { Cuerpo } from "./Cuerpo.jsx";
import { Grieta } from "./Grieta.jsx";
import { Versus } from "./Versus.jsx";
import { BOLAS, Elige, fotoOrbe } from "./Elige.jsx";
import { encaje, esAlta } from "./mundos.js";
import { Orbes } from "./orbes.js";

const LADO = ["255,120,40", "80,170,255"]; // rojo, quien reta; azul, el rival
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Detrás del lienzo: nada, o el campo entero si no hay WebGL.
 *  `d`: { a, b, fase: cartel (solo si no hay vídeo) | entra | ronda | tira | sale | choque | golpe | empate | fin, turno (0 o 1), val: [de a, de b], ronda, tanda, vida: [de a, de b], ganador?, ko?, burla? } con `a` quien reta. */
export function DueloEscena({ d, plana }) {
  return (
    <div className="vj-duelo" aria-hidden="true">
      {plana ? <Grieta mundos cede={d.vida ? d.vida[0] - d.vida[1] : 0} lucha={d.fase === "choque" || d.fase === "golpe"} /> : <i className="vj-mundos__noche" />}
    </div>
  );
}

/** El tamaño de la ventana, para saber dónde ha caído cada mundo. */
function useVentana() { const [v, pon] = React.useState([innerWidth, innerHeight]); React.useEffect(() => { const f = () => pon([innerWidth, innerHeight]); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []); return v; }
/** En apaisado, el sitio de la meseta de su mundo. */
const pisa = ([W, H], i) => { if (esAlta(W, H)) return {}; const e = encaje(W, H, i, false); return { "--mx": `${e.meseta[0] * 100}%`, "--my": `${e.meseta[1] * 100}%`, "--mw": `${e.w * W * 0.31}px` }; };
/** Lo que hace la bola sobre quien la eligió, en las láminas de ocho instantes del dueño: el loto que se abre y se deshace en pétalos (loto-abre) y la cúpula que para el golpe (escudo-golpe). `pasos`: segundo en que manda cada dibujo. */
const PODERES = { loto: { lamina: "loto-abre", lado: 512, pasos: [0, 0.16, 0.32, 0.5, 0.7, 0.95, 1.25, 1.62, 1.95], fija: 5 }, escudo: { lamina: "escudo-golpe", lado: 384, pasos: [0, 0.07, 0.15, 0.2, 0.34, 0.6, 1.2, 1.6, 1.95], fija: 2 } };
const LAMINAS = new Map(), lamina = (n) => { if (!LAMINAS.has(n)) { const i = new Image(); i.src = `./juegos/viaje/${n}.webp`; LAMINAS.set(n, i.decode().then(() => i).catch((e) => { LAMINAS.delete(n); throw e; })); } return LAMINAS.get(n); };
function Poder({ tipo, k }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    let r = 0, t0 = 0, vale = true; const { lamina: n, lado: L, pasos: P, fija } = PODERES[tipo], c = lienzo.current, x = c.getContext("2d"); c.width = c.height = L;
    lamina(n).then((i) => {
      if (!vale) return; const cuadro = (q, a) => { if (a > 0.01) { x.globalAlpha = a; x.drawImage(i, (q % 4) * L, (q >> 2) * L, L, L, 0, 0, L, L); } }; if (quieto()) return cuadro(fija, 1);
      const pinta = (ahora) => { t0 ||= ahora; const t = (ahora - t0) / 1000; x.clearRect(0, 0, L, L); if (!vale || t >= P[8]) return; let q = 7; while (q && P[q] > t) q--; const f = (t - P[q]) / (P[q + 1] - P[q]), s = f * f * (3 - 2 * f); cuadro(q, q > 5 ? 1 - s : 1); if (q < 7) cuadro(q + 1, s); r = requestAnimationFrame(pinta); };
      r = requestAnimationFrame(pinta);
    }).catch(() => {});
    return () => { vale = false; cancelAnimationFrame(r); };
  }, [tipo]);
  return <div className={`vj-poder es-${tipo} es-${k ? "hielo" : "fuego"}`} aria-hidden="true"><canvas ref={lienzo} /></div>;
}
/** Uno de los dos rivales, en su esquina. */
function Rival({ d, i }) {
  const ventana = useVentana();
  const [va, vb] = d.vida || [RONDAS, RONDAS], cede = i ? va - vb : vb - va; // el que va perdiendo retrocede hacia su esquina, y el otro avanza
  const { fase, turno } = d, j = i ? d.b : d.a, mio = d.ganador === j.id, fin = fase === "fin", ileso = fase === "golpe" && !mio && d.efecto?.quita === 0, herido = fase === "golpe" && !mio && !ileso;
  const pose = ileso ? "frente" : fin ? (mio ? (d.burla && j.color !== "laca" ? "rie" : "triunfo") : "triste") : herido ? "triste" : fase === "empate" ? "piensa" : fase === "elige" || (fase === "tira" && turno !== i) ? "frente" : fase === "sale" ? (turno === i ? "salto" : "frente") : "lanza";
  const estado = fin ? (mio ? "gana" : "pierde") : fase === "elige" ? "normal" : fase === "tira" ? (turno === i ? "tira" : "espera") : fase === "golpe" ? (mio ? (d.efecto?.quita === 0 ? "normal" : "remata") : ileso ? "normal" : d.ko ? "ko" : "herido") : fase === "choque" ? "ataca" : "normal"; // lo que hace su cuerpo (cuerpo.js)
  return (
    <div className={`vj-duelo__lado es-${i ? "der" : "izq"}${fin ? (mio ? " es-gana" : " es-pierde") : fase === "tira" ? (turno === i ? " es-tira" : " es-espera") : herido ? ` es-herido${d.ko ? " es-ko" : ""}` : fase === "choque" ? " es-ataca" : ""}`} style={{ "--aura": LADO[i], "--cede": i ? cede : -cede, ...pisa(ventana, i) }}>
      <i className="vj-duelo__risco" /><Cuerpo color={j.color} pose={pose} estado={estado} lado={i} clave={d.tanda} />
      {fase === "golpe" && !mio && d.efecto?.para && <Poder tipo="escudo" k={i} />}{fase === "golpe" && mio && !!d.efecto?.cura && <Poder tipo="loto" k={i} />}
    </div>
  );
}

/** Hay que ganar 3 rondas: es la vida de cada uno, en tres tramos. */
export const RONDAS = 3;
const NUEVAS = new Set(["yumimi", "mono"]); // su cara, sacada de los dibujos del combate
function Placa({ j, i, vida, gana, cae = 0, cura, orbe }) {
  return (
    <div className={`vj-placa es-${i ? "der" : "izq"} ${i ? "es-zafiro" : "es-fuego"}${vida === 1 && !gana ? " es-poca" : ""}${gana ? " es-campeon" : ""}`} style={{ "--aura": LADO[i] }}>
      <span className={`vj-cara es-${j.color}`}><img src={NUEVAS.has(QUIEN[j.color]) ? cara(j.color).replace(".webp", "-duelo.webp") : cara(j.color)} alt="" /></span>
      <p><b>{j.nombre}</b><span lang="zh-CN">{HEROES[j.color].mote}</span></p>
      <div className="vj-placa__vida" role="img" aria-label={`Vida de ${j.nombre}: ${vida} de ${RONDAS}`}>{Array.from({ length: RONDAS }, (_, n) => <i key={n} className={n < vida ? (cura && n === vida - 1 ? "es-cura" : "") : n < vida + cae ? "es-vacia es-cae" : "es-vacia"} />)}</div>
      {orbe && <img key={orbe} className="vj-placa__orbe" src={fotoOrbe(orbe, i)} alt={BOLAS[orbe].es[i]} />}
    </div>
  );
}

/** Lo que se lee abajo. Los carteles con letra vienen ya pintados con su letra (`dibujo`); los demás, el mismo marco sin letra (cartel-marco-*) y el texto encima. `premio`: el sello de las casillas ganadas. */
function Letrero({ texto: [es, zh], dibujo, lado, grande, premio }) {
  return <div className={`vj-caja ${lado ? "es-hielo" : "es-fuego"}${grande ? " es-grande" : ""}${premio ? " es-premio" : ""}`} role="status">{dibujo ? <img src={`./juegos/viaje/cartel-${dibujo}.webp`} alt={es} /> : <b className={es.length > 17 ? "es-larga" : ""}><span>{es}</span></b>}{premio && <em>+{premio}</em>}<i lang="zh-CN">{zh}</i></div>;
}

const NUMERO = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis"], CIFRA = "〇一二三四五六";
// El golpe se llama según lo que ha salido en el dado: [fuego, hielo]
const GOLPES = [[["Chispa", "火花"], ["Llamarada", "烈焰"], ["Tormenta de fuego", "火焰风暴"]], [["Escarcha", "寒霜"], ["Aliento helado", "冰息"], ["Ventisca", "暴风雪"]]], FURIA = ["¡Furia del dragón!", "神龙之怒！"];

/** Lo que cuenta la caja de abajo en cada momento: [español, chino]. */
function narra({ fase, turno, val, a, b, ganador, ronda, vida, efecto }) {
  const quien = turno ? b : a, tu = quien.nombre === "Tú", v = val[turno], g = ganador === b.id ? 1 : 0;
  if (fase === "entra") return ["Gana quien vence 3 rondas", "先赢三回合者胜"];
  if (fase === "ronda") return vida[0] === 1 && vida[1] === 1 ? ["¡Ronda decisiva!", "决胜回合！"] : [`Ronda ${ronda}`, `第${CIFRA[ronda]}回合`];
  if (fase === "tira") return quien.cpu ? [`Tira ${quien.nombre}…`, "对手掷骰子……"] : tu ? ["¡Tira tu dado!", "掷你的骰子！"] : [`¡Tira, ${quien.nombre}!`, "轮到你掷！"];
  if (fase === "sale") return [`${tu ? "Sacas" : `${quien.nombre} saca`} un ${NUMERO[v]}`, `掷出${CIFRA[v]}点`];
  if (fase === "elige") return [`Elige ${quien.nombre}…`, "对手选择法球……"];
  if (fase === "golpe" && efecto?.para) return ["¡El escudo aguanta!", "护盾挡住了！"];
  if (fase === "golpe" && efecto?.cura) return ["¡Loto! +1 vida", "莲花绽放，恢复1命！"];
  if (fase === "golpe") return val[g] > 5 ? FURIA : GOLPES[g][val[g] > 3 ? 2 : val[g] > 1 ? 1 : 0];
  return fase === "empate" ? ["¡Empate! Otra vez", "平局！再来一次"] : ["¡Fuego contra hielo!", "火与冰的对决！"];
}

/** Delante de los dados: los rivales, sus placas de vida, el choque de fuego y hielo y la caja que lo cuenta. */
export function DueloFrente({ d, alElegir }) {
  React.useEffect(() => { for (const n of ["cartel-marco-fuego", "cartel-marco-hielo", "cartel-choque", "cartel-tormenta", "cartel-furia", "cartel-ganas", "cartel-escudo", "cartel-loto", "cartel-empate", "num-fuego", "num-hielo"]) new Image().src = `./juegos/viaje/${n}.webp`; for (const p of Object.values(PODERES)) lamina(p.lamina).catch(() => {}); }, []); // que ningún letrero entre sin su marco
  const { fase, turno, val, vida = [RONDAS, RONDAS] } = d, g = d.ganador === d.a.id ? d.a : d.b, k = g === d.b ? 1 : 0, lucha = fase === "choque" || fase === "golpe" || fase === "empate";
  if (fase === "cartel") return <div className="vj-frente es-cartel"><Versus a={d.a} b={d.b} solo /></div>;
  const elige = fase === "elige" && d.lista, texto = fase !== "fin" && !elige && narra(d), lema = fase === "fin" && (g.nombre === "Tú" ? ["¡Ganas el duelo!", "你赢了！前进3格"] : [`¡Gana ${g.nombre}!`, "赢了！前进3格"]);
  return (
    <div className={`vj-frente es-${fase}`}>
      {lucha && !quieto() && <Ataque key={`c${d.tanda}`} val={val} calla={!!d.efecto && !d.efecto.quita && !d.efecto.para} />}
      <Rival d={d} i={0} /><Rival d={d} i={1} />
      {[d.a, d.b].map((j, i) => <Placa key={i} j={j} i={i} vida={vida[i]} gana={fase === "fin" && i === k} cae={fase === "golpe" && i !== k ? d.efecto?.quita ?? 1 : 0} cura={fase === "golpe" && i === k && d.efecto?.cura} orbe={fase !== "fin" && d.orbes?.[i]} />)}
      {(fase === "golpe" || fase === "empate") && <i className="vj-duelo__golpe" />}
      {[0, 1].map((i) => ((fase === "sale" && turno === i) || lucha) && <p key={`v${i}${d.tanda}`} className={`vj-duelo__num es-${i ? "der" : "izq"}${fase === "golpe" ? (i === k ? " es-gana" : " es-pierde") : ""}`} aria-hidden="true"><b style={{ "--n": val[i] - 1 }} /></p>)}
      {elige && <Elige key={`e${d.tanda}${turno}`} lista={d.lista} k={turno} alElegir={alElegir} />}
      {lema && <Letrero texto={lema} dibujo={lema[0] === "¡Ganas el duelo!" ? "ganas" : null} lado={k} grande premio={3} />}
      {texto && <Letrero key={`${fase}${turno}${d.tanda}`} texto={texto} dibujo={fase === "choque" ? "choque" : fase === "empate" ? "empate" : fase === "golpe" && d.efecto?.para ? "escudo" : fase === "golpe" && d.efecto?.cura ? "loto" : fase === "golpe" && k === 0 && !d.efecto?.para && !d.efecto?.cura ? (val[0] === 6 ? "furia" : val[0] > 3 ? "tormenta" : null) : null} lado={fase === "golpe" ? (d.efecto?.para ? 1 - k : k) : turno ?? 0} grande={fase === "golpe" || fase === "empate" || fase === "ronda"} />}
    </div>
  );
}
