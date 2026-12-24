import * as React from "react";
import { HeartIcon } from "lucide-react";
import { PiezaFoto } from "./Pieza.jsx";
import { sinMovimiento } from "../herramientas/comun.jsx";
import { trozo } from "../../lib/buscadorDiccionario.js";
import { temaZh } from "../../lib/temasDiccionario.js";

// Las palabras cuelgan como tablillas de los deseos (许愿牌), una fila por cordón. Solo se pintan las baldas que se ven: hay 3600 palabras.
// filas de entrada: [{ titulo: [es, zh], nota? }, { cajones: [entrada…] }, { temas: [{ tema, niveles, n }…] }, { ancho: nodo, alto }]
const ALFABETO = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
const ALTO_TITULO = 50;
const ALTO_MUNDO = 118; // rótulo de nivel con el paisaje de su mundo

/** Pasa bloques (listas largas) a baldas de `cols` cajones con su posición. */
function baldas(bloques, cols, altoCajon, altoTema) {
  const filas = [];
  let y = 0;
  const pon = (f, alto) => (filas.push({ ...f, y, alto }), (y += alto));
  for (const b of bloques) {
    if (b.titulo) pon({ titulo: b.titulo, mundo: b.mundo }, b.mundo ? ALTO_MUNDO : ALTO_TITULO);
    if (b.nodo) pon({ nodo: b.nodo }, b.alto);
    const lista = b.palabras || b.temas || [];
    for (let i = 0; i < lista.length; i += cols) pon({ tipo: b.palabras ? "palabras" : "temas", lista: lista.slice(i, i + cols), desde: i, clave: `${b.clave}-${i}` }, b.palabras ? altoCajon : altoTema);
  }
  return { filas, alto: y };
}

const Marca = ({ texto, q }) => {
  const t = q && trozo(texto, q);
  return t ? (<>{t[0]}<mark>{t[1]}</mark>{t[2]}</>) : texto;
};
const tamano = (t) => (t.length > 22 ? "s" : t.length > 13 || t.split(" ").some((p) => p.length > 12) ? "m" : undefined);

const Cajon = React.memo(function Cajon({ e, i, abierto, guardada, q, onAbrir }) {
  return (
    <button type="button" className="bt34-cajon" style={{ "--i": i }} data-k={e.k || undefined} data-id={e.id} aria-current={abierto || undefined} onClick={(ev) => onAbrir(e, ev.currentTarget)}>
      <span className="bt34-frente">
        <span className="bt34-etiqueta" data-t={tamano(e.es)}>
          <b><Marca texto={e.es} q={q} /></b>
          <span lang="zh-CN"><Marca texto={e.zhs.slice(0, 2).join("；")} q={q} /></span>
        </span>
        <i className="bt34-borla" aria-hidden="true" />
        <small className="bt34-nivel" data-nivel={e.k} translate="no">{e.k}</small>
        {guardada && <HeartIcon className="bt34-cajon__cor" size={16} fill="currentColor" aria-label="Guardada · 已收藏" />}
      </span>
    </button>
  );
});

function CajonTema({ t, i, onTema }) {
  return (
    <button type="button" className="bt34-cajon is-tema" style={{ "--i": i }} data-k={t.k} onClick={(ev) => onTema(t.tema, ev.currentTarget)}>
      <span className="bt34-frente">
        <span className="bt34-nicho"><PiezaFoto tema={t.tema} /></span>
        <span className="bt34-etiqueta">
          <span lang="zh-CN">{temaZh(t.tema) || t.tema}</span>
          <b>{t.tema}</b>
        </span>
        <small className="bt34-cuantas">{t.n}<span className="bt34-oculto"> palabras · 个单词</span></small>
      </span>
    </button>
  );
}

export const Armario = React.forwardRef(function Armario({ clave, bloques, modo, abierta, esGuardada, q, onAbrir, onTema, indice, vacio, children }, mando) {
  const caja = React.useRef(null), memoria = React.useRef(new Map());
  const [medida, setMedida] = React.useState({ w: modo === "pc" ? 700 : modo === "tableta" ? 760 : 340, h: 700 });
  const [arriba, setArriba] = React.useState(0);
  const [lupa, setLupa] = React.useState("");
  const cols = Math.max(2, Math.min(5, Math.floor(medida.w / (modo === "movil" ? 160 : 205))));
  const { filas, alto } = React.useMemo(() => baldas(bloques, cols, modo === "movil" ? 122 : 142, modo === "movil" ? 196 : 226), [bloques, cols, modo]);

  React.useLayoutEffect(() => {
    const n = caja.current, medir = () => setMedida((m) => (m.w === n.clientWidth && m.h === n.clientHeight ? m : { w: n.clientWidth, h: n.clientHeight }));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(n);
    return () => ro.disconnect();
  }, []);

  // Cada lista recuerda por dónde iba: al volver del tema o de la búsqueda se sigue en el mismo sitio
  const actual = React.useRef(clave);
  React.useLayoutEffect(() => {
    if (actual.current === clave) return;
    actual.current = clave;
    const y = clave.startsWith("q:") ? 0 : memoria.current.get(clave) || 0;
    caja.current.scrollTop = y;
    setArriba(y);
  }, [clave]);

  // Al pasar la lista, las tablillas se balancean con el tirón y se paran solas
  const vaiven = React.useRef({ y: 0, v: 0, a: 0, marco: 0 });
  const tirar = (y) => {
    const s = vaiven.current;
    s.v += Math.max(-9, Math.min(9, (y - s.y) * 0.16));
    s.y = y;
    if (s.marco || sinMovimiento()) return;
    let antes = performance.now();
    const paso = (ya) => {
      const dt = Math.min(0.04, Math.max(0.001, (ya - antes) / 1000));
      antes = ya;
      s.v += (-90 * s.a - 5 * s.v) * dt;
      s.a = Math.max(-26, Math.min(26, s.a + s.v * dt * 6));
      const quieto = Math.abs(s.a) < 0.15 && Math.abs(s.v) < 0.4;
      caja.current?.style.setProperty("--tiron", quieto ? "0deg" : `${s.a.toFixed(2)}deg`);
      s.marco = quieto || !caja.current ? ((s.a = s.v = 0), 0) : requestAnimationFrame(paso);
    };
    s.marco = requestAnimationFrame(paso);
  };
  React.useEffect(() => () => cancelAnimationFrame(vaiven.current.marco), []);

  const filaDe = (id) => filas.find((f) => f.tipo === "palabras" && f.lista.some((e) => e.id === id));
  const irA = (f, centrar) => {
    const n = caja.current;
    if (!f) return;
    if (centrar) n.scrollTop = f.y - (n.clientHeight - f.alto) / 2;
    else if (f.y < n.scrollTop + 8) n.scrollTop = f.y - 8;
    else if (f.y + f.alto > n.scrollTop + n.clientHeight - 8) n.scrollTop = f.y + f.alto - n.clientHeight + 8;
  };
  React.useImperativeHandle(mando, () => ({ asomar: (id, centrar) => irA(filaDe(id), centrar), sitio: (id) => caja.current.querySelector(`[data-id="${CSS.escape(id)}"]`) }));

  // Índice alfabético: se toca o se recorre arrastrando
  const letras = React.useMemo(() => {
    const m = new Map();
    if (indice) for (const f of filas) for (const e of f.lista || []) if (e.ini && !m.has(e.ini)) m.set(e.ini, f);
    return m;
  }, [filas, indice]);
  const letraVista = React.useMemo(() => {
    let l = "";
    for (const [k, f] of letras) if (f.y <= arriba + 20) l = k;
    return l || letras.keys().next().value;
  }, [letras, arriba]);
  const aLetra = (l) => {
    const f = letras.get(l);
    if (f) caja.current.scrollTop = f.y;
  };
  const recorrer = (ev) => {
    if (ev.type === "pointerdown") ev.currentTarget.setPointerCapture?.(ev.pointerId);
    else if (!ev.buttons) return;
    const r = ev.currentTarget.getBoundingClientRect();
    let i = Math.max(0, Math.min(ALFABETO.length - 1, Math.floor(((ev.clientY - r.top) / r.height) * ALFABETO.length)));
    while (i > 0 && !letras.has(ALFABETO[i])) i--;
    setLupa(ALFABETO[i]);
    aLetra(ALFABETO[i]);
  };
  const teclaIndice = (ev) => {
    const hay = [...letras.keys()], n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    if (!n) return;
    ev.preventDefault();
    aLetra(hay[Math.max(0, Math.min(hay.length - 1, hay.indexOf(letraVista) + n))]);
  };

  const salto = Math.max(1, Math.ceil((27 * 17) / Math.max(1, medida.h))); // armario bajo: una letra de cada dos o tres
  const visibles = filas.filter((f) => f.y + f.alto > arriba - 240 && f.y < arriba + medida.h + 240);
  return (
    <section className="bt34-armario" data-indice={indice && letras.size > 3 ? "" : undefined} aria-label="Cajones de palabras · 单词抽屉">
      {children}
      <div
        ref={caja}
        className="bt34-baldas"
        tabIndex={-1}
        onScroll={(ev) => {
          const y = ev.currentTarget.scrollTop;
          memoria.current.set(clave, y);
          setArriba(y);
          tirar(y);
        }}
      >
        {!vacio && <div key={clave.startsWith("q:") ? "q" : clave} className="bt34-fondo-armario" style={{ height: alto, "--cols": cols }}>
          {visibles.map((f) =>
            f.titulo ? (
              <h3 key={`t${f.y}`} className="bt34-rotulo" data-mundo={f.mundo} style={{ top: f.y, height: f.mundo ? 96 : f.alto }}>
                {f.titulo[0]} <span lang="zh-CN">{f.titulo[1]}</span>
              </h3>
            ) : f.nodo ? (
              <div key={`n${f.y}`} className="bt34-balda is-nodo" style={{ top: f.y, height: f.mundo ? 96 : f.alto }}>{f.nodo}</div>
            ) : (
              <div key={f.clave} className="bt34-balda" style={{ top: f.y, height: f.mundo ? 96 : f.alto }}>
                {f.lista.map((x, i) =>
                  f.tipo === "temas" ? (
                    <CajonTema key={x.tema} t={x} i={i + f.desde / cols} onTema={onTema} />
                  ) : (
                    <Cajon key={x.id} e={x} i={i + (f.desde / cols) % 7} abierto={x.id === abierta} guardada={esGuardada(x.es)} q={q} onAbrir={onAbrir} />
                  ),
                )}
              </div>
            ),
          )}
          {alto < medida.h && <div className="bt34-relleno" style={{ top: alto }} aria-hidden="true" />}
        </div>}
        {vacio}
      </div>
      {indice && letras.size > 3 && (
        <div className="bt34-abc" role="slider" tabIndex={0} aria-orientation="vertical" aria-label="Letra · 字母" aria-valuemin={1} aria-valuemax={27} aria-valuenow={ALFABETO.indexOf(letraVista) + 1} aria-valuetext={letraVista} translate="no" onKeyDown={teclaIndice} onPointerDown={recorrer} onPointerMove={recorrer} onPointerUp={() => setLupa("")} onPointerCancel={() => setLupa("")}>
          {ALFABETO.filter((_, i) => i % salto === 0).map((l) => {
            const suyas = ALFABETO.slice(ALFABETO.indexOf(l), ALFABETO.indexOf(l) + salto);
            return <span key={l} data-on={suyas.includes(letraVista) || undefined} data-nada={!suyas.some((x) => letras.has(x)) || undefined}>{suyas.includes(letraVista) ? letraVista : l}</span>;
          })}
        </div>
      )}
      {lupa && <b className="bt34-lupa" aria-hidden="true" translate="no">{lupa}</b>}
    </section>
  );
});
