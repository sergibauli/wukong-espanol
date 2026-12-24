import * as React from "react";
import { CheckIcon, LockIcon, PauseIcon, PlayIcon, RotateCcwIcon, SkipForwardIcon, Volume2Icon } from "lucide-react";
import { speak } from "../lesson/fx.js";
import { escribiendo, useInclina } from "./comun.jsx";

// TV en PC y tableta: la sala. El televisor manda; al lado, la lista de episodios; debajo, el resumen y las frases.
// El estado (vistos, punto guardado, cuenta atrás) sigue viviendo en TvPage: aquí solo se pinta.
export function SalaTv({ serie, tarjetas, actual, fase, setFase, cuenta, segundos, siguiente, refVideo, vistos, numVistos, emitidos, progreso, claveDe, fraccionVista, esNuevo, cuentaAtras, fechaEstreno, fechaCorta, ahora, reproducir, elegir, alAvanzar, alTerminar }) {
  const tele = React.useRef(null);
  const lista = React.useRef(null);
  const [parado, setParado] = React.useState(true);
  useInclina(tele);
  const reanuda = progreso[claveDe(actual)] > 0;
  React.useEffect(() => setParado(true), [actual]);

  const alternar = () => {
    if (fase === "cartel") return reproducir();
    const v = refVideo.current;
    if (!v) return undefined;
    return v.paused ? v.play?.().catch(() => {}) : v.pause?.();
  };
  // Espacio: pausa y reanuda, como en cualquier reproductor
  const atajo = React.useRef(alternar);
  atajo.current = alternar;
  React.useEffect(() => {
    const alPulsar = (e) => {
      if (escribiendo(e) || e.target.closest?.("button, a, video") || e.key !== " ") return;
      e.preventDefault();
      atajo.current();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);
  const moverLista = (e) => {
    const paso = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const botones = [...lista.current.querySelectorAll("button:not(:disabled)")];
    botones[Math.max(0, Math.min(botones.length - 1, botones.indexOf(document.activeElement) + paso))]?.focus();
  };

  return (
    <div className={`hh ht fase-${fase}`}>
      <span className="ht-ambiente" key={actual.poster} style={{ backgroundImage: `url(${actual.poster})` }} aria-hidden="true" />
      <div className="ht-principal">
        <div ref={tele} className="ht-tele">
          <div className="ht-aparato">
            <div className="ht-pantalla">
              <video
                key={actual.video}
                ref={refVideo}
                src={actual.video}
                poster={actual.poster}
                controls={fase === "emision"}
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  // También al elegir en la lista se sigue donde se dejó
                  const v = e.currentTarget;
                  const punto = progreso[claveDe(actual)];
                  if (punto && v.currentTime < 1 && punto < v.duration - 2) v.currentTime = punto;
                }}
                onPlay={() => (setFase("emision"), setParado(false))}
                onPause={() => setParado(true)}
                onTimeUpdate={alAvanzar}
                onEnded={alTerminar}
              />
              <span className="ht-ia" translate="no">
                Creado con IA · AI生成
              </span>
              {fase === "cartel" && (
                <button type="button" className="ht-cartel" onClick={reproducir} aria-label={`${reanuda ? "Continuar" : "Reproducir"} episodio ${actual.n}: ${actual.titulo} · 播放`}>
                  <span className="ht-play">
                    <PlayIcon size={34} fill="currentColor" aria-hidden="true" />
                  </span>
                  <span className="ht-cartel__txt">{reanuda ? "Continuar donde lo dejaste · 继续播放" : "Ver ahora · 立即观看"}</span>
                </button>
              )}
              {fase === "fin" && (
                <div className="ht-fin" role="status">
                  <p>
                    ¡Episodio {actual.n} visto! <span lang="zh-Hans">第{actual.n}集看完了！</span>
                  </p>
                  {siguiente ? (
                    <button type="button" className="hh-principal" onClick={() => elegir(siguiente, true)}>
                      <SkipForwardIcon size={19} aria-hidden="true" /> {siguiente.n}. {siguiente.titulo} · {cuenta} s
                      <i className="ht-fin__barra" style={{ transform: `scaleX(${cuenta / segundos})` }} aria-hidden="true" />
                    </button>
                  ) : (
                    <p className="ht-fin__fin">
                      Continuará… <span lang="zh-Hans">未完待续……</span>
                    </p>
                  )}
                  <div>
                    <button type="button" className="hh-boton" onClick={() => elegir(actual, true)}>
                      <RotateCcwIcon size={17} aria-hidden="true" /> Volver a ver · 重看
                    </button>
                    {siguiente && (
                      <button type="button" className="hh-boton" onClick={() => setFase("cartel")}>
                        Quedarme aquí · 留下
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="ht-ficha" key={actual.n}>
          <div className="ht-ficha__cab">
            <div>
              <h2>
                {actual.n}. {actual.titulo} <span lang="zh-Hans">{actual.tituloZh}</span>
              </h2>
              <p>
                {actual.resumen}
                <span lang="zh-Hans">{actual.resumenZh}</span>
              </p>
            </div>
            <button type="button" className="hh-boton" onClick={alternar}>
              {fase === "emision" && !parado ? <PauseIcon size={18} fill="currentColor" aria-hidden="true" /> : <PlayIcon size={18} fill="currentColor" aria-hidden="true" />}
              {fase === "emision" && !parado ? "Pausa · 暂停" : "Ver · 播放"}
            </button>
          </div>
          {actual.frases?.length > 0 && (
            <>
              <h3>
                Frases del episodio <span lang="zh-Hans">本集句子</span>
              </h3>
              <ul className="ht-frases">
                {actual.frases.map((f) => (
                  <li key={f.es}>
                    <button type="button" onClick={() => (refVideo.current?.pause?.(), speak(f.es))} aria-label={`Escuchar · 听: ${f.es}`}>
                      <Volume2Icon size={17} aria-hidden="true" />
                      <span>
                        {f.es}
                        <small lang="zh-Hans">{f.zh}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <aside className="ht-lateral">
        <h1 className="hh-titulo">
          {serie.titulo} <span lang="zh-Hans">{serie.tituloZh}</span>
        </h1>
        <p className="ht-progreso">
          <span style={{ "--p": emitidos.length ? numVistos / emitidos.length : 0 }} aria-hidden="true" />
          {numVistos}/{emitidos.length} vistos · 已看{numVistos}集
        </p>
        <ol ref={lista} className="ht-lista" aria-label="Episodios · 剧集" onKeyDown={moverLista}>
          {tarjetas.map((t, i) => {
            const e = t.episodio;
            if (t.tipo !== "emitido")
              return (
                <li key={e?.n || "pronto"}>
                  <div className="ht-ep is-cerrado">
                    <span className="ht-ep__mini">
                      {e?.poster && <img src={e.poster} alt="" loading="lazy" decoding="async" />}
                      <LockIcon size={18} aria-hidden="true" />
                    </span>
                    <span className="ht-ep__txt">
                      <b>{e ? `${e.n}. ${e.titulo}` : serie.proximamente.es}</b>
                      <small lang="zh-Hans">{e ? `第${e.n}集 · 即将上映` : serie.proximamente.zh}</small>
                      {e && (
                        <small>
                          {fechaCorta.format(fechaEstreno(e))} · {cuentaAtras(fechaEstreno(e), ahora)}
                        </small>
                      )}
                    </span>
                  </div>
                </li>
              );
            const activo = e.n === actual.n;
            const visto = vistos.has(claveDe(e));
            return (
              <li key={e.n}>
                <button type="button" className={`ht-ep${activo ? " is-on" : ""}`} aria-current={activo || undefined} onClick={() => elegir(e, true)} aria-label={`Episodio ${i + 1}: ${e.titulo} · ${e.tituloZh}${visto ? " · visto 已看" : ""}`}>
                  <span className="ht-ep__mini">
                    <img src={e.poster} alt="" loading="lazy" decoding="async" />
                    <i className="ht-ep__dur">{e.duracion}</i>
                    <i className="ht-ep__barra" style={{ transform: `scaleX(${fraccionVista(e)})` }} />
                  </span>
                  <span className="ht-ep__txt">
                    <b>
                      {e.n}. {e.titulo}
                    </b>
                    <small lang="zh-Hans">{e.tituloZh}</small>
                    {activo && fase === "emision" ? (
                      <em>En pantalla · 播放中</em>
                    ) : visto ? (
                      <em className="is-visto">
                        <CheckIcon size={14} strokeWidth={3} aria-hidden="true" /> Visto · 已看
                      </em>
                    ) : esNuevo(e, ahora) ? (
                      <em>Nuevo · 新</em>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="ht-sinopsis">
          {serie.sinopsis} <span lang="zh-Hans">{serie.sinopsisZh}</span>
        </p>
      </aside>
    </div>
  );
}
