// Pinball del dragón · 龙之弹球 — la máquina muestra una palabra en chino, la dice en español y hay que darle con la
// bola a la placa que la lleva escrita. Placa equivocada = la bola se rompe y se pierde.
// Reparto: pinballMotor.js (física y puntos) · pinballMaquina3d.js + pinballDragon3d.js (la máquina en 3D, trozo aparte)
// · pinballPintor2d.js (mesa plana sin WebGL) · pinballPantallas.jsx (marcador, entrada, pausa, final) · esta página
// lleva las rondas, los controles y el sonido.
import * as React from "react";
import { useLocation, useNavigate } from "react-router";
import { ChevronLeftIcon, ChevronRightIcon, CircleHelpIcon, PauseIcon, PlayIcon } from "lucide-react";
import { ElegirUnidadJuego } from "../../components/juegos/ElegirUnidadJuego.jsx";
import { puede3d } from "../../components/tres/index.jsx";
import { vocabularioJuego, todasLasPalabras } from "../../lib/vocabularioJuegos.js";
import { speak, speakWait } from "../../components/lesson/fx.js";
import { useSound } from "../../lib/sound.jsx";
import { addXp } from "../../lib/gamification.js";
import { BotonMarco, MarcoPartida } from "./tablero/MarcoPartida.jsx";
import { MotorPinball, ALTO, ANCHO } from "./pinballMotor.js";
import { Pintor2D } from "./pinballPintor2d.js";
import { pintarFeria } from "./pinballFeria.js";
import { TIEMPOS, pintarAliento } from "./pinballMomento.js";
import { Aliento, Entrada, Final, Marcador, Pausa, Reglas, Subida, Tira } from "./pinballPantallas.jsx";
import "../../styles/v34-juegos-tablero-pinball.css";

const ACIERTOS_POR_NIVEL = 4;

// ---------- Utilidades ----------
const limpiar = (t) => String(t ?? "").replace(/\s+/g, " ").trim();
const normal = (t) => limpiar(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const tieneChino = (t) => /[一-鿿]/.test(String(t || ""));
function barajar(lista) {
  const c = [...lista];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}
function distancia(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m || !n) return Math.max(m, n);
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
const parecido = (a, b) => {
  const x = normal(a);
  const y = normal(b);
  let d = distancia(x, y) / Math.max(x.length, y.length);
  if (x[0] === y[0]) d -= 0.12;
  if (x.split(" ")[0] === y.split(" ")[0] && x.includes(" ")) d -= 0.1; // mismo artículo
  if (Math.abs(x.length - y.length) <= 2) d -= 0.06;
  return d;
};

function configNivel(nivel) {
  if (nivel <= 1) return { n: 3, similar: false, movil: false, velocidad: 0 };
  if (nivel === 2) return { n: 4, similar: false, movil: false, velocidad: 0 };
  if (nivel === 3) return { n: 4, similar: true, movil: false, velocidad: 0 };
  if (nivel === 4) return { n: 5, similar: true, movil: true, velocidad: 0.9 };
  return { n: 6, similar: true, movil: true, velocidad: Math.min(1.9, 1.15 + (nivel - 5) * 0.15) };
}

function construirPalabras(contenido) {
  const vistas = new Set();
  const lista = [];
  for (const v of contenido.vocabulario || []) {
    const es = limpiar(v.espanol).replace(/\s*\(.*?\)\s*/g, " ").trim();
    const zh = limpiar(v.chino);
    if (!es || !zh || es.length > 22 || !tieneChino(zh) || vistas.has(normal(es))) continue;
    vistas.add(normal(es));
    lista.push({ es, zh });
  }
  const relleno = [];
  // Solo la unidad: otras unidades únicamente si la unidad no llega a 4 palabras (ninguna de las 90 está en ese caso)
  if (lista.length < 4) {
    for (const v of barajar(todasLasPalabras())) {
      const es = limpiar(v.espanol);
      if (!es || es.length > 18 || vistas.has(normal(es)) || !tieneChino(v.chino)) continue;
      vistas.add(normal(es));
      relleno.push({ es, zh: limpiar(v.chino) });
      if (relleno.length >= 24) break;
    }
  }
  return { preguntas: lista.length ? lista : relleno.slice(0, 8), banco: [...lista, ...relleno] };
}

// Pitidos breves de la máquina (linternas, tirachinas, flippers)
let audioCtx = null;
function tono(frec, dur = 0.06, tipo = "square", vol = 0.03) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = tipo;
    o.frequency.value = frec;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur + 0.02);
  } catch {}
}

const capturar = (e) => { try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch {} };

// ---------- Página ----------
export default function PinballDragonPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const numero = Number(new URLSearchParams(location.search).get("m")) || null;
  const contenido = React.useMemo(() => (numero ? vocabularioJuego(numero) : null), [numero]);
  if (!contenido)
    return (
      <ElegirUnidadJuego
        juego={{
          clave: "pinball",
          titulo: "Pinball del dragón",
          tituloZh: "龙之弹球",
          sello: "龙",
          desc: "Escucha la palabra y dale con la bola a la placa correcta.",
          descZh: "听词语，用弹珠击中正确的词牌",
        }}
        onElegir={(n) => navigate(`${location.pathname}?m=${n}`)}
        error={numero ? "Esa unidad no existe · 没有这个单元" : ""}
      />
    );
  return <JuegoPinball key={contenido.numero} contenido={contenido} />;
}

function JuegoPinball({ contenido }) {
  const navigate = useNavigate();
  const sonido = useSound();
  const datos = React.useMemo(() => construirPalabras(contenido), [contenido]);
  const claveRecord = `dele_pinball_record_${contenido.numero}`;
  const [record, setRecord] = React.useState(() => { try { return Number(localStorage.getItem(claveRecord)) || 0; } catch { return 0; } });
  const recordRef = React.useRef(record);

  const [fase, setFase] = React.useState("inicio"); // inicio | jugando | pausa | fin
  const [reglas, setReglas] = React.useState(false);
  const [hud, setHud] = React.useState({ puntos: 0, bolas: 3, mult: 1, combo: 0, enCarril: true });
  const [pregunta, setPregunta] = React.useState(null);
  const [nivel, setNivel] = React.useState(1);
  const [aviso, setAviso] = React.useState(null); // línea de mensajes del marcador
  const [ultima, setUltima] = React.useState(null); // última palabra jugada: { es, zh, bien }
  const [aliento, setAliento] = React.useState(null); // palabra que sopla el dragón
  const [subida, setSubida] = React.useState(null); // letrero de subida de nivel
  const [apagada, setApagada] = React.useState(false); // el marcador, a oscuras entre una palabra y la siguiente
  const [vistas, setVistas] = React.useState([]); // palabras de la partida: { es, zh, bien, mal }
  const [mono, setMono] = React.useState(null);
  const [resultado, setResultado] = React.useState(null);
  const [vozAuto, setVozAuto] = React.useState(true);
  const [pulsado, setPulsado] = React.useState({});
  const [plano, setPlano] = React.useState(() => !puede3d());
  const [sitio, setSitio] = React.useState(null); // dónde caen en pantalla la barra delantera, el fondo y el aliento

  const escena = React.useRef(null);
  const lienzo = React.useRef(null);
  const feria = React.useRef(null);
  const marcador = React.useRef(null);
  const botonLanzar = React.useRef(null);
  const motorRef = React.useRef(null);
  const maquina = React.useRef(null);
  const alientoRef = React.useRef(null);
  const momento = React.useRef(null); // el del acierto en curso: { t, mayor, quieto, pasos }
  const J = React.useRef({ cola: [], nivel: 1, aciertos: 0, pregunta: null, temporizadores: [], voz: null });
  const vivo = React.useRef({});
  vivo.current = { ...sonido, vozAuto, fase, aparte: fase === "inicio" || !!resultado };

  const luego = React.useCallback((fn, ms) => { J.current.temporizadores.push(setTimeout(fn, ms)); }, []);
  const breve = React.useCallback((poner, valor, ms) => {
    const dato = { ...valor, id: Math.random() };
    poner(dato);
    luego(() => poner((x) => (x?.id === dato.id ? null : x)), ms);
  }, [luego]);
  const avisar = React.useCallback((es, zh, tipo = "oro", ms = 1500) => breve(setAviso, { es, zh, tipo }, ms), [breve]);
  const celebrar = React.useCallback((pose) => breve(setMono, { pose }, 1900), [breve]);
  const decir = React.useCallback((texto) => { if (vivo.current.soundEnabled !== false) speak(texto, 0.9); }, []);

  // ---- Rondas ----
  const siguientePregunta = React.useCallback(() => {
    const j = J.current;
    if (!j.cola.length) j.cola = barajar(datos.preguntas).filter((p) => p.es !== j.pregunta?.es);
    if (!j.cola.length) j.cola = barajar(datos.preguntas);
    return j.cola.shift();
  }, [datos]);

  const nuevaRonda = React.useCallback((callada = false) => {
    const motor = motorRef.current;
    if (!motor) return;
    const j = J.current;
    const p = siguientePregunta();
    j.pregunta = p;
    const cfg = configNivel(j.nivel);
    let otras = datos.banco.filter((x) => normal(x.es) !== normal(p.es) && x.zh !== p.zh);
    if (cfg.similar) {
      otras = otras
        .map((x) => ({ x, d: parecido(x.es, p.es) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, Math.max(cfg.n + 2, 6))
        .map((o) => o.x);
    }
    const falsas = barajar(otras).slice(0, cfg.n - 1);
    motor.ponerDianas([{ texto: p.es, zh: p.zh, correcta: true }, ...falsas.map((d) => ({ texto: d.es, zh: d.zh, correcta: false }))], cfg);
    maquina.current?.enseñarCorrecta(false);
    motor.soltar();
    setApagada(false);
    setPregunta(p);
    if (callada || !vivo.current.vozAuto) return;
    // La palabra nueva espera a que el dragón termine de decir la anterior
    const antes = j.voz;
    if (!antes) decir(p.es);
    else Promise.race([antes, new Promise((ok) => setTimeout(ok, 2200))]).then(() => {
      if (J.current === j && j.pregunta === p && vivo.current.fase === "jugando") decir(p.es);
    });
  }, [datos, siguientePregunta, decir]);

  const apuntar = React.useCallback((p, bien) => {
    setUltima({ ...p, bien });
    setVistas((v) => {
      const antes = v.find((x) => x.es === p.es) || { ...p, bien: 0, mal: 0 };
      return [{ ...antes, bien: antes.bien + (bien ? 1 : 0), mal: antes.mal + (bien ? 0 : 1) }, ...v.filter((x) => x.es !== p.es)];
    });
  }, []);

  const pronunciar = React.useCallback((p, ms) => {
    const j = J.current;
    if (vivo.current.soundEnabled === false) return;
    const voz = new Promise((ok) => luego(ok, ms)).then(() => speakWait(p.es, 0.9));
    j.voz = voz;
    voz.finally(() => { if (j.voz === voz) j.voz = null; });
  }, [luego]);

  // ---- El momento del acierto ----
  // Un solo reloj (el de la máquina) mueve al dragón, su fuego, las letras y los pasos que siguen: no se separan aunque caigan fotogramas
  const seguirMomento = React.useCallback((q, boca) => {
    const pasos = J.current.pasos || [];
    while (pasos.length && q.t >= pasos[0][0]) pasos.shift()[1]();
    if (alientoRef.current) pintarAliento(alientoRef.current, q.t, { ...q, boca });
    if (!pasos.length) { momento.current = null; if (maquina.current) maquina.current.momento = null; }
  }, []);
  const olvidarMomento = React.useCallback(() => {
    J.current.pasos = [];
    momento.current = null;
    if (maquina.current) { maquina.current.momento = null; maquina.current.callar = false; }
  }, []);

  // ---- Eventos del motor ----
  // Orden de cada acierto: el dragón sopla la palabra → se recoge → el marcador enciende la siguiente. Nunca hay dos a la vez.
  const alEvento = (ev) => {
    const s = vivo.current, j = J.current, suena = s.soundEnabled !== false;
    switch (ev.tipo) {
      case "linterna":
        if (suena) { tono(560 + Math.random() * 160, 0.09, "triangle", 0.05); tono(1180, 0.05, "sine", 0.018); }
        break;
      case "sling":
        if (suena) tono(330, 0.05, "sawtooth", 0.02);
        break;
      case "flipper":
        if (suena) tono(140, 0.03, "triangle", 0.03);
        break;
      case "carril":
        if (suena) tono(880, 0.08, "sine", 0.04);
        break;
      case "lanzar":
        if (suena) tono(200 + ev.carga * 200, 0.12, "triangle", 0.05);
        break;
      case "rampa":
        if (suena) s.playSpell?.();
        avisar("¡Rampa del dragón! +750", "龙道");
        break;
      case "multiplicador":
        if (suena) s.playSpell?.();
        avisar(`Multiplicador ×${ev.mult}`, "福禄寿 · 倍数提升");
        break;
      case "bolaExtra":
        if (suena) s.playWin?.();
        avisar("¡Bola extra!", ev.motivo === "rampa" ? "三次龙道 · 加一球" : "五连击 · 加一球", "jade", 2000);
        celebrar("poder");
        break;
      case "salvabola":
        avisar("¡Salvabola! Otra vez", "保球 · 再来一次", "jade");
        break;
      case "acierto": {
        if (suena) s.playCorrect?.();
        const p = j.pregunta;
        j.aciertos++;
        const subeNivel = j.aciertos % ACIERTOS_POR_NIVEL === 0;
        if (subeNivel) { j.nivel++; setNivel(j.nivel); if (suena) s.playSpell?.(); }
        const T = TIEMPOS[subeNivel ? "mayor" : "corto"];
        if (maquina.current) maquina.current.despertar(subeNivel);
        else momento.current = { t: 0, mayor: subeNivel, quieto: motorRef.current.reducido, antes: performance.now() };
        pronunciar(p, T.letras);
        motorRef.current.enfriamiento = 3; // las placas viejas ya no cuentan; las nuevas ponen el suyo
        if (maquina.current) maquina.current.callar = true;
        if (subeNivel) { motorRef.current.contener(); setAviso(null); setMono(null); }
        setAliento({ ...p, tipo: "bien", id: Math.random() });
        apuntar(p, true);
        if (subeNivel) breve(setSubida, { nivel: j.nivel }, 1950);
        else if (ev.combo >= 2) avisar(`¡Combo ×${ev.combo}!`, `${ev.combo} 连击`, "jade", 1300);
        if (ev.combo >= 3 && !subeNivel) celebrar(ev.combo >= 5 ? "trofeo" : "feliz");
        const turno = (j.turno = (j.turno || 0) + 1);
        j.pasos = [[T.apaga, () => setApagada(true)], [T.quita, () => setAliento((a) => (a?.tipo === "bien" ? null : a))], [T.ronda, () => { if (j.turno === turno) nuevaRonda(); }]];
        break;
      }
      case "fallo": {
        if (suena) s.playWrong?.();
        const p = j.pregunta;
        if (!p) break;
        const tocada = datos.banco.find((x) => x.es === ev.texto);
        maquina.current?.enseñarCorrecta(true);
        pronunciar(p, 450);
        motorRef.current.enfriamiento = 4;
        breve(setAliento, { ...p, tipo: "mal", tocada, dura: 2100 }, 2100);
        luego(() => setApagada(true), 1850);
        apuntar(p, false);
        j.cola.splice(Math.min(2, j.cola.length), 0, p); // la palabra fallada vuelve un poco más tarde
        const turno = (j.turno = (j.turno || 0) + 1);
        luego(() => { if (j.turno === turno && motorRef.current && !motorRef.current.fin) nuevaRonda(); }, 2180);
        break;
      }
      case "bolaPerdida":
        if (ev.motivo === "desague") {
          if (suena) s.playWrong?.();
          avisar("Bola perdida: lanza otra", "失球 · 再发射一次", "rojo");
        }
        break;
      case "fin": {
        if (suena) s.playLose?.();
        const m = motorRef.current;
        const { puntos, aciertos, fallos } = m;
        const nuevo = puntos > recordRef.current && puntos > 0;
        if (nuevo) {
          recordRef.current = puntos;
          setRecord(puntos);
          try { localStorage.setItem(claveRecord, String(puntos)); } catch {}
        }
        const xp = Math.min(60, aciertos * 4 + Math.floor(puntos / 10000));
        if (xp > 0) addXp(xp);
        setFase("fin");
        luego(() => { setAliento(null); setResultado({ puntos, aciertos, fallos, nivel: j.nivel, xp, nuevo }); maquina.current?.jugar("reposo"); }, 1100);
        break;
      }
      default:
    }
  };
  const alEventoRef = React.useRef(alEvento);
  alEventoRef.current = alEvento;

  // ---- Motor y máquina ----
  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const motor = new MotorPinball({ reducido: !!mq?.matches, alEvento: (e) => alEventoRef.current(e) });
    motor.pausado = true;
    motorRef.current = motor;
    nuevaRonda(true); // la máquina encendida ya enseña palabras de la unidad
    if (import.meta.env.DEV) window.__pinball = motor; // solo para pruebas locales
    const alCambiar = () => { motor.reducido = mq.matches; };
    mq?.addEventListener?.("change", alCambiar);
    const cuadro = setInterval(() => setHud((h) => {
      const n = { puntos: motor.puntos, bolas: motor.bolas, mult: motor.mult, combo: motor.combo, enCarril: motor.bola.enCarril && !motor.lanzada };
      for (const k in n) if (n[k] !== h[k]) return n;
      return h;
    }), 100);
    const oculta = () => { if (document.hidden) pausarRef.current(); };
    document.addEventListener("visibilitychange", oculta);
    return () => {
      motor.detener();
      clearInterval(cuadro);
      mq?.removeEventListener?.("change", alCambiar);
      document.removeEventListener("visibilitychange", oculta);
      for (const t of J.current.temporizadores) clearTimeout(t);
      if (window.__pinball === motor) delete window.__pinball;
    };
  }, [nuevaRonda]);

  const colocarRef = React.useRef(null);
  const sitioRef = React.useRef(null);
  sitioRef.current = sitio;
  const aparte = fase === "inicio" || !!resultado; // máquina a un lado o arriba y texto en su propio sitio
  const cambio = React.useRef(0);
  React.useEffect(() => { cambio.current = performance.now(); colocarRef.current?.(); }, [aparte]);
  const callar = !!aliento;
  React.useEffect(() => { if (maquina.current) maquina.current.callar = callar; }, [callar]);
  React.useEffect(() => {
    const motor = motorRef.current, caja = escena.current;
    let fuera = false, maq = null, pintor = null;
    const colocar = () => {
      const w = caja.clientWidth, h = caja.clientHeight;
      if (!w || !h) return;
      pintarFeria(feria.current);
      const tumbado = h < 480 && w > h;
      const m = marcador.current, alto = m ? m.offsetTop + m.offsetHeight : 0;
      const seguro = parseFloat(getComputedStyle(caja).getPropertyValue("--seguro-abajo")) || 0;
      // Entrada y final: la máquina deja sitio al texto (a la derecha en pantalla ancha, debajo en vertical)
      const lado = vivo.current.aparte && !tumbado, ancha = w >= 1100 && w > h, inicio = vivo.current.fase === "inicio";
      const tope = lado && !ancha && (inicio ? caja.querySelector(".jt34-pinball__entrada h1") : w >= 768 && document.querySelector(".jt34-pinball__fin"));
      const texto = !tope ? 0 : inicio ? h - tope.offsetParent.offsetTop - tope.offsetTop + 18 : tope.offsetHeight + 34;
      if (maq) {
        if (tumbado && inicio) maq.reservar({ arriba: 4, abajo: 4, izq: 64, der: w * 0.48 }, { sinBarra: true });
        else if (tumbado) maq.reservar({ arriba: 6, abajo: 4, izq: m.offsetLeft + m.offsetWidth + 6, der: 128 }, { sinBarra: true });
        else {
          const ms = cambio.current && performance.now() - cambio.current < 700 ? 520 : 0;
          maq.reservar({ arriba: alto + 2, abajo: texto || Math.max(w < 600 ? 4 : 14, seguro), der: lado && ancha ? w * 0.42 : 0 }, { ms });
        }
      } else if (pintor) {
        const libreArriba = tumbado ? 6 : alto + 8, libreAbajo = tumbado ? 6 : texto || 92 + seguro;
        const ancho = Math.floor(Math.min(tumbado ? w - (inicio ? w * 0.48 + 64 : 340) : w - 12, ((h - libreArriba - libreAbajo) * ANCHO) / ALTO));
        pintor.medir(ancho, Math.min(2, window.devicePixelRatio || 1));
        const altoMesa = (ancho * ALTO) / ANCHO, x = tumbado && inicio ? 64 + (w * 0.52 - 64 - ancho) / 2 : ((lado && ancha ? w * 0.58 : w) - ancho) / 2;
        lienzo.current.style.left = `${x}px`;
        lienzo.current.style.top = `${libreArriba}px`;
        const barra = Math.max(ancho, Math.min(w - 16, 420));
        setSitio({ frente: { x: x + (ancho - barra) / 2, y: libreArriba + altoMesa + 46, ancho: barra }, fondo: { x, y: libreArriba, ancho }, palabra: { x: x + ancho * 0.5, y: libreArriba + altoMesa * 0.943, alto: altoMesa * 0.057 + 6, ancho: ancho * 0.94 }, letrero: { x: x + ancho / 2, y: libreArriba + altoMesa * 0.22 } });
      }
    };
    colocarRef.current = colocar;
    const poner2d = () => {
      pintor = new Pintor2D(lienzo.current, motor);
      motor.iniciar(() => {
        pintor.pintar();
        // Sin 3D no hay dragón que se mueva: las letras bajan del suyo, pintado en la mesa, con este mismo bucle
        const q = momento.current, ya = performance.now();
        if (!q) return;
        if (!motor.pausado) q.t += Math.min(250, ya - q.antes);
        q.antes = ya;
        const e = sitioRef.current;
        if (e) seguirMomento(q, { x: e.palabra.x, y: e.palabra.y - e.fondo.ancho * 0.5 });
      });
      colocar();
    };
    if (plano) poner2d();
    else {
      motor.corriendo = true;
      import("./pinballMaquina3d.js").then(({ MaquinaPinball }) => {
        if (fuera) return;
        maq = maquina.current = new MaquinaPinball(lienzo.current, motor, { alColocar: setSitio });
        maq.alMomento = seguirMomento;
        if (import.meta.env.DEV) window.__maquina = maq;
        colocar();
        maq.jugar(vivo.current.fase === "jugando" ? "juego" : "reposo");
      }).catch((e) => { console.warn("Pinball: sin 3D, mesa plana", e); if (!fuera) { motor.corriendo = false; setPlano(true); } });
    }
    const ro = new ResizeObserver(colocar);
    ro.observe(caja);
    if (marcador.current) ro.observe(marcador.current);
    return () => { fuera = true; ro.disconnect(); motor.detener(); maq?.destruir(); maquina.current = null; };
  }, [plano]);

  // ---- Empezar, pausar, seguir ----
  const ponerEnMarcha = React.useCallback((si) => {
    const m = motorRef.current;
    m.pausado = !si;
    if (!si) { m.flipper(-1, false); m.flipper(1, false); m.cargando = false; setPulsado({}); }
    setFase(si ? "jugando" : "pausa");
    vivo.current.fase = si ? "jugando" : "pausa";
    maquina.current?.jugar(si ? "juego" : "quieto");
  }, []);
  const pausar = React.useCallback(() => { if (vivo.current.fase === "jugando") ponerEnMarcha(false); }, [ponerEnMarcha]);
  const pausarRef = React.useRef(pausar);
  pausarRef.current = pausar;
  const seguir = React.useCallback(() => { if (vivo.current.fase === "pausa") ponerEnMarcha(true); }, [ponerEnMarcha]);
  const empezar = React.useCallback(() => {
    for (const t of J.current.temporizadores) clearTimeout(t);
    olvidarMomento();
    J.current = { cola: [], nivel: 1, aciertos: 0, pregunta: null, temporizadores: [], voz: null };
    setNivel(1); setResultado(null); setVistas([]); setUltima(null); setAliento(null); setAviso(null); setSubida(null); setApagada(false); setMono(null); setReglas(false);
    motorRef.current.reiniciarPartida();
    ponerEnMarcha(true);
    nuevaRonda();
    vivo.current.playClick?.();
  }, [nuevaRonda, ponerEnMarcha, olvidarMomento]);

  // ---- Teclado ----
  React.useEffect(() => {
    const teclas = (e) => {
      const m = motorRef.current, k = e.key.toLowerCase(), abajo = e.type === "keydown", f = vivo.current.fase;
      if (!m || document.querySelector(".jt34-velo")) return; // con una hoja abierta manda la hoja
      const mando = e.target.closest?.("button, a");
      const enMando = mando && !mando.dataset.pala && mando.matches(":focus-visible");
      if ((k === "enter" || k === " ") && enMando) return; // Intro y espacio sobre un botón enfocado lo pulsan
      if (f === "inicio") {
        if (abajo && !e.repeat && (k === "enter" || k === " ")) { e.preventDefault(); empezar(); }
        return;
      }
      if (f !== "jugando") return;
      const accion = { arrowleft: "izq", z: "izq", shift: "izq", arrowright: "der", m: "der", "/": "der", " ": "lanzar", arrowdown: "lanzar", enter: "lanzar" }[k];
      if (accion) {
        e.preventDefault();
        if (!e.repeat) mover(accion, abajo);
      } else if (abajo && (k === "p" || k === "escape")) {
        e.preventDefault();
        e.stopPropagation();
        pausar();
      } else if (abajo && k === "o" && J.current.pregunta) decir(J.current.pregunta.es);
    };
    window.addEventListener("keydown", teclas, true);
    window.addEventListener("keyup", teclas, true);
    return () => { window.removeEventListener("keydown", teclas, true); window.removeEventListener("keyup", teclas, true); };
  }, [empezar, pausar, decir]);

  /** Acciona una pala o el lanzador; sirve igual para teclas, botones y toques en la mesa. */
  function mover(cual, abajo) {
    const m = motorRef.current;
    if (!m || (abajo && vivo.current.fase !== "jugando")) return;
    if (cual === "lanzar") m.cargar(abajo);
    else m.flipper(cual === "izq" ? -1 : 1, abajo);
    setPulsado((t) => (!!t[cual] === abajo ? t : { ...t, [cual]: abajo }));
    if (abajo) navigator.vibrate?.(8);
  }

  // Medidor de fuerza: sigue la carga del émbolo mientras se mantiene
  React.useEffect(() => {
    if (!pulsado.lanzar) { botonLanzar.current?.style.setProperty("--carga", 0); return; }
    let raf;
    const paso = () => { botonLanzar.current?.style.setProperty("--carga", motorRef.current?.carga.toFixed(3) || 0); raf = requestAnimationFrame(paso); };
    paso();
    return () => cancelAnimationFrame(raf);
  }, [pulsado.lanzar]);

  // ---- Dedos: cada mitad de la mesa es una pala; se recuerda qué dedo tocó qué lado ----
  const dedos = React.useRef(new Map());
  const alTocar = (e) => {
    if (vivo.current.fase !== "jugando" || e.pointerType === "mouse" || e.target.closest("button")) return;
    capturar(e);
    const caja = escena.current.getBoundingClientRect(), x = e.clientX - caja.left, y = e.clientY - caja.top, m = motorRef.current;
    const enCarril = m.bola.enCarril && !m.lanzada && sitio && x > sitio.frente.x + sitio.frente.ancho * 0.82 && y > caja.height * 0.4;
    const cual = enCarril ? "lanzar" : x < caja.width / 2 ? "izq" : "der";
    dedos.current.set(e.pointerId, cual);
    mover(cual, true);
  };
  const alSoltar = (e) => {
    const cual = dedos.current.get(e.pointerId);
    if (!cual) return;
    dedos.current.delete(e.pointerId);
    if (![...dedos.current.values()].includes(cual)) mover(cual, false);
  };
  const pala = (cual) => ({
    type: "button",
    "data-pala": cual,
    className: `jt34-pinball__${cual === "lanzar" ? "lanzar" : "pala"}${pulsado[cual] ? " es-pulsado" : ""}`,
    onPointerDown: (e) => { e.preventDefault(); capturar(e); mover(cual, true); },
    onPointerUp: () => mover(cual, false),
    onPointerCancel: () => mover(cual, false),
    onContextMenu: (e) => e.preventDefault(),
  });

  const etiqueta = `U${contenido.numero}${contenido.nivel ? ` · ${contenido.nivel}` : ""}`;
  const enJuego = fase === "jugando" || fase === "pausa";
  const elegirOtra = () => navigate("/juegos/pinball-dragon");
  const variables = sitio && {
    "--frente-x": `${sitio.frente.x}px`, "--frente-y": `${sitio.frente.y}px`, "--frente-w": `${sitio.frente.ancho}px`,
    "--palabra-x": `${sitio.palabra.x}px`, "--palabra-y": `${sitio.palabra.y}px`, "--palabra-w": `${sitio.palabra.ancho}px`, "--palabra-h": `${sitio.palabra.alto}px`,
    "--letrero-x": `${sitio.letrero.x}px`, "--letrero-y": `${sitio.letrero.y}px`,
  };

  return (
    <>
      <MarcoPartida
        titulo="Pinball del dragón" tituloZh="龙之弹球" unidad={etiqueta}
        className={`jt34-pinball es-${fase}${aparte ? " es-aparte" : ""}`}
        alSalir={() => navigate("/juegos")}
        onMouseDown={(e) => { if (e.target.closest("button")) e.preventDefault(); }}
        acciones={
          <>
            <BotonMarco className="jt34-pinball__ayuda" etiqueta="Cómo se juega · 玩法" onClick={() => { pausar(); setReglas(true); }}><CircleHelpIcon size={20} aria-hidden="true" /></BotonMarco>
            {enJuego && (
              <BotonMarco etiqueta={fase === "pausa" ? "Seguir · 继续" : "Pausa · 暂停"} onClick={fase === "pausa" ? seguir : pausar}>
                {fase === "pausa" ? <PlayIcon size={20} aria-hidden="true" /> : <PauseIcon size={20} aria-hidden="true" />}
              </BotonMarco>
            )}
          </>
        }
      >
        <div ref={escena} className="jt34-pinball__escena" style={variables || undefined} onPointerDown={alTocar} onPointerUp={alSoltar} onPointerCancel={alSoltar}>
          <canvas ref={feria} className="jt34-pinball__feria" aria-hidden="true" />
          <canvas
            key={plano ? "2d" : "3d"} ref={lienzo} className={`jt34-pinball__lienzo${plano ? " es-plano" : ""}`} role="img"
            aria-label="Máquina de pinball de laca roja con un dragón de oro, faroles y placas con palabras · 红漆弹球机"
          />
          <Marcador ref={marcador} {...{ fase, hud, nivel, pregunta, aviso, ultima, mono, decir, apagada }} />
          {aliento && <Aliento key={aliento.id} ref={alientoRef} {...aliento} />}
          {subida && <Subida key={subida.id} nivel={subida.nivel} />}
          {fase !== "inicio" && !resultado && (
            <div className="jt34-pinball__mandos">
              <button {...pala("izq")} aria-label="Pala izquierda · 左挡板"><ChevronLeftIcon size={30} aria-hidden="true" /><kbd>Z</kbd></button>
              <button {...pala("lanzar")} ref={botonLanzar} disabled={!hud.enCarril || fase !== "jugando"}>
                <b>Lanzar</b><span lang="zh">发射</span>
              </button>
              <button {...pala("der")} aria-label="Pala derecha · 右挡板"><kbd>M</kbd><ChevronRightIcon size={30} aria-hidden="true" /></button>
            </div>
          )}
          {enJuego && <Tira vistas={vistas} decir={decir} />}
          {fase === "inicio" && <Entrada {...{ contenido, etiqueta, record, empezar, elegirOtra }} verReglas={() => setReglas(true)} />}
        </div>
      </MarcoPartida>
      {fase === "pausa" && !reglas && <Pausa {...{ seguir, empezar, elegirOtra, vozAuto, setVozAuto }} verReglas={() => setReglas(true)} />}
      {fase === "fin" && resultado && <Final {...{ resultado, record, vistas, decir, empezar, elegirOtra }} unidad={datos.preguntas} />}
      {reglas && <Reglas cerrar={() => setReglas(false)} {...{ vozAuto, setVozAuto }} />}
    </>
  );
}
