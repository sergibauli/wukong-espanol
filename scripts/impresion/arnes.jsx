// Monta las vistas de impresión sueltas para comprobar.cjs (solo con el servidor de desarrollo; no forma parte de la app)
import * as React from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import VistaCuaderno from "/src/components/impresion/VistaCuaderno.jsx";
import VistaImpresion from "/src/components/impresion/VistaImpresion.jsx";
import * as g from "/src/lib/examGenerator.js";
import * as of from "/src/lib/oficial-loader.js";
import * as ex from "/src/lib/exams-loader.js";
import { fuenteExamenUnidad } from "/src/components/impresion/examenUnidad.js";
let raiz, d;
export async function montar(caso, opciones) {
  raiz?.unmount(); d?.remove();
  localStorage.setItem("wk_impresion_opciones", JSON.stringify(opciones));
  localStorage.setItem("wk_cuaderno_opciones", JSON.stringify(opciones));
  let Vista = VistaImpresion, fuente;
  if (caso.que === "cuaderno") {
    Vista = VistaCuaderno;
    const [modulo, plus] = await Promise.all([g.loadModule(caso.unidad), g.loadModulePlus(caso.unidad)]);
    fuente = { modulo, plus, nivel: g.moduleLevel(modulo), clase: caso.clase || "todas", modo: caso.modo };
  }
  if (caso.que === "oficial") fuente = { tipo: "oficial", nivel: caso.nivel, examen: await of.b(caso.nivel, caso.n) };
  if (caso.que === "practica") fuente = { tipo: "practica", examen: (await ex.l(caso.nivel))[caso.n] };
  if (caso.que === "unidad") fuente = await fuenteExamenUnidad(caso.unidad, { clase: caso.clase })();
  d = document.createElement("div"); document.body.append(d);
  raiz = createRoot(d);
  raiz.render(createPortal(<Vista fuente={fuente} onCerrar={() => {}} />, document.body));
}
