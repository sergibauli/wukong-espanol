// v38 · Un tesoro del «Viaje al Oeste» por tipo de ejercicio: el objeto hace lo que se hace en él.
// Arte: scripts/guia-arte/tesoros.py → public/theme/guia/tesoro-*.webp
import * as React from "react";

export const TESOROS = {
  // Lecciones
  words1: { img: "calabaza", es: "La calabaza que atrapa lo que nombras", zh: "紫金葫芦" },
  words2: { img: "melocotones", es: "Los melocotones de la inmortalidad", zh: "蟠桃" },
  idea: { img: "perla", es: "La perla que da luz", zh: "夜明珠" },
  phrases: { img: "abanico", es: "El abanico que levanta el viento", zh: "芭蕉扇" },
  review: { img: "corona", es: "La corona de Wukong", zh: "凤翅紫金冠" },
  // Práctica
  seleccionar: { img: "varillas", es: "Saca la varilla buena", zh: "签筒" },
  verdaderoFalso: { img: "espejo", es: "El espejo que no miente", zh: "照妖镜" },
  completar: { img: "jade", es: "Oro para el hueco del jade", zh: "金镶玉" },
  ordenar: { img: "bambu", es: "Las tiras de bambú, en su orden", zh: "竹简" },
  traducir: { img: "pasaporte", es: "El salvoconducto de dos lenguas", zh: "通关文牒" },
  emparejar: { img: "aros", es: "Los aros que encajan", zh: "乾坤圈" },
};

export const Tesoro = ({ de }) => <img className="un38s-tesoro" data-tesoro={TESOROS[de]?.img} src={`./theme/guia/tesoro-${TESOROS[de]?.img}.webp`} alt="" width="240" height="240" decoding="async" draggable="false" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />;
