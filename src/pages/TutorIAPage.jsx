// Tutor de voz (#/tutor-voz): se conversa con la máscara del Rey Mono. Misma pantalla en móvil, tableta y ordenador;
// la conversación es un guion de teatro en papel y la máscara escucha, piensa y habla de verdad (components/voz).
import * as React from "react";
import { HourglassIcon, KeyboardIcon, MicIcon, PenLineIcon, PlusIcon, RefreshCwIcon, ScrollTextIcon, SendIcon, SquareIcon, Volume2Icon, WifiOffIcon, XIcon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { HojaInferior } from "../components/app/HojaInferior.jsx";
import { Interlocutor, RotuloEstado, trocear } from "../components/voz/Interlocutor.jsx";
import { useAltoUtil, useModo } from "../components/voz/useAltoUtil.js";
import { deepseekFetch, usoConversacion } from "../lib/deepseekClient.js";
import { CuotaIA, useCuotaIA, diasParaRenovar } from "../components/ui/CuotaIA.jsx";
import { historyWindow } from "../lib/historial.js";
import { addXp } from "../lib/gamification.js";
import { useAppAuth } from "../lib/auth.jsx";
import "../styles/v34-voz-tutor.css";

const LEVELS = ["A1", "A2", "B1", "B2"];
// Tablillas del cartel del teatro: [rótulo, español, chino, lo que se le pide al tutor]
const TOPICS = [
  ["咖啡", "En un café", "在咖啡馆", "Vamos a practicar: yo soy el camarero de un café en Madrid y tú eres el cliente. Empieza tú."],
  ["口试", "Examen oral", "口语考试", "Hazme una simulación de la prueba oral del examen de mi nivel: preséntame la tarea 1 y hazme preguntas una a una."],
  ["是在", "Ser y estar", "ser和estar", "Explícame la diferencia entre ser y estar con ejemplos muy fáciles y luego ponme 3 frases para practicar."],
  ["旅行", "De viaje", "旅行", "Practiquemos una conversación en el aeropuerto: tú eres el empleado y yo el viajero."],
  ["改错", "Corrige mi frase", "改错", "Quiero que corrijas mis frases. Te escribiré una y me explicas los errores."],
  ["自我", "Hablar de mí", "自我介绍", "Hazme preguntas sencillas sobre mí (familia, trabajo, aficiones) para practicar."],
];

// Frases para empezar cuando la conversación está vacía
const SUGERENCIAS = [
  ["Hola, me llamo Li y soy de Shanghái.", "你好，我叫李，我来自上海。"],
  ["¿Cómo se dice «我很累» en español?", "用西语怎么说「我很累」？"],
  ["Corrige: «Yo soy cansado hoy».", "请改错"],
  ["¿Qué diferencia hay entre «por» y «para»?", "por 和 para 有什么区别？"],
];

const SALUDO = { role: "assistant", content: "¡Hola! Soy Rey Mono 🐵. ¿De qué quieres hablar hoy? 你好！我是你的西语老师，今天想聊什么？" };

const systemPrompt = (level) => `Eres "Rey Mono", tutor de español simpático y paciente de la app Wukong Español (悟空西语), para estudiantes CHINOS que preparan el DELE. Nivel del alumno: ${level}.
Reglas:
- Habla en español adaptado EXACTAMENTE al nivel ${level} (A1: frases muy cortas y vocabulario básico).
- Respuestas breves: máximo 3-4 frases. Termina SIEMPRE con una pregunta para que el alumno siga hablando.
- Si el alumno comete errores, empieza con una línea "✏️ Corrección: <frase corregida>" y una explicación muy breve EN CHINO entre paréntesis. Si no hay errores, felicítale brevemente.
- Si el alumno escribe en chino, entiéndelo, dale la frase en español y anímale a repetirla.
- Nunca des respuestas largas ni listas extensas. Sé cálido y usa algún emoji ocasionalmente.`;

// Voz del tutor en español (se omiten los fragmentos en chino). onPalabra avisa de la palabra que se está diciendo,
// si la voz del navegador lo cuenta (evento boundary); si no, no se marca ninguna.
function speakEs(text, onStart, onEnd, onPalabra) {
  try {
    const palabras = trocear(text).filter((p) => p.n >= 0).map((p) => p.t.replace(/[*_#]/g, ""));
    const u = new SpeechSynthesisUtterance(palabras.join(" "));
    u.lang = "es-ES";
    u.rate = 0.95;
    const v = speechSynthesis.getVoices().find((x) => x.lang?.startsWith("es"));
    if (v) u.voice = v;
    let i = 0, hasta = palabras[0]?.length ?? 0;
    u.onstart = onStart;
    u.onend = onEnd;
    u.onerror = onEnd;
    u.onboundary = (e) => {
      if (e.name && e.name !== "word") return;
      if (e.charIndex < hasta - (palabras[i]?.length ?? 0)) (i = 0), (hasta = palabras[0]?.length ?? 0);
      while (i < palabras.length - 1 && e.charIndex > hasta) hasta += palabras[++i].length + 1;
      onPalabra?.(i);
    };
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch {
    onEnd?.();
  }
}

// La conversación se conserva al cambiar de sección, mientras la pestaña siga abierta (solo en sessionStorage y por alumno)
function leerConversacion(clave) {
  try {
    const m = JSON.parse(sessionStorage.getItem(clave) || "null");
    return Array.isArray(m) && m.length > 1 ? m : null;
  } catch {
    return null;
  }
}

const AVISOS = {
  sinVoz: ["Tu navegador no permite dictar. Escribe tu mensaje.", "你的浏览器不支持语音输入，请打字。"],
  permiso: ["El micrófono está bloqueado. Dale permiso en el navegador o escribe tu mensaje.", "麦克风未授权，请在浏览器中允许或直接打字。"],
  nada: ["No te he oído. Pulsa el micrófono y habla cerca.", "没听清，请靠近麦克风再说一次。"],
  red: ["El dictado no funciona ahora. Escribe tu mensaje.", "语音输入暂时不可用，请打字。"],
};

export default function TutorIAPage() {
  const modo = useModo();
  const { user } = useAppAuth();
  const claveConv = `ai-espanol:tutor-msgs-${user?.id || user?.email || "local"}`;
  const [level, setLevel] = React.useState(() => localStorage.getItem("ai-espanol:tutor-level") || "A1");
  const [msgs, setMsgs] = React.useState(() => leerConversacion(claveConv) || [SALUDO]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [hablando, setHablando] = React.useState(null); // índice del mensaje que se está diciendo
  const [palabra, setPalabra] = React.useState(-1);
  const [listening, setListening] = React.useState(false);
  const [oido, setOido] = React.useState(""); // dictado provisional
  const [aviso, setAviso] = React.useState(null);
  const [hoja, setHoja] = React.useState(false);
  const raiz = React.useRef(null), listaRef = React.useRef(null), ultimoRef = React.useRef(null), campo = React.useRef(null), recRef = React.useRef(null);
  const conversacionN = React.useRef(0); // una respuesta que llega tarde no entra en una conversación nueva
  const cuota = useCuotaIA();
  useAltoUtil(raiz);

  React.useEffect(() => () => {
    window.speechSynthesis?.cancel?.();
    if (recRef.current) (recRef.current.onend = recRef.current.onresult = recRef.current.onerror = null), recRef.current.abort?.();
  }, []);

  React.useEffect(() => {
    try {
      if (msgs.length > 1) sessionStorage.setItem(claveConv, JSON.stringify(msgs.slice(-80)));
      else sessionStorage.removeItem(claveConv);
    } catch {}
  }, [msgs, claveConv]);

  // Se desplaza solo el papel: la réplica nueva queda a la vista desde su primera línea
  React.useEffect(() => {
    const lista = listaRef.current, ultimo = ultimoRef.current;
    if (!lista || msgs.length < 2) return;
    const quieto = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const top = busy || !ultimo ? lista.scrollHeight : ultimo.offsetTop - 14;
    lista.scrollTo({ top, behavior: quieto ? "auto" : "smooth" });
  }, [msgs, busy]);

  // El cuadro crece con el texto; con ratón se puede escribir nada más entrar
  React.useEffect(() => {
    const c = campo.current;
    if (!c) return;
    c.style.height = "auto";
    c.style.height = `${Math.min(c.scrollHeight, modo === "movil" ? 96 : 168)}px`;
  }, [input, modo, listening]);
  React.useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) campo.current?.focus({ preventScroll: true });
  }, []);

  const decir = (texto, indice) => {
    const fin = () => (setHablando((h) => (h === indice ? null : h)), setPalabra(-1));
    speakEs(texto, () => setHablando(indice), fin, setPalabra);
  };
  const callar = () => (window.speechSynthesis?.cancel?.(), setHablando(null), setPalabra(-1));

  // Pide la respuesta para una conversación (sin los avisos de error, que no se envían a la IA)
  const pedir = async (conversacion) => {
    const turno = conversacionN.current;
    const anadir = (m) => turno === conversacionN.current && setMsgs((actuales) => [...actuales, m]);
    callar();
    setMsgs(conversacion);
    setBusy(true);
    try {
      const res = await deepseekFetch("", {
        uso: usoConversacion("tutor-ia"),
        method: "POST",
        body: JSON.stringify({ messages: [{ role: "system", content: systemPrompt(level) }, ...historyWindow(conversacion)], temperature: 0.7, max_tokens: 400 }),
      });
      const data = await res.json().catch(() => ({}));
      const reply = data?.choices?.[0]?.message?.content?.trim();
      if (!res.ok || !reply) {
        const limite = res.status === 429 || data?.error?.code === "limite_semanal";
        anadir({ role: "error", tipo: limite ? "limite" : "fallo" });
        return;
      }
      if (turno !== conversacionN.current) return;
      anadir({ role: "assistant", content: reply });
      addXp(2);
      decir(reply, conversacion.length);
    } catch {
      anadir({ role: "error", tipo: "red" });
    } finally {
      if (turno === conversacionN.current) setBusy(false);
    }
  };

  const send = (text) => {
    const texto = String(text || "").trim();
    if (!texto || busy) return;
    setInput("");
    setAviso(null);
    setHoja(false);
    pedir([...msgs.filter((m) => m.role !== "error"), { role: "user", content: texto }]);
  };
  const enviarRef = React.useRef(send);
  enviarRef.current = send;
  const reintentar = () => !busy && pedir(msgs.filter((m) => m.role !== "error"));
  const cerrarHoja = React.useCallback(() => setHoja(false), []);

  const nueva = () => {
    conversacionN.current++;
    callar();
    recRef.current?.abort?.();
    sessionStorage.removeItem("ai-espanol:conv-tutor-ia");
    setBusy(false);
    setAviso(null);
    setMsgs([SALUDO]);
  };
  const cambiarNivel = (nivel) => {
    setLevel(nivel);
    try {
      localStorage.setItem("ai-espanol:tutor-level", nivel);
    } catch {}
  };

  const listen = () => {
    if (listening) return recRef.current?.stop();
    if (busy) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return setAviso("sinVoz");
    callar(); // que el tutor no se oiga a sí mismo
    setAviso(null);
    const rec = new SR();
    let dicho = "", fallo = null;
    rec.lang = "es-ES";
    rec.interimResults = true;
    rec.onstart = () => (setOido(""), setListening(true));
    rec.onresult = (e) => {
      let definitivo = "", provisional = "";
      for (const r of Array.from(e.results)) if (r.isFinal) definitivo += r[0].transcript; else provisional += r[0].transcript;
      dicho = (definitivo + provisional).trim();
      setOido(dicho);
    };
    rec.onerror = (e) => (fallo = e?.error || "red");
    rec.onend = () => {
      setListening(false);
      setOido("");
      recRef.current = null;
      if (fallo === "aborted") return;
      if (dicho) enviarRef.current(dicho);
      else setAviso(/not-allowed|service-not-allowed/.test(fallo) ? "permiso" : !fallo || fallo === "no-speech" ? "nada" : "red");
    };
    recRef.current = rec;
    try {
      rec.start();
    } catch {
      setAviso("red");
    }
  };

  const vacia = msgs.length === 1 && !busy;
  const agotada = cuota.restantes === 0;
  const talking = hablando !== null;
  const estado = listening ? "escucha" : busy ? "piensa" : talking ? "habla" : "turno";
  const iUltimo = msgs.reduce((u, m, i) => (m.role === "assistant" ? i : u), 0);
  const tocarMascara = () => (talking ? callar() : !busy && !listening && decir(msgs[iUltimo].content, iUltimo));

  const temas = (
    <ul className="vz34-t-temas" aria-label="Practica un tema · 选择话题">
      {TOPICS.map(([rotulo, es, zh, prompt]) => (
        <li key={es}>
          <button type="button" onClick={() => send(prompt)} disabled={busy || agotada} aria-label={`${es} · ${zh}`}>
            <b lang="zh" aria-hidden="true" translate="no">{[...rotulo].map((c) => <i key={c}>{c}</i>)}</b>
            <span>{es}</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <LightShell>
      <div ref={raiz} className={`vz34-t gm-no-adapt ${modo} ${vacia ? "vacia" : "con-charla"} es-${estado}`}>
        <Telon />
        <header className="vz34-t-cab">
          <h1>
            Rey Mono <span lang="zh">西语老师</span>
          </h1>
          <div className="vz34-t-nivel" role="group" aria-label="Tu nivel · 你的级别">
            {LEVELS.map((n) => (
              <button key={n} type="button" aria-pressed={level === n} aria-label={`Nivel ${n} · 级别 ${n}`} onClick={() => cambiarNivel(n)}>
                {n}
              </button>
            ))}
          </div>
          {modo !== "pc" && (
            <button type="button" className="vz34-t-icono" onClick={() => setHoja(true)} aria-label="Temas · 话题" title="Temas · 话题">
              <ScrollTextIcon size={20} />
            </button>
          )}
          {(modo !== "movil" || !vacia) && (
            <button type="button" className="vz34-t-icono" onClick={nueva} disabled={vacia} aria-label="Nueva conversación · 新对话" title="Nueva conversación · 新对话">
              <PlusIcon size={22} />
            </button>
          )}
        </header>

        <div className="vz34-t-escena">
          <Interlocutor personaje="mono" estado={estado} onPulsar={tocarMascara} className="vz34-t-mascara"
            etiqueta={talking ? "Rey Mono está hablando. Toca para que se calle · 点击让他停下" : "Rey Mono. Toca para que repita su última frase · 点击重听最后一句"} />
          <div className="vz34-t-pie">
            <RotuloEstado estado={estado} clase="vz34-estado" />
            {talking && (
              <button type="button" className="vz34-t-callar" onClick={callar}>
                <SquareIcon size={14} fill="currentColor" aria-hidden="true" /> Callar <span lang="zh">停止</span>
              </button>
            )}
          </div>
          {modo === "pc" && temas}
        </div>

        <section className="vz34-t-papel" aria-label="Conversación con Rey Mono · 对话">
          <div className="vz34-t-guion" ref={listaRef} aria-live="polite" tabIndex={0} role="log" aria-label="Mensajes · 消息">
            {msgs.map((m, i) =>
              m.role === "error" ? (
                <ErrorTutor key={i} nodo={i === msgs.length - 1 ? ultimoRef : null} tipo={m.tipo} dias={diasParaRenovar(cuota)} onReintentar={reintentar} />
              ) : (
                <Replica key={i} m={m} ultima={i === iUltimo} nodo={i === msgs.length - 1 ? ultimoRef : null} palabra={hablando === i ? palabra : -1}
                  sonando={hablando === i} onOir={() => (hablando === i ? callar() : decir(m.content, i))} />
              )
            )}
            {vacia && (
              <div className="vz34-t-inicio">
                <h2>
                  Empieza con una frase <span lang="zh">用一句话开始</span>
                </h2>
                <ul>
                  {SUGERENCIAS.map(([es, zh]) => (
                    <li key={es}>
                      <button type="button" onClick={() => send(es)} disabled={agotada}>
                        {es} <span lang="zh">{zh}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {modo !== "pc" && !agotada && (
                  <button type="button" className="vz34-t-cartel" onClick={() => setHoja(true)}>
                    <ScrollTextIcon size={20} aria-hidden="true" /> Elige un tema del cartel <span lang="zh">选择话题</span>
                  </button>
                )}
                {agotada && (
                  <p className="vz34-t-agotada">
                    Esta semana ya no quedan consultas al tutor. <span lang="zh">本周导师次数已用完</span>
                  </p>
                )}
              </div>
            )}
            {busy && (
              <p className="vz34-t-escribe" role="status">
                <i /> Rey Mono está pensando la respuesta <span lang="zh">正在想怎么回答</span>
              </p>
            )}
          </div>
        </section>

        <form className="vz34-t-caja" onSubmit={(e) => (e.preventDefault(), send(input))}>
          {aviso && (
            <p className="vz34-t-aviso" role="alert">
              <KeyboardIcon size={20} aria-hidden="true" />
              <span>
                {AVISOS[aviso][0]} <span lang="zh">{AVISOS[aviso][1]}</span>
              </span>
              <button type="button" onClick={() => setAviso(null)} aria-label="Cerrar el aviso · 关闭提示">
                <XIcon size={18} />
              </button>
            </p>
          )}
          <button type="button" className={`vz34-t-mic ${listening ? "on" : ""}`} onClick={listen} disabled={busy} aria-pressed={listening}
            aria-label={listening ? "Terminar y enviar · 说完了" : "Hablar · 说话"} title={listening ? "Terminar y enviar · 说完了" : "Hablar · 说话"}>
            {listening ? <SquareIcon size={24} fill="currentColor" /> : <MicIcon size={30} />}
          </button>
          {listening ? (
            <p className="vz34-t-oido" aria-live="polite">
              {oido || (
                <>
                  Habla ahora… <span lang="zh">请说话</span>
                </>
              )}
            </p>
          ) : (
            <textarea
              ref={campo}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={modo === "movil" ? "Habla o escribe · 说或写" : "Habla o escribe, en español o en chino · 用西语或中文，说或写"}
              aria-label="Tu mensaje · 你的消息"
            />
          )}
          <button type="submit" className="vz34-t-enviar" disabled={!input.trim() || busy || listening} aria-label="Enviar · 发送" title="Enviar · 发送">
            <SendIcon size={20} />
          </button>
          <CuotaIA variante="linea" className="vz34-t-cuota" />
        </form>

        <HojaInferior abierta={hoja} onCerrar={cerrarHoja} titulo="Practica un tema" subtitulo="选择话题" className="vz34-hoja gm-no-adapt">
          {temas}
        </HojaInferior>
      </div>
    </LightShell>
  );
}

// Una réplica del guion. La última del tutor va en grande; mientras la dice, se ilumina la palabra que suena.
function Replica({ m, ultima, nodo, palabra, sonando, onOir }) {
  const tutor = m.role === "assistant";
  let n = 0;
  return (
    <div ref={nodo} className={`vz34-t-replica ${tutor ? "de-mono" : "de-alumno"} ${tutor && ultima ? "ultima" : ""}`}>
      <h3>
        {tutor ? "Rey Mono" : "Tú"} <span lang="zh">{tutor ? "悟空" : "你"}</span>
      </h3>
      <div>
        {m.content.split("\n").filter((l) => l.trim()).map((linea, k) => {
          const fix = linea.startsWith("✏️");
          const trozos = trocear(linea.replace(/^✏️?\s*/u, "").replace(/\*\*/g, ""), n);
          n = trozos.reduce((u, x) => Math.max(u, x.n + 1), n);
          return (
            <p key={k} className={fix ? "correccion" : ""}>
              {fix && <PenLineIcon size={18} aria-hidden="true" />}
              <span>{trozos.map((x, i) => (x.zh ? <span key={i} lang="zh">{x.t}</span> : palabra >= 0 && x.n === palabra ? <mark key={i}>{x.t}</mark> : x.t))}</span>
            </p>
          );
        })}
      </div>
      {tutor && (
        <button type="button" onClick={onOir} aria-label={sonando ? "Callar · 停止" : "Escuchar · 朗读"} title={sonando ? "Callar · 停止" : "Escuchar · 朗读"}>
          {sonando ? <SquareIcon size={16} fill="currentColor" /> : <Volume2Icon size={20} />}
        </button>
      )}
    </div>
  );
}

// Fondo del escenario: luna y nubes auspiciosas en línea de oro
const NUBE = "M0 40h150c22 0 22-30 0-30-14 0-20 9-15 18 4 7 14 5 14-2M150 40h70c26 0 26-38-2-38-20 0-26 16-16 25 8 7 18 0 15-8M60 40c-24 0-24-26-4-26 12 0 16 10 9 15M220 40h110";
function Telon() {
  return (
    <svg className="vz34-t-telon" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#f2c14e" strokeWidth="2" strokeLinecap="round">
        {[[-40, 110, 1, 0.34], [500, 60, 0.9, 0.26], [560, 300, 1.05, 0.3], [-90, 390, 0.95, 0.24], [470, 560, 1.2, 0.2], [-30, 640, 1.1, 0.18]].map(([x, y, s, o], i) => (
          <path key={i} d={NUBE} transform={`translate(${x} ${y}) scale(${s})`} opacity={o} />
        ))}
      </g>
    </svg>
  );
}

// Aviso dentro del guion cuando la IA no contesta: sin conexión, fallo del servicio o cuota semanal agotada
function ErrorTutor({ nodo, tipo, dias, onReintentar }) {
  const limite = tipo === "limite";
  return (
    <div ref={nodo} className={`vz34-t-error ${limite ? "limite" : ""}`} role="alert">
      {limite ? <HourglassIcon size={22} aria-hidden="true" /> : <WifiOffIcon size={22} aria-hidden="true" />}
      <div>
        <b>
          {limite ? "Has usado tus 5 consultas al tutor de esta semana" : tipo === "red" ? "No hay conexión con Rey Mono" : "Rey Mono no ha podido contestar"}{" "}
          <span lang="zh">{limite ? "本周5次导师次数已用完" : tipo === "red" ? "网络连接失败" : "导师暂时无法回答"}</span>
        </b>
        {limite ? (
          <p>
            Se renuevan el lunes (en {dias} día{dias > 1 ? "s" : ""}). Mientras, repasa con las unidades y los juegos. <span lang="zh">周一更新（{dias}天后）。在此之前可以用单元和游戏复习。</span>
          </p>
        ) : (
          <>
            <p>
              Comprueba tu conexión e inténtalo otra vez. No se gasta otra consulta. <span lang="zh">请检查网络后重试，不会多扣次数。</span>
            </p>
            <button type="button" onClick={onReintentar}>
              <RefreshCwIcon size={16} aria-hidden="true" /> Reintentar <span lang="zh">重试</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
