import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { setDailyGoal } from "../../lib/gamification.js";
import CATALOGO from "../../data/modulos/catalog.json";
import PARADAS from "../../data/china-stops.json";
import { prefiereQuietud } from "../portada/vida.js";
import { DibujoBambu, DibujoFaroles, DibujoMotivo } from "./dibujos.jsx";
import { EscenaViaje, Farol, precargarMundo } from "./EscenaViaje.jsx";
import { Pasaporte } from "./Pasaporte.jsx";
import "../../styles/v34-marco-bienvenida.css";

// Bienvenida de las cuentas nuevas: al otro lado de la puerta, el Rey Mono prepara el viaje con tres preguntas.
// El motivo se pinta en el farol, el nivel trae el mundo donde se empieza y la meta enciende faroles; al final se
// sella el pasaporte y la nube despega hacia la Ruta. onDone(nivel) cierra la pantalla.
const MOTIVOS = [
  { clave: "examen", es: "Aprobar el examen", zh: "通过考试" },
  { clave: "trabajo", es: "Trabajo", zh: "工作" },
  { clave: "viaje", es: "Viajar", zh: "旅行" },
  { clave: "estudio", es: "Estudiar en España", zh: "去西班牙留学" },
  { clave: "cultura", es: "Cultura y ocio", zh: "文化娱乐" },
  { clave: "mente", es: "Ejercitar la mente", zh: "锻炼大脑" },
];
const NIVELES = [
  { es: "Empiezo de cero", zh: "零基础", nivel: "A1" },
  { es: "Conozco algunas palabras", zh: "会一些单词", nivel: "A1" },
  { es: "Puedo tener conversaciones básicas", zh: "能进行简单对话", nivel: "A2" },
  { es: "Hablo con soltura sobre muchos temas", zh: "能流利交流", nivel: "B1" },
  { es: "Preparo el B2", zh: "准备B2", nivel: "B2" },
];
const METAS = [
  { xp: 10, es: "Casual · 5 min/día", zh: "轻松" },
  { xp: 20, es: "Normal · 10 min/día", zh: "普通" },
  { xp: 30, es: "Serio · 15 min/día", zh: "认真" },
  { xp: 50, es: "Intenso · 20 min/día", zh: "高强度" },
];
const PREGUNTAS = [
  ["¿Para qué aprendes español?", "你为什么学西班牙语？"],
  ["¿Cuánto español sabes?", "你的西班牙语水平如何？"],
  ["¿Cuál es tu meta diaria?", "你的每日目标是什么？"],
];
// La Ruta de cada nivel empieza en la ciudad de su primera unidad
const paradaDe = (nivel) => {
  const { numero } = CATALOGO.find((m) => m.nivel === nivel);
  return PARADAS.find((p) => p.n === numero);
};
const guardar = () => {
  try {
    localStorage.setItem("ai-espanol:onboarded", "1");
  } catch {}
};

export default function Bienvenida({ onDone }) {
  const [paso, setPaso] = React.useState(0); // 0–2 preguntas · 3 pasaporte
  const [elegido, setElegido] = React.useState([null, null, null]);
  const [despega, setDespega] = React.useState(false);
  const refTitulo = React.useRef(null);
  const refFin = React.useRef(0);
  const [iMotivo, iNivel, iMeta] = elegido;
  const nivel = NIVELES[iNivel]?.nivel;
  const parada = nivel && paradaDe(nivel);
  const meta = METAS[iMeta];

  // Mientras está abierta, el resto de la app no recibe foco ni se desplaza
  React.useEffect(() => {
    const app = document.getElementById("root");
    const antes = document.documentElement.style.overflow;
    app?.setAttribute("inert", "");
    document.documentElement.style.overflow = "hidden";
    return () => {
      clearTimeout(refFin.current);
      app?.removeAttribute("inert");
      document.documentElement.style.overflow = antes;
    };
  }, []);
  React.useEffect(() => { refTitulo.current?.focus({ preventScroll: true }); }, [paso]);
  React.useEffect(() => { if (iMotivo !== null) precargarMundo("A1"); }, [iMotivo]);

  const elegir = (i) => setElegido((e) => e.map((v, k) => (k === paso ? i : v)));
  const atras = () => !despega && setPaso((p) => Math.max(0, p - 1));

  const despegar = () => {
    if (despega || prefiereQuietud()) return onDone(nivel);
    setDespega(true);
    refFin.current = setTimeout(() => {
      // La luz de la llegada se disipa ya sobre la Ruta
      const luz = document.createElement("div");
      luz.className = "mk34-bv-llegada";
      luz.addEventListener("animationend", () => luz.remove());
      setTimeout(() => luz.remove(), 1200);
      document.body.append(luz);
      onDone(nivel);
    }, 1450);
  };
  const seguir = (e) => {
    e.preventDefault();
    if (paso === 3) return despegar();
    if (elegido[paso] === null) return;
    if (paso === 2) {
      setDailyGoal(meta.xp);
      guardar();
    }
    setPaso(paso + 1);
  };
  const saltar = () => {
    guardar();
    onDone(nivel || "A1");
  };

  const dice = [
    iMotivo === null ? ["¡Has cruzado la puerta! Soy el Rey Mono", "你进门啦！我是美猴王"] : ["Tu deseo viaja en el farol", "你的心愿写在天灯上"],
    nivel ? [`Primera parada: ${parada.ciudad}`, `第一站：${parada.ciudadZh}`] : ["¿Desde dónde despegamos?", "我们从哪里出发？"],
    meta ? [`${meta.xp} XP al día, ¡hecho!`, `每天${meta.xp}经验，说定了！`] : ["Más meta, más faroles", "目标越高，天灯越多"],
    ["¡Sube a la nube!", "上筋斗云吧！"],
  ][paso];
  const opciones = [
    MOTIVOS.map((m) => ({ ...m, dibujo: <DibujoMotivo clave={m.clave} /> })),
    NIVELES.map((n, i) => ({ ...n, dibujo: <DibujoBambu alto={i} />, dato: n.nivel })),
    METAS.map((m, i) => ({ ...m, dibujo: <DibujoFaroles cuantos={i + 1} />, dato: `${m.xp} XP` })),
  ][paso];
  const hoy = React.useMemo(() => new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" }), []);

  return createPortal(
    <div className={`mk34-bv paso-${paso} ${despega ? "despega" : ""}`} role="dialog" aria-modal="true" aria-labelledby="mk34-bv-titulo">
      <EscenaViaje nivel={paso === 0 ? null : nivel} faroles={paso >= 2 && iMeta !== null ? iMeta + 1 : 0} despega={despega} />

      <div className="mk34-bv-hueco">
        <div className="mk34-bv-viajero">
          <img className="mk34-bv-nube" src="./theme/puerta/nube.webp" alt="" />
          <img key={elegido.join()} className={`mk34-bv-mono ${elegido.some((v) => v !== null) ? "brinca" : ""}`} src="./theme/bienvenida/mono.webp" alt="" draggable="false" fetchPriority="high" />
          <img className="mk34-bv-espalda" src="./theme/puerta/mono.webp" alt="" draggable="false" />
          <img className="mk34-bv-nube ante" src="./theme/puerta/nube.webp" alt="" />
          <Farol motivo={iMotivo === null ? null : MOTIVOS[iMotivo].clave} />
        </div>
        <p key={dice[0]} className="mk34-bv-dice" aria-live="polite">
          <b>{dice[0]}</b>
          <span lang="zh-Hans">{dice[1]}</span>
        </p>
        {paso === 3 && <Pasaporte motivo={MOTIVOS[iMotivo].clave} nivel={nivel} parada={parada} meta={meta.xp} hoy={hoy} />}
      </div>

      <form className="mk34-bv-hoja" onSubmit={seguir}>
        <header>
          {paso > 0 ? (
            <button type="button" className="mk34-bv-atras" onClick={atras} aria-label="Atrás · 返回"><ArrowLeftIcon size={22} aria-hidden="true" /></button>
          ) : <span />}
          <span className="mk34-bv-etapas" role="img" aria-label={paso < 3 ? `Pregunta ${paso + 1} de 3 · 第${paso + 1}题，共3题` : "Listo · 完成"}>
            {[0, 1, 2].map((i) => <i key={i} className={i < paso ? "hecha" : i === paso ? "ahora" : ""} />)}
          </span>
          {paso < 3 ? <button type="button" className="mk34-bv-saltar" onClick={saltar}>Saltar <span lang="zh-Hans">跳过</span></button> : <span />}
        </header>
        <h1 id="mk34-bv-titulo" ref={refTitulo} tabIndex={-1}>
          {paso < 3 ? PREGUNTAS[paso][0] : "Tu pasaporte está listo"}
          <small lang="zh-Hans">{paso < 3 ? PREGUNTAS[paso][1] : "你的护照准备好了"}</small>
        </h1>
        {paso < 3 ? (
          <div key={paso} className="mk34-bv-fichas" role="radiogroup" aria-labelledby="mk34-bv-titulo">
            {opciones.map((o, i) => (
              <label key={o.es} className="mk34-bv-ficha" style={{ "--i": i }}>
                <input type="radio" name={`bienvenida-${paso}`} checked={elegido[paso] === i} onChange={() => elegir(i)} />
                <span className="mk34-bv-disco">{o.dibujo}</span>
                <span className="mk34-bv-texto">
                  <b>{o.es}</b>
                  <span lang="zh-Hans">{o.zh}</span>
                </span>
                {o.dato && <em translate="no">{o.dato}</em>}
              </label>
            ))}
          </div>
        ) : (
          <p className="mk34-bv-resumen">
            {MOTIVOS[iMotivo].es} · {parada.ciudad} ({nivel}) · {meta.xp} XP al día
            <span lang="zh-Hans">{MOTIVOS[iMotivo].zh} · {parada.ciudadZh} · 每天{meta.xp}经验</span>
          </p>
        )}
        <button type="submit" className="mk34-bv-seguir" disabled={paso < 3 && elegido[paso] === null}>
          <span>{paso < 3 ? "Continuar" : "Despegar"} · <span lang="zh-Hans">{paso < 3 ? "继续" : "出发"}</span></span>
          <ArrowRightIcon size={20} aria-hidden="true" />
        </button>
      </form>
      <i className="mk34-bv-luz" />
    </div>,
    document.body
  );
}
