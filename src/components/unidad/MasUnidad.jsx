// v34 · Lo secundario de la unidad: qué falta para cerrar la clase, el cuaderno en PDF, el examen en papel y las unidades vecinas.
import * as React from "react";
import { Link } from "react-router";
import { ChevronLeftIcon, ChevronRightIcon, CheckIcon, FlagIcon } from "lucide-react";
import { BandaCuaderno } from "../impresion/BotonCuaderno.jsx";
import { ImprimirExamen } from "./salas/SalaExamen.jsx";

export function MasUnidad({ numero, nivel, modCompleto, plusCompleto, clase, varias, info, estado, siguiente, prev, next, onIrClase, onExamen }) {
  const hecha = estado.completada;
  return (
    <div className="un34u-mas gm-no-adapt">
      <section className={`un34u-fin ${hecha ? "hecha" : ""}`} id="u-fin-clase">
        {hecha ? <CheckIcon size={26} strokeWidth={3} aria-hidden="true" /> : <FlagIcon size={24} aria-hidden="true" />}
        <div>
          <h3>{hecha ? `¡Clase ${estado.n} completada!` : `Para terminar la clase ${estado.n}`}</h3>
          <p>
            {hecha ? (siguiente ? `Sigue con la clase ${siguiente.n}: ${siguiente.titulo}.` : "Demuestra lo aprendido con el examen de la unidad.") : `Haz sus 5 lecciones (${estado.hechas}/5) o aprueba su examen corto con 80 o más.`}
            <span lang="zh">{hecha ? (siguiente ? `本课已完成，继续第${siguiente.n}课：${siguiente.tituloChino}` : "本单元课程已完成，去参加单元考试吧。") : "完成5个小练习，或本课小测达到80分。"}</span>
          </p>
        </div>
        {siguiente && hecha ? (
          <button type="button" className="un34u-btn claro" onClick={() => onIrClase(siguiente.n)}>
            <span>
              <b>Clase {siguiente.n}</b>
            </span>
            <ChevronRightIcon size={20} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="un34u-btn claro" onClick={onExamen}>
            <span>
              <b>{hecha || !varias ? "Examen de la unidad" : "Examen de la clase"}</b>
            </span>
            <ChevronRightIcon size={20} aria-hidden="true" />
          </button>
        )}
      </section>
      <BandaCuaderno modulo={modCompleto} plus={plusCompleto} nivel={nivel} clase={clase} varias={varias} />
      <ImprimirExamen numero={numero} clase={clase} varias={varias} titulo={info?.titulo} />
      <nav className="un34u-vecinas" aria-label="Otras unidades · 其他单元">
        {prev && (
          <Link to={`/modulos/modulo-${prev.numero}`}>
            <ChevronLeftIcon size={22} aria-hidden="true" />
            <span>
              <small>Unidad {prev.numero}</small>
              <b>{prev.titulo.split(" - ")[0]}</b>
            </span>
          </Link>
        )}
        {next && (
          <Link to={`/modulos/modulo-${next.numero}`} className="sig">
            <span>
              <small>Unidad {next.numero}</small>
              <b>{next.titulo.split(" - ")[0]}</b>
            </span>
            <ChevronRightIcon size={22} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
