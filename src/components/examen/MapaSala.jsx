import * as React from "react";
import { CheckIcon, LayoutGridIcon, MinusIcon, XIcon } from "lucide-react";
import { HojaInferior } from "../app/HojaInferior.jsx";

// Lo que acompaña al alumno por la sala: mapa de preguntas, avisos antes de corregir y barra del pulgar.
const reducir = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const NOMBRE_ESTADO = { ok: "correcta · 正确", ko: "incorrecta · 错误", nada: "sin responder · 未答", r: "respondida · 已答" };

const MARCAS = { ok: CheckIcon, ko: XIcon, nada: MinusIcon };
// El estado se lee también sin color: ✓ bien, ✗ mal, – en blanco
function Marca({ estado, size = 13 }) {
  const Icono = MARCAS[estado];
  return Icono ? <Icono size={size} strokeWidth={3.5} aria-hidden="true" /> : null;
}

export function CasillaPregunta({ num, estado, actual, onClick, etiqueta }) {
  return (
    <button type="button" className="de34s-casilla" data-estado={estado || "pendiente"} aria-current={actual ? "step" : undefined} onClick={onClick} aria-label={etiqueta || `Pregunta ${num}: ${NOMBRE_ESTADO[estado] || "sin responder · 未答"}`}>
      {num}
      <Marca estado={estado} />
    </button>
  );
}

/** Mapa de una prueba. tareas: [{ num, titulo, preguntas: [{ key, num, estado }] }]; children: acciones menos frecuentes */
export function MapaPreguntas({ abierta, onCerrar, titulo, tituloZh, tareas, actual, onIr, corregida, children }) {
  const todas = tareas.flatMap((t) => t.preguntas);
  const cuenta = (e) => todas.filter((p) => (p.estado || "") === e).length;
  const leyenda = corregida
    ? [["ok", cuenta("ok"), "bien", "答对"], ["ko", cuenta("ko"), "mal", "答错"], ["nada", cuenta("nada"), "en blanco", "未答"]]
    : [["r", todas.length - cuenta(""), "respondidas", "已答"], ["pendiente", cuenta(""), "por contestar", "未答"]];
  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} titulo={titulo} subtitulo={tituloZh} className="de34s-hoja">
      <p className="de34s-leyenda">
        {leyenda.map(([e, n, es, zh]) => (
          <span key={e} data-estado={e}>
            <i aria-hidden="true"><Marca estado={e} size={11} /></i>
            <b>{n}</b> {es} <span lang="zh-CN">{zh}</span>
          </span>
        ))}
      </p>
      {tareas.map((t) => (
        <section key={t.num} className="de34s-mapa-tarea">
          {tareas.length > 1 && (
            <h3>
              Tarea {t.num} <span lang="zh-CN">任务{t.num}</span>
            </h3>
          )}
          <div className="de34s-casillas">
            {t.preguntas.map((p) => (
              <CasillaPregunta key={p.key} num={p.num} estado={p.estado} actual={actual === p.key} onClick={() => onIr(p.key)} />
            ))}
          </div>
        </section>
      ))}
      {children && <div className="de34s-hoja-acciones">{children}</div>}
    </HojaInferior>
  );
}

/** Aviso antes de corregir: qué falta, con salto a cada pregunta */
export function AvisoPendientes({ abierta, onCerrar, tareas, onIr, onCorregir, accion }) {
  // Mientras se cierra (ya corregida) conserva lo que enseñaba
  const ultimas = React.useRef(tareas);
  if (abierta) ultimas.current = tareas;
  const conHueco = ultimas.current.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => !p.estado) })).filter((t) => t.preguntas.length);
  const n = conHueco.reduce((s, t) => s + t.preguntas.length, 0);
  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} titulo={n === 1 ? "Te falta 1 pregunta" : `Te faltan ${n} preguntas`} subtitulo={`还有 ${n} 题没有作答`} className="de34s-hoja de34s-hoja-aviso">
      <p className="de34s-hoja-texto">
        Las que dejes en blanco cuentan como falladas. <span lang="zh-CN">空题按答错计算。</span>
      </p>
      {conHueco.map((t) => (
        <section key={t.num} className="de34s-mapa-tarea">
          {t.titulo !== null && (
            <h3>
              Tarea {t.num} <span lang="zh-CN">任务{t.num}</span>
            </h3>
          )}
          <div className="de34s-casillas">
            {t.preguntas.map((p) => (
              <CasillaPregunta key={p.key} num={p.num} onClick={() => onIr(p.key)} etiqueta={`Ir a la pregunta ${p.num} · 前往第${p.num}题`} />
            ))}
          </div>
        </section>
      ))}
      <div className="de34s-dos">
        <button type="button" className="de34s-btn" onClick={onCorregir}>
          {accion[0]} <span lang="zh-CN">{accion[1]}</span>
        </button>
        <button type="button" className="de34s-btn lleno" onClick={() => conHueco[0] && onIr(conHueco[0].preguntas[0].key)}>
          Contestar <span lang="zh-CN">去作答</span>
        </button>
      </div>
    </HojaInferior>
  );
}

/** Confirmar algo que borra respuestas */
export function AvisoBorrar({ aviso, onCerrar }) {
  // Al cerrarse conserva el texto mientras dura la animación
  const ultimo = React.useRef(aviso);
  if (aviso) ultimo.current = aviso;
  const a = ultimo.current;
  return (
    <HojaInferior abierta={!!aviso} onCerrar={onCerrar} titulo={a?.titulo || ""} subtitulo={a?.tituloZh} className="de34s-hoja de34s-hoja-aviso">
      <p className="de34s-hoja-texto">
        {a?.texto} <span lang="zh-CN">{a?.textoZh}</span>
      </p>
      <div className="de34s-dos">
        <button type="button" className="de34s-btn" onClick={onCerrar}>
          Cancelar <span lang="zh-CN">取消</span>
        </button>
        <button type="button" className="de34s-btn lleno" onClick={() => { onCerrar(); a?.aceptar(); }}>
          {a?.accion} <span lang="zh-CN">{a?.accionZh}</span>
        </button>
      </div>
    </HojaInferior>
  );
}

/** Botón del mapa con lo que llevas hecho (barra del pulgar y barra de la tarea). accion: lo que además se hace desde el mapa */
export function BotonMapa({ hechas, total, onClick, accion }) {
  return (
    <button type="button" className="de34s-boton-mapa" onClick={onClick} aria-haspopup="dialog" aria-label={`Mapa de preguntas: ${hechas} de ${total} · 题目导航${accion ? `. Desde aquí: ${accion.join(" · ")}` : ""}`}>
      <LayoutGridIcon size={18} aria-hidden="true" />
      <b>
        {hechas}/{total}
      </b>
      {accion && <small>{accion[0]} <span lang="zh-CN">{accion[1]}</span></small>}
    </button>
  );
}

// Lo que se queda pegado arriba y puede tapar las preguntas (en PC, el texto y el audio van en otra columna)
const pegados = (sala) => [...sala.querySelectorAll(innerWidth < 1024 ? ".exs-marco-fila, .exs-tira, .sx-rollo, .exa-fijo" : ".exs-tira")].filter((el) => el.offsetHeight && getComputedStyle(el).position === "sticky");
/** Borde inferior de lo pegado, medido; queda también en --de34s-fijo (sin el scroll-padding de la página) para scroll-margin-top */
function medirFijo(sala) {
  const y = pegados(sala).reduce((max, el) => Math.max(max, (parseFloat(getComputedStyle(el).top) || 0) + el.offsetHeight), 0);
  const yaReservado = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; // el hueco de la barra de la app
  sala.style.setProperty("--de34s-fijo", `${Math.ceil(y - yaReservado)}px`);
  return y;
}

let soltarSalto = () => {}; // deja sin efecto los remates del salto anterior
/** Lleva a una pregunta y la deja entera por debajo de lo pegado; si no cabe, el texto fijo cede altura */
export function llevarAPregunta(el, alInstante) {
  const sala = el?.closest(".de34s");
  if (!sala) return;
  soltarSalto();
  const rollo = innerWidth < 1024 && sala.querySelector(".sx-rollo");
  if (rollo) {
    if (rollo.dataset.alto === "completo") rollo.querySelector(".exs-alto + .exs-alto")?.click(); // vuelve a media altura
    const barra = sala.querySelector(".de34s-barra")?.offsetHeight || 0;
    const libre = innerHeight - (parseFloat(getComputedStyle(rollo).top) || 0) - barra - el.offsetHeight - 34;
    sala.style.setProperty("--de34s-panel", `${Math.max(150, Math.round(libre))}px`);
    window.dispatchEvent(new Event("resize")); // el texto vuelve a cortarse al pie de una línea
  }
  const seco = alInstante || reducir();
  medirFijo(sala);
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: seco ? "auto" : "smooth", block: "start" });
  // Al llegar, lo pegado puede haber cambiado de alto (la barra de PC crece sin la cabecera): se vuelve a medir,
  // salvo que el alumno ya esté moviendo la página
  const rematar = () => {
    const falta = el.getBoundingClientRect().top - medirFijo(sala);
    if (el.isConnected && falta < 4) window.scrollBy({ top: falta - 10, behavior: "auto" });
  };
  const relojes = [...(seco ? [30, 150] : []), 900].map((ms) => window.setTimeout(rematar, ms));
  const mano = ["wheel", "touchstart", "keydown"];
  const soltar = () => {
    relojes.forEach(clearTimeout);
    window.removeEventListener("scrollend", rematar);
    mano.forEach((ev) => window.removeEventListener(ev, soltar));
  };
  soltarSalto = soltar;
  window.addEventListener("scrollend", rematar);
  mano.forEach((ev) => window.addEventListener(ev, soltar, { passive: true }));
  window.setTimeout(soltar, 1000);
}

/** Mientras el alumno se desplaza, la pregunta actual es la que tiene delante. saltando: ref con la hora del último salto */
export function usePreguntaALaVista(salaRef, activo, setActual, saltando) {
  React.useEffect(() => {
    if (!activo) return undefined;
    let cuadro = 0;
    const mirar = () => {
      cuadro = 0;
      const sala = salaRef.current;
      if (!sala || Date.now() - saltando.current < 1000) return;
      const borde = medirFijo(sala);
      const tarjetas = [...sala.querySelectorAll(".sx-q")];
      const caja = (el) => el.getBoundingClientRect();
      // Sirve la que enseña su enunciado: empieza por debajo de lo pegado y no asoma solo por el pie
      const entera = (el) => caja(el).top >= borde - 2 && caja(el).top < innerHeight - 150;
      setActual((clave) => {
        const deAhora = clave && tarjetas.find((el) => el.dataset.clave === clave);
        if (deAhora && entera(deAhora)) return clave;
        const delante = tarjetas.find(entera) || tarjetas.find((el) => caja(el).bottom > borde + 90); // ninguna entera: la que más se ve
        return delante && scrollY > 8 ? delante.dataset.clave : clave;
      });
    };
    const pedir = () => { cuadro ||= requestAnimationFrame(mirar); };
    pedir();
    window.addEventListener("scroll", pedir, { passive: true });
    return () => { cancelAnimationFrame(cuadro); window.removeEventListener("scroll", pedir); };
  }, [salaRef, activo, setActual, saltando]);
}
