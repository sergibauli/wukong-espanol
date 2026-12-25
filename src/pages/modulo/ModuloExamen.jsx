import * as React from "react";
import { Link } from "react-router";
import { SparklesIcon, Wand2Icon, ClockIcon, CheckIcon, PlayIcon } from "lucide-react";
import { PieSala } from "../../components/unidad/salas/PieSala.jsx";
import { ExamRunner } from "../../components/exam/ExamRunner.jsx";
import { generateExam, saveExamResult } from "../../lib/examGenerator.js";
import { recordModuleScore, completeModule, recordClassScore, completeClass } from "../../lib/progress.js";
import { clasesDe } from "../../lib/clases.js";
import { Puerta, EntradaExamen, ARTE } from "../../components/unidad/teatro/Puerta.jsx";
import { CartelNota } from "../../components/unidad/teatro/CartelNota.jsx";
import { quita } from "../../components/unidad/teatro/Escenario.jsx";
import { toca } from "../../components/unidad/teatro/sonidos.js";
import { conReintento } from "../../lib/perezosa.js";
// Hoja de esta sección: fuera del paquete inicial (auditoría 2026-11)
import "../../styles/v12-clases.css";
import "../../styles/v38-unidades-dialogos.css";

// Opciones de examen: el corto de una clase (solo su contenido) o el de la unidad entera (todas las clases)
const MODOS = {
  clase: { preguntas: [8, 12], porDefecto: 8 },
  unidad: { preguntas: [15, 25], porDefecto: 15 },
};

// Exámenes a medias, por clase: salir de la sala (o cambiar de puerta) no los pierde. Duran lo que dura la app abierta.
const A_MEDIAS = new Map();
const minutos = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, "0")}`;

/**
 * Examen automático: distinto cada vez.
 * - `clase` (1…n): por defecto, examen corto de esa clase; con 80 o más la clase queda completada.
 * - «Examen de la unidad»: todas las clases; con 80 o más la unidad (y todas sus clases) queda completada.
 * onTerminar(resultado, { modo, clase }) avisa a la página (p. ej. para ofrecer la clase siguiente).
 */
export default function ModuloExamen({ numero, moduloId, clase = null, modoInicial, onTerminar, clasesHechas = true }) {
  const clases = clasesDe(numero);
  const total = clases.length;
  const info = clase ? clases.find((c) => c.n === Number(clase)) : null;
  const modoPorDefecto = modoInicial === "unidad" || !(info && total > 1) ? "unidad" : "clase";
  const [modo, setModo] = React.useState(modoPorDefecto);
  const [preguntas, setPreguntas] = React.useState(MODOS[modoPorDefecto].porDefecto);
  const [exam, setExam] = React.useState(null);
  const [cargando, setCargando] = React.useState(false);
  const idModulo = moduloId || `modulo-${numero}`;
  const claveIntento = `${idModulo}#${clase || 0}`;
  const [medias, setMedias] = React.useState(() => A_MEDIAS.get(claveIntento) || null);

  React.useEffect(() => {
    // Al cambiar de clase en la página, el examen vuelve a la tarjeta de inicio
    setExam(null);
    setMedias(A_MEDIAS.get(claveIntento) || null);
    setModo(modoPorDefecto);
    setPreguntas(MODOS[modoPorDefecto].porDefecto);
  }, [numero, clase, modoInicial]);

  const elegirModo = (m) => {
    if (m !== modo) toca("sello");
    setModo(m);
    setPreguntas(MODOS[m].porDefecto);
  };

  const generar = () => {
    const deClase = modo === "clase" && info;
    return generateExam({
      modulos: [numero],
      clase: deClase ? info.n : undefined,
      total: preguntas,
      minutos: Math.round(preguntas * 1.3),
      // El examen corto de una clase no lleva lectura (se comería la mitad de las preguntas)
      conLectura: !deClase,
      seed: Math.floor(Math.random() * 1e9),
    });
  };
  const [fallo, setFallo] = React.useState(false);
  const [entra, setEntra] = React.useState(false); // la puerta se abre por encima del examen ya listo
  const empezar = async () => {
    setCargando(true);
    A_MEDIAS.delete(claveIntento);
    setMedias(null);
    setFallo(false);
    try {
      const nuevo = await conReintento(generar);
      setEntra(true);
      setExam(nuevo);
    } catch {
      setFallo(true); // sin red: se avisa y el botón vuelve a servir (se quedaba en «Generando…»)
    }
    setCargando(false);
  };
  // Datos de la portada impresa
  const impresionDe = (deClase) => ({
    tipo: deClase ? `Examen de la clase ${deClase}` : "Examen de la unidad",
    tipoZh: deClase ? `第${deClase}课小测验` : "单元考试",
    sello: deClase ? "课" : "单",
    codigo: `Unidad ${numero}${deClase ? ` · Clase ${deClase}` : ""}`,
  });

  if (exam) {
    const deClase = exam.config?.clase;
    return (
      <>
      {entra && <EntradaExamen alAcabar={() => setEntra(false)} />}
      <div className="un34u-cuerpo un34u-examen"><div className="cls-examen-run" style={{ fontFamily: "var(--ui-font)", color: "var(--ui-text)" }}>
        <ExamRunner
          key={exam.id}
          exam={exam}
          compact
          impresion={impresionDe(exam.config?.clase)}
          intento={medias?.exam === exam ? medias.avance : undefined}
          onAvance={(avance) => A_MEDIAS.set(claveIntento, { exam, avance })}
          onRestart={empezar}
          cartel={(x) => <CartelNota {...x} titulo={exam.titulo} deClase={deClase} />}
          onFinish={(r) => {
            A_MEDIAS.delete(claveIntento);
            if (deClase) {
              recordClassScore(idModulo, deClase, r.nota, total);
              if (r.nota >= 80) completeClass(idModulo, deClase, r.nota, total);
            } else {
              recordModuleScore(idModulo, r.nota);
              if (r.nota >= 80) completeModule(idModulo, r.nota);
            }
            saveExamResult({ fecha: new Date().toISOString(), titulo: exam.titulo, nota: r.nota, total: r.total, aciertos: r.aciertos, config: exam.config });
            onTerminar?.(r, { modo: deClase ? "clase" : "unidad", clase: deClase || null });
          }}
        />
      </div></div>
      </>
    );
  }

  const opciones = [
    info && total > 1
      ? {
          key: "clase",
          sello: `第${info.n}课`,
          es: `Examen de la clase\u00a0${info.n}`,
          zh: `第${info.n}课小测验`,
          detalle: info.titulo,
          detalleZh: info.tituloChino,
        }
      : null,
    {
      key: "unidad",
      sello: "单元",
      es: "Examen de la unidad",
      zh: "单元考试",
      detalle: total > 1 ? `Las ${total} clases juntas, con una lectura` : "Todo el contenido, con una lectura",
      detalleZh: total > 1 ? `全部${total}课，含阅读` : "全部内容，含阅读",
      nota: total > 1 && !clasesHechas ? { es: "Mejor después de las clases", zh: "建议先完成课程" } : null,
    },
  ].filter(Boolean);

  if (medias) {
    const { avance, exam: previo } = medias;
    const total = previo.preguntas.length + (previo.lectura?.preguntas.length || 0);
    const hechas = Object.values(avance.answers).filter((v) => v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && !v.length)).length;
    const deClase = previo.config?.clase;
    return (
      <>
        <div className="un34u-cuerpo un38d-examen es-medias">
          <Puerta estado="entornada" />
          <div className="un34u-medias">
            <h3>
              Tienes un examen a medias <span lang="zh">你有一份未完成的考试</span>
            </h3>
            <p>
              {deClase ? `Examen de la clase ${deClase}` : "Examen de la unidad"} · {hechas} de {total} respondidas · quedan {minutos(avance.secondsLeft)}
            </p>
            <i aria-hidden="true">
              <b style={{ transform: `scaleX(${total ? hechas / total : 0})` }} />
            </i>
            <button
              type="button"
              className="un34u-enlace"
              onClick={() => {
                A_MEDIAS.delete(claveIntento);
                setMedias(null);
              }}
            >
              <span>
                Descartarlo y elegir otro <span lang="zh">放弃，重新选择</span>
              </span>
            </button>
          </div>
        </div>
        <PieSala accion={{ es: "Continuar examen", zh: "继续考试", icono: <PlayIcon size={20} fill="currentColor" aria-hidden="true" />, ir: () => (setEntra(true), setExam(previo)) }} />
      </>
    );
  }

  return (
    <>
    <div className="un34u-cuerpo un38d-examen">
    <Puerta />
    <div className="un34u-prueba un38d-prueba">
      <div className="un38d-sellos" role="radiogroup" aria-label="Tipo de examen · 考试类型" data-n={opciones.length}>
        {opciones.map((o) => (
          <button key={o.key} type="button" role="radio" aria-checked={modo === o.key} onClick={() => elegirModo(o.key)}>
            <img src={`${ARTE}sello-${o.key}.webp`} alt="" width="120" height="166" draggable="false" onError={quita} />
            <span>
              <b>{o.es}</b>
              <i lang="zh">{o.zh}</i>
              <small>{o.detalle}</small>
              <small lang="zh">{o.detalleZh}</small>
              {o.nota && (
                <em>
                  {o.nota.es} <span lang="zh">{o.nota.zh}</span>
                </em>
              )}
            </span>
            <i className="un38d-marca" aria-hidden="true">
              {modo === o.key && <CheckIcon size={16} strokeWidth={3.5} />}
            </i>
          </button>
        ))}
      </div>
      <div className="un38d-inciensos" role="group" aria-label="Número de preguntas · 题数">
        {MODOS[modo].preguntas.map((n, k) => (
          <button key={n} type="button" aria-pressed={preguntas === n} onClick={() => setPreguntas(n)}>
            <span className="un38d-incienso" data-largo={k > 0 || undefined} aria-hidden="true">
              <img src={`${ARTE}incienso-${k ? "largo" : "corto"}.webp`} alt="" width="62" height="131" draggable="false" onError={quita} />
              <i />
              <i />
            </span>
            <span>
              <b>{n} preguntas</b>
              <small>
                <ClockIcon size={14} aria-hidden="true" /> {Math.round(n * 1.3)} min · {n} 题
              </small>
            </span>
          </button>
        ))}
      </div>
      {fallo && (
        <p className="un34u-pista" role="alert">
          <b>No se ha podido preparar el examen.</b> Comprueba la conexión y vuelve a pulsar «Empezar» · <span lang="zh">试卷加载失败，请检查网络后重试</span>
        </p>
      )}
      <p className="un34u-pista">
        <b>Con 80 o más, completado.</b> Cada examen es distinto · <span lang="zh">80分以上即完成，每次都是新试卷</span>
        {opciones.map((o) => o.nota && o.key === modo && (
          <b key={o.key} className="un38d-aviso">
            {o.nota.es} · <span lang="zh">{o.nota.zh}</span>
          </b>
        ))}
      </p>
      <Link className="un34u-enlace" to="/examenes/generador">
        <Wand2Icon size={18} aria-hidden="true" /> Examen de varios módulos · 多单元
      </Link>
    </div>
    </div>
    <PieSala
      accion={{
        es: cargando ? "Generando…" : "Empezar examen",
        zh: cargando ? "生成中…" : "开始考试",
        icono: <SparklesIcon size={20} aria-hidden="true" />,
        ir: empezar,
        off: cargando,
      }}
    />
    </>
  );
}
