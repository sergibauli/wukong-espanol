import * as React from "react";
import { ArrowDownIcon, CheckIcon, ChevronsDownIcon, ChevronsUpIcon, HighlighterIcon } from "lucide-react";
import TextoDele from "../../dele/TextoDele.jsx";
import { parrafosDele } from "../../../lib/textoDele.js";
import { reducirMovimiento } from "../SalaExamen.jsx";
import { ReyMono, Rollo, Zh } from "./Marco.jsx";
import { haySubrayador, useLapiz, useSubrayado } from "./subrayado.js";
import "../../../styles/v34-dele-nueva-vida.css";

// Prueba de lectura: el texto de la tarea en un pergamino. Los huecos se rellenan con lo elegido y las letras de los
// textos (A, B, C…) se pueden tocar para contestar.

const suave = () => (reducirMovimiento() ? "auto" : "smooth");

/** Lleva algo a la vista dentro del rollo, sin mover la página */
export function verEnRollo(caja, el, alInstante) {
  if (!caja || !el) return;
  const c = caja.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (r.top >= c.top + 34 && r.bottom <= c.bottom - 34) return;
  const top = r.height > c.height - 80 ? r.top - c.top - 40 : r.top - c.top - (c.height - r.height) / 2;
  caja.scrollTo({ top: caja.scrollTop + top, behavior: alInstante ? "auto" : suave() });
}

const HUECO = /(\[\d+\]|_{3,})/;
/** Texto con huecos: cada uno es un botón con su número y lo que ha puesto el alumno */
function TextoHuecos({ texto, huecos, actual, onIr }) {
  let n = 0;
  return (
    <div className="td td-lectura">
      {parrafosDele(texto).map((b, i) => (
        <p key={i} className={`td-${{ parrafo: "p", saludo: "saludo", despedida: "despedida", firma: "firma" }[b.tipo] || "p"}`}>
          {String(b.texto ?? (b.items || []).join(" · ")).split(HUECO).map((trozo, k) => {
            if (!HUECO.test(trozo)) return trozo;
            const h = huecos[n++];
            if (!h) return trozo;
            return (
              <button key={k} type="button" className="de34n-hueco" data-hueco={h.key} data-estado={h.estado || undefined} aria-current={h.key === actual ? "step" : undefined} onClick={() => onIr(h.key)} aria-label={`Hueco ${h.num}: ${h.puesto || "vacío · 空"}`}>
                <b>{h.num}</b>{h.puesto ? <span>{h.puesto}</span> : <i aria-hidden="true" />}
              </button>
            );
          })}
        </p>
      ))}
    </div>
  );
}

/** Un texto con letra. Con onElegir, su letra es un botón que contesta la pregunta actual. */
function Bloque({ b, onElegir, elegida, usadaEn, correcta }) {
  const Letra = onElegir ? "button" : "span";
  return (
    <article className="de34n-bloque" data-letra={b.letra} data-elegida={elegida || undefined} data-correcta={correcta || undefined}>
      <Letra {...(onElegir ? { type: "button", onClick: () => onElegir(b.letra), "aria-pressed": elegida, "aria-label": `Elegir ${b.letra} · 选${b.letra}` } : {})} className="de34n-letra">
        {b.letra}
      </Letra>
      <div>
        {(b.titulo || usadaEn || correcta) && (
          <h3>
            {b.titulo}
            {correcta ? <small className="ok"><CheckIcon size={14} strokeWidth={3.4} aria-hidden="true" /> Correcta <Zh>正确</Zh></small> : usadaEn ? <small>en la {usadaEn} <Zh>已用于第{usadaEn}题</Zh></small> : null}
          </h3>
        )}
        <TextoDele texto={b.texto} variante="compacto" data-bloque={b.letra} />
      </div>
    </article>
  );
}

function BotonesLetra({ zoom, setZoom, className }) {
  return (
    <>
      <button type="button" className={className} disabled={zoom <= 0.9} onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.1).toFixed(2)))} aria-label="Letra más pequeña · 缩小字体">A</button>
      <button type="button" className={className} disabled={zoom >= 1.4} onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))} aria-label="Letra más grande · 放大字体">A</button>
    </>
  );
}

/** Lápiz para subrayar. corto: solo el icono, en la cabecera del pergamino. */
function BotonLapiz({ corto }) {
  const [puesto, alternar] = useLapiz();
  if (!haySubrayador) return null;
  const ayuda = "Subrayar: toca una frase o arrastra; toca otra vez para borrar · 划线：点句子或拖选，再点取消";
  return (
    <button type="button" className={corto ? "de34n-lapiz" : "de34n-lac negra de34n-lapiz"} aria-pressed={puesto} onClick={alternar} aria-label={ayuda} title={ayuda}>
      <HighlighterIcon size={corto ? 21 : 18} aria-hidden="true" />
      {!corto && <span>Subrayar <Zh>划线</Zh></span>}
    </button>
  );
}

/** Sala ancha: a la izquierda del rollo, el tamaño de la letra y las instrucciones */
export function PanelLectura({ zoom, setZoom, onConsigna }) {
  return (
    <div className="de34n-lado">
      <div className="de34n-panel">
        <p className="de34n-estado"><b>Tamaño de letra <Zh>字号</Zh></b></p>
        <div className="de34n-mandos-fila de34n-letras"><BotonesLetra zoom={zoom} setZoom={setZoom} className="de34n-lac negra" /></div>
        <BotonLapiz />
        {onConsigna && <button type="button" className="de34n-lac negra" onClick={onConsigna}><span>Instrucciones <Zh>说明</Zh></span></button>}
      </div>
      <ReyMono />
    </div>
  );
}

export function Pliego({ tarea, breve, zoom, setZoom, hojaRef, huecos, actual, onIr, letras, largo, setLargo }) {
  const { lapiz, onClick: subrayar } = useSubrayado(hojaRef, `de34n-lapiz:${window.location.hash}:${tarea.num}${breve ? `:${breve.titulo || breve.texto.slice(0, 40)}` : ""}`);
  const [sigue, setSigue] = React.useState(false);
  const mirar = React.useCallback(() => {
    const c = hojaRef.current;
    if (c) setSigue(c.scrollHeight - c.scrollTop - c.clientHeight > 40);
  }, [hojaRef]);
  React.useLayoutEffect(() => {
    mirar();
    const ojo = new ResizeObserver(mirar);
    ojo.observe(hojaRef.current);
    ojo.observe(hojaRef.current.firstElementChild);
    return () => ojo.disconnect();
  }, [mirar, hojaRef]);
  // El hueco de la pregunta actual, a la vista
  const primera = React.useRef(true);
  React.useEffect(() => {
    const el = hojaRef.current?.querySelector(`[data-hueco="${actual}"]`);
    if (el) verEnRollo(hojaRef.current, el, primera.current);
    primera.current = false;
  }, [actual, hojaRef]);
  const m = tarea.material || {};
  const consigna = String(tarea.instrucciones || "").replace(/\s*\n\s*/g, " ").trim();
  const enunciados = tarea.tipo !== "relacionar" && m.enunciados?.length > 0 ? m.enunciados : null;
  const relleno = /^Ejercicio de relacionar\b/.test(tarea.texto || ""); // resumen técnico del modelo, no es un texto para leer
  // Letra capital, solo si empieza con un párrafo de verdad (no con «Querida Idoia:»)
  const capital = String(parrafosDele(breve?.texto || (relleno ? "" : tarea.texto) || "")[0]?.texto || "").length > 70;
  return (
    <Rollo
      hojaRef={hojaRef}
      onScroll={mirar}
      onClick={subrayar}
      data-lapiz={lapiz || undefined}
      role="region"
      aria-label="Texto de lectura · 阅读材料"
      className="de34n-pliego"
      pie={
        <>
          {sigue && (
            <button type="button" className="de34n-sigue" onClick={() => hojaRef.current.scrollBy({ top: hojaRef.current.clientHeight * 0.75, behavior: suave() })}>
              Sigue el texto <Zh>下面还有</Zh> <ArrowDownIcon size={17} aria-hidden="true" />
            </button>
          )}
          {(sigue || largo || hojaRef.current?.scrollTop > 0) && (
            <button type="button" className="de34n-sigue de34n-desenrollar" aria-expanded={largo} onClick={() => setLargo((v) => !v)}>
              {largo ? "Enrollar y contestar" : "Desenrollar el texto"} <Zh>{largo ? "作答" : "展开"}</Zh> {largo ? <ChevronsUpIcon size={17} aria-hidden="true" /> : <ChevronsDownIcon size={17} aria-hidden="true" />}
            </button>
          )}
        </>
      }
    >
      <div className="de34n-texto" data-capital={capital || undefined} lang="es" style={{ "--z": zoom }}>
        <div className="de34n-consigna">
          <p>{consigna}</p>
          <span className="de34n-tamano"><BotonLapiz corto /><BotonesLetra zoom={zoom} setZoom={setZoom} /></span>
        </div>
        {(breve?.titulo || tarea.tituloTexto) && <h2>{breve?.titulo || tarea.tituloTexto}</h2>}
        {breve && <TextoDele texto={breve.texto} variante="lectura" numerarParrafos={false} />}
        {tarea.texto && !relleno && (huecos ? <TextoHuecos texto={tarea.texto} huecos={huecos} actual={actual} onIr={onIr} /> : <TextoDele texto={tarea.texto} variante="lectura" numerarParrafos={false} />)}
        {m.bloques?.map((b) => (
          <Bloque key={b.letra} b={b} onElegir={letras?.onElegir} elegida={letras?.elegida === b.letra} correcta={letras?.correcta === b.letra} usadaEn={letras?.usadas?.[b.letra]} />
        ))}
        {enunciados && (
          <ol className="de34n-enunciados">
            {enunciados.map((en, i) => <li key={i}>{en}</li>)}
          </ol>
        )}
        {!huecos && m.fragmentos?.map((f) => <Bloque key={f.letra} b={f} />)}
        {m.textos?.map((t, i) => (
          <div key={i} className="de34n-suelto">
            {(t.titulo || t.tituloTexto) && <h3>{t.titulo || t.tituloTexto}</h3>}
            <TextoDele texto={t.texto} variante="compacto" />
          </div>
        ))}
        {tarea.fuente && <p className="de34n-fuente">{tarea.fuente}</p>}
        <i className="de34n-paisaje" aria-hidden="true" />
      </div>
    </Rollo>
  );
}
