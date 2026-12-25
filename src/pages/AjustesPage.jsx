// Ajustes · 设置 (#/ajustes): un reloj de autómatas en 3D que enseña cómo está todo, y al lado los mandos (recordatorio, sonido, música,
// vibración, idioma de ayuda, cuenta, compartir y versión). En la app Android guarda también en las preferencias nativas.
import * as React from "react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { IconoMaterial } from "../components/app/IconoMaterial.jsx";
import { HojaInferior } from "../components/app/HojaInferior.jsx";
import { HojaIdioma } from "../components/app/HojaIdioma.jsx";
import { mostrarSnackbar } from "../components/app/Snackbar.jsx";
import { compartirEnlace } from "../components/app/CapaApp.jsx";
import { useAppAuth } from "../lib/auth.jsx";
import { IDIOMAS_AYUDA, useLanguage } from "../lib/i18n.jsx";
import { sfx } from "../components/lesson/fx.js";
import { vibrar, CLAVE_VIBRACION } from "../lib/appNativo.js";
import * as nativo from "../lib/capacitorNativo.js";
import { Objeto } from "../components/tres/index.jsx";
import { sinMovimiento, useAncho } from "../components/recursos/comun.jsx";
import { RelojPlano } from "../components/recursos/ajustes/RelojPlano.jsx";
import { Aviso, Idioma, Teclas } from "../components/recursos/ajustes/Controles.jsx";
import "../styles/v34-recursos-ajustes.css";
import { perezosaAdorno } from "../lib/perezosa.js";

const PiezaReloj = perezosaAdorno(() => import("../components/recursos/ajustes/ObjetoReloj.jsx"));
const CLAVE_RECORDATORIO = "ajuste_recordatorio"; // "HH:MM" o "" (apagado)
const CLAVE_HORA = "ajuste_recordatorio_hora"; // última hora elegida, aunque esté apagado
// Las mismas claves y valores ("true" / "false") que lee la app: lib/sound.jsx en los juegos y lesson/fx.js en las lecciones
const CLAVE_SONIDO = "dele_sound_enabled";
const CLAVE_MUSICA = "dele_music_enabled";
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

const guardado = () => mostrarSnackbar("Ajustes guardados · 设置已保存", { duracion: 2200 });

export default function AjustesPage() {
  const { user, logout } = useAppAuth();
  const ancho = useAncho();
  const { ayuda, setAyuda } = useLanguage();
  // El contexto de sonido solo está montado en los juegos: aquí se lee y se escribe la clave directamente
  const [sonido, setSonido] = React.useState(() => leerLocal(CLAVE_SONIDO, "true") !== "false");
  const [musica, setMusica] = React.useState(() => leerLocal(CLAVE_MUSICA, "true") !== "false");
  const [hojaIdioma, setHojaIdioma] = React.useState(false);
  const [hojaSalir, setHojaSalir] = React.useState(false);
  const [vibracion, setVibracion] = React.useState(() => leerLocal(CLAVE_VIBRACION, "1") !== "0");
  const [recordatorio, setRecordatorio] = React.useState(() => leerLocal(CLAVE_RECORDATORIO, ""));
  const [hora, setHora] = React.useState(() => leerLocal(CLAVE_HORA, "") || leerLocal(CLAVE_RECORDATORIO, "") || HORA_POR_DEFECTO);
  const [version, setVersion] = React.useState(null);
  const [prueba, setPrueba] = React.useState(0);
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

  const cambiarSonido = (poner, clave) => (on) => {
    poner(on);
    try {
      localStorage.setItem(clave, String(on));
    } catch {}
    if (clave === CLAVE_SONIDO && on) sfx("tap");
    guardado();
  };
  const cambiarVibracion = (on) => {
    setVibracion(on);
    guardar(CLAVE_VIBRACION, on ? "1" : "0");
    if (on) vibrar("ok");
    guardado();
  };

  const programar = async (valor) => {
    const estrena = !recordatorio;
    setRecordatorio(valor);
    guardar(CLAVE_RECORDATORIO, valor);
    if (valor) guardar(CLAVE_HORA, valor);
    if (!puedeRecordar) {
      if (valor && estrena) mostrarSnackbar("El aviso suena en la app Android · 提醒仅在安卓应用中有效");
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

  // Hora: al tocar − y + se guarda cuando el dedo para; al escribirla, al salir del campo (o con Intro)
  const pendiente = React.useRef(null);
  const espera = React.useRef(0);
  const asentar = React.useRef(null);
  asentar.current = () => {
    clearTimeout(espera.current);
    const h = pendiente.current;
    pendiente.current = null;
    if (!h) return;
    if (recordatorio) { if (h !== recordatorio) programar(h); }
    else guardar(CLAVE_HORA, h);
  };
  const cambiarHora = (h, yaEsta) => {
    setHora(h);
    pendiente.current = h;
    clearTimeout(espera.current);
    if (yaEsta) espera.current = setTimeout(() => asentar.current(), 700);
  };
  const terminarHora = () => asentar.current();
  React.useEffect(() => () => asentar.current(), []); // si se sale antes, no se pierde
  const conmutarAviso = (on) => { clearTimeout(espera.current); pendiente.current = null; programar(on ? hora : ""); };

  // Probar: pasa un día entero en el reloj y suena y vibra lo que esté encendido (los tiempos, en ENSAYO de reloj.js)
  const relojes = React.useRef([]);
  const vivo = React.useRef(null);
  vivo.current = { vibracion };
  React.useEffect(() => () => relojes.current.forEach(clearTimeout), []);
  const probar = () => {
    relojes.current.forEach(clearTimeout);
    setPrueba((n) => n + 1);
    const en3d = !sinMovimiento() && !!document.querySelector(".re34-aj__reloj.listo");
    relojes.current = [
      setTimeout(() => sfx("win"), en3d ? 2300 : 0),
      setTimeout(() => vivo.current.vibracion && vibrar("ok"), en3d ? 3020 : 500),
    ];
  };

  const nombre = user?.name || "Alumno";
  const inicial = nombre.trim().charAt(0).toUpperCase() || "W";

  const valores = {
    aviso: !!recordatorio, hora, sonido, musica, vibra: vibracion,
    idioma: { nombre: idioma.nombre, es: idioma.es }, prueba,
  };
  const estado = [recordatorio ? `aviso a las ${hora}` : "aviso apagado", sonido ? "campana lista" : "campana tapada", musica ? "música en marcha" : "música parada", vibracion ? "péndulo en marcha" : "péndulo parado"].join(", ");

  return (
    <LightShell>
      <div className="re34 re34-aj gm-no-adapt">
        <div className="re34-aj__escena">
          <h1>Ajustes <span lang="zh">设置</span></h1>
          <Objeto Pieza={PiezaReloj} clase="reloj" className="re34-aj__reloj" valores={valores} onPulsar={probar} alternativa={<RelojPlano valores={valores} />}
            etiqueta={`Reloj de tus ajustes: ${estado}. Pulsa para probarlo · 设置自鸣钟，点击试一试`} />
          <button type="button" className="re34-principal re34-aj__probar" onClick={probar}>
            <IconoMaterial nombre="play_arrow" /><span>Probar <span lang="zh">试一试</span></span>
          </button>
        </div>

        <div className="re34-aj__mandos">
          <Aviso activo={!!recordatorio} hora={hora} alConmutar={conmutarAviso} alCambiarHora={cambiarHora} alTerminar={terminarHora}
            nota={recordatorio && !puedeRecordar ? "El aviso suena en la app Android · 提醒仅在安卓应用中有效" : null} />
          <Teclas lista={[
            { id: "sonido", icono: "volume_up", es: "Efectos", zh: "音效", largo: "Efectos de sonido · 音效", on: sonido, alConmutar: cambiarSonido(setSonido, CLAVE_SONIDO) },
            { id: "musica", icono: "music_note", es: "Música", zh: "音乐", largo: "Música de los juegos · 游戏音乐", on: musica, alConmutar: cambiarSonido(setMusica, CLAVE_MUSICA) },
            { id: "vibra", icono: "vibration", es: "Vibración", zh: "振动", on: vibracion, alConmutar: cambiarVibracion },
          ]} />
          <Idioma ayuda={ayuda} idioma={idioma} ancho={ancho} alAbrir={() => setHojaIdioma(true)} alElegir={(c) => { setAyuda(c); guardado(); }} />

          <section className="re34-aj__cuenta" aria-label="Cuenta · 账户">
            <span className="re34-aj__avatar" aria-hidden="true">{user?.imageUrl ? <img src={user.imageUrl} alt="" width="40" height="40" /> : inicial}</span>
            <span className="re34-aj__quien"><b>{nombre}</b><small>{user?.email || "Sesión iniciada · 已登录"}</small></span>
            <button type="button" className="re34-aj__salir" onClick={() => setHojaSalir(true)} aria-haspopup="dialog"><IconoMaterial nombre="logout" />Cerrar sesión <span lang="zh">退出</span></button>
          </section>
          <footer className="re34-aj__pie">
            <button type="button" onClick={() => compartirEnlace({ url: window.location.href.split("#")[0] })}><IconoMaterial nombre="share" />Compartir la app <span lang="zh">邀请同学</span></button>
            <span>{`Versión ${version || "web"} · 版本 ${version || "网页版"}`}</span>
          </footer>
        </div>
      </div>

      <HojaIdioma abierta={hojaIdioma} onCerrar={cerrarIdioma} alElegir={guardado} />

      <HojaInferior abierta={hojaSalir} onCerrar={cerrarSalir} titulo="¿Cerrar sesión?" subtitulo="确定要退出登录吗？">
        <p className="re34-aj-dialogo">Tu progreso queda guardado en tu cuenta. Para volver tendrás que iniciar sesión otra vez. · 你的进度已保存在账户中。再次进入时需要重新登录。</p>
        <div className="re34-aj-dialogo__botones">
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
