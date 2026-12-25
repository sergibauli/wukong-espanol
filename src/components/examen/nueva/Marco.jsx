import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ChevronDownIcon, EllipsisIcon, LogOutIcon, PauseIcon, PlayIcon, XIcon } from "lucide-react";
import { Link } from "react-router";
import { PRUEBAS_SX, formatoReloj } from "../SalaExamen.jsx";
import "../../../styles/v34-dele-nueva-arte.css";
import "../../../styles/v34-dele-nueva-sala.css";
import "../../../styles/v34-dele-nueva-moderna.css";
import "../../../styles/v36-sala-dele.css";
import { Ambiente } from "./Ambiente.jsx";

// Marco de la sala nueva de los exámenes oficiales: ocupa la pantalla entera, por encima de la app.
// Viga (cabecera), atril (hoja de respuestas) y barra del pulgar (teléfono). La lógica está en OficialExamPage.jsx.

export const Zh = ({ children }) => <span lang="zh-CN">{children}</span>;

/** Capa a pantalla completa. Con el teclado del móvil abierto encoge a lo que se ve (data-teclado). */
export function CapaSala({ nivel, prueba, children, raiz, ...resto }) {
  const propia = React.useRef(null);
  const ref = raiz || propia;
  // Antes de pintar: al salir, la página de debajo ya vuelve a verse en el mismo fotograma
  React.useLayoutEffect(() => {
    const html = document.documentElement;
    const app = document.getElementById("root");
    html.classList.add("de34n-abierta");
    if (app) app.inert = true;
    const vista = window.visualViewport;
    const medir = () => {
      const el = ref.current;
      if (!el || !vista) return;
      // Alto que tapa el teclado: la ventana puede encoger con él (Android) o no (iPhone)
      const escribiendo = document.activeElement?.matches?.(".de34n textarea");
      const conTeclado = escribiendo && window.matchMedia("(pointer: coarse)").matches && vista.height < window.screen.height * 0.72;
      el.toggleAttribute("data-teclado", !!conTeclado);
      el.style.setProperty("--alto-visto", conTeclado ? `${Math.round(vista.height)}px` : "100dvh");
      el.style.setProperty("--arriba-visto", conTeclado ? `${Math.round(vista.offsetTop)}px` : "0px");
    };
    const luego = () => window.setTimeout(medir, 60);
    vista?.addEventListener("resize", medir);
    vista?.addEventListener("scroll", medir);
    document.addEventListener("focusin", luego);
    document.addEventListener("focusout", luego);
    return () => {
      html.classList.remove("de34n-abierta");
      if (app) app.inert = false;
      vista?.removeEventListener("resize", medir);
      vista?.removeEventListener("scroll", medir);
      document.removeEventListener("focusin", luego);
      document.removeEventListener("focusout", luego);
    };
  }, [ref]);
  return createPortal(
    <div ref={ref} className="de34n gm-no-adapt" data-nivel={nivel} data-prueba={prueba} {...resto}>
      <Ambiente nivel={nivel} />
      {children}
    </div>,
    document.body,
  );
}

/** Avisa (data-mas) de que una columna sigue por debajo de lo que se ve */
export function useSigueAbajo(ref, clave) {
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const mirar = () => el.toggleAttribute("data-mas", el.scrollHeight - el.clientHeight - el.scrollTop > 14);
    mirar();
    const obs = new ResizeObserver(mirar);
    obs.observe(el);
    [...el.children].forEach((x) => obs.observe(x));
    el.addEventListener("scroll", mirar, { passive: true });
    return () => {
      obs.disconnect();
      el.removeEventListener("scroll", mirar);
    };
  }, [ref, clave]);
}

/** Varilla de incienso y minutos. Por encima de 5 minutos no enseña segundos: nada se mueve mientras se lee. */
function Incienso({ restantes, total, enMarcha, onToggle, etiqueta }) {
  const poco = restantes <= 300;
  const cifra = restantes <= 0 ? "0" : poco ? formatoReloj(restantes) : String(Math.ceil(restantes / 60));
  const [es, zh] = restantes <= 0 ? ["Tiempo", "时间到"] : !enMarcha ? ["en pausa", "已暂停"] : etiqueta || ["min", "剩余"];
  const dentro = (
    <>
      <span className="de34n-varilla" aria-hidden="true">
        <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, restantes / total))})` }} />
      </span>
      {onToggle && (enMarcha ? <PauseIcon size={16} aria-hidden="true" /> : <PlayIcon size={16} aria-hidden="true" />)}
      <span>
        <b>{cifra}</b> <small>{es} <Zh>{zh}</Zh></small>
      </span>
    </>
  );
  const leido = `Quedan ${Math.ceil(Math.max(0, restantes) / 60)} minutos · 剩余时间`;
  return onToggle ? (
    <button type="button" className="de34n-reloj" data-poco={poco} onClick={onToggle} aria-label={`${leido}. ${enMarcha ? "Pausar el reloj · 暂停计时" : "Reanudar el reloj · 继续计时"}`} title={enMarcha ? "Pausar · 暂停" : "Reanudar · 继续"}>
      {dentro}
    </button>
  ) : (
    <div className="de34n-reloj" data-poco={poco} role="timer" aria-label={leido}>
      {dentro}
    </div>
  );
}

/** Cabecera: salir, qué examen es, las cinco pestañas, el tiempo, la acción principal y «···».
    nombres: { id: { es, zh, glifo } } y rotulo: [título, detalle, detalle en el teléfono], si no es un modelo oficial.
    onModo: el rótulo es un botón que abre la elección entre Práctica y Examen. */
export function Viga({ nivel, modelo, volverA, modo, prueba, tarea, tareas, pruebas, onPrueba, reloj, accion, onMenu, nombres = PRUEBAS_SX, rotulo, onModo }) {
  const c = nombres[prueba];
  const nombreModo = modo === "examen" ? ["Examen", "模考"] : ["Práctica", "练习"];
  const que = (
    <>
      <span className="de34n-que-pc">
        <b>{rotulo ? rotulo[0] : `DELE ${nivel}`}</b>
        <small>{rotulo ? rotulo[1] : <><span className="de34n-que-n">Modelo {modelo} · </span><i>{nombreModo[0]} <Zh>{nombreModo[1]}</Zh></i></>}</small>
      </span>
      <span className="de34n-que-movil">
        <b>{onModo && !rotulo ? `${nivel} ` : ""}{c.es} <Zh>{c.zh}</Zh></b>
        <small>{rotulo ? rotulo[2] : `${onModo ? "" : `${nivel} · `}${nombreModo[0]}${tarea ? ` · Tarea ${tarea}${onModo ? "/" : " de "}${tareas}` : ""}`}</small>
      </span>
    </>
  );
  return (
    <header className="de34n-viga">
      <Link to={volverA} className="de34n-salir" aria-label="Salir del examen · 退出">
        <LogOutIcon size={21} aria-hidden="true" />
        <span>Salir <Zh>退出</Zh></span>
      </Link>
      <h1 className="de34n-que">
        {onModo ? (
          <button type="button" className="pr36-modo" onClick={onModo} aria-haspopup="dialog" title="Práctica o examen · 练习或模考">
            <span>{que}</span> <ChevronDownIcon size={18} aria-hidden="true" />
            <span className="sr-only">. Cambiar de modo · 切换模式</span>
          </button>
        ) : que}
      </h1>
      <nav className="de34n-pruebas" aria-label="Pruebas del examen · 考试科目">
        {pruebas.map((p) => (
          <button key={p.id} type="button" aria-current={p.id === prueba ? "page" : undefined} onClick={() => onPrueba(p.id)}>
            <span>{nombres[p.id].es}{p.hecho && <CheckIcon size={15} strokeWidth={3.2} aria-label="hecha · 已完成" />}</span> <Zh>{nombres[p.id].zh}</Zh>
          </button>
        ))}
      </nav>
      {reloj && <Incienso {...reloj} />}
      {accion && (
        <button type="button" className="de34n-entregar" data-oro={accion.oro || undefined} onClick={accion.onClick}>
          {accion.es} <Zh>{accion.zh}</Zh>
        </button>
      )}
      <button type="button" className="de34n-menu" onClick={onMenu} aria-haspopup="dialog" aria-label="Más opciones: modo, claves, PDF · 更多选项" title="Más opciones · 更多选项">
        <EllipsisIcon size={25} />
      </button>
      {/* Sin pergamino a la vista (auditiva cerrada), la perla corre por el pie de la viga */}
      <i className="de34n-hilo" aria-hidden="true"><i /></i>
    </header>
  );
}

const ESTADOS = { ok: "correcta · 正确", ko: "incorrecta · 错误", nada: "sin responder · 未答", r: "respondida · 已答" };

/** Hoja de respuestas: una ficha por pregunta. tareas: [{ num, preguntas: [{ key, num, estado, letra }] }] */
export function Atril({ tareas, activa, actual, hechas, total, corregida, onIr, onTarea, onHoja }) {
  const tira = React.useRef(null);
  // La pregunta actual, siempre a la vista en la tira (sin mover la página)
  React.useLayoutEffect(() => {
    const caja = tira.current;
    const ficha = caja?.querySelector('[aria-current="step"]');
    if (!ficha) return;
    const f = ficha.getBoundingClientRect();
    const c = caja.getBoundingClientRect();
    if (f.left < c.left + 30 || f.right > c.right - 30) caja.scrollLeft += f.left - c.left - (c.width - f.width) / 2;
  }, [actual]);
  return (
    <section className="de34n-atril" aria-label="Hoja de respuestas · 答题卡" data-muchas={total > 26}>
      <button type="button" className="de34n-cuenta" onClick={onHoja} aria-haspopup="dialog" aria-label={`Hoja de respuestas: ${hechas} de ${total} ${corregida ? "aciertos" : "respondidas"} · 答题卡`}>
        <b>{hechas} de {total}</b>
        <small>{corregida ? "aciertos " : ""}<Zh>{corregida ? "答对" : "答题卡"}</Zh></small>
      </button>
      <div className="de34n-tira" ref={tira}>
        {tareas.map((t) => (
          <div key={t.num} className="de34n-grupo" data-activa={t.num === activa}>
            <button type="button" className="de34n-grupo-t" onClick={() => onTarea(t.num)} aria-current={t.num === activa ? "true" : undefined}>
              Tarea {t.num} <small><i aria-hidden="true">· </i>{t.preguntas.filter((p) => (corregida ? p.estado === "ok" : p.estado)).length} de {t.preguntas.length}</small>
            </button>
            <div className="de34n-fichas">
              {t.preguntas.map((p) => (
                <button key={p.key} type="button" className="de34n-ficha" data-estado={p.estado || undefined} aria-current={p.key === actual ? "step" : undefined} onClick={() => onIr(p.key)} aria-label={`Tarea ${t.num}, pregunta ${p.num}: ${p.letra ? `${p.letra}, ` : ""}${ESTADOS[p.estado] || "sin responder · 未答"}`}>
                  <span key={p.letra || "n"}>{p.letra ? <><small>{p.num}</small>{p.letra}</> : p.num}</span>
                  {p.estado === "ok" && <CheckIcon size={13} strokeWidth={4} aria-hidden="true" />}
                  {(p.estado === "ko" || p.estado === "nada") && <XIcon size={13} strokeWidth={4} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Teléfono: junto al pulgar, cambiar de prueba, volver, seguir y la acción dorada. */
export function BarraPulgar({ prueba, onPruebas, onMaterial, anterior, principal, oro, nombres = PRUEBAS_SX }) {
  return (
    <nav className="de34n-pulgar" aria-label="Acciones · 操作">
      <button type="button" className="de34n-lac negra de34n-p1" onClick={onPruebas} aria-haspopup="dialog" aria-label="Cambiar de prueba · 切换科目">
        <b lang="zh-CN" translate="no">{nombres[prueba].glifo}</b>Prueba
      </button>
      {onMaterial && <button type="button" className="de34n-lac negra de34n-pm" onClick={onMaterial} aria-haspopup="dialog"><span>Material <Zh>资料</Zh></span></button>}
      {anterior && (
        <button type="button" className="de34n-lac negra de34n-p2" disabled={anterior.fin} onClick={anterior.onClick} aria-label="Anterior · 上一题">
          <ArrowLeftIcon size={20} />
        </button>
      )}
      {principal && (
        <button type="button" className={`de34n-lac de34n-p3 ${principal.madera || (oro?.manda && !oro.fin) ? "negra" : "oro"}`} onClick={principal.onClick}>
          <span>{principal.es} <Zh>{principal.zh}</Zh></span> <ArrowRightIcon size={19} aria-hidden="true" />
        </button>
      )}
      {oro && (
        <button type="button" className={`de34n-lac de34n-p4 ${oro.manda && !oro.fin ? "oro" : "negra"}`} disabled={oro.fin} onClick={oro.onClick}>
          <span>{oro.es} <Zh>{oro.zh}</Zh></span>
        </button>
      )}
    </nav>
  );
}

/** Lo que cuelga en la columna izquierda bajo el gong. Si no cabe entero, el Rey Mono no sale. */
export function ReyMono() {
  return (
    <div className="de34n-mono" aria-hidden="true">
      <i /><i />
    </div>
  );
}

/** El rollo: pergamino entre dos rodillos que se desenrolla al montarse (cambia `key` para volver a abrirlo). */
export function Rollo({ children, pie, className = "", hojaRef, ...resto }) {
  return (
    <div className={`de34n-rollo ${className}`}>
      <div className="de34n-papel">
        <div className="de34n-corre" ref={hojaRef} tabIndex={0} {...resto}>
          {children}
        </div>
      </div>
      <i className="de34n-rodillo arriba" aria-hidden="true" />
      <div className="de34n-rodillo abajo">{pie}</div>
    </div>
  );
}
