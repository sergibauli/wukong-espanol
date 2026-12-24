// v34 · Repaso espaciado (cajas de Leitner: 1, 3, 7, 14 y 30 días): «La mesa de mahjong»
import * as React from "react";
import { MesaMahjong } from "../components/recursos/memoria/MesaMahjong.jsx";
import { useFavorites } from "../lib/favorites.js";
import { getSrsStats, getDueSrsCards, getSrsCards, SRS_BOX_LABELS_ES, removeSrsCard, reviewSrsCard, importSrsCards } from "../lib/srs.js";
import "../styles/v34-recursos-memoria.css";

export default function MemoriaPage() {
  const { favorites } = useFavorites();
  const [version, setVersion] = React.useState(0);
  const [aviso, setAviso] = React.useState("");
  const { stats, pendientes, tarjetas } = React.useMemo(() => ({ stats: getSrsStats(), pendientes: getDueSrsCards(), tarjetas: getSrsCards() }), [version]);
  const refrescar = () => setVersion((v) => v + 1);
  const enMesa = new Set(tarjetas.map((t) => t.word.trim().toLowerCase()));

  const importar = () => {
    const n = importSrsCards(favorites.map((fav) => ({ word: fav.word, chinese: fav.chinese, source: fav.source, level: fav.level })));
    refrescar();
    setAviso(`Importadas ${n} palabras · 已导入 ${n} 个单词`);
  };
  React.useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(""), 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  return (
    <MesaMahjong
      stats={stats}
      pendientes={pendientes}
      tarjetas={tarjetas}
      porCaja={SRS_BOX_LABELS_ES.map((_, caja) => tarjetas.filter((t) => t.box === caja).length)}
      favoritosNuevos={favorites.filter((f) => !enMesa.has(String(f.word).trim().toLowerCase())).length}
      aviso={aviso}
      onResponder={(palabra, sabia) => (reviewSrsCard(palabra, sabia), refrescar())}
      onImportar={importar}
      onQuitar={(palabra) => (removeSrsCard(palabra), refrescar())}
    />
  );
}
