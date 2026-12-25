import * as React from "react";
import { createPortal } from "react-dom";
import { XIcon, LanguagesIcon, PlayIcon, PauseIcon, Volume2Icon, ScrollTextIcon, ChevronLeftIcon, ChevronRightIcon, CheckIcon } from "lucide-react";
import { sfx, speakWait, stopSpeak, confetti, audioProgress } from "./fx.js";
import { addXp } from "../../lib/gamification.js";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { useModalAccesible } from "../../lib/useModalAccesible.js";
import { visemas } from "../../lib/dialogoEscena.js";
import { Pieza, vibrar } from "./Pieza.jsx";
import { Telon } from "../unidad/teatro/Telon.jsx";
import { TrazoBien } from "./IconosEjercicio.jsx";
import "../../styles/v34-unidades-leccion.css";
import "../../styles/v34-unidades-dialogo.css";
import "../../styles/v38-unidades-dialogos.css";

/*
 * Escena a pantalla completa para diálogos (DialogStage) e historias (StoryPlayer): decorado de lado a lado, personajes
 * que hablan por turnos con la boca sincronizada, subtítulo grande y mandos a mano del pulgar.
 * items: { kind: "line", nombre, voz, es, zh, narrador } | { kind: "q", pregunta, preguntaZh, opciones, correcta }
 * reparto: personajes de repartoDe() con x (0–100) y lado.
 */

// Posición de la cara (en % del ancho) según cuántos personajes hablan
const POS = { 1: [50], 2: [26, 75], 3: [18, 50, 82], 4: [13, 38, 62, 87], 5: [10, 30, 50, 70, 90] };
export const colocar = (reparto) => {
  const pos = POS[Math.min(5, reparto.length)] || POS[2];
  return reparto.slice(0, 5).map((a, i) => ({ ...a, x: pos[i], lado: pos[i] < 50 ? "izq" : pos[i] > 50 ? "der" : "centro" }));
};

// Corrección (en % del alto) para que la mandíbula se separe justo por la línea entre los labios de cada dibujo
const LABIO = { azul: 0.4, rosa: 0.2, senora: 0.12, dependienta: 0.12, maestro: 0.25 };
const GIRO = { rosa: "11deg", estudiante: "-8deg" }; // caras ladeadas: la boca sigue la línea de los labios

/** Personaje ilustrado en capas: imagen, boca (interior), mandíbula que baja al hablar y párpados. */
function Actor({ a, flip }) {
  const b = { ...a.boca, y: a.boca.y + (LABIO[a.id] || 0) };
  const menton = b.y + a.cabeza * 0.32;
  const mascara = `linear-gradient(to bottom, transparent ${b.y - 0.15}%, #000 ${b.y + 0.35}%), radial-gradient(${b.w * 1.25}% ${(menton - b.y) * 0.95}% at ${b.x}% ${(b.y + menton) / 2}%, #000 62%, transparent 100%)`;
  const src = `./dialogo/${a.img}.webp`;
  return (
    <div className={`un34-pj ${flip ? "es-espejo" : ""}`} style={{ aspectRatio: `${a.w} / 1200`, "--mand": b.mandibula }}>
      <img src={src} alt="" draggable={false} />
      <i className="un34-pj__boca" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w * 0.78}%`, "--labio": b.labio, rotate: GIRO[a.id] }} />
      <img className="un34-pj__mandibula" src={src} alt="" draggable={false} style={{ WebkitMaskImage: mascara, maskImage: mascara }} />
      {a.ojos.map((o, k) => (
        <i key={k} className="un34-pj__parpado" style={{ left: `${o.x}%`, top: `${o.y}%`, width: `${a.ojo[0]}%`, height: `${a.ojo[1] * 1.5}%`, "--piel": o.piel }} />
      ))}
    </div>
  );
}

const ademan = (es) => (/\?/.test(es) ? "pregunta" : /!/.test(es) ? "exclama" : "explica");
// 0,69 = 0,92 × 0,75: la voz del navegador va a tres cuartos y fx.js pone los audios grabados también a 0,75 (por debajo de 0,7)
const RITMOS = [[0.92, "1×"], [0.69, "0,75×"]];
const enPC = () => Boolean(window.matchMedia?.("(min-width: 1100px)").matches);

export function Escena({ titulo, tituloZh, lugar, fondo, reparto, items, xpId, textos, moraleja, onClose }) {
  const raiz = React.useRef(null);
  const escenario = React.useRef(null);
  const listaRef = React.useRef(null);
  const [pos, setPos] = React.useState(0);
  const [visto, setVisto] = React.useState(0); // hasta dónde se ha llegado
  const [suena, setSuena] = React.useState(-1);
  const [auto, setAuto] = React.useState(false);
  const [lento, setLento] = React.useState(false);
  const [zh, setZh] = React.useState(false);
  const [guion, setGuion] = React.useState(enPC);
  const [resp, setResp] = React.useState({});
  const [done, setDone] = React.useState(null);
  const [telon, setTelon] = React.useState(false); // v38: se abre al entrar y se cierra al terminar
  React.useEffect(() => {
    const id = setTimeout(() => setTelon(true), 120);
    return () => clearTimeout(id);
  }, []);
  const turno = React.useRef(0);
  const ritmo = React.useRef(RITMOS[0][0]);
  ritmo.current = RITMOS[lento ? 1 : 0][0];

  // «Atrás» y Esc cierran primero el guion si tapa la escena (móvil)
  const tapa = guion && !enPC();
  const botonGuion = React.useRef(null);
  const salir = () => {
    if (tapa) return setGuion(false), false;
    onClose();
    return true;
  };
  useCapaAtras(true, salir);
  useModalAccesible(raiz, { onEscape: salir });

  React.useEffect(() => {
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("lp-abierta");
    return () => {
      document.documentElement.classList.remove("lp-abierta");
      document.body.style.overflow = "";
      turno.current++;
      stopSpeak();
    };
  }, []);

  const decir = React.useCallback(async (i, t) => {
    const l = items[i];
    if (l?.kind !== "line") return true;
    setSuena(i);
    await speakWait(l.es, ritmo.current, l.voz);
    if (turno.current === t) setSuena(-1);
    return turno.current === t;
  }, [items]);

  React.useEffect(() => {
    const t = ++turno.current;
    const id = setTimeout(() => decir(0, t), 900);
    return () => clearTimeout(id);
  }, [decir]);

  const it = items[pos];
  const pregunta = it?.kind === "q";
  const espera = pregunta && resp[pos] !== it.correcta;
  const ultimo = pos >= items.length - 1;

  const parar = () => {
    turno.current++;
    stopSpeak();
    setAuto(false);
    setSuena(-1);
  };
  const ir = (n) => {
    if (n < 0 || n >= items.length) return;
    parar();
    sfx("tap");
    vibrar("toque");
    setPos(n);
    setVisto((v) => Math.max(v, n));
    decir(n, turno.current);
  };
  const terminar = () => {
    parar();
    const r = addXp(15, { lessonId: xpId });
    sfx("win");
    vibrar("ok");
    confetti();
    setDone(r);
  };
  const siguiente = () => (espera ? undefined : ultimo ? terminar() : ir(pos + 1));

  // Reproducir seguido: sigue solo hasta el final o hasta la siguiente pregunta
  const reproducir = async () => {
    if (auto || suena >= 0) return parar();
    const t = ++turno.current;
    setAuto(true);
    let i = ultimo && !pregunta ? 0 : pos;
    for (; i < items.length; i++) {
      setPos(i);
      setVisto((v) => Math.max(v, i));
      if (items[i].kind === "q" && resp[i] !== items[i].correcta) break;
      if (!(await decir(i, t))) return;
      await new Promise((r) => setTimeout(r, 420));
      if (turno.current !== t) return;
    }
    if (turno.current === t) setAuto(false);
  };

  const responder = (k) => {
    if (!espera) return;
    const ok = k === it.correcta;
    sfx(ok ? "ok" : "bad");
    vibrar(ok ? "ok" : "error");
    setResp((a) => ({ ...a, [pos]: k }));
  };

  React.useEffect(() => {
    const tecla = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const boton = e.target.closest?.("button");
      if (tapa) return; // el guion tapa la escena: las teclas no la mueven por detrás
      if (done) return void (e.key === "Enter" && !boton && onClose());
      if (e.key === "ArrowRight") siguiente();
      else if (e.key === "ArrowLeft") ir(pos - 1);
      else if (e.key === "Enter" && !boton) siguiente();
      else if (e.key === " " && !boton) reproducir();
      else if (pregunta && Number(e.key) >= 1 && Number(e.key) <= it.opciones.length) responder(Number(e.key) - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  // El guion que tapa la escena se queda con el foco (lo de detrás va `inert`) y lo devuelve a su botón al cerrarse
  const tapaba = React.useRef(tapa);
  React.useEffect(() => {
    if (tapa) raiz.current?.querySelector(".un34-guion .un34-icono")?.focus({ preventScroll: true });
    else if (tapaba.current) botonGuion.current?.focus({ preventScroll: true });
    tapaba.current = tapa;
  }, [tapa]);

  React.useEffect(() => {
    listaRef.current?.querySelector(".is-ahora")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [pos, guion]);

  // Sincronía labial: la mandíbula del que habla sigue las vocales de la frase al ritmo real del audio
  React.useEffect(() => {
    if (suena < 0) return undefined;
    const l = items[suena];
    const el = escenario.current?.querySelector(`[data-n="${CSS.escape(l.nombre || "")}"]`);
    if (!el) return undefined;
    const vis = visemas(l.es);
    const t0 = performance.now();
    const estimado = Math.max(1200, l.es.length * 78);
    let raf = 0;
    let abre = 0;
    let red = 0;
    const tick = () => {
      const p = audioProgress() ?? (performance.now() - t0) / estimado;
      const [ta, tr] = p >= 1 ? [0, 0] : vis[Math.min(vis.length - 1, Math.floor(p * vis.length))];
      abre += (ta - abre) * 0.45;
      red += (tr - red) * 0.35;
      el.style.setProperty("--abre", abre.toFixed(3));
      el.style.setProperty("--red", red.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.style.setProperty("--abre", "0");
      el.style.setProperty("--red", "0");
    };
  }, [suena, items]);

  // En una pregunta sigue en primer plano quien habló el último
  const ultimaLinea = items.slice(0, pos + 1).findLast((x) => x.kind === "line" && !x.narrador);
  const habla = !it || done ? null : reparto.find((r) => r.nombre === (pregunta ? null : it.nombre));
  const enfoque = habla || (it?.narrador ? null : reparto.find((r) => r.nombre === ultimaLinea?.nombre));
  // Con tres o más, en escena solo están quien habla y su interlocutor, colocados como en un diálogo de dos: ninguna mano
  // tapa una cara. Los demás esperan entre bastidores.
  const grupo = reparto.length > 2;
  const pareja = React.useMemo(() => {
    if (!grupo) return reparto;
    const voces = (l) => l.filter((x) => x.kind === "line" && !x.narrador).map((x) => reparto.find((a) => a.nombre === x.nombre)).filter(Boolean);
    const orden = [...voces(items.slice(0, pos + 1)).reverse(), ...voces(items.slice(pos + 1)), ...reparto];
    return [...new Set(orden)].slice(0, 2).sort((a, b) => a.x - b.x);
  }, [grupo, reparto, items, pos]);
  const puesto = (a) => {
    if (!grupo) return a;
    const k = pareja.indexOf(a);
    const izq = k >= 0 ? k === 0 : a.x < 50;
    return { ...a, x: k >= 0 ? POS[2][k] : izq ? 4 : 96, lado: izq ? "izq" : "der", fuera: k < 0 };
  };
  const camara = enfoque ? (50 - puesto(enfoque).x) * 0.16 : 0;

  return createPortal(
    <div className={`lp-root un34-lec un34-escena ${guion ? "con-guion" : ""} ${pregunta ? "en-pregunta" : ""} ${done ? "is-fin" : ""}`} ref={raiz} role="dialog" aria-modal="true" aria-label={titulo} style={{ "--cam": camara }}>
      <div className="un34-decorado" aria-hidden="true">
        <span style={{ backgroundImage: `url(./dialogo/${fondo}.webp)` }} />
      </div>
      <div className="un34-reparto" ref={escenario} aria-hidden="true">
        {reparto.map(puesto).map((a) => {
          const turnoSuyo = enfoque?.nombre === a.nombre;
          const hablando = suena >= 0 && habla?.nombre === a.nombre;
          // Se voltea la imagen para que mire (y gesticule) hacia el centro
          const flip = (a.lado === "izq" && a.mira === "izq") || (a.lado === "der" && a.mira === "der");
          return (
            <div key={a.nombre} data-n={a.nombre} className={`un34-actor es-${a.lado} ${a.fuera ? "is-fuera" : ""} ${turnoSuyo ? "is-turno" : ""} ${hablando ? `is-habla a-${ademan(it.es || "")}` : ""}`} style={{ left: `${a.x}%`, "--alto": Math.max(2100 / a.cabeza, 100), translate: `-${flip ? 100 - a.cara : a.cara}% 0`, "--parpadeo": `${3.4 + (a.nombre.length % 5) * 0.55}s` }}>
              <Actor a={a} flip={flip} />
            </div>
          );
        })}
      </div>
      <div className="un34-ascuas" aria-hidden="true">
        {Array.from({ length: 12 }, (_, k) => (
          <i key={k} style={{ left: `${(k * 53) % 100}%`, animationDelay: `${-((k * 1.7) % 9)}s`, animationDuration: `${8 + (k % 5)}s` }} />
        ))}
      </div>

      <Telon abierto={telon && !done} recoge={0.35} />

      <header className="un34-top" inert={tapa}>
        <button type="button" className="un34-icono" onClick={() => onClose()} aria-label="Salir · 退出">
          <XIcon size={24} />
        </button>
        <div className="un34-escena__titulo">
          <b>{titulo}</b>
          <span lang="zh">{tituloZh}</span>
        </div>
        <button type="button" className={`un34-icono ${zh ? "is-on" : ""}`} aria-pressed={zh} onClick={() => setZh((v) => !v)} aria-label="Traducción · 翻译" title="Traducción · 翻译">
          <LanguagesIcon size={23} />
        </button>
        <button type="button" ref={botonGuion} className={`un34-icono ${guion ? "is-on" : ""}`} aria-pressed={guion} onClick={() => setGuion((v) => !v)} aria-label="Guion · 对话" title="Guion · 对话">
          <ScrollTextIcon size={23} />
        </button>
      </header>
      <div className="un34-pasos" inert={tapa} role="progressbar" aria-label="Progreso · 进度" aria-valuemin={1} aria-valuemax={items.length} aria-valuenow={pos + 1}>
        {items.map((x, i) => (
          <i key={i} className={`${i <= visto ? "is-visto" : ""} ${i === pos && !done ? "is-ahora" : ""} ${x.kind === "q" ? "es-pregunta" : ""}`} />
        ))}
      </div>

      {guion && (
        <aside className="un34-guion" aria-label="Guion · 对话">
          <header>
            <b>Guion · 对话</b>
            {lugar && <span>{lugar}</span>}
            <button type="button" className="un34-icono" onClick={() => setGuion(false)} aria-label="Cerrar · 关闭"><XIcon size={22} /></button>
          </header>
          <ol ref={listaRef}>
            {items.slice(0, visto + 1).map((x, i) =>
              x.kind === "line" ? (
                <li key={i}>
                  <button type="button" className={i === pos ? "is-ahora" : ""} onClick={() => { ir(i); if (!enPC()) setGuion(false); }}>
                    {!x.narrador && <i>{x.nombre}</i>}
                    <b>{x.es}</b>
                    <span lang="zh">{x.zh}</span>
                  </button>
                </li>
              ) : null,
            )}
          </ol>
        </aside>
      )}

      <main className="un34-mandos" inert={tapa}>
        {done ? (
          <div className="un34-telon">
            <span className="un34-telon__sello" aria-hidden="true"><TrazoBien size={74} color="#ffe39a" /></span>
            <h2>{textos.fin}</h2>
            <p lang="zh">{textos.finZh}</p>
            <b className="un34-telon__xp">+15 XP</b>
            {moraleja && (
              <div className="un34-telon__frase">
                <span>Frase para recordar · 记住这句话</span>
                <b>{moraleja.es}</b>
                <i lang="zh">{moraleja.zh}</i>
              </div>
            )}
            <button type="button" className="un34-btn" onClick={() => onClose()}>
              Continuar · 继续
            </button>
          </div>
        ) : (
          <>
            {pregunta ? (
              <div className="un34-consulta" key={pos}>
                <h2>{it.pregunta}</h2>
                <p lang="zh">{it.preguntaZh}</p>
                <p className="un34-consulta__juicio" role="status">
                  {resp[pos] == null ? "" : resp[pos] === it.correcta ? "Correcto · 正确" : "No es correcto · 再试一次"}
                </p>
                <div className="un34-opciones">
                  {it.opciones.map((o, k) => {
                    const r = resp[pos];
                    const bien = r === it.correcta;
                    return (
                      <Pieza key={k} className="un34-opcion" style={{ "--i": k }} disabled={bien} estado={r === k ? (bien ? "bien" : "mal") : bien ? "otra" : ""} onClick={() => responder(k)}>
                        <span className="un34-num" aria-hidden="true">{k + 1}</span>
                        <span className="un34-opcion__txt">{o}</span>
                      </Pieza>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div key={pos} className={`un34-subtitulo ${it.narrador ? "es-narrador" : ""} ${suena === pos ? "is-suena" : ""}`} aria-live="polite">
                {!it.narrador && <span className="un34-subtitulo__quien">{it.nombre}</span>}
                <p className="un34-subtitulo__es">{it.es}</p>
                {zh && <p className="un34-subtitulo__zh" lang="zh">{it.zh}</p>}
              </div>
            )}
            <div className="un34-botonera">
              <button type="button" className="un34-redondo" onClick={() => setLento((v) => !v)} aria-pressed={lento} aria-label="Escuchar despacio · 慢速">
                <span translate="no">{RITMOS[lento ? 1 : 0][1]}</span>
              </button>
              <button type="button" className="un34-redondo" disabled={pos === 0} onClick={() => ir(pos - 1)} aria-label="Anterior · 上一句">
                <ChevronLeftIcon size={28} />
              </button>
              <button type="button" className="un34-redondo es-play" disabled={espera} onClick={reproducir} aria-label={auto || suena >= 0 ? "Pausa · 暂停" : "Reproducir todo · 全部播放"}>
                {auto || suena >= 0 ? <PauseIcon size={30} fill="currentColor" /> : <PlayIcon size={30} fill="currentColor" />}
              </button>
              <button type="button" className={`un34-redondo es-sigue ${ultimo ? "es-fin" : ""}`} disabled={espera} onClick={siguiente} aria-label={ultimo ? "Terminar · 完成" : "Siguiente · 下一句"}>
                {ultimo ? <CheckIcon size={28} /> : <ChevronRightIcon size={28} />}
              </button>
              <button type="button" className="un34-redondo" disabled={pregunta} onClick={() => { parar(); decir(pos, turno.current); }} aria-label="Escuchar · 听">
                <Volume2Icon size={24} />
              </button>
            </div>
          </>
        )}
      </main>
    </div>,
    document.body,
  );
}
