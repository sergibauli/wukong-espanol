import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ChevronRightIcon, RotateCcwIcon } from "lucide-react";
import "../../styles/v34-dele-sala.css";

const NIVELES = ["A1", "A2", "B1", "B2"];

/**
 * El examen pedido no está (o no ha cargado): se dice cuál y se ofrecen otros del mismo nivel.
 * cargar(nivel) → [{ id, tema }] · rutaExamen(id) · rutaNivel(nivel) · onReintentar: solo si falló la conexión
 */
export function ExamenNoExiste({ numero, nivel, nivelValido, cargar, rutaExamen, rutaNivel, onReintentar }) {
  const [otros, setOtros] = React.useState([]);
  React.useEffect(() => {
    if (!nivelValido) return undefined;
    let vivo = true;
    cargar(nivel).then((l) => vivo && setOtros(l.slice(0, 6)), () => {});
    return () => { vivo = false; };
  }, [nivel, nivelValido, cargar]);
  return (
    <div className="de34s-nada gm-no-adapt">
      <div className="de34s-nada-cab" role="alert">
        <span className="de34s-pliego" aria-hidden="true" translate="no">
          <b>{String(numero).slice(0, 5)}</b>
          <i>{onReintentar ? "断" : "无此卷"}</i>
        </span>
        <div>
          <h1>
            {onReintentar ? "No se ha podido abrir el examen" : "Este examen no existe"} <span lang="zh-CN">{onReintentar ? "试卷加载失败" : "没有这份试卷"}</span>
          </h1>
          <p>
            {onReintentar ? "Revisa la conexión y vuelve a intentarlo." : nivelValido ? `En ${nivel} no hay ninguno con el número ${numero}.` : `«${nivel}» no es un nivel del DELE.`}{" "}
            <span lang="zh-CN">{onReintentar ? "请检查网络后重试。" : nivelValido ? `${nivel} 级别没有编号为 ${numero} 的试卷。` : "没有这个级别。"}</span>
          </p>
          <div className="de34s-nota-acciones">
            {onReintentar && (
              <button type="button" className="de34s-btn oro" onClick={onReintentar}>
                <RotateCcwIcon size={18} aria-hidden="true" /> Reintentar <span lang="zh-CN">重试</span>
              </button>
            )}
            {nivelValido && (
              <Link to={rutaNivel(nivel)} className={`de34s-btn ${onReintentar ? "claro" : "oro"}`}>
                <ArrowLeftIcon size={18} aria-hidden="true" /> Todos los de {nivel} <span lang="zh-CN">{nivel}全部试卷</span>
              </Link>
            )}
          </div>
        </div>
      </div>
      {otros.length > 0 && (
        <section>
          <h2>
            Abre uno de estos <span lang="zh-CN">可以做这些</span>
          </h2>
          <ul className="de34s-otros">
            {otros.map((m) => (
              <li key={m.id}>
                <Link to={rutaExamen(m.id)}>
                  <b>{m.id}</b>
                  <span>{m.tema}</span>
                  <ChevronRightIcon size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav aria-label="Niveles · 级别">
        <h2>
          {nivelValido ? "U otro nivel" : "Elige un nivel"} <span lang="zh-CN">{nivelValido ? "其他级别" : "选择级别"}</span>
        </h2>
        <div className="de34s-niveles">
          {NIVELES.filter((n) => !nivelValido || n !== nivel).map((n) => (
            <Link key={n} to={rutaNivel(n)} className="de34s-btn">{n}</Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
