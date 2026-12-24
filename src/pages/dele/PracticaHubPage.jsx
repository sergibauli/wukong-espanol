// Exámenes de práctica (#/examenes): cuatro ventanas, cada una con el paisaje y el rollo de su nivel, y debajo lo que le toca
// a este alumno: seguir donde lo dejó y las destrezas del examen (lib/practica.js; sin datos, invita a empezar).
import * as React from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRightIcon } from "lucide-react";
import { LightShell } from "../../components/layout/LightShell.jsx";
import { RolloExamen } from "../../components/dele/RolloExamen.jsx";
import { ObjetoDestreza } from "../../components/examen/taller/Objeto.jsx";
import { cuentaNivel, destrezaFloja, nombreExamen, paraSeguir, resumenFicha } from "../../lib/practica.js";
import "../../styles/v34-dele-rollos.css";
import "../../styles/v36-practica-entrada.css";

const NIVELES = [
  { key: "A1", nombre: "Acceso", zh: "入门级" },
  { key: "A2", nombre: "Plataforma", zh: "基础级" },
  { key: "B1", nombre: "Umbral", zh: "进阶级" },
  { key: "B2", nombre: "Avanzado", zh: "高阶级" },
];
const DESTREZAS = [
  ["vocabulario", "Vocabulario", "词汇"],
  ["lectura", "Lectura", "阅读"],
  ["audicion", "Audición", "听力"],
  ["escritura", "Escritura", "写作"],
  ["monologo", "Oral", "口语"],
];
const ESTADO = { nada: ["sin empezar", "未开始"], medias: ["a medias", "进行中"], hecha: ["terminada", "已完成"] };

export default function PracticaHubPage() {
  const navigate = useNavigate();
  const seguir = React.useMemo(() => paraSeguir(), []);
  const cuentas = React.useMemo(() => Object.fromEntries(NIVELES.map((l) => [l.key, cuentaNivel(l.key)])), []);
  const nuevo = !Object.values(cuentas).some((c) => c.empezados);
  const partes = seguir ? resumenFicha(seguir.ficha) : null;
  const pendiente = partes && (partes.find((d) => d.id === seguir.p && d.estado !== "hecha") || partes.find((d) => d.estado === "medias") || partes.find((d) => d.estado !== "hecha"));
  const nombre = pendiente && DESTREZAS.find((d) => d[0] === pendiente.id);
  const floja = React.useMemo(() => (seguir ? destrezaFloja(seguir.nivel) : null), [seguir]);
  return (
    <LightShell>
      <div className="de34-raiz">
        <div className="de34-hub">
          <header className="de34-hub__cab">
            <h1>
              Elige tu nivel <span lang="zh">选择级别</span>
            </h1>
            <p>
              50 simulacros por nivel, cinco destrezas en cada uno <span lang="zh">每级50套，每套五项技能</span>
            </p>
          </header>
          <div className="de34-mueble">
            {NIVELES.map((l) => (
              <div key={l.key} className="de34-nicho" data-nivel={l.key}>
                <RolloExamen
                  pose="nicho"
                  nivel={l.key}
                  tituloZh={l.zh}
                  onPulsar={() => navigate(`/examenes-nivel/${l.key}`)}
                  etiqueta={`Nivel ${l.key}, ${l.nombre}: abrir sus 50 simulacros${cuentas[l.key].empezados ? `, ${cuentas[l.key].terminados} terminados` : ""} · ${l.key} ${l.zh}，50套模拟题`}
                />
                <p className="de34-nicho__placa" aria-hidden="true">
                  <b>{l.key}</b>
                  <i>{l.nombre}</i>
                  <span lang="zh">{l.zh}</span>
                  {cuentas[l.key].empezados > 0 && (
                    <small>
                      <span>{cuentas[l.key].terminados} de 50 <span className="pr36-hub__larga">terminados <span lang="zh">已完成</span></span></span>
                      <i style={{ "--v": cuentas[l.key].terminados / 50, "--e": cuentas[l.key].empezados / 50 }} />
                    </small>
                  )}
                  <em>
                    <span>
                      Entrar <span lang="zh">进入</span>
                    </span>
                    <ArrowRightIcon size={18} aria-hidden="true" />
                  </em>
                </p>
              </div>
            ))}
          </div>
          <section className="pr36-ahora" data-nivel={seguir?.nivel} aria-label="Ahora · 现在">
            <div className="pr36-ahora__que">
              {seguir && nombre ? (
                <>
                  <h2>Sigue: {nombre[1]} <span lang="zh">继续：{nombre[2]}</span></h2>
                  <p>{seguir.nivel} · {nombreExamen(seguir.id)[0]} {nombreExamen(seguir.id)[2]}{seguir.ficha.tema ? ` · ${seguir.ficha.tema}` : ""}</p>
                </>
              ) : (
                <>
                  <h2>{nuevo ? "Empieza por tu nivel" : "Todo terminado. ¿Otro?"} <span lang="zh">{nuevo ? "从你的级别开始" : "都完成了，再来一套？"}</span></h2>
                  <p>{nuevo ? "Aquí verás qué te toca y qué repasar." : "Elige un rollo nuevo."} <span lang="zh">{nuevo ? "这里会显示下一步和需要复习的内容。" : "选一套新的。"}</span></p>
                </>
              )}
              {floja && <p className="pr36-floja">Lo que más te cuesta en {seguir.nivel}: <b>{floja.es}, {floja.pct} %</b> <span lang="zh">最弱：{floja.zh}</span></p>}
            </div>
            <ul>
              {DESTREZAS.map(([id, es, zh], i) => {
                const d = partes?.[i];
                const dentro = (
                  <>
                    <ObjetoDestreza id={id} />
                    <b>{es} <span lang="zh">{zh}</span></b>
                    {d && <i className="pr36-tramo" data-estado={d.estado} style={{ "--v": d.total ? Math.min(1, d.hechas / d.total) : 0 }} />}
                  </>
                );
                return <li key={id}>{seguir ? <Link to={`/examenes/${seguir.nivel}/${seguir.id}?p=${id}`} aria-label={`${es}, ${ESTADO[d.estado][0]} · ${zh}，${ESTADO[d.estado][1]}`}>{dentro}</Link> : <span>{dentro}</span>}</li>;
              })}
            </ul>
            {seguir && nombre && (
              <Link className="de34-abrir" to={`/examenes/${seguir.nivel}/${seguir.id}?p=${pendiente.id}`}>
                <span>Seguir <span lang="zh">继续</span></span> <ArrowRightIcon size={20} aria-hidden="true" />
              </Link>
            )}
          </section>
        </div>
      </div>
    </LightShell>
  );
}
