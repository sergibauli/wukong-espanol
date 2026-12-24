// Sopa de letras · 字母寻词 (v34): fichas de marfil en un marco de laca con cantoneras de oro. El trazo sigue al dedo y se
// imanta a las ocho direcciones; también vale tocar la primera y la última letra, o el teclado. La palabra encontrada se
// esmalta en ola y sus letras vuelan a la lista; al completarla, las fichas se dan la vuelta y forman un mosaico.
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, FlagIcon, FlameIcon, LayersIcon, LightbulbIcon, RotateCcwIcon, TimerIcon, Volume2Icon, ZapIcon } from "lucide-react";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { MarcoPartida, enPausa, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { soloLetras } from "../../components/juegos/LetrasJuego.jsx";
import { useJuegoFx, CapaJuegoFx, PantallaFinal, BotonFx, sinMovimiento } from "../../components/juegos/JuegoFx.jsx";
import "../../styles/v34-juegos-palabras-letras.css";
import "../../styles/v34-juegos-palabras-sopa.css";

const PALABRAS = 8;
const DIRECCIONES = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]]; // cada 45°, desde la derecha
const RELLENO = "AAABCDEEEFGHIIJLMNÑOOOPQRSTUUVXYZ";
const ESMALTES = ["#b3122f", "#1d6f4a", "#24539b", "#96500a", "#6b3796", "#0f6877", "#a02767", "#55661a"];

const barajar = (lista) => {
  const c = [...lista];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
};
const clave = (f, c) => `${f},${c}`;
const formatoTiempo = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
/** «encantado/a (m.)» → «encantado»: lo que se busca es lo que se lee en la lista */
const limpiar = (es) => es.replace(/\([^)]*\)/g, "").split("/")[0].replace(/[.…¡!¿?,;:]+/g, "").trim();

/** Coloca las palabras; si alguna no cabe devuelve null */
function colocar(palabras, lado) {
  const letras = Array.from({ length: lado }, () => Array(lado).fill(""));
  for (const p of [...palabras].sort((a, b) => b.word.length - a.word.length)) {
    let puesta = false;
    for (let intento = 0; intento < 200 && !puesta; intento++) {
      const [df, dc] = DIRECCIONES[Math.floor(Math.random() * 8)];
      const n = p.word.length - 1;
      const f0 = (df < 0 ? n : 0) + Math.floor(Math.random() * (lado - (df ? n : 0)));
      const c0 = (dc < 0 ? n : 0) + Math.floor(Math.random() * (lado - (dc ? n : 0)));
      if (![...p.word].every((l, i) => ["", l].includes(letras[f0 + df * i][c0 + dc * i]))) continue;
      p.cells = [...p.word].map((l, i) => {
        letras[f0 + df * i][c0 + dc * i] = l;
        return [f0 + df * i, c0 + dc * i];
      });
      puesta = true;
    }
    if (!puesta) return null;
  }
  return letras.map((fila) => fila.map((l) => l || RELLENO[Math.floor(Math.random() * RELLENO.length)]));
}

/** Rejilla lo más pequeña posible (fichas grandes para el dedo): de 10 × 10 a 13 × 13 */
function crearSopa(palabras) {
  const letras = palabras.reduce((s, p) => s + p.word.length, 0);
  for (let lado = letras > 58 ? 11 : 10; lado < 14; lado++) {
    for (let k = 0; k < 12; k++) {
      const rejilla = colocar(palabras, lado);
      if (rejilla) return rejilla;
    }
  }
  return null;
}

/** Celdas desde `a` hacia el punto (f, c), en la dirección de 45° más cercana. `largo` va con decimales: es la punta del trazo */
function linea([f0, c0], f, c, lado) {
  const dy = f - f0, dx = c - c0;
  const [df, dc] = DIRECCIONES[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  const tope = Math.min(df > 0 ? lado - 1 - f0 : df < 0 ? f0 : 99, dc > 0 ? lado - 1 - c0 : dc < 0 ? c0 : 99);
  const largo = Math.max(0, Math.min(tope, (dx * dc + dy * df) / (dc * dc + df * df)));
  return { df, dc, largo, celdas: Array.from({ length: Math.round(largo) + 1 }, (_, i) => [f0 + df * i, c0 + dc * i]) };
}

/** Cápsula sobre las fichas, de la celda `a` hasta `largo` pasos en su dirección */
const capsula = ([f, c], df, dc, largo) => ({
  transform: `translate(${c + 0.5} ${f + 0.5}) rotate(${(Math.atan2(df, dc) * 180) / Math.PI})`,
  width: largo * Math.hypot(df, dc) + 0.88,
});
const capsulaDe = (celdas) => {
  const [a, b] = [celdas[0], celdas.at(-1)];
  return capsula(a, Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1]), celdas.length - 1);
};
const Capsula = React.forwardRef(function Capsula({ transform, width, ...resto }, ref) {
  return <rect ref={ref} x={-0.44} y={-0.44} height={0.88} rx={0.3} transform={transform} width={width} {...resto} />;
});

const Cantonera = ({ n }) => (
  <svg className={`jp34-sopa__canto jp34-sopa__canto--${n}`} viewBox="0 0 60 60" aria-hidden="true">
    <path d="M2 12A10 10 0 0 1 12 2H50C57 2 59 9 54 13 50 16 45 14 44 19 43 25 36 27 31 24 27 22 22 22 22 27 22 30 23 30 24 31 27 36 25 43 19 44 14 45 16 50 13 54 9 59 2 57 2 50Z" fill="url(#jp34-oro)" stroke="#6f4a0a" strokeWidth="1.2" />
    <path d="M7 14A7 7 0 0 1 14 7H47M7 14V47" fill="none" stroke="#fff3c6" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
    <circle cx="16" cy="16" r="4.6" fill="#8f0c21" stroke="#fff0b8" strokeWidth="1.4" /><circle cx="14.6" cy="14.4" r="1.3" fill="#ffb3a6" />
  </svg>
);

/** Fichas de la rejilla: solo se repintan cuando cambia la selección, no con cada movimiento del dedo */
const Fichas = React.memo(function Fichas({ rejilla, seleccion, halladas, pista, mal, cursor, foco }) {
  const elegidas = new Set(seleccion.map(([f, c]) => clave(f, c)));
  const malas = new Set(mal.map(([f, c]) => clave(f, c)));
  const indicada = new Map(pista.map(([f, c], i) => [clave(f, c), i]));
  const n = rejilla.length - 1;
  return rejilla.map((fila, f) => (
    <div key={f} role="row" className="jp34-sopa__fila">
      {fila.map((letra, c) => {
        const k = clave(f, c), h = halladas.get(k);
        const clases = [h && "is-hallada", elegidas.has(k) && "is-elegida", malas.has(k) && "is-mal", indicada.has(k) && "is-pista", cursor === k && "is-cursor"].filter(Boolean).join(" ");
        const estilo = {
          ...(h && { "--c": h.color, "--c2": h.antes || h.color }),
          ...((h || indicada.has(k)) && { "--i": h ? h.i : indicada.get(k) }),
          // mosaico: trozo del dibujo y distancia a la última palabra (la vuelta se propaga desde ella)
          ...(foco && { "--x": `${(c / n) * 100}%`, "--y": `${(f / n) * 100}%`, "--d": Math.hypot(f - foco[0], c - foco[1]).toFixed(2) }),
        };
        return (
          <span key={c} id={`sopa-${f}-${c}`} role="gridcell" aria-selected={elegidas.has(k)} className={clases || undefined} style={estilo}>
            <i translate="no" data-l={letra}>{letra}</i>
          </span>
        );
      })}
    </div>
  ));
});

/** Las letras de la palabra saltan de la rejilla a su renglón de la lista */
function volarLetras(fichas, destino, color, alLlegar) {
  if (sinMovimiento() || !destino) return alLlegar();
  const b = destino.getBoundingClientRect(), paso = Math.min(20, (b.width - 20) / fichas.length);
  fichas.forEach((ficha, i) => {
    const a = ficha.getBoundingClientRect(), el = document.createElement("span");
    el.className = "jp34-sopa-vuela";
    el.textContent = ficha.textContent;
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;font-size:${a.width * 0.6}px;--c:${color}`;
    document.body.appendChild(el);
    const s = 20 / a.width, x = b.left + 12 + paso * i - a.left - (a.width - 20) / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
    el.animate(
      [
        { transform: "none", opacity: 0 },
        { transform: `translate(${x * 0.12}px, ${y * 0.1 - 46}px) scale(1.5) rotateY(180deg)`, opacity: 1, offset: 0.36 },
        { transform: `translate(${x * 0.2}px, ${y * 0.14 - 50}px) scale(1.5) rotateY(360deg)`, opacity: 1, offset: 0.52, easing: "cubic-bezier(.6,0,.8,.6)" },
        { transform: `translate(${x}px, ${y}px) scale(${s}) rotateY(360deg)`, opacity: 1, offset: 0.94 },
        { transform: `translate(${x}px, ${y}px) scale(${s}) rotateY(360deg)`, opacity: 0 },
      ],
      { duration: 1050, delay: 180 + i * 45, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" },
    ).onfinish = () => {
      el.remove();
      if (i === fichas.length - 1) alLlegar();
    };
  });
}

const NADA = [];
const DIBUJO = "mono/trofeo.webp";

export default function SopaPage() {
  const { playCorrect, playWrong, playWin, playClick } = useSound();
  const [pantalla, setPantalla] = React.useState("select"); // select | playing
  const [rejilla, setRejilla] = React.useState([]);
  const [palabras, setPalabras] = React.useState([]); // { es, word, zh, found, cells, color, conPista, tachada }
  const [seleccion, setSeleccion] = React.useState(NADA);
  const [ancla, setAncla] = React.useState(null); // primera letra tocada (toque inicio-fin)
  const [cursor, setCursor] = React.useState(null); // letra con el foco del teclado
  const [mal, setMal] = React.useState(NADA);
  const [pista, setPista] = React.useState(null);
  const [aviso, setAviso] = React.useState(null); // { tono, es, zh, suma }
  const [puntos, setPuntos] = React.useState(0);
  const [segundos, setSegundos] = React.useState(0);
  const [combo, setCombo] = React.useState(0);
  const [mejorCombo, setMejorCombo] = React.useState(0);
  const [completa, setCompleta] = React.useState(false);
  const [foco, setFoco] = React.useState(null); // celda desde la que se gira el mosaico
  const [final, setFinal] = React.useState(false);
  const [error, setError] = React.useState("");
  const candidatasRef = React.useRef([]);
  const desdeRef = React.useRef(0); // «Otra sopa» sigue con las palabras siguientes de la unidad
  const ultimaRef = React.useRef(0);
  const relojes = React.useRef({});
  const partidaRef = React.useRef(0);
  const tableroRef = React.useRef(null);
  const listaRef = React.useRef(null);
  const trazoRef = React.useRef(null);
  const gestoRef = React.useRef(null);
  const fx = useJuegoFx({ inicio: ["¡Busca las palabras!", "找出单词！"] });
  const lado = rejilla.length;

  const luego = (nombre, ms, fn) => {
    clearTimeout(relojes.current[nombre]);
    relojes.current[nombre] = setTimeout(fn, ms);
  };
  React.useEffect(() => () => Object.values(relojes.current).forEach(clearTimeout), []);

  const nuevaSopa = React.useCallback(() => {
    const todas = candidatasRef.current;
    const elegidas = [];
    for (let k = 0; k < todas.length && elegidas.length < PALABRAS; k++) {
      const p = todas[(desdeRef.current + k) % todas.length];
      const alReves = [...p.word].reverse().join("");
      // Una palabra dentro de otra («soy» en «soy de») daría dos soluciones para el mismo trazo
      if (elegidas.some((e) => e.word.includes(p.word) || p.word.includes(e.word) || e.word.includes(alReves))) continue;
      elegidas.push({ ...p, found: false, cells: [] });
    }
    desdeRef.current = (desdeRef.current + PALABRAS) % Math.max(1, todas.length);
    const nueva = crearSopa(elegidas);
    if (!nueva) return false;
    Object.values(relojes.current).forEach(clearTimeout);
    partidaRef.current++;
    setPalabras(elegidas.map((p, i) => ({ ...p, color: ESMALTES[i % ESMALTES.length] })));
    setRejilla(nueva);
    setSeleccion(NADA);
    setAncla(null);
    setCursor(null);
    setMal(NADA);
    setPista(null);
    setAviso(null);
    setPuntos(0);
    setSegundos(0);
    setCombo(0);
    setMejorCombo(0);
    setCompleta(false);
    setFoco(null);
    setFinal(false);
    ultimaRef.current = 0;
    gestoRef.current = null;
    return true;
  }, []);

  const empezar = React.useCallback(
    (idTema) => {
      const vistas = new Set();
      const validas = [];
      for (const p of idTema ? palabrasParaJuego(idTema) : palabrasParaJuego()) {
        if (!p.espanol || !p.chino) continue;
        const es = limpiar(p.espanol), word = soloLetras(es);
        if (word.length < 3 || word.length > 10 || vistas.has(word)) continue;
        vistas.add(word);
        validas.push({ es, word, zh: p.chino });
      }
      candidatasRef.current = barajar(validas);
      desdeRef.current = 0;
      if (!validas.length || !nuevaSopa()) {
        setPantalla("select");
        setError('Este módulo no tiene palabras válidas para este juego. Prueba con otro módulo o selecciona "Todos los módulos".');
        return;
      }
      setError("");
      setPantalla("playing");
    },
    [nuevaSopa],
  );
  const siguienteUnidad = useSiguienteUnidad(empezar);

  React.useEffect(() => {
    if (pantalla !== "playing" || completa) return undefined;
    const reloj = setInterval(() => !enPausa() && setSegundos((s) => s + 1), 1000);
    return () => clearInterval(reloj);
  }, [pantalla, completa]);

  const terminar = () => {
    clearTimeout(relojes.current.fin);
    setCompleta(true);
    setFinal(true);
    playWin();
  };

  const comprobar = (celdas) => {
    setSeleccion(NADA);
    setAncla(null);
    if (celdas.length < 2) return;
    const texto = celdas.map(([f, c]) => rejilla[f][c]).join("");
    const alReves = [...texto].reverse().join("");
    const n = palabras.findIndex((p) => !p.found && (p.word === texto || p.word === alReves));
    if (n < 0) {
      const repetida = palabras.find((p) => p.found && (p.word === texto || p.word === alReves));
      playWrong();
      setCombo(0);
      setMal(celdas);
      luego("mal", 480, () => setMal(NADA));
      setAviso({ tono: "mal", es: texto, zh: repetida ? "Ya la tienes · 已经找到了" : "No está en la lista · 不在列表里" });
      luego("aviso", 2200, () => setAviso(null));
      return;
    }
    playCorrect();
    const ahora = Date.now(), espera = ahora - ultimaRef.current;
    const nuevo = espera < 10000 ? combo + 1 : 1;
    const suma = 100 + (Math.min(nuevo, 10) - 1) * 50 + (espera < 5000 ? Math.floor((5000 - espera) / 100) : 0);
    ultimaRef.current = ahora;
    setCombo(nuevo);
    setMejorCombo((m) => Math.max(m, nuevo));
    luego("combo", 10000, () => setCombo(0));
    const orden = palabras[n].word === texto ? celdas : [...celdas].reverse();
    const nuevas = palabras.map((p, i) => (i === n ? { ...p, found: true, cells: orden, turno: ahora } : p));
    setPalabras(nuevas);
    if (pista === n) setPista(null);
    setAviso({ tono: "bien", es: palabras[n].es, zh: palabras[n].zh, suma, combo: nuevo, color: palabras[n].color });
    luego("aviso", 3200, () => setAviso(null));
    const caja = tableroRef.current?.getBoundingClientRect();
    const medio = orden[Math.floor(orden.length / 2)];
    fx.acierto({ desde: caja && { x: caja.left + ((medio[1] + 0.5) / lado) * caja.width, y: caja.top + ((medio[0] + 0.5) / lado) * caja.height } });
    speak(palabras[n].es, 0.9);
    const partida = partidaRef.current;
    volarLetras(orden.map(([f, c]) => document.getElementById(`sopa-${f}-${c}`)), listaRef.current?.children[n], palabras[n].color, () => {
      if (partida === partidaRef.current) setPalabras((l) => l.map((p, i) => (i === n ? { ...p, tachada: true } : p)));
    });
    let total = puntos + suma;
    if (nuevas.every((p) => p.found)) {
      total += Math.max(500 - segundos * 3, 50) + Math.max(mejorCombo, nuevo) * 50 + 1000;
      setCompleta(true);
      luego("mosaico", 1300, () => setFoco(medio));
      luego("fin", sinMovimiento() ? 1800 : 5200, terminar);
    }
    setPuntos(total);
  };

  // --- dedo o ratón: arrastrar, o tocar la primera letra y luego la última ---
  const punto = (e) => {
    const caja = tableroRef.current.getBoundingClientRect();
    return [((e.clientY - caja.top) / caja.height) * lado - 0.5, ((e.clientX - caja.left) / caja.width) * lado - 0.5];
  };
  const celdaEn = ([f, c]) => [f, c].map((v) => Math.max(0, Math.min(lado - 1, Math.round(v))));
  const alineada = (a, b) => a[0] === b[0] || a[1] === b[1] || Math.abs(a[0] - b[0]) === Math.abs(a[1] - b[1]);

  const pintar = (a, [f, c]) => {
    const l = linea(a, f, c, lado);
    // La punta del trazo sigue al dedo sin pasar por React; las fichas solo cambian al entrar en otra
    const v = capsula(a, l.df, l.dc, l.largo);
    trazoRef.current?.setAttribute("transform", v.transform);
    trazoRef.current?.setAttribute("width", v.width);
    setSeleccion((s) => (s.length === l.celdas.length && clave(...s.at(-1)) === clave(...l.celdas.at(-1)) && clave(...s[0]) === clave(...a) ? s : l.celdas));
  };
  /** Primera letra → queda marcada; segunda → se comprueba el tramo */
  const marcar = (celda) => {
    if (ancla && clave(...ancla) === clave(...celda)) {
      setAncla(null);
      setSeleccion(NADA);
    } else if (ancla && alineada(ancla, celda)) comprobar(linea(ancla, ...celda, lado).celdas);
    else {
      playClick();
      setAncla(celda);
      setSeleccion([celda]);
    }
  };
  const alBajar = (e) => {
    if (completa) {
      if (foco) terminar(); // un toque salta el mosaico
      return;
    }
    if (gestoRef.current || (e.pointerType === "mouse" && e.button)) return;
    try {
      tableroRef.current.setPointerCapture(e.pointerId);
    } catch {}
    const p = punto(e), celda = celdaEn(p);
    gestoRef.current = { p, celda, id: e.pointerId, movido: false };
    setCursor(null);
    setMal(NADA);
    if (!ancla) setSeleccion([celda]);
  };
  const alMover = (e) => {
    const g = gestoRef.current;
    if (!g) {
      // Con el ratón, tras tocar la primera letra el trazo sigue al puntero sin pulsar
      if (ancla && e.pointerType === "mouse") pintar(ancla, punto(e));
      return;
    }
    if (g.id !== e.pointerId) return;
    const p = punto(e);
    if (!g.movido) {
      if (Math.hypot(p[0] - g.p[0], p[1] - g.p[1]) < 0.45) return;
      g.movido = true;
      setAncla(null);
    }
    pintar(g.celda, p);
  };
  const alSoltar = (e) => {
    const g = gestoRef.current;
    if (!g || g.id !== e.pointerId) return;
    gestoRef.current = null;
    if (g.movido) comprobar(linea(g.celda, ...punto(e), lado).celdas);
    else marcar(g.celda);
  };
  const alCancelar = () => {
    gestoRef.current = null;
    setSeleccion(ancla ? [ancla] : NADA);
  };

  const alTeclear = (e) => {
    const paso = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    if (completa || (!paso && !["Enter", " ", "Escape"].includes(e.key))) return;
    e.preventDefault();
    const en = cursor || ancla || [0, 0];
    if (e.key === "Escape") {
      setAncla(null);
      setSeleccion(NADA);
    } else if (paso) {
      const sig = cursor ? [0, 1].map((k) => Math.max(0, Math.min(lado - 1, en[k] + paso[k]))) : en;
      setCursor(sig);
      if (ancla) setSeleccion(alineada(ancla, sig) ? linea(ancla, ...sig, lado).celdas : [ancla]);
    } else {
      setCursor(en);
      marcar(en);
    }
  };

  // Cada ficha hallada, con su color y su puesto en la ola; en los cruces, los dos esmaltes
  const halladas = React.useMemo(() => {
    const m = new Map();
    for (const p of palabras.filter((x) => x.found).sort((a, b) => a.turno - b.turno)) {
      p.cells.forEach(([f, c], i) => m.set(clave(f, c), { color: p.color, i, antes: m.get(clave(f, c))?.color }));
    }
    return m;
  }, [palabras]);

  if (pantalla === "select") {
    return <SelectorTemaJuego juego="sopa" error={error} onIniciar={empezar} />;
  }

  const encontradas = palabras.filter((p) => p.found).length;
  const vivo = seleccion.length ? capsulaDe(seleccion) : null;
  const trazando = seleccion.map(([f, c]) => rejilla[f][c]).join("");
  const todas = encontradas === palabras.length;

  return (
    <MarcoPartida
      juego="sopa"
      titulo="Sopa de letras"
      tituloZh="字母寻词"
      onUnidad={empezar}
      progreso={palabras.length ? encontradas / palabras.length : 0}
      marcador={[
        { icono: <ZapIcon size={17} />, valor: puntos, es: "Puntos", zh: "分" },
        { icono: <FlameIcon size={17} />, valor: `x${Math.max(combo, 1)}`, es: "Combo", zh: "连击", tono: "rojo", pulso: combo >= 2 },
        { icono: <CheckIcon size={17} />, valor: `${encontradas}/${palabras.length}`, es: "Palabras", zh: "词", tono: "jade" },
        { icono: <TimerIcon size={17} />, valor: formatoTiempo(segundos), es: "Tiempo", zh: "时间", tono: "tinta" },
      ]}
      acciones={[
        encontradas
          ? { icono: <FlagIcon size={20} />, es: "Terminar la partida", zh: "结束游戏", onClick: terminar, disabled: completa, confirmar: true }
          : { icono: <RotateCcwIcon size={20} />, es: "Nueva sopa", zh: "换一局", onClick: () => (playClick(), nuevaSopa()) },
      ]}
    >
      <div className="jp34-sopa" style={{ "--n": lado }}>
        <div className={`jp34-sopa__marco${foco ? " is-mosaico" : ""}`} key={partidaRef.current}>
          <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
            <defs>
              <linearGradient id="jp34-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset="0.35" stopColor="#f2c14e" /><stop offset="0.7" stopColor="#b57f1c" /><stop offset="1" stopColor="#f0cf78" /></linearGradient>
            </defs>
          </svg>
          {[1, 2, 3, 4].map((n) => <Cantonera key={n} n={n} />)}
          <div
            ref={tableroRef}
            className="jp34-sopa__tablero"
            style={{ "--dibujo": `url("${new URL(DIBUJO, document.baseURI).href}")` }}
            role="grid"
            tabIndex={0}
            aria-label="Sopa de letras. Arrastra sobre una palabra o marca su primera y su última letra. Teclado: flechas e Intro · 字母方阵：拖动连线，或点首尾字母；键盘用方向键和回车"
            aria-activedescendant={cursor ? `sopa-${cursor[0]}-${cursor[1]}` : undefined}
            onPointerDown={alBajar}
            onPointerMove={alMover}
            onPointerUp={alSoltar}
            onPointerCancel={alCancelar}
            onKeyDown={alTeclear}
            onBlur={() => setCursor(null)}
          >
            <Fichas rejilla={rejilla} seleccion={seleccion} halladas={halladas} pista={pista === null ? NADA : palabras[pista].cells} mal={mal} cursor={cursor && clave(...cursor)} foco={foco} />
            <svg className="jp34-sopa__trazos" viewBox={`0 0 ${lado} ${lado}`} aria-hidden="true">
              {palabras.map((p) => p.found && <Capsula key={p.word} {...capsulaDe(p.cells)} className="jp34-sopa__hecho" />)}
              {vivo && <Capsula ref={trazoRef} {...vivo} className="jp34-sopa__vivo" />}
            </svg>
          </div>
        </div>

        <div className={`jp34-sopa__visor${aviso && !trazando ? ` is-${aviso.tono}` : ""}`} style={{ "--c": aviso?.color }} aria-live="polite">
          {trazando ? (
            <b className="jp34-sopa__trazando" translate="no">{trazando}</b>
          ) : aviso ? (
            <p key={aviso.es + aviso.suma}>
              <b translate="no">{aviso.es}</b> <span translate={aviso.tono === "bien" ? "no" : undefined}>{aviso.zh}</span>
              {aviso.suma && <em>+{aviso.suma}{aviso.combo > 1 && <small> x{aviso.combo}</small>}</em>}
            </p>
          ) : completa ? (
            <p><b>¡Sopa completa!</b> <span>全部找到了</span></p>
          ) : (
            <p className="jp34-sopa__ayuda">Arrastra, o toca la primera y la última letra <span>拖动连线，或点首尾字母</span></p>
          )}
        </div>

        <ul ref={listaRef} className="jp34-sopa__lista" aria-label="Palabras que buscar · 要找的单词">
          {palabras.map((p, i) => (
            <li key={p.word} className={p.tachada ? "is-hecha" : undefined} style={{ "--c": p.color }}>
              <button
                type="button"
                aria-pressed={p.found ? undefined : pista === i}
                aria-label={p.found ? `${p.es}, ${p.zh}. Encontrada. Escuchar · 已找到，听` : `${p.es}, ${p.zh}. Ver dónde está · 提示`}
                onClick={() => {
                  if (p.found) return speak(p.es, 0.85);
                  playClick();
                  setPista(pista === i ? null : i);
                  if (pista !== i) setPalabras((l) => l.map((x, k) => (k === i ? { ...x, conPista: true } : x)));
                }}
              >
                <span><b lang="es">{p.es}</b><small lang="zh-CN" translate="no">{p.zh}</small></span>
                {p.found ? <Volume2Icon size={17} aria-hidden="true" /> : <LightbulbIcon size={17} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <CapaJuegoFx fx={fx} conMono={false} />

      {final && (
        <PantallaFinal
          estrellas={!todas ? (encontradas >= palabras.length / 2 ? 1 : 0) : segundos <= 90 ? 3 : segundos <= 180 ? 2 : 1}
          sello="寻"
          titulo={todas ? "¡Todas encontradas!" : undefined}
          tituloZh="全部找到了"
          datos={[
            { etiqueta: "Puntos · 得分", valor: puntos },
            { etiqueta: "Palabras · 单词", valor: `${encontradas}/${palabras.length}` },
            { etiqueta: "Tiempo · 时间", valor: formatoTiempo(segundos) },
            { etiqueta: "Combo · 连击", valor: `x${Math.max(1, mejorCombo)}` },
          ]}
          repaso={palabras.map((p) => ({ es: p.es, zh: p.zh, ok: p.found && !p.conPista, conFallos: p.found && !!p.conPista, sinJugar: !p.found && !p.conPista }))}
        >
          <BotonFx tono="oro" onClick={() => (playClick(), nuevaSopa())}>
            <RotateCcwIcon size={18} aria-hidden="true" /> Otra sopa · 再来一局
          </BotonFx>
          {siguienteUnidad && (
            <BotonFx tono="laca" onClick={siguienteUnidad.jugar}>
              <ArrowRightIcon size={18} aria-hidden="true" /> Unidad {siguienteUnidad.numero} · 下一单元
            </BotonFx>
          )}
          <BotonFx tono="claro" onClick={() => setPantalla("select")}>
            <LayersIcon size={18} aria-hidden="true" /> Otra unidad · 其他单元
          </BotonFx>
          <Link to="/juegos" className="jfx-boton jfx-boton--claro">
            <ArrowLeftIcon size={18} aria-hidden="true" /> Juegos · 游戏
          </Link>
        </PantallaFinal>
      )}
    </MarcoPartida>
  );
}
