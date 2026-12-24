// v34 · Guía: la teoría se lee por láminas del alto de la pantalla. Se pasan con el dedo, con ← → o con el pie.
// Marca «Leído» como siempre (al pasar del final de un punto, o con el sello). Los bloques los pinta GuiaBloques.
import * as React from "react";
import { CheckIcon, ChevronDownIcon, PointerIcon, Volume2Icon } from "lucide-react";
import { speak } from "../../lesson/fx.js";
import { analizarTeoria, emparejar, terminosAudibles } from "../teoria.js";
import { GuiaBloques, NUM_ZH, tieneVocab } from "../GuiaBloques.jsx";
import { enLaminas, partirLamina, unirLaminas } from "../laminas.js";
import { useLanguage } from "../../../lib/i18n.jsx";
import { teoriaTraducida } from "../../../lib/traductorDom.js";
import { BotonTraduccion, useVerTraduccion } from "../Traduccion.jsx";
import { PieSala } from "./PieSala.jsx";

const desnudo = (s) => String(s).replace(/[«»"\s.¡!¿?]/g, "").toLowerCase();

function Ejemplos({ ejemplos }) {
  return (
    <section className="un34u-ejemplos">
      <h4 data-doble="">
        Ejemplos <span className="zhx" lang="zh">例句</span>
      </h4>
      <div className="gx-grid gx-frases">
        {ejemplos.map((e, i) => (
          <button key={i} type="button" className="gx-frase" data-doble="" onClick={() => speak(e.espanol)}>
            <span className="gx-in">
              <span className="gx-frase-play" aria-hidden="true">
                <Volume2Icon size={17} strokeWidth={2.4} />
              </span>
              <span className="gx-frase-txt">
                <b>{e.espanol}</b>
                {e.chino && <small className="zhx" lang="zh">{e.chino}</small>}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

// Una lámina de la tira. Solo se pintan la visible y sus vecinas
const Lamina = React.memo(function Lamina({ l, cerca, total, k, libro, aumento, onBajar }) {
  return (
    <article className="un34u-lamina ud" aria-label={`${l.punto + 1}. ${l.t.titulo} (${k + 1}/${total})`} aria-hidden={cerca ? undefined : true} onScroll={onBajar}>
      {cerca && (
        <div className="un34u-lamina__hoja" style={aumento === 1 ? undefined : { zoom: aumento }}>
          {l.primera && (
            <header className="un34u-punto" data-doble="">
              <span className="un34u-punto__num" aria-hidden="true" translate="no">
                {NUM_ZH[l.punto] || l.punto + 1}
              </span>
              <div>
                <h3>{l.t.titulo}</h3>
                <p className="zhx" lang="zh">
                  {l.t.tituloChino}
                </p>
              </div>
            </header>
          )}
          {k === 0 && (
            <p className="un34u-gesto">
              <PointerIcon size={18} aria-hidden="true" />
              <span>
                <b>Toca</b> para escuchar · <b>doble toque</b> para ver la traducción <i lang="zh">双击看翻译</i>
              </span>
            </p>
          )}
          <div className={`gx-cuerpo ${libro ? "un34u-libro" : ""}`}>
          {l.sigue && l.titulo && (
            <p className="un34u-sigue">
              {l.titulo[0].text.replace(/\*\*|[\p{Extended_Pictographic}\u{FE0F}]/gu, "").trim()} <span lang="zh">(续)</span>
            </p>
          )}
          {l.bloques && <GuiaBloques bloques={l.bloques} seccion={l.seccionInicial} enEjemplos={l.enEjemplos} />}
          {l.ejemplos?.length > 0 && <Ejemplos ejemplos={l.ejemplos} />}
          {l.escucha?.length > 0 && (
            <div className="un34u-escucha">
              <span>
                Escucha
              </span>
              {l.escucha.map((w) => (
                <button key={w} type="button" onClick={() => speak(w)}>
                  <Volume2Icon size={15} aria-hidden="true" /> {w}
                </button>
              ))}
            </div>
          )}
          </div>
        </div>
      )}
    </article>
  );
});

export function SalaGuia({ teoria, numero, leidos, marcar, siguiente }) {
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

  // En pantallas anchas la lámina es un libro abierto: dos páginas
  const libro = Boolean(caja && caja.w >= 860);
  const margen = caja && caja.w < 600 ? 36 : 72;
  // Con sitio de sobra se lee más grande: la hoja entera se amplía y el reparto se calcula en su medida
  const aumento = !caja || caja.w < 600 ? 1 : libro ? 1.2 : 1.08;
  const util = caja ? Math.min(caja.w / aumento, libro ? 1240 : 980) - margen : 0;
  const ancho = libro ? (util - 48) / 2 : util;
  const previstas = React.useMemo(() => {
    if (!caja) return [];
    // Algo más de lo que cabe: lo que se pase se vuelve a partir midiéndolo, y así ninguna lámina queda a medias
    const alto = Math.max(180, caja.h / aumento - 42) * 1.12;
    // El título del punto cruza las dos páginas: su alto se descuenta dos veces
    const medida = libro ? { alto: (alto - 10) * 1.86, cabecera: 148 } : { alto, cabecera: 74 };
    return teoria.flatMap((original, punto) => {
      const tr = traducida?.[original.id];
      const t = tr?.descripcion ? { ...original, descripcionChino: tr.descripcion, tituloChino: tr.titulo || original.tituloChino } : original;
      const bloques = emparejar(analizarTeoria(t.descripcion), analizarTeoria(t.descripcionChino));
      const enCuerpo = new Set(bloques.flatMap(([b]) => (b.type === "list" ? b.items.map((x) => desnudo(x.raw ?? x.term)) : [])));
      const ejemplos = (t.ejemplos || []).filter((e) => !enCuerpo.has(desnudo(e.espanol))).slice(0, 6);
      const escucha = tieneVocab(bloques) ? [] : terminosAudibles(bloques.map(([b]) => b)).slice(0, 8);

      const partes = enLaminas(bloques, { ancho, ...medida }).map((l) => ({ ...l, seccionInicial: l.seccion - (l.bloques[0]?.[0].type === "h" && l.bloques[0][0].nivel === 1 && !l.sigue && !l.enEjemplos ? 1 : 0) }));
      if (ejemplos.length || escucha.length) partes.push({ ejemplos, escucha });
      return partes.map((l, i) => ({ ...l, t, punto, primera: i === 0 }));
    });
  }, [teoria, traducida, caja, conLetra, verTraduccion]);

  // El reparto anterior es una previsión. Se pinta entero, se mide y lo que no cabe se vuelve a partir, antes de que se vea
  const [ajuste, setAjuste] = React.useState({ de: null, lista: [], vuelta: 0, listo: false, unidas: false });
  const laminas = ajuste.de === previstas ? ajuste.lista : previstas;
  const midiendo = !(ajuste.de === previstas && ajuste.listo);
  const puntoRef = React.useRef(0);
  const vistas = React.useRef(new Set()); // láminas que se han enseñado hasta el final
  const [k, setK] = React.useState(0);
  React.useLayoutEffect(() => {
    if (!midiendo || !laminas.length) return;
    const vuelta = ajuste.de === previstas ? ajuste.vuelta : 0;
    const medidas = [...tira.current.children].map((el) => {
      const cuerpo = el.querySelector(".gx-cuerpo");
      const cab = cuerpo.getBoundingClientRect().top - el.getBoundingClientRect().top;
      return { sobra: el.scrollHeight - el.clientHeight, cabe: (el.clientHeight - cab - 24) / Math.max(1, el.scrollHeight - cab - 24), libre: el.clientHeight - cab - 24 - cuerpo.getBoundingClientRect().height, alto: cuerpo.getBoundingClientRect().height };
    });
    let cambia = false;
    const lista = [];
    let pendiente = null; // lo que sobró de la lámina anterior
    laminas.forEach((x, i) => {
      const m = medidas[i];
      const partes = m.sobra > 3 && vuelta < 12 ? partirLamina(x, Math.max(0.1, m.cabe), ancho) : null;
      if (pendiente) {
        const junta = vuelta < 5 && !partes && x.bloques && pendiente.l.bloques && x.punto === pendiente.l.punto && pendiente.alto < m.libre;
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
        if (a?.bloques && x.bloques && a.punto === x.punto && Boolean(a.enEjemplos) === Boolean(x.enEjemplos) && medidas[i].alto + 30 < hueco) {
          juntas[juntas.length - 1] = unirLaminas(a, x);
          hueco -= medidas[i].alto + 30;
        } else {
          juntas.push(x);
          hueco = medidas[i].libre;
        }
      });
      return setAjuste({ de: previstas, lista: juntas, vuelta: vuelta + 1, listo: false, unidas: true });
    }
    const nuevas = cambia ? lista : laminas.map((x, i) => ({ ...x, ultima: laminas[i + 1]?.punto !== x.punto }));
    setAjuste({ de: previstas, lista: nuevas, vuelta: vuelta + 1, listo: !cambia && ajuste.de === previstas, unidas: ajuste.de === previstas && ajuste.unidas });
  }, [laminas, midiendo, ajuste]);
  // Si el reparto cambia con la lectura empezada (se gira la tableta), se sigue en el mismo punto
  React.useLayoutEffect(() => {
    if (midiendo) return;
    vistas.current = new Set();
    const n = Math.max(0, laminas.findIndex((x) => x.punto === puntoRef.current));
    tira.current.scrollTo({ left: n * tira.current.clientWidth, behavior: "instant" });
    setK(n);
  }, [midiendo, previstas]);

  const total = laminas.length;
  const l = laminas[Math.min(k, total - 1)];
  if (l) puntoRef.current = l.punto;
  // ¿Queda texto por debajo en la lámina abierta? Solo pasa con un bloque indivisible más alto que la pantalla
  const [resto, setResto] = React.useState(false);
  const quedaTexto = () => {
    const el = tira.current?.children[k];
    return Boolean(el && el.scrollHeight - el.clientHeight - el.scrollTop > 3);
  };
  const mirar = () => {
    if (midiendo || !l) return;
    const queda = quedaTexto();
    setResto(queda);
    if (!queda) vistas.current.add(l);
  };
  const mirarRef = React.useRef(mirar);
  mirarRef.current = mirar;
  const alBajar = React.useCallback(() => mirarRef.current(), []);
  React.useLayoutEffect(mirar, [k, laminas, midiendo]);
  // Un punto queda leído solo si se han enseñado todas sus láminas enteras
  const todoVisto = (punto) => laminas.every((x) => x.punto !== punto || vistas.current.has(x));
  const alMoverse = (e) => {
    if (midiendo || e.target !== e.currentTarget) return;
    const el = tira.current;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== k) {
      // Pasar del final de un punto al siguiente lo deja leído
      if (n === k + 1 && laminas[k]?.ultima && todoVisto(laminas[k].punto)) marcar(teoria[laminas[k].punto].id, true);
      setK(n);
    }
  };
  const suave = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  const bajar = () => {
    const el = tira.current.children[k];
    el.scrollBy({ top: el.clientHeight * 0.82, behavior: suave() });
  };
  // Adelante: primero lo que falta de esta lámina y luego la siguiente
  const avanzar = () => (quedaTexto() ? bajar() : ir(k + 1));
  const ir = (n) => {
    const el = tira.current;
    if (!el || n < 0 || n >= total) return;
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
      <div className="un34u-tira" ref={tira} onScroll={alMoverse} tabIndex={0} role="region" aria-label="Láminas de la guía · 语法讲解">
        {laminas.map((x, i) => (
          <Lamina key={`${x.punto}-${i}`} l={x} k={i} total={total} cerca={midiendo || Math.abs(i - k) <= 1} libro={libro} aumento={aumento} onBajar={alBajar} />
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
