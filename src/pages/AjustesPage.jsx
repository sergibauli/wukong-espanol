// Ajustes · 设置 (#/ajustes): pantalla de ajustes con listas de Material 3 (cuenta, idioma de ayuda, sonido,
// vibración, recordatorio diario, compartir y versión). En la app Android guarda también en las preferencias nativas.
import * as React from "react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { IconoMaterial } from "../components/app/IconoMaterial.jsx";
import { HojaInferior, FilaLista, Interruptor } from "../components/app/HojaInferior.jsx";
import { HojaIdioma } from "../components/app/HojaIdioma.jsx";
import { mostrarSnackbar } from "../components/app/Snackbar.jsx";
import { compartirEnlace } from "../components/app/CapaApp.jsx";
import { useAppAuth } from "../lib/auth.jsx";
import { IDIOMAS_AYUDA, useLanguage } from "../lib/i18n.jsx";
import { useSound } from "../lib/sound.jsx";
import { vibrar, CLAVE_VIBRACION } from "../lib/appNativo.js";
import * as nativo from "../lib/capacitorNativo.js";
import "../styles/app-ajustes.css";
import { useEscritorio, Zh } from "../components/progreso/comun.jsx";

const CLAVE_RECORDATORIO = "ajuste_recordatorio"; // "HH:MM" o "" (apagado)
const CLAVE_HORA = "ajuste_recordatorio_hora"; // última hora elegida, aunque esté apagado
const HORA_POR_DEFECTO = "20:00";

function leerLocal(clave, porDefecto) {
  try {
    const v = localStorage.getItem(clave);
    return v === null ? porDefecto : v;
  } catch {
    return porDefecto;
  }
}
function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch {}
  try {
    if (typeof nativo.guardarAjuste === "function") nativo.guardarAjuste(clave, valor);
  } catch {}
}

const guardado = () => mostrarSnackbar("Ajustes guardados · 设置已保存");

function Seccion({ titulo, zh, children }) {
  return (
    <section className="aj-seccion">
      <h2 className="aj-seccion__titulo">
        {titulo} <span lang="zh">{zh}</span>
      </h2>
      <div className="m3-lista aj-tarjeta">{children}</div>
    </section>
  );
}

export default function AjustesPage() {
  const { user, logout } = useAppAuth();
  const escritorio = useEscritorio();
  const { ayuda } = useLanguage();
  const sonido = useSound();
  const [hojaIdioma, setHojaIdioma] = React.useState(false);
  const [hojaSalir, setHojaSalir] = React.useState(false);
  const [vibracion, setVibracion] = React.useState(() => leerLocal(CLAVE_VIBRACION, "1") !== "0");
  const [recordatorio, setRecordatorio] = React.useState(() => leerLocal(CLAVE_RECORDATORIO, ""));
  const [hora, setHora] = React.useState(() => leerLocal(CLAVE_HORA, "") || leerLocal(CLAVE_RECORDATORIO, "") || HORA_POR_DEFECTO);
  const [version, setVersion] = React.useState(null);
  const puedeRecordar = typeof nativo.programarRecordatorio === "function";
  const idioma = IDIOMAS_AYUDA.find((l) => l.code === ayuda) || IDIOMAS_AYUDA[0];
  const cerrarIdioma = React.useCallback(() => setHojaIdioma(false), []);
  const cerrarSalir = React.useCallback(() => setHojaSalir(false), []);

  // En la app, las preferencias nativas mandan (sobreviven a borrar los datos de la web)
  React.useEffect(() => {
    if (typeof nativo.leerAjuste !== "function") return;
    let vigente = true;
    Promise.resolve()
      .then(() => Promise.all([nativo.leerAjuste(CLAVE_VIBRACION), nativo.leerAjuste(CLAVE_RECORDATORIO)]))
      .then(([v, r]) => {
        if (!vigente) return;
        if (v === "0" || v === "1") setVibracion(v !== "0");
        if (typeof r === "string") {
          setRecordatorio(r);
          if (r) setHora(r);
        }
      })
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, []);

  // Versión: la del APK si hay plugin App; si no, la web
  React.useEffect(() => {
    let vigente = true;
    try {
      const app = window.Capacitor?.Plugins?.App;
      if (app?.getInfo) {
        app
          .getInfo()
          .then((info) => vigente && setVersion(`${info.version}${info.build ? ` (${info.build})` : ""}`))
          .catch(() => {});
      }
    } catch {}
    return () => {
      vigente = false;
    };
  }, []);

  const cambiarVibracion = (on) => {
    setVibracion(on);
    guardar(CLAVE_VIBRACION, on ? "1" : "0");
    if (on) vibrar("ok");
    guardado();
  };

  const programar = async (valor) => {
    setRecordatorio(valor);
    guardar(CLAVE_RECORDATORIO, valor);
    if (valor) guardar(CLAVE_HORA, valor);
    if (!puedeRecordar) {
      if (valor) mostrarSnackbar("El aviso suena en la app Android · 提醒仅在安卓应用中有效");
      else guardado();
      return;
    }
    try {
      const r = await nativo.programarRecordatorio(valor || null);
      if (r === false) {
        mostrarSnackbar("Activa las notificaciones en el móvil · 请允许通知", { accion: { texto: "Reintentar", alPulsar: () => programar(valor) } });
        return;
      }
      mostrarSnackbar(valor ? `Recordatorio a las ${valor} · 每天${valor}提醒` : "Recordatorio desactivado · 已关闭提醒");
    } catch {
      mostrarSnackbar("No se pudo programar · 无法设置提醒");
    }
  };

  const nombre = user?.name || "Alumno";
  const inicial = nombre.trim().charAt(0).toUpperCase() || "W";

  return (
    <LightShell>
      <div className={`aj-pantalla${escritorio ? " v3p-aj gm-no-adapt" : ""}`}>
        {escritorio && (
          <h1 className="v3p-aj__t">
            Ajustes <Zh>设置</Zh>
          </h1>
        )}
        {/* Cuenta */}
        <Seccion titulo="Cuenta" zh="账户">
          <div className="m3-fila dos-lineas aj-cuenta">
            <span className="m3-fila__icono aj-avatar" aria-hidden="true">
              {user?.imageUrl ? <img src={user.imageUrl} alt="" width="40" height="40" /> : inicial}
            </span>
            <span className="m3-fila__texto">
              <span className="m3-fila__titulo">{nombre}</span>
              <span className="m3-fila__sub">{user?.email || "Sesión iniciada · 已登录"}</span>
            </span>
          </div>
          <FilaLista onClick={() => setHojaSalir(true)} peligro icono={<IconoMaterial nombre="logout" />} titulo="Cerrar sesión" subtitulo={<span lang="zh">退出登录</span>} />
        </Seccion>

        {/* Idioma de ayuda */}
        <Seccion titulo="Idioma de ayuda" zh="辅助语言">
          <FilaLista
            onClick={() => setHojaIdioma(true)}
            icono={<IconoMaterial nombre="translate" />}
            titulo={
              <>
                {idioma.nombre} <span className="aj-nota">· {idioma.es}</span>
              </>
            }
            subtitulo="Las explicaciones y traducciones · 讲解和翻译的语言"
            final={<IconoMaterial nombre="chevron_right" />}
            aria-haspopup="dialog"
          />
        </Seccion>

        {/* Sonido y vibración */}
        <Seccion titulo="Sonido y vibración" zh="声音和振动">
          <FilaLista
            as="label"
            icono={<IconoMaterial nombre="volume_up" />}
            titulo="Efectos de sonido"
            subtitulo={<span lang="zh">音效</span>}
            final={<Interruptor activo={sonido.soundEnabled} etiqueta="Efectos de sonido · 音效" onCambio={() => (sonido.toggleSound?.(), guardado())} />}
          />
          <FilaLista
            as="label"
            icono={<IconoMaterial nombre="music_note" />}
            titulo="Música de los juegos"
            subtitulo={<span lang="zh">游戏音乐</span>}
            final={<Interruptor activo={sonido.musicEnabled} etiqueta="Música · 音乐" onCambio={() => (sonido.toggleMusic?.(), guardado())} />}
          />
          <FilaLista
            as="label"
            icono={<IconoMaterial nombre="vibration" />}
            titulo="Vibración"
            subtitulo={<span lang="zh">触感振动</span>}
            final={<Interruptor activo={vibracion} etiqueta="Vibración · 振动" onCambio={cambiarVibracion} />}
          />
        </Seccion>

        {/* Recordatorio */}
        <Seccion titulo="Recordatorio diario" zh="每日提醒">
          <FilaLista
            as="label"
            icono={<IconoMaterial nombre="notifications" relleno={!!recordatorio} />}
            titulo="Aviso para estudiar"
            subtitulo={recordatorio ? `Cada día a las ${recordatorio} · 每天${recordatorio}` : "Desactivado · 已关闭"}
            final={<Interruptor activo={!!recordatorio} etiqueta="Recordatorio diario · 每日提醒" onCambio={(on) => programar(on ? hora : "")} />}
          />
          <label className={`m3-fila aj-hora ${recordatorio ? "" : "apagada"}`}>
            <span className="m3-fila__icono">
              <IconoMaterial nombre="schedule" />
            </span>
            <span className="m3-fila__texto">
              <span className="m3-fila__titulo">Hora</span>
              <span className="m3-fila__sub" lang="zh">
                时间
              </span>
            </span>
            <input
              type="time"
              className="aj-hora__campo"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              onBlur={(e) => recordatorio && e.target.value && e.target.value !== recordatorio && programar(e.target.value)}
              aria-label="Hora del recordatorio · 提醒时间"
            />
          </label>
        </Seccion>

        {/* Compartir y acerca de */}
        <Seccion titulo="Wukong Español" zh="悟空西语">
          <FilaLista
            onClick={() => compartirEnlace({ url: window.location.href.split("#")[0] })}
            icono={<IconoMaterial nombre="share" />}
            titulo="Compartir la app"
            subtitulo="Invita a tus compañeros · 邀请同学"
          />
          <FilaLista icono={<IconoMaterial nombre="info" />} titulo="Acerca de" subtitulo={`Versión ${version || "web"} · 版本 ${version || "网页版"}`} />
        </Seccion>
        <p className="aj-pie" translate="no">
          Wukong Español · 悟空西语
        </p>
      </div>

      <HojaIdioma abierta={hojaIdioma} onCerrar={cerrarIdioma} alElegir={guardado} />

      <HojaInferior abierta={hojaSalir} onCerrar={cerrarSalir} titulo="¿Cerrar sesión?" subtitulo="确定要退出登录吗？">
        <p className="aj-dialogo">Tu progreso queda guardado en tu cuenta. Para volver tendrás que iniciar sesión otra vez. · 你的进度已保存在账户中。</p>
        <div className="aj-dialogo__botones">
          <button type="button" className="m3-boton texto" onClick={cerrarSalir}>
            Cancelar · 取消
          </button>
          <button
            type="button"
            className="m3-boton relleno"
            onClick={() => {
              cerrarSalir();
              logout();
            }}
          >
            Cerrar sesión · 退出
          </button>
        </div>
      </HojaInferior>
    </LightShell>
  );
}
