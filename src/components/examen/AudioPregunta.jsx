import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowDownIcon, ArrowUpIcon, EyeIcon, EyeOffIcon, ListMusicIcon, PauseIcon, PlayIcon, RotateCcwIcon, UndoIcon, XIcon } from "lucide-react";
import TextoDele from "../dele/TextoDele.jsx";
import { AvisoAudioExamen, pausarAudioExamen, reanudarAudioExamen, useAudioExamen } from "../../lib/audioExamen.jsx";
import { ESCUCHAS_EXAMEN, useDatoReproductor } from "../../lib/reproductorExamen.js";
import { ritmoMp3 } from "../../lib/vocesDeleApp.js";
import "../../styles/v30-examen-audio.css";

// Reproductores de la sala de examen. Todos muestran el mismo motor (src/lib/reproductorExamen.js):
// solo suena un audio a la vez y cada uno sabe si es el suyo.

const VELOCIDADES = [
  [0.75, "Lento", "慢"],
  [0.9, "Normal", "正常"],
  [1, "Rápido", "快"],
  [1.15, "Muy rápido", "很快"],
];
const decimal = (n) => String(Math.round(n * 10) / 10).replace(".", ",");

const FASES = {
  cargando: ["Cargando…", "加载中"],
  anuncio: ["Va a empezar", "即将开始"],
  espera: ["Lee la pregunta", "请先看题"],
  voz: ["Sonando", "播放中"],
  entre: ["Pausa entre audios", "间隔"],
};

const irSuave = () => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

function Progreso({ rep, activo }) {
  const progreso = useDatoReproductor(rep, (e) => (activo ? Math.round(e.progreso * 200) / 200 : 0));
  return (
    <span className="exa-pista" role="progressbar" aria-label="Avance del audio · 播放进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progreso * 100)}>
      <i style={{ transform: `scaleX(${progreso})` }} />
    </span>
  );
}

function Escuchas({ veces, modoExamen }) {
  const texto = modoExamen ? `${Math.min(veces, ESCUCHAS_EXAMEN)} de ${ESCUCHAS_EXAMEN} escuchas · 已听 ${veces}/${ESCUCHAS_EXAMEN} 遍` : `Escuchado ${veces} ${veces === 1 ? "vez" : "veces"} · 已听 ${veces} 遍`;
  // En modo examen hay límite: cuántas quedan. En práctica no lo hay: cuántas llevas.
  const quedan = Math.max(0, ESCUCHAS_EXAMEN - veces);
  const [es, zh] = modoExamen ? [quedan === 1 ? "Queda 1" : `Quedan ${quedan}`, `剩${quedan}次`] : veces ? [`Oído ${veces} ${veces === 1 ? "vez" : "veces"}`, `已听${veces}次`] : ["Sin oír", "未听"];
  return (
    <span className="exa-veces" title={texto}>
      <span aria-hidden="true">
        {es} <span lang="zh-CN">{zh}</span>
      </span>
      <span className="exa-solo-lector">{texto}</span>
    </span>
  );
}

export function BotonVelocidad({ rep }) {
  const velocidad = useDatoReproductor(rep, (e) => e.velocidad);
  const i = Math.max(0, VELOCIDADES.findIndex(([v]) => v === velocidad));
  const [, es, zh] = VELOCIDADES[i];
  return (
    <button
      type="button"
      data-accion="1"
      className="exa-mini-btn exa-vel"
      onClick={() => rep.velocidad(VELOCIDADES[(i + 1) % VELOCIDADES.length][0])}
      aria-label={`Velocidad: ${es}. Pulsa para cambiarla · 语速：${zh}，点击切换`}
      title={`Velocidad: ${es} · 语速：${zh}`}
    >
      {decimal(ritmoMp3(velocidad))}×
    </button>
  );
}

/**
 * Reproductor de un audio. variante "pregunta" (dentro de la tarjeta) o "grupo" (un audio para varias preguntas).
 * pista: { id, segmentos, examenClave, modoExamen, nombre(i) → [es, zh] }
 */
export function ReproductorAudio({ rep, pista, indice = 0, variante = "pregunta" }) {
  const activo = useDatoReproductor(rep, (e) => e.pista?.id === pista.id && e.indice === indice);
  const fase = useDatoReproductor(rep, (e) => (e.pista?.id === pista.id && e.indice === indice ? e.fase : "parado"));
  const veces = useDatoReproductor(rep, () => rep.veces(pista.id, indice));
  const { pausado } = useAudioExamen();
  const segmento = pista.segmentos[indice];
  const agotado = !activo && rep.agotada(pista, indice);
  const [es, zh] = pista.nombre(indice);
  const sonando = activo && !pausado;
  const estado = agotado ? ["Ya lo has oído dos veces", "已听两遍"] : activo ? (pausado ? ["En pausa", "已暂停"] : FASES[fase] || FASES.voz) : null;
  const pulsar = () => (activo ? (pausado ? reanudarAudioExamen() : pausarAudioExamen()) : rep.tocar(pista, indice));
  const accion = activo ? (pausado ? "Seguir escuchando · 继续播放" : "Pausar · 暂停") : "Escuchar · 播放";
  return (
    <div className={`exa-rep exa-rep-${variante}`} data-activo={activo} data-sonando={sonando} data-exa-pista={`${pista.id}:${indice}`} role="group" aria-label={`${es} · ${zh}`}>
      <button type="button" data-accion="1" className="exa-play" onClick={pulsar} disabled={agotado} aria-label={`${accion}: ${es}`} title={accion}>
        {sonando ? <PauseIcon size={20} fill="currentColor" /> : <PlayIcon size={20} fill="currentColor" />}
      </button>
      <div className="exa-centro">
        <div className="exa-nombre">
          <b>{es}</b> <span lang="zh-CN">{zh}</span>
          <span className="exa-estado" data-agotado={agotado}>
            {estado ? (
              <>
                {estado[0]} <span lang="zh-CN">{estado[1]}</span>
              </>
            ) : segmento?.duracion ? (
              `${segmento.duracion} s`
            ) : null}
          </span>
        </div>
        <Progreso rep={rep} activo={activo} />
      </div>
      <div className="exa-extras">
        <Escuchas veces={veces} modoExamen={pista.modoExamen} />
        {variante === "grupo" && !pista.modoExamen && (
          <button type="button" data-accion="1" className="exa-mini-btn" disabled={!activo || fase !== "voz"} onClick={() => rep.retroceder(5)} aria-label="Volver 5 segundos atrás · 后退5秒" title="5 segundos atrás · 后退5秒">
            <UndoIcon size={16} />
            <small>5 s</small>
          </button>
        )}
        <button type="button" data-accion="1" className="exa-mini-btn" disabled={rep.agotada(pista, indice) || (!activo && !veces)} onClick={() => rep.tocar(pista, indice)} aria-label={`Escuchar otra vez desde el principio · 从头再听: ${es}`} title="Otra vez desde el principio · 从头再听">
          <RotateCcwIcon size={17} />
        </button>
        <BotonVelocidad rep={rep} />
      </div>
      {activo && <AvisoAudioExamen className="exa-aviso" />}
    </div>
  );
}

/** Reproductor con todas las partes: cuando no consta qué audio es de cada pregunta */
export function ReproductorPartes({ rep, pista }) {
  const sonandoIdx = useDatoReproductor(rep, (e) => (e.pista?.id === pista.id ? e.indice : -1));
  const escuchadas = useDatoReproductor(rep, () => pista.segmentos.map((_s, i) => rep.veces(pista.id, i)).join(","));
  const [ultimo, setUltimo] = React.useState(0);
  React.useEffect(() => {
    if (sonandoIdx >= 0) setUltimo(sonandoIdx);
  }, [sonandoIdx]);
  const veces = escuchadas.split(",").map(Number);
  return (
    <div className="exa-partes">
      <ReproductorAudio rep={rep} pista={pista} indice={sonandoIdx >= 0 ? sonandoIdx : ultimo} variante="grupo" />
      <div className="exa-partes-lista" role="group" aria-label="Partes del audio · 音频分段">
        {pista.segmentos.map((_segmento, i) => (
          <button key={i} type="button" className="exa-parte" data-on={sonandoIdx === i} data-oida={veces[i] > 0} disabled={sonandoIdx !== i && rep.agotada(pista, i)} onClick={() => rep.tocar(pista, i)} aria-label={`Escuchar ${pista.nombre(i)[0]} · 播放${pista.nombre(i)[1]}`}>
            {pista.segmentos[i].numero || i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Escuchar toda la tarea seguida, como en el examen (anuncio, tres segundos para leer y pausa entre audios) */
export function BotonSeguido({ rep, pista }) {
  const seguido = useDatoReproductor(rep, (e) => e.pista?.id === pista.id && e.seguido);
  const cuenta = useDatoReproductor(rep, () => pista.segmentos.filter((_s, i) => !rep.agotada(pista, i)).length);
  return (
    <button type="button" className="sx-btn sx-btn-papel sx-btn-sm exa-seguido" aria-pressed={seguido} disabled={!seguido && !cuenta} onClick={() => (seguido ? rep.parar() : rep.tocar(pista, 0, { seguido: true }))}>
      {seguido ? <XIcon size={16} /> : <ListMusicIcon size={16} />}
      {seguido ? "Parar · 停止" : "Escuchar todo seguido · 连续播放"}
    </button>
  );
}

/** Transcripción plegada de un audio */
export function Transcripcion({ texto }) {
  const [abierta, setAbierta] = React.useState(false);
  if (!texto) return null;
  return (
    <div className="exa-transc">
      <button type="button" data-accion="1" className="sx-btn sx-btn-papel sx-btn-sm" aria-expanded={abierta} onClick={() => setAbierta((v) => !v)}>
        {abierta ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
        {abierta ? "Ocultar transcripción · 隐藏原文" : "Ver transcripción · 查看原文"}
      </button>
      {abierta && (
        <div className="exa-transc-hoja">
          <TextoDele texto={texto} variante="guion" />
        </div>
      )}
    </div>
  );
}

const origenDe = (id, indice) => document.querySelector(`[data-exa-pista="${id}:${indice}"]`);

/**
 * Minirreproductor: aparece solo cuando suena un audio y su reproductor ha quedado fuera de la vista.
 * También acompaña al alumno en «todo seguido»: al cambiar de audio lleva su pregunta a la pantalla.
 */
export function MiniReproductor({ rep }) {
  const pista = useDatoReproductor(rep, (e) => e.pista);
  const indice = useDatoReproductor(rep, (e) => e.indice);
  const seguido = useDatoReproductor(rep, (e) => e.seguido);
  const { pausado } = useAudioExamen();
  const [fuera, setFuera] = React.useState(null); // null | "arriba" | "abajo"
  const id = pista?.id;
  React.useEffect(() => {
    if (!id) return setFuera(null);
    let cuadro = 0;
    const mirar = () => {
      cuadro = 0;
      const caja = origenDe(id, indice)?.getBoundingClientRect();
      if (!caja) return setFuera("arriba");
      const centro = caja.top + Math.min(caja.height, 60) / 2;
      setFuera(centro < 90 ? "arriba" : centro > window.innerHeight - 90 ? "abajo" : null);
    };
    const pedir = () => {
      cuadro ||= requestAnimationFrame(mirar);
    };
    mirar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    };
  }, [id, indice]);
  React.useEffect(() => {
    if (!id || !seguido) return;
    const origen = origenDe(id, indice);
    const caja = origen?.getBoundingClientRect();
    if (caja && (caja.top < 120 || caja.bottom > window.innerHeight - 160)) (origen.closest(".sx-q") || origen).scrollIntoView({ behavior: irSuave(), block: "center" });
  }, [id, indice, seguido]);
  if (!pista || !fuera) return null;
  const [es, zh] = pista.nombre(indice);
  return createPortal(
    <div className="exa-mini gm-no-adapt" role="region" aria-label="Audio en marcha · 正在播放的音频">
      <button type="button" className="exa-play" onClick={() => (pausado ? reanudarAudioExamen() : pausarAudioExamen())} aria-label={pausado ? "Seguir · 继续" : "Pausar · 暂停"}>
        {pausado ? <PlayIcon size={19} fill="currentColor" /> : <PauseIcon size={19} fill="currentColor" />}
      </button>
      <button type="button" className="exa-mini-ir" onClick={() => (origenDe(id, indice)?.closest(".sx-q") || origenDe(id, indice))?.scrollIntoView({ behavior: irSuave(), block: "center" })} aria-label={`Ir a ${es} · 回到 ${zh}`}>
        <span className="exa-nombre">
          <b>{es}</b> <span lang="zh-CN">{zh}</span>
          {fuera === "arriba" ? <ArrowUpIcon size={15} aria-hidden="true" /> : <ArrowDownIcon size={15} aria-hidden="true" />}
        </span>
        <Progreso rep={rep} activo />
      </button>
      <button type="button" className="exa-mini-btn" onClick={() => rep.parar()} aria-label="Parar el audio · 停止播放" title="Parar · 停止">
        <XIcon size={18} />
      </button>
    </div>,
    document.body,
  );
}
