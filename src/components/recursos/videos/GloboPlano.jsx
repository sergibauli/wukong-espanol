// v34 · El mismo instrumento dibujado en SVG con la cámara del 3D: se ve mientras carga la escena y cuando no hay WebGL.
import * as React from "react";
import { mira, ALZA, ATLANTICO, proyector } from "./encuadre.js";
import { PAISES, TIERRAS } from "./tierras.js";

const G = Math.PI / 180, { sin, cos, PI } = Math;
const denso = (p) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6); return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
const SUELO = TIERRAS.map(denso), LINDES = Object.entries(PAISES).map(([n, p]) => [n, p.lineas.map(denso)]);
const gx = ([x, y, z], a) => [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)], gy = ([x, y, z], a) => [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)], gz = ([x, y, z], a) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];
const euler = (v, [a, b, c]) => gx(gy(gz(v, c), b), a);
const n1 = (v) => v.toFixed(1), linea = (q) => "M" + q.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L");
const DRAGON = [[1.02, -1.86, 0.2], [0.78, -1.76, 0.12], [0.86, -1.5, -0.1], [1.2, -1.36, -0.08], [1.42, -1.12, 0.08], [1.28, -0.84, 0.1], [1.1, -0.62, 0], [1.16, -0.36, -0.03], [1.42, -0.26, 0], [1.72, -0.34, 0]];
const NUBE = [[-0.62, -0.03], [-0.48, -0.045, -0.36, -0.1, -0.26, -0.12], [0, -0.14, 0.1, -0.13, 0.2, -0.12], [0.37, -0.1, 0.37, 0.08, 0.22, 0.09], [0.24, 0.2, 0.12, 0.21, 0.08, 0.14], [0.06, 0.29, -0.14, 0.29, -0.15, 0.13], [-0.22, 0.19, -0.3, 0.12, -0.27, 0.05], [-0.36, 0.03, -0.46, 0, -0.62, -0.03]];

/** Dragón: cuerpo que engorda y adelgaza, escamas a través, cresta de púas y dos garras. q = eje ya proyectado, u = píxeles por unidad. */
function dragon(q, u) {
  const eje = [];
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i - 1] || q[i], b = q[i], c = q[i + 1], e = q[i + 2] || c;
    for (let k = 0; k < 9; k++) { const t = k / 9, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3); eje.push([f(0), f(1)]); }
  }
  const N = eje.length - 1, lado = Math.sign(q.at(-1)[0] - q[0][0]) || 1, una = [], otra = [], escamas = [], puas = [];
  eje.forEach((p, i) => {
    const t = i / N, a = eje[Math.max(0, i - 1)], b = eje[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const w = u * (0.016 + 0.105 * sin(Math.min(1, t * 1.25) * PI * 0.55) * (t > 0.75 ? 1 - (t - 0.75) * 1.1 : 1));
    una.push([p[0] + nx * w, p[1] + ny * w]); otra.push([p[0] - nx * w, p[1] - ny * w]);
    const tx = ((b[0] - a[0]) / l) * w, ty = ((b[1] - a[1]) / l) * w;
    if (i > 3 && i % 2) escamas.push(`M${n1(p[0] + nx * w * 0.9)} ${n1(p[1] + ny * w * 0.9)}Q${n1(p[0] + tx * 0.7)} ${n1(p[1] + ty * 0.7)} ${n1(p[0] - nx * w * 0.9)} ${n1(p[1] - ny * w * 0.9)}`);
    if (i > 4 && i < N - 6 && i % 3 === 0) { const s = -lado, h = 1 + (0.055 * u) / w + 0.35; puas.push(`M${n1(p[0] + nx * w * s * 0.8 - tx * 0.5)} ${n1(p[1] + ny * w * s * 0.8 - ty * 0.5)}L${n1(p[0] + nx * w * s * h - tx * 0.9)} ${n1(p[1] + ny * w * s * h - ty * 0.9)}L${n1(p[0] + nx * w * s * 0.8 + tx * 0.5)} ${n1(p[1] + ny * w * s * 0.8 + ty * 0.5)}Z`); }
  });
  const g = eje[Math.round(N * 0.3)], pata = `M${n1(g[0])} ${n1(g[1])}q${n1(lado * u * 0.16)} ${n1(u * 0.04)} ${n1(lado * u * 0.06)} ${n1(u * 0.24)}m${n1(-lado * u * 0.05)} ${n1(u * 0.05)}l${n1(lado * u * 0.05)} ${n1(-u * 0.05)}l${n1(lado * u * 0.09)} ${n1(u * 0.05)}`;
  return { d: linea([...una, ...otra.reverse()]) + "Z", luz: linea(una.slice(4).map((p, i) => [p[0] * 0.55 + eje[i + 4][0] * 0.45, p[1] * 0.55 + eje[i + 4][1] * 0.45])), escamas: escamas.join(""), puas: puas.join(""), pata };
}

function dibujar(W, H, pais) {
  const P = proyector(W, H, PAISES[pais] && W / H <= 1.12 ? 0.94 : 1), giro = mira(PAISES[pais]?.faro || ATLANTICO), O = P([0, 0, 0]), R = P.radio, u = O[2] ? R : 1;
  const enBola = ([lon, lat], r = 1) => gx(gy([cos(lat * G) * cos(lon * G) * r, sin(lat * G) * r, -cos(lat * G) * sin(lon * G) * r], giro.y), giro.x);
  const deFrente = ([, y, z]) => y * sin(ALZA) + z * cos(ALZA) > 0.07;
  const tierra = (pts) => {
    let hay = false;
    const q = pts.map((p) => { const v = enBola(p), s = P(v); if (deFrente(v)) { hay = true; return s; } const x = s[0] - O[0], y = s[1] - O[1], l = Math.hypot(x, y) || 1; return [O[0] + (x / l) * R, O[1] + (y / l) * R]; }); // lo de detrás se pega al borde
    return hay ? linea(q) + "Z" : "";
  };
  // un aro son dos bordes; se parte en mitad de detrás y mitad de delante
  const aro = (r1, r2, f) => {
    const p = (a, r) => { const v = f([cos(a) * r, 0, sin(a) * r]); return [P(v), v]; }, det = [], del = [];
    for (let i = 0; i < 120; i++) { const a = (i / 120) * 2 * PI, b = ((i + 1.15) / 120) * 2 * PI, [q, v] = p(a, r1); (deFrente(v) ? del : det).push(linea([q, p(a, r2)[0], p(b, r2)[0], p(b, r1)[0]]) + "Z"); }
    return [det.join(""), del.join("")];
  };
  const movil = [-0.3 + giro.x * 0.12, 0.62, 0.32];
  const horizonte = aro(1.36, 1.63, (v) => v), canto = aro(1.62, 1.625, (v) => [v[0], v[1] - 0.05, v[2]]);
  const meridiano = aro(1.66, 1.78, (v) => gx(v, PI / 2)), colur = aro(1.24, 1.33, (v) => euler(gx(v, PI / 2), movil)), ecliptica = aro(1.12, 1.215, (v) => euler(euler(v, [1.12, -0.5, 0]), movil));
  const marcas = Array.from({ length: 120 }, (_, i) => { const a = (i / 120) * 2 * PI, r = i % 10 ? (i % 5 ? 1.74 : 1.72) : 1.68; return linea([P([cos(a) * r, sin(a) * r, 0]), P([cos(a) * 1.77, sin(a) * 1.77, 0])]); }).join("");
  const disco = (r, y) => linea(Array.from({ length: 48 }, (_, i) => P([cos((i / 24) * PI) * r, y, sin((i / 24) * PI) * r]))) + "Z";
  const tambor = (r1, y1, r2, y2) => { const q = []; for (let i = 0; i <= 24; i++) q.push(P([cos((i / 24) * PI) * r1, y1, sin((i / 24) * PI) * r1])); for (let i = 24; i >= 0; i--) q.push(P([cos((i / 24) * PI) * r2, y2, sin((i / 24) * PI) * r2])); return linea(q) + "Z"; };
  const dragones = [135, 45, 225, 315].map((a) => { const q = DRAGON.map((v) => P(gy(v, -a * G))); return { ...dragon(q, u), fin: q.at(-1), del: a < 180, s: Math.sign(q.at(-1)[0] - O[0]) }; });
  const faroles = Object.entries(PAISES).flatMap(([n, p]) => { const v = enBola(p.faro); if (!deFrente(v)) return []; const c = v.map((x) => x * 1.1); c[1] += 0.24; return [{ n, a: P(v), b: P(c) }]; });
  const sitio = enBola(PAISES[pais]?.faro || ATLANTICO, PAISES[pais] ? 1.2 : 1.3); sitio[1] += PAISES[pais] ? 0.3 : 0.06; if (PAISES[pais]) sitio[0] -= 0.4;
  const nb = P(sitio), kn = (u * 0.78 * O[2]) / nb[2];
  const nube = NUBE.map((q, i) => (i ? "C" : "M") + q.map((v, j) => n1(j % 2 ? nb[1] - v * kn : nb[0] + v * kn * 0.96)).join(" ")).join("");
  return { O, R, u, marcas, horizonte, canto, meridiano, colur, ecliptica, dragones, faroles, nube, nb, disco, tambor, P, tierras: SUELO.map(tierra).join(""), lindes: LINDES.map(([n, l]) => [n, l.map(tierra).join("")]) };
}

export function GloboPlano({ pais, activos = {} }) {
  const ref = React.useRef(null), [m, setM] = React.useState(null);
  React.useLayoutEffect(() => {
    const n = ref.current, medir = () => setM((v) => (v && v[0] === n.clientWidth && v[1] === n.clientHeight ? v : [n.clientWidth, n.clientHeight]));
    medir();
    const ro = new ResizeObserver(medir); ro.observe(n);
    return () => ro.disconnect();
  }, []);
  const g = React.useMemo(() => (m && m[0] && m[1] ? dibujar(m[0], m[1], pais) : null), [m, pais]);
  return (
    <span className="re34-videos__plano" ref={ref}>
      {g && (
        <svg width={m[0]} height={m[1]} aria-hidden="true">
          <defs>
            <radialGradient id="re34-mar" cx=".36" cy=".26" r=".85"><stop offset="0" stopColor="#3f7d78" /><stop offset=".16" stopColor="#14494a" /><stop offset=".55" stopColor="#0a2f30" /><stop offset="1" stopColor="#031415" /></radialGradient>
            <radialGradient id="re34-pan" gradientUnits="userSpaceOnUse" cx={g.O[0] - g.R * 0.3} cy={g.O[1] - g.R * 0.5} r={g.R * 1.6}><stop offset="0" stopColor="#ffe49c" /><stop offset=".45" stopColor="#d9a441" /><stop offset="1" stopColor="#6e4312" /></radialGradient>
            <linearGradient id="re34-bronce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e6b45c" /><stop offset=".5" stopColor="#a87430" /><stop offset="1" stopColor="#6b4316" /></linearGradient>
            <linearGradient id="re34-bronce2" x1="0" x2="1"><stop offset="0" stopColor="#7d5320" /><stop offset=".35" stopColor="#e0ac55" /><stop offset=".7" stopColor="#9b6628" /><stop offset="1" stopColor="#5b3510" /></linearGradient>
            <linearGradient id="re34-laca2" x1="0" x2="1"><stop offset="0" stopColor="#4d0610" /><stop offset=".35" stopColor="#a01425" /><stop offset="1" stopColor="#46050d" /></linearGradient>
            <filter id="re34-borra" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={g.R * 0.09} /></filter>
          </defs>
          <path d={g.disco(1.6, -2.12)} transform={`translate(${g.R * 0.3} ${g.R * 0.04})`} fill="#1c0307" opacity=".55" filter="url(#re34-borra)" />
          <path d={g.tambor(1.42, -2.0, 1.42, -2.12)} fill="url(#re34-bronce2)" /><path d={g.disco(1.42, -2.0)} fill="#7d5320" />
          <path d={g.tambor(1.31, -1.85, 1.33, -1.98)} fill="url(#re34-laca2)" /><path d={g.disco(1.34, -1.83)} fill="url(#re34-bronce2)" /><path d={g.disco(1.22, -1.8)} fill="#7a4c1c" />
          <path d={g.meridiano[0] + g.meridiano[1]} fill="url(#re34-bronce)" />
          <path d={g.marcas} stroke="#4a2c0c" strokeWidth={g.u * 0.01} opacity=".75" /><path d={g.horizonte[0]} fill="#8a5c26" /><path d={g.colur[0] + g.ecliptica[0]} fill="#744a1c" />
          {g.dragones.filter((d) => !d.del).map((d, i) => <g key={i}><path d={d.puas} fill="#7a5320" /><path d={d.d} fill="#3e291e" stroke="#2a1810" /></g>)}
          <path d={`M${g.O[0] - g.R * 0.16} ${g.P([0, -1.72, 0.2])[1]}Q${g.O[0]} ${g.P([0, -1.4, 0])[1]} ${g.O[0] - g.R * 0.08} ${g.P([0, -1.05, 0])[1]}h${g.R * 0.16}Q${g.O[0]} ${g.P([0, -1.4, 0])[1]} ${g.O[0] + g.R * 0.16} ${g.P([0, -1.72, 0.2])[1]}Z`} fill="url(#re34-bronce2)" stroke="#a87430" strokeWidth={g.R * 0.08} strokeLinejoin="round" />
          <circle cx={g.O[0]} cy={g.O[1]} r={g.R} fill="url(#re34-mar)" />
          <path d={g.tierras} fill="url(#re34-pan)" stroke="#6b430f" strokeWidth=".7" strokeLinejoin="round" />
          {g.lindes.map(([n, d]) => <path key={n} d={d} fill={n === pais ? "#c8102e" : "none"} stroke="#7c4f12" strokeWidth=".8" />)}
          <path d={g.colur[1] + g.ecliptica[1]} fill="url(#re34-bronce)" />
          {g.dragones.filter((d) => d.del).map((d, i) => (
            <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={d.pata} stroke="#c78f38" strokeWidth={g.u * 0.045} />
              <path d={d.puas} fill="#e3ad4c" stroke="#8a5a1e" strokeWidth={g.u * 0.006} /><path d={d.d} fill="#6a4c39" stroke="#2f1a10" strokeWidth={g.u * 0.014} /><path d={d.escamas} stroke="#33201a" strokeWidth={g.u * 0.014} /><path d={d.luz} stroke="#e8c79c" strokeWidth={g.u * 0.025} opacity=".55" />
              <g transform={`translate(${d.fin[0]} ${d.fin[1]}) scale(${d.s * g.u} ${g.u})`} fill="#d99f3f" stroke="#7d4f18" strokeWidth=".01">
                <path d="M-.02-.12C-.14-.2-.22-.2-.38-.3-.3-.18-.2-.13-.12-.05ZM-.1-.1L-.32-.13-.16-.03-.34-.02-.15 .04-.31 .1-.12 .09-.22 .2-.03 .12Z" />
                <path d="M-.14 .02Q-.14-.14 0-.14L.06-.17 .1-.1 .24-.08Q.3-.12 .33-.05 .34 .01 .27 .01L.13 .02 .11 .05 .25 .11Q.14 .16 .02 .13-.12 .13-.14 .02Z" /><path d="M.3 .0Q.4 .04 .33 .14T.4 .26M.14-.02l.02 .05 .02-.05M.21-.02l.02 .05 .02-.05" fill="none" strokeWidth=".016" /><circle cx=".07" cy="-.06" r=".022" fill="#3a0d05" />
              </g>
            </g>
          ))}
          <path d={g.canto[1]} fill="#5b3510" stroke="#5b3510" strokeWidth={g.u * 0.04} /><path d={g.horizonte[1]} fill="url(#re34-bronce2)" stroke="#e8bd6c" strokeWidth=".6" />
          {g.faroles.map(({ n, a, b }) => { const e = activos[n] === 0 ? 0 : n === pais ? 1 : 0.6, r = g.u * 0.085; return <g key={n}><path d={linea([a, b])} stroke="#ffd070" strokeWidth={g.u * 0.018} /><circle cx={b[0]} cy={b[1]} r={r * 2.3} fill="#ff7a2c" opacity={0.3 * e} /><ellipse cx={b[0]} cy={b[1]} rx={r} ry={r * 0.76} fill={e ? "#ec2f1c" : "#8e0f19"} /><path d={`M${b[0] - r * 0.45} ${b[1] - r * 0.78}h${r * 0.9}M${b[0] - r * 0.45} ${b[1] + r * 0.78}h${r * 0.9}`} stroke="#ffd070" strokeWidth={r * 0.24} strokeLinecap="round" /></g>; })}
          <path d={g.nube} fill="#e0a84a" stroke="#ffdf96" strokeWidth={g.u * 0.02} strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}
