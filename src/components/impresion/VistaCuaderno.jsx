import * as React from "react";
import { crearCuaderno } from "./cuadernoUnidad.js";
import { libroCuaderno } from "./cuerpoCuaderno.jsx";
import Taller from "./Taller.jsx";
import { useOpciones, OPCION_PAPEL, OPCION_TINTA } from "./opciones.js";
import { clasesDe } from "../../lib/clases.js";

// Vista previa e impresión del cuaderno de una unidad, de una clase o de unos deberes (ver Taller.jsx).
const OPCIONES_DEF = { zh: true, ejercicios: true, lineas: true, soluciones: true, solDeberes: false, ahorrarPapel: false, ahorrarTinta: false };
const OPCIONES = [
  OPCION_PAPEL,
  OPCION_TINTA,
  { k: "ejercicios", es: "Ejercicios de cada clase", zh: "每课练习", d: "Una selección de cada tipo", solo: "completo" },
  { k: "soluciones", es: "Solucionario al final", zh: "参考答案", d: "Respuestas en hoja aparte", solo: "completo" },
  { k: "solDeberes", es: "Solucionario de lo elegido", zh: "所选练习答案", d: "En hoja aparte, para el profesor", solo: "deberes" },
  { k: "lineas", es: "Espacio para escribir", zh: "书写横线", d: "Líneas para responder" },
  { k: "zh", es: "Traducciones al chino", zh: "中文翻译", d: "Explicaciones y diálogos bilingües" },
];

/** fuente = { modulo, plus, nivel, clase: número | "todas", modo?: "deberes" } */
export default function VistaCuaderno({ fuente, onCerrar }) {
  const [opciones, cambiar] = useOpciones("wk_cuaderno_opciones", OPCIONES_DEF);
  const [modo, setModo] = React.useState(fuente.modo || "completo");
  const [clase, setClase] = React.useState(fuente.clase || "todas");
  const clases = React.useMemo(() => clasesDe(fuente.modulo?.numero), [fuente.modulo]);
  const deberes = modo === "deberes";
  // En los deberes se elige entre los ejercicios de todas las clases
  const doc = React.useMemo(() => crearCuaderno({ ...fuente, clase: deberes ? "todas" : clase }), [fuente, clase, deberes]);
  const { zh, lineas, ejercicios } = opciones;
  const libro = React.useMemo(() => (doc ? libroCuaderno(doc, { zh, lineas, ejercicios, deberes }) : null), [doc, zh, lineas, ejercicios, deberes]);

  const elegirClase = clases.length > 1 && (
    <>
      <h2 className="ip-h">
        Contenido <span lang="zh-CN">内容</span>
      </h2>
      <div className="ip-clases" role="group" aria-label="Contenido · 内容">
        {[{ n: "todas", titulo: "Toda la unidad", zh: "整个单元" }, ...clases.map((c) => ({ n: c.n, titulo: `Clase ${c.n}`, zh: `第${c.n}课`, sub: c.titulo }))].map((op) => (
          <button key={op.n} type="button" aria-pressed={clase === op.n} onClick={() => setClase(op.n)}>
            <b>
              {op.titulo} <span lang="zh-CN">{op.zh}</span>
            </b>
            {op.sub && <small>{op.sub}</small>}
          </button>
        ))}
      </div>
    </>
  );
  return (
    <Taller
      libro={libro}
      error={doc ? "" : "No se ha podido preparar el cuaderno · 无法生成学习册"}
      opciones={opciones}
      cambiar={cambiar}
      opcionesPosibles={OPCIONES}
      modo={modo}
      setModo={setModo}
      extraPanel={elegirClase}
      onCerrar={onCerrar}
      etiqueta={["Imprimir cuaderno", "打印学习册"]}
    />
  );
}
