// Pronunciación: la cabeza que enseña el sonido. Una sola pantalla para teléfono, tableta y PC: escena 3D con la sílaba,
// los 22 sonidos, las sílabas de la familia y su material. La práctica (PracticePlayer) se abre encima.
import * as React from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router";
import { BookOpenIcon, ListMusicIcon, MicIcon, SnailIcon, SquareIcon, Volume2Icon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { HojaInferior } from "../components/app/HojaInferior.jsx";
import { Boca3D } from "../components/voz/Boca3D.jsx";
import { useAltoUtil, useModo } from "../components/voz/useAltoUtil.js";
import { escribiendo } from "../components/herramientas/comun.jsx";
import PracticePlayer from "../components/pron/PracticePlayer.jsx";
import { useVoz } from "../components/pron/voz.js";
import { Sello } from "../components/pron/Sello.jsx";
import { Tira, Tablero, conFlechas, letraDe } from "../components/pron/Sonidos.jsx";
import { Material, Consejo } from "../components/pron/Material.jsx";
import { salaDeFamilia } from "../components/pron/salas.js";
import { ARTICULACION, sonora } from "../components/pron/articulacion.js";
import { FAMILIAS, cargarSilabas, silabasCargadas } from "../components/pron/datos.js";
import { anchoDe, cortable, partes } from "../components/pron/textos.jsx";
import "../styles/v34-voz-pronunciacion.css";

const TODAS = FAMILIAS.flatMap((familia) => familia.silabas.map((silaba) => ({ familia, silaba })));
const UNICAS = [...new Set(TODAS.map((x) => x.silaba.s))];
// Lo que hace la boca en cada vocal (la segunda mitad de la sílaba)
const VOCALES = {
  a: ["Boca muy abierta, lengua baja", "口张大，舌放低"],
  e: ["Boca a medias, lengua delante", "口半开，舌靠前"],
  i: ["Labios estirados, lengua alta", "嘴角拉开，舌抬高"],
  o: ["Labios redondos", "双唇收圆"],
  u: ["Labios redondos hacia delante", "双唇收圆前突"],
};
const sinTilde = (v) => v.normalize("NFD")[0];

// Progreso guardado. «propias»: dominadas por autoevaluación (solo en este dispositivo; dele_pron_dominadas no cambia)
const PROPIAS = "vz34_pron_propias";
const CLAVES = { oidas: "dele_pron_oidas", dominadas: "dele_pron_dominadas", perfectas: "dele_pron_perfectas", visitadas: "dele_visited_silabas" };
const leer = (clave) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(clave) || "[]"));
  } catch {
    return new Set();
  }
};
function useConjunto(clave) {
  const [valor, setValor] = React.useState(() => leer(clave));
  const anadir = React.useCallback((x) => setValor((previo) => (previo.has(x) ? previo : new Set(previo).add(x))), []);
  React.useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify([...valor]));
    } catch {}
  }, [clave, valor]);
  const quitar = React.useCallback((x) => setValor((previo) => (previo.has(x) ? new Set([...previo].filter((y) => y !== x)) : previo)), []);
  return [valor, anadir, quitar];
}

// El busto se abre delante del alumno la primera vez que entra; después, siempre en corte
const primeraVez = () => {
  try {
    if (localStorage.getItem("vz34_boca")) return false;
  } catch {}
  return true;
};
const pedidaEn = (params) => {
  const familia = FAMILIAS.find((f) => f.id === params.get("f"));
  return familia && { familia, silaba: familia.silabas.find((s) => s.s === params.get("s")) || familia.silabas[0] };
};

export default function PronunciacionNuevaPage() {
  const [params, setParams] = useSearchParams();
  const modo = useModo();
  // Sin sonido en la dirección se propone el siguiente por descubrir
  const [elegida, setElegida] = React.useState(() => {
    const vistas = leer(CLAVES.visitadas);
    return pedidaEn(params) || TODAS.find((x) => !vistas.has(x.silaba.s)) || TODAS[0];
  });
  const { familia, silaba } = elegida;
  const [oidas, oir] = useConjunto(CLAVES.oidas);
  const [dominadas, dominar] = useConjunto(CLAVES.dominadas);
  const [perfectas, perfecta] = useConjunto(CLAVES.perfectas);
  const [, visitar] = useConjunto(CLAVES.visitadas);
  const [propias, apropiar, desapropiar] = useConjunto(PROPIAS);
  const [recien, setRecien] = React.useState("");
  const [practica, setPractica] = React.useState(false);
  const [hoja, setHoja] = React.useState(""); // "" | "sonidos" | "material"
  const [cadena, setCadena] = React.useState(null); // la sílaba que suena en «Escuchar todas»
  const [momento, setMomento] = React.useState("fin");
  const [entrada] = React.useState(() => (primeraVez() ? undefined : "nada"));
  // se da por vista cuando ya se ha enseñado, no al dibujar: React puede descartar un dibujado y se perdería
  React.useEffect(() => {
    const id = entrada ? 0 : setInterval(() => {
      if (!document.querySelector(".vz34-pr .tres-boca.listo")) return;
      clearInterval(id);
      try { localStorage.setItem("vz34_boca", "1"); } catch { /* sin almacenamiento, se abre cada vez */ }
    }, 1000);
    return () => clearInterval(id);
  }, [entrada]);
  const voz = useVoz();
  const raiz = React.useRef(null), buscador = React.useRef(null), turno = React.useRef(0);
  useAltoUtil(raiz);

  // El material completo de las sílabas (palabras, frases y textos extra) se descarga en reposo
  React.useEffect(() => {
    if (silabasCargadas()) return undefined;
    const reposo = window.requestIdleCallback || ((f) => setTimeout(f, 800)), cancelar = window.cancelIdleCallback || clearTimeout;
    const id = reposo(() => cargarSilabas(), { timeout: 3000 });
    return () => cancelar(id);
  }, []);

  // La dirección manda: enlaces de otras pantallas y «atrás»
  const direccion = `${params.get("f")}|${params.get("s")}`;
  React.useEffect(() => {
    const p = pedidaEn(params);
    if (!p) return;
    visitar(p.silaba.s);
    setElegida((e) => (e.silaba === p.silaba ? e : p));
  }, [direccion]);

  const decir = (s, velocidad = 0.85) => {
    oir(s.s);
    visitar(s.s);
    return voz.hablar(s.s, velocidad);
  };
  const parar = () => {
    turno.current++;
    setCadena(null);
  };
  const elegir = (f, s) => {
    parar();
    setElegida({ familia: f, silaba: s });
    decir(s);
    const guardar = () => setParams({ f: f.id, s: s.s }, { replace: true });
    if (!hoja) return guardar();
    setHoja(""); // la hoja quita su entrada del historial al cerrarse: la dirección se cambia después
    setTimeout(guardar, 350);
  };
  const escuchar = (velocidad) => (parar(), decir(silaba, velocidad));
  const todas = async () => {
    parar();
    if (cadena) return voz.parar();
    const yo = turno.current;
    for (const s of familia.silabas) {
      setCadena(s);
      await new Promise((r) => setTimeout(r, 40)); // que la cabeza cambie de sílaba antes de la voz
      if (yo !== turno.current || !(await decir(s))) break;
      await new Promise((r) => setTimeout(r, 260));
    }
    if (yo === turno.current) setCadena(null);
  };
  const mover = (d) => {
    const n = familia.silabas.length;
    elegir(familia, familia.silabas[(familia.silabas.indexOf(silaba) + d + n) % n]);
  };
  const practicar = () => {
    parar();
    voz.parar();
    visitar(silaba.s);
    setHoja("");
    setPractica(true);
  };
  const alTerminar = (correctas, total, propia) => {
    if (!total || correctas / total < 0.7) return;
    if (!dominadas.has(silaba.s)) setRecien(silaba.s);
    if (!propia) desapropiar(silaba.s);
    else if (!dominadas.has(silaba.s)) apropiar(silaba.s);
    dominar(silaba.s);
  };

  // Atajos: ← → sílaba, espacio escuchar, L lento, P practicar, / buscar
  const atajos = React.useRef(null);
  atajos.current = (e) => {
    if (practica || hoja || escribiendo(e) || e.defaultPrevented) return;
    const enBoton = e.target.closest?.("button, a, [role=tablist]");
    const accion = { l: () => escuchar(0.55), p: practicar, "/": () => (modo === "movil" ? setHoja("sonidos") : buscador.current?.focus()), ...(enBoton ? {} : { ArrowRight: () => mover(1), ArrowLeft: () => mover(-1), " ": () => escuchar() }) }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!accion) return;
    e.preventDefault();
    accion();
  };
  React.useEffect(() => {
    const f = (e) => atajos.current(e);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  const sala = salaDeFamilia(familia.id), vista = cadena || silaba, movil = modo === "movil";
  const escuchadas = UNICAS.filter((s) => oidas.has(s)).length, totalDominadas = UNICAS.filter((s) => dominadas.has(s)).length;
  const comun = { familia, silaba, oidas, elegir };
  const material = <Material familia={familia} silaba={silaba} voz={voz} perfectas={perfectas} perfecta={perfecta} conConsejo={modo !== "pc"} />;

  return (
    <LightShell>
      <div ref={raiz} className="vz34-pr vz34-pr-sala" data-modo={modo}>
        <section className="vz34-pr-escena" aria-label={`${sala.es} · ${sala.zh}`}>
          <Boca3D familia={familia.id} silaba={vista.s} texto={voz.texto} toma={voz.toma} corrido={!!cadena} plano={movil ? "boca" : "busto"} entrada={entrada} onPulsar={() => escuchar()} onSilaba={mover} onMomento={setMomento} />
          <header className="vz34-pr-cartela">
            <img src={`./theme/templos/${sala.id}.webp`} alt="" draggable="false" />
            <div>
              <h1>
                El templo de los sonidos <span lang="zh-Hans">声音殿堂</span>
              </h1>
              <p>
                {sala.es} <span lang="zh-Hans">{sala.zh}</span>
              </p>
            </div>
          </header>
          <p className="vz34-pr-cuenta" title="Escuchadas y dominadas · 已听 / 已掌握">
            <span>
              <b>{escuchadas}</b>/{UNICAS.length} {movil ? "已听" : "escuchadas · 已听"}
            </span>
            {(totalDominadas > 0 || !movil) && (
              <span>
                <b>{totalDominadas}</b> {movil ? "掌握" : "dominadas · 已掌握"}
              </span>
            )}
          </p>
          <Silabon silaba={vista} texto={voz.texto} momento={momento} dominada={dominadas.has(vista.s)} propia={propias.has(vista.s)} recien={recien === vista.s} />
          <Rotulos familia={familia} silaba={vista} momento={momento} />
        </section>

        <section className="vz34-pr-sonidos" aria-label="Elige un sonido · 选择发音">
          {movil ? <Tira {...comun} alBuscar={() => setHoja("sonidos")} /> : <Tablero {...comun} todas={TODAS} buscador={buscador} />}
        </section>

        <section className="vz34-pr-familia" aria-label="Práctica · 跟练">
          {!movil && (
            <h2>
              {familia.titulo} <span lang="zh-Hans">{familia.tituloZh}</span>
            </h2>
          )}
          <div className="vz34-pr-silabas" role="group" aria-label={`${familia.titulo} · 音节`} onKeyDown={conFlechas}>
            {familia.silabas.map((s) => {
              const estado = dominadas.has(s.s) ? ["is-dominada", propias.has(s.s) ? "Dominada según tú · 自评掌握" : "Dominada · 掌握"] : oidas.has(s.s) ? ["is-oida", "Escuchada · 已听"] : ["", "Nueva · 新"];
              return (
                <button key={s.s} type="button" className={`${estado[0]}${voz.texto === s.s ? " is-sonando" : ""}`} aria-current={s === vista || undefined} onClick={() => elegir(familia, s)} aria-label={`${s.s}, ${s.ej} · ${estado[1]}`}>
                  <b translate="no">{s.s}</b>
                  <small lang="es">{cortable(s.ej)}</small>
                </button>
              );
            })}
          </div>
          <div className="vz34-pr-acciones">
            <button type="button" className="vz34-pr-oro" onClick={() => escuchar()}>
              <Volume2Icon size={22} aria-hidden="true" /> Escuchar · 听
            </button>
            <button type="button" className="vz34-pr-laca" onClick={practicar}>
              <MicIcon size={21} aria-hidden="true" /> Practicar · 跟练
            </button>
            <button type="button" className="vz34-pr-boton" onClick={() => escuchar(0.55)}>
              <SnailIcon size={19} aria-hidden="true" /> Lento <small>慢速</small>
            </button>
            <button type="button" className={`vz34-pr-boton${cadena ? " is-on" : ""}`} onClick={todas} aria-label={cadena ? "Parar · 停止" : "Escuchar todas · 连续播放"}>
              {cadena ? <SquareIcon size={16} fill="currentColor" aria-hidden="true" /> : <ListMusicIcon size={19} aria-hidden="true" />} {cadena ? "Parar" : "Todas"} <small>{cadena ? "停止" : "连播"}</small>
            </button>
            {movil && (
              <button type="button" className="vz34-pr-boton" onClick={() => setHoja("material")}>
                <BookOpenIcon size={19} aria-hidden="true" /> Más <small>单词</small>
              </button>
            )}
          </div>
          {modo === "pc" && <Consejo familia={familia} />}
          {!movil && material}
        </section>
      </div>

      {movil && (
        <>
          <HojaInferior className="vz34-pr vz34-pr-hoja" abierta={hoja === "sonidos"} onCerrar={() => setHoja("")} titulo="Elige un sonido" subtitulo="选择发音">
            <Tablero {...comun} todas={TODAS} />
          </HojaInferior>
          <HojaInferior className="vz34-pr vz34-pr-hoja" abierta={hoja === "material"} onCerrar={() => setHoja("")} titulo={`Practica «${silaba.s}»`} subtitulo="单词 · 句子 · 短文">
            {material}
          </HojaInferior>
        </>
      )}
      {practica && createPortal(<PracticePlayer item={silaba} familia={familia} onClose={() => setPractica(false)} onTerminar={alTerminar} />, document.body)}
    </LightShell>
  );
}

// La sílaba enorme, donde llega el aire: se enciende la parte que está sonando en la boca
function Silabon({ silaba, texto, momento, dominada, propia, recien }) {
  const suelto = texto && texto !== silaba.s, [consonante, vocal] = partes(silaba.s);
  return (
    <div className={`vz34-pr-silabon${suelto ? " is-texto" : ""} en-${momento}`} translate="no" aria-hidden="true">
      {suelto ? (
        <span style={{ "--n": Math.max(4, Math.min(16, texto.length)) }}>{texto}</span>
      ) : (
        <span key={silaba.s} style={{ "--l": anchoDe(silaba.s) }}>
          <i className={/^h/.test(silaba.s) ? "is-muda" : ""}>{consonante}</i>
          <em>{vocal}</em>
        </span>
      )}
      {!suelto && dominada && <Sello quieto={!recien} propio={propia} />}
      <small className={momento === "voz" || momento === "fin" ? "" : "is-on"}><b>Cámara lenta</b> <b>慢动作</b></small>
    </div>
  );
}

// Dónde, cómo y con qué: cambia al pasar de la consonante a la vocal
function Rotulos({ familia, silaba, momento }) {
  const a = ARTICULACION[familia.id], vocal = VOCALES[sinTilde(partes(silaba.s)[1].slice(-1))];
  const enVocal = (momento === "vocal" || !a.c.length) && vocal;
  const [lugar, modo] = enVocal ? [vocal, a.c.length ? ["el aire sale libre", "气流畅通"] : a.modo] : [a.lugar, a.modo];
  const vibra = enVocal || sonora(familia.id);
  return (
    <ul className="vz34-pr-rotulos" aria-live="off">
      <li className="is-lugar" key={lugar[0]}>
        {lugar[0]} <span lang="zh-Hans">{lugar[1]}</span>
      </li>
      <li key={modo[0]}>
        {modo[0]} <span lang="zh-Hans">{modo[1]}</span>
      </li>
      <li className={vibra ? "is-cuerdas" : "is-cuerdas is-muda"}>
        <svg viewBox="0 0 26 12" width="26" height="12" aria-hidden="true">
          <path d={vibra ? "M1 6q3-8 6 0t6 0 6 0 6 0" : "M1 6h24"} />
        </svg>
        {vibra ? "Con voz" : "Sin voz"} <span lang="zh-Hans">{vibra ? "声带振动" : "声带不振动"}</span>
      </li>
    </ul>
  );
}
