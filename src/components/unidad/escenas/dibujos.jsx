// v34 · Dibujos de papel recortado: una palabra → su acción. Mismo trazo para todos: piezas planas con los colores del nivel
// (--e0…--e6, --sello), canto claro y dos sombras (corta y larga) hechas con la propia silueta, sin filtros.
// Para añadir una palabra: una entrada en DIBUJOS (lienzo de 120 × 120). Si una palabra no está, la ficha se compone solo con letras.
import * as React from "react";

/** Pieza de papel: `d` silueta, `f` variable de color, `t` transformación. */
export const P = ({ d, f = "--e2", t }) => (
  <g transform={t}>
    <path d={d} className="un34e-s2" />
    <path d={d} className="un34e-s1" />
    <path d={d} className="un34e-c" style={{ fill: `var(${f})` }} />
  </g>
);
/** Trazo suelto sobre el papel. */
const L = ({ d, f = "--e6", w = 3.4, o }) => <path d={d} fill="none" stroke={`var(${f})`} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
const bola = (x, y, r, k = r) => `M${x - r} ${y}a${r} ${k} 0 1 0 ${r * 2} 0a${r} ${k} 0 1 0 ${-r * 2} 0Z`;
const barra = (x, y, w, h, r = 3) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
const pol = (cx, cy, r, g) => `${(cx + r * Math.cos((g * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((g * Math.PI) / 180)).toFixed(1)}`;

const Vapor = ({ x = 60, y = 40 }) => <L d={`M${x - 12} ${y}c-8-8 8-13 0-22M${x + 4} ${y - 4}c-8-9 8-14 0-24`} f="--hoja" w={5} />;
const Pincel = ({ t }) => (
  <g transform={t}>
    <P d="M-5-62h10v64H-5Z" f="--e3" />
    <P d="M-7-2H7v10H-7Z" f="--sello" />
    <P d="M-7 8H7C8 22 3 28 0 38C-3 28-8 22-7 8Z" f="--e6" />
  </g>
);
const Libro = () => (
  <>
    <P d="M60 50C46 38 24 38 6 44V104C24 98 46 99 60 109C74 99 96 98 114 104V44C96 38 74 38 60 50Z" f="--e3" />
    <P d="M60 46C47 35 28 34 12 39V96C28 91 47 92 60 102Z" f="--hoja" />
    <P d="M60 46C73 35 92 34 108 39V96C92 91 73 92 60 102Z" f="--e0" />
    <L d="M21 53c10-2 20-1 29 4M21 65c10-2 20-1 29 4M21 77c10-2 20-1 29 4" f="--e2" />
  </>
);
const Globo = ({ d, f, children }) => (
  <>
    <P d={d} f={f} />
    {children}
  </>
);

const DIBUJOS = {
  hablar: () => (
    <>
      <Globo d="M50 38H96Q112 38 112 54V68Q112 84 96 84H92L98 104L74 84H66Q50 84 50 68Z" f="--e4" />
      <Globo d="M22 14H78Q96 14 96 32V46Q96 64 78 64H48L24 84L30 64H22Q6 64 6 46V32Q6 14 22 14Z" f="--sello" />
      <path d={`${bola(32, 39, 6)}${bola(51, 39, 6)}${bola(70, 39, 6)}`} fill="var(--e5)" />
    </>
  ),
  estudiar: () => (
    <>
      <Libro />
      <Pincel t="translate(84 58) rotate(28)" />
    </>
  ),
  leer: () => (
    <>
      <Libro />
      <L d="M70 57c9-5 19-6 29-4M70 69c9-5 19-6 29-4M70 81c9-5 19-6 29-4" f="--e3" />
      <P d="M88 32h13v34l-6.5-7L88 66Z" f="--quita" />
      <L d="M20 20a13 13 0 1 0 26 0a13 13 0 1 0-26 0M62 20a13 13 0 1 0 26 0a13 13 0 1 0-26 0M46 18q8-6 16 0" f="--e5" w={5} />
    </>
  ),
  aprender: () => (
    <>
      <L d="M60 4v-8M22 18l-7-7M98 18l7-7M8 54H-3M112 54h11" f="--quita" w={6} />
      <P d="M60 12C34 12 20 30 20 50C20 68 36 74 40 90H80C84 74 100 68 100 50C100 30 86 12 60 12Z" f="--sello" />
      <P d="M60 26C44 26 34 37 34 50C34 60 42 66 46 78H74C78 66 86 60 86 50C86 37 76 26 60 26Z" f="--hoja" />
      <L d="M50 78V56l10 8l10-8v22" f="--e2" w={4.5} />
      <P d={barra(40, 88, 40, 11, 4)} f="--e4" />
      <P d={barra(45, 100, 30, 10, 5)} f="--e5" />
    </>
  ),
  trabajar: () => (
    <>
      <P d={Array.from({ length: 32 }, (_, i) => `${i ? "L" : "M"}${pol(82, 38, i % 4 < 2 ? 34 : 25, i * 11.25)}`).join("") + "Z"} f="--e4" />
      <P d={bola(82, 38, 10)} f="--e0" />
      <P d="M36 52V42Q36 34 44 34H66Q74 34 74 42V52H66V42H44V52Z" f="--e5" />
      <P d={barra(8, 50, 94, 58, 9)} f="--sello" />
      <P d="M8 59Q8 50 17 50H93Q102 50 102 59V74Q78 86 55 86T8 74Z" f="--e2" />
      <P d={barra(46, 76, 18, 18, 4)} f="--hoja" />
    </>
  ),
  cantar: () => (
    <>
      <P d="M46 22L104 8V26L56 38V92H46Z" f="--e5" />
      <P d="M94 20h10V78H94Z" f="--e5" />
      <P d={bola(40, 93, 17, 13)} f="--e3" />
      <P d={bola(88, 80, 17, 13)} f="--quita" />
      <L d="M12 24q8-10 0-20M24 34Q38 18 26 0" f="--sello" w={5} />
    </>
  ),
  bailar: () => {
    const cx = 60;
    const cy = 98;
    const hoja = (a, b, r, q) => `M${pol(cx, cy, q, a)}L${pol(cx, cy, r, a)}A${r} ${r} 0 0 1 ${pol(cx, cy, r, b)}L${pol(cx, cy, q, b)}Z`;
    return (
      <>
        <P d="M4 92C26 66 38 112 62 98S96 70 118 96C96 90 88 108 64 114S28 92 4 92Z" f="--sello" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <P key={i} d={hoja(-166 + i * 25.3, -166 + (i + 1) * 25.3 + 2, 78, 14)} f={i % 2 ? "--e2" : "--quita"} />
        ))}
        <path d={`M${pol(cx, cy, 62, -166)}A62 62 0 0 1 ${pol(cx, cy, 62, -14)}`} fill="none" stroke="var(--sello)" strokeWidth="6" />
        <path d={`${bola(38, 58, 6)}${bola(60, 50, 7)}${bola(82, 58, 6)}`} fill="var(--e0)" />
        <P d={bola(cx, cy, 11)} f="--e5" />
      </>
    );
  },
  comer: () => (
    <>
      <Vapor x={36} y={36} />
      <P d="M60 62L98 4l7 4L72 66ZM76 62L112 14l6 5L86 66Z" f="--e5" />
      <P d="M20 62C20 46 34 40 42 44C48 32 70 32 76 44C88 38 100 48 100 62Z" f="--hoja" />
      <P d="M40 104h40v10H40Z" f="--e4" />
      <P d="M8 60H112C112 90 90 108 60 108S8 90 8 60Z" f="--quita" />
      <L d="M20 74q10 10 20 0t20 0t20 0t20 0" f="--sello" w={5} />
    </>
  ),
  beber: () => (
    <>
      <Vapor x={48} y={38} />
      <P d={bola(56, 104, 52, 10)} f="--e4" />
      <P d="M86 52H98C122 52 120 90 80 92L84 80C104 78 104 64 94 64H86Z" f="--e3" />
      <P d="M10 46H98C98 84 82 102 54 102S10 84 10 46Z" f="--e3" />
      <P d={bola(54, 47, 44, 10)} f="--sello" />
      <P d="M40 88C34 72 46 62 66 62C68 80 56 90 40 88Z" f="--e0" />
      <L d="M42 86L60 68" f="--e3" w={3} />
    </>
  ),
  correr: () => (
    <>
      <L d="M-2 44H22M-8 62H12M0 80H8" f="--hoja" w={6} />
      <P d={`${bola(8, 104, 13)}${bola(26, 108, 10)}${bola(-6, 110, 9)}`} f="--e0" />
      <g transform="rotate(-14 60 70)">
        <P d="M16 52C26 58 36 48 40 32L62 34C66 50 84 58 104 62C118 65 120 76 118 86H16C10 76 10 62 16 52Z" f="--quita" />
        <P d="M14 84H119C122 96 114 102 106 102H26C14 102 10 94 14 84Z" f="--hoja" />
        <P d="M24 84C28 68 48 60 62 64C76 68 84 76 96 78L88 84Z" f="--sello" />
        <L d="M60 46l9-7M70 53l9-7M81 58l8-7" f="--hoja" w={5} />
      </g>
    </>
  ),
  vivir: () => (
    <>
      <P d={bola(96, 20, 15)} f="--sello" />
      <P d={barra(20, 54, 80, 56, 2)} f="--hoja" />
      <P d="M-2 60C14 58 26 44 32 26H88C94 44 106 58 122 60L112 70H8Z" f="--quita" />
      <L d="M44 32L36 62M60 32V62M76 32L84 62" f="--e4" w={3} o={0.6} />
      <P d="M46 110V88Q60 72 74 88V110Z" f="--e4" />
      <P d={`${bola(33, 88, 9)}${bola(87, 88, 9)}`} f="--sello" />
    </>
  ),
  escribir: () => (
    <>
      <P d="M16 12H78L96 30V112H16Z" f="--hoja" />
      <P d="M78 12L96 30H78Z" f="--e1" />
      <L d="M28 40H66M28 56H60M28 72H50" f="--e4" w={4.5} />
      <L d="M30 94c10-14 14 10 24-2s8 6 14 0" f="--quita" w={5} />
      <Pincel t="translate(84 58) rotate(38)" />
    </>
  ),
  salir: () => (
    <>
      <P d={barra(26, 4, 70, 108, 4)} f="--e5" />
      <P d="M36 14H86V112H36Z" f="--sello" />
      <P d="M36 14L10 26V120L36 112Z" f="--quita" />
      <path d={bola(17, 74, 3.5)} fill="var(--sello)" />
      <P d="M52 56H88V42L118 65L88 88V74H52Z" f="--hoja" />
    </>
  ),
  subir: () => (
    <>
      <P d="M94 -6h5V44h-5Z" f="--e6" />
      <P d="M99-4C110-10 114 4 126-2V18C114 24 110 10 99 16Z" f="--quita" />
      <P d="M2 112V92H26V74H50V56H74V38H118V112Z" f="--e4" />
      <P d="M2 112V102H36V84H60V66H84V50H118V112Z" f="--e3" />
      <P d="M8 58L34 32L26 24L58 16L52 48L44 41L18 67Z" f="--sello" />
    </>
  ),
  partir: () => (
    <>
      <P d={bola(92, 24, 15)} f="--sello" />
      <P d="M56-2h5V80h-5Z" f="--e6" />
      <P d="M62 2C92 22 98 48 92 68H62Z" f="--hoja" />
      <P d="M55 12C34 26 24 48 22 68H55Z" f="--quita" />
      <P d="M4 74H116C110 94 100 102 86 102H30C16 102 8 92 4 74Z" f="--e4" />
      <P d="M-6 98q11-13 22 0t22 0t22 0t22 0t22 0t22 0V120H-6Z" f="--e2" />
    </>
  ),
  ir: () => (
    <>
      <P d={barra(50, 0, 12, 116, 4)} f="--e5" />
      <P d="M8 14H88L114 36L88 58H8Z" f="--quita" />
      <P d="M112 64H44L24 80L44 96H112Z" f="--e1" />
      <L d="M26 36H78M66 25L79 36L66 47" f="--hoja" w={6} />
      <P d="M14 120Q34 92 56 108Q80 90 106 120Z" f="--e3" />
    </>
  ),
};

/** ¿Hay dibujo para esta palabra? */
export const hayDibujo = (palabra) => Object.hasOwn(DIBUJOS, String(palabra).toLowerCase());
/** La ventana redonda con el dibujo de la palabra. `no` la tacha (órdenes en negativo). */
export function Dibujo({ palabra, no }) {
  const D = DIBUJOS[String(palabra).toLowerCase()];
  return (
    <span className="un34e-dibujo" aria-hidden="true">
      <svg viewBox="-14 -14 148 148">
        <D />
        {no && (
          <>
            <path d="M12 108L108 12" stroke="#fff" strokeWidth="19" strokeLinecap="round" />
            <path d="M12 108L108 12" stroke="var(--quita)" strokeWidth="12" strokeLinecap="round" />
          </>
        )}
      </svg>
    </span>
  );
}

// ---------- Fondos de viñeta (300 × 220, se recortan por los lados) ----------
const FONDOS = [
  // Montes y sol
  () => (
    <>
      <P d={bola(226, 62, 34)} f="--sello" />
      <P d="M-20 170C30 90 60 90 100 140C140 70 190 76 220 130C250 100 290 110 330 160V260H-20Z" f="--e1" />
      <P d="M-20 200C40 140 90 150 130 186C180 130 240 150 330 196V260H-20Z" f="--e2" />
    </>
  ),
  // Puesto con toldo
  () => (
    <>
      <P d="M-10 0H310V26H-10Z" f="--e5" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <P key={i} d={`M${i * 46 - 12} 24h46v34a23 20 0 0 1-46 0Z`} f={i % 2 ? "--hoja" : "--quita"} />
      ))}
      <P d="M-10 176H310V260H-10Z" f="--e3" />
      <P d={`${bola(28, 168, 17)}${bola(58, 170, 15)}`} f="--sello" />
      <P d={`${bola(262, 168, 18)}${bola(232, 172, 13)}`} f="--e2" />
    </>
  ),
  // Celosía y nubes
  () => (
    <>
      <P d={bola(150, 112, 104)} f="--e0" />
      <L d="M150 8V216M46 112H254M76 38L224 186M224 38L76 186" f="--e1" w={7} />
      <P d="M-20 220C-10 176 30 170 46 190C60 160 104 160 114 192C140 170 170 180 176 200C200 166 244 170 250 196C280 176 320 190 320 260H-20Z" f="--e4" />
    </>
  ),
  // Farolillos sobre el agua
  () => (
    <>
      {[[58, 50, 24], [240, 72, 30], [196, 30, 15]].map(([x, y, r]) => (
        <g key={x}>
          <L d={`M${x}-10V${y}`} f="--e6" w={2.5} />
          <P d={bola(x, y, r, r * 1.15)} f="--quita" />
          <P d={bola(x, y, r * 0.5, r * 1.1)} f="--sello" />
        </g>
      ))}
      <P d="M-10 168q20-26 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V260H-10Z" f="--e3" />
      <P d="M-30 194q20-26 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V260H-30Z" f="--e4" />
    </>
  ),
];
export function FondoVineta({ k }) {
  const F = FONDOS[k % FONDOS.length];
  return (
    <svg className="un34e-vineta__fondo" viewBox="0 0 300 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <F />
    </svg>
  );
}
