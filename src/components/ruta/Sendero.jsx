import * as React from "react";
import { ANCHO_CARRIL, ENTRADA, puntoCurva, trazado, tramo, muestrear, paralela, azar } from "./geometria.js";
import { laminasPrimerPlano } from "./primerPlano.js";

/*
  v34 · El sendero de la montaña: una calzada de losas CON GROSOR que sigue la misma curva que el resto de la ruta.
  Se pinta dentro de .r3-suelo (plano inclinado), encima del tramo pintado, y sustituye a .ruta-carretera y .rc-huella.
  Capas, de abajo arriba: penumbra que separa el camino del paisaje · talud del terreno · sombra proyectada ·
  pared (la misma curva apilada en y) · canto oscuro · bordillo · cara de losas con juntas · canal central ·
  incrustación de oro (recorrido) o rombos (pendiente) · plazoletas con canto bajo cada parada · explanada del examen.
  Todo son trazos de la misma curva: menos de 60 nodos por unidad, sin filtros ni animaciones (salvo el tramo recién ganado).
*/
const MITAD = ANCHO_CARRIL / 2;
const ARRIBA = -430; // el camino nace detrás del estandarte
const ABAJO = 135; // y sale por debajo de la caja, hacia la unidad siguiente
const ALTO_CALZADA = 15;

const MATERIAL = {
  // Piedra cálida de la Gran Muralla sobre la nieve
  A1: { penumbra: "#1c2f5c", talud: "#a9bbdc", taludLuz: "#dfe9fa", canto: "#3a2413", pared: "#6d4a2c", paredLuz: "#a57a4c", bordillo: "#fff1d2", cara: "#dcbd8d", claro: "#f0d9ae", oscuro: "#c29d6b", junta: "#7d5a36", canal: "#8f6a42", marca: "#fff4d8", dx: -9 },
  // Losa de arenisca con cenefa de terracota
  A2: { penumbra: "#5a2318", talud: "#c98548", taludLuz: "#efbd7c", canto: "#4a1c12", pared: "#8a4327", paredLuz: "#c06f41", bordillo: "#fff0cd", cara: "#f0cf98", claro: "#fbe5bb", oscuro: "#dbb074", junta: "#a26a3c", canal: "#b0703f", marca: "#fff6de", dx: 9 },
  // Pasarela de piedra azulada con filo cálido de farol
  B1: { penumbra: "#030817", talud: "#0f2142", taludLuz: "#2a4470", canto: "#060d20", pared: "#22335c", paredLuz: "#40568c", bordillo: "#dbe6fb", cara: "#8fa3cb", claro: "#a9bbde", oscuro: "#7588b3", junta: "#3c4e7c", canal: "#46598a", marca: "#e6efff", dx: 7 },
  // Peldaños de caliza con musgo
  B2: { penumbra: "#0c3029", talud: "#5f8a5c", taludLuz: "#a3c58c", canto: "#1f3328", pared: "#4c6350", paredLuz: "#7e9478", bordillo: "#fdfcec", cara: "#dfe0c8", claro: "#f1f1de", oscuro: "#c5c9ab", junta: "#76866a", canal: "#8a9a7a", marca: "#ffffff", dx: 9 },
};

// Unidad aún no alcanzada: tinta china sobre papel (水墨). Al llegar a ella recupera el material de su nivel (彩色)
const TINTA = { penumbra: "#5b5147", talud: "#e7dcc6", taludLuz: "#f8f2e4", canto: "#1a1613", pared: "#4d453e", paredLuz: "#857b6f", bordillo: "#fdf9ef", cara: "#e9e0cd", claro: "#f8f2e5", oscuro: "#cdc1ac", junta: "#4a423a", canal: "#9c917f", marca: "#1f1a16" };

const n1 = (v) => Math.round(v * 10) / 10;
const elipse = (x, y, rx, ry) => `M${n1(x - rx)} ${n1(y)}a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(rx * 2)} 0a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(-rx * 2)} 0Z`;

/* Trazado desde detrás del estandarte hasta la parada `hasta`, con la esquina de la entrada redondeada */
function entrada(pts, forma) {
  const [ax, ay] = puntoCurva(ENTRADA, pts[0], 0.36, forma);
  return forma.curva === "recta" ? { y: -50, x: ax, fin: ay } : null;
}
function hastaParada(pts, hasta, forma) {
  const d = trazado(pts, hasta, forma);
  const e = entrada(pts, forma);
  if (!e) return `M${MITAD} ${ARRIBA}L${MITAD} 0 ${d.replace(/^M\S+ \S+ /, "")}`;
  // recta: se sustituye el primer tramo por una curva suave más la recta que queda
  const resto = d.replace(/^M\S+ \S+ C\S+ \S+ \S+ \S+ \S+ \S+/, "");
  return `M${MITAD} ${ARRIBA}L${MITAD} ${e.y}Q${MITAD} 0 ${n1(e.x)} ${n1(e.fin)}L${pts[0][0]} ${pts[0][1]}${resto}`;
}

function construir(pts, forma, alto, nivel, iActual) {
  const ultimo = pts.length - 1;
  const [ex, ey] = pts[ultimo];
  const fin = alto + ABAJO;
  const eje = `${hastaParada(pts, ultimo, forma)}L${ex} ${fin}`;
  // Muestras de todo el recorrido, con las dos prolongaciones rectas
  const recta = (y0, y1, seg) => {
    const out = [];
    for (let y = y0; y < y1; y += 5) out.push({ x: MITAD, y, nx: 1, ny: 0, seg });
    return out;
  };
  const e = entrada(pts, forma);
  const codo = [];
  if (e) {
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      const x = (1 - t) ** 2 * MITAD + 2 * t * (1 - t) * MITAD + t * t * e.x;
      const y = (1 - t) ** 2 * e.y + t * t * e.fin;
      const a = Math.atan2(2 * (1 - t) * -e.y + 2 * t * e.fin, 2 * t * (e.x - MITAD));
      codo.push({ x, y, nx: Math.sin(a), ny: -Math.cos(a), seg: 0 });
    }
  }
  const cuerpo = muestrear(pts, forma, 5).filter((q) => !e || q.y > e.fin + 4);
  const m = [...recta(ARRIBA, e ? e.y : 0, -1), ...codo, ...cuerpo, ...recta(ey + 5, fin, ultimo + 1)];
  const en = (q, d) => `${n1(q.x + q.nx * d)} ${n1(q.y + q.ny * d)}`;

  // Losas: dos hiladas a los lados del canal (B2: peldaños enteros), con juntas y tono propio
  let juntas = "";
  let claras = "";
  let oscuras = "";
  const paso = nivel === "B2" ? 3 : 5; // muestras por losa (15 y 25 px)
  const filas = nivel === "B2" ? [[-17.5, 17.5, 0]] : [[-17.5, -6, 0], [6, 17.5, 2]];
  filas.forEach(([a, b, desfase], f) => {
    for (let i = desfase; i + paso < m.length; i += paso) {
      const p = m[i];
      const q = m[i + paso];
      juntas += `M${en(p, a)}L${en(p, b)}`;
      const r = azar(i * 1.7 + f * 91 + ey);
      const losa = `M${en(p, a)}L${en(p, b)}L${en(q, b)}L${en(q, a)}Z`;
      if (nivel === "B2") {
        // contrahuella en sombra: el borde de cada peldaño
        const s = m[i + 1];
        oscuras += `M${en(p, a)}L${en(p, b)}L${en(s, b)}L${en(s, a)}Z`;
      } else if (r < 0.3) claras += losa;
      else if (r > 0.68) oscuras += losa;
    }
  });

  // Plazoletas: bajo el pie de cada medallón; la explanada del examen es más ancha
  const plaza = pts.slice(0, ultimo).map(([x, y], i) => [x, y + 22, i === iActual ? 60 : 51, i === iActual ? 57 : 48]);
  const discos = (d) => plaza.map(([x, y, rx, ry]) => elipse(x, y, rx + d, ry + d)).join("");
  const examen = [ex, ey + 48, 134, 78];
  const deExamen = (d) => elipse(examen[0], examen[1], examen[2] + d, examen[3] + d * 0.8);
  let radios = "";
  plaza.forEach(([x, y, rx, ry]) => {
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      radios += `M${n1(x + Math.cos(a) * (rx - 17))} ${n1(y + Math.sin(a) * (ry - 17))}L${n1(x + Math.cos(a) * (rx - 5))} ${n1(y + Math.sin(a) * (ry - 5))}`;
    }
  });
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    radios += `M${n1(ex + Math.cos(a) * 100)} ${n1(examen[1] + Math.sin(a) * 56)}L${n1(ex + Math.cos(a) * 128)} ${n1(examen[1] + Math.sin(a) * 73)}`;
  }
  return { ultimo, eje, fin, izq: paralela(m, 20.5), der: paralela(m, -20.5), luzIzq: paralela(m, 22), luzDer: paralela(m, -22), juntas, claras, oscuras, discos, deExamen, radios, examen };
}

export const Sendero = React.memo(function Sendero({ nivel, idx = 0, pts, forma, alto, hechas = 0, alcanzada = false, iActual = -1, trazando = -1 }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const nv = MATERIAL[nivel] ? nivel : "A1";
  const tinta = !alcanzada;
  const c = tinta ? { ...MATERIAL[nv], ...TINTA } : MATERIAL[nv];
  // `pts` es una matriz nueva en cada pintado: la firma evita recalcular las losas
  const firma = pts.join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = React.useMemo(() => construir(pts, forma, alto, nv, iActual), [firma, forma.tipo, forma.variante, alto, nv, iActual]);
  const todo = hechas >= g.ultimo;
  const oro = alcanzada ? `${hastaParada(pts, Math.min(hechas, g.ultimo), forma)}${todo ? `L${MITAD} ${g.fin}` : ""}` : "";
  const nuevo = trazando >= 0 && trazando < g.ultimo ? tramo(pts[trazando], pts[trazando + 1], forma) : "";
  const [ex, eyc, erx, ery] = g.examen;
  return (
    <svg className={`rt34-sendero ${tinta ? "rt34-tinta" : `rt34-${nv}`}`} data-idx={idx} width={ANCHO_CARRIL} height={alto} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}p`} cx=".42" cy=".3" r=".78">
          <stop offset="0" stopColor={c.claro} />
          <stop offset=".55" stopColor={c.cara} />
          <stop offset="1" stopColor={c.oscuro} />
        </radialGradient>
        {!tinta && iActual >= 0 && (
          <clipPath id={`${uid}c`}>
            <rect x="-400" y="-600" width={ANCHO_CARRIL + 800} height={pts[iActual][1] + 704} />
          </clipPath>
        )}
      </defs>
      <g className="rt34-trazos">
        {/* Penumbra que hunde el paisaje alrededor del camino, y talud de nieve, arena, agua o musgo */}
        <g clipPath={!tinta && iActual >= 0 ? `url(#${uid}c)` : undefined}>
        {[208, 188, 170, 153, 137, 122, 108].map((w) => <path key={w} d={g.eje} stroke={c.penumbra} strokeWidth={w} strokeOpacity={tinta || nv === "A2" ? 0.024 : 0.044} />)}
        {[[88, 0.12], [80, 0.16], [72, 0.22], [64, 0.34]].map(([w, o]) => <path key={w} d={g.eje} stroke={w < 70 ? c.taludLuz : c.talud} strokeWidth={w} strokeOpacity={o} />)}
        </g>
        {/* Sombra proyectada y pared con grosor */}
        <path d={g.eje} stroke={c.penumbra} strokeWidth="50" strokeOpacity=".3" transform={`translate(${c.dx * 1.6} ${ALTO_CALZADA + 8})`} />
        <path d={g.eje} stroke={c.penumbra} strokeWidth="48" strokeOpacity=".45" transform={`translate(${c.dx * 0.7} ${ALTO_CALZADA + 3})`} />
        {[0, 5, 10].map((k) => <path key={k} d={g.eje} stroke={k ? c.pared : c.canto} strokeWidth="48" transform={`translate(0 ${ALTO_CALZADA - k})`} />)}
        <path d={g.eje} stroke={c.paredLuz} strokeWidth="46" transform="translate(0 3)" />
        {/* Cara superior */}
        <path d={g.eje} stroke={c.canto} strokeWidth="48.5" />
        <path d={g.eje} stroke={c.bordillo} strokeWidth="45" />
        <path d={g.eje} stroke={c.junta} strokeWidth="37" />
        <path d={g.eje} stroke={c.cara} strokeWidth="35" />
      </g>
      {g.claras && <path d={g.claras} fill={c.claro} />}
      <path d={g.oscuras} fill={c.oscuro} />
      <path d={g.juntas} fill="none" stroke={c.junta} strokeWidth="1.3" strokeOpacity=".75" />
      <path d={g.juntas} fill="none" stroke="#fff" strokeWidth="1" strokeOpacity=".4" transform="translate(.4 1.3)" />
      <g className={`rt34-trazos rt34-filo`}>
        <path d={g.izq} />
        <path d={g.der} />
        {!tinta && nv === "B1" && <path className="halo" d={g.izq} />}
        {!tinta && nv === "B1" && <path className="halo" d={g.der} />}
        {tinta && <path className="pincel" d={g.luzIzq} />}
        {tinta && <path className="pincel seco" d={g.luzDer} />}
        {/* Luz de borde en el lado de la luz clave y sombra propia en el opuesto */}
        <path className="luz" d={c.dx > 0 ? g.luzDer : g.luzIzq} />
        <path className="umbra" d={c.dx > 0 ? g.luzIzq : g.luzDer} />
      </g>
      <g className="rt34-trazos">
        {/* Canal central: vacío con rombos (pendiente) u oro vivo (recorrido) */}
        <path d={g.eje} stroke={c.canal} strokeWidth="9" />
        <path d={g.eje} stroke={c.marca} strokeWidth="5" strokeOpacity=".8" strokeDasharray=".1 16" />
        {oro && (
          <g className="rt34-oro">
            <path d={oro} stroke="#ffcf5a" strokeWidth="36" strokeOpacity=".2" />
            <path d={oro} stroke="#6b3a06" strokeWidth="14" />
            <path d={oro} stroke="#d9951f" strokeWidth="11.5" />
            <path d={oro} stroke="#ffd564" strokeWidth="7.5" />
            <path d={oro} stroke="#fff6cf" strokeWidth="2.6" transform="translate(-1.4 -.6)" />
            <path d={oro} stroke="#8a4f0c" strokeWidth="11.5" strokeOpacity=".38" strokeDasharray="1.2 24" strokeLinecap="butt" />
          </g>
        )}
        {nuevo && (
          <g className="rt34-nuevo">
            <path d={nuevo} pathLength="1" stroke="#ffcf5a" strokeWidth="36" strokeOpacity=".35" />
            <path d={nuevo} pathLength="1" stroke="#d9951f" strokeWidth="13" />
            <path d={nuevo} pathLength="1" stroke="#fff0b0" strokeWidth="5" />
          </g>
        )}
      </g>
      {/* Plazoletas y explanada del examen: disco con canto, bordillo, anillo de losas y centro */}
      <path d={g.discos(5)} fill={c.penumbra} fillOpacity=".38" transform={`translate(${c.dx} 24)`} />
      <path d={g.deExamen(10)} fill={c.penumbra} fillOpacity=".4" transform={`translate(${c.dx} 26)`} />
      {[17, 11].map((dy) => (
        <path key={dy} d={g.discos(1) + g.deExamen(1)} fill={dy === 17 ? c.canto : c.pared} transform={`translate(0 ${dy})`} />
      ))}
      <path d={g.discos(0) + g.deExamen(0)} fill={c.paredLuz} transform="translate(0 4)" />
      <path d={g.discos(1) + g.deExamen(1)} fill={c.canto} />
      <path d={g.discos(-0.6) + g.deExamen(-0.6)} fill={c.bordillo} />
      <path d={g.discos(-5) + g.deExamen(-6)} fill={`url(#${uid}p)`} stroke={c.junta} strokeWidth="1.4" />
      <path d={g.radios} stroke={c.junta} strokeWidth="1.2" strokeOpacity=".8" />
      <path d={g.discos(-17) + elipse(ex, eyc, 100, 56)} fill="none" stroke={c.junta} strokeWidth="1.6" />
      {/* Segunda grada de la explanada, donde se asienta el pabellón */}
      <ellipse cx={ex} cy={eyc - 1} rx={erx - 40} ry={ery - 28} fill={c.pared} />
      <ellipse cx={ex} cy={eyc - 9} rx={erx - 40} ry={ery - 28} fill={`url(#${uid}p)`} stroke={c.bordillo} strokeWidth="2.6" />
      {/* Más allá del frente del pincel el camino también está en tinta: la fusión solo quita el color de lo ya pintado */}
      {!tinta && iActual >= 0 && (
        <g className="rt34-destenido" clipPath={`url(#${uid}t)`}>
          <clipPath id={`${uid}t`}>
            <rect x="-400" y={pts[iActual][1] + 104} width={ANCHO_CARRIL + 800} height={alto + 400} />
          </clipPath>
          <path d={g.eje} fill="none" stroke="#8d8a86" strokeWidth="48" />
          <path d={g.eje} fill="none" stroke="#8d8a86" strokeWidth="48" transform={`translate(0 ${ALTO_CALZADA})`} />
          <path d={g.discos(1) + g.deExamen(1)} fill="#8d8a86" />
          <path d={g.discos(1) + g.deExamen(1)} fill="#8d8a86" transform="translate(0 17)" />
        </g>
      )}
      {oro && <path className="rt34-aro" d={pts.slice(0, Math.min(hechas + 1, g.ultimo)).map(([x, y], i) => elipse(x, y + 22, (i === iActual ? 60 : 51) - 11, (i === iActual ? 57 : 48) - 11)).join("") + (todo ? elipse(ex, eyc, 114, 64) : "")} fill="none" stroke="#e8ad34" strokeWidth="4" />}
    </svg>
  );
});

/*
  v34 · Primer plano de cada unidad: una o dos siluetas ilustradas en los BORDES (rama de pino nevada, matorral y roca
  de arenisca, sauce, bambú) y un jirón de nubes en la costura. Son láminas SVG generadas una sola vez por nivel y
  servidas como imagen (un nodo cada una); se mueven más deprisa que el camino con animation-timeline: view().
*/
export const PrimerPlano = React.memo(function PrimerPlano({ nivel, idx = 0, alto, movil }) {
  const laminas = laminasPrimerPlano(nivel, idx, movil);
  return (
    <div className={`rt34-plano rt34-${nivel}`} style={{ height: alto }} aria-hidden="true">
      {laminas.map((l, i) => (
        <span key={i} className={`rt34-lam ${l.lado} ${l.tipo}`} style={{ top: `${l.y}%`, width: l.ancho, "--vel": `${l.vel}px` }}>
          <img src={l.src} alt="" width={l.w} height={l.h} decoding="async" loading="lazy" draggable="false" />
        </span>
      ))}
    </div>
  );
});
