import * as React from "react";

// El papel y el sello de jade dibujados en SVG con la misma cámara que la escena 3D (tres/sello.js).
// Mientras carga el 3D se ve solo el papel, justo donde quedará el de la escena; sin WebGL, la escena completa ya sellada.
const TAN = Math.tan((12.5 * Math.PI) / 180);
const CAM = [0.66 + Math.sin(0.6) * 6.8, Math.cos(0.6) * 6.8]; // y, z; mira a (0, 0.66, 0)
function ver(x, y, z) {
  const dy = y - CAM[0], dz = z - CAM[1];
  const [fy, fz] = [-Math.sin(0.6), -Math.cos(0.6)];
  const fondo = dy * fy + dz * fz;
  const alto = dy * Math.cos(0.6) - dz * Math.sin(0.6);
  return [(x / fondo / TAN) * 100, (-alto / fondo / TAN) * 100];
}
const linea = (puntos) => puntos.map((p) => ver(...p).map((v) => v.toFixed(1)).join(",")).join(" ");
/** Matriz que apoya un dibujo de 100 × 100 en el rectángulo de esquina o y lados a, b */
function apoyar(o, a, b) {
  const [ox, oy] = ver(...o), [ax, ay] = ver(...a), [bx, by] = ver(...b);
  return `matrix(${[(ax - ox) / 100, (ay - oy) / 100, (bx - ox) / 100, (by - oy) / 100, ox, oy].map((v) => v.toFixed(4)).join(" ")})`;
}
const papel = (m) => [[-1.5 + m, 0.012, -1.1 + m], [1.5 - m, 0.012, -1.1 + m], [1.5 - m, m ? 0.05 : 0.14, 1.1 - m], [-1.5 + m, 0.012, 1.1 - m]];
const MARCA = apoyar([0.29, 0.012, -0.14], [1.03, 0.012, -0.14], [0.29, 0.012, 0.74]);
// Un punto del cuerpo del sello en reposo, ladeado 0,3 rad como en la escena
const en = (x, y, z) => [-0.62 + x * Math.cos(0.3) + z * Math.sin(0.3), 0.012 + y, -0.16 - x * Math.sin(0.3) + z * Math.cos(0.3)];
const caja = (l, y0, y1, f) => ({
  frente: linea([en(-l, y0, f), en(l, y0, f), en(l, y1, f), en(-l, y1, f)]),
  lado: linea([en(-l, y0, -f), en(-l, y0, f), en(-l, y1, f), en(-l, y1, -f)]),
  techo: linea([en(-l, y1, -f), en(l, y1, -f), en(l, y1, f), en(-l, y1, f)]),
});
const CUERPO = caja(0.43, 0, 1.02, 0.5), FAJA = caja(0.448, 0.905, 0.955, 0.518);
const FRENTE = apoyar(en(-0.43, 1.02, 0.5), en(0.43, 1.02, 0.5), en(-0.43, 0, 0.5));
const PUENTE = apoyar(en(-0.5, 1.72, 0.1), en(0.5, 1.72, 0.1), en(-0.5, 0.95, 0.1));

export function SelloFijo({ texto, apto, sellado }) {
  const id = React.useId();
  return (
    <svg className="de34s-fijo" viewBox="-125 -100 250 200" translate="no">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1f7a50" /><stop offset="1" stopColor="#0a3f29" /></linearGradient>
      </defs>
      <polygon points={linea(papel(0))} fill="#f7ebcb" />
      <polygon points={linea(papel(0.15))} fill="none" stroke="#a82028" strokeOpacity=".5" strokeWidth=".9" />
      <g className="de34s-fijo-marca" data-sellado={sellado} transform={MARCA} fill="none" stroke={apto ? "#b07a08" : "#b8141f"}>
        <rect x="3" y="3" width="94" height="94" strokeWidth="5" />
        <g fill={apto ? "#b07a08" : "#b8141f"} stroke="none" textAnchor="middle" fontSize="43"><text x="50" y="45">{apto ? "合" : "加"}</text><text x="50" y="88">{apto ? "格" : "油"}</text></g>
      </g>
      <g className="de34s-fijo-sello">
        <polygon points={CUERPO.lado} fill="#0a3b27" />
        <polygon points={CUERPO.frente} fill={`url(#${id})`} />
        <polygon points={CUERPO.techo} fill="#2f8f61" />
        <polygon points={FAJA.lado} fill="#a8761c" />
        <polygon points={FAJA.frente} fill="#e2ab3c" />
        <path transform={PUENTE} d="M23 98C23 92 6 92 8 76C10 62 24 60 29 63C31 44 42 42 50 34C58 42 69 44 71 63C76 60 90 62 92 76C94 92 77 92 77 98Z M50 70a9 11 0 1 0 .1 0Z" fillRule="evenodd" fill="#17694a" stroke="#d9a73a" strokeWidth="2" />
        <g transform={FRENTE} textAnchor="middle" fill="#ffcf6a">
          <rect x="11" y="16" width="78" height="73" rx="3" fill="none" stroke="#e2ab3c" strokeWidth="2" />
          <text x="50" y={texto.length > 3 ? 60 : 66} fontSize={texto.length > 3 ? 116 / texto.length : 42}>{texto}</text>
        </g>
      </g>
    </svg>
  );
}
