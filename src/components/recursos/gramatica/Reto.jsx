// Mini reto: elegir, escribir u ordenar. Al resolverlo, avisa y las piezas se montan a la vez que el cerrojo.
import * as React from "react";
import { sfx, speak } from "../../lesson/fx.js";
import { chocar, entrar, Pieza } from "./piezas.jsx";

// El mismo nexo lleva la misma junta que en el esquema
const JUNTA = { que: "recta", donde: "redonda", quien: "redonda" };
const llano = (t) => t.toLowerCase().trim().replace(/[.,;:¿?¡!«»"]/g, "").replace(/\s+/g, " ");
const sinTilde = (t) => llano(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const barajar = (l, semilla, buenas) => { // mismo desorden para cada tema, y nunca una solución
  const r = l.map((t, i) => ({ t, i })); let s = semilla * 31 + 7;
  for (let i = r.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  for (let n = 0; n < l.length && buenas.some((b) => llano(b) === llano(r.map((x) => x.t).join(" "))); n++) r.push(r.shift());
  return r;
};

/** Qué hay que resolver: { tipo, respuesta, piezas, … } */
export function retoDe(tema, e) {
  if (tema.practice) {
    const { question, questionCn, answer } = tema.practice, op = question.match(/\(([^()]+ \/ [^()]+)\)/);
    return { tipo: op ? "elige" : "escribe", pregunta: op ? question.replace(` ${op[0]}`, "") : question, preguntaZh: op ? questionCn.replace(` ${op[0]}`, "") : questionCn, ops: op?.[1].split(" / "), respuesta: answer, acepta: e.acepta || [], piezas: e.montaje };
  }
  if (e.retoOido) return { tipo: "oido", pregunta: "Escucha y elige lo que oyes", preguntaZh: "听一听，选出听到的词", ops: e.retoOido, piezas: ["pe", "rr", "o"] };
  const ej = tema.examples[e.retoEj];
  return { tipo: "ordena", pregunta: "Monta la frase", preguntaZh: e.retoZh || ej.zh, respuesta: e.orden.join(" "), acepta: e.vale || [], trozos: e.orden, piezas: e.orden };
}

const Pregunta = ({ texto, hueco }) => texto.split("___").map((t, i, l) => <React.Fragment key={i}>{t}{i < l.length - 1 && <span className="greto__hueco">{hueco || <span className="re34-oculto">hueco</span>}</span>}</React.Fragment>);

export default function Reto({ reto, semilla, resuelto, onAcierto, onFallo, onOtra, onSiguiente }) {
  const [valor, setValor] = React.useState(""), [estado, setEstado] = React.useState(resuelto ? "bien" : ""), [vista, setVista] = React.useState(false), [puestos, setPuestos] = React.useState([]), [probadas, setProbadas] = React.useState([]);
  const [oida] = React.useState(() => (reto.tipo === "oido" ? reto.ops[Math.floor(Math.random() * 2)] : null));
  const caja = React.useRef(null), aviso = React.useRef("");
  const mezcla = React.useMemo(() => (reto.trozos ? barajar(reto.trozos, semilla, [reto.respuesta, ...reto.acepta]) : []), [reto, semilla]);
  const solucion = reto.tipo === "oido" ? oida : reto.respuesta;

  const acertar = (nota = "") => { aviso.current = nota; setEstado("bien"); onAcierto(); };
  const fallar = (texto) => {
    setEstado("mal"); sfx("bad");
    if (reto.tipo === "ordena") { // rebota la primera pieza mal puesta
      const bien = reto.trozos.map(llano), i = puestos.findIndex((x, n) => llano(mezcla[x].t) !== bien[n]);
      chocar(caja.current?.querySelector(".greto__banco"), Math.max(0, i), { sonido: false });
    }
    onFallo(reto.tipo === "ordena" ? null : texto);
  };
  const comprobar = (v) => {
    const buenas = [solucion, ...(reto.acepta || [])];
    if (!llano(v)) return;
    if (buenas.some((b) => llano(b) === llano(v))) return acertar();
    if (buenas.some((b) => sinTilde(b) === sinTilde(v))) return acertar(solucion);
    fallar(v.trim().slice(0, 24));
  };
  const elegir = (o) => { setValor(o); if (o === solucion) acertar(); else { setProbadas((p) => [...p, o]); fallar(o); } };
  const poner = (x) => { sfx("tap"); setEstado(""); setPuestos((p) => (p.includes(x) ? p.filter((q) => q !== x) : [...p, x])); };
  React.useEffect(() => { // con todas las piezas puestas se comprueba solo
    if (reto.tipo !== "ordena" || puestos.length !== mezcla.length || estado) return;
    comprobar(puestos.map((i) => mezcla[i].t).join(" "));
  }, [puestos]);
  React.useEffect(() => { if (puestos.length) entrar(caja.current?.querySelector(".greto__banco .gpz:last-of-type"), 22); }, [puestos.length]);

  if (estado === "bien") return (
    <section className="greto hecho" aria-live="polite">
      <div className="greto__cab"><h2>¡Encaja! <span lang="zh">严丝合缝</span></h2>
        {aviso.current && <p className="greto__tilde">Ojo con la tilde: <b lang="es">{aviso.current}</b> <span lang="zh">注意重音</span></p>}</div>
      <div className="greto__fila">
        <button type="button" className="gbtn" onClick={() => { setEstado(""); setValor(""); setPuestos([]); setProbadas([]); setVista(false); onOtra(); }}>Repetir <span lang="zh">再做一次</span></button>
        <button type="button" className="re34-principal" onClick={onSiguiente}>Siguiente tema <span lang="zh">下一个</span></button>
      </div>
    </section>
  );
  return (
    <section className={`greto ${estado}`} ref={caja}>
      <div className="greto__cab">
        <h2>Cierra el cerrojo <span lang="zh">合上鲁班锁</span></h2>
        <button type="button" className="gver-resp" aria-expanded={vista} onClick={() => setVista(!vista)}>{vista ? <>Ocultar <span lang="zh">隐藏</span></> : <>Ver respuesta <span lang="zh">看答案</span></>}</button>
      </div>
      <p className="greto__preg">{reto.tipo === "ordena" || reto.tipo === "oido" ? reto.pregunta : <Pregunta texto={reto.pregunta} hueco={valor} />} <span lang="zh">{reto.tipo === "ordena" || reto.tipo === "oido" ? reto.preguntaZh : reto.preguntaZh.split(/[:：]/)[0]}</span></p>
      {vista && <p className="greto__sol">{reto.tipo === "oido" ? <>Suena <b lang="es">{oida}</b></> : <b lang="es">{solucion}</b>}</p>}
      {reto.tipo === "escribe" && (
        <form className="greto__fila" onSubmit={(ev) => { ev.preventDefault(); comprobar(valor); }}>
          <input value={valor} onChange={(ev) => { setValor(ev.target.value); setEstado(""); }} lang="es" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck="false" enterKeyHint="done" aria-label="Tu respuesta · 你的答案" aria-invalid={estado === "mal"} placeholder="Escribe aquí · 在此输入" />
          <button className="re34-principal" disabled={!valor.trim()}>Encajar <span lang="zh">合上</span></button>
        </form>
      )}
      {(reto.tipo === "elige" || reto.tipo === "oido") && (
        <div className="greto__fila">
          {reto.tipo === "oido" && <button type="button" className="re34-principal" onClick={() => speak(oida, 0.8)}>Escuchar <span lang="zh">听</span></button>}
          {reto.ops.map((o) => <button key={o} type="button" className="gclau__op" disabled={probadas.includes(o)} onClick={() => elegir(o)}><Pieza t={o} r="laca" junta={JUNTA[o]} /></button>)}
        </div>
      )}
      {reto.tipo === "ordena" && (
        <>
          <div className="greto__banco" aria-label="Tu frase · 你的句子">{puestos.map((x, n) => <button type="button" key={x} onClick={() => poner(x)} aria-label={`Quitar «${mezcla[x].t}»`}><Pieza t={mezcla[x].t} r={["zitan", "laca", "miel", "nogal", "laton"][mezcla[x].i % 5]} ini={n === 0} fin={n === mezcla.length - 1} /></button>)}</div>
          <div className="greto__trozos">{mezcla.map((x, n) => <button type="button" key={n} className="gclau__op" disabled={puestos.includes(n)} onClick={() => poner(n)}><Pieza t={x.t} r={["zitan", "laca", "miel", "nogal", "laton"][x.i % 5]} /></button>)}</div>
        </>
      )}
      <p className="greto__aviso" role="status">{estado === "mal" && <>No encaja: prueba otra vez <span lang="zh">合不上，再试试</span></>}</p>
    </section>
  );
}
