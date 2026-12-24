// v34 · Guía: la teoría se lee por láminas del alto de la pantalla. Se pasan con el dedo, con ← → o con el pie.
// Marca «Leído» como siempre (al pasar del final de un punto, o con el sello). Los bloques los pinta GuiaBloques.
import * as React from "react";
import { CheckIcon, ChevronDownIcon, PointerIcon } from "lucide-react";
import { analizarTeoria, emparejar } from "../teoria.js";
import { Bocadillo, GuiaBloques, NUM_ZH } from "../GuiaBloques.jsx";
import { Escena, Portada, portadaDe } from "../Portada.jsx";
import { abreApartado, enLaminas, partirLamina, unirLaminas } from "../laminas.js";
import { useLanguage } from "../../../lib/i18n.jsx";
import { teoriaTraducida } from "../../../lib/traductorDom.js";
import { BotonTraduccion, useVerTraduccion } from "../Traduccion.jsx";
import { PieSala } from "./PieSala.jsx";

const desnudo = (s) => String(s).replace(/[«»"\s.¡!¿?]/g, "").toLowerCase();

// Una lámina de la tira. Solo se pintan la visible y sus vecinas
const Lamina = React.memo(function Lamina({ l, activa, cerca, total, k, nivel, aumento, onBajar }) {
  const p = React.useMemo(() => portadaDe(l), [l]);
  return (
    <article className="un34u-lamina ud" aria-label={`${l.punto + 1}. ${l.t.titulo} (${k + 1}/${total})`} inert={!activa} onScroll={onBajar}>
      {cerca && (
        <div className="un34u-lamina__hoja">
          <Portada p={p} l={l} nivel={nivel} />
          <div className="un34t-rollo">
          <div className={`gx-cuerpo ${l.apretada ? "apretada" : ""}`} lang="es" style={{ zoom: (l.aumento || 1) * aumento }}>
            {k === 0 && (
              <p className="un34u-gesto">
                <PointerIcon size={18} aria-hidden="true" />
                <span>
                  <b>Toca</b> para escuchar · <b>doble toque</b> para ver la traducción <i lang="zh">双击看翻译</i>
                </span>
              </p>
            )}
            {p.resto.length > 0 && <GuiaBloques bloques={p.resto} seccion={l.seccionInicial} enEjemplos={p.tipo === "frases"} />}
            {l.ejemplos?.length > 0 && (
              <div className="gx-grid un34t-dialogo">
                {l.ejemplos.map((e, i) => (
                  <Bocadillo key={i} texto={e.espanol} tr={e.chino} i={i} />
                ))}
              </div>
            )}
          </div>
          </div>
        </div>
      )}
    </article>
  );
});

// Cuánto texto lleva una lámina, sin títulos (se repiten al partir): sirve para saber qué trozo del punto se ha leído
const letras = (x) => (Array.isArray(x) ? x.reduce((n, y) => n + letras(y), 0) : String(x || "").replace(/\s/g, "").length);
const largoDe = (l) =>
  letras((l.ejemplos || []).map((e) => e.espanol)) +
  (l.bloques || []).reduce((n, [b]) => n + (b.type === "h" ? 0 : letras([b.text, b.lines || [], (b.items || []).flatMap((x) => [x.raw ?? x.term, ...(x.sub || [])]), (b.rows || []).slice(1).flat()])), 0);
// Tramo [desde, hasta] que ocupa cada lámina dentro de su punto
const tramosDe = (laminas) => {
  const van = {};
  return laminas.map((l) => {
    const desde = van[l.punto] || 0;
    return [desde, (van[l.punto] = desde + largoDe(l))];
  });
};

export function SalaGuia({ nivel, teoria, numero, leidos, marcar, siguiente }) {
  const { ayuda } = useLanguage();
  const verTraduccion = useVerTraduccion();
  const [traducida, setTraducida] = React.useState(null);
  React.useEffect(() => {
    let vigente = true;
    setTraducida(null);
    if (ayuda && ayuda !== "zh") teoriaTraducida(ayuda, numero).then((d) => vigente && setTraducida(d));
    return () => {
      vigente = false;
    };
  }, [ayuda, numero]);

  // Medida real de la tira: de ella sale cuánto cabe en cada lámina
  const tira = React.useRef(null);
  const [caja, setCaja] = React.useState(null);
  React.useLayoutEffect(() => {
    const el = tira.current;
    if (!el) return undefined;
    const medir = () => setCaja((c) => (c && Math.abs(c.w - el.clientWidth) < 24 && Math.abs(c.h - el.clientHeight) < 24 ? c : { w: el.clientWidth, h: el.clientHeight }));
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(el);
    return () => ojo.disconnect();
  }, []);
  // Cada letra se descarga al pintarse por primera vez, y con ella cambian los altos: al llegar se vuelve a medir
  const [conLetra, otraLetra] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => {
    document.fonts?.addEventListener?.("loadingdone", otraLetra);
    return () => document.fonts?.removeEventListener?.("loadingdone", otraLetra);
  }, []);

  // La portada va a un lado (PC y tableta apaisada) o arriba; el contenido se queda con el resto. Medidas en v34-unidades-teoria.css
  const alLado = Boolean(caja && caja.w >= 880);
  const aumento = caja && caja.w >= 620 ? 1.12 : 1;
  const ancho = caja ? (alLado ? caja.w - Math.min(400, Math.max(250, caja.w * 0.29)) - 108 : caja.w - 32) / aumento : 0;
  const previstas = React.useMemo(() => {
    if (!caja) return [];
    // Algo más de lo que cabe: lo que se pase se vuelve a partir midiéndolo, y así ninguna lámina queda a medias
    const medida = { alto: (Math.max(180, caja.h - (alLado ? 104 : caja.w >= 620 ? 280 : 190)) / aumento) * 1.12 };
    return teoria.flatMap((original, punto) => {
      const tr = traducida?.[original.id];
      const t = tr?.descripcion ? { ...original, descripcionChino: tr.descripcion, tituloChino: tr.titulo || original.tituloChino } : original;
      const bloques = emparejar(analizarTeoria(t.descripcion), analizarTeoria(t.descripcionChino));
      const enCuerpo = new Set(bloques.flatMap(([b]) => (b.type === "list" ? b.items.map((x) => desnudo(x.raw ?? x.term)) : [])));
      const ejemplos = (t.ejemplos || []).filter((e) => !enCuerpo.has(desnudo(e.espanol)));
      const partes = enLaminas(bloques, { ancho, ...medida }).map((l) => ({ ...l, seccionInicial: l.seccion - (l.bloques[0]?.[0].type === "h" && l.bloques[0][0].nivel === 1 && !l.sigue && !l.enEjemplos ? 1 : 0) }));
      if (ejemplos.length) partes.push({ ejemplos });
      return partes.map((l, i) => ({ ...l, t, punto, primera: i === 0 }));
    });
  }, [teoria, traducida, caja, conLetra, verTraduccion]);

  // El reparto anterior es una previsión. Se pinta entero, se mide y lo que no cabe se vuelve a partir, antes de que se vea
  const [ajuste, setAjuste] = React.useState({ de: null, lista: [], vuelta: 0, listo: false, unidas: false });
  const laminas = ajuste.de === previstas ? ajuste.lista : previstas;
  const midiendo = !(ajuste.de === previstas && ajuste.listo);
  const tramos = React.useMemo(() => tramosDe(laminas), [laminas]);
  const sitio = React.useRef({ punto: 0, en: 0 }); // por dónde va la lectura, aunque cambie el reparto
  const vistas = React.useRef([]); // tramos que se han enseñado hasta el final
  const colocando = React.useRef(null); // lámina a la que se vuelve tras un reparto nuevo
  const destino = React.useRef(null); // lámina a la que va un desplazamiento pedido con los botones
  const [k, setK] = React.useState(0);
  React.useLayoutEffect(() => {
    if (!midiendo || !laminas.length) return;
    const vuelta = ajuste.de === previstas ? ajuste.vuelta : 0;
    const pie = alLado ? 62 : 24; // lo que ocupan el borde y la vara del pergamino por debajo del contenido
    const medidas = [...tira.current.children].map((el) => {
      const cuerpo = el.querySelector(".gx-cuerpo");
      const cab = cuerpo.getBoundingClientRect().top - el.getBoundingClientRect().top;
      return { sobra: el.scrollHeight - el.clientHeight, ancha: [...cuerpo.querySelectorAll("b")].some((b) => {
          const pieza = b.closest(".vt-cara, .vt-solo");
          return b.scrollWidth > b.clientWidth + 1 && b.clientWidth > 0 ? true : Boolean(pieza && b.getBoundingClientRect().right > pieza.getBoundingClientRect().right - 2);
        }), cabe: (el.clientHeight - cab - pie) / Math.max(1, el.scrollHeight - cab - pie), libre: el.clientHeight - cab - pie - cuerpo.getBoundingClientRect().height, alto: cuerpo.getBoundingClientRect().height };
    });
    let cambia = false;
    const lista = [];
    let pendiente = null; // lo que sobró de la lámina anterior
    laminas.forEach((x, i) => {
      const m = medidas[i];
      const partes = m.sobra > 3 && vuelta < 12 && !x.aumento ? partirLamina(x, Math.max(0.1, m.cabe), ancho) : null;
      if (pendiente) {
        const junta = vuelta < 5 && !partes && x.bloques && pendiente.l.bloques && x.punto === pendiente.l.punto && !abreApartado(x) && pendiente.alto < m.libre;
        lista.push(junta ? unirLaminas(pendiente.l, x) : pendiente.l);
        pendiente = null;
        if (junta) return;
      }
      if (!partes) return lista.push(x);
      cambia = true;
      lista.push(partes[0]);
      pendiente = { l: partes[1], alto: m.alto * (1 - m.cabe) + 40 };
      return undefined;
    });
    if (pendiente) lista.push(pendiente.l);
    // Ya cabe todo: las láminas seguidas que quepan juntas se unen (una sola vez), para que no queden medio vacías
    if (!cambia && ajuste.de === previstas && !ajuste.unidas) {
      const juntas = [];
      let hueco = 0;
      laminas.forEach((x, i) => {
        const a = juntas[juntas.length - 1];
        if (a?.bloques && x.bloques && a.punto === x.punto && !abreApartado(x) && Boolean(a.enEjemplos) === Boolean(x.enEjemplos) && medidas[i].alto + 30 < hueco) {
          juntas[juntas.length - 1] = unirLaminas(a, x);
          hueco -= medidas[i].alto + 30;
        } else {
          juntas.push(x);
          hueco = medidas[i].libre;
        }
      });
      return setAjuste({ de: previstas, lista: juntas, vuelta: vuelta + 1, listo: false, unidas: true });
    }
    // Con el reparto hecho, el contenido crece hasta llenar su lámina; si alguna se pasa, se queda en su tamaño
    const escala = ajuste.de === previstas ? ajuste.escala || 0 : 0;
    if (!cambia && ajuste.de === previstas && ajuste.lista[0]?.ultima !== undefined && escala < 3) {
      const tope = caja.w >= 620 ? 1.5 : 1.25;
      const crecidas = laminas.map((x, i) => {
        const m = medidas[i];
        if (escala === 0) return { ...x, aumento: Math.max(1, Math.min(tope, Math.sqrt((m.alto + m.libre) / m.alto) * 0.97)) };
        if (m.sobra <= 1 && !m.ancha) return x;
        // Una palabra que no cabe ni al tamaño normal se parte con guion, nunca se corta
        return { ...x, aumento: escala === 1 ? 1 + (x.aumento - 1) * 0.6 : 1, apretada: escala === 2 && m.ancha };
      });
      return setAjuste({ ...ajuste, lista: crecidas, escala: escala + 1, listo: escala === 2 });
    }
    const nuevas = cambia ? lista : laminas.map((x, i) => ({ ...x, ultima: laminas[i + 1]?.punto !== x.punto }));
    setAjuste({ de: previstas, lista: nuevas, vuelta: vuelta + 1, listo: false, unidas: ajuste.de === previstas && ajuste.unidas });
  }, [laminas, midiendo, ajuste]);
  // Si el reparto cambia con la lectura empezada (se gira la tableta), se sigue por el mismo texto
  React.useLayoutEffect(() => {
    if (midiendo) return;
    const { punto, en } = sitio.current;
    const n = Math.max(0, laminas.findLastIndex((x, i) => x.punto === punto && (x.primera || tramos[i][0] <= en)));
    colocando.current = n;
    destino.current = null;
    tira.current.scrollTo({ left: n * tira.current.clientWidth, behavior: "instant" });
    setK(n);
  }, [midiendo, previstas]);

  const total = laminas.length;
  const l = laminas[Math.min(k, total - 1)];
  // ¿Queda texto por debajo en la lámina abierta? Solo pasa con un bloque indivisible más alto que la pantalla
  const [resto, setResto] = React.useState(false);
  const quedaTexto = () => {
    const el = tira.current?.children[k];
    return Boolean(el && el.scrollHeight - el.clientHeight - el.scrollTop > 3);
  };
  const mirar = () => {
    if (midiendo || !l || (colocando.current !== null && colocando.current !== k)) return;
    colocando.current = null;
    sitio.current = { punto: l.punto, en: tramos[k][0] };
    const queda = quedaTexto();
    setResto(queda);
    if (!queda) vistas.current.push([l.punto, ...tramos[k]]);
  };
  const mirarRef = React.useRef(mirar);
  mirarRef.current = mirar;
  const alBajar = React.useCallback(() => mirarRef.current(), []);
  React.useLayoutEffect(mirar, [k, laminas, midiendo]);
  // Un punto queda leído solo si se han enseñado todas sus láminas enteras
  const todoVisto = (punto) => {
    const suyos = vistas.current.filter((v) => v[0] === punto).sort((a, b) => a[1] - b[1]);
    let hasta = 0;
    for (const [, a, b] of suyos) if (a <= hasta) hasta = Math.max(hasta, b);
    return suyos.length > 0 && hasta >= tramos[laminas.findLastIndex((x) => x.punto === punto)][1];
  };
  // Pasar del final de un punto al siguiente lo deja leído
  const pasarA = (n) => {
    if (n === k + 1 && laminas[k]?.ultima && todoVisto(laminas[k].punto)) marcar(teoria[laminas[k].punto].id, true);
    setK(n);
  };
  const alMoverse = (e) => {
    if (midiendo || e.target !== e.currentTarget) return;
    const el = tira.current;
    // De camino a otra lámina se pasa por las de en medio, pero no se han leído
    if (destino.current !== null) {
      if (Math.abs(el.scrollLeft - destino.current * el.clientWidth) > 2) return;
      destino.current = null;
    }
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== k) pasarA(n);
  };
  const soltarDestino = () => (destino.current = null);
  const suave = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  const bajar = () => {
    const el = tira.current.children[k];
    el.scrollBy({ top: el.clientHeight * 0.82, behavior: suave() });
  };
  // Adelante: primero lo que falta de esta lámina y luego la siguiente
  const avanzar = () => (quedaTexto() ? bajar() : ir(k + 1));
  const ir = (n) => {
    const el = tira.current;
    if (!el || n < 0 || n >= total || n === k) return;
    destino.current = n;
    pasarA(n);
    el.scrollTo({ left: n * el.clientWidth, behavior: suave() });
  };
  React.useEffect(() => {
    const teclas = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right)$/.test(e.key)) return;
      if (e.target.closest?.("input, textarea, select, [role=tablist], .tres") || document.documentElement.classList.contains("lp-abierta")) return;
      e.preventDefault();
      e.key === "ArrowRight" ? avanzar() : ir(k - 1);
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  });

  const puntoActual = l ? teoria[l.punto] : null;
  const leido = puntoActual && leidos.has(puntoActual.id);
  const fin = total > 0 && k >= total - 1;
  return (
    <>
      {alLado && <Escena nivel={nivel} tipo={l ? portadaDe(l).tipo : ""} />}
      <div className="un34u-guia__cab">
        {teoria.length > 1 ? (
          <div className="un34u-indice" role="group" aria-label="Puntos de gramática · 语法点">
            {teoria.map((x, i) => (
              <button key={x.id || i} type="button" aria-current={l?.punto === i ? "true" : undefined} title={`${x.titulo} · ${x.tituloChino}`} onClick={() => ir(laminas.findIndex((y) => y.punto === i))}>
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
        {puntoActual && (
          <button type="button" className={`un34u-leido ${leido ? "on" : ""}`} aria-pressed={leido} onClick={() => marcar(puntoActual.id)} title="Marcar como leído · 标记为已读">
            <span translate="no" aria-hidden="true">
              {leido ? "已读" : "读"}
            </span>
            <em>{leido ? "Leído" : "Marcar"}</em>
          </button>
        )}
      </div>
      <div className={`un34u-tira ${midiendo ? "" : "un34u-tira--lista"}`} ref={tira} onScroll={alMoverse} onScrollEnd={(e) => (soltarDestino(), alMoverse(e))} onPointerDown={soltarDestino} onWheel={soltarDestino} tabIndex={0} role="region" aria-label="Láminas de la guía · 语法讲解">
        {laminas.map((x, i) => (
          <Lamina key={`${x.punto}-${i}`} l={x} k={i} total={total} activa={i === k} cerca={midiendo || Math.abs(i - k) <= 1} nivel={nivel} aumento={aumento} onBajar={alBajar} />
        ))}
      </div>
      <PieSala
        atras={{ ir: () => ir(k - 1), off: k === 0, etiqueta: "Lámina anterior · 上一页" }}
        centro={
          <>
            <b>
              {Math.min(k + 1, total)}
              <i>/{total}</i>
            </b>
            <span className="un34u-hilo" aria-hidden="true">
              <i style={{ transform: `scaleX(${total ? (k + 1) / total : 0})` }} />
            </span>
          </>
        }
        accion={
          resto
            ? { es: "Seguir bajando", zh: "往下看", icono: <ChevronDownIcon size={20} strokeWidth={2.8} aria-hidden="true" />, ir: avanzar }
            : fin
              ? {
                es: `Siguiente: ${siguiente.es}`,
                zh: `下一步：${siguiente.zh}`,
                ir: () => {
                  if (quedaTexto()) return bajar();
                  if (todoVisto(l.punto)) marcar(puntoActual.id, true);
                  return siguiente.ir();
                },
              }
            : { es: "Siguiente", zh: "下一页", ir: avanzar, off: !total }
        }
      />
    </>
  );
}
