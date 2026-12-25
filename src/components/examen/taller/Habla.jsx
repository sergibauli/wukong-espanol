import * as React from "react";
import { ChevronDownIcon, ImagesIcon, RefreshCwIcon, Volume2Icon } from "lucide-react";
import { recurso } from "../SalaExamen.jsx";
import { Zh } from "../nueva/Marco.jsx";
import { decir } from "../../../lib/decirPractica.js";

// Lo que lleva dentro la lámina de cada tarea oral de práctica (la sala es nueva/Oral.jsx).

/** Dictado por voz del navegador. onTexto recibe lo que se va oyendo. */
export function useDictado(onTexto) {
  const [grabando, setGrabando] = React.useState(null); // clave de la tarea que se graba
  const rec = React.useRef(null);
  const salida = React.useRef(onTexto);
  salida.current = onTexto;
  const parar = React.useCallback(() => {
    rec.current?.stop();
    setGrabando(null);
  }, []);
  React.useEffect(() => () => rec.current?.abort?.(), []);
  // Lo que ya había escrito se queda: lo dicho va detrás
  const empezar = (clave, previo = "") => {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) return false;
    rec.current?.abort?.();
    const r = new Rec();
    r.lang = "es-ES";
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    const base = previo.trim() ? `${previo.trim()} ` : "";
    let firme = "";
    let ultimo = -1;
    r.onresult = (e) => {
      let vuelo = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (!e.results[i].isFinal) vuelo += e.results[i][0].transcript;
        else if (i > ultimo) {
          firme += e.results[i][0].transcript;
          ultimo = i;
        }
      }
      salida.current(clave, base + firme + vuelo);
    };
    r.onerror = r.onend = () => {
      if (rec.current !== r) return;
      setGrabando(null);
      if (firme) salida.current(clave, base + firme);
    };
    rec.current = r;
    setGrabando(clave);
    try {
      r.start();
    } catch {
      setGrabando(null); // otro reconocimiento aún cerrándose
    }
    return true;
  };
  return { grabando, empezar, parar };
}

function Foto({ src, alt, nivel }) {
  const [sin, setSin] = React.useState(false);
  const img = React.useRef(null);
  React.useEffect(() => {
    setSin(false);
    // Hay redes en las que el banco de fotos ni contesta ni falla: a los 6 s, el paisaje
    const reloj = setTimeout(() => !img.current?.naturalWidth && setSin(true), 6000);
    return () => clearTimeout(reloj);
  }, [src]);
  return <img ref={img} src={sin ? recurso(`theme/sala/${nivel.toLowerCase()}/paisaje.webp`) : src} alt={alt} width="800" height="500" onError={() => setSin(true)} />;
}
/** La fotografía en su marco. Si no llega (sin red), un paisaje de la sala que también se puede describir. */
export function MarcoFoto({ semilla, url, nivel, onOtra, comparar, onComparar }) {
  const una = url || `https://picsum.photos/seed/dele-foto-${semilla}/800/500`;
  return (
    <div className="pr36-foto">
      <div data-dos={comparar || undefined}>
        <figure><Foto src={una} alt="Fotografía para describir · 需要描述的照片" nivel={nivel} />{comparar && <figcaption>Foto A</figcaption>}</figure>
        {comparar && <figure><Foto src={`https://picsum.photos/seed/dele-foto2-${semilla}/800/500`} alt="Segunda fotografía · 第二张照片" nivel={nivel === "A1" ? "B1" : "A1"} /><figcaption>Foto B</figcaption></figure>}
      </div>
      <p>
        <button type="button" onClick={onOtra}><RefreshCwIcon size={17} aria-hidden="true" /> Otra foto <Zh>换照片</Zh></button>
        <button type="button" aria-pressed={comparar} onClick={onComparar}><ImagesIcon size={17} aria-hidden="true" /> Comparar dos <Zh>比较两张</Zh></button>
      </p>
      {comparar && (
        <ol>
          <li>¿Qué tienen en común las dos fotos? <Zh>有什么共同点？</Zh></li>
          <li>¿En qué se diferencian? <Zh>有什么不同？</Zh></li>
          <li>¿Cuál prefieres y por qué? <Zh>更喜欢哪张？为什么？</Zh></li>
        </ol>
      )}
    </div>
  );
}

/** Preguntas que hace el otro: se oyen, y cada una abre su ayuda y sus frases */
export function Turnos({ preguntas }) {
  const [abierta, setAbierta] = React.useState(-1);
  return (
    <ol className="pr36-turnos">
      {preguntas.map((q, i) => (
        <li key={i}>
          <div>
            <button type="button" className="oye" onClick={() => decir(q.es)} aria-label={`Escuchar la pregunta ${i + 1} · 听问题`}><Volume2Icon size={21} aria-hidden="true" /></button>
            <p lang="es">{q.es}</p>
          </div>
          {(q.ayuda || q.frases?.length > 0) && (
            <>
              <button type="button" className="ayuda" aria-expanded={abierta === i} onClick={() => setAbierta(abierta === i ? -1 : i)}>Ayuda <Zh>帮助</Zh> <ChevronDownIcon size={17} aria-hidden="true" /></button>
              {abierta === i && (
                <div className="dentro">
                  {q.ayuda && <p>{q.ayuda}</p>}
                  <Frases frases={q.frases} />
                </div>
              )}
            </>
          )}
        </li>
      ))}
    </ol>
  );
}

export function Frases({ titulo, frases }) {
  if (!frases?.length) return null;
  return (
    <div className="pr36-frases">
      {titulo && <h3>{titulo[0]} <Zh>{titulo[1]}</Zh></h3>}
      {frases.map((f) => (
        <button key={f} type="button" onClick={() => decir(f)} aria-label={`Escuchar · 听: ${f}`}><Volume2Icon size={16} aria-hidden="true" /> <span lang="es">{f}</span></button>
      ))}
    </div>
  );
}
