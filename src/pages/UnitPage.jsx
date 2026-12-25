// v34 · La clase es una sesión guiada: un pabellón con seis salas (学 词 课 话 练 考). La unidad es una pantalla de inicio
// y cada sala se abre a pantalla completa cruzando su puerta, en todos los tamaños.
import "../styles/v14-fix-juegos.css";
import "../styles/v12-clases.css";
import "../styles/v34-unidades-unidad.css";
import "../styles/v36-unidades-lago.css";
import "../styles/v34-unidades-salas.css";
import "../styles/v34-unidades-guia.css";
import "../styles/v38-unidades-guia.css";
import "../styles/v38-guia-escenas.css";
import "../styles/v38-guia-escenarios.css";
import "../styles/v38-unidades-tesoros.css";
import "../styles/v38-unidades-palabras.css";
import "../styles/v34-unidades-escena.css";
import * as React from "react";
import { useParams, useSearchParams } from "react-router";
import { createPortal } from "react-dom";
import { MoreHorizontalIcon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { LessonPlayer } from "../components/lesson/LessonPlayer.jsx";
import { StoryPlayer } from "../components/lesson/StoryPlayer.jsx";
import { DialogStage } from "../components/lesson/DialogStage.jsx";
import { useGame, getGame } from "../lib/gamification.js";
import { buildLesson, LESSON_META, buildPractice, PRACTICE_TYPES, dialogToStory, buildAIChallenge } from "../lib/lessons.js";
import { loadModule, loadModulePlus } from "../lib/examGenerator.js";
import { markModuleVisited } from "../lib/progress.js";
import { clasesDe, claseValida, moduloDeClase, plusDeClase, progresoUnidad, sincronizarClase, ultimaClase, recordarClase } from "../lib/clases.js";
import { useModalAccesible } from "../lib/useModalAccesible.js";
import { useAmplio } from "../components/camino/util.jsx";
import { BandaCuaderno } from "../components/impresion/BotonCuaderno.jsx";
import { HojaInferior } from "../components/app/HojaInferior.jsx";
import { PortadaClase } from "../components/unidad/PortadaClase.jsx";
import { Lago } from "../components/unidad/lago/Lago.jsx";
import { Isla } from "../components/unidad/lago/Isla.jsx";
import { Fachada } from "../components/unidad/Fachada.jsx";
import { SalaCapa } from "../components/unidad/Sala.jsx";
import { MasUnidad } from "../components/unidad/MasUnidad.jsx";
import { SALAS, estadoSalas, useLeidos } from "../components/unidad/salas.js";
import { volarOro } from "../components/unidad/entrarSala.js";
import { SalaGuia } from "../components/unidad/salas/SalaGuia.jsx";
import { SalaPalabras } from "../components/unidad/salas/SalaPalabras.jsx";
import { SalaLecciones } from "../components/unidad/salas/SalaLecciones.jsx";
import { SalaDialogos } from "../components/unidad/salas/SalaDialogos.jsx";
import { SalaPractica } from "../components/unidad/salas/SalaPractica.jsx";
import { SalaExamen } from "../components/unidad/salas/SalaExamen.jsx";
import { PieSala } from "../components/unidad/salas/PieSala.jsx";
import { conReintento } from "../lib/perezosa.js";
import CATALOG from "../data/modulos/catalog.json";
import STOPS from "../data/china-stops.json";

const STORIES = import.meta.glob("../data/stories/*.json", { import: "default" });
const EXTRAS = ["examen", "descubre", "juegos", "imprimir"];

// Aviso a pantalla completa al terminar una clase durante la sesión
function CelebrarClase({ estado, siguiente, onIrClase, onExamen, onCerrar }) {
  const raiz = React.useRef(null);
  useModalAccesible(raiz, { enfocar: true, onEscape: onCerrar });
  return createPortal(
    <div className="cls-celebra gm-no-adapt" ref={raiz} role="dialog" aria-modal="true" aria-label="Clase completada · 本课已完成" onClick={onCerrar}>
      <div className="cls-celebra-hoja" onClick={(e) => e.stopPropagation()}>
        <span className="cls-celebra-sello" translate="no">
          完成
        </span>
        <img src={`${import.meta.env.BASE_URL}mono/trofeo.webp`} alt="" className="cls-celebra-mono" onError={(e) => (e.currentTarget.style.display = "none")} />
        <h3>¡Clase {estado.n} completada!</h3>
        <p>{estado.titulo}</p>
        {siguiente ? (
          <button type="button" className="cls-btn-laca grande" onClick={() => onIrClase(siguiente.n)}>
            Empezar la clase {siguiente.n} →
          </button>
        ) : (
          <button type="button" className="cls-btn-laca grande" onClick={onExamen}>
            Examen de la unidad
          </button>
        )}
        <button type="button" className="cls-btn-texto" onClick={onCerrar}>
          Quedarme en esta clase
        </button>
      </div>
    </div>,
    document.body,
  );
}

export default function UnitPage() {
  const { moduloId } = useParams();
  const numero = Number(String(moduloId).replace(/\D/g, ""));
  const meta = CATALOG.find((m) => m.numero === numero);
  if (!meta) return <div className="ui-page">Módulo no encontrado · 未找到该单元</div>;
  // Una unidad, una página: al pasar a la vecina todo empieza de cero
  return <Unidad key={numero} numero={numero} meta={meta} />;
}

function Unidad({ numero, meta }) {
  const [params, setParams] = useSearchParams();
  const amplio = useAmplio();
  const [modCompleto, setModCompleto] = React.useState(null);
  const [plusCompleto, setPlusCompleto] = React.useState(null);
  const [story, setStory] = React.useState(undefined);
  const [lesson, setLesson] = React.useState(null);
  const [playStory, setPlayStory] = React.useState(false);
  const [dialog, setDialog] = React.useState(null);
  const [reto, setReto] = React.useState(false);
  const [tipos, setTipos] = React.useState(() => PRACTICE_TYPES.map((t) => t.key));
  const [celebrar, setCelebrar] = React.useState(null);
  const [mas, setMas] = React.useState(false);
  const [, refrescar] = React.useReducer((x) => x + 1, 0);
  const game = useGame();

  // Sala abierta, o ninguna (pantalla de inicio)
  const tab = params.get("tab");
  const ver = params.get("ver");
  const pedida = tab ? "examen" : SALAS.some((s) => s.id === ver) ? ver : null;
  const [sala, setSala] = React.useState(pedida);
  const [origen, setOrigen] = React.useState(null);
  const [parte, setParte] = React.useState(EXTRAS.includes(tab) ? tab : "examen");
  const [modoExamen, setModoExamen] = React.useState(params.get("examen") === "unidad" ? "unidad" : undefined);

  // Clase abierta: la de la URL (?clase=2) o la última que el alumno tenía abierta en esta unidad
  const clase = claseValida(numero, params.get("clase") ?? ultimaClase(numero));
  const clases = clasesDe(numero);
  const info = clases.find((c) => c.n === clase) || clases[0];
  const mod = React.useMemo(() => moduloDeClase(modCompleto, clase), [modCompleto, clase]);
  const plus = React.useMemo(() => plusDeClase(plusCompleto, numero, clase), [plusCompleto, numero, clase]);
  const [leidos, marcarLeido] = useLeidos(numero, modCompleto?.teoria);
  // Si el contenido no llega (red mala), se dice y se puede volver a pedir, en vez de quedarse en «Cargando…»
  const [sinContenido, setSinContenido] = React.useState(false);
  const cargarUnidad = () => {
    setSinContenido(false);
    conReintento(() => loadModule(numero)).then((m) => (m ? setModCompleto(m) : setSinContenido(true)), () => setSinContenido(true));
  };

  React.useEffect(() => {
    markModuleVisited(`modulo-${numero}`);
    window.scrollTo(0, 0);
    cargarUnidad();
    // Sin la ampliación o sin la historia la clase se puede hacer igual
    conReintento(() => loadModulePlus(numero)).then(setPlusCompleto, () => {});
    const load = STORIES[`../data/stories/modulo-${numero}.json`];
    load ? conReintento(load).then((s) => setStory({ ...s, modulo: numero })).catch(() => setStory(null)) : setStory(null);
    // Registra como hechas las clases cuyas 5 lecciones ya estaban hechas (p. ej. las de antes de existir las clases)
    clases.forEach((c) => sincronizarClase(numero, c.n, getGame().lessons));
  }, [numero]);

  React.useEffect(() => {
    recordarClase(numero, clase);
    if (params.get("clase") !== String(clase))
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("clase", String(clase));
          return next;
        },
        { replace: true },
      );
    // también al volver a esta misma unidad desde el buscador o el menú, que llegan sin «clase»: sin ella no se abren las salas
  }, [numero, clase, params.get("clase")]);

  React.useEffect(() => {
    window.addEventListener("progreso-clases", refrescar);
    return () => window.removeEventListener("progreso-clases", refrescar);
  }, []);

  // Abrir y cerrar una sala pasa por el historial, y el marco volvería a animar la pantalla entera a la vez que la puerta:
  // una vez que la unidad ha llegado, su entrada queda hecha (misma marca que pone la transición del marco)
  React.useEffect(() => {
    const t = setTimeout(() => {
      const main = document.querySelector(".un34u-pagina")?.closest("main");
      if (main) main.dataset.mk34 = "";
    }, 400);
    return () => clearTimeout(t);
  }, []);

  const progreso = progresoUnidad(numero, game.lessons);
  const estado = progreso.clases.find((c) => c.n === clase) || progreso.clases[0];
  const siguienteClase = progreso.clases.find((c) => c.n === clase + 1) || null;
  const hechas = estado.lecciones;
  const nextIdx = hechas.findIndex((h) => !h);
  const varias = clases.length > 1;
  const historia = story && (!varias || info.historia) ? story : null;
  const estados = estadoSalas({ mod, numero, clase, estado, lessons: game.lessons, leidos, historia: Boolean(historia) });
  const firma = JSON.stringify(estados);
  const estadosEstables = React.useMemo(() => estados, [firma]);

  // ---- El sello recién ganado: se estampa en su puerta y una gota de oro sube al sol de la cabecera ----
  const refSol = React.useRef(null);
  const antes = React.useRef(null);
  const [recien, setRecien] = React.useState(null);
  const [late, setLate] = React.useState(0);
  const [pct, setPct] = React.useState(progreso.pct);
  const libre = !lesson && !playStory && !dialog && !celebrar && !sala;
  const listo = Boolean(mod) && story !== undefined;
  React.useEffect(() => {
    if (!listo || !libre) return undefined;
    const sellos = SALAS.filter((s) => estadosEstables[s.id].hecho).map((s) => s.id);
    const previo = antes.current;
    antes.current = { clase, sellos };
    const nuevo = previo?.clase === clase ? sellos.find((id) => !previo.sellos.includes(id)) : null;
    if (!nuevo && progreso.pct === pct) return undefined;
    if (!previo || previo.clase !== clase) {
      setPct(progreso.pct);
      return undefined;
    }
    let vivo = true;
    if (nuevo) setRecien(nuevo);
    // La gota de oro solo sube si el porcentaje sube de verdad; un sello sin avance (guía, diálogos…) se estampa y ya
    const sube = progreso.pct > pct;
    const desde = document.querySelector(`#tab-${nuevo || "lecciones"} .un34u-vano`);
    const t = setTimeout(() => {
      if (!sube) return setPct(progreso.pct);
      volarOro(desde, refSol.current).then(() => {
        if (!vivo) return;
        setPct(progreso.pct);
        setLate((n) => n + 1);
      });
    }, nuevo ? 620 : 120);
    const t2 = setTimeout(() => setRecien(null), 2600);
    return () => {
      vivo = false;
      clearTimeout(t);
      clearTimeout(t2);
      setPct(progreso.pct);
    };
  }, [listo, libre, firma, clase, progreso.pct]);

  const abrirLeccion = (i) => mod && setLesson(buildLesson(mod, plus, i, Date.now(), hechas[i]));
  const entrar = React.useCallback((id, vano) => {
    setOrigen(vano?.getBoundingClientRect() || null);
    if (id === "examen") {
      setModoExamen(undefined);
      setParte("examen");
    }
    setSala(id);
    // Si la dirección nombra una sala, que nombre la que se ve (recargar no devuelve a la anterior).
    // Directo al historial: su estado guarda la capa abierta
    const { hash } = window.location;
    if (/[?&]ver=/.test(hash)) window.history.replaceState(window.history.state, "", hash.replace(/([?&]ver=)[^&]*/, `$1${id}`));
  }, []);

  const cambiar = React.useCallback((id) => entrar(id, null), [entrar]);
  const irAClase = React.useCallback(
    (n) => {
      setCelebrar(null);
      setMas(false);
      setModoExamen(undefined);
      const poner = () =>
        setParams((prev) => {
          const nuevos = new URLSearchParams(prev);
          nuevos.set("clase", String(n));
          ["tab", "ver", "examen"].forEach((k) => nuevos.delete(k));
          return nuevos;
        });
      // Se vuelve a la pantalla de inicio. La capa quita su entrada del historial al cerrarse:
      // se espera a ese «atrás» para que no se lleve por delante la clase nueva
      const capa = Boolean(window.history.state?.capa);
      setSala(null);
      if (!capa) return poner();
      let hecho = false;
      const luego = () => {
        if (hecho) return;
        hecho = true;
        window.removeEventListener("popstate", luego);
        setTimeout(poner, 0);
      };
      window.addEventListener("popstate", luego);
      setTimeout(luego, 400);
      return undefined;
    },
    [setParams],
  );
  const abrirExamen = (modo) => {
    setCelebrar(null);
    setMas(false);
    setModoExamen(modo);
    setParte("examen");
    setOrigen(document.querySelector("#tab-examen .un34u-vano")?.getBoundingClientRect() || null);
    setSala("examen");
  };
  const abrirFinal = React.useCallback(() => abrirExamen("unidad"), []);
  const alCerrarLeccion = () => {
    setLesson(null);
    const yaEstaba = estado.completada;
    const ahora = sincronizarClase(numero, clase, getGame().lessons);
    if (ahora && !yaEstaba) setCelebrar(clase);
  };

  // Botón principal: la lección que toca o, si la clase está hecha, la clase siguiente
  const cta = sinContenido
    ? { texto: "Sin conexión: reintentar", zh: "加载失败，点击重试", accion: cargarUnidad }
    : !mod
    ? { texto: "Cargando…", zh: "加载中", accion: null }
    : nextIdx >= 0 && !estado.completada
      ? { texto: `${nextIdx === 0 ? "Empezar" : "Continuar"}: ${LESSON_META[nextIdx].es}`, zh: `${nextIdx === 0 ? "开始" : "继续"}：${LESSON_META[nextIdx].zh}`, accion: () => abrirLeccion(nextIdx) }
      : siguienteClase && !siguienteClase.completada
        ? { texto: `Empezar la clase ${siguienteClase.n}`, zh: `开始第${siguienteClase.n}课`, accion: () => irAClase(siguienteClase.n) }
        : { texto: "Repasar la clase", zh: "复习", accion: () => abrirLeccion(4) };

  const indice = SALAS.findIndex((s) => s.id === sala);
  const proxima = SALAS[indice + 1];
  const siguiente = proxima ? { es: proxima.es, zh: proxima.zh, ir: () => entrar(proxima.id, null) } : null;

  const contenido = !sala ? null : sinContenido ? (
    <p className="un34u-vacio" role="alert">
      No se ha podido descargar la unidad · 单元加载失败
      <br />
      <button type="button" className="un34u-btn" onClick={cargarUnidad}>
        <b>Reintentar · 重试</b>
      </button>
    </p>
  ) : !mod ? (
    <p className="un34u-vacio">Cargando… · 加载中</p>
  ) : sala === "guia" ? (
    mod.teoria?.length ? (
      <SalaGuia key={clase} nivel={String(meta.nivel || "a1").toLowerCase()} clase={clase} teoria={mod.teoria} unidad={modCompleto.teoria} numero={numero} leidos={leidos} marcar={marcarLeido} siguiente={siguiente} />
    ) : (
      <>
        <p className="un34u-vacio">Esta clase no tiene teoría nueva · 本课没有新语法</p>
        <PieSala accion={{ es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir }} />
      </>
    )
  ) : sala === "palabras" ? (
    <SalaPalabras key={clase} numero={numero} vocabulario={mod.vocabulario || []} siguiente={siguiente} />
  ) : sala === "lecciones" ? (
    <SalaLecciones hechas={hechas} listo={Boolean(mod)} onAbrir={abrirLeccion} siguiente={siguiente} />
  ) : sala === "dialogos" ? (
    <SalaDialogos
      historia={historia}
      historiaVista={Boolean(game.lessons?.[`story-${numero}`])}
      dialogos={mod.dialogos}
      numero={numero}
      onHistoria={() => setPlayStory(true)}
      onDialogo={(d) => setDialog(dialogToStory(d, numero, story?.escena))}
      siguiente={siguiente}
    />
  ) : sala === "practica" ? (
    <SalaPractica
      key={clase}
      mod={mod}
      nivel={meta.nivel}
      numero={numero}
      clase={clase}
      tipos={tipos}
      setTipos={setTipos}
      reto={reto}
      onPracticar={() => setLesson(buildPractice(mod, tipos))}
      onReto={async () => {
        setReto(true);
        try {
          setLesson(await buildAIChallenge(mod));
        } catch {
          setLesson(buildPractice(mod, tipos)); // sin red: práctica normal en vez de un botón que no responde
        } finally {
          setReto(false);
        }
      }}
      siguiente={siguiente}
    />
  ) : (
    <SalaExamen clasesHechas={progreso.completadas >= progreso.total} mod={mod} plus={plus} numero={numero} clase={clase} varias={varias} titulo={info?.titulo} parte={parte} setParte={setParte} modoInicial={modoExamen} cuaderno={<BandaCuaderno modulo={modCompleto} plus={plusCompleto} nivel={meta.nivel} clase={clase} varias={varias} />} />
  );

  const portada = (
    <PortadaClase
      meta={meta}
      parada={STOPS.find((x) => x.n === numero)}
      progreso={progreso}
      pct={pct}
      clase={clase}
      info={info}
      cta={cta}
      enFinal={sala === "examen" && modoExamen === "unidad"}
      refSol={refSol}
      late={late}
      onElegir={irAClase}
      onFinal={abrirFinal}
      hoja={!amplio}
    />
  );
  // Encendidos: el pabellón que toca ahora y, más bajo, los terminados
  const ahora = !estado.completada && nextIdx >= 0 ? "lecciones" : null;
  const luces = SALAS.map((s) => (s.id === ahora ? 1 : estadosEstables[s.id]?.hecho ? 0.55 : 0)).join();
  const fachada = (
    <Fachada estados={estadosEstables} toca={ahora} recien={recien} onEntrar={entrar} />
  );
  const secundario = (
    <MasUnidad
      numero={numero}
      nivel={meta.nivel}
      modCompleto={modCompleto}
      plusCompleto={plusCompleto}
      clase={clase}
      varias={varias}
      info={info}
      estado={estado}
      siguiente={siguienteClase}
      prev={CATALOG.find((m) => m.numero === numero - 1)}
      next={CATALOG.find((m) => m.numero === numero + 1)}
      onIrClase={irAClase}
      onExamen={() => abrirExamen(estado.completada ? "unidad" : undefined)}
    />
  );

  return (
    <LightShell>
      <div className={`un34u un34u-pagina gm-no-adapt ${amplio ? "amplia" : "movil"}`} data-nivel={meta.nivel}>
        <div className="un34p-escena es-entrada" data-nivel={meta.nivel}>
          <Lago nivel={meta.nivel} luces={luces} tapado={!!sala} />
          <Isla unidad={numero} />
          {portada}
          {fachada}
        </div>
        {amplio ? (
          secundario
        ) : (
          <button type="button" className="un34u-masboton" onClick={() => setMas(true)} aria-haspopup="dialog">
            <MoreHorizontalIcon size={22} aria-hidden="true" /> Cuaderno y más · <span lang="zh">学习册与更多</span>
          </button>
        )}
      </div>
      {/* Con enlace directo (?ver=…) se espera a que la dirección tenga su clase: ese cambio borraba la marca de la capa
          y «atrás» desde un diálogo cerraba también la sala */}
      {sala && params.get("clase") === String(clase) && (
        <SalaCapa sala={sala} nivel={meta.nivel} tapada={Boolean(lesson || dialog || playStory)} origen={origen} estados={estados} ancha={amplio} onCambiar={cambiar} rectDe={(id) => document.querySelector(`#tab-${id} .un34u-vano`)?.getBoundingClientRect() || null} onCerrada={() => setSala(null)}>
          {contenido}
        </SalaCapa>
      )}
      {!amplio && (
        <HojaInferior abierta={mas} onCerrar={() => setMas(false)} titulo="Más de esta unidad" subtitulo="本单元更多内容" className="un34u-hojamas">
          <div className="un34u">{secundario}</div>
        </HojaInferior>
      )}
      {lesson && <LessonPlayer lesson={lesson} onClose={alCerrarLeccion} />}
      {playStory && story && <StoryPlayer story={story} onClose={() => setPlayStory(false)} />}
      {dialog && <DialogStage story={dialog} onClose={() => setDialog(null)} />}
      {celebrar && !lesson && (
        <CelebrarClase
          estado={progreso.clases.find((c) => c.n === celebrar) || estado}
          siguiente={progreso.clases.find((c) => c.n === celebrar + 1) || null}
          onIrClase={irAClase}
          onExamen={() => abrirExamen("unidad")}
          onCerrar={() => setCelebrar(null)}
        />
      )}
    </LightShell>
  );
}
