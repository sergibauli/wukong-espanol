import * as React from "react";
import { ArrowRightIcon } from "lucide-react";
import { Link } from "react-router";
import { PRUEBAS_SX } from "../SalaExamen.jsx";
import { leerFicha, resumenFicha } from "../../../lib/practica.js";
import { Zh } from "./Marco.jsx";

// «Qué te conviene ahora»: sale de las respuestas de este examen, nunca de una suposición.
// Tres consejos como mucho: lo que falta para aprobar, lo más flojo de este examen y un simulacro de esa destreza.

const SECCION = { 1: "lectura", 2: "audicion", 3: "escritura", 4: "monologo" };
const NOMBRE = { 1: "lectura", 2: "auditiva", 3: "escrita", 4: "oral" };
const BIEN = 0.8; // de aquí en adelante, no hace falta entrenar
const SIMULACROS = 50;

/** El primer simulacro del nivel que tiene esa destreza sin terminar */
function simulacroPara(nivel, seccion) {
  for (let id = 1; id <= SIMULACROS; id += 1) {
    const ficha = leerFicha(nivel, id);
    if (!ficha || resumenFicha(ficha).find((x) => x.id === seccion)?.estado !== "hecha") return id;
  }
  return null;
}

/** Los puntos que faltan en un grupo, dichos en aciertos de su prueba de preguntas; null si no se alcanza solo con ella */
export function aciertosQueFaltan(prueba, falta) {
  if (!prueba?.total || falta <= 0) return null;
  const n = Math.ceil((falta * prueba.total) / 25 - 1e-9);
  return n <= prueba.total - prueba.bien ? n : null;
}

export function Plan({ nivel, pruebas, grupos, minimo, apto, onIr, onPrueba }) {
  const consejos = [];
  const corregidas = pruebas.filter((p) => p.puntos !== null);
  const grupoDe = (p) => grupos[(p.num - 1) % 2];
  const cortos = grupos.map((valor, i) => ({ num: i + 1, falta: valor === null ? 0 : minimo - valor })).filter((x) => x.falta > 0);

  // Solo si las preguntas bastan en todos los grupos cortos: decir uno y callar el otro engañaría
  if (apto === false) {
    const faltan = cortos.map((x) => ({ ...x, n: aciertosQueFaltan(pruebas.find((p) => p.num === x.num), x.falta) }));
    if (faltan.length && faltan.every((x) => x.n)) {
      consejos.push({
        glifo: "进",
        es: `Para llegar a ${minimo}: ${faltan.map(({ num, n }, i) => `${n}${i ? "" : n === 1 ? " acierto más" : " aciertos más"} en ${NOMBRE[num]}`).join(" y ")}`,
        zh: `再答对${faltan.map(({ num, n }) => `${PRUEBAS_SX[num].zh}${n}题`).join("、")}，即可达到${minimo}分`,
      });
    }
  }

  // La prueba con menos puntos; con un no apto, dentro de los grupos que no llegan
  const candidatas = apto === false ? corregidas.filter((p) => grupoDe(p) < minimo) : corregidas;
  const baja = [...candidatas].sort((a, b) => a.puntos - b.puntos)[0];
  if (baja && baja.num > 2 && baja.puntos < 25 * BIEN) {
    const c = PRUEBAS_SX[baja.num];
    consejos.push({
      glifo: c.glifo, es: `Lee la corrección de la ${NOMBRE[baja.num]}`, zh: `查看${c.zh}批改`,
      dato: `${baja.puntos.toFixed(1).replace(".", ",").replace(",0", "")} de 25: tu prueba más baja`, datoZh: "得分最低",
      onClick: () => onPrueba(baja.num),
    });
  } else if (baja && baja.num <= 2) {
    const floja = baja.tareas.map((t) => ({ t, bien: t.preguntas.filter((x) => x.estado === "ok").length, de: t.preguntas.length })).sort((a, b) => a.bien / a.de - b.bien / b.de)[0];
    if (floja && floja.bien < floja.de) {
      const c = PRUEBAS_SX[baja.num];
      consejos.push({
        glifo: c.glifo, es: `Repasa la tarea ${floja.t.num} de ${NOMBRE[baja.num]}`, zh: `复习${c.zh}任务${floja.t.num}`,
        dato: `${floja.bien} de ${floja.de}: la que menos has acertado`, datoZh: "正确率最低",
        onClick: () => onIr(floja.t.preguntas.find((x) => x.estado !== "ok").key),
      });
    }
  }
  if (baja && baja.puntos < 25 * BIEN) {
    const id = simulacroPara(nivel, SECCION[baja.num]);
    if (id) {
      consejos.push({
        glifo: "练", es: `Entrena la ${NOMBRE[baja.num]} con otro tema`, zh: `换个主题练${PRUEBAS_SX[baja.num].zh}`,
        dato: `Práctica ${nivel} · Simulacro ${id}`, datoZh: `模拟题${id}`,
        a: `/examenes/${nivel}/${id}?p=${SECCION[baja.num]}`,
      });
    }
  }
  if (!consejos.length) return null;
  return (
    <section className="pr36-plan" aria-label="Qué te conviene ahora · 下一步">
      <h3>Qué te conviene ahora <Zh>下一步</Zh></h3>
      <ul>
        {consejos.map((x) => {
          const dentro = (
            <>
              <i aria-hidden="true" lang="zh-CN" translate="no">{x.glifo}</i>
              <span>
                <b>{x.es}</b> <Zh>{x.zh}</Zh>
                {x.dato && <small>{x.dato} <Zh>{x.datoZh}</Zh></small>}
              </span>
              {(x.a || x.onClick) && <ArrowRightIcon size={20} aria-hidden="true" />}
            </>
          );
          return <li key={x.es}>{x.a ? <Link to={x.a}>{dentro}</Link> : x.onClick ? <button type="button" onClick={x.onClick}>{dentro}</button> : <div>{dentro}</div>}</li>;
        })}
      </ul>
    </section>
  );
}
