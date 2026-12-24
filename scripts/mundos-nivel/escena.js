// Fondos de la mesa de los modelos (#/oficial/:level): los mundos del biombo, compuestos en apaisado para que se lean
// alrededor del pergamino (que tapa el centro). Se pintan una vez con sombras y se guardan en dos planos: fondo y cerca.
import {
  AdditiveBlending, CanvasTexture, Color, CylinderGeometry, DirectionalLight, Fog, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PCFSoftShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, Shape, SphereGeometry, SRGBColorSpace, TubeGeometry, CatmullRomCurve3, Vector3, WebGLRenderer, NeutralToneMapping,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bambu, caja, farol, mover, nube, ORO, pieza, recorte, tejado } from "/src/components/tres/biomboMundos.js";

const AN = 1.62; // media anchura del encuadre; la altura va de 0 a 1.78
const az0 = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const loma = (f, z, n = 150, grosor = 0.05) => { const w = AN + 1, s = new Shape(); s.moveTo(-w, -0.2); for (let i = 0; i <= n; i++) { const x = -w + (2 * w * i) / n; s.lineTo(x, f(x)); } s.lineTo(w, -0.2); s.closePath(); return recorte(s, z, grosor, 0.007, 6); };
const picos = (ps, base, z) => loma((x) => Math.max(base + 0.02 * Math.sin(x * 13 + z * 40) + 0.012 * Math.sin(x * 37), ...ps.map(([c, h, w]) => { const t = Math.abs(x - c) / w; return t > 1 ? 0 : base + (h - base) * Math.pow(1 - Math.pow(t, 2.5), 0.75) * (0.95 + 0.05 * Math.sin(x * 48 + c * 9)); })), z, 420);
const disco = (x, y, z, r, c1, c2, e = 0.35) => pieza(new SphereGeometry(r, 48, 24).scale(1, 1, 0.25).translate(x, y, z), c1, { c2, rough: 0.8, emis: e });
const N = (x, y, z, k, v = 1) => nube(0, 0, 0, k, v).map((g) => g.translate(x, y, z));
const F = (x, y, z, r, L, c, hilo = 0.8) => farol(x, y, z, r, L, c, hilo, 32);

function casa(x, y, z, w, h, k = 1, pisos = 1) {
  const v = []; let yy = y, ww = w;
  for (let p = 0; p < pisos; p++) {
    const hh = p ? h * 0.62 : h; v.push(pieza(caja(ww, hh, 0.12, x, yy + hh / 2, z), "#8a2438", { c2: "#4d1430", rough: 0.5, mundo: 1 }));
    const n = Math.max(2, Math.round(ww / 0.1));
    for (let i = 0; i < n; i++) { const cx = x + ((i + 0.5) / n - 0.5) * ww * 0.92; v.push(pieza(caja(0.058, hh * 0.52, 0.01, cx, yy + hh * 0.46, z + 0.062), "#ff9a35", { c2: "#ffd070", emis: 0.85 })); for (const d of [-0.012, 0.012]) v.push(pieza(caja(0.005, hh * 0.52, 0.016, cx + d, yy + hh * 0.46, z + 0.064), "#5e1424", {})); v.push(pieza(caja(0.058, 0.005, 0.016, cx, yy + hh * 0.5, z + 0.064), "#5e1424", {})); }
    v.push(...mover(tejado(ww * 1.36, 0.16, 0.14 * k, { teja: "#3d1a3f", teja2: "#86406c", alero: "#b8322a", nu: 90 }), x, yy + hh + 0.02, z));
    yy += hh + 0.14 * k; ww *= 0.66;
  }
  return v;
}

const MUNDOS = {
  A1: { cielo: ["#f3b98a", "#ffe6b8", "#e6f0cb"], niebla: "#f4e3b8", sol: ["#ffe2b0", 2.6, [-3, 4.5, 4]],
    fondo(L) {
      const v = [disco(1.02, 1.42, -1.9, 0.25, "#e2381c", "#ff7a3a", 0.45)]; L.push([1.02, 1.42, -1.95, 1.5, "#ffb060", 0.7]);
      const s = (a, f, p) => (x) => a * Math.sin(x * f + p);
      v.push(pieza(loma((x) => 1.12 + s(0.12, 2.6, 0.5)(x) + s(0.05, 6, 2)(x), -1.7), "#dfe9bd", { c2: "#9ccaa0", rough: 0.6, filo: "#d9b45e", y0: 0.6, y1: 1.3 }));
      v.push(...N(-0.35, 1.5, -1.5, 1.7), ...N(0.55, 1.32, -1.5, 1.25, -1), ...N(-1.35, 1.3, -1.55, 1.1));
      v.push(pieza(loma((x) => 0.86 + s(0.13, 2.2, 2.4)(x) + s(0.04, 7, 1)(x), -1.2), "#a6d49c", { c2: "#4f9f69", rough: 0.55, filo: "#e0b04c", y0: 1.05, y1: 0.4 }));
      const q = [...tejado(0.36, 0.13, 0.12, { teja: "#1f6f5a", teja2: "#56b890", alero: "#a8281c", nu: 90 }), ...[-0.13, -0.045, 0.045, 0.13].flatMap((x) => [0.09, -0.04].map((z) => pieza(new CylinderGeometry(0.01, 0.01, 0.2, 14).translate(x, -0.12, z), "#c22e1e", { rough: 0.35 }))), pieza(caja(0.34, 0.025, 0.2, 0, -0.225, 0.03), "#e9d6a8", { rough: 0.6 }), pieza(caja(0.28, 0.014, 0.014, 0, -0.17, 0.1), "#c22e1e", {}), ...[-0.09, 0, 0.09].map((x) => pieza(caja(0.01, 0.05, 0.01, x, -0.19, 0.1), "#c22e1e", {}))];
      v.push(...mover(q, -1.18, 1.21, -0.95, 1.5));
      v.push(pieza(loma((x) => 0.62 + 0.17 * Math.cos((x + 1.2) * 1.7) + 0.02 * Math.sin(x * 9), -0.95, 150, 0.3), "#5aa869", { c2: "#1f6b43", rough: 0.5, filo: "#e0b04c", y0: 0.85, y1: 0.25 }));
      const az = az0(9); for (let j = 0; j < 4; j++) for (let i = 0; i < 46; i++) { const x = -1.9 + i * 0.084 + (j % 2) * 0.04 + (az() - 0.5) * 0.02, r = 0.045 + az() * 0.018, y = 0.62 + 0.17 * Math.cos((x + 1.2) * 1.7) + 0.02 * Math.sin(x * 9) - 0.06 - j * 0.1; v.push(pieza(new SphereGeometry(r, 14, 9).scale(1.35, 0.9, 0.7).translate(x, y, -0.62 + j * 0.07), j % 2 ? "#2f7d4a" : "#3f8f55", { c2: j % 2 ? "#64b468" : "#86c97c", rough: 0.6 })); }
      v.push(...bambu(1.24, -0.75, 2.2, 0.03, -0.03, "#4f9b57", "#a4d17a", [[0.7, 1, 1.4], [1.05, -1, 1.4], [1.4, 1, 1.5]], 3), ...bambu(0.86, -0.85, 2.2, 0.026, 0.03, "#5aa562", "#b0d888", [[1.2, -1, 1.2], [1.5, 1, 1.3]], 8), ...bambu(-0.72, -0.85, 2.2, 0.026, -0.02, "#5aa562", "#b0d888", [[1.42, 1, 1.3]], 14));
      return v;
    },
    cerca() {
      return [...bambu(1.5, -0.1, 2.3, 0.062, -0.02, "#1f7a45", "#79bd5c", [[0.55, -1, 2.0], [1.02, -1, 2.2], [1.46, -1, 2.1]], 5), ...bambu(1.3, -0.3, 2.3, 0.04, 0.04, "#2f8a4d", "#8cc868", [[0.85, -1, 1.5], [1.32, 1, 1.7]], 31),
        ...bambu(-1.52, -0.1, 2.3, 0.064, 0.015, "#1f7a45", "#79bd5c", [[0.36, 1, 1.9], [0.86, 1, 2.0], [1.4, 1, 2.3]], 12),
        pieza(loma((x) => 0.02 + 0.1 * Math.pow(Math.abs(x) / 1.5, 2.4) + 0.012 * Math.sin(x * 15), -0.12), "#1d6a42", { c2: "#0f4b2e", rough: 0.45, filo: ORO }), ...N(-1.12, 0.12, 0.02, 1.5), ...N(1.12, 0.1, 0.02, 1.25, -1)];
    } },
  A2: { cielo: ["#160828", "#6a1a49", "#f07a3a"], niebla: "#7a2440", sol: ["#ffc890", 1.7, [-3, 5, 5]],
    fondo(L) {
      const v = [disco(0.16, 1.58, -1.9, 0.19, "#d98f58", "#fff0c4", 0.35)]; L.push([0.16, 1.58, -1.95, 1.3, "#ffd890", 0.85], [-1.2, 0.8, -0.6, 1.6, "#ff7a2a", 0.35], [1.2, 0.8, -0.6, 1.7, "#ff7a2a", 0.35], [0, 1.1, -1.4, 2.2, "#ff6a2a", 0.3]);
      v.push(pieza(loma((x) => 1.08 + 0.1 * Math.sin(x * 3.1 + 1) + 0.04 * Math.sin(x * 7), -1.75), "#c25040", { c2: "#6a1f49", rough: 0.6, filo: "#b87a3c", y0: 0.6, y1: 1.2 }));
      v.push(...casa(-0.1, 0.9, -1.45, 0.42, 0.24, 1), ...casa(0.52, 0.92, -1.4, 0.36, 0.22, 1, 2), ...casa(-0.66, 0.86, -1.4, 0.4, 0.2, 0.9));
      v.push(pieza(loma((x) => 0.98 + 0.05 * Math.sin(x * 5 + 2), -1.2), "#8e2a4a", { c2: "#5a1740", rough: 0.55, filo: "#c9853f", y0: 0.5, y1: 1.05 }));
      v.push(...casa(-1.24, 0.52, -0.9, 0.62, 0.36, 1.35, 2), ...casa(1.24, 0.5, -0.9, 0.66, 0.36, 1.35, 3));
      v.push(...N(0.48, 1.68, -1.7, 1.2, -1), ...N(-0.5, 1.5, -1.5, 1.2));
      v.push(pieza(caja(4.4, 0.3, 0.4, 0, 0.36, -0.95), "#a2404a", { c2: "#5a1a34", rough: 0.6 }), pieza(caja(4.4, 0.03, 0.46, 0, 0.51, -0.93), "#d9a05a", { rough: 0.5 }), pieza(caja(4.6, 0.02, 1.6, 0, 0.2, -0.2), "#34103a", { rough: 0.1, metal: 0.45 }));
      const az = az0(5); for (let i = 0; i < 90; i++) v.push(pieza(caja(0.06 + az() * 0.16, 0.003, 0.008, (az() - 0.5) * 3.8, 0.213, -0.65 + az() * 0.8), "#ff9a3c", { emis: 0.7 }));
      for (let i = 0; i < 24; i++) { const x = -1.9 + i * 0.165; v.push(pieza(caja(0.022, 0.13, 0.022, x, 0.58, -0.72), "#a51d18", { rough: 0.35 }), pieza(new SphereGeometry(0.018, 12, 8).translate(x, 0.655, -0.72), ORO, { metal: 1, rough: 0.3 })); }
      for (const y of [0.56, 0.62]) v.push(pieza(caja(4, 0.012, 0.012, 0, y, -0.72), "#d8382a", { rough: 0.35 }));
      for (const [y0, z, k, m, a] of [[1.66, -1.0, 0.05, 13, 0.14], [1.4, -0.7, 0.04, 0, 0]]) { if (!m) continue; const c = new CatmullRomCurve3([[-1.9, y0 + a], [-0.9, y0 - 0.03], [0, y0 + 0.05], [0.9, y0 - 0.03], [1.9, y0 + a]].map(([p, q]) => new Vector3(p, q, z))); v.push(pieza(new TubeGeometry(c, 60, 0.004, 6), "#e0a24a", { metal: 0.6, rough: 0.4 })); for (let i = 0; i < m; i++) { const q = c.getPoint((i + 0.5) / m); v.push(...farol(q.x, q.y - k * 1.3, q.z, k, L, i % 3 ? "#ff5a26" : "#ffa02e", 0.02, 24)); } }
      return v;
    },
    cerca(L) {
      return [...F(-1.36, 1.2, -0.05, 0.17, L, "#f03a1e"), ...F(1.4, 1.02, -0.05, 0.19, L, "#f03a1e"), ...F(1.12, 1.42, -0.2, 0.1, L, "#ff7a2a"), ...F(-1.1, 0.82, -0.2, 0.1, L, "#ff7a2a", 1.2), pieza(loma((x) => 0.1 + 0.1 * Math.pow(Math.abs(x) / 1.5, 2.6), -0.1), "#4b142c", { c2: "#2c0a20", rough: 0.4, filo: ORO }), ...N(1.12, 0.12, 0.02, 1.4, -1), ...F(-1.32, 0.3, 0.02, 0.07, L, "#ff8a2c", 0), ...F(-1.12, 0.24, 0.05, 0.05, L, "#ffa02e", 0)];
    } },
  B1: { cielo: ["#86aabd", "#e6e4d2", "#f8efdc"], niebla: "#d8e2dc", sol: ["#fff0d8", 2.4, [-3.5, 4, 4]],
    fondo(L) {
      const v = [disco(0.42, 1.52, -1.95, 0.16, "#d8301e", "#ff6a48", 0.4)], az = az0(17); L.push([0.42, 1.52, -1.98, 0.9, "#ff9a7a", 0.6]);
      v.push(pieza(picos([[-1.45, 1.4, 0.3], [-0.95, 1.66, 0.26], [-0.5, 1.36, 0.25], [-0.1, 1.5, 0.22], [0.75, 1.36, 0.28], [1.12, 1.62, 0.25], [1.6, 1.42, 0.28]], 0.9, -1.7), "#f0eee0", { c2: "#7fa6bd", rough: 0.6, filo: "#c9b27a", y0: 0.85, y1: 1.6 }));
      v.push(...N(-0.2, 1.28, -1.5, 1.6), ...N(1.42, 1.22, -1.5, 1.3, -1));
      v.push(pieza(picos([[-1.62, 1.28, 0.3], [-1.18, 1.44, 0.24], [-0.72, 1.06, 0.26], [0.2, 0.98, 0.3], [0.92, 1.22, 0.24], [1.36, 1.46, 0.27]], 0.58, -1.25), "#e2e9e3", { c2: "#3d7091", rough: 0.55, filo: "#d4b569", y0: 0.6, y1: 1.4 }));
      v.push(...N(-0.78, 1.0, -1.05, 1.5, -1), ...N(1.02, 0.94, -1.05, 1.2));
      v.push(pieza(picos([[-1.5, 0.94, 0.3], [-1.05, 0.7, 0.28], [0.7, 0.6, 0.3], [1.1, 0.78, 0.22], [1.62, 1.02, 0.3]], 0.36, -0.85), "#b3cfd0", { c2: "#1c4867", rough: 0.5, filo: ORO, y0: 0.35, y1: 0.95 }));
      v.push(pieza(caja(4.6, 0.02, 1.6, 0, 0.3, -0.1), "#7fa6b4", { rough: 0.08, metal: 0.4 }));
      for (let i = 0; i < 60; i++) v.push(pieza(caja(0.08 + az() * 0.2, 0.003, 0.006, (az() - 0.5) * 3.8, 0.313, -0.7 + az() * 0.8), "#eef6f4", { rough: 0.2, emis: 0.15 }));
      const s = new Shape(); s.moveTo(-0.15, 0.05); s.quadraticCurveTo(0, -0.03, 0.15, 0.055); s.lineTo(0.125, 0.01); s.quadraticCurveTo(0, -0.045, -0.12, 0.005); s.closePath();
      v.push(...mover([pieza(recorte(s, -0.03, 0.06, 0.005, 14), "#6b3417", { c2: "#a5602c", rough: 0.4, filo: "#d49a45" }), pieza(new CylinderGeometry(0.052, 0.052, 0.13, 30, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(-0.01, 0.012, 0), "#c98f45", { rough: 0.6 }), pieza(caja(0.005, 0.15, 0.005, 0.1, 0.08, 0), "#4a2412", {})], -1.2, 0.36, -0.4, 1.9), ...F(-1.0, 0.6, -0.4, 0.035, L, "#ff6a2a", 0));
      for (const [x, y, k] of [[-0.42, 1.62, 1.5], [-0.24, 1.68, 1.1], [-0.56, 1.7, 0.9]]) { const g = new Shape(); [[-0.07, 0.03], [-0.03, 0.034], [0, 0.006], [0.03, 0.036], [0.075, 0.026], [0.03, 0.018], [0.006, -0.012], [-0.006, -0.012], [-0.03, 0.016]].forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](a * k, b * k)); v.push(pieza(recorte(g, 0, 0.004, 0.002).rotateZ(0.12).translate(x, y, -1.1), "#ffffff", { rough: 0.5 })); }
      return v;
    },
    cerca() {
      const v = [], az = az0(23), rama = (p, r) => v.push(pieza(new TubeGeometry(new CatmullRomCurve3(p.map((q) => new Vector3(...q))), 40, r, 12), "#5b3018", { c2: "#7a4526", rough: 0.6 }));
      v.push(pieza(loma((x) => 0.11 + (x > 0.95 ? 0.62 * Math.pow(Math.min(1, (x - 0.95) / 0.6), 0.75) + 0.02 * Math.sin(x * 30) : 0) + (x < -1.1 ? 0.2 * Math.pow(Math.min(1, (-1.1 - x) / 0.5), 0.8) + 0.012 * Math.sin(x * 34) : 0), -0.12, 300), "#41707f", { c2: "#16323f", rough: 0.45, filo: ORO, y0: 0.7, y1: 0 }));
      rama([[1.42, 0.5, -0.05], [1.36, 0.8, 0], [1.46, 1.06, 0], [1.32, 1.32, 0.02], [1.24, 1.5, 0.02]], 0.036); rama([[1.41, 0.95, 0], [1.24, 1.02, 0.04], [1.02, 0.96, 0.05]], 0.02); rama([[1.4, 1.2, 0], [1.56, 1.28, 0.02]], 0.018); rama([[1.3, 1.36, 0.02], [1.12, 1.42, 0.03], [0.98, 1.4, 0.03]], 0.016);
      for (const [x, y, z, r] of [[1.22, 1.56, 0.02, 0.25], [1.44, 1.45, -0.02, 0.18], [1.02, 1.03, 0.05, 0.19], [1.22, 1.1, 0.03, 0.15], [1.56, 1.31, 0.03, 0.17], [0.97, 1.44, 0.02, 0.14]])
        for (let i = 0; i < 13; i++) { const a = az() * 6.3, q = i ? r * (0.35 + az() * 0.4) : 0; v.push(pieza(new SphereGeometry(r * (i ? 0.38 : 0.6), 22, 12).scale(1, 0.42, 0.55).translate(x + Math.cos(a) * q, y + Math.abs(Math.sin(a)) * q * 0.24, z + Math.sin(a) * q * 0.4), i % 2 ? "#2f6b4c" : "#1e5340", { c2: "#74b07a", rough: 0.65 })); }
      return [...v, ...N(-1.16, 0.1, 0.03, 1.4)];
    } },
  B2: { cielo: ["#120833", "#4a2378", "#d06a86"], niebla: "#4a2468", sol: ["#ffd9b0", 2.0, [-3, 5, 5]],
    fondo(L) {
      const v = [disco(1.36, 1.6, -1.9, 0.16, "#cf8a68", "#fff0cc", 0.32)]; L.push([1.36, 1.6, -1.95, 1.1, "#ffd9a0", 0.85], [0, 1.1, -0.9, 2.6, "#ff9a3a", 0.32], [-1.3, 0.8, -0.6, 1, "#ff9a3a", 0.4], [1.3, 0.8, -0.6, 1, "#ff9a3a", 0.4]);
      v.push(pieza(loma((x) => 1.12 + 0.09 * Math.sin(x * 3.4 + 1) + 0.04 * Math.sin(x * 8), -1.75), "#8a4896", { c2: "#3d2168", rough: 0.6, filo: "#a8743c", y0: 0.6, y1: 1.2 }));
      v.push(...N(1.56, 1.42, -1.5, 1.1, -1), ...N(-1.3, 1.36, -1.5, 1.5), ...N(-0.98, 1.62, -1.7, 1.0));
      const oro = { nu: 160 }, muro = "#a81c24";
      const cuerpo = (x, y, z, w, h, n, puertas) => { v.push(pieza(caja(w, h, 0.16, x, y + h / 2, z), "#8f1524", { rough: 0.4 })); for (let i = 0; i < n; i++) { const cx = x + ((i + 0.5) / n - 0.5) * w * 0.96, a = (w / n) * 0.62, b = h * (puertas ? 0.72 : 0.6); v.push(pieza(caja(a, b, 0.012, cx, y + h * 0.48, z + 0.084), "#ffa845", { c2: "#ffdc90", emis: 0.85 })); for (const d of [-0.25, 0, 0.25]) v.push(pieza(caja(0.006, b, 0.018, cx + d * a, y + h * 0.48, z + 0.086), "#7a1420", {})); for (const d of [-0.2, 0.1, 0.35]) v.push(pieza(caja(a, 0.005, 0.018, cx, y + h * (0.48 + d * 0.7), z + 0.086), "#7a1420", {})); }
        for (let i = 0; i <= n; i++) { const cx = x + (i / n - 0.5) * w; v.push(pieza(new CylinderGeometry(0.02, 0.02, h, 20).translate(cx, y + h / 2, z + 0.17), "#d42a24", { rough: 0.28 }), pieza(new CylinderGeometry(0.03, 0.032, 0.025, 20).translate(cx, y + 0.012, z + 0.17), "#f1e4c8", { rough: 0.5 })); } };
      // salón de la Armonía: el alero bajo pasa por los lados del pergamino y el alto asoma por encima
      cuerpo(0, 0.62, -1.05, 2.1, 0.44, 11, true); v.push(...mover(tejado(2.62, 0.34, 0.27, oro), 0, 1.1, -1.08));
      v.push(pieza(caja(1.5, 0.12, 0.2, 0, 1.36, -1.1), muro, { rough: 0.35 })); for (let i = 0; i < 16; i++) v.push(pieza(caja(0.056, 0.07, 0.012, -0.69 + i * 0.092, 1.365, -0.995), "#ffc060", { emis: 0.9 }));
      v.push(...mover(tejado(1.94, 0.3, 0.27, oro), 0, 1.45, -1.12)); v.push(pieza(caja(0.17, 0.12, 0.014, 0, 1.385, -0.8), "#1c3f86", { rough: 0.3 }), pieza(caja(0.19, 0.14, 0.01, 0, 1.385, -0.806), ORO, { metal: 1, rough: 0.3 }));
      for (const s of [-1, 1]) { cuerpo(s * 1.52, 0.56, -1.35, 0.5, 0.3, 3, false); v.push(...mover(tejado(0.74, 0.2, 0.19, { teja: "#c07a1e", teja2: "#eeb04a", nu: 90 }), s * 1.52, 0.89, -1.35)); }
      for (const [y, w, z] of [[0.55, 2.7, -0.72], [0.4, 3.1, -0.5], [0.25, 3.6, -0.28]]) {
        v.push(pieza(caja(w, 0.15, 0.7, 0, y, z - 0.35), "#bfa27c", { c2: "#fbf0d6", rough: 0.45 }), pieza(caja(w + 0.03, 0.016, 0.7, 0, y + 0.075, z - 0.335), "#fff6e0", { rough: 0.4 }));
        const n = Math.round(w / 0.1); for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * (w - 0.03); v.push(pieza(caja(0.022, 0.09, 0.022, x, y + 0.125, z), "#fff3d8", { rough: 0.4 }), pieza(new SphereGeometry(0.015, 10, 8).translate(x, y + 0.18, z), "#fff3d8", { rough: 0.4 })); }
        for (const h of [0.1, 0.145]) v.push(pieza(caja(w - 0.03, 0.012, 0.012, 0, y + h, z), "#fff3d8", { rough: 0.4 }));
      }
      return v;
    },
    cerca(L) {
      const v = [pieza(loma((x) => 0.13 + 0.03 * Math.pow(Math.abs(x) / 1.5, 3), -0.06), "#4a1c5a", { c2: "#2a0d40", rough: 0.35, filo: ORO }), ...N(-1.2, 0.13, 0.02, 1.5), ...N(1.22, 0.11, 0.02, 1.4, -1)];
      for (const s of [-1, 1]) v.push(...F(s * 1.4, 1.12, -0.05, 0.13, L, "#ff5a26", 0.8), ...F(s * 1.2, 0.36, 0, 0.055, L, "#ff8a2c", 0), pieza(caja(0.018, 0.3, 0.018, s * 1.2, 0.18, 0), "#7a1420", {}));
      return v;
    } },
};

function esmalte() {
  const m = new MeshPhysicalMaterial({ vertexColors: true, roughness: 1, metalness: 1, clearcoat: 0.5, clearcoatRoughness: 0.2, side: 2 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = "attribute vec4 aM;\nvarying vec4 vM;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvM = aM;");
    s.fragmentShader = "varying vec4 vM;\n" + s.fragmentShader.replace("#include <roughnessmap_fragment>", "float roughnessFactor = vM.y;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vM.x;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor.rgb * vM.z * 1.3;");
  };
  return m;
}

/** Pinta un plano ("fondo" | "cerca") y devuelve el canvas. */
export function pintar(nivel, plano, w = 1720, h = 940) {
  const M = MUNDOS[nivel], r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(w, h); r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.setClearColor(0, 0);
  const e = new Scene(), cam = new PerspectiveCamera(17, w / h, 0.5, 40); cam.position.set(0, 1.25, 6.1); cam.lookAt(0, 0.91, 0); cam.updateProjectionMatrix();
  e.environment = new PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; e.environmentIntensity = 0.42;
  const luces = [], g = new Mesh(mergeGeometries(M[plano](luces)), esmalte()); g.castShadow = g.receiveShadow = true; e.add(g);
  const [c, k, p] = M.sol, sol = new DirectionalLight(c, k); sol.position.set(...p); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.2, near: 0.5, far: 14 }); sol.shadow.radius = 5; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.015; e.add(sol);
  const contra = new DirectionalLight("#b9d2ff", 0.7); contra.position.set(4, 2, 2); e.add(contra);
  if (plano === "fondo") {
    e.fog = new Fog(M.niebla, 6.6, 11.5);
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 560; const x = cv.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 420), az = az0(nivel.charCodeAt(0) * 7 + +nivel[1]), noche = nivel === "A2" || nivel === "B2";
    M.cielo.forEach((q, i) => gr.addColorStop(i / 2, q)); x.fillStyle = gr; x.fillRect(0, 0, 1024, 560);
    for (let i = 0; i < 90; i++) { x.globalAlpha = 0.04 + az() * 0.06; x.strokeStyle = az() > 0.5 ? "#fff3d0" : noche ? "#120628" : "#d99a6a"; x.lineWidth = 2 + az() * 12; x.lineCap = "round"; const y = az() * 330, a = az() * 1024; x.beginPath(); x.moveTo(a - 160, y); x.bezierCurveTo(a - 40, y - 12 + az() * 24, a + 50, y - 10 + az() * 20, a + 170, y + az() * 10); x.stroke(); }
    for (let i = 0; i < (noche ? 190 : 50); i++) { x.globalAlpha = 0.35 + az() * 0.6; x.fillStyle = noche ? "#ffe9b8" : "#e3ab45"; x.beginPath(); x.arc(az() * 1024, az() * 300, 0.5 + az() ** 3 * 1.7, 0, 7); x.fill(); }
    const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; const q = new Mesh(new PlaneGeometry(5.2, 2.85), new MeshBasicMaterial({ map: t, fog: false, toneMapped: false })); q.position.set(0, 0.62, -2.1); e.add(q);
  }
  const ch = document.createElement("canvas"); ch.width = ch.height = 256; const xh = ch.getContext("2d"), gh = xh.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [0.2, 0.55], [0.45, 0.2], [0.72, 0.05], [1, 0]].forEach(([o, a]) => gh.addColorStop(o, `rgba(255,255,255,${a})`)); xh.fillStyle = gh; xh.fillRect(0, 0, 256, 256);
  const th = new CanvasTexture(ch);
  for (const [x, y, z, s, col, f] of luces) { const q = new Mesh(new PlaneGeometry(s, s), new MeshBasicMaterial({ map: th, color: new Color(col), opacity: f * (plano === "cerca" ? 0.55 : 1), transparent: true, blending: plano === "cerca" ? 1 : AdditiveBlending, depthWrite: false, fog: false })); q.position.set(x, y, z); e.add(q); }
  r.render(e, cam); const o = document.createElement("canvas"); o.width = w; o.height = h; o.getContext("2d").drawImage(r.domElement, 0, 0); r.dispose();
  return o;
}
