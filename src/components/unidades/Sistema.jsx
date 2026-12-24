import * as React from "react";
import { Link, useNavigate } from "react-router";
import { SearchIcon, XIcon, CheckIcon, PlayIcon, RotateCcwIcon, ArrowRightIcon, ScrollTextIcon, PlusIcon, MinusIcon, GlobeIcon, LayoutGridIcon, OrbitIcon, LocateFixedIcon } from "lucide-react";
import { HojaInferior } from "../app/HojaInferior.jsx";
import { useAmplio } from "../camino/util.jsx";
import { puede3d } from "../tres/index.jsx";
import { PAISES } from "./paises.js";
import "../../styles/v36-unidades-planeta.css";
import { perezosaAdorno } from "../../lib/perezosa.js";
import { precargarEnlace } from "../../lib/fluidez.js";

// v36 · «El sistema de las unidades»: un sol y cuatro planetas, uno por nivel. Desde el sistema se elige planeta y en él cada
// unidad es un país con su símbolo. Se gira, se acerca y, al elegir uno, la cámara vuela hasta él; al terminarlo se vuelve de oro.
// La misma pantalla tiene una lista con todos los símbolos: es lo que se ve si el aparato no puede con el 3D.
const ObjetoSistema = perezosaAdorno(() => import("./ObjetoSistema.jsx"));
const CLAVE_ELEGIDA = "ai-espanol:unidad-elegida";
const CLAVE_VISTAS = "ai-espanol:medallas-vistas"; // progreso que ya se enseñó en cada unidad (solo este aparato)
const CLAVE_APROBADOS = "ai-espanol:unidades-aprobadas"; // examen de unidad superado (solo este aparato)
const CLAVE_MODO = "ai-espanol:unidades-vista"; // planeta o lista
export const partes = (m) => ({ titulo: m.titulo.split(" - ")[0], sub: m.titulo.split(" - ")[1] || "", zh: m.tituloChino.split(/ - |\s*——\s*/)[0] });
const contar = (c) => Object.values(c.ejercicios || {}).reduce((t, l) => t + l.length, 0);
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
let yaEntro = false; // la entrada solo se ve una vez por visita
let saliDe = 0; // unidad que se abrió desde aquí: al volver, el foco vuelve a su sitio

// Nota del examen de unidad entera ya guardada en el historial (ModuloExamen da la unidad por superada con 80 o más)
// El historial solo conserva los 50 últimos exámenes: lo aprobado se apunta aparte para no volver a pedirlo.
const examenesAprobados = () => {
  const h = leer(localStorage, "ai-espanol:exam-history"), antes = leer(localStorage, CLAVE_APROBADOS);
  const previos = Array.isArray(antes) ? antes : [];
  const todos = new Set([...previos, ...(Array.isArray(h) ? h : []).filter((e) => e?.nota >= 80 && e.config?.modulos?.length === 1 && !e.config.clase).map((e) => Number(e.config.modulos[0]))]);
  if (todos.size > previos.length) guardar(localStorage, CLAVE_APROBADOS, [...todos]);
  return todos;
};
// Numeración seguida desde la primera; lo que salta de número es la ampliación del nivel
const enGrupos = (todas) => {
  const i = todas.findIndex((m, j) => j > 0 && m.numero !== todas[j - 1].numero + 1);
  return i < 0 ? [todas] : [todas.slice(0, i), todas.slice(i)];
};

const consulta = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const useQuieto = () =>
  React.useSyncExternalStore(
    (f) => { const q = consulta(); q.addEventListener("change", f); return () => q.removeEventListener("change", f); },
    () => consulta().matches,
    () => true
  );
const Simbolo = ({ n, grande }) => <img className="pla-simbolo" src={`${import.meta.env.BASE_URL}theme/islas/${n}${grande ? "" : "-mini"}.webp`} alt="" width={grande ? 800 : 208} height={grande ? 800 : 208} loading={grande ? "eager" : "lazy"} decoding="async" draggable="false" />;

// Si el trozo del 3D no se descarga o la escena falla, queda la lista
class Red extends React.Component {
  state = { roto: false };
  static getDerivedStateFromError() { return { roto: true }; }
  componentDidCatch() { this.props.alFallar(); }
  render() { return this.state.roto ? null : this.props.children; }
}

const Aro = ({ f, hecho, children }) => (
  <span className={`pla-aro ${hecho ? "hecho" : ""}`} aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="17" />
      {f > 0 && <circle cx="20" cy="20" r="17" className="v" pathLength="100" strokeDasharray={`${f * 100} 100`} />}
    </svg>
    <span className="pla-aro__c">{children}</span>
  </span>
);

const Chapa = ({ n, pct }) => (
  <span className="pla-chapa" style={{ "--p": `${pct}%` }} translate="no">
    <span>{pct >= 100 ? <CheckIcon size={14} strokeWidth={4} aria-hidden="true" /> : n}</span>
  </span>
);

function Ficha({ m, prog, toca, aprobado, proxima, onAbrir }) {
  const { titulo, sub, zh } = partes(m);
  const estado = prog.completa ? "hecha" : prog.pct > 0 ? "curso" : "pendiente";
  const seguir = prog.siguiente || prog.clases[0];
  const listo = prog.completadas >= prog.total;
  const examen = `/modulos/modulo-${m.numero}?clase=${prog.total}&tab=examen&examen=unidad`;
  return (
    <article className={`pla-ficha is-${estado}`} aria-label={`Unidad ${m.numero}: ${titulo}`}>
      <Link className="pla-ficha__foto" key={m.numero} to={`/modulos/modulo-${m.numero}${seguir ? `?clase=${seguir.n}` : ""}`} tabIndex={-1} aria-hidden="true" title={`Abrir la unidad ${m.numero} · 打开单元`}>
        <Simbolo n={m.numero} grande />
        {estado === "hecha" && <CheckIcon className="pla-ficha__hecha" size={24} strokeWidth={3.6} />}
      </Link>
      <div className="pla-ficha__cab" key={`t${m.numero}`}>
        <p className="pla-ficha__dato">
          {toca ? (estado === "curso" ? "Sigue aquí · 从这里继续" : "Empieza aquí · 从这里开始") : `Unidad ${m.numero} · 第${m.numero}单元`}
        </p>
        <h2>{titulo}</h2>
        <p className="pla-ficha__zh">
          <span lang="zh">{zh}</span>
          {sub && <em>{sub}</em>}
        </p>
      </div>
      {estado !== "hecha" || (aprobado && !proxima) ? (
        <button type="button" className="pla-boton" onClick={() => onAbrir(m.numero, seguir?.n)}>
          {estado === "hecha" ? <RotateCcwIcon size={19} strokeWidth={2.6} aria-hidden="true" /> : <PlayIcon size={19} fill="currentColor" aria-hidden="true" />}
          {estado === "hecha" ? "Repasar · 复习" : `${estado === "curso" ? "Seguir" : "Empezar"} la clase ${seguir.n} · ${estado === "curso" ? "继续" : "开始"}`}
        </button>
      ) : (
        <div className="pla-acciones">
          {aprobado ? (
            <button type="button" className="pla-boton" onClick={() => onAbrir(proxima.numero, proxima.clase)} aria-label={`Unidad siguiente: ${proxima.numero}, ${partes(proxima).titulo} · 下一单元`}>
              Unidad {proxima.numero} · 下一单元
              <ArrowRightIcon size={20} strokeWidth={2.8} aria-hidden="true" />
            </button>
          ) : (
            <Link className="pla-boton" to={examen}>
              <ScrollTextIcon size={20} strokeWidth={2.4} aria-hidden="true" />
              Hacer el examen · 考试
            </Link>
          )}
          <button type="button" className="pla-boton es-segundo" onClick={() => onAbrir(m.numero, seguir?.n)}>
            Repasar <span lang="zh">复习</span>
          </button>
        </div>
      )}
      <ul className="pla-clases" aria-label="Clases de la unidad · 单元课程">
        {prog.clases.map((c) => (
          <li key={c.n}>
            <Link to={`/modulos/modulo-${m.numero}?clase=${c.n}`} aria-label={`Clase ${c.n}: ${c.titulo || titulo}. ${Math.round(c.fraccion * 100)}%`}>
              <Aro f={c.completada ? 1 : c.fraccion} hecho={c.completada}>
                {c.completada ? <CheckIcon size={18} strokeWidth={3.4} /> : c.n}
              </Aro>
              <span className="pla-clases__corto">
                Clase {c.n} <small lang="zh">第{c.n}课</small>
              </span>
              <span className="pla-clases__largo">
                <b>{c.titulo || titulo}</b>
                <small>
                  <span lang="zh">{c.tituloChino || zh}</span>
                </small>
              </span>
              <span className="pla-clases__min" title={`${c.vocabulario.length} palabras, ${c.dialogos.length} ${c.dialogos.length === 1 ? "diálogo" : "diálogos"}, ${contar(c)} ejercicios`}>
                {c.minutos || 50} min
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link to={examen} aria-label={`Examen de la unidad · 单元考试. ${aprobado ? "Aprobado" : listo ? "Listo para hacerlo" : "Mejor después de las clases"}`}>
            <Aro f={aprobado ? 1 : 0} hecho={aprobado}>
              {aprobado ? <CheckIcon size={18} strokeWidth={3.4} /> : <i translate="no">考</i>}
            </Aro>
            <span className="pla-clases__corto">
              Examen <small lang="zh">考试</small>
            </span>
            <span className="pla-clases__largo">
              <b>Examen de la unidad</b>
              <small>
                {aprobado ? "Aprobado" : listo ? "Listo para hacerlo" : "Tras las clases"} · <span lang="zh">单元考试</span>
              </small>
            </span>
          </Link>
        </li>
      </ul>
    </article>
  );
}

function Buscador({ resumen, norm, onElegir, texto, onTexto, campo, className = "" }) {
  const q = norm(texto.trim());
  const hallados = q ? resumen.flatMap((L) => L.todas.filter((m) => norm(m.titulo + m.tituloChino).includes(q) || String(m.numero) === q).map((m) => ({ m, lv: L.lv }))) : [];
  hallados.sort((a, b) => (String(b.m.numero) === q) - (String(a.m.numero) === q));
  const caja = React.useRef(null);
  const teclas = (e) => {
    const filas = [campo.current, ...caja.current.querySelectorAll(".pla-hallado")];
    const i = filas.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      filas[Math.max(0, Math.min(filas.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
    } else if (e.key === "Enter" && i === 0 && hallados[0]) onElegir(hallados[0].m.numero);
    else if (e.key === "Escape" && texto) {
      e.stopPropagation();
      onTexto("");
      campo.current?.focus();
    }
  };
  return (
    <div className={`pla-buscador ${className}`} ref={caja} onKeyDown={teclas}>
      <label className="pla-campo">
        <SearchIcon size={20} aria-hidden="true" />
        <input ref={campo} type="text" enterKeyHint="search" value={texto} onChange={(e) => onTexto(e.target.value)} placeholder="Buscar · 搜索" aria-label="Buscar unidad · 搜索单元" />
        {texto ? (
          <button type="button" onClick={() => (onTexto(""), campo.current?.focus())} aria-label="Borrar · 清除">
            <XIcon size={18} />
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </label>
      {q && (
        <div className="pla-hallados">
          {hallados.map(({ m, lv }) => (
            <button key={m.numero} type="button" className="pla-hallado" onClick={() => onElegir(m.numero)}>
              <Simbolo n={m.numero} />
              <span>
                <b>{partes(m).titulo}</b>
                <small lang="zh">{partes(m).zh}</small>
              </span>
              <em translate="no">
                {lv} · {m.numero}
              </em>
            </button>
          ))}
          {!hallados.length && (
            <p className="pla-vacio" role="status">
              Ninguna unidad se llama «{texto}». Prueba con otra palabra o con el número de la unidad.
              <br />
              <span lang="zh">没有找到相关单元，请换个词或输入单元编号。</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function Sistema({ resumen, progresos, completadas, total, nivel, onNivel, norm }) {
  const navigate = useNavigate();
  const amplio = useAmplio(768);
  const ancho = useAmplio(1024);
  const quieto = useQuieto();
  const raiz = React.useRef(null), campo = React.useRef(null), globo = React.useRef(null), lista = React.useRef(null), lupa = React.useRef(null), ficha = React.useRef(null);
  const [texto, setTexto] = React.useState("");
  const [buscando, setBuscando] = React.useState(false);
  const pctDe = (n) => (progresos.get(n).completa ? 100 : progresos.get(n).pct);
  const nivelDe = (n) => resumen.find((L) => L.todas.some((m) => m.numero === n));

  // ¿Hay progreso nuevo desde la última vez que se miró el planeta? La cámara va allí y, si se terminó la unidad, se celebra.
  const [nuevo] = React.useState(() => {
    const vistas = leer(localStorage, CLAVE_VISTAS);
    if (!vistas) return null;
    const guardada = Number(leer(sessionStorage, CLAVE_ELEGIDA));
    const nuevas = resumen.flatMap((L) => L.todas).map((m) => ({ numero: m.numero, desde: vistas[m.numero] || 0, pct: pctDe(m.numero) })).filter((x) => x.pct > x.desde);
    nuevas.sort((a, b) => (b.pct >= 100) - (a.pct >= 100) || (b.numero === guardada) - (a.numero === guardada) || b.pct - a.pct);
    return nuevas[0] || null;
  });
  React.useEffect(() => {
    const v = {};
    for (const [n] of progresos) if (pctDe(n) > 0) v[n] = pctDe(n);
    guardar(localStorage, CLAVE_VISTAS, v);
  }, [progresos]); // eslint-disable-line react-hooks/exhaustive-deps

  const [elegidas, setElegidas] = React.useState(() => {
    const n = nuevo?.numero || Number(leer(sessionStorage, CLAVE_ELEGIDA)) || 0;
    const L = n && nivelDe(n);
    return L ? { [L.lv]: n } : {};
  });
  React.useLayoutEffect(() => {
    if (nuevo) onNivel(nivelDe(nuevo.numero).lv);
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

  // ---- Planeta o lista ----
  const [estado3d, setEstado3d] = React.useState(() => (puede3d() ? "espera" : "fallo")); // espera → listo | fallo
  const [modo, setModo] = React.useState(() => (leer(sessionStorage, CLAVE_MODO) === "lista" ? "lista" : "planeta"));
  const enLista = modo === "lista" || estado3d === "fallo";
  const [gastado, setGastado] = React.useState(false); // la llegada y la celebración, una sola vez
  const cambiarModo = (x) => {
    setModo(x);
    guardar(sessionStorage, CLAVE_MODO, x);
    window.scrollTo({ top: 0 });
    if (x !== "lista") return;
    setGastado(true);
    setEstado3d((e) => (e === "listo" ? "espera" : e)); // al volver, la escena se monta de nuevo
  };
  const alFallar = React.useCallback(() => setEstado3d("fallo"), []);
  const alListo = React.useCallback(() => setEstado3d("listo"), []);

  // ---- Lo que sabe la escena. «vuelo» cambia cuando hay que ir a algún sitio; «zoom», al pulsar + o − ----
  const [entrada] = React.useState(() => !yaEntro);
  React.useEffect(() => void (yaEntro = true), []);
  const [vuelo, setVuelo] = React.useState({ n: 0, normal: false });
  // Quien aún no ha empezado ve primero el sistema entero y elige; quien ya estudia aterriza donde lo dejó
  const [sistema, setSistema] = React.useState(() => !nuevo && !leer(sessionStorage, CLAVE_ELEGIDA) && ![...progresos.values()].some((p) => p.pct > 0));
  const [zoom, setZoom] = React.useState(0);
  const [margen, setMargen] = React.useState(0);
  const unidades = React.useMemo(() => Object.fromEntries(resumen.map((L) => [L.lv, L.todas.map((u) => u.numero)])), [resumen]);
  const estados = React.useMemo(() => Object.fromEntries([...progresos].map(([n, p]) => [n, p.completa ? 2 : p.pct > 0 ? 1 : 0])), [progresos]);
  const celebra = nuevo?.pct >= 100 ? nuevo.numero : 0;
  const [logro, setLogro] = React.useState(Boolean(celebra));
  React.useEffect(() => {
    if (!logro || (estado3d === "espera" && !enLista)) return undefined;
    const t = setTimeout(() => setLogro(false), 7000);
    return () => clearTimeout(t);
  }, [logro, estado3d, enLista]);
  React.useLayoutEffect(() => {
    // en la app instalada la ficha va debajo del planeta también en pantallas anchas
    if (!ancho || !ficha.current || document.documentElement.classList.contains("app-nativa")) return setMargen(0);
    const medir = () => setMargen(Math.round(raiz.current.getBoundingClientRect().right - ficha.current.getBoundingClientRect().left));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(raiz.current);
    return () => ro.disconnect();
  }, [ancho, enLista]);
  const valores = { unidad: m.numero, nivel, sistema, vuelo: vuelo.n, normal: vuelo.normal, zoom, estados, unidades, quieto, entrada: entrada && !gastado, celebra: gastado ? 0 : celebra, margen };

  const ir = (normal) => (setSistema(false), setVuelo((v) => ({ n: v.n + 1, normal })));
  const elegir = (numero) => {
    const L = nivelDe(numero);
    setElegidas((e) => ({ ...e, [L.lv]: numero }));
    guardar(sessionStorage, CLAVE_ELEGIDA, numero);
    if (L.lv !== nivel) onNivel(L.lv);
    ir(false);
  };
  const abrir = (numero, clase) => {
    guardar(sessionStorage, CLAVE_ELEGIDA, numero);
    navigate(`/modulos/modulo-${numero}${clase ? `?clase=${clase}` : ""}`);
  };
  // Al acercarse a la ficha se adelanta la unidad: cuando se pulsa «Empezar», ya está descargada
  const adelantar = () => precargarEnlace(`/modulos/modulo-${m.numero}`);
  const irANivel = (lv) => (lv !== nivel && onNivel(lv), ir(true));
  // Alejándose del todo se sale al sistema; acercándose se vuelve al planeta
  const alPasar = (d) => setSistema(d.sistema);

  // ---- Al volver de una unidad, el foco vuelve a su sitio ----
  const viendo = React.useRef(0);
  viendo.current = m.numero;
  const dondeEsta = (n) => (enLista ? lista : globo).current?.querySelector(`[data-pais="${n}"]`);
  React.useEffect(() => {
    const n = saliDe;
    saliDe = 0;
    // en el planeta el botón no se deja enfocar hasta que la escena lo coloca: se intenta unas cuantas veces
    let veces = 0;
    const t = n && setInterval(() => {
      const el = document.activeElement;
      if ((el && el !== document.body) || ++veces > 60) return clearInterval(t);
      dondeEsta(n)?.focus({ preventScroll: !enLista });
    }, 120);
    return () => {
      clearInterval(t);
      if (window.location.hash.startsWith("#/modulos/modulo-")) saliDe = Number(window.location.hash.match(/modulo-(\d+)/)[1]) || viendo.current;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Teclado ----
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
  // ← → siguen el orden de las unidades; ↑ ↓ van a la más cercana de esa dirección (en el mapa o en la lista)
  const alTeclear = (e) => {
    const n = Number(document.activeElement?.dataset?.pais);
    if (!n) return;
    if (e.key === "Enter") {
      e.preventDefault();
      return abrir(n);
    }
    const nums = activo.todas.map((u) => u.numero), i = nums.indexOf(n);
    const vecina = (d) => {
      const sitio = (u) => {
        if (!enLista) return [((PAISES[u][0] - PAISES[n][0] + 540) % 360) - 180, PAISES[n][1] - PAISES[u][1]];
        const a = dondeEsta(n).getBoundingClientRect(), b = dondeEsta(u).getBoundingClientRect();
        return [b.left - a.left, b.top - a.top];
      };
      return nums.map((u) => ({ u, s: sitio(u) })).filter(({ s }) => s[1] * d > 1.5).sort((a, b) => Math.abs(a.s[1]) + 1.8 * Math.abs(a.s[0]) - Math.abs(b.s[1]) - 1.8 * Math.abs(b.s[0]))[0]?.u;
    };
    const otra = { ArrowRight: () => nums[i + 1], ArrowLeft: () => nums[i - 1], ArrowDown: () => vecina(1), ArrowUp: () => vecina(-1), Home: () => nums[0], End: () => nums.at(-1) }[e.key];
    if (!otra) return;
    e.preventDefault();
    const u = otra();
    if (!u) return;
    elegir(u);
    const el = dondeEsta(u);
    el.style.visibility = "visible"; // la que llega por detrás del horizonte aún no se ve, y sin esto no toma el foco
    el.focus({ preventScroll: true });
    if (enLista) el.scrollIntoView({ block: "nearest" });
  };
  const cerrar = React.useCallback(() => (setBuscando(false), setTexto("")), []);
  const desdeBusqueda = (n) => {
    cerrar();
    if (!amplio && modo === "lista") cambiarModo("planeta");
    elegir(n);
    campo.current?.blur();
    window.scrollTo({ top: 0 });
  };
  const buscador = <Buscador resumen={resumen} norm={norm} onElegir={desdeBusqueda} texto={texto} onTexto={setTexto} campo={campo} />;
  const dice = (u) => {
    const p = progresos.get(u.numero), { titulo, zh } = partes(u);
    return `Unidad ${u.numero}: ${titulo} · ${zh}. ${p.completa ? "hecha · 已完成" : p.pct > 0 ? `en curso, ${p.completadas} de ${p.total} clases · 学习中` : "pendiente · 未开始"}`;
  };

  return (
    <div className={`pla ${enLista ? "es-lista" : sistema ? "es-planeta es-sistema" : "es-planeta"} ${estado3d === "fallo" ? "sin-3d" : ""}`} data-nivel={nivel} ref={raiz}>
      {!enLista && (
        <section data-no-section-swipe className={`pla-globo es-${estado3d}`} ref={globo} aria-label={sistema ? "Elige un planeta · 选择星球" : `Planeta ${activo.lv}: ${activo.mundo} · ${activo.mundoZh}`} onKeyDown={alTeclear}>
          <span className="pla-espera" aria-hidden="true" style={{ "--m": `${margen}px` }} />
          <Red alFallar={alFallar}>
            <React.Suspense fallback={null}>
              <ObjetoSistema valores={valores} raiz={globo} alPasar={alPasar} alListo={alListo} alFallar={alFallar} />
            </React.Suspense>
          </Red>
          <div className="pla-pines">
            {activo.todas.map((u) => (
              <button
                key={u.numero}
                type="button"
                data-pais={u.numero}
                className={`pla-pin is-${["pendiente", "curso", "hecha"][estados[u.numero]]} ${u.numero === m.numero ? "is-elegida" : ""} ${u.numero === toca ? "is-toca" : ""}`}
                tabIndex={u.numero === m.numero ? 0 : -1}
                aria-current={u.numero === m.numero ? "true" : undefined}
                aria-label={dice(u)}
                onClick={() => elegir(u.numero)}
                onDoubleClick={() => abrir(u.numero)}
              >
                <span className="pla-pin__pie">
                  <Chapa n={u.numero} pct={pctDe(u.numero)} />
                  <b>{partes(u).titulo}</b>
                </span>
              </button>
            ))}
            {resumen.map((L) => (
              <button key={L.lv} type="button" data-planeta={L.lv} data-nivel={L.lv} className="pla-astro" tabIndex={sistema ? 0 : -1} aria-hidden={!sistema} onClick={() => irANivel(L.lv)} aria-label={`Planeta ${L.lv}: ${L.mundo} · ${L.mundoZh}. ${L.hechas} de ${L.total} unidades`}>
                <span>
                  <b translate="no">{L.lv}</b>
                  <span>
                    {L.mundo} <i lang="zh">{L.mundoZh}</i>
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="pla-mandos" role="group" aria-label="Mover el planeta · 移动星球">
            <button type="button" className="es-sistema" onClick={() => (sistema ? ir(true) : setSistema(true))} aria-label={sistema ? "Volver al planeta · 返回星球" : "Ver los cuatro planetas · 查看四个星球"} title={sistema ? "Volver al planeta · 返回星球" : "Ver los cuatro planetas · 查看四个星球"}>
              {sistema ? <GlobeIcon size={22} strokeWidth={2.3} /> : <OrbitIcon size={22} strokeWidth={2.3} />}
            </button>
            <button type="button" onClick={() => (sistema ? ir(true) : setZoom((z) => z + 1))} aria-label="Acercar · 放大">
              <PlusIcon size={21} strokeWidth={2.6} />
            </button>
            <button type="button" disabled={sistema} onClick={() => setZoom((z) => z - 1)} aria-label="Alejar · 缩小">
              <MinusIcon size={21} strokeWidth={2.6} />
            </button>
            <button type="button" onClick={() => elegir(toca || m.numero)} aria-label="Ir a la unidad que te toca · 回到当前单元" title="Ir a la unidad que te toca · 回到当前单元">
              <LocateFixedIcon size={21} strokeWidth={2.4} />
            </button>
          </div>
        </section>
      )}

      <header className="pla-cab">
        <h1>
          Unidades <span lang="zh">单元</span>
        </h1>
        <nav className="pla-niveles" aria-label="Nivel · 级别">
          {resumen.map((L) => (
            <button key={L.lv} type="button" data-nivel={L.lv} aria-pressed={L.lv === nivel && (enLista || !sistema)} onClick={() => irANivel(L.lv)} aria-label={`${L.lv}, ${L.mundo} · ${L.mundoZh}: ${L.hechas} de ${L.total} unidades`}>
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
        {estado3d !== "fallo" && (
          <button type="button" className="pla-modo" onClick={() => cambiarModo(enLista ? "planeta" : "lista")} aria-label={enLista ? "Ver los planetas · 星球" : "Ver la lista · 列表"}>
            {enLista ? <GlobeIcon size={21} strokeWidth={2.3} aria-hidden="true" /> : <LayoutGridIcon size={21} strokeWidth={2.3} aria-hidden="true" />}
            <span>
              {enLista ? "Planetas" : "Lista"} <span lang="zh">{enLista ? "星球" : "列表"}</span>
            </span>
          </button>
        )}
        {amplio ? (
          buscador
        ) : (
          <button type="button" className="pla-lupa" ref={lupa} onClick={() => setBuscando(true)} aria-label="Buscar unidad · 搜索单元">
            <SearchIcon size={22} strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
      </header>

      <p className={`pla-titular ${logro ? "es-logro" : ""}`} role="status" key={logro ? "logro" : sistema && !enLista ? "sistema" : nivel}>
        {logro ? (
          <>
            Unidad {celebra} terminada <span lang="zh">单元已完成</span>
          </>
        ) : sistema && !enLista ? (
          <>
            Elige tu planeta <span lang="zh">选择你的星球</span>
            <small>
              {completadas} de {total} unidades hechas · 已完成
            </small>
          </>
        ) : (
          <>
            {activo.mundo} <span lang="zh">{activo.mundoZh}</span>
            <small title={`En total: ${completadas} de ${total} unidades hechas`}>
              {activo.hechas} de {activo.total} hechas · 已完成
            </small>
          </>
        )}
      </p>

      {enLista && (
        <section className="pla-lista" ref={lista} onKeyDown={alTeclear} aria-label={`${activo.lv} ${activo.es} · ${activo.zh}`} key={`lista-${nivel}`}>
          {enGrupos(activo.todas).map((grupo, g) => (
            <div key={g} role="group" aria-label={g ? "Ampliación · 拓展" : `Curso ${activo.lv}`}>
              {g > 0 && (
                <h2>
                  Ampliación <span lang="zh">拓展</span>
                </h2>
              )}
              <div className="pla-rejilla">
                {grupo.map((u) => (
                  <button
                    key={u.numero}
                    type="button"
                    data-pais={u.numero}
                    className={`pla-tarjeta is-${["pendiente", "curso", "hecha"][estados[u.numero]]} ${toca === u.numero ? "is-toca" : ""}`}
                    tabIndex={u.numero === m.numero ? 0 : -1}
                    aria-current={u.numero === m.numero ? "true" : undefined}
                    aria-label={dice(u) + (toca === u.numero ? ". Sigue aquí · 从这里继续" : "")}
                    onClick={() => {
                      elegir(u.numero);
                      if (!amplio && estado3d !== "fallo") cambiarModo("planeta");
                      else if (!ancho) window.scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" });
                    }}
                    onDoubleClick={() => abrir(u.numero)}
                  >
                    <Simbolo n={u.numero} />
                    <Chapa n={u.numero} pct={pctDe(u.numero)} />
                    <b lang="es">{partes(u).titulo}</b>
                    <span lang="zh">{partes(u).zh}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="pla-lado" ref={ficha} onPointerEnter={adelantar} onPointerDown={adelantar} onFocus={adelantar}>
        <Ficha m={m} prog={progresos.get(m.numero)} toca={toca === m.numero} aprobado={aprobados.has(m.numero)} proxima={proxima} onAbrir={abrir} />
      </div>

      {!amplio && (
        <HojaInferior abierta={buscando} onCerrar={() => (cerrar(), setTimeout(() => lupa.current?.focus({ preventScroll: true }), 60))} titulo="Buscar unidad" subtitulo="搜索单元" className="pla-hoja-busca">
          {buscador}
        </HojaInferior>
      )}
    </div>
  );
}
