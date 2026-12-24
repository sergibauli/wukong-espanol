import * as React from "react";
import { crearDocumento } from "./modeloImpresion.js";
import { libroExamen } from "./cuerpoExamen.jsx";
import Taller from "./Taller.jsx";
import { useOpciones, OPCION_PAPEL, OPCION_TINTA } from "./opciones.js";

// Vista previa de impresión de cualquier examen de la plataforma (ver modeloImpresion.js y Taller.jsx).
const OPCIONES_DEF = { hoja: true, soluciones: true, zh: true, lineas: true, transcripciones: false, solDeberes: false, ahorrarPapel: false, ahorrarTinta: false };
const OPCIONES = [
  OPCION_PAPEL,
  OPCION_TINTA,
  { k: "hoja", es: "Hoja de respuestas", zh: "学生答题卡", d: "Círculos para rellenar", solo: "completo" },
  { k: "soluciones", es: "Solucionario al final", zh: "参考答案", d: "Claves y modelos en hoja aparte", solo: "completo" },
  { k: "solDeberes", es: "Solucionario de lo elegido", zh: "所选练习答案", d: "En hoja aparte, para el profesor", solo: "deberes" },
  { k: "transcripciones", es: "Transcripciones de audio", zh: "听力原文", d: "Los guiones de la audición", solo: "completo" },
  { k: "lineas", es: "Espacio para escribir", zh: "书写横线", d: "Líneas en la escritura y el oral" },
  { k: "zh", es: "Traducciones al chino", zh: "中文翻译", d: "Títulos e instrucciones bilingües" },
];

export default function VistaImpresion({ fuente, onCerrar }) {
  const [doc, setDoc] = React.useState(null);
  const [error, setError] = React.useState("");
  const [opciones, cambiar] = useOpciones("wk_impresion_opciones", OPCIONES_DEF);
  const [modo, setModo] = React.useState("completo");

  React.useEffect(() => {
    let vivo = true;
    const fallo = () => vivo && setError("No se ha podido preparar el examen · 无法生成试卷");
    Promise.resolve(typeof fuente === "function" ? fuente() : fuente)
      .then((f) => {
        const d = crearDocumento(f);
        if (!d) fallo();
        else if (vivo) setDoc(d);
      })
      .catch(fallo);
    return () => {
      vivo = false;
    };
  }, [fuente]);

  const { zh, lineas, hoja, transcripciones } = opciones;
  const libro = React.useMemo(() => (doc ? libroExamen(doc, { zh, lineas, hoja, transcripciones }) : null), [doc, zh, lineas, hoja, transcripciones]);
  return <Taller libro={libro} error={error} opciones={opciones} cambiar={cambiar} opcionesPosibles={OPCIONES} modo={modo} setModo={setModo} onCerrar={onCerrar} etiqueta={["Imprimir examen", "打印试卷"]} />;
}
