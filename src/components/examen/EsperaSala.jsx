// Espera única de la sala de examen: la misma pantalla que va a salir, con renglones en blanco. La usan PageLoader (mientras baja el código) y las páginas del examen (mientras bajan sus datos), con el
// mismo marcado, para que entre las dos no se note nada. Va en el paquete principal: no importa los estilos de la sala.
import * as React from "react";
import { createPortal } from "react-dom";
import "../../styles/v34-dele-nueva-arte.css";
import "../../styles/v34-dele-espera.css";

/** /oficial/A2/1 → ["oficial", "A2", "1"] · /examenes/A2/1 → ["examenes", …] · otra ruta → null */
export function salaDeRuta(ruta) {
  const m = /^\/(oficial|examenes)\/(a1|a2|b1|b2)\/([^/]+)\/?$/i.exec(ruta);
  return m && [m[1], m[2].toUpperCase(), m[3]];
}
const PRUEBAS = [["Lectura", "阅读"], ["Auditiva", "听力"], ["Escrita", "写作"], ["Oral", "口语"], ["Nota", "成绩"]];
const SECCIONES = [["Vocabulario", "词汇"], ["Lectura", "阅读"], ["Audición", "听力"], ["Ejercicios", "练习"], ["Gramática", "语法"], ["Fotografía", "照片"], ["Escritura", "写作"], ["Monólogo", "独白"], ["Interacción", "互动"]];
const Renglones = ({ anchos }) => anchos.map((a, i) => <i key={i} className="esl-r" style={{ width: `${a}%` }} />);

/** Los oficiales: viga, rollo, tablero con tres tablillas de jade y bandeja, en el mismo sitio que en components/examen/nueva/. */
function EsperaOficial({ nivel, numero, latido }) {
  return createPortal(
    <div className="esn gm-no-adapt" data-nivel={nivel} style={latido} role="status" aria-live="polite">
      <span className="esl-voz">
        Cargando el examen · <span lang="zh-CN">正在加载试卷</span>
      </span>
      <div className="esn-viga" aria-hidden="true">
        <b><span className="esn-pc">DELE {nivel}</span><span className="esn-mov">Lectura <span lang="zh-CN">阅读</span></span><small>{`${nivel} · ${numero}`}</small></b>
        <p className="esn-pc">{PRUEBAS.map(([es, zh], i) => <span key={es} className={i ? "" : "sel"}>{es} <span lang="zh-CN">{zh}</span></span>)}</p>
      </div>
      <div className="esn-escena" aria-hidden="true">
        <div className="esn-rollo"><div><Renglones anchos={[70, 44, 24, 92, 97, 88, 95, 91, 60, 94, 97, 86, 92, 40]} /></div></div>
        <div className="esn-col"><p><Renglones anchos={[38, 74]} /></p><u /><u /><u /></div>
      </div>
      <div className="esn-atril" aria-hidden="true" />
    </div>,
    document.body,
  );
}

export function EsperaSala({ tipo, nivel, numero }) {
  // el latido sigue el reloj de la página: si se vuelve a montar, no da un salto
  const [latido] = React.useState(() => ({ "--esl-t": `${-Math.round(performance.now() % 1800)}ms` }));
  if (tipo === "oficial") return <EsperaOficial nivel={nivel} numero={numero} latido={latido} />;
  return (
    <div className="esl gm-no-adapt practica" style={latido} role="status" aria-live="polite">
      <span className="esl-voz">
        Cargando el examen · <span lang="zh-CN">正在加载试卷</span>
      </span>
      <div className="esl-sala" aria-hidden="true">
        <div className="esl-marco">
          <div className="esl-fila">
            <i className="esl-b" />
            <div className="esl-titulo">
              <b><i className="esl-r claro" /></b>
              <small>{`${nivel} · ${numero}`}</small>
            </div>
            <i className="esl-b pdf" />
          </div>
          <div className="esl-pruebas">
            {SECCIONES.map(([es, zh], i) => (
              <span key={es} className={i ? "" : "sel"}>
                <i />
                <span>
                  <b>{es}</b>
                  <small lang="zh-CN">{zh}</small>
                </span>
              </span>
            ))}
          </div>
        </div>
        <div className="esl-hoja">
          <div className="esl-cab"><em /><Renglones anchos={[28, 9]} /></div>
          <div className="esl-fichas">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="esl-papel"><Renglones anchos={[34, 14]} /><u /></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
