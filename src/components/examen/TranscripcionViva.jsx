import * as React from "react";
import { BookOpenTextIcon, ChevronUpIcon, LocateFixedIcon, LockKeyholeIcon } from "lucide-react";
import { modeloTranscripcion, useTextoAbierto, useTranscripcionViva } from "../../lib/transcripcionViva.js";
import "../../styles/v34-dele-transcripcion.css";

// El texto del audio en un pergamino que se ilumina mientras suena: turno, frase y palabra.
// La lógica (qué suena, tiempos, memoria) está en src/lib/transcripcionViva.js; aquí solo se pinta.

const suave = () => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/** Una frase. hasta = palabra que suena dentro de ella (solo cuando es la que suena). */
const Frase = React.memo(function Frase({ frase, estado, hasta, indice, tocar }) {
  return (
    <button type="button" data-accion="1" className="de34t-frase" data-e={estado} aria-current={estado === "suena" ? "true" : undefined} onClick={() => tocar.current(indice, frase)}>
      {frase.palabras.map((palabra, i) => (
        <React.Fragment key={i}>
          {i > 0 && " "}
          <span data-p={hasta === null ? undefined : i < hasta ? "dicha" : i === hasta ? "suena" : "falta"}>{palabra}</span>
        </React.Fragment>
      ))}
    </button>
  );
});

function Audio({ segmento, indice, titulo, viva, tocar }) {
  const bloques = React.useMemo(() => modeloTranscripcion(segmento), [segmento]);
  // ¿Basta la cara (hombre o mujer) para saber quién habla, o hay dos voces iguales y hace falta el número?
  const distintas = React.useMemo(() => {
    const voces = new Map(bloques.filter((b) => b.hablante).map((b) => [b.orden, b.hablante.sexo]));
    return new Set(voces.values()).size === voces.size;
  }, [bloques]);
  const mio = viva.indice === indice;
  const estadoDe = (f) => {
    if (!mio) return ["reposo", null];
    if (f.turno !== viva.turno) return [f.turno < viva.turno ? "dicha" : "falta", null];
    if (!viva.conPalabra) return ["suena", null];
    const p = Math.max(0, viva.palabra);
    if (p >= f.desde + f.palabras.length) return ["dicha", null];
    return p < f.desde ? ["falta", null] : ["suena", viva.palabra - f.desde];
  };
  return (
    <section className="de34t-audio" data-distintas={distintas || undefined}>
      {titulo && (
        <h4 className="de34t-titulo">
          {titulo[0]} <span lang="zh-CN">{titulo[1]}</span>
        </h4>
      )}
      {bloques.map((b, i) => {
        const estados = b.frases.map(estadoDe);
        return (
          <div key={i} className="de34t-turno" data-voz={b.hablante ? b.orden % 4 : undefined} data-sexo={b.hablante?.sexo || undefined} data-suena={estados.some(([e]) => e === "suena") || undefined}>
            {b.hablante && (
              <p className="de34t-quien">
                <i aria-hidden="true">{b.hablante.sello}</i>
                <b>{b.hablante.nombre}</b>
                {b.hablante.sexo && (
                  <span>
                    {b.hablante.sexo} <span lang="zh-CN">{b.hablante.zh}</span>
                  </span>
                )}
              </p>
            )}
            {b.frases.map((f, k) => (
              <Frase key={k} frase={f} estado={estados[k][0]} hasta={estados[k][1]} indice={indice} tocar={tocar} />
            ))}
          </div>
        );
      })}
    </section>
  );
}

export function HojaTranscripcion({ rep, pista, indice, id }) {
  const viva = useTranscripcionViva({ rep, pista, indice });
  const [siguiendo, setSiguiendo] = React.useState(true);
  const hoja = React.useRef(null);
  const propio = React.useRef(0); // hasta cuándo el desplazamiento es nuestro
  const recien = React.useRef(true);
  const suena = viva.indice >= 0;
  const tocar = React.useRef(null);
  tocar.current = (i, frase) => {
    setSiguiendo(true);
    viva.tocar(i, frase);
  };
  React.useEffect(() => {
    if (!suena) setSiguiendo(true); // cada escucha empieza siguiendo
  }, [suena]);

  // La hoja se mueve sola, nunca la página: se calcula scrollTop, no scrollIntoView
  React.useEffect(() => {
    const caja = hoja.current;
    if (!suena || !siguiendo || !caja) return;
    const objetivo = caja.querySelector('[data-p="suena"]') || caja.querySelector('[data-e="suena"]');
    if (!objetivo) return;
    const y = objetivo.getBoundingClientRect().top - caja.getBoundingClientRect().top;
    const alto = caja.clientHeight;
    if (y > alto * 0.14 && y < alto * 0.6) return void (recien.current = false);
    propio.current = Date.now() + 900;
    caja.scrollTo({ top: Math.max(0, caja.scrollTop + y - alto * 0.32), behavior: recien.current ? "auto" : suave() });
    recien.current = false;
  }, [suena, siguiendo, viva.indice, viva.turno, viva.palabra]);

  // Si el alumno la mueve (rueda, dedo, teclado o barra), deja de seguir
  const soltar = () => suena && siguiendo && setSiguiendo(false);
  const alDesplazar = () => Date.now() > propio.current && soltar();
  const alTeclear = (e) => ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key) && soltar();
  const indices = indice === undefined ? pista.segmentos.map((_s, i) => i) : [indice];
  return (
    <div className="de34t-rollo" id={id}>
      <div ref={hoja} className="de34t-hoja" lang="es" tabIndex={0} role="region" aria-label="Texto del audio · 录音原文" onWheel={soltar} onTouchMove={soltar} onScroll={alDesplazar} onKeyDown={alTeclear}>
        <p className="de34t-pista">
          Toca una frase para oírla desde ahí. <span lang="zh-CN">点击句子可从该处播放。</span>
        </p>
        {indices.map((i) => (
          <Audio key={i} segmento={pista.segmentos[i]} indice={i} titulo={indices.length > 1 ? pista.nombre(i) : null} viva={viva} tocar={tocar} />
        ))}
      </div>
      {suena && !siguiendo && (
        <div className="de34t-seguir-sitio">
          <button type="button" data-accion="1" className="de34t-seguir" onClick={() => setSiguiendo(true)}>
            <LocateFixedIcon size={17} aria-hidden="true" /> Seguir el audio · <span lang="zh-CN">跟随</span>
          </button>
        </div>
      )}
    </div>
  );
}

/** Modo examen, antes de entregar: el botón está, pero cerrado, y dice por qué */
export function TextoCerrado() {
  return (
    <div className="de34t de34t-cerrado">
      <button type="button" className="de34t-boton" disabled>
        <LockKeyholeIcon size={17} aria-hidden="true" /> Ver el texto · <span lang="zh-CN">看原文</span>
      </button>
      <p>
        Se abre al entregar: ahora te daría las respuestas. <span lang="zh-CN">交卷后可看，现在看会泄露答案。</span>
      </p>
    </div>
  );
}

/**
 * Botón y texto de un audio. pista: la misma del reproductor. Sin indice, el texto de todos sus audios.
 * cerrado: modo examen sin entregar.
 */
export function TranscripcionViva({ rep, pista, indice, cerrado = false }) {
  const id = React.useId();
  const [abierta, alternar] = useTextoAbierto(rep, pista, indice);
  if (cerrado) return <TextoCerrado />;
  return (
    <div className="de34t" data-abierta={abierta}>
      <button type="button" data-accion="1" className="de34t-boton" aria-expanded={abierta} aria-controls={abierta ? id : undefined} onClick={alternar}>
        {abierta ? <ChevronUpIcon size={18} aria-hidden="true" /> : <BookOpenTextIcon size={18} aria-hidden="true" />}
        {abierta ? "Ocultar" : "Ver el texto"} · <span lang="zh-CN">{abierta ? "收起" : "看原文"}</span>
      </button>
      {abierta && <HojaTranscripcion rep={rep} pista={pista} indice={indice} id={id} />}
    </div>
  );
}
