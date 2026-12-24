// Mi progreso (#/mi-dele) en ordenador y tableta: panel de control. En la primera pantalla de 1440×900 están la
// probabilidad de aprobar, las cuatro pruebas y la tarea de hoy; debajo, el plan de la semana y los errores en columnas.
import * as React from "react";
import { Link } from "react-router";
import { ArrowRightIcon, CheckIcon, TriangleAlertIcon, RotateCcwIcon, BookOpenIcon, HeadphonesIcon, PenLineIcon, MicIcon, CompassIcon, SparklesIcon } from "lucide-react";
import { EstadoGuardado } from "../ui/EstadoGuardado.jsx";
import { SKILLS, LEVELS, errorNotebook } from "../../lib/progresoDele.js";
import { SelloApto } from "../tres/index.jsx";
import { Zh } from "./comun.jsx";

const ICONO = { lectura: BookOpenIcon, audicion: HeadphonesIcon, escritura: PenLineIcon, oral: MicIcon };
const NOMBRE = { lectura: ["Lectura", "阅读"], audicion: ["Audición", "听力"], escritura: ["Escritura", "写作"], oral: ["Oral", "口语"] };
// Dónde se practica cada prueba y con qué se estima mientras no hay datos propios (igual que predict())
const PRACTICA = { lectura: "/examenes", audicion: "/examenes", escritura: "/examenes", oral: "/examinador-oral" };
const APOYO = { lectura: "vocabulario", audicion: "vocabulario", escritura: "gramatica", oral: "gramatica" };
const GRUPOS = [
  { id: "g1", es: "Grupo 1", zh: "第一组", pruebas: ["lectura", "escritura"] },
  { id: "g2", es: "Grupo 2", zh: "第二组", pruebas: ["audicion", "oral"] },
];
const es1 = (n) => String(n).replace(".", ",");

// Umbral del 60 %: el mismo con el que esta página celebra ya la previsión (pose del mono en MiDelePage)
const UMBRAL = 60;

// Mientras carga el 3D, o si no hay WebGL: medidor plano con el mismo dato
function Medidor({ valor }) {
  const R = 86;
  const C = 2 * Math.PI * R;
  const ARCO = C * 0.75; // tres cuartos de vuelta
  return (
    <span className="v3p-med">
      <svg viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="98" className="canto" />
        <circle cx="100" cy="100" r="70" className="fondo" />
        <g transform="rotate(135 100 100)">
          <circle cx="100" cy="100" r={R} className="pista" strokeDasharray={`${ARCO} ${C}`} />
          {valor > 0 && <circle cx="100" cy="100" r={R} className="valor" strokeDasharray={`${(ARCO * valor) / 100} ${C}`} />}
        </g>
      </svg>
      <b>{valor == null ? "?" : `${valor} %`}</b>
    </span>
  );
}

function Prueba({ clave, nota, est }) {
  const Icono = ICONO[clave];
  const propias = est[clave].n;
  const bien = nota >= 15;
  return (
    <li className={`v3p-prueba ${nota == null ? "vacia" : ""}`}>
      <Icono size={20} aria-hidden="true" />
      <span className="v3p-prueba__nom">
        <b>
          {NOMBRE[clave][0]} <Zh>{NOMBRE[clave][1]}</Zh>
        </b>
        <small>{nota == null ? "Aún sin respuestas" : propias ? `${propias} ${propias === 1 ? "respuesta" : "respuestas"}` : `Según tu ${SKILLS[APOYO[clave]].es.toLowerCase()}`}</small>
      </span>
      {nota == null ? (
        <Link to={PRACTICA[clave]} className="v3p-enlace">
          Hacer un ejercicio <Zh>去练习</Zh> <ArrowRightIcon size={16} aria-hidden="true" />
        </Link>
      ) : (
        <>
          <span className="v3p-medidor" role="meter" aria-label={`${SKILLS[clave].es}: ${es1(nota)} de 25`} aria-valuenow={nota} aria-valuemin={0} aria-valuemax={25} title={`${es1(nota)} de 25 puntos. Conviene llegar a 15.`}>
            <i style={{ width: `${(nota / 25) * 100}%` }} />
            <u aria-hidden="true" />
          </span>
          <span className="v3p-prueba__nota">
            <b>{es1(nota)}</b>/25
          </span>
          {propias ? (
            <span className={`v3p-estado ${bien ? "ok" : "baja"}`}>
              {bien ? <CheckIcon size={15} strokeWidth={3} aria-hidden="true" /> : <TriangleAlertIcon size={15} strokeWidth={2.4} aria-hidden="true" />}
              {bien ? "Vas bien" : "A reforzar"} <Zh>{bien ? "不错" : "需加强"}</Zh>
            </span>
          ) : (
            <Link to={PRACTICA[clave]} className="v3p-enlace">
              Practicar <Zh>去练习</Zh> <ArrowRightIcon size={16} aria-hidden="true" />
            </Link>
          )}
        </>
      )}
    </li>
  );
}

export function PanelProgreso({ datos, nivel, setNivel, estadisticas, prevision, errores, filtro, setFiltro, reto, retoPct, hechasMes, tareaHoy, hoyIndice, hayRepasables, repasar, rutas }) {
  const [todos, setTodos] = React.useState(false);
  const { prob, pruebas } = prevision;
  const conteo = React.useMemo(() => errorNotebook(60).reduce((a, e) => ((a[e.skill] = (a[e.skill] || 0) + 1), a), {}), [datos]);
  const abiertas = estadisticas.escritura.n + estadisticas.oral.n > 0;
  const cerradas = estadisticas.lectura.n + estadisticas.audicion.n > 0;
  const pasos = [
    { ok: Boolean(datos.diag), to: "/diagnostico", es: "Haz el diagnóstico", zh: "水平测试", nota: "15 preguntas, 5 minutos" },
    { ok: cerradas, to: "/examenes", es: "Practica lectura o audición", zh: "练习阅读或听力", nota: `Un ejercicio de nivel ${nivel}` },
    { ok: abiertas, to: "/examinador-oral", es: "Habla con el examinador", zh: "口语考官", nota: "O corrige una redacción" },
  ];
  const primero = pasos.find((p) => !p.ok);
  const sinNada = prob == null;
  const visibles = todos ? errores : errores.slice(0, 4);
  const plan = datos.semanal?.plan;

  return (
    <div className="v3p gm-no-adapt v3p-panel">
      <header className="v3p-panel__cab">
        <div>
          <h1>Tu camino al APTO</h1>
          <Zh>你离通过还有多远？</Zh>
        </div>
        <EstadoGuardado className="v3p-guardado" />
        <div className="v3p-seg oscuro" role="radiogroup" aria-label="Nivel del examen · 考试级别">
          {LEVELS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={c === nivel}
              tabIndex={c === nivel ? 0 : -1}
              onClick={() => setNivel(c)}
              onKeyDown={(e) => {
                const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
                if (!d) return;
                e.preventDefault();
                const j = (LEVELS.indexOf(c) + d + LEVELS.length) % LEVELS.length;
                setNivel(LEVELS[j]);
                e.currentTarget.parentElement.children[j].focus();
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {/* ---------- Primera pantalla: probabilidad, tarea de hoy y las cuatro pruebas ---------- */}
      <section className={`v3p-prob ${sinNada ? "sin" : ""}`} aria-labelledby="v3p-prob-t">
        <h2 id="v3p-prob-t">
          {sinNada ? "Tres pasos para ver tu nota" : `Probabilidad de aprobar el ${nivel}`} <Zh>{sinNada ? "三步看到分数" : "通过概率"}</Zh>
        </h2>
        <SelloApto key={nivel} className="v3p-sello" probabilidad={prob} umbral={UMBRAL} alternativa={<Medidor valor={prob} />} />
        {sinNada ? (
          <ol className="v3p-pasos">
            {pasos.map((p) => (
              <li key={p.to} className={p.ok ? "ok" : p === primero ? "toca" : ""}>
                <Link to={p.to}>
                  <span className="v3p-pasos__m" aria-hidden="true">
                    {p.ok && <CheckIcon size={16} strokeWidth={3} />}
                  </span>
                  <span>
                    <b>
                      {p.es} <Zh>{p.zh}</Zh>
                    </b>
                    <small>{p.ok ? "Hecho" : p.nota}</small>
                  </span>
                  {!p.ok && <ArrowRightIcon size={18} aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <p className="v3p-prob__num" translate="no">
              {prob} %
            </p>
            <p className="v3p-prob__pie">
              Calculada con {prevision.datos} respuestas de nivel {nivel}. <Zh>根据{prevision.datos}次作答</Zh>
              {prevision.datos < 60 && <small>Con pocas respuestas es solo orientativa: cuantas más hagas, más fiable.</small>}
            </p>
          </>
        )}
        {sinNada && (
          <p className="v3p-prob__pie">
            {datos.diag && datos.diag.nivel !== nivel ? (
              <>
                Tu diagnóstico dio {datos.diag.nivel}. Aún no hay respuestas suficientes de nivel {nivel}. <Zh>{nivel}级别的数据还不够</Zh>
              </>
            ) : (
              <>
                El diagnóstico te sitúa; con los ejercicios verás tu probabilidad de aprobar. <Zh>完成后即可看到通过概率</Zh>
              </>
            )}
          </p>
        )}
      </section>

      <div className="v3p-derecha">
        {tareaHoy ? (
          <Link to={tareaHoy.ir} className="v3p-hoy">
            <span>
              <small>
                Tarea de hoy <Zh>今日任务</Zh>
              </small>
              <b>{tareaHoy.es}</b>
              <Zh>{tareaHoy.zh}</Zh>
            </span>
            <span className="v3p-hoy__ir">
              Empezar <Zh>开始</Zh> <ArrowRightIcon size={19} aria-hidden="true" />
            </span>
          </Link>
        ) : (
          <div className="v3p-hoy espera" role="status">
            <span>
              <small>
                Tarea de hoy <Zh>今日任务</Zh>
              </small>
              <b>Preparando tu plan…</b>
              <Zh>正在生成计划…</Zh>
            </span>
          </div>
        )}

        <section className="v3p-papel v3p-pruebas" aria-labelledby="v3p-pruebas-t">
          <h2 id="v3p-pruebas-t">
            Las cuatro pruebas <Zh>四项考试</Zh>
            <small className="v3p-pruebas__regla">Se aprueba con 30 de 50 en cada grupo. {!sinNada && <span className="v3p-marca">La marca señala 15 de 25.</span>}</small>
          </h2>
          {GRUPOS.map((g) => {
            const suma = prevision[g.id];
            return (
              <div key={g.id} className="v3p-grupo">
                <h3>
                  {g.es} <Zh>{g.zh}</Zh>
                  {suma != null && (
                    <span className={suma >= 30 ? "ok" : ""}>
                      <b>{es1(Math.round(suma * 10) / 10)}</b>/50{suma >= 30 ? ", llegas" : `, te faltan ${es1(Math.round((30 - suma) * 10) / 10)}`} <Zh>{suma >= 30 ? "达标" : "未达标"}</Zh>
                    </span>
                  )}
                </h3>
                <ul>
                  {g.pruebas.map((k) => (
                    <Prueba key={k} clave={k} nota={pruebas[k]} est={estadisticas} />
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      </div>

      {/* ---------- Plan de la semana y errores ---------- */}
      <section className="v3p-papel v3p-plan" aria-labelledby="v3p-plan-t">
        <h2 id="v3p-plan-t">
          Plan de la semana <Zh>本周计划</Zh>
        </h2>
        {plan ? (
          <>
            <p className="v3p-consejo">
              {datos.semanal.consejo.es} <Zh>{datos.semanal.consejo.zh}</Zh>
            </p>
            <ol>
              {plan.map((t, i) => (
                <li key={i} className={i === hoyIndice ? "hoy" : i < hoyIndice ? "pasado" : ""}>
                  <Link to={t.ir} aria-current={i === hoyIndice ? "date" : undefined}>
                    <span className="v3p-plan__dia">
                      {t.dia.split(" · ")[0]}
                      <Zh>{i === hoyIndice ? "今天" : t.dia.split(" · ")[1]}</Zh>
                    </span>
                    <span className="v3p-plan__t">
                      {t.es} <Zh>{t.zh}</Zh>
                    </span>
                    <span className="v3p-plan__ir">{rutas[t.ir] || "Ruta"}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p role="status">
            Preparando tu plan… <Zh>正在生成计划…</Zh>
          </p>
        )}
      </section>

      <section className="v3p-papel v3p-errores" aria-labelledby="v3p-err-t">
        <div className="v3p-errores__cab">
          <h2 id="v3p-err-t">
            Cuaderno de errores <Zh>错题本</Zh>
          </h2>
          {hayRepasables && (
            <button type="button" className="v3p-btn laca" onClick={repasar}>
              <RotateCcwIcon size={17} aria-hidden="true" /> Repasar <Zh>复习</Zh>
            </button>
          )}
        </div>
        {datos.errors.length > 0 && (
          <div className="v3p-chips" role="group" aria-label="Filtrar por destreza · 按能力筛选">
            <button type="button" aria-pressed={!filtro} onClick={() => setFiltro("")}>
              Todos <Zh>全部</Zh>
            </button>
            {Object.keys(SKILLS)
              .filter((k) => conteo[k])
              .map((k) => (
                <button key={k} type="button" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>
                  {NOMBRE[k]?.[0] || SKILLS[k].es} <small>{conteo[k]}</small>
                </button>
              ))}
          </div>
        )}
        {!errores.length ? (
          <div className="v3p-limpio">
            <img src="./mono/guino.webp" alt="" />
            <p>
              Aquí se guardará cada pregunta que falles, con su respuesta correcta, para que la repases.
              <Zh>你答错的题会自动保存在这里，方便复习。</Zh>
              <Link to="/ruta" className="v3p-enlace">
                Ir a aprender <Zh>去学习</Zh> <ArrowRightIcon size={16} aria-hidden="true" />
              </Link>
            </p>
          </div>
        ) : (
          <>
            <ul className="v3p-errores__lista">
              {visibles.map((e, i) => (
                <li key={`${e.t}-${i}`}>
                  <b>{e.prompt}</b>
                  <span className="v3p-errores__res">
                    {e.given && (
                      <s>
                        <span className="v3p-sr">Tu respuesta: </span>
                        {e.given}
                      </s>
                    )}
                    <strong>
                      <CheckIcon size={15} strokeWidth={3} aria-hidden="true" />
                      <span className="v3p-sr">Correcta: </span>
                      {e.correct}
                    </strong>
                  </span>
                  {e.explain && <p>{e.explain}</p>}
                  <small>
                    {SKILLS[e.skill]?.es}, {e.level}
                    {e.repasos ? `, repasado ${e.repasos} ${e.repasos === 1 ? "vez" : "veces"}` : ""}
                  </small>
                </li>
              ))}
            </ul>
            {errores.length > 4 && (
              <button type="button" className="v3p-enlace" aria-expanded={todos} onClick={() => setTodos((v) => !v)}>
                {todos ? "Ver menos" : `Ver los ${errores.length}`} <Zh>{todos ? "收起" : "查看全部"}</Zh>
              </button>
            )}
          </>
        )}
      </section>

      {/* ---------- Apoyos ---------- */}
      <section className="v3p-papel v3p-apoyos" aria-label="Reto y herramientas · 挑战和工具">
        <div>
          <h2>
            Reto del mes <Zh>本月挑战</Zh>
          </h2>
          <p>
            {reto.es} <Zh>{reto.zh}</Zh>
          </p>
          <span className="v3p-medidor sola" role="meter" aria-label="Reto del mes · 本月挑战" aria-valuenow={hechasMes} aria-valuemin={0} aria-valuemax={reto.meta}>
            <i style={{ width: `${retoPct}%` }} />
          </span>
          <small>
            {hechasMes} de {reto.meta} preguntas
          </small>
        </div>
        <div>
          <h2>
            La base <Zh>词汇和语法</Zh>
          </h2>
          {["vocabulario", "gramatica"].map((k) => {
            const v = estadisticas[k];
            return (
              <div key={k} className="v3p-base">
                <span>
                  {SKILLS[k].es} <Zh>{SKILLS[k].zh}</Zh>
                </span>
                {v.pct == null ? (
                  <Link to="/ruta" className="v3p-enlace">
                    Empezar una lección <Zh>去学习</Zh>
                  </Link>
                ) : (
                  <>
                    <span className="v3p-medidor sola" role="meter" aria-label={SKILLS[k].es} aria-valuenow={v.pct} aria-valuemin={0} aria-valuemax={100}>
                      <i style={{ width: `${v.pct}%` }} />
                    </span>
                    <b>{v.pct} %</b>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <nav aria-label="Herramientas de examen · 考试工具">
          <Link to="/diagnostico">
            <CompassIcon size={20} aria-hidden="true" /> {datos.diag ? `Repetir el diagnóstico (${datos.diag.nivel})` : "Diagnóstico"} <Zh>水平测试</Zh>
          </Link>
          <Link to="/examinador-oral">
            <MicIcon size={20} aria-hidden="true" /> Examinador oral <Zh>口语考官</Zh>
          </Link>
          <Link to="/audicion">
            <HeadphonesIcon size={20} aria-hidden="true" /> Acentos <Zh>口音听力</Zh>
          </Link>
          <Link to="/oficial">
            <SparklesIcon size={20} aria-hidden="true" /> Exámenes <Zh>考试</Zh>
          </Link>
        </nav>
      </section>
    </div>
  );
}
