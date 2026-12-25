// Palabra desordenada · 单词重组 (v37): la Puerta del Dragón (鲤鱼跃龙门). Cada letra viaja a lomos de una carpa; el alumno las pone en fila
// al pie de la cascada y, si la palabra está bien, saltan juntas. Aquí van las reglas y los puntos; la poza está en ./desordenada/.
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
import { useJuegoFx, CapaJuegoFx, PantallaFinal, BotonFx, estrellasPorAciertos } from "../../components/juegos/JuegoFx.jsx";
import "../../styles/v34-juegos-palabras-letras.css";
import { Carpas, EntradaPoza, LienzoPoza, usePoza } from "./desordenada/Poza.jsx";
import { son } from "./desordenada/sonidos.js";
import "../../styles/v37-juegos-desordenada.css";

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
const formatoTiempo = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function ScramblePage() {
  const { playCorrect, playWrong, playWin, playClick } = useSound();
  const [pantalla, setPantalla] = React.useState("select"); // select | playing
  const [palabras, setPalabras] = React.useState([]);
  const [indice, setIndice] = React.useState(0);
  const [desordenada, setDesordenada] = React.useState("");
  const [orden, setOrden] = React.useState([]); // carpas en la fila, por su número: orden[0] lleva la primera letra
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
  const mando = usePoza();
  const respuesta = orden.map((i) => desordenada[i]).join("");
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

  const nueva = (palabra) => {
    const letras = desordenar(palabra);
    setDesordenada(letras);
    setOrden([]);
    mando.palabra([...letras]);
  };
  /** Cambia la fila y manda nadar a las carpas */
  const poneOrden = (siguiente) => {
    setOrden(siguiente);
    mando.ordenar(siguiente);
  };
  React.useEffect(() => {
    if (pantalla === "playing" && actual) {
      nueva(actual.word);
      setFase("playing");
      setVerSignificado(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      const tarda = mando.poza?.saltar(orden) ?? 0;
      son.salto(orden.length);
      if (tarda) setTimeout(() => son.puerta(), tarda - 250);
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
      fx.mono(nuevaRacha >= 3 ? "poder" : "feliz");
      setTimeout(() => speak(actual.hint, 0.9), 700);
    } else {
      playWrong();
      son.fallo();
      corregir();
      setFase("wrong");
      setRacha(0);
      setMultiplicador(1);
      setResultados((r) => [...r, { es: actual.hint, zh: actual.hintCn, ok: false }]);
      fx.fallo({});
      setTimeout(() => speak(actual.hint, 0.85), 700);
    }
  };

  // Fallo: las carpas se recolocan solas en el orden correcto; las que estaban mal llevan la ficha verde
  const corregir = () => {
    const libres = [...orden], buena = [];
    [...actual.word].forEach((letra, i) => { if (desordenada[orden[i]] === letra) { buena[i] = orden[i]; libres.splice(libres.indexOf(orden[i]), 1); } });
    [...actual.word].forEach((letra, i) => { if (buena[i] === undefined) buena[i] = libres.splice(libres.findIndex((k) => desordenada[k] === letra), 1)[0]; });
    buena.forEach((k, i) => orden[i] !== k && mando.poza?.tono(k, "jade"));
    poneOrden(buena);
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
      if (orden.length) { poneOrden(orden.slice(0, -1)); son.vuelve(); }
      return;
    }
    // Con el IME chino activo la tecla llega como «Process»: se usa el código físico (KeyA → A).
    let letra = evento.key.length === 1 ? evento.key.toUpperCase() : "";
    if (!letra && /^Key[A-Z]$/.test(evento.code || "")) letra = evento.code.slice(3);
    if (!/^[A-ZÑ]$/.test(letra)) return;
    evento.preventDefault();
    const k = [...desordenada].findIndex((l, i) => l === letra && !orden.includes(i));
    if (k >= 0) poner(k);
  };
  React.useEffect(() => {
    if (pantalla !== "playing") return undefined;
    const tecla = (evento) => teclaRef.current?.(evento);
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [pantalla]);

  const poner = (i) => {
    if (fase === "playing" && !orden.includes(i)) poneOrden([...orden, i]);
  };
  const quitar = (i) => {
    if (fase !== "playing") return;
    son.vuelve();
    poneOrden(orden.filter((k) => k !== i));
  };

  if (pantalla === "select") {
    return (
      <SelectorTemaJuego juego="scramble" error={error} onIniciar={empezar} mundo={<EntradaPoza />} />
    );
  }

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
    nueva(palabras[ordenRef.current[inicioRef.current]].word);
    setVerSignificado(false);
    fx.mono("saluda", "¡Otra vez!", "再来一次！");
  };

  return (
    <MarcoPartida
      juego="scramble"
      titulo="Palabra desordenada"
      tituloZh="单词重组"
      onUnidad={empezar}
      fondo={<LienzoPoza mando={mando} />}
      progreso={total ? resultados.length / total : 0}
      marcador={[
        { icono: <ZapIcon size={17} />, valor: puntos, es: "Puntos", zh: "分" },
        { icono: <FlameIcon size={17} />, valor: racha, es: "Racha", zh: "连击", tono: "rojo", pulso: racha >= 3 },
        { icono: <StarIcon size={17} />, valor: `${Math.min(indice + 1, total)}/${total}`, es: "Palabra", zh: "词", tono: "jade" },
        { icono: <TimerIcon size={17} />, valor: formatoTiempo(segundos), es: "Tiempo", zh: "时间", tono: "tinta" },
      ]}
      acciones={[{ icono: <FlagIcon size={20} />, es: "Terminar la partida", zh: "结束游戏", onClick: () => (playClick(), terminar()), disabled: fase === "won", confirmar: true }]}
    >
      <div className="pd-campo" data-fase={fase} style={{ "--n": largo }}>
        <Carpas mando={mando} letras={[...desordenada]} orden={orden} activa={fase === "playing"} onPoner={poner} onQuitar={quitar} onMover={setOrden} />

        <div className="pd-roca" key={`h${indice}`}>
          {fase === "playing" && !verSignificado && (
            <button type="button" className="pd-sello" onClick={() => (playClick(), setVerSignificado(true))}>
              <i aria-hidden="true" translate="no">意</i>
              <span>Ver el significado<small>看意思</small></span>
            </button>
          )}
          {fase === "playing" && verSignificado && <p className="pd-cinta" lang="zh-CN" translate="no"><b>{actual?.hintCn}</b></p>}
          <button type="button" className="pd-sello pd-sello--oir" onClick={() => actual && speak(actual.hint, 0.85)}>
            <i aria-hidden="true"><Volume2Icon size={26} /></i>
            <span>Escuchar<small>听单词</small></span>
          </button>
        </div>

        <div className="pd-pie">
        {fase !== "playing" && fase !== "won" && (
          <div className={`pd-palabra${fase === "wrong" ? " es-fallo" : ""}`} key={`r${indice}`}>
            {fase === "wrong" && <img src={`./mono/${fx.estado.mono.pose}.webp`} alt="" aria-hidden="true" />}
            <div>
              <small>{fase === "correct" ? <>¡Saltaron la puerta! · 跃过龙门！</> : <>Así se escribe · 正确写法</>}</small>
              <strong lang="es" style={{ "--l": Math.max(5, ...String(actual?.hint).split(/\s+/).map((p) => p.length)) }}>{actual?.hint}</strong>
              <span lang="zh-CN" translate="no">{actual?.hintCn}</span>
              {fase === "correct" && <em>+{ganados} puntos · 分</em>}
            </div>
          </div>
        )}
          <p className="pd-aviso" aria-live="polite">
            {fase === "playing" ? (respuesta.length === largo ? <>¿Está bien? Comprueba la palabra · 检查一下</> : <>Pon las carpas en orden · 把锦鲤排好</>) : fase === "correct" ? null : <>Las verdes estaban mal puestas · 绿色的放错了</>}
          </p>
          <div className="pd-acciones">
            {fase === "playing" ? (
              <>
                <button type="button" className="jp34-accion jp34-accion--linea" onClick={() => (playClick(), poneOrden([]))} disabled={!orden.length} aria-label="Borrar todo · 清除"><DeleteIcon size={22} aria-hidden="true" /></button>
                <button type="button" className="jp34-accion" onClick={comprobar} disabled={respuesta.length !== largo}><CheckIcon size={22} strokeWidth={3} aria-hidden="true" /> Comprobar · 检查</button>
                <button type="button" className="jp34-accion jp34-accion--linea" onClick={saltar} aria-label="Saltar esta palabra · 跳过"><SkipForwardIcon size={22} aria-hidden="true" /></button>
              </>
            ) : (
              <button type="button" className="jp34-accion" onClick={siguiente} disabled={fase === "won"}>{indice < total - 1 ? "Siguiente · 下一个" : "Ver resultado · 看结果"} <ArrowRightIcon size={22} aria-hidden="true" /></button>
            )}
          </div>
        </div>
      </div>

      <CapaJuegoFx fx={fx} conMono={false} />

      {fase === "won" && (
        <PantallaFinal
          estrellas={estrellasPorAciertos(aciertos, total)}
          sello="龙"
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
