import * as React from "react";
import { PrinterIcon, XIcon, LoaderCircleIcon, CheckIcon, BookOpenIcon, ListChecksIcon, SlidersHorizontalIcon } from "lucide-react";
import { paginar, paginarColumnas } from "./paginador.js";
import { Hoja, nivelArte, Zh, Pagina, Portada, Apertura, CabSeccion, Continuacion, Apuntes, Lineas, EstiloPagina, Sello } from "./papel.jsx";
import "../../styles/impresion.css";
import "../../styles/impresion-taller.css";

// Taller de impresión: vista previa en hojas A4 reales, opciones y modo «Deberes». Lo usan VistaImpresion (exámenes)
// y VistaCuaderno (unidades), que le pasan un «libro» (cuerpoExamen.jsx, cuerpoCuaderno.jsx).
// 1) Medidor pinta todos los bloques fuera de la vista y mide su altura; 2) paginador.js los reparte;
// 3) se pintan las páginas. Se imprime exactamente lo que se ve.

const MM = 96 / 25.4;
const ALTO_UTIL = 252 * MM; // del final de la cabecera al pie (ver .hp-cuerpo en impresion.css)
const ANCHO_HOJA = 210 * MM;
const ALTO_HOJA = 297 * MM;

const Bloque = ({ b, aire = 0, lisa }) => (
  <div className={`hp-b ${lisa ? "lisa" : ""}`} data-b={b.id} style={aire && b.item ? { paddingBottom: `${aire}px` } : undefined}>
    {b.el}
  </div>
);

function Pieza({ pieza, aire, titulo, lisa }) {
  if (pieza.tipo === "cont") return <Continuacion titulo={titulo} />;
  if (pieza.tipo === "bloque") return <Bloque b={pieza.b} aire={aire} lisa={lisa} />;
  return (
    <div className={`hp-grupo ${pieza.g.clase} ${pieza.continua ? "continua" : ""} ${pieza.sigue ? "sigue" : ""}`}>
      {pieza.g.cab && <div className="hp-b">{pieza.g.cab}</div>}
      {pieza.bloques.map((b) => (
        <Bloque key={b.id} b={b} aire={aire} />
      ))}
    </div>
  );
}

// Pinta cada bloque suelto (y cada grupo con su marco) al ancho real del papel para medirlo
const Medidor = React.memo(function Medidor({ unidades, soluciones, refMedidor }) {
  const pintar = (bloques) => {
    const salida = [];
    for (let i = 0; i < bloques.length; ) {
      const b = bloques[i];
      if (!b.grupo) {
        salida.push(
          <div key={b.id} className="hp-b" data-m={b.id}>
            {b.el}
          </div>,
        );
        i++;
        continue;
      }
      const g = b.grupo;
      const hijos = [];
      while (i < bloques.length && bloques[i].grupo?.id === g.id) hijos.push(bloques[i++]);
      salida.push(
        <div key={g.id} className={`hp-grupo ${g.clase}`} data-g={g.id}>
          {g.cab && (
            <div className="hp-b" data-m={`${g.id}#cab`}>
              {g.cab}
            </div>
          )}
          {hijos.map((x) => (
            <div key={x.id} className="hp-b" data-m={x.id}>
              {x.el}
            </div>
          ))}
        </div>,
      );
    }
    return salida;
  };
  return (
    <div className="hp-medidor" aria-hidden="true" ref={refMedidor}>
      <div className="hp-cuerpo-ancho">
        <div className="hp-b" data-m="#cont">
          <Continuacion titulo="Ejercicio" />
        </div>
        <div className="hp-b" data-m="#sol">
          <CabSoluciones />
        </div>
        {unidades.map((u) => (
          <React.Fragment key={u.id}>
            {pintar(u.bloques)}
            {u.extra && pintar([u.extra])}
          </React.Fragment>
        ))}
      </div>
      <div className="hp-cuerpo-ancho columna">{soluciones.map((s) => pintar(s.bloques))}</div>
    </div>
  );
});

function CabSoluciones({ nota }) {
  return (
    <div className="hp-solcab">
      <CabSeccion sello="答" titulo="Solucionario" zh="参考答案" />
      <p>{nota || " "}</p>
    </div>
  );
}

function useAlturas(ref, dependencias, listo) {
  const [alturas, setAlturas] = React.useState(null);
  const medir = React.useCallback(() => {
    const raiz = ref.current;
    if (!raiz) return;
    const mapa = new Map();
    for (const n of raiz.querySelectorAll("[data-m]")) mapa.set(n.dataset.m, n.getBoundingClientRect().height);
    for (const g of raiz.querySelectorAll("[data-g]")) {
      let dentro = 0;
      for (const h of g.children) dentro += h.getBoundingClientRect().height;
      mapa.set(`${g.dataset.g}#marco`, g.getBoundingClientRect().height + parseFloat(getComputedStyle(g).marginBottom) - dentro);
    }
    setAlturas((antes) => {
      if (antes && antes.size === mapa.size && [...mapa].every(([k, v]) => Math.abs((antes.get(k) ?? -1) - v) < 0.05)) return antes;
      return mapa;
    });
  }, [ref]);
  React.useLayoutEffect(medir, dependencias); // eslint-disable-line react-hooks/exhaustive-deps
  // Vuelve a medir si cambian las alturas: fuentes que llegan tarde o el chino traducido al idioma de ayuda (traductorDom)
  React.useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return undefined;
    const obs = new ResizeObserver(medir);
    for (const hijo of raiz.children) obs.observe(hijo);
    let vivo = true;
    fuentesListas().then(() => vivo && medir());
    document.fonts?.addEventListener?.("loadingdone", medir);
    return () => {
      vivo = false;
      obs.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", medir);
    };
    // «listo»: el examen puede llegar después de abrir la ventana, y hasta entonces no hay nada que observar
  }, [ref, medir, listo]);
  return alturas;
}

function fuentesListas(limite = 4000) {
  if (!document.fonts?.load) return Promise.resolve();
  const pedir = ['400 16px "Source Serif 4"', '700 16px "Source Serif 4"', '500 16px "Plus Jakarta Sans"', '700 16px "Plus Jakarta Sans"', '700 16px "Cinzel"'].map((f) => document.fonts.load(f, "aá").catch(() => null));
  pedir.push(document.fonts.load('400 16px "WK Pincel"', "悟空").catch(() => null));
  return Promise.race([Promise.all(pedir).then(() => document.fonts.ready), new Promise((r) => setTimeout(r, limite))]);
}

function CabDeberes({ libro, datos, lista }) {
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(datos.entrega) ? datos.entrega.split("-").reverse().join(" / ") : "";
  return (
    <div className="hp-deberes">
      <Apertura sello="业" sobre={libro.corto} titulo={datos.titulo.trim() || libro.deberes} zh="课后作业" datos={[[lista.length, lista.length === 1 ? "ejercicio" : "ejercicios"]]} />
      <div className="hp-deberes-campos">
        <span className="ancho">
          Nombre <Zh>姓名</Zh> <i>{datos.alumno}</i>
        </span>
        <span>
          Entregar el <Zh>交作业日期</Zh> <i>{fecha}</i>
        </span>
      </div>
      <div className="hp-deberes-dos">
        <ol>
          {lista.map((u, i) => (
            <li key={u.id}>
              <i className="hp-check" />
              <b>{i + 1}</b>
              <span>
                {u.titulo}
                <small>
                  {u.origen} · {u.etiqueta}
                </small>
              </span>
            </li>
          ))}
        </ol>
        <div className="hp-deberes-nota">
          <b>
            Nota del profesor <Zh>老师留言</Zh>
          </b>
          {datos.nota.trim() ? datos.nota.split("\n").map((l, i) => <p key={i}>{l}</p>) : <Lineas n={3} />}
        </div>
      </div>
    </div>
  );
}

function Casilla({ marcada, parcial, onChange, children, className = "", tipo = "checkbox", nombre }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (ref.current && tipo === "checkbox") ref.current.indeterminate = Boolean(parcial);
  }, [parcial, tipo]);
  return (
    <label className={`ip-opt ${marcada ? "on" : ""} ${className}`}>
      <input ref={ref} type={tipo} name={nombre} checked={marcada} onChange={onChange} />
      <span className={`ip-opt-check ${tipo}`} aria-hidden="true">
        {marcada ? <CheckIcon size={16} strokeWidth={3} /> : parcial ? <i /> : null}
      </span>
      <span className="ip-opt-txt">{children}</span>
    </label>
  );
}

function ListaDeberes({ libro, sel, setSel }) {
  const grupos = libro.grupos.map((g) => ({ ...g, ej: g.unidades.filter((u) => u.ejercicio) })).filter((g) => g.ej.length);
  const todos = grupos.flatMap((g) => g.ej.map((u) => u.id));
  const poner = (ids, si) =>
    setSel((antes) => {
      const s = new Set(antes);
      ids.forEach((id) => (si ? s.add(id) : s.delete(id)));
      return s;
    });
  return (
    <div className="ip-lista">
      <div className="ip-lista-todo">
        <button type="button" onClick={() => poner(todos, true)}>
          Elegir todo <span lang="zh-CN">全选</span>
        </button>
        <button type="button" onClick={() => poner(todos, false)} disabled={!sel.size}>
          Quitar todo <span lang="zh-CN">清空</span>
        </button>
      </div>
      {grupos.map((g) => {
        const cuantos = g.ej.filter((u) => sel.has(u.id)).length;
        return (
          <fieldset key={g.id} className="ip-grupo">
            <legend className="ip-oculto">{g.etiqueta}</legend>
            <Casilla className="cab" marcada={cuantos === g.ej.length} parcial={cuantos > 0} onChange={() => poner(g.ej.map((u) => u.id), cuantos !== g.ej.length)}>
              <b>{g.etiqueta}</b>
              <span lang="zh-CN">{g.etiquetaZh}</span>
            </Casilla>
            {g.ej.map((u) => (
              <Casilla key={u.id} marcada={sel.has(u.id)} onChange={() => poner([u.id], !sel.has(u.id))}>
                <b>
                  {u.etiqueta} · {u.titulo}
                </b>
                <small>{u.detalle}</small>
              </Casilla>
            ))}
          </fieldset>
        );
      })}
    </div>
  );
}

/**
 * libro: lo que se imprime (null mientras se prepara) · opcionesPosibles: [{ k, es, zh, d }] · opciones, cambiar(k)
 * modo: "completo" | "deberes" · extraPanel: controles propios de cada vista (elegir clase)
 */
export default function Taller({ libro, error, opciones, cambiar, opcionesPosibles, modo, setModo, extraPanel, onCerrar, etiqueta = ["Imprimir", "打印"] }) {
  const [sel, setSel] = React.useState(() => new Set());
  // Nombre, fecha y nota del profesor: solo en memoria, no se guardan en ningún sitio
  const [datos, setDatos] = React.useState({ titulo: "", alumno: "", entrega: "", nota: "" });
  const [preparando, setPreparando] = React.useState(false);
  const [panel, setPanel] = React.useState(false);
  const mesaRef = React.useRef(null);
  const medidorRef = React.useRef(null);
  const deberes = modo === "deberes";
  const tinta = Boolean(opciones.ahorrarTinta);

  const elegidas = React.useMemo(
    () => (libro ? libro.grupos.flatMap((g) => g.unidades.filter((u) => u.ejercicio && sel.has(u.id)).map((u) => ({ ...u, origen: g.etiqueta }))) : []),
    [libro, sel],
  );
  const cabDeberes = React.useMemo(
    () => (libro ? { id: "deberes", titulo: "Deberes", salto: true, apertura: true, bloques: [{ id: "deberes-c", el: <CabDeberes libro={libro} datos={datos} lista={elegidas} /> }] } : null),
    [libro, datos, elegidas],
  );
  const numeros = React.useMemo(() => (deberes ? new Map(elegidas.map((u, i) => [u.id, i + 1])) : null), [deberes, elegidas]);

  const unidadesMedidas = React.useMemo(() => {
    if (!libro) return [];
    return [libro.indice, ...libro.grupos.flatMap((g) => [g.apertura, ...g.unidades]), ...libro.finales, ...(deberes && cabDeberes ? [cabDeberes] : [])].filter(Boolean);
  }, [libro, deberes, cabDeberes]);
  const alturas = useAlturas(medidorRef, [unidadesMedidas, opciones.zh, tinta], Boolean(libro));

  const { hojas, paginaDe } = React.useMemo(() => {
    const vacio = { hojas: [], paginaDe: new Map() };
    if (!libro || !alturas) return vacio;
    if (deberes && !elegidas.length) return vacio;
    if (unidadesMedidas.some((u) => u.bloques.some((b) => !alturas.has(b.id)))) return vacio; // aún sin medir
    const unidades = deberes
      ? [cabDeberes, ...elegidas]
      : [libro.indice, ...libro.grupos.flatMap((g) => (g.unidades.length ? [g.apertura, ...g.unidades] : [])), ...libro.finales].filter(Boolean);
    const lista = paginar(unidades, { alturas, U: ALTO_UTIL, ahorrar: opciones.ahorrarPapel, px: MM }).map((p) => ({ tipo: "normal", ...p }));
    if (!deberes) lista.unshift({ tipo: "portada" });
    if (deberes ? opciones.solDeberes : opciones.soluciones) {
      const ids = new Set(deberes ? elegidas.map((u) => u.id) : libro.grupos.flatMap((g) => g.unidades.map((u) => u.id)));
      const bloques = libro.soluciones.filter((s) => ids.has(s.unidad)).flatMap((s) => s.bloques);
      if (bloques.length) paginarColumnas(bloques, { alturas, U: ALTO_UTIL, arriba: alturas.get("#sol") }).forEach((p, i) => lista.push({ tipo: "sol", primera: i === 0, ...p }));
    }
    const mapa = new Map();
    lista.forEach((h, i) => h.unidades?.forEach((u) => mapa.has(u.id) || mapa.set(u.id, i + 1)));
    return { hojas: lista, paginaDe: mapa };
  }, [libro, alturas, deberes, elegidas, cabDeberes, unidadesMedidas, opciones.ahorrarPapel, opciones.solDeberes, opciones.soluciones]);

  // Las hojas se ven enteras a lo ancho de la mesa
  const [escala, setEscala] = React.useState(1);
  React.useLayoutEffect(() => {
    const mesa = mesaRef.current;
    if (!mesa) return undefined;
    const ajustar = () => setEscala(Math.min(1, Math.max(0.3, (mesa.clientWidth - (mesa.clientWidth < 700 ? 24 : 72)) / ANCHO_HOJA)));
    ajustar();
    const obs = new ResizeObserver(ajustar);
    obs.observe(mesa);
    return () => obs.disconnect();
  }, []);

  React.useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("ip-abierta");
    const tecla = (e) => {
      if (e.key !== "Escape") return;
      if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) && document.activeElement.type !== "checkbox") document.activeElement.blur();
      else onCerrar?.();
    };
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = anterior;
      document.body.classList.remove("ip-abierta");
      window.removeEventListener("keydown", tecla);
    };
  }, [onCerrar]);

  // Título del documento = nombre por defecto del PDF
  const nombre = libro ? (deberes ? datos.titulo.trim() || libro.deberes : libro.nombre) : "";
  React.useEffect(() => {
    if (!nombre) return undefined;
    const anterior = document.title;
    document.title = `${nombre} · Wukong Español`;
    return () => {
      document.title = anterior;
    };
  }, [nombre]);

  const imprimir = async () => {
    setPreparando(true);
    try {
      await fuentesListas(15000); // con red lenta, mejor esperar que imprimir con otra letra
      const fotos = [...(mesaRef.current?.querySelectorAll("img") || [])];
      await Promise.race([Promise.all(fotos.map((f) => f.decode().catch(() => null))), new Promise((r) => setTimeout(r, 15000))]);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    } catch {}
    setPreparando(false);
    window.print();
  };

  const total = hojas.length;
  const ctx = React.useMemo(() => ({ nivel: nivelArte(libro?.nivel), tinta, numeros, paginaDe }), [libro, tinta, numeros, paginaDe]);
  const ctxMedir = React.useMemo(() => ({ nivel: nivelArte(libro?.nivel), tinta, numeros, paginaDe: libro ? new Map([["fin", 1]].filter(() => libro.grupos.some((g) => g.id === "fin"))) : null }), [libro, tinta, numeros]);
  const papel = `hp-doc nivel-${ctx.nivel} ${tinta ? "tinta" : ""} ${opciones.zh ? "" : "sin-zh"}`;
  const campo = (k) => ({ value: datos[k], onChange: (e) => setDatos((d) => ({ ...d, [k]: e.target.value })) });

  const resumen = !libro ? null : deberes ? (
    <>
      <b>
        {elegidas.length} {elegidas.length === 1 ? "ejercicio" : "ejercicios"} · {total} {total === 1 ? "página" : "páginas"}
      </b>
      <span lang="zh-CN">
        {elegidas.length}个练习，{total}页
      </span>
    </>
  ) : (
    <>
      <b>
        {total} {total === 1 ? "página" : "páginas"}
      </b>
      <span lang="zh-CN">共{total}页</span>
    </>
  );
  const boton = (
    <button type="button" className="ip-imprimir" onClick={imprimir} disabled={!total || preparando}>
      {preparando ? <LoaderCircleIcon size={20} className="animate-spin" /> : <PrinterIcon size={20} />}
      Imprimir / PDF <span lang="zh-CN">打印</span>
    </button>
  );

  return (
    <div className={`ip-capa gm-no-adapt ${panel ? "con-panel" : ""}`} role="dialog" aria-modal="true" aria-label="Vista previa de impresión · 打印预览">
      <EstiloPagina />
      <aside className="ip-panel">
        <div className="ip-panel-cab">
          <span className="ip-panel-sello" translate="no" aria-hidden="true">
            印
          </span>
          <div>
            <b>{etiqueta[0]}</b>
            <span lang="zh-CN">{etiqueta[1]}</span>
          </div>
          <button type="button" className="ip-cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭">
            <XIcon size={22} />
          </button>
        </div>
        <div className="ip-panel-cuerpo">
          <div className="ip-modos" role="group" aria-label="Qué imprimir · 打印内容">
            <button type="button" aria-pressed={!deberes} onClick={() => setModo("completo")}>
              <BookOpenIcon size={20} aria-hidden="true" /> Completo <span lang="zh-CN">整本</span>
            </button>
            <button type="button" aria-pressed={deberes} onClick={() => setModo("deberes")}>
              <ListChecksIcon size={20} aria-hidden="true" /> Deberes <span lang="zh-CN">作业</span>
            </button>
          </div>
          {deberes && libro && (
            <>
              <h2 className="ip-h">
                Elige los ejercicios <span lang="zh-CN">选择练习</span>
              </h2>
              <ListaDeberes libro={libro} sel={sel} setSel={setSel} />
              <h2 className="ip-h">
                Hoja de deberes <span lang="zh-CN">作业单</span>
              </h2>
              <div className="ip-campos">
                <label>
                  Título <span lang="zh-CN">标题</span>
                  <input type="text" maxLength={70} placeholder={libro.deberes} autoComplete="off" {...campo("titulo")} />
                </label>
                <label>
                  Alumno <span lang="zh-CN">学生</span>
                  <input type="text" maxLength={50} placeholder="En blanco: se escribe a mano · 留空手写" autoComplete="off" {...campo("alumno")} />
                </label>
                <label>
                  Fecha de entrega <span lang="zh-CN">交作业日期</span>
                  <input type="date" {...campo("entrega")} />
                </label>
                <label>
                  Nota del profesor <span lang="zh-CN">老师留言</span>
                  <textarea rows={3} maxLength={400} placeholder="En blanco: se escribe a mano · 留空手写" {...campo("nota")} />
                </label>
              </div>
            </>
          )}
          {!deberes && extraPanel}
          <h2 className="ip-h">
            Opciones <span lang="zh-CN">选项</span>
          </h2>
          <div className="ip-opts">
            {opcionesPosibles
              .filter((o) => !o.solo || o.solo === modo)
              .map((o) => (
                <Casilla key={o.k} marcada={Boolean(opciones[o.k])} onChange={() => cambiar(o.k)}>
                  <b>{o.es}</b>
                  <span lang="zh-CN">{o.zh}</span>
                  <small>{o.d}</small>
                </Casilla>
              ))}
          </div>
          <p className="ip-ayuda">
            En el diálogo elige A4, sin márgenes ni encabezados, y activa «Gráficos de fondo».
            <span lang="zh-CN">打印时请选 A4 纸、无边距、不加页眉页脚，并勾选「背景图形」。</span>
          </p>
        </div>
        <div className="ip-panel-pie">
          <p className="ip-resumen" aria-live="polite">
            {resumen}
          </p>
          {boton}
        </div>
      </aside>
      <div className="ip-mesa" ref={mesaRef}>
        {error && <p className="ip-aviso-mesa">{error}</p>}
        {!libro && !error && (
          <p className="ip-aviso-mesa">
            <LoaderCircleIcon size={22} className="animate-spin" /> Preparando las hojas… <span lang="zh-CN">正在准备</span>
          </p>
        )}
        {libro && deberes && !elegidas.length && (
          <div className="ip-aviso-mesa vacia">
            <img src={`${import.meta.env.BASE_URL || "./"}theme/sala/comun/mono.webp`} alt="" />
            <p>
              Elige los ejercicios que quieres mandar y aquí verás la hoja de deberes. <span lang="zh-CN">选好练习后，这里会显示作业单。</span>
            </p>
            <button type="button" className="ip-abrir-panel" onClick={() => setPanel(true)}>
              <ListChecksIcon size={20} aria-hidden="true" /> Elegir ejercicios <span lang="zh-CN">选择练习</span>
            </button>
          </div>
        )}
        {libro && (
          <Hoja.Provider value={ctx}>
            <div className={papel} lang="es">
              {hojas.map((h, i) => (
                <div key={i} className="hp-soporte" style={{ width: ANCHO_HOJA * escala, height: ALTO_HOJA * escala }}>
                  <div className="hp-escala" style={{ transform: `scale(${escala})` }}>
                    <HojaPintada h={h} n={i + 1} total={total} libro={libro} deberes={deberes} />
                  </div>
                </div>
              ))}
            </div>
          </Hoja.Provider>
        )}
      </div>
      <div className="ip-barra">
        <button type="button" className="ip-ajustes" onClick={() => setPanel((v) => !v)} aria-expanded={panel}>
          {panel ? <BookOpenIcon size={20} aria-hidden="true" /> : <SlidersHorizontalIcon size={20} aria-hidden="true" />}
          <span>
            {panel ? "Ver hojas" : "Ajustes"} <span lang="zh-CN">{panel ? "预览" : "设置"}</span>
          </span>
        </button>
        <p className="ip-resumen">{resumen}</p>
        {boton}
        <button type="button" className="ip-cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭">
          <XIcon size={22} />
        </button>
      </div>
      {libro && (
        <Hoja.Provider value={ctxMedir}>
          <div className={`${papel} hp-medidor-caja`} lang="es">
            <Medidor unidades={unidadesMedidas} soluciones={libro.soluciones} refMedidor={medidorRef} />
          </div>
        </Hoja.Provider>
      )}
    </div>
  );
}

function HojaPintada({ h, n, total, libro, deberes }) {
  if (h.tipo === "portada") return <Portada {...libro.portada} n={n} />;
  if (h.tipo === "sol")
    return (
      <Pagina n={n} total={total} centro={libro.titulo} izquierda="Solucionario" pie={libro.corto} limpia>
        {h.primera && <CabSoluciones nota={!deberes ? libro.notaSoluciones?.[0] : ""} />}
        <div className="hp-columnas">
          {h.columnas.map((c, i) => (
            <div key={i} className="hp-cuerpo-ancho columna">
              {c.map((b) => (
                <Bloque key={b.id} b={b} />
              ))}
            </div>
          ))}
        </div>
        {h.libre > 60 * MM && <Apuntes libre={h.libre} titulo={["Observaciones", "备注"]} />}
      </Pagina>
    );
  const u = h.unidades[h.unidades.length - 1];
  const apertura = h.unidades[0]?.apertura;
  const titulos = new Map(h.unidades.map((x) => [x.id, x.titulo]));
  return (
    <Pagina n={n} total={total} centro={libro.titulo} izquierda={u?.etiqueta || u?.titulo} pie={libro.corto} apertura={apertura} limpia={h.unidades.some((x) => x.id === "indice")}>
      {h.piezas.map((p, i) => (
        <Pieza key={i} pieza={p} aire={h.aire} titulo={titulos.get(p.unidad)} lisa={apertura} />
      ))}
      {h.notas && <Apuntes libre={h.libre} titulo={u?.notas} />}
    </Pagina>
  );
}
