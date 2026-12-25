import * as React from "react";
import { LanguagesIcon, LightbulbIcon, LinkIcon } from "lucide-react";
import { Objeto } from "../components/tres/index.jsx";
import { Hoja, sinMovimiento, useAncho, useGestoVolver, usePila } from "../components/recursos/comun.jsx";
import { TIPOS_TEXTO } from "../components/recursos/ayudas/datos.js";
import { esperaMesa, MesaPlana } from "../components/recursos/ayudas/MesaPlana.jsx";
import { leerModelo } from "../components/recursos/ayudas/enlaces.js";
import { Carta, Conectores, Consejos, FichaRapida, Hanzi } from "../components/recursos/ayudas/piezas.jsx";
import "../styles/v34-recursos-ayudas.css";
import { perezosaAdorno } from "../lib/perezosa.js";

const Escritorio = perezosaAdorno(() => import("../components/recursos/ayudas/ObjetoEscritorio.jsx"));
const SELLO_TIPO = {
  "Texto narrativo": "叙",
  "Texto descriptivo": "描",
  "Texto argumentativo": "论",
  "Texto crítico / Reseña": "评",
  Noticia: "闻",
  Email: "信",
};
const CLAVES = { "Texto narrativo": "narrativo", "Texto descriptivo": "descriptivo", Noticia: "noticia", Email: "email", "Texto crítico / Reseña": "resena", "Texto argumentativo": "argumentativo" };
// el conector más propio de cada tipo: con él abre el modelo y es el que escribe el pincel al llegar
const PROPIO = { narrativo: "Hace muchos años", descriptivo: "A primera vista", noticia: "Según fuentes oficiales", email: "Me dirijo a usted", resena: "En mi opinión", argumentativo: "No cabe duda de que" };
const TIPOS = TIPOS_TEXTO.map((t) => ({ ...t, id: CLAVES[t.type], hanzi: SELLO_TIPO[t.type], total: t.categories.reduce((s, c) => s + c.items.length, 0) }));

function AyudasPage() {
  const ancho = useAncho();
  const pila = usePila("tipo");
  const abierto = TIPOS.find((t) => t.id === pila.valor) || null;
  const tipo = abierto || TIPOS[0];
  const enLista = !ancho && !abierto; // en el móvil, primero se elige el tipo
  const modelo = React.useMemo(() => leerModelo(tipo), [tipo]);
  const [elegidos, setElegidos] = React.useState({}); // el conector elegido de cada tipo
  const elegido = elegidos[tipo.id] || (modelo.enTexto.has(PROPIO[tipo.id]) ? PROPIO[tipo.id] : [...modelo.enTexto][0]);
  const [nivel, setNivel] = React.useState("Todos");
  const [busqueda, setBusqueda] = React.useState("");
  const [pestana, setPestana] = React.useState("conectores");
  const pc = useAncho("(min-width: 1024px)");
  const [ficha, setFicha] = React.useState(null); // null = según el sitio que haya
  const [hoja, setHoja] = React.useState(null);
  const [rapida, setRapida] = React.useState(false); // en el móvil: tarjeta del conector tocado, sin tapar la mesa
  // con la hoja de conectores abierta la mesa no se ve: la frase espera y se escribe al cerrarla
  const escrita = React.useRef(elegido);
  if (ancho || hoja !== "conectores") escrita.current = elegido;
  const frase = enLista ? "¿Qué vas a escribir?" : escrita.current, hanzi = enLista ? "文" : tipo.hanzi;
  const papel = React.useRef(null), tira = React.useRef(null), cuerpo = React.useRef(null);
  const limpiar = () => { setNivel("Todos"); setBusqueda(""); };
  const filtros = { nivel, setNivel, busqueda, setBusqueda, limpiar };
  useGestoVolver(cuerpo, pila.cerrar, !ancho && !!abierto && !hoja);

  React.useLayoutEffect(() => { if (!ancho) pila.restaurar(); }, [pila.valor, ancho]);
  React.useEffect(() => { setHoja(null); setRapida(false); if (papel.current) papel.current.scrollTop = 0; }, [tipo]);

  React.useEffect(() => { // en el móvil la tira de tipos se desliza: el elegido, a la vista
    const t = tira.current, b = t?.querySelector('[aria-pressed="true"]');
    if (b && t.scrollWidth > t.clientWidth) t.scrollTo({ left: b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [tipo, enLista]);

  const senalar = React.useCallback((palabra) => {
    const n = [...(papel.current?.querySelectorAll("[data-conector]") || [])].find((x) => x.dataset.conector === palabra);
    if (!n) return;
    n.scrollIntoView({ block: "center", behavior: sinMovimiento() ? "auto" : "smooth" });
    n.classList.remove("destello"); void n.offsetWidth; n.classList.add("destello");
  }, []);
  React.useEffect(() => { // que la tarjeta no tape el conector que se acaba de tocar
    if (!rapida) return;
    const pie = document.querySelector(".re34-ayudas__pie")?.getBoundingClientRect().top ?? innerHeight, cerca = (n) => Math.abs(n.getBoundingClientRect().top - pie);
    const n = [...(papel.current?.querySelectorAll('.re34-ayudas__prosa [aria-pressed="true"]') || [])].sort((a, b) => cerca(a) - cerca(b))[0];
    const sobra = n ? n.getBoundingClientRect().bottom - pie + 10 : 0;
    if (sobra > 0) window.scrollBy({ top: Math.max(sobra, 60 - window.scrollY), behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [rapida, elegido]);
  const elegir = (palabra, desde) => {
    setFicha(true);
    setElegidos((p) => ({ ...p, [tipo.id]: palabra }));
    if (desde === "bandeja") { if (ancho) senalar(palabra); return; }
    // desde el papel: que la bandeja no lo tenga escondido por un filtro
    if (nivel !== "Todos" || busqueda) limpiar();
    if (ancho) setPestana("conectores"); else setRapida(true);
    if (desde === "lista" && ancho) senalar(palabra);
  };
  const cambiar = (id) => { if (id !== pila.valor) pila.abrir(id, { sustituir: ancho || !!abierto }); };
  const pasar = (d) => cambiar(TIPOS[(TIPOS.indexOf(tipo) + d + TIPOS.length) % TIPOS.length].id);

  const conectores = <Conectores tipo={tipo} modelo={modelo} elegido={elegido} onElegir={elegir} filtros={filtros} fichaAbierta={ficha ?? pc} onFicha={setFicha} onVer={ancho ? null : (w) => { setHoja(null); setRapida(false); setTimeout(() => senalar(w), 60); }} />;
  return (
    <div className={`re34 re34-ayudas gm-no-adapt ${enLista ? "en-lista" : "en-modelo"}`}>
      <section className="re34-ayudas__mesa" aria-label="Tipo de texto · 文本类型">
        <header className="re34-ayudas__titulo">
          <h1>Ayudas de escritura <span lang="zh">写作</span></h1>
          <p>Los cuatro tesoros del estudio <span lang="zh">文房四宝</span></p>
        </header>
        <Objeto
          Pieza={Escritorio} clase="escritorio" className="re34-ayudas__escena" valores={{ frase, hanzi }} onPasar={pasar}
          espera={esperaMesa(frase, hanzi)} alternativa={<MesaPlana frase={frase} hanzi={hanzi} />}
          etiqueta={`El pincel escribe «${frase}». Púlsalo para repetirlo · 毛笔书写西语“${frase}”，点击重写`}
        />
        <div className="re34-ayudas__tipos" ref={tira} data-sin-volver role="group" aria-label="Tipo de texto · 文本类型">
          {enLista && <p>¿Qué vas a escribir? <span lang="zh">你要写什么？</span></p>}
          {TIPOS.map((t) => (
            <button key={t.id} type="button" aria-pressed={!enLista && t === tipo} onClick={() => cambiar(t.id)}>
              <Hanzi c={t.hanzi} lado={enLista ? 52 : 38} />
              <span><b>{t.type}</b><small lang="zh">{t.typeCn}</small></span>
            </button>
          ))}
        </div>
      </section>

      {!enLista && (
        <div className="re34-ayudas__papel" ref={cuerpo} key={tipo.id}>
          <Carta tipo={tipo} modelo={modelo} elegido={elegido} onElegir={elegir} refPapel={papel} />
        </div>
      )}

      {ancho ? (
        <section className="re34-ayudas__bandeja" aria-label="Herramientas · 工具">
          <div className="re34-ayudas__pestanas" role="tablist" onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { setPestana(pestana === "conectores" ? "consejos" : "conectores"); e.currentTarget.querySelector('[aria-selected="false"]')?.focus(); } }}>
            {[["conectores", "Conectores", "连接词", tipo.total], ["consejos", "Consejos", "写作技巧", tipo.tricks.length]].map(([id, es, zh, n]) => (
              <button key={id} type="button" role="tab" id={`re34-tab-${id}`} aria-controls="re34-bandeja" aria-selected={pestana === id} tabIndex={pestana === id ? 0 : -1} onClick={() => setPestana(id)}>{es} <span lang="zh">{zh}</span> <small>{n}</small></button>
            ))}
          </div>
          <div id="re34-bandeja" role="tabpanel" aria-labelledby={`re34-tab-${pestana}`} className="re34-ayudas__panel" key={pestana}>
            {pestana === "conectores" ? conectores : <Consejos tipo={tipo} />}
          </div>
        </section>
      ) : !enLista && (
        <div className="re34-ayudas__pie">
        {rapida && <FichaRapida tipo={tipo} palabra={elegido} onCerrar={() => setRapida(false)} onMas={() => { setFicha(true); setHoja("conectores"); }} />}
        <nav hidden={rapida} className="re34-ayudas__barra" aria-label="Herramientas · 工具">
          <button type="button" onClick={() => setHoja("consejos")}><LightbulbIcon size={21} aria-hidden="true" /><span>Consejos <small lang="zh">技巧</small></span></button>
          <button type="button" className="es-central" onClick={() => { setFicha(false); setHoja("conectores"); }}><LinkIcon size={21} aria-hidden="true" /><span>Conectores <small lang="zh">连接词</small></span></button>
          <button type="button" onClick={() => document.getElementById("re34-traduccion")?.scrollIntoView({ block: "center", behavior: sinMovimiento() ? "auto" : "smooth" })}><LanguagesIcon size={21} aria-hidden="true" /><span>Traducción <small lang="zh">译文</small></span></button>
        </nav>
        </div>
      )}
      <Hoja abierta={hoja === "conectores" && !ancho} alCerrar={() => setHoja(null)} titulo="Conectores" tituloZh="连接词" className="re34-ayudas-hoja es-alta">{conectores}</Hoja>
      <Hoja abierta={hoja === "consejos" && !ancho} alCerrar={() => setHoja(null)} titulo="Consejos para escribir" tituloZh="写作技巧" className="re34-ayudas-hoja"><Consejos tipo={tipo} /></Hoja>
    </div>
  );
}
export { AyudasPage as default };
