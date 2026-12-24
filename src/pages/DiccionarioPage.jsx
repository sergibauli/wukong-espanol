import { LightShell } from "../components/layout/LightShell.jsx";
import { useFavorites } from "../lib/favorites.js";
import { DiccionarioMesa } from "../components/herramientas/DiccionarioMesa.jsx";
import "../styles/v34-voz-diccionario.css";

// Diccionario español–chino: cuatro tomos (uno por nivel) en un solo libro. La pantalla es la misma en todos los
// tamaños (components/herramientas/DiccionarioMesa.jsx); aquí solo se dice de dónde sale cada tomo.
const TOMOS = [
  { key: "A1", nombre: "Tomo de Bambú", nombreZh: "竹简卷", load: () => import("../data/diccionarios/a1Dictionary.js").then((m) => m.a1Dictionary) },
  { key: "A2", nombre: "Tomo de Linternas", nombreZh: "灯笼卷", load: () => import("../data/diccionarios/a2Dictionary.js").then((m) => m.a2Dictionary) },
  { key: "B1", nombre: "Tomo de Tinta", nombreZh: "墨卷", load: () => import("../data/diccionarios/b1Dictionary.js").then((m) => m.b1Dictionary) },
  { key: "B2", nombre: "Tomo del Palacio", nombreZh: "宫阙卷", load: () => import("../data/diccionarios/b2Dictionary.js").then((m) => m.b2Dictionary) },
];

const norm = (text) => String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// Inicial de la palabra sin signos (¿, ¡) ni tildes; la Ñ se conserva
const inicial = (text) => {
  const letra = String(text || "").replace(/^[^\p{L}]+/u, "")[0] || "";
  return letra.toUpperCase() === "Ñ" ? "Ñ" : norm(letra).toUpperCase();
};

export default function DiccionarioPage() {
  const favoritos = useFavorites();
  return (
    <LightShell>
      <DiccionarioMesa tomos={TOMOS} norm={norm} inicial={inicial} favoritos={favoritos} />
    </LightShell>
  );
}
