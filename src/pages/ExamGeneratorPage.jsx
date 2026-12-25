import * as React from "react";
import { useSearchParams, Link } from "react-router";
import { Share2Icon, ClipboardCheckIcon, ShuffleIcon, CheckIcon, TrophyIcon, LogOutIcon, RotateCcwIcon, ChevronRightIcon, VibrateIcon, ScrollTextIcon, LayersIcon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { ExamRunner } from "../components/exam/ExamRunner.jsx";
import { ElegirUnidades } from "../components/dele/ElegirUnidades.jsx";
import { COLOR_NIVEL, LETRA_DESTREZA, TuboPalillos, palillosDe, puedeVolar } from "../components/dele/TuboPalillos.jsx";
import { generateExam, loadAllModules, SKILLS, encodeExamConfig, decodeExamConfig, loadExamHistory, saveExamResult } from "../lib/examGenerator.js";
import { nivelAlumno } from "../lib/memoriaDele.js";
import { skillStats } from "../lib/progresoDele.js";
import { getModuleProgress } from "../lib/progress.js";
import { useCapaAtras } from "../lib/capaAtras.js";
import { useCampus } from "../lib/campus.jsx";
import CATALOG from "../data/modulos/catalog.json";
import "../styles/v34-dele-generador.css";
import "../styles/v36-herramientas.css";

const LEVELS = ["A1", "A2", "B1", "B2"];
const PRESETS = [
  { key: "rapido", es: "Test rápido", zh: "快速测试", total: 10, minutos: 10, conLectura: false },
  { key: "estandar", es: "Estándar", zh: "标准考试", total: 25, minutos: 30, conLectura: true },
  { key: "simulacro", es: "Simulacro", zh: "模拟考试", total: 40, minutos: 50, conLectura: true },
];
const TOPE_VUELO = 1450; // por si el 3D se queda sin fotogramas: nunca se espera más
const deNivel = (nivel) => CATALOG.filter((m) => m.nivel === nivel).map((m) => m.numero);
const empezados = () => {
  const progress = getModuleProgress();
  return CATALOG.filter((m) => progress[`modulo-${m.numero}`]?.completed || progress[`modulo-${m.numero}`]?.lastVisited).map((m) => m.numero);
};
// El examen que le conviene: su nivel, sus unidades empezadas y lo que menos acierta de lo que este generador pregunta. null: alumno nuevo
const EN_GENERADOR = { vocabulario: "vocabulario", gramatica: "gramatica", lectura: "comprension" };
const unidadesDe = (nivel) => {
  const suyas = deNivel(nivel), mias = empezados().filter((n) => suyas.includes(n));
  return mias.length ? mias : suyas.slice(0, 5);
};
function paraMi() {
  const nivel = nivelAlumno();
  if (!nivel) return null;
  const st = skillStats(nivel);
  const con = Object.keys(EN_GENERADOR).filter((k) => st[k].pct !== null && st[k].n >= 8).sort((a, b) => st[a].pct - st[b].pct);
  const floja = con.length > 1 && st[con[0]].pct < 80 && st[con[0]].pct < st[con.at(-1)].pct ? con[0] : null;
  const lee = floja === "lectura";
  return { nivel, floja, pct: floja && st[floja].pct, modulos: unidadesDe(nivel), preset: lee ? "estandar" : "rapido", skills: !floja ? Object.keys(SKILLS) : lee ? ["comprension", "uso"] : [EN_GENERADOR[floja]] };
}
const BREVE = { vocabulario: ["Vocabulario", "词汇"], gramatica: ["Gramática", "语法"], uso: ["Uso", "运用"], comprension: ["Lectura", "阅读"] };
const cuenta = (exam) => (exam.lectura?.preguntas.length || 0) + exam.preguntas.length;

export default function ExamGeneratorPage() {
  const [params] = useSearchParams();
  const { role, createHomework } = useCampus();
  const [selected, setSelected] = React.useState(() => unidadesDe(nivelAlumno() || "A1"));
  const [mio] = React.useState(paraMi);
  const [skills, setSkills] = React.useState(Object.keys(SKILLS));
  const [preset, setPreset] = React.useState("estandar");
  const [exam, setExam] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [fallo, setFallo] = React.useState(false);
  const [copied, setCopied] = React.useState("");
  const [history, setHistory] = React.useState(loadExamHistory);
  const [vista, setVista] = React.useState("preparar");
  const [hoja, setHoja] = React.useState(false);
  const [agitado, setAgitado] = React.useState(0);
  const [vuelo, setVuelo] = React.useState(null);
  const sinEntregar = React.useRef(0); // respuestas del examen en marcha: salir avisa antes de perderlas
  const pantalla = React.useRef(null);
  const llegar = React.useRef(null);
  const previas = React.useRef({}); // unidades que había de cada nivel antes de quitarlo
  const vivo = React.useRef(true);
  React.useEffect(() => { vivo.current = true; return () => { vivo.current = false; llegar.current?.(); }; }, []);
  const cerrarHoja = React.useCallback(() => setHoja(false), []);

  // El enlace abre su examen una sola vez: ir y volver por el historial no lo carga otra vez encima de otro
  const abierto = React.useRef(null);
  const shared = params.get("c");
  React.useEffect(() => {
    if (!shared || abierto.current === shared) return;
    abierto.current = shared;
    const cfg = decodeExamConfig(shared);
    if (cfg?.modulos?.length) {
      setLoading(true);
      generateExam(cfg).then(setExam, () => setFallo(true)).finally(() => setLoading(false));
    }
  }, [shared]);

  const currentPreset = PRESETS.find((item) => item.key === preset);
  const porNivel = Object.fromEntries(LEVELS.map((n) => [n, CATALOG.filter((m) => m.nivel === n && selected.includes(m.numero)).length]));
  const levels = LEVELS.filter((n) => porNivel[n]);
  const primero = levels[0] || "A1";
  // La lectura solo entra en los formatos que la llevan; sola, son las 4 preguntas de un texto
  const efectivas = skills.filter((k) => k !== "comprension" || currentPreset.conLectura);
  const soloLectura = efectivas.length === 1 && efectivas[0] === "comprension";
  const total = soloLectura ? 4 : currentPreset.total;
  const listo = selected.length > 0 && efectivas.length > 0;
  const palillos = palillosDe({ porNivel, destrezas: efectivas, total: listo ? total : 0 });
  const reparto = levels.map((n) => [n, palillos.filter((c) => c.nivel === n).reduce((a, c) => a + c.n, 0)]);
  const mios = empezados().length;

  const buildConfig = (overrides = {}) => ({
    modulos: selected,
    total: currentPreset.total,
    minutos: currentPreset.minutos,
    conLectura: currentPreset.conLectura,
    skills,
    seed: Math.floor(Math.random() * 1e9),
    ...overrides,
  });

  // El tubo se vuelca y un palillo trae el examen escrito. Un toque o una tecla lo saltan.
  const volar = (generated) =>
    new Promise((fin) => {
      if (!puedeVolar(pantalla.current)) return fin();
      window.scrollTo({ top: 0, behavior: "instant" });
      const acabar = (e) => {
        if (e?.repeat) return; // la tecla con la que se pulsó «Generar» sigue bajada
        clearTimeout(tope);
        document.removeEventListener("pointerdown", acabar, true);
        document.removeEventListener("keydown", acabar, true);
        llegar.current = null;
        fin();
      };
      const tope = setTimeout(acabar, TOPE_VUELO);
      document.addEventListener("pointerdown", acabar, true);
      document.addEventListener("keydown", acabar, true);
      llegar.current = acabar;
      setVuelo({ id: Date.now(), niveles: generated.niveles, total: cuenta(generated), minutos: generated.minutos,
        destrezas: Object.keys(SKILLS).filter((k) => (k === "comprension" && generated.lectura) || generated.preguntas.some((q) => q.skill === k)) });
    });

  const start = async (overrides) => {
    const cfg = buildConfig(overrides);
    if (!cfg.modulos.length || loading) return;
    setFallo(false);
    setLoading(true);
    try {
      const generated = await generateExam(cfg);
      if (!exam) await volar(generated);
      if (!vivo.current) return;
      setExam(generated);
      window.scrollTo({ top: 0, behavior: exam ? "smooth" : "instant" });
    } catch {
      setFallo(true);
    }
    setVuelo(null);
    setLoading(false);
  };

  const smart = (kind) => {
    if (kind === "completados") {
      const done = empezados();
      const mods = done.length ? done : CATALOG.slice(0, 3).map((m) => m.numero);
      setSelected(mods);
      start({ modulos: mods });
    } else {
      const mods = deNivel(primero);
      setSelected(mods);
      setPreset("simulacro");
      start({ modulos: mods, total: 40, minutos: 50, conLectura: true, titulo: `Simulacro ${primero}` });
    }
  };

  const empezarElMio = () => {
    const p = PRESETS.find((x) => x.key === mio.preset);
    setSelected(mio.modulos);
    setSkills(mio.skills);
    setPreset(mio.preset);
    start({ modulos: mio.modulos, skills: mio.skills, total: p.total, minutos: p.minutos, conLectura: p.conLectura });
  };

  const alternarNivel = (nivel) => {
    const suyas = deNivel(nivel), otras = selected.filter((n) => !suyas.includes(n));
    if (porNivel[nivel]) {
      previas.current[nivel] = selected.filter((n) => suyas.includes(n));
      setSelected(otras);
    } else setSelected([...otras, ...(previas.current[nivel] || suyas)].sort((a, b) => a - b));
  };

  const copyLink = (cfg) => {
    const url = `${location.origin}${location.pathname}#/examenes/generador?c=${encodeExamConfig(cfg)}`;
    navigator.clipboard?.writeText(url);
    setCopied("link");
    setTimeout(() => setCopied(""), 2000);
  };

  const assign = async () => {
    const cfg = buildConfig();
    await createHomework({
      titulo: `Examen: módulos ${cfg.modulos.slice(0, 6).join(", ")}${cfg.modulos.length > 6 ? "…" : ""}`,
      descripcion: `Examen automático de ${cfg.total} preguntas (${cfg.minutos} min). Al terminar, la nota se entrega sola.`,
      examen: cfg,
    });
    setCopied("assign");
    setTimeout(() => setCopied(""), 2500);
  };

  const onFinish = (r) => {
    const entry = { fecha: new Date().toISOString(), titulo: exam.titulo, nota: r.nota, total: r.total, aciertos: r.aciertos, config: exam.config };
    saveExamResult(entry);
    setHistory(loadExamHistory());
  };

  const salirDelExamen = () => {
    if (sinEntregar.current && !confirm("Si sales ahora, pierdes las respuestas de este examen. ¿Salir?\n现在退出，本次作答将不会保存。确定退出吗？")) return false;
    sinEntregar.current = 0;
    setExam(null);
    return true;
  };
  useCapaAtras(!!exam, salirDelExamen); // «atrás» del móvil avisa igual que «Salir»

  if (exam) {
    return (
      <LightShell>
        <div className="de34-examen">
          <header className="de34-examen__cab no-print">
            <div className="de34-examen__txt">
              <h1>{exam.titulo}</h1>
              <p>
                {exam.niveles.map((nivel) => (
                  <span key={nivel} className="de34g-nivel" style={{ "--nivel": COLOR_NIVEL[nivel] }}>{nivel}</span>
                ))}
                {cuenta(exam)} preguntas <span lang="zh">题</span> · {exam.minutos} min <span lang="zh">分钟</span>
              </p>
            </div>
            <button type="button" className="de34-linea" onClick={() => copyLink(exam.config)}>
              {copied === "link" ? <CheckIcon size={18} /> : <Share2Icon size={18} />}
              <span>{copied === "link" ? <>Copiado <span lang="zh">已复制</span></> : <>Compartir <span lang="zh">分享</span></>}</span>
            </button>
            <button
              type="button"
              className="de34-linea"
              onClick={salirDelExamen}
            >
              <LogOutIcon size={18} /> <span>Salir <span lang="zh">退出</span></span>
            </button>
          </header>
          <ExamRunner
            key={exam.id}
            exam={exam}
            onFinish={(...datos) => ((sinEntregar.current = 0), onFinish(...datos))}
            onAvance={({ answers }) => (sinEntregar.current = Object.keys(answers).length)}
            onRestart={() => {
              start({ modulos: exam.config.modulos, total: exam.config.total, minutos: exam.minutos, conLectura: exam.config.conLectura, skills: exam.config.skills });
            }}
          />
        </div>
      </LightShell>
    );
  }

  const nombres = CATALOG.filter((m) => selected.includes(m.numero)).slice(0, 3).map((m) => m.titulo.split(" - ")[0].replace(/[.…]+$/, "")).join(", ");
  return (
    <LightShell>
      <div className={`de34-gen ${vuelo ? "vuela" : ""}`} ref={pantalla} onPointerDown={() => loadAllModules().catch(() => {})}>
        <div className="de34-velo" aria-hidden="true" />
        {vuelo && <div className="de34-listo" role="status"><p>Tu examen está listo <span lang="zh">试卷已备好</span></p></div>}
        <section className="de34-tubo" aria-label="Tubo de palillos · 签筒">
          <TuboPalillos palillos={palillos} agitado={agitado} vuelo={vuelo} alLlegar={() => llegar.current?.()} />
          <div className="de34-cuenta" aria-live="polite">
            <p><b key={listo ? total : 0}>{listo ? total : 0}</b> <span>preguntas <span lang="zh">题</span></span></p>
            {/* con varios niveles el sorteo decide el reparto exacto: los palillos enseñan el proporcional */}
            {listo && reparto.map(([n, q]) => (
              <p key={n} className="de34-cuenta__n" style={{ "--nivel": COLOR_NIVEL[n] }}><i aria-hidden="true" />{n} <span>{reparto.length > 1 && <span aria-label="aproximadamente">≈</span>}{q}</span></p>
            ))}
          </div>
          <button type="button" className="de34-agitar" onClick={() => setAgitado((n) => n + 1)}>
            <VibrateIcon size={18} aria-hidden="true" /> <span>Agitar <span lang="zh">摇一摇</span></span>
          </button>
        </section>

        <section className="de34-panel">
          <header className="de34-panel__cab">
            <h1>Examen a medida <span lang="zh">自选组卷</span></h1>
            <div className="de34-pestanas" role="tablist" aria-label="Generador · 出题">
              {[["preparar", "Preparar", "组卷"], ["notas", "Resultados", "成绩"]].map(([k, es, zh]) => (
                <button key={k} type="button" role="tab" id={`de34-t-${k}`} aria-controls="de34-cont" aria-selected={vista === k} tabIndex={vista === k ? 0 : -1} onClick={() => setVista(k)}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                    const otra = vista === "notas" ? "preparar" : "notas";
                    setVista(otra);
                    document.getElementById(`de34-t-${otra}`)?.focus();
                  }}>
                  {es} <span lang="zh">{zh}</span>
                </button>
              ))}
            </div>
          </header>

          <div className="de34-cont" id="de34-cont" role="tabpanel" aria-labelledby={`de34-t-${vista}`} key={vista}>
            {vista === "preparar" ? (
              <>
                {mio ? (
                  <button type="button" className="pr36-g-mio" disabled={loading} onClick={empezarElMio}>
                    <i lang="zh" aria-hidden="true">{mio.floja ? LETRA_DESTREZA[EN_GENERADOR[mio.floja]] : "练"}</i>
                    <span>
                      <b>{mio.floja ? `Para ti: refuerza ${BREVE[EN_GENERADOR[mio.floja]][0].toLowerCase()}` : `Para ti: repaso de ${mio.nivel}`} <span lang="zh">{mio.floja ? `为你推荐：加强${BREVE[EN_GENERADOR[mio.floja]][1]}` : "为你推荐"}</span></b>
                      <small>{mio.floja ? `Aciertas el ${mio.pct} %, lo más bajo. ` : ""}{mio.nivel}, {PRESETS.find((x) => x.key === mio.preset).total} preguntas</small>
                    </span>
                    <em>Empezar <span lang="zh">开始</span></em>
                  </button>
                ) : (
                  <Link to="/diagnostico" className="pr36-g-mio es-nuevo">
                    <i lang="zh" aria-hidden="true">测</i>
                    <span>
                      <b>¿No sabes tu nivel? <span lang="zh">不知道自己的水平？</span></b>
                      <small>Con la prueba, este generador elige por ti <span lang="zh">先测水平，再为你组卷</span></small>
                    </span>
                    <em>5 min <span lang="zh">测一测</span></em>
                  </Link>
                )}
                <div className="de34-formato" role="radiogroup" aria-label="Formato · 考试类型" style={{ "--i": PRESETS.indexOf(currentPreset) }}>
                  {PRESETS.map((item, i) => (
                    <button
                      key={item.key}
                      type="button"
                      role="radio"
                      aria-checked={preset === item.key}
                      tabIndex={preset === item.key ? 0 : -1}
                      onClick={() => setPreset(item.key)}
                      onKeyDown={(e) => {
                        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
                        if (!d) return;
                        e.preventDefault();
                        const j = (i + d + PRESETS.length) % PRESETS.length;
                        setPreset(PRESETS[j].key);
                        e.currentTarget.parentElement.children[j].focus();
                      }}
                    >
                      <b>{item.es}</b>
                      <span lang="zh">{item.zh}</span>
                      <small>{item.total} <span lang="zh">题</span> · {item.minutos} min</small>
                    </button>
                  ))}
                </div>

                <div className="de34-campo">
                  <h2>Nivel <span lang="zh">级别</span></h2>
                  <div className="de34g-niveles">
                    {LEVELS.map((nivel) => (
                      <button key={nivel} type="button" aria-pressed={!!porNivel[nivel]} style={{ "--nivel": COLOR_NIVEL[nivel] }} onClick={() => alternarNivel(nivel)}
                        aria-label={`${nivel}: ${porNivel[nivel]} de ${deNivel(nivel).length} unidades · 单元`}>
                        <b>{nivel}</b>
                        <small>{porNivel[nivel]}<span className="de34-de"> de </span><span className="de34-barra">/</span>{deNivel(nivel).length} <span lang="zh">单元</span></small>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="de34-campo">
                  <h2>Destrezas <span lang="zh">技能</span></h2>
                  <div className="de34-destrezas">
                    {Object.entries(SKILLS).map(([key, skill]) => {
                      const sinLectura = key === "comprension" && !currentPreset.conLectura, on = skills.includes(key) && !sinLectura;
                      // siempre queda al menos una destreza que dé preguntas
                      const ultima = on && efectivas.length === 1;
                      return (
                        <button key={key} type="button" aria-pressed={on} disabled={sinLectura} aria-label={`${skill.es} · ${skill.zh}`} aria-disabled={ultima || undefined}
                          onClick={() => !ultima && setSkills((current) => (current.includes(key) ? current.filter((x) => x !== key) : [...current, key]))}>
                          <i aria-hidden="true" translate="no" lang="zh">{LETRA_DESTREZA[key]}</i>
                          <span className="de34-largo">{skill.es} <span lang="zh">{sinLectura ? "快速测试不含" : skill.zh}</span></span>
                          <span className="de34-breve">{BREVE[key][0]} <span lang="zh">{sinLectura ? "不含" : BREVE[key][1]}</span></span>
                          <em aria-hidden="true">{on && <CheckIcon size={15} strokeWidth={3} />}</em>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button type="button" className="de34-unidades" onClick={() => setHoja(true)} aria-haspopup="dialog">
                  <span className="de34-unidades__t">
                    <b>Unidades <span lang="zh">单元</span></b>
                    <small>{selected.length ? nombres + (selected.length > 3 ? "…" : "") : <>Elige al menos una <span lang="zh">请至少选一个</span></>}</small>
                  </span>
                  <span className="de34-unidades__n">{selected.length} de {CATALOG.length}</span>
                  <ChevronRightIcon size={20} aria-hidden="true" />
                </button>

                <div className="de34-atajos">
                  <button type="button" disabled={loading} onClick={() => smart("completados")}>
                    <i><ShuffleIcon size={20} aria-hidden="true" /></i>
                    <span><b>Repaso de mis módulos <span lang="zh">复习</span></b><small>{mios ? <>{mios} empezados <span lang="zh">已学 {mios} 个</span></> : <>Sin empezar: los 3 primeros <span lang="zh">前三个</span></>}</small></span>
                  </button>
                  <button type="button" disabled={loading} onClick={() => smart("simulacro")}>
                    <i><TrophyIcon size={20} aria-hidden="true" /></i>
                    <span><b>Simulacro {primero} <span lang="zh">模拟考</span></b><small>Todo el nivel, 40 <span lang="zh">题</span> · 50 min</small></span>
                  </button>
                  <button type="button" disabled={!selected.length} onClick={() => copyLink(buildConfig())}>
                    <i>{copied === "link" ? <CheckIcon size={20} aria-hidden="true" /> : <Share2Icon size={20} aria-hidden="true" />}</i>
                    <span><b>{copied === "link" ? <>Enlace copiado <span lang="zh">已复制</span></> : <>Enlace para alumnos <span lang="zh">分享</span></>}</b><small>El mismo examen para todos <span lang="zh">同一份试卷</span></small></span>
                  </button>
                  {(role === "teacher" || role === "admin") && (
                    <button type="button" disabled={!selected.length} onClick={assign}>
                      <i>{copied === "assign" ? <CheckIcon size={20} aria-hidden="true" /> : <ClipboardCheckIcon size={20} aria-hidden="true" />}</i>
                      <span><b>{copied === "assign" ? <>Asignado <span lang="zh">已布置</span></> : <>Asignar como deberes <span lang="zh">布置作业</span></>}</b><small>La nota se entrega sola <span lang="zh">自动交成绩</span></small></span>
                    </button>
                  )}
                </div>
                <nav className="de34-enlaces" aria-label="Otras prácticas · 其他练习">
                  <Link to="/oficial"><ScrollTextIcon size={18} aria-hidden="true" /> <span>Modelos completos <span lang="zh">完整模拟题</span></span></Link>
                  <Link to="/examenes"><LayersIcon size={18} aria-hidden="true" /> <span>Por destrezas <span lang="zh">分项练习</span></span></Link>
                </nav>
              </>
            ) : history.length ? (
              <ul className="de34-notas">
                {history.slice(0, 10).map((entry, index) => (
                  <li key={index}>
                    <span className={`de34-nota ${entry.nota >= 60 ? "ok" : ""}`}>{entry.nota}</span>
                    <span className="de34-notas__t">
                      <b>{entry.titulo}</b>
                      <small>{entry.aciertos}/{entry.total} · {new Date(entry.fecha).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" })}</small>
                    </span>
                    <button type="button" className="de34-linea" disabled={loading} onClick={() => start({ ...entry.config, seed: Math.floor(Math.random() * 1e9) })}>
                      <RotateCcwIcon size={17} aria-hidden="true" /> <span>Repetir <span lang="zh">重做</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="de34-nada">Aquí saldrán las notas de tus exámenes generados. <span lang="zh">做完的试卷成绩会显示在这里</span></p>
            )}
          </div>

          <footer className="de34-pie">
            {fallo && <p className="de34-fallo" role="alert">No se ha podido generar. Comprueba la conexión. <span lang="zh">生成失败，请检查网络</span></p>}
            <p className="de34-resumen">
              {listo ? (
                <><b>{levels.join(" · ")}</b><span>{total} <span lang="zh">题</span> · {currentPreset.minutos} min</span></>
              ) : (
                <span>Elige un nivel <span lang="zh">请选择级别</span></span>
              )}
            </p>
            <button type="button" className="de34-lleno" disabled={loading || !listo} onClick={() => start()}>
              {loading ? <>Generando… <span lang="zh">生成中</span></> : <>Generar examen <span lang="zh">生成</span></>}
            </button>
          </footer>
        </section>
        <ElegirUnidades abierta={hoja} onCerrar={cerrarHoja} catalogo={CATALOG} niveles={LEVELS} elegidas={selected} onCambio={setSelected} />
      </div>
    </LightShell>
  );
}
