import * as React from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, EyeIcon, InfoIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { explicacionZh, etiquetaOpcion, letra } from "../SalaExamen.jsx";
import { Zh, useSigueAbajo } from "./Marco.jsx";

export const esDeLetras = (item) => (item?.opciones || []).length > 1 && item.opciones.every((v) => /^[A-L]$/.test(String(v).trim()));
/** Letra que se ve de una opción: la suya en las tareas de relacionar, A/B/C en las demás */
export const letraDe = (item, i) => (esDeLetras(item) ? String(item.opciones[i]).trim() : letra(i));
/** Orden en pantalla: las letras, alfabéticas; el valor guardado sigue siendo el índice original */
export const ordenDe = (item) => {
  const orden = item.opciones.map((_x, i) => i);
  return esDeLetras(item) ? orden.sort((a, b) => letraDe(item, a).localeCompare(letraDe(item, b))) : orden;
};

/**
 * Una pregunta: tablero con el enunciado y sus opciones.
 * textos: { letra: texto } si las letras tienen texto propio (enunciados de la auditiva, fragmentos); sin él, y si la
 * pregunta es de letras, salen como teclas y sus textos están en el pergamino.
 */
export function Pregunta({ item, num, de, tarea, valor, revelada, modoExamen, textos, usadas, falta, onElegir, onComprobar, onReintentar, onVerTexto, onVerGuion, onSiguienteFallo, onConsigna, anterior, siguiente, tocaComprobar }) {
  const [frase, setFrase] = React.useState(false);
  const [sello, setSello] = React.useState(null); // la opción recién elegida: ahí cae el sello
  const caja = React.useRef(null);
  useSigueAbajo(caja, revelada);
  const letras = esDeLetras(item);
  const teclas = letras && !textos;
  const respondida = valor !== undefined && valor !== null;
  const acierto = revelada && valor === item.correcta;
  const enunciado = String(item.enunciado || "");
  // Al comprobar, la columna vuelve arriba: pregunta, tu respuesta, la buena y, debajo, el porqué. El foco no se pierde con la opción apagada
  const antes = React.useRef(revelada);
  React.useEffect(() => {
    if (revelada && !antes.current && caja.current) {
      caja.current.scrollTop = 0;
      if (document.activeElement === document.body || caja.current.contains(document.activeElement)) caja.current.querySelector("h2")?.focus({ preventScroll: true });
    }
    antes.current = revelada;
  }, [revelada]);
  const clase = (i) => (!revelada ? (valor === i ? "elegida" : undefined) : i === item.correcta ? "ok" : i === valor ? "ko" : "resto");
  return (
    <section className="de34n-col" aria-label={`Pregunta ${item.num}`}>
      <div className="de34n-col-corre" ref={caja}>
        <div className="de34n-tablero" data-revelada={revelada || undefined} data-largo={enunciado.length > 75 ? (enunciado.length > 120 ? 2 : 1) : undefined}>
          <small>
            {tarea ? `Tarea ${tarea} · ` : ""}Pregunta {num} de {de} <Zh>第{num}题</Zh>
            {onConsigna && (
              <button type="button" onClick={onConsigna} aria-label="Instrucciones de la tarea · 答题说明" title="Instrucciones · 说明">
                <InfoIcon size={19} />
              </button>
            )}
          </small>
          <h2 data-enunciado={item.num} tabIndex={-1}>{enunciado}</h2>
          {falta && <p>{falta}</p>}
        </div>
        <div className={teclas ? "de34n-teclas" : "de34n-opciones"} data-n={item.opciones.length} data-muchas={!teclas && item.opciones.length > 4} role="radiogroup" aria-label={`Opciones de la pregunta ${item.num} · 选项`}>
          {ordenDe(item).map((i) => {
            const L = letraDe(item, i);
            const c = clase(i);
            const texto = letras ? textos?.[L] : item.opciones[i];
            return (
              <button key={i} type="button" role="radio" aria-checked={valor === i} data-opcion={i} data-c={c} data-cae={sello === i || undefined} disabled={revelada} className="de34n-op" onClick={() => { setSello(i); onElegir(i); }} aria-label={teclas ? `${L}${usadas?.[L] ? `, usada en la ${usadas[L]}` : ""}` : undefined}>
                <b>{L}</b>
                {!teclas && <span>{texto}</span>}
                {usadas?.[L] && c !== "elegida" && !revelada && <em aria-hidden={teclas}>→ {usadas[L]}</em>}
                {c === "elegida" && !teclas && <i className="de34n-sello" lang="zh-CN" aria-hidden="true" translate="no">选</i>}
                {c === "ok" && <i className="de34n-marca ok"><CheckIcon size={18} strokeWidth={3.4} aria-label="correcta · 正确" /></i>}
                {c === "ko" && <i className="de34n-marca ko"><XIcon size={18} strokeWidth={3.4} aria-label="tu respuesta, incorrecta · 你的答案，错误" /></i>}
              </button>
            );
          })}
        </div>
        {revelada && (
          <div className="de34n-porque" data-clave={item.num} data-acierto={acierto} role="status">
            <h3>
              {acierto ? <>¡Correcto! <Zh>回答正确</Zh></> : <>{respondida ? "" : "Sin responder. "}La correcta es la {etiquetaOpcion(item, item.correcta)} <Zh>正确答案 {etiquetaOpcion(item, item.correcta)}</Zh></>}
            </h3>
            {item.justificacion && <p data-justificacion={item.num}>{item.justificacion}</p>}
            <p lang="zh-CN">{explicacionZh(item, valor).replace("依据见下方原文句子。", "点击下方按钮可查看原文依据。")}</p>
            {frase && item.fraseSoporte && <blockquote data-frase={item.num}>«{item.fraseSoporte}»</blockquote>}
            <div>
              {item.fraseSoporte && (
                <button type="button" onClick={() => { if (!onVerTexto?.(item.fraseSoporte)) setFrase((v) => !v); }}>
                  <EyeIcon size={17} aria-hidden="true" /> {onVerTexto ? "Ver en el texto" : "Ver la frase"} <Zh>{onVerTexto ? "在原文中查看" : "查看原句"}</Zh>
                </button>
              )}
              {!item.fraseSoporte && onVerGuion && (
                <button type="button" onClick={onVerGuion}>
                  <EyeIcon size={17} aria-hidden="true" /> Ver el texto del audio <Zh>看录音原文</Zh>
                </button>
              )}
              {!acierto && onReintentar && (
                <button type="button" onClick={onReintentar}>
                  <RotateCcwIcon size={17} aria-hidden="true" /> Reintentar <Zh>再试一次</Zh>
                </button>
              )}
              {onSiguienteFallo && (
                <button type="button" onClick={onSiguienteFallo}>
                  Siguiente fallo <Zh>下一错题</Zh> <ArrowRightIcon size={17} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      {!teclas && item.opciones.length <= 4 && <div className="de34n-nudo" aria-hidden="true"><i /><i /></div>}
      <div className="de34n-pasos">
        <button type="button" className="de34n-lac negra" disabled={anterior.fin} onClick={anterior.onClick} aria-label="Anterior · 上一题">
          <ArrowLeftIcon size={20} aria-hidden="true" /> <span>Anterior</span>
        </button>
        {!modoExamen && !revelada && (
          <button type="button" className={`de34n-lac de34n-comp ${tocaComprobar ? "oro" : "negra"}`} disabled={!respondida} onClick={onComprobar}>
            <span>Comprobar <Zh>检查</Zh></span>
          </button>
        )}
        <button type="button" className={`de34n-lac de34n-sig ${siguiente.madera ? "negra" : "oro"}`} onClick={siguiente.onClick}>
          <span>{siguiente.es} <Zh>{siguiente.zh}</Zh></span> <ArrowRightIcon size={20} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
