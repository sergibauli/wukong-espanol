import * as React from "react";
import { useNavigate, Link } from "react-router";
import { SearchIcon, XIcon, CheckIcon, PlayIcon, LockIcon } from "lucide-react";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { ParticulasNivel } from "../ui/ParticulasNivel.jsx";
import { ESCENAS } from "../dele/EscenasNivel.jsx";
import { temaDeUnidad } from "../../lib/temasUnidad.js";
import { MUNDO_NIVEL } from "../ruta/CabeceraRuta.jsx";
import { useAmplio, Aro } from "../camino/util.jsx";

// v30 · Unidades en tableta y ordenador: el índice de un libro. Una hoja con todas las unidades del nivel (tranquila:
// solo destaca la que toca) y, en pantallas de 1280 px o más, la ficha de la unidad elegida al lado.
const CLAVE_ELEGIDA = "ai-espanol:unidad-elegida";
const partes = (m) => ({ titulo: m.titulo.split(" - ")[0], sub: m.titulo.split(" - ")[1] || "", zh: m.tituloChino.split(" - ")[0] });
const estadoDe = (prog) => (prog.completa ? "hecha" : prog.pct > 0 ? "curso" : "pendiente");
const contar = (c) => Object.values(c.ejercicios || {}).reduce((t, l) => t + l.length, 0);
const sinMovimiento = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function Fila({ m, prog, toca, elegida, conDetalle, enfocable, onElegir, onAbrir }) {
  const { titulo, zh } = partes(m);
  const tema = temaDeUnidad(m);
  const estado = estadoDe(prog);
  const textoEstado = estado === "hecha" ? "hecha · 已完成" : estado === "curso" ? `en curso, ${prog.completadas} de ${prog.total} clases · 学习中` : "pendiente · 未开始";
  return (
    <button
      type="button"
      id={`cu30-u${m.numero}`}
      data-numero={m.numero}
      className={`cu30-fila is-${estado} ${toca ? "toca" : ""} ${elegida ? "elegida" : ""}`}
      style={{ "--t": tema.t1 }}
      tabIndex={enfocable ? 0 : -1}
      aria-current={conDetalle && elegida ? "true" : undefined}
      aria-label={`Unidad ${m.numero}: ${titulo} · ${zh}. ${textoEstado}${toca ? ". Sigue aquí · 从这里继续" : ""}`}
      onClick={() => (conDetalle ? onElegir(m.numero) : onAbrir(m.numero))}
      onDoubleClick={conDetalle ? () => onAbrir(m.numero) : undefined}
    >
      <span className="cu30-fila__glifo" aria-hidden="true">
        {estado === "hecha" ? <CheckIcon size={20} strokeWidth={3.4} /> : <Emoji3D emoji={m.icono} size={30} />}
      </span>
      <span className="cu30-fila__txt">
        <b>
          <i translate="no">{m.numero}</i> {titulo}
        </b>
        <small lang="zh">{zh}</small>
      </span>
      <span className="cu30-fila__fin">
        {toca && <em>{estado === "curso" ? "Sigue aquí" : "Empieza aquí"}</em>}
        <span className="cu30-pasos" aria-hidden="true">
          {prog.clases.map((c) => (
            <i key={c.n} style={{ "--f": c.completada || prog.completa ? 1 : c.fraccion }} />
          ))}
        </span>
      </span>
    </button>
  );
}

function Detalle({ m, nivel, prog, toca, onAbrir }) {
  const { titulo, sub, zh } = partes(m);
  const Escena = ESCENAS[nivel];
  const escena = React.useMemo(() => <Escena />, [Escena]);
  const particulas = React.useMemo(() => <ParticulasNivel nivel={nivel} />, [nivel]);
  const estado = estadoDe(prog);
  const seguir = prog.siguiente || prog.clases[0];
  // El medallón es el objeto: gira hacia el puntero
  const mover = (e) => {
    if (e.pointerType !== "mouse" || sinMovimiento()) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 34).toFixed(1)}deg`);
    e.currentTarget.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 28).toFixed(1)}deg`);
  };
  const soltar = (e) => ["--rx", "--ry"].forEach((v) => e.currentTarget.style.removeProperty(v));
  return (
    <article className="cu30-ficha" aria-label={`Unidad ${m.numero}: ${titulo}`}>
      <div className="cu30-escena" onPointerMove={mover} onPointerLeave={soltar}>
        <span className="cu30-escena__fondo" aria-hidden="true">
          {escena}
          {particulas}
        </span>
        <span className="cu30-medalla" aria-hidden="true">
          <Emoji3D emoji={m.icono} size={62} />
        </span>
      </div>
      <div className="cu30-ficha__cuerpo" key={m.numero}>
        <div className="cu30-ficha__cab">
          <p className="cam-dato">
            {toca ? (estado === "curso" ? "Sigue aquí · 从这里继续" : "Empieza aquí · 从这里开始") : `Unidad ${m.numero} · 第${m.numero}单元`}
          </p>
          <h2>{titulo}</h2>
          <p className="cam-zh" lang="zh">{zh}</p>
          {sub && <p className="cam-dato">{sub}</p>}
          <button type="button" className="cam-btn" onClick={() => onAbrir(m.numero, seguir?.n)}>
            <PlayIcon size={18} fill="currentColor" aria-hidden="true" />
            {estado === "hecha" ? "Repasar · 复习" : `${estado === "curso" ? "Seguir" : "Empezar"} la clase ${seguir.n} · ${estado === "curso" ? "继续" : "开始"}`}
          </button>
        </div>
        <ul className="cu30-clases" aria-label="Clases de la unidad · 单元课程">
          {prog.clases.map((c) => (
            <li key={c.n}>
              <Link to={`/modulos/modulo-${m.numero}?clase=${c.n}`}>
                <Aro pct={c.fraccion * 100} lado={38} grosor={4}>
                  {c.completada ? <CheckIcon size={18} strokeWidth={3.4} /> : c.n}
                </Aro>
                <span>
                  <b>{c.titulo || titulo}</b>
                  <small lang="zh">{c.tituloChino || zh}</small>
                  <small>
                    {c.vocabulario.length} palabras, {c.dialogos.length} {c.dialogos.length === 1 ? "diálogo" : "diálogos"}, {contar(c)} ejercicios
                  </small>
                </span>
                <em>{c.minutos || 50} min</em>
              </Link>
            </li>
          ))}
          <li>
            <Link to={`/modulos/modulo-${m.numero}?clase=${prog.total}&tab=examen&examen=unidad`} className={prog.completadas >= prog.total ? "" : "cerrado"}>
              <Aro pct={0} lado={38} grosor={4}>{prog.completadas >= prog.total ? "考" : <LockIcon size={16} />}</Aro>
              <span>
                <b>Examen de la unidad</b>
                <small>
                  {prog.completadas >= prog.total ? "Listo para hacerlo" : "Mejor después de las clases"} · <span lang="zh">单元考试</span>
                </small>
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </article>
  );
}

export function UnidadesEscritorio({ resumen, progresos, completadas, total, nivel, onNivel, busqueda, onBuscar, norm }) {
  const navigate = useNavigate();
  const conDetalle = useAmplio(1280);
  const lista = React.useRef(null);
  const buscador = React.useRef(null);
  const activo = resumen.find((L) => L.lv === nivel);
  const grupos = busqueda.trim()
    ? resumen.map((L) => ({ ...L, mods: L.todas.filter((m) => norm(m.titulo + m.tituloChino).includes(norm(busqueda.trim())) || String(m.numero) === busqueda.trim()) })).filter((L) => L.mods.length)
    : [{ ...activo, mods: activo.todas }];
  const visibles = grupos.flatMap((g) => g.mods);
  const [elegida, setElegida] = React.useState(() => {
    try {
      return Number(sessionStorage.getItem(CLAVE_ELEGIDA)) || null;
    } catch {
      return null;
    }
  });
  const elegir = (numero) => {
    setElegida(numero);
    try {
      sessionStorage.setItem(CLAVE_ELEGIDA, String(numero));
    } catch {}
  };
  const tocaDe = (L) => L.siguiente?.numero;
  // Elegida válida para lo que se ve: la guardada, la que toca o la primera
  const m = visibles.find((x) => x.numero === elegida) || (!busqueda && activo.siguiente) || visibles[0] || null;
  const nivelDeM = m?.nivel || nivel;
  const abrir = (numero, clase) => {
    elegir(numero);
    navigate(`/modulos/modulo-${numero}${clase ? `?clase=${clase}` : ""}`);
  };

  // Teclado: flechas por la rejilla (en las dos direcciones), Inicio/Fin, Intro abre y «/» busca
  const alTeclear = (e) => {
    const filas = [...lista.current.querySelectorAll(".cu30-fila")];
    const i = filas.indexOf(document.activeElement);
    if (i < 0) return;
    let j = null;
    if (e.key === "ArrowRight") j = i + 1;
    else if (e.key === "ArrowLeft") j = i - 1;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = filas.length - 1;
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const aqui = filas[i].getBoundingClientRect();
      const signo = e.key === "ArrowDown" ? 1 : -1;
      const otras = filas.map((f, k) => ({ k, r: f.getBoundingClientRect() })).filter(({ r }) => (r.top - aqui.top) * signo > 4);
      if (otras.length) j = otras.reduce((a, b) => (Math.abs(b.r.top - aqui.top) * 4 + Math.abs(b.r.left - aqui.left) < Math.abs(a.r.top - aqui.top) * 4 + Math.abs(a.r.left - aqui.left) ? b : a)).k;
    } else if (e.key === "Enter" && conDetalle) {
      e.preventDefault();
      abrir(Number(filas[i].dataset.numero));
      return;
    } else return;
    e.preventDefault();
    const fila = filas[Math.max(0, Math.min(filas.length - 1, j ?? i))];
    if (!fila) return;
    fila.focus({ preventScroll: true });
    fila.scrollIntoView({ block: "nearest" });
    if (conDetalle) elegir(Number(fila.dataset.numero));
    else filas.forEach((f) => (f.tabIndex = f === fila ? 0 : -1));
  };
  React.useEffect(() => {
    const tecla = (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) return;
      e.preventDefault();
      buscador.current?.focus();
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, []);

  const buscando = Boolean(busqueda.trim());
  const ficha = m && <Detalle m={m} nivel={nivelDeM} prog={progresos.get(m.numero)} toca={tocaDe(resumen.find((L) => L.lv === nivelDeM)) === m.numero} onAbrir={abrir} />;
  return (
    <div className={`cu30 ${conDetalle ? "con-detalle" : ""}`} data-nivel={nivel}>
      <header className="cam-barra cu30-barra">
        <h1>
          Unidades <span lang="zh">单元</span>
        </h1>
        <label className="cu30-buscar">
          <SearchIcon size={18} aria-hidden="true" />
          <input ref={buscador} type="text" value={busqueda} onChange={(e) => onBuscar(e.target.value)} onKeyDown={(e) => e.key === "Escape" && onBuscar("")} placeholder="Buscar · 搜索" aria-label="Buscar unidad · 搜索单元" />
          {busqueda ? (
            <button type="button" onClick={() => onBuscar("")} aria-label="Borrar · 清除">
              <XIcon size={16} />
            </button>
          ) : (
            <kbd aria-hidden="true">/</kbd>
          )}
        </label>
        <nav aria-label="Nivel · 级别">
          {resumen.map((L) => {
            const on = !buscando && L.lv === nivel;
            const mundo = MUNDO_NIVEL[L.lv];
            return (
              <button key={L.lv} type="button" aria-pressed={on} className={on ? "on" : ""} style={{ "--c": mundo.c, "--d": mundo.d }} onClick={() => (onNivel(L.lv), window.scrollTo({ top: 0 }))} aria-label={`${L.lv}, ${L.es} · ${L.zh}: ${L.hechas} de ${L.total} unidades`}>
                <b translate="no">{L.lv}</b>
                <span>
                  {L.hechas}/{L.total}
                </span>
                <i className="cam-barra__hilo" aria-hidden="true">
                  <i style={{ transform: `scaleX(${L.hechas / L.total})` }} />
                </i>
              </button>
            );
          })}
        </nav>
      </header>

      <div className="cu30-mesa">
        {!conDetalle && !buscando && activo.siguiente && (
          <div className="cu30-ahora">
            <Detalle m={activo.siguiente} nivel={nivel} prog={progresos.get(activo.siguiente.numero)} toca onAbrir={abrir} />
          </div>
        )}
        <div className="cu30-indice" ref={lista} onKeyDown={alTeclear} key={buscando ? "b" : nivel}>
          {grupos.map((L) => (
            <section key={L.lv} aria-labelledby={`cu30-t-${L.lv}`}>
              <h2 id={`cu30-t-${L.lv}`}>
                {L.lv}, {L.es.toLowerCase()} <span lang="zh">{L.zh}</span>
                <small>{buscando ? `${L.mods.length} ${L.mods.length === 1 ? "resultado" : "resultados"} · ${L.mods.length}个结果` : `${L.hechas} de ${L.total} hechas · 已完成`}</small>
              </h2>
              <div className="cu30-rejilla">
                {L.mods.map((x) => (
                  <Fila key={x.numero} m={x} prog={progresos.get(x.numero)} toca={tocaDe(L) === x.numero} elegida={conDetalle && m?.numero === x.numero} conDetalle={conDetalle} enfocable={m?.numero === x.numero} onElegir={elegir} onAbrir={abrir} />
                ))}
              </div>
            </section>
          ))}
          {!visibles.length && (
            <p className="cu30-vacio">
              Ninguna unidad se llama «{busqueda}». Prueba con otra palabra o con el número de la unidad.
              <br />
              <span lang="zh">没有找到相关单元，请换个词或输入单元编号。</span>
            </p>
          )}
          {!buscando && (
            <p className="cu30-pie">
              En total: {completadas} de {total} unidades hechas · <span lang="zh">共完成{completadas}/{total}个单元</span>
            </p>
          )}
        </div>
        {conDetalle && ficha && <div className="cu30-lado">{ficha}</div>}
      </div>
    </div>
  );
}
