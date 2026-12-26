// El viaje del Rey Mono · 美猴王之旅 — juego de recorrido (oca + parchís): para tirar el dado hay que acertar una pregunta.
// v34 · «La torre de los 60 pasos». Aquí solo la entrada; la partida está en ./viaje/ViajePartida.jsx y la escena en ./viaje/montana.js.
import * as React from "react";
import { useLocation, useNavigate } from "react-router";
import CATALOGO from "../../data/modulos/catalog.json";
import { cargarUnidadJuego, contenidoJuego } from "../../lib/contenidoJuego.js";
import { ElegirUnidadJuego } from "../../components/juegos/ElegirUnidadJuego.jsx";
import { MundoViaje } from "./viaje/Cielo.jsx";
import { ElegirModo, SOLO } from "./viaje/ElegirModo.jsx";
import { useMusica } from "./viaje/musica.js";
import ViajePartida from "./viaje/ViajePartida.jsx";

const MAX_UNIDADES = 10; // una partida son unas 20–40 preguntas: con más unidades, muchas no saldrían
const leerUnidades = (numero, mas) => [...new Set([numero, ...mas.split(",").map(Number)])].filter((n) => CATALOGO.some((u) => u.numero === n)).slice(0, MAX_UNIDADES);

export default function ViajeMonoPage() {
  const location = useLocation(), navigate = useNavigate();
  // ?m=3 es la unidad; con varias, ?m=3&mas=5,8 (así `m` sigue siendo un número, como en los demás juegos)
  const params = new URLSearchParams(location.search), numero = Number(params.get("m")) || null, mas = params.get("mas") || "";
  const deLaRuta = React.useMemo(() => (numero ? leerUnidades(numero, mas) : []), [numero, mas]);
  const [modo, setModo] = React.useState(SOLO);
  const [jugando, setJugando] = React.useState(null); // unidades en juego: «3» o «3,5,8»
  const [error, setError] = React.useState(""), mando = React.useRef(null);
  useMusica("camino");
  const contenido = React.useMemo(() => {
    const unidades = (jugando || "").split(",").map((n) => n && contenidoJuego(Number(n))).filter(Boolean)
      .map((datos) => ({ ...datos, nivel: datos.nivel || CATALOGO.find((u) => u.numero === datos.numero)?.nivel || "" }));
    if (unidades.length < 2) return unidades[0] || null;
    return { ...unidades[0], unidades, rotulo: unidades.length > 3 ? `${unidades.length} unidades` : unidades.map((u) => `U${u.numero}`).join(" + ") };
  }, [jugando]);
  // Atrás del navegador a otra unidad (o a ninguna): se vuelve a la entrada
  React.useEffect(() => { if (jugando && deLaRuta.join() !== jugando) setJugando(null); }, [deLaRuta]); // eslint-disable-line react-hooks/exhaustive-deps

  const empezar = async (n, lista = [n]) => {
    setError("");
    const datos = await Promise.all(lista.map(cargarUnidadJuego)), faltan = lista.filter((_, i) => !datos[i]);
    if (faltan.length) return setError(`No se ha podido cargar la unidad ${faltan.join(", ")}. Revisa la conexión y recarga la página. · 第${faltan.join("、")}单元加载失败，请检查网络后刷新页面。`);
    setJugando(lista.join());
    if (lista.join() !== deLaRuta.join()) navigate(`${location.pathname}?m=${lista[0]}${lista.length > 1 ? `&mas=${lista.slice(1).join(",")}` : ""}`);
  };

  if (contenido) return <ViajePartida key={jugando} contenido={contenido} config={modo} alSalir={() => navigate("/juegos")} alCambiarUnidad={() => setJugando(null)} />;
  return (
    <ElegirUnidadJuego
      juego={{ clave: "viaje-mono", titulo: "El viaje del Rey Mono", tituloZh: "美猴王之旅", sello: "旅", desc: "Acierta, tira el dado y sube los 60 pasos hasta el Paraíso del Oeste.", descZh: "答对就掷骰子，登上60级台阶，直达西天。", mundo: <MundoViaje modo={modo} mando={mando} />, alJugar: () => mando.current?.celebrar(), extra: <ElegirModo valor={modo} onCambiar={setModo} /> }}
      unidadActual={numero}
      variasUnidades={MAX_UNIDADES}
      unidadesActuales={deLaRuta}
      error={error}
      onElegir={empezar}
    />
  );
}
