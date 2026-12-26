// Ahorcado · 猜词游戏 (v40, «La noche de los faroles»): el Rey Mono navega por un canal en 3D (ahorcado/noche3d.js) de puerta en puerta.
// Cada fallo suelta un farol, que cae al agua; cada palabra resuelta sube al cielo en el suyo y la barca pasa a la puerta siguiente.
// Rondas de ocho palabras: cada palabra se resuelve en la misma pantalla y al acabar la ronda llega el repaso con audio.
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, FlagIcon, FlameIcon, LampIcon, LayersIcon, RotateCcwIcon, TrophyIcon, ZapIcon } from "lucide-react";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { MarcoPartida, enPausa, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { Casillas, Mecha, PergaminoPista, TecladoLetras, soloLetras } from "../../components/juegos/LetrasJuego.jsx";
import { useJuegoFx, CapaJuegoFx, PantallaFinal, BotonFx, estrellasPorAciertos } from "../../components/juegos/JuegoFx.jsx";
import { EntradaCanal, Escenario, FarolQueSube, GalaCielo, Guirnalda, SueltaFinal, lanzarLetra, pocoMovimiento } from "./ahorcado/Noche.jsx";

const TIEMPO = 90;
const FAROLES = 6;
const RONDA = 8;

const leerRecord = () => {
  try {
    return parseInt(localStorage.getItem("ahorcado_best") || "0") || 0;
  } catch {
    return 0;
  }
};

export default function AhorcadoPage() {
  const { playCorrect, playWrong, playWin, playLose, playClick, soundEnabled } = useSound();
  const [pantalla, setPantalla] = React.useState("select"); // select | playing
  const [error, setError] = React.useState("");
  const [todas, setTodas] = React.useState([]);
  const [ronda, setRonda] = React.useState([]);
  const [n, setN] = React.useState(0);
  const [probadas, setProbadas] = React.useState(new Set());
  const [fallos, setFallos] = React.useState(0);
  const [estado, setEstado] = React.useState("jugando"); // jugando | bien | mal
  const [segundos, setSegundos] = React.useState(TIEMPO);
  const [porTiempo, setPorTiempo] = React.useState(false);
  const [puntos, setPuntos] = React.useState(0);
  const [ganados, setGanados] = React.useState(0);
  const [racha, setRacha] = React.useState(0);
  const [record, setRecord] = React.useState(leerRecord);
  const [seguidas, setSeguidas] = React.useState(0); // letras acertadas seguidas
  const [resultados, setResultados] = React.useState([]);
  const [terminado, setTerminado] = React.useState(false);
  const [suelta, setSuelta] = React.useState(false); // las palabras de la ronda suben juntas antes del repaso
  const [temblor, setTemblor] = React.useState(0);
  const [viaje, setViaje] = React.useState(0); // puertas cruzadas: cada palabra nueva es la siguiente puerta del canal
  const [en3D, setEn3D] = React.useState(false);
  const repetida = React.useRef(false); // un reintento da puntos, pero la palabra sigue en el repaso
  const vistas = React.useRef(new Set());
  const panelRef = React.useRef(null);
  const cajaRef = React.useRef(null);
  const canalRef = React.useRef(null);
  const fx = useJuegoFx({ inicio: ["¡Que no se apaguen!", "别让灯笼熄灭！"] });

  const actual = ronda[n];
  const restantes = Math.max(0, FAROLES - fallos);

  const preparar = () => {
    setProbadas(new Set());
    setFallos(0);
    setEstado("jugando");
    setSegundos(TIEMPO);
    setPorTiempo(false);
    setSeguidas(0);
  };
  // Primero las palabras que aún no han salido en esta sesión
  const nuevaRonda = (lista) => {
    let quedan = lista.filter((p) => !vistas.current.has(p.word));
    if (quedan.length < Math.min(RONDA, lista.length)) {
      vistas.current = new Set();
      quedan = lista;
    }
    const elegidas = [...quedan].sort(() => Math.random() - 0.5).slice(0, RONDA);
    elegidas.forEach((p) => vistas.current.add(p.word));
    setRonda(elegidas);
    setN(0);
    setPuntos(0);
    setResultados([]);
    setTerminado(false);
    setSuelta(false);
    setViaje((v) => v + 1);
    repetida.current = false;
    preparar();
    fx.mono("saluda");
  };

  const empezar = React.useCallback(
    (idTema) => {
      playClick();
      const lista = [];
      const ya = new Set();
      for (const p of idTema ? palabrasParaJuego(idTema) : palabrasParaJuego()) {
        const word = soloLetras(p.espanol);
        if (!p.chino || word.length < 2 || word.length > 14 || ya.has(word)) continue;
        ya.add(word);
        lista.push({ word, es: p.espanol, zh: p.chino });
      }
      if (!lista.length) {
        setPantalla("select");
        setError('Este módulo no tiene palabras válidas para este juego. Prueba con otro módulo o selecciona "Todos los módulos".');
        return;
      }
      setError("");
      setTodas(lista);
      setRacha(0);
      nuevaRonda(lista);
      setPantalla("playing");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [playClick],
  );
  const siguiente = useSiguienteUnidad(empezar);

  const cerrar = (bien, usados) => {
    setEstado(bien ? "bien" : "mal");
    setResultados((r) => [...r, { es: actual.es, zh: actual.zh, ok: bien && !repetida.current }]);
    setTimeout(() => speak(actual.es, 0.9), 900);
    if (!bien) {
      setGanados(0);
      setRacha(0);
      playLose();
      fx.fallo({});
      return;
    }
    const suma = Math.max(100 - usados * 10, 10) + segundos * 3 + (seguidas + 1) * 5;
    setGanados(suma);
    setPuntos((p) => p + suma);
    const nueva = racha + 1;
    setRacha(nueva);
    if (nueva > record) {
      setRecord(nueva);
      try {
        localStorage.setItem("ahorcado_best", String(nueva));
      } catch {}
    }
    playWin();
    canalRef.current?.ganar(actual);
    fx.acierto({ decir: false, desde: panelRef.current, racha: nueva });
  };

  const jugando = pantalla === "playing" && estado === "jugando" && !terminado;
  React.useEffect(() => {
    if (!jugando) return undefined;
    const t = setInterval(() => !enPausa() && setSegundos((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [jugando, n]);
  React.useEffect(() => {
    if (!jugando || segundos > 0) return;
    setPorTiempo(true);
    setFallos(FAROLES);
    cerrar(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jugando, segundos]);

  const probar = (letra) => {
    if (!jugando || probadas.has(letra)) return;
    const nuevas = new Set(probadas).add(letra);
    setProbadas(nuevas);
    lanzarLetra(cajaRef.current, letra, [...actual.word].flatMap((l, i) => (l === letra ? [i] : [])), restantes - 1);
    if (actual.word.includes(letra)) {
      playCorrect();
      canalRef.current?.acierto([...actual.word].filter((l) => l === letra).length);
      setSeguidas((s) => s + 1);
      if ([...actual.word].every((l) => nuevas.has(l))) cerrar(true, fallos);
      else fx.mono("feliz");
      return;
    }
    playWrong();
    canalRef.current?.fallo();
    setSeguidas(0);
    setTemblor((t) => t + 1);
    setFallos(fallos + 1);
    if (fallos + 1 >= FAROLES) cerrar(false);
    else fx.fallo({});
  };

  const terminar = () => {
    playClick();
    setTerminado(true);
  };
  const seguir = () => {
    if (n + 1 >= ronda.length) {
      if (pocoMovimiento() || !resultados.some((r) => r.ok)) return terminar();
      playWin();
      return setSuelta(true);
    }
    playClick();
    repetida.current = false;
    setN(n + 1);
    setViaje((v) => v + 1);
    preparar();
    fx.mono("saluda");
    return undefined;
  };
  const reintentar = () => {
    playClick();
    repetida.current = true;
    setResultados((r) => r.slice(0, -1));
    preparar();
    fx.mono("poder");
  };

  if (pantalla === "select") return <SelectorTemaJuego juego="ahorcado" error={error} onIniciar={empezar} mundo={<EntradaCanal />} />;

  const aciertos = resultados.filter((r) => r.ok).length;
  const ultima = n + 1 >= ronda.length;
  const ayuda =
    estado === "bien" ? `+${ganados} puntos · 得分` : estado === "mal" ? (porTiempo ? "Tiempo agotado · 时间到" : "Se apagaron los faroles · 灯笼全灭了") : `Quedan ${restantes} ${restantes === 1 ? "farol" : "faroles"} · 还剩 ${restantes} 盏灯`;

  return (
    <MarcoPartida
      juego="ahorcado"
      titulo="Ahorcado"
      tituloZh="猜词游戏"
      onUnidad={empezar}
      progreso={ronda.length ? resultados.length / ronda.length : 0}
      fondo={<Escenario ref={canalRef} encendidos={restantes} estado={estado} gloria={ronda.length ? aciertos / ronda.length : 0} viaje={viaje} pose={estado === "bien" || suelta ? "trofeo" : estado === "mal" ? "serio" : fx.estado.mono?.pose} hueco=".jp34-letras__objeto" sonido={soundEnabled} alEstar={setEn3D} />}
      marcador={[
        { icono: <LampIcon size={17} />, valor: `${restantes}/${FAROLES}`, es: "Faroles", zh: "灯笼", tono: "rojo", pulso: restantes <= 2 && estado === "jugando" },
        { icono: <ZapIcon size={17} />, valor: puntos, es: "Puntos", zh: "分" },
        { icono: <FlameIcon size={17} />, valor: racha, es: "Racha", zh: "连胜", tono: "jade" },
        { icono: <TrophyIcon size={17} />, valor: `${Math.min(n + 1, ronda.length)}/${ronda.length}`, es: "Palabra", zh: "词", tono: "tinta" },
      ]}
      acciones={[{ icono: <FlagIcon size={20} />, es: "Terminar la partida", zh: "结束游戏", onClick: terminar, disabled: terminado, confirmar: true }]}
    >
      <div className="jp34-letras jp34-ah" data-estado={estado} data-gala={suelta || undefined} data-3d={en3D || undefined} ref={cajaRef}>
        <div className="jp34-letras__objeto" role="img" aria-label={`Faroles encendidos: ${restantes} de ${FAROLES} · 还亮着 ${restantes} 盏灯`}>
          {!en3D && <Guirnalda encendidos={estado === "bien" ? FAROLES : estado === "mal" ? 0 : restantes} />}
        </div>
        <div className="jp34-letras__panel" ref={panelRef}>
          <div className="jp34-letras__panel jp34-entra" key={`${actual.word}-${n}`}>
            <PergaminoPista zh={actual.zh} mono={en3D ? null : fx.estado.mono} es={estado === "jugando" ? "" : actual.es} ayuda={ayuda} />
            <div key={temblor} className={temblor && estado === "jugando" ? "jp34-tiembla" : undefined}>
              <Casillas texto={actual.es} probadas={probadas} estado={estado} />
            </div>
            {estado === "jugando" ? (
              <>
                <Mecha segundos={segundos} maximo={TIEMPO} />
                <TecladoLetras palabra={actual.word} probadas={probadas} activo={jugando} onLetra={probar} />
              </>
            ) : (
              <div className="jp34-acciones">
                <button type="button" className="jp34-accion" onClick={seguir} autoFocus>
                  {ultima ? "Ver resultado · 查看结果" : "Siguiente palabra · 下一个"} <ArrowRightIcon size={22} aria-hidden="true" />
                </button>
                {estado === "mal" && (
                  <button type="button" className="jp34-accion jp34-accion--linea" onClick={reintentar}>
                    <RotateCcwIcon size={19} aria-hidden="true" /> Reintentar · 重试
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {!en3D && estado === "bien" && !suelta && !terminado && <FarolQueSube palabra={actual} />}
      {suelta && !terminado && (en3D ? (
        <GalaCielo palabras={resultados.filter((r) => r.ok)} escenario={canalRef} alAcabar={() => setTerminado(true)} />
      ) : (
        <SueltaFinal palabras={resultados.filter((r) => r.ok).map(({ es, zh }) => ({ es, zh }))} alAcabar={() => setTerminado(true)} />
      ))}
      <CapaJuegoFx fx={fx} conMono={false} />

      {terminado && (
        <PantallaFinal
          estrellas={estrellasPorAciertos(aciertos, ronda.length)}
          sello="猜"
          datos={[
            { etiqueta: "Puntos · 得分", valor: puntos },
            { etiqueta: "Palabras · 单词", valor: `${aciertos}/${ronda.length}` },
            { etiqueta: "Mejor racha · 最佳连胜", valor: record },
          ]}
          repaso={resultados}
        >
          <BotonFx tono="oro" onClick={() => (playClick(), nuevaRonda(todas))}>
            <RotateCcwIcon size={18} aria-hidden="true" /> Otra ronda · 再来一轮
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
