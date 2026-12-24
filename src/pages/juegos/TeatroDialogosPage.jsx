// Teatro de diálogos · 对话剧场 (v34): los diálogos de la unidad en un escenario de ópera. Cartelera con el telón cerrado
// (diálogo + modo) y función con el telón abierto: ordenar el guion, elegir la réplica y doblar a un personaje.
import * as React from "react";
import { ArrowUpIcon, ArrowDownIcon, ArrowRightIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, MicIcon, Volume2Icon, PlayIcon, RotateCcwIcon, GripVerticalIcon, ListIcon, SkipForwardIcon, StarIcon, MessageCircleIcon, XIcon } from "lucide-react";
import { useSound } from "../../lib/sound.jsx";
import { speak, stopSpeak } from "../../components/lesson/fx.js";
import { esMujer } from "../../lib/lessons.js";
import { addXp } from "../../lib/gamification.js";
import { MarcoPartida, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { PantallaFinal, BotonFx } from "../../components/juegos/JuegoFx.jsx";
import { Actor, Cabeza, Decorado, TintesTeatro } from "../../components/juegos/EscenaTeatro.jsx";
import { useContenidoJA, SelectorUnidadJA, chispasOro, barajar, reducido } from "./ja-comun.jsx";
import "../../styles/v34-juegos-palabras-letras.css";
import "../../styles/v34-juegos-palabras-teatro.css";

const MODOS = [
  { id: "ordenar", es: "Ordenar", zh: "排列台词", desc: "Pon las frases en su orden.", descZh: "把台词排成正确顺序。" },
  { id: "replica", es: "Responder", zh: "选择回答", desc: "Elige qué dice después cada personaje.", descZh: "选出角色的下一句台词。" },
  { id: "doblaje", es: "Doblar", zh: "角色配音", desc: "Haz de un personaje y habla en voz alta.", descZh: "扮演一个角色，大声说出台词。" },
];
const COLORES_H = ["#b3122f", "#1d4a86", "#7a2a86", "#8a5a12"];
const COLORES_M = ["#1f7a5c", "#b0386f", "#c26a12", "#2a5aa0"];
const Reconocimiento = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const normalizar = (t) =>
  String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zñ0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
function parecido(objetivo, oido) {
  const meta = normalizar(objetivo);
  const oidas = new Set(normalizar(oido));
  if (!meta.length) return { ratio: 0, marcas: [] };
  const marcas = meta.map((p) => oidas.has(p));
  return { ratio: marcas.filter(Boolean).length / meta.length, marcas };
}
const duracion = (texto) => 900 + String(texto).length * 62;
const vozDe = (personaje) => (esMujer(personaje) ? "f" : "m");

function reparto(dialogo) {
  const nombres = dialogo.personajes?.length ? dialogo.personajes : [...new Set(dialogo.lineas.map((l) => l.personaje))];
  let h = 0;
  let m = 0;
  return nombres.map((nombre, i) => {
    const mujer = esMujer(nombre);
    const tipo = mujer ? m++ : h++;
    return { nombre, mujer, tipo, color: (mujer ? COLORES_M : COLORES_H)[tipo % 4], lado: i % 2 === 0 ? "izq" : "der" };
  });
}

/** Dibujo de cada modo: se entiende sin leer */
function DibujoModo({ id }) {
  if (id === "ordenar")
    return (
      <svg viewBox="0 0 96 60" aria-hidden="true">
        {[[2, "3", 8], [21, "1", 0], [40, "2", 5]].map(([y, n, x], i) => (
          <g key={n} className="jp34-dib__tira" style={{ "--i": i }}><rect x={12 + x} y={y} width="62" height="16" rx="3" fill="#fff8e8" stroke="#b98a36" /><rect x={12 + x} y={y} width="15" height="16" rx="3" fill="#c8102e" /><text x={19.5 + x} y={y + 12} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">{n}</text><path d={`M${33 + x} ${y + 8} h34`} stroke="#8a6a3f" strokeWidth="3" strokeLinecap="round" /></g>
        ))}
        <path d="M88 48 V14 m-5 6 5 -6 5 6" fill="none" stroke="#c8102e" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (id === "replica")
    return (
      <svg viewBox="0 0 96 60" aria-hidden="true">
        <path d="M6 4 h46 a6 6 0 0 1 6 6 v10 a6 6 0 0 1 -6 6 H20 l-9 8 v-8 H6 a4 4 0 0 1 -4 -4 V8 a4 4 0 0 1 4 -4Z" fill="#fff8e8" stroke="#b98a36" /><path d="M11 12 h38 M11 19 h26" stroke="#8a6a3f" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 32 h44 a6 6 0 0 1 6 6 v10 a5 5 0 0 1 -5 5 v7 l-9 -7 H44 a6 6 0 0 1 -6 -6 V38 a6 6 0 0 1 6 -6Z" fill="#c8102e" stroke="#7d0a1c" /><text x="66" y="50" textAnchor="middle" fontSize="19" fontWeight="800" fill="#ffe9b0">?</text>
      </svg>
    );
  return (
    <svg viewBox="0 0 96 60" aria-hidden="true">
      <rect x="37" y="2" width="22" height="35" rx="11" fill="#c8102e" stroke="#7d0a1c" /><path d="M41 13 h14 M41 20 h14 M41 27 h14" stroke="#ffb3a8" strokeWidth="2" /><path d="M31 25 a17 17 0 0 0 34 0 M48 43 v11 M38 56 h20" fill="none" stroke="#8a5e10" strokeWidth="4" strokeLinecap="round" />
      {[22, 13, 74, 83].map((x, i) => <path key={x} className="jp34-dib__onda" style={{ "--i": i % 2 }} d={i % 2 ? `M${x} 14 v26` : `M${x} 20 v14`} stroke="#c8102e" strokeWidth="4" strokeLinecap="round" />)}
    </svg>
  );
}

function Bocadillo({ linea, actor, nuevo, onOir }) {
  return (
    <div className={`jp34-globo${nuevo ? " is-nuevo" : ""}`} data-lado={actor?.lado || "izq"} style={{ "--c": actor?.color }}>
      <Cabeza actor={actor} />
      <button type="button" className="jp34-globo__papel" onClick={onOir} aria-label={`${linea.personaje}: ${linea.texto}. Escuchar · 听`}>
        <span className="jp34-globo__quien">{linea.personaje}</span>
        <b lang="es">{linea.texto}</b>
        {linea.traduccion && <i lang="zh">{linea.traduccion}</i>}
        <Volume2Icon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

const PETALOS = Array.from({ length: 22 }, (_, i) => ({ x: (i * 41) % 100, d: (i % 7) * 0.16, t: 1.7 + (i % 5) * 0.22, g: (i * 67) % 360 }));

/** Escenario entero: decorado, tablas, luces, actores y telón. `vista`: cartelera | lineas | reparto | funcion | saludo */
function Escenario({ abierto, vista, actores, hablando, children }) {
  const actor = hablando ? actores.find((a) => a.nombre === hablando) : null;
  const i = actor ? actores.indexOf(actor) : -1;
  return (
    <div className="jp34-teatro" data-telon={abierto ? "abierto" : "cerrado"} data-vista={vista} data-n={actores.length} data-foco={actor ? actor.lado : undefined}>
      <TintesTeatro />
      <div className="jp34-teatro__fondo" aria-hidden="true">
        <Decorado />
        <span className="jp34-tablas" />
        <span className="jp34-foco" style={{ "--x": i < 0 ? 50 : ((i + 0.5) * 100) / actores.length, "--k": i < 0 ? 0 : i - (actores.length - 1) / 2 }} />
      </div>
      {vista !== "cartelera" && vista !== "reparto" && (
        <div className="jp34-elenco" role="group" aria-label="Reparto · 角色">
          {actores.map((a) => (
            <div key={a.nombre} className={`jp34-elenco__uno${hablando === a.nombre ? " is-habla" : ""}`} data-lado={a.lado}>
              <Actor actor={a} habla={hablando === a.nombre} />
              <span className="jp34-placa">{a.nombre}</span>
            </div>
          ))}
        </div>
      )}
      {children}
      {vista === "saludo" && !reducido() && (
        <div className="jp34-petalos" aria-hidden="true">
          {PETALOS.map((p, k) => <i key={k} style={{ left: `${p.x}%`, "--d": `${p.d}s`, "--t": `${p.t}s`, "--g": `${p.g}deg` }} />)}
        </div>
      )}
      <span className="jp34-telon jp34-telon--izq" aria-hidden="true" />
      <span className="jp34-telon jp34-telon--der" aria-hidden="true" />
      <span className="jp34-bambalina" aria-hidden="true" />
      <span className="jp34-candilejas" aria-hidden="true" />
    </div>
  );
}

export default function TeatroDialogosPage() {
  const { contenido, elegir, quitar } = useContenidoJA();
  if (!contenido)
    return (
      <SelectorUnidadJA
        titulo="Teatro de diálogos"
        tituloZh="对话剧场"
        sello="剧"
        descripcion="Ordena el guion, elige la réplica o pon tu voz a un personaje. · 排列台词、选择回答，或为角色配音。"
        onElegir={elegir}
      />
    );
  return <Teatro key={contenido.numero} contenido={contenido} onCambiar={quitar} />;
}

function Teatro({ contenido, onCambiar }) {
  const sonido = useSound();
  // Todos los diálogos de la unidad completa
  const dialogos = React.useMemo(() => (contenido?.dialogos || []).filter((d) => d?.lineas?.length >= 2), [contenido]);
  const todasLasLineas = React.useMemo(() => (contenido?.dialogos || []).flatMap((d, i) => (d.lineas || []).map((l) => ({ ...l, dialogo: i }))), [contenido]);

  const [indiceDialogo, setIndiceDialogo] = React.useState(0);
  const [modo, setModo] = React.useState("ordenar");
  const [fase, setFase] = React.useState("menu"); // menu | juego | saludo | cierre | final
  const [vista, setVista] = React.useState("lineas"); // dentro del juego: lineas | reparto | funcion
  const [partida, setPartida] = React.useState(0);
  const [final, setFinal] = React.useState(null);
  const [hablando, setHablando] = React.useState(null);
  const [datos, setDatos] = React.useState({ paso: 0, total: 1, aciertos: 0 });
  const temporizadores = React.useRef([]);
  const terminado = React.useRef(false);
  const dialogo = dialogos[indiceDialogo];
  const actores = React.useMemo(() => (dialogo ? reparto(dialogo) : []), [dialogo]);
  const actorDe = React.useCallback((nombre) => actores.find((a) => a.nombre === nombre) || actores[0], [actores]);
  const siguienteUnidad = useSiguienteUnidad(() => {});

  const esperar = React.useCallback(
    (ms) =>
      new Promise((ok) => {
        temporizadores.current.push(setTimeout(ok, ms));
      }),
    [],
  );
  const limpiar = React.useCallback(() => {
    temporizadores.current.forEach(clearTimeout);
    temporizadores.current = [];
    stopSpeak();
    setHablando(null);
  }, []);
  React.useEffect(() => limpiar, [limpiar]);

  const decir = React.useCallback((linea) => {
    setHablando(linea.personaje);
    speak(linea.texto, 0.9, vozDe(linea.personaje));
    const t = setTimeout(() => setHablando((h) => (h === linea.personaje ? null : h)), duracion(linea.texto));
    temporizadores.current.push(t);
  }, []);

  const empezar = (indice = indiceDialogo) => {
    limpiar();
    sonido.playClick?.();
    terminado.current = false;
    setIndiceDialogo(indice);
    setFinal(null);
    setDatos({ paso: 0, total: 1, aciertos: 0 });
    setVista(modo === "doblaje" ? "reparto" : "lineas");
    setPartida((p) => p + 1);
    setFase("juego");
  };
  const aCartelera = () => {
    limpiar();
    sonido.playClick?.();
    setFinal(null);
    setFase("menu");
  };

  // Fin de la función: los actores saludan bajo una lluvia de pétalos, baja el telón y sale la nota
  const terminar = React.useCallback(
    (puntos, total, repaso) => {
      if (terminado.current) return;
      terminado.current = true;
      temporizadores.current.forEach(clearTimeout); // nadie más habla: la última frase acaba y se saluda
      temporizadores.current = [];
      const pct = total ? puntos / total : 0;
      const estrellas = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
      const xp = 4 + estrellas * 4;
      addXp(xp);
      setFinal({ puntos: Math.round(puntos * 10) / 10, total, estrellas, xp, repaso });
      const q = reducido() ? 0.15 : 1;
      temporizadores.current.push(
        setTimeout(() => {
          setHablando(null);
          setFase("saludo");
          if (estrellas >= 2) sonido.playWin?.();
          else sonido.playCorrect?.();
        }, 700 * q),
        setTimeout(() => setFase("cierre"), 3300 * q),
        setTimeout(() => setFase("final"), 4300 * q),
      );
    },
    [sonido],
  );

  const marco = { juego: "teatro", titulo: "Teatro de diálogos", tituloZh: "对话剧场", onUnidad: () => {}, soloUnidad: true };

  if (!dialogo)
    return (
      <MarcoPartida {...marco}>
        <div className="jp34-teatro__vacio">
          <img src="./mono/serio.webp" alt="" aria-hidden="true" />
          <p>Esta unidad no tiene diálogos. <span>这个单元没有对话。</span></p>
          <button type="button" className="jp34-accion" onClick={onCambiar}><span>Elegir otra unidad · 选择其他单元</span></button>
        </div>
      </MarcoPartida>
    );

  const enJuego = fase === "juego";
  const comun = { dialogo, actorDe, decir, sonido, esperar, terminar, informar: setDatos, setVista };
  const haySiguiente = indiceDialogo < dialogos.length - 1;

  return (
    <MarcoPartida
      {...marco}
      progreso={enJuego ? datos.paso / datos.total : fase === "menu" ? null : 1}
      marcador={
        enJuego
          ? [
              { icono: <MessageCircleIcon size={17} />, valor: `${datos.paso}/${datos.total}`, es: "Frases", zh: "台词" },
              { icono: <StarIcon size={17} />, valor: datos.aciertos, es: "Aciertos", zh: "答对", tono: "jade" },
            ]
          : []
      }
      acciones={fase === "menu" ? [] : [{ icono: <ListIcon size={20} />, es: "Volver a la cartelera", zh: "返回节目单", onClick: aCartelera }]}
    >
      <Escenario abierto={enJuego || fase === "saludo"} vista={fase === "menu" ? "cartelera" : enJuego ? vista : "saludo"} actores={actores} hablando={hablando}>
        {fase === "menu" && <Cartelera dialogos={dialogos} indice={indiceDialogo} onIndice={(i) => (sonido.playClick?.(), setIndiceDialogo(i))} modo={modo} onModo={(m) => (sonido.playClick?.(), setModo(m))} onEmpezar={() => empezar()} />}
        {enJuego && modo === "ordenar" && <ModoOrdenar key={partida} {...comun} />}
        {enJuego && modo === "replica" && <ModoReplica key={partida} {...comun} todas={todasLasLineas} />}
        {enJuego && modo === "doblaje" && <ModoDoblaje key={partida} {...comun} actores={actores} />}
      </Escenario>

      {fase === "final" && final && (
        <PantallaFinal
          estrellas={final.estrellas}
          sello="剧"
          titulo={final.estrellas >= 3 ? "¡Ovación!" : final.estrellas >= 2 ? "¡Bravo!" : "¡Buen ensayo!"}
          tituloZh={final.estrellas >= 3 ? "满堂喝彩！" : final.estrellas >= 2 ? "太棒了！" : "不错的排练！"}
          datos={[
            { etiqueta: "Puntos · 得分", valor: `${final.puntos}/${final.total}` },
            { etiqueta: "XP · 经验", valor: final.xp },
          ]}
          repaso={final.repaso}
          repasoTitulo="Frases de la obra · 本场台词"
        >
          <BotonFx tono="oro" onClick={haySiguiente ? () => empezar(indiceDialogo + 1) : siguienteUnidad ? siguienteUnidad.jugar : () => empezar()}>
            {haySiguiente ? <>Siguiente diálogo · 下一段</> : siguienteUnidad ? <>Unidad {siguienteUnidad.numero} · 下一单元</> : <>Otra vez · 再来一次</>} <ArrowRightIcon size={20} aria-hidden="true" />
          </BotonFx>
          <BotonFx tono="laca" onClick={() => empezar()}><RotateCcwIcon size={18} aria-hidden="true" /> Repetir · 再来一次</BotonFx>
          <BotonFx tono="claro" onClick={aCartelera}><ListIcon size={18} aria-hidden="true" /> Cartelera · 节目单</BotonFx>
        </PantallaFinal>
      )}
    </MarcoPartida>
  );
}

// ---------- Cartelera: telón cerrado, un cartel por diálogo y los tres modos ----------
function Cartelera({ dialogos, indice, onIndice, modo, onModo, onEmpezar }) {
  const filaRef = React.useRef(null);
  const activo = MODOS.find((m) => m.id === modo);
  React.useEffect(() => {
    const fila = filaRef.current, el = fila?.children[indice];
    if (el) fila.scrollTo({ left: el.offsetLeft - (fila.clientWidth - el.clientWidth) / 2, behavior: reducido() ? "auto" : "smooth" });
  }, [indice]);
  // Al deslizar los carteles con el dedo, se elige el que queda en el centro
  const quieto = React.useRef(0);
  const alDeslizar = () => {
    clearTimeout(quieto.current);
    quieto.current = setTimeout(() => {
      const fila = filaRef.current;
      if (!fila || fila.scrollWidth <= fila.clientWidth + 4) return;
      const centro = fila.scrollLeft + fila.clientWidth / 2;
      const i = [...fila.children].reduce((m, el, k, t) => (Math.abs(el.offsetLeft + el.clientWidth / 2 - centro) < Math.abs(t[m].offsetLeft + t[m].clientWidth / 2 - centro) ? k : m), 0);
      if (i !== indice) onIndice(i);
    }, 140);
  };
  React.useEffect(() => () => clearTimeout(quieto.current), []);
  return (
    <div className="jp34-cartelera">
      <div className="jp34-cartelera__fila">
        <button type="button" className="jp34-cartelera__paso" onClick={() => onIndice(indice - 1)} disabled={indice === 0} aria-label="Diálogo anterior · 上一段"><ChevronLeftIcon size={26} aria-hidden="true" /></button>
        <div className="jp34-carteles" ref={filaRef} onScroll={alDeslizar} role="group" aria-label="Elige el diálogo · 选择对话">
          {dialogos.map((d, i) => (
            <button key={i} type="button" className="jp34-cartel" onClick={() => onIndice(i)} aria-pressed={i === indice}>
              <span className="jp34-cartel__escena" aria-hidden="true">
                <Decorado />
                {reparto(d).slice(0, 3).map((a) => <Actor key={a.nombre} actor={a} />)}
              </span>
              <span className="jp34-cartel__texto">
                <b lang="es">{d.titulo}</b>
                <i lang="zh">{d.tituloChino}</i>
                <small>{i + 1}/{dialogos.length} · {d.lineas.length} frases · {d.lineas.length} 句</small>
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="jp34-cartelera__paso" onClick={() => onIndice(indice + 1)} disabled={indice === dialogos.length - 1} aria-label="Diálogo siguiente · 下一段"><ChevronRightIcon size={26} aria-hidden="true" /></button>
      </div>
      <div className="jp34-entradas" role="group" aria-label="Elige el modo · 选择模式">
        {MODOS.map((m) => (
          <button key={m.id} type="button" className="jp34-entrada" onClick={() => onModo(m.id)} aria-pressed={modo === m.id}>
            <DibujoModo id={m.id} />
            <b>{m.es}</b>
            <i lang="zh">{m.zh}</i>
          </button>
        ))}
      </div>
      <p className="jp34-lema jp34-cartelera__lema" aria-live="polite">{activo.desc} <span lang="zh">{activo.descZh}</span></p>
      <button type="button" className="jp34-accion jp34-cartelera__abrir" onClick={onEmpezar}><PlayIcon size={22} fill="currentColor" aria-hidden="true" /><span>¡Arriba el telón! · 开幕</span></button>
    </div>
  );
}

// ---------- (a) Ordenar el guion ----------
function ModoOrdenar({ dialogo, actorDe, decir, sonido, esperar, terminar, informar, setVista }) {
  const lineas = dialogo.lineas;
  const [orden, setOrden] = React.useState(() => {
    const indices = lineas.map((_, i) => i);
    let mezcla = barajar(indices);
    for (let k = 0; k < 5 && mezcla.every((v, i) => lineas[v].texto === lineas[i].texto); k++) mezcla = barajar(indices);
    return mezcla;
  });
  const [estados, setEstados] = React.useState(null);
  const [primeros, setPrimeros] = React.useState(null); // aciertos del primer intento, por línea
  const [elegida, setElegida] = React.useState(null); // línea con las flechas a la vista
  const [arrastre, setArrastre] = React.useState(null); // {pos, dy}
  const [actuando, setActuando] = React.useState(-1);
  const listaRef = React.useRef(null);
  const resuelto = !!estados && estados.every((e) => e === "ok");
  const bien = estados?.filter((e) => e === "ok").length || 0;

  React.useEffect(() => informar({ paso: bien, total: lineas.length, aciertos: bien }), [bien, lineas.length, informar]);

  // Las tiras se deslizan hasta su sitio nuevo (FLIP)
  const cimas = React.useRef(new Map());
  React.useLayoutEffect(() => {
    for (const el of listaRef.current?.children || []) {
      const id = el.dataset.v, y = el.offsetTop, antes = cimas.current.get(id);
      cimas.current.set(id, y);
      if (antes !== undefined && antes !== y && !reducido() && arrastre?.pos !== Number(el.dataset.pos)) el.animate([{ transform: `translateY(${antes - y}px)` }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orden, elegida]);

  const mover = (desde, hasta) => {
    if (hasta < 0 || hasta >= orden.length) return;
    setOrden((o) => {
      const n = [...o];
      const [x] = n.splice(desde, 1);
      n.splice(hasta, 0, x);
      return n;
    });
    setEstados(null);
    sonido.playClick?.();
  };

  // Arrastre: con ratón desde toda la tira; en táctil, desde el asa numerada (para no bloquear el desplazamiento)
  const movido = React.useRef(false);
  const pulsar = (e, pos) => {
    if (resuelto || e.button > 0 || e.target.closest(".jp34-tira__flechas")) return;
    if (e.pointerType === "touch" && !e.target.closest(".jp34-tira__asa")) return;
    const alturas = [...listaRef.current.children].map((t) => t.getBoundingClientRect().height + 8);
    const estado = { pos, inicio: e.clientY, origen: e.clientY, alturas };
    movido.current = false;
    if (e.pointerType === "touch") e.preventDefault();
    const alMover = (ev) => {
      if (!movido.current && Math.abs(ev.clientY - estado.origen) < 5) return;
      movido.current = true;
      let dy = ev.clientY - estado.inicio;
      // Cruza la mitad de la vecina: intercambio
      const cruza = dy > estado.alturas[estado.pos + 1] / 2 ? 1 : dy < -estado.alturas[estado.pos - 1] / 2 ? -1 : 0;
      if (cruza) {
        const otra = estado.pos + cruza;
        estado.inicio += cruza * estado.alturas[otra];
        mover(estado.pos, otra);
        [estado.alturas[estado.pos], estado.alturas[otra]] = [estado.alturas[otra], estado.alturas[estado.pos]];
        estado.pos = otra;
        dy = ev.clientY - estado.inicio;
      }
      setArrastre({ pos: estado.pos, dy });
    };
    const soltar = () => {
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      setArrastre(null);
      setTimeout(() => (movido.current = false), 0);
    };
    window.addEventListener("pointermove", alMover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  };
  const teclas = (e, pos) => {
    const d = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!d || resuelto) return;
    e.preventDefault();
    const boton = e.currentTarget;
    mover(pos, pos + d);
    requestAnimationFrame(() => boton.focus());
  };

  const comprobar = () => {
    const nuevos = orden.map((v, i) => (lineas[v].texto === lineas[i].texto ? "ok" : "bad"));
    setEstados(nuevos);
    setElegida(null);
    if (primeros === null) setPrimeros(Object.fromEntries(orden.map((v, i) => [v, nuevos[i] === "ok"])));
    if (nuevos.every((e) => e === "ok")) {
      listaRef.current?.scrollTo({ top: 0 });
      sonido.playCorrect?.();
      const r = listaRef.current?.getBoundingClientRect();
      if (r) chispasOro(r.left + r.width / 2, r.top + r.height / 2, 40);
    } else sonido.playWrong?.();
  };
  const cerrar = () => terminar(Object.values(primeros || {}).filter(Boolean).length, lineas.length, lineas.map((l, i) => ({ es: l.texto, zh: l.traduccion, ok: !!primeros?.[orden[i]], conFallos: !primeros?.[orden[i]] })));

  const representar = async () => {
    setVista("funcion");
    setActuando(0);
    await esperar(700);
    for (let i = 0; i < lineas.length; i++) {
      setActuando(i);
      decir(lineas[i]);
      await esperar(duracion(lineas[i].texto) + 250);
    }
    cerrar();
  };

  if (actuando >= 0) {
    const l = lineas[actuando];
    return (
      <div className="jp34-funcion">
        <div className="jp34-subtitulo" key={actuando} data-lado={actorDe(l.personaje).lado} aria-live="polite">
          <small>{l.personaje}</small>
          <b lang="es">{l.texto}</b>
          <i lang="zh">{l.traduccion}</i>
        </div>
        <button type="button" className="jp34-accion jp34-accion--linea" onClick={() => (stopSpeak(), cerrar())}><SkipForwardIcon size={20} aria-hidden="true" /><span>Ir al final · 跳到结尾</span></button>
      </div>
    );
  }
  return (
    <div className="jp34-guion" data-estado={resuelto ? "bien" : undefined}>
      <p className="jp34-lema" aria-live="polite">
        {resuelto ? <><b>¡Guion perfecto!</b> Ahora, la función. · 顺序正确，开演！</> : estados ? <><b>{bien} de {lineas.length} en su sitio.</b> Mueve las rojas. · 请移动红色的台词</> : <>Toca una frase para oírla y moverla · 点台词收听并移动</>}
      </p>
      <ol className="jp34-tiras" ref={listaRef}>
        {orden.map((v, pos) => {
          const linea = lineas[v];
          const actor = actorDe(linea.personaje);
          const arrastrada = arrastre?.pos === pos;
          return (
            <li key={v} data-v={v} data-pos={pos} className={`jp34-tira${arrastrada ? " is-arrastrada" : ""}${elegida === v && !resuelto ? " is-elegida" : ""}`} data-estado={estados?.[pos]} style={{ "--c": actor.color, "--i": pos, transform: arrastrada ? `translateY(${arrastre.dy}px) rotate(-0.6deg)` : undefined }} onPointerDown={(e) => pulsar(e, pos)}>
              <span className="jp34-tira__asa" title="Arrastra · 拖动" aria-hidden="true">{estados?.[pos] === "ok" ? <CheckIcon size={18} strokeWidth={3.4} /> : estados?.[pos] === "bad" ? <XIcon size={18} strokeWidth={3.4} /> : <GripVerticalIcon size={16} />}<b>{pos + 1}</b></span>
              <button type="button" className="jp34-tira__texto" aria-label={`${pos + 1}. ${linea.personaje}: ${linea.texto}. Flechas arriba y abajo para mover · 用上下键移动`} onKeyDown={(e) => teclas(e, pos)} onClick={() => { if (!movido.current) { decir(linea); setElegida(v); } }}>
                <Cabeza actor={actor} />
                <span><small>{linea.personaje}</small><b lang="es">{linea.texto}</b>{resuelto && <i lang="zh">{linea.traduccion}</i>}</span>
              </button>
              {elegida === v && !resuelto && (
                <span className="jp34-tira__flechas">
                  <button type="button" onClick={() => mover(pos, pos - 1)} disabled={pos === 0} aria-label="Subir · 上移"><ArrowUpIcon size={22} strokeWidth={3} aria-hidden="true" /></button>
                  <button type="button" onClick={() => mover(pos, pos + 1)} disabled={pos === orden.length - 1} aria-label="Bajar · 下移"><ArrowDownIcon size={22} strokeWidth={3} aria-hidden="true" /></button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {resuelto ? (
        <button type="button" className="jp34-accion" onClick={representar}><PlayIcon size={22} fill="currentColor" aria-hidden="true" /><span>¡A escena! · 开演</span></button>
      ) : (
        <button type="button" className="jp34-accion" onClick={comprobar}><CheckIcon size={22} strokeWidth={3} aria-hidden="true" /><span>Comprobar · 检查</span></button>
      )}
    </div>
  );
}

/** Lleva la conversación siempre a la última réplica */
function useAlFinal(...cambios) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducido() ? "auto" : "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, cambios);
  return ref;
}

// ---------- (b) Elegir la réplica ----------
function ModoReplica({ dialogo, todas, actorDe, decir, sonido, esperar, terminar, informar }) {
  const lineas = dialogo.lineas;
  const [turno, setTurno] = React.useState(-1); // última línea dicha
  const [opciones, setOpciones] = React.useState([]);
  const [falladas, setFalladas] = React.useState([]);
  const [resultados, setResultados] = React.useState({}); // línea → acertada a la primera
  const [bloqueado, setBloqueado] = React.useState(true);
  const charlaRef = useAlFinal(turno, opciones);
  const puntos = Object.values(resultados).filter(Boolean).length;
  React.useEffect(() => informar({ paso: Math.max(0, turno), total: lineas.length - 1, aciertos: puntos }), [turno, puntos, lineas.length, informar]);

  const generar = React.useCallback(
    (i) => {
      const correcta = lineas[i].texto;
      const usadas = new Set([correcta, ...lineas.slice(0, i).map((l) => l.texto)]);
      const otras = barajar(todas.filter((l) => !usadas.has(l.texto) && !lineas.some((x) => x.texto === l.texto)));
      const mismas = barajar(lineas.filter((l, k) => k > i && !usadas.has(l.texto)));
      const distractores = [];
      if (mismas[0]) distractores.push(mismas[0].texto);
      for (const l of otras) if (distractores.length < 2 && !distractores.includes(l.texto)) distractores.push(l.texto);
      for (const l of mismas.slice(1)) if (distractores.length < 2) distractores.push(l.texto);
      return barajar([correcta, ...distractores.slice(0, 2)]);
    },
    [lineas, todas],
  );

  React.useEffect(() => {
    let vivo = true;
    (async () => {
      await esperar(reducido() ? 100 : 1100); // el telón se abre antes de la primera réplica
      if (!vivo) return;
      setTurno(0);
      decir(lineas[0]);
      await esperar(duracion(lineas[0].texto) * 0.6);
      if (!vivo) return;
      setOpciones(generar(1));
      setBloqueado(false);
    })();
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const elegir = async (texto, e) => {
    if (bloqueado || falladas.includes(texto)) return;
    const siguiente = turno + 1;
    if (texto === lineas[siguiente].texto) {
      setBloqueado(true);
      const total = { ...resultados, [siguiente]: falladas.length === 0 };
      setResultados(total);
      sonido.playCorrect?.();
      const r = e?.currentTarget?.getBoundingClientRect?.();
      if (r) chispasOro(r.left + r.width / 2, r.top + r.height / 2, 24);
      setOpciones([]);
      setFalladas([]);
      setTurno(siguiente);
      decir(lineas[siguiente]);
      await esperar(Math.min(2600, duracion(lineas[siguiente].texto) * 0.7));
      if (siguiente >= lineas.length - 1) terminar(Object.values(total).filter(Boolean).length, lineas.length - 1, lineas.slice(1).map((l, i) => ({ es: l.texto, zh: l.traduccion, ok: total[i + 1], conFallos: !total[i + 1] })));
      else {
        setOpciones(generar(siguiente + 1));
        setBloqueado(false);
      }
    } else {
      setFalladas((f) => [...f, texto]);
      sonido.playWrong?.();
    }
  };

  const proximo = lineas[turno + 1];
  const actor = proximo && actorDe(proximo.personaje);
  return (
    <div className="jp34-charla">
      <div className="jp34-charla__voces" ref={charlaRef} aria-live="polite">
        {lineas.slice(0, turno + 1).map((l, i) => (
          <Bocadillo key={i} linea={l} actor={actorDe(l.personaje)} nuevo={i === turno} onOir={() => decir(l)} />
        ))}
      </div>
      {proximo && opciones.length > 0 && (
        <div className="jp34-opciones" style={{ "--c": actor.color }}>
          <p className="jp34-opciones__quien"><Cabeza actor={actor} /><span>{falladas.length ? <>Esa no encaja, prueba otra · 不合适，再试试</> : <>¿Qué dice <b>{proximo.personaje}</b>? · 接下来说什么？</>}</span></p>
          {opciones.map((t, i) => {
            const mal = falladas.includes(t);
            return (
              <div key={t} className="jp34-opcion" data-mal={mal || undefined} style={{ "--i": i }}>
                <button type="button" className="jp34-opcion__texto" onClick={(e) => elegir(t, e)} disabled={mal || bloqueado}><span lang="es">{t}</span></button>
                <button type="button" className="jp34-opcion__oir" onClick={() => speak(t, 0.9, vozDe(proximo.personaje))} aria-label={`Escuchar · 听: ${t}`}>{mal ? <XIcon size={22} strokeWidth={3} aria-hidden="true" /> : <Volume2Icon size={20} aria-hidden="true" />}</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------- (c) Doblaje ----------
function ModoDoblaje({ dialogo, actores, actorDe, decir, sonido, esperar, terminar, informar, setVista }) {
  const lineas = dialogo.lineas;
  const [papel, setPapel] = React.useState(null);
  const [turno, setTurno] = React.useState(-1);
  const [esperando, setEsperando] = React.useState(false);
  const [escuchando, setEscuchando] = React.useState(false);
  const [oido, setOido] = React.useState(null); // {texto, ratio, marcas}
  const [fallos, setFallos] = React.useState(0);
  const notas = React.useRef({}); // línea → crédito
  const recRef = React.useRef(null);
  const vivo = React.useRef(true);
  const charlaRef = useAlFinal(turno, esperando, oido);
  const mias = lineas.filter((l) => l.personaje === papel).length;
  React.useEffect(() => {
    const n = Object.values(notas.current);
    informar({ paso: n.length, total: mias || lineas.length, aciertos: n.filter((x) => x >= 0.6).length });
  }, [turno, esperando, mias, informar]);
  React.useEffect(() => {
    vivo.current = true;
    return () => {
      vivo.current = false;
      try {
        recRef.current?.abort?.();
      } catch {}
    };
  }, []);

  const avanzar = React.useCallback(
    async (desde) => {
      for (let i = desde; i < lineas.length; i++) {
        if (!vivo.current) return;
        setTurno(i);
        setOido(null);
        setFallos(0);
        if (lineas[i].personaje === papel) {
          setEsperando(true);
          return;
        }
        await esperar(350);
        decir(lineas[i]);
        await esperar(duracion(lineas[i].texto));
      }
      if (vivo.current) {
        const n = notas.current;
        terminar(Object.values(n).reduce((s, x) => s + x, 0), Math.max(1, Object.keys(n).length), lineas.flatMap((l, i) => (i in n ? [{ es: l.texto, zh: l.traduccion, ok: n[i] >= 0.6 }] : [])));
      }
    },
    [lineas, papel, decir, esperar, terminar],
  );

  React.useEffect(() => {
    if (papel) avanzar(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [papel]);

  const cumplido = (credito, x, y) => {
    notas.current[turno] = credito;
    setEsperando(false);
    if (credito >= 0.6) {
      sonido.playCorrect?.();
      if (x) chispasOro(x, y, 26);
    }
    esperar(600).then(() => avanzar(turno + 1));
  };

  const hablar = (e) => {
    if (!Reconocimiento || escuchando) return;
    const r = e.currentTarget.getBoundingClientRect();
    const rec = new Reconocimiento();
    recRef.current = rec;
    rec.lang = "es-ES";
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    let recibido = false;
    rec.onresult = (ev) => {
      recibido = true;
      const alternativas = [...ev.results[0]].map((a) => a.transcript);
      const mejor = alternativas.map((t) => ({ texto: t, ...parecido(lineas[turno].texto, t) })).sort((a, b) => b.ratio - a.ratio)[0];
      setOido(mejor);
      if (mejor.ratio >= 0.6) cumplido(Math.min(1, mejor.ratio + 0.15), r.left + r.width / 2, r.top);
      else {
        setFallos((f) => f + 1);
        sonido.playWrong?.();
      }
    };
    // Sin permiso de micrófono o sin servicio: se ofrece «Ya lo he dicho»
    rec.onerror = (ev) => {
      setEscuchando(false);
      if (/not-allowed|service-not-allowed|audio-capture|network/.test(ev?.error || "")) setFallos(2);
    };
    const tope = setTimeout(() => {
      try {
        rec.abort();
      } catch {}
      setEscuchando(false);
      if (!recibido) setOido((o) => o || { texto: "", ratio: 0, marcas: [], nada: true });
    }, 9000);
    rec.onend = () => {
      clearTimeout(tope);
      setEscuchando(false);
      if (!recibido) setOido((o) => o || { texto: "", ratio: 0, marcas: [], nada: true });
    };
    try {
      stopSpeak();
      rec.start();
      setEscuchando(true);
      setOido(null);
    } catch {
      setEscuchando(false);
    }
  };

  if (!papel)
    return (
      <div className="jp34-casting">
        <p className="jp34-lema"><b>¿A quién vas a interpretar?</b> 你想扮演谁？</p>
        <div className="jp34-casting__fila">
          {actores.map((a, i) => {
            const n = lineas.filter((l) => l.personaje === a.nombre).length;
            return (
              <button key={a.nombre} type="button" style={{ "--i": i }} onClick={() => (sonido.playClick?.(), setVista("lineas"), setPapel(a.nombre))}>
                <Actor actor={a} />
                <span className="jp34-placa">{a.nombre}<small>{n} {n === 1 ? "frase" : "frases"} · {n} 句</small></span>
              </button>
            );
          })}
        </div>
        <p className="jp34-lema jp34-casting__nota">{Reconocimiento ? "Usaremos el micrófono para escucharte. · 我们会用麦克风听你说。" : "Lee tus frases en voz alta y pulsa «Ya lo he dicho». · 大声朗读台词，然后点「我说完了」。"}</p>
      </div>
    );

  const linea = lineas[turno];
  const mio = linea && linea.personaje === papel && esperando;
  const trozos = linea ? linea.texto.split(/\s+/) : [];
  const marcable = mio && oido && !oido.nada && normalizar(linea.texto).length === trozos.length;
  return (
    <div className="jp34-charla">
      <div className="jp34-charla__voces" ref={charlaRef} aria-live="polite">
        {lineas.slice(0, Math.max(0, turno + (mio ? 0 : 1))).map((l, i) => (
          <Bocadillo key={i} linea={l} actor={actorDe(l.personaje)} nuevo={i === turno} onOir={() => decir(l)} />
        ))}
      </div>
      {mio && (
        <div className="jp34-atril" style={{ "--c": actorDe(papel)?.color }} data-oye={escuchando || undefined}>
          <p className="jp34-opciones__quien"><Cabeza actor={actorDe(papel)} /><span><b>Tu turno, {papel}</b> · 轮到你了</span></p>
          <p className="jp34-atril__es" lang="es">{marcable ? trozos.map((p, k) => <span key={k} className={oido.marcas[k] ? "is-ok" : "is-falta"}>{p} </span>) : linea.texto}</p>
          <p className="jp34-atril__zh" lang="zh">{linea.traduccion}</p>
          {oido && <p className="jp34-atril__oido">{oido.nada ? "No te he oído. ¡Inténtalo otra vez! · 没听到，再试一次！" : `He oído · 听到：«${oido.texto}» · ${Math.round(oido.ratio * 100)}%`}</p>}
          <div className="jp34-atril__botones">
            <button type="button" className="jp34-accion jp34-atril__modelo" onClick={() => speak(linea.texto, 0.85, vozDe(linea.personaje))} aria-label="Oír el modelo · 听示范"><Volume2Icon size={24} aria-hidden="true" /></button>
            {Reconocimiento && (
              <button type="button" className={`jp34-accion jp34-mic${escuchando ? " is-oye" : ""}`} onClick={hablar} disabled={escuchando}><MicIcon size={24} aria-hidden="true" /><span>{escuchando ? "Te escucho… · 正在听" : "Hablar · 说话"}</span></button>
            )}
            {(!Reconocimiento || fallos >= 2 || oido?.nada) && (
              <button
                type="button"
                className="jp34-accion jp34-atril__dicho"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  cumplido(Reconocimiento ? 0.5 : 1, r.left + r.width / 2, r.top);
                }}
              >
                {Reconocimiento ? <SkipForwardIcon size={20} aria-hidden="true" /> : <CheckIcon size={20} aria-hidden="true" />}<span>Ya lo he dicho · 我说完了</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
