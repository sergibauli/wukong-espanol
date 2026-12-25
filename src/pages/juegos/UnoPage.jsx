// v37 · UNO: «Los cuatro mundos». Aquí solo se elige la unidad y se prepara el vocabulario;
// la partida (reglas, mesa 3D y pantalla) está en ./uno/.
import * as React from "react";
import { useLocation, useNavigate } from "react-router";
import CATALOGO from "../../data/modulos/catalog.json";
import { a as palabrasParaJuego } from "../../lib/juegos-utils.js";
import { useSound } from "../../lib/sound.jsx";
import { useLanguage } from "../../lib/i18n.jsx";
import { SelectorTemaJuego } from "../../components/juegos/SelectorTemaJuego.jsx";
import UnoPartida from "./uno/UnoPartida.jsx";
import EntradaUno from "./uno/EntradaUno.jsx";

// «Soy de…» se enseña como «Soy de»: en una carta, los puntos suspensivos parecen texto cortado (al oírla, va tal cual)
const sinPuntos = (t) => t.trim().replace(/\s*(\.{2,}|…+|。{2,})$/, "");

// Paréntesis de ancho completo en el chino (en otros idiomas de ayuda, el texto va tal cual: es la clave del diccionario)
const zhBonito = (t) => t.replace(/\s*\(/g, "（").replace(/\)/g, "）");

export default function UnoPage() {
  const [partida, setPartida] = React.useState(null); // { id, palabras }
  const [error, setError] = React.useState("");
  const { playClick } = useSound();
  const { ayuda } = useLanguage();
  const navegar = useNavigate();
  const { search } = useLocation();

  const iniciar = (moduloId) => {
    playClick();
    const palabras = palabrasParaJuego(moduloId || undefined)
      .filter((p) => p.espanol && p.chino)
      .map((p) => ({ es: sinPuntos(p.espanol), zh: ayuda === "zh" ? zhBonito(sinPuntos(p.chino)) : sinPuntos(p.chino), voz: p.espanol.trim() }));
    if (!palabras.length) { setError("Esta unidad no tiene palabras para jugar."); return; }
    setError("");
    setPartida({ id: moduloId, palabras });
  };

  if (!partida) return <SelectorTemaJuego juego="uno" mundo={<EntradaUno />} onIniciar={iniciar} error={error} />;
  const numero = Number(partida.id?.split("-")[1]) || Number(new URLSearchParams(search).get("m")) || null;
  const unidad = numero && CATALOGO.find((u) => u.numero === numero);
  return (
    <UnoPartida key={partida.id || "todas"} palabras={partida.palabras} unidad={unidad ? `U${numero} · ${unidad.nivel}` : "Todas · 全部"}
      alSalir={() => navegar("/juegos")} alCambiarUnidad={() => setPartida(null)} />
  );
}
