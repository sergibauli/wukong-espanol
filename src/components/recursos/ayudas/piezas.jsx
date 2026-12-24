// v34 · Piezas de la mesa de escritura: hanzi pintado, papel del modelo, bandeja de conectores y consejos.
import * as React from "react";
import { CheckIcon, ChevronDownIcon, CopyIcon, SearchIcon, XIcon } from "lucide-react";
import { sinMovimiento } from "../comun.jsx";
import { vibrar } from "../../../lib/appNativo.js";
import { pintarHanzi } from "./hanzi.js";

/** El mismo hanzi que escribe el pincel, en plano. */
export function Hanzi({ c, lado = 48 }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const n = ref.current, d = Math.min(3, window.devicePixelRatio || 1) * lado, x = n.getContext("2d");
    n.width = n.height = d;
    x.fillStyle = getComputedStyle(n).color;
    pintarHanzi(x, c, d * 0.06, d * 0.06, d * 0.88);
  }, [c, lado]);
  return <canvas ref={ref} className="re34-ayudas__hanzi" style={{ width: lado, height: lado }} aria-hidden="true" />;
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {
    // sin permiso o sin https: el truco de siempre
    const t = document.createElement("textarea"); t.value = texto; t.style.cssText = "position:fixed;opacity:0"; (document.querySelector("dialog[open]") || document.body).append(t); t.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch {} t.remove(); return ok;
  }
}
export function Copiar({ texto, children, className = "", etiqueta }) {
  const [estado, setEstado] = React.useState("");
  React.useEffect(() => { if (!estado) return undefined; const t = setTimeout(() => setEstado(""), 1800); return () => clearTimeout(t); }, [estado]);
  React.useEffect(() => setEstado(""), [texto]);
  return (
    <button type="button" className={`${className} ${estado}`} aria-label={estado ? undefined : etiqueta} onClick={async () => { const ok = await copiar(texto); if (ok) vibrar("ok"); setEstado(ok ? "copiado" : "fallo"); }}>
      {estado === "copiado" ? <CheckIcon size={18} aria-hidden="true" /> : <CopyIcon size={18} aria-hidden="true" />}
      <span aria-live="polite">{estado === "copiado" ? <>Copiado <span lang="zh">已复制</span></> : estado === "fallo" ? <>No se pudo copiar <span lang="zh">复制失败</span></> : children}</span>
    </button>
  );
}

/** El modelo en papel de carta: las partes al margen y los conectores enlazados con la bandeja. */
export function Carta({ tipo, modelo, elegido, onElegir, refPapel }) {
  const vistos = new Set();
  return (
    <article className="re34-ayudas__carta" ref={refPapel} tabIndex={0} aria-label="Modelo de texto · 范文">
      <header>
        <div>
          <p className="re34-ayudas__rotulo">Modelo de texto <span lang="zh">范文</span></p>
          <h2>{tipo.sampleTitle} {tipo.sampleTitleCn && <span lang="zh">{tipo.sampleTitleCn}</span>}</h2>
        </div>
        <Copiar className="re34-ayudas__copia" texto={tipo.sampleText} etiqueta="Copiar el modelo entero · 复制全文">Copiar <span lang="zh">复制</span></Copiar>
      </header>
      <div className="re34-ayudas__texto">
        {modelo.partes.map((p, i) => (
          <section key={i} data-parte={p.categoria === null ? undefined : p.categoria % 5}>
            {p.categoria !== null && (
              <p className="re34-ayudas__margen">{tipo.categories[p.categoria].category} <span lang="zh">{tipo.categories[p.categoria].categoryCn}</span></p>
            )}
            <p className="re34-ayudas__prosa">
              {p.trozos.map((t, k) => {
                if (!t.clave) return <React.Fragment key={k}>{t.texto}</React.Fragment>;
                if (!t.conector) return <mark key={k}>{t.texto}</mark>;
                const primera = !vistos.has(t.conector); vistos.add(t.conector);
                return <button key={k} type="button" data-conector={t.conector} data-primera={primera || undefined} aria-pressed={elegido === t.conector} onClick={() => onElegir(t.conector, "texto")}>{t.texto}</button>;
              })}
            </p>
          </section>
        ))}
      </div>
      {tipo.sampleTextCn && (
        <section className="re34-ayudas__trad" id="re34-traduccion">
          <h3>Traducción <span lang="zh">译文</span></h3>
          <p lang="zh">{tipo.sampleTextCn}</p>
        </section>
      )}
      {tipo.connectorsInText?.length > 0 && (
        <section className="re34-ayudas__usados">
          <h3>Conectores de este texto <span lang="zh">文中连接词</span></h3>
          <ul>
            {tipo.connectorsInText.map((c) => {
              const t = modelo.partes.flatMap((p) => p.trozos).find((x) => x.clave?.toLowerCase() === c.toLowerCase());
              return <li key={c}>{t?.conector ? <button type="button" aria-pressed={elegido === t.conector} onClick={() => onElegir(t.conector, "lista")}>{c}</button> : <span>{c}</span>}</li>;
            })}
          </ul>
        </section>
      )}
    </article>
  );
}

const NIVELES = ["Todos", "A1", "A2", "B1", "B2"];
const encajaNivel = (nivelConector, filtro) => filtro === "Todos" || nivelConector.includes(filtro);
function encajaBusqueda(conector, busqueda) {
  if (!busqueda.trim()) return true;
  const texto = busqueda.toLowerCase();
  return [conector.word, conector.function, conector.functionCn, conector.example, conector.exampleCn].some((campo) => campo.toLowerCase().includes(texto));
}
export const filtrar = (tipo, nivel, busqueda) => tipo.categories
  .map((c, k) => ({ ...c, k, items: c.items.filter((x) => encajaNivel(x.level, nivel) && encajaBusqueda(x, busqueda)) }))
  .filter((c) => c.items.length > 0);

/** Lista por funciones arriba y, abajo, la ficha completa del conector elegido. */
export function Conectores({ tipo, modelo, elegido, onElegir, filtros, fichaAbierta, onFicha, onVer }) {
  const { nivel, setNivel, busqueda, setBusqueda, limpiar } = filtros;
  const lista = React.useRef(null);
  const categorias = React.useMemo(() => filtrar(tipo, nivel, busqueda), [tipo, nivel, busqueda]);
  const total = categorias.reduce((s, c) => s + c.items.length, 0);
  const visibles = categorias.flatMap((c) => c.items);
  const ficha = visibles.find((x) => x.word === elegido) || null;
  React.useEffect(() => { // el elegido, siempre a la vista en la lista
    const l = lista.current, b = l?.querySelector('[aria-pressed="true"]');
    if (!b) return;
    const y = b.offsetTop;
    if (y < l.scrollTop + 44 || y + b.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTo({ top: y - l.clientHeight / 3, behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [elegido, tipo]);
  const teclas = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const bs = [...lista.current.querySelectorAll("li button")], i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault(); bs[i + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
  };
  return (
    <div className="re34-ayudas__conectores">
      <div className="re34-ayudas__filtros">
        <label className="re34-ayudas__buscar">
          <SearchIcon size={18} aria-hidden="true" />
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar conectores… 搜索连接词" aria-label="Buscar conectores · 搜索连接词" />
          {busqueda && <button type="button" onClick={() => setBusqueda("")} aria-label="Borrar búsqueda · 清除搜索"><XIcon size={18} aria-hidden="true" /></button>}
        </label>
        <div className="re34-ayudas__niveles" role="group" aria-label="Nivel · 级别">
          {NIVELES.map((n) => <button key={n} type="button" aria-pressed={nivel === n} onClick={() => setNivel(n)}>{n === "Todos" ? <>Todos <span lang="zh">全部</span></> : n}</button>)}
        </div>
        <p className="re34-ayudas__cuenta" role="status">{total} conectores encontrados <span lang="zh">找到 {total} 个连接词</span></p>
      </div>
      {total > 0 ? (
        <div className="re34-ayudas__lista" ref={lista} onKeyDown={teclas}>
          {categorias.map((c) => (
            <section key={c.category} data-parte={c.k % 5}>
              <h3>{c.category} <span lang="zh">{c.categoryCn}</span></h3>
              <ul>
                {c.items.map((x, i) => (
                  <li key={x.word + i}>
                    <button type="button" aria-pressed={elegido === x.word} onClick={() => onElegir(x.word, "bandeja")}>
                      <b>{x.word}</b>
                      <small>{x.level}</small>
                      <span lang="zh">{x.functionCn}</span>
                      {modelo.enTexto.has(x.word) && <i>en el texto <span lang="zh">文中</span></i>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="re34-ayudas__vacio" role="status">
          <SearchIcon size={34} aria-hidden="true" />
          <p><b>No se encontraron conectores</b><span lang="zh">未找到连接词，试试其他级别或搜索词。</span></p>
          <button type="button" onClick={limpiar}>Quitar filtros <span lang="zh">清除筛选</span></button>
        </div>
      )}
      {ficha && (
        <section className={`re34-ayudas__ficha ${fichaAbierta ? "" : "plegada"}`} key={ficha.word} aria-label={`${ficha.word} · 详解`} aria-live="polite">
          <header>
            <h3>{ficha.word}</h3>
            {ficha.neutral && <p className="re34-ayudas__neutral">≈ {ficha.neutral}</p>}
            {fichaAbierta && <Copiar className="re34-ayudas__copia" texto={ficha.word} etiqueta={`Copiar «${ficha.word}» · 复制连接词`}>Copiar <span lang="zh">复制</span></Copiar>}
            <button type="button" className="re34-ayudas__plegar" aria-expanded={fichaAbierta} aria-label={fichaAbierta ? "Plegar la ficha · 收起详解" : undefined} onClick={() => onFicha(!fichaAbierta)}>{!fichaAbierta && <>Ver ejemplo <span lang="zh">看例句</span></>}<ChevronDownIcon size={20} aria-hidden="true" /></button>
          </header>
          {fichaAbierta && <>
          <p className="re34-ayudas__funcion"><small>{ficha.level}</small> {ficha.function} <span lang="zh">{ficha.functionCn}</span></p>
          <blockquote>“{ficha.example}” <span lang="zh">{ficha.exampleCn}</span></blockquote>
          <div className="re34-ayudas__acciones">
            <Copiar className="re34-principal" texto={ficha.example} etiqueta="Copiar la frase de ejemplo · 复制例句">Copiar frase <span lang="zh">复制例句</span></Copiar>
            {onVer && modelo.enTexto.has(ficha.word) && <button type="button" className="re34-ayudas__ver" onClick={() => onVer(ficha.word)}>Ver en el texto <span lang="zh">在文中查看</span></button>}
          </div>
          </>}
        </section>
      )}
    </div>
  );
}

/** Móvil: el conector tocado en el texto, en una tarjeta baja que deja ver cómo lo escribe el pincel. */
export function FichaRapida({ tipo, palabra, onCerrar, onMas }) {
  const x = tipo.categories.flatMap((c) => c.items).find((i) => i.word === palabra);
  if (!x) return null;
  return (
    <section className="re34-ayudas__rapida" aria-label={`${x.word} · 详解`}>
      <div aria-live="polite">
        <h3>{x.word} <small>{x.level}</small></h3>
        <p>{x.function} <span lang="zh">{x.functionCn}</span></p>
      </div>
      <button type="button" className="re34-ayudas__cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭"><XIcon size={20} aria-hidden="true" /></button>
      <button type="button" className="re34-ayudas__mas" onClick={onMas}>Ejemplo y más conectores <span lang="zh">例句和更多</span></button>
    </section>
  );
}

export function Consejos({ tipo }) {
  return (
    <ol className="re34-ayudas__consejos">
      {tipo.tricks.map((t, i) => <li key={i}><p>{t}</p>{tipo.tricksCn?.[i] && <p lang="zh">{tipo.tricksCn[i]}</p>}</li>)}
    </ol>
  );
}
