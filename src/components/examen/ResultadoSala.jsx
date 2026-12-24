import * as React from "react";
import { ArrowRightIcon, CheckIcon, RotateCcwIcon, SearchCheckIcon } from "lucide-react";
import { Link } from "react-router";
import { Objeto } from "../tres/index.jsx";
import { esperaSello } from "../tres/esperasSecciones.jsx";
import { PRUEBAS_SX, reducirMovimiento } from "./SalaExamen.jsx";
import { CasillaPregunta } from "./MapaSala.jsx";
import { SelloFijo } from "./SelloFijo.jsx";

const PiezaSello = React.lazy(() => import("../tres/ObjetoSello.jsx"));

// Resultado de un examen: el sello de jade cae sobre el papel con la nota real y, debajo, cada fallo a un toque.
const juntar = (lista) => lista.join(", ").replace(/, ([^,]*)$/, (_t, x) => ` y ${/^[A-Z]/.test(lista[0]) ? x.toLowerCase() : x}`);
const numero = (v) => v.toFixed(1).replace(".", ",").replace(",0", "");

/** Sello con la nota tallada, la misma cifra que el titular. caer: baja solo en cuanto está listo y golpea a los 0,7 s;
    si no, el papel ya sale sellado. */
function SelloNota({ texto, leido, apto, caer, onGolpe, onFallo }) {
  const caja = React.useRef(null);
  const avisar = React.useRef(null);
  avisar.current = { onGolpe, onFallo };
  React.useEffect(() => {
    if (!caer) return undefined;
    const boton = caja.current?.querySelector(".tres");
    if (!boton) return undefined;
    let reloj = 0;
    let hecho = false;
    const soltar = () => {
      if (hecho || !boton.matches(".listo, .fallo")) return;
      hecho = true;
      ojo.disconnect();
      if (boton.matches(".fallo")) return avisar.current.onFallo();
      boton.click(); // ya en el aire cuando termina de aparecer sobre el papel
      reloj = setTimeout(() => avisar.current.onGolpe(), 720);
    };
    const ojo = new MutationObserver(soltar);
    ojo.observe(boton, { attributes: true, attributeFilter: ["class"] });
    soltar();
    return () => { ojo.disconnect(); clearTimeout(reloj); };
  }, [caer]);
  return (
    <div ref={caja} className="de34s-sello">
      <Objeto
        Pieza={PiezaSello}
        clase="sello"
        valores={{ probabilidad: apto ? 100 : 0, umbral: 100, estampado: !caer, texto, dorado: apto }}
        etiqueta={`Sello con tu nota: ${leido}. ${apto ? "Apto · 合格" : "Sigue así · 加油"}. Pulsa para volver a estamparlo · 点击再次盖章`}
        espera={esperaSello(texto, apto, !caer)}
        alternativa={<SelloFijo texto={texto} apto={apto} sellado={!caer} />}
      />
    </div>
  );
}

// La nota sale con el golpe del sello y, si el 3D tarda en llegar, a los 0,85 s sin esperarlo
const ESPERA_NOTA = 850;

function Cabecera({ texto, apto, estampar, titulo, tituloZh, que, cifra, de, pie, pieZh, children }) {
  const haySello = texto !== null;
  const [caer] = React.useState(() => haySello && !!estampar && !reducirMovimiento());
  const [nota, setNota] = React.useState(!caer);
  const [golpe, setGolpe] = React.useState(false);
  React.useEffect(() => {
    if (nota) return undefined;
    const reloj = setTimeout(() => setNota(true), ESPERA_NOTA);
    return () => clearTimeout(reloj);
  }, [nota]);
  return (
    <div className="de34s-nota" data-nota={nota ? (caer ? "entra" : "fija") : "espera"} data-golpe={golpe} data-apto={apto} data-sello={haySello}>
      {haySello && <SelloNota key={texto} texto={texto} leido={`${cifra} ${de}`} apto={apto} caer={caer} onGolpe={() => (setGolpe(true), setNota(true))} onFallo={() => setNota(true)} />}
      <div className="de34s-nota-texto">
        <h2>
          {titulo} <span lang="zh-CN">{tituloZh}</span>
        </h2>
        {cifra !== null && (
          <p className="de34s-cifra">
            {que && <small>{que[0]} <span lang="zh-CN">{que[1]}</span></small>}
            <b>{cifra}</b> <span>{de}</span>
          </p>
        )}
        <p className="de34s-nota-pie">
          {pie} <span lang="zh-CN">{pieZh}</span>
        </p>
        <div className="de34s-nota-acciones">{children}</div>
      </div>
    </div>
  );
}

function TareasCorregidas({ tareas, onIr }) {
  return (
    <ul className="de34s-tareas">
      {tareas.map((t) => {
        const bien = t.preguntas.filter((p) => p.estado === "ok").length;
        const limpia = bien === t.preguntas.length;
        return (
          <li key={t.num} data-limpia={limpia}>
            <p>
              <b>{t.nombre || `Tarea ${t.num}`}</b> {!t.nombre && <span lang="zh-CN">任务{t.num}</span>}
              <em>
                {limpia && <CheckIcon size={16} strokeWidth={3} aria-hidden="true" />}
                {bien}/{t.preguntas.length}
              </em>
            </p>
            <div className="de34s-casillas">
              {t.preguntas.map((p) => (
                <CasillaPregunta key={p.key} num={p.num} estado={p.estado} onClick={() => onIr(p.key)} />
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Prueba({ num, puntos, detalle, detalleZh, tareas, onIr, onPrueba, accion }) {
  const c = PRUEBAS_SX[num];
  return (
    <section className="de34s-prueba" data-hecha={puntos !== null} data-larga={!!tareas && puntos !== null}>
      <header>
        <span className="exs-glifo" aria-hidden="true" translate="no">{c.glifo}</span>
        <h3>
          {c.es} <span lang="zh-CN">{c.zh}</span>
          <small>
            {detalle} <span lang="zh-CN">{detalleZh}</span>
          </small>
        </h3>
        {puntos !== null && (
          <p className="de34s-puntos">
            <b>{numero(puntos)}</b> / 25
          </p>
        )}
        {(puntos === null || !tareas) && (
          <button type="button" className="de34s-btn" onClick={() => onPrueba(num)}>
            {accion[0]} <span lang="zh-CN">{accion[1]}</span>
          </button>
        )}
      </header>
      {tareas && puntos !== null && <TareasCorregidas tareas={tareas} onIr={onIr} />}
    </section>
  );
}

function Grupo({ nombre, nombreZh, valor, minimo, falta }) {
  const pasa = valor !== null && valor >= minimo;
  return (
    <div className="de34s-grupo" data-estado={falta.length ? "falta" : pasa ? "pasa" : "no"}>
      <p>
        <span>{nombre} <span lang="zh-CN">{nombreZh}</span></span>
        <b>{valor === null ? "—" : numero(valor)} / 50</b>
      </p>
      <div className="de34s-grupo-barra" aria-hidden="true">
        <i style={{ transform: `scaleX(${valor === null ? 0 : Math.min(1, valor / 50)})` }} />
        <span style={{ left: `${(minimo / 50) * 100}%` }} />
      </div>
      <small>
        {falta.length ? (
          <>
            <span className="de34s-linea">Mínimo {minimo} puntos <span lang="zh-CN">及格线{minimo}分</span></span>
            <span className="de34s-linea">Por hacer: {falta.map((n) => PRUEBAS_SX[n].es.toLowerCase()).join(" y ")} <span lang="zh-CN">待完成：{falta.map((n) => PRUEBAS_SX[n].zh).join("、")}</span></span>
          </>
        ) : pasa ? (
          <>Supera el mínimo de {minimo} <span lang="zh-CN">已达到{minimo}分</span></>
        ) : (
          <>Te faltan {numero(minimo - valor)} puntos para {minimo} <span lang="zh-CN">距及格还差{numero(minimo - valor)}分</span></>
        )}
      </small>
    </div>
  );
}

/**
 * Resultado de un modelo oficial. pruebas: [{ num, puntos (null si falta), empezada, bien, total, tareas }], en orden 1–4.
 * apto: true | false, y null mientras falte alguna de las cuatro pruebas (entonces nunca se habla de aprobar).
 */
export function ResultadoOficial({ pruebas, grupo1, grupo2, minimo, apto, estampar, porTiempo, onIr, onPrueba, onFallos, otroModelo, onRepetir, children }) {
  const hechas = pruebas.filter((p) => p.puntos !== null);
  const faltan = pruebas.filter((p) => p.puntos === null || p.parcial);
  const suma = hechas.reduce((s, p) => s + p.puntos, 0);
  const pct = hechas.length ? Math.round((suma / (hechas.length * 25)) * 100) : null;
  const fallos = pruebas.filter((p) => p.num <= 2 && p.puntos !== null).flatMap((p) => p.tareas.flatMap((t) => t.preguntas)).filter((q) => q.estado !== "ok");
  const blancos = fallos.filter((q) => q.estado === "nada").length;
  const malas = fallos.length - blancos;
  const queRevisar = [malas && `${malas} ${malas === 1 ? "fallo" : "fallos"}`, blancos && `${blancos} en blanco`].filter(Boolean).join(" · ");
  // Con menos de cuatro pruebas, la cifra dice de cuáles es
  const que = hechas.length && hechas.length < 4 ? [juntar(hechas.map((p) => PRUEBAS_SX[p.num].es)), hechas.map((p) => PRUEBAS_SX[p.num].zh).join("、")] : null;
  const siguiente = faltan[0];
  const nombres = juntar(faltan.map((p) => PRUEBAS_SX[p.num].es.toLowerCase()));
  const nombresZh = faltan.map((p) => PRUEBAS_SX[p.num].zh).join("、");
  const cab = apto === true ? ["Apto en este modelo", "本卷合格"] : apto === false ? ["Todavía no llegas al apto", "暂未合格"] : pct === null ? ["Aún no hay nota", "暂无成绩"] : ["Nota provisional", "暂定成绩"];
  const pie =
    apto !== null
      ? [`Escrita y oral van con la corrección automática: es una estimación. Hacen falta ${minimo} puntos en cada grupo.`, `写作与口语为自动批改估分；每组至少${minimo}分。`]
      : pct === null
        ? ["Corrige una prueba y verás aquí tus puntos y tus fallos.", "批改任意一项后，这里会显示得分和错题。"]
        : [`${porTiempo ? "Se acabó el tiempo. " : ""}Falta ${nombres}: hasta entonces no se puede saber si apruebas.`, `${porTiempo ? "时间到。" : ""}还差${nombresZh}，暂时无法判断是否合格。`];
  const detalle = (p) =>
    p.num <= 2
      ? p.puntos === null
        ? [`${p.respondidas} de ${p.total} respondidas`, "已答"]
        : [`${p.bien} de ${p.total} aciertos`, "答对"]
      : p.puntos === null
        ? ["Pide la corrección en cada tarea", "请逐项提交批改"]
        : [p.parcial ? `Corregidas ${p.corregidas} de ${p.total} tareas` : "Estimación automática", p.parcial ? "部分已批改" : "自动估分"];
  const enlaceModelo = (clase) => (
    <Link to={otroModelo} className={`de34s-btn ${clase}`}>
      Otro modelo <span lang="zh-CN">换一套</span> {clase === "oro" && <ArrowRightIcon size={18} aria-hidden="true" />}
    </Link>
  );
  return (
    <div className="de34s-resultado gm-no-adapt">
      <Cabecera texto={pct === null ? null : hechas.length === 4 ? numero(suma) : `${numero(suma)}/${hechas.length * 25}`} apto={apto === true} estampar={estampar} titulo={cab[0]} tituloZh={cab[1]} que={que} cifra={pct === null ? null : numero(suma)} de={`/ ${hechas.length * 25} puntos`} pie={pie[0]} pieZh={pie[1]}>
        {siguiente && (
          <button type="button" className="de34s-btn oro" onClick={() => onPrueba(siguiente.num)}>
            {pct === null && !pruebas.some((p) => p.respondidas) ? "Empezar" : "Seguir"}: {PRUEBAS_SX[siguiente.num].es} <span lang="zh-CN">{PRUEBAS_SX[siguiente.num].zh}</span> <ArrowRightIcon size={18} aria-hidden="true" />
          </button>
        )}
        {apto === true && enlaceModelo("oro")}
        {fallos.length > 0 && (
          <button type="button" className={`de34s-btn ${siguiente || apto ? "claro" : "oro"}`} onClick={onFallos}>
            <SearchCheckIcon size={18} aria-hidden="true" /> Revisar {queRevisar} <span lang="zh-CN">看错题</span>
          </button>
        )}
        {apto === false && enlaceModelo(fallos.length ? "claro medio" : "oro")}
        {apto !== null && (
          <button type="button" className={`de34s-btn claro ${apto ? "" : "medio"}`} onClick={onRepetir}>
            <RotateCcwIcon size={17} aria-hidden="true" /> Repetir <span lang="zh-CN">再做一遍</span>
          </button>
        )}
      </Cabecera>
      <div className="de34s-grupos">
        <Grupo nombre="Lectura y escrita" nombreZh="阅读与写作" valor={grupo1} minimo={minimo} falta={faltan.map((p) => p.num).filter((n) => n % 2)} />
        <Grupo nombre="Auditiva y oral" nombreZh="听力与口语" valor={grupo2} minimo={minimo} falta={faltan.map((p) => p.num).filter((n) => n % 2 === 0)} />
      </div>
      <div className="de34s-pruebas">
        {pruebas.map((p) => {
          const [d, z] = detalle(p);
          return <Prueba key={p.num} num={p.num} puntos={p.puntos} detalle={d} detalleZh={z} tareas={p.num <= 2 ? p.tareas : null} onIr={onIr} onPrueba={onPrueba} accion={p.puntos !== null ? ["Ver", "查看"] : p.respondidas ? ["Seguir", "继续"] : ["Hacer", "去做"]} />;
        })}
      </div>
      {children}
    </div>
  );
}

/** Resultado de un examen de práctica. partes: [{ id, es, zh, nota (0–100 o null), preguntas? }] */
export function ResultadoPractica({ partes, onIr, onParte, children }) {
  const hechas = partes.filter((p) => p.nota !== null);
  const faltan = partes.filter((p) => p.nota === null);
  const media = hechas.length ? Math.round(hechas.reduce((s, p) => s + p.nota, 0) / hechas.length) : null;
  const siguiente = faltan[0];
  return (
    <div className="de34s-resultado gm-no-adapt">
      <Cabecera
        texto={media === null ? null : String(media)} apto={false} estampar
        titulo={media === null ? "Aún no hay nota" : faltan.length ? "Nota provisional" : "Práctica terminada"}
        tituloZh={media === null ? "暂无成绩" : faltan.length ? "暂定成绩" : "练习完成"}
        cifra={media} de="/ 100 de media"
        pie={`${hechas.length} de ${partes.length} partes hechas. Es una práctica: no equivale a la nota del DELE.`}
        pieZh={`已完成 ${hechas.length}/${partes.length} 部分。练习分数不等于DELE成绩。`}
      >
        {siguiente && (
          <button type="button" className="de34s-btn oro" onClick={() => onParte(siguiente.id)}>
            Seguir: {siguiente.es} <span lang="zh-CN">{siguiente.zh}</span> <ArrowRightIcon size={18} aria-hidden="true" />
          </button>
        )}
      </Cabecera>
      <div className="de34s-pruebas">
        {partes.map((p) => (
          <section key={p.id} className="de34s-prueba" data-hecha={p.nota !== null} data-larga={p.nota !== null && !!p.preguntas}>
            <header>
              <h3>{p.es} <span lang="zh-CN">{p.zh}</span>{p.nota === null && <small>Sin hacer <span lang="zh-CN">未完成</span></small>}</h3>
              {p.nota !== null && <p className="de34s-puntos"><b>{p.nota}</b> / 100</p>}
              {(p.nota === null || !p.preguntas) && (
                <button type="button" className="de34s-btn" onClick={() => onParte(p.id)}>
                  {p.nota === null ? "Hacer" : "Ver"} <span lang="zh-CN">{p.nota === null ? "去做" : "查看"}</span>
                </button>
              )}
            </header>
            {p.nota !== null && p.preguntas && <TareasCorregidas tareas={[{ num: 1, nombre: "Preguntas · 题目", preguntas: p.preguntas }]} onIr={(k) => onIr(p.id, k)} />}
          </section>
        ))}
      </div>
      {children}
    </div>
  );
}
