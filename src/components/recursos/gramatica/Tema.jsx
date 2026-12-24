// Un tema abierto: lámina viva, reto, hoja de lectura y cerrojo. En el teléfono, los mismos trozos en cuatro pasos.
import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, ListIcon } from "lucide-react";
import { Objeto } from "../../tres/index.jsx";
import { esperaCerrojo } from "../../tres/esperasSecciones.jsx";
import { useLanguage } from "../../../lib/i18n.jsx";
import { sinMovimiento, useGestoVolver } from "../comun.jsx";
import { ESQUEMAS } from "./esquemas.js";
import Esquema from "./Esquema.jsx";
import { chocar, entrar, Escuchar, Frase, montar } from "./piezas.jsx";
import Reto, { retoDe } from "./Reto.jsx";
import { CHOQUE } from "./tiempos.js";
import { perezosaAdorno } from "../../../lib/perezosa.js";

const PiezaCerrojo = perezosaAdorno(() => import("./CerrojoObjeto.jsx"));

export function Cerrojo({ tema, nivel, resuelto, accion, className }) {
  const e = ESQUEMAS[tema.id];
  return (
    <Objeto Pieza={PiezaCerrojo} clase="cerrojo" className={className} valores={{ tema: tema.id, nivel, hanzi: e.hanzi, partes: e.partes, resuelto: !!resuelto, accion }}
      etiqueta={`Cerrojo de Lu Ban de «${tema.title}», nivel ${nivel}: ${resuelto ? "cerrado" : "falta encajar la llave"}. Pulsa para abrirlo en piezas · 鲁班锁：${resuelto ? "已合上" : "还差一根"}，点击拆开`}
      espera={esperaCerrojo(nivel, !!resuelto, e.hanzi, e.partes)} alternativa={<CerrojoPlano hanzi={e.hanzi} resuelto={resuelto} />} />
  );
}

// Sin WebGL (o mientras carga): el mismo cerrojo en alzado
const CerrojoPlano = ({ hanzi, resuelto }) => (
  <svg viewBox="0 0 200 200" className="gplano">
    <g stroke="#1d0a06" strokeWidth="2" strokeLinejoin="round">
      <path d="M72 14H128V186H72Z" fill="#b9793a" /><path d="M100 14V186" />
      <g style={{ transform: resuelto ? "none" : "translateX(22px)", transition: "transform .3s cubic-bezier(.6,0,.9,.6)" }}><path d="M14 72H186V100H14Z" fill="var(--mad-1)" /><path d="M172 72V100M28 72V100" stroke="#f2c14e" strokeWidth="4" /></g>
      <path d="M14 100H186V128H14Z" fill="var(--mad-1)" /><path d="M172 100V128M28 100V128" stroke="#f2c14e" strokeWidth="4" />
      <path d="M50 74H100V126H50ZM100 74H150V126H100Z" fill="#6d3a28" />
    </g>
    <g fill="#ffd98a" fontSize="34" fontWeight="700" textAnchor="middle" fontFamily="KaiTi, serif"><text x="75" y="112">{hanzi[0]}</text><text x="125" y="112">{hanzi[1]}</text></g>
  </svg>
);

// Resalta en un ejemplo los trozos que cambian
function Resaltado({ texto, trozos }) {
  if (!trozos.length) return texto;
  const r = new RegExp(`(${trozos.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  return texto.split(r).map((t, i) => (i % 2 ? <mark key={i}>{t}</mark> : t));
}

function Ejemplos({ tema, e }) {
  const { ayuda } = useLanguage();
  return (
    <section className="gsec gejs" id="g-ejemplos">
      <h2>Ejemplos <span lang="zh">例</span></h2>
      <ul>
        {tema.examples.map((x, i) => {
          const enChino = !ayuda || ayuda === "zh"; // en otro idioma de ayuda la frase va entera para que se traduzca
          return (
            <li key={x.es}>
              <Escuchar texto={x.es} />
              <div><p className="gejs__es" lang="es"><Resaltado texto={x.es} trozos={e.marcas[i][0]} /></p>
                <p className="gejs__zh" lang="zh">{enChino ? <Resaltado texto={x.zh} trozos={e.marcas[i][1]} /> : x.zh}</p></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const MADERAS = ["zitan", "miel", "nogal"];
const aPiezas = (l, falla) => l.map((t, i) => (t === "Ø" ? ["?", "hueco"] : [t, i === falla ? "laca" : MADERAS[i % 3]]));

/** El error común, montado: la pieza equivocada choca y rebota (con la llave del cerrojo) y después entra la buena. */
function Cuidado({ tema, e, onChoque, solo }) {
  const mal = React.useRef(null), bien = React.useRef(null), relojes = React.useRef([]);
  const probar = React.useCallback(() => {
    relojes.current.forEach(clearTimeout);
    const falta = e.mal[e.falla] === "Ø";
    chocar(mal.current, falta ? 1 : e.falla);
    onChoque?.();
    relojes.current = [setTimeout(() => entrar(bien.current?.querySelectorAll(".gpz")[e.falla], 60), CHOQUE.fin - 150)];
  }, [e, onChoque]);
  React.useEffect(() => () => relojes.current.forEach(clearTimeout), []);
  React.useEffect(() => { if (solo && !sinMovimiento()) { const t = setTimeout(probar, 450); return () => clearTimeout(t); } }, [solo]);
  return (
    <section className="gsec gcui" id="g-cuidado">
      <h2>Error común <span lang="zh">误</span></h2>
      <div className="gcui__taller">
        <div className="gcui__fila va-mal" ref={mal}><i className="gsigno no" aria-label="Mal · 错误">✗</i><Frase piezas={aPiezas(e.mal, e.falla)} falla={e.mal[e.falla] === "Ø" ? 1 : e.falla} /></div>
        <div className="gcui__fila" ref={bien}><i className="gsigno si" aria-label="Bien · 正确">✓</i><Frase piezas={aPiezas(e.bien, e.falla)} /></div>
        {e.malNota && <p className="gayuda">{e.malNota[0]} <span lang="zh">{e.malNota[1]}</span></p>}
        <button type="button" className="gbtn" onClick={probar}>Intenta montarlo <span lang="zh">试着装一装</span></button>
      </div>
      <p className="gtexto" lang="es">{tema.commonError}</p>
      <p className="gtexto-zh" lang="zh">{tema.commonErrorCn}</p>
    </section>
  );
}

const Consejo = ({ tema }) => <section className="gsec gcon"><h2>Consejo <span lang="zh">诀窍</span></h2><p className="gtexto">{tema.tip}</p><p className="gtexto-zh" lang="zh">{tema.tipCn}</p></section>;
const Explicacion = ({ tema }) => <section className="gsec" id="g-explicacion"><h2>Explicación <span lang="zh">讲解</span></h2><p className="gtexto">{tema.explanation}</p><p className="gtexto-zh" lang="zh">{tema.explanationCn}</p></section>;

// Escala de las piezas grandes para que la frase quepa en la lámina (ancho estimado a tamaño 27 px)
const escala = (piezas, movil) => Math.max(movil ? 0.68 : 0.8, Math.min(movil ? 1.15 : 1.7, (movil ? 318 : 455) / (piezas.join("").length * 15.5 + piezas.length * 56)));

/** La respuesta equivocada se intenta montar: choca con el hueco y rebota, a la vez que la llave. */
function Fallo({ texto }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => { chocar(ref.current, 1, { sonido: false }); }, []);
  return <div className="gfallo" aria-hidden="true" ref={ref} style={{ "--k": escala(["????", texto]) }}><Frase className="es-enorme" piezas={[["?", "hueco"], [texto, "laca"]]} falla={1} /></div>;
}

/** El momento: las piezas de la solución se montan en grande, al compás del cerrojo, y queda el sello 合. */
function Escenario({ piezas, pegadas, turno, movil, alVolver }) {
  const ref = React.useRef(null), [sellado, setSellado] = React.useState(false);
  React.useLayoutEffect(() => { setSellado(false); return montar(ref.current, () => setSellado(true)); }, [turno]);
  return (
    <div className={`gesce ${sellado ? "sellado" : ""}`} style={{ "--k": escala(piezas, movil) }}>
      <div className="gesce__mesa" ref={ref}><Frase className="es-enorme" piezas={piezas.map((t, i) => [t, i === piezas.length - 1 ? "laca" : MADERAS[i % 3]])} pegadas={pegadas} /></div>
      <span className="gsello" aria-hidden="true">合</span>
      {alVolver && <button type="button" className="gbtn" onClick={alVolver}>Volver al esquema <span lang="zh">返回图解</span></button>}
    </div>
  );
}

const PASOS = [["Ver", "看"], ["Ejemplos", "例"], ["Cuidado", "误"], ["Reto", "练"]];

export default function Tema({ tema, nivel, numero, total, categoria, movil, resuelto, onResuelto, alCerrar, alPasar }) {
  const e = ESQUEMAS[tema.id], reto = React.useMemo(() => retoDe(tema, e), [tema, e]);
  const [accion, setAccion] = React.useState({ n: 0, tipo: "" }), [momento, setMomento] = React.useState(0), [paso, setPaso] = React.useState(0), [visto, setVisto] = React.useState(false), [fallo, setFallo] = React.useState(null);
  const raiz = React.useRef(null), carril = React.useRef(null);
  useGestoVolver(raiz, alCerrar, movil);
  const actuar = React.useCallback((tipo) => setAccion((a) => ({ n: a.n + 1, tipo })), []);
  const acierto = () => { actuar("encaja"); setMomento((m) => m + 1); setVisto(true); onResuelto(true); };
  const choque = React.useCallback(() => actuar("choca"), [actuar]);
  // el cerrojo es el mismo objeto al cambiar de tema (se desmonta y se vuelve a montar); lo demás empieza de cero
  React.useLayoutEffect(() => { setMomento(0); setVisto(false); setFallo(null); setPaso(0); if (carril.current) carril.current.scrollLeft = 0; raiz.current?.querySelector(".ghoja")?.scrollTo(0, 0); }, [tema.id]);

  // raíz y terminación se escriben juntas; el resto son palabras
  const n = reto.piezas.length, corta = /tendr|podr|escrib|^com$/.test(reto.piezas[n - 2] || ""), pegadas = reto.tipo === "oido" ? [0, 1] : corta ? [n - 2] : [];
  const elReto = <Reto key={tema.id} reto={reto} semilla={numero} resuelto={resuelto} onAcierto={acierto} onFallo={(texto) => { choque(); setFallo(texto ? { texto } : null); }} onOtra={() => { onResuelto(false); setVisto(false); }} onSiguiente={() => alPasar(1)} />;
  const elCerrojo = (c) => <Cerrojo tema={tema} nivel={nivel} resuelto={resuelto} accion={accion} className={c} />;
  const escenario = (volver) => <Escenario movil={movil} turno={momento} piezas={reto.piezas} pegadas={pegadas} alVolver={volver} />;
  const cabecera = (
    <header className="gcab">
      {movil && <button type="button" className="gicono" onClick={alCerrar} aria-label="Todos los temas · 全部主题"><ListIcon size={22} /></button>}
      <div className="gcab__tit">
        <p className="gcab__miga"><b>{nivel}</b>{categoria && <span>{categoria}</span>}<span>{numero}/{total}</span></p>
        <h1 lang="es">{tema.title}</h1>
        <p className="gcab__zh" lang="zh">{tema.titleCn}</p>
      </div>
      <div className="gcab__pasar">
        <button type="button" className="gicono" onClick={() => alPasar(-1)} disabled={numero === 1} aria-label="Tema anterior · 上一个"><ChevronLeftIcon size={22} /></button>
        <button type="button" className="gicono" onClick={() => alPasar(1)} disabled={numero === total} aria-label="Tema siguiente · 下一个"><ChevronRightIcon size={22} /></button>
      </div>
    </header>
  );

  if (!movil) return (
    <article className="gtema" ref={raiz} data-nivel={nivel}>
      <div className="gtema__rejilla">
        {cabecera}
        <div className="gtema__cerrojo">{elCerrojo("")}</div>
        <section className="glam" aria-label="Esquema · 图解">{visto ? escenario(() => setVisto(false)) : <Esquema id={tema.id} />}{fallo && !visto && <Fallo key={accion.n} texto={fallo.texto} />}</section>
        {elReto}
        <div className="ghoja" tabIndex={0} role="region" aria-label="Explicación, ejemplos y error común · 讲解、例句与常见错误" key={`hoja-${tema.id}`}>
          <Explicacion tema={tema} /><Ejemplos tema={tema} e={e} /><Cuidado tema={tema} e={e} onChoque={choque} /><Consejo tema={tema} />
        </div>
      </div>
    </article>
  );

  const irA = (i) => { setPaso(i); const c = carril.current; c?.scrollTo({ left: i * c.clientWidth, behavior: sinMovimiento() ? "auto" : "smooth" }); };
  const alDeslizar = () => { const c = carril.current, i = Math.round(c.scrollLeft / c.clientWidth); if (Math.abs(c.scrollLeft - i * c.clientWidth) < 4) setPaso(i); };
  const teclaPaso = (ev) => { const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (d) { ev.preventDefault(); const i = (paso + d + 4) % 4; irA(i); ev.currentTarget.children[i].focus(); } };
  return (
    <article className="gtema es-movil" ref={raiz} data-nivel={nivel}>
      {cabecera}
      <div className="gpasos" role="tablist" onKeyDown={teclaPaso}>{PASOS.map(([es, zh], i) => <button key={es} type="button" role="tab" aria-selected={paso === i} tabIndex={paso === i ? 0 : -1} aria-controls={`gpanel-${i}`} onClick={() => irA(i)}>{es} <span lang="zh">{zh}</span></button>)}<i style={{ transform: `translateX(${paso * 100}%)` }} aria-hidden="true" /></div>
      {/* en el primer paso se deja libre el gesto de volver a la lista */}
      <div className="gcarril" ref={carril} onScroll={alDeslizar} key={tema.id} {...(paso ? { "data-sin-volver": "" } : {})}>
        {[
          <><section className="glam" aria-label="Esquema · 图解"><Esquema id={tema.id} /></section><div className="gpapel"><Explicacion tema={tema} /></div></>,
          <div className="gpapel"><Ejemplos tema={tema} e={e} /><Consejo tema={tema} /></div>,
          <div className="gpapel"><Cuidado tema={tema} e={e} onChoque={choque} solo={paso === 2} /></div>,
          <div className="gmomento">{elCerrojo("")}{visto && <div className="glam es-escena">{escenario()}</div>}{elReto}</div>,
        ].map((c, i) => <div className="gpanel" id={`gpanel-${i}`} role="tabpanel" aria-label={PASOS[i].join(" · ")} key={i} inert={paso !== i}>{c}</div>)}
      </div>
    </article>
  );
}
