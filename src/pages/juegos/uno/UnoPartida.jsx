// v37 · Partida de UNO a pantalla completa: el mundo del color en juego al fondo, mesa 3D (o plana), mis cartas como botones reales encima, el Rey Mono
// enfrente y la palabra jugada siempre a la vista, con su traducción y su sonido.
import * as React from "react";
import { BanIcon, BookOpenIcon, ChevronLeftIcon, ChevronRightIcon, CircleHelpIcon, HandIcon, LayersIcon, PlusIcon, RotateCcwIcon, StarIcon, Volume2Icon, GamepadIcon, RepeatIcon } from "lucide-react";
import { useSound } from "../../../lib/sound.jsx";
import { speak, stopSpeak } from "../../../components/lesson/fx.js";
import { puede3d } from "../../../components/tres/index.jsx";
import { BotonMarco, BotonPartida, Dato, HojaPartida, MarcoPartida } from "../tablero/MarcoPartida.jsx";
import { cimaDe, estrellasDe, jugablesDe, jugar, MONO, PALOS, repartir, robar, sePuede, turnoMono, YO } from "./unoLogica.js";
import { letrasListas, MOTIVO, nombreCarta, PALO, trazoSvg } from "./unoCaras.js";
import { disponer } from "./unoDisposicion.js";
import UnoPlana from "./UnoPlana.jsx";
import { Mundo } from "./Mundo.jsx";
import { Momentos } from "./Momentos.jsx";
import { Furia } from "./furia.js";
import { Dragon, rutaCastigo, rutaPaseo, rutaVictoria } from "./dragon.js";
import { rutaMundo } from "./mundos.js";
import { sonar } from "./sonidos.js";
import "../../../styles/v34-juegos-tablero-uno.css";
import "../../../styles/v37-juegos-uno.css";

const NINGUNA = new Set();
const DRAGON = 1500; // ms que tarda el dragón del +4 en llegar a quien roba
const menosMovimiento = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function Motivo({ palo, className = "" }) {
  return (
    <svg className={`jt34-uno-motivo ${className}`} viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true">
      {MOTIVO[palo].map((t, i) => <path key={i} d={trazoSvg(t)} />)}
    </svg>
  );
}

/** Lo que dice el Rey Mono según lo último que ha pasado. */
function fraseMono(estado) {
  const s = estado.suceso, mias = estado.manos[YO].length, suyas = estado.manos[MONO].length;
  if (estado.fin === MONO) return ["trofeo", "¡He ganado! Bien jugado.", "我赢了！打得不错。"];
  if (estado.fin === YO) return ["guino", "¡Me has ganado! Enhorabuena.", "你赢了！恭喜！"];
  if (s.tipo === "reparto") return ["feliz", "¡Hola! Empiezas tú.", "你好！你先出牌。"];
  if (s.quien === MONO) {
    if (s.tipo === "roba") return s.jugable ? ["feliz", "¡He robado una buena!", "抽到一张好牌！"] : ["serio", "No tengo… Robo y te toca.", "没有能出的，抽一张，轮到你。"];
    if (suyas === 1) return ["guino", "¡UNO! Solo me queda una.", "UNO！我只剩一张了。"];
    if (s.robadas) return ["poder", `¡Toma! Robas ${s.robadas} cartas.`, `你要抽${s.robadas === 2 ? "两" : "四"}张牌！`];
    if (s.carta.type === "reverse") return ["poder", "¡Media vuelta! Juego otra vez.", "反转！我再出一次！"];
    if (s.repite) return ["poder", "¡Te salto! Juego otra vez.", "跳过你，我再出一次！"];
    if (s.carta.color === "wild") return ["feliz", `Ahora, color ${PALO[s.color].es.toLowerCase()}.`, `现在是${PALO[s.color].zh}。`];
    return ["feliz", "Ahora te toca a ti.", "轮到你了。"];
  }
  if (s.tipo === "roba") return s.jugable ? ["feliz", "¡Esa carta te sirve!", "这张牌可以出！"] : ["serio", "Me toca a mí.", "轮到我了。"];
  if (mias === 1) return ["serio", "¡Cuidado! Te queda una.", "小心！你只剩一张了。"];
  if (s.robadas) return ["serio", `¡Ay! ${s.robadas} cartas más…`, `哎呀！又多了${s.robadas === 2 ? "两" : "四"}张……`];
  if (s.carta.type === "reverse") return ["serio", "¡Media vuelta! Juegas otra vez.", "反转！你再出一次。"];
  if (s.repite) return ["serio", "¡Eh! Me has saltado.", "哎！你跳过了我。"];
  return ["serio", "Déjame pensar…", "让我想想……"];
}

function useMedidas(ref) {
  const [medidas, setMedidas] = React.useState(null);
  React.useLayoutEffect(() => {
    const medir = () => { const e = ref.current; if (e?.clientWidth) setMedidas((m) => (m && m.W === e.clientWidth && m.H === e.clientHeight ? m : { W: e.clientWidth, H: e.clientHeight })); };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return medidas;
}

/** Un renglón que nunca se parte: si no cabe, baja la letra lo justo (hasta 13 px). */
function Renglon({ como: Como = "span", children, ...resto }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const e = ref.current;
    const ajustar = () => {
      e.style.fontSize = "";
      const hay = e.clientWidth, pide = e.scrollWidth;
      if (hay && pide > hay) e.style.fontSize = `${Math.max(13, Math.floor((parseFloat(getComputedStyle(e).fontSize) * hay * 10) / (pide + 1)) / 10)}px`;
    };
    ajustar();
    const ro = new ResizeObserver(ajustar);
    ro.observe(e.parentElement);
    return () => ro.disconnect();
  }, [children]);
  return <Como ref={ref} {...resto}>{children}</Como>;
}

/** Hojas largas: lo visible acaba en una fila entera (`filas`) y se dice si hay más debajo. Desplaza `lista` si tiene su propio scroll. */
function useFilasEnteras(hoja, filas, lista) {
  const [mas, setMas] = React.useState("");
  React.useLayoutEffect(() => {
    const cuerpo = document.querySelector(`${hoja} .jt34-hoja__cuerpo`), propia = lista && cuerpo?.querySelector(lista);
    if (!cuerpo) return undefined;
    const rueda = () => (propia && getComputedStyle(propia).overflowY === "auto" ? propia : cuerpo);
    const alBajar = () => { const e = rueda(); setMas((v) => (v ? (e.scrollTop + e.clientHeight >= e.scrollHeight - 4 ? "fin" : "si") : v)); };
    const ajustar = () => {
      const e = rueda();
      cuerpo.style.maxHeight = "";
      if (propia) propia.style.maxHeight = "";
      const hay = e.scrollHeight > e.clientHeight + 2;
      if (hay) {
        const y0 = e.getBoundingClientRect().top - e.scrollTop, cajas = [...e.querySelectorAll(filas)].map((n) => n.getBoundingClientRect()).filter((q) => q.height).map((q) => [q.top - y0, q.bottom - y0]);
        const cortes = cajas.map((q) => q[1]).filter((b) => b <= e.clientHeight && !cajas.some((q) => q[0] < b - 2 && q[1] > b + 2));
        if (cortes.length) e.style.maxHeight = `${Math.ceil(Math.max(...cortes)) + 1}px`;
      }
      setMas(hay ? "si" : "");
      if (hay) alBajar();
    };
    ajustar();
    document.fonts?.ready.then(ajustar);
    window.addEventListener("resize", ajustar);
    cuerpo.addEventListener("scroll", alBajar, true);
    return () => { window.removeEventListener("resize", ajustar); cuerpo.removeEventListener("scroll", alBajar, true); };
    // el aviso ocupa sitio: al aparecer se vuelve a medir
  }, [hoja, filas, lista, !!mas]); // eslint-disable-line react-hooks/exhaustive-deps
  return mas;
}

export default function UnoPartida({ palabras, unidad, alSalir, alCambiarUnidad }) {
  const { soundEnabled, playCorrect, playWrong, playWin, playLose, playClick } = useSound();
  const [estado, setEstado] = React.useState(() => repartir(palabras));
  const [elegida, setElegida] = React.useState(null);
  const [hoja, setHoja] = React.useState(null); // ayuda | palabras | color | final
  const [aviso, setAviso] = React.useState(0);
  const [comodin, setComodin] = React.useState(null);
  const [modo, setModo] = React.useState("cargando"); // 3d | plana
  const [desde, setDesde] = React.useState(0); // primera columna a la vista cuando la mano se desliza
  const [posada, setPosada] = React.useState(null); // paso cuya palabra ya se ha posado en la tarjeta
  const mundo = React.useRef(null);
  const [lleva, setLleva] = React.useState(null); // carta que se arrastra: { id, encima }
  const caja = React.useRef(null), lienzo = React.useRef(null), mesa = React.useRef(null), furia = React.useRef(null), capa = React.useRef(null), dragon = React.useRef(null);
  const medidas = useMedidas(caja);

  const mano = estado.manos[YO];
  const miTurno = estado.turno === YO && estado.fin === null;
  const jugables = React.useMemo(() => (miTurno ? new Set(jugablesDe(estado, YO).map((c) => c.id)) : NINGUNA), [estado, miTurno]);
  const cartaElegida = mano.find((c) => c.id === elegida) || null;
  const d = React.useMemo(() => medidas && disponer({ ...medidas, nMano: mano.length, nRival: estado.manos[MONO].length, desde }), [medidas, mano.length, estado.manos, desde]);
  const cima = cimaDe(estado);
  const oir = React.useCallback((texto) => { if (soundEnabled && texto) speak(texto); }, [soundEnabled]);

  const irAlMundo = (color, punto, grande, dura) => {
    const r = caja.current?.getBoundingClientRect();
    mundo.current?.ir(color, punto && r && { x: punto.x + r.left, y: punto.y + r.top }, grande, dura);
    // El elemento del color golpea: donde cae la carta o, si es de castigo, vuela hasta quien lo sufre
    const s = estado.suceso; if (!punto || s.tipo !== "juega" || estado.fin !== null || !furia.current) return;
    const aMi = s.quien === MONO, fuerte = s.robadas > 0 || s.carta.type === "skip";
    const victima = aMi ? { x: d.W / 2, y: d.mano.y + Math.min(d.mano.h * 0.5, 90) } : { x: d.abanico.x, y: d.abanico.y };
    const sacude = (espera) => caja.current.animate([[0, 0], [9, -7], [-8, 6], [6, 4], [-4, -3], [2, 1], [0, 0]].map(([x, y]) => ({ translate: `${x * (s.robadas > 2 ? 1.3 : 0.7)}px ${y * (s.robadas > 2 ? 1.3 : 0.7)}px` })), { duration: 480, delay: espera, easing: "ease-out" });
    if (s.robadas > 2 && dragon.current) { // +4: lo trae el dragón
      furia.current.lanzar(0, color, punto, null, d.disco.r * 0.8);
      volar({ ...rutaCastigo(d, victima, aMi), palo: color, hasta: DRAGON, sale: 1000 });
      golpe.current = setTimeout(() => furia.current?.lanzar(0, color, victima, null, d.disco.r * 1.25), DRAGON);
      sacude(DRAGON);
      return;
    }
    furia.current.lanzar(fuerte ? 1 : 0, color, punto, victima, d.disco.r * (fuerte ? 0.9 : 0.8));
    if (s.robadas) sacude(560);
  };
  /** Echa a volar el dragón: lo de detrás de la mesa lo pinta el paisaje; lo de delante, la capa de efectos. */
  const golpe = React.useRef(0);
  const volar = (vuelo) => {
    const r = caja.current?.getBoundingClientRect();
    if (!dragon.current || !r) return;
    dragon.current.volar(vuelo);
    mundo.current?.conDragon(dragon.current, r.left, r.top);
    furia.current?.conDragon(dragon.current);
  };

  /* ---------- efectos por delante ---------- */
  React.useEffect(() => {
    if (menosMovimiento() || !puede3d()) return undefined;
    try { furia.current = new Furia(capa.current); dragon.current = new Dragon(); if (import.meta.env.DEV) { window.__furia = furia.current; window.__dragon = dragon.current; } } catch (e) { console.warn("UNO sin efectos:", e); }
    return () => { clearTimeout(golpe.current); dragon.current?.parar(); furia.current?.destruir(); furia.current = dragon.current = null; };
  }, []);
  // El dragón vive en el paisaje: saluda al repartir y, si la partida está tranquila, vuelve a cruzar de vez en cuando
  const paseo = React.useRef(0);
  paseo.current ||= 1;
  const pasear = React.useRef(null);
  pasear.current = (ms) => { if (!d || dragon.current?.activo || document.hidden || mundo.current?.lento() || estado.fin !== null) return; volar({ ...rutaPaseo(d.W, d.H, paseo.current++ % 2 === 0), palo: estado.color, hasta: ms, sale: ms * 0.55, bruma: 0.22 }); };
  React.useEffect(() => {
    if (modo === "cargando" || menosMovimiento()) return undefined;
    const hola = setTimeout(() => pasear.current(2600), 700), cada = setInterval(() => pasear.current(5200), 38000);
    return () => { clearTimeout(hola); clearInterval(cada); };
  }, [modo]);

  /* ---------- mesa 3D ---------- */
  React.useEffect(() => {
    let vivo = true;
    (async () => {
      await Promise.race([letrasListas(), new Promise((ok) => setTimeout(ok, 1500))]);
      if (import.meta.env.DEV) window.__unoPon = setEstado; // para las pruebas
      if (!puede3d()) { if (vivo) setModo("plana"); return; }
      try {
        const { MesaUno } = await import("./unoMesa.js");
        if (!vivo) return;
        mesa.current = new MesaUno(lienzo.current);
        if (import.meta.env.DEV) window.__uno = mesa.current; // para las pruebas
        setModo("3d");
      } catch (e) { console.warn("UNO sin 3D:", e); if (vivo) setModo("plana"); }
    })();
    return () => { vivo = false; mesa.current?.destruir(); mesa.current = null; stopSpeak(); };
  }, []);
  React.useLayoutEffect(() => {
    if (modo !== "3d" || !d || !mesa.current) return;
    mesa.current.disponer(d);
    mesa.current.alPosar = () => setPosada(estado.paso);
    mesa.current.alCaer = irAlMundo;
    mesa.current.sincronizar(estado, { elegida, jugables, activa: miTurno, quien: miTurno && !hoja ? "roba" : "", encima: !!lleva?.encima });
  }, [modo, d, estado, elegida, jugables, miTurno, hoja, lleva]);
  // Sin mesa 3D, el mundo cambia cuando la carta plana llega al montón
  React.useEffect(() => {
    if (modo !== "plana" || !d) return undefined;
    const s = estado.suceso, t = setTimeout(() => irAlMundo(estado.color, s.tipo === "juega" ? d.descarte : null, s.robadas > 0), s.tipo === "juega" && !menosMovimiento() ? 380 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo, estado]);

  // Si algo detuviera la mesa a mitad de vuelo (pestaña oculta, equipo muy lento), la tarjeta aparece igual
  React.useEffect(() => { const t = setTimeout(() => { mesa.current?.posar(); setPosada(estado.paso); }, 4000); return () => clearTimeout(t); }, [estado.paso]);
  // Al robar, la mano se desliza hasta la carta nueva; al elegir con el teclado, hasta la elegida
  const verCarta = (i) => { const q = d?.mano.desliza; if (q && i >= 0) setDesde((v) => { const col = i % d.mano.porFila, a = Math.min(v, q.max); return col < a ? col : col >= a + q.caben ? col - q.caben + 1 : a; }); };
  React.useEffect(() => { if (estado.suceso.tipo === "roba" && estado.suceso.quien === YO) verCarta(mano.length - 1); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [estado, d?.mano.porFila]);
  const pasarMano = () => { const q = d.mano.desliza; setElegida(null); setDesde(q.desde >= q.max ? 0 : Math.min(q.max, q.desde + q.caben)); };

  /* ---------- sonido y final ---------- */
  React.useEffect(() => {
    const s = estado.suceso, esperas = [];
    const luego = (ms, fn) => esperas.push(setTimeout(fn, ms));
    if (s.tipo === "juega") {
      const suena = (ms, fn) => soundEnabled && luego(ms, fn);
      if (soundEnabled) sonar.tirar();
      suena(400, () => sonar.caer(s.color, s.robadas > 0));
      if (s.quien === YO) luego(430, playCorrect);
      if (s.robadas) { const dragones = s.robadas > 2 && dragon.current; if (dragones) suena(430, sonar.dragon); suena(dragones ? 430 + DRAGON - 400 : 420, () => sonar.castigo(s.robadas)); }
      if (s.carta.type === "skip") suena(620, sonar.sello);
      if (s.carta.type === "reverse") suena(420, sonar.giro);
      if (estado.fin === null && estado.manos[s.quien].length === 1) { suena(1250, sonar.uno); if (d) luego(1650, () => furia.current?.lanzar(2, "yellow", { x: d.W < 600 ? d.W / 2 : d.disco.x, y: d.disco.y }, null, d.disco.r)); }
      luego(700, () => oir(s.carta.voz));
    } else if (s.tipo === "roba" && soundEnabled) sonar.robar();
    if (estado.fin !== null) {
      luego(900, estado.fin === YO ? playWin : playLose);
      luego(500, () => mesa.current?.celebrar(estado.fin === YO));
      // Si ganas, los cuatro mundos pasan a felicitarte antes de la hoja final
      const vuelta = estado.fin === YO && !menosMovimiento() && d;
      if (vuelta) luego(700, () => furia.current?.lanzar(3, "yellow", d.disco, null, Math.min(d.W, d.H) * 0.3));
      if (vuelta) luego(600, () => volar({ ...rutaVictoria(d), palo: "yellow", hasta: 3600, sale: 1300 }));
      if (vuelta) PALOS.filter((p) => p !== estado.color).forEach((p, i) => luego(1150 + i * 780, () => { irAlMundo(p, d.disco, true, 0.76); if (soundEnabled) sonar.caer(p); }));
      luego(vuelta ? 3700 : 2700, () => setHoja("final"));
    }
    return () => esperas.forEach(clearTimeout);
    // solo cuando pasa algo nuevo en la partida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  /* ---------- turno del Rey Mono (espera si hay una hoja abierta) ---------- */
  React.useEffect(() => {
    if (estado.turno !== MONO || estado.fin !== null || hoja) return undefined;
    const t = setTimeout(() => setEstado(turnoMono), estado.suceso.quien === MONO && estado.suceso.robadas > 2 ? 2900 : 1700); // tras su +4 espera al dragón
    return () => clearTimeout(t);
  }, [estado, hoja]);

  /* ---------- jugadas ---------- */
  const tirar = (carta) => {
    if (!miTurno || hoja || !carta) return;
    setElegida(carta.id);
    if (!sePuede(carta, cima, estado.color)) { playWrong(); setAviso((n) => n + 1); return; }
    if (carta.color === "wild") { setComodin(carta); setHoja("color"); return; }
    setEstado((e) => jugar(e, YO, carta));
    setElegida(null);
  };
  const elegirColor = (color) => {
    const carta = comodin;
    setHoja(null); setComodin(null); setElegida(null);
    if (carta) setEstado((e) => jugar(e, YO, carta, color));
  };
  const cancelarColor = () => { setHoja(null); setComodin(null); };
  const robarCarta = () => { if (miTurno && !hoja) { setElegida(null); setEstado((e) => robar(e, YO)); } };
  const nueva = () => { playClick(); setHoja(null); setElegida(null); setComodin(null); setDesde(0); setEstado(repartir(palabras)); };
  const cambiar = () => { playClick(); alCambiarUnidad(); };

  /* ---------- teclado ---------- */
  const teclas = React.useRef(null);
  teclas.current = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (hoja === "color" && /^[1-4]$/.test(e.key)) { e.preventDefault(); elegirColor(PALOS[e.key - 1]); return; }
    if (hoja) return;
    const enBoton = e.target.closest?.("button, a") && !e.target.closest?.(".jt34-uno-mano");
    const mover = (n) => {
      e.preventDefault();
      const i = mano.findIndex((c) => c.id === elegida), j = i < 0 ? (n > 0 ? 0 : mano.length - 1) : (i + n + mano.length) % mano.length;
      setElegida(mano[j]?.id);
      verCarta(j);
      caja.current?.querySelector(`[data-carta="${mano[j]?.id}"]`)?.focus({ preventScroll: true });
    };
    const t = e.key.toLowerCase();
    if (e.key === "ArrowRight") mover(1);
    else if (e.key === "ArrowLeft") mover(-1);
    else if (e.key === "ArrowDown" && d.mano.filas > 1) mover(d.mano.porFila);
    else if (e.key === "ArrowUp" && d.mano.filas > 1) mover(-d.mano.porFila);
    else if ((e.key === "Enter" || e.key === " ") && !enBoton && cartaElegida) { e.preventDefault(); tirar(cartaElegida); }
    else if (t === "r") robarCarta();
    else if (t === "o") oir((cartaElegida || cima).voz);
    else if (t === "p") setHoja("palabras");
    else if (t === "h" || t === "?") setHoja("ayuda");
  };
  React.useEffect(() => {
    const alPulsar = (e) => teclas.current(e);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);

  /* ---------- dedo y ratón: tocar levanta, volver a tocar tira; o se agarra la carta y se lanza al disco ---------- */
  const toque = React.useRef(null), soltada = React.useRef(0), conDedo = React.useRef(false);
  const sitio = (e) => { const r = caja.current.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const cartaEn = (e) => {
    const { x, y } = sitio(e);
    for (let i = mano.length - 1; i >= 0; i--) { const h = d.mano.cartas[i]; if (Math.abs(x - h.x) <= h.w / 2 && Math.abs(y - h.y) <= h.h / 2) return mano[i]; }
    return null;
  };
  const sobreMesa = (p) => p.y < d.mano.y - (d.bajo ? 4 : 18);
  const dedo = {
    // El foco que el navegador da después de un toque elegiría la carta que acaba de ocupar ese hueco
    onMouseDown: (e) => { if (conDedo.current) e.preventDefault(); },
    onPointerDown: (e) => {
      conDedo.current = e.pointerType !== "mouse";
      if (e.button) return;
      const raton = e.pointerType === "mouse", c = cartaEn(e);
      if (!c) return;
      toque.current = { raton, x: e.clientX, y: e.clientY, desde: d.mano.desliza?.desde || 0, previa: elegida, carta: c };
      if (!raton) { e.currentTarget.setPointerCapture?.(e.pointerId); setElegida(c.id); }
    },
    onPointerMove: (e) => {
      const t = toque.current;
      if (!t) return;
      const q = d.mano.desliza, dx = e.clientX - t.x, sube = t.y - e.clientY;
      if (!t.lleva && !t.arrastra && modo === "3d" && miTurno && !hoja && (sube > 22 || (t.raton && Math.hypot(dx, sube) > 9))) { t.lleva = true; e.currentTarget.setPointerCapture?.(e.pointerId); setElegida(t.carta.id); }
      if (t.lleva) {
        const p = sitio(e), encima = sobreMesa(p) && jugables.has(t.carta.id);
        mesa.current?.arrastrar(t.carta.id, p.x, p.y - (t.raton ? 0 : d.mano.h * 0.3));
        setLleva((v) => (v?.id === t.carta.id && v.encima === encima ? v : { id: t.carta.id, encima }));
        return;
      }
      if (t.raton || sube > 22) return;
      if (q) {
        // Mano que no cabe: arrastrar de lado la desliza
        if (!t.arrastra && Math.abs(dx) > 18) { t.arrastra = true; setElegida(null); }
        if (t.arrastra) setDesde(Math.max(0, Math.min(q.max, t.desde - Math.round(dx / q.paso))));
        return;
      }
      const c = cartaEn(e);
      if (c && c.id !== t.carta.id) { t.carta = c; t.previa = null; setElegida(c.id); }
    },
    onPointerUp: (e) => {
      const t = toque.current;
      toque.current = null;
      if (!t) return;
      if (t.lleva) {
        soltada.current = Date.now();
        const fuera = sobreMesa(sitio(e));
        setLleva(null);
        if (!fuera || !jugables.has(t.carta.id) || t.carta.color === "wild") mesa.current?.soltar();
        if (fuera) tirar(t.carta);
        return;
      }
      if (!t.raton && !t.arrastra && (t.y - e.clientY > 44 || t.previa === t.carta.id)) tirar(t.carta);
    },
    onPointerCancel: () => { if (toque.current?.lleva) { mesa.current?.soltar(); setLleva(null); } toque.current = null; },
  };
  // El paisaje mira un poco hacia el ratón
  const alMirar = (e) => { if (e.pointerType !== "mouse") return; const x = (e.clientX / window.innerWidth) * 2 - 1, y = 1 - (e.clientY / window.innerHeight) * 2; mundo.current?.mirar(x, y); mesa.current?.mirar(x, y); };
  // En el móvil, inclinarlo mueve el paisaje de las cartas (donde el sistema lo da sin pedir permiso)
  React.useEffect(() => {
    if (menosMovimiento() || !window.matchMedia?.("(pointer: coarse)").matches || typeof window.DeviceOrientationEvent?.requestPermission === "function") return undefined;
    let base = null, antes = 0, ux = 0, uy = 0;
    const alInclinar = (e) => {
      if (e.gamma == null || e.timeStamp - antes < 60) return;
      base ||= { g: e.gamma, b: e.beta }; base.g += (e.gamma - base.g) * 0.02; base.b += (e.beta - base.b) * 0.02;
      const tope = (v) => Math.max(-1, Math.min(1, v / 16)), x = tope(e.gamma - base.g), y = tope(base.b - e.beta);
      if (Math.abs(x - ux) + Math.abs(y - uy) < 0.08) return; // quieto en la mano no gasta
      antes = e.timeStamp; ux = x; uy = y; mesa.current?.mirar(x, y); mundo.current?.mirar(x, y);
    };
    window.addEventListener("deviceorientation", alInclinar);
    return () => window.removeEventListener("deviceorientation", alInclinar);
  }, []);

  const [cara, frase, fraseZh] = fraseMono(estado);
  const s = estado.suceso;
  const sinJugada = miTurno && jugables.size === 0;
  const valeElegida = cartaElegida && jugables.has(cartaElegida.id);
  const noEncaja = miTurno && !!cartaElegida && !valeElegida;
  const pos = (c) => (c ? { left: c.x, top: c.y, width: c.w, height: c.h } : undefined);
  // La palabra salta de la carta (mesa 3D) y, al posarse, esta tarjeta toma el relevo en el mismo píxel
  const despierta = s.tipo === "juega" && !!s.carta.word, enAire = despierta && modo === "3d" && posada !== estado.paso && !menosMovimiento();
  // En el móvil apaisado no hay franja con la carta elegida: se lee en el panel de la palabra
  const tuya = d?.bajo && miTurno && !enAire ? cartaElegida : null, visible = tuya || cima, previa = estado.descarte[estado.descarte.length - 2];
  const estilo = React.useMemo(() => {
    if (!d) return undefined;
    const { palabra, texto, sello, descarte } = d, largo = Math.max(1, (visible.word || "").length) * 0.57;
    const letra = Math.max(texto.minimo, Math.min(texto.letra, texto.w / largo));
    return { "--letra": `${letra}px`, "--sello": `${sello.s}px`, "--texto": `${texto.x}px`, "--dx": `${descarte.x - palabra.x - palabra.w / 2}px`, "--dy": `${descarte.y - palabra.y - palabra.h / 2}px` };
  }, [d, visible]);
  const dosLineas = d && Math.max(1, (visible.word || "").length) * 0.57 * d.texto.letra > d.texto.w + 1;
  const estrecho = (medidas?.W || window.innerWidth) < 600;
  const autor = s.tipo === "juega" ? (s.quien === YO ? ["Tú", "你"] : ["Rey Mono", "美猴王"]) : null;

  return (
    <MarcoPartida titulo="UNO" tituloZh={estrecho ? unidad : "卡牌"} unidad={estrecho ? "" : unidad} alSalir={alSalir} className={`jt34-uno es-${estado.color}`}
      marcadores={<>
        <Dato className="jt34-uno-dato" valor={<Motivo key={estado.color} palo={estado.color} />} es={PALO[estado.color].es} zh={PALO[estado.color].zh} />
        <Dato valor={estado.turnos} es="Turno" zh="回合" />
      </>}
      acciones={<>
        <BotonMarco className="jt34-uno-ancho" etiqueta="Cambiar de unidad · 切换单元" onClick={cambiar}><LayersIcon size={20} aria-hidden="true" /></BotonMarco>
        <BotonMarco className="jt34-uno-ancho" etiqueta="Empezar de nuevo · 重新开始" onClick={nueva}><RotateCcwIcon size={20} aria-hidden="true" /></BotonMarco>
        <BotonMarco className="jt34-uno-libro" etiqueta={`Palabras de la partida: ${estado.vistas.length} · 本局单词`} onClick={() => setHoja("palabras")}>
          <BookOpenIcon size={20} aria-hidden="true" />
        </BotonMarco>
        <BotonMarco etiqueta="Cómo se juega · 玩法" onClick={() => setHoja("ayuda")}><CircleHelpIcon size={20} aria-hidden="true" /></BotonMarco>
      </>}>
      <Mundo ref={mundo} inicial={estado.color} />
      <div ref={caja} className="jt34-uno-campo" data-modo={modo} data-chico={d?.chico ? "si" : undefined} data-junto={d?.chico || d?.bajo ? "si" : undefined} data-pieza={d?.pieza ? "si" : undefined} data-bajo={d?.bajo ? "si" : undefined} data-vuela={enAire ? "si" : undefined} data-turno={miTurno ? "yo" : "mono"} data-fin={estado.fin === MONO ? "mono" : undefined} data-lleva={lleva ? (lleva.encima ? "encima" : "si") : undefined} onPointerMove={alMirar}>
        {d && <img className="jt34-uno-mono" key={cara} data-cara={cara} src={`./mono/${cara}.webp`} alt="" style={{ left: d.mono.x, top: d.mono.y, height: d.mono.h * 1.9, "--h": `${d.mono.h}px` }} />}
        {d && <img className="un-nube" src="./theme/unidades/nube.webp" alt="" style={{ left: d.mono.x, top: d.mono.y + d.mono.h * 1.12, width: d.mono.h * 2.1 }} />}
        <div className="jt34-lienzo jt34-uno-lienzo"><canvas ref={lienzo} aria-hidden="true" /></div>
        {d && modo === "plana" && <UnoPlana estado={estado} d={d} elegida={elegida} jugables={jugables} activa={miTurno} puedeRobar={miTurno} />}
        {/* La cabeza, otra vez por delante: ninguna carta que vuele le tapa la cara */}
        {d && <img className="jt34-uno-mono es-cabeza" key={`c${cara}`} data-cara={cara} src={`./mono/${cara}.webp`} alt="" style={{ left: d.mono.x, top: d.mono.y, height: d.mono.h * 1.9 }} />}
        <canvas ref={capa} className="un-furia" aria-hidden="true" />
        {estado.fin === null && estado.manos.some((m) => m.length === 1) && <i className={`un-tension${estado.manos[MONO].length === 1 ? " es-peligro" : ""}`} aria-hidden="true" />}
        {d && modo !== "cargando" && (
          <>
            <Momentos estado={estado} d={d} />
            {enAire && <div key={`v${estado.paso}`} className="jt34-uno-velo" aria-hidden="true" style={{ "--x": `${d.palabra.x + d.palabra.w / 2}px`, "--y": `${d.palabra.y + d.palabra.h / 2}px`, "--rx": `${d.palabra.w * 0.95}px`, "--ry": `${d.palabra.h * 1.7}px` }} />}
            <div className={`jt34-uno-placa${estado.turno === MONO && estado.fin === null ? " es-turno" : ""}`} style={{ left: d.placa.x, top: d.placa.y, width: d.placa.w }}>
              <p><b>Rey Mono</b> <span>美猴王</span> <em aria-label={`${estado.manos[MONO].length} cartas · 张牌`}>{estado.manos[MONO].length}</em></p>
              <p key={estado.paso} className={`jt34-uno-globo${despierta ? " es-luego" : ""}`} role="status">{frase}<span>{fraseZh}</span></p>
            </div>

            <button type="button" className="jt34-uno-mazo" disabled={!miTurno} onClick={robarCarta} aria-label={`Robar una carta del mazo (quedan ${estado.mazo.length}) · 抽牌`}
              style={{ left: d.mazo.x - d.wc / 2, top: d.mazo.y - d.wc * 0.62, width: d.wc, height: d.wc * 1.24 }}>
              <span style={d.cuentaCorre ? { marginLeft: d.cuentaCorre } : undefined}>{estado.mazo.length} cartas <i>张牌</i></span>
            </button>
            {d.color && <p className="jt34-uno-color" style={{ left: d.color.x, top: d.color.y }}><Motivo palo={estado.color} /><b>{PALO[estado.color].es}</b> {PALO[estado.color].zh}</p>}

            <section className="jt34-uno-palabra" style={{ ...pos(d.palabra), ...estilo }} aria-label={tuya ? "Tu carta · 你的牌" : "Palabra en la mesa · 桌上的单词"} aria-live="polite">
              {enAire && previa && (
                <div key={`a${previa.id}`} className="jt34-uno-tarjeta es-seva" aria-hidden="true">
                  <i className="jt34-uno-papel" /><div className="jt34-uno-texto"><b lang="es">{previa.word}</b><span>{previa.translation}</span></div>
                </div>
              )}
              <div key={`p${visible.id}`} className={`jt34-uno-tarjeta${enAire ? " es-enaire" : despierta && !tuya ? " es-posada" : ""}${tuya ? ` es-tuya es-${tuya.color}` : ""}`}>
                <i className="jt34-uno-papel" />
                <span className="jt34-uno-sello" aria-hidden="true">{tuya?.color === "wild" ? <StarIcon /> : <Motivo palo={tuya ? tuya.color : estado.color} />}</span>
                <div className="jt34-uno-texto">
                  {(d.palabra.h > 95 || (d.bajo && !dosLineas)) && <small>{tuya ? <>Tu carta · 你的牌</> : autor ? <>{autor[0]} · {autor[1]}</> : <>En la mesa · 桌上的牌</>}</small>}
                  <b lang="es">{visible.word}</b>
                  <span>{visible.translation}</span>
                </div>
                <button type="button" onClick={() => oir(visible.voz)} disabled={!soundEnabled} aria-label={`Oír «${visible.word}» · 听发音`} title="Oír · 听"><Volume2Icon size={24} aria-hidden="true" /></button>
              </div>
            </section>
            {d.lista && estado.vistas.length > 0 && (
              <section className="jt34-uno-lista" style={{ ...pos(d.lista), }} aria-label="Últimas palabras · 最近的单词">
                <h2>Palabras <span>单词 · {estado.vistas.length}</span></h2>
                <ul>{estado.vistas.slice(-d.lista.filas).reverse().map((v) => <li key={v.es}><button type="button" disabled={!soundEnabled} onClick={() => oir(v.voz)} aria-label={`Oír «${v.es}» · 听发音`}><b lang="es">{v.es}</b><span>{v.zh}</span></button></li>)}</ul>
              </section>
            )}

            <div className={`jt34-uno-estado${noEncaja ? " es-no" : miTurno ? " es-mio" : ""}`} key={aviso} data-aviso={aviso > 0 && noEncaja ? "si" : undefined} style={pos(d.estado)} role="status">
              <strong>{estado.fin !== null ? <>Fin <span>结束</span></> : noEncaja ? <>No encaja <span>不能出</span></> : miTurno ? <>Tu turno <span>你的回合</span></> : <>Espera <span>请等待</span></>}</strong>
              {!d.bajo && (cartaElegida && miTurno ? (
                <p><Renglon como="b" key={cartaElegida.id} lang="es">{cartaElegida.word}</Renglon> <Renglon key={`z${cartaElegida.id}`}>{cartaElegida.translation}</Renglon></p>
              ) : (
                <p>{estado.fin !== null ? (estado.fin === YO ? <>Te has quedado sin cartas <span>你的牌出完了</span></> : <>El Rey Mono se ha quedado sin cartas <span>美猴王的牌出完了</span></>) : !miTurno ? <>Juega el Rey Mono <span>美猴王出牌</span></> : sinJugada ? <>Ninguna encaja: roba <span>没有能出的牌，请抽牌</span></> : d.mano.desliza ? <>Desliza: tienes {mano.length} cartas <span>左右滑动，你有{mano.length}张牌</span></> : <>Mismo color, número o signo <span>同色、同数或同符号</span></>}</p>
              ))}
              {!d.bajo && cartaElegida && miTurno && <button type="button" disabled={!soundEnabled} onClick={() => oir(cartaElegida.voz)} aria-label={`Oír «${cartaElegida.word}» · 听发音`}><Volume2Icon size={20} aria-hidden="true" /></button>}
              {!d.bajo && d.mano.desliza && !(cartaElegida && miTurno) && <BotonMas q={d.mano.desliza} alPasar={pasarMano} />}
            </div>
            {d.bajo && d.mano.desliza && <div className="jt34-uno-mas" style={{ right: 8, top: d.estado.y, width: d.estado.w, height: d.estado.h }}><BotonMas q={d.mano.desliza} alPasar={pasarMano} texto /></div>}

            <div className="jt34-uno-mano" role="group" aria-label={`Tus cartas: ${mano.length} · 你的牌`} {...dedo} onPointerLeave={(e) => e.pointerType === "mouse" && !hoja && !toque.current?.lleva && setElegida(null)}>
              {mano.map((c, i) => {
                const h = d.mano.cartas[i];
                return h && (
                  <button key={c.id} type="button" data-carta={c.id} tabIndex={c.id === elegida || (!cartaElegida && i === 0) ? 0 : -1} aria-disabled={!jugables.has(c.id)}
                    aria-label={`${nombreCarta(c)}${c.word ? `: ${c.word}, ${c.translation}` : ""}${miTurno ? (jugables.has(c.id) ? " · se puede jugar · 可以出" : " · no encaja · 不能出") : ""}`}
                    style={{ left: h.x - h.w / 2, top: h.y - h.h / 2, width: h.w, height: h.h, zIndex: i }}
                    onPointerEnter={(e) => e.pointerType === "mouse" && !hoja && !toque.current?.lleva && setElegida(c.id)} onFocus={() => setElegida(c.id)}
                    onClick={(e) => { if (e.nativeEvent.pointerType !== "touch" && e.nativeEvent.pointerType !== "pen" && Date.now() - soltada.current > 250) tirar(c); }} />
                );
              })}
            </div>

            <div className={`jt34-uno-botones${d.botones.lados ? " es-lados" : ""}`} style={d.botones.lados ? { left: d.bajo ? 0 : d.botones.x, width: d.botones.ancho, top: d.botones.y, "--lado": `${d.botones.w}px` } : { left: d.botones.x, width: d.botones.w, top: d.botones.y }}>
              <BotonPartida tono={sinJugada ? "oro" : "papel"} disabled={!miTurno} onClick={robarCarta}><PlusIcon size={20} aria-hidden="true" /> <span>Robar <i>抽牌</i></span></BotonPartida>
              <BotonPartida tono={valeElegida ? "oro" : "papel"} disabled={!valeElegida} onClick={() => tirar(cartaElegida)}>{valeElegida && <HandIcon size={20} aria-hidden="true" />} <span>{valeElegida ? <>Jugar <i>出牌</i></> : !miTurno ? <>Jugar <i>出牌</i></> : noEncaja ? <>No encaja <i>不能出</i></> : sinJugada ? <>Ninguna encaja <i>没有可出的牌</i></> : <>{d.bajo ? "Elige carta" : "Elige una carta"} <i>请选牌</i></>}</span></BotonPartida>
            </div>
          </>
        )}
      </div>

      {hoja === "color" && <HojaColor mano={mano} comodin={comodin} alElegir={elegirColor} alCerrar={cancelarColor} />}
      {hoja === "palabras" && (
        <HojaPartida titulo="Palabras de la partida" tituloZh="本局单词" alCerrar={() => setHoja(null)}>
          {estado.vistas.length ? <ListaPalabras vistas={estado.vistas} oir={oir} mudo={!soundEnabled} /> : <p>Aquí aparecerán las palabras de las cartas que se jueguen. <span lang="zh">打出的牌上的单词会显示在这里。</span></p>}
        </HojaPartida>
      )}
      {hoja === "ayuda" && <HojaAyuda alCerrar={() => setHoja(null)} alReiniciar={nueva} alCambiar={cambiar} />}
      {hoja === "final" && <HojaFinal estado={estado} oir={oir} mudo={!soundEnabled} alRepetir={nueva} alCambiar={cambiar} alSalir={alSalir} />}
    </MarcoPartida>
  );
}

/** Con más cartas de las que caben, pasa a las siguientes (y vuelve al principio). */
function BotonMas({ q, alPasar, texto }) {
  const vuelve = q.desde >= q.max, Flecha = vuelve ? ChevronLeftIcon : ChevronRightIcon;
  return <button type="button" onClick={alPasar} aria-label={vuelve ? "Ver las primeras cartas · 看前面的牌" : "Ver más cartas · 看后面的牌"}>{texto && <span>Más cartas <i>更多牌</i></span>}<Flecha size={22} aria-hidden="true" /></button>;
}

function ListaPalabras({ vistas, oir, mudo }) {
  return (
    <ul className="jt34-uno-vistas">
      {vistas.map((v) => (
        <li key={v.es + v.zh}>
          <span><b lang="es">{v.es}</b> {v.zh}</span>
          <button type="button" className="jt34-icono" disabled={mudo} onClick={() => oir(v.voz)} aria-label={`Oír «${v.es}» · 听发音`}><Volume2Icon size={20} aria-hidden="true" /></button>
        </li>
      ))}
    </ul>
  );
}

function HojaColor({ mano, comodin, alElegir, alCerrar }) {
  return (
    <HojaPartida titulo="Elige un color" tituloZh="选择颜色" alCerrar={alCerrar} className="jt34-uno-hojacolor">
      <div className="jt34-uno-fichas">
        {PALOS.map((p, i) => {
          const tengo = mano.filter((c) => c.color === p && c.id !== comodin?.id).length;
          return (
            <button key={p} type="button" className={`jt34-uno-ficha un-ventana es-${p}`} style={{ "--i": i, backgroundImage: `linear-gradient(rgba(20, 4, 10, .04) 34%, rgba(20, 4, 10, .82) 78%), url(./juegos/uno/carta-${p}.webp)` }} onClick={() => alElegir(p)}>
              <Motivo palo={p} />
              <b>{PALO[p].es} <span>{PALO[p].zh}</span></b>
              <em>{PALO[p].lugar} <span>{PALO[p].lugarZh}</span></em>
              <small><span>Tienes {tengo}</span><i> · </i><span>你有{tengo}张</span></small>
            </button>
          );
        })}
      </div>
    </HojaPartida>
  );
}

function HojaAyuda({ alCerrar, alReiniciar, alCambiar }) {
  const mas = useFilasEnteras(".jt34-uno-hojaayuda", ".jt34-uno-ayuda p, .jt34-uno-palos > span, dt, dd, .jt34-uno-teclas li");
  return (
    <HojaPartida titulo="Cómo se juega" tituloZh="玩法" alCerrar={alCerrar} ancha className="jt34-uno-hojaayuda"
      acciones={<>
        {mas && <small className="jt34-uno-sigue" data-fin={mas === "fin" ? "si" : undefined}>Desliza para ver más · 往下滑</small>}
        <BotonPartida tono="hueco" onClick={alReiniciar}><RotateCcwIcon size={18} aria-hidden="true" /> Empezar de nuevo · 重新开始</BotonPartida>
        <BotonPartida tono="hueco" onClick={alCambiar}><LayersIcon size={18} aria-hidden="true" /> Cambiar de unidad · 切换单元</BotonPartida>
      </>}>
      <div className="jt34-uno-ayuda">
        <p><b>Quédate sin cartas antes que el Rey Mono.</b> En tu turno, juega una carta del mismo color, número o signo que la de la mesa. Si no tienes, roba una.<span>比美猴王先出完手里的牌。轮到你时，打出与桌上颜色、数字或符号相同的牌；没有就抽一张。</span></p>
        <p>El color en juego es el mundo donde estáis: cada carta de otro color os lleva al suyo.<span>桌上的颜色就是你们所在的世界：打出别的颜色，就会去那个世界。</span></p>
        <div className="jt34-uno-palos">{PALOS.map((p) => <span key={p} className={`es-${p}`}><Motivo palo={p} /><span><b>{PALO[p].es} {PALO[p].zh}</b> <small>{PALO[p].lugar} {PALO[p].lugarZh}</small></span></span>)}</div>
        <dl>
          <dt><span className="jt34-uno-signos"><BanIcon size={20} aria-hidden="true" /><RepeatIcon size={20} aria-hidden="true" /></span>Salto y cambio de sentido</dt><dd>Vuelves a jugar tú. <span>跳过 / 反转：你再出一次。</span></dd>
          <dt>+2</dt><dd>El rival roba dos y tú repites. <span>对手抽两张，你再出一次。</span></dd>
          <dt>Comodín</dt><dd>Vale siempre: eliges el color. <span>万能牌：随时可出，由你选颜色。</span></dd>
          <dt>+4</dt><dd>Eliges color, el rival roba cuatro y repites. <span>你选颜色，对手抽四张，你再出一次。</span></dd>
        </dl>
        <p>Agarra una carta y lánzala a la mesa. O tócala para leerla y tócala otra vez (o pulsa «Jugar») para tirarla.<span>按住牌拖到桌上打出；也可以点一下查看，再点一次（或按「出牌」）打出。</span></p>
        <ul className="jt34-uno-teclas">
          {[["← →", "elegir · 选牌"], ["Intro", "jugar · 出牌"], ["R", "robar · 抽牌"], ["O", "oír · 听"], ["P", "palabras · 单词"], ["1 2 3 4", "color · 颜色"], ["H", "ayuda · 帮助"]].map(([k, t]) => <li key={k}>{k.split(" ").map((q) => <kbd key={q}>{q}</kbd>)} {t}</li>)}
        </ul>
      </div>
    </HojaPartida>
  );
}

function HojaFinal({ estado, oir, mudo, alRepetir, alCambiar, alSalir }) {
  const gana = estado.fin === YO, estrellas = estrellasDe(estado);
  React.useEffect(() => { document.querySelector(".jt34-uno-final .jt34-boton--oro")?.focus({ preventScroll: true }); }, []);
  // La lista acaba siempre en una fila entera, no cortada por los botones
  const hayMas = useFilasEnteras(".jt34-uno-final", ".jt34-uno-vistas li, .jt34-uno-honor", ".jt34-uno-vistas");
  return (
    <HojaPartida titulo={gana ? "¡Victoria!" : "Gana el Rey Mono"} tituloZh={gana ? "胜利！" : "美猴王获胜"} ancha className={`jt34-uno-final${gana ? " es-victoria" : ""}`}
      acciones={<>
        <BotonPartida tono="oro" onClick={alRepetir}><RotateCcwIcon size={20} aria-hidden="true" /> <span>Otra partida <i>再来一局</i></span></BotonPartida>
        <BotonPartida tono="papel" onClick={alCambiar}><LayersIcon size={20} aria-hidden="true" /> <span>Otra unidad <i>其他单元</i></span></BotonPartida>
        <BotonPartida tono="papel" onClick={alSalir}><GamepadIcon size={20} aria-hidden="true" /> <span>Otro juego <i>其他游戏</i></span></BotonPartida>
      </>}>
      <div className="jt34-uno-honor" style={{ backgroundImage: `linear-gradient(100deg, rgba(40, 6, 14, .1), rgba(40, 6, 14, .82) 46%), url(${rutaMundo(estado.color, false)})` }}>
        <img src={`./mono/${gana ? "guino" : "trofeo"}.webp`} alt="" />
        <div>
          <p className="jt34-uno-estrellas" role="img" aria-label={`${estrellas} de 3 estrellas · ${estrellas} 颗星`}>{[0, 1, 2].map((i) => <StarIcon key={i} className={i < estrellas ? "es-llena" : ""} style={{ "--i": i }} aria-hidden="true" />)}</p>
          <dl>
            <div><dd>{estado.turnos}</dd><dt>Turnos <span>回合</span></dt></div>
            <div><dd>{estado.vistas.length}</dd><dt>Palabras <span>单词</span></dt></div>
            <div><dd>100</dd><dt>{gana ? "Puntos" : "Puntos del Mono"} <span>{gana ? "得分" : "猴王得分"}</span></dt></div>
          </dl>
        </div>
      </div>
      {estado.vistas.length > 0 && <>
        <h3>Palabras de la partida <span>本局单词 · {estado.vistas.length}</span>{hayMas && <small>Desliza para ver más · 往下滑</small>}</h3>
        <ListaPalabras vistas={estado.vistas} oir={oir} mudo={mudo} />
      </>}
    </HojaPartida>
  );
}
