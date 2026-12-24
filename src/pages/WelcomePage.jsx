import * as React from "react";
import { cadaRato } from "../lib/latido.js";
import { Navigate, useNavigate } from "react-router";
import { useAppAuth } from "../lib/auth.jsx";
import { SelectorIdioma } from "../components/ui/SelectorIdioma.jsx";
import { EscenaPuerta, precargarAcceso } from "../components/portada/EscenaPuerta.jsx";
import { MundoHondo, mundoDeLaHora } from "../components/portada/MundoHondo.jsx";
import { mundoHondo } from "../components/portada/mundoHondo.js";
import { MUNDOS } from "../components/portada/mundosPuerta.js";
import { prefiereQuietud, useClaseHtml } from "../components/portada/vida.js";
import { LogInIcon, MessageCircleIcon, ScrollTextIcon, MicIcon, SparklesIcon, Gamepad2Icon, XIcon } from "lucide-react";
import "../../packages/imperial/src/tokens.css"; // tipografías (--im-font-*)
import "../styles/v21-wukong.css";
import "../styles/v34-marco-portada.css";

// Portada pública, de una sola pantalla. La puerta celestial se abre, la cámara la cruza y quedamos dentro del mundo: cuatro
// paisajes con profundidad (aprender, escuchar, hablar, jugar). Al entrar, el formulario (#/sign-in) aparece en ese mismo paisaje.
// No hay registro libre: las cuentas las da la academia.

const DENTRO = [
  { Icono: ScrollTextIcon, es: "90 unidades explicadas en chino", zh: "90个单元，全部中文讲解" },
  { Icono: MicIcon, es: "Pronunciación con voz real", zh: "真人发音练习" },
  { Icono: SparklesIcon, es: "Tutor que conversa y te corrige", zh: "导师陪你对话并纠错" },
  { Icono: Gamepad2Icon, es: "Juegos para repasar cada día", zh: "每天边玩边复习" },
];
const CLAVES = Object.keys(MUNDOS);

const PASEO = 9000; // ms que se queda cada mundo mientras no se toca nada
const YA_VISTA = "wk_puerta"; // la apertura se ve una vez por visita

function verPuerta() {
  try {
    if (prefiereQuietud() || navigator.connection?.saveData || sessionStorage.getItem(YA_VISTA)) return false;
    sessionStorage.setItem(YA_VISTA, "1");
    return Boolean(mundoHondo());
  } catch {
    return false;
  }
}

// Marca grande: «Wukong» en oro, el bastón que se despliega y el sello 悟空
function MarcaWukong() {
  const palabra = React.useRef(null);
  // Destello que recorre las letras. Mover un degradado recortado en texto obliga a rehacer la página en cada fotograma:
  // en el teléfono pasa la mitad de veces
  React.useEffect(() => cadaRato(window.matchMedia("(max-width: 1023px)").matches ? 11000 : 5500, 1400, () => {
    if (prefiereQuietud()) return;
    [...(palabra.current?.children || [])].forEach((letra, i) =>
      letra.animate(["100% 0", "0% 0", "100% 0"].map((backgroundPosition) => ({ backgroundPosition, easing: "ease-in-out" })), { duration: 3300, delay: i * 120 }),
    );
  }), []);
  return (
    <div className="mw" translate="no" role="img" aria-label="Wukong Español · 悟空西语">
      <span className="mw-halo" aria-hidden="true" />
      <span className="mw-sello" aria-hidden="true">
        <span>悟</span>
        <span>空</span>
      </span>
      <span className="mw-palabra" aria-hidden="true" ref={palabra}>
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
  const refPuerta = React.useRef(null);
  const refHoja = React.useRef(null);
  const [mundo, setMundo] = React.useState(() => mundoDeLaHora());
  const [paseo, setPaseo] = React.useState(() => !prefiereQuietud() && !navigator.connection?.saveData);
  const [puerta, setPuerta] = React.useState(verPuerta); // true → "fuera" (se desvanece) → false
  const redirige = !isLoading && isAuthenticated;
  useClaseHtml("pc-html", !redirige);

  const pasar = React.useCallback(() => {
    setPuerta((p) => p && "fuera");
    setTimeout(() => setPuerta(false), 700);
  }, []);
  // Con red lenta no se espera a la puerta: a los 4 s se entra sin ella
  React.useEffect(() => {
    if (puerta !== true) return;
    const reloj = setTimeout(pasar, 4000);
    return () => clearTimeout(reloj);
  }, [puerta, pasar]);
  const alAbrir = () => setTimeout(() => refPuerta.current?.cruzar().then(pasar), 1300);

  // Hasta que se toca algo, los mundos van pasando
  React.useEffect(() => {
    if (!paseo || puerta || redirige) return;
    const reloj = setTimeout(() => setMundo((m) => CLAVES[(CLAVES.indexOf(m) + 1) % CLAVES.length]), PASEO);
    return () => clearTimeout(reloj);
  }, [paseo, puerta, redirige, mundo]);

  if (redirige) return <Navigate to="/ruta" replace />;

  const parar = () => {
    setPaseo(false);
    if (puerta === true) pasar();
  };
  const entrar = () => {
    precargarAcceso();
    navegar("/sign-in", { state: { cruce: true, mundo } });
  };
  const activo = MUNDOS[mundo];

  return (
    <main className="pc">
      <MundoHondo mundo={mundo} vista="portada" />
      {puerta && (
        <div className={`pc-puerta ${puerta}`}>
          <EscenaPuerta ref={refPuerta} mundo={mundo} alAbrir={alAbrir} />
        </div>
      )}
      <div className="pc-capa">
        <header className="pc-cabecera">
          <MarcaWukong />
          <SelectorIdioma />
        </header>

        <div className="pc-texto">
          <h1 key={mundo} className="pc-titulo" aria-label={`${activo.titulo.join(" ")} · ${activo.tituloZh}`}>
            {activo.titulo.map((parte) => (
              <span key={parte} className="pc-renglon" aria-hidden="true">
                {[...parte].map((l, i) => (
                  <i key={i} style={{ "--i": i }}>{l === " " ? "\u00a0" : l}</i>
                ))}
              </span>
            ))}
          </h1>
          <p key={`${mundo}-lema`} className="pc-lema">
            <b lang="zh-Hans">{activo.tituloZh}</b>
            {activo.lema}
            <span lang="zh-Hans">{activo.lemaZh}</span>
          </p>
          <div className="pc-acciones">
            <button type="button" className="pc-btn pc-btn-entrar" onClick={entrar} onPointerEnter={precargarAcceso} onFocus={precargarAcceso}>
              <LogInIcon size={21} strokeWidth={2.6} aria-hidden="true" />
              Iniciar sesión · 登录
            </button>
            <button type="button" className="pc-btn pc-btn-cristal" onClick={() => { parar(); refHoja.current.showModal(); }}>
              <MessageCircleIcon size={18} strokeWidth={2.4} aria-hidden="true" />
              ¿Sin cuenta? · 没有账号？
            </button>
          </div>
        </div>

        <div className={`pc-mundos ${paseo && !puerta ? "paseo" : ""}`} style={{ "--paseo": `${PASEO}ms` }} role="group" aria-label="Elige un mundo · 选择一个世界">
          {CLAVES.map((clave) => (
            <button
              key={clave}
              type="button"
              className="pc-mundo"
              aria-pressed={clave === mundo}
              onPointerEnter={(e) => e.pointerType === "mouse" && mundoHondo()?.preparar(clave)?.catch(() => {})}
              onClick={() => { parar(); setMundo(clave); }}
            >
              <i aria-hidden="true" />
              {MUNDOS[clave].es}
              <span lang="zh-Hans">{MUNDOS[clave].zh}</span>
            </button>
          ))}
        </div>
      </div>
      <HojaCuenta ref={refHoja} />
    </main>
  );
}
