// Memory · 记忆配对 (v37): mesa 3D con un cuadro dormido bajo las cartas. Cada pareja se une en el aire, dice su palabra, se
// guarda en el álbum y devuelve el color a su trozo del cuadro. Aquí están las reglas y los puntos; la escena, en ./memory/.
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon, FlameIcon, FootprintsIcon, LayersIcon, RotateCcwIcon, TimerIcon, Volume2Icon, ZapIcon } from "lucide-react";
import CATALOGO from "../../data/modulos/catalog.json";
import INDICE_3D from "../../data/emoji3d.json";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import { parametrosJuego } from "../../lib/vocabularioJuegos.js";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { emojiDe } from "../../components/unidad/emojiPalabra.js";
import { puede3d } from "../../components/tres/index.jsx";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { MarcoPartida, enPausa, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { PantallaFinal, BotonFx, sinMovimiento } from "../../components/juegos/JuegoFx.jsx";
import { baraja, cuadroDe, disponer, imagenCuadro, MUNDOS } from "./memory/disposicion.js";
import { CartaPlana, DuoPlano } from "./memory/MesaPlana.jsx";
import { Racha, Rollo, TituloNivel } from "./memory/Rotulos.jsx";
import { musica, son } from "./memory/sonidos.js";
import "../../styles/v37-juegos-memory.css";

const LienzoMesa = React.lazy(() => import("./memory/Mesa.jsx")); // si no se descarga, <Red> pasa a la mesa plana
const TAMANOS = {
  "4x4": { parejas: 8, es: "Fácil", zh: "简单", meta: 60 },
  "4x5": { parejas: 10, es: "Medio", zh: "中等", meta: 90 },
  "6x6": { parejas: 18, es: "Difícil", zh: "困难", meta: 120 },
};
const barajar = (lista) => {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};
const reloj = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const figuraDe = (es, zh) => {
  const e = emojiDe(es, zh), f = e && (INDICE_3D[e] || INDICE_3D[e.replace(/\uFE0F/g, "")]);
  return f ? `./3d/${f}.webp` : null;
};

/** Si la escena 3D no se descarga o falla, sigue la partida con la mesa plana */
class Red extends React.Component {
  state = { roto: false };
  static getDerivedStateFromError() { return { roto: true }; }
  componentDidCatch() { this.props.onFallo(); }
  render() { return this.state.roto ? null : this.props.children; }
}

/** url() para una variable CSS: completa, porque al compilar una ruta relativa se buscaría desde assets/ (donde vive la hoja de estilos) */
const enCss = (ruta) => `url("${new URL(ruta, document.baseURI).href}")`;

/** Paisaje al fondo: de noche al empezar, amanece con las parejas */
function Paisaje({ cuadro, progreso }) {
  const { noche, alba } = MUNDOS[cuadro.id];
  const foto = { "--a": enCss(imagenCuadro(cuadro)), "--p": progreso, "--n1": noche[0], "--n2": noche[1], "--s1": alba[0], "--s2": alba[1] };
  return <div className="mm-paisaje" style={foto}><i /><i /></div>;
}

const Boton = React.memo(function Boton({ carta, indice, total, estado, sitio, plana, mal, ancho, onLevantar, onSobre }) {
  const vista = estado === "abierta";
  const [x, y, w, h] = sitio || [0, 0, 0, 0];
  return (
    <button type="button" className={`mm-carta is-${estado}`} data-carta={carta.id} disabled={estado === "pareja"} tabIndex={estado === "pareja" ? -1 : undefined}
      style={plana ? undefined : { left: x, top: y, width: w, height: h }}
      onClick={() => onLevantar(carta.id)} onPointerEnter={(e) => e.pointerType === "mouse" && onSobre(carta.id)} onPointerLeave={() => onSobre(null)} onFocus={(e) => e.target.matches(":focus-visible") && onSobre(carta.id)} onBlur={() => onSobre(null)}
      aria-label={estado === "oculta" ? `Carta ${indice + 1} de ${total}, boca abajo · 第 ${indice + 1} 张` : `${carta.texto}${estado === "pareja" ? " · pareja encontrada · 已配对" : ""}`}>
      {plana && <CartaPlana carta={carta} vista={estado !== "oculta"} mal={mal} ancho={ancho} />}
    </button>
  );
});

export default function MemoryPage() {
  const { playClick } = useSound();
  const [pantalla, setPantalla] = React.useState("select"); // select | playing
  const [error, setError] = React.useState("");
  const [palabras, setPalabras] = React.useState([]);
  const [tamano, setTamano] = React.useState("4x4");
  const [nivel, setNivel] = React.useState(1);
  const [mano, setMano] = React.useState(0); // cada reparto monta las cartas de nuevo
  const [cartas, setCartas] = React.useState([]);
  const [abiertas, setAbiertas] = React.useState([]);
  const [parejas, setParejas] = React.useState(new Set());
  const [mal, setMal] = React.useState(false);
  const [pasos, setPasos] = React.useState(0);
  const [combo, setCombo] = React.useState(0);
  const [comboMax, setComboMax] = React.useState(0);
  const [segundos, setSegundos] = React.useState(0);
  const [enMarcha, setEnMarcha] = React.useState(false);
  const [final, setFinal] = React.useState(null);
  const [duo, setDuo] = React.useState(null); // mesa plana: pareja unida en el centro
  const [plana, setPlana] = React.useState(() => !puede3d());
  const [sitios, setSitios] = React.useState(null); // dónde cae cada carta 3D, en píxeles
  const [D, setD] = React.useState(null);
  const [album, setAlbum] = React.useState([]); // parejas ya guardadas, la última primero
  const [grito, setGrito] = React.useState(null); // racha
  const [despierto, setDespierto] = React.useState(false); // el cuadro entero a la vista, antes del resultado
  const [aviso, setAviso] = React.useState("");
  const huecoRef = React.useRef(null), albumRef = React.useRef(null), api = React.useRef(null), montada = React.useRef(null), pendientes = React.useRef([]);
  const fallosPareja = React.useRef({});
  const relojes = React.useRef([]);
  const bloqueo = React.useRef(false);
  const { parejas: total, meta } = TAMANOS[tamano];

  const programar = (fn, ms) => relojes.current.push(setTimeout(fn, ms));
  React.useEffect(() => () => relojes.current.forEach(clearTimeout), []);

  const repartir = (lista, clave, n) => {
    relojes.current.forEach(clearTimeout);
    relojes.current = [];
    bloqueo.current = false;
    fallosPareja.current = {};
    // En «Difícil» las cartas son pequeñas: primero las palabras cortas
    const larga = (p) => (clave === "6x6" && (p.es.length > 11 || [...p.zh].length > 6) ? 1 : 0);
    const elegidas = barajar(lista).sort((a, b) => larga(a) - larga(b)).slice(0, TAMANOS[clave].parejas);
    setCartas(barajar(elegidas.flatMap((p, pareja) => [{ id: pareja * 2, pareja, es: true, texto: p.es, original: p.original }, { id: pareja * 2 + 1, pareja, es: false, texto: p.zh }])));
    setTamano(clave);
    setNivel(n);
    setMano((m) => m + 1);
    setAbiertas([]);
    setParejas(new Set());
    setMal(false);
    setPasos(0);
    setCombo(0);
    setComboMax(0);
    setSegundos(0);
    setEnMarcha(false);
    setFinal(null);
    setDuo(null);
    setAlbum([]);
    setGrito(null);
    setDespierto(false);
    setAviso("");
    pendientes.current = [];
  };

  const empezar = (idTema) => {
    const vistas = new Set();
    const lista = [];
    for (const p of idTema ? palabrasParaJuego(idTema) : palabrasParaJuego()) {
      const es = String(p.espanol || "").replace(/[¿?¡!.,;:'"…]/g, "").trim();
      const zh = String(p.chino || "").trim();
      // Dos parejas con la misma palabra o el mismo significado harían la partida injusta
      if (!es || !zh || es.length > 14 || vistas.has(es.toLowerCase()) || vistas.has(zh)) continue;
      vistas.add(es.toLowerCase()).add(zh);
      lista.push({ es, zh, original: String(p.espanol).trim() });
    }
    if (lista.length < 2) {
      setPantalla("select");
      setError('Este módulo no tiene palabras válidas para este juego. Prueba con otro módulo o selecciona "Todos los módulos".');
      return;
    }
    setError("");
    setPalabras(lista);
    repartir(lista, tamano, 1);
    setPantalla("playing");
  };
  const siguienteUnidad = useSiguienteUnidad(empezar);

  React.useEffect(() => {
    if (!enMarcha) return undefined;
    const t = setInterval(() => !enPausa() && setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [enMarcha]);

  const cuantas = cartas.length / 2 || total;
  // música: suena mientras se juega y crece con las parejas
  React.useEffect(() => { musica.poner(parejas.size / cuantas, cuantas - parejas.size); }, [parejas, cuantas]);
  React.useEffect(() => {
    if (!enMarcha) return undefined;
    musica.sonar(enPausa);
    return () => musica.parar();
  }, [enMarcha, mano]);
  const base = Math.max(1000 - pasos * 10 - segundos * 5, 100);
  const factor = 1 + (nivel - 1) * 0.5;
  const puntos = Math.floor((base + comboMax * 150) * factor);

  const terminar = (losPasos, elCombo) => {
    setEnMarcha(false);
    const b = Math.max(1000 - losPasos * 10 - segundos * 5, 100);
    const rapidez = segundos <= meta ? 500 : segundos <= meta * 1.5 ? 200 : 0;
    const suma = Math.floor((b + elCombo * 150 + rapidez) * factor);
    try {
      const mejores = JSON.parse(localStorage.getItem("memory_best") || "{}");
      const clave = `${tamano}_L${nivel}`;
      localStorage.setItem("memory_best", JSON.stringify({ ...mejores, [clave]: Math.max(mejores[clave] || 0, suma) }));
    } catch {}
    const resultado = { puntos: suma, base: b, combo: elCombo * 150, rapidez, factor }, q = sinMovimiento();
    resultadoRef.current = resultado;
    programar(() => {
      api.current?.revelar();
      son.final();
      setDespierto(true);
    }, q ? 1500 : 2350);
    programar(() => setFinal((f) => f || resultado), q ? 3200 : 7000);
  };
  const resultadoRef = React.useRef(null);

  /* ---------- mesa 3D: medir el hueco, montar y colocar los botones ---------- */
  const nivelUnidad = CATALOGO.find((u) => u.numero === parametrosJuego().numero)?.nivel || "A1";
  const cuadro = cuadroDe(nivelUnidad, nivel);
  const estadoRef = React.useRef(null);
  estadoRef.current = { cartas, abiertas, parejas, mano };
  const medir = React.useCallback(() => {
    const h = huecoRef.current, e = estadoRef.current;
    if (!h || !e.cartas.length) return;
    const b = h.getBoundingClientRect(), m = h.closest(".jp34-partida").getBoundingClientRect();
    const libre = { x: b.left - m.left, y: b.top - m.top, w: b.width, h: b.height };
    if (libre.w < 40 || libre.h < 40) return;
    const d = { ...disponer(e.cartas.length, libre.w, libre.h), alza: libre.h < 360 ? 0.92 : libre.w > libre.h ? 0.8 : 0.9 };
    const clave = `${d.cols}x${d.filas}·${d.k}·${d.mr}·${d.alza}`;
    setD((x) => (x?.clave === clave ? x : { ...d, clave }));
    setAncho(Math.round(b.width * 1e4 + b.height));
    if (!api.current) return;
    const antes = montada.current;
    if (antes?.mano === e.mano && antes.clave === clave) return api.current.ajustar({ libre });
    api.current.montar({ D: d, cartas: e.cartas, libre, estado: e, reparto: antes?.mano !== e.mano && !e.parejas.size && !e.abiertas.length });
    montada.current = { mano: e.mano, clave };
    if (antes?.mano !== e.mano) for (let i = 0; i < 4; i++) programar(() => son.voltear(), 200 + i * 210);
  }, []);
  const [ancho, setAncho] = React.useState(0);
  React.useLayoutEffect(medir, [mano, plana, medir]);
  React.useEffect(() => {
    if (pantalla !== "playing" || !huecoRef.current) return undefined;
    const ro = new ResizeObserver(medir);
    ro.observe(huecoRef.current);
    const mover = (e) => e.pointerType === "mouse" && api.current?.puntero((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener("pointermove", mover, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener("pointermove", mover); };
  }, [pantalla, medir]);
  const cuadroVertical = D ? D.bw / D.bd < 0.95 : false;
  const urlCuadro = imagenCuadro(cuadro, cuadroVertical);
  const templo = MUNDOS[cuadro.id].piezas[0][0], tonos = baraja(templo);
  const deBaraja = { "--laca": `rgb(${tonos.laca})`, "--luz": `rgb(${tonos.luz})`, "--templo": enCss(`./juegos/memory/pieza-${templo}.webp`) };
  const pintarRef = React.useRef(null);
  pintarRef.current = () => { api.current?.cuadro(urlCuadro, cuadro.piezas, MUNDOS[cuadro.id]); api.current?.luz(cuadro.luz); };
  React.useEffect(() => pintarRef.current(), [urlCuadro]);
  React.useEffect(() => { api.current?.tiempo(segundos / meta, enMarcha); }, [segundos, meta, enMarcha, mano]);
  const guardar = React.useCallback((pareja) => {
    setAlbum((l) => (l.includes(pareja) ? l : [pareja, ...l]));
  }, []);
  const alAvisar = React.useCallback((a) => {
    if (a.tipo === "api") { api.current = a.api; montada.current = null; medir(); pintarRef.current(); }
    else if (a.tipo === "tamano") medir();
    else if (a.tipo === "sitios") {
      const h = huecoRef.current; if (!h) return;
      const b = h.getBoundingClientRect(), m = h.closest(".jp34-partida").getBoundingClientRect();
      setSitios(a.sitios.map(([x, y, w, alto]) => [x - b.left + m.left, y - b.top + m.top, w, alto].map((v) => Math.round(v * 10) / 10)));
    } else if (a.tipo === "golpe") son.golpe(a.fuerza);
    else if (a.tipo === "cohete") son.cohete();
    else if (a.tipo === "guardada") { guardar(a.pareja); son.album(); }
  }, [medir, guardar]);
  const sinLienzo = React.useCallback(() => { api.current = null; setPlana(true); }, []);
  // Red muy lenta: a los 14 s se juega con la mesa plana en vez de seguir esperando
  React.useEffect(() => {
    if (pantalla !== "playing" || plana || sitios) return undefined;
    const t = setTimeout(sinLienzo, 14000);
    return () => clearTimeout(t);
  }, [pantalla, plana, sitios, sinLienzo]);
  const alSobre = React.useCallback((id) => api.current?.sobre(id), []);

  const levantarRef = React.useRef(null);
  levantarRef.current = (id) => {
    if (final || despierto || abiertas.includes(id)) return;
    if (bloqueo.current) { // los toques no se pierden: los dos últimos se juegan en cuanto caen las cartas
      pendientes.current = [...pendientes.current.filter((x) => x !== id), id].slice(-2);
      return;
    }
    const carta = cartas.find((c) => c.id === id);
    if (!carta || parejas.has(carta.pareja)) return;
    son.voltear();
    setEnMarcha(true);
    api.current?.alzar(id);
    if (!abiertas.length) { setAbiertas([id]); return; }
    const otra = cartas.find((c) => c.id === abiertas[0]);
    const n = pasos + 1;
    setPasos(n);
    setAbiertas([abiertas[0], id]);
    bloqueo.current = true;
    const seguir = () => {
      bloqueo.current = false;
      const cola = pendientes.current;
      pendientes.current = [];
      cola.forEach((p, i) => programar(() => levantarRef.current(p), 30 + i * 130));
    };
    if (otra.pareja === carta.pareja) {
      const c = combo + 1;
      const max = Math.max(comboMax, c);
      const [es, zh] = carta.es ? [carta, otra] : [otra, carta];
      const figura = figuraDe(es.original, zh.texto), ultima = parejas.size + 1 === cuantas;
      programar(() => {
        setCombo(c);
        setComboMax(max);
        setParejas((p) => new Set(p).add(carta.pareja));
        setAbiertas([]);
        setAviso(`Pareja: ${es.texto}, ${zh.texto}`);
        const union = () => {
          son.union(c);
          programar(() => speak(es.original, 0.9), 200);
          if (c >= 3) setGrito({ n: c, id: n });
        };
        if (api.current) {
          api.current.pareja(es.id, zh.id, { racha: c, figura, ultima, destino: sitioAlbum });
          programar(union, sinMovimiento() ? 0 : 440);
          programar(() => guardar(carta.pareja), 3600); // por si la pestaña estaba oculta y la escena, parada
        } else {
          union();
          setDuo({ n, es: es.texto, zh: zh.texto, figura });
          programar(() => (setDuo((d) => (d?.n === n ? null : d)), guardar(carta.pareja)), 1700);
        }
        if (ultima) terminar(n, max);
        seguir();
      }, 420);
    } else {
      for (const c of [carta, otra]) fallosPareja.current[c.pareja] = (fallosPareja.current[c.pareja] || 0) + 1;
      programar(() => {
        son.fallo();
        api.current?.fallo([carta.id, otra.id]);
        setMal(true);
        setCombo(0);
        setAviso(`${otra.texto} y ${carta.texto} no son pareja · 不是一对`);
      }, 420);
      programar(() => api.current?.soltar([carta.id, otra.id]), 1180);
      programar(() => {
        setMal(false);
        setAbiertas([]);
        seguir();
      }, 1350);
    }
  };
  // Punto del álbum (o del contador, si el álbum no se ve) al que vuelan las cartas unidas
  const sitioAlbum = () => {
    const e = albumRef.current, m = e?.closest(".jp34-partida").getBoundingClientRect(), b = e?.getBoundingClientRect();
    if (!b) return null;
    return b.width > b.height * 2 ? [b.left - m.left + 60, b.top - m.top + b.height / 2] : [b.left - m.left + b.width / 2, b.top - m.top + Math.min(70, b.height / 2)];
  };
  const alLevantar = React.useCallback((id) => levantarRef.current(id), []);

  // Flechas: moverse por la bandeja sin tabular carta a carta
  const flechas = (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: D?.cols, ArrowUp: -D?.cols }[e.key];
    if (!paso) return;
    const lista = [...e.currentTarget.children], i = lista.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    for (let k = i + paso; k >= 0 && k < lista.length; k += paso) if (!lista[k].disabled) return lista[k].focus();
  };
  const textoDe = (pareja, es) => cartas.find((c) => c.pareja === pareja && c.es === es)?.texto;

  if (pantalla === "select") return <SelectorTemaJuego juego="memory" error={error} onIniciar={empezar} />;

  return (
    <MarcoPartida
      juego="memory"
      titulo="Memory"
      tituloZh="记忆配对"
      onUnidad={empezar}
      progreso={parejas.size / cuantas}
      marcador={[
        { icono: <ZapIcon size={17} />, valor: puntos, es: "Puntos", zh: "分" },
        { icono: <FlameIcon size={17} />, valor: `×${combo}`, es: "Combo", zh: "连击", tono: "rojo", pulso: combo >= 2 },
        { icono: <TimerIcon size={17} />, valor: reloj(segundos), es: `Meta ${meta} s`, zh: "目标", tono: segundos <= meta ? "jade" : "rojo" },
        { icono: <FootprintsIcon size={17} />, valor: pasos, es: "Pasos", zh: "步", tono: "tinta" },
      ]}
      acciones={[{ icono: <RotateCcwIcon size={20} />, es: "Repartir de nuevo", zh: "重新发牌", onClick: () => (playClick(), repartir(palabras, tamano, 1)) }]}
      className={`mm${plana ? " is-plana" : ""}${despierto ? " is-despierto" : ""}${combo >= 3 ? " is-racha" : ""}`}
      fondo={<>
        <Paisaje cuadro={cuadro} progreso={parejas.size / cuantas} />
        {!plana && <Red onFallo={sinLienzo}><React.Suspense fallback={null}><LienzoMesa quieto={sinMovimiento()} onAviso={alAvisar} onFallo={sinLienzo} /></React.Suspense></Red>}
      </>}
    >
      <div className="mm-campo" style={deBaraja}>
        <div className="mm-ajustes" role="group" aria-label="Tamaño · 难度">
          <strong>Nivel {nivel} <span>第 {nivel} 关</span></strong>
          <div>
            {Object.entries(TAMANOS).map(([clave, t]) => (
              <button key={clave} type="button" aria-pressed={tamano === clave} onClick={() => (playClick(), repartir(palabras, clave, 1))} aria-label={`${t.es}: ${t.parejas} parejas · ${t.zh}`}>
                {t.es} <span>{t.zh}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mm-hueco" ref={huecoRef}>
          {plana && D && <div className="mm-bandeja" style={{ "--cuadro": enCss(urlCuadro), "--p": despierto ? 1 : parejas.size / cuantas, aspectRatio: `${D.bw} / ${D.bd}`, width: `min(100%, calc((100cqh - 20px) * ${D.bw / D.bd}))` }} />}
          {!plana && !sitios && <p className="mm-espera"><i translate="no">忆</i> Poniendo la mesa… <span>正在布置</span></p>}
          {(plana ? D : sitios) && (
            <div className={plana ? "mm-mesa mm-mesa--plana" : "mm-mesa"} key={`mesa${mano}`} onKeyDown={flechas} style={plana ? { "--cols": D.cols, "--filas": D.filas, aspectRatio: `${D.bw} / ${D.bd}`, width: `min(100%, calc((100cqh - 20px) * ${D.bw / D.bd}))` } : undefined}>
              {cartas.map((c, i) => (
                <Boton key={c.id} carta={c} indice={i} total={cartas.length} estado={parejas.has(c.pareja) ? "pareja" : abiertas.includes(c.id) ? "abierta" : "oculta"} sitio={sitios?.[i]} plana={plana} mal={mal && abiertas.includes(c.id)} ancho={ancho} onLevantar={alLevantar} onSobre={alSobre} />
              ))}
            </div>
          )}
          {duo && <DuoPlano key={`duo${duo.n}`} duo={duo} />}
        </div>
        <section className="mm-album" ref={albumRef} aria-label="Tu álbum · 你的收藏">
          <h2>Tu álbum <span>你的收藏</span> <b>{album.length}/{cuantas}</b></h2>
          {album.length === 0 && <p>Cada pareja despierta un trozo del cuadro. <span>每配对一次，画卷就醒来一角。</span></p>}
          <ul>
            {album.map((p) => {
              const es = textoDe(p, true), zh = textoDe(p, false), original = cartas.find((c) => c.pareja === p && c.es)?.original, f = figuraDe(original, zh);
              return (
                <li key={p}>
                  <button type="button" onClick={() => speak(original, 0.85)} aria-label={`${es}, ${zh}. Escuchar · 听`}>
                    {f ? <img src={f} alt="" /> : <i translate="no" aria-hidden="true">对</i>}
                    <span><b lang="es">{es}</b><em lang="zh-CN" translate="no">{zh}</em></span>
                    <Volume2Icon size={16} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
            {Array.from({ length: cuantas - album.length }, (_, i) => <li key={`v${i}`} className="is-vacia" aria-hidden="true" />)}
          </ul>
        </section>
        <p className="mm-voz" role="status" aria-live="polite">{aviso}</p>
      </div>

      {grito && !despierto && <Racha key={grito.id} n={grito.n} onFin={() => setGrito(null)} />}
      {(plana ? D : sitios) && !pasos && !abiertas.length && <TituloNivel key={`t${mano}`} nivel={nivel} cuadro={cuadro} />}
      {((grito && grito.n % 3 === 0) || despierto) && <div className="mm-vuelo" key={despierto ? "fin" : `v${grito.id}`} aria-hidden="true"><img src="./theme/hondo/mono-nube.webp" alt="" /><img src="./juegos/memory/mono-vuela.webp" alt="" /></div>}
      {despierto && !final && (
        <button type="button" className="mm-despierto" autoFocus onClick={() => setFinal(resultadoRef.current)}>
          <Rollo cuadro={cuadro} />
        </button>
      )}

      {final && (
        <PantallaFinal
          estrellas={segundos <= meta ? 3 : segundos <= meta * 1.5 ? 2 : 1}
          sello="忆"
          titulo={`¡Nivel ${nivel} completado!`}
          tituloZh={`第 ${nivel} 关完成`}
          datos={[
            { etiqueta: "Puntos · 得分", valor: final.puntos },
            { etiqueta: "Pasos · 步数", valor: pasos },
            { etiqueta: "Tiempo · 时间", valor: reloj(segundos) },
            { etiqueta: "Combo · 连击", valor: `×${comboMax}` },
          ]}
          nota={`Base ${final.base} + combo ${final.combo} + rapidez ${final.rapidez}${final.factor > 1 ? ` × ${final.factor}` : ""}`}
          repaso={cartas.filter((c) => c.es).map((c) => ({ es: c.texto, zh: cartas.find((x) => x.pareja === c.pareja && !x.es).texto, ok: (fallosPareja.current[c.pareja] || 0) < 3 }))}
        >
          <BotonFx tono="oro" onClick={() => (playClick(), repartir(palabras, tamano, nivel + 1))}>
            Nivel {nivel + 1} · 下一关 <ChevronRightIcon size={18} aria-hidden="true" />
          </BotonFx>
          <BotonFx tono="claro" onClick={() => (playClick(), repartir(palabras, tamano, 1))}>
            <RotateCcwIcon size={18} aria-hidden="true" /> Reintentar · 重试
          </BotonFx>
          {siguienteUnidad ? (
            <BotonFx tono="claro" onClick={siguienteUnidad.jugar}>
              <ArrowRightIcon size={18} aria-hidden="true" /> Unidad {siguienteUnidad.numero} · 下一单元
            </BotonFx>
          ) : (
            <BotonFx tono="claro" onClick={() => setPantalla("select")}>
              <LayersIcon size={18} aria-hidden="true" /> Otra unidad · 其他单元
            </BotonFx>
          )}
          <Link to="/juegos" className="jfx-boton jfx-boton--claro">
            <ArrowLeftIcon size={18} aria-hidden="true" /> Juegos · 游戏
          </Link>
        </PantallaFinal>
      )}
    </MarcoPartida>
  );
}
