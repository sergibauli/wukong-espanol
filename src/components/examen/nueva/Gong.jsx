import * as React from "react";
import { BookOpenTextIcon, ChevronUpIcon, LockKeyholeIcon, PauseIcon, PlayIcon, RotateCcwIcon, UndoIcon, XIcon } from "lucide-react";
import { AvisoAudioExamen, pausarAudioExamen, reanudarAudioExamen, useAudioExamen } from "../../../lib/audioExamen.jsx";
import { ESCUCHAS_EXAMEN, useDatoReproductor } from "../../../lib/reproductorExamen.js";
import { BotonVelocidad } from "../AudioPregunta.jsx";
import { HojaTranscripcion } from "../TranscripcionViva.jsx";
import { ReyMono, Zh } from "./Marco.jsx";
import { useOndasGong } from "./ondasGong.js";
import { minutos, useTiempoAudio } from "./tiempoAudio.js";
import "../../../styles/v34-dele-nueva-vida.css";

// Prueba auditiva: el gong es el botón de escuchar; su anillo, el avance. Todo pasa por reproductorExamen.js.

const FASES = { cargando: ["Cargando…", "加载中"], anuncio: ["Va a empezar", "即将开始"], espera: ["Lee la pregunta", "请先看题"], voz: ["Sonando", "播放中"], entre: ["Pausa entre audios", "间隔"] };

function Anillo({ rep, activo }) {
  const p = useDatoReproductor(rep, (e) => (activo ? Math.round(e.progreso * 200) / 200 : 0));
  return (
    <svg className="de34n-anillo" viewBox="0 0 252 244" aria-hidden="true">
      <circle cx="128" cy="127" r="101" />
      <g style={{ opacity: p ? 1 : 0 }}>
        <circle className="lleva" cx="128" cy="127" r="101" pathLength="1" style={{ strokeDasharray: `${p} 2` }} />
        <circle className="cabezal" cx="229" cy="127" r="8" style={{ transform: `rotate(${p * 360}deg)` }} />
      </g>
    </svg>
  );
}

/** indice: audio de la pregunta actual. partes: no consta qué audio es de cada pregunta y se eligen a mano. */
export function Gong({ rep, pista, indice, partes, setParte, cerrado, texto, setTexto, onIrAudio, seguido }) {
  const esta = (e) => e.pista?.id === pista.id && e.indice === indice;
  const activo = useDatoReproductor(rep, esta);
  const fase = useDatoReproductor(rep, (e) => (esta(e) ? e.fase : "parado"));
  const otro = useDatoReproductor(rep, (e) => (e.pista && !esta(e) ? e.indice : -1));
  const veces = useDatoReproductor(rep, () => rep.veces(pista.id, indice));
  const { pausado } = useAudioExamen();
  const agotado = !activo && rep.agotada(pista, indice);
  const sonando = activo && !pausado;
  const boton = React.useRef(null);
  const lienzo = React.useRef(null);
  const { listo, mazo } = useOndasGong({ boton, lienzo, examenClave: pista.examenClave, suena: sonando, voz: sonando && fase === "voz", abierto: texto, inicio: `${pista.id}:${indice}` });
  const tiempo = useTiempoAudio(rep, pista, indice);
  const [es, zh] = pista.nombre(indice);
  const estado = agotado ? ["Ya lo has oído dos veces", "已听两遍"] : activo ? (pausado ? ["En pausa", "已暂停"] : FASES[fase] || FASES.voz) : [es, zh];
  const quedan = Math.max(0, ESCUCHAS_EXAMEN - veces);
  const cuenta = pista.modoExamen ? [quedan === 1 ? "Queda 1 escucha" : `Quedan ${quedan} escuchas`, `剩${quedan}次`] : veces ? [`Oído ${veces} ${veces === 1 ? "vez" : "veces"}`, `已听${veces}次`] : ["Toca el gong", "点击播放"];
  const accion = activo ? (pausado ? "Seguir escuchando · 继续播放" : "Pausar · 暂停") : "Escuchar · 播放";
  return (
    <section className="de34n-oido" data-texto={texto} data-sonando={sonando} data-pausa={(activo && pausado) || undefined} data-ondas={listo || undefined} aria-label="Audio · 录音">
      <button ref={boton} type="button" className="de34n-gong" data-exa-pista={`${pista.id}:${indice}`} disabled={agotado} onClick={() => (activo ? (pausado ? reanudarAudioExamen() : pausarAudioExamen()) : rep.tocar(pista, indice))} aria-label={`${accion}: ${es}`}>
        <canvas ref={lienzo} className="de34n-ondas" aria-hidden="true" />
        <Anillo rep={rep} activo={activo} />
        {mazo > 0 && <i key={mazo} className="de34n-mazo" aria-hidden="true" />}
        {sonando ? <PauseIcon fill="currentColor" aria-hidden="true" /> : <PlayIcon fill="currentColor" aria-hidden="true" />}
      </button>
      <div className="de34n-lado">
      <div className="de34n-mandos de34n-panel">
        <p className="de34n-estado">
          <b aria-live="polite">{estado[0]} <Zh>{estado[1]}</Zh></b>
          {tiempo && <span className="de34n-tiempo" role="timer" aria-label={`${minutos(tiempo.van)} de ${minutos(tiempo.total)}`}>{minutos(tiempo.van)} <i>/ {minutos(tiempo.total)}</i></span>}
          <span aria-live="polite">{cuenta[0]} <Zh>{cuenta[1]}</Zh></span>
        </p>
        <div className="de34n-mandos-fila">
          <button type="button" className="de34n-lac negra" disabled={rep.agotada(pista, indice) || (!activo && !veces)} onClick={() => rep.tocar(pista, indice)} aria-label={`Escuchar otra vez desde el principio · 从头再听: ${es}`} title="Otra vez desde el principio · 从头再听">
            <RotateCcwIcon size={20} />
          </button>
          {!pista.modoExamen && (
            <button type="button" className="de34n-lac negra de34n-atras" disabled={!activo || fase !== "voz"} onClick={() => rep.retroceder(5)} aria-label="Volver 5 segundos atrás · 后退5秒" title="5 segundos atrás · 后退5秒">
              <UndoIcon size={18} /> 5 s
            </button>
          )}
          <BotonVelocidad rep={rep} />
        </div>
        <button type="button" className="de34n-lac negra de34n-ver" disabled={cerrado} aria-expanded={cerrado ? undefined : texto} onClick={() => setTexto(!texto)}>
          {cerrado ? <LockKeyholeIcon size={18} aria-hidden="true" /> : texto ? <ChevronUpIcon size={19} aria-hidden="true" /> : <BookOpenTextIcon size={19} aria-hidden="true" />}
          <span>{texto ? "Ocultar" : "Ver el texto"} <Zh>{texto ? "收起" : "看原文"}</Zh></span>
        </button>
      </div>
      {seguido && <div className="de34n-seguido">{seguido}</div>}
      {partes && (
        <div className="de34n-partes" role="group" aria-label="Partes del audio · 音频分段">
          {pista.segmentos.map((s, i) => (
            <button key={i} type="button" className="de34n-lac negra" aria-pressed={i === indice} onClick={() => setParte(i)} aria-label={`${pista.nombre(i)[0]} · ${pista.nombre(i)[1]}`}>
              {s.numero || i + 1}
            </button>
          ))}
        </div>
      )}
      {cerrado && <p className="de34n-aviso pr36-cerrado">El texto se abre al entregar<span>: ahora te daría las respuestas</span>. <Zh>交卷后可看原文。</Zh></p>}
      {otro >= 0 && (
        <p className="de34n-otro" role="status">
          <button type="button" onClick={() => onIrAudio(otro)}>Suena el audio {pista.segmentos[otro]?.numero || otro + 1} <Zh>正在播放第{otro + 1}段</Zh></button>
          <button type="button" onClick={() => rep.parar()} aria-label="Parar el audio · 停止播放"><XIcon size={19} /></button>
        </p>
      )}
      {activo && <AvisoAudioExamen className="de34n-aviso" />}
      <ReyMono />
      </div>
    </section>
  );
}

/** El texto del audio, en el pergamino, con la palabra que suena encendida */
export function PergaminoVivo({ rep, pista, indice }) {
  return (
    <div className="de34n-rollo de34n-vivo">
      <div className="de34n-papel">
        <HojaTranscripcion rep={rep} pista={pista} indice={indice} id="de34n-texto-audio" />
      </div>
      <i className="de34n-rodillo arriba" aria-hidden="true" />
      <i className="de34n-rodillo abajo" aria-hidden="true" />
    </div>
  );
}
