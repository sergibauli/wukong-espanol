import * as React from "react";
import { sinMovimiento } from "../herramientas/comun.jsx";

// El tesoro de cada tema: una figurita que gira. Sin la tira de giros (red lenta) se ve la foto de frente.
const PIEZAS = [
  [/número/i, "abaco"], [/verbo/i, "molinillo"], [/color|adjetivo/i, "colores"], [/saludo|comunicaci|medios de|tecnología y medios|lengua/i, "campana"],
  [/casa|hogar|vivienda|hotel/i, "casa"], [/comida|restaurante|vida cotidiana/i, "tetera"], [/familia|relaciones|sentimiento|emocion/i, "corazon"],
  [/salud|cuerpo|medicina/i, "calabaza"], [/ciudad y|historia/i, "pagoda"], [/ropa|moda|descripción/i, "abanico"], [/país|turismo|internacional/i, "globo"],
  [/transporte/i, "junco"], [/tiempo/i, "sol"], [/animal/i, "carpa"], [/ambiente|naturaleza/i, "loto"], [/compras|economía/i, "monedas"],
  [/deporte/i, "balon"], [/derecho/i, "balanza"], [/ciencia|tecnología/i, "esfera"], [/filosof|psicolog|misterio/i, "espejo"], [/arte|cultura/i, "colores"],
  [/profesion|política|sociedad/i, "sello"], [/escuela|estudio|educaci|literatura/i, "libro"],
];
export const piezaDe = (tema) => (tema && PIEZAS.find(([re]) => re.test(tema))?.[1]) || "campana";
const VISTAS = 36, LADO = 6;
const foto = (n) => `./theme/botica/piezas/${n}.webp`;
export const fotoDe = (tema) => foto(piezaDe(tema));

/** Figurita quieta, para los cajones de temas. */
export const PiezaFoto = ({ tema }) => <img className="bt34-pieza" src={foto(piezaDe(tema))} alt="" aria-hidden="true" draggable="false" loading="lazy" onError={(ev) => (ev.currentTarget.style.visibility = "hidden")} />;

/** Figurita que da una vuelta al salir del cajón; se puede girar con el dedo o el ratón. */
export function PiezaViva({ tema }) {
  const n = piezaDe(tema), caja = React.useRef(null), mando = React.useRef({});
  // Si lo trae Wukong volando, aparece cuando él llega (se decide al nacer para que no se repita la entrada)
  React.useLayoutEffect(() => {
    const t = caja.current.parentElement;
    if (t.closest(".bt34")?.dataset.vuela != null) t.dataset.llega = "";
  }, []);
  React.useEffect(() => {
    const el = caja.current, m = (mando.current = { vista: 0, marco: 0 });
    let vivo = true;
    const pon = (v) => {
      m.vista = v;
      const k = ((Math.round(v) % VISTAS) + VISTAS) % VISTAS;
      el.style.backgroundPosition = `${((k % LADO) / (LADO - 1)) * 100}% ${(Math.floor(k / LADO) / (LADO - 1)) * 100}%`;
    };
    m.pon = pon;
    m.gira = (vueltas = 1, ms = 1900) => {
      cancelAnimationFrame(m.marco);
      const t0 = performance.now(), desde = m.vista, hasta = Math.round(desde / VISTAS) * VISTAS + vueltas * VISTAS;
      const paso = (t) => {
        const u = Math.min(1, Math.max(0, (t - t0) / ms));
        pon(desde + (hasta - desde) * (1 - (1 - u) ** 3));
        if (u < 1) m.marco = requestAnimationFrame(paso);
      };
      m.marco = requestAnimationFrame(paso);
    };
    const tira = new Image();
    tira.onload = () => {
      if (!vivo) return;
      m.lista = true;
      el.dataset.gira = "";
      el.style.backgroundImage = `url("${tira.src}")`;
      pon(0);
      if (!sinMovimiento()) m.gira();
    };
    // Al teclear, la ficha cambia a cada letra: solo se baja la tira de la palabra en la que uno se queda
    const espera = setTimeout(() => (tira.src = `./theme/botica/piezas/${n}-giro.webp`), 260);
    return () => ((vivo = false), clearTimeout(espera), cancelAnimationFrame(m.marco));
  }, [n]);
  return (
    <div
      className="bt34-tesoro" aria-hidden="true"
      onPointerDown={(ev) => {
        const m = mando.current;
        if (!m.lista) return;
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
        cancelAnimationFrame(m.marco);
        m.x = ev.clientX; m.de = m.vista; m.movido = false;
      }}
      onPointerMove={(ev) => {
        const m = mando.current;
        if (m.x == null) return;
        if (Math.abs(ev.clientX - m.x) > 4) m.movido = true;
        m.pon(m.de + (ev.clientX - m.x) / 5);
      }}
      onPointerUp={() => {
        const m = mando.current;
        if (m.x != null && !m.movido && !sinMovimiento()) m.gira();
        m.x = null;
      }}
      onPointerCancel={() => (mando.current.x = null)}
    >
      <i ref={caja} style={{ backgroundImage: `url("${foto(n)}")` }} />
    </div>
  );
}
