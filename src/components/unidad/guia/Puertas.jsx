// v38 · Puertas de luna (月亮门): la frase tiene un hueco, o una parte señalada, y solo una puerta es la suya.
import * as React from "react";
import { ArrowRightIcon } from "lucide-react";
import { Img, Recado, Vueltas, useRondas } from "./piezas.jsx";
import { suena } from "./sonidos.js";
import { Tablilla } from "./Tablillas.jsx";
import { useVoz } from "./useVoz.js";

export function ActoPuertas({ acto, brotar }) {
  const { ops, casos, ver, sentido } = acto;
  const J = useRondas(casos.length, brotar);
  const decir = useVoz();
  const c = casos[J.i];
  const tocar = (i) => {
    if (J.bien) return;
    if (i !== c.i) return J.fallar(i);
    suena("puerta");
    J.acertar();
    decir(c.es, 380);
  };
  return (
    <div className="un38g-acto" data-acto="puertas" data-n={ops.length} data-sentido={sentido ? "" : undefined}>
      <div className="un38g-escena" ref={J.caja}>
        {ops.map((o) => {
          const abre = J.bien && o.i === c.i;
          const letra = sentido ? c.ops[o.i] : o.n;
          return (
            <button key={o.i} type="button" className="un38g-puerta" data-abre={abre || undefined} data-mal={J.mal === o.i ? J.veces : undefined} aria-label={`Puerta: ${letra}${o.zh ? ` · ${o.zh}` : ""}`} onClick={() => tocar(o.i)}>
              <span key={J.mal === o.i ? J.veces : 0}>
                <Img n="puerta-cerrada" />
                <Img n="puerta-abierta" />
              </span>
              <strong lang={sentido ? "zh" : undefined}>
                {letra}
                {!sentido && <i lang="zh">{o.zh}</i>}
              </strong>
            </button>
          );
        })}
      </div>
      <div className="un38g-frente">
        {sentido ? (
          <div className="un38g-dicho">
            <span className="un38g-palabra"><Tablilla key={c.es} k="d">{c.pieza}</Tablilla></span>
          </div>
        ) : (
          <p className="un38g-frase" key={J.i} data-voz={J.bien || ver ? c.es : undefined}>
            {c.antes}
            {ver || J.bien ? <mark>{c.pieza}</mark> : <mark className="es-hueco" aria-label="hueco"> </mark>}
            {c.despues}
          </p>
        )}
        {!sentido && <p className="un38g-pista" lang="zh">{c.zh || "\u00a0"}</p>}
        {J.bien ? (
          <Recado es={sentido ? "Ese es su significado" : "¡Es su puerta!"} zh={sentido ? "这才是它的意思" : "就是这扇门！"} tono="bien" />
        ) : J.mal !== null ? (
          <Recado es={sentido ? "Ese es el que engaña" : "Por ahí no: prueba otra"} zh={sentido ? "这是容易误会的意思" : "不是这扇，再试试"} tono="mal" />
        ) : (
          <Recado es={sentido ? "¿Qué significa de verdad?" : ver ? "¿A qué puerta va lo señalado?" : "¿Qué puerta completa la frase?"} zh={sentido ? "它真正的意思是？" : ver ? "标出的部分属于哪扇门？" : "哪扇门能补全句子？"} />
        )}
        <div className="un38g-mandos">
          <Vueltas n={casos.length} i={J.i} bien={J.bien} />
          {J.bien && (
            <button type="button" className="un38g-boton es-oro" onClick={J.seguir}>
              {J.ultima ? "Otra vez" : "Otra"} <i lang="zh">{J.ultima ? "再来" : "下一个"}</i> <ArrowRightIcon size={19} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
