// v34 · El mundo del nivel, por capas, detrás de la guía: invierno en Pekín, atardecer en el desierto, Shanghái de noche
// y los ríos de Guilin. La cámara entra en el paisaje a medida que se lee (--s, de 0 a 1, lo pone SalaGuia).
import * as React from "react";
import { Aire } from "./Aire.jsx";

// [capa, alto a la que empieza (% del alto), cuánto se acerca al leer]
const CAPAS = {
  A1: [["lejos", 4, 0.1], ["cordillera", 17, 0.2], ["ciudad", 31, 0.36], ["frente", 44, 0.8]],
  A2: [["lejos", 27, 0.1], ["dunas", 28, 0.2], ["oasis", 44, 0.36], ["frente", 66, 0.8]],
  B1: [["lejos", 20, 0.1], ["bund", 9, 0.2], ["canal", 32, 0.36], ["frente", 80, 0.8]],
  B2: [["lejos", 4, 0.1], ["picos", 20, 0.2], ["terrazas", 37, 0.28], ["rio", 55, 0.4], ["frente", 80, 0.8]],
};
// Lo que vive en cada mundo: [imagen, clase]
const VIDA = {
  A1: [["grulla", "vuela a"], ["grulla", "vuela b"], ["farol", "cuelga a"], ["farol", "cuelga b"]],
  A2: [["caravana", "camina"], ["palmera", "planta der"]],
  B1: [["barca", "navega"], ["farol", "cuelga a"], ["farol", "cuelga b"], ["sauce", "rama"]],
  B2: [["garza", "vuela a"], ["garza", "vuela b"], ["balsa", "navega"], ["bambu", "planta izq"]],
};

export const Escena = React.memo(function Escena({ nivel, ref }) {
  const n = CAPAS[nivel.toUpperCase()] ? nivel.toUpperCase() : "A1";
  const de = (x) => `./theme/ruta/mundo/${n}/${x}.webp`;
  return (
    <div className="un34m" data-nivel={n} aria-hidden="true" ref={ref}>
      <div className="un34m-escena">
        <img className="un34m-cielo" src={de("cielo")} alt="" />
        {["nube0", "nube1"].map((x) => (
          <img key={x} className={`un34m-nube ${x}`} src={n === "B1" ? "./theme/ruta/mundo/A1/nube2.webp" : de(x)} alt="" />
        ))}
        {CAPAS[n].map(([x, y, z]) => (
          <img key={x} className="un34m-capa" src={de(x)} alt="" style={{ top: `${y}cqh`, "--z": z }} />
        ))}
        {VIDA[n].map(([x, clase], i) =>
          clase.startsWith("vuela") ? (
            <span key={i} className={`un34m-${clase.replace(" ", " un34m-")}`}>
              <img src={de(`${x}-a`)} alt="" />
              <img src={de(`${x}-b`)} alt="" />
            </span>
          ) : (
            <img key={i} className={`un34m-${clase.replace(" ", " un34m-")}`} src={de(x)} alt="" />
          ),
        )}
      </div>
      <Aire nivel={n} />
    </div>
  );
});
