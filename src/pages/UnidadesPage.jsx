import * as React from "react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { ListaUnidades } from "../components/unidades/ListaUnidades.jsx";
import { useGame } from "../lib/gamification.js";
import { leerProgreso, progresoUnidad } from "../lib/clases.js";
// Ajustes de la unidad y de la lección en pantallas pequeñas: llegaban con esta página y siguen llegando con ella
import "../styles/movil-unidades.css";
import "../styles/v31-fluidez-unidad.css";
import CATALOG from "../data/modulos/catalog.json";

// Cada nivel es un tramo del viaje con su mundo (los mismos que los niveles DELE)
const LEVELS = [
  { lv: "A1", es: "Principiantes", zh: "入门", mundo: "Jardín de bambú", mundoZh: "竹林春晓" },
  { lv: "A2", es: "Elemental", zh: "初级", mundo: "Festival de linternas", mundoZh: "元宵灯会" },
  { lv: "B1", es: "Intermedio", zh: "中级", mundo: "Montañas de tinta", mundoZh: "水墨山河" },
  { lv: "B2", es: "Avanzado", zh: "中高级", mundo: "Ciudad Prohibida", mundoZh: "紫禁之巅" },
];
const CLAVE_NIVEL = "ai-espanol:unidades-nivel";
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function UnidadesPage() {
  const game = useGame();
  const [nivel, setNivel] = React.useState(() => {
    try {
      const guardado = sessionStorage.getItem(CLAVE_NIVEL);
      if (LEVELS.some((L) => L.lv === guardado)) return guardado;
    } catch {}
    return "A1";
  });
  const elegirNivel = (lv) => {
    setNivel(lv);
    try {
      sessionStorage.setItem(CLAVE_NIVEL, lv);
    } catch {}
  };

  const progresos = React.useMemo(() => {
    const guardado = leerProgreso();
    return new Map(CATALOG.map((m) => [m.numero, progresoUnidad(m.numero, game.lessons, guardado)]));
  }, [game.lessons]);
  const resumen = React.useMemo(
    () =>
      LEVELS.map((L) => {
        const todas = CATALOG.filter((m) => m.nivel === L.lv);
        const siguiente = todas.find((m) => !progresos.get(m.numero).completa) || null;
        return { ...L, todas, total: todas.length, hechas: todas.filter((m) => progresos.get(m.numero).completa).length, siguiente };
      }),
    [progresos]
  );
  return (
    <LightShell>
      <ListaUnidades resumen={resumen} progresos={progresos} completadas={resumen.reduce((t, L) => t + L.hechas, 0)} total={CATALOG.length} nivel={nivel} onNivel={elegirNivel} norm={norm} />
    </LightShell>
  );
}
