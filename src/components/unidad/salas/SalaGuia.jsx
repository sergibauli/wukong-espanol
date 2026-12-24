// v34 · Guía: toda la explicación de la clase, seguida, en un solo pergamino que se lee de arriba abajo.
// Cada punto de gramática abre con su portada y cada apartado es un capítulo entero (regla, ejemplos y avisos juntos).
// En pantallas anchas, el mundo del nivel queda fijo a un lado con Wukong y el índice de lo que se está leyendo.
// Un punto queda «Leído» cuando se han tenido delante todos sus bloques, o con el sello.
import * as React from "react";
import { CheckIcon, ChevronDownIcon, PointerIcon } from "lucide-react";
import { analizarTeoria, emparejar, soloEspanol } from "../teoria.js";
import { EJEMPLOS } from "../teoria-tipos.js";
import { Bocadillo, Dialogo, GuiaBloques, NUM_ZH } from "../GuiaBloques.jsx";
import { CabeceraCapitulo, FinGuia, Guia, Portada, parejaDe, portadaDe } from "../Portada.jsx";
import { Escena, nuevoGuion } from "../Mundo.jsx";
import { Aire } from "../Aire.jsx";
import { useMovimiento } from "../movimiento.js";
import { useLanguage } from "../../../lib/i18n.jsx";
import { teoriaTraducida } from "../../../lib/traductorDom.js";
import { BotonTraduccion, useVerTraduccion } from "../Traduccion.jsx";
import { PieSala } from "./PieSala.jsx";
import { CON_ESCENAS } from "../escenas/unidades.js";
import { FinEscenas, PuntoEscenas, gigantesDe } from "../escenas/PuntoEscenas.jsx";
import { useEscenas } from "../escenas/movimientoEscenas.js";

const desnudo = (s) => String(s).replace(/[«»"\s.¡!¿?]/g, "").toLowerCase();
const abreCapitulo = (b) => b.type === "h" && b.nivel === 1 && !EJEMPLOS.test(b.text);

/** Capítulos de un punto: un título principal y todo lo que cuelga de él. Los ejemplos sueltos cierran el punto. */
function capitulosDe(original, punto, tr) {
  const t = tr?.descripcion ? { ...original, descripcionChino: tr.descripcion, tituloChino: tr.titulo || original.tituloChino } : original;
  const bloques = emparejar(soloEspanol(analizarTeoria(t.descripcion)), analizarTeoria(t.descripcionChino));
  const partes = [];
  bloques.forEach((par) => {
    const ultima = partes.at(-1);
    // Dos títulos seguidos, o una frase de entrada, van con el capítulo que presentan
    const soloEntrada = ultima?.every(([b]) => b.type === "h" || (b.type === "p" && b.text.length <= 150));
    if (!ultima || (abreCapitulo(par[0]) && !soloEntrada)) partes.push([par]);
    else ultima.push(par);
  });
  const enCuerpo = new Set(bloques.flatMap(([b]) => (b.type === "list" ? b.items.map((x) => desnudo(x.raw ?? x.term)) : [])));
  const ejemplos = (t.ejemplos || []).filter((e) => !enCuerpo.has(desnudo(e.espanol)));
  const lista = partes.map((b, i) => ({ t, punto, bloques: b, primera: i === 0 }));
  if (ejemplos.length) lista.push({ t, punto, ejemplos, primera: !lista.length });
  return lista.map((l, i) => ({ ...l, p: portadaDe(l), id: `${punto}-${i}`, num: i, ultima: i === lista.length - 1 }));
}

const cara = (c, k, tipo = "cara") => `url("${new URL(`./dialogo/${tipo}-${parejaDe(c.punto + c.num)[k]}.webp`, document.baseURI).href}")`;

const Capitulo = React.memo(function Capitulo({ c }) {
  const { p } = c;
  return (
    <section className="un34t-cap" data-cap={c.id} data-tipo={p.tipo} aria-label={p.titulo}>
      <CabeceraCapitulo p={p} n={c.num} titulo={p.titulo === c.t.titulo ? null : p.titulo} semilla={c.punto + c.num} />
      <div className="gx-cuerpo" lang="es" style={{ "--cara-a": cara(c, 0), "--cara-b": cara(c, 1), "--pj-a": cara(c, 0, "pj"), "--pj-b": cara(c, 1, "pj") }}>
        {p.resto.length > 0 && <GuiaBloques bloques={p.resto} seccion={-1} enEjemplos={p.tipo === "frases"} />}
        {c.ejemplos?.length > 0 && (
          <Dialogo>
            {c.ejemplos.map((e, i) => (
              <Bocadillo key={i} texto={e.espanol} tr={e.chino} i={i} />
            ))}
          </Dialogo>
        )}
      </div>
    </section>
  );
});

// Los bloques de un capítulo, en orden. Con escenas van repartidos en varias hojas; el número y el orden son los mismos
const bloquesDe = (x) => [...x.querySelectorAll(".gx-cuerpo > *")];

export function SalaGuia({ nivel, teoria, numero, leidos, marcar, siguiente }) {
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

  const caps = React.useMemo(() => teoria.flatMap((t, i) => capitulosDe(t, i, traducida?.[t.id])), [teoria, traducida]);
  const rollo = React.useRef(null);
  const [k, setK] = React.useState(0); // capítulo que se está leyendo
  const [fin, setFin] = React.useState(false);
  const hilo = React.useRef(null);
  const guion = React.useRef(null); // lo que el mundo de detrás necesita saber de la lectura
  guion.current ||= nuevoGuion();
  const sello = React.useRef(null);
  const avance = React.useRef(null); // el hilo de lectura, con escenas
  const ancla = React.useRef(null); // lo primero que se ve, y a qué altura
  const verZh = useVerTraduccion();
  const vistos = React.useRef(new Set()); // bloques que se han tenido delante
  const saltando = React.useRef(false); // un salto del índice pasa por delante de textos que no se leen

  const escenas = CON_ESCENAS.has(Number(numero));
  const piezas = () => [...rollo.current.querySelectorAll("[data-cap]")];
  const mirar = () => {
    const el = rollo.current;
    if (!el) return;
    const marco = el.getBoundingClientRect();
    const lista = piezas();
    // El capítulo actual es el último cuyo comienzo ha pasado del primer tercio
    let n = 0;
    lista.forEach((x, i) => {
      // El primer capítulo de un punto empieza en su portada
      if ((caps[i].primera ? x.closest(".un34t-punto") : x).getBoundingClientRect().top < marco.top + marco.height * 0.34) n = i;
    });
    const visible = [...el.querySelectorAll(".un34t-portada, .un34t-cap__cab, .gx-cuerpo > *")].find((x) => x.getBoundingClientRect().bottom > marco.top + 24);
    ancla.current = visible ? { visible, y: visible.getBoundingClientRect().top } : null;
    const abajo = el.scrollHeight - el.clientHeight - el.scrollTop < 6;
    const s = el.scrollHeight > el.clientHeight ? Math.min(1, el.scrollTop / (el.scrollHeight - el.clientHeight)) : 1;
    // Con la portada fuera de la vista, Wukong se pasa a la columna del índice
    const portada = [...el.querySelectorAll(".un34t-portada")].some((x) => x.getBoundingClientRect().bottom > marco.top + 120 && x.getBoundingClientRect().top < marco.bottom - 120);
    el.closest(".un34t-sala").toggleAttribute("data-leyendo", !portada);
    // Cuánto de la vista ocupan las portadas y el final: el paisaje se oscurece en la medida en que hay texto delante
    const tapa = (q) =>
      [...el.querySelectorAll(q)].reduce((a, x) => {
        const r = x.getBoundingClientRect();
        return a + Math.max(0, Math.min(r.bottom, marco.bottom) - Math.max(r.top, marco.top));
      }, 0) / (marco.height || 1);
    const cierre = tapa(".un34t-fin");
    Object.assign(guion.current, { s, leyendo: Math.min(1, Math.max(0, 1.5 - (tapa(".un34t-portada") + cierre) * 1.9)), fin: abajo || cierre > 0.62 ? 1 : 0, plano: n, punto: caps[n]?.punto ?? 0 });
    guion.current.avisar?.();
    setFin(abajo);
    setK(abajo ? lista.length - 1 : n);
    if (escenas && hilo.current?.animate) {
      // Sin tocar el atributo style: las reglas :has([style]) de la app harían recalcular la página entera en cada fotograma
      if (avance.current?.effect.target !== hilo.current) {
        avance.current = hilo.current.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 1000, fill: "both" });
        avance.current.pause();
      }
      avance.current.currentTime = s * 1000;
    } else if (hilo.current) hilo.current.style.transform = `scaleX(${s})`;
    if (saltando.current) return;
    lista.forEach((x, i) => {
      bloquesDe(x).forEach((b, j) => {
        const r = b.getBoundingClientRect();
        if (r.bottom <= marco.bottom + 8 && r.bottom > marco.top) vistos.current.add(`${caps[i].id}/${j}`);
      });
    });
    teoria.forEach((t, punto) => {
      if (leidos.has(t.id)) return;
      const suyos = lista.flatMap((x, i) => (caps[i].punto === punto ? bloquesDe(x).map((_, j) => `${caps[i].id}/${j}`) : []));
      if (suyos.length && suyos.every((x) => vistos.current.has(x)) && !marcados.current.has(t.id)) {
        marcados.current.add(t.id);
        marcar(t.id, true);
        celebrar();
      }
    });
  };
  const marcados = React.useRef(new Set());
  // Al enseñar u ocultar la traducción todo cambia de alto: lo que se estaba leyendo no se mueve
  React.useLayoutEffect(() => {
    const a = ancla.current;
    if (a?.visible.isConnected) rollo.current.scrollTop += a.visible.getBoundingClientRect().top - a.y;
  }, [verZh]);
  // Un punto leído: chispas desde el sello
  const celebrar = () => {
    const r = sello.current?.getBoundingClientRect();
    if (r) guion.current.brotar?.("fiesta", r.left + r.width / 2, r.bottom);
  };
  const mirarRef = React.useRef(mirar);
  mirarRef.current = mirar;
  const asentada = React.useRef(false); // ya ha pasado la espera del principio
  useMovimiento(rollo, guion, caps, () => asentada.current && mirarRef.current());
  useEscenas(rollo, caps, escenas);
  React.useEffect(() => {
    const ojo = new ResizeObserver(() => mirarRef.current());
    ojo.observe(rollo.current);
    // Lo que se ve al abrir solo cuenta si el alumno se queda a leerlo
    const espera = setTimeout(() => {
      asentada.current = true;
      mirarRef.current();
    }, 2500);
    return () => {
      ojo.disconnect();
      clearTimeout(espera);
    };
  }, [caps]);

  const suave = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  // Con escenas, un escenario empieza cuando la hoja anterior ha acabado de salir, con sus flecos
  const margen = (hueco) => (hueco ? parseFloat(getComputedStyle(hueco).getPropertyValue("--fleco")) || 0 : 0);
  const irA = (i) => {
    const x = piezas()[i];
    if (!x) return;
    const el = rollo.current;
    // El primer capítulo de un punto se abre desde su portada
    const pieza = caps[i].primera ? x.closest(".un34t-punto") : x;
    const y = el.scrollTop + pieza.getBoundingClientRect().top - el.getBoundingClientRect().top + (escenas ? (caps[i].primera ? 0 : margen(x.querySelector("[data-hueco]"))) : caps[i].primera ? 0 : -10);
    if (Math.abs(y - el.scrollTop) < 2) return;
    saltando.current = Math.abs(y - el.scrollTop) > el.clientHeight;
    el.scrollTo({ top: y, behavior: suave() });
  };
  const llegar = () => {
    saltando.current = false;
    mirar();
  };
  // Adelante: baja casi una pantalla; si el capítulo siguiente ya asoma, se para justo en su comienzo
  const seguir = () => {
    const el = rollo.current;
    const marco = el.getBoundingClientRect();
    const paso = marco.height * 0.84;
    if (escenas) {
      // De escena en escena; una hoja más alta que la pantalla, a trozos
      const paradas = [...el.querySelectorAll("[data-parada]")].map((x) => x.getBoundingClientRect().top - marco.top + margen(x.matches("[data-hueco]") && x));
      const otra = paradas.find((y) => y > 24);
      saltando.current = false;
      // Antes de pasar a la siguiente, lo que quede por ver de esta
      const resto = Math.max(
        0,
        ...[...el.querySelectorAll(".gx-cuerpo > *")]
          .map((x) => x.getBoundingClientRect())
          .filter((r) => r.top - marco.top < (otra ?? Infinity) && r.bottom > marco.bottom + 8)
          .map((r) => r.bottom - marco.bottom + 24),
      );
      el.scrollBy({ top: resto ? Math.min(resto, paso) : (otra ?? paso), behavior: suave() });
      return;
    }
    const asoma = piezas()
      .map((x) => x.getBoundingClientRect().top - marco.top)
      .find((y) => y > marco.height * 0.3 && y < paso);
    el.scrollBy({ top: asoma ? asoma - 10 : paso, behavior: suave() });
  };
  React.useEffect(() => {
    const teclas = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest?.("input, textarea, select, [role=tablist], .tres") || document.documentElement.classList.contains("lp-abierta")) return;
      const enRollo = rollo.current?.contains(e.target);
      if (e.key === "ArrowRight" || (e.key === "PageDown" && !enRollo)) seguir();
      else if (e.key === "ArrowLeft") irA(Math.max(0, k - 1));
      else if (!enRollo && /^Arrow(Up|Down)$/.test(e.key)) rollo.current?.scrollBy({ top: e.key === "ArrowDown" ? 90 : -90 });
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  });

  const c = caps[Math.min(k, caps.length - 1)];
  const actual = c ? teoria[c.punto] : null;
  const leido = actual && leidos.has(actual.id);
  const gesto = (
    <p className="un34u-gesto">
      <PointerIcon size={18} aria-hidden="true" />
      <span>
        <b>Toca</b> para escuchar · <b>doble toque</b> para ver la traducción <i lang="zh">双击看翻译</i>
      </span>
    </p>
  );
  return (
    <>
      {escenas ? <div className="un34m un34e-fondo" data-nivel={nivel.toUpperCase()} aria-hidden="true" /> : <Escena nivel={nivel} guion={guion} />}
      <div className="un34u-guia__cab">
        {teoria.length > 1 ? (
          <div className="un34u-indice" role="group" aria-label="Puntos de gramática · 语法点">
            {teoria.map((x, i) => (
              <button key={x.id || i} type="button" aria-current={c?.punto === i ? "true" : undefined} title={x.titulo} onClick={() => irA(caps.findIndex((y) => y.punto === i))}>
                <span translate="no" aria-hidden="true">
                  {leidos.has(x.id) ? <CheckIcon size={15} strokeWidth={3.4} /> : NUM_ZH[i] || i + 1}
                </span>
                <b>{x.titulo}</b>
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <BotonTraduccion />
        {actual && (
          <button type="button" ref={sello} className={`un34u-leido ${leido ? "on" : ""}`} aria-pressed={leido} onClick={() => (marcar(actual.id), leido || celebrar())} title="Marcar como leído · 标记为已读">
            <span translate="no" aria-hidden="true">
              {leido ? "已读" : "读"}
            </span>
            <em>{leido ? "Leído" : "Marcar"}</em>
          </button>
        )}
      </div>
      <div className={`un34t-sala ${escenas ? "un34e" : ""}`}>
        {c && <Guia caps={caps.filter((x) => x.punto === c.punto)} actual={c} onIr={(x) => irA(caps.indexOf(x))} />}
        <div className="un34t-marco">
          <div className="un34t-lectura ud" ref={rollo} onScroll={mirar} onScrollEnd={llegar} onPointerDown={() => (saltando.current = false)} onWheel={() => (saltando.current = false)} tabIndex={0} role="region" aria-label="Explicación de la clase · 语法讲解">
            {teoria.map((t, i) => {
              const suyos = caps.filter((x) => x.punto === i);
              if (escenas) return <PuntoEscenas key={t.id || i} t={t} i={i} total={teoria.length} caps={suyos} desde={teoria.slice(0, i).reduce((n, _, j) => n + gigantesDe(caps.filter((x) => x.punto === j)), 0)} gesto={i === 0 && gesto} />;
              return (
                <article key={t.id || i} className="un34t-punto">
                  <Portada t={suyos[0]?.t || t} dice={suyos[0]?.p.dice} tipo={suyos[0]?.p.tipo} n={teoria.length > 1 ? i : null} />
                  <div className="un34t-papel">
                  {i === 0 && gesto}
                  {suyos.map((x) => (
                    <Capitulo key={x.id} c={x} />
                  ))}
                  </div>
                </article>
              );
            })}
            {escenas ? <FinEscenas nivel={nivel} siguiente={siguiente} /> : <FinGuia nivel={nivel} siguiente={siguiente} />}
          </div>
        </div>
      </div>
      <Aire nivel={nivel} guion={guion} />
      <PieSala
        atras={{ ir: () => irA(k - 1), off: k === 0, etiqueta: "Apartado anterior · 上一节" }}
        centro={
          <>
            <b>
              {Math.min(k + 1, caps.length)}
              <i>/{caps.length}</i>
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
    </>
  );
}
