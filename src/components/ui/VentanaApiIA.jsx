// Ventana «API IA»: el alumno pega su clave de DeepSeek, se comprueba y queda guardada en su cuenta.
// Va montada una vez en App.jsx; se abre con pedirApiIA() (barra superior y cada función con IA).
import * as React from "react";
import { CircleCheckIcon, ExternalLinkIcon, EyeIcon, EyeOffIcon, LoaderIcon, TriangleAlertIcon } from "lucide-react";
import { HojaInferior } from "../app/HojaInferior.jsx";
import { mostrarSnackbar } from "../app/Snackbar.jsx";
import { claveIA, comprobarClave, FALLOS_API, guardarClaveIA, limpiarClave, PAGINA_CLAVES, PAGINA_SALDO, quitarClaveIA } from "../../lib/apiIA.js";
import { LogoDeepSeek, useIA } from "./EstadoIA.jsx";

const ERRORES = {
  vacia: { es: "Pega aquí tu clave.", zh: "请粘贴你的密钥。" },
  incorrecta: { es: "Esta clave no es correcta. Cópiala entera desde DeepSeek.", zh: "密钥不正确，请从 DeepSeek 完整复制。" },
  "sin-respuesta": { es: "No se ha podido comprobar. Revisa tu conexión e inténtalo otra vez.", zh: "暂时无法验证，请检查网络后重试。" },
  cuenta: { es: "La clave es correcta, pero no se ha podido guardar en tu cuenta. Inténtalo otra vez.", zh: "密钥正确，但未能保存到账号，请重试。" },
};

export default function VentanaApiIA({ abierta, motivo, onCerrar }) {
  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} titulo={<span className="ia37-titulo"><LogoDeepSeek size={26} /> API IA de DeepSeek</span>} etiqueta="API IA de DeepSeek · DeepSeek 密钥" subtitulo="DeepSeek 密钥" className="ia37">
      <Contenido motivo={motivo} abierta={abierta} onCerrar={onCerrar} />
    </HojaInferior>
  );
}

function Contenido({ motivo, abierta, onCerrar }) {
  const activa = useIA();
  const [cambiando, setCambiando] = React.useState(motivo === "api_rechazada");
  const [saldo, setSaldo] = React.useState(null); // resultado de comprobarClave con la clave guardada
  const formulario = !activa || cambiando;

  // Con la clave puesta se enseña si sigue valiendo y cuánto saldo queda
  React.useEffect(() => {
    if (!abierta || formulario) return undefined;
    let vigente = true;
    setSaldo(null);
    comprobarClave(claveIA()).then((r) => vigente && setSaldo(r));
    return () => (vigente = false);
  }, [abierta, formulario]);

  const alGuardar = (conSaldo) => {
    setCambiando(false);
    if (!conSaldo) return; // la ventana sigue abierta con el aviso de saldo
    mostrarSnackbar("API IA activada · AI 已启用");
    onCerrar();
  };

  return (
    <div className="ia37-cuerpo">
      {motivo && !(motivo === "sin_api" && activa) && (
        <p className="ia37-aviso">
          <TriangleAlertIcon size={18} aria-hidden="true" />
          <span>
            {FALLOS_API[motivo].es} <span lang="zh">{FALLOS_API[motivo].zh}</span>
          </span>
        </p>
      )}
      {formulario ? <Formulario onGuardada={alGuardar} onCancelar={activa ? () => setCambiando(false) : null} /> : <Guardada saldo={saldo} onCambiar={() => setCambiando(true)} />}
    </div>
  );
}

function Formulario({ onGuardada, onCancelar }) {
  const [valor, setValor] = React.useState("");
  const [visible, setVisible] = React.useState(false);
  const [ocupado, setOcupado] = React.useState(false);
  const [error, setError] = React.useState(null);
  const enviar = async (e) => {
    e.preventDefault();
    if (ocupado) return;
    const clave = limpiarClave(valor);
    if (!clave) return setError("vacia");
    setError(null);
    setOcupado(true);
    const r = await comprobarClave(clave);
    if (r.estado !== "valida") {
      setOcupado(false);
      return setError(r.estado);
    }
    try {
      await guardarClaveIA(clave);
    } catch {
      setOcupado(false);
      return setError("cuenta");
    }
    onGuardada(r.conSaldo);
  };
  return (
    <form className="ia37-form" onSubmit={enviar} noValidate>
      <label htmlFor="ia37-clave">
        Tu clave de DeepSeek <span lang="zh">你的 DeepSeek 密钥</span>
      </label>
      <div className="ia37-campo">
        <input
          id="ia37-clave"
          type={visible ? "text" : "password"}
          value={valor}
          onChange={(e) => (setValor(e.target.value), setError(null))}
          placeholder="sk-…"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          readOnly={ocupado}
          aria-invalid={!!error}
          aria-describedby="ia37-nota"
        />
        <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} aria-label="Ver la clave · 显示密钥">
          {visible ? <EyeOffIcon size={20} aria-hidden="true" /> : <EyeIcon size={20} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p className="ia37-error" role="alert">
          {ERRORES[error].es} <span lang="zh">{ERRORES[error].zh}</span>
        </p>
      )}
      <button type="submit" className="ia37-principal" disabled={ocupado}>
        {ocupado && <LoaderIcon size={18} className="ia37-gira" aria-hidden="true" />}
        <span>
          {ocupado ? "Comprobando…" : "Comprobar y guardar"} <span lang="zh">{ocupado ? "验证中…" : "验证并保存"}</span>
        </span>
      </button>
      <div className="ia37-fila">
        <a href={PAGINA_CLAVES} target="_blank" rel="noopener noreferrer">
          Conseguir una clave <span lang="zh">获取密钥</span> <ExternalLinkIcon size={15} aria-hidden="true" />
        </a>
        {onCancelar && (
          <button type="button" onClick={onCancelar} disabled={ocupado}>
            Cancelar <span lang="zh">取消</span>
          </button>
        )}
      </div>
      <p className="ia37-nota" id="ia37-nota">
        Activa el tutor, las correcciones y los generadores. Se guarda en tu cuenta y DeepSeek te cobra lo que uses. <span lang="zh">用于导师、批改和生成功能。密钥保存在你的账号中，费用由 DeepSeek 按用量收取。</span>
      </p>
    </form>
  );
}

function Guardada({ saldo, onCambiar }) {
  const [quitando, setQuitando] = React.useState(false);
  const [error, setError] = React.useState(false);
  const clave = claveIA();
  const rechazada = saldo?.estado === "incorrecta";
  const sinSaldo = saldo?.estado === "valida" && !saldo.conSaldo;
  const quitar = async () => {
    setQuitando(true);
    setError(false);
    try {
      await quitarClaveIA();
      mostrarSnackbar("API IA quitada · 已移除密钥");
    } catch {
      setQuitando(false);
      setError(true);
    }
  };
  return (
    <div className="ia37-form">
      <div className={`ia37-tarjeta ${rechazada || sinSaldo ? "is-mal" : ""}`} role="status">
        {rechazada || sinSaldo ? <TriangleAlertIcon size={26} aria-hidden="true" /> : <CircleCheckIcon size={26} aria-hidden="true" />}
        <div>
          <b>
            {rechazada ? "Clave rechazada" : sinSaldo ? "Sin saldo" : "Activada"} <span lang="zh">{rechazada ? "密钥无效" : sinSaldo ? "余额不足" : "已启用"}</span>
          </b>
          <small translate="no">DeepSeek ····{clave.slice(-4)}</small>
        </div>
        <span className="ia37-saldo">
          <small>
            Saldo <span lang="zh">余额</span>
          </small>
          <b translate="no">{!saldo ? "…" : saldo.saldo || "—"}</b>
        </span>
      </div>
      {error && (
        <p className="ia37-error" role="alert">
          No se ha podido quitar. Inténtalo otra vez. <span lang="zh">移除失败，请重试。</span>
        </p>
      )}
      <div className="ia37-fila">
        <button type="button" onClick={onCambiar} disabled={quitando}>
          Cambiar clave <span lang="zh">更换密钥</span>
        </button>
        <a href={PAGINA_SALDO} target="_blank" rel="noopener noreferrer">
          Recargar saldo <span lang="zh">充值</span> <ExternalLinkIcon size={15} aria-hidden="true" />
        </a>
        <button type="button" className="is-quitar" onClick={quitar} disabled={quitando}>
          Quitar <span lang="zh">移除</span>
        </button>
      </div>
    </div>
  );
}
