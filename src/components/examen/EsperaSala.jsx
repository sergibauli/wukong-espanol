// Espera única de la sala de examen: la misma hoja que va a salir (cabecera de laca, pestañas, tareas, texto y preguntas) con
// renglones en blanco. La usan PageLoader (mientras baja el código) y las páginas del examen (mientras bajan sus datos), con el
// mismo marcado, para que entre las dos no se note nada. Va en el paquete principal: no importa los estilos de la sala.
import * as React from "react";
import "../../styles/v34-dele-espera.css";

/** /oficial/A2/1 → ["oficial", "A2", "1"] · /examenes/A2/1 → ["examenes", …] · otra ruta → null */
export function salaDeRuta(ruta) {
  const m = /^\/(oficial|examenes)\/(a1|a2|b1|b2)\/([^/]+)\/?$/i.exec(ruta);
  return m && [m[1], m[2].toUpperCase(), m[3]];
}
const PRUEBAS = [["读", "Lectura", "阅读"], ["听", "Auditiva", "听力"], ["写", "Escrita", "写作"], ["说", "Oral", "口语"], ["评", "Nota", "成绩"]];
const SECCIONES = [["Vocabulario", "词汇"], ["Lectura", "阅读"], ["Audición", "听力"], ["Ejercicios", "练习"], ["Gramática", "语法"], ["Fotografía", "照片"], ["Escritura", "写作"], ["Monólogo", "独白"], ["Interacción", "互动"]];
const Renglones = ({ anchos }) => anchos.map((a, i) => <i key={i} className="esl-r" style={{ width: `${a}%` }} />);

export function EsperaSala({ tipo, nivel, numero }) {
  const oficial = tipo === "oficial";
  // el latido sigue el reloj de la página: si se vuelve a montar, no da un salto
  const [latido] = React.useState(() => ({ "--esl-t": `${-Math.round(performance.now() % 1800)}ms` }));
  return (
    <div className={`esl gm-no-adapt ${oficial ? "" : "practica"}`} style={latido} role="status" aria-live="polite">
      <span className="esl-voz">
        Cargando el examen · <span lang="zh-CN">正在加载试卷</span>
      </span>
      <div className="esl-sala" aria-hidden="true">
        <div className="esl-marco">
          <div className="esl-fila">
            <i className="esl-b" />
            <div className="esl-titulo">
              {oficial ? (
                <b>
                  <span className="esl-largo">Comprensión de lectura</span>
                  <span className="esl-corto">Lectura</span> <span lang="zh-CN">阅读理解</span>
                </b>
              ) : (
                <b><i className="esl-r claro" /></b>
              )}
              <small>{oficial ? `${nivel} · ${String(numero).padStart(2, "0")}` : `${nivel} · ${numero}`}</small>
            </div>
            {oficial && <i className="esl-b modo" />}
            {oficial && <i className="esl-b reloj" />}
            <i className="esl-b pdf" />
          </div>
          <div className="esl-pruebas">
            {(oficial ? PRUEBAS : SECCIONES.map((s) => [null, ...s])).map(([glifo, es, zh], i) => (
              <span key={es} className={i ? "" : "sel"}>
                {glifo ? <em translate="no">{glifo}</em> : <i />}
                <span>
                  <b>{es}</b>
                  <small lang="zh-CN">{zh}</small>
                </span>
              </span>
            ))}
          </div>
        </div>
        {oficial ? (
          <div className="esl-hoja">
            <div className="esl-tareas">
              {[1, 2, 3, 4].map((n) => <span key={n} className={n === 1 ? "sel" : ""}><Renglones anchos={[46, 78]} /></span>)}
            </div>
            <div className="esl-tira"><i /><i /><i /><i /><i /></div>
            <div className="esl-consigna"><Renglones anchos={[92, 38]} /></div>
            <div className="esl-dos">
              <div className="esl-papel texto">
                <span />
                <Renglones anchos={[24, 92, 97, 88, 95, 91, 60, 94, 97, 86, 92, 40]} />
              </div>
              <div className="esl-preguntas">
                {[62, 54].map((a) => (
                  <div key={a} className="esl-papel pregunta">
                    <p><em /><Renglones anchos={[a]} /></p>
                    <u /><u /><u />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="esl-hoja">
            <div className="esl-cab"><em /><Renglones anchos={[28, 9]} /></div>
            <div className="esl-fichas">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="esl-papel"><Renglones anchos={[34, 14]} /><u /></div>
              ))}
            </div>
          </div>
        )}
        {oficial && <div className="esl-barra"><i /><i /></div>}
      </div>
    </div>
  );
}
