import { LightShell } from "../components/layout/LightShell.jsx";
import { useFavorites } from "../lib/favorites.js";
import { Botica } from "../components/diccionario/Botica.jsx";
import "../styles/v34-diccionario-botica.css";

// Diccionario español–chino (#/diccionarios): la botica de palabras, a pantalla completa. Ver components/diccionario/.
export default function DiccionarioPage() {
  const favoritos = useFavorites();
  return (
    <LightShell>
      <Botica favoritos={favoritos} />
    </LightShell>
  );
}
