// v34 · Guía: la explicación de la clase en una hoja que se lee de corrido y se consulta después.
// Los textos se ordenan y se unen en guia.js; cómo se ve cada bloque, en GuiaBloques.jsx; el índice, en IndiceGuia.jsx.
// Un toque se oye; un doble toque (o «Traducción») enseña el chino.
// Un punto queda «Leído» cuando se han tenido delante todos sus bloques, o con su botón.
import * as React from "react";
import { CheckIcon, ChevronDownIcon, ListIcon } from "lucide-react";
import { speakWait, stopSpeak } from "../../lesson/fx.js";
import { puntoDe } from "../guia.js";
import { esRotulo, limpio } from "../teoria-tipos.js";
import { HojaIndice, Indice } from "../IndiceGuia.jsx";
import { nuevoGuion } from "../Mundo.jsx";
import { Aire } from "../Aire.jsx";
import { useLanguage } from "../../../lib/i18n.jsx";
import { teoriaTraducida } from "../../../lib/traductorDom.js";
import { BotonTraduccion, useVerTraduccion } from "../Traduccion.jsx";
import { PieSala } from "./PieSala.jsx";
import { conActos } from "../guia/actos.js";
import { Paraje, PuntoVivo } from "../guia/PuntoVivo.jsx";

const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SalaGuia({ nivel, clase, teoria, unidad, numero, leidos, marcar, siguiente }) {
  const { ayuda } = useLanguage();
  const [traducida, setTraducida] = React.useState(null);
  React.useEffect(() => {
    let vigente = true;
    setTraducida(null);
    if (ayuda && ayuda !== "zh") teoriaTraducida(ayuda, numero).then((d) => vigente && setTraducida(d));
    return () => {
      vigente = false;
    };
  }, [ayuda, numero]);

  // Las escenas se reparten mirando la unidad entera (guia/actos.js); aquí se quedan los puntos de esta clase, con su propia numeración
  const puntos = React.useMemo(() => {
    const suyos = new Set(teoria.map((t) => t.id));
    return conActos(unidad.map((t, i) => puntoDe(t, i, traducida?.[t.id])), numero)
      .filter((p) => suyos.has(p.id))
      .map((p, n) => ({ ...p, n, secciones: p.secciones.map((s, i) => ({ ...s, id: `${n}-${i}`, punto: n })) }));
  }, [unidad, teoria, traducida, numero]);
  const brotar = React.useCallback((...a) => guion.current?.brotar?.(...a), []);
  const secciones = React.useMemo(() => puntos.flatMap((p) => p.secciones), [puntos]);

  const rollo = React.useRef(null);
  const hilo = React.useRef(null);
  const [k, setK] = React.useState(0); // apartado que se está leyendo
  const [fin, setFin] = React.useState(false);
  const [abierto, setAbierto] = React.useState(false); // el índice, en el teléfono
  const guion = React.useRef(null); // lo que el paisaje necesita saber de la lectura
  guion.current ||= Object.assign(nuevoGuion(), { leyendo: 0.45 });
  const ancla = React.useRef(null); // lo primero que se ve, y a qué altura
  const verZh = useVerTraduccion();

  // ---------- Qué se ha leído ----------
  const vistos = React.useRef(new Set()); // bloques que se han tenido delante
  const relojes = React.useRef(new Map()); // punto → desde cuándo se mira
  const saltando = React.useRef(false); // un salto del índice pasa por delante de textos que no se leen
  const asentada = React.useRef(false); // lo que se ve al abrir solo cuenta si el alumno se queda
  const leidosRef = React.useRef(leidos);
  leidosRef.current = leidos;
  const anotar = (marco) => {
    if (!asentada.current || saltando.current) return;
    rollo.current.querySelectorAll("[data-punto]").forEach((art, i) => {
      const id = puntos[i]?.id;
      if (!id || leidosRef.current.has(id) || relojes.current.get(id) === "hecho") return;
      let todos = true;
      let alguno = false;
      art.querySelectorAll("[data-bloque]").forEach((b) => {
        const r = b.getBoundingClientRect();
        if (r.bottom <= marco.bottom + 8 && r.bottom > marco.top) vistos.current.add(b);
        if (vistos.current.has(b)) alguno = true;
        else todos = false;
      });
      if (alguno && !relojes.current.has(id)) relojes.current.set(id, Date.now());
      if (!todos || !alguno) return;
      // Un punto corto se ve entero de golpe: hace falta un rato para haberlo leído
      const pide = Math.min(9000, Math.max(3000, art.textContent.length * 8)) - (Date.now() - relojes.current.get(id));
      relojes.current.set(id, "hecho");
      esperas.current.push(setTimeout(() => !leidosRef.current.has(id) && (marcar(id, true), celebrar(art.querySelector(".un34u-leido"))), Math.max(0, pide)));
    });
  };
  const esperas = React.useRef([]);
  React.useEffect(() => () => esperas.current.forEach(clearTimeout), []);
  const celebrar = (b) => {
    const r = b?.getBoundingClientRect();
    if (r) guion.current.brotar?.("fiesta", r.left + r.width / 2, r.bottom);
  };
  const alMarcar = React.useCallback(
    (id, b) => {
      // Lo que el alumno decide a mano no se vuelve a marcar solo
      relojes.current.set(id, "hecho");
      if (!leidosRef.current.has(id)) celebrar(b);
      marcar(id);
    },
    [marcar],
  );

  // ---------- Dónde se está ----------
  const elegida = React.useRef(null); // apartado pedido en el índice: manda hasta que el alumno se mueva
  const mirar = () => {
    const el = rollo.current;
    if (!el) return;
    const marco = el.getBoundingClientRect();
    let n = 0;
    el.querySelectorAll("[data-seccion]").forEach((x, i) => {
      const inicio = x.previousElementSibling?.closest("[data-seccion]") ? x : x.parentElement;
      if (inicio.getBoundingClientRect().top < marco.top + marco.height * 0.34) n = i;
    });
    const abajo = el.scrollHeight - el.clientHeight - el.scrollTop < 6;
    if (abajo && el.scrollTop > 40) n = secciones.length - 1;
    if (elegida.current !== null) n = elegida.current;
    const visible = [...el.querySelectorAll("header, [data-bloque]")].find((x) => x.getBoundingClientRect().bottom > marco.top + 24);
    ancla.current = visible ? { visible, y: visible.getBoundingClientRect().top } : null;
    const s = el.scrollHeight > el.clientHeight ? Math.min(1, el.scrollTop / (el.scrollHeight - el.clientHeight)) : 1;
    Object.assign(guion.current, { s, plano: n, punto: secciones[n]?.punto ?? 0 });
    guion.current.avisar?.();
    if (hilo.current) hilo.current.style.transform = `scaleX(${s})`;
    setFin(abajo);
    setK(n);
    anotar(marco);
  };
  const mirarRef = React.useRef(mirar);
  mirarRef.current = mirar;
  // Al enseñar u ocultar la traducción todo cambia de alto: lo que se estaba leyendo no se mueve
  React.useLayoutEffect(() => {
    const a = ancla.current;
    if (a?.visible.isConnected && rollo.current.scrollTop > 0) rollo.current.scrollTop += a.visible.getBoundingClientRect().top - a.y;
  }, [verZh]);
  React.useEffect(() => {
    const ojo = new ResizeObserver(() => mirarRef.current());
    ojo.observe(rollo.current);
    const espera = setTimeout(() => {
      asentada.current = true;
      mirarRef.current();
    }, 2500);
    return () => {
      ojo.disconnect();
      clearTimeout(espera);
    };
  }, [secciones]);

  const mover = (top) => rollo.current.scrollTo({ top, behavior: quieto() ? "auto" : "smooth" });
  const irA = (i, alPunto) => {
    const el = rollo.current;
    const x = el.querySelectorAll("[data-seccion]")[i];
    if (!x) return;
    const primera = secciones[i - 1]?.punto !== secciones[i].punto;
    const pieza = alPunto || (primera && !secciones[i].titulo) ? x.parentElement : x;
    const y = Math.max(0, el.scrollTop + pieza.getBoundingClientRect().top - el.getBoundingClientRect().top - 12);
    elegida.current = i;
    saltando.current = Math.abs(y - el.scrollTop) > el.clientHeight;
    mover(y);
    setK(i);
    const t = pieza.querySelector("h4, h3");
    if (!quieto()) t?.animate([{ backgroundColor: "rgba(242, 193, 78, .55)" }, { backgroundColor: "rgba(242, 193, 78, 0)" }], { duration: 1500, easing: "ease-out" });
  };
  const irASeccion = (s, alPunto) => {
    setAbierto(false);
    // La hoja del índice quita su entrada del historial al cerrarse: primero eso
    setTimeout(() => irA(secciones.indexOf(s), alPunto), abierto ? 60 : 0);
  };
  const llegar = () => {
    saltando.current = false;
    mirar();
  };
  const suelta = () => {
    saltando.current = false;
    elegida.current = null;
  };
  // Adelante: baja casi una pantalla; si un apartado empieza en la mitad de abajo, se para en su comienzo
  const seguir = () => {
    suelta();
    const el = rollo.current;
    const marco = el.getBoundingClientRect();
    const paso = marco.height * 0.86;
    const asoma = [...el.querySelectorAll(".un34g-punto, [data-seccion]")].map((x) => x.getBoundingClientRect().top - marco.top).find((y) => y > marco.height * 0.5 && y < paso);
    mover(el.scrollTop + (asoma ? asoma - 12 : paso));
  };
  React.useEffect(() => {
    const teclas = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || abierto) return;
      if (e.target.closest?.("input, textarea, select, [role=tablist]") || document.documentElement.classList.contains("lp-abierta")) return;
      const enRollo = rollo.current?.contains(e.target);
      if (enRollo && /^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)) suelta();
      if (e.key === "ArrowRight" || (e.key === "PageDown" && !enRollo)) seguir();
      else if (e.key === "ArrowLeft") irA(Math.max(0, k - 1));
      else if (!enRollo && /^Arrow(Up|Down)$/.test(e.key)) {
        suelta();
        rollo.current?.scrollBy({ top: e.key === "ArrowDown" ? 90 : -90 });
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  });

  // ---------- Oír y traducir ----------
  const toque = React.useRef({ t: 0, el: null, reloj: 0, suena: null });
  const callar = () => {
    clearTimeout(toque.current.reloj);
    toque.current.suena?.removeAttribute("data-suena");
    if (toque.current.suena) stopSpeak();
    toque.current.suena = null;
  };
  React.useEffect(() => callar, []);
  const bajar = (e) => {
    suelta();
    // Segundo toque en lo mismo: que no llegue a sonar mientras se decide si es doble
    const T = toque.current;
    if (T.el && T.el === e.target.closest("[data-doble]")) clearTimeout(T.reloj);
  };
  const tocar = (e) => {
    if (e.target.closest(".un34u-leido, details")) return;
    const T = toque.current;
    const doble = e.target.closest("[data-doble]");
    const voz = e.target.closest("[data-voz]");
    if (doble && T.el === doble && Date.now() - T.t < 340) {
      T.el = null;
      callar();
      // Con el ratón o el dedo ya lo hace la sala (useDobleToque); con el teclado, dos veces Intro
      if (e.detail === 0) doble.toggleAttribute("data-abierta");
      return;
    }
    Object.assign(T, { t: Date.now(), el: doble });
    if (!voz || esRotulo(voz.dataset.voz)) return;
    callar();
    if (e.detail) guion.current.brotar?.("toque", e.clientX, e.clientY);
    T.reloj = setTimeout(
      () => {
        const fila = voz.closest("[data-fila]") || voz;
        T.suena = fila;
        fila.setAttribute("data-suena", "");
        speakWait(voz.dataset.voz).then(() => {
          fila.removeAttribute("data-suena");
          if (T.suena === fila) T.suena = null;
        });
      },
      doble ? 300 : 0,
    );
  };

  const s = secciones[Math.min(k, secciones.length - 1)];
  const p = puntos[s?.punto ?? 0];
  const indice = <Indice puntos={puntos} actual={s} leidos={leidos} onIr={irASeccion} />;
  const N = nivel.toUpperCase();
  return (
    <>
      <Paraje nivel={nivel} />
      <div className="un34g" data-nivel={N} data-viva="">
        <div className="un34g-lado">
          {indice}
          <BotonTraduccion />
        </div>
        <div className="un34g-barra">
          <button type="button" className="un34g-barra__punto" aria-haspopup="dialog" aria-expanded={abierto} onClick={() => setAbierto(true)}>
            <ListIcon size={20} aria-hidden="true" />
            <span>
              <small>
                Punto {p.n + 1} de {puntos.length} {leidos.has(p.id) && <CheckIcon size={14} strokeWidth={3.6} aria-label="Leído" />}
              </small>
              <b>{s?.titulo || p.titulo}</b>
            </span>
            <ChevronDownIcon size={18} strokeWidth={2.6} aria-hidden="true" />
          </button>
          <BotonTraduccion />
        </div>
        <div className="un34g-rollo" ref={rollo} onScroll={mirar} onScrollEnd={llegar} onPointerDown={bajar} onWheel={suelta} onClick={tocar} tabIndex={0} role="region" aria-label="Explicación de la clase · 语法讲解">
          <div className="un34g-hoja" lang="es">
            {puntos.map((x) => (
              <PuntoVivo key={x.id || x.n} p={x} total={puntos.length} unidad={`Unidad ${numero} · Clase ${clase}`} leido={leidos.has(x.id)} onMarcar={alMarcar} brotar={brotar} />
            ))}
            <footer className="un34g-fin">
              <img src={`./theme/ruta/pabellones/${N}-abierto.webp`} alt="" loading="lazy" />
              <p>
                <b>¡Explicación completa! <i lang="zh">讲解完成</i></b>
                Ahora te espera la siguiente sala: {siguiente.es} <i lang="zh">{siguiente.zh}</i>
              </p>
            </footer>
          </div>
        </div>
      </div>
      <Aire nivel={nivel} guion={guion} />
      <PieSala
        atras={{ ir: () => irA(k - 1), off: k === 0, etiqueta: "Apartado anterior · 上一节" }}
        centro={
          <>
            <b>
              {Math.min(k + 1, secciones.length)}
              <i>/{secciones.length}</i>
            </b>
            <span className="un34u-hilo" aria-hidden="true">
              <i ref={hilo} style={{ transform: "scaleX(0)" }} />
            </span>
          </>
        }
        accion={
          fin
            ? { es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir }
            : { es: "Seguir leyendo", zh: "继续阅读", icono: <ChevronDownIcon size={20} strokeWidth={2.8} aria-hidden="true" />, ir: seguir }
        }
      />
      {abierto && <HojaIndice onCerrar={() => setAbierto(false)}>{indice}</HojaIndice>}
    </>
  );
}
