import * as React from "react";
import { Link } from "react-router";
import { SparklesIcon, Wand2Icon, ClockIcon, CheckIcon } from "lucide-react";
import { ExamRunner } from "../../components/exam/ExamRunner.jsx";
import { generateExam, saveExamResult } from "../../lib/examGenerator.js";
import { recordModuleScore, completeModule, recordClassScore, completeClass } from "../../lib/progress.js";
import { clasesDe } from "../../lib/clases.js";
// Hoja de esta sección: fuera del paquete inicial (auditoría 2026-11)
import "../../styles/v12-clases.css";

// Opciones de examen: el corto de una clase (solo su contenido) o el de la unidad entera (todas las clases)
const MODOS = {
  clase: { preguntas: [8, 12], porDefecto: 10 },
  unidad: { preguntas: [15, 25], porDefecto: 15 },
};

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

  React.useEffect(() => {
    // Al cambiar de clase en la página, el examen vuelve a la tarjeta de inicio
    setExam(null);
    setModo(modoPorDefecto);
    setPreguntas(MODOS[modoPorDefecto].porDefecto);
  }, [numero, clase, modoInicial]);

  const elegirModo = (m) => {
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
  const empezar = async () => {
    setCargando(true);
    setExam(await generar());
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
      <div className="cls-examen-run" style={{ fontFamily: "var(--ui-font)", color: "var(--ui-text)" }}>
        <ExamRunner
          key={exam.id}
          exam={exam}
          compact
          impresion={impresionDe(exam.config?.clase)}
          onRestart={empezar}
          onFinish={(r) => {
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
      </div>
    );
  }

  const opciones = [
    info && total > 1
      ? {
          key: "clase",
          sello: `第${info.n}课`,
          es: `Examen de la clase ${info.n}`,
          zh: `第${info.n}课小测验`,
          detalle: `${info.titulo}. Solo lo de esta clase.`,
          detalleZh: `${info.tituloChino} · 只考本课内容`,
        }
      : null,
    {
      key: "unidad",
      sello: "单元",
      es: "Examen de la unidad",
      zh: "单元考试",
      detalle: total > 1 ? `Las ${total} clases juntas: vocabulario, gramática, uso de la lengua y una lectura.` : "Vocabulario, gramática, uso de la lengua y una lectura.",
      detalleZh: total > 1 ? `全部${total}课的内容：词汇、语法、语言运用和阅读` : "词汇、语法、语言运用和阅读",
      nota: total > 1 && !clasesHechas ? "Mejor después de las clases · 建议先完成课程" : null,
    },
  ].filter(Boolean);

  return (
    <div className="un34u-prueba">
      <p className="un34u-pista">
        <b>Con 80 o más, completado.</b> Cada examen es distinto · <span lang="zh">80分以上即完成，每次都是新试卷</span>
      </p>
      <div className="un34u-prueba__tipos" role="radiogroup" aria-label="Tipo de examen · 考试类型">
        {opciones.map((o) => (
          <button key={o.key} type="button" role="radio" aria-checked={modo === o.key} onClick={() => elegirModo(o.key)}>
            <span className="un34u-prueba__sello" translate="no" aria-hidden="true">
              {o.sello}
            </span>
            <span>
              <b>{o.es}</b>
              <i lang="zh">{o.zh}</i>
              <small>{o.detalle}</small>
              <small lang="zh">{o.detalleZh}</small>
              {o.nota && <em>{o.nota}</em>}
            </span>
            <i className="un34u-prueba__marca" aria-hidden="true">
              {modo === o.key && <CheckIcon size={16} strokeWidth={3.5} />}
            </i>
          </button>
        ))}
      </div>
      <div className="un34u-prueba__largo" role="group" aria-label="Número de preguntas · 题数">
        {MODOS[modo].preguntas.map((n) => (
          <button key={n} type="button" aria-pressed={preguntas === n} onClick={() => setPreguntas(n)}>
            <b>{n} preguntas</b>
            <small>
              <ClockIcon size={14} aria-hidden="true" /> {Math.round(n * 1.3)} min · {n}题
            </small>
          </button>
        ))}
      </div>
      <button type="button" className="un34u-btn un34u-prueba__empezar" onClick={empezar} disabled={cargando}>
        <SparklesIcon size={20} aria-hidden="true" />
        <span>
          <b>{cargando ? "Generando…" : "Empezar examen"}</b>
          <small lang="zh">{cargando ? "生成中…" : "开始考试"}</small>
        </span>
      </button>
      <Link className="un34u-enlace" to="/examenes/generador">
        <Wand2Icon size={18} aria-hidden="true" /> Examen de varios módulos · 多单元
      </Link>
    </div>
  );
}
