// Ruleta de palabras · 单词轮盘 (v40): «la rueda de fuego» en la feria de los farolillos. La escena 3D a pantalla completa está en
// ruleta/feria3d.js y se monta con useFeria3D (ruleta/Feria.jsx). Cada palabra acabada sube hecha farolillo a la guirnalda y la feria
// se enciende un poco más. Aquí se decide todo (qué palabra sale, puntos, tiempo); el 3D solo lo representa. Al parar, entran el pergamino con la palabra en chino, las casillas y el teclado (LetrasJuego). Marco común: MarcoPartida.
import { ArrowLeftIcon, ArrowRightIcon, CrownIcon, FlagIcon, HandIcon, FlameIcon, LayersIcon, RotateCcwIcon, RotateCwIcon, TrophyIcon, ZapIcon } from "lucide-react";
import * as React from "react";
import { Link } from "react-router";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { useSound } from "../../lib/sound.jsx";
import { addXp } from "../../lib/gamification.js";
import { speak } from "../../components/lesson/fx.js";
import { MarcoPartida, enPausa, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { Casillas, Mecha, PergaminoPista, TecladoLetras, soloLetras } from "../../components/juegos/LetrasJuego.jsx";
import { Guirnalda, MundoFeria, RuedaPlana, Suelta, subirFarolillo, useFeria3D } from "./ruleta/Feria.jsx";
import { abrir } from "./ruleta/sonidos.js";
import { useJuegoFx, CapaJuegoFx, PantallaFinal, BotonFx, estrellasPorAciertos, sinMovimiento } from "../../components/juegos/JuegoFx.jsx";

const DURACION_GIRO = 4600;
/** Parte de la palabra que ya se ve (0–1): las perlas de la rueda se cargan con ella */
const cargaDe = (palabra, letras) => [...palabra].filter((l) => letras.has(l)).length / palabra.length;
const VERTICAL = () => window.matchMedia("(max-aspect-ratio: 1/1)").matches;

export default function RuletaPage() {
  const { playCorrect, playWrong, playWin, playClick, playSlice } = useSound();
  const [pantalla, setPantalla] = React.useState("select"); // select | playing
  const [palabras, setPalabras] = React.useState([]);
  const [actual, setActual] = React.useState(null);
  const [probadas, setProbadas] = React.useState(new Set());
  const [puntos, setPuntos] = React.useState(0);
  const [completadas, setCompletadas] = React.useState(new Set());
  const [terminado, setTerminado] = React.useState(false);
  const [mensaje, setMensaje] = React.useState("");
  const [racha, setRacha] = React.useState(0);
  const [nivel, setNivel] = React.useState(1);
  const [segundos, setSegundos] = React.useState(0);
  const [tiempoMax, setTiempoMax] = React.useState(60);
  const [inicioPalabra, setInicioPalabra] = React.useState(0);
  const [temblor, setTemblor] = React.useState(false);
  const [fallosPalabra, setFallosPalabra] = React.useState(0);
  const [resultados, setResultados] = React.useState([]); // { es, zh, ok }
  const [error, setError] = React.useState("");
  const [fase, setFase] = React.useState("girar"); // girar | girando | escribir | hecha
  const [rueda, setRueda] = React.useState([]); // palabras que hay ahora mismo en la rueda
  const [giro, setGiro] = React.useState(null); // { id, indice, ms }
  const sectores = React.useMemo(() => rueda.map((p) => ({ texto: p.hintCn })), [rueda]);
  const relojGiro = React.useRef(0);
  const relojRef = React.useRef(null);
  const panelRef = React.useRef(null);
  const guirnaldaRef = React.useRef(null);
  const [encendidas, setEncendidas] = React.useState([]); // farolillos ya en la guirnalda: { es, zh, conFallos }
  const [suelta, setSuelta] = React.useState(false);
  const partidaRef = React.useRef(0);
  const fx = useJuegoFx({ inicio: ["¡Gira la ruleta!", "转动轮盘吧！"] });

  const pendientes = React.useMemo(() => palabras.filter((x) => !completadas.has(x.word)), [palabras, completadas]);
  const total = palabras.length;

  const escribiendo = fase === "escribir";
  const conPanel = escribiendo || fase === "hecha";
  const feria = useFeria3D({
    activa: pantalla === "playing",
    valores: {
      modo: "juego", fase, sectores, giro, ganador: conPanel && giro ? giro.indice : null, apagada: conPanel,
      luz: total ? 0.16 + (0.84 * encendidas.length) / total : 0.16, carga: escribiendo && actual ? cargaDe(actual.word, probadas) : fase === "hecha" ? 1 : 0,
      apuro: escribiendo && segundos <= 10, final: suelta && !terminado,
    },
    luz: total ? encendidas.length / total : 0,
    clave: `${fase}|${suelta}|${pantalla}`,
    encuadre: () => ({ sol: conPanel && !suelta && VERTICAL(), suelto: VERTICAL() }),
    etiqueta: fase === "girar" || (fase === "hecha" && pendientes.length) ? "Girar la ruleta · 转动轮盘" : "Ruleta · 轮盘",
    plana: <RuedaPlana sectores={sectores} giro={giro} apagada={conPanel} />,
    onPulsar: () => (fase === "girando" ? frenar() : (fase === "girar" || fase === "hecha") && girar()),
    onAviso: (a) => {
      if (a?.tipo === "lanzar" && (fase === "girar" || fase === "hecha")) girar();
      if (a?.tipo === "parada") alParar.current(a.id);
    },
  });
  /** Impaciencia permitida: la rueda para antes, en la palabra que ya había salido */
  const frenar = () => feria.api.current?.suceso("frenar");

  const terminar = React.useCallback(() => {
    clearInterval(relojRef.current);
    setSuelta(false);
    setTerminado(true);
    playWin();
    const hechas = completadas.size;
    if (hechas) addXp(hechas * 2);
    // Las que no se completaron también van al repaso
    setResultados((r) => [...r, ...palabras.filter((x) => !completadas.has(x.word)).map((x) => ({ es: x.es, zh: x.hintCn, ok: false, sinJugar: x.word !== actual?.word }))]);
  }, [completadas, palabras, actual, playWin]);

  React.useEffect(() => {
    if (pantalla === "playing" && total > 0 && pendientes.length === 0 && !terminado) {
      // La última palabra llega a la guirnalda y todos los farolillos se sueltan; después, el resultado (un toque lo adelanta)
      const quieto = sinMovimiento();
      const a = setTimeout(() => { setSuelta(true); feria.api.current?.suceso("final"); }, quieto ? 900 : 3000), t = setTimeout(terminar, quieto ? 3600 : 9200);
      return () => { clearTimeout(a); clearTimeout(t); };
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pantalla, pendientes.length, total, terminado, terminar]);

  // Reloj de la palabra: al llegar a 0 se descubre una letra
  React.useEffect(() => {
    if (pantalla !== "playing" || !actual || completadas.has(actual.word) || terminado) return undefined;
    relojRef.current = setInterval(() => {
      if (enPausa()) return;
      setSegundos((s) => {
        if (s <= 1) {
          const ocultas = actual.word.split("").filter((letra) => !probadas.has(letra));
          if (ocultas.length > 0) {
            const letra = ocultas[Math.floor(Math.random() * ocultas.length)];
            setProbadas((p) => new Set(p).add(letra));
            setRacha(0);
            playWrong();
            setMensaje("¡Tiempo agotado! Letra revelada · 时间到！揭示一个字母");
            fx.mono("guino", "¡Te ayudo con una letra!", "我帮你一个字母！");
            setTimeout(() => setMensaje(""), 2000);
          }
          return tiempoMax;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(relojRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pantalla, actual, completadas, terminado, tiempoMax, probadas, playWrong]);

  const empezar = React.useCallback(
    (idTema) => {
      playClick();
      const lista = idTema ? palabrasParaJuego(idTema) : palabrasParaJuego();
      const vistas = new Set();
      const validas = [];
      for (const p of lista) {
        if (!p.espanol || !p.chino) continue;
        const word = soloLetras(p.espanol);
        if (word.length < 3 || word.length > 10 || vistas.has(word)) continue;
        vistas.add(word);
        validas.push({ word, hintCn: p.chino, es: p.espanol });
      }
      if (validas.length === 0) {
        setPantalla("select");
        setError('Este módulo no tiene palabras válidas para este juego. Prueba con otro módulo o selecciona "Todos los módulos".');
        return;
      }
      setError("");
      const elegidas = validas.slice(0, 24);
      setPalabras(elegidas);
      reiniciar(elegidas);
      setPantalla("playing");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playClick],
  );

  const siguiente = useSiguienteUnidad(empezar);

  function reiniciar(lista = palabras) {
    clearTimeout(relojGiro.current);
    setFase("girar");
    setRueda(lista);
    setGiro(null);
    setCompletadas(new Set());
    setPuntos(0);
    setProbadas(new Set());
    setActual(null);
    setTerminado(false);
    setMensaje("");
    setRacha(0);
    setNivel(1);
    setSegundos(0);
    setTiempoMax(60);
    setFallosPalabra(0);
    setResultados([]);
    setEncendidas([]);
    setSuelta(false);
    partidaRef.current++;
    fx.mono("saluda", "¡Gira la ruleta!", "转动轮盘吧！");
  }

  const lanzar = (lista) => {
    const id = Date.now();
    abrir();
    if (!feria.lista) playSlice();
    setFase("girando");
    setGiro({ id, indice: Math.floor(Math.random() * lista.length), ms: DURACION_GIRO });
    fx.mono("poder", "¡Que gire!", "转起来！");
  };
  // Un toque gira siempre: si aún está la palabra anterior, la rueda vuelve sin ella y se lanza sola
  const girar = () => {
    if (fase === "girar") return lanzar(rueda);
    if (fase !== "hecha" || !pendientes.length) return undefined;
    setActual(null);
    setRueda(pendientes);
    setGiro(null);
    setFase("girando");
    relojGiro.current = setTimeout(() => lanzar(pendientes), sinMovimiento() ? 60 : 480);
    return undefined;
  };

  const alParar = React.useRef(null);
  alParar.current = (id) => {
    if (fase !== "girando" || giro?.id !== id) return;
    clearTimeout(relojGiro.current);
    const palabra = rueda[giro.indice];
    if (!feria.lista) playSlice();
    setProbadas(new Set());
    setFallosPalabra(0);
    // Un momento con el sector ganador encendido antes de escribir
    relojGiro.current = setTimeout(
      () => {
        setActual(palabra);
        setInicioPalabra(Date.now());
        setSegundos(tiempoMax);
        setFase("escribir");
        fx.mono("feliz", "¡Escríbela en español!", "用西班牙语拼出来！");
      },
      sinMovimiento() ? 0 : 750,
    );
  };
  // Si el 3D no está disponible (o se corta), la palabra sale igualmente
  React.useEffect(() => {
    if (!giro || fase !== "girando") return undefined;
    const t = setTimeout(() => alParar.current(giro.id), giro.ms + (feria.lista ? 2500 : 250));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giro, fase]);
  React.useEffect(() => () => clearTimeout(relojGiro.current), []);

  const probarLetra = (letra) => {
    if (!actual || completadas.has(actual.word) || terminado) return;
    const nuevas = new Set(probadas).add(letra);
    setProbadas(nuevas);
    if (!actual.word.includes(letra)) {
      if (feria.lista) feria.api.current?.suceso("fallo");
      else playWrong();
      setRacha(0);
      setFallosPalabra((f) => f + 1);
      setTemblor(true);
      setTimeout(() => setTemblor(false), 600);
      fx.fallo({});
      return;
    }
    const nuevaRacha = racha + 1;
    if (feria.lista) feria.api.current?.suceso("letra", { racha, carga: cargaDe(actual.word, nuevas) });
    else playCorrect();
    setRacha(nuevaRacha);
    const segundosUsados = (Date.now() - inicioPalabra) / 1000;
    const extraRapidez = segundosUsados < 15 ? 30 : segundosUsados < 30 ? 15 : 0;
    const multi = 1 + Math.min(Math.floor(nuevaRacha / 3), 3);
    setPuntos((p) => p + (10 + Math.min(nuevaRacha, 6) * 3 + extraRapidez) * multi);
    if (nuevaRacha % 3 === 0) fx.mono("poder", `¡Racha de ${nuevaRacha}! Puntos ×${multi}`, `连对 ${nuevaRacha} 个！得分 ×${multi}`);
    if (actual.word.split("").every((l) => nuevas.has(l))) {
      // ¡Palabra completa!
      playWin();
      feria.api.current?.suceso("completa", { hechas: completadas.size });
      setFase("hecha");
      setCompletadas((c) => new Set(c).add(actual.word));
      setPuntos((p) => p + 50 + Math.floor((segundos / tiempoMax) * 50));
      setRacha(0);
      setResultados((r) => [...r, { es: actual.es, zh: actual.hintCn, ok: fallosPalabra === 0, conFallos: fallosPalabra > 0 }]);
      fx.acierto({ decir: false, desde: panelRef.current });
      setTimeout(() => speak(actual.es, 0.9), 700);
      const farolillo = { es: actual.es, zh: actual.hintCn, conFallos: fallosPalabra > 0 }, partida = partidaRef.current;
      setTimeout(() => subirFarolillo({ texto: actual.es, desde: panelRef.current?.querySelector(".jp34-casillas"), hasta: guirnaldaRef.current?.children[completadas.size], alLlegar: () => partida === partidaRef.current && setEncendidas((l) => [...l, farolillo]) }), sinMovimiento() ? 0 : 420);
      const hechas = completadas.size + 1;
      if (hechas % 3 === 0) {
        setNivel((n) => Math.min(n + 1, 5));
        setTiempoMax((t) => Math.max(t - 8, 30));
      }
    }
  };

  if (pantalla === "select") {
    return (
      <SelectorTemaJuego juego="ruleta" mundo={<MundoFeria />} error={error} onIniciar={empezar} />
    );
  }

  const restan = pendientes.length;
  return (
    <MarcoPartida
      juego="ruleta"
      titulo="Ruleta de palabras"
      tituloZh="单词轮盘"
      onUnidad={empezar}
      progreso={total ? completadas.size / total : 0}
      fondo={<>{feria.capa}{escribiendo && segundos <= 10 && <div className="rf-poco" style={{ position: "absolute", inset: 0 }} />}</>}
      marcador={[
        { icono: <ZapIcon size={17} />, valor: puntos, es: "Puntos", zh: "分" },
        { icono: <FlameIcon size={17} />, valor: racha >= 3 ? `${racha} ×${1 + Math.min(Math.floor(racha / 3), 3)}` : racha, es: "Racha", zh: "连击", tono: "rojo", pulso: racha >= 3 },
        { icono: <TrophyIcon size={17} />, valor: `${completadas.size}/${total}`, es: "Palabras", zh: "词", tono: "jade" },
        { icono: <CrownIcon size={17} />, valor: nivel, es: "Nivel", zh: "级", tono: "tinta" },
      ]}
      acciones={[{ icono: <FlagIcon size={20} />, es: "Terminar la partida", zh: "结束游戏", onClick: () => (playClick(), terminar()), disabled: terminado, confirmar: true }]}
    >
      <div className={`rf-campo${suelta ? " es-suelta" : ""}${feria.lista ? " es-3d" : ""}`} data-fase={suelta ? "final" : fase}>
      <Guirnalda ref={guirnaldaRef} total={total} hechas={encendidas} />
      <div className="jp34-letras jp34-rl" data-fase={fase}>
        <div className="jp34-letras__objeto">
          {feria.mando}
        </div>

        <div className={`jp34-letras__panel${temblor ? " jp34-tiembla" : ""}`} ref={panelRef}>
          {conPanel ? (
            <div className="jp34-letras__panel jp34-entra" key={actual.word}>
              <PergaminoPista zh={actual.hintCn} mono={fx.estado.mono} es={fase === "hecha" ? actual.es : ""} ayuda={escribiendo ? mensaje || "Escríbela en español · 用西班牙语拼写" : fallosPalabra ? "¡Completa! · 完成！" : "¡Sin fallos! · 零失误！"} />
              <Casillas texto={actual.es} probadas={probadas} estado={fase === "hecha" ? "bien" : "jugando"} />
              {escribiendo ? (
                <>
                  <Mecha segundos={segundos} maximo={tiempoMax} />
                  <TecladoLetras palabra={actual.word} probadas={probadas} activo={!terminado} onLetra={probarLetra} />
                </>
              ) : (
                <div className="jp34-acciones">
                  {restan > 0 && (
                    <button type="button" className="jp34-accion" onClick={girar} autoFocus>
                      <RotateCwIcon size={22} aria-hidden="true" /> Girar otra vez · 再转一次
                    </button>
                  )}
                  <p className="jp34-lema">{restan ? <>Quedan <b>{restan}</b> palabras · 还剩 <b>{restan}</b> 个词</> : "¡Has completado la ruleta! · 轮盘全部完成！"}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="jp34-acciones">
              {fase === "girar" && (
                <p className="jp34-lema">
                  Gira, mira la palabra en chino y escríbela en español.
                  <br />
                  转动轮盘，看中文，拼出西班牙语。
                </p>
              )}
              {fase === "girando" && feria.lista ? (
                <button type="button" className="jp34-accion rf-frenar" onClick={frenar}>
                  <HandIcon size={22} aria-hidden="true" /> ¡Para ya! · 快停下！
                </button>
              ) : (
                <button type="button" className="jp34-accion" onClick={girar} disabled={fase === "girando"}>
                  <RotateCwIcon size={22} aria-hidden="true" /> {fase === "girando" ? "Girando… · 转动中" : "Girar · 转动"}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      </div>

      {suelta && !terminado && <Suelta palabras={encendidas} onFin={terminar} />}
      <CapaJuegoFx fx={fx} conMono={false} />

      {terminado && (
        <PantallaFinal
          estrellas={estrellasPorAciertos(completadas.size, total)}
          sello="轮"
          titulo={completadas.size === total ? "¡Felicidades!" : undefined}
          tituloZh={completadas.size === total ? "恭喜 · 全部完成" : undefined}
          datos={[
            { etiqueta: "Puntos · 得分", valor: puntos },
            { etiqueta: "Palabras · 单词", valor: `${completadas.size}/${total}` },
            { etiqueta: "Nivel · 等级", valor: nivel },
          ]}
          repaso={resultados}
          nota={completadas.size ? `+${completadas.size * 2} XP · 经验` : ""}
        >
          <BotonFx
            tono="oro"
            onClick={() => {
              playClick();
              reiniciar();
            }}
          >
            <RotateCcwIcon size={18} aria-hidden="true" /> Jugar de nuevo · 再玩一次
          </BotonFx>
          {siguiente && (
            <BotonFx tono="laca" onClick={siguiente.jugar}>
              <ArrowRightIcon size={18} aria-hidden="true" /> Unidad {siguiente.numero} · 下一单元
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
