import * as React from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router";

// El estado de la pantalla vive en la dirección (#/diccionarios?q=…&p=…): se puede volver, recargar y compartir.
const CAMPOS = ["q", "vista", "nivel", "tema", "p"];
const leer = (search) => {
  const s = new URLSearchParams(search);
  return Object.fromEntries(CAMPOS.map((c) => [c, s.get(c) || ""]));
};
const escribir = (e) => {
  const s = new URLSearchParams();
  for (const c of CAMPOS) if (e[c]) s.set(c, e[c]);
  const t = s.toString();
  return t ? `?${t}` : "";
};
const ENTRADA = "bt34:entrada";

export function useDireccion() {
  const location = useLocation(), navigate = useNavigate(), tipo = useNavigationType();
  const [estado, setEstado] = React.useState(() => leer(location.search));
  const vivo = React.useRef(estado), reloj = React.useRef(0), clave = React.useRef(location.key + location.search);

  // Dónde se entró al diccionario, para que «Salir» vuelva a la pantalla de antes aunque se hayan abierto muchas palabras
  React.useEffect(() => {
    const idx = window.history.state?.idx ?? 0;
    try {
      const g = sessionStorage.getItem(ENTRADA);
      if (tipo === "PUSH" || g === null || +g > idx) sessionStorage.setItem(ENTRADA, String(idx));
    } catch {}
    return () => clearTimeout(reloj.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Atrás y adelante
  React.useEffect(() => {
    const k = location.key + location.search;
    if (clave.current === k) return;
    clave.current = k;
    clearTimeout(reloj.current);
    // la barra de direcciones va por delante del router: lo tecleado se guarda sin pasar por él
    const h = window.location.hash, i = h.indexOf("?");
    vivo.current = leer(i < 0 ? "" : h.slice(i));
    setEstado(vivo.current);
  }, [location.key, location.search]);

  const apuntar = () => {
    clearTimeout(reloj.current);
    window.history.replaceState(window.history.state, "", `#/diccionarios${escribir(vivo.current)}`);
  };
  /** Cambia el estado al momento. `paso`: deja una entrada en el historial («atrás» lo deshace). */
  const cambiar = React.useCallback((parche, paso = false) => {
    if (paso) apuntar();
    vivo.current = { ...vivo.current, ...parche };
    setEstado(vivo.current);
    if (paso) {
      const search = escribir(vivo.current);
      navigate({ pathname: "/diccionarios", search }, { state: { fichas: paso === "ficha" ? (window.history.state?.usr?.fichas || 0) + 1 : 0 } });
      clave.current = window.history.state?.key + search; // este paso es nuestro: que su aviso no pise lo que se siga tecleando
    }
    else (clearTimeout(reloj.current), (reloj.current = setTimeout(apuntar, 300)));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** Cierra la ficha del móvil: vuelve a la lista de la que se partió, aunque se haya ido de palabra en palabra. */
  const cerrarFicha = React.useCallback(() => {
    const n = window.history.state?.usr?.fichas || 0;
    if (n) navigate(-n);
    else cambiar({ p: "" });
  }, [cambiar, navigate]);
  const salir = React.useCallback(() => {
    let entrada = 0;
    try {
      entrada = +sessionStorage.getItem(ENTRADA) || 0;
    } catch {}
    const idx = window.history.state?.idx ?? 0;
    if (entrada > 0 && idx >= entrada) navigate(entrada - 1 - idx);
    else navigate("/ruta");
  }, [navigate]);
  return { estado, cambiar, cerrarFicha, salir };
}
