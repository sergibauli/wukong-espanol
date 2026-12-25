import * as React from "react";
import { flushSync } from "react-dom";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, LockIcon, MaximizeIcon, PauseIcon, PlayIcon, RotateCcwIcon, SkipForwardIcon, SparklesIcon, Volume2Icon, XIcon } from "lucide-react";
import { SERIES } from "../data/tv.js";
import { speakWait, stopSpeak } from "../components/lesson/fx.js";
import { LightShell } from "../components/layout/LightShell.jsx";
import { Objeto } from "../components/tres/index.jsx";
import { sinMovimiento } from "../components/recursos/comun.jsx";
import { FarolPlano } from "../components/recursos/tv/FarolPlano.jsx";
import { CAMARA, franja, rectVideo } from "../components/recursos/tv/encuadre.js";
import { cuentaAtras, esNuevo, fechaEstreno, useTv } from "../components/recursos/tv/estado.js";
import "../styles/v34-recursos-tv.css";
import { perezosaAdorno } from "../lib/perezosa.js";

// TV · 电视: «El farol giratorio». Cada cara del farol es un episodio; al darle a ver, la cara se descuelga y se convierte en la
// pantalla. Fases: "farol" (elegir) · "emision" (la cara es el vídeo) · "fin" (visto, con cuenta atrás al siguiente).
const Farol = perezosaAdorno(() => import("../components/recursos/tv/ObjetoFarol.jsx"));
const SEGUNDOS_AUTOPLAY = 8;
const FECHA_CORTA = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const FECHA_ZH = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" });
const mod = (a, n) => ((a % n) + n) % n;
const Zh = ({ children }) => <span lang="zh-Hans">{children}</span>;

export default function TvPage() {
  const serie = SERIES[0];
  const tv = useTv(serie);
  const { ahora, tarjetas, emitidos, numVistos } = tv;
  const M = Math.max(6, tarjetas.length);
  // `u` cuenta caras sin dar la vuelta: así el farol gira siempre por el lado corto
  const [u, setU] = React.useState(() => Math.max(0, tarjetas.findIndex((t) => t.tipo === "emitido" && !tv.visto(t.episodio))));
  const indice = Math.min(tarjetas.length - 1, mod(u, M));
  const tarjeta = tarjetas[indice], actual = tarjeta.tipo === "emitido" ? tarjeta.episodio : null;
  const ultimoVideo = React.useRef(actual || emitidos[0]);
  if (actual) ultimoVideo.current = actual;
  const [fase, setFase] = React.useState("farol");
  const [llego, setLlego] = React.useState(false); // la cara ya encaja con el vídeo
  const [parado, setParado] = React.useState(true);
  const [aviso, setAviso] = React.useState(null); // "carga" | "error"
  const [cuenta, setCuenta] = React.useState(SEGUNDOS_AUTOPLAY);
  const [oyendo, setOyendo] = React.useState(null);
  const [caja, setCaja] = React.useState(null);
  const refVideo = React.useRef(null), refEscena = React.useRef(null), refCarril = React.useRef(null);
  const ultimoGuardado = React.useRef(0), espera = React.useRef(0), enCamino = React.useRef(false), gesto = React.useRef(null);
  const siguiente = actual && emitidos.find((e) => e.n === actual.n + 1);
  const ultimo = emitidos[emitidos.length - 1];
  const reanuda = actual && tv.punto(actual) > 0;
  const pantalla = caja && rectVideo(caja.w, caja.h);

  React.useLayoutEffect(() => {
    const n = refEscena.current, medir = () => setCaja({ w: n.clientWidth, h: n.clientHeight }), ro = new ResizeObserver(medir);
    medir(); ro.observe(n);
    return () => ro.disconnect();
  }, []);
  React.useEffect(() => () => { clearTimeout(espera.current); stopSpeak(); }, []);

  // ---- reproducción ----
  const llegar = () => {
    if (!enCamino.current) return;
    enCamino.current = false;
    clearTimeout(espera.current);
    setLlego(true);
    refVideo.current?.play?.().catch(() => setParado(true));
  };
  const abrir = (cambia) => {
    const v = refVideo.current;
    if (!v) return;
    stopSpeak(); setOyendo(null); setAviso(null);
    enCamino.current = true;
    setLlego(false); setFase("emision"); setCuenta(SEGUNDOS_AUTOPLAY);
    if (refEscena.current.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: sinMovimiento() ? "auto" : "smooth" });
    // play() dentro del toque: el navegador da permiso y empieza a descargar; se retiene en el primer fotograma hasta que la cara encaja
    v.play?.().then(() => { if (enCamino.current) v.pause(); }).catch(() => {});
    const con3d = refEscena.current.querySelector(".tres-farol.listo") && !sinMovimiento();
    clearTimeout(espera.current);
    espera.current = setTimeout(llegar, con3d ? (cambia ? 5200 : 3200) : 40);
  };
  const irA = (k) => { const d = mod(k - mod(u, M), M); return u + (d > M / 2 ? d - M : d); };
  const elegir = (episodio, empezar = false) => {
    const k = tarjetas.findIndex((t) => t.episodio?.n === episodio.n), cambia = k !== indice;
    if (cambia) { ultimoGuardado.current = 0; refVideo.current?.pause(); }
    flushSync(() => { setCuenta(SEGUNDOS_AUTOPLAY); if (cambia) setU(irA(k)); if (!empezar) { setFase("farol"); setLlego(false); } });
    if (empezar) abrir(cambia && fase === "emision");
  };
  const cerrar = () => {
    const v = refVideo.current;
    enCamino.current = false; clearTimeout(espera.current);
    if (v && actual && !v.ended && v.currentTime > 1) tv.guardarPunto(actual, v.currentTime);
    v?.pause();
    setLlego(false); setAviso(null); setFase("farol");
  };
  const girar = (nueva) => {
    if (fase === "emision") return;
    // con menos de seis tarjetas hay caras en blanco: se saltan
    let n = nueva; const paso = Math.sign(nueva - u) || 1;
    while (mod(n, M) >= tarjetas.length) n += paso;
    setU(n); setFase("farol"); setCuenta(SEGUNDOS_AUTOPLAY);
  };
  const pulsarTarjeta = (k) => {
    const t = tarjetas[k];
    if (fase === "emision") { if (t.tipo === "emitido" && k !== indice) elegir(t.episodio, true); return; }
    if (k !== indice) girar(irA(k)); else if (actual) abrir();
  };
  const alternar = () => {
    if (!actual) return;
    const v = refVideo.current;
    if (fase !== "emision") abrir();
    else if (llego) { if (v.paused) v.play().catch(() => {}); else v.pause(); }
  };
  const alTerminar = () => { if (!actual) return; tv.marcarVisto(actual); setLlego(false); setCuenta(SEGUNDOS_AUTOPLAY); setFase("fin"); };
  const alAvanzar = (e) => {
    const s = e.currentTarget.currentTime;
    if (!actual || !llego || Math.abs(s - ultimoGuardado.current) < 2) return;
    ultimoGuardado.current = s;
    tv.guardarPunto(actual, s);
  };
  const alMetadatos = (e) => { // se sigue donde se dejó
    const v = e.currentTarget, p = actual ? tv.punto(actual) : 0;
    if (p && v.currentTime < 1 && p < v.duration - 2) v.currentTime = p;
  };
  const pantallaCompleta = () => { const v = refVideo.current; (v.requestFullscreen || v.webkitEnterFullscreen)?.call(v)?.catch?.(() => {}); };

  // Cuenta atrás de «siguiente episodio»
  React.useEffect(() => {
    if (fase !== "fin" || !siguiente) return undefined;
    const t = setTimeout(() => (cuenta > 0 ? setCuenta(cuenta - 1) : elegir(siguiente, true)), cuenta > 0 ? 1000 : 0);
    return () => clearTimeout(t);
  }, [fase, cuenta, siguiente]); // eslint-disable-line react-hooks/exhaustive-deps

  // Espacio: ver, pausa y reanudar. Esc: la pantalla vuelve al farol
  const atajo = React.useRef(null);
  atajo.current = (e) => {
    if (e.target.closest?.("input, textarea, select, [contenteditable], dialog")) return;
    if (e.key === " " && !e.target.closest?.("button, a, video")) { e.preventDefault(); alternar(); }
    if (e.key === "Escape" && fase === "emision" && !document.fullscreenElement) cerrar();
  };
  React.useEffect(() => {
    const f = (e) => atajo.current(e);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);
  // El carril acompaña al farol
  React.useEffect(() => {
    const m = refCarril.current, b = m?.children[indice];
    if (b) m.scrollTo({ left: b.offsetLeft - (m.clientWidth - b.offsetWidth) / 2, behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [indice]);

  const escuchar = async (f) => {
    refVideo.current?.pause?.();
    setOyendo(f.es);
    await speakWait(f.es);
    setOyendo((o) => (o === f.es ? null : o));
  };

  const cartas = tarjetas.map((t) => ({ foto: t.episodio?.poster, vista: t.tipo === "emitido" && tv.visto(t.episodio), cerrada: t.tipo !== "emitido" }));
  const alPasar = (d) => { if (d?.llegada) llegar(); else if (d?.u !== undefined) girar(d.u); else girar(u + d); };
  // Tocar el centro pone el episodio; tocar un lado trae esa cara
  const alPulsar = (e) => {
    const r = e.currentTarget.getBoundingClientRect(), x = e.detail ? (e.clientX - r.left - r.width / 2) / (Math.min((r.height - franja(r.width)) / CAMARA.alto, r.width / CAMARA.ancho) || 1) : 0;
    if (x < -1.25) girar(u - 1); else if (x > 1.25) girar(u + 1); else if (actual && fase !== "emision") abrir();
  };
  const deslizar = { // sin 3D, el arrastre no llega al objeto
    onTouchStart: (e) => { gesto.current = [e.touches[0].clientX, e.touches[0].clientY]; },
    onTouchEnd: (e) => {
      const g = gesto.current; gesto.current = null;
      if (!g || fase === "emision" || (e.currentTarget.querySelector(".tres-farol.listo") && !sinMovimiento())) return;
      const x = e.changedTouches[0].clientX - g[0], y = e.changedTouches[0].clientY - g[1];
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) girar(u + (x < 0 ? 1 : -1));
    },
  };
  const enMarcha = fase === "emision", poster = ultimoVideo.current.poster;
  const falta = tarjeta.tipo === "pendiente" && cuentaAtras(fechaEstreno(tarjeta.episodio), ahora);
  const rotulo = actual ? `Episodio ${actual.n}: ${actual.titulo} · 第${actual.n}集 ${actual.tituloZh}` : tarjeta.episodio ? `Episodio ${tarjeta.episodio.n}, sin estrenar · 第${tarjeta.episodio.n}集，即将上映` : `${serie.proximamente.es} · ${serie.proximamente.zh}`;

  return (
    <LightShell>
      <div className={`re34 gm-no-adapt re34-tv is-${fase}${llego ? " is-puesta" : ""}`}>
        <section ref={refEscena} className="re34-tv__escena" data-no-section-swipe="" data-sin-volver="" aria-label="El farol giratorio · 走马灯" {...deslizar}>
          <header className="re34-tv__titulo">
            <h1><b>{serie.titulo}</b> <Zh>{serie.tituloZh}</Zh></h1>
            <p>
              <i style={{ "--p": emitidos.length ? numVistos / emitidos.length : 0 }} aria-hidden="true" />
              {numVistos}/{emitidos.length} vistos <Zh>已看{numVistos}集</Zh>
            </p>
          </header>
          <Objeto Pieza={Farol} clase="farol" onPulsar={alPulsar} onPasar={alPasar}
            etiqueta={`Farol giratorio. ${rotulo}. ${actual ? "Pulsa para verlo; " : ""}← → gira el farol · 点击观看，← → 转动灯笼`}
            valores={{ u, cartas, abierta: enMarcha, sup: caja ? franja(caja.w) / caja.h : 0, pantalla: pantalla && { x: pantalla.x / caja.w, y: pantalla.y / caja.h, w: pantalla.w / caja.w, h: pantalla.h / caja.h } }}
            alternativa={<FarolPlano caja={caja} cartas={cartas} u={u} />} />
          {!enMarcha && <>
            <button type="button" className="re34-tv__gira izq" onClick={() => girar(u - 1)} aria-label="Cara anterior · 上一集"><ChevronLeftIcon size={28} aria-hidden="true" /></button>
            <button type="button" className="re34-tv__gira der" onClick={() => girar(u + 1)} aria-label="Cara siguiente · 下一集"><ChevronRightIcon size={28} aria-hidden="true" /></button>
          </>}
          <div className="re34-tv__pantalla" inert={!llego} style={pantalla && { left: pantalla.x, top: pantalla.y, width: pantalla.w, height: pantalla.h }}>
            <video ref={refVideo} src={ultimoVideo.current.video} poster={poster} controls={llego} playsInline preload="none" aria-label={rotulo}
              onLoadedMetadata={alMetadatos} onPlay={() => { setParado(false); stopSpeak(); }} onPause={() => setParado(true)} onTimeUpdate={alAvanzar} onEnded={alTerminar}
              onWaiting={() => setAviso("carga")} onPlaying={() => setAviso(null)} onCanPlay={() => setAviso((a) => (a === "carga" ? null : a))} onError={() => setAviso("error")} />
            {aviso === "carga" && <p className="re34-tv__carga" role="status"><i aria-hidden="true" /> Cargando · 加载中</p>}
            {aviso === "error" && (
              <div className="re34-tv__error" role="alert">
                <b>No se ha podido cargar el vídeo <Zh>视频加载失败</Zh></b>
                <button type="button" onClick={() => { setAviso("carga"); refVideo.current.load(); refVideo.current.play().catch(() => {}); }}><RotateCcwIcon size={18} aria-hidden="true" /> Reintentar · 重试</button>
              </div>
            )}
          </div>
          <span className="re34-tv__ia" translate="no" style={pantalla && llego ? { right: caja.w - pantalla.x - pantalla.w + 8, top: pantalla.y + 8, bottom: "auto" } : undefined}>Creado con IA · AI生成</span>
        </section>

        <nav className="re34-tv__carril" aria-label="Episodios · 剧集">
          <ol ref={refCarril} data-no-section-swipe="" data-sin-volver="" onKeyDown={(e) => {
            const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, b = d && [...refCarril.current.querySelectorAll("button")];
            if (d) { e.preventDefault(); b[Math.max(0, Math.min(b.length - 1, b.indexOf(document.activeElement) + d))]?.focus(); }
          }}>
            {tarjetas.map((t, k) => {
              const e = t.episodio, si = t.tipo === "emitido", visto = si && tv.visto(e), nuevo = si && !visto && esNuevo(e, ahora);
              return (
                <li key={e?.n || "pronto"}>
                  <button type="button" className={`${k === indice ? "is-on" : ""}${visto ? " is-vista" : ""}${si ? "" : " is-cerrada"}`} aria-current={k === indice || undefined} onClick={() => pulsarTarjeta(k)}
                    aria-label={si ? `Episodio ${e.n}: ${e.titulo} · 第${e.n}集 ${e.tituloZh}, ${e.duracion}${visto ? " · Visto 已看" : ""}` : e ? `Episodio ${e.n}: ${e.titulo}, sin estrenar · 即将上映` : `${serie.proximamente.es} · ${serie.proximamente.zh}`}>
                    <span className="re34-tv__mini">
                      {e?.poster && <img src={e.poster} alt="" loading="lazy" decoding="async" />}
                      {si ? <b>{e.duracion}</b> : <LockIcon size={20} aria-hidden="true" />}
                      {si && <i style={{ transform: `scaleX(${tv.fraccion(e)})` }} />}
                      {visto && <em><CheckIcon size={14} strokeWidth={3.4} aria-hidden="true" /></em>}
                      {nuevo && <em className="is-nuevo">Nuevo 新</em>}
                    </span>
                    <span className="re34-tv__pie">{e ? <>{e.n}. {e.titulo} <small lang="zh-Hans">{e.tituloZh}</small></> : <>Episodio {serie.episodios.length + 1} <small lang="zh-Hans">即将推出</small></>}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="re34-tv__panel">
          <article className="re34-tv__ficha" key={fase === "fin" ? "fin" : indice} aria-live="polite">
            {fase === "fin" ? (
              <>
                <h2><CheckIcon size={22} strokeWidth={3} aria-hidden="true" /> ¡Episodio {actual.n} visto! <Zh>第{actual.n}集看完了！</Zh></h2>
                {!siguiente && <p className="re34-tv__resumen">Continuará… <Zh>未完待续……</Zh></p>}
                <div className="re34-tv__mandos">
                  {siguiente ? (
                    <button type="button" className="re34-principal re34-tv__siguiente" onClick={() => elegir(siguiente, true)} aria-label={`Siguiente episodio: ${siguiente.titulo} · 下一集 ${siguiente.tituloZh}`}>
                      <i style={{ transform: `scaleX(${1 - cuenta / SEGUNDOS_AUTOPLAY})` }} aria-hidden="true" />
                      <SkipForwardIcon size={19} fill="currentColor" aria-hidden="true" /> <span>Siguiente · 下一集</span> <b aria-hidden="true">{cuenta} s</b>
                    </button>
                  ) : (
                    <button type="button" className="re34-principal" onClick={() => elegir(actual, true)}><RotateCcwIcon size={19} aria-hidden="true" /> Volver a ver · 重看</button>
                  )}
                  <div className="re34-tv__otros">
                    {siguiente && <button type="button" onClick={() => elegir(actual, true)}><RotateCcwIcon size={17} aria-hidden="true" /> Volver a ver · 重看</button>}
                    {siguiente && <button type="button" onClick={() => setFase("farol")}>Quedarme aquí · 留下</button>}
                  </div>
                </div>
              </>
            ) : (
              <>
                <h2>{tarjeta.episodio ? <>{tarjeta.episodio.n}. {tarjeta.episodio.titulo} <Zh>{tarjeta.episodio.tituloZh}</Zh></> : <>{serie.proximamente.es} <Zh>{serie.proximamente.zh}</Zh></>}</h2>
                <div className="re34-tv__mandos">
                  {actual ? (
                    <div className="re34-tv__fila">
                      <button type="button" className="re34-principal" onClick={alternar}>
                        {enMarcha && !(llego && parado) ? <PauseIcon size={19} fill="currentColor" aria-hidden="true" /> : <PlayIcon size={19} fill="currentColor" aria-hidden="true" />}
                        {enMarcha ? (llego && parado ? "Seguir · 继续" : "Pausa · 暂停") : reanuda ? "Continuar · 继续播放" : "Ver ahora · 立即观看"}
                      </button>
                      {enMarcha && <button type="button" className="re34-tv__redondo" disabled={!llego} onClick={pantallaCompleta} aria-label="Pantalla completa · 全屏" title="Pantalla completa · 全屏"><MaximizeIcon size={21} aria-hidden="true" /></button>}
                      {enMarcha && <button type="button" className="re34-tv__redondo" onClick={cerrar} aria-label="Volver al farol · 回到灯笼" title="Volver al farol · 回到灯笼"><XIcon size={23} aria-hidden="true" /></button>}
                    </div>
                  ) : (
                    <p className="re34-tv__cerrado"><LockIcon size={18} aria-hidden="true" /> {falta
                      ? <span>Estreno el {FECHA_CORTA.format(fechaEstreno(tarjeta.episodio))}, faltan {falta.es} <Zh>{FECHA_ZH.format(fechaEstreno(tarjeta.episodio))}上映，还有{falta.zh}</Zh></span>
                      : <span>Aún no ha salido <Zh>尚未播出</Zh></span>}</p>
                  )}
                  <div className="re34-tv__otros">
                    {!enMarcha && esNuevo(ultimo, ahora) && ultimo.n !== actual?.n && <button type="button" onClick={() => elegir(ultimo, true)}><SparklesIcon size={17} aria-hidden="true" /> Nuevo: Ep. {ultimo.n} · 新一集</button>}
                  </div>
                </div>
                {actual && <p className="re34-tv__resumen">{actual.resumen} <Zh>{actual.resumenZh}</Zh></p>}
              </>
            )}
          </article>
          <div className="re34-tv__lectura" key={`l${indice}`} tabIndex={-1}>
            {actual?.frases?.length > 0 && (
              <section>
                <h3>Frases del episodio <Zh>本集句子</Zh></h3>
                <ul className="re34-tv__frases">
                  {actual.frases.map((f) => (
                    <li key={f.es}>
                      <button type="button" className={oyendo === f.es ? "is-suena" : ""} onClick={() => escuchar(f)} aria-label={`Escuchar · 听: ${f.es}`}>
                        <Volume2Icon size={19} aria-hidden="true" />
                        <span>{f.es}<small lang="zh-Hans">{f.zh}</small></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section className="re34-tv__serie">
              <h3>La serie <Zh>剧情简介</Zh></h3>
              <p>{serie.sinopsis} <Zh>{serie.sinopsisZh}</Zh></p>
              <p>Serie original, temporada 1. Creada con inteligencia artificial. <Zh>原创剧集，第一季。本剧由人工智能生成。</Zh></p>
            </section>
          </div>
        </div>
      </div>
    </LightShell>
  );
}
