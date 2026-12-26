// El viaje del Rey Mono · 美猴王之旅 — juego de recorrido (oca + parchís): para tirar el dado hay que acertar una pregunta.
// v34 · «La montaña de los 40 pasos». Aquí solo la entrada; la partida está en ./viaje/ViajePartida.jsx y la escena en ./viaje/montana.js.
import * as React from "react";
import { useLocation, useNavigate } from "react-router";
import CATALOGO from "../../data/modulos/catalog.json";
import { contenidoJuego } from "../../lib/contenidoJuego.js";
import { ElegirUnidadJuego } from "../../components/juegos/ElegirUnidadJuego.jsx";
import { MundoViaje } from "./viaje/Cielo.jsx";
import { ElegirModo, SOLO } from "./viaje/ElegirModo.jsx";
import ViajePartida from "./viaje/ViajePartida.jsx";

export default function ViajeMonoPage() {
  const location = useLocation(), navigate = useNavigate();
  const numero = Number(new URLSearchParams(location.search).get("m")) || null;
  const [modo, setModo] = React.useState(SOLO);
  const [jugando, setJugando] = React.useState(null); // número de la unidad en juego
  const contenido = React.useMemo(() => {
    const datos = jugando ? contenidoJuego(jugando) : null;
    return datos ? { ...datos, nivel: datos.nivel || CATALOGO.find((u) => u.numero === datos.numero)?.nivel || "" } : null;
  }, [jugando]);
  // Atrás del navegador a otra unidad (o a ninguna): se vuelve a la entrada
  React.useEffect(() => { if (jugando && numero !== jugando) setJugando(null); }, [numero]); // eslint-disable-line react-hooks/exhaustive-deps

  if (contenido) return <ViajePartida key={contenido.numero} contenido={contenido} config={modo} alSalir={() => navigate("/juegos")} alCambiarUnidad={() => setJugando(null)} />;
  return (
    <ElegirUnidadJuego
      juego={{ clave: "viaje-mono", titulo: "El viaje del Rey Mono", tituloZh: "美猴王之旅", sello: "旅", desc: "Acierta, tira el dado y sube los 40 pasos hasta el Paraíso del Oeste.", descZh: "答对就掷骰子，登上40级台阶，直达西天。", mundo: <MundoViaje />, extra: <ElegirModo valor={modo} onCambiar={setModo} /> }}
      unidadActual={numero}
      onElegir={(n) => { setJugando(n); if (n !== numero) navigate(`${location.pathname}?m=${n}`); }}
    />
  );
}
