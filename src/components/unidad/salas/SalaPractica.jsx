// v34 · Práctica: ejercicios (con los tipos a elegir), producción escrita y oral, y los juegos con las palabras de la clase.
import * as React from "react";
import { Link } from "react-router";
import { CheckIcon, PlayIcon, SparklesIcon, MicIcon, PenLineIcon } from "lucide-react";
import { Tesoro, TESOROS, actua, useDesfile } from "../Tesoro.jsx";
import { suena } from "../guia/sonidos.js";
import { PRACTICE_TYPES } from "../../../lib/lessons.js";
import { GAMES, isReadyGame } from "../../../pages/juegos/JuegosHubPage.jsx";
import { u as useCorrection, C as CorrectionCard } from "../../CorrectionDisplay.jsx";
import { PieSala, Segmentos } from "./PieSala.jsx";

const PARTES = [
  { id: "ejercicios", es: "Ejercicios", zh: "练习" },
  { id: "produccion", es: "Producción", zh: "写作与口语" },
  { id: "juegos", es: "Juegos", zh: "游戏" },
];

function Tipos({ mod, tipos, setTipos }) {
  const caja = useDesfile("button[aria-pressed=true]");
  return (
    <div ref={caja} className="un38s-nichos" role="group" aria-label="Tipos de ejercicio · 题型">
      {PRACTICE_TYPES.filter((t) => (mod.ejercicios?.[t.key] || []).length).map((t) => {
        const on = tipos.includes(t.key);
        const alternar = (e) => {
          suena(on ? "puerta" : "soldar");
          if (!on) actua(e.currentTarget);
          setTipos((l) => (on ? l.filter((x) => x !== t.key) : [...l, t.key]));
        };
        return (
          <button key={t.key} type="button" aria-pressed={on} onClick={alternar} onPointerEnter={(e) => e.pointerType === "mouse" && on && actua(e.currentTarget)}>
            <span className="un38s-nicho" aria-hidden="true">
              <Tesoro de={t.key} />
              <s />
              <s />
              <i>{on && <CheckIcon size={17} strokeWidth={4} />}</i>
            </span>
            <span className="un38s-placa">
              <b>{t.es}</b>
              <small>
                <span lang="zh">{t.zh}</span> · {(mod.ejercicios[t.key] || []).length}
              </small>
              <em>
                {TESOROS[t.key].es} <span lang="zh">{TESOROS[t.key].zh}</span>
              </em>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Producción de la unidad: redacción corregida como en el DELE y tarea oral con el examinador IA
const PALABRAS = { A1: [30, 50], A2: [60, 80], B1: [100, 150], B2: [150, 180] };
function useProduccion(mod, nivel) {
  const { correctText, isCorrecting } = useCorrection();
  const [txt, setTxt] = React.useState("");
  const [res, setRes] = React.useState(null);
  const tema = String(mod.titulo || "").split(" - ")[0];
  const puntos = [...(mod.teoria || []).slice(0, 3).map((t) => `Usa: ${t.titulo}`), "Usa al menos 5 palabras del vocabulario de la unidad"];
  const [min, max] = PALABRAS[nivel] || PALABRAS.A2;
  const enunciado = `Escribe un texto sobre «${tema}» con lo que has aprendido en esta unidad (${min}-${max} palabras).`;
  const palabras = (txt.match(/[\p{L}\p{N}]+/gu) || []).length;
  const corregir = async () => {
    const r = await correctText(txt, "escritura", nivel, `${tema}. ${enunciado}`, { nivel, puntosGuia: puntos, minPalabras: min, maxPalabras: max });
    setRes(r?.data || null);
  };
  const oral = `/examinador-oral?nivel=${nivel}&tema=${encodeURIComponent(tema)}&tarea=${encodeURIComponent(`Monólogo sobre la unidad «${tema}»`)}&puntos=${encodeURIComponent(JSON.stringify(puntos))}`;
  return { txt, setTxt, res, tema, puntos, min, max, enunciado, palabras, corregir, corrigiendo: isCorrecting, oral };
}

function Produccion({ p }) {
  return (
    <div className="un34u-produccion">
      <section>
        <h3>
          <PenLineIcon size={20} aria-hidden="true" /> Expresión escrita · <span lang="zh">写作</span>
        </h3>
        <p>{p.enunciado}</p>
        <ul>
          {p.puntos.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <textarea value={p.txt} onChange={(e) => p.setTxt(e.target.value)} rows={6} placeholder="Escribe aquí · 在此写作" aria-label="Tu texto · 你的作文" />
        <span className={`un34u-contador ${p.palabras >= p.min && p.palabras <= p.max ? "ok" : ""}`}>
          {p.palabras} / {p.min}–{p.max} palabras
        </span>
        {p.res && <CorrectionCard data={p.res} />}
      </section>
      <section>
        <h3>
          <MicIcon size={20} aria-hidden="true" /> Expresión oral · <span lang="zh">口语</span>
        </h3>
        <p>Habla sobre «{p.tema}»: preparación, monólogo y preguntas del entrevistador, corregido con los criterios del examen.</p>
        <Link className="un34u-btn claro" to={p.oral}>
          <span>
            <b>Empezar con el examinador</b>
            <small lang="zh">开始口语考试</small>
          </span>
        </Link>
      </section>
    </div>
  );
}

function Juegos({ numero, clase }) {
  return (
    <div className="un34u-juegos">
      {/* Solo juegos que usan la unidad: Palacio de las palabras es libre (todo el diccionario) y se juega desde el pabellón */}
      {[...GAMES]
        .filter((g) => g.path !== "/juegos/palacio-palabras")
        .sort((a, b) => isReadyGame(b) - isReadyGame(a))
        .map((g) => {
          const Icono = g.icon;
          const dentro = (
            <>
              <span style={{ background: g.gradient }} aria-hidden="true">
                <Icono size={26} color="#fff" />
              </span>
              <b>{g.name}</b>
              {!isReadyGame(g) && <small>Próximamente · 即将推出</small>}
            </>
          );
          return isReadyGame(g) ? (
            <Link key={g.id} to={`${g.path}?m=${numero}&clase=${clase}`}>
              {dentro}
            </Link>
          ) : (
            <div key={g.id} className="cerrado" aria-disabled="true">
              {dentro}
            </div>
          );
        })}
    </div>
  );
}

export function SalaPractica({ mod, nivel, numero, clase, tipos, setTipos, reto, onPracticar, onReto, siguiente }) {
  const [parte, setParte] = React.useState("ejercicios");
  const produccion = useProduccion(mod, nivel);
  const elegidos = tipos.reduce((n, k) => n + (mod.ejercicios?.[k] || []).length, 0);
  return (
    <>
      <div className="un34u-herramientas">
        <Segmentos opciones={PARTES} valor={parte} onCambio={setParte} etiqueta="Partes de la práctica · 练习部分" />
      </div>
      <div className={`un34u-cuerpo un34u-${parte === "juegos" ? "partida" : parte === "ejercicios" ? "ejercicios" : "taller"}`} key={parte}>
        {parte === "ejercicios" && (
          <>
            <p className="un34u-pista">
              <b>{elegidos} ejercicios elegidos</b>
              <span>
                {" "}
                · cambian de orden en cada intento · <span lang="zh">每次顺序都不同</span>
              </span>
            </p>
            <Tipos mod={mod} tipos={tipos} setTipos={setTipos} />
            <button type="button" className="un34u-reto" disabled={reto} onClick={onReto}>
              <SparklesIcon size={22} aria-hidden="true" />
              <span>
                <b>{reto ? "Creando preguntas…" : "Reto nuevo"}</b>
                <small>{reto ? "正在出题…" : "Preguntas inéditas de la unidad · 新挑战"}</small>
              </span>
            </button>
          </>
        )}
        {parte === "produccion" && <Produccion p={produccion} />}
        {parte === "juegos" && <Juegos numero={numero} clase={clase} />}
      </div>
      {parte === "ejercicios" ? (
        <PieSala accion={{ es: "Practicar ahora", zh: "开始练习", icono: <PlayIcon size={20} fill="currentColor" aria-hidden="true" />, ir: onPracticar, off: !elegidos }} />
      ) : parte === "produccion" ? (
        <PieSala accion={{ es: produccion.corrigiendo ? "Corrigiendo…" : "Corregir como en el examen", zh: "按考试标准批改", icono: <CheckIcon size={20} strokeWidth={3} aria-hidden="true" />, ir: produccion.corregir, off: produccion.corrigiendo || !produccion.txt.trim() }} />
      ) : (
        <PieSala accion={{ es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir }} />
      )}
    </>
  );
}
