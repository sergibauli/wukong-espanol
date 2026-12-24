// Palabra desordenada · 单词重组 (v34): la imprenta del palacio. Los tipos de madera de la caja vuelan al componedor de latón;
// al acertar, la palabra sale impresa en papel con su sello. Marco común: MarcoPartida; rondas de diez palabras.
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, DeleteIcon, FlagIcon, FlameIcon, LayersIcon, RotateCcwIcon, SkipForwardIcon, StarIcon, TimerIcon, Volume2Icon, ZapIcon } from "lucide-react";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { addXp } from "../../lib/gamification.js";
import { MarcoPartida, enPausa, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { soloLetras } from "../../components/juegos/LetrasJuego.jsx";
import { useJuegoFx, CapaJuegoFx, PantallaFinal, BotonFx, estrellasPorAciertos, sinMovimiento } from "../../components/juegos/JuegoFx.jsx";
import "../../styles/v34-juegos-palabras-letras.css";
import "../../styles/v34-juegos-palabras-imprenta.css";

const RONDA = 10;

/** Baraja las letras (nunca devuelve la palabra tal cual si se puede evitar) */
function desordenar(palabra) {
  const letras = [...palabra];
  let intentos = 0;
  do {
    for (let i = letras.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letras[i], letras[j]] = [letras[j], letras[i]];
    }
    intentos++;
  } while (letras.join("") === palabra && intentos < 10);
  return letras.join("");
}

const barajarIndices = (n) => Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
/** Qué tipos de la caja (posiciones) están ya colocados */
function colocados(desordenada, respuesta) {
  const libres = [...desordenada], usados = [];
  for (const letra of respuesta) {
    const k = libres.indexOf(letra);
    if (k >= 0) {
      usados.push(k);
      libres[k] = null;
    }
  }
  return usados;
}
const formatoTiempo = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function ScramblePage() {
  const { playCorrect, playWrong, playWin, playClick } = useSound();
  const [pantalla, setPantalla] = React.useState("select"); // select | playing
  const [palabras, setPalabras] = React.useState([]);
  const [indice, setIndice] = React.useState(0);
  const [desordenada, setDesordenada] = React.useState("");
  const [respuesta, setRespuesta] = React.useState("");
  const [puntos, setPuntos] = React.useState(0);
  const [racha, setRacha] = React.useState(0);
  const [mejorRacha, setMejorRacha] = React.useState(0);
  const [segundos, setSegundos] = React.useState(0);
  const [fase, setFase] = React.useState("playing"); // playing | correct | wrong | won
  const [verSignificado, setVerSignificado] = React.useState(false);
  const [multiplicador, setMultiplicador] = React.useState(1);
  const [resultados, setResultados] = React.useState([]); // { es, zh, ok }
  const [ganados, setGanados] = React.useState(0);
  const [error, setError] = React.useState("");
  const ordenRef = React.useRef([]);
  const inicioRef = React.useRef(0); // primera palabra de la ronda dentro del orden: la ronda siguiente trae palabras nuevas
  const vueloRef = React.useRef(null); // de dónde sale el tipo que se acaba de colocar
  const galeraRef = React.useRef(null);
  const fx = useJuegoFx({ inicio: ["¡Ordena las letras!", "把字母排好！"] });

  const empezar = React.useCallback(
    (idTema) => {
      playClick();
      const lista = idTema ? palabrasParaJuego(idTema) : palabrasParaJuego();
      const vistas = new Set();
      const validas = [];
      for (const p of lista) {
        if (!p.espanol || !p.chino) continue;
        const word = soloLetras(p.espanol);
        if (word.length < 3 || word.length > 12 || vistas.has(word)) continue;
        vistas.add(word);
        validas.push({ word, hint: p.espanol, hintCn: p.chino });
      }
      if (validas.length === 0) {
        setPantalla("select");
        setError('Este módulo no tiene palabras válidas para este juego. Prueba con otro módulo o selecciona "Todos los módulos".');
        return;
      }
      setError("");
      setPalabras(validas);
      ordenRef.current = barajarIndices(validas.length);
      inicioRef.current = 0;
      setIndice(0);
      setPuntos(0);
      setRacha(0);
      setMejorRacha(0);
      setSegundos(0);
      setFase("playing");
      setMultiplicador(1);
      setResultados([]);
      setPantalla("playing");
      fx.mono("saluda", "¡Ordena las letras!", "把字母排好！");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playClick],
  );

  const total = Math.min(RONDA, palabras.length);
  const actual = palabras[ordenRef.current[(inicioRef.current + indice) % Math.max(1, palabras.length)]];
  const siguienteUnidad = useSiguienteUnidad(empezar);

  React.useEffect(() => {
    if (pantalla === "playing" && actual) {
      setDesordenada(desordenar(actual.word));
      setRespuesta("");
      setFase("playing");
      setVerSignificado(false);
    }
  }, [indice, pantalla, actual]);

  // Reloj: corre mientras se juega
  React.useEffect(() => {
    if (pantalla !== "playing" || fase === "won") return undefined;
    const reloj = setInterval(() => !enPausa() && setSegundos((s) => s + 1), 1000);
    return () => clearInterval(reloj);
  }, [pantalla, fase]);

  const comprobar = () => {
    if (!respuesta.trim() || fase !== "playing" || !actual) return;
    if (respuesta.trim().toUpperCase() === actual.word) {
      playCorrect();
      const suma = 100 + racha * 10 + Math.floor((multiplicador - 1) * 50);
      const nuevaRacha = racha + 1;
      setFase("correct");
      setPuntos((p) => p + suma);
      setRacha(nuevaRacha);
      setMejorRacha((m) => Math.max(m, nuevaRacha));
      try {
        const guardada = parseInt(localStorage.getItem("scramble_best") || "0", 10);
        if (nuevaRacha > guardada) localStorage.setItem("scramble_best", String(nuevaRacha));
      } catch {}
      setMultiplicador((m) => Math.min(m + 0.5, 3));
      setResultados((r) => [...r, { es: actual.hint, zh: actual.hintCn, ok: true }]);
      setGanados(suma);
      fx.acierto({ decir: false, desde: galeraRef.current, racha: nuevaRacha });
      setTimeout(() => speak(actual.hint, 0.9), 700);
    } else {
      playWrong();
      setFase("wrong");
      setRacha(0);
      setMultiplicador(1);
      setResultados((r) => [...r, { es: actual.hint, zh: actual.hintCn, ok: false }]);
      fx.fallo({});
      setTimeout(() => speak(actual.hint, 0.85), 700);
    }
  };

  const terminar = () => {
    setFase("won");
    playWin();
    const bien = resultados.filter((r) => r.ok).length;
    if (bien) addXp(bien * 2);
  };
  const siguiente = () => {
    playClick();
    if (indice < total - 1) setIndice((i) => i + 1);
    else terminar();
  };

  const saltar = () => {
    if (actual && fase === "playing") setResultados((r) => [...r, { es: actual.hint, zh: actual.hintCn, ok: false }]);
    setRacha(0);
    setMultiplicador(1);
    siguiente();
  };

  // Teclado: un único listener mientras se juega, que siempre llama a la versión actual del manejador
  const teclaRef = React.useRef(null);
  teclaRef.current = (evento) => {
    if (evento.target?.closest?.("input, textarea, [contenteditable]") || evento.ctrlKey || evento.metaKey || evento.altKey) return;
    if (evento.key === "Enter") {
      // Sin esto, con un botón enfocado (p. ej. «Saltar») Enter comprobaba y además pulsaba ese botón.
      evento.preventDefault();
      if (fase === "playing") comprobar();
      else if (fase === "correct" || fase === "wrong") siguiente();
      return;
    }
    if (fase !== "playing" || !actual) return;
    if (evento.key === "Backspace") {
      evento.preventDefault();
      setRespuesta((r) => r.slice(0, -1));
      return;
    }
    // Con el IME chino activo la tecla llega como «Process»: se usa el código físico (KeyA → A).
    let letra = evento.key.length === 1 ? evento.key.toUpperCase() : "";
    if (!letra && /^Key[A-Z]$/.test(evento.code || "")) letra = evento.code.slice(3);
    if (!/^[A-ZÑ]$/.test(letra)) return;
    evento.preventDefault();
    setRespuesta((r) => {
      const libres = desordenada.split("");
      for (const usada of r) {
        const k = libres.indexOf(usada);
        if (k >= 0) libres[k] = null;
      }
      return libres.includes(letra) && r.length < desordenada.length ? r + letra : r;
    });
  };
  React.useEffect(() => {
    if (pantalla !== "playing") return undefined;
    const tecla = (evento) => teclaRef.current?.(evento);
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [pantalla]);

  // El tipo recién colocado vuela desde su sitio en la caja hasta el componedor
  const largoAntes = React.useRef(0);
  React.useLayoutEffect(() => {
    const crece = respuesta.length > largoAntes.current;
    largoAntes.current = respuesta.length;
    if (!crece || sinMovimiento() || !galeraRef.current) return;
    const hueco = galeraRef.current.children[respuesta.length - 1]?.querySelector(".jp34-tipo");
    const caja = galeraRef.current.closest(".jp34-imp").querySelector(".jp34-caja");
    const usadosAhora = colocados(desordenada, respuesta);
    const origen = caja?.children[vueloRef.current ?? usadosAhora.at(-1)];
    vueloRef.current = null;
    if (!hueco || !origen) return;
    const a = origen.getBoundingClientRect(), b = hueco.getBoundingClientRect();
    hueco.animate(
      [
        { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`, zIndex: 3 },
        { transform: `translate(${(a.left - b.left) * 0.35}px, ${(a.top - b.top) * 0.35 - 26}px) scale(1.18) rotate(-5deg)`, offset: 0.6, zIndex: 3 },
        { transform: "none", zIndex: 3 },
      ],
      { duration: 280, easing: "cubic-bezier(.3,.6,.3,1)" },
    );
  }, [respuesta, desordenada]);

  if (pantalla === "select") {
    return (
      <SelectorTemaJuego juego="scramble" error={error} onIniciar={empezar} />
    );
  }

  const usados = colocados(desordenada, respuesta);
  const poner = (i) => {
    if (fase !== "playing" || usados.includes(i)) return;
    playClick();
    vueloRef.current = i;
    setRespuesta((r) => (r.length < desordenada.length ? r + desordenada[i] : r));
  };
  const quitar = (posicion) => {
    if (fase !== "playing") return;
    setRespuesta(respuesta.slice(0, posicion) + respuesta.slice(posicion + 1));
  };

  const largo = desordenada.length;
  const aciertos = resultados.filter((r) => r.ok).length;
  const repetir = () => {
    playClick();
    inicioRef.current = (inicioRef.current + total) % palabras.length;
    setIndice(0);
    setPuntos(0);
    setRacha(0);
    setMejorRacha(0);
    setSegundos(0);
    setMultiplicador(1);
    setResultados([]);
    setFase("playing");
    setDesordenada(desordenar(palabras[ordenRef.current[inicioRef.current]].word));
    setRespuesta("");
    setVerSignificado(false);
    fx.mono("saluda", "¡Otra vez!", "再来一次！");
  };

  const sabe = verSignificado || fase !== "playing";

  return (
    <MarcoPartida
      juego="scramble"
      titulo="Palabra desordenada"
      tituloZh="单词重组"
      onUnidad={empezar}
      progreso={total ? resultados.length / total : 0}
      marcador={[
        { icono: <ZapIcon size={17} />, valor: puntos, es: "Puntos", zh: "分" },
        { icono: <FlameIcon size={17} />, valor: racha, es: "Racha", zh: "连击", tono: "rojo", pulso: racha >= 3 },
        { icono: <StarIcon size={17} />, valor: `${Math.min(indice + 1, total)}/${total}`, es: "Palabra", zh: "词", tono: "jade" },
        { icono: <TimerIcon size={17} />, valor: formatoTiempo(segundos), es: "Tiempo", zh: "时间", tono: "tinta" },
      ]}
      acciones={[{ icono: <FlagIcon size={20} />, es: "Terminar la partida", zh: "结束游戏", onClick: () => (playClick(), terminar()), disabled: fase === "won", confirmar: true }]}
    >
      <div className="jp34-imp" data-fase={fase} style={{ "--n": largo }}>
        <div className="jp34-imp__hoja" key={`h${indice}`}>
          {fase === "wrong" ? (
            <div className="jp34-imp__prueba">
              <strong lang="es">{actual?.hint}</strong>
              <span lang="zh-CN" translate="no">{actual?.hintCn}</span>
            </div>
          ) : sabe ? (
            <p className="jp34-imp__significado"><small>Significado · 意思</small><b lang="zh-CN" translate="no">{actual?.hintCn}</b></p>
          ) : (
            <button type="button" className="jp34-imp__lacre" onClick={() => (playClick(), setVerSignificado(true))}>
              <i aria-hidden="true" translate="no">意</i>
              <span><b>Ver el significado</b><small>点击看意思</small></span>
            </button>
          )}
          <button type="button" className="jp34-pista__oir" onClick={() => actual && speak(actual.hint, 0.85)} aria-label="Escuchar la palabra · 听单词"><Volume2Icon size={22} aria-hidden="true" /></button>
        </div>

        <div className={`jp34-componedor${fase === "wrong" ? " jp34-tiembla" : ""}`}>
          <div ref={galeraRef} className="jp34-componedor__canal">
            {Array.from({ length: largo }, (_x, posicion) => {
              const letra = respuesta[posicion];
              const solucion = fase === "wrong" ? actual?.word[posicion] : null;
              return (
                <button key={posicion} type="button" data-dado={(solucion && solucion !== letra) || undefined} onClick={() => letra && quitar(posicion)} disabled={!letra || fase !== "playing"} aria-label={letra ? `Quitar ${letra} · 移除` : `Hueco ${posicion + 1} · 空位`} style={{ "--i": posicion }}>
                  {(solucion || letra) && <span className="jp34-tipo" translate="no">{solucion || letra}</span>}
                </button>
              );
            })}
          </div>
        </div>
        <p className="jp34-lema jp34-imp__aviso" aria-live="polite">
          {fase === "playing" ? (
            <>Toca las letras en orden · 按顺序点字母</>
          ) : fase === "correct" ? (
            <b>¡Impreso! +{ganados} puntos · 印好了！</b>
          ) : (
            <b>Así se escribe · 正确写法</b>
          )}
        </p>

        <div className="jp34-caja" key={`c${indice}-${desordenada}`}>
          {fase !== "playing" && fase !== "wrong" && (
            // La prensa baja, estampa la palabra compuesta y el papel sale hacia el alumno
            <div className="jp34-prensa">
              <div className="jp34-prensa__papel">
                <strong lang="es" style={{ "--l": Math.max(5, ...String(actual?.hint).split(/\s+/).map((p) => p.length)) }}>{actual?.hint}</strong>
                <p><span lang="zh-CN" translate="no">{actual?.hintCn}</span><i translate="no" aria-hidden="true">印</i></p>
              </div>
              <div className="jp34-prensa__plancha" aria-hidden="true"><b /><u /></div>
            </div>
          )}
          {fase === "wrong" && (
            <div className="jp34-caja__mono">
              <img src={`./mono/${fx.estado.mono.pose}.webp`} alt="" aria-hidden="true" />
              {fx.estado.mono.es && <p>{fx.estado.mono.es}<span translate="no">{fx.estado.mono.zh}</span></p>}
            </div>
          )}
          {fase === "playing" && [...desordenada].map((letra, i) => {
            const usado = usados.includes(i);
            return (
              <button key={i} type="button" className={usado ? "is-usado" : undefined} style={{ "--i": i, "--g": `${((i * 37) % 7) - 3}deg` }} onClick={() => poner(i)} disabled={usado || fase !== "playing"} aria-label={`Letra ${letra} · 字母`}>
                <span className="jp34-tipo" translate="no">{letra}</span>
              </button>
            );
          })}
        </div>

        <div className="jp34-imp__acciones">
          {fase === "playing" ? (
            <>
              <button type="button" className="jp34-accion jp34-accion--linea" onClick={() => (playClick(), setRespuesta(""))} disabled={!respuesta} aria-label="Borrar todo · 清除"><DeleteIcon size={22} aria-hidden="true" /></button>
              <button type="button" className="jp34-accion" onClick={comprobar} disabled={respuesta.length !== largo}><CheckIcon size={22} strokeWidth={3} aria-hidden="true" /> Comprobar · 检查</button>
              <button type="button" className="jp34-accion jp34-accion--linea" onClick={saltar} aria-label="Saltar esta palabra · 跳过"><SkipForwardIcon size={22} aria-hidden="true" /></button>
            </>
          ) : (
            <button type="button" className="jp34-accion" onClick={siguiente} disabled={fase === "won"}>{indice < total - 1 ? "Siguiente · 下一个" : "Ver resultado · 看结果"} <ArrowRightIcon size={22} aria-hidden="true" /></button>
          )}
        </div>
      </div>

      <CapaJuegoFx fx={fx} conMono={false} />

      {fase === "won" && (
        <PantallaFinal
          estrellas={estrellasPorAciertos(aciertos, total)}
          sello="印"
          datos={[
            { etiqueta: "Puntos · 得分", valor: puntos },
            { etiqueta: "Aciertos · 答对", valor: `${aciertos}/${total}` },
            { etiqueta: "Mejor racha · 最佳连击", valor: mejorRacha },
            { etiqueta: "Tiempo · 时间", valor: formatoTiempo(segundos) },
          ]}
          repaso={resultados}
          nota={aciertos ? `+${aciertos * 2} XP · 经验` : ""}
        >
          <BotonFx tono="oro" onClick={repetir}>
            <RotateCcwIcon size={18} aria-hidden="true" /> Otra ronda · 再来一轮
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
