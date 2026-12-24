// v34 · Unidades: «cada unidad es un mundo de papel». Arriba, el mundo de la unidad elegida, abierto y con luz; debajo, el
// sendero con todas las del nivel, a oscuras las que faltan y encendidas las hechas. Teléfono, tableta y ordenador.
import * as React from "react";
import { useNavigate } from "react-router";
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "lucide-react";
import { HojaInferior } from "../app/HojaInferior.jsx";
import { useAmplio } from "../camino/util.jsx";
import { Buscador } from "./Buscador.jsx";
import { Lago } from "./Lago.jsx";
import { Puerta, quieto } from "./Puerta.jsx";
import { FichaUnidad } from "./FichaUnidad.jsx";
import { Sendero } from "./Sendero.jsx";
import { partes } from "./partes.js";
import "../../styles/v34-unidades-presentacion.css";

const CLAVE_ELEGIDA = "ai-espanol:unidad-elegida";
const CLAVE_VISTAS = "ai-espanol:medallas-vistas"; // progreso que ya se enseñó en cada unidad (solo este aparato)
const CLAVE_APROBADOS = "ai-espanol:unidades-aprobadas"; // examen de unidad superado (solo este aparato)
const leer = (almacen, clave) => {
  try {
    return JSON.parse(almacen.getItem(clave));
  } catch {
    return null;
  }
};
const guardar = (almacen, clave, v) => {
  try {
    almacen.setItem(clave, JSON.stringify(v));
  } catch {}
};
let saliDe = 0; // unidad que se abrió desde aquí: al volver, el foco vuelve a ella

// Nota del examen de unidad entera ya guardada en el historial (ModuloExamen da la unidad por superada con 80 o más)
// El historial solo conserva los 50 últimos exámenes: lo aprobado se apunta aparte para no volver a pedirlo.
const examenesAprobados = () => {
  const h = leer(localStorage, "ai-espanol:exam-history"), antes = leer(localStorage, CLAVE_APROBADOS);
  const previos = Array.isArray(antes) ? antes : [];
  const todos = new Set([...previos, ...(Array.isArray(h) ? h : []).filter((e) => e?.nota >= 80 && e.config?.modulos?.length === 1 && !e.config.clase).map((e) => Number(e.config.modulos[0]))]);
  if (todos.size > previos.length) guardar(localStorage, CLAVE_APROBADOS, [...todos]);
  return todos;
};
// Lo hecho enciende la unidad: con la primera lección ya hay luz, y sube hasta llenarla
const luz = (pct) => (pct >= 100 ? 1 : pct > 0 ? 0.3 + 0.6 * (pct / 100) : 0);

export function ListaUnidades({ resumen, progresos, completadas, total, nivel, onNivel, norm }) {
  const navigate = useNavigate();
  const amplio = useAmplio(768);
  const raiz = React.useRef(null);
  const campo = React.useRef(null);
  const lista = React.useRef(null);
  const lupa = React.useRef(null);
  const [texto, setTexto] = React.useState("");
  const [buscando, setBuscando] = React.useState(false);
  const pctReal = (n) => (progresos.get(n).completa ? 100 : progresos.get(n).pct);
  const nivelDe = (n) => resumen.find((L) => L.todas.some((m) => m.numero === n));

  // ¿Hay progreso nuevo desde la última vez que se miró? Es el único motivo para el momento de encender la unidad.
  const [momento, setMomento] = React.useState(() => {
    const vistas = leer(localStorage, CLAVE_VISTAS);
    if (!vistas) return null;
    const guardada = Number(sessionStorage.getItem(CLAVE_ELEGIDA));
    const nuevas = resumen.flatMap((L) => L.todas).map((m) => ({ numero: m.numero, desde: vistas[m.numero] || 0, pct: pctReal(m.numero) })).filter((x) => x.pct > x.desde);
    nuevas.sort((a, b) => (b.pct >= 100) - (a.pct >= 100) || (b.numero === guardada) - (a.numero === guardada) || b.pct - a.pct);
    return nuevas[0] ? { ...nuevas[0], fase: "espera" } : null;
  });
  React.useEffect(() => {
    const v = {};
    for (const [n] of progresos) if (pctReal(n) > 0) v[n] = momento?.numero === n && momento.fase === "espera" ? momento.desde : pctReal(n);
    guardar(localStorage, CLAVE_VISTAS, v);
  }, [progresos, momento?.fase]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (!momento || momento.fase === "fin") return undefined;
    const t = setTimeout(() => setMomento((x) => x && { ...x, fase: x.fase === "espera" ? "luce" : "fin" }), momento.fase === "espera" ? 900 : 2600);
    return () => clearTimeout(t);
  }, [momento?.fase]); // eslint-disable-line react-hooks/exhaustive-deps
  const pctVisto = (n) => (momento?.numero === n && momento.fase === "espera" ? momento.desde : pctReal(n));

  const [elegidas, setElegidas] = React.useState(() => {
    const n = momento?.numero || Number(leer(sessionStorage, CLAVE_ELEGIDA)) || 0;
    const L = n && nivelDe(n);
    return L ? { [L.lv]: n } : {};
  });
  // Al entrar en una unidad y al volver se cruza la puerta: la transición de pantallas lo sabe por html[data-un34]
  React.useLayoutEffect(() => {
    const html = document.documentElement;
    const cruza = () => {
      if (!/^(abre|cierra)$/.test(html.dataset.mk34)) return;
      html.dataset.un34 = "";
      setTimeout(() => delete html.dataset.un34, 1100);
    };
    cruza();
    return cruza;
  }, []);
  React.useLayoutEffect(() => {
    if (momento) onNivel(nivelDe(momento.numero).lv);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const activo = resumen.find((L) => L.lv === nivel);
  const toca = activo.siguiente?.numero;
  const indice = Math.max(0, activo.todas.findIndex((m) => m.numero === (elegidas[nivel] || toca)));
  const m = activo.todas[indice];
  const aprobados = React.useMemo(examenesAprobados, [progresos]); // eslint-disable-line react-hooks/exhaustive-deps
  // la que toca después de esta: la siguiente sin terminar del nivel, si no la primera pendiente del nivel y, si no, la del nivel que sigue
  const proxima = React.useMemo(() => {
    const pendiente = (u) => u.numero !== m.numero && !progresos.get(u.numero).completa;
    const u = activo.todas.slice(indice + 1).find(pendiente) || activo.todas.find(pendiente) || resumen.slice(resumen.indexOf(activo) + 1).find((L) => L.siguiente)?.siguiente;
    return u ? { ...u, clase: progresos.get(u.numero).siguiente?.n } : null;
  }, [activo, indice, m, progresos, resumen]);

  const elegir = (numero) => {
    const L = nivelDe(numero);
    setElegidas((e) => ({ ...e, [L.lv]: numero }));
    guardar(sessionStorage, CLAVE_ELEGIDA, numero);
    setMomento((x) => (x && x.numero !== numero ? null : x));
    if (L.lv !== nivel) onNivel(L.lv);
  };
  const cambiarNivel = (lv) => {
    if (lv === nivel) return;
    setMomento((x) => (x && nivelDe(x.numero).lv !== lv ? null : x));
    onNivel(lv);
  };
  const abrir = (numero, clase) => {
    guardar(sessionStorage, CLAVE_ELEGIDA, numero);
    navigate(`/modulos/modulo-${numero}${clase ? `?clase=${clase}` : ""}`);
  };

  // ---- Al volver de una unidad, el foco vuelve a ella ----
  const viendo = React.useRef(0);
  viendo.current = m.numero;
  React.useEffect(() => {
    const n = saliDe;
    saliDe = 0;
    const t = n && setTimeout(() => {
      const el = document.activeElement;
      if (!el || el === document.body || !raiz.current?.contains(el)) raiz.current?.querySelector(`.un34p-unidad[data-numero="${n}"]`)?.focus({ preventScroll: true });
    }, 60);
    return () => {
      clearTimeout(t);
      if (window.location.hash.startsWith("#/modulos/modulo-")) saliDe = Number(window.location.hash.match(/modulo-(\d+)/)[1]) || viendo.current;
    };
  }, []);

  React.useEffect(() => {
    const tecla = (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) return;
      e.preventDefault();
      setBuscando(true);
      campo.current?.focus();
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, []);
  React.useEffect(() => {
    if (!buscando || amplio) return undefined;
    const t = setTimeout(() => campo.current?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, [buscando, amplio]);
  const cerrar = React.useCallback(() => (setBuscando(false), setTexto("")), []);
  const desdeBusqueda = (n) => {
    cerrar();
    elegir(n);
    campo.current?.blur();
    window.scrollTo({ top: 0 });
  };
  const luzDe = (n) => luz(pctVisto(n));
  const buscador = <Buscador resumen={resumen} luzDe={luzDe} norm={norm} onElegir={desdeBusqueda} texto={texto} onTexto={setTexto} campo={campo} />;
  const luciendo = momento?.fase === "luce" && momento.numero === m.numero;
  const [previa, sigue] = [activo.todas[indice - 1], activo.todas[indice + 1]];

  return (
    <div className={`un34p ${activo.hechas >= activo.total ? "is-completo" : ""}`} data-nivel={nivel} ref={raiz}>
      <Lago nivel={nivel} avance={indice / Math.max(1, activo.todas.length - 1)} />
      <header className="un34p-cab">
        <h1>
          Unidades <span lang="zh">单元</span>
        </h1>
        <p className="un34p-cuenta" title={`En total: ${completadas} de ${total} unidades hechas`}>
          <b translate="no">
            {completadas}/{total}
          </b>{" "}
          <span>hechas · 已完成</span>
        </p>
        <nav className="un34p-niveles" aria-label="Nivel · 级别">
          {resumen.map((L) => (
            <button key={L.lv} type="button" data-nivel={L.lv} aria-pressed={L.lv === nivel} onClick={() => cambiarNivel(L.lv)} aria-label={`${L.lv}, ${L.es} · ${L.zh}: ${L.hechas} de ${L.total} unidades`}>
              <img src={`${import.meta.env.BASE_URL}theme/botica/mundos/${L.lv}-mini.webp`} alt="" width="44" height="44" draggable="false" />
              <b translate="no">{L.lv}</b>
              <span translate="no">
                {L.hechas}/{L.total}
              </span>
              <i aria-hidden="true">
                <i style={{ transform: `scaleX(${L.hechas / L.total})` }} />
              </i>
            </button>
          ))}
        </nav>
        {amplio ? (
          buscador
        ) : (
          <button type="button" className="un34p-lupa" ref={lupa} onClick={() => setBuscando(true)} aria-label="Buscar unidad · 搜索单元">
            <SearchIcon size={23} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
      </header>

      <section className={`un34p-escena es-lista ${luciendo ? "luce" : ""}`} aria-label={`${activo.mundo} · ${activo.mundoZh}`}>
        <Puerta unidad={m.numero} />
        <span className="un34p-hueco" data-hueco="" />
        <FichaUnidad m={m} prog={progresos.get(m.numero)} toca={toca === m.numero} aprobado={aprobados.has(m.numero)} proxima={proxima} onAbrir={abrir} />
        <p className="un34p-logro" role="status">
          {luciendo && (momento.pct >= 100 ? <b>Unidad completada <span lang="zh">单元完成</span></b> : <b>{momento.pct} % <span lang="zh">继续加油</span></b>)}
        </p>
        <div className="un34p-flechas">
          <button type="button" disabled={!previa} onClick={() => previa && elegir(previa.numero)} aria-label={`Unidad anterior · 上一单元${previa ? `: ${partes(previa).titulo}` : ""}`}>
            <ChevronLeftIcon size={26} strokeWidth={2.8} aria-hidden="true" />
          </button>
          <button type="button" disabled={!sigue} onClick={() => sigue && elegir(sigue.numero)} aria-label={`Unidad siguiente · 下一单元${sigue ? `: ${partes(sigue).titulo}` : ""}`}>
            <ChevronRightIcon size={26} strokeWidth={2.8} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="un34p-coleccion" aria-labelledby="un34p-coleccion">
        <h2 id="un34p-coleccion" className="un34p-oculto">
          {activo.lv} {activo.es} {activo.zh}: {activo.hechas} de {activo.total} hechas
        </h2>
        <Sendero L={activo} progresos={progresos} luzDe={luzDe} pctDe={pctVisto} elegida={m.numero} toca={toca} late={luciendo ? m.numero : 0} refLista={lista} onElegir={elegir} onAbrir={abrir} />
      </section>

      {!amplio && (
        <HojaInferior abierta={buscando} onCerrar={() => (cerrar(), setTimeout(() => lupa.current?.focus({ preventScroll: true }), 60))} titulo="Buscar unidad" subtitulo="搜索单元" className="un34p-hoja-busca">
          {buscador}
        </HojaInferior>
      )}
    </div>
  );
}
