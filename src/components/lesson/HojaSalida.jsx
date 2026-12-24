import * as React from "react";
import { useModalAccesible } from "../../lib/useModalAccesible.js";

/** «¿Salir de la lección?» como hoja propia: sube desde abajo en el móvil y queda centrada en pantallas grandes. */
export function HojaSalida({ onSeguir, onSalir }) {
  const raiz = React.useRef(null);
  const seguir = React.useRef(null);
  const id = React.useId();
  useModalAccesible(raiz);
  React.useEffect(() => seguir.current?.focus({ preventScroll: true }), []);
  return (
    <div className="un34-salida" onClick={(e) => e.target === e.currentTarget && onSeguir()}>
      <div className="un34-salida__hoja" ref={raiz} role="alertdialog" aria-modal="true" aria-labelledby={id} aria-describedby={`${id}d`}>
        <img src="./mono/serio.webp" alt="" />
        <h2 id={id}>
          ¿Salir de la lección? <span lang="zh">要退出本课吗？</span>
        </h2>
        <p id={`${id}d`}>
          Perderás lo que llevas. <span lang="zh">当前进度将不会保存。</span>
        </p>
        <button type="button" className="un34-btn" ref={seguir} onClick={onSeguir}>
          Seguir en la lección · 继续学习
        </button>
        <button type="button" className="un34-btn es-suave" onClick={onSalir}>
          Salir · 退出
        </button>
      </div>
    </div>
  );
}
