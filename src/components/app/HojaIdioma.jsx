// Hoja inferior con el idioma de ayuda como lista de opciones (modo app, Ajustes y menú ⋮)
import * as React from "react";
import { IDIOMAS_AYUDA, useLanguage } from "../../lib/i18n.jsx";
import { HojaInferior, FilaLista } from "./HojaInferior.jsx";

export function HojaIdioma({ abierta, onCerrar, alElegir }) {
  const { ayuda, setAyuda } = useLanguage();
  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} titulo="Idioma de ayuda" subtitulo="辅助语言">
      <div className="m3-lista" role="radiogroup" aria-label="Idioma de ayuda · 辅助语言" translate="no">
        {IDIOMAS_AYUDA.map((l) => (
          <FilaLista
            key={l.code}
            role="radio"
            aria-checked={l.code === ayuda}
            activa={l.code === ayuda}
            onClick={() => {
              setAyuda(l.code);
              onCerrar();
              alElegir?.(l);
            }}
            icono={<span className="m3-bandera">{l.bandera}</span>}
            titulo={l.nombre}
            subtitulo={l.es}
            final={<span className={`m3-radio ${l.code === ayuda ? "on" : ""}`} aria-hidden="true" />}
          />
        ))}
      </div>
    </HojaInferior>
  );
}
