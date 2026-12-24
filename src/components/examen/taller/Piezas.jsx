import * as React from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, RotateCcwIcon, ShuffleIcon, Volume2Icon, XIcon } from "lucide-react";
import { ReyMono, Zh } from "../nueva/Marco.jsx";
import { reducirMovimiento } from "../SalaExamen.jsx";
import { decir } from "../../../lib/decirPractica.js";
import { aciertaPaso, contestado } from "./piezas.js";

// Ejercicios: piezas de jade sobre la mesa. Se toca una pieza y vuela a su hueco en la frase; otro toque la devuelve.

/** La pieza que acaba de cambiar de sitio viaja desde donde estaba */
function useVuelo(caja, valor) {
  const antes = React.useRef(new Map());
  const guardar = () => {
    antes.current = new Map([...(caja.current?.querySelectorAll("[data-pieza]") || [])].map((el) => [el.dataset.pieza, el.getBoundingClientRect()]));
  };
  React.useLayoutEffect(() => {
    if (!reducirMovimiento())
      caja.current?.querySelectorAll("[data-pieza]").forEach((el) => {
        const a = antes.current.get(el.dataset.pieza);
        const b = el.getBoundingClientRect();
        if (!a || !b.width || (Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2)) return;
        el.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)`, zIndex: 5 }, { transform: `translate(${(a.x - b.x) * 0.4}px, ${(a.y - b.y) * 0.4 - 18}px)`, offset: 0.5, zIndex: 5 }, { transform: "none", zIndex: 5 }], { duration: 300, easing: "cubic-bezier(.2,.8,.3,1)" });
      });
    antes.current = new Map();
  }, [valor, caja]);
  return guardar;
}

export function Piezas({ pasos, actual, onIr, respuestas, onValor, onComprobar, onRepetir, onOtros, onSeguir }) {
  const paso = pasos[actual];
  const caja = React.useRef(null);
  const { v, c } = respuestas[paso.clave] || {};
  const guardar = useVuelo(caja, JSON.stringify(v ?? null));
  const bien = c && aciertaPaso(paso, v);
  const listo = contestado(paso, v);
  const poner = (x) => {
    if (c) return;
    guardar();
    onValor(paso.clave, x);
  };
  const puestas = paso.forma === "orden" ? v || [] : [];
  const pieza = (i, texto, enHueco) => (
    <button key={i} type="button" className="pr36-pieza" data-pieza={`${paso.clave}-${i}`} data-c={c && enHueco ? (bien ? "ok" : "ko") : c && paso.forma === "pieza" && i === paso.correcta ? "ok" : undefined} disabled={!!c} lang={/[\u4e00-\u9fff]/.test(texto) ? "zh-CN" : "es"} aria-label={enHueco ? `Quitar «${texto}» · 取回` : `Poner «${texto}» · 放入`} onClick={() => poner(paso.forma === "orden" ? (enHueco ? puestas.filter((k) => k !== i) : [...puestas, i]) : enHueco ? null : i)}>
      {texto}
    </button>
  );
  const siguiente = pasos.findIndex((p, k) => k > actual && !respuestas[p.clave]?.c);
  const otro = siguiente >= 0 ? siguiente : pasos.findIndex((p, k) => k !== actual && !respuestas[p.clave]?.c);
  return (
    <>
      <div className="de34n-lado pr36-mandos">
        <div className="de34n-panel">
          <p className="de34n-estado"><b>Ejercicios <Zh>练习</Zh></b></p>
          {onOtros && <button type="button" className="de34n-lac negra" onClick={onOtros}><ShuffleIcon size={17} aria-hidden="true" /> <span>Otros <Zh>换一组</Zh></span></button>}
        </div>
        <ReyMono />
      </div>
      <section className="pr36-mesa" ref={caja} aria-label={`Ejercicio ${actual + 1} de ${pasos.length} · 第${actual + 1}题`}>
        <div className="pr36-mesa-corre">
          <header>
            <h2 tabIndex={-1}>{paso.titulo[0]} <Zh>{paso.titulo[1]}</Zh></h2>
            {paso.consigna && <p>{paso.consigna} <Zh>{paso.consignaZh}</Zh></p>}
          </header>
          <div className="de34n-rollo pr36-tira" data-texto={paso.texto || undefined}>
            <div className="de34n-papel" />
            <div className="pr36-frase" lang="es" key={paso.clave}>
              {paso.forma === "dictado" && (
                <button type="button" className="pr36-gonguito" onClick={() => decir(paso.respuesta)} aria-label="Escuchar la frase · 播放句子"><Volume2Icon aria-hidden="true" /></button>
              )}
              {paso.frase && (
                <p>
                  {paso.frase.map((t, k) =>
                    t === null ? (
                      <span key={k} className="pr36-hueco" data-lleno={v !== undefined && v !== null ? "" : undefined}>{v !== undefined && v !== null ? pieza(v, paso.opciones[v], true) : <i aria-label="hueco · 空格" />}</span>
                    ) : (
                      <React.Fragment key={k}>{t}</React.Fragment>
                    ),
                  )}
                </p>
              )}
              {paso.forma === "orden" && (
                <div className="pr36-cama" aria-label="Tu frase · 你的句子">
                  {puestas.map((i) => pieza(i, paso.piezas[i], true))}
                  {Array.from({ length: paso.piezas.length - puestas.length }, (_x, k) => <i key={`h${k}`} aria-hidden="true" />)}
                </div>
              )}
              {(paso.forma === "dictado" || paso.forma === "escribe") && (
                <textarea rows={2} value={v || ""} readOnly={!!c} onChange={(e) => onValor(paso.clave, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (listo && !c) onComprobar(paso); } }} spellCheck={false} autoCapitalize="sentences" lang="es" aria-label="Tu frase · 你的句子" placeholder={paso.forma === "dictado" ? "Escribe lo que oyes… 写下你听到的" : "Escribe la frase… 写出句子"} />
              )}
              {paso.nota && (paso.forma !== "dictado" || c) && <p className="pr36-nota" lang="zh-CN">{paso.nota}</p>}
            </div>
          </div>
          {(paso.forma === "pieza" || paso.forma === "orden") && !(c && paso.forma === "orden") && (
            <div className="pr36-bandeja" role="group" aria-label="Piezas · 选项">
              {(paso.forma === "orden" ? paso.piezas : paso.opciones).map((t, i) => (paso.forma === "orden" ? puestas.includes(i) : v === i) ? <span key={i} className="pr36-pieza vacia" aria-hidden="true">{t}</span> : pieza(i, t, false))}
            </div>
          )}
          {c && (
            <div className="de34n-porque" data-acierto={bien} role="status">
              <h3>{bien ? <><CheckIcon size={19} strokeWidth={3.4} aria-hidden="true" /> ¡Correcto! <Zh>回答正确</Zh></> : <><XIcon size={19} strokeWidth={3.4} aria-hidden="true" /> La respuesta: {paso.forma === "pieza" ? paso.opciones[paso.correcta] : paso.respuesta} <Zh>正确答案</Zh></>}</h3>
              {paso.explica && <p>{paso.explica} {paso.explicaZh && <Zh>{paso.explicaZh}</Zh>}</p>}
              <div>
                {paso.decir && <button type="button" onClick={() => decir(paso.decir)}><Volume2Icon size={17} aria-hidden="true" /> Escuchar <Zh>听</Zh></button>}
                {!bien && <button type="button" onClick={() => onRepetir(paso.clave)}><RotateCcwIcon size={17} aria-hidden="true" /> Reintentar <Zh>再试一次</Zh></button>}
              </div>
            </div>
          )}
        </div>
        <div className="de34n-pasos">
          <button type="button" className="de34n-lac negra" disabled={actual === 0} onClick={() => onIr(actual - 1)} aria-label="Anterior · 上一题"><ArrowLeftIcon size={20} aria-hidden="true" /> <span>Anterior</span></button>
          {!c && <button type="button" className="de34n-lac negra de34n-comp" disabled={!listo} onClick={() => onComprobar(paso)}><span>Comprobar <Zh>检查</Zh></span></button>}
          <button type="button" className={`de34n-lac de34n-sig ${c ? "oro" : "negra"}`} onClick={() => (otro >= 0 ? onIr(otro) : onSeguir())}><span>{otro >= 0 ? "Siguiente" : "Gramática"} <Zh>{otro >= 0 ? "下一题" : "语法"}</Zh></span> <ArrowRightIcon size={20} aria-hidden="true" /></button>
        </div>
      </section>
    </>
  );
}
