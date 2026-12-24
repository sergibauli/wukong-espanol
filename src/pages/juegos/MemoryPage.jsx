// Memory · 记忆配对 (v34): bandeja de laca negra con cartas de reverso rojo y filigrana de oro. Las cartas se reparten, se
// levantan con peso y las parejas quedan enmarcadas en oro. Tres tamaños y niveles encadenados. Marco común: MarcoPartida.
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, ChevronRightIcon, FlameIcon, FootprintsIcon, LayersIcon, RotateCcwIcon, TimerIcon, ZapIcon } from "lucide-react";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import { useSound } from "../../lib/sound.jsx";
import { speak } from "../../components/lesson/fx.js";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import { MarcoPartida, enPausa, useSiguienteUnidad } from "../../components/juegos/MarcoPartida.jsx";
import { useJuegoFx, CapaJuegoFx, PantallaFinal, BotonFx, sinMovimiento } from "../../components/juegos/JuegoFx.jsx";
import "../../styles/v34-juegos-palabras-memory.css";

const TAMANOS = {
  "4x4": { parejas: 8, columnas: 4, es: "Fácil", zh: "简单", meta: 60 },
  "4x5": { parejas: 10, columnas: 5, es: "Medio", zh: "中等", meta: 90 },
  "6x6": { parejas: 18, columnas: 6, es: "Difícil", zh: "困难", meta: 120 },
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

// Guiones blandos entre sílabas: en una carta estrecha «Encantado» parte como «Encan-tado»
const V = "aeiouáéíóúü", C = "bcdfghjklmnñpqrstvwxyz";
const silabas = (t) => t.replace(new RegExp(`([${V}][${C}]??)(?=(?:[bcdfgkpt][rl]|ch|ll|rr|qu|[${C}])[${V}])`, "gi"), (m, a, i) => (/\S{7,}/.test(t.slice(Math.max(0, t.lastIndexOf(" ", i) + 1)).split(" ")[0]) && i - t.lastIndexOf(" ", i) > 1 ? `${a}\u00AD` : a));

/** Mayor letra que cabe en la carta sin partir palabras; solo si ni a 13 px cabe se parte por sílabas */
function ajustarLetra(u) {
  const caja = u.parentElement;
  const cabe = () => u.scrollWidth <= caja.clientWidth - 10 && u.offsetHeight <= caja.clientHeight - 8;
  u.style.transition = "none"; // con movimiento reducido el tamaño cambiaría después de medir
  u.style.hyphens = "none";
  u.style.letterSpacing = "";
  for (let t = Math.min(40, Math.round(caja.clientHeight * 0.4)); t >= 13; t--) {
    u.style.fontSize = `${t}px`;
    if (cabe()) return;
  }
  // Cartas muy pequeñas: 13 px con las letras algo más juntas y guiones por sílabas
  u.style.letterSpacing = "-0.045em";
  u.style.hyphens = "manual";
}

/** La pareja recién encontrada: las dos cartas vuelan al centro, se juntan y se leen y oyen como una sola */
function Duo({ duo }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const [a, b] = ref.current.children;
    const lado = (carta, id, giro) => {
      const o = document.querySelector(`[data-carta="${id}"]`)?.getBoundingClientRect();
      const d = carta.getBoundingClientRect();
      if (!o || sinMovimiento()) return;
      const dx = o.left + o.width / 2 - d.left - d.width / 2, dy = o.top + o.height / 2 - d.top - d.height / 2;
      const chica = `translate(${dx}px, ${dy}px) scale(${o.width / d.width})`;
      carta.animate(
        [
          { transform: chica, opacity: 1, easing: "cubic-bezier(.2,.8,.3,1)" },
          { transform: `translate(${giro * 26}px, -10px) rotate(${giro * 5}deg) scale(1.06)`, offset: 0.26, easing: "cubic-bezier(.5,0,.3,1.4)" },
          { transform: "none", offset: 0.36 },
          { transform: "none", opacity: 1, offset: 0.82, easing: "cubic-bezier(.5,0,.8,.4)" },
          { transform: chica, opacity: 0 },
        ],
        { duration: 1700, fill: "forwards" },
      );
    };
    lado(a, duo.es.id, -1);
    lado(b, duo.zh.id, 1);
  }, [duo]);
  return (
    <div className="jp34-duo" ref={ref} aria-hidden="true" translate="no">
      <b lang="es" style={{ "--l": Math.max(4, ...duo.es.texto.split(/\s+/).map((p) => p.length)) }}>{duo.es.texto}</b>
      <b lang="zh-CN" style={{ "--l": Math.max(3, Math.min(5, [...duo.zh.texto].length)) * 1.6 }}>{duo.zh.texto}</b>
      <i />
    </div>
  );
}

const Carta = React.memo(function Carta({ carta, indice, estado, tiembla, ancho, onLevantar }) {
  const vista = estado !== "oculta";
  const letraRef = React.useRef(null);
  React.useLayoutEffect(() => {
    if (vista) ajustarLetra(letraRef.current);
  }, [vista, ancho]);
  return (
    <button type="button" className={`jp34-carta is-${estado}${tiembla ? " is-mal" : ""}`} data-carta={carta.id} style={{ "--i": indice }} onClick={() => onLevantar(carta.id)} disabled={estado === "pareja"} aria-label={vista ? `${carta.texto}${estado === "pareja" ? " · pareja encontrada · 已配对" : ""}` : `Carta ${indice + 1}, boca abajo · 第 ${indice + 1} 张`}>
      <span>
        <i translate="no"><em>忆</em></i>
        <b lang={carta.es ? "es" : "zh-CN"} translate="no" className={carta.es ? undefined : "is-zh"}><u ref={letraRef}>{vista ? (carta.es ? silabas(carta.texto) : carta.texto) : ""}</u></b>
      </span>
    </button>
  );
});

export default function MemoryPage() {
  const { playCorrect, playWrong, playWin, playClick } = useSound();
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
  const [duo, setDuo] = React.useState(null); // pareja que vuela al centro
  const [ancho, setAncho] = React.useState(0);
  React.useEffect(() => {
    const medir = () => setAncho(window.innerWidth * 10000 + window.innerHeight);
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, []);
  const fallosPareja = React.useRef({});
  const relojes = React.useRef([]);
  const bloqueo = React.useRef(false);
  const fx = useJuegoFx({ inicio: ["Busca las parejas", "找出配对吧"] });
  const { parejas: total, meta, columnas } = TAMANOS[tamano];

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
    setCartas(barajar(elegidas.flatMap((p, pareja) => [{ id: pareja * 2, pareja, es: true, texto: p.es }, { id: pareja * 2 + 1, pareja, es: false, texto: p.zh }])));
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
      lista.push({ es, zh });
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
    playWin();
    programar(() => setFinal({ puntos: suma, base: b, combo: elCombo * 150, rapidez, factor }), 1900);
  };

  const levantarRef = React.useRef(null);
  levantarRef.current = (id) => {
    if (bloqueo.current || final || abiertas.includes(id)) return;
    const carta = cartas.find((c) => c.id === id);
    if (!carta || parejas.has(carta.pareja)) return;
    playClick();
    setEnMarcha(true);
    if (!abiertas.length) return setAbiertas([id]);
    const otra = cartas.find((c) => c.id === abiertas[0]);
    const n = pasos + 1;
    setPasos(n);
    setAbiertas([abiertas[0], id]);
    bloqueo.current = true;
    if (otra.pareja === carta.pareja) {
      const c = combo + 1;
      const max = Math.max(comboMax, c);
      const palabra = carta.es ? carta : otra;
      programar(() => {
        playCorrect();
        setCombo(c);
        setComboMax(max);
        setParejas((p) => new Set(p).add(carta.pareja));
        setAbiertas([]);
        bloqueo.current = false;
        setDuo({ n, es: palabra, zh: palabra === carta ? otra : carta });
        programar(() => setDuo((d) => (d?.n === n ? null : d)), 1700);
        fx.acierto({ decir: false, desde: document.querySelector(".jp34-mem__bandeja"), racha: c });
        speak(palabra.texto, 0.9);
        if (parejas.size + 1 === cuantas) terminar(n, max);
      }, 420);
    } else {
      for (const c of [carta, otra]) fallosPareja.current[c.pareja] = (fallosPareja.current[c.pareja] || 0) + 1;
      programar(() => (playWrong(), setMal(true), setCombo(0)), 420);
      programar(() => {
        setMal(false);
        setAbiertas([]);
        bloqueo.current = false;
      }, 1350);
    }
    return undefined;
  };
  const alLevantar = React.useCallback((id) => levantarRef.current(id), []);

  // Flechas: moverse por la bandeja sin tabular carta a carta
  const flechas = (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: "f", ArrowUp: "-f" }[e.key];
    if (!paso) return;
    const lista = [...e.currentTarget.children];
    const i = lista.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const fila = lista.filter((x) => x.offsetTop === lista[0].offsetTop).length;
    const d = paso === "f" ? fila : paso === "-f" ? -fila : paso;
    for (let k = i + d; k >= 0 && k < lista.length; k += d) if (!lista[k].disabled) return lista[k].focus();
  };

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
    >
      <div className="jp34-mem" data-tamano={tamano}>
        <div className="jp34-mem__ajustes" role="group" aria-label="Tamaño · 难度">
          <strong>Nivel {nivel} <span>第 {nivel} 关</span></strong>
          {Object.entries(TAMANOS).map(([clave, t]) => (
            <button key={clave} type="button" aria-pressed={tamano === clave} onClick={() => (playClick(), repartir(palabras, clave, 1))} aria-label={`${t.es}: ${t.parejas} parejas · ${t.zh}`}>
              {t.es} <span>{t.zh}</span>
            </button>
          ))}
        </div>
        <div className="jp34-mem__bandeja">
          <div className="jp34-mem__mesa" key={mano} style={{ "--cols": columnas, "--filas": Math.ceil(cartas.length / columnas), "--filas-m": Math.ceil(cartas.length / 4) }} onKeyDown={flechas}>
            {cartas.map((c, i) => (
              <Carta key={c.id} carta={c} indice={i} estado={parejas.has(c.pareja) ? "pareja" : abiertas.includes(c.id) ? "abierta" : "oculta"} tiembla={mal && abiertas.includes(c.id)} ancho={ancho} onLevantar={alLevantar} />
            ))}
          </div>
          {duo && <Duo key={`duo-${duo.n}`} duo={duo} />}
        </div>
      </div>

      <CapaJuegoFx fx={fx} conMono={false} />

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
