import * as React from "react";
import { Navigate, useNavigate } from "react-router";
import { useAppAuth } from "../lib/auth.jsx";
import { SelectorIdioma } from "../components/ui/SelectorIdioma.jsx";
import { EscenaPuerta, precargarAcceso } from "../components/portada/EscenaPuerta.jsx";
import { MUNDOS, miniatura, prepararMundo } from "../components/portada/mundosPuerta.js";
import { prefiereQuietud, useClaseHtml } from "../components/portada/vida.js";
import { LogInIcon, MessageCircleIcon, ScrollTextIcon, MicIcon, SparklesIcon, Gamepad2Icon, XIcon } from "lucide-react";
import "../../packages/imperial/src/tokens.css"; // tipografías (--im-font-*)
import "../styles/v21-wukong.css";
import "../styles/v34-marco-portada.css";

// Portada pública, de una sola pantalla: la puerta celestial se abre al mundo que se elige (aprender, escuchar, hablar, jugar) y, al entrar, la
// cámara la cruza hasta el formulario (#/sign-in). No hay registro libre: las cuentas las da la academia.

const DENTRO = [
  { Icono: ScrollTextIcon, es: "90 unidades explicadas en chino", zh: "90个单元，全部中文讲解" },
  { Icono: MicIcon, es: "Pronunciación con voz real", zh: "真人发音练习" },
  { Icono: SparklesIcon, es: "Tutor que conversa y te corrige", zh: "导师陪你对话并纠错" },
  { Icono: Gamepad2Icon, es: "Juegos para repasar cada día", zh: "每天边玩边复习" },
];
const CLAVES = Object.keys(MUNDOS);

// Hasta que se toca algo, la puerta enseña sola los cuatro mundos, una vez
function usePaseo(activo, elegir) {
  React.useEffect(() => {
    if (!activo || prefiereQuietud() || navigator.connection?.saveData) return;
    let i = 0;
    const reloj = setInterval(() => {
      if (document.hidden) return;
      elegir(CLAVES[i++]);
      if (i === CLAVES.length) clearInterval(reloj);
    }, 8000);
    return () => clearInterval(reloj);
  }, [activo, elegir]);
}

// Marca grande: «Wukong» en oro, el bastón que se despliega y el sello 悟空
function MarcaWukong() {
  return (
    <div className="mw" translate="no" role="img" aria-label="Wukong Español · 悟空西语">
      <span className="mw-halo" aria-hidden="true" />
      <span className="mw-sello" aria-hidden="true">
        <span>悟</span>
        <span>空</span>
      </span>
      <span className="mw-palabra" aria-hidden="true">
        {"WUKONG".split("").map((letra, indice) => (
          <span key={indice} className="mw-letra" style={{ "--i": indice }} data-l={letra}>
            {letra}
          </span>
        ))}
      </span>
      <span className="mw-baston" aria-hidden="true">
        <i className="mw-tope" />
        <i className="mw-vara" />
        <i className="mw-tope" />
      </span>
      <span className="mw-es" aria-hidden="true">
        <i />
        Español
        <b lang="zh-Hans">悟空西语</b>
        <i />
      </span>
    </div>
  );
}

// Hoja «¿Sin cuenta?»: el código de WeChat de la academia y lo que incluye la cuenta
const HojaCuenta = React.forwardRef(function HojaCuenta(_, ref) {
  return (
    <dialog ref={ref} className="pc-hoja" aria-labelledby="pc-hoja-titulo" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className="pc-hoja-cuerpo">
        <button type="button" className="pc-hoja-cerrar" onClick={() => ref.current.close()} aria-label="Cerrar · 关闭">
          <XIcon size={22} aria-hidden="true" />
        </button>
        <h2 id="pc-hoja-titulo">
          Pide tu cuenta
          <span lang="zh-Hans">申请账号</span>
        </h2>
        <div className="pc-hoja-qr">
          <img src="./images/qr-wechat-codigo.png" alt="Código QR de WeChat · 微信二维码" width="176" height="176" decoding="async" />
          <p>
            Tu academia te la da por WeChat. Escanea el código o guarda la imagen y ábrela en WeChat.
            <span lang="zh-Hans">请通过微信联系学校开通：扫描二维码，或保存图片后在微信中识别。</span>
          </p>
        </div>
        <ul>
          {DENTRO.map(({ Icono, es, zh }) => (
            <li key={es}>
              <i aria-hidden="true"><Icono size={20} strokeWidth={2.2} /></i>
              <p>
                {es}
                <span lang="zh-Hans">{zh}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
});

export default function WelcomePage() {
  const { isAuthenticated, isLoading } = useAppAuth();
  const navegar = useNavigate();
  const refEscena = React.useRef(null);
  const refIntro = React.useRef(null);
  const refHoja = React.useRef(null);
  const entrando = React.useRef(false);
  const [mundo, setMundo] = React.useState("");
  const [paseo, setPaseo] = React.useState(true);
  const redirige = !isLoading && isAuthenticated;
  useClaseHtml("pc-html", !redirige);
  usePaseo(paseo && !redirige, setMundo);

  if (redirige) return <Navigate to="/ruta" replace />;

  // El texto se aparta mientras la cámara avanza hacia la puerta
  const alAvanzar = (a) => {
    const intro = refIntro.current;
    if (!intro) return;
    const queda = Math.max(0, 1 - a / 0.42);
    intro.style.opacity = queda.toFixed(3);
    intro.style.transform = a ? `scale(${(1 + a * 0.12).toFixed(3)})` : "";
    intro.style.visibility = queda === 0 ? "hidden" : "";
  };
  // Cruza la puerta y entra; si la escena no ha cargado, entra ya
  const entrar = () => {
    if (entrando.current) return;
    entrando.current = true;
    setPaseo(false);
    precargarAcceso();
    (refEscena.current?.cruzar() ?? Promise.resolve()).then(() => {
      entrando.current = false;
      navegar("/sign-in", { state: { cruce: true, mundo } });
    });
  };
  const elegir = (clave) => {
    setPaseo(false);
    setMundo(clave);
  };
  const activo = MUNDOS[mundo];

  return (
    <main className="pc" data-mundo={mundo || undefined}>
      <EscenaPuerta ref={refEscena} mundo={mundo} alAvanzar={alAvanzar} />
      <div ref={refIntro} className="pc-capa">
        <span className="pc-sombra" aria-hidden="true" />
        <div className="pc-idioma">
          <SelectorIdioma />
        </div>
        <MarcaWukong />
        <div className="pc-abajo">
          <h1 className="pc-titulo">
            Cruza la puerta del español
            <span lang="zh-Hans">跨进西班牙语之门</span>
          </h1>
          <p className="pc-sub">
            Aprende, practica y habla a tu ritmo, con todo explicado en chino.
            <span lang="zh-Hans">按自己的节奏学、练、说，全部中文讲解。</span>
          </p>
          <div className="pc-mundos" role="group" aria-label="Mira qué hay tras la puerta · 看看门后的世界">
            {CLAVES.map((clave) => {
              const m = MUNDOS[clave];
              return (
                <button
                  key={clave}
                  type="button"
                  className="pc-mundo"
                  style={{ "--tono": m.tono, backgroundImage: `url(${miniatura(clave)})` }}
                  aria-pressed={clave === mundo}
                  onPointerEnter={(e) => e.pointerType === "mouse" && prepararMundo(clave)}
                  onClick={() => elegir(clave)}
                >
                  <b>
                    {m.es}
                    <span lang="zh-Hans">{m.zh}</span>
                  </b>
                </button>
              );
            })}
          </div>
          <p key={mundo} className="pc-lema">
            {activo ? (
              <>
                <b>{activo.lema}</b>
                <span lang="zh-Hans">{activo.lemaZh}</span>
              </>
            ) : (
              <>
                <b>Toca y mira qué hay tras la puerta</b>
                <span lang="zh-Hans">点一点，看看门后的世界</span>
              </>
            )}
          </p>
          <div className="pc-acciones">
            <button type="button" className="pc-btn pc-btn-entrar" onClick={entrar} onPointerEnter={precargarAcceso} onFocus={precargarAcceso}>
              <LogInIcon size={21} strokeWidth={2.6} aria-hidden="true" />
              Iniciar sesión · 登录
            </button>
            <button type="button" className="pc-btn pc-btn-cristal" onClick={() => { setPaseo(false); refHoja.current.showModal(); }}>
              <MessageCircleIcon size={18} strokeWidth={2.4} aria-hidden="true" />
              ¿Sin cuenta? · 没有账号？
            </button>
          </div>
        </div>
      </div>
      <HojaCuenta ref={refHoja} />
    </main>
  );
}
