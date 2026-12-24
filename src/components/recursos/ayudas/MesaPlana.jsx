// v34 · La mesa de escritura dibujada en SVG con la cámara del 3D: se ve mientras carga la escena y cuando no hay WebGL.
import * as React from "react";
import { CAJA, GIRO_PAPEL, INCLINA, LARGO, PAPEL, proyector, REPOSO, TINTERO } from "./encuadre.js";
import { HANZI, recorrido } from "./hanzi.js";

const { sin, cos, PI } = Math, n1 = (v) => v.toFixed(1);
const linea = (q) => "M" + q.map((p) => `${n1(p[0])} ${n1(p[1])}`).join("L"), poligono = (q) => linea(q) + "Z";
/** Coloca una pieza: gira sobre su eje vertical y se lleva a su sitio. */
const poner = (a, x = 0, z = 0) => ([px, py, pz]) => [px * cos(a) + pz * sin(a) + x, py, -px * sin(a) + pz * cos(a) + z];
const caja = (w, h, r = 0.02) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([sx, sz, c]) => Array.from({ length: 6 }, (_, i) => { const a = ((c + i / 5) * PI) / 2; return [sx * (w / 2 - r) + cos(a) * r, sz * (h / 2 - r) + sin(a) * r]; }));
const bez = (a, b, c, d) => Array.from({ length: 10 }, (_, i) => { const t = (i + 1) / 10, s = 1 - t; return [0, 1].map((j) => s ** 3 * a[j] + 3 * s * s * t * b[j] + 3 * s * t * t * c[j] + t ** 3 * d[j]); });
const POZA = [[-0.4, 0.44], [-0.4, -0.06], ...bez([-0.4, -0.06], [-0.4, -0.34], [-0.2, -0.36], [0, -0.3]), ...bez([0, -0.3], [0.2, -0.36], [0.4, -0.34], [0.4, -0.06]), [0.4, 0.44], [0.385, 0.5], [0.34, 0.52], [-0.34, 0.52], [-0.385, 0.5]];
const MONTE = (() => { const q = [[-0.46, 0]]; let a = q[0]; const cuad = (c, b) => { for (let i = 1; i <= 6; i++) { const t = i / 6, s = 1 - t; q.push([0, 1].map((j) => s * s * a[j] + 2 * s * t * c[j] + t * t * b[j])); } a = b; }; for (const [x, y, v] of [[-0.36, 0.2, 0.1], [-0.18, 0.31, 0.17], [0, 0.4, 0.2], [0.18, 0.31, 0.17], [0.36, 0.2, 0]]) { cuad([x - 0.075, y], [x, y]); cuad([x + 0.06, y], [x + 0.09, v]); } return q; })();
const espiral = (cx, cy, r, d) => Array.from({ length: 34 }, (_, i) => { const a = (i / 33) * 10, k = r * (1 - i / 40); return [cx + d * cos(a) * k, cy + sin(a) * k]; });

function dibujar(W, H, hanzi) {
  const P = proyector(W, H), en = (f, y) => ([x, z]) => P(f([x, y, z]));
  const sombra = (f, forma, h) => poligono([0, h].flatMap((y) => forma.map(([x, z]) => { const v = f([x, 0, z]); return P([v[0] + y * 0.61, 0, v[2] + y * 0.35]); })));
  const alzar = (f, forma, y0, y1, n = 6) => Array.from({ length: n }, (_, i) => poligono(forma.map(en(f, y0 + ((y1 - y0) * i) / n)))).join("");
  // una vara: eje en el mundo con su radio en cada punto
  const vara = (pts) => { const q = pts.map(([p, r]) => [...P(p), r]), a = [], b = []; q.forEach((p, i) => { const c = q[Math.max(0, i - 1)], d = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, x = (-(d[1] - c[1]) / l) * p[3] * p[2], y = ((d[0] - c[0]) / l) * p[3] * p[2]; a.push([p[0] + x, p[1] + y]); b.push([p[0] - x, p[1] - y]); }); return poligono([...a, ...b.reverse()]); };
  const pincel = (punta, eje, k, tinta) => {
    const e = (y) => punta.map((v, i) => v + eje[i] * y * k), tramo = (...l) => vara(l.map(([y, r]) => [e(y), r * k])), cana = LARGO + 0.165, fin = cana + 1.42;
    const cerda = (a, b) => tramo(...Array.from({ length: 12 }, (_, i) => { const t = a + ((b - a) * i) / 11; return [t * LARGO, 0.004 + 0.076 * sin(Math.min(1, t * 1.12) * PI * 0.5) ** 1.35 * (1 - (0.16 * Math.max(0, t - 0.6)) / 0.4)]; }));
    return {
      cana: tramo([cana, 0.05], [cana + 0.41, 0.05], [cana + 0.426, 0.061], [cana + 0.44, 0.049], [cana + 0.95, 0.05], [cana + 0.966, 0.061], [cana + 0.98, 0.049], [fin, 0.05]), brillo: vara([cana, fin].map((y) => { const p = e(y); return [[p[0] - 0.02 * k, p[1], p[2]], 0.009 * k]; })),
      cuerno: tramo([LARGO - 0.03, 0.062], [LARGO, 0.074], [LARGO + 0.1, 0.078], [LARGO + 0.17, 0.055]), oros: [LARGO + 0.012, LARGO + 0.12, fin + 0.008, fin + 0.098].map((y) => tramo([y - 0.008, 0.08 - (y > 1) * 0.013], [y + 0.008, 0.08 - (y > 1) * 0.013])).join(""),
      remate: tramo([fin, 0.062], [fin + 0.1, 0.066], [fin + 0.15, 0.05], [fin + 0.172, 0.01]), lazo: linea([e(fin + 0.16), e(fin + 0.25).map((v, i) => v + (i ? 0 : 0.05)), e(fin + 0.34), e(fin + 0.25).map((v, i) => v - (i ? 0 : 0.05)), e(fin + 0.16)].map(P)),
      cerda: cerda(0, 1), mojada: tinta ? cerda(0, tinta) : "", sombra: vara([0, 0.6, 1.2, fin].map((y) => { const p = e(y); return [[p[0] + p[1] * 0.61, 0, p[2] + p[1] * 0.35], (y ? 0.055 : 0.02) * k]; })), g: P(e(1))[2] * k,
    };
  };
  const hoja = poner(GIRO_PAPEL), otra = poner(-0.05, -0.05, 0.03), piedra = poner(-0.05, ...TINTERO), taco = poner(0.32, 1.62, 0.92), jade = poner(0.04, 0, -0.9), cerro = poner(0.16, -1.72, 0);
  const cuadro = (f, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(en(f, 0.012)), seg = (a, b) => linea([a, b].map(en(hoja, 0.012)));
  const tinta = (HANZI[hanzi] || []).flatMap((t) => recorrido(t, 12)).map(([x, y, g]) => { const r = (g / 100) * CAJA * 0.62, a = -PI / 4.2; return poligono(Array.from({ length: 10 }, (_, i) => { const c = cos((i / 5) * PI) * r, s = sin((i / 5) * PI) * r * 0.7; return P(hoja([(x / 100 - 0.5) * CAJA + c * cos(a) - s * sin(a), 0.012, (y / 100 - 0.5) * CAJA + c * sin(a) + s * cos(a)])); })); }).join("");
  let s = 17; const az = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const vetas = Array.from({ length: 64 }, () => { const z = -3.6 + az() * 6, x = -3.4 + az() * 4.6, l = 0.9 + az() * 3.4, w = 0.006 + az() * 0.03; return { d: poligono([[x, z], [x + l * 0.5, z - w + az() * 0.03], [x + l, z], [x + l * 0.5, z + w]].map(([a, b]) => P([a, 0, b]))), c: az() > 0.42 ? "#160706" : "#a04a34", o: 0.16 + az() * 0.32 }; });
  const [ax, az2] = INCLINA, eje = [-sin(az2), cos(az2) * cos(ax), cos(az2) * sin(ax)], monte = (z) => poligono(MONTE.map(([x, y]) => P(cerro([x * 1.06, y + 0.02, z + 0.05]))));
  return {
    vetas, tinta, u: P([0, 0, 0])[2],
    sHoja: sombra(hoja, caja(PAPEL, PAPEL), 0.05), otra: poligono(cuadro(otra, PAPEL * 0.51)), hoja: poligono(cuadro(hoja, PAPEL / 2)), marco: poligono(cuadro(hoja, 0.78)), marco2: poligono(cuadro(hoja, 0.815)), mi: seg([-0.78, 0], [0.78, 0]) + seg([0, -0.78], [0, 0.78]) + seg([-0.78, -0.78], [0.78, 0.78]) + seg([0.78, -0.78], [-0.78, 0.78]),
    sPiedra: sombra(piedra, caja(1.06, 1.4, 0.2), 0.26), piedra: alzar(piedra, caja(1.06, 1.4, 0.2), 0, 0.25), tapa: poligono(caja(1.03, 1.37, 0.2).map(en(piedra, 0.25))), poza: poligono(POZA.map(en(piedra, 0.25))), charco: poligono(POZA.map(en(piedra, 0.176))), luz: poligono([[-0.24, 0.12], [-0.05, 0.02], [0.2, 0.06], [0.24, 0.16], [0.02, 0.15], [-0.1, 0.26], [-0.26, 0.24]].map(en(piedra, 0.176))),
    friso: [linea(espiral(-0.2, -0.52, 0.06, 1).map(en(piedra, 0.25))), linea(espiral(0, -0.5, 0.05, -1).map(en(piedra, 0.25))), linea(espiral(0.2, -0.52, 0.06, 1).map(en(piedra, 0.25)))].join(""),
    sTaco: sombra(taco, caja(0.62, 0.25), 0.12), taco: alzar(taco, caja(0.62, 0.25), 0, 0.12), tacoT: poligono(caja(0.62, 0.25).map(en(taco, 0.12))), tacoO: poligono(caja(0.53, 0.17, 0.01).map(en(taco, 0.121))) + linea(espiral(-0.13, 0, 0.055, 1).map(en(taco, 0.121))) + linea(espiral(0.13, 0, 0.055, -1).map(en(taco, 0.121))) + linea([[-0.06, 0.04], [0, -0.05], [0.06, 0.04]].map(en(taco, 0.121))),
    sJade: sombra(jade, caja(1.5, 0.15), 0.1), jade: alzar(jade, caja(1.5, 0.15, 0.03), 0.01, 0.105), jadeT: poligono(caja(1.48, 0.12, 0.03).map(en(jade, 0.105))), jadeL: linea([[-0.7, -0.035], [0.7, -0.035]].map(en(jade, 0.106))), bandas: [-0.66, 0.66].map((x) => alzar(([a, y, b]) => jade([a + x, y, b]), caja(0.06, 0.165), 0.01, 0.115, 7)).join(""), pomo: P(jade([0, 0.13, 0])),
    sCerro: sombra(cerro, caja(0.9, 0.17), 0.3), cerro: [-0.085, -0.05, 0, 0.05].map(monte).join(""), cerroF: monte(0.085), olas: [[0.05, 0.4], [0.1, 0.33]].map(([y, w]) => linea([-1, -0.6, -0.2, 0.2, 0.6, 1].map((q, i) => P(cerro([q * w, y + (i % 2) * 0.03, 0.14]))))).join(""),
    quieto: pincel(cerro([0.09, 0.2, -0.86]), [0.99 * sin(0.16), 0.13, 0.99 * cos(0.16)], 0.82, 0), pincel: pincel(REPOSO, eje, 1, 0.5),
  };
}

const Pincel = ({ p }) => (
  <g>
    <path d={p.cana} fill="url(#re34-cana)" stroke="#6b3d12" strokeWidth={p.g * 0.006} /><path d={p.brillo} fill="#fff0c4" opacity=".6" />
    <path d={p.remate} fill="#a10f1c" /><path d={p.lazo} fill="none" stroke="#a10f1c" strokeWidth={p.g * 0.016} />
    <path d={p.cerda} fill="#e6d7b6" stroke="#a8916a" strokeWidth={p.g * 0.005} />{p.mojada && <path d={p.mojada} fill="#0c0a0f" />}
    <path d={p.cuerno} fill="#1b0c08" /><path d={p.oros} fill="#f0bd58" />
  </g>
);

export function MesaPlana({ hanzi }) {
  const ref = React.useRef(null), [m, setM] = React.useState(null);
  React.useLayoutEffect(() => {
    const n = ref.current, medir = () => setM((v) => (v && v[0] === n.clientWidth && v[1] === n.clientHeight ? v : [n.clientWidth, n.clientHeight]));
    medir();
    const ro = new ResizeObserver(medir); ro.observe(n);
    return () => ro.disconnect();
  }, []);
  const g = React.useMemo(() => (m && m[0] && m[1] ? dibujar(m[0], m[1], hanzi) : null), [m, hanzi]);
  return (
    <span className="re34-ayudas__plano" ref={ref}>
      {g && (
        <svg width={m[0]} height={m[1]} aria-hidden="true">
          <defs>
            <linearGradient id="re34-zitan" x1="0" y1="0" x2="1" y2=".15"><stop offset="0" stopColor="#53352c" /><stop offset=".45" stopColor="#3c1712" /><stop offset="1" stopColor="#5a1713" /></linearGradient>
            <linearGradient id="re34-xuan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6efdf" /><stop offset="1" stopColor="#eae1cd" /></linearGradient>
            <linearGradient id="re34-piedra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6d6063" /><stop offset=".5" stopColor="#4b4144" /><stop offset="1" stopColor="#3a3134" /></linearGradient>
            <linearGradient id="re34-negra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#08080c" /><stop offset="1" stopColor="#15141b" /></linearGradient>
            <linearGradient id="re34-cana" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#c08433" /><stop offset=".5" stopColor="#e0b162" /><stop offset="1" stopColor="#bd7f32" /></linearGradient>
            <filter id="re34-difusa" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={g.u * 0.022} /></filter>
            <clipPath id="re34-brocal"><path d={g.poza} /></clipPath>
          </defs>
          <rect width="100%" height="100%" fill="url(#re34-zitan)" />
          {g.vetas.map((v, i) => <path key={i} d={v.d} fill={v.c} opacity={v.o} />)}
          <g fill="#120304" opacity=".55" filter="url(#re34-difusa)"><path d={g.sHoja} /><path d={g.sPiedra} /><path d={g.sTaco} /><path d={g.sCerro} /><path d={g.quieto.sombra} /></g>
          <path d={g.otra} fill="#dcc89c" /><path d={g.hoja} fill="url(#re34-xuan)" />
          <g fill="none" stroke="#b21e26"><path d={g.marco} strokeWidth={g.u * 0.012} opacity=".6" /><path d={g.marco2} strokeWidth={g.u * 0.006} opacity=".6" /><path d={g.mi} strokeWidth={g.u * 0.007} strokeDasharray={`${g.u * 0.045} ${g.u * 0.035}`} opacity=".32" /></g>
          <path d={g.tinta} fill="#17130f" />
          <path d={g.sJade} fill="#120304" opacity=".35" filter="url(#re34-difusa)" /><path d={g.jade} fill="#165c3a" /><path d={g.jadeT} fill="#2f9a68" /><path d={g.jadeL} stroke="#9fe3bf" strokeWidth={g.u * 0.012} opacity=".7" /><path d={g.bandas} fill="#e6b04a" /><circle cx={g.pomo[0]} cy={g.pomo[1]} r={g.pomo[2] * 0.052} fill="#f0bd58" />
          <path d={g.piedra} fill="#332a2d" /><path d={g.tapa} fill="url(#re34-piedra)" /><path d={g.friso} fill="none" stroke="#2f2628" strokeWidth={g.u * 0.012} opacity=".7" /><path d={g.poza} fill="#241d20" /><g clipPath="url(#re34-brocal)"><path d={g.charco} fill="url(#re34-negra)" /><path d={g.luz} fill="#8e8a90" opacity=".5" filter="url(#re34-difusa)" /></g>
          <path d={g.taco} fill="#08070a" /><path d={g.tacoT} fill="#19161c" /><path d={g.tacoO} fill="none" stroke="#dba946" strokeWidth={g.u * 0.011} />
          <path d={g.cerro} fill="#b9b2a8" /><path d={g.cerroF} fill="#f3efe6" stroke="#cfc8bb" strokeWidth={g.u * 0.008} /><path d={g.olas} fill="none" stroke="#1c4fa0" strokeWidth={g.u * 0.014} />
          <Pincel p={g.quieto} />
          <path d={g.pincel.sombra} fill="#2a0f08" opacity=".22" filter="url(#re34-difusa)" /><Pincel p={g.pincel} />
        </svg>
      )}
    </span>
  );
}
