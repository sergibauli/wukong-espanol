import * as React from "react";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { Objeto } from "../tres/index.jsx";
import { esperaSello } from "../tres/esperasSecciones.jsx";
import { reducirMovimiento } from "./SalaExamen.jsx";
import { CasillaPregunta } from "./MapaSala.jsx";
import { SelloFijo } from "./SelloFijo.jsx";

const PiezaSello = React.lazy(() => import("../tres/ObjetoSello.jsx"));

// Resultado de un examen de práctica (el de los oficiales es nueva/Edicto.jsx): el sello de jade cae sobre el papel con la nota real y, debajo, cada fallo a un toque.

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
