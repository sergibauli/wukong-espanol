// v34 · Acta del examen oral: la corrección de la IA, tal cual llega, como cierre del juez. Mismos datos y acciones que
// CorrectionCard (que es de fondo oscuro y la usan otras pantallas); aquí en tinta sobre papel y con el sello del veredicto.
import * as React from "react";
import { CheckIcon, LoaderIcon, MinusIcon, PenLineIcon, XIcon } from "lucide-react";
import { CuotaIA } from "../ui/CuotaIA.jsx";
import { u as useCorrection } from "../CorrectionDisplay.jsx";
import { esLimite } from "./limiteIA.js";

const lista = (l) => (Array.isArray(l) ? l : []);
const nota03 = (c) => Math.max(0, Math.min(3, Number(c.nota) || 0));

function Apartado({ es, zh, children }) {
  return (
    <section>
      <h3>
        {es} <span lang="zh">{zh}</span>
      </h3>
      {children}
    </section>
  );
}

/** <ActaExamen data={corrección de correctText} nivel tema sellada /> · sellada: el juez ya ha golpeado y cae el sello */
export function ActaExamen({ data, nivel, tema, sellada = true }) {
  const p = data.puntuacion;
  const [es, zh] = p >= 80 ? ["Excelente", "优秀"] : p >= 60 ? ["Aprobado", "及格"] : ["Necesita práctica", "需练习"];
  return (
    <article className={`vz34-acta ${data.apto ? "apto" : "no-apto"} ${sellada ? "sellada" : ""}`} aria-label="Acta del examen · 考试成绩单">
      <header>
        <div>
          <h2>
            Acta del examen <span lang="zh">成绩单</span>
          </h2>
          <p>
            DELE {nivel} · {tema}
          </p>
          <p className="vz34-acta-nota">
            <b>{p}</b>
            <span>/100</span>
          </p>
          <p className="vz34-acta-valor">
            {es} <span lang="zh">{zh}</span>
          </p>
        </div>
        <p className="vz34-sello">
          <span lang="zh" translate="no">{data.apto ? "通过" : "未过"}</span>
          <b>{data.apto ? "Apto" : "No apto"}</b>
        </p>
      </header>

      {data.palabras != null && (
        <p className="vz34-acta-dato">
          {data.palabras} palabras{data.rango ? ` (exigidas ${data.rango})` : ""} <span lang="zh">字数</span>
        </p>
      )}
      {lista(data.penalizaciones).length > 0 && (
        <ul className="vz34-acta-pen">
          {data.penalizaciones.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      )}
      {lista(data.criterios).length > 0 && (
        <Apartado es="Criterios del examen" zh="评分标准">
          <ul className="vz34-acta-criterios">
            {data.criterios.map((c, i) => (
              <li key={i}>
                <b>{c.criterio}</b>
                <em>{c.banda || `${c.nota}/3`}</em>
                <i aria-hidden="true" style={{ "--n": nota03(c) / 3 }} />
                {c.comentario && <p>{c.comentario}</p>}
              </li>
            ))}
          </ul>
        </Apartado>
      )}
      {lista(data.puntos).length > 0 && (
        <Apartado es="Puntos del enunciado" zh="题目要点">
          <ul className="vz34-acta-puntos">
            {data.puntos.map((q, i) => {
              const [clase, Icono, dice] = /no tratado/i.test(q.estado) ? ["no", XIcon, "No tratado"] : /incompleto/i.test(q.estado) ? ["medio", MinusIcon, "Incompleto"] : ["si", CheckIcon, "Tratado"];
              return (
                <li key={i} className={clase}>
                  <Icono size={18} strokeWidth={3} role="img" aria-label={dice} /> {q.punto}
                </li>
              );
            })}
          </ul>
        </Apartado>
      )}
      {lista(data.errores).length > 0 && (
        <Apartado es="Errores" zh="错误">
          <ul className="vz34-acta-errores">
            {data.errores.map((e, i) => (
              <li key={i}>
                <del>{e.original}</del>
                <ins>{e.correccion}</ins>
                {e.tipo && <small>{e.tipo}</small>}
                {e.explicacion && <p>{e.explicacion}</p>}
              </li>
            ))}
          </ul>
        </Apartado>
      )}
      {data.textoCorregido && (
        <Apartado es="Texto corregido" zh="修正文本">
          <p className="vz34-acta-texto">{data.textoCorregido}</p>
        </Apartado>
      )}
      {lista(data.fortalezas).length > 0 && (
        <Apartado es="Fortalezas" zh="优点">
          <ul className="vz34-acta-lista">{data.fortalezas.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </Apartado>
      )}
      {lista(data.sugerencias).length > 0 && (
        <Apartado es="Sugerencias" zh="建议">
          <ul className="vz34-acta-lista">{data.sugerencias.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </Apartado>
      )}
      <p className="vz34-acta-dato">
        Nivel <abbr title="Marco Común Europeo de Referencia para las lenguas">MCER</abbr>: <b>{data.nivelCERL}</b>
      </p>
      <Reescribir data={data} />
    </article>
  );
}

// Reescritura guiada: el alumno corrige su texto, lo vuelve a entregar y compara
function Reescribir({ data }) {
  const { correctText, isCorrecting } = useCorrection();
  const [abierto, setAbierto] = React.useState(false);
  const [texto, setTexto] = React.useState(data.original || "");
  const [nuevo, setNuevo] = React.useState(null);
  if (!data.original || !data.args) return null;
  const errores = lista(data.errores), arreglados = errores.filter((e) => e.original && e.original !== "—" && !texto.includes(e.original)).length;
  const enviar = async () => {
    const r = await correctText(texto, ...data.args);
    setNuevo(r?.data || { fallo: true, mensaje: "", limite: !!r?.limitReached });
  };
  if (!abierto)
    return (
      <div className="vz34-acta-reescribe">
        <button type="button" onClick={() => setAbierto(true)}>
          <PenLineIcon size={18} aria-hidden="true" />
          <span>
            Reescribir con la corrección <span lang="zh">根据批改重写</span>
          </span>
        </button>
        <CuotaIA variante="linea" className="vz34-e-cuota" />
      </div>
    );
  return (
    <div className="vz34-acta-reescribe">
      <label className="vz34-e-notas">
        <span>
          Corrige tu texto <span lang="zh">修改后重新提交</span>
        </span>
        <textarea rows={8} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      {errores.length > 0 && (
        <p>
          Errores ya arreglados: {arreglados}/{errores.length} <span lang="zh">已改正的错误</span>
        </p>
      )}
      <button type="button" onClick={enviar} disabled={isCorrecting || texto.trim() === data.original.trim()}>
        {isCorrecting && <LoaderIcon size={18} className="gira" aria-hidden="true" />}
        <span>
          {isCorrecting ? "Corrigiendo…" : "Volver a corregir"} <span lang="zh">{isCorrecting ? "批改中…" : "再次批改"}</span>
        </span>
      </button>
      <div role="status">
        {nuevo?.fallo && (
          <p>
            {nuevo.limite || esLimite(nuevo) ? "No quedan consultas esta semana: se renuevan el lunes." : "No se ha podido corregir."}{" "}
            <span lang="zh">{nuevo.limite || esLimite(nuevo) ? "本周次数已用完，周一更新" : "暂时无法批改"}</span>
          </p>
        )}
        {nuevo && !nuevo.fallo && (
          <>
            <p className="vz34-acta-antes">
              Antes <span lang="zh">之前</span> <b>{data.puntuacion}</b> → Ahora <span lang="zh">现在</span> <b>{nuevo.puntuacion}</b> · {nuevo.apto ? "Apto" : "No apto"}
            </p>
            <ul className="vz34-acta-criterios">
              {lista(nuevo.criterios).map((c, i) => {
                const antes = lista(data.criterios).find((x) => x.criterio === c.criterio);
                return (
                  <li key={i}>
                    <b>{c.criterio}</b>
                    <em>
                      {antes ? `${antes.nota} → ` : ""}
                      {c.nota}/3{antes && c.nota !== antes.nota ? (c.nota > antes.nota ? " ▲" : " ▼") : ""}
                    </em>
                    <i aria-hidden="true" style={{ "--n": nota03(c) / 3 }} />
                  </li>
                );
              })}
            </ul>
            {lista(nuevo.errores).length > 0 && (
              <p>
                {nuevo.errores.length === 1 ? "Queda 1 error" : `Quedan ${nuevo.errores.length} errores`} por corregir <span lang="zh">还有错误需要修改</span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
