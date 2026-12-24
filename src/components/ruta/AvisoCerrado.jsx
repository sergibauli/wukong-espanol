import * as React from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { LockIcon } from "lucide-react";

// Enlace que solo existe si el paso está abierto: bloqueado es un botón que avisa, sin dirección a la que entrar
export function Paso({ to, onNegado, ...resto }) {
  return to ? <Link to={to} {...resto} /> : <button type="button" {...resto} aria-disabled="true" onClick={onNegado} />;
}

const TEXTOS = {
  clase: ({ n, numero }) =>
    n > 1
      ? [`Clase ${n} bloqueada`, `Termina antes la clase ${n - 1}.`, `先完成第${n - 1}课`]
      : [`Unidad ${numero} bloqueada`, "Termina antes la unidad anterior.", "先完成上一单元"],
  unidad: ({ numero }) => [`Unidad ${numero} bloqueada`, "Termina antes la unidad anterior.", "先完成上一单元"],
  examen: () => ["Examen bloqueado", "Completa antes todas las clases de la unidad.", "先完成本单元的所有课"],
};

export function AvisoCerrado({ aviso, onCerrar, onIr }) {
  React.useEffect(() => {
    if (!aviso) return undefined;
    const reloj = setTimeout(onCerrar, 5000);
    return () => clearTimeout(reloj);
  }, [aviso, onCerrar]);
  const [titulo, texto, zh] = aviso ? TEXTOS[aviso.tipo](aviso) : [];
  return createPortal(
    <div className="rt35-aviso" role="status">
      {aviso && (
        <div key={aviso.vez} className="rt35-aviso__placa">
          <span className="rt35-aviso__sello" aria-hidden="true">
            <LockIcon size={22} strokeWidth={2.6} />
          </span>
          <p>
            <b>{titulo}</b>
            {texto} <span lang="zh">{zh}</span>
          </p>
          {onIr && (
            <button type="button" onClick={onIr}>
              Ir a mi clase <span lang="zh">当前课程</span>
            </button>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
}
