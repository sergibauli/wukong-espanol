// Minijuegos con las palabras de la clase: tarjetas, quiz y escribir. Viven sobre el papel de la sala (v34-unidades-salas.css, .mj-)
import * as React from "react";
import { Link } from "react-router";
import { BrainIcon, Gamepad2Icon, CreditCardIcon, KeyboardIcon } from "lucide-react";
import { noAccents } from "../../components/lesson/Ejercicios.jsx";

const barajar = (lista) => {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function Marcador({ children }) {
  return (
    <p className="mj-marcador" role="status">
      {children}
    </p>
  );
}

function Tarjetas({ palabras }) {
  const [mazo] = React.useState(() => barajar(palabras));
  const [i, setI] = React.useState(0);
  const [vuelta, setVuelta] = React.useState(false);
  const [cuenta, setCuenta] = React.useState({ si: 0, no: 0 });
  const x = mazo[i];
  const responder = (k) => {
    setCuenta((c) => ({ ...c, [k]: c[k] + 1 }));
    setVuelta(false);
    setI((n) => (n + 1) % mazo.length);
  };
  return (
    <>
      <Marcador>
        <b className="bien">✓ {cuenta.si}</b> <b className="mal">✗ {cuenta.no}</b> {i + 1} / {mazo.length}
      </Marcador>
      {/* La clave cambia con la palabra: la tarjeta nueva sale de cara, sin enseñar un instante su traducción */}
      <button type="button" key={i} className={`mj-tarjeta ${vuelta ? "vuelta" : ""}`} onClick={() => setVuelta((v) => !v)}>
        <span className="mj-cara" aria-hidden={vuelta}>
          <small>Español · 西班牙语</small>
          <strong lang="es">{x.espanol}</strong>
          <small>Toca para ver la traducción · 点击翻面</small>
        </span>
        <span className="mj-cara dorso" aria-hidden={!vuelta}>
          <small>Chino · 中文</small>
          <strong lang="zh">{x.chino}</strong>
          {x.ejemplo && <em lang="es">{x.ejemplo}</em>}
        </span>
      </button>
      <div className="mj-dos">
        <button type="button" className="un34u-btn claro" onClick={() => responder("no")}>
          <span>
            <b>No la sabía</b>
            <small lang="zh">不认识</small>
          </span>
        </button>
        <button type="button" className="un34u-btn" onClick={() => responder("si")}>
          <span>
            <b>La sabía</b>
            <small lang="zh">认识</small>
          </span>
        </button>
      </div>
    </>
  );
}

function Quiz({ palabras }) {
  const [mazo] = React.useState(() => barajar(palabras));
  const [i, setI] = React.useState(0);
  const [elegida, setElegida] = React.useState(null);
  const [puntos, setPuntos] = React.useState({ bien: 0, total: 0 });
  const x = mazo[i];
  // Ninguna otra opción puede significar lo mismo
  const opciones = React.useMemo(() => barajar([x.espanol, ...new Set(barajar(palabras.filter((p) => p.espanol !== x.espanol && p.chino !== x.chino)).map((p) => p.espanol))].slice(0, 4)), [x, palabras]);
  const elegir = (o) => {
    if (elegida) return;
    setElegida(o);
    setPuntos((p) => ({ bien: p.bien + (o === x.espanol ? 1 : 0), total: p.total + 1 }));
  };
  const siguiente = () => {
    setElegida(null);
    setI((n) => (n + 1) % mazo.length);
  };
  return (
    <>
      <Marcador>
        <b className="bien">
          ✓ {puntos.bien} / {puntos.total}
        </b>{" "}
        Pregunta {i + 1} / {mazo.length}
      </Marcador>
      <div className="mj-pregunta">
        <small>¿Cómo se dice en español? · 用西班牙语怎么说？</small>
        <strong lang="zh">{x.chino}</strong>
      </div>
      <div className="mj-opciones">
        {opciones.map((o) => (
          <button key={o} type="button" aria-disabled={Boolean(elegida)} className={!elegida ? "" : o === x.espanol ? "bien" : o === elegida ? "mal" : "fuera"} onClick={() => elegir(o)}>
            {o}
          </button>
        ))}
      </div>
      {elegida && (
        <div className="mj-resultado">
          <p role="status" className={elegida === x.espanol ? "bien" : "mal"}>
            {elegida === x.espanol ? "¡Correcto! · 正确！" : `Es «${x.espanol}» · 答错了`}
          </p>
          <button type="button" className="un34u-btn" onClick={siguiente}>
            <b>Siguiente · 下一题</b>
          </button>
        </div>
      )}
    </>
  );
}

function Escribir({ palabras }) {
  const [mazo] = React.useState(() => barajar(palabras));
  const [i, setI] = React.useState(0);
  const [texto, setTexto] = React.useState("");
  const [res, setRes] = React.useState(null);
  const [aciertos, setAciertos] = React.useState(0);
  const x = mazo[i];
  const enviar = (e) => {
    e.preventDefault();
    if (res) {
      setI((n) => (n + 1) % mazo.length);
      setTexto("");
      setRes(null);
      return;
    }
    if (!texto.trim()) return;
    // Como en las lecciones: ni los signos ni una tilde olvidada son un fallo (se enseña cómo se escribe)
    const ok = noAccents(texto) === noAccents(x.espanol);
    setRes(ok ? "bien" : "mal");
    if (ok) setAciertos((n) => n + 1);
  };
  return (
    <form onSubmit={enviar} className="mj-escribir">
      <Marcador>
        <b className="bien">✓ {aciertos}</b> {i + 1} / {mazo.length}
      </Marcador>
      <div className="mj-pregunta">
        <small>Escribe la palabra en español · 用西班牙语写</small>
        <strong lang="zh">{x.chino}</strong>
        <input value={texto} readOnly={Boolean(res)} onChange={(e) => setTexto(e.target.value)} lang="es" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder="Tu respuesta · 你的答案" aria-label="Tu respuesta · 你的答案" />
        {res && (
          <p role="status" className={res}>
            {res === "bien" ? "¡Bien!" : "La respuesta es"} <b lang="es">{x.espanol}</b>
          </p>
        )}
      </div>
      <button type="submit" className="un34u-btn" disabled={!texto.trim()}>
        <b>{res ? "Siguiente · 下一题" : "Comprobar · 检查"}</b>
      </button>
    </form>
  );
}

const JUEGOS = [
  { id: "tarjetas", es: "Tarjetas", zh: "翻卡片", Icono: CreditCardIcon, Juego: Tarjetas },
  { id: "quiz", es: "Quiz", zh: "选择题", Icono: BrainIcon, Juego: Quiz },
  { id: "escribir", es: "Escribir", zh: "写单词", Icono: KeyboardIcon, Juego: Escribir },
];

export default function ModuloJuegos({ vocabulario }) {
  const [abierto, setAbierto] = React.useState("tarjetas");
  const palabras = React.useMemo(() => vocabulario.filter((v) => v.espanol && v.chino), [vocabulario]);
  const { Juego } = JUEGOS.find((j) => j.id === abierto);
  return (
    <div className="mj">
      <h3>
        Juega con las {palabras.length} palabras de la clase <span lang="zh">用本课单词玩游戏</span>
      </h3>
      <div className="mj-juegos" role="group" aria-label="Juegos · 游戏">
        {JUEGOS.map(({ id, es, zh, Icono }) => (
          <button key={id} type="button" aria-pressed={id === abierto} onClick={() => setAbierto(id)}>
            <Icono size={22} aria-hidden="true" />
            <b>{es}</b>
            <small lang="zh">{zh}</small>
          </button>
        ))}
      </div>
      {palabras.length ? <Juego palabras={palabras} /> : <p className="un34u-vacio">Esta clase no tiene palabras · 本课没有单词</p>}
      <Link to="/juegos" className="un34u-btn claro">
        <Gamepad2Icon size={20} aria-hidden="true" />
        <b>Todos los juegos · 所有游戏</b>
      </Link>
    </div>
  );
}
