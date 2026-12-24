// v34 · Examen: la prueba de la clase o de la unidad, la lectura con cultura y errores típicos, y las copias en papel.
import * as React from "react";
import { BotonTraduccion } from "../Traduccion.jsx";
import { BotonImprimir } from "../../impresion/BotonImprimir.jsx";
import { fuenteExamenUnidad } from "../../impresion/examenUnidad.js";
import { Segmentos } from "./PieSala.jsx";
import { perezosa } from "../../../lib/perezosa.js";

const ModuloJuegos = perezosa(() => import("../../../pages/modulo/ModuloJuegos.jsx"));
const ModuloExamen = perezosa(() => import("../../../pages/modulo/ModuloExamen.jsx"));
const ModuloDescubre = perezosa(() => import("../../../pages/modulo/ModuloDescubre.jsx"));

export function ImprimirExamen({ numero, clase, varias, titulo }) {
  return (
    <div className="un34u-imprimir">
      <h3>
        El examen en papel · <span lang="zh">纸质试卷</span>
      </h3>
      {varias && (
        <BotonImprimir
          className="secundario"
          fuente={fuenteExamenUnidad(numero, { clase, tituloClase: titulo })}
          title="Examen de la clase para imprimir · 打印本课小测"
          etiqueta={
            <span>
              Examen de la clase {clase} · <span lang="zh-CN">本课小测</span>
            </span>
          }
        />
      )}
      <BotonImprimir
        className="secundario"
        fuente={fuenteExamenUnidad(numero)}
        title="Examen de la unidad para imprimir · 打印单元考试"
        etiqueta={
          <span>
            Examen de la unidad · <span lang="zh-CN">单元考试</span>
          </span>
        }
      />
    </div>
  );
}

export function SalaExamen({ mod, plus, numero, clase, varias, titulo, parte, setParte, modoInicial, clasesHechas, cuaderno }) {
  // Los minijuegos de la unidad solo tienen enlace directo (?tab=juegos): quien llega por él ve su segmento
  const conJuegos = React.useRef(false);
  conJuegos.current ||= parte === "juegos";
  const opciones = [
    { id: "examen", es: "Examen", zh: "考试" },
    { id: "descubre", es: plus?.lectura ? "Lectura" : "Frases", zh: plus?.lectura ? "阅读与文化" : "常用句" },
    ...(conJuegos.current ? [{ id: "juegos", es: "Juegos", zh: "游戏" }] : []),
    { id: "imprimir", es: "En papel", zh: "打印" },
  ];
  return (
    <>
      <div className="un34u-herramientas">
        <Segmentos opciones={opciones} valor={parte} onCambio={setParte} etiqueta="Partes del examen · 考试部分" />
      </div>
      <React.Suspense fallback={<p className="un34u-cuerpo un34u-vacio">Cargando… · 加载中</p>}>
        {/* El examen trae su propio cuerpo y su pie: el botón de empezar nunca tapa las opciones */}
        {parte === "examen" ? (
          <ModuloExamen numero={numero} moduloId={mod.id} clase={varias ? clase : null} modoInicial={modoInicial} clasesHechas={clasesHechas} />
        ) : (
          <div className="un34u-cuerpo un34u-examen" key={parte}>
            {parte === "descubre" && <BotonTraduccion />}
            {parte === "descubre" && <ModuloDescubre key={`descubre-${clase}`} numero={numero} plus={plus} clase={clase} showChinese={false} />}
            {parte === "juegos" && <ModuloJuegos vocabulario={mod.vocabulario || []} moduloId={mod.id} />}
            {parte === "imprimir" && (
              <div className="un34u-papeles">
                <ImprimirExamen numero={numero} clase={clase} varias={varias} titulo={titulo} />
                {cuaderno}
              </div>
            )}
          </div>
        )}
      </React.Suspense>
    </>
  );
}
