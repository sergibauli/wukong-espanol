// v34 · Viaje del Rey Mono: contra el Rey Mono o 2–4 personas en el mismo dispositivo.
import * as React from "react";
import { UsersIcon } from "lucide-react";
import { HojaPartida, BotonPartida } from "../tablero/MarcoPartida.jsx";

export const FICHAS = [{ color: "jade", es: "Verde", zh: "绿" }, { color: "oro", es: "Dorado", zh: "金" }, { color: "laca", es: "Rojo", zh: "红" }, { color: "lapis", es: "Azul", zh: "蓝" }];
export const SOLO = { modo: "mono", cuantos: 1, nombres: [] };

/** `valor`: configuración elegida; `onCambiar(config)`. Por defecto se juega contra el Rey Mono. */
export function ElegirModo({ valor, onCambiar }) {
  const [hoja, setHoja] = React.useState(false);
  const [cuantos, setCuantos] = React.useState(Math.max(2, valor.cuantos)), [nombres, setNombres] = React.useState(["", "", "", ""]);
  const varios = valor.modo === "varios";
  return (
    <>
      <div className="vj-modo" role="radiogroup" aria-label="Modo de juego · 游戏模式">
        <button type="button" role="radio" aria-checked={!varios} onClick={() => onCambiar(SOLO)}>
          <img src="./mono/feliz.webp" alt="" /><span>Contra el Rey Mono <i>挑战美猴王</i></span>
        </button>
        <button type="button" role="radio" aria-checked={varios} onClick={() => setHoja(true)}>
          <UsersIcon size={22} aria-hidden="true" /><span>{varios ? `${valor.cuantos} jugadores` : "2–4 jugadores"} <i>{varios ? `${valor.cuantos}人同屏` : "同屏对战"}</i></span>
        </button>
      </div>
      {hoja && (
        <HojaPartida titulo="¿Quién viaja?" tituloZh="谁来玩？" alCerrar={() => setHoja(false)}
          acciones={<BotonPartida tono="oro" onClick={() => { onCambiar({ modo: "varios", cuantos, nombres: nombres.map((n) => n.trim()) }); setHoja(false); }}>Listo · 好了</BotonPartida>}>
          <div className="vj-cuantos" role="group" aria-label="Número de jugadores · 玩家人数">
            {[2, 3, 4].map((n) => <button key={n} type="button" aria-pressed={cuantos === n} onClick={() => setCuantos(n)}>{n}</button>)}
          </div>
          <div className="vj-nombres">
            {FICHAS.slice(0, cuantos).map((f, i) => (
              <label key={f.color}>
                <span className={`vj-cara es-${f.color}`} aria-hidden="true"><img src={`./juegos/viaje/ficha-${f.color}.webp`} alt="" /></span>
                <input value={nombres[i]} maxLength={12} placeholder={`Jugador ${i + 1} · 玩家${i + 1}`} aria-label={`Nombre del jugador ${i + 1} · 玩家${i + 1}的名字`} onChange={(e) => setNombres((l) => l.map((x, k) => (k === i ? e.target.value : x)))} />
              </label>
            ))}
          </div>
        </HojaPartida>
      )}
    </>
  );
}
