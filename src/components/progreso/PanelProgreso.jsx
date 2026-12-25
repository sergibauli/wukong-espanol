// Mi progreso (#/mi-dele): «Las cuatro columnas del aprobado». Un solo marcado para móvil, tableta, ordenador y app:
// el pabellón con las notas y, al lado o debajo, un panel con tres vistas (Hoy, Semana, Errores).
import * as React from "react";
import { Link, useSearchParams } from "react-router";
import {
  ArrowRightIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon, ChevronUpIcon, CompassIcon, HeadphonesIcon, LanguagesIcon, LayersIcon, ListIcon, MapIcon, MicIcon,
  PuzzleIcon, RotateCcwIcon, ScrollTextIcon, SparklesIcon, XIcon,
} from "lucide-react";
import { EstadoGuardado } from "../ui/EstadoGuardado.jsx";
import { SKILLS, LEVELS, errorNotebook } from "../../lib/progresoDele.js";
import { paraSeguir, simulacroPara, nombreExamen } from "../../lib/practica.js";
import { borradoresOficiales, DONDE, hace } from "../../lib/oficialMio.js";
import { SECCIONES } from "../examen/taller/secciones.js";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { useMedia } from "./comun.jsx";
import { PabellonApto, ICONO, NOMBRE, coma } from "./PabellonApto.jsx";
import { ORDEN } from "./pabellonReglas.js";
import "../../styles/v34-dele-progreso.css";
import "../../styles/v36-herramientas.css";

// Dónde se practica cada prueba y con qué se estima mientras no hay datos propios (igual que predict())
const practicaDe = (clave, nivel) => (clave === "oral" ? "/examinador-oral" : `/examenes/${nivel}/${simulacroPara(nivel, clave) || 1}?p=${clave}`);
// Una tarea del plan que solo decía «ve a los ejercicios» abre el suyo: esa destreza, en el primer simulacro sin terminar
const destinoDe = (tarea, nivel) => (tarea.ir === "/examenes" && pruebaDe(tarea) ? practicaDe(pruebaDe(tarea), nivel) : tarea.ir);
// Lo último que dejó a medias en este nivel, sea un simulacro de práctica o un examen modelo
function aMedias(nivel) {
  const p = paraSeguir(nivel), o = borradoresOficiales().find((b) => b.nivel === nivel && !b.entregado);
  if (o && (!p || o.fecha > p.ficha.t)) return { to: `/oficial/${nivel}/${o.id}`, es: `Examen modelo ${o.id}, ${DONDE[o.prueba]}`, zh: `真题${o.id}`, t: o.fecha };
  if (!p) return null;
  const [es, zh, n] = nombreExamen(p.id), s = SECCIONES[p.p];
  return { to: `/examenes/${nivel}/${p.id}`, es: `${es} ${n}${s ? `, ${s.es.toLowerCase()}` : ""}`, zh: `${zh}${n}${s ? `：${s.zh}` : ""}`, t: p.ficha.t };
}
const APOYO = { lectura: "vocabulario", audicion: "vocabulario", escritura: "gramatica", oral: "gramatica" };
const PAREJA = { lectura: "escritura", escritura: "lectura", audicion: "oral", oral: "audicion" };
const Zh = ({ children }) => <span lang="zh">{children}</span>;

// De qué prueba va una tarea del plan: por el nombre de la destreza, por su destino o por el verbo. null si no está claro.
export function pruebaDe(tarea) {
  if (!tarea) return null;
  const t = String(tarea.es).toLowerCase();
  const nombre = ORDEN.find((k) => t.includes(SKILLS[k].es.toLowerCase()));
  if (nombre) return nombre;
  if (tarea.ir === "/examinador-oral") return "oral";
  if (tarea.ir === "/audicion") return "audicion";
  const pistas = { audicion: /audici|auditiv|escuch|acento/, oral: /\boral|habla|pronunci|conversa/, escritura: /escrit|escrib|redac|carta|correo/, lectura: /lectura|\blee|texto/ };
  const hay = ORDEN.filter((k) => pistas[k].test(t));
  return hay.length === 1 ? hay[0] : null;
}

// Por qué la probabilidad es la que es, en una línea
function Porque({ g1, g2 }) {
  if (g1 == null || g2 == null) return null;
  const f1 = 30 - g1, f2 = 30 - g2, falta = (v) => coma(Math.max(0.1, v));
  const [mal, es, zh] = f1 > 0 && f2 > 0
    ? [true, `Faltan ${falta(f1)} en el grupo 1 y ${falta(f2)} en el 2`, "两组都未达标"]
    : f1 > 0 || f2 > 0
      ? [true, `Te frena el grupo ${f1 > 0 ? 1 : 2}: faltan ${falta(Math.max(f1, f2))}`, `拖后腿的是第${f1 > 0 ? "一" : "二"}组`]
      : [false, "Los dos grupos pasan de 30", "两组都已达标"];
  return <p className={`de34p-porque ${mal ? "frena" : "llega"}`}>{es} <Zh>{zh}</Zh></p>;
}

// Flechas en un grupo de opciones (niveles, días, pestañas)
const conFlechas = (lista, actual, poner) => (e) => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const j = (lista.indexOf(actual) + d + lista.length) % lista.length;
  poner(lista[j]);
  e.currentTarget.children[j]?.focus();
};

function Meta({ valor, max, marca, meta, etiqueta }) {
  return (
    <span className={`de34p-barra ${valor >= (marca ?? meta ?? max) ? "bien" : ""}`} role="meter" aria-label={etiqueta} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={max}>
      <i style={{ width: `${Math.min(100, (valor / max) * 100)}%` }} />
      {marca != null && <u style={{ left: `${(marca / max) * 100}%` }} aria-hidden="true" />}
    </span>
  );
}

function DetalleColumna({ clave, nivel, prevision, est, lleno }) {
  const nota = prevision.pruebas[clave], n = est[clave].n, Icono = ICONO[clave];
  const suma = prevision[clave === "lectura" || clave === "escritura" ? "g1" : "g2"];
  return (
    <div className="de34p-det">
      <div className="de34p-det__cab">
        <Icono size={22} aria-hidden="true" />
        <h2 id="de34p-det-t">
          {SKILLS[clave].es} <Zh>{SKILLS[clave].zh}</Zh>
        </h2>
        <p className="de34p-det__nota">
          <b>{nota == null ? "—" : coma(nota)}</b>/25
        </p>
      </div>
      <Meta valor={nota ?? 0} max={25} marca={15} etiqueta={`${SKILLS[clave].es}, de 25`} />
      <dl>
        <div>
          <dt>Para llegar a 15 <Zh>距15分</Zh></dt>
          <dd>{nota == null ? "Falta tu primera nota" : nota >= 15 ? `Superado por ${coma(nota - 15)}` : `Te faltan ${coma(15 - nota)}`}</dd>
        </div>
        <div>
          <dt>Calculada con <Zh>依据</Zh></dt>
          <dd>{n ? `${n} ${n === 1 ? "respuesta" : "respuestas"}` : nota == null ? "Aún sin respuestas" : `Tu ${SKILLS[APOYO[clave]].es.toLowerCase()}`}</dd>
        </div>
        <div>
          <dt>Con {NOMBRE[PAREJA[clave]][0].toLowerCase()} <Zh>本组合计</Zh></dt>
          <dd>{suma == null ? "Hacen falta 30 de 50" : `${coma(suma)} de 50${suma >= 30 ? ", llegas" : `, faltan ${coma(30 - suma)}`}`}</dd>
        </div>
      </dl>
      <Link to={practicaDe(clave, nivel)} className={`de34p-btn ${lleno ? "lleno" : "borde"}`}>
        Practicar {NOMBRE[clave][0].toLowerCase()} <Zh>去练习</Zh> <ArrowRightIcon size={18} aria-hidden="true" />
      </Link>
    </div>
  );
}

// En el teléfono, el detalle de la columna sale en una hoja desde abajo (<dialog>: foco, Escape y velo los pone el navegador)
function HojaColumna({ abierta, cerrar, children }) {
  const ref = React.useRef(null);
  const toque = React.useRef(null);
  useCapaAtras(abierta, cerrar);
  React.useEffect(() => {
    const d = ref.current;
    if (abierta && !d.open) d.showModal();
    if (!abierta && d.open) d.close();
  }, [abierta]);
  return (
    <dialog
      ref={ref}
      className="de34p-hoja"
      aria-labelledby="de34p-det-t"
      onCancel={(e) => { e.preventDefault(); cerrar(); }}
      onClick={(e) => e.target === ref.current && cerrar()}
      onTouchStart={(e) => (toque.current = e.touches[0].clientY)}
      onTouchMove={(e) => { ref.current.style.transform = `translateY(${Math.max(0, e.touches[0].clientY - toque.current)}px)`; }}
      onTouchEnd={(e) => { ref.current.style.transform = ""; if (e.changedTouches[0].clientY - toque.current > 70) cerrar(); }}
    >
      <div className="de34p-hoja__c">
        <button type="button" className="de34p-hoja__x" onClick={cerrar} aria-label="Cerrar · 关闭"><XIcon size={20} /></button>
        {abierta && children}
      </div>
    </dialog>
  );
}

function VistaHoy({ datos, nivel, prevision, pasos, primero, tareaHoy, detalle, reto }) {
  const sinNota = prevision.prob == null;
  const guia = sinNota && primero;
  const sigue = React.useMemo(() => aMedias(nivel), [nivel]);
  const Tarea = ({ principal }) =>
    tareaHoy ? (
      <Link to={destinoDe(tareaHoy, nivel)} className={principal ? "de34p-accion" : "de34p-fila"}>
        <span>
          <small>Tarea de hoy <Zh>今日任务</Zh></small>
          <b>{tareaHoy.es}</b>{" "}
          <Zh>{tareaHoy.zh}</Zh>
        </span>
        {principal ? <span className="de34p-accion__ir">Empezar <Zh>开始</Zh> <ArrowRightIcon size={18} aria-hidden="true" /></span> : <ArrowRightIcon size={18} aria-hidden="true" />}
      </Link>
    ) : (
      <div className={principal ? "de34p-accion espera" : "de34p-fila"} role="status">
        <span>
          <small>Tarea de hoy <Zh>今日任务</Zh></small>
          <b>Preparando tu plan…</b>
          <Zh>正在生成计划…</Zh>
        </span>
      </div>
    );
  return (
    <>
      {guia ? (
        <Link to={primero.to} className="de34p-accion">
          <span>
            <small>Paso {pasos.indexOf(primero) + 1} de 3 para ver tu nota <Zh>三步看到分数</Zh></small>
            <b>{primero.es}</b>
            <Zh>{primero.zh}</Zh>
            <em>{primero.nota}</em>
          </span>
          <span className="de34p-accion__ir">Empezar <Zh>开始</Zh> <ArrowRightIcon size={18} aria-hidden="true" /></span>
        </Link>
      ) : (
        <Tarea principal />
      )}
      {sigue && (
        <Link to={sigue.to} className="de34p-fila pr36-m-sigue">
          <i aria-hidden="true"><RotateCcwIcon size={15} strokeWidth={2.6} /></i>
          <span>
            <small>Sigue donde lo dejaste, {hace(sigue.t)?.[0]} <Zh>继续上次</Zh></small>
            <b>{sigue.es}</b> <Zh>{sigue.zh}</Zh>
          </span>
          <ArrowRightIcon size={18} aria-hidden="true" />
        </Link>
      )}
      {guia && (
        <ol className="de34p-pasos">
          {pasos.filter((p) => p !== primero).map((p) => (
            <li key={p.to}>
              <Link to={p.to} className="de34p-fila">
                <i className={p.ok ? "ok" : ""} aria-hidden="true">{p.ok ? <CheckIcon size={15} strokeWidth={3} /> : pasos.indexOf(p) + 1}</i>
                <span>
                  <b>{p.es} <Zh>{p.zh}</Zh></b>
                  <small>{p.ok ? "Hecho · 已完成" : p.nota}</small>
                </span>
                {!p.ok && <ArrowRightIcon size={18} aria-hidden="true" />}
              </Link>
            </li>
          ))}
          <li><Tarea /></li>
        </ol>
      )}
      {sinNota && datos.diag && datos.diag.nivel !== nivel && (
        <p className="de34p-aviso">Tu diagnóstico dio {datos.diag.nivel}. Aún faltan respuestas de nivel {nivel}. <Zh>{nivel}级别的数据还不够</Zh></p>
      )}
      {detalle}
      {reto}
      <nav className="de34p-herr" aria-label="Herramientas de examen · 考试工具">
        {[
          ["/diagnostico", CompassIcon, "Diagnóstico", datos.diag ? `${datos.diag.nivel} · 重测` : "水平测试"],
          ["/examinador-oral", MicIcon, "Examinador oral", "口语考官"],
          ["/audicion", HeadphonesIcon, "Acentos", "口音听力"],
          ["/oficial", ScrollTextIcon, "Exámenes", "考试"],
        ].map(([to, Icono, es, zh]) => (
          <Link key={to} to={to}>
            <Icono size={22} aria-hidden="true" />
            <b>{es}</b>
            <Zh>{zh}</Zh>
          </Link>
        ))}
      </nav>
    </>
  );
}

function RetoMes({ reto, retoPct, hechasMes }) {
  return (
    <section className="de34p-reto">
      <h2>{reto.titulo.split(" · ")[0]} <Zh>{reto.titulo.split(" · ")[1]}</Zh></h2>
      <b>{hechasMes}<small>/{reto.meta}</small></b>
      <p>{reto.es} <Zh>{reto.zh}</Zh></p>
      <Meta valor={hechasMes} max={reto.meta} etiqueta={`Reto del mes: ${retoPct} % · 本月挑战`} />
    </section>
  );
}

function Base({ estadisticas }) {
  return (
    <section className="de34p-base" aria-label="La base · 词汇和语法">
      {[["vocabulario", LanguagesIcon], ["gramatica", PuzzleIcon]].map(([k, Icono]) => {
        const v = estadisticas[k];
        return (
          <div key={k}>
            <Icono size={20} aria-hidden="true" />
            <span>{SKILLS[k].es} <Zh>{SKILLS[k].zh}</Zh></span>
            {v.pct == null ? <Link to="/ruta">Empezar una lección <Zh>去学习</Zh></Link> : <><Meta valor={v.pct} max={100} meta={60} etiqueta={SKILLS[k].es} /><b>{v.pct} %</b></>}
          </div>
        );
      })}
    </section>
  );
}

function VistaSemana({ datos, nivel, hoyIndice, rutas, fichas, abajo }) {
  const [dia, setDia] = React.useState(hoyIndice);
  const plan = datos.semanal?.plan;
  const lunes = new Date();
  lunes.setDate(lunes.getDate() - hoyIndice);
  const t = plan?.[dia];
  const indices = plan ? plan.map((_, i) => i) : [];
  return (
    <>
      {t ? (
        <>
          <div className="de34p-foco">
            <h2>Foco de la semana <Zh>本周重点</Zh></h2>
            <p>{datos.semanal.consejo.es}</p>
            <Zh>{datos.semanal.consejo.zh}</Zh>
            <small>{datos.semanal.ia ? <><SparklesIcon size={14} aria-hidden="true" /> Plan hecho con IA <Zh>AI生成</Zh></> : <>Plan según tus notas <Zh>按成绩生成</Zh></>}</small>
          </div>
          <div className={fichas ? "de34p-fichas" : "de34p-dias"} role="radiogroup" aria-label="Día de la semana · 星期" onKeyDown={conFlechas(indices, dia, setDia)}>
            {plan.map((p, i) => {
              const f = new Date(lunes), [es, zh] = p.dia.split(" · ");
              f.setDate(lunes.getDate() + i);
              const Icono = ICONO[pruebaDe(p)] || (p.ir === "/mi-dele" ? RotateCcwIcon : MapIcon);
              return (
                <button key={i} type="button" role="radio" aria-checked={i === dia} tabIndex={i === dia ? 0 : -1} className={i === hoyIndice ? "hoy" : i < hoyIndice ? "pasado" : ""} aria-label={`${es} ${f.getDate()}${i === hoyIndice ? ", hoy" : ""}: ${p.es} · ${zh || ""}`} onClick={() => setDia(i)}>
                  <span>{es.slice(0, 3)}</span>
                  <b>{f.getDate()}</b>
                  <span lang="zh">{i === hoyIndice ? "今天" : zh}</span>
                  {fichas && <><Icono size={18} aria-hidden="true" /><span className="t">{p.es}</span></>}
                </button>
              );
            })}
          </div>
          <div className="de34p-tarea" key={dia}>
            <h2>{dia === hoyIndice ? "Tarea de hoy" : `Tarea del ${t.dia.split(" · ")[0].toLowerCase()}`} <Zh>{dia === hoyIndice ? "今日任务" : `${t.dia.split(" · ")[1] || ""}任务`}</Zh></h2>
            <p>{t.es} <Zh>{t.zh}</Zh></p>
            <Link to={destinoDe(t, nivel)} className="de34p-btn lleno">Ir a {rutas[t.ir] || "Ruta"} <Zh>去练习</Zh> <ArrowRightIcon size={18} aria-hidden="true" /></Link>
          </div>
        </>
      ) : (
        <p role="status" className="de34p-aviso">Preparando tu plan… <Zh>正在生成计划…</Zh></p>
      )}
      {abajo}
    </>
  );
}

function FichaError({ e }) {
  return (
    <>
      <b>{e.prompt}</b>
      {e.given && <p className="mal"><XIcon size={16} strokeWidth={3} aria-hidden="true" /><span className="de34p-sr">Tu respuesta: </span><s>{e.given}</s></p>}
      <p className="bien"><CheckIcon size={16} strokeWidth={3} aria-hidden="true" /><span className="de34p-sr">Correcta: </span>{e.correct}</p>
      {e.explain && <p className="porque">{e.explain}</p>}
      <small>{SKILLS[e.skill]?.es}, {e.level}{e.src ? `, ${e.src}` : ""}{e.repasos ? `, repasado ×${e.repasos}` : ""}</small>
    </>
  );
}

function VistaErrores({ movil, datos, errores, filtro, setFiltro, hayRepasables, repasar }) {
  const [i, setI] = React.useState(0);
  const [lista, setLista] = React.useState(false);
  const [sentido, setSentido] = React.useState(1);
  const x0 = React.useRef(null);
  const conteo = React.useMemo(() => errorNotebook(60).reduce((a, e) => ((a[e.skill] = (a[e.skill] || 0) + 1), a), {}), [datos]);
  React.useEffect(() => setI(0), [filtro, datos]);
  const pasar = (d) => { setSentido(d); setI((v) => (v + d + errores.length) % errores.length); };
  const e = errores[Math.min(i, errores.length - 1)];
  if (!datos.errors.length)
    return (
      <div className="de34p-limpio">
        <LayersIcon size={34} strokeWidth={1.6} aria-hidden="true" />
        <h2>Tu mazo está vacío <Zh>暂无错题</Zh></h2>
        <p>Cada pregunta que falles se guarda aquí con su respuesta. <Zh>答错的题会自动保存在这里。</Zh></p>
        <Link to="/ruta" className="de34p-btn lleno">Ir a aprender <Zh>去学习</Zh> <ArrowRightIcon size={18} aria-hidden="true" /></Link>
      </div>
    );
  return (
    <>
      {hayRepasables && (
        <button type="button" className="de34p-btn lleno ancho" onClick={repasar}>
          <RotateCcwIcon size={18} aria-hidden="true" /> Repasar mis errores <Zh>复习错题</Zh>
        </button>
      )}
      <div className="de34p-filtros">
        <div role="group" aria-label="Filtrar por destreza · 按能力筛选">
          <button type="button" aria-pressed={!filtro} onClick={() => setFiltro("")}>Todos <Zh>全部</Zh></button>
          {Object.keys(SKILLS).filter((k) => conteo[k]).map((k) => (
            <button key={k} type="button" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>
              {NOMBRE[k]?.[0] || SKILLS[k].es} <small>{conteo[k]}</small>
            </button>
          ))}
        </div>
        <button type="button" className="de34p-icono" aria-pressed={lista} onClick={() => setLista((v) => !v)} aria-label={lista ? "Ver como mazo · 卡片" : "Ver como lista · 列表"} title={lista ? "Mazo · 卡片" : "Lista · 列表"}>
          {lista ? <LayersIcon size={20} /> : <ListIcon size={20} />}
        </button>
      </div>
      {!e ? (
        <p className="de34p-aviso">No hay errores de esta destreza. <Zh>该能力暂无错题。</Zh></p>
      ) : lista ? (
        <ul className="de34p-lista">{errores.map((q, k) => <li key={`${q.t}-${k}`}><FichaError e={q} /></li>)}</ul>
      ) : (
        <>
          <div className="de34p-mazo" data-quedan={Math.min(2, errores.length - 1)}
            onPointerDown={(ev) => (x0.current = ev.clientX)}
            onPointerUp={(ev) => { const d = ev.clientX - (x0.current ?? ev.clientX); x0.current = null; if (Math.abs(d) > 44 && errores.length > 1) pasar(d < 0 ? 1 : -1); }}
            onPointerCancel={() => (x0.current = null)}>
            <article key={`${e.t}-${i}`} className={sentido > 0 ? "sig" : "ant"} aria-live="polite"><FichaError e={e} /></article>
          </div>
          <div className="de34p-pasa">
            <button type="button" className="de34p-icono" onClick={() => pasar(-1)} disabled={errores.length < 2} aria-label="Error anterior · 上一题"><ChevronLeftIcon size={22} /></button>
            <span>{Math.min(i, errores.length - 1) + 1} de {errores.length}</span>
            <button type="button" className="de34p-icono" onClick={() => pasar(1)} disabled={errores.length < 2} aria-label="Error siguiente · 下一题"><ChevronRightIcon size={22} /></button>
          </div>
          {!movil && errores.length > 1 && (
            <section className="de34p-sigue">
              <h2>Después <Zh>接下来</Zh></h2>
              {errores.map((q, k) => [q, k]).slice(i + 1, i + 5).map(([q, k]) => (
                <button key={k} type="button" onClick={() => { setSentido(1); setI(k); }}>
                  <span>{q.prompt}</span> <small>{NOMBRE[q.skill]?.[0] || SKILLS[q.skill]?.es}</small>
                </button>
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}

const VISTAS = ["hoy", "semana", "errores"];

export function PanelProgreso(props) {
  const { datos, nivel, setNivel, estadisticas, prevision, tareaHoy } = props;
  const { prob } = prevision;
  const movil = useMedia("(max-width: 767px)");
  const ancho = useMedia("(min-width: 1024px)");
  const [parametros] = useSearchParams();
  const [vista, ponerVista] = React.useState(() => (VISTAS.includes(parametros.get("ver")) ? parametros.get("ver") : "hoy")); // ?ver=errores: desde la prueba de nivel
  const [cambiada, setCambiada] = React.useState(false); // la entrada de la pantalla la anima el marco
  const [plegado, setPlegado] = React.useState(() => vista !== "hoy"); // en el teléfono, el pabellón se recoge en una franja
  const setVista = (v) => {
    if (v !== vista) setCambiada(true);
    ponerVista(v);
    setPlegado(movil && v !== "hoy");
    if (movil && v !== vista) window.scrollTo(0, 0);
  };
  const [tocada, setTocada] = React.useState(null);
  // Sin elegir nada se señala la columna de la tarea de hoy; si no se sabe cuál es, la más floja
  const floja = React.useMemo(() => ORDEN.reduce((a, k) => ((prevision.pruebas[k] ?? -1) < (prevision.pruebas[a] ?? -1) ? k : a)), [nivel, datos]);
  React.useEffect(() => setTocada(null), [nivel]);
  const elegida = tocada || pruebaDe(tareaHoy) || floja;
  const elegir = (k) => { setTocada(k); if (!movil) setVista("hoy"); };
  const abiertas = estadisticas.escritura.n + estadisticas.oral.n > 0;
  const cerradas = estadisticas.lectura.n + estadisticas.audicion.n > 0;
  const pasos = [
    { ok: Boolean(datos.diag), to: "/diagnostico", es: "Haz el diagnóstico", zh: "水平测试", nota: "15 preguntas, 5 minutos" },
    { ok: cerradas, to: "/examenes", es: "Practica lectura o audición", zh: "练习阅读或听力", nota: `Un ejercicio de nivel ${nivel}` },
    { ok: abiertas, to: "/examinador-oral", es: "Habla con el examinador", zh: "口语考官", nota: "O corrige una redacción" },
  ];
  const primero = pasos.find((p) => !p.ok);
  const guiado = prob == null && Boolean(primero); // alumno nuevo: primero los pasos
  const faltan = ORDEN.filter((k) => prevision.pruebas[k] == null).length;
  const apoyos = <><RetoMes {...props} /><Base estadisticas={estadisticas} /></>;
  const detalle = (lleno) => <DetalleColumna clave={elegida} nivel={nivel} prevision={prevision} est={estadisticas} lleno={lleno} />;

  const recogido = movil && plegado;
  return (
    <div className="de34p gm-no-adapt">
      {recogido && (
        <button type="button" className="de34p-franja" aria-expanded="false" onClick={() => setPlegado(false)} aria-label={`Ver el pabellón. ${ORDEN.map((k) => `${NOMBRE[k][0]}: ${prevision.pruebas[k] == null ? "sin nota" : coma(prevision.pruebas[k])}`).join(", ")} · 展开`}>
          {ORDEN.map((k) => {
            const Icono = ICONO[k], v = prevision.pruebas[k];
            return (
              <span key={k} className={v == null ? "" : v >= 15 ? "ok" : "baja"}>
                <Icono size={17} aria-hidden="true" /> <b>{v == null ? "—" : coma(v)}</b>
                <span lang="zh">{NOMBRE[k][1]}</span>
              </span>
            );
          })}
          <ChevronDownIcon size={20} aria-hidden="true" />
        </button>
      )}
      <section hidden={recogido} className="de34p-escena" aria-labelledby="de34p-t">
        <header>
          <div className={`de34p-prob ${prob == null ? "sin" : ""}`}>
            <h1 id="de34p-t">{prob == null ? "Tu camino al APTO" : `Aprobar el ${nivel}`} <Zh>{prob == null ? "通过之路" : "通过概率"}</Zh></h1>
            {prob == null ? (
              <p>{faltan ? <>{faltan === 1 ? "Falta una columna" : `Faltan ${faltan} columnas`} <Zh>还差{faltan}项成绩</Zh></> : null}</p>
            ) : (
              <p><b translate="no" className={prob > 99 ? "cien" : undefined}>{prob} %</b> <span>{prevision.datos} respuestas <Zh>{prevision.datos < 60 ? "次作答，仅供参考" : "次作答"}</Zh></span></p>
            )}
          </div>
          <div className="de34p-niveles" role="radiogroup" aria-label="Nivel del examen · 考试级别" onKeyDown={conFlechas(LEVELS, nivel, setNivel)}>
            {LEVELS.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={c === nivel} tabIndex={c === nivel ? 0 : -1} onClick={() => setNivel(c)}>{c}</button>
            ))}
          </div>
          {prob != null && <Porque g1={prevision.g1} g2={prevision.g2} />}
        </header>
        <PabellonApto nivel={nivel} prevision={prevision} elegida={elegida} elegir={elegir} />
        <EstadoGuardado className="de34p-guardado" />
        {movil && vista !== "hoy" && <button type="button" className="de34p-plegar" onClick={() => setPlegado(true)}><ChevronUpIcon size={18} aria-hidden="true" /> Plegar <Zh>收起</Zh></button>}
      </section>

      <section className="de34p-panel">
        <div className="de34p-tabs" role="tablist" aria-label="Mi progreso · 我的进度" style={{ "--i": VISTAS.indexOf(vista) }} onKeyDown={conFlechas(VISTAS, vista, setVista)}>
          {[["hoy", "Hoy", "今天"], ["semana", "Semana", "本周"], ["errores", "Errores", "错题"]].map(([id, es, zh]) => (
            <button key={id} type="button" role="tab" id={`de34p-tab-${id}`} aria-controls="de34p-vista" aria-selected={vista === id} tabIndex={vista === id ? 0 : -1} onClick={() => setVista(id)}>
              {es} <Zh>{zh}</Zh>
            </button>
          ))}
        </div>
        <div className={`de34p-vista ${cambiada ? "entra" : ""}`} id="de34p-vista" role="tabpanel" aria-labelledby={`de34p-tab-${vista}`} key={vista}>
          {vista === "hoy" && <VistaHoy {...{ datos, nivel, prevision, pasos, primero, tareaHoy }} detalle={movil ? null : detalle(false)} reto={movil || guiado ? null : apoyos} />}
          {vista === "semana" && <VistaSemana {...props} fichas={ancho} abajo={movil || guiado ? apoyos : null} />}
          {vista === "errores" && <VistaErrores {...props} movil={movil} />}
        </div>
      </section>
      {movil && <HojaColumna abierta={Boolean(tocada)} cerrar={() => setTocada(null)}>{detalle(true)}</HojaColumna>}
    </div>
  );
}
