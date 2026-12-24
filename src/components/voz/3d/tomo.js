// v34 · El libro que se escribe solo: diccionario encuadernado con índice de uñeros que pasa hojas hasta la letra
// buscada; un pincel escribe la palabra al ritmo real de la voz y, al volver a escucharla, la repasa en cinabrio.
// Lo que informa: el grueso de cada lado es el sitio de la palabra en el diccionario; las pestañas, su letra.
import {
  BackSide, BufferGeometry, CanvasTexture, CatmullRomCurve3, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute,
  Group, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, RepeatWrapping, Scene,
  Shape, SRGBColorSpace, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { envolvente, leerPulso } from "../pulso.js";

const W = 1.5, H = 2.08, G = 0.2, T = 0.04; // hoja, grueso medio de cada bloque y tapa
const VX = 0.2, VY = 0.075; // lo que la tapa asoma por el canto y por arriba
const NX = 30, NY = 5, HOJAS = 6;
// Seis uñeros y no nueve: así cada uno mide 44 px o más en pantalla
export const UNEROS = ["ABCD", "EFGH", "IJKLM", "NÑOPQ", "RSTUV", "WXYZ"];
const ALTO_U = 0.325, PRIMERO = 0.205; // separación entre uñeros y centro del primero
const KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC","SimSun",serif', SERIF = '"Source Serif 4",Georgia,serif', SANS = '"Plus Jakarta Sans",system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
const ROJO = "rgba(166,32,40,", TINTA = "#231512";
const NIVEL = { A1: ["竹", "#1f6a3e"], A2: ["灯", "#b3182d"], B1: ["墨", "#34303d"], B2: ["宫", "#57297f"] };
const HAN = /[\u3400-\u9fff]/;
const mezcla = (a, b, t) => a + (b - a) * t;
const limite = (x, a, b) => Math.min(b, Math.max(a, x));

// Lomo hundido: la hoja sube desde el cosido y luego se tiende
const perfil = (u, abre) => 1 - abre * 0.62 * Math.pow(1 - Math.min(1, u / 0.42), 2.4) - abre * 0.1 * u * u;

/* ---------- La página: primero se dispone (qué va dónde), luego se imprime la base y se prepara la tinta ---------- */
function partir(x, texto, max, lineas) {
  const trozos = HAN.test(texto) ? texto.match(/.[，。！？；：、）”》…]*/gu) : texto.split(/(?<= )/), o = [];
  let l = "";
  for (const t of trozos) {
    if (l && x.measureText((l + t).trimEnd()).width > max) {
      if (o.length === lineas - 1) { while (x.measureText(l + "…").width > max) l = l.slice(0, -1); o.push(l.trimEnd() + "…"); return o; }
      o.push(l.trimEnd()); l = "";
    }
    l += t;
  }
  o.push(l.trimEnd());
  return o;
}
function disponerEs(x, A, B, p) {
  if (!p?.es) return { items: [] };
  const items = [], mx = A * 0.13, ancho = A * 0.74, f = (t) => `700 ${t}px ${SERIF}`;
  let lineas = [p.es], t = A * 0.2;
  x.font = f(t);
  if (x.measureText(p.es).width > ancho * 1.3 && p.es.includes(" ")) {
    const w = p.es.split(" "); let k = 1, mejor = 1e9;
    for (let i = 1; i < w.length; i++) { const q = Math.max(w.slice(0, i).join(" ").length, w.slice(i).join(" ").length); if (q < mejor) { mejor = q; k = i; } }
    lineas = [w.slice(0, k).join(" "), w.slice(k).join(" ")];
  }
  const m = Math.max(...lineas.map((l) => x.measureText(l).width));
  if (m > ancho) t = Math.max(A * 0.06, (t * ancho) / m);
  x.font = f(t);
  let y = B * 0.235 + t * 0.42;
  for (const l of lineas) { items.push({ q: "palabra", txt: l, x: mx, y, w: x.measureText(l).width, t, f: f(t), c: TINTA }); y += t * 1.06; }
  const regla = y - t * 0.62;
  y = regla + A * 0.12;
  if (p.ejemplo) {
    x.font = `500 ${A * 0.08}px ${SERIF}`;
    const e = A * (partir(x, p.ejemplo, ancho, 9).length > 3 ? 0.075 : 0.088), fe = `500 ${e}px ${SERIF}`;
    x.font = fe;
    for (const l of partir(x, p.ejemplo, ancho, 5)) { items.push({ q: "ejemplo", txt: l, x: mx, y, w: x.measureText(l).width, t: e, f: fe, c: "#3b2416" }); y += e * 1.36; }
    y += A * 0.02;
  }
  const libres = Math.min(4, Math.floor((B * 0.915 - y) / (A * 0.112)) + 1);
  if (p.ejemploZh && libres > 0) {
    const han = HAN.test(p.ejemploZh), e = A * (han ? 0.083 : 0.07), fe = `600 ${e}px ${han ? KAI : SERIF}`;
    x.font = fe;
    for (const l of partir(x, p.ejemploZh, ancho, libres)) { items.push({ q: "fijo", txt: l, x: mx, y, w: 1, t: e, f: fe, c: "#36190c" }); y += e * 1.36; }
  }
  return { items, regla, mx, ancho };
}
function disponerZh(x, A, B, p) {
  const zh = (p?.zh || "").split(/[;；,，/、(（]/)[0].trim(), cars = [...zh], items = [], celdas = [];
  if (cars.length && cars.length <= 6 && cars.every((c) => HAN.test(c))) {
    const n = cars.length, cols = n > 3 ? 2 : 1, fil = Math.ceil(n / cols);
    const l = Math.min((B * 0.8) / fil, (A * 0.76) / cols, A * (n === 1 ? 0.72 : 0.58)), x0 = A / 2 - (l * cols) / 2, y0 = B / 2 - (l * fil) / 2, f = `${l * 0.82}px ${KAI}`;
    x.font = f; x.textAlign = "center";
    cars.forEach((c, i) => {
      const cx = x0 + (i % cols) * l, cy = y0 + Math.floor(i / cols) * l, m = x.measureText(c);
      celdas.push([cx, cy, l]);
      items.push({ q: "zh", txt: c, x: cx + l / 2, y: cy + l / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, caja: [cx, cy, l, l], f, c: TINTA, centro: true });
    });
    x.textAlign = "left";
  } else if (p?.zh) {
    const t = HAN.test(p.zh) ? A * 0.14 : A * 0.1, f = `600 ${t}px ${HAN.test(p.zh) ? KAI : SERIF}`;
    x.font = f;
    const ls = partir(x, p.zh, A * 0.74, 5);
    ls.forEach((l, i) => { const y = B / 2 + (i - (ls.length - 1) / 2) * t * 1.35 + t * 0.35; items.push({ q: "zh", txt: l, x: A / 2, y, caja: [A * 0.1, y - t, A * 0.8, t * 1.35], f, c: TINTA, centro: true }); });
  }
  return { items, celdas };
}
const escribir = (x, i, color) => { x.font = i.f; x.fillStyle = color || i.c; x.textAlign = i.centro ? "center" : "left"; x.fillText(i.txt, i.x, i.y); };

// marco rojo impreso (版框) y sombra del medianil
function marco(x, A, B, dch) {
  const g = x.createLinearGradient(dch ? A : 0, 0, dch ? A * 0.6 : A * 0.4, 0);
  g.addColorStop(0, "rgba(84,44,20,.55)"); g.addColorStop(0.16, "rgba(110,62,30,.2)"); g.addColorStop(1, "rgba(120,70,34,0)");
  x.fillStyle = g; x.fillRect(0, 0, A, B);
  const m = A * 0.07;
  x.strokeStyle = ROJO + ".74)"; x.lineWidth = A * 0.009; x.strokeRect(m, m, A - 2 * m, B - 2 * m);
  x.strokeStyle = ROJO + ".5)"; x.lineWidth = A * 0.003; x.strokeRect(m * 1.24, m * 1.24, A - 2.48 * m, B - 2.48 * m);
}
// Viñeta de cada tomo, como un taco de madera: bambú, farol, montes o palacio
function vineta(x, k, cx, by, u, color) {
  x.save(); x.translate(cx, by); x.scale(u, u); x.strokeStyle = x.fillStyle = color; x.lineWidth = 1.5; x.lineCap = "round"; x.lineJoin = "round";
  const L = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  if (k === "A1") {
    for (const [a, h] of [[-14, 42], [2, 54], [15, 34]]) { x.lineWidth = 3.4; for (let y = 0; y < h; y += 13) L(a, -y, a, -Math.min(h, y + 11)); }
    const hoja = (a, b, g) => { x.save(); x.translate(a, b); x.rotate(g); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(9, -5, 19, 0); x.quadraticCurveTo(9, 4, 0, 0); x.fill(); x.restore(); };
    [[-14, -38, 0.3], [-14, -38, 2.7], [2, -50, 0.5], [2, -50, 2.4], [2, -25, 0.2], [15, -31, 0.7], [15, -31, -0.4], [15, -13, 0.4]].forEach((q) => hoja(...q));
  } else if (k === "A2") {
    x.lineWidth = 1.7; L(0, -58, 0, -50); x.fillRect(-8, -50, 16, 4); x.fillRect(-8, -16, 16, 4);
    for (const r of [19, 11, 3.5]) { x.beginPath(); x.ellipse(0, -31, r, 15, 0, 0, 7); x.stroke(); }
    for (const d of [-3, 0, 3]) L(d, -12, d, 0);
  } else if (k === "B1") {
    x.beginPath(); x.moveTo(-34, 0); x.lineTo(-17, -29); x.lineTo(-9, -17); x.lineTo(5, -44); x.lineTo(19, -16); x.lineTo(25, -23); x.lineTo(36, 0); x.closePath(); x.fill();
    x.beginPath(); x.arc(23, -47, 6, 0, 7); x.stroke();
  } else {
    x.beginPath(); x.moveTo(-36, -30); x.quadraticCurveTo(-18, -35, -13, -48); x.lineTo(13, -48); x.quadraticCurveTo(18, -35, 36, -30); x.closePath(); x.fill();
    for (const a of [-23, -9, 9, 23]) { x.lineWidth = 3; L(a, -26, a, -7); }
    x.lineWidth = 2.6; L(-27, -26, 27, -26); L(-31, -3, 31, -3); L(-35, 1, 35, 1);
  }
  x.restore();
}
function baseZh(x, A, B, p, d) {
  marco(x, A, B, true);
  for (const [cx, cy, l] of d.celdas) {
    x.strokeStyle = ROJO + ".78)"; x.lineWidth = A * 0.006; x.strokeRect(cx, cy, l, l);
    x.strokeStyle = ROJO + ".38)"; x.lineWidth = A * 0.003; x.setLineDash([A * 0.014, A * 0.011]);
    x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + l, cy + l); x.moveTo(cx + l, cy); x.lineTo(cx, cy + l); x.moveTo(cx + l / 2, cy); x.lineTo(cx + l / 2, cy + l); x.moveTo(cx, cy + l / 2); x.lineTo(cx + l, cy + l / 2); x.stroke(); x.setLineDash([]);
  }
}
function baseEs(x, A, B, p, d) {
  marco(x, A, B, false);
  if (!p?.es) return;
  const [han, color] = NIVEL[p.nivel] || NIVEL.A1, s = A * 0.105, sx = A * 0.885 - s, sy = B * 0.075;
  vineta(x, p.nivel, A * 0.77, B * 0.925, A / 330, color + "2e");
  // sello del tomo, arriba a la derecha
  x.fillStyle = color; x.beginPath(); x.roundRect?.(sx, sy, s, s, s * 0.14); if (!x.roundRect) x.rect(sx, sy, s, s); x.fill();
  x.fillStyle = "#fff3dc"; x.textAlign = "center"; x.font = `700 ${s * 0.74}px ${KAI}`; x.fillText(han, sx + s / 2, sy + s * 0.77);
  x.textAlign = "right"; x.fillStyle = color; x.font = `800 ${A * 0.055}px ${SANS}`; x.fillText(p.nivel || "", sx - A * 0.024, sy + s * 0.7);
  if (p.tipo) {
    let q = A * 0.057; const max = sx - A * 0.13 - A * 0.13;
    x.textAlign = "left"; x.fillStyle = "#3f040c"; x.font = `700 ${q}px ${SANS}`;
    const w = x.measureText(p.tipo).width; if (w > max) x.font = `700 ${Math.max(A * 0.042, (q * max) / w)}px ${SANS}`;
    x.fillText(p.tipo, d.mx, sy + s * 0.7);
    x.strokeStyle = x.fillStyle; x.lineWidth = A * 0.0032; x.strokeText(p.tipo, d.mx, sy + s * 0.7); // los trazos finos no llegan a 4,5:1 en pantalla
  }
  x.strokeStyle = ROJO + ".55)"; x.lineWidth = A * 0.004; x.beginPath(); x.moveTo(d.mx, d.regla); x.lineTo(d.mx + d.ancho, d.regla); x.stroke();
  d.items.filter((i) => i.q !== "palabra").forEach((i) => escribir(x, i));
}
// Máscara de tinta: R = dónde hay letra, G = en qué momento se escribe (0–1), B = es el ejemplo
function mascara(x, A, B, d) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.fillStyle = "#000"; x.fillRect(0, 0, A, B);
  for (const q of ["palabra", "ejemplo", "zh"]) {
    const l = d.items.filter((i) => i.q === q), total = q === "zh" ? l.length : l.reduce((s, i) => s + i.w, 0);
    let ac = 0;
    for (const i of l) {
      const paso = q === "zh" ? 1 : i.w, c = [ac / total, (ac + paso) / total].map((v) => `rgb(0,${Math.round(v * 255)},0)`);
      ac += paso;
      const [bx, by, bw, bh] = i.caja || [i.x, i.y - i.t * 0.82, i.w, i.t * 1.08];
      const g = q === "zh" ? x.createLinearGradient(bx, by, bx + bw * 0.5, by + bh) : x.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
      const m = q === "zh" ? 0 : A * 0.02;
      x.fillStyle = g; x.fillRect(bx - m, by, bw + 2 * m, bh);
    }
  }
  x.globalCompositeOperation = "lighter";
  for (const i of d.items) if (i.q !== "fijo") escribir(x, i, i.q === "ejemplo" ? "#ff00ff" : "#ff0000");
  x.globalCompositeOperation = "source-over";
}
// Por dónde va la punta: sube y baja dentro de la forma real de cada letra
function camino(x, A, B, d, que, n) {
  const l = d.items.filter((i) => i.q === que), o = [];
  if (!l.length) return o;
  const total = l.reduce((s, i) => s + i.w, 0), letras = l.reduce((s, i) => s + i.txt.length, 0);
  const y0 = Math.max(0, Math.floor(Math.min(...l.map((i) => i.y - i.t)))), y1 = Math.min(B, Math.ceil(Math.max(...l.map((i) => i.y + i.t * 0.35)))), px = x.getImageData(0, y0, A, y1 - y0).data;
  for (let k = 0; k <= n; k++) {
    const s = (k / n) * total;
    let ac = 0, i = l[0];
    for (const c of l) { i = c; if (s <= ac + c.w) break; ac += c.w; }
    const cx = limite(Math.round(i.x + s - ac), 0, A - 1), a = Math.max(y0, Math.floor(i.y - i.t * 0.85)), b = Math.min(y1 - 1, Math.ceil(i.y + i.t * 0.28));
    let mi = 1e9, ma = -1;
    for (let y = a; y < b; y++) for (const q of [-2, 0, 2]) if (px[((y - y0) * A + limite(cx + q, 0, A - 1)) * 4] > 120) { if (y < mi) mi = y; if (y > ma) ma = y; }
    const hay = ma >= 0, v = hay ? mezcla(mi, ma, 0.5 + 0.5 * Math.sin((k / n) * letras * Math.PI * 1.7)) : i.y - i.t * 0.25;
    o.push([cx / A, v / B, hay ? 0 : 0.05]);
  }
  return o;
}
function hojaRelleno(x, A, B) {
  marco(x, A, B, false);
  let s = 7;
  const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const cx of [0.13, 0.52]) for (let y = B * 0.1; y < B * 0.9; y += A * 0.047) {
    const cab = az() > 0.72;
    x.fillStyle = cab ? "rgba(143,12,33,.62)" : `rgba(50,32,24,${0.3 + az() * 0.18})`;
    x.fillRect(A * (cab ? cx : cx + 0.02), y, A * (cab ? 0.1 + az() * 0.1 : 0.2 + az() * 0.12), A * (cab ? 0.017 : 0.011));
  }
}
function fondoHoja(A, B) {
  const c = lienzo(A, B), x = c.getContext("2d"), d = x.createImageData(A, B), r = ruido(A, B, 5, 8, 6);
  for (let i = 0; i < r.length; i++) { const v = (r[i] - 0.5) * 22; d.data[i * 4] = 250 + v * 0.7; d.data[i * 4 + 1] = 238 + v; d.data[i * 4 + 2] = 208 + v * 1.4; d.data[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0);
  for (let i = 0, s = 91; i < 130; i++) { // fibras
    const z = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    x.strokeStyle = `rgba(140,98,50,${0.05 + z() * 0.1})`; x.lineWidth = 0.6 + z();
    const a = z() * A, b = z() * B, q = z() * 6.3; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(q) * 12, b + Math.sin(q) * 12, a + Math.cos(q + 0.8) * 24, b + Math.sin(q + 0.8) * 24); x.stroke();
  }
  return c;
}

/** Página con tinta viva: la palabra aparece según `av`, moja el papel al salir y `voz` la repasa en cinabrio. */
function papelVivo(map, tinta) {
  const u = { uTinta: { value: tinta }, uAv: { value: 1 }, uVoz: { value: 0 }, uVozA: { value: 0 }, uEj: { value: 0 }, uEjA: { value: 0 } };
  const m = new MeshPhysicalMaterial({ map, roughness: 0.9, envMapIntensity: 0.85, specularIntensity: 0.3 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = `uniform sampler2D uTinta; uniform float uAv, uVoz, uVozA, uEj, uEjA; float vzMojado = 0.0;
      float vzAz(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float vzRu(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vzAz(i), vzAz(i + vec2(1, 0)), f.x), mix(vzAz(i + vec2(0, 1)), vzAz(i + vec2(1, 1)), f.x), f.y); }
    ` + s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      vec4 tk = texture2D(uTinta, vMapUv);
      float vzEj = step(0.5, tk.b / max(tk.r, 0.02)), vzO = tk.g + (vzRu(vMapUv * 90.0) - 0.5) * 0.05;
      float vzD = uAv * 1.12 - vzO, vzF = mix(clamp(vzD / 0.05, 0.0, 1.0), 1.0, vzEj);
      float vzC = smoothstep(0.12, 0.88, tk.r) * smoothstep(0.0, 1.0, vzF);
      vzMojado = vzC * (1.0 - vzEj) * (1.0 - smoothstep(0.05, 0.5, vzD)) * step(uAv, 0.999);
      float vzV = mix(uVozA * clamp((uVoz * 1.08 - vzO) / 0.05, 0.0, 1.0), uEjA * clamp((uEj * 1.06 - vzO) / 0.03, 0.0, 1.0), vzEj);
      vzMojado = max(vzMojado, vzC * vzV * 0.7);
      vec3 vzT = mix(vec3(0.016, 0.008, 0.006), vec3(0.6, 0.012, 0.016), vzV);
      diffuseColor.rgb = mix(diffuseColor.rgb, vzT, vzC * mix(0.96, vzV, vzEj));`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor = mix(roughnessFactor, 0.22, vzMojado);`);
  };
  m.userData.u = u;
  return m;
}

/* ---------- Escena ---------- */
export default async function crearTomo(vista, ini) {
  const quieto = vista.quieto, mini = !!ini.mini, A = mini || (vista.px || 500) < 460 ? 512 : (vista.px || 500) < 800 ? 768 : 928, B = Math.round((A * H) / W);
  if (document.fonts) await Promise.all([`700 60px ${SERIF}`, `500 60px ${SERIF}`, `600 60px ${SANS}`, "700 60px Cinzel"].map((f) => document.fonts.load(f).catch(() => {})));
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1.5, 0.1, 40);
  escena.environmentIntensity = 0.5;
  const luz = new DirectionalLight("#ffeccb", 2.7);
  luz.position.set(-3, 5, 0.2);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -2.7, right: 2.9, top: 2.4, bottom: -2.2, near: 1, far: 11 });
  luz.shadow.radius = 4; luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.02;
  escena.add(luz);
  const mesa = new Group(), libro = new Group();
  libro.rotation.x = -Math.PI / 2; // se construye de pie (z = grueso) y se tumba
  mesa.add(libro);
  escena.add(mesa);

  const aniso = Math.min(8, vista.motor.renderer.capabilities.getMaxAnisotropy());
  const lona = (a, b, srgb = true, leer) => { const c = lienzo(a, b), t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return { c, x: c.getContext("2d", leer ? { willReadFrequently: true } : undefined), t }; };
  const fondo = fondoHoja(A, B);
  await respiro();

  // --- mesa de laca con greca de oro incrustada, que se pierde en la penumbra ---
  {
    const S = mini ? 512 : 1024, c = lona(S, S), o = lona(S, S, false), al = lona(128, 128, false), r = ruido(256, 256, 4, 5, 5), g1 = c.x.createRadialGradient(S * 0.46, S * 0.5, 0, S / 2, S / 2, S * 0.5);
    g1.addColorStop(0, "#74121e"); g1.addColorStop(0.5, "#450812"); g1.addColorStop(1, "#1c0206");
    c.x.fillStyle = g1; c.x.fillRect(0, 0, S, S);
    o.x.fillStyle = "rgb(0,150,0)"; o.x.fillRect(0, 0, S, S);
    for (let i = 0; i < 240; i++) { const y = (i * 7919) % S; c.x.fillStyle = `rgba(${i % 2 ? "150,40,36" : "10,0,2"},${0.03 + r[i * 97] * 0.05})`; c.x.fillRect(0, y, S, 1 + (i % 3)); }
    const oro = (f) => { for (const [x, k] of [[c.x, "#c99538"], [o.x, "rgb(0,74,255)"]]) { x.strokeStyle = k; f(x); } };
    // 9 × 7,2 unidades en S px: el marco de oro rodea el libro
    const U = S / 9, V = S / 7.2, mw = 3.3 * U, mh = 2.7 * V, cx = S / 2, cy = S / 2;
    oro((x) => { x.lineWidth = S * 0.0026; x.strokeRect(cx - mw, cy - mh, 2 * mw, 2 * mh); x.lineWidth = S * 0.0013; x.strokeRect(cx - mw - S * 0.03, cy - mh - S * 0.036, 2 * mw + S * 0.06, 2 * mh + S * 0.072); });
    const greca = (x, px, py, a, n, l, kx) => { x.save(); x.translate(px, py); x.rotate(a); x.lineWidth = S * 0.0018; x.beginPath(); for (let i = 0; i < n; i++) { const q = i * l, h = l * 0.62 * kx; x.moveTo(q, h); x.lineTo(q, 0); x.lineTo(q + l * 0.78, 0); x.lineTo(q + l * 0.78, h * 0.72); x.lineTo(q + l * 0.3, h * 0.72); x.lineTo(q + l * 0.3, h * 0.36); x.lineTo(q + l * 0.54, h * 0.36); } x.stroke(); x.restore(); };
    oro((x) => { const n = 26, l = (2 * mw) / n; greca(x, cx - mw, cy - mh - S * 0.03, 0, n, l, 1.15); greca(x, cx + mw, cy + mh + S * 0.03, Math.PI, n, l, 1.15); });
    const ga = al.x.createRadialGradient(64, 64, 18, 64, 64, 62); ga.addColorStop(0, "#fff"); ga.addColorStop(0.6, "#b0b0b0"); ga.addColorStop(1, "#000");
    al.x.fillStyle = ga; al.x.fillRect(0, 0, 128, 128);
    const m = new MeshPhysicalMaterial({ map: c.t, roughnessMap: o.t, metalnessMap: o.t, roughness: 1, metalness: 1, alphaMap: al.t, transparent: true, clearcoat: 0.35, clearcoatRoughness: 0.12, envMapIntensity: 0.42 });
    const p = new Mesh(new PlaneGeometry(9, 7.2), m);
    p.rotation.x = -Math.PI / 2; p.position.y = -0.002; p.receiveShadow = true;
    mesa.add(p);
  }
  await respiro();

  // --- materiales ---
  const n = 128, alt = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) alt[y * n + x] = (((x >> 2) + (y >> 2)) & 1 ? Math.abs(Math.sin((x * Math.PI) / 4)) : Math.abs(Math.sin((y * Math.PI) / 4))) * 0.9;
  const trama = textura(normales(alt, n, n), n, n, { repetir: true, aniso });
  trama.repeat.set(9, 12);
  const bro = lona(256, 256);
  bro.t.wrapS = bro.t.wrapT = RepeatWrapping;
  bro.t.repeat.set(4, 5.5);
  const tejer = (color) => { // brocado de monedas enlazadas (连钱纹)
    const x = bro.x;
    x.fillStyle = color; x.fillRect(0, 0, 256, 256);
    for (const [w, c] of [[17, "rgba(8,8,24,.3)"], [3.5, "rgba(228,180,92,.7)"]]) {
      x.lineWidth = w; x.strokeStyle = c;
      for (let i = -1; i < 4; i++) for (let j = -1; j < 4; j++) for (const [d, r] of [[0, 90.5], [64, 7]]) { x.beginPath(); x.arc(i * 128 + d, j * 128 + d, r, 0, Math.PI * 2); x.stroke(); }
    }
    bro.t.needsUpdate = true;
  };
  const mTapa = new MeshStandardMaterial({ map: bro.t, roughness: 0.46, metalness: 0.2, normalMap: trama, envMapIntensity: 1.1 });
  const mOro = new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.27 });
  const cCanto = lienzo(8, 128), xc = cCanto.getContext("2d");
  for (let i = 0; i < 128; i++) { const v = 196 + ((i * 7919) % 57); xc.fillStyle = `rgb(${v},${v - 18},${v - 58})`; xc.fillRect(0, i, 8, 1); }
  const tCanto = new CanvasTexture(cCanto);
  tCanto.colorSpace = SRGBColorSpace; tCanto.wrapS = tCanto.wrapT = RepeatWrapping;
  const mCanto = new MeshStandardMaterial({ map: tCanto, roughness: 0.95, side: DoubleSide });

  // --- bloques de hojas ---
  function bloque() {
    const cara = new PlaneGeometry(W, H, NX, 1), lado = new BufferGeometry(), idx = [], uv = [], cols = 2 * (NX + 1) + 2;
    for (let i = 0; i < cols; i++) uv.push(i, 0, i, 1);
    for (let i = 0; i < cols - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    lado.setAttribute("position", new Float32BufferAttribute(new Float32Array(cols * 6), 3));
    lado.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    lado.setIndex(idx);
    return { cara, lado };
  }
  function formar(b, signo, abre, grueso) {
    const p = b.cara.attributes.position, q = b.lado.attributes.position;
    for (let i = 0; i <= NX; i++) {
      const u = i / NX, z = grueso * perfil(u, abre), x = u * W;
      for (let j = 0; j < 2; j++) p.setXYZ(j * (NX + 1) + (signo > 0 ? i : NX - i), signo * x, (j ? -1 : 1) * (H / 2), z);
      q.setXYZ(i * 2, signo * x, -H / 2, 0); q.setXYZ(i * 2 + 1, signo * x, -H / 2, z);
      const r = 2 * NX + 1 - i;
      q.setXYZ((r + 1) * 2 - 2, signo * x, H / 2, 0); q.setXYZ((r + 1) * 2 - 1, signo * x, H / 2, z);
    }
    for (let i = (2 * NX + 2) * 2; i < q.count; i++) q.setXYZ(i, 0, H / 2, 0);
    p.needsUpdate = q.needsUpdate = true;
    b.cara.computeVertexNormals(); b.lado.computeVertexNormals();
    b.cara.computeBoundingSphere(); b.lado.computeBoundingSphere();
  }
  const izq = lona(A, B), der = lona(A, B), tIzq = lona(A, B, false), tDer = lona(A, B, false, true), bI = bloque(), bD = bloque();
  const pI = papelVivo(izq.t, tIzq.t), pD = papelVivo(der.t, tDer.t), uI = pI.userData.u, uD = pD.userData.u;
  const mI = new Mesh(bI.cara, pI), mD = new Mesh(bD.cara, pD);
  const grupoD = new Group(), grupoI = new Group();
  grupoD.position.z = T;
  grupoD.add(mD, new Mesh(bD.lado, mCanto));
  grupoI.add(mI, new Mesh(bI.lado, mCanto));

  // --- tapas de seda con cantoneras de latón ---
  const gTapa = new RoundedBoxGeometry(W + VX, H + 2 * VY, T, 3, 0.016);
  const cant = new Shape(); cant.moveTo(0, 0); cant.lineTo(-0.27, 0); cant.quadraticCurveTo(-0.2, -0.035, -0.185, -0.09); cant.quadraticCurveTo(-0.1, -0.09, -0.09, -0.185); cant.quadraticCurveTo(-0.035, -0.2, 0, -0.27); cant.closePath();
  const gCant = new ExtrudeGeometry(cant, { depth: T + 0.004, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 6 });
  gCant.translate(0, 0, -(T + 0.004) / 2);
  const tapaCon = () => {
    const g = new Group(), t = new Mesh(gTapa, mTapa);
    t.position.x = (W + VX) / 2;
    g.add(t);
    for (const s of [1, -1]) { const c = new Mesh(gCant, mOro); c.position.set(W + VX + 0.004, s * (H / 2 + VY + 0.004), 0); if (s < 0) c.rotation.x = Math.PI; g.add(c); }
    return g;
  };
  const trasera = tapaCon(), delantera = tapaCon();
  trasera.position.z = T / 2;
  const etq = lona(256, 832), mEtq = new Mesh(new PlaneGeometry(0.36, 1.17), new MeshStandardMaterial({ map: etq.t, roughness: 0.85 }));
  mEtq.position.set(W - 0.42, 0.24, T / 2 + 0.004);
  delantera.add(mEtq);
  const lomo = new Mesh(new RoundedBoxGeometry(0.05, H + 2 * VY, 1, 2, 0.02), mTapa);
  grupoI.rotation.y = Math.PI;
  grupoI.position.z = -T / 2;
  delantera.add(grupoI);
  libro.add(trasera, grupoD, delantera, lomo);

  // --- uñeros: seis pestañas de seda; las letras ya pasadas quedan a la izquierda ---
  const atlas = lona(1024, 512), gPest = new RoundedBoxGeometry(0.2, ALTO_U - 0.029, 0.012, 2, 0.006), mPest = new MeshStandardMaterial({ color: "#8f1424", roughness: 0.55 }), mPestOn = new MeshStandardMaterial({ color: "#ffc24a", metalness: 0.85, roughness: 0.32 });
  const mLetra = new MeshStandardMaterial({ map: atlas.t, transparent: true, roughness: 0.5, metalness: 0.3 });
  {
    const x = atlas.x; x.textAlign = "center"; x.font = `800 88px ${SANS}`;
    UNEROS.map((u) => `${u[0]}–${u.at(-1)}`).forEach((l, i) => { x.fillStyle = "#ffdc92"; x.fillText(l, (i % 5) * 204 + 102, (i < 5 ? 0 : 128) + 96); x.fillStyle = "#3a0a12"; x.fillText(l, (i % 5) * 204 + 102, (i < 5 ? 256 : 384) + 96); });
    atlas.t.needsUpdate = true;
  }
  const gLetra = (i, on) => { const g = new PlaneGeometry(0.15, 0.094), uv = g.attributes.uv, u0 = ((i % 5) * 204) / 1024, v0 = 1 - ((i < 5 ? 0 : 128) + (on ? 256 : 0) + 128) / 512; for (let k = 0; k < 4; k++) uv.setXY(k, u0 + uv.getX(k) * (204 / 1024), v0 + uv.getY(k) * 0.25); return g; };
  const pest = mini ? [] : UNEROS.map((_, i) => {
    const g = new Group(), c = new Mesh(gPest, mPest), geos = [gLetra(i, false), gLetra(i, true)], f = new Mesh(geos[0], mLetra), d = new Mesh(geos[0], mLetra);
    f.position.set(0.018, 0, 0.0075); d.position.set(0.018, 0, -0.0075); d.rotation.y = Math.PI;
    g.add(c, f, d);
    const eje = new Group(); g.position.x = W + 0.085; eje.add(g); eje.position.y = H / 2 - PRIMERO - i * ALTO_U; libro.add(eje);
    g.userData.materiales = [mPest, mPestOn];
    return { eje, g, c, f, d, geos, sale: W + 0.085, s: { x: 1, v: 0 } };
  });
  const colocarPest = (gi, gd, o) => pest.forEach((p, i) => {
    // al cambiar de lado se esconde entre las hojas y asoma por el otro: nunca queda en el aire
    const m = limite(p.s.x, 0, 1), k = m < 0.5 ? 0 : 1, giro = o * Math.PI, th = k * giro; // k = 0 a la derecha · 1 a la izquierda, cosida a las hojas de la tapa
    p.g.position.x = p.sale - 0.3 * Math.sin(m * Math.PI);
    const altoD = T + gd * (0.86 - (i / UNEROS.length) * 0.5), altoI = T / 2 + gi * (0.3 + (i / UNEROS.length) * 0.5);
    p.eje.rotation.y = -th;
    p.eje.position.x = k * altoI * Math.sin(giro);
    p.eje.position.z = mezcla(altoD, delantera.position.z - altoI * Math.cos(giro), k) + (o === 1 ? Math.sin(th) * 0.02 : 0);
  });

  // --- cinta de seda del nivel, por el medianil ---
  const mCinta = new MeshStandardMaterial({ color: "#b3182d", roughness: 0.42, metalness: 0.15, side: DoubleSide });
  const gCinta = new PlaneGeometry(0.075, 1, 1, 44), cinta = new Mesh(gCinta, mCinta);
  const colocarCinta = (gi, gd) => {
    const p = gCinta.attributes.position, z0 = T + Math.max(gi, gd) * 0.4 + 0.012, L = H + 0.52;
    for (let i = 0; i <= 44; i++) {
      const s = i / 44, y = H / 2 - s * L, fuera = tramo(-y, H / 2 - 0.02, H / 2 + 0.2), z = mezcla(z0, 0.012, suave(fuera)), cx = 0.02 + 0.05 * Math.sin(s * 5) * s + 0.1 * fuera * fuera;
      p.setXYZ(i * 2, cx - 0.0375, y, z); p.setXYZ(i * 2 + 1, cx + 0.0375, y - (i === 44 ? 0.05 : 0), z + 0.004);
    }
    p.needsUpdate = true; gCinta.computeVertexNormals(); gCinta.computeBoundingSphere();
  };
  libro.add(cinta);

  // --- hojas que pasan: solo la primera y la última llevan texto propio ---
  const papel = (l, lado) => { const m = new MeshPhysicalMaterial({ map: l.t, roughness: 0.9, envMapIntensity: 0.85, specularIntensity: 0.3, side: lado }); m.shadowSide = DoubleSide; return m; };
  const espejo = (l) => { l.t.wrapS = RepeatWrapping; l.t.repeat.x = -1; l.t.offset.x = 1; return l; };
  const hf = lona(A, B), hd = espejo(lona(A, B)), re = lona(A >> 1, B >> 1);
  re.x.drawImage(fondo, 0, 0, A >> 1, B >> 1); hojaRelleno(re.x, A >> 1, B >> 1); re.t.needsUpdate = true;
  const mf = papel(hf, 0), md = papel(hd, BackSide), mrf = papel(re, 0), mrd = papel(re, BackSide);
  const hojas = Array.from({ length: mini ? 3 : HOJAS }, () => {
    const g = new PlaneGeometry(W, H, NX, NY), m = new Group(), a = new Mesh(g, mrf), b = new Mesh(g, mrd);
    a.castShadow = a.receiveShadow = b.receiveShadow = true;
    a.userData.materiales = [mf, md];
    m.add(a, b); m.visible = false; m.position.z = T;
    libro.add(m);
    return { a, b, g, m };
  });

  // --- pincel de bambú y tintero de piedra ---
  const pincel = new Group(), punta = new Group();
  const torno = (pts, seg, mat) => { const m = new Mesh(new LatheGeometry(pts.map((v) => new Vector2(...v)), seg), mat); m.castShadow = true; return m; };
  const mPelo = new MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.5 }), mBambu = new MeshPhysicalMaterial({ color: "#a8702c", roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 }), mCuerno = new MeshPhysicalMaterial({ color: "#1d0f0b", roughness: 0.24, clearcoat: 0.8 });
  const pelo = torno([[0, 0], [0.006, 0.02], [0.018, 0.07], [0.032, 0.13], [0.037, 0.18], [0.03, 0.23]], 20, mPelo);
  { const p = pelo.geometry.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = suave(tramo(p.getY(i), 0.1, 0.2)); c.push(mezcla(0.008, 0.72, k), mezcla(0.005, 0.58, k), mezcla(0.005, 0.38, k)); } pelo.geometry.setAttribute("color", new Float32BufferAttribute(c, 3)); }
  const L = 1.35, nudos = [[0.034, 0.3]];
  for (const y of [0.62, 0.98, 1.3]) nudos.push([0.031, y - 0.02], [0.036, y - 0.006], [0.036, y + 0.006], [0.031, y + 0.02]);
  nudos.push([0.03, 0.3 + L]);
  punta.add(pelo, torno([[0.031, 0.21], [0.042, 0.225], [0.04, 0.29], [0.035, 0.31]], 24, mCuerno), torno(nudos, 20, mBambu), torno([[0.031, 0.3 + L], [0.037, 0.31 + L], [0.03, 0.37 + L], [0.012, 0.4 + L], [0, 0.4 + L]], 20, mCuerno));
  const lazo = new Mesh(new TubeGeometry(new CatmullRomCurve3([[0, 0, 0], [0.05, 0.1, 0.01], [0.03, 0.2, 0.02], [-0.02, 0.19, 0.01], [-0.03, 0.09, 0], [0, 0, 0]].map((v) => new Vector3(...v))), 30, 0.008, 6), new MeshStandardMaterial({ color: "#c8102e", roughness: 0.6 }));
  lazo.position.y = 0.4 + L; lazo.castShadow = true;
  punta.add(lazo); pincel.add(punta);
  const TINTERO = [1.12, -1.47], ECHADO = [-0.985, -0.075, 0.03];
  let piedra = null;
  // Con mesa a los lados, el tintero va a la izquierda y el pincel, tendido junto al libro; si no, arriba
  const ponerTintero = (lado, sinPiedra) => {
    TINTERO.splice(0, 2, ...(lado ? [-2.12, -0.86] : sinPiedra ? [1.06, -1.32] : [1.0, -1.5]));
    ECHADO.splice(0, 3, ...(lado ? [0.02, -0.075, 0.985] : [-0.985, -0.075, 0.03]));
    if (piedra) { piedra.visible = !sinPiedra; piedra.position.set(TINTERO[0], 0, TINTERO[1]); piedra.rotation.y = lado ? Math.PI / 2 + 0.05 : -0.06; }
    if (reposa) { punta0().forEach((v, i) => { pp[i].x = v; pp[i].v = 0; }); ECHADO.forEach((v, i) => { pd[i].x = v; pd[i].v = 0; }); }
  };
  const punta0 = () => (ECHADO[2] > 0.5 ? [TINTERO[0], 0.13, TINTERO[1] + 0.16] : [TINTERO[0] - 0.16, piedra?.visible === false ? 0.05 : 0.13, TINTERO[1]]);
  if (!mini) {
    mesa.add(pincel);
    const mPiedra = new MeshPhysicalMaterial({ color: "#241f26", roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5 }), red = (s, w, h, r) => { s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s; };
    const borde = red(new Shape(), 0.34, 0.2, 0.07); borde.holes.push(red(new Path(), 0.285, 0.145, 0.06));
    const gB = new ExtrudeGeometry(borde, { depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 6 });
    gB.rotateX(-Math.PI / 2); gB.translate(0, 0.055, 0);
    const base = new Mesh(new RoundedBoxGeometry(0.7, 0.06, 0.42, 3, 0.025), mPiedra), aro = new Mesh(gB, mPiedra), charco = new Mesh(new PlaneGeometry(0.58, 0.3), new MeshPhysicalMaterial({ color: "#050304", roughness: 0.12, clearcoat: 0.6, envMapIntensity: 0.12 }));
    base.position.y = 0.03; charco.rotation.x = -Math.PI / 2; charco.position.y = 0.074;
    piedra = new Group(); piedra.add(base, aro, charco);
    piedra.position.set(TINTERO[0], 0, TINTERO[1]); piedra.rotation.y = -0.06;
    piedra.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    mesa.add(piedra);
  }
  for (const g of [trasera, delantera, lomo, ...pest.map((p) => p.c)]) g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  grupoD.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  cinta.receiveShadow = true; mI.castShadow = mD.castShadow = false;

  // --- estado ---
  let actual = null, tomo = null, abierto = false, paso = null, espera = null, ix = 0, iy = 0, cogido = 0;
  let cEs = [], cEj = [], av = 1, avz = 1, quietud = 0, voz = null, sec = 0, secEj = 0, nVoz = ini.voz?.n || 0, reposa = true, grupo = 0, yEj = 0;
  const abre = { x: 0, v: 0 }, sitio = { x: 0, v: 0 }, ox = { x: 0, v: 0 }, oy = { x: 0, v: 0 };
  const pp = punta0().map((x) => ({ x, v: 0 })), pd = ECHADO.map((x) => ({ x, v: 0 }));
  const grosores = () => [G * (0.3 + 1.15 * sitio.x), G * (1.45 - 1.15 * sitio.x)];
  const UP = new Vector3(0, 1, 0), dir = new Vector3(), quat = new Quaternion();

  let zAntes = null; // perfil de la hoja que cayó justo antes: la siguiente se posa encima, sin atravesarla
  function curvar(h, t, cayendo) {
    // la hoja se levanta por el borde, se arquea y cae; al llegar se amolda al bloque de ese lado
    const [gi, gd] = grosores(), g = mezcla(gd, gi, t), p = h.g.attributes.position, fi = suave(t) * Math.PI, arco = Math.sin(fi), ds = W / NX, px = [0], pz = [0];
    let x = 0, z = 0;
    for (let i = 1; i <= NX; i++) {
      const s = i / NX, a = fi + arco * (0.95 * (0.5 - s) + 0.35 * Math.sin(s * Math.PI)) * (t < 0.5 ? -1 : 1) * (0.35 + 0.65 * Math.abs(Math.cos(fi)));
      x += Math.cos(a) * ds; z += Math.sin(a) * ds; px.push(x); pz.push(z);
    }
    for (let i = 0; i <= NX; i++) {
      const u = i / NX, rep = g * perfil(u, 1) + 0.004, zf = Math.max(rep, g * 0.38 + pz[i] * 0.98 + (rep - g * 0.38) * (1 - arco), cayendo && zAntes ? zAntes[i] + 0.004 : 0);
      pz[i] = zf;
      for (let j = 0; j <= NY; j++) p.setXYZ(j * (NX + 1) + i, px[i], H / 2 - (j / NY) * H, zf);
    }
    zAntes = pz;
    p.needsUpdate = true;
    h.g.computeVertexNormals(); h.g.computeBoundingSphere();
  }
  const limpio = (l) => { l.x.setTransform(1, 0, 0, 1, 0, 0); l.x.textAlign = "left"; l.x.drawImage(fondo, 0, 0); };
  function ponerEs(p) {
    limpio(der);
    const d = disponerEs(der.x, A, B, p);
    yEj = p?.ejemplo && d.regla ? d.regla / B : 0;
    baseEs(der.x, A, B, p, d); mascara(tDer.x, A, B, d);
    if (!quieto && !mini) { cEs = camino(tDer.x, A, B, d, "palabra", 150); cEj = camino(tDer.x, A, B, d, "ejemplo", 260); }
    der.t.needsUpdate = tDer.t.needsUpdate = true;
  }
  function ponerZh(p) {
    limpio(izq);
    const d = disponerZh(izq.x, A, B, p);
    baseZh(izq.x, A, B, p, d); mascara(tIzq.x, A, B, d);
    izq.t.needsUpdate = tIzq.t.needsUpdate = true;
  }
  // Página entera ya seca, para las hojas en el aire
  function seca(l, p, es, conTinta) {
    limpio(l);
    const d = es ? disponerEs(l.x, A, B, p) : disponerZh(l.x, A, B, p);
    (es ? baseEs : baseZh)(l.x, A, B, p, d);
    if (conTinta) d.items.filter((i) => i.q === "palabra" || i.q === "zh").forEach((i) => escribir(l.x, i));
    l.t.needsUpdate = true;
  }
  function rotular(v) {
    const { x, c, t } = etq, a = c.width, b = c.height;
    x.drawImage(fondo, 0, 0, a, b);
    x.strokeStyle = TINTA; x.lineWidth = 7; x.strokeRect(15, 15, a - 30, b - 30); x.lineWidth = 2; x.strokeRect(27, 27, a - 54, b - 54);
    x.fillStyle = TINTA; x.textAlign = "center";
    const zh = [...(v.zh || "词典")].slice(0, 6), q = Math.min(150, (b - 130) / zh.length);
    x.font = `700 ${q * 0.86}px ${KAI}`;
    zh.forEach((k, i) => x.fillText(k, a / 2, b / 2 - (q * zh.length) / 2 + q * (i + 0.8)));
    t.needsUpdate = true;
    tejer(v.color || "#16305e");
  }
  function colocar() {
    const o = suave(limite(abre.x, 0, 1)), [gi0, gd0] = grosores(), gi = gi0 * (0.3 + 0.7 * o), gd = gd0;
    formar(bD, 1, o, gd);
    formar(bI, -1, o, gi);
    delantera.position.z = (1 - o) * (T + gd + gi) + T / 2 + Math.sin(o * Math.PI) * 0.06;
    delantera.rotation.y = -o * Math.PI;
    lomo.scale.z = mezcla(T * 2 + gd + gi, T * 1.1, o);
    lomo.position.set(-0.012 * (1 - o), 0, lomo.scale.z / 2);
    libro.position.x = -(W / 2) * (1 - o);
    cinta.visible = o > 0.55;
    colocarCinta(gi, gd);
    colocarPest(gi, gd, o);
  }
  function terminar() {
    if (!paso) return;
    if (paso.dir > 0) ponerZh(paso.a); else ponerEs(paso.a);
    hojas.forEach((h) => { h.m.visible = false; h.a.material = mrf; h.b.material = mrd; });
    paso = null;
  }
  function pasar(de, a, d, cuantas) {
    paso = { t: 0, a, dir: d, n: cuantas, total: 0.62 + (cuantas - 1) * 0.085 };
    const pri = hojas[0], ult = hojas[cuantas - 1];
    if (d > 0) { seca(hf, de, true, true); seca(hd, a, false, false); pri.a.material = mf; ult.b.material = md; ponerEs(a); }
    else { seca(hd, de, false, true); seca(hf, a, true, false); pri.b.material = md; ult.a.material = mf; ponerZh(a); }
  }
  const clave = (p) => (p ? `${p.es}|${p.zh}|${p.nivel}` : "");
  const grupoDe = (p) => { const l = (p?.letra || "A").toUpperCase(); return Math.max(0, UNEROS.findIndex((u) => u.includes(l))); };
  function marcar(p, ya) {
    grupo = grupoDe(p);
    pest.forEach((q, i) => {
      const on = i === grupo && !!p;
      q.c.material = on ? mPestOn : mPest; q.f.geometry = q.d.geometry = q.geos[on ? 1 : 0];
      q.sale = W + (on ? 0.12 : 0.085);
      if (ya) q.s.x = i < grupo ? 1 : 0;
    });
    if (p) mCinta.color.set((NIVEL[p.nivel] || NIVEL.A1)[1]);
    if (ya) sitio.x = p?.sitio || 0;
  }
  const aEscribir = () => { if (quieto) { av = avz = 1; } else { av = avz = 0; quietud = 0; } voz = null; sec = secEj = 0; };
  function poner(p) { terminar(); actual = p; ponerEs(p); ponerZh(p); marcar(p, true); aEscribir(); }
  function mostrar(v, primera) {
    const nueva = v.palabra || null, kt = JSON.stringify(v.tomo || {}), otroTomo = tomo !== null && kt !== tomo;
    if (primera) { tomo = kt; rotular(v.tomo || {}); poner(nueva); abierto = !!nueva; if (quieto) abre.x = abierto ? 1 : 0; }
    else if (otroTomo) {
      tomo = kt;
      if (quieto || abre.x < 0.05) { rotular(v.tomo); poner(nueva); abierto = !!nueva; if (quieto) abre.x = abierto ? 1 : 0; }
      else { espera = { tomo: v.tomo, palabra: nueva }; abierto = false; } // se cierra, cambia de seda y se abre
    } else if (espera) espera.palabra = nueva;
    else if (clave(nueva) !== clave(actual)) {
      const antes = actual;
      if (!nueva) { abierto = false; }
      else if (quieto || abre.x < 0.6 || !antes) { poner(nueva); abierto = true; if (quieto) abre.x = 1; }
      else {
        terminar();
        actual = nueva;
        const d = (nueva.sitio || 0) >= (antes.sitio || 0) ? 1 : -1, salto = Math.abs((nueva.sitio || 0) - (antes.sitio || 0));
        pasar(antes, nueva, d, limite(nueva.letra !== antes.letra ? 2 + Math.round(salto * 9) : 1, 1, hojas.length));
        marcar(nueva); aEscribir(); abierto = true;
      }
    } else abierto = !!nueva;
    if (v.voz && v.voz.n !== nVoz) { nVoz = v.voz.n; if (!quieto) voz = { que: v.voz.que, t: 0, oida: false, f: 0 }; }
  }
  // Cuánto se ha dicho ya (0–1), descontando el silencio de los bordes del MP3
  function dicho(dt) {
    const p = leerPulso();
    voz.t += dt;
    if (!p.sonando) return voz.oida || voz.t > 3 ? 1 : 0;
    if (!voz.oida) { voz.oida = true; voz.t = 0; }
    if (p.avance === null) return Math.min(0.96, voz.t / (0.3 + (voz.que === "ejemplo" ? actual?.ejemplo : actual?.es)?.length * 0.075 || 1));
    const e = envolvente(p.url).listo;
    if (!e) return p.avance;
    if (e.a === undefined) { const q = e.valores; let a = 0, b = q.length - 1; while (a < b && q[a] < 0.1) a++; while (b > a && q[b] < 0.1) b--; e.a = a / q.length; e.b = (b + 1) / q.length; }
    return limite((p.avance - e.a) / (e.b - e.a || 1), 0, 1);
  }

  // Encuadre: el libro abierto tan grande como quepa. Se acerca la cámara hasta que una esquina toca el borde
  let lejos = 6, foco = mini ? 0.02 : 0;
  const INCL = mini ? 0.95 : 1.2, prueba = new Vector3(), ESQUINAS = [[-1.76, -1.13], [1.8, -1.13], [-1.76, 1.15], [1.8, 1.15]];
  const mirar = (e, r) => { camara.position.set(0, Math.sin(e) * r, Math.cos(e) * r + foco); camara.lookAt(0, 0.05, foco); camara.updateMatrixWorld(); };
  function encuadrar(a) {
    // parte de arriba del lienzo que tapa el buscador
    const tapa = Math.min(0.5, (2 * (parseFloat(getComputedStyle(vista.canvas).getPropertyValue("--vz34-arriba")) || 0)) / (vista.canvas.clientHeight || 600)), techo = 0.975 - tapa, centro = (techo - 0.97) / 2;
    if (mini) { const t = Math.tan((13 * Math.PI) / 180); lejos = Math.max(1.72 / (t * a), 1.12 / t) + 0.55; return; }
    const lado = a / (1 - tapa / 2) > 1.72; // sobra mesa a los lados
    ponerTintero(lado, !lado && tapa > 0);
    camara.aspect = a; camara.updateProjectionMatrix();
    foco = 0;
    const medir = (r) => {
      let x = 0, y0 = 9, y1 = -9;
      mirar(INCL, r);
      for (const [px, pz] of ESQUINAS) for (const py of [0, 0.18]) { prueba.set(px, py, pz).project(camara); x = Math.max(x, Math.abs(prueba.x)); y0 = Math.min(y0, prueba.y); y1 = Math.max(y1, prueba.y); }
      if (lado) { prueba.set(-2.36, 0.1, 0.9).project(camara); x = Math.max(x, Math.abs(prueba.x)); }
      return [x, y0, y1];
    };
    for (let n = 0; n < 6; n++) {
      let p = 3, q = 24;
      for (let i = 0; i < 18; i++) { const m = (p + q) / 2, [x, y0, y1] = medir(m); if (x > 0.975 || y1 - y0 > techo + 0.97) p = m; else q = m; }
      lejos = q;
      const [, y0, y1] = medir(q);
      foco -= ((y0 + y1) / 2 - centro) * q * Math.tan((13 * Math.PI) / 180) * 1.05; // al centro
    }
  }
  // Qué hay bajo el dedo (0–1 dentro del lienzo): un uñero, el ejemplo o la palabra
  const rayo = new Raycaster(), raton = new Vector2(), inv = new Matrix4();
  function zona(fx, fy) {
    if (abre.x < 0.9) return null;
    libro.updateWorldMatrix(true, false); camara.updateMatrixWorld();
    rayo.setFromCamera(raton.set(fx * 2 - 1, 1 - fy * 2), camara);
    const { origin: o, direction: d } = rayo.ray.applyMatrix4(inv.copy(libro.matrixWorld).invert()), t = (T + G * 0.8 - o.z) / d.z, x = o.x + d.x * t, y = o.y + d.y * t;
    const n = (H / 2 - PRIMERO - y) / ALTO_U, i = n > -0.75 && n < 0 ? 0 : Math.round(n); // el primero, el más lejano, coge también el borde de la tapa
    if (i >= 0 && i < UNEROS.length && Math.abs(x) > W - 0.03 && Math.abs(x) < W + 0.36 && x > 0 === pest[i]?.s.x < 0.5) return { unero: i };
    if (x > 0 && x < W && yEj && y < H / 2 - yEj * H) return { ejemplo: true };
    return Math.abs(x) < W ? { palabra: true } : null;
  }
  return {
    escena, camara,
    redim(w, h) { encuadrar(w / h); vista.repintar(); },
    actualizar(v, primera) { if (v.mapa) v.mapa.current = zona; mostrar(v, primera); colocar(); vista.repintar(); },
    puntero(x, y) { ix = limite(x, -1, 1) * 0.1; iy = limite(y, -1, 1) * -0.05; },
    arrastre(fase, dx) {
      if (fase === "inicio") { cogido = 0; ix = iy = 0; }
      else if (fase === "mueve") cogido += dx;
      else if (Math.abs(cogido) > 36) vista.alPasar?.(cogido < 0 ? 1 : -1);
    },
    paso(dt) {
      let vivo = false, forma = false;
      if (!quieto) { vivo = muelle(ox, ix, dt, 50, 11) || vivo; vivo = muelle(oy, iy, dt, 50, 11) || vivo; }
      const meta = abierto ? 1 : 0;
      if (abre.x !== meta) {
        abre.x = meta > abre.x ? Math.min(1, abre.x + dt / 0.8) : Math.max(0, abre.x - dt / 0.5);
        forma = vivo = true;
      } else if (espera && !abierto) { rotular(espera.tomo); poner(espera.palabra); abierto = !!espera.palabra; espera = null; forma = vivo = true; }
      if (actual && abierto) {
        if (muelle(sitio, actual.sitio || 0, dt, 60, 14)) forma = vivo = true;
        pest.forEach((p, i) => { if (muelle(p.s, i < grupo ? 1 : 0, dt, 70 + i * 3, 15)) forma = vivo = true; });
      }
      if (forma) colocar();
      if (paso) {
        paso.t += dt;
        for (let i = 0; i < paso.n; i++) {
          const q = tramo(paso.t, i * 0.085, i * 0.085 + 0.62), h = hojas[i];
          h.m.visible = true;
          h.m.position.z = T + (q < 0.5 ? paso.n - i : i) * 0.004;
          curvar(h, paso.dir > 0 ? q : 1 - q, i > 0 && q > 0.5);
        }
        if (paso.t >= paso.total) terminar();
        vivo = true;
      }
      // --- tinta ---
      const lista = abre.x > 0.9 && abierto && (!paso || paso.t > paso.total * 0.8), escribe = lista && av < 1;
      const f = voz ? dicho(dt) : 0;
      if (escribe) {
        quietud += dt;
        if (voz?.que === "palabra") av = Math.max(av, voz.oida || f === 1 ? Math.max(f, av + dt * 0.25) : 0);
        else if (quietud > 0.3) av += dt / limite(0.3 + (actual?.es.length || 5) * 0.05, 0.5, 1.3);
        if (av >= 1) { av = 1; if (voz?.que === "palabra") voz = null; }
        vivo = true;
      } else if (voz && lista) {
        voz.f = Math.max(voz.f, f);
        if (voz.que === "ejemplo") { uD.uEj.value = voz.f; secEj = 1; } else { uD.uVoz.value = voz.f; sec = 1; }
        if (f >= 1) voz = null;
        vivo = true;
      } else if (voz) vivo = true;
      if (lista && !paso && avz < 1) { avz = Math.min(1, avz + dt / 0.75); vivo = true; }
      // el cinabrio se seca y vuelve a tinta
      if (sec > 0 && voz?.que !== "palabra") { sec = Math.max(0, sec - dt / 1.1); vivo = true; }
      if (secEj > 0 && voz?.que !== "ejemplo") { secEj = Math.max(0, secEj - dt / 1.1); vivo = true; }
      // mientras una hoja está en el aire, el lado al que aún no ha llegado sigue enseñando la palabra anterior
      uD.uAv.value = paso?.dir < 0 ? 1 : av; uI.uAv.value = paso?.dir > 0 ? 1 : avz; uD.uVozA.value = suave(sec); uD.uEjA.value = suave(secEj);
      // --- pincel ---
      if (!mini && !quieto) {
        const c = voz && av >= 1 ? (voz.que === "ejemplo" ? cEj : cEs) : cEs, trabaja = c.length && lista && (escribe || (voz && voz.oida)), acude = c.length && abierto && abre.x > 0.5 && (av < 1 || voz);
        let m = punta0(), d = ECHADO, k = 70, a = 15;
        if (trabaja || acude) {
          const s = trabaja ? (escribe ? av : voz.f) : 0, q = c[Math.min(c.length - 1, Math.round(s * (c.length - 1)))], [, gd] = grosores();
          m = [libro.position.x + q[0] * W, T + gd * perfil(q[0], 1) + (trabaja ? 0.004 + q[2] : 0.3), -(H / 2 - q[1] * H)];
          d = [0.52, 0.76, -0.4]; if (trabaja) { k = 900; a = 52; }
          reposa = false;
        } else if (!reposa) {
          // se levanta antes de volver al tintero
          const lejosDe = Math.hypot(pp[0].x - m[0], pp[2].x - m[2]);
          if (lejosDe > 0.12) { m[1] = 0.5; d = [0.6, 0.6, -0.45]; } else reposa = true;
        }
        for (let i = 0; i < 3; i++) { vivo = muelle(pp[i], m[i], dt, k, a) || vivo; vivo = muelle(pd[i], d[i], dt, 60, 14) || vivo; }
        dir.set(pd[0].x, pd[1].x, pd[2].x).normalize();
        pincel.position.set(pp[0].x, pp[1].x, pp[2].x);
        pincel.quaternion.copy(quat.setFromUnitVectors(UP, dir));
      } else if (!mini) { pincel.position.set(...punta0()); pincel.quaternion.copy(quat.setFromUnitVectors(UP, dir.set(...ECHADO).normalize())); }
      mesa.rotation.y = ox.x + (mini ? -0.1 : 0);
      mirar(INCL + oy.x, lejos);
      return vivo;
    },
    fuera() { hojas.forEach((h) => (h.m.visible = true)); },
  };
}
