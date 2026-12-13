import * as React from "react";
import { useNavigate } from "react-router";
import { SearchIcon, XIcon, ChevronRightIcon, CheckIcon, PlayIcon } from "lucide-react";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { temaDeUnidad } from "../../lib/temasUnidad.js";

// Unidades en la app: lista de verdad (insignia con el número, título ES + 中文, barra de progreso y «›»),
// agrupada por nivel con la cabecera del nivel pegada arriba al desplazarse. Los chips saltan a cada nivel.
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const ALTO_BARRA = 56; // barra de app (app-nativa.css)

function FilaUnidad({ m, prog, siguiente, onAbrir }) {
  const tema = temaDeUnidad(m);
  const estado = prog.completa ? "hecha" : prog.pct > 0 ? "curso" : "nueva";
  const titulo = m.titulo.split(" - ")[0];
  const zh = m.tituloChino.split(" - ")[0];
  return (
    <li>
      <button type="button" className={`apu-fila is-${estado} ${siguiente ? "is-siguiente" : ""}`} onClick={onAbrir} style={{ "--t1": tema.t1, "--t2": tema.t2 }}
        aria-label={`Unidad ${m.numero}: ${titulo} · ${zh} — ${prog.completadas}/${prog.total} clases`}>
        <span className="apu-insignia" aria-hidden="true">
          <Emoji3D emoji={m.icono} size={30} />
          <b translate="no">{m.numero}</b>
          {estado === "hecha" && (
            <i className="apu-ok">
              <CheckIcon size={12} strokeWidth={4} />
            </i>
          )}
        </span>
        <span className="apu-texto">
          <span className="apu-titulo">{titulo}</span>
          <span className="apu-zh" lang="zh">{zh}</span>
          <span className="apu-prog">
            <span className="ap-barra" aria-hidden="true">
              <i style={{ width: `${prog.pct}%` }} />
            </span>
            <small>
              {siguiente && estado !== "hecha" ? (
                <em>{estado === "curso" ? "Continuar · 继续" : "Siguiente · 下一个"}</em>
              ) : (
                <>
                  {prog.completadas}/{prog.total} clases · 课
                </>
              )}
            </small>
          </span>
        </span>
        <ChevronRightIcon className="apu-chevron" size={22} aria-hidden="true" />
      </button>
    </li>
  );
}

export function UnidadesApp({ resumen, progresos, completadas, total }) {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = React.useState("");
  const [activo, setActivo] = React.useState(resumen[0].lv);
  const grupos = React.useRef({});
  const abrir = (m) => navigate(`/modulos/modulo-${m.numero}`);

  // Chip activo = nivel cuya cabecera está pegada arriba
  React.useEffect(() => {
    let marco = 0;
    const alDesplazar = () => {
      cancelAnimationFrame(marco);
      marco = requestAnimationFrame(() => {
        let actual = resumen[0].lv;
        for (const L of resumen) {
          const el = grupos.current[L.lv];
          if (el && el.getBoundingClientRect().top <= ALTO_BARRA + 80) actual = L.lv;
        }
        setActivo(actual);
      });
    };
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => {
      cancelAnimationFrame(marco);
      window.removeEventListener("scroll", alDesplazar);
    };
  }, [resumen]);
  const irA = (lv) => {
    setBusqueda("");
    setActivo(lv);
    requestAnimationFrame(() => grupos.current[lv]?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const listas = busqueda
    ? resumen.map((L) => ({ ...L, mods: L.todas.filter((m) => norm(m.titulo + m.tituloChino + m.numero).includes(norm(busqueda))) })).filter((L) => L.mods.length)
    : resumen.map((L) => ({ ...L, mods: L.todas }));
  // La unidad por la que va el alumno: la primera sin terminar del primer nivel con algo pendiente
  const enCurso = resumen.find((L) => L.siguiente)?.siguiente;
  const progCurso = enCurso && progresos.get(enCurso.numero);

  return (
    <div className="apu ap-superficie">
      <header className="apu-cab">
        <div className="apu-cab__fila">
          <h1 className="ap-titulo-l">
            Unidades <span lang="zh">单元</span>
          </h1>
          <span className="ap-chip ap-chip--tono" aria-label={`${completadas} de ${total} unidades completadas`}>
            <CheckIcon size={14} strokeWidth={3} /> {completadas}/{total}
          </span>
        </div>
        <label className="ap-buscar">
          <SearchIcon size={20} aria-hidden="true" />
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar unidad · 搜索单元" aria-label="Buscar unidad · 搜索单元" enterKeyHint="search" />
          {busqueda && (
            <button type="button" onClick={() => setBusqueda("")} aria-label="Borrar · 清除">
              <XIcon size={20} />
            </button>
          )}
        </label>
        <nav className="ap-chips" aria-label="Nivel · 级别">
          {resumen.map((L) => (
            <button key={L.lv} type="button" className={`ap-chip ap-chip--filtro ${!busqueda && activo === L.lv ? "on" : ""}`} data-nivel={L.lv} aria-pressed={!busqueda && activo === L.lv} onClick={() => irA(L.lv)}>
              <b translate="no">{L.lv}</b>
              <small>
                {L.hechas}/{L.total}
              </small>
            </button>
          ))}
        </nav>
      </header>

      {!busqueda && enCurso && (
        <button type="button" className="ap-continuar" onClick={() => abrir(enCurso)} style={{ "--t1": temaDeUnidad(enCurso).t1, "--t2": temaDeUnidad(enCurso).t2 }}>
          <span className="ap-continuar__icono" aria-hidden="true">
            <Emoji3D emoji={enCurso.icono} size={40} />
          </span>
          <span className="ap-continuar__txt">
            <small>
              {progCurso.pct > 0 ? "Continuar · 继续" : "Siguiente · 下一个"} · U{enCurso.numero}
            </small>
            <b>{enCurso.titulo.split(" - ")[0]}</b>
            <span className="ap-barra ap-barra--clara" aria-hidden="true">
              <i style={{ width: `${progCurso.pct}%` }} />
            </span>
          </span>
          <span className="ap-continuar__play" aria-hidden="true">
            <PlayIcon size={20} fill="currentColor" />
          </span>
        </button>
      )}

      {listas.map((L) => (
        <section key={L.lv} className="apu-grupo" data-nivel={L.lv} ref={(el) => (grupos.current[L.lv] = el)}>
          <h2 className="apu-grupo__cab">
            <span className="apu-grupo__sello" translate="no" aria-hidden="true">{L.sello}</span>
            <span className="apu-grupo__txt">
              <b translate="no">{L.lv}</b> · {L.es} <span lang="zh">{L.zh}</span>
            </span>
            <em>
              {busqueda ? L.mods.length : `${L.hechas}/${L.total}`}
            </em>
          </h2>
          <ul className="apu-lista">
            {L.mods.map((m) => (
              <FilaUnidad key={m.numero} m={m} prog={progresos.get(m.numero)} siguiente={!busqueda && enCurso?.numero === m.numero} onAbrir={() => abrir(m)} />
            ))}
          </ul>
        </section>
      ))}
      {!listas.length && (
        <p className="ap-vacio">
          No hay unidades con «{busqueda}» · <span lang="zh">没有找到相关单元</span>
        </p>
      )}
    </div>
  );
}
