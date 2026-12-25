// Sopa de letras · 字母寻词 (v37): el tablero es una ventana. Bajo las fichas de marfil duerme el paisaje del nivel; cada palabra lo
// ilumina, sale de las letras con su dibujo y su voz, y se guarda en el álbum. Al encontrarlas todas, el tablero se abre al paisaje.
// Aquí van las reglas y los puntos (sin cambios desde la v34); lo que se ve está en ./sopa/.
import * as React from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, FlagIcon, FlameIcon, LayersIcon, LightbulbIcon, RotateCcwIcon, TimerIcon, Volume2Icon, ZapIcon } from "lucide-react";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import CATALOGO from "../../data/modulos/catalog.json";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { MarcoPartida, enPausa, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { soloLetras } from "../../components/juegos/LetrasJuego.jsx";
import { BotonFx, sinMovimiento } from "../../components/juegos/JuegoFx.jsx";
import { Tablero } from "./sopa/Tablero.jsx";
import { EntradaSopa, MundoSopa } from "./sopa/Mundo.jsx";
import { Arte, Momento } from "./sopa/Momento.jsx";
import { FinalSopa } from "./sopa/FinalSopa.jsx";
import { Efectos } from "./sopa/efectos.js";
import { sonido } from "./sopa/sonido.js";
import { significado, zhCorto } from "./sopa/significado.js";
import { barajar, crearSopa } from "./sopa/rejilla.js";
import "../../styles/v34-juegos-palabras-letras.css";
import "../../styles/v34-juegos-palabras-sopa.css";
import "../../styles/v37-juegos-sopa.css";

const PALABRAS = 8;
const NADA = [];
/** Color de la luz según la racha: oro, naranja, brasa, violeta y azul celeste */
const CALORES = ["#ffb340", "#ffb340", "#ff9526", "#ff7324", "#ff5230", "#ff4d74", "#d46bff", "#9b86ff", "#6fd2ff"];
const calor = (n) => CALORES[Math.min(n, CALORES.length - 1)];

const formatoTiempo = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
/** «encantado/a (m.)» → «encantado»: lo que se busca es lo que se lee en la lista */
const limpiar = (es) => es.replace(/\([^)]*\)/g, "").split("/")[0].replace(/[.…¡!¿?,;:]+/g, "").trim();
const vibrar = (p) => { try { !sinMovimiento() && navigator.vibrate?.(p); } catch {} };

export default function SopaPage() {
  const { playWin, playClick } = useSound();
  const [pantalla, setPantalla] = React.useState("select"); // select | playing
  const [rejilla, setRejilla] = React.useState([]);
  const [palabras, setPalabras] = React.useState([]); // { es, word, zh, arte, found, cells, conPista, tachada }
  const [seleccion, setSeleccion] = React.useState(NADA);
  const [mal, setMal] = React.useState(NADA);
  const [pista, setPista] = React.useState(null);
  const [aviso, setAviso] = React.useState(null); // { tono, es, zh }
  const [momentos, setMomentos] = React.useState(NADA);
  const [puntos, setPuntos] = React.useState(0);
  const [segundos, setSegundos] = React.useState(0);
  const [combo, setCombo] = React.useState(0);
  const [mejorCombo, setMejorCombo] = React.useState(0);
  const [completa, setCompleta] = React.useState(false);
  const [abierto, setAbierto] = React.useState(false); // el tablero se ha abierto al paisaje
  const [cruza, setCruza] = React.useState(false); // se atraviesa el marco
  const [final, setFinal] = React.useState(false);
  const [error, setError] = React.useState("");
  const [nivel, setNivel] = React.useState("A1");
  const candidatasRef = React.useRef([]);
  const desdeRef = React.useRef(0); // «Otra sopa» sigue con las palabras siguientes de la unidad
  const ultimaRef = React.useRef(0);
  const relojes = React.useRef({});
  const partidaRef = React.useRef(0);
  const mundoRef = React.useRef(null);
  const mandoRef = React.useRef(null);
  const albumRef = React.useRef(null);
  const fxRef = React.useRef(null);
  const lienzoFx = React.useRef(null);

  const luego = (nombre, ms, fn) => {
    clearTimeout(relojes.current[nombre]);
    relojes.current[nombre] = setTimeout(fn, ms);
  };
  React.useEffect(() => () => Object.values(relojes.current).forEach(clearTimeout), []);
  React.useEffect(() => {
    if (pantalla !== "playing") {
      // mientras se elige unidad se va preparando el tablero: al tocar «Jugar» ya está
      const t = setTimeout(() => import("./sopa/tablero3d.js").then((m) => m.prepararLetras()).catch(() => {}), 1800);
      return () => clearTimeout(t);
    }
    fxRef.current = new Efectos(lienzoFx.current);
    return () => { fxRef.current.destruir(); fxRef.current = null; };
  }, [pantalla]);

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
    const conArte = elegidas.map((p) => ({ ...p, arte: significado(p.es, p.zh, p.original) }));
    const dibujos = conArte.map((p) => p.arte.src);
    // si varias comparten dibujo (los días de la semana), cada una lleva su sello, que sí las distingue
    for (const p of conArte) if (p.arte.tipo === "dibujo" && dibujos.indexOf(p.arte.src) !== dibujos.lastIndexOf(p.arte.src)) p.arte = { tipo: "sello", texto: zhCorto(p.zh), ambiente: p.arte.ambiente };
    for (const p of conArte) if (p.arte.src) new Image().src = p.arte.src; // para que el dibujo esté listo al salir
    setPalabras(conArte);
    setRejilla(nueva);
    for (const f of [setSeleccion, setMal, setMomentos]) f(NADA);
    for (const f of [setPista, setAviso]) f(null);
    for (const f of [setPuntos, setSegundos, setCombo, setMejorCombo]) f(0);
    for (const f of [setCompleta, setAbierto, setCruza, setFinal]) f(false);
    ultimaRef.current = 0;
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
        validas.push({ es, word, zh: p.chino, original: p.espanol });
      }
      candidatasRef.current = barajar(validas);
      desdeRef.current = 0;
      if (!validas.length || !nuevaSopa()) {
        setPantalla("select");
        setError('Este módulo no tiene palabras válidas para este juego. Prueba con otro módulo o selecciona "Todos los módulos".');
        return;
      }
      setError("");
      setNivel(CATALOGO.find((u) => `modulo-${u.numero}` === idTema)?.nivel || "A1");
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
    for (const k of ["fin", "abre", "vuela"]) clearTimeout(relojes.current[k]);
    setMomentos(NADA);
    setCompleta(true);
    setAbierto(true);
    setFinal(true);
    playWin();
  };

  const comprobar = (celdas) => {
    setSeleccion(NADA);
    if (celdas.length < 2) return;
    const texto = celdas.map(([f, c]) => rejilla[f][c]).join("");
    const alReves = [...texto].reverse().join("");
    const n = palabras.findIndex((p) => !p.found && (p.word === texto || p.word === alReves));
    if (n < 0) {
      const repetida = palabras.find((p) => p.found && (p.word === texto || p.word === alReves));
      sonido.fallo();
      vibrar([30, 40, 30]);
      mandoRef.current?.fallo(celdas);
      setCombo(0);
      setMal(celdas);
      luego("mal", 480, () => setMal(NADA));
      setAviso({ tono: "mal", es: texto, zh: repetida ? "Ya la tienes · 已经找到了" : "No está en la lista · 不在列表里" });
      luego("aviso", 1900, () => setAviso(null));
      return;
    }
    const ahora = Date.now(), espera = ahora - ultimaRef.current;
    const nuevo = espera < 10000 ? combo + 1 : 1;
    const suma = 100 + (Math.min(nuevo, 10) - 1) * 50 + (espera < 5000 ? Math.floor((5000 - espera) / 100) : 0);
    ultimaRef.current = ahora;
    setCombo(nuevo);
    setMejorCombo((m) => Math.max(m, nuevo));
    luego("combo", 10000, () => setCombo(0));
    const hallada = palabras[n], orden = hallada.word === texto ? celdas : [...celdas].reverse();
    const nuevas = palabras.map((p, i) => (i === n ? { ...p, found: true, cells: orden, turno: ahora } : p));
    setPalabras(nuevas);
    if (pista === n) setPista(null);
    setAviso(null);

    // --- el momento de la palabra ---
    const medio = orden[Math.floor(orden.length / 2)], color = calor(nuevo);
    sonido.hallada(nuevo);
    vibrar(18 + nuevo * 6);
    speak(hallada.es, 0.9);
    mandoRef.current?.color(color);
    mandoRef.current?.hallada(orden, n, nuevo, nuevas.filter((p) => p.found).length - 1);
    const d = mandoRef.current?.donde(medio);
    if (d) {
      // las letras se forman en la parte alta del tablero; quien la dice o su dibujo, debajo
      const x = d.caja.left + d.caja.width / 2, y = d.caja.top + d.caja.height * 0.56, lado = d.caja.width / rejilla.length;
      const fila = d.caja.top + d.caja.height * 0.14, media = (Math.min(1.75, (rejilla.length * 0.98) / orden.length) * lado * orden.length) / 2;
      luego(`fila${n}`, 620, () => { for (const s of [-1, 1]) fxRef.current?.estallido(x + s * media, fila, color, 16 + nuevo * 3, 300); });
      fxRef.current?.aro(d.x, d.y, color, 180 + nuevo * 26);
      fxRef.current?.estallido(d.x, d.y, color, 26 + nuevo * 6);
      luego(`ambiente${n}`, 330, () => fxRef.current?.ambiente(hallada.arte.ambiente, x, y, hallada.arte.tipo === "dibujo" ? hallada.arte.src : null));
      setMomentos((l) => [...l.slice(-1), { id: `${partidaRef.current}-${n}`, n, es: hallada.es, zh: hallada.zh, arte: hallada.arte, suma, combo: nuevo, color, x, y, d: d.caja.width * 0.34 }]);
    }

    let total = puntos + suma;
    if (nuevas.every((p) => p.found)) {
      total += Math.max(500 - segundos * 3, 50) + Math.max(mejorCombo, nuevo) * 50 + 1000;
      setCompleta(true);
      if (sinMovimiento()) luego("fin", 2200, terminar);
      else luego("abre", 2700, () => {
        // todas las fichas se dan la vuelta y completan el paisaje; luego se atraviesa el marco y se entra en él
        sonido.abrir();
        setAbierto(true);
        const dura = mandoRef.current?.abrir(medio) || 0;
        luego("vuela", Math.max(300, dura * 1000 - 220), () => {
          mandoRef.current?.atravesar();
          setCruza(true);
          [[0.2, 0.26], [0.8, 0.2], [0.5, 0.15], [0.32, 0.4], [0.7, 0.44]].forEach(([a, b], i) => luego(`fuego${i}`, 200 + i * 230, () => fxRef.current?.fuegos(innerWidth * a, innerHeight * b)));
          luego("fin", 2300, terminar);
        });
      });
    }
    setPuntos(total);
  };

  /** Cada ficha que entra en el trazo suena una nota más arriba; si ya es una palabra de la lista, se nota */
  const trazando = seleccion.map(([f, c]) => rejilla[f]?.[c]).join(""), alReves = [...trazando].reverse().join("");
  const acierta = trazando.length > 1 && palabras.some((p) => !p.found && (p.word === trazando || p.word === alReves));
  const largoRef = React.useRef(0);
  React.useEffect(() => {
    if (seleccion.length && seleccion.length !== largoRef.current) {
      sonido.paso(seleccion.length - 1, combo);
      vibrar(7);
      if (acierta) sonido.casi();
    }
    largoRef.current = seleccion.length;
  }, [seleccion]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (!combo) mandoRef.current?.color(calor(0)); }, [combo]);
  const estela = React.useCallback((x, y) => fxRef.current?.estela(x, y, calor(comboRef.current), 2), []);
  const comboRef = React.useRef(0);
  comboRef.current = combo;
  const celdasPista = React.useMemo(() => (pista === null ? NADA : palabras[pista]?.cells || NADA), [pista]); // eslint-disable-line react-hooks/exhaustive-deps

  if (pantalla === "select") {
    return <SelectorTemaJuego juego="sopa" error={error} onIniciar={empezar} mundo={<EntradaSopa />} />;
  }

  const encontradas = palabras.filter((p) => p.found).length, quedan = palabras.length - encontradas;
  const todas = encontradas === palabras.length;
  const luz = palabras.length ? encontradas / palabras.length : 0;

  return (
    <MarcoPartida
      juego="sopa"
      titulo="Sopa de letras"
      tituloZh="字母寻词"
      className={`sl-partida${abierto ? " is-abierta" : ""}${final ? " is-final" : ""}`}
      style={{ "--calor": calor(combo) }}
      onUnidad={empezar}
      progreso={luz}
      fondo={<MundoSopa ref={mundoRef} nivel={nivel} luz={luz} abierto={abierto} />}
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
      <div className="sl-sopa" style={{ "--n": rejilla.length }}>
        <Tablero
          ref={mandoRef} rejilla={rejilla} partida={partidaRef.current} nivel={nivel} mundoRef={mundoRef} palabras={palabras} seleccion={seleccion} setSeleccion={setSeleccion}
          mal={mal} pista={celdasPista} bloqueado={completa} abierto={abierto} onSaltar={() => abierto && !final && terminar()} alComprobar={comprobar} alEstela={estela} alEncender={() => (sonido.posar(), vibrar(25))}
          alTocar={() => (setMal(NADA), setAviso(null))} racha={{ n: completa ? 0 : combo, id: ultimaRef.current, color: calor(combo) }}
        />

        <div className={`sl-visor${!trazando && aviso ? ` is-${aviso.tono}` : ""}${acierta ? " is-acierta" : ""}`} aria-live="polite">
          {trazando ? (
            <p className="sl-visor__letras" translate="no" aria-label={trazando}>{[...trazando].map((l, i) => <i key={i} aria-hidden="true">{l}</i>)}</p>
          ) : aviso ? (
            <p key={aviso.es}><b translate="no">{aviso.es}</b> <span>{aviso.zh}</span></p>
          ) : completa ? (
            <p><b>¡Sopa completa!</b> <span>全部找到了</span></p>
          ) : quedan === 1 ? (
            <p className="sl-visor__racha"><b>¡Solo queda una!</b> <span>最后一个了！</span></p>
          ) : combo >= 2 ? (
            <p key={combo} className="sl-visor__racha"><FlameIcon size={24} fill="currentColor" aria-hidden="true" /><b>Racha x{combo}</b> <span>连击 {combo} 次，继续！</span></p>
          ) : (
            <p className="sl-visor__ayuda">Arrastra, o toca la primera y la última letra <span>拖动连线，或点首尾字母</span></p>
          )}
        </div>

        <ul ref={albumRef} className="sl-album" aria-label="Palabras que buscar · 要找的单词">
          {palabras.map((p, i) => (
            <li key={p.word} className={p.tachada ? "is-hecha" : p.found ? "is-llega" : undefined}>
              <button
                type="button"
                aria-pressed={p.found ? undefined : pista === i}
                aria-label={p.found ? `${p.es}, ${p.zh}. Encontrada. Escuchar · 已找到，听` : `${p.es}, ${p.zh}. Ver dónde está · 提示`}
                onClick={() => {
                  if (p.found) return speak(p.es, 0.85), mandoRef.current?.saluda(p.cells);
                  playClick();
                  setPista(pista === i ? null : i);
                  if (pista !== i) setPalabras((l) => l.map((x, k) => (k === i ? { ...x, conPista: true } : x)));
                }}
              >
                <span className="sl-album__arte" aria-hidden="true"><Arte s={p.arte} mini /></span>
                <span className="sl-album__txt"><b lang="es">{p.es}</b><small lang="zh-CN" translate="no">{p.zh}</small></span>
                {p.found ? <Volume2Icon size={18} aria-hidden="true" /> : <LightbulbIcon size={18} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <LienzoFx ref={lienzoFx} />
      {momentos.map((m) => (
        <Momento key={m.id} m={m} destino={() => albumRef.current?.children[m.n]?.querySelector(".sl-album__arte")}
          alLlegar={(id) => {
            sonido.posar();
            setPalabras((l) => l.map((p, i) => (i === m.n && id.startsWith(`${partidaRef.current}-`) ? { ...p, tachada: true } : p)));
            setMomentos((l) => (l.some((x) => x.id === id) ? l.filter((x) => x.id !== id) : l));
          }} />
      ))}
      {cruza && <VuelaMono />}

      {final && (
        <FinalSopa
          estrellas={!todas ? (encontradas >= palabras.length / 2 ? 1 : 0) : segundos <= 90 ? 3 : segundos <= 180 ? 2 : 1}
          completa={todas}
          puntos={puntos}
          datos={[
            { es: "Palabras", zh: "单词", valor: `${encontradas}/${palabras.length}` },
            { es: "Tiempo", zh: "时间", valor: formatoTiempo(segundos) },
            { es: "Combo", zh: "连击", valor: `x${Math.max(1, mejorCombo)}` },
          ]}
          palabras={palabras}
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
        </FinalSopa>
      )}
    </MarcoPartida>
  );
}

/** Chispas y ambientes van por encima de todo, fuera de .app-stage (que tiene transform) */
const LienzoFx = React.forwardRef(function LienzoFx(_, ref) {
  return createPortal(<canvas ref={ref} className="sl-fx" aria-hidden="true" />, document.body);
});

/** El Rey Mono cruza el paisaje recién abierto (28 poses pintadas en una tira de 7 × 5) */
const VuelaMono = () => createPortal(<div className="sl-vuela" aria-hidden="true"><i className="sl-vuela__estela" /><i className="sl-vuela__nube" /><i className="sl-vuela__mono" /></div>, document.body);
