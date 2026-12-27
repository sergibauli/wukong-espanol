// v34 · Viaje del Rey Mono: contra la máquina (se elige entre cinco personajes; el rival es el Rey Mono, o Yumimi si eres él) o 2–4 personas en el mismo dispositivo.
import * as React from "react";
import { UsersIcon } from "lucide-react";
import { FICHAS, HEROES, imagen, retrato } from "./personajes.js";
import { HojaPartida, BotonPartida } from "../tablero/MarcoPartida.jsx";

export const SOLO = { modo: "mono", heroe: "jade", cuantos: 1, nombres: [] };

/** `valor`: configuración elegida; `onCambiar(config)`. Por defecto se es Yumimi, contra el Rey Mono. */
export function ElegirModo({ valor, onCambiar }) {
  const [hoja, setHoja] = React.useState(false);
  const [cuantos, setCuantos] = React.useState(Math.max(2, valor.cuantos)), [nombres, setNombres] = React.useState(["", "", "", ""]);
  const varios = valor.modo === "varios";
  return (
    <>
      <div className="vj-heroes" role="radiogroup" aria-label="¿Quién sube? · 谁来登山？">
        {Object.entries(HEROES).map(([c, h]) => (
          <button key={c} type="button" role="radio" className={`es-${c}`} aria-checked={!varios && valor.heroe === c} onClick={() => onCambiar({ ...SOLO, heroe: c })}>
            <img src={imagen(c, c === "oro" || c === "jade" ? undefined : "trofeo")} alt="" /><span>{h.nombre} <i>{h.mote}</i></span>
          </button>
        ))}
        <button type="button" role="radio" aria-checked={varios} aria-label="De 2 a 4 jugadores en este dispositivo · 2–4人同屏" onClick={() => setHoja(true)}>
          <UsersIcon size={34} aria-hidden="true" /><span>{varios ? `Sois ${valor.cuantos}` : "Varios"} <i>{varios ? `${valor.cuantos}人同屏` : "2–4人同屏"}</i></span>
        </button>
      </div>
      {hoja && (
        <HojaPartida titulo="¿Quién viaja?" tituloZh="谁来玩？" alCerrar={() => setHoja(false)}
          acciones={<BotonPartida tono="oro" onClick={() => { onCambiar({ modo: "varios", heroe: valor.heroe, cuantos, nombres: nombres.map((n) => n.trim()) }); setHoja(false); }}>Listo · 好了</BotonPartida>}>
          <div className="vj-cuantos" role="group" aria-label="Número de jugadores · 玩家人数">
            {[2, 3, 4].map((n) => <button key={n} type="button" aria-pressed={cuantos === n} onClick={() => setCuantos(n)}>{n}</button>)}
          </div>
          <div className="vj-nombres">
            {FICHAS.slice(0, cuantos).map((f, i) => (
              <label key={f.color}>
                <span className={`vj-cara es-${f.color}`} aria-hidden="true"><img src={retrato(f.color)} alt="" /></span>
                <input value={nombres[i]} maxLength={12} placeholder={`Jugador ${i + 1} · 玩家${i + 1}`} aria-label={`Nombre del jugador ${i + 1} · 玩家${i + 1}的名字`} onChange={(e) => setNombres((l) => l.map((x, k) => (k === i ? e.target.value : x)))} />
              </label>
            ))}
          </div>
        </HojaPartida>
      )}
    </>
  );
}
