import * as React from "react";
import { createPortal } from "react-dom";
import { DownloadIcon, ListChecksIcon } from "lucide-react";
import "../../styles/impresion-boton.css";
import { useDescargaProtegida } from "./PuertaDescarga.jsx";
import { perezosa } from "../../lib/perezosa.js";

const VistaCuaderno = perezosa(() => import("./VistaCuaderno.jsx"));

/**
 * Banda «Cuaderno de la unidad» con los botones de descarga en PDF (toda la unidad, solo la clase actual o unos ejercicios como deberes).
 * Pide la contraseña de descargas antes de abrir la vista previa.
 */
export function BandaCuaderno({ modulo, plus, nivel, clase, varias }) {
  const [abierto, setAbierto] = React.useState(null);
  const cerrar = React.useCallback(() => setAbierto(null), []);
  const { pedir, puerta } = useDescargaProtegida();
  if (!modulo) return null;
  const abrir = (cual, modo) => pedir(() => setAbierto({ modulo, plus, nivel, clase: cual, modo }));
  return (
    <div className="cu-banda gm-no-adapt">
      {puerta}
      <span className="cu-banda-sello" translate="no" aria-hidden="true">
        册
      </span>
      <div className="cu-banda-txt">
        <b>
          Cuaderno de la unidad en PDF · <span lang="zh-CN">单元学习册</span>
        </b>
        <small>
          Teoría, vocabulario, diálogos, ejercicios y solucionario, listo para imprimir. <span lang="zh-CN">语法、词汇、对话、练习和答案，可直接打印。</span>
        </small>
      </div>
      <button type="button" className="ip-boton" onClick={() => abrir("todas")}>
        <DownloadIcon size={18} aria-hidden="true" />
        <span>
          Toda la unidad · <span lang="zh-CN">整个单元</span>
        </span>
      </button>
      {varias && (
        <button type="button" className="ip-boton secundario" onClick={() => abrir(clase)}>
          <DownloadIcon size={18} aria-hidden="true" />
          <span>
            Clase {clase} · <span lang="zh-CN">第{clase}课</span>
          </span>
        </button>
      )}
      <button type="button" className="ip-boton secundario" onClick={() => abrir(clase || "todas", "deberes")}>
        <ListChecksIcon size={18} aria-hidden="true" />
        <span>
          Elegir deberes · <span lang="zh-CN">布置作业</span>
        </span>
      </button>
      {abierto &&
        createPortal(
          <React.Suspense fallback={<div className="ip-capa-cargando" role="status">学习册 · …</div>}>
            <VistaCuaderno fuente={abierto} onCerrar={cerrar} />
          </React.Suspense>,
          document.body,
        )}
    </div>
  );
}

export default BandaCuaderno;
