import * as React from "react";
import { Link, useNavigate } from "react-router";
import { SearchIcon, XIcon, CheckIcon, PlayIcon, RotateCcwIcon, ArrowRightIcon, ScrollTextIcon } from "lucide-react";
import { HojaInferior } from "../app/HojaInferior.jsx";
import { useAmplio } from "../camino/util.jsx";
import { Moneda } from "./Moneda.jsx";
import { GRANDE, NICHO, acunadas, pedirMoneda } from "./moneda.js";
import { Escenario, quieto } from "./Escenario.jsx";
import "../../styles/v34-unidades-gabinete.css";

// v34 · «El gabinete de medallas»: cada unidad es una medalla. Nace en piedra, el oro se vierte con las clases hechas y,
// al completar la unidad, se acuña y vuela a su hueco. Una sola pantalla para teléfono, tableta y ordenador.
const CLAVE_ELEGIDA = "ai-espanol:unidad-elegida";
const CLAVE_VISTAS = "ai-espanol:medallas-vistas"; // progreso que ya se enseñó en cada medalla (solo este aparato)
const CLAVE_APROBADOS = "ai-espanol:unidades-aprobadas"; // examen de unidad superado (solo este aparato)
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
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let yaEntro = false; // la entrada solo se ve una vez por visita
let saliDe = 0; // unidad que se abrió desde aquí: al volver, el foco vuelve a su medalla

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

const Aro = ({ f, hecho, children }) => (
  <span className={`un34-aro ${hecho ? "hecho" : ""}`} aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="17" />
      {f > 0 && <circle cx="20" cy="20" r="17" className="v" pathLength="100" strokeDasharray={`${f * 100} 100`} />}
    </svg>
    <span className="un34-aro__c">{children}</span>
  </span>
);

function Ficha({ m, prog, toca, aprobado, proxima, onAbrir }) {
  const { titulo, sub, zh } = partes(m);
  const estado = prog.completa ? "hecha" : prog.pct > 0 ? "curso" : "pendiente";
  const seguir = prog.siguiente || prog.clases[0];
  const listo = prog.completadas >= prog.total;
  const examen = `/modulos/modulo-${m.numero}?clase=${prog.total}&tab=examen&examen=unidad`;
  return (
    <article className={`un34-ficha is-${estado}`} aria-label={`Unidad ${m.numero}: ${titulo}`}>
      <div className="un34-ficha__cab" key={m.numero}>
        <p className="un34-ficha__dato">
          {toca ? (estado === "curso" ? "Sigue aquí · 从这里继续" : "Empieza aquí · 从这里开始") : `Unidad ${m.numero} · 第${m.numero}单元`}
        </p>
        <h2>{titulo}</h2>
        <p className="un34-ficha__zh">
          <span lang="zh">{zh}</span>
          {sub && <em>{sub}</em>}
        </p>
      </div>
      {estado !== "hecha" || (aprobado && !proxima) ? (
        <button type="button" className="un34-boton" onClick={() => onAbrir(m.numero, seguir?.n)}>
          {estado === "hecha" ? <RotateCcwIcon size={19} strokeWidth={2.6} aria-hidden="true" /> : <PlayIcon size={19} fill="currentColor" aria-hidden="true" />}
          {estado === "hecha" ? "Repasar · 复习" : `${estado === "curso" ? "Seguir" : "Empezar"} la clase ${seguir.n} · ${estado === "curso" ? "继续" : "开始"}`}
        </button>
      ) : (
        <div className="un34-acciones">
          {aprobado ? (
            <button type="button" className="un34-boton" onClick={() => onAbrir(proxima.numero, proxima.clase)} aria-label={`Unidad siguiente: ${proxima.numero}, ${partes(proxima).titulo} · 下一单元`}>
              Unidad {proxima.numero} · 下一单元
              <ArrowRightIcon size={20} strokeWidth={2.8} aria-hidden="true" />
            </button>
          ) : (
            <Link className="un34-boton" to={examen}>
              <ScrollTextIcon size={20} strokeWidth={2.4} aria-hidden="true" />
              Hacer el examen · 考试
            </Link>
          )}
          <button type="button" className="un34-boton es-segundo" onClick={() => onAbrir(m.numero, seguir?.n)}>
            Repasar <span lang="zh">复习</span>
          </button>
        </div>
      )}
      <ul className="un34-clases" aria-label="Clases de la unidad · 单元课程">
        {prog.clases.map((c) => (
          <li key={c.n}>
            <Link to={`/modulos/modulo-${m.numero}?clase=${c.n}`} aria-label={`Clase ${c.n}: ${c.titulo || titulo}. ${Math.round(c.fraccion * 100)}%`}>
              <Aro f={c.completada ? 1 : c.fraccion} hecho={c.completada}>
                {c.completada ? <CheckIcon size={18} strokeWidth={3.4} /> : c.n}
              </Aro>
              <span className="un34-clases__corto">
                Clase {c.n} <small lang="zh">第{c.n}课</small>
              </span>
              <span className="un34-clases__largo">
                <b>{c.titulo || titulo}</b>
                <small>
                  <span lang="zh">{c.tituloChino || zh}</span>
                </small>
              </span>
              <span className="un34-clases__min" title={`${c.vocabulario.length} palabras, ${c.dialogos.length} ${c.dialogos.length === 1 ? "diálogo" : "diálogos"}, ${contar(c)} ejercicios`}>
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
            <span className="un34-clases__corto">
              Examen <small lang="zh">考试</small>
            </span>
            <span className="un34-clases__largo">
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

function Buscador({ resumen, pctDe, norm, onElegir, texto, onTexto, campo, className = "" }) {
  const q = norm(texto.trim());
  const hallados = q ? resumen.flatMap((L) => L.todas.filter((m) => norm(m.titulo + m.tituloChino).includes(q) || String(m.numero) === q).map((m) => ({ m, lv: L.lv }))) : [];
  hallados.sort((a, b) => (String(b.m.numero) === q) - (String(a.m.numero) === q));
  const caja = React.useRef(null);
  const teclas = (e) => {
    const filas = [campo.current, ...caja.current.querySelectorAll(".un34-hallado")];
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
    <div className={`un34-buscador ${className}`} ref={caja} onKeyDown={teclas}>
      <label className="un34-campo">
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
        <div className="un34-hallados">
          {hallados.map(({ m, lv }) => (
            <button key={m.numero} type="button" className="un34-hallado" onClick={() => onElegir(m.numero)}>
              <Moneda unidad={m.numero} nivel={lv} pct={pctDe(m.numero)} lado={46} />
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
            <p className="un34-vacio" role="status">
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

export function Gabinete({ resumen, progresos, completadas, total, nivel, onNivel, norm }) {
  const navigate = useNavigate();
  const amplio = useAmplio(768);
  const raiz = React.useRef(null);
  const campo = React.useRef(null);
  const vitrina = React.useRef(null);
  const [texto, setTexto] = React.useState("");
  const [buscando, setBuscando] = React.useState(false);
  const pctReal = (n) => (progresos.get(n).completa ? 100 : progresos.get(n).pct);
  const nivelDe = (n) => resumen.find((L) => L.todas.some((m) => m.numero === n));

  // ¿Hay progreso nuevo desde la última vez que se miró el gabinete? Ese es el único motivo para acuñar.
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

  const [elegidas, setElegidas] = React.useState(() => {
    const n = momento?.numero || Number(leer(sessionStorage, CLAVE_ELEGIDA)) || 0;
    const L = n && nivelDe(n);
    return L ? { [L.lv]: n } : {};
  });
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
  const enHueco = (n) => (momento?.numero === n && momento.fase !== "fin" ? momento.desde : pctReal(n));

  const elegir = (numero) => {
    const L = nivelDe(numero);
    setElegidas((e) => ({ ...e, [L.lv]: numero }));
    guardar(sessionStorage, CLAVE_ELEGIDA, numero);
    setMomento((x) => (x && x.numero !== numero ? null : x));
    if (L.lv !== nivel) cambiar(L.lv);
  };
  const abrir = (numero, clase) => {
    guardar(sessionStorage, CLAVE_ELEGIDA, numero);
    navigate(`/modulos/modulo-${numero}${clase ? `?clase=${clase}` : ""}`);
  };

  // ---- Las puertas: se cierran sobre un mundo y se abren a otro ----
  // Lo que se verá al abrirlas: la medalla del centro con sus vecinas y los huecos del mueble que caben en pantalla
  const aLaVista = (L) => {
    const i = Math.max(0, L.todas.findIndex((u) => u.numero === (elegidas[L.lv] || L.siguiente?.numero)));
    const una = (u, n, prisa) => ({ unidad: u.numero, nivel: L.lv, pct: enHueco(u.numero), n, prisa });
    // la del centro entra en bruto si el oro se le va a verter delante del alumno
    const bruto = vierteAlEntrar(L.todas[i].numero) ? [{ ...una(L.todas[i], GRANDE, -2), pct: 0 }] : [];
    return [...bruto, ...L.todas.slice(Math.max(0, i - 2), i + 3).map((u) => una(u, GRANDE, -1)), ...L.todas.slice(0, amplio ? undefined : 6).map((u, j) => una(u, NICHO, j))];
  };
  const [entrada] = React.useState(() => !yaEntro && !quieto());
  // El oro solo se vierte en la primera medalla que se ve y si está a medias: las completas salen ya doradas
  const [primera] = React.useState(m.numero);
  const vierteAlEntrar = (n) => entrada && n === primera && !momento && pctReal(n) > 0 && !progresos.get(n).completa;
  const [puertas, setPuertas] = React.useState(entrada ? "cerradas" : "abiertas");
  const [destino, setDestino] = React.useState(null);
  const cambio = React.useRef(0);
  React.useEffect(() => {
    yaEntro = true;
    if (!entrada) return undefined;
    let vivo = true;
    (async () => {
      await Promise.all([espera(180), acunadas(aLaVista(activo), 1500)]);
      if (vivo) setPuertas("abriendo");
      await espera(800);
      if (vivo) setPuertas("abiertas");
    })();
    return () => void (vivo = false);
  }, [entrada]);
  const cambiar = async (lv) => {
    if (lv === nivel && !destino) return;
    const yo = ++cambio.current;
    setMomento((x) => (x && nivelDe(x.numero).lv !== lv ? null : x));
    if (quieto()) return onNivel(lv);
    setDestino(lv);
    setPuertas("cerrando");
    const listas = acunadas(aLaVista(resumen.find((L) => L.lv === lv)), 1600);
    await espera(300);
    if (yo !== cambio.current) return;
    onNivel(lv);
    await Promise.all([espera(90), listas]);
    if (yo !== cambio.current) return;
    setDestino(null);
    setPuertas("abriendo");
    await espera(640);
    if (yo === cambio.current) setPuertas("abiertas");
  };

  // ---- La acuñación ----
  const alListo3d = (e) => {
    if (!momento || momento.fase !== "espera" || momento.numero !== m.numero) return;
    if (e === "fallo" || quieto()) return setMomento({ ...momento, fase: "fin", orden: 1 });
    setTimeout(() => setMomento((x) => x && x.fase === "espera" ? { ...x, fase: "vierte", orden: 1 } : x), entrada ? 700 : 350);
  };
  React.useEffect(() => {
    if (momento?.fase !== "vierte" || momento.pct >= 100) return undefined;
    const t = setTimeout(() => setMomento((x) => x && { ...x, fase: "fin" }), 1300);
    return () => clearTimeout(t);
  }, [momento?.fase]); // eslint-disable-line react-hooks/exhaustive-deps
  const alGolpe = () => {
    setMomento((x) => x && { ...x, fase: "golpe" });
    setTimeout(volar, 3300);
  };
  const volar = () => {
    const acabar = () => setMomento((x) => x && { ...x, fase: "fin" });
    const n = momento.numero, hueco = raiz.current?.querySelector(`.un34-hueco[data-numero="${n}"]`), cuna = raiz.current?.querySelector(".un34-tres");
    const a = cuna?.getBoundingClientRect(), b = hueco?.querySelector("canvas")?.getBoundingClientRect();
    if (!a || !b) return acabar();
    pedirMoneda({ unidad: n, nivel: nivelDe(n).lv, pct: 100, n: GRANDE }, (cv) => {
      const c = document.createElement("canvas");
      c.width = c.height = cv.width;
      c.getContext("2d").drawImage(cv, 0, 0);
      c.className = "un34-vuelo";
      const lado = a.width / 1.75;
      Object.assign(c.style, { width: `${lado}px`, left: `${a.left + (a.width - lado) / 2}px`, top: `${a.top + (a.height - lado) / 2}px` });
      document.body.append(c);
      setMomento((x) => x && { ...x, fase: "vuelo" }); // la peana se queda vacía mientras vuela
      const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, e = b.width / lado;
      const vuelo = c.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: "translate3d(0,-14px,0) scale(1.04)", opacity: 1, offset: 0.16 },
          { transform: `translate3d(${dx * 0.55}px, ${dy * 0.55 - 70}px, 0) scale(${(1 + e) / 2}) rotateY(180deg)`, opacity: 1, offset: 0.58 },
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${e}) rotateY(360deg)`, opacity: 1 },
        ],
        { duration: 980, easing: "cubic-bezier(.5,.05,.3,1)", fill: "both" }
      );
      const fin = () => {
        c.remove();
        acabar();
        hueco.classList.add("encaja");
        setTimeout(() => hueco.classList.remove("encaja"), 900);
      };
      vuelo.onfinish = fin;
      vuelo.oncancel = fin;
    }, -1);
  };

  // Con la pantalla ya servida, se acuñan las de los otros niveles: al abrir sus puertas estarán puestas
  React.useEffect(() => {
    const soltar = [];
    const t = setTimeout(() => {
      for (const L of resumen) for (const [i, u] of L.todas.entries()) soltar.push(pedirMoneda({ unidad: u.numero, nivel: L.lv, pct: pctReal(u.numero), n: NICHO }, () => {}, 200 + i));
    }, 2500);
    return () => (clearTimeout(t), soltar.forEach((f) => f()));
  }, [resumen]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Al volver de una unidad, el foco vuelve a su medalla ----
  const viendo = React.useRef(0);
  viendo.current = m.numero;
  React.useEffect(() => {
    const n = saliDe;
    saliDe = 0;
    const t = n && setTimeout(() => {
      const el = document.activeElement;
      if (!el || el === document.body || !raiz.current?.contains(el)) raiz.current?.querySelector(`.un34-hueco[data-numero="${n}"]`)?.focus({ preventScroll: true });
    }, 60);
    return () => {
      clearTimeout(t);
      if (window.location.hash.startsWith("#/modulos/modulo-")) saliDe = Number(window.location.hash.match(/modulo-(\d+)/)[1]) || viendo.current;
    };
  }, []);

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
  const alTeclear = (e) => {
    const huecos = [...vitrina.current.querySelectorAll(".un34-hueco")];
    const i = huecos.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === "Enter") {
      e.preventDefault();
      return abrir(Number(huecos[i].dataset.numero));
    }
    // arriba y abajo: la medalla más cercana de la fila vecina, también de un grupo a otro
    const vecina = (d) => {
      const a = huecos[i].getBoundingClientRect(), otras = huecos.map((h, j) => ({ j, r: h.getBoundingClientRect() })).filter(({ r }) => (r.top - a.top) * d > 8);
      return otras.sort((p, q) => Math.abs(p.r.top - a.top) - Math.abs(q.r.top - a.top) || Math.abs(p.r.left - a.left) - Math.abs(q.r.left - a.left))[0]?.j;
    };
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: e.key === "ArrowDown" ? vecina(1) : 0, ArrowUp: e.key === "ArrowUp" ? vecina(-1) : 0, Home: 0, End: huecos.length - 1 }[e.key];
    if (j == null) return;
    e.preventDefault();
    if (!huecos[j]) return;
    huecos[j].focus({ preventScroll: true });
    huecos[j].scrollIntoView({ block: "nearest" });
    elegir(Number(huecos[j].dataset.numero));
  };
  const lupa = React.useRef(null);
  const cerrar = React.useCallback(() => (setBuscando(false), setTexto("")), []);
  const desdeBusqueda = (n) => {
    cerrar();
    elegir(n);
    campo.current?.blur();
    window.scrollTo({ top: 0 });
  };
  const buscador = <Buscador resumen={resumen} pctDe={pctReal} norm={norm} onElegir={desdeBusqueda} texto={texto} onTexto={setTexto} campo={campo} />;
  const elegido = destino || nivel;
  const anuncio = momento?.pct >= 100 && ["golpe", "vuelo", "fin"].includes(momento.fase);

  return (
    <div className="un34" data-nivel={nivel} ref={raiz}>
      <header className="un34-cab">
        <h1>
          Unidades <span lang="zh">单元</span>
        </h1>
        <p className="un34-cuenta" title={`En total: ${completadas} de ${total} unidades hechas`}>
          <b translate="no">
            {completadas}/{total}
          </b>{" "}
          <span>hechas · 已完成</span>
        </p>
        {amplio ? (
          buscador
        ) : (
          <button type="button" className="un34-lupa" ref={lupa} onClick={() => setBuscando(true)} aria-label="Buscar unidad · 搜索单元">
            <SearchIcon size={23} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
        <nav className="un34-niveles" aria-label="Nivel · 级别">
          {resumen.map((L) => (
            <button key={L.lv} type="button" data-nivel={L.lv} aria-pressed={L.lv === elegido} onClick={() => cambiar(L.lv)} aria-label={`${L.lv}, ${L.es} · ${L.zh}: ${L.hechas} de ${L.total} unidades`}>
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
      </header>

      <section className="un34-vano" aria-label={`${activo.mundo} · ${activo.mundoZh}`}>
        <Escenario
          nivel={nivel}
          lista={activo.todas}
          indice={indice}
          pctDe={enHueco}
          onElegir={elegir}
          puertas={puertas}
          entrada={vierteAlEntrar(m.numero)}
          momento={momento?.numero === m.numero && momento.fase !== "fin" ? momento : null}
          onListo3d={alListo3d}
          onGolpe={alGolpe}
          titular={
            <p className={`un34-titular ${anuncio ? "es-logro" : ""}`} role="status" key={anuncio ? "logro" : nivel}>
              {anuncio ? (
                <>
                  Medalla acuñada <span lang="zh">奖章铸成</span>
                </>
              ) : (
                <>
                  {activo.mundo} <span lang="zh">{activo.mundoZh}</span>
                </>
              )}
            </p>
          }
        />
        <Ficha m={m} prog={progresos.get(m.numero)} toca={toca === m.numero} aprobado={aprobados.has(m.numero)} proxima={proxima} onAbrir={abrir} />
      </section>

      <section className="un34-gabinete" aria-labelledby="un34-coleccion">
        <header>
          <h2 id="un34-coleccion">
            <b translate="no">{activo.lv}</b> {activo.es} <span lang="zh">{activo.zh}</span>
          </h2>
          <p>
            {activo.hechas} de {activo.total} hechas <span lang="zh">已完成</span>
          </p>
        </header>
        <div ref={vitrina} onKeyDown={alTeclear} key={nivel} className="un34-vitrina">
          {enGrupos(activo.todas).map((grupo, g) => (
            <div key={g} className="un34-grupo" style={{ flexGrow: Math.ceil(grupo.length / 3) }} role="group" aria-label={g ? "Ampliación · 拓展" : `Curso ${activo.lv}`}>
              {g > 0 && (
                <h3 aria-hidden="true">
                  Ampliación <span lang="zh">拓展</span>
                </h3>
              )}
              <div className="un34-baldas">
                {grupo.map((u) => {
                  const i = activo.todas.indexOf(u), p = progresos.get(u.numero), { titulo, zh } = partes(u);
                  const pct = enHueco(u.numero);
                  const dice = p.completa ? "hecha · 已完成" : p.pct > 0 ? `en curso, ${p.completadas} de ${p.total} clases · 学习中` : "pendiente · 未开始";
                  return (
                    <button
                      key={u.numero}
                      type="button"
                      data-numero={u.numero}
                      className={`un34-hueco ${pct >= 100 ? "is-hecha" : ""} ${toca === u.numero ? "is-toca" : ""}`}
                      tabIndex={i === indice ? 0 : -1}
                      aria-current={i === indice ? "true" : undefined}
                      aria-label={`Unidad ${u.numero}: ${titulo} · ${zh}. ${dice}${toca === u.numero ? ". Sigue aquí · 从这里继续" : ""}`}
                      onClick={() => (elegir(u.numero), window.scrollTo({ top: 0, behavior: quieto() ? "auto" : "smooth" }))}
                      onDoubleClick={() => abrir(u.numero)}
                    >
                      <span className="un34-hueco__nicho">
                        <Moneda unidad={u.numero} nivel={nivel} pct={pct} lado={76} prisa={20 + i} />
                      </span>
                      <span className="un34-hueco__txt">
                        <b lang="es" className={titulo.split(" ").some((w) => w.length > 13) ? "es-largo" : ""}>
                          <i translate="no">{u.numero}</i> {titulo}
                        </b>
                        <span lang="zh">{zh}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {!amplio && (
        <HojaInferior abierta={buscando} onCerrar={() => (cerrar(), setTimeout(() => lupa.current?.focus({ preventScroll: true }), 60))} titulo="Buscar unidad" subtitulo="搜索单元" className="un34-hoja-busca">
          {buscador}
        </HojaInferior>
      )}
    </div>
  );
}
