import * as React from "react";
import { ArrowRightIcon, CheckIcon, LoaderCircleIcon, MicIcon, PauseIcon, PlayIcon, SparklesIcon, SquareIcon } from "lucide-react";
import { formatoReloj, recurso, reducirMovimiento } from "../SalaExamen.jsx";
import { diasParaRenovar, useCuotaIA } from "../../ui/CuotaIA.jsx";
import { Zh } from "./Marco.jsx";
import "../../../styles/v34-dele-nueva-oral.css";

// Prueba oral: el micrófono es un espejo de bronce de los que dejan pasar la luz (透光镜). Al hablar se enciende su relieve.
// El incienso es el tiempo de preparación y la perla, el tiempo hablado frente al objetivo de la tarea.

/** Duración que pide la tarea («2-3 min») en segundos: [mínimo, máximo], o null si los datos no la dan */
function objetivo(tiempo) {
  const m = String(tiempo || "").match(/(\d+)\s*[-–]\s*(\d+)\s*min/);
  return m && +m[1] < +m[2] ? [+m[1] * 60, +m[2] * 60] : null;
}

const R = 154.5; // radio del surco por el que va la perla, en la lámina del espejo (472 × 472)
const punto = (k) => [236 + R * Math.sin(k * 2 * Math.PI), 236 - R * Math.cos(k * 2 * Math.PI)];
const arco = (a, b) => `M${punto(a)}A${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 1 ${punto(Math.min(b, a + 0.9999))}`;

const VIAJE = 1.05; // segundos que tarda la luz del centro al borde del espejo
const AROS = 22;
let petalos = null; // contorno de ocho pétalos de cada aro, de radio 1
function contornos() {
  petalos ||= Array.from({ length: AROS }, (_n, i) => {
    const k = 1 + i * 0.062, p = new Path2D();
    for (let j = 0; j <= 160; j++) {
      const q = (j / 160) * 2 * Math.PI, r = k * (1 - (0.075 / k) * (1 - Math.abs(Math.cos(4 * q)) ** 0.55));
      p[j ? "lineTo" : "moveTo"](r * Math.cos(q), r * Math.sin(q));
    }
    p.closePath();
    return [k, p];
  });
  return petalos;
}

/**
 * La luz del espejo mientras se graba. El reconocimiento de voz del navegador no da el volumen y abrir otro flujo de audio
 * pediría un permiso nuevo: late suave y se aviva cada vez que llegan palabras reconocidas (`texto`).
 */
function Luz({ texto, ondas }) {
  const luz = React.useRef(null);
  const golpe = React.useRef(0);
  React.useEffect(() => {
    if (texto) golpe.current = 1;
  }, [texto]);
  React.useEffect(() => {
    const relieve = new Image();
    const quieto = reducirMovimiento();
    const pasado = []; // [segundo, nivel], lo más nuevo al final
    const nivelHace = (t) => {
      if (quieto) return 0.5;
      for (let i = pasado.length - 1; i >= 0; i--) if (pasado[i][0] <= t) return pasado[i][1];
      return 0;
    };
    let turno = 0, antes = 0, nivel = 0;
    const pintar = (ms) => {
      if (!quieto) turno = requestAnimationFrame(pintar);
      if (ms - antes < 30 && !quieto) return;
      antes = ms;
      const t = ms / 1000;
      golpe.current *= 0.965;
      nivel += (0.24 + 0.1 * Math.sin(t * 2.1) + golpe.current * (0.42 + 0.24 * Math.abs(Math.sin(t * 7))) - nivel) * 0.24;
      pasado.push([t, Math.min(1, nivel)]);
      if (pasado.length > 110) pasado.shift();
      const l = luz.current, a = ondas.current;
      if (!l?.clientWidth || !a?.clientWidth) return;
      const z = l.clientWidth, d = Math.min(window.devicePixelRatio || 1, 2);
      if (l.width !== Math.round(z * d)) l.width = l.height = Math.round(z * d);
      const c = l.getContext("2d"), W = l.width;
      if (relieve.complete && relieve.naturalWidth) {
        c.globalCompositeOperation = "copy";
        c.drawImage(relieve, 0, 0, W, W);
        const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
        for (let i = 0; i <= 20; i++) g.addColorStop(i / 20, `rgba(0,0,0,${Math.min(1, 0.22 + nivelHace(t - (i / 20) * VIAJE) * 1.05)})`);
        c.globalCompositeOperation = "destination-in";
        c.fillStyle = g;
        c.fillRect(0, 0, W, W);
      }
      // Fuera del espejo, la misma onda ya en el aire
      const w = a.clientWidth, h = a.clientHeight, e = Math.min(d, 1.5);
      if (a.width !== Math.round(w * e) || a.height !== Math.round(h * e)) {
        a.width = Math.round(w * e);
        a.height = Math.round(h * e);
      }
      const o = a.getContext("2d"), A = l.getBoundingClientRect(), B = a.getBoundingClientRect();
      const x = A.x - B.x + z / 2, y = A.y - B.y + z / 2, r0 = z * 0.4576;
      o.setTransform(e, 0, 0, e, 0, 0);
      o.globalCompositeOperation = "source-over";
      o.clearRect(0, 0, w, h);
      o.globalCompositeOperation = "lighter";
      const v0 = nivelHace(t - VIAJE), halo = o.createRadialGradient(x, y, r0 * 0.8, x, y, r0 * 1.8);
      halo.addColorStop(0, `rgba(255,160,50,${0.55 * v0 + 0.12})`);
      halo.addColorStop(0.45, `rgba(255,120,30,${0.2 * v0 + 0.05})`);
      halo.addColorStop(1, "rgba(255,110,20,0)");
      o.fillStyle = halo;
      o.fillRect(0, 0, w, h);
      o.translate(x, y);
      o.scale(r0, r0);
      contornos().forEach(([k, aro], i) => {
        const v = nivelHace(t - k * VIAJE), al = v * (1 - i / AROS) ** 1.35;
        if (al < 0.02) return;
        o.strokeStyle = `rgba(255,${178 - i * 3},64,${al * 0.42})`;
        o.lineWidth = (9 + 9 * v) / r0;
        o.stroke(aro);
        o.strokeStyle = `rgba(255,226,150,${al * 0.85})`;
        o.lineWidth = (1 + 1.3 * v) / r0;
        o.stroke(aro);
      });
    };
    relieve.onload = () => quieto && pintar(performance.now());
    relieve.src = recurso(`theme/sala/comun/espejo-luz${Math.min(window.innerWidth, window.innerHeight) < 600 ? "-movil" : ""}.webp`);
    pintar(performance.now());
    return () => {
      relieve.onload = null;
      cancelAnimationFrame(turno);
    };
  }, [ondas]);
  return <canvas ref={luz} className="de34no-luz" aria-hidden="true" />;
}

/** El humo del incienso: solo se mueve mientras corre la preparación */
function Humo({ queda, enMarcha }) {
  const lienzo = React.useRef(null);
  const q = React.useRef(queda);
  q.current = queda;
  React.useEffect(() => {
    let turno = 0, antes = 0;
    const pintar = (ms) => {
      const c = lienzo.current;
      if (enMarcha && !reducirMovimiento()) turno = requestAnimationFrame(pintar);
      if ((antes && ms - antes < 45) || !c?.clientWidth) return;
      antes = ms;
      const t = ms / 1000, d = Math.min(window.devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, s = w / 240;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      const o = c.getContext("2d"), punta = (372 - 182 * q.current) * s;
      o.scale(d, d);
      for (let hilo = 0; hilo < 3; hilo++)
        for (let i = 0; i < 60; i++) {
          const k = i / 60, y = punta - 8 * s - k * punta * 0.94;
          const x = w / 2 + s * (Math.sin(k * 7 - t * 1.1 + hilo * 0.5) * 24 * k ** 1.3 + Math.sin(k * 17 - t * 1.7 + hilo) * 6 * k + hilo * 5 * k);
          o.fillStyle = `rgba(255,246,230,${0.14 * (1 - k) ** 0.8 * Math.min(1, k * 12)})`;
          o.beginPath();
          o.arc(x, y, s * (1.8 + k * 9), 0, 6.3);
          o.fill();
        }
    };
    pintar(performance.now());
    return () => cancelAnimationFrame(turno);
  }, [enMarcha]);
  return <canvas ref={lienzo} className="de34no-humo" aria-hidden="true" />;
}

function Espejo({ segundos, tiempo, grabando, dicho, onMic, children }) {
  const meta = objetivo(tiempo);
  const k = meta ? Math.min(0.9999, segundos / meta[1]) : 0;
  const [es, zh] = grabando ? ["Grabando", "录音中"] : segundos ? ["Has hablado", "发言时间"] : ["Pulsa y habla", "开始说"];
  const corto = String(tiempo || "").replace("-", "–");
  return (
    <div className="de34no-espejo">
      <i className="de34no-pie" aria-hidden="true" />
      <i className="de34no-disco" aria-hidden="true" />
      {children}
      <svg className="de34no-marca" viewBox="0 0 472 472" fill="none" aria-hidden="true">
        {meta && <path className="meta" d={arco(meta[0] / meta[1], 1)} />}
        {k > 0 && <path className="hecho" d={arco(0, k)} />}
        {meta && [meta[0] / meta[1], 0].map((v) => <circle key={v} className="nudo" cx={punto(v)[0]} cy={punto(v)[1]} r="6" />)}
      </svg>
      {meta && <i className="de34no-perla" aria-hidden="true" style={{ "--giro": `${k * 360}deg` }}><i /></i>}
      <button type="button" className="de34no-mic" data-bronce={dicho || undefined} aria-pressed={grabando} onClick={onMic} aria-label={grabando ? "Detener grabación · 停止录音" : "Grabar con micrófono · 麦克风录音"}>
        {grabando ? <SquareIcon fill="currentColor" aria-hidden="true" /> : <MicIcon strokeWidth={1.9} aria-hidden="true" />}
      </button>
      <div className="de34no-placa de34no-tabla">
        <strong>{grabando && <i className="rec" aria-hidden="true" />}{es} <Zh>{zh}</Zh></strong>
        <b>{formatoReloj(segundos)}</b>
        {corto && <span><span className="ancho">objetivo </span><span className="movil">de </span>{corto} <Zh>目标</Zh></span>}
      </div>
    </div>
  );
}

function Preparacion({ restantes, total, enMarcha, onToggle }) {
  if (!total) return null;
  const listo = restantes <= 0;
  const Icono = listo ? CheckIcon : enMarcha ? PauseIcon : PlayIcon;
  const queda = restantes / total;
  return (
    <button type="button" className="de34no-incienso" style={{ "--queda": queda }} data-apagado={listo || undefined} data-arde={enMarcha || undefined} onClick={onToggle}
      aria-label={`Preparación: quedan ${formatoReloj(restantes)}. ${listo ? "Empezar otra vez · 重新开始" : enMarcha ? "Pausar · 暂停" : "Empezar · 开始"}`}>
      {!listo && <Humo queda={queda} enMarcha={enMarcha} />}
      <i className="de34no-varilla"><i /></i>
      {!listo && <i className="de34no-brasa" />}
      <i className="de34no-olla" />
      <span className="de34no-rato de34no-tabla">
        <span>{listo ? "Listo" : "Preparar"} <Zh>{listo ? "已准备" : "准备"}</Zh></span>
        <b><Icono size={17} strokeWidth={3} aria-hidden="true" /> {formatoReloj(restantes)}</b>
      </span>
    </button>
  );
}

/** «Tema A: una persona» → la ficha A y su texto. Sin letra en los datos, se numeran. */
function partirOpcion(texto, i) {
  const m = texto.match(/^(?:Tema|Opci[oó]n|Fotograf[ií]a|Foto|L[aá]mina)?\s*([A-Z])\s*[:.)]\s*([\s\S]+)/);
  return m ? [m[1], m[2]] : [String(i + 1), texto];
}

/** Los datos describen la fotografía con palabras: cada una, en su marco */
function Fotografias({ texto }) {
  const partes = texto.split(/(?=\[FOTOGRAF[IÍ]A)/i).filter((x) => x.trim());
  return partes.map((x, i) => {
    const m = x.match(/^\[?FOTOGRAF[IÍ]A\s*(\w{0,2})\s*[:—-]?\s*([\s\S]*)$/i);
    return (
      <figure key={i} className="de34no-foto">
        <figcaption>Fotografía {m?.[1]} <Zh>照片描述</Zh></figcaption>
        <p>{(m ? m[2] : x).trim().replace(/\]$/, "")}</p>
      </figure>
    );
  });
}

function Lamina({ tarea, tema, onTema, children }) {
  const [entera, setEntera] = React.useState(false);
  const opciones = (tarea.opciones || []).map(partirOpcion);
  const lista = (filas) => (
    <ol className="de34no-puntos">
      {filas.map((x, i) => <li key={i}><b>{i + 1}</b><span>{x}</span></li>)}
    </ol>
  );
  return (
    <section className="de34no-lamina" aria-label="Lámina · 题卡">
      <div className="de34n-papel" />
      <div className="de34no-corre" tabIndex={0} role="region" aria-label="Lámina de la tarea · 题卡">
        <span className="de34no-k">Lámina · {tarea.nombre || `Tarea ${tarea.num}`}{tarea.tiempo ? ` · ${tarea.tiempo.replace("-", "–")}` : ""} <Zh>题卡</Zh></span>
        <h2>{tarea.titulo}</h2>
        <p className="de34no-consigna" data-corta={!entera || undefined}>
          {tarea.instrucciones} <Zh>先准备，再按麦克风开始说。说完可以请求批改（计入每周5次额度）。</Zh>
        </p>
        <button type="button" className="de34no-leer" aria-expanded={entera} onClick={() => setEntera((v) => !v)}>{entera ? "Leer menos" : "Leer todo"} <Zh>{entera ? "收起" : "展开"}</Zh></button>
        {tarea.situacion && <p className="de34no-consigna">{tarea.situacion}</p>}
        {tarea.foto && <Fotografias texto={tarea.foto} />}
        {children}
        {opciones.length > 0 && (
          <div className="de34no-temas" data-largas={opciones.some(([, t]) => t.length > 52) || opciones.length > 2 || undefined} role="group" aria-label="Elige un tema · 选一个题目">
            {opciones.map(([letra, texto], i) => (
              <button key={i} type="button" className="de34no-tema" aria-pressed={tema === i} onClick={() => onTema(i)}>
                <b aria-hidden="true">{letra}</b><span>{texto}</span>
              </button>
            ))}
          </div>
        )}
        {(tarea.propuestas || []).length > 0 && <><h3>Propuestas <Zh>建议</Zh></h3>{lista(tarea.propuestas)}</>}
        {tarea.encuesta && (
          <fieldset className="de34no-encuesta">
            <legend>Encuesta · {tarea.encuesta.tema}</legend>
            <p>{tarea.encuesta.pregunta}</p>
            {(tarea.encuesta.frases || []).map((x, i) => <label key={i}><input type="radio" name="enc-oficial" /> {x}</label>)}
          </fieldset>
        )}
        {(tarea.puntosGuia || []).length > 0 && <>{(tarea.propuestas || []).length > 0 && <h3>De qué hablar <Zh>要点</Zh></h3>}{lista(tarea.puntosGuia)}</>}
      </div>
      <i className="de34n-rodillo arriba" aria-hidden="true" />
      <i className="de34n-rodillo abajo" aria-hidden="true" />
    </section>
  );
}

function LoQueDices({ texto, onTexto, palabras, grabando, aviso }) {
  const vivo = React.useRef(null);
  React.useLayoutEffect(() => {
    if (vivo.current) vivo.current.scrollTop = vivo.current.scrollHeight;
  }, [texto, grabando]);
  const corte = texto.search(/\S+\s*\S+\s*$/);
  return (
    <section className="de34no-dicho" aria-label="Lo que dices · 你说的话">
      <div className="de34n-papel" />
      <p className="de34no-cab"><span>Lo que dices <Zh>你说的话</Zh></span><span>{palabras} {palabras === 1 ? "palabra" : "palabras"}</span></p>
      {grabando ? (
        <div className="de34no-corre" ref={vivo} tabIndex={0}>
          {texto.trim() ? <>{texto.slice(0, corte)}<mark>{texto.slice(corte)}</mark></> : <span className="hueco">Te escucho… <Zh>正在听</Zh></span>}
        </div>
      ) : (
        <>
          <textarea className="de34no-corre" value={texto} onChange={(e) => onTexto(e.target.value)} spellCheck={false} lang="es" placeholder={aviso ? "" : "Aquí aparece lo que dices. También puedes escribir tus ideas. 识别出的文字会显示在这里，也可以先写下想法。"} aria-label="Transcripción de tu respuesta · 你的回答" />
          {aviso && <p className="de34no-aviso" role="alert">No se ha oído nada. Revisa el permiso del micrófono o escribe aquí. <Zh>没有听到声音，请检查麦克风权限，或直接打字。</Zh></p>}
        </>
      )}
    </section>
  );
}

function Cuota() {
  const cuota = useCuotaIA();
  const dias = diasParaRenovar(cuota);
  return (
    <p className="de34no-cuota" role="status">
      {Array.from({ length: cuota.limite }, (_x, i) => <i key={i} data-gastada={i >= cuota.restantes || undefined} aria-hidden="true" />)}
      <span>{cuota.restantes ? <>{cuota.restantes} de {cuota.limite} usos <Zh>本周可用</Zh></> : <>Sin usos: vuelven en {dias} {dias === 1 ? "día" : "días"} <Zh>{dias}天后更新</Zh></>}</span>
    </p>
  );
}

/** Lo que se abre de los cajones: solo sale lo que la tarea trae */
export const cajonesDe = (t, conRubrica) =>
  [
    t.cuadernilloCandidato && t.cuadernilloCandidato !== t.instrucciones && ["cuadernillo", "Cuadernillo", "考生手册"],
    t.entrevistador && ["guion", "Guion", "考官脚本"],
    conRubrica && ["rubrica", "Rúbrica", "评分标准"],
    t.ejemploEsperado && ["ejemplo", "Ejemplo", "示例回答"],
  ].filter(Boolean);

/**
 * tareas: [{ num, titulo, estado: [es, zh], hecha }]. prep: { restantes, total, enMarcha }.
 * nombre (en tarea y tareas): el que se lee en vez de «Tarea N» (exámenes de práctica).
 * onMic(parar): empieza o para el reconocimiento de voz de la página. onHoja(nombre) abre una hoja de la sala.
 */
export function Oral({ tarea, tareas, activa, onTarea, prep, onPrep, segundos, grabando, onMic, texto, onTexto, palabras, tema, onTema, cajones, onHoja, examinador, corrigiendo, onCorregir, corregida, children }) {
  const [cara, setCara] = React.useState(grabando || texto.trim() ? "dicho" : "lamina"); // teléfono: una hoja cada vez
  const [aviso, setAviso] = React.useState(false);
  const ultimo = React.useRef("");
  const previo = React.useRef(null); // lo que había antes de grabar: si no se oye nada, vuelve
  const pedido = React.useRef(false);
  const ondas = React.useRef(null);
  ultimo.current = texto;
  React.useEffect(() => {
    if (grabando) {
      setCara("dicho");
      setAviso(false);
      return undefined;
    }
    if (previo.current === null) return undefined;
    const reloj = setTimeout(() => {
      if (!ultimo.current.trim()) {
        if (previo.current) onTexto(previo.current);
        if (!pedido.current) setAviso(true);
      }
      previo.current = null;
      pedido.current = false;
    }, 1200);
    return () => clearTimeout(reloj);
    // solo al empezar y al parar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grabando]);
  const mic = () => {
    if (grabando) pedido.current = segundos > 0;
    else previo.current = texto;
    onMic();
  };
  const dicho = !grabando && !!texto.trim();
  const estado = (t, i) => (i === activa && grabando ? ["Grabando", "录音中"] : t.estado);
  return (
    <div className="de34no-sala" data-cara={cara}>
      <i className="de34no-mueble" aria-hidden="true" />
      <i className="de34no-sombra" data-si={grabando || undefined} aria-hidden="true" />
      <div className="de34no-pestanas">
        {tareas.map((t, i) => (
          <button key={t.num} type="button" aria-current={i === activa ? "step" : undefined} onClick={() => onTarea(i)}><b>{t.nombre || `Tarea ${t.num}`}</b>{estado(t, i)[0]}</button>
        ))}
      </div>
      <Lamina tarea={tarea} tema={tema} onTema={onTema}>{children}</Lamina>
      {grabando && <canvas ref={ondas} className="de34no-ondas" aria-hidden="true" />}
      <Espejo segundos={segundos} tiempo={tarea.tiempo} grabando={grabando} dicho={dicho} onMic={mic}>
        {grabando && <Luz texto={texto} ondas={ondas} />}
      </Espejo>
      <Preparacion {...prep} onToggle={onPrep} />
      <LoQueDices texto={texto} onTexto={(v) => { setAviso(false); onTexto(v); }} palabras={palabras} grabando={grabando} aviso={aviso} />
      <div className="de34no-examinador">
        <i className="de34no-mono" data-escucha={grabando || undefined} aria-hidden="true" />
        <a className="de34no-hacer de34no-tabla" href={examinador}>
          <span className="ancho">Hacer esta tarea con el examinador<small><Zh>用考官模拟本项</Zh> · 1 uso</small></span>
          <span className="movil">Con examinador<small><Zh>考官 · 1次</Zh></small></span>
          <ArrowRightIcon size={22} strokeWidth={2.4} aria-hidden="true" />
        </a>
      </div>
      <div className="de34no-caras">
        <button type="button" className="de34n-lac negra" onClick={() => setCara(cara === "lamina" ? "dicho" : "lamina")}>
          <span>{cara === "lamina" ? "Lo que dices" : "Ver la lámina"} <Zh>{cara === "lamina" ? "你说的话" : "题卡"}</Zh></span>
        </button>
        {corregida && <button type="button" className="de34n-lac negra" onClick={() => onHoja("correccion")}><span>Corrección <Zh>批改</Zh></span></button>}
      </div>
      <div className="de34no-cajones" style={{ "--tareas": tareas.length }}>
        {tareas.map((t, i) => (
          <button key={t.num} type="button" className="de34no-cajon" title={t.titulo} aria-current={i === activa ? "step" : undefined} onClick={() => onTarea(i)}>
            <b>{t.nombre || `Tarea ${t.num}`}</b>
            <em data-hecho={t.hecha || undefined}><i aria-hidden="true" />{estado(t, i)[0]} <Zh>{estado(t, i)[1]}</Zh></em>
          </button>
        ))}
        <div className="de34no-cajoncitos">
          {cajones.map(([id, es, zh]) => (
            <button key={id} type="button" className="de34no-cajon" aria-haspopup="dialog" onClick={() => onHoja(id)}><b>{es}</b><Zh>{zh}</Zh></button>
          ))}
        </div>
        <div className="de34no-manda">
          <div>
            {corregida && <button type="button" className="de34n-lac oro" onClick={() => onHoja("correccion")}><span>Ver corrección <Zh>批改结果</Zh></span></button>}
            <button type="button" className={`de34n-lac ${dicho && !corregida ? "oro" : "negra"}`} disabled={corrigiendo || !dicho} onClick={onCorregir}>
              {corrigiendo ? <LoaderCircleIcon size={20} className="animate-spin" aria-hidden="true" /> : <SparklesIcon size={20} aria-hidden="true" />}
              <span>{corrigiendo ? "Corrigiendo…" : corregida ? "Otra vez" : "Corregir"} <Zh>{corrigiendo ? "批改中" : corregida ? "重新批改" : "批改"}</Zh></span>
            </button>
          </div>
          <Cuota />
        </div>
      </div>
    </div>
  );
}
