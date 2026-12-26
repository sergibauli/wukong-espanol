import * as React from "react";
import { Volume2Icon, SnailIcon, MicIcon, XIcon } from "lucide-react";
import { sfx, speak, speakWait, stopSpeak } from "./fx.js";
import { recordAnswer } from "../../lib/progresoDele.js";
import { esMujer } from "../../lib/lessons.js";
import { repartoDe } from "../../lib/dialogoEscena.js";
import { IconoTipo, IcoBorrar, TrazoBien, TrazoMal } from "./IconosEjercicio.jsx";
import { Pieza, estadoDe, vibrar, marcarToque, sinMovimiento, esTactil } from "./Pieza.jsx";

export const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[¿?¡!.,;:«»"']/g, "")
    .replace(/\s+/g, " ")
    .trim();
export const noAccents = (s) => norm(s).normalize("NFD").replace(/[̀-ͯ]/g, "");

/* ---------- Voz ---------- */

// Reproduce y avisa mientras suena (para las ondas)
function useVoz() {
  const [suena, setSuena] = React.useState(false);
  const turno = React.useRef(0);
  React.useEffect(() => () => void turno.current++, []);
  const decir = React.useCallback(async (texto, ritmo, voz) => {
    const t = ++turno.current;
    setSuena(true);
    await speakWait(texto, ritmo, voz);
    if (turno.current === t) setSuena(false);
  }, []);
  return [suena, decir];
}

function BotonVoz({ texto, lento = false, className = "", decir }) {
  return (
    <button type="button" className={`un34-voz ${lento ? "es-lento" : ""} ${className}`} onClick={() => (decir || speak)(texto, lento ? 0.55 : undefined)} aria-label={lento ? "Escuchar despacio · 慢速" : "Escuchar · 听"}>
      {lento ? <SnailIcon size={22} /> : <Volume2Icon size={22} />}
    </button>
  );
}

// Pronunciación con el reconocimiento de voz del navegador: se compara lo oído con la palabra (sin tildes ni signos)
const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
function parecido(a, b) {
  const x = noAccents(a);
  const y = noAccents(b);
  if (!x || !y) return 0;
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return 1 - d[x.length][y.length] / Math.max(x.length, y.length);
}

function Pronunciar({ texto, level, onExito, onEstado, pequeno = false }) {
  const [estado, setEstado] = React.useState("listo");
  const [oido, setOido] = React.useState("");
  const rec = React.useRef(null);
  React.useEffect(() => () => rec.current?.abort?.(), []);
  React.useEffect(() => onEstado?.(estado), [estado]);
  if (!SR) return null;
  const escuchar = () => {
    if (estado === "escucha") return;
    stopSpeak();
    const r = new SR();
    rec.current = r;
    r.lang = "es-ES";
    r.interimResults = false;
    r.maxAlternatives = 4;
    r.onstart = () => setEstado("escucha");
    r.onerror = () => setEstado("listo");
    r.onend = () => setEstado((e) => (e === "escucha" ? "listo" : e));
    r.onresult = (e) => {
      const alts = Array.from(e.results[0], (a) => a.transcript);
      const ok = Math.max(...alts.map((a) => parecido(a, texto))) >= 0.72;
      setOido(alts[0] || "");
      setEstado(ok ? "bien" : "mal");
      sfx(ok ? "ok" : "bad");
      vibrar(ok ? "ok" : "error");
      recordAnswer({ skill: "oral", level, ok, src: "pronunciación", error: ok ? undefined : { prompt: texto, given: alts[0], correct: texto, speak: texto, type: "speak" } });
      if (ok) onExito?.();
    };
    try {
      r.start();
    } catch {
      setEstado("listo"); // micrófono ocupado o sin permiso
    }
  };
  return (
    <span className={`un34-pron is-${estado} ${pequeno ? "es-peq" : ""}`}>
      <button type="button" className="un34-pron__btn" onClick={escuchar} aria-label={pequeno ? "Pronunciar" : undefined}>
        {estado === "bien" ? <TrazoBien size={22} /> : <MicIcon size={22} />}
        {!pequeno && <span>{estado === "escucha" ? "Te escucho… · 我在听" : estado === "bien" ? "¡Bien dicho! · 说得好" : "Pronuncia · 跟读"}</span>}
      </button>
      <span className="un34-pron__oido" role="status">
        {estado === "mal" ? `He oído «${oido}» · 再试一次` : estado === "bien" && pequeno ? <span className="un34-oculto">¡Bien dicho! · 说得好</span> : null}
      </span>
    </span>
  );
}

/* ---------- Marco común: enunciado a un lado, piezas al otro ---------- */

function Rotulo({ tipo, es, zh }) {
  return (
    <div className="un34-rotulo">
      <IconoTipo tipo={tipo} size={30} />
      <b>{es}</b>
      <span lang="zh">{zh}</span>
    </div>
  );
}

const largo = (t, n) => (String(t || "").length > n ? "es-largo" : "");

function Enunciado({ texto, zh, voz, mono, children }) {
  return (
    <div className={`un34-enun ${mono ? "con-mono" : ""} ${largo(texto, 60)}`}>
      {mono && <img className="un34-enun__mono" src="./mono/serio.webp" alt="" />}
      <div className="un34-enun__txt">
        <h2>{texto}</h2>
        {zh && <p lang="zh">{zh}</p>}
      </div>
      {voz && <BotonVoz texto={voz} />}
      {children}
    </div>
  );
}

function Ejercicio({ tipo, rotulo, enunciado, children }) {
  return (
    <div className={`un34-ej un34-ej--${tipo}`}>
      <section className="un34-ej__pregunta">
        <Rotulo tipo={tipo} es={rotulo[0]} zh={rotulo[1]} />
        {enunciado}
        <img className="un34-ej__mono" src={`./mono/${tipo === "tf" ? "poder" : "saluda"}.webp`} alt="" loading="lazy" />
      </section>
      <section className="un34-ej__piezas">{children}</section>
    </div>
  );
}

/* ---------- Palabra nueva y «di en voz alta»: objeto protagonista sobre su pedestal ---------- */

// El dibujo toma el tamaño del CSS (--obj, --arte), que depende del hueco disponible
const A_MEDIDA = { width: "var(--obj)", height: "var(--obj)", fontSize: "calc(var(--obj) * .8)", filter: "none", display: "grid", placeItems: "center" };
const Dibujo = ({ src, style }) => <img src={src} alt="" decoding="async" draggable={false} style={{ objectFit: "contain", ...style }} />;
const CONVERSA = "./theme/palabras/g_habla.webp"; // frases y palabras sin figura propia
const DE_CARTA = { ...A_MEDIDA, width: "var(--arte)", height: "var(--arte)", fontSize: "calc(var(--arte) * .8)", filter: "drop-shadow(0 7px 7px rgba(90,40,0,.35))" };

function Protagonista({ dibujo, texto, oro }) {
  const ref = React.useRef(null);
  // El objeto mira hacia el dedo o el puntero
  const inclinar = (e) => {
    if (sinMovimiento()) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 46).toFixed(1)}deg`);
    ref.current.style.setProperty("--rx", `${(((e.clientY - r.top) / r.height - 0.5) * -34).toFixed(1)}deg`);
  };
  const soltar = () => ["--rx", "--ry"].forEach((v) => ref.current?.style.removeProperty(v));
  return (
    <button type="button" data-sin-onda="" className={`un34-prota ${oro ? "es-oro" : ""}`} ref={ref} onPointerMove={inclinar} onPointerDown={inclinar} onPointerLeave={soltar} onPointerCancel={soltar} onClick={() => speak(texto)} aria-label="Escuchar · 听">
      <span className="un34-prota__foco" />
      <span className="un34-prota__pedestal">
        <i />
        <i />
        <i />
      </span>
      <span className="un34-prota__objeto">
        <span className="es-sombra"><Dibujo src={dibujo || CONVERSA} style={A_MEDIDA} /></span>
        <span><Dibujo src={dibujo || CONVERSA} style={A_MEDIDA} /></span>
      </span>
    </button>
  );
}

function Palabra({ tipo, rotulo, step, level, onNext, pista, auto, espera }) {
  const [voz, setVoz] = React.useState("listo");
  const avance = React.useRef(null);
  React.useEffect(() => {
    if (!auto) return undefined;
    const t = setTimeout(() => speak(step.es), 350);
    return () => clearTimeout(t);
  }, [step, auto]);
  React.useEffect(() => () => clearTimeout(avance.current), []);
  return (
    <div className={`un34-ej un34-ej--palabra is-${voz}`}>
      <section className="un34-ej__pregunta">
        <Rotulo tipo={tipo} es={rotulo[0]} zh={rotulo[1]} />
        <Protagonista dibujo={step.dibujo} texto={step.es} oro={voz === "bien"} />
      </section>
      <section className="un34-ej__piezas un34-palabra">
        <h2 className={largo(step.es, 16)}>{step.es}</h2>
        <p className="un34-palabra__zh" lang="zh">{step.zh}</p>
        {step.example && (
          <button type="button" className="un34-palabra__ejemplo" onClick={() => speak(step.example)}>
            <Volume2Icon size={18} aria-hidden="true" />
            <span>{step.example}</span>
          </button>
        )}
        <div className="un34-palabra__voz">
          <BotonVoz texto={step.es} />
          <BotonVoz texto={step.es} lento />
          <Pronunciar texto={step.es} level={level} onEstado={setVoz} onExito={() => (avance.current = setTimeout(onNext, espera))} />
        </div>
        {(SR || !auto) && <p className="un34-pista-voz">{pista}</p>}
      </section>
    </div>
  );
}

export const Learn = (p) => <Palabra {...p} auto espera={1400} tipo="learn" rotulo={["Palabra nueva", "新词"]} pista="Di la palabra en voz alta para pasar a la siguiente · 读出这个词就能继续" />;
// «Di en voz alta»: la palabra se aprueba pronunciándola (si el navegador tiene reconocimiento de voz)
export const Hablar = (p) => <Palabra {...p} espera={1300} tipo="speak" rotulo={["Di en voz alta", "读出来"]} pista="Escúchala y repítela: si la dices bien, pasas sola · 听一遍再读，读对了自动继续" />;

/* ---------- Idea clave: libro de tablillas de bambú atadas con cordón ---------- */

export function Tip({ step, level }) {
  const puntos = [...step.points, ...(step.summary ? [{ es: step.summary, zh: step.summaryZh, resumen: true }] : [])];
  return (
    <div className="un34-ej un34-ej--tip">
      <section className="un34-ej__pregunta">
        <Rotulo tipo="tip" es="Idea clave" zh="要点" />
        <Enunciado texto={step.title} zh={step.titleZh} />
        <img className="un34-ej__mono" src="./mono/poder.webp" alt="" loading="lazy" />
      </section>
      <section className="un34-ej__piezas">
        <ul className="un34-bambu">
          {puntos.map((p, i) => (
            <li key={i} className={p.resumen ? "es-resumen" : ""} style={{ "--i": i }}>
              <b>{p.es}</b>
              {p.zh && <span lang="zh">{p.zh}</span>}
            </li>
          ))}
        </ul>
        <div className="un34-muestras">
          {step.examples?.map((e, i) => (
            <div key={i} className="un34-muestra">
              <BotonVoz texto={e.espanol} />
              <div>
                <b>{e.espanol}</b>
                <span lang="zh">{e.chino}</span>
              </div>
              <Pronunciar texto={e.espanol} level={level} pequeno />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- Diálogo dentro de la lección ---------- */

export function Dialog({ step, level }) {
  const [viva, setViva] = React.useState(-1);
  const turno = React.useRef(0);
  React.useEffect(() => () => void turno.current++, []);
  const reparto = React.useMemo(() => repartoDe([...new Set(step.lines.map((l) => l.who))], esMujer), [step]);
  const decir = async (i, ritmo) => {
    const t = ++turno.current;
    setViva(i);
    await speakWait(step.lines[i].es, ritmo, esMujer(step.lines[i].who) ? "f" : "m");
    if (turno.current === t) setViva(-1);
  };
  return (
    <div className="un34-ej un34-ej--dialog">
      <section className="un34-ej__pregunta">
        <Rotulo tipo="speak" es="Diálogo" zh="对话" />
        <Enunciado texto={step.title} zh={step.titleZh} />
        <img className="un34-ej__mono" src="./mono/saluda.webp" alt="" loading="lazy" />
      </section>
      <section className="un34-ej__piezas">
        <ol className="un34-charla">
          {step.lines.map((l, i) => {
            const k = reparto.findIndex((r) => r.nombre === l.who);
            return (
              <li key={i} className={`${k % 2 ? "es-der" : ""} ${viva === i ? "is-viva" : ""}`} style={{ "--i": i }}>
                <img src={`./dialogo/cara-${reparto[k]?.id || "chico"}.webp`} alt="" />
                <div className="un34-charla__globo">
                  <button type="button" className="un34-charla__frase" onClick={() => decir(i)}>
                    <i>{l.who}</i>
                    <b>{l.es}</b>
                    {l.zh && <span lang="zh">{l.zh}</span>}
                  </button>
                  <Pronunciar texto={l.es} level={level} pequeno />
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

/* ---------- Elegir y escuchar ---------- */

export function Choice({ step, value, onChange, locked }) {
  const [suena, decir] = useVoz();
  React.useEffect(() => {
    if (step.type === "listen" || step.speak) {
      const t = setTimeout(() => decir(step.speak), 300);
      return () => clearTimeout(t);
    }
  }, [step, decir]);
  const escucha = step.type === "listen";
  const muchas = step.options.some((o) => String(o).length > 34);
  return (
    <Ejercicio
      tipo={escucha ? "listen" : "choice"}
      rotulo={escucha ? ["Escucha y elige", "听音选择"] : ["Elige la respuesta", "选择正确答案"]}
      enunciado={
        escucha ? (
          <div className={`un34-gong ${suena ? "is-suena" : ""}`}>
            <span className="un34-gong__marco" aria-hidden="true" />
            <button type="button" data-sin-onda="" className="un34-gong__disco" onClick={() => decir(step.speak)} aria-label="Escuchar · 听">
              <i /><i /><i />
              <Volume2Icon size={42} />
            </button>
            <button type="button" className="un34-gong__lento" onClick={() => decir(step.speak, 0.55)}>
              <SnailIcon size={20} aria-hidden="true" /> Despacio · 慢速
            </button>
          </div>
        ) : (
          <Enunciado texto={step.prompt} zh={step.promptZh} voz={step.speak} />
        )
      }
    >
      <div className={`un34-opciones ${muchas ? "es-largas" : ""}`}>
        {step.options.map((o, i) => (
          <Pieza key={i} disabled={locked} aria-pressed={value === i} style={{ "--i": i }} estado={estadoDe(locked, value, i, step.answer)} className="un34-opcion" onClick={() => { sfx("tap"); vibrar("toque"); onChange(i); }}>
            <span className="un34-num" aria-hidden="true">{i + 1}</span>
            <span className="un34-opcion__txt">{o}</span>
          </Pieza>
        ))}
      </div>
    </Ejercicio>
  );
}

/* ---------- Verdadero o falso: dos sellos que estampan el enunciado ---------- */

export function TrueFalse({ step, value, onChange, locked }) {
  return (
    <Ejercicio
      tipo="tf"
      rotulo={["¿Verdadero o falso?", "对还是错？"]}
      enunciado={
        <Enunciado texto={step.prompt} zh={step.promptZh}>
          {/* El sitio del sello se reserva desde el principio: estampar no mueve ni tapa el enunciado */}
          <span className="un34-lacre" aria-hidden="true">
            {value !== undefined && (
              <span key={String(value)} className={`un34-estampa ${value ? "es-verdad" : "es-falso"}`} lang="zh">
                {value ? "对" : "错"}
              </span>
            )}
          </span>
        </Enunciado>
      }
    >
      <div className="un34-sellos">
        {[true, false].map((v, i) => (
          <Pieza key={String(v)} disabled={locked} aria-pressed={value === v} style={{ "--i": i }} estado={estadoDe(locked, value, v, step.answer)} className={`un34-sello ${v ? "es-verdad" : "es-falso"}`} onClick={() => { sfx("tap"); vibrar("toque"); onChange(v); }}>
            <span className="un34-sello__disco" aria-hidden="true">{v ? <TrazoBien size={52} /> : <TrazoMal size={46} />}</span>
            <b>{v ? "Verdadero" : "Falso"}</b>
            <span lang="zh">{v ? "对" : "错"}</span>
          </Pieza>
        ))}
      </div>
    </Ejercicio>
  );
}

/* ---------- Imágenes ---------- */

export function Pictures({ step, value, onChange, locked }) {
  return (
    <Ejercicio tipo="pictures" rotulo={["¿Cuál es?", "选出图片"]} enunciado={<Enunciado texto={step.prompt} zh={step.promptZh} />}>
      <div className="un34-cartas">
        {step.options.map((o, i) => (
          <Pieza key={i} disabled={locked} aria-pressed={value === i} style={{ "--i": i }} estado={estadoDe(locked, value, i, step.answer)} className="un34-carta" onClick={() => { sfx("tap"); vibrar("toque"); speak(o, 1); onChange(i); }}>
            <span className="un34-num" aria-hidden="true">{i + 1}</span>
            <span className="un34-carta__arte"><Dibujo src={step.pics[i]} style={DE_CARTA} /></span>
            <span className="un34-carta__pie">{o}</span>
          </Pieza>
        ))}
      </div>
    </Ejercicio>
  );
}

/* ---------- Ordenar la frase: fichas que vuelan (FLIP) y se arrastran ---------- */

export function Build({ step, value = [], onChange, locked, ok, pausa }) {
  const raiz = React.useRef(null);
  const antes = React.useRef(null); // posiciones antes del cambio
  const arrastre = React.useRef(null);
  const [mano, setMano] = React.useState(null); // ficha que se lleva con el dedo
  const valor = React.useRef(value);
  valor.current = value;
  const cajas = () => new Map([...raiz.current.querySelectorAll("[data-ficha]")].map((n) => [n.dataset.ficha, n.getBoundingClientRect()]));
  const cambiar = (nuevo) => {
    antes.current = cajas();
    valor.current = nuevo;
    onChange(nuevo);
  };
  // Cada ficha sale de donde estaba y llega a su sitio nuevo
  React.useLayoutEffect(() => {
    const previo = antes.current;
    antes.current = null;
    if (!previo || sinMovimiento()) return;
    for (const n of raiz.current.querySelectorAll("[data-ficha]")) {
      const a = previo.get(n.dataset.ficha);
      if (!a || n.dataset.ficha === mano?.id) continue;
      const b = n.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) < 2) continue;
      const salto = Math.abs(dy) > 60;
      n.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)`, zIndex: 5 },
          ...(salto ? [{ transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 16}px) scale(1.12) rotate(${dx > 0 ? 4 : -4}deg)`, zIndex: 5, offset: 0.55 }] : []),
          { transform: "none", zIndex: 5 },
        ],
        { duration: salto ? 320 : 220, easing: "cubic-bezier(.3,.8,.3,1)" },
      );
    }
  }, [value]);

  const poner = (i) => {
    sfx("tap");
    vibrar("toque");
    speak(step.tiles[i], 1);
    cambiar([...valor.current, i]);
  };
  const quitar = (i) => {
    sfx("tap");
    vibrar("toque");
    cambiar(valor.current.filter((x) => x !== i));
  };
  const tocar = (i) => {
    if (arrastre.current?.movida) return; // era un arrastre
    if (valor.current.includes(i)) quitar(i);
    else poner(i);
  };

  // Teclado: 1–9 pone la ficha de esa posición; Retroceso quita la última
  React.useEffect(() => {
    if (locked || pausa) return undefined; // pausa: la hoja de salida está abierta delante
    const tecla = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const n = Number(e.key) - 1;
      if (e.key === "Backspace" && valor.current.length) {
        e.preventDefault();
        quitar(valor.current.at(-1));
      } else if (n >= 0 && n < step.tiles.length && !valor.current.includes(n)) poner(n);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  const alBajar = (e, i) => {
    if (locked || (e.pointerType === "mouse" && e.button !== 0)) return;
    const r = e.currentTarget.getBoundingClientRect();
    arrastre.current = { i, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, movida: false, puntero: e.pointerId };
    const mover = (ev) => {
      const a = arrastre.current;
      if (!a || ev.pointerId !== a.puntero) return;
      if (!a.movida && Math.hypot(ev.clientX - a.x, ev.clientY - a.y) < 8) return;
      a.movida = true;
      setMano({ id: String(i), i, x: ev.clientX - a.dx, y: ev.clientY - a.dy });
      const tablero = raiz.current.querySelector(".un34-tablero").getBoundingClientRect();
      const dentro = ev.clientY > tablero.top - 24 && ev.clientY < tablero.bottom + 24;
      const resto = valor.current.filter((x) => x !== i);
      let nuevo = resto;
      if (dentro) {
        // Hueco: antes de la primera ficha que queda más abajo o, en la misma línea, a la derecha del dedo
        const nodos = resto.map((x) => raiz.current.querySelector(`.un34-tablero [data-ficha="${x}"]`)?.getBoundingClientRect());
        let k = nodos.findIndex((b) => b && (ev.clientY < b.top || (ev.clientY < b.bottom && ev.clientX < b.left + b.width / 2)));
        if (k < 0) k = resto.length;
        nuevo = [...resto.slice(0, k), i, ...resto.slice(k)];
      }
      if (nuevo.join() !== valor.current.join()) cambiar(nuevo);
    };
    const soltar = (ev) => {
      const a = arrastre.current;
      if (a && ev.pointerId !== a.puntero) return;
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      if (a?.movida) {
        vibrar("toque");
        const n = raiz.current?.querySelector(`[data-ficha="${i}"]`);
        const b = n?.getBoundingClientRect();
        setMano(null);
        if (b && !sinMovimiento()) n.animate([{ transform: `translate(${ev.clientX - a.dx - b.left}px, ${ev.clientY - a.dy - b.top}px) scale(1.08)` }, { transform: "none" }], { duration: 200, easing: "cubic-bezier(.3,.8,.3,1)" });
      }
      // El click llega justo después: se ignora si hubo arrastre
      setTimeout(() => (arrastre.current = null), 0);
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  };

  const ficha = (i, donde) => (
    <button key={i} type="button" data-sin-onda="" data-ficha={i} disabled={locked} className={`un34-tesela ${mano?.i === i ? "is-hueco" : ""}`} onPointerDown={(e) => alBajar(e, i)} onClick={() => tocar(i)} aria-label={donde === "tablero" ? `Quitar «${step.tiles[i]}»` : undefined}>
      {step.tiles[i]}
    </button>
  );
  const frase = value.map((i) => step.tiles[i]).join(" ");
  return (
    <div ref={raiz} className="un34-contenido">
      <Ejercicio
        tipo="build"
        rotulo={["Ordena la frase", "排列句子"]}
        enunciado={
          <>
            <Enunciado texto={step.prompt} mono />
            {locked ? (
              <Pieza como="div" estado={ok ? "bien" : "mal"} className={`un34-frase ${largo(frase, 34)}`} dorso={<span className="un34-frase__txt">{frase}</span>}>
                <span className="un34-frase__txt">{frase}</span>
              </Pieza>
            ) : (
              <div className={`un34-tablero ${value.length ? "" : "is-vacio"}`} role="group" aria-label="Tu frase · 你的句子">
                {value.length === 0 && <span className="un34-tablero__pista">Toca las fichas en orden · 按顺序点击</span>}
                {value.map((i) => ficha(i, "tablero"))}
              </div>
            )}
          </>
        }
      >
        <div className="un34-fichas">
          {step.tiles.map((t, i) => (
            <span key={i} className="un34-fichas__hueco" style={{ "--i": i }}>
              <span aria-hidden="true">{t}</span>
              {!value.includes(i) && ficha(i, "bandeja")}
            </span>
          ))}
        </div>
      </Ejercicio>
      {mano && (
        <span className="un34-tesela es-mano" style={{ transform: `translate(${mano.x}px, ${mano.y}px) scale(1.08) rotate(-2deg)` }} aria-hidden="true">
          {step.tiles[mano.i]}
        </span>
      )}
    </div>
  );
}

/* ---------- Escribir ---------- */

// Tapa la solución si aparece dentro de un texto de ayuda (pistas o traducción): nunca se debe dar la respuesta en pantalla
function taparSolucion(texto, answer) {
  let t = String(texto || "");
  const quita = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const letra = (c) => /[a-zñ0-9]/i.test(c || "");
  for (const a of String(answer || "").split(/\s*\/\s*/).map((x) => x.trim()).filter(Boolean)) {
    const buscado = quita(a);
    let desde = 0;
    for (;;) {
      const plano = quita(t);
      const i = plano.indexOf(buscado, desde);
      if (i < 0) break;
      // Solo palabras enteras: «en» no tapa «enero»
      if (letra(plano[i - 1]) || letra(plano[i + buscado.length])) {
        desde = i + 1;
        continue;
      }
      t = t.slice(0, i) + "_".repeat(buscado.length) + t.slice(i + buscado.length);
      desde = i + buscado.length;
    }
  }
  return t;
}

const TILDES = "áéíóúüñ¿¡";
// En táctil: ñ, ¿ y ¡ van junto al espacio, para que las tildes midan ≥ 44 px
const TILDES_TACTIL = "áéíóúü";
export function TypeIt({ step, value = "", onChange, locked, ok }) {
  const [verPista, setVerPista] = React.useState(false);
  const [tactil] = React.useState(esTactil);
  const campo = React.useRef(null);
  const cursor = React.useRef(null);
  const pista = taparSolucion(step.hint, step.answer);
  const zh = taparSolucion(step.promptZh, step.answer);
  React.useEffect(() => campo.current?.focus({ preventScroll: true }), []);
  React.useLayoutEffect(() => {
    if (cursor.current === null || !campo.current) return;
    campo.current.setSelectionRange(cursor.current, cursor.current);
    cursor.current = null;
  }, [value]);
  // Escribe donde está el cursor (borrar = quita la selección o la letra anterior)
  const teclear = (c) => {
    const n = campo.current;
    const a = n?.selectionStart ?? value.length;
    const b = n?.selectionEnd ?? value.length;
    const desde = c === null && a === b ? Math.max(0, a - 1) : a;
    cursor.current = desde + (c?.length || 0);
    onChange(value.slice(0, desde) + (c || "") + value.slice(b));
    vibrar("toque");
  };
  const tecla = (c) => (
    <button key={c} type="button" tabIndex={tactil ? undefined : -1} className={`un34-tecla ${TILDES.includes(c) ? "es-tilde" : ""}`} disabled={locked} onPointerDown={(e) => e.preventDefault()} onClick={() => teclear(c)}>
      {c}
    </button>
  );
  return (
    <Ejercicio tipo="type" rotulo={["Escribe en español", "用西语写"]} enunciado={<Enunciado texto={step.prompt} zh={zh} mono={Boolean(step.character)} />}>
      <div className="un34-escribir">
        {locked ? (
          <Pieza como="div" estado={ok ? "bien" : "mal"} className="un34-frase">
            <span className="un34-frase__txt">{value}</span>
          </Pieza>
        ) : (
          <input
            ref={campo}
            className="un34-escrito"
            value={value}
            inputMode={tactil ? "none" : "text"}
            placeholder="Escribe aquí · 在这里输入"
            aria-label="Escribe en español · 用西语写"
            lang="es"
            onChange={(e) => onChange(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
          />
        )}
        {pista && !locked && (
          verPista ? (
            <div className="un34-ayuda" role="status">
              <IconoTipo tipo="tip" size={24} />
              <span>{pista}</span>
            </div>
          ) : (
            <button type="button" className="un34-pista-btn" onClick={() => { setVerPista(true); campo.current?.focus({ preventScroll: true }); }}>
              <IconoTipo tipo="tip" size={22} /> Pista · 提示
            </button>
          )
        )}
      </div>
      <div className={`un34-teclado ${tactil ? "" : "es-tildes"} ${locked ? "is-guardado" : ""}`} role="group" aria-label="Teclado español">
        <div className="un34-teclado__tildes">{[...(tactil ? TILDES_TACTIL : TILDES)].map(tecla)}</div>
        {tactil && ["qwertyuiop", "asdfghjkl"].map((f) => <div key={f}>{[...f].map(tecla)}</div>)}
        {tactil && (
          <>
            <div>
              {[..."zxcvbnm"].map(tecla)}
              <button type="button" className="un34-tecla es-borrar" disabled={locked} onPointerDown={(e) => e.preventDefault()} onClick={() => teclear(null)} aria-label="Borrar · 删除">
                <IcoBorrar size={22} />
              </button>
            </div>
            <div className="un34-teclado__base">
              {[..."¿¡"].map(tecla)}
              <button type="button" className="un34-tecla es-espacio" disabled={locked} onPointerDown={(e) => e.preventDefault()} onClick={() => teclear(" ")}>
                espacio · 空格
              </button>
              {tecla("ñ")}
            </div>
          </>
        )}
      </div>
    </Ejercicio>
  );
}

/* ---------- Parejas: un hilo de seda une las dos piezas y las sella ---------- */

export function Match({ step, onDone }) {
  const [left] = React.useState(() => step.pairs.map((p, i) => ({ i, t: p.a })).sort(() => Math.random() - 0.5));
  const [right] = React.useState(() => step.pairs.map((p, i) => ({ i, t: p.b })).sort(() => Math.random() - 0.5));
  const [sel, setSel] = React.useState(null);
  const [done, setDone] = React.useState([]);
  const [bad, setBad] = React.useState(null);
  const [hilos, setHilos] = React.useState([]);
  const mesa = React.useRef(null);
  const reloj = React.useRef(null);
  const fin = React.useRef(onDone);
  fin.current = onDone;
  React.useEffect(() => () => clearTimeout(reloj.current), []);

  // El hilo va del canto derecho de una pieza al izquierdo de la otra (offset*: no le afecta el giro de la pieza)
  React.useLayoutEffect(() => {
    const medir = () => {
      if (!mesa.current) return;
      setHilos(
        done.map((i) => {
          const a = mesa.current.querySelector(`[data-par="a${i}"]`);
          const b = mesa.current.querySelector(`[data-par="b${i}"]`);
          return { i, x0: a.offsetLeft + a.offsetWidth - 5, y0: a.offsetTop + a.offsetHeight / 2, x1: b.offsetLeft + 5, y1: b.offsetTop + b.offsetHeight / 2 };
        }),
      );
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(mesa.current);
    return () => ro.disconnect();
  }, [done]);

  const pick = (side, item) => {
    if (done.includes(item.i)) return;
    vibrar("toque");
    if (side === "a") speak(item.t, 1);
    if (!sel || sel.side === side) return setSel({ side, ...item });
    if (sel.i === item.i) {
      sfx("ok");
      vibrar("ok");
      const next = [...done, item.i];
      setDone(next);
      setSel(null);
      if (next.length === step.pairs.length) reloj.current = setTimeout(() => fin.current(), 650);
    } else {
      sfx("bad");
      vibrar("error");
      setBad([sel.i, item.i, side]);
      setSel(null);
      setTimeout(() => setBad(null), 500);
    }
  };
  const falla = (side, i) => bad && (side === bad[2] ? bad[1] === i : bad[0] === i);
  const pieza = (side) => (x, k) => {
    const hecha = done.includes(x.i);
    return (
      <button key={x.i} type="button" data-sin-onda="" data-par={side + x.i} style={{ "--i": k }} lang={side === "b" ? "zh" : undefined} aria-pressed={sel?.side === side && sel.i === x.i} aria-disabled={hecha} onPointerDown={marcarToque} className={`un34-par es-${side} ${largo(x.t, 16)} ${hecha ? "is-sellada" : ""} ${sel?.side === side && sel.i === x.i ? "is-elegida" : ""} ${falla(side, x.i) ? "is-mal" : ""}`} onClick={() => pick(side, x)}>
        {hecha ? <TrazoBien size={18} color="#ffe39a" /> : falla(side, x.i) ? <XIcon size={18} aria-hidden="true" /> : null}
        <span>{x.t}</span>
      </button>
    );
  };
  return (
    <Ejercicio
      tipo="match"
      rotulo={["Une las parejas", "连线配对"]}
      enunciado={
        <div className="un34-nudos" role="status" aria-label={`${done.length}/${step.pairs.length}`}>
          {step.pairs.map((_, k) => (
            <i key={k} className={k < done.length ? "is-hecho" : ""} />
          ))}
          <b>
            {done.length}/{step.pairs.length}
          </b>
        </div>
      }
    >
      <div className="un34-parejas" ref={mesa}>
        <div>{left.map(pieza("a"))}</div>
        <div>{right.map(pieza("b"))}</div>
        <svg aria-hidden="true">
          {hilos.map((h) => {
            const mx = (h.x0 + h.x1) / 2;
            const my = (h.y0 + h.y1) / 2;
            const d = `M${h.x0} ${h.y0}C${mx} ${h.y0} ${mx} ${h.y1} ${h.x1} ${h.y1}`;
            return (
              <g key={h.i}>
                <path className="es-sombra" pathLength="1" d={d} />
                <path pathLength="1" d={d} />
                <path className="es-brillo" pathLength="1" d={d} />
                <circle cx={mx} cy={my} r="6" />
              </g>
            );
          })}
        </svg>
      </div>
    </Ejercicio>
  );
}
