// Fichas del palacio · 宫殿麻将 — solitario de fichas de hueso y jade que flotan, en capas, sobre el estanque de palacio.
// Solo se cogen las fichas libres (nada encima y un lado despejado); se retiran por parejas formadas con el
// contenido de la unidad (palabra ↔ traducción, pronombre ↔ verbo…); cada pareja se funde en jade, se zambulle y nace una carpa.
// Aquí vive la partida; el agua (estanque.js), las fichas (escenaMahjong.js), el visor, la entrada y las hojas están en tablero/mahjong/.
import * as React from "react";
import { useLocation, useNavigate } from "react-router";
import { CircleHelpIcon, LightbulbIcon, RotateCcwIcon, ShuffleIcon, Undo2Icon } from "lucide-react";
import { useSound } from "../../lib/sound.jsx";
import { speak, confetti } from "../../components/lesson/fx.js";
import { puede3d } from "../../components/tres/index.jsx";
import { addXp } from "../../lib/gamification.js";
import { DISPOSICIONES, TIPOS, disposicion, posicionesDe, elegirParejas, repartir, validas, emparejan, libres, jugadas, rebarajar, candidatas, TUTORIAL } from "../../lib/mahjong.js";
import { useContenidoJuego, claveRecord, leerNumero, guardarNumero, usePrefiereMenosMovimiento, SelectorUnidad, Sello, etiquetaContenido } from "./jbComun.jsx";
import { BotonMarco, Dato, MarcoPartida } from "./tablero/MarcoPartida.jsx";
import { EntradaMahjong } from "./tablero/mahjong/EntradaMahjong.jsx";
import { HojaFinal, HojaReglas, HojaSinJugadas, HojaTutorial } from "./tablero/mahjong/HojasMahjong.jsx";
import { TableroMahjong } from "./tablero/mahjong/TableroMahjong.jsx";
import { Visor, textoVoz } from "./tablero/mahjong/Visor.jsx";
import { letraLegible, medirMesa } from "./tablero/mahjong/medidasMesa.js";
import { seLee } from "./tablero/mahjong/letraFicha.js";
import { clac, sonarJade } from "./tablero/mahjong/sonidoFichas.js";
import "../../styles/v13-juegos-b.css";
import { EstanqueFondo } from "./tablero/mahjong/Estanque.jsx";
import "../../styles/v34-juegos-tablero-mahjong.css";
import "../../styles/v37-juegos-fichas.css";

const CLAVE_DISP = "dele_mahjong_disposicion";
const CLAVE_TUTORIAL = "dele_mahjong_tutorial_visto";
const leer = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};
const guardar = (clave, valor) => {
  try {
    localStorage.setItem(clave, valor);
  } catch {}
};
const GRAMATICA = new Set(["conj", "art", "qa", "rel"]);
const CHOQUE = 380; // ms desde que se tocan las dos fichas hasta que se funden (ver FUSION en escenaMahjong.js)
const formatoTiempo = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
const PIEL = [0, 3, 1, 5, 4, 2]; // color de la carpa que nace con cada pareja
const SIN_AYUDAS = { pistas: 0, barajadas: 0, deshechas: 0, errores: 0 };
/** Tinta de la ficha: chino en rojo, gramática (artículo, pronombre, pregunta) en jade, español en tinta. */
const conTono = (fichas) => fichas.map((f) => ({ ...f, tono: f.lang === "zh" ? "zh" : GRAMATICA.has(f.kind) && f.lado === "a" ? "jade" : "es" }));

const FRASES_MONO = {
  inicio: [["¡Despeja el palacio ficha a ficha!", "一对一对清空宫殿吧！"]],
  pareja: [
    ["¡Bien hecho!", "做得好！"],
    ["¡Eso es!", "就是这样！"],
    ["¡Muy bien!", "很好！"],
    ["¡Perfecto!", "完美！"],
  ],
  combo: [["¡Racha de oro!", "黄金连击！"]],
  error: [
    ["Esas dos no van juntas.", "这两张不是一对。"],
    ["Casi… prueba otra.", "差一点……再试试。"],
  ],
  bloqueada: [["Esa ficha está atrapada.", "这张牌被挡住了。"]],
  pista: [["Mira las dos que brillan.", "看看发光的那两张。"]],
  barajar: [["¡Nuevo orden, nuevas parejas!", "重新洗牌！"]],
};

/** Mesa que saldría en esta pantalla, sin contar visor y mandos. */
function mesaAqui(disp, girar) {
  const W = window.innerWidth, H = window.innerHeight - 56, lateral = W > H * 1.15;
  return medirMesa(posicionesDe(disp, girar), lateral ? W - Math.max(196, Math.min(260, W * 0.17)) - 34 : W, lateral ? H : H - (H < 640 ? 136 : 160));
}
const DEDO = 46; // alto mínimo cómodo de una ficha en pantalla
/** Colocación que deja la ficha más grande y fácil de tocar en esta pantalla: false (tal cual), "girada" o "vertical". */
function debeGirar(disp) {
  const H = window.innerHeight - 56, lateral = window.innerWidth > H * 1.15;
  const variantes = [false];
  if (disp.rotable || (lateral && H < 420 && !disp.vertical)) variantes.push("girada");
  if (disp.vertical && !lateral) variantes.push("vertical");
  const tamano = (girar) => { const m = mesaAqui(disp, girar); return m.px * Math.min(1, 0.55 + 0.45 * m.r) * Math.min(1, (m.px * m.r) / DEDO); };
  return variantes.reduce((mejor, v) => (tamano(v) > tamano(mejor) * 1.04 ? v : mejor));
}
/** Comprueba si un texto se lee en las fichas de esta pantalla (deja fuera las parejas demasiado largas si hay otras). */
function legibleAqui(disp, girar) {
  const { px, r, chica } = mesaAqui(disp, girar), ficha = px * 0.94; // la perspectiva encoge las del fondo
  return (t, lang) => seLee(t, lang === "zh", ficha * 0.92, ficha * (r - 0.07), letraLegible(ficha, chica));
}

/** Forma de la pantalla: visor y mandos en columna a la izquierda (ancha) o arriba y abajo (vertical). */
function useModo() {
  const calcular = () => (window.innerWidth > (window.innerHeight - 56) * 1.15 ? "lateral" : "apilado");
  const [modo, setModo] = React.useState(calcular), [estrecha, setEstrecha] = React.useState(() => window.innerWidth < 480);
  React.useEffect(() => {
    const cambio = () => { setModo(calcular()); setEstrecha(window.innerWidth < 480); };
    window.addEventListener("resize", cambio);
    return () => window.removeEventListener("resize", cambio);
  }, []);
  return [modo, estrecha];
}

// ---------- Página ----------
export default function MahjongPage() {
  const contenido = useContenidoJuego();
  if (!contenido)
    return (
      <SelectorUnidad
        titulo="Fichas del palacio"
        tituloChino="宫殿麻将"
        icono={<Sello grande>牌</Sello>}
        descripcion="Retira las fichas de marfil por parejas con tu clase · 用本课内容一对一对消除象牙牌"
      />
    );
  return <JuegoMahjong key={`${contenido.numero}-${contenido.clase}`} contenido={contenido} />;
}

// ---------- Juego ----------
function JuegoMahjong({ contenido }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { soundEnabled, playWrong, playWin, playClick } = useSound();
  const reducido = usePrefiereMenosMovimiento();
  const [modo, estrecha] = useModo();
  const [dispId, setDispId] = React.useState(() => disposicion(leer(CLAVE_DISP)).id);
  const disp = disposicion(dispId);
  const [fase, setFase] = React.useState("inicio"); // inicio → juego → fin (la mesa se vuelve jade) → final (hoja)
  const [partida, setPartida] = React.useState(null); // { id, conjunto, traducciones, total, tutorial }
  const [fichas, setFichas] = React.useState([]);
  const [historial, setHistorial] = React.useState([]);
  const [sel, setSel] = React.useState(null);
  const [pista, setPista] = React.useState(null);
  const [mono, setMono] = React.useState({ pose: "saluda", es: FRASES_MONO.inicio[0][0], zh: FRASES_MONO.inicio[0][1], id: 0 });
  const [stats, setStats] = React.useState(SIN_AYUDAS);
  const [inicio, setInicio] = React.useState(0);
  const [ahora, setAhora] = React.useState(0);
  const [sinJugadas, setSinJugadas] = React.useState(false);
  const [resultado, setResultado] = React.useState(null);
  const [formada, setFormada] = React.useState(false);
  const [hechas, setHechas] = React.useState([]); // parejas retiradas, para el repaso final
  const [ultima, setUltima] = React.useState(null); // la recién hecha, para el visor
  const [ayuda, setAyuda] = React.useState(false);
  const tablero = React.useRef(null), agua = React.useRef(null);
  const combo = React.useRef({ n: 0, t: 0 });
  const timers = React.useRef(new Set());
  const programar = React.useCallback((fn, ms) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);
  const cancelarTiempos = () => { timers.current.forEach(clearTimeout); timers.current.clear(); };
  React.useEffect(() => cancelarTiempos, []);

  const tipos = React.useMemo(() => {
    const hay = new Set(candidatas(contenido).map((p) => p.kind));
    return Object.keys(TIPOS).filter((k) => hay.has(k));
  }, [contenido]);

  const decir = React.useCallback((pose, es, zh) => {
    const id = Math.random();
    setMono({ pose, es, zh, id });
    if (es) programar(() => setMono((m) => (m.id === id ? { ...m, es: null, zh: null } : m)), 4000);
  }, [programar]);
  const decirMono = React.useCallback((pose, clave) => decir(pose, ...azar(FRASES_MONO[clave])), [decir]);
  const decirFijo = React.useCallback((pose, es, zh) => setMono({ pose, es, zh, id: Math.random() }), []);

  // Tiempo
  React.useEffect(() => {
    if (fase !== "juego") return undefined;
    const id = window.setInterval(() => setAhora(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [fase]);
  const segundos = inicio ? Math.max(0, ((resultado ? resultado.fin : ahora) - inicio) / 1000) : 0;

  const empezar = React.useCallback((nuevas, parejas, tutorial) => {
    cancelarTiempos();
    setFichas(conTono(nuevas));
    setPartida({ id: Math.random(), conjunto: validas(parejas), traducciones: new Map(parejas.map((p) => [`${p.a.t}|${p.b.t}`, p.zh || ""])), total: nuevas.length / 2, tutorial });
    setHechas([]);
    setUltima(null);
    setHistorial([]);
    setSel(null);
    setPista(null);
    setStats(SIN_AYUDAS);
    setResultado(null);
    setFormada(false);
    setSinJugadas(false);
    combo.current = { n: 0, t: 0 };
    const t = Date.now();
    setInicio(t);
    setAhora(t);
    setFase("juego");
    agua.current?.orden("vaciar");
  }, []);

  const nuevaPartida = React.useCallback((id) => {
    const d = disposicion(id);
    const girar = debeGirar(d), posiciones = posicionesDe(d, girar);
    // Solo la unidad: si tiene pocas parejas se repiten (son intercambiables) en vez de traer palabras de otras unidades
    let nuevas = null, parejas = null;
    for (let i = 0; i < 6 && !nuevas; i++) {
      parejas = elegirParejas(contenido, posiciones.length / 2, Math.random, [], legibleAqui(d, girar));
      nuevas = repartir(posiciones, parejas);
    }
    if (!nuevas) return;
    guardar(CLAVE_DISP, id);
    setDispId(id);
    empezar(nuevas, parejas, false);
    decirMono("saluda", "inicio");
  }, [contenido, decirMono, empezar]);

  // Tutorial: mesa de 6 fichas con tres parejas fáciles de la unidad y el Rey Mono guiando
  const empezarTutorial = React.useCallback(() => {
    // Solo palabras y expresiones cortas: lo importante aquí es entender la regla
    const sencillo = { ...contenido, teoria: [], dialogos: [], ejercicios: {}, vocabulario: (contenido.vocabulario || []).filter((v) => String(v.espanol || "").length <= 12) };
    const varias = elegirParejas(sencillo, 9, Math.random, []), distintas = varias.filter((p, i) => varias.findIndex((q) => q.a.t === p.a.t && q.b.t === p.b.t) === i);
    // La primera, siempre español ↔ chino: es la que mejor explica el juego
    const primera = distintas.find((p) => p.b.lang === "zh"), parejas = [primera, ...distintas.filter((p) => p !== primera)].filter(Boolean).slice(0, 3);
    if (parejas.length < 3) return nuevaPartida("patio"); // unidad sin palabras cortas: a jugar directamente
    const reparto = new Map();
    TUTORIAL.guion.forEach(([p, q], i) => {
      reparto.set(p, { par: parejas[i], lado: "a" });
      reparto.set(q, { par: parejas[i], lado: "b" });
    });
    empezar(posicionesDe(TUTORIAL).map((pos) => {
      const { par, lado } = reparto.get(pos.id);
      return { ...pos, pareja: par.id, kind: par.kind, lado, t: par[lado].t, lang: par[lado].lang, vivo: true };
    }), parejas, true);
    decirFijo("saluda", "Las fichas con filo dorado están libres. Toca la de arriba, la que señala la flecha.", "镶金边的牌是可选的。点箭头指着的那张。");
    return undefined;
  }, [contenido, decirFijo, empezar, nuevaPartida]);

  const vivas = React.useMemo(() => fichas.filter((f) => f.vivo), [fichas]);
  const libresSet = React.useMemo(() => new Set(libres(vivas).map((f) => f.id)), [vivas]);
  const posibles = React.useMemo(() => (partida ? jugadas(fichas, partida.conjunto) : []), [fichas, partida]);
  const retiradas = partida ? partida.total - vivas.length / 2 : 0;
  const guiaId = partida?.tutorial && vivas.length ? TUTORIAL.guion[Math.min(TUTORIAL.guion.length - 1, retiradas)].find((id) => id !== sel) : null;
  const senaladas = React.useMemo(() => (pista || (guiaId != null ? [guiaId] : [])), [pista, guiaId]);
  const puedeBarajar = React.useMemo(() => sinJugadas && !!partida && !!rebarajar(fichas, partida.conjunto), [sinJugadas, fichas, partida]);

  // ¿Fin de partida o sin jugadas?
  React.useEffect(() => {
    if (fase !== "juego" || !partida) return;
    if (vivas.length > 0) {
      if (posibles.length === 0) programar(() => setSinJugadas(true), reducido ? 0 : 1000);
      return;
    }
    const fin = Date.now();
    const conMesa = puede3d() && !reducido;
    let datos = { tutorial: true, fin };
    if (partida.tutorial) guardar(CLAVE_TUTORIAL, "1");
    else {
      const total = (fin - inicio) / 1000;
      const n = partida.total;
      let estrellas = 1;
      if (total <= n * 18 && stats.pistas <= 3) estrellas = 2;
      if (total <= n * 10 && stats.pistas <= 1 && stats.barajadas === 0 && stats.deshechas <= 2) estrellas = 3;
      const clave = claveRecord(`mahjong_${dispId}`, contenido);
      const mejor = leerNumero(clave);
      const nuevoRecord = !mejor || total < mejor;
      if (nuevoRecord) guardarNumero(clave, Math.round(total));
      const xp = 20 + estrellas * 10 + Math.round(n / 2);
      try {
        addXp(xp);
      } catch {}
      datos = { fin, total, estrellas, nuevoRecord, xp, mejor: nuevoRecord ? Math.round(total) : mejor };
    }
    setFase("fin");
    // La última pareja se funde, el jade rehace la disposición y entonces sale la hoja. En un aparato lento se espera
    // (como mucho 4 s más) a que termine cada paso, para que la hoja no tape la figura a medio formar.
    const trasMesa = (ocupada, fn, ms, resto = 4000) => programar(() => {
      const escena = tablero.current?.escena;
      if (resto > 0 && escena && ocupada(escena)) trasMesa(ocupada, fn, 120, resto - 120);
      else fn();
    }, ms);
    trasMesa((e) => e.enVuelo, () => {
      setFormada(true);
      decirFijo("trofeo", "¡Palacio de jade!", "玉宫落成！");
      setUltima(null);
      trasMesa((e) => e.mesa.movs.size > 0, terminar, conMesa ? (partida.tutorial ? 1400 : 2000) : 700);
    }, conMesa ? 1580 : 0);
    const terminar = () => {
      soundEnabled && playWin();
      if (!reducido && !partida.tutorial) confetti({ count: 90 });
      setResultado(datos);
      setFase("final");
    };
  }, [vivas.length, posibles.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const retirar = (a, b) => {
    setHistorial((hs) => [...hs, fichas]);
    setFichas((fs) => fs.map((f) => (f.id === a.id || f.id === b.id ? { ...f, vivo: false } : f)));
    setSel(null);
    setPista(null);
    const [x, y] = a.lado === "a" ? [a, b] : [b, a];
    const pareja = { a: x.t, b: y.t, la: x.lang, lb: y.lang, kind: x.kind, zh: partida.traducciones.get(`${x.t}|${y.t}`) || "" };
    setHechas((hs) => (hs.some((h) => h.a === pareja.a && h.b === pareja.b) ? hs : [...hs, pareja]));
    setUltima(pareja);
    // Al chocar suena el jade y se oye la parte española (o las dos si son pronombre + verbo, artículo + nombre…)
    if (soundEnabled) {
      const espera = reducido || !puede3d() ? 0 : CHOQUE;
      programar(sonarJade, espera);
      programar(() => speak(textoVoz(pareja), 0.9), espera + 90);
    }
    if (partida.tutorial) {
      const quedan = vivas.length - 2;
      if (quedan === 4) decirFijo("feliz", "¡Muy bien! La ficha de la izquierda ya no tiene nada encima: ahora está libre.", "很好！左边那张上面没有牌了，现在可以选。");
      else if (quedan === 2) decirFijo("guino", "Las dos últimas tienen un lado vacío. ¡Emparéjalas!", "最后两张都有一侧是空的。配对吧！");
      return;
    }
    const t = Date.now();
    combo.current = t - combo.current.t < 5000 ? { n: combo.current.n + 1, t } : { n: 1, t };
    if (combo.current.n >= 3 && combo.current.n % 3 === 0) {
      const [es, zh] = FRASES_MONO.combo[0];
      decir("poder", `${es} ×${combo.current.n}`, `${zh} ×${combo.current.n}`);
    } else decirMono(azar(["feliz", "guino"]), "pareja");
  };

  const pulsar = (f) => {
    if (fase !== "juego" || !f.vivo) return;
    if (!libresSet.has(f.id)) {
      tablero.current?.temblar([f.id]);
      soundEnabled && clac(0.3);
      if (partida.tutorial) decirFijo("serio", "Esa está atrapada: tiene una ficha encima o fichas a los dos lados.", "这张被挡住了：上面有牌，或者左右两边都有牌。");
      else {
        setUltima(null);
        decirMono("serio", "bloqueada");
      }
      return;
    }
    if (sel === null) {
      setSel(f.id);
      setMono((m) => ({ ...m, pose: "guino", es: null, zh: null }));
      if (soundEnabled) {
        playClick?.();
        clac(0.35);
      }
      if (partida.tutorial) decirFijo("guino", `«${f.t}»: ahora toca su pareja, la que señala la flecha.`, `「${f.t}」：现在点它的配对（箭头指着的那张）。`);
      return;
    }
    if (sel === f.id) {
      setSel(null);
      return;
    }
    const s = fichas.find((x) => x.id === sel);
    if (s && emparejan(s, f, partida.conjunto)) retirar(s, f);
    else {
      soundEnabled && playWrong();
      tablero.current?.temblar([sel, f.id], true);
      setSel(f.id);
      setStats((st) => ({ ...st, errores: st.errores + 1 }));
      combo.current = { n: 0, t: 0 };
      if (partida.tutorial) decirFijo("serio", "Esas dos no van juntas. Prueba con la que señala la flecha.", "这两张不是一对。点箭头指着的那张。");
      else decirMono("serio", "error");
    }
  };

  const pedirPista = () => {
    if (fase !== "juego" || partida.tutorial) return;
    if (!posibles.length) return setSinJugadas(true);
    const [a, b] = azar(posibles);
    const estas = [a.id, b.id];
    setPista(estas);
    setSel(null);
    setUltima(null);
    setStats((st) => ({ ...st, pistas: st.pistas + 1 }));
    decirMono("guino", "pista");
    programar(() => setPista((p) => (p === estas ? null : p)), 4000); // lo mismo que dura el aviso del Rey Mono
  };

  const barajarFichas = () => {
    if (fase !== "juego" || !partida || partida.tutorial) return;
    let nuevas = null;
    for (let i = 0; i < 5 && !nuevas; i++) nuevas = rebarajar(fichas, partida.conjunto);
    if (!nuevas) {
      decir("serio", "Barajar no las libera: deshaz una jugada.", "洗牌也没用：请撤销一步。");
      return;
    }
    setHistorial((hs) => [...hs, fichas]);
    setFichas(conTono(nuevas));
    setSel(null);
    setPista(null);
    setUltima(null);
    setSinJugadas(false);
    setStats((st) => ({ ...st, barajadas: st.barajadas + 1 }));
    decirMono("poder", "barajar");
  };

  const deshacer = () => {
    if (fase !== "juego" || !historial.length || partida.tutorial) return;
    setFichas(historial[historial.length - 1]);
    setHistorial((hs) => hs.slice(0, -1));
    setSel(null);
    setPista(null);
    setUltima(null);
    setSinJugadas(false);
    setStats((st) => ({ ...st, deshechas: st.deshechas + 1 }));
  };

  const seleccionada = sel !== null ? fichas.find((f) => f.id === sel) : null;

  // Atajos de teclado (las flechas las lleva el tablero)
  const atajos = React.useRef(null);
  atajos.current = (e) => {
    if (fase !== "juego" || ayuda || sinJugadas || e.ctrlKey || e.metaKey || e.altKey) return;
    const hacer = { p: pedirPista, b: barajarFichas, d: deshacer, "?": () => setAyuda(true), Escape: () => setSel(null), o: () => { const t = seleccionada?.lang === "es" ? seleccionada.t : ultima && textoVoz(ultima); if (t) speak(t, 0.9); } }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (hacer) { e.preventDefault(); hacer(); }
    else if (e.key.startsWith("Arrow") && !document.activeElement?.closest?.("[data-tablero]")) document.querySelector("[data-tablero] [tabindex='0']")?.focus();
  };
  React.useEffect(() => {
    const alTeclear = (e) => atajos.current(e);
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);

  const pulsarUltimo = React.useRef(pulsar);
  pulsarUltimo.current = pulsar;
  const alPulsar = React.useCallback((f) => pulsarUltimo.current(f), []);
  const sonido = React.useRef(soundEnabled);
  sonido.current = soundEnabled;
  /** Lo que pasa en el agua: una pareja se zambulle y nace su carpa, o una ficha vuelve a salir. */
  const alAgua = React.useCallback((que, x, y, n) => {
    const a = agua.current;
    if (!a) return;
    if (que === "surgir") return a.orden("onda", x, y, n || 0.6);
    a.orden("chapuzon", x, y, 1);
    a.orden("sumarCarpa", { x, y, piel: PIEL[(n - 1) % PIEL.length], id: n });
  }, []);
  const alPosar = React.useCallback((fuerza) => { sonido.current && clac(fuerza); }, []);

  if (import.meta.env.DEV) window.__mj = { jugadas: () => posibles.map(([a, b]) => [a.id, b.id]), vivas: vivas.length, fase, pulsar: (id) => pulsar(fichas.find((f) => f.id === id)), escena: () => tablero.current?.escena, fichas }; // solo pruebas locales

  const hojaReglas = ayuda && <HojaReglas tipos={tipos} alCerrar={() => setAyuda(false)} />;
  const irAlInicio = () => {
    cancelarTiempos();
    setSinJugadas(false);
    setFase("inicio");
  };

  const fondo = <EstanqueFondo key="agua" ref={agua} ambiente={dispId} reducido={reducido} />;

  // ---------- Pantalla de inicio ----------
  if (fase === "inicio")
    return (
      <>
        {fondo}
        <EntradaMahjong
          unidad={etiquetaContenido(contenido)}
          elegida={dispId}
          girar={debeGirar}
          records={Object.fromEntries(DISPOSICIONES.map((d) => [d.id, leerNumero(claveRecord(`mahjong_${d.id}`, contenido))]).filter(([, s]) => s > 0).map(([id, s]) => [id, formatoTiempo(s)]))}
          visto={leer(CLAVE_TUTORIAL) === "1"}
          reducido={reducido}
          alElegir={setDispId}
          alJugar={() => nuevaPartida(dispId)}
          alTutorial={empezarTutorial}
          alReglas={() => setAyuda(true)}
          alSalir={() => navigate(location.pathname)}
        />
        {hojaReglas}
      </>
    );

  // ---------- Partida ----------
  const mandos = [
    ["pista", "Pista", "提示", LightbulbIcon, pedirPista, false],
    ["barajar", "Barajar", "洗牌", ShuffleIcon, barajarFichas, false],
    ["deshacer", "Deshacer", "撤销", Undo2Icon, deshacer, !historial.length],
    ["reiniciar", "Reiniciar", "重来", RotateCcwIcon, () => nuevaPartida(dispId), false],
  ];
  return (
    <>
      {fondo}
      <MarcoPartida
        titulo={partida.tutorial ? "Tutorial" : disp.es}
        tituloZh={estrecha ? (contenido.numero === "todas" ? "A1–B2" : etiquetaContenido(contenido)) : partida.tutorial ? "教程" : disp.zh}
        unidad={estrecha ? null : etiquetaContenido(contenido)}
        alSalir={irAlInicio}
        className="jt34-mahjong"
        marcadores={
          <>
            <Dato valor={formatoTiempo(segundos)} es="Tiempo" zh="用时" className="jt34-mahjong-reloj" />
            <Dato valor={`${retiradas}/${partida.total}`} es="Parejas" zh="配对" />
          </>
        }
        acciones={<BotonMarco etiqueta="Cómo se juega · 玩法" onClick={() => setAyuda(true)}><CircleHelpIcon size={20} aria-hidden="true" /></BotonMarco>}
      >
        <div className={`jt34-mahjong-partida es-${modo}${partida.tutorial ? " es-tutorial" : ""}${fase === "final" ? " es-final" : ""}`}>
          <TableroMahjong ref={tablero} partida={partida} agua={agua} fichas={fichas} libres={libresSet} elegida={sel} senaladas={senaladas} guia={guiaId} final={formada} hojaFinal={fase === "final"} modo={modo} reducido={reducido} alPulsar={alPulsar} alPosar={alPosar} alAgua={alAgua} />
          <div className="jt34-mahjong-lado">
            <Visor ficha={seleccionada} pareja={ultima} mono={mono} fijo={partida.tutorial || formada} posibles={posibles.length} />
            {partida.tutorial && !formada && (
              <ul className="jt34-mahjong-leyenda">
                <li><i className="es-libre" aria-hidden="true" /><span><b>Libre 可选</b> Nada encima y un lado vacío <span>上面没有牌，一侧为空</span></span></li>
                <li><i aria-hidden="true" /><span><b>Bloqueada 被挡住</b> Aún no se puede coger <span>还不能选</span></span></li>
              </ul>
            )}
            {!partida.tutorial && (
              <div className="jt34-mahjong-mandos" role="group" aria-label="Ayudas · 辅助">
                {mandos.map(([id, es, zh, Icono, accion, apagado]) => (
                  <button key={id} type="button" onClick={accion} disabled={apagado || fase !== "juego"}>
                    <Icono size={21} aria-hidden="true" />
                    <span>{es} <span>{zh}</span></span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </MarcoPartida>
      {hojaReglas}
      {sinJugadas && fase === "juego" && <HojaSinJugadas puedeBarajar={puedeBarajar} puedeDeshacer={historial.length > 0} alBarajar={barajarFichas} alDeshacer={deshacer} />}
      {fase === "final" && resultado?.tutorial && <HojaTutorial alJugar={() => nuevaPartida("patio")} alElegir={irAlInicio} />}
      {fase === "final" && resultado && !resultado.tutorial && (
        <HojaFinal resultado={resultado} pistas={stats.pistas} parejas={partida.total} hechas={hechas} tiempo={formatoTiempo} alRepetir={() => nuevaPartida(dispId)} alElegir={irAlInicio} alResaltar={(x) => tablero.current?.resaltar(x.a, x.b)} />
      )}
    </>
  );
}
