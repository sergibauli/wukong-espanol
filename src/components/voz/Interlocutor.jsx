// v34 · Con quién habla el alumno: la máscara de ópera en 3D (Rey Mono o juez Bao) y el rótulo de su estado.
import * as React from "react";
import { EarIcon, HandIcon, HourglassIcon, Volume2Icon } from "lucide-react";
import { Objeto } from "../tres/index.jsx";
import { esperaMascara } from "../tres/esperasSecciones.jsx";
import fotoMono from "./3d/mascara-mono.webp";
import fotoJuez from "./3d/mascara-juez.webp";
import { perezosaAdorno } from "../../lib/perezosa.js";

const PiezaMascara = perezosaAdorno(() => import("./3d/ObjetoMascara.jsx"));

/**
 * <Interlocutor personaje="mono" estado="escucha" etiqueta="…" onPulsar={…} />
 * - personaje: "mono" (tutor) | "juez" (examinador) · estado: "turno" | "escucha" | "piensa" | "habla"
 * - leerMicro: () => 0–1, nivel real del micrófono (sin él, el aro de escuchar se queda abierto y quieto)
 * - golpe: al cambiar de número, el juez golpea la mesa; alGolpear se llama en el instante del impacto
 */
export function Interlocutor({ personaje = "mono", estado = "turno", leerMicro, golpe = 0, alGolpear, etiqueta, onPulsar, className = "" }) {
  return (
    <Objeto Pieza={PiezaMascara} clase="mascara" className={className} etiqueta={etiqueta} onPulsar={onPulsar}
      onPasar={(d) => d === "golpe" && alGolpear?.()}
      valores={{ personaje, estado, golpe, micro: !!leerMicro, leerMicro }}
      espera={esperaMascara(personaje)} alternativa={<img src={personaje === "juez" ? fotoJuez : fotoMono} alt="" />} />
  );
}

const ROTULOS = {
  turno: [HandIcon, "Tu turno", "轮到你了"],
  escucha: [EarIcon, "Te escucho", "我在听"],
  piensa: [HourglassIcon, "Pensando", "思考中"],
  habla: [Volume2Icon, "Hablando", "说话中"],
};

/** El estado, en palabras y con icono. `textos` cambia el rótulo: { turno: ["Prepárate", "准备"] }. */
export function RotuloEstado({ estado, textos, clase }) {
  const [Icono, es, zh] = ROTULOS[estado], [e, z] = textos?.[estado] || [es, zh];
  return (
    <span className={`${clase} ${estado}`} role="status" aria-live="polite">
      <Icono size={18} aria-hidden="true" /> {e} <span lang="zh">{z}</span>
    </span>
  );
}

// ---------- texto y voz ----------
const CHINO = /[㐀-鿿　-〿＀-￯（）]+/;
/** Trocea un texto en palabras que se dicen (español) y lo demás (chino, espacios y signos): [{ t, n, zh }], n = nº de palabra o -1. */
export function trocear(texto, desde = 0) {
  let n = desde;
  return String(texto).split(new RegExp(`(\\s+|${CHINO.source})`, "g")).filter(Boolean).map((t) => ({ t, zh: CHINO.test(t), n: !CHINO.test(t) && /[\p{L}\d]/u.test(t) ? n++ : -1 }));
}
