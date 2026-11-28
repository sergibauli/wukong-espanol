import * as React from "react";
import { createPortal } from "react-dom";
import { LockKeyholeIcon, LoaderCircleIcon, XIcon } from "lucide-react";
import { comprobarClave, descargasDesbloqueadas, recordarDesbloqueo } from "../../lib/claveDescargas.js";

// Ventana que pide la contraseña antes de descargar un PDF (exámenes y cuadernos de unidad).
// Una vez acertada, no se vuelve a pedir en esta pestaña durante unas horas.
export function PuertaDescarga({ onAbrir, onCerrar }) {
  const [clave, setClave] = React.useState("");
  const [comprobando, setComprobando] = React.useState(false);
  const [error, setError] = React.useState("");
  const [intentos, setIntentos] = React.useState(0);
  const campoRef = React.useRef(null);

  React.useEffect(() => {
    campoRef.current?.focus();
    const tecla = (e) => e.key === "Escape" && onCerrar?.();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onCerrar]);

  const enviar = async (evento) => {
    evento.preventDefault();
    if (!clave.trim() || comprobando) return;
    setComprobando(true);
    setError("");
    const correcta = await comprobarClave(clave);
    setComprobando(false);
    if (correcta) {
      recordarDesbloqueo();
      onAbrir?.();
    } else {
      setError("Contraseña incorrecta · 密码错误");
      setIntentos((n) => n + 1);
      setClave("");
      campoRef.current?.focus();
    }
  };

  return createPortal(
    <div className="pd-velo gm-no-adapt" role="dialog" aria-modal="true" aria-labelledby="pd-titulo" onClick={(e) => e.target === e.currentTarget && onCerrar?.()}>
      <form className={`pd-caja ${error ? "pd-error" : ""}`} key={intentos} onSubmit={enviar}>
        <button type="button" className="pd-cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭">
          <XIcon size={18} />
        </button>
        <span className="pd-sello" translate="no" aria-hidden="true">
          密
        </span>
        <h2 id="pd-titulo">
          Descarga protegida <span lang="zh-CN">· 下载需要密码</span>
        </h2>
        <p>
          Los PDF de exámenes y unidades son material de clase. Escribe la contraseña que te ha dado tu profesor.
          <span lang="zh-CN">试卷和单元 PDF 是课堂资料，请输入老师提供的密码。</span>
        </p>
        <label className="pd-campo">
          <LockKeyholeIcon size={18} aria-hidden="true" />
          <input
            ref={campoRef}
            type="password"
            autoComplete="off"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            placeholder="Contraseña · 密码"
            aria-label="Contraseña · 密码"
            aria-invalid={Boolean(error)}
          />
        </label>
        <p className="pd-aviso" role="alert">
          {error}
        </p>
        <button type="submit" className="pd-boton" disabled={!clave.trim() || comprobando}>
          {comprobando ? <LoaderCircleIcon size={18} className="animate-spin" /> : <LockKeyholeIcon size={18} />}
          {comprobando ? "Comprobando… · 验证中" : "Desbloquear · 解锁"}
        </button>
      </form>
    </div>,
    document.body,
  );
}

// Envuelve una acción de descarga: si ya está desbloqueado la ejecuta; si no, pide la contraseña primero.
export function useDescargaProtegida() {
  const [pendiente, setPendiente] = React.useState(null);
  const pedir = React.useCallback((accion) => {
    if (descargasDesbloqueadas()) accion();
    else setPendiente(() => accion);
  }, []);
  const puerta = pendiente ? (
    <PuertaDescarga
      onAbrir={() => {
        const accion = pendiente;
        setPendiente(null);
        accion();
      }}
      onCerrar={() => setPendiente(null)}
    />
  ) : null;
  return { pedir, puerta };
}
