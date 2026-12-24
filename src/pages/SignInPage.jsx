import { useAuth } from "@clerk/clerk-react";
import { ArrowLeftIcon, ShieldCheckIcon } from "lucide-react";
import * as React from "react";
import { useNavigate, useLocation, Link } from "react-router";
import { FormularioAcceso } from "../components/portada/FormularioAcceso.jsx";
import { MundoHondo, mundoDeLaHora } from "../components/portada/MundoHondo.jsx";
import { mundoHondo } from "../components/portada/mundoHondo.js";
import { prefiereQuietud, useClaseHtml } from "../components/portada/vida.js";
import { precargar } from "../lib/precarga.js";
import { MUNDOS } from "../components/portada/mundosPuerta.js";
import "../../packages/imperial/src/tokens.css"; // tipografías (--im-font-*)
import "../styles/v21-acceso.css";
import "../styles/v34-marco-entrar.css";

// Sin ClerkProvider (pruebas locales) los hooks de Clerk lanzan: se trata como «no ha entrado»
function useAuthSeguro() {
  try {
    return useAuth();
  } catch {
    return { isLoaded: true, isSignedIn: false };
  }
}

export default function SignInPage() {
  const { isSignedIn, isLoaded } = useAuthSeguro();
  const navegar = useNavigate();
  useClaseHtml("pc-html");
  // Viene de cruzar la puerta en la portada: el paisaje es el mismo y sigue vivo; el formulario aparece encima
  const { state } = useLocation();
  const [mundo] = React.useState(() => (MUNDOS[state?.mundo] ? state.mundo : mundoDeLaHora()));
  const entrandoRef = React.useRef(false);
  const [paso, setPaso] = React.useState("datos");
  const [triunfo, setTriunfo] = React.useState(false);
  const refPapel = React.useRef(null);

  // Ya tenía sesión al llegar: directo a la app (sin celebración)
  React.useEffect(() => {
    if (isLoaded && isSignedIn && !entrandoRef.current) navegar("/dashboard");
  }, [isLoaded, isSignedIn, navegar]);
  React.useEffect(() => {
    try {
      const caduca = sessionStorage.getItem("dele_expiry");
      if (sessionStorage.getItem("dele_auth") === "true" && caduca && Date.now() < Number(caduca)) navegar("/dashboard");
    } catch {}
  }, [navegar]);

  const avisar = React.useCallback((evento) => {
    if (evento.startsWith("paso:")) setPaso(evento.slice(5));
    else if (evento === "clave:dentro") {
      precargar("/ruta"); // baja mientras escribe: al entrar ya está lista
      mundoHondo()?.deEspaldas(true); // el Rey Mono no mira
    } else if (evento === "clave:fuera") mundoHondo()?.deEspaldas(false);
    else if (evento === "error") {
      // Sacudida del panel sin volver a montar el formulario (no se pierde lo escrito)
      if (!prefiereQuietud()) refPapel.current?.animate?.([{ translate: "0" }, { translate: "-8px" }, { translate: "7px" }, { translate: "-4px" }, { translate: "0" }], { duration: 420, easing: "ease-out" });
    } else if (evento === "entrando") {
      entrandoRef.current = true;
      precargar("/ruta");
    }
  }, []);
  const alEntrar = () => {
    setTriunfo(true);
    mundoHondo()?.despegar();
    setTimeout(() => navegar("/dashboard"), prefiereQuietud() ? 200 : 1500);
  };

  const recupera = paso === "olvido" || paso === "nueva";
  return (
    <div className={`v21 ${triunfo ? "v21-triunfo" : ""}`} data-mundo={mundo}>
      <MundoHondo mundo={mundo} vista="acceso" />

      <Link to="/" className="mk34-en-volver">
        <ArrowLeftIcon size={20} aria-hidden="true" /> <span>Portada · 首页</span>
      </Link>

      <main ref={refPapel} className="v21-papel mk34-en" aria-labelledby="mk34-en-titulo">
        <div className="mk34-en-dentro">
          <p className="mk34-en-marca" translate="no">
            Wukong <span>Español · 悟空西语</span>
          </p>
          <h1 id="mk34-en-titulo">
            {paso === "codigo" ? "Verificación" : recupera ? "Recuperar acceso" : "Bienvenido de nuevo"}
            <span lang="zh-Hans">{paso === "codigo" ? "身份验证" : recupera ? "找回账号" : "欢迎回来"}</span>
          </h1>
          <FormularioAcceso alEntrar={alEntrar} avisar={avisar} />
          {paso === "datos" && (
            <p className="mk34-en-nota">
              <ShieldCheckIcon size={22} aria-hidden="true" />
              <span>
                Usa la cuenta que te dio tu academia
                <span lang="zh-Hans">请使用学校为你开通的账号</span>
              </span>
            </p>
          )}
        </div>
      </main>

      {triunfo && (
        <div className="v21-estallido" aria-hidden="true">
          <p className="v21-bienvenida">
            ¡Bienvenido!
            <b lang="zh-Hans">欢迎回来</b>
          </p>
        </div>
      )}
    </div>
  );
}
