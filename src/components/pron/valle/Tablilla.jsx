// La tablilla de laca que cuelga en el valle: antes de hablar, cómo poner la boca; después, qué ha pasado y cómo arreglarlo.
import * as React from "react";
import { BadgeCheckIcon, EarIcon, EyeIcon, MicIcon, MicOffIcon, MountainIcon, ThumbsUpIcon, WrenchIcon } from "lucide-react";
import { ARTICULACION, sonora } from "../articulacion.js";
import { trucoDe } from "../diagnostico.js";
import { partes } from "../textos.jsx";

const Zh = ({ children }) => <span lang="zh-Hans">{children}</span>;
// Lo que hace la boca en cada vocal (la segunda mitad de la sílaba)
const VOCALES = { a: ["Boca muy abierta, lengua baja", "口张大，舌放低"], e: ["Boca a medias, lengua delante", "口半开，舌靠前"], i: ["Labios estirados, lengua alta", "嘴角拉开，舌抬高"], o: ["Labios redondos", "双唇收圆"], u: ["Labios redondos hacia delante", "双唇收圆前突"] };

const TITULOS = { sin: ["No hay micrófono", "没有麦克风"], permiso: ["Micrófono bloqueado", "麦克风未授权"], espera: ["Permite el micrófono", "请允许使用麦克风"] };

export function Tablilla({ familia, silaba, paso, momento, aviso, resultado, oido, repasar, decide, sinVoz, onBoca, onBien, onEntiende }) {
  const r = resultado, a = ARTICULACION[familia.id];
  if (aviso)
    return (
      <Marco clase="is-aviso" llave="aviso">
        <h2><MicOffIcon size={22} aria-hidden="true" /> <span>{(aviso.titulo || TITULOS[aviso.tipo] || TITULOS.sin)[0]} <Zh>{(aviso.titulo || TITULOS[aviso.tipo] || TITULOS.sin)[1]}</Zh></span></h2>
        <p>{aviso.es}</p>
        <p lang="zh-Hans">{aviso.zh}</p>
        {aviso.tipo !== "nada" && <button type="button" className="ve35-boton" onClick={onBien}><ThumbsUpIcon size={18} aria-hidden="true" /> Lo he dicho bien <Zh>我说对了</Zh></button>}
      </Marco>
    );
  if (r) {
    const Icono = r.tono === "bien" ? BadgeCheckIcon : r.tono === "arregla" ? WrenchIcon : EarIcon;
    return (
      <Marco clase={`is-${r.tono}${r.logro ? " is-logro" : ""}`} llave={r}>
        <h2><Icono size={23} aria-hidden="true" /> <span>{r.que[0]} <Zh>{r.que[1]}</Zh></span></h2>
        {r.cifra && <p className="ve35-cifra">{r.cifra[0]} <Zh>{r.cifra[1]}</Zh></p>}
        {r.como && (
          <div className="ve35-como">
            <p>{r.como[0]}</p>
            <p lang="zh-Hans">{r.como[1]}</p>
          </div>
        )}
        {oido && <p className={`ve35-oido${oido.ok ? " is-ok" : ""}`} role="status">{oido.estado === "oyendo" ? <>Dilo otra vez, te escucho… <Zh>请再说一遍</Zh></> : oido.estado === "sin" ? <>El reconocimiento de voz no responde aquí <Zh>语音识别不可用</Zh></> : oido.ok ? <>Se te entiende: «{oido.texto}» <Zh>识别正确</Zh></> : <>El navegador ha entendido «{oido.texto}» <Zh>浏览器听到的</Zh></>}</p>}
        <div className="ve35-fila">
          {r.tono !== "bien" && <button type="button" className="ve35-boton is-ver" onClick={onBoca}><EyeIcon size={18} aria-hidden="true" /> Ver la boca <Zh>看口型</Zh></button>}
          {onEntiende && <button type="button" className="ve35-boton" onClick={onEntiende}><MicIcon size={18} aria-hidden="true" /> ¿Se me entiende? <Zh>语音识别</Zh></button>}
          {r.tono === "oido" && !repasar && <button type="button" className={`ve35-boton${decide ? " is-oro" : ""}`} onClick={onBien}><ThumbsUpIcon size={18} aria-hidden="true" /> Suena igual <Zh>听起来一样</Zh></button>}
        </div>
      </Marco>
    );
  }
  const yaBien = sinVoz && <button type="button" className="ve35-boton" onClick={onBien}><ThumbsUpIcon size={18} aria-hidden="true" /> Ya lo he dicho bien <Zh>我说对了</Zh></button>;
  if (paso.kind !== "silaba") return yaBien ? <Marco clase="is-corta" llave="ya">{yaBien}</Marco> : null; // las palabras están en la repisa: el valle queda libre
  const vocal = VOCALES[partes(silaba.s)[1].slice(-1).normalize("NFD")[0]], enVocal = (momento === "vocal" || !a.c.length) && vocal, truco = trucoDe(familia, silaba.s);
  const [lugar, modo] = enVocal ? [vocal, a.c.length ? ["El aire sale libre", "气流畅通"] : a.modo] : [a.lugar, a.modo], vibra = enVocal || sonora(familia.id);
  return (
    <Marco clase="is-boca" llave={`boca${paso.es}`}>
      <h2><span>Di solo «{silaba.s}» <Zh>只说“{silaba.s}”</Zh></span></h2>
      <ul>
        <li><i className="ve35-punto" aria-hidden="true" /><span>{lugar[0]} <Zh>{lugar[1]}</Zh></span></li>
        <li><i className="ve35-soplo" aria-hidden="true" /><span>{modo[0][0].toUpperCase() + modo[0].slice(1)} <Zh>{modo[1]}</Zh></span></li>
        <li className={vibra ? "" : "is-muda"}>
          <svg viewBox="0 0 22 12" width="22" height="12" aria-hidden="true"><path d={vibra ? "M1 6q2.5-8 5 0t5 0 5 0 5 0" : "M1 6h20"} /></svg>
          <span>{vibra ? "La garganta vibra" : "La garganta no vibra"} <Zh>{vibra ? "声带振动" : "声带不振动"}</Zh></span>
        </li>
      </ul>
      <div className="ve35-como">
        <p>{(truco || [familia.pista])[0]}</p>
        <p lang="zh-Hans">{truco ? truco[1] : familia.consejoZh}</p>
      </div>
      {yaBien}
    </Marco>
  );
}

/** Al llegar al final de la sílaba. */
export function Cumbre({ silaba, aciertos, total, dominada, propia, siguiente, onSiguiente, onRepetir }) {
  return (
    <Marco clase="is-cumbre" llave="cumbre">
      <h2><MountainIcon size={23} aria-hidden="true" /> <span>{dominada ? `«${silaba.s}» es tuya` : "Fin de la sílaba"} <Zh>{dominada ? "音节已掌握" : "练习完成"}</Zh></span></h2>
      <p><b>{aciertos} de {total}</b> {propia ? <>bien, según tú <Zh>自评</Zh></> : <>bien dichas <Zh>说对了</Zh></>}</p>
      {dominada && <p>Una linterna nueva sube en tu valle. <Zh>山谷里升起一盏新灯</Zh></p>}
      {!dominada && <p>Con 7 de cada 10 queda dominada. <Zh>达到70%即可掌握</Zh></p>}
      <div className="ve35-fila">
        <button type="button" className={`ve35-boton${dominada ? " is-oro" : ""}`} onClick={onSiguiente}>Seguir: «{siguiente}» <Zh>下一个</Zh></button>
        <button type="button" className={`ve35-boton${dominada ? "" : " is-oro"}`} onClick={onRepetir}>Repetir <Zh>再练</Zh></button>
      </div>
    </Marco>
  );
}

function Marco({ clase, llave, children }) {
  return (
    <aside className={`ve35-tablilla ${clase}`} aria-live="polite">
      <div className="ve35-tablilla__dentro" key={typeof llave === "string" ? llave : llave.que[0]}>{children}</div>
    </aside>
  );
}
