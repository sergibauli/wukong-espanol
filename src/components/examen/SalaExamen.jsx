import * as React from "react";
import TextoDele from "../dele/TextoDele.jsx";
import { Link } from "react-router";
import {
  ArrowLeftIcon,
  CheckIcon,
  EllipsisIcon,
  EyeIcon,
  FileDownIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "lucide-react";
import "../../styles/dele-niveles.css"; // párrafos, saludo y numeración de TextoDele: sin esto, entrando directo al examen el texto sale sin formato
import "../../styles/sala-examen.css";
import "../../styles/v30-examen-sala.css";
import "../../styles/v30-examen-marco.css";
import "../../styles/v34-dele-sala.css";
import { BotonMapa } from "./MapaSala.jsx";

// Sala imperial de examen: piezas de interfaz comunes a las pruebas DELE (modelo oficial y práctica).
const BASE = import.meta.env.BASE_URL;
export const recurso = (ruta) => `${BASE}${ruta}`;

export const LETRAS = "ABCDEFGHIJ";
export const letra = (indice) => LETRAS[indice] ?? String(indice + 1);
export const etiquetaOpcion = (item, i) => (soloLetras(item.opciones) ? String(item.opciones[i]).trim() : letra(i));
const soloLetras = (opciones) => (opciones || []).length > 3 && (opciones || []).every((v) => /^[A-L]$/.test(String(v).trim()));

// Identidad de cada prueba: carácter, colores, pose del Rey Mono y consejo
export const PRUEBAS_SX = {
  1: { glifo: "读", es: "Lectura", zh: "阅读", titulo: "Comprensión de lectura", tituloZh: "阅读理解" },
  2: { glifo: "听", es: "Auditiva", zh: "听力", titulo: "Comprensión auditiva", tituloZh: "听力理解" },
  3: { glifo: "写", es: "Escrita", zh: "写作", titulo: "Expresión escrita", tituloZh: "书面表达" },
  4: { glifo: "说", es: "Oral", zh: "口语", titulo: "Expresión oral", tituloZh: "口语表达" },
  claves: { glifo: "评", es: "Nota", zh: "成绩", titulo: "Nota y claves", tituloZh: "成绩与答案" },
};

export const reducirMovimiento = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const formatoReloj = (segundos) => {
  const s = Math.max(0, Math.round(segundos || 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** Reloj de la prueba: cuenta atrás con pausa y reinicio (en modo examen, solo la cuenta) */
export function Reloj({ restantes, total, enMarcha, onToggle, onReset, etiqueta = ["Quedan", "剩余"], modo }) {
  if (!total) return null;
  const estado = restantes <= 0 ? "fin" : restantes <= 300 ? "aviso" : "";
  const [es, zh] = restantes <= 0 ? ["Tiempo", "时间到"] : etiqueta;
  return (
    <div className="exs-reloj" data-estado={estado} role="timer" aria-label={`Tiempo restante · 剩余时间 ${formatoReloj(restantes)}`}>
      <span className="exs-reloj-t">
        <small>
          {es} <span lang="zh-CN">{zh}</span>
        </small>
        {modo && <em className="de34s-modo-reloj" data-modo={modo}>{modo === "examen" ? "Examen" : "Práctica"}</em>}
        <b>{formatoReloj(restantes)}</b>
      </span>
      {onToggle && (
        <button type="button" onClick={onToggle} aria-label={enMarcha ? "Pausar el reloj · 暂停计时" : "Reanudar el reloj · 继续计时"} title={enMarcha ? "Pausar · 暂停" : "Reanudar · 继续"}>
          {enMarcha ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
        </button>
      )}
      {onReset && (
        <button type="button" className="de34s-reinicio" onClick={onReset} aria-label="Reiniciar la cuenta · 重置计时" title="Reiniciar la cuenta · 重置计时">
          <RotateCcwIcon size={16} />
        </button>
      )}
      <i className="exs-reloj-barra" aria-hidden="true" style={{ transform: `scaleX(${Math.max(0, Math.min(1, restantes / total))})` }} />
    </div>
  );
}

/** Dónde está el alumno: «Tarea 1 · Pregunta 3 de 5» */
export function Donde({ tarea, pregunta, de }) {
  if (!tarea) return null;
  return (
    <span className="de34s-donde">
      Tarea {tarea}
      {pregunta ? <> · <span className="de34s-largo">Pregunta</span><span className="de34s-corto" aria-hidden="true">Preg.</span> {pregunta}</> : de ? ` de ${de}` : ""} <span lang="zh-CN">{pregunta ? `第${pregunta}题` : `任务${tarea}`}</span>
    </span>
  );
}

/** Cabecera del examen: modelo, modo, reloj y PDF; debajo, las cuatro pruebas y la nota como pestañas de la hoja.
    En el móvil se queda pegada arriba en una sola fila; modo y PDF pasan a la hoja de opciones (onOpciones). */
export function MarcoExamen({ prueba, codigo, tema, volverA, modo, onModo, reloj, onPdf, pruebas, onPrueba, donde, onOpciones }) {
  const cfg = PRUEBAS_SX[prueba] || PRUEBAS_SX[1];
  return (
    <header className="exs-marco gm-no-adapt">
      <div className="exs-marco-fila">
        <Link to={volverA} className="exs-volver" aria-label="Volver a los modelos · 返回试卷列表" title="Volver · 返回">
          <ArrowLeftIcon size={20} />
        </Link>
        <div className="exs-titulo">
          <h1>
            <span className="de34s-largo">{cfg.titulo}</span>
            <span className="de34s-corto" aria-hidden="true">{cfg.es}</span> <span lang="zh-CN">{cfg.tituloZh}</span>
            <em className="de34s-modo" data-modo={modo} data-con-reloj={!!reloj}>{modo === "examen" ? "Examen" : "Práctica"}</em>
          </h1>
          <p>
            <b>{codigo}</b> <span className={donde ? "de34s-tema" : undefined}>{tema}</span>
            {donde}
          </p>
        </div>
        <div className="exs-modo" role="radiogroup" aria-label="Modo · 模式">
          <button type="button" role="radio" aria-checked={modo === "practica"} onClick={() => onModo("practica")} title="Corrección inmediata de cada pregunta · 每题即时批改">
            Práctica <span lang="zh-CN">练习</span>
          </button>
          <button type="button" role="radio" aria-checked={modo === "examen"} onClick={() => onModo("examen")} title="Con tiempo y corrección al entregar · 计时，交卷后批改">
            Examen <span lang="zh-CN">模考</span>
          </button>
        </div>
        {reloj}
        <button type="button" className="exs-pdf" onClick={onPdf} aria-label="Imprimir o guardar en PDF · 打印或保存PDF" title="Imprimir / PDF · 打印 / PDF">
          <FileDownIcon size={18} /> PDF
        </button>
        <button type="button" className="exs-volver de34s-mas" onClick={onOpciones} aria-haspopup="dialog" aria-label="Opciones del examen · 考试选项">
          <EllipsisIcon size={22} />
        </button>
      </div>
      <nav className="exs-pruebas" role="tablist" aria-label="Pruebas del examen · 考试科目">
        {pruebas.map((m) => {
          const c = PRUEBAS_SX[m.id] || PRUEBAS_SX[1];
          return (
            <button key={m.id} type="button" role="tab" aria-selected={prueba === m.id} className="exs-prueba" onClick={() => onPrueba(m.id)}>
              <span className="exs-glifo" aria-hidden="true" translate="no">
                {m.hecho ? <CheckIcon size={18} strokeWidth={3} /> : c.glifo}
              </span>
              <span className="exs-prueba-t">
                <b>{c.es}</b>
                <small>
                  <span lang="zh-CN">{c.zh}</span>
                  {m.min ? ` ${m.min} min` : ""}
                </small>
              </span>
              <i aria-hidden="true" style={{ transform: `scaleX(${Math.max(0, Math.min(1, m.progreso || 0))})` }} />
            </button>
          );
        })}
      </nav>
    </header>
  );
}

/** Alto de la barra superior de la app (móvil y tableta): lo que va pegado arriba se coloca debajo */
export function useAltoBarraApp(ref, listo) {
  React.useEffect(() => {
    if (!listo) return;
    const barra = document.querySelector(".light-top");
    const medir = () => {
      const alto = barra && getComputedStyle(barra).display !== "none" ? barra.offsetHeight : 0;
      ref.current?.style.setProperty("--exs-top", `${alto}px`);
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [ref, listo]);
}

/** Cabecera de los exámenes de práctica: tema y secciones como pestañas. children: acciones (imprimir) */
export function MarcoPractica({ codigo, tema, volverA, secciones, activa, onSeccion, children }) {
  const lista = React.useRef(null);
  // La activa, en el centro (también cuando llegan las fuentes o gira el móvil); los bordes se difuminan si hay más
  React.useEffect(() => {
    const nav = lista.current;
    if (!nav) return undefined;
    const bordes = () => {
      nav.toggleAttribute("data-mas-izq", nav.scrollLeft > 4);
      nav.toggleAttribute("data-mas-der", nav.scrollLeft < nav.scrollWidth - nav.clientWidth - 4);
    };
    const centrar = () => {
      const p = nav.querySelector('[aria-selected="true"]');
      if (p) nav.scrollLeft += p.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - p.offsetWidth) / 2;
      bordes();
    };
    centrar();
    nav.addEventListener("scroll", bordes, { passive: true });
    const ojo = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(centrar);
    ojo?.observe(nav);
    nav.querySelectorAll('[role="tab"]').forEach((p) => ojo?.observe(p));
    return () => { nav.removeEventListener("scroll", bordes); ojo?.disconnect(); };
  }, [activa]);
  return (
    <header className="exs-marco gm-no-adapt">
      <div className="exs-marco-fila">
        <Link to={volverA} className="exs-volver" aria-label="Volver a los exámenes · 返回考试列表" title="Volver · 返回">
          <ArrowLeftIcon size={20} />
        </Link>
        <div className="exs-titulo">
          <h1>{tema}</h1>
          <p>
            <b>{codigo}</b> Examen de práctica <span lang="zh-CN">练习卷</span>
          </p>
        </div>
        {children}
      </div>
      <nav ref={lista} className="exs-pruebas exs-secciones" role="tablist" aria-label="Secciones del examen · 考试部分">
        {secciones.map(({ id, es, zh, Icono }) => (
          <button key={id} type="button" role="tab" aria-selected={activa === id} className="exs-prueba" onClick={() => onSeccion(id)}>
            <Icono size={20} aria-hidden="true" />
            <span className="exs-prueba-t">
              <b>{es}</b>
              <small lang="zh-CN">{zh}</small>
            </span>
          </button>
        ))}
      </nav>
    </header>
  );
}

/** Pestañas de tareas dentro de una prueba */
export function TareasTabs({ tareas, activa, onSelect }) {
  if (!tareas || tareas.length < 2) return null;
  return (
    <div className="exs-tareas" role="tablist" aria-label="Tareas · 任务">
      {tareas.map((t, indice) => (
        <button key={t.id} type="button" role="tab" aria-selected={activa === indice} className="exs-tarea" onClick={() => onSelect(indice)} title={t.titulo}>
          <span className="exs-tarea-t">
            <b>Tarea {indice + 1}</b> <span lang="zh-CN">任务{indice + 1}</span>
            {t.estado ? <em className="de34s-estado" data-hecha={!!t.ok}>{t.ok && <CheckIcon size={14} strokeWidth={3.5} aria-hidden="true" />}{t.estado}</em> : t.ok ? <CheckIcon size={16} strokeWidth={3} aria-label="terminada · 已完成" /> : t.total ? <em>{t.hechas}/{t.total}</em> : null}
          </span>
          {t.titulo && <small>{t.titulo}</small>}
        </button>
      ))}
    </div>
  );
}

/** Consigna de la tarea. En móvil se pliega a dos líneas para no empujar las preguntas. */
export function Instrucciones({ sello, texto, zh }) {
  const [abierta, setAbierta] = React.useState(false);
  if (!texto && !zh) return null;
  const limpio = String(texto || "").replace(/\s*\n\s*/g, " ").trim();
  // En la audición, plegada en el móvil, no se puede perder que cada audio suena dos veces
  const frases = limpio.match(/[^.]+\.+/g) || [];
  const dosVeces = frases.slice(1).find((f) => /dos veces/i.test(f));
  return (
    <div className="exs-consigna" data-abierta={abierta} data-resumen={!!dosVeces}>
      <span className="exs-glifo" aria-hidden="true" translate="no">
        {sello}
      </span>
      <div>
        <p>
          {limpio}
          {zh && <span lang="zh-CN">{zh}</span>}
        </p>
        {dosVeces && !abierta && (
          <div className="de34s-resumen">
            <span>{frases[0].trim()}</span> <b>{dosVeces.trim()}</b>
          </div>
        )}
        {limpio.length > 90 && (
          <button type="button" aria-expanded={abierta} onClick={() => setAbierta((v) => !v)}>
            {abierta ? "Plegar " : "Leer todo "}<span lang="zh-CN">{abierta ? "收起" : "展开"}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/** Barra de la tarea, pegada arriba: ir a cada pregunta, avance de la prueba y acciones (children) */
export function TiraPreguntas({ items, actual, onIr, hechas, total, corregida, donde, reloj, onMapa, children }) {
  // Su alto (una o dos filas) coloca lo que va pegado debajo: texto de lectura, reproductor o enunciados
  const ref = React.useRef(null);
  React.useEffect(() => {
    const tira = ref.current;
    if (!tira || typeof ResizeObserver === "undefined") return;
    const observador = new ResizeObserver(() => tira.closest(".sx")?.style.setProperty("--exs-tira", `${tira.offsetHeight + 6}px`));
    observador.observe(tira);
    return () => observador.disconnect();
  }, []);
  return (
    <div ref={ref} className="exs-tira gm-no-adapt">
      {donde}
      <nav className="exs-puntos" aria-label="Preguntas de la tarea · 本项题目">
        {items.map((it) => (
          <button
            key={it.key}
            type="button"
            className="exs-punto"
            data-estado={it.estado || "pendiente"}
            aria-current={actual === it.key ? "step" : undefined}
            onClick={() => onIr(it.key)}
            aria-label={`Pregunta ${it.num}: ${{ ok: "correcta · 正确", ko: "incorrecta · 错误", r: "respondida · 已答" }[it.estado] || "sin responder · 未答"}`}
          >
            {it.num}
          </button>
        ))}
      </nav>
      <p className="exs-cuenta">
        {onMapa ? (
          <BotonMapa hechas={hechas} total={total} onClick={onMapa} />
        ) : (
          <b>
            {hechas}/{total}
          </b>
        )}{" "}
        <span className="exs-cuenta-t">
          {corregida ? "aciertos" : "respondidas"} <span lang="zh-CN">{corregida ? "答对" : "已答"}</span>
        </span>
      </p>
      {reloj}
      <div className="exs-acciones">{children}</div>
    </div>
  );
}

/** Explicación en chino a partir de plantilla (las justificaciones de los modelos solo están en español) */
export function explicacionZh(item, valor) {
  const L = etiquetaOpcion(item, item.correcta);
  const respuesta = item.opciones?.[item.correcta];
  const conTexto = respuesta && String(respuesta).trim() !== L ? `「${String(respuesta).trim()}」` : "";
  const apoyo = item.fraseSoporte && !/^El texto .+ lo explica/.test(item.justificacion || "") ? "依据见下方原文句子。" : "";
  if (valor === undefined || valor === null) return `未作答。正确答案是 ${L}${conTexto}。${apoyo}`;
  if (valor === item.correcta) return `回答正确！答案是 ${L}${conTexto}。${apoyo}`;
  return `你选了 ${etiquetaOpcion(item, valor)}，正确答案是 ${L}${conTexto}。${apoyo}`;
}

/**
 * Pregunta de opción múltiple con corrección individual.
 * revelada: se muestra la corrección (por «Comprobar», por corregir la prueba o por ver las claves).
 */
export function PreguntaSX({ id, item, texto, audio, textosLetras, valor, onSelect, revelada, modoExamen, onComprobar, onReintentar, onVerTexto, actual, onFoco }) {
  const [verFrase, setVerFrase] = React.useState(false);
  const letras = soloLetras(item.opciones);
  // En las tareas de relacionar, las letras se muestran en orden alfabético (el valor sigue siendo el índice original)
  const orden = item.opciones.map((_x, i) => i);
  if (letras) orden.sort((x, y) => String(item.opciones[x]).trim().localeCompare(String(item.opciones[y]).trim()));
  const respondida = valor !== undefined && valor !== null;
  const acierto = revelada && valor === item.correcta;
  const fallo = revelada && respondida && valor !== item.correcta;
  const sinResponder = revelada && !respondida;
  const ref = React.useRef(null);
  const teclas = (e) => {
    if (e.target.closest("button[data-accion]")) return;
    const k = e.key.toLowerCase();
    if (!revelada) {
      const porLetra = LETRAS.toLowerCase().indexOf(k);
      const porNumero = /^[1-9]$/.test(k) ? Number(k) - 1 : -1;
      const i = porLetra >= 0 ? porLetra : porNumero;
      const porEtiqueta = letras ? item.opciones.findIndex((op) => String(op).trim().toLowerCase() === k) : -1;
      if (letras && porEtiqueta >= 0) {
        e.preventDefault();
        onSelect(porEtiqueta);
        return;
      }
      if (!letras && i >= 0 && i < item.opciones.length) {
        e.preventDefault();
        onSelect(i);
        return;
      }
      if (k === "enter" && respondida && !modoExamen && onComprobar) {
        e.preventDefault();
        onComprobar();
      }
    }
  };
  const clase = (i) => {
    if (revelada) {
      if (i === item.correcta) return "ok";
      if (i === valor) return "ko";
      return "dim";
    }
    return valor === i ? "pick" : "";
  };
  return (
    <article
      ref={ref}
      id={id}
      data-clave={String(id).replace(/^[a-z]+-/, "")}
      tabIndex={-1}
      onKeyDown={teclas}
      onFocus={onFoco}
      className={`sx-q gm-no-adapt ${actual ? "cur" : ""} ${acierto ? "okc marcada" : ""} ${fallo ? "koc marcada" : ""} ${sinResponder ? "marcada" : ""}`}
      aria-label={`Pregunta ${item.num}`}
    >
      {revelada && (
        <span className={`sx-estampa ${acierto ? "ok" : fallo ? "ko" : "nada"}`} aria-hidden="true" translate="no">
          {acierto ? "对" : fallo ? "错" : "空"}
        </span>
      )}
      {texto && (
        <div className="exs-breve">
          <h4>{texto.titulo}</h4>
          <TextoDele texto={texto.texto} variante="compacto" />
        </div>
      )}
      <div className="sx-qh">
        <span className="sx-num">{item.num}</span>
        <p className="sx-enun" data-enunciado={item.num}>
          {item.enunciado}
        </p>
      </div>
      {audio}
      <div className={`sx-opts ${letras ? "letras" : ""} ${letras && textosLetras ? "con-texto" : ""}`} role="radiogroup" aria-label={`Opciones de la pregunta ${item.num}`}>
        {orden.map((i) => {
          const opcion = item.opciones[i];
          const c = clase(i);
          const tag = revelada && (c === "ok" || c === "ko") ? (c === "ok" ? (valor === i ? "✓ Tu respuesta · 你的答案" : "✓ Correcta · 正确") : "✗ Tu respuesta · 你的答案") : null;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={valor === i}
              data-opcion={i}
              data-item={item.num}
              disabled={revelada}
              className={`sx-opt ${c}`}
              onClick={() => onSelect(i)}
            >
              <span className="l">{letras ? String(opcion).trim() : letra(i)}</span>
              {!letras && <span>{opcion}</span>}
              {letras && textosLetras?.[String(opcion).trim()] && <span className="tx">{textosLetras[String(opcion).trim()]}</span>}
              {tag && !letras && <span className="tag">{tag}</span>}
            </button>
          );
        })}
      </div>
      {letras && respondida && textosLetras?.[String(item.opciones[valor]).trim()] && (
        <p className="sx-elegida">
          <b>{String(item.opciones[valor]).trim()}</b> {textosLetras[String(item.opciones[valor]).trim()]}
        </p>
      )}
      {revelada ? (
        <div className={`sx-expl ${acierto ? "" : fallo ? "ko" : "nada"}`} data-clave={item.num}>
          <div className="sx-expl-k">
            {acierto ? (
              <>
                ¡Correcto! · <span className="sx-zh" lang="zh-CN">回答正确</span>
              </>
            ) : (
              <>
                Respuesta correcta: {etiquetaOpcion(item, item.correcta)} · <span className="sx-zh" lang="zh-CN">正确答案 {etiquetaOpcion(item, item.correcta)}</span>
              </>
            )}
          </div>
          {item.justificacion && <p data-justificacion={item.num}>{item.justificacion}</p>}
          <p className="sx-zh" lang="zh-CN">
            {explicacionZh(item, valor)}
          </p>
          {item.fraseSoporte && !texto && verFrase && <blockquote data-frase={item.num}>«{item.fraseSoporte}»</blockquote>}
          <div className="sx-acc">
            {item.fraseSoporte && !texto && (
              <button
                type="button"
                data-accion="1"
                className="sx-btn sx-btn-papel sx-btn-sm"
                onClick={() => {
                  const hallada = onVerTexto ? onVerTexto(item.fraseSoporte) : false;
                  if (!hallada) setVerFrase((v) => !v);
                }}
              >
                <EyeIcon size={15} /> {onVerTexto ? "Ver en el texto" : "Ver la frase"} · <span className="sx-zh" lang="zh-CN">{onVerTexto ? "在原文中查看" : "查看原句"}</span>
              </button>
            )}
            {!acierto && onReintentar && (
              <button type="button" data-accion="1" className="sx-btn sx-btn-papel sx-btn-sm" onClick={onReintentar}>
                <RotateCcwIcon size={15} /> Reintentar · <span className="sx-zh" lang="zh-CN">再试一次</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="sx-qpie">
          <span className="sx-pista">
            {!respondida ? (
              <>
                Elige una opción (A, B, C…) · <span lang="zh-CN">请选择</span>
              </>
            ) : modoExamen ? (
              <>
                ✓ Respuesta guardada · <span lang="zh-CN">已作答</span>
              </>
            ) : (
              <>
                Intro para comprobar · <span lang="zh-CN">按回车检查</span>
              </>
            )}
          </span>
          {!modoExamen && onComprobar && (
            <button type="button" data-accion="1" className={`sx-btn sx-btn-sm ${respondida ? "sx-btn-laca" : "sx-btn-papel"}`} disabled={!respondida} onClick={onComprobar}>
              <CheckIcon size={15} /> Comprobar · <span className="sx-zh" lang="zh-CN">检查</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}

/** Ondas radiales doradas alrededor del gong o del micrófono */
export function OndasCirculares({ n = 96, r0 = 62, r1 = 98, frac = 0, color = "#f2c14e", tenue = "#ffffff30" }) {
  const lineas = React.useMemo(() => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const h = r0 + Math.abs(Math.sin(i * 1.9) * 0.6 + Math.sin(i * 0.37) * 0.4) * (r1 - r0);
      out.push([50 + (Math.cos(a) * r0) / 2.3, 50 + (Math.sin(a) * r0) / 2.3, 50 + (Math.cos(a) * h) / 2.3, 50 + (Math.sin(a) * h) / 2.3, i / n]);
    }
    return out;
  }, [n, r0, r1]);
  return (
    <svg className="ondas" viewBox="0 0 100 100" aria-hidden="true">
      {lineas.map(([x1, y1, x2, y2, p], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={p < frac ? color : tenue} strokeWidth="1.3" strokeLinecap="round" />
      ))}
      <circle cx="50" cy="50" r={r0 / 2.3 - 2} fill="none" stroke="#f2c14e55" strokeWidth=".6" />
    </svg>
  );
}

/** Medidor de palabras en forma de pincelada con la franja objetivo */
export function PincelPalabras({ palabras, minimo, maximo }) {
  const tope = Math.max(maximo ? maximo * 1.4 : 100, palabras, 10);
  const pct = (v) => Math.min(100, (v / tope) * 100);
  const dentro = minimo ? palabras >= minimo && (!maximo || palabras <= maximo + 10) : palabras > 0;
  const demasiadas = maximo && palabras > maximo + 10;
  const [cid] = React.useState(() => `sx-cl-${Math.random().toString(36).slice(2, 8)}`);
  return (
    <div className="sx-pincel">
      <div className="row">
        <span className="n" aria-live="polite">
          {palabras}
          <small>
            palabras · <span lang="zh-CN">词</span>
          </small>
        </span>
        <span className={`estado ${dentro ? "ok" : demasiadas ? "mas" : ""}`}>
          {dentro ? (
            <>
              ✓ En el objetivo · <span lang="zh-CN">字数合适</span>
            </>
          ) : demasiadas ? (
            <>
              Te pasas del máximo · <span lang="zh-CN">超出字数</span>
            </>
          ) : minimo ? (
            <>
              Objetivo {minimo}–{maximo} · <span lang="zh-CN">目标字数</span>
            </>
          ) : null}
        </span>
      </div>
      <div className="sx-trazo" aria-hidden="true">
        <svg viewBox="0 0 400 40" preserveAspectRatio="none">
          <defs>
            <clipPath id={cid}>
              <rect className="carga" x="0" y="0" width={(pct(palabras) / 100) * 400} height="40" />
            </clipPath>
            <linearGradient id={`${cid}-g`} x1="0" x2="1">
              <stop offset="0" stopColor="#6b4a2b" />
              <stop offset="1" stopColor="#1a0f08" />
            </linearGradient>
          </defs>
          {minimo ? (
            <rect x={(pct(minimo) / 100) * 400} y="4" width={Math.max(4, ((pct(maximo || minimo) - pct(minimo)) / 100) * 400)} height="32" rx="6" fill="#2e9e5822" stroke="#2e9e58" strokeWidth="1.5" strokeDasharray="4 3" />
          ) : null}
          <path d="M2 22 C40 12,90 28,140 18 S240 26,300 16 S370 24,398 18 L398 24 C370 30,330 22,300 26 S220 32,140 26 S40 32,2 26Z" fill="#e8dcc0" />
          <path clipPath={`url(#${cid})`} d="M2 20 C40 8,90 30,140 16 S240 28,300 14 S370 26,398 16 L398 26 C370 34,330 22,300 28 S220 34,140 28 S40 34,2 28Z" fill={`url(#${cid}-g)`} />
        </svg>
        {minimo ? (
          <>
            <span className="sx-sellito" style={{ left: `${pct(minimo)}%` }}>
              {minimo}
            </span>
            {maximo ? (
              <span className="sx-sellito" style={{ left: `${pct(maximo)}%` }}>
                {maximo}
              </span>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}

/** Resalta en un contenedor la frase que justifica una respuesta (CSS Custom Highlight API) */
export function resaltarFrase(contenedor, frase) {
  if (!contenedor || !frase) return false;
  const limpia = (s) => s.replace(/\s+/g, " ").toLowerCase();
  const nodos = [];
  const walker = document.createTreeWalker(contenedor, NodeFilter.SHOW_TEXT);
  let total = "";
  while (walker.nextNode()) {
    const nodo = walker.currentNode;
    nodos.push({ nodo, desde: total.length });
    total += nodo.nodeValue;
  }
  // Mapa de índices del texto normalizado al original
  const norm = [];
  let texto = "";
  for (let i = 0; i < total.length; i++) {
    const ch = total[i];
    if (/\s/.test(ch)) {
      if (texto.endsWith(" ")) continue;
      texto += " ";
    } else texto += ch.toLowerCase();
    norm.push(i);
  }
  const candidatas = [frase, ...String(frase).split(/(?<=[.!?…])\s+/)].map((s) => limpia(s).trim()).filter((s) => s.length > 8);
  let ini = -1;
  let largo = 0;
  for (const c of candidatas) {
    ini = texto.indexOf(c);
    if (ini >= 0) {
      largo = c.length;
      break;
    }
    const corta = c.slice(0, 40);
    ini = texto.indexOf(corta);
    if (ini >= 0) {
      largo = corta.length;
      break;
    }
  }
  if (ini < 0) return false;
  const a = norm[ini];
  const b = norm[Math.min(norm.length - 1, ini + largo - 1)] + 1;
  const ubica = (pos) => {
    for (let i = nodos.length - 1; i >= 0; i--) if (nodos[i].desde <= pos) return [nodos[i].nodo, Math.min(pos - nodos[i].desde, nodos[i].nodo.nodeValue.length)];
    return [nodos[0].nodo, 0];
  };
  const rango = document.createRange();
  rango.setStart(...ubica(a));
  rango.setEnd(...ubica(b));
  if (typeof CSS !== "undefined" && CSS.highlights && typeof Highlight === "function") {
    CSS.highlights.set("sx-frase", new Highlight(rango));
  }
  const el = rango.startContainer.parentElement;
  el?.scrollIntoView({ behavior: reducirMovimiento() ? "auto" : "smooth", block: "center" });
  const hoja = contenedor.closest(".sx-hoja") || contenedor;
  hoja.classList.remove("sx-flash");
  void hoja.offsetWidth;
  hoja.classList.add("sx-flash");
  return true;
}
