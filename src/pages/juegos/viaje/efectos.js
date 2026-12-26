// v36 · Viaje del Rey Mono · efectos de las casillas y del dado. Cada función recibe la montaña (`m`, montana.js) y devuelve una promesa.
// Con «menos movimiento» no se lanza ninguno: la regla se cuenta igual con el aviso.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, NormalBlending, PlaneGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector3,
} from "three";
import { P, TAU, sitio } from "./montanaForma.js";

const suave = (t) => t * t * (3 - 2 * t), lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), azar = (a, b) => a + Math.random() * (b - a);
const sube = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2); // llega pasándose un poco

function lienzo(w, h, dibujar) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; dibujar(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
/** Texturas compartidas: se pintan la primera vez y se tiran con la montaña. */
export const tex = (m, n) => (m.tEfectos ||= {})[n] ||= DIBUJOS[n]();
const DIBUJOS = {
  /** Rayos de sol que giran detrás de lo importante. */
  rayos: () => lienzo(512, 512, (x, w) => {
    x.translate(w / 2, w / 2);
    for (let i = 0; i < 18; i++) { x.rotate(TAU / 18); const a = i % 2 ? 0.075 : 0.13, l = w * (i % 2 ? 0.4 : 0.49), g = x.createLinearGradient(0, 0, l, 0); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.35, "rgba(255,255,255,.4)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(l, -l * a); x.lineTo(l, l * a); x.fill(); }
  }),
  anillo: () => lienzo(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2); for (const [q, a] of [[0, 0], [0.55, 0.18], [0.82, 1], [0.9, 0.9], [1, 0]]) g.addColorStop(q, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, w, w); }),
  /** Melocotón de la inmortalidad (寿桃) pintado como las fichas: punta, surco, pelusa y dos hojas. */
  melocoton: () => lienzo(640, 640, (x) => {
    const hoja = (gx, gy, rot, e, s) => {
      x.save(); x.translate(gx, gy); x.rotate(rot); x.scale(e * s, e); const g = x.createLinearGradient(0, -50, 0, 50); g.addColorStop(0, "#9ad65a"); g.addColorStop(0.5, "#46a03f"); g.addColorStop(1, "#1d6b38"); x.fillStyle = g; x.strokeStyle = "#17502c"; x.lineWidth = 6; x.lineJoin = "round";
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(50, -78, 160, -84, 236, -8); x.bezierCurveTo(170, 48, 60, 62, 0, 0); x.fill(); x.stroke(); x.lineWidth = 4; x.strokeStyle = "rgba(215,245,160,.85)"; x.beginPath(); x.moveTo(12, -2); x.quadraticCurveTo(110, -28, 214, -9); x.stroke();
      x.lineWidth = 2.5; for (const k of [60, 100, 140]) { x.beginPath(); x.moveTo(k, -16); x.lineTo(k + 26, -44); x.moveTo(k, -14); x.lineTo(k + 30, 12); x.stroke(); } x.restore();
    };
    hoja(330, 520, 0.12, 1.02, 1); hoja(310, 520, -0.12, 1.02, -1);
    const cuerpo = () => { x.beginPath(); x.moveTo(338, 52); x.bezierCurveTo(372, 128, 566, 168, 562, 348); x.bezierCurveTo(560, 492, 430, 566, 320, 556); x.bezierCurveTo(206, 566, 80, 492, 78, 348); x.bezierCurveTo(74, 168, 292, 140, 338, 52); x.closePath(); };
    x.save(); cuerpo(); x.clip();
    let g = x.createLinearGradient(0, 60, 0, 560); for (const [q, c] of [[0, "#e42d63"], [0.3, "#f45d84"], [0.62, "#ff9f97"], [0.85, "#ffd29c"], [1, "#ffe9b4"]]) g.addColorStop(q, c); x.fillStyle = g; x.fillRect(0, 0, 640, 640);
    g = x.createRadialGradient(210, 250, 20, 210, 250, 230); g.addColorStop(0, "rgba(255,240,226,.85)"); g.addColorStop(1, "rgba(255,220,210,0)"); x.fillStyle = g; x.fillRect(0, 0, 640, 640);
    g = x.createRadialGradient(260, 260, 200, 300, 310, 330); g.addColorStop(0, "rgba(190,20,70,0)"); g.addColorStop(1, "rgba(176,18,66,.62)"); x.fillStyle = g; x.fillRect(0, 0, 640, 640);
    x.lineCap = "round"; for (const [an, c] of [[46, "rgba(200,30,80,.16)"], [22, "rgba(190,24,72,.3)"], [7, "rgba(150,14,54,.75)"]]) { x.strokeStyle = c; x.lineWidth = an; x.beginPath(); x.moveTo(338, 60); x.bezierCurveTo(352, 190, 470, 330, 352, 556); x.stroke(); }
    x.strokeStyle = "rgba(255,232,226,.55)"; x.lineWidth = 7; x.beginPath(); x.moveTo(350, 150); x.bezierCurveTo(392, 260, 440, 360, 384, 500); x.stroke();
    x.fillStyle = "rgba(255,255,255,.8)"; x.beginPath(); x.ellipse(168, 262, 24, 52, 0.42, 0, 7); x.fill(); x.beginPath(); x.ellipse(148, 346, 10, 17, 0.1, 0, 7); x.fill(); x.restore();
    cuerpo(); x.strokeStyle = "#8e1240"; x.lineWidth = 7; x.lineJoin = "round"; x.stroke();
  }),
  petalo: () => lienzo(64, 64, (x) => { const g = x.createLinearGradient(0, 8, 0, 60); g.addColorStop(0, "#fff0f4"); g.addColorStop(1, "#f47c9f"); x.fillStyle = g; x.beginPath(); x.moveTo(32, 60); x.bezierCurveTo(2, 40, 8, 6, 28, 6); x.lineTo(32, 13); x.lineTo(36, 6); x.bezierCurveTo(56, 6, 62, 40, 32, 60); x.fill(); }),
  /** Farolillo de los deseos (孔明灯) encendido por dentro. */
  farol: () => lienzo(160, 200, (x, w) => {
    const b = x.createRadialGradient(w / 2, 104, 6, w / 2, 96, 78); b.addColorStop(0, "rgba(255,170,60,.75)"); b.addColorStop(1, "rgba(255,120,30,0)"); x.fillStyle = b; x.fillRect(0, 0, w, 200);
    const g = x.createRadialGradient(w / 2, 142, 4, w / 2, 112, 84); g.addColorStop(0, "#fffbd8"); g.addColorStop(0.35, "#ffd45e"); g.addColorStop(0.75, "#f4752a"); g.addColorStop(1, "#c93318"); x.fillStyle = g;
    x.beginPath(); x.moveTo(56, 156); x.bezierCurveTo(40, 120, 28, 90, 40, 62); x.bezierCurveTo(52, 40, 108, 40, 120, 62); x.bezierCurveTo(132, 90, 120, 120, 104, 156); x.closePath(); x.fill();
    x.strokeStyle = "rgba(150,40,10,.45)"; x.lineWidth = 2; for (const d of [-22, 0, 22]) { x.beginPath(); x.moveTo(80 + d, 48); x.quadraticCurveTo(80 + d * 1.35, 100, 80 + d * 0.8, 154); x.stroke(); }
    x.fillStyle = "#8a2410"; x.fillRect(55, 154, 50, 5);
  }),
  /** Farolillo de papel claro: cada jugador lo tiñe de su color. */
  papel: () => lienzo(128, 160, (x, w) => {
    x.fillStyle = "#6b5a4a"; x.fillRect(48, 22, 32, 9); x.fillRect(48, 128, 32, 9); x.fillRect(61, 6, 6, 18); x.fillStyle = "#e8d8c0"; for (const d of [-9, 0, 9]) x.fillRect(62 + d, 136, 4, 22);
    const g = x.createRadialGradient(w / 2, 84, 4, w / 2, 79, 56); g.addColorStop(0, "#ffffff"); g.addColorStop(0.5, "#fff6e4"); g.addColorStop(1, "#b7a48c"); x.fillStyle = g; x.beginPath(); x.ellipse(w / 2, 79, 51, 50, 0, 0, 7); x.fill();
    x.strokeStyle = "rgba(90,60,30,.35)"; x.lineWidth = 2.5; for (const r of [16, 35]) { x.beginPath(); x.ellipse(w / 2, 79, r, 50, 0, 0, 7); x.stroke(); }
  }),
  /** Cola de cometa: cabeza abajo, se afina hacia arriba. */
  cola: () => lienzo(128, 320, (x, w, h) => { for (const [an, al, c] of [[60, 300, "255,96,20"], [40, 270, "255,170,50"], [20, 220, "255,240,190"]]) { const g = x.createLinearGradient(0, h, 0, h - al); g.addColorStop(0, `rgba(${c},.0)`); g.addColorStop(0.12, `rgba(${c},.75)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.filter = "blur(5px)"; x.beginPath(); x.moveTo(w / 2, h - al); x.bezierCurveTo(w / 2 + an * 0.35, h - al * 0.5, w / 2 + an, h - 70, w / 2 + an * 0.8, h - 26); x.quadraticCurveTo(w / 2, h - 4, w / 2 - an * 0.8, h - 26); x.bezierCurveTo(w / 2 - an, h - 70, w / 2 - an * 0.35, h - al * 0.5, w / 2, h - al); x.fill(); } }),
  /** Nube sin borde, con luz arriba y sombra abajo. */
  vapor: () => lienzo(320, 220, (x) => { for (const [a, b, r, c] of [[160, 128, 92, "214,200,226"], [92, 132, 72, "226,212,232"], [228, 134, 72, "222,206,228"], [124, 92, 68, "255,250,244"], [196, 88, 64, "255,252,248"], [160, 72, 52, "255,255,255"]]) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${c},.95)`); g.addColorStop(0.55, `rgba(${c},.6)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, 0, 320, 220); } }),
  arco: () => lienzo(4, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [["#ff5a5a", 0], ["#ffa53c", 0.17], ["#ffe45c", 0.36], ["#6fe08a", 0.55], ["#5cc3ff", 0.75], ["#a98bff", 1]].forEach(([c, q]) => g.addColorStop(0.06 + q * 0.88, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
  cinta: () => lienzo(4, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); [["rgba(255,214,110,0)", 0], ["rgba(255,226,140,.9)", 0.4], ["rgba(255,255,240,1)", 0.5], ["rgba(255,226,140,.9)", 0.6], ["rgba(255,214,110,0)", 1]].forEach(([c, q]) => g.addColorStop(q, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
  espiral: () => lienzo(256, 256, (x, w) => { x.translate(w / 2, w / 2); x.lineCap = "round"; for (const s of [0, Math.PI]) for (let i = 0; i < 120; i++) { const a = s + i * 0.085, r = 6 + i * 0.94, b = a + 0.085, q = r + 0.94; x.strokeStyle = `rgba(255,255,255,${1 - (i / 120) ** 3})`; x.lineWidth = 9 - i * 0.05; x.beginPath(); x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(b) * q, Math.sin(b) * q); x.stroke(); } }),
  /** Nubarrón del demonio: solo se le ven los ojos. */
  demonio: () => lienzo(512, 320, (x) => {
    for (const [a, b, r] of [[256, 150, 130], [150, 180, 100], [362, 180, 100], [76, 208, 66], [440, 208, 66], [205, 96, 82], [312, 92, 84], [256, 226, 92]]) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, "rgba(38,20,66,.95)"); g.addColorStop(0.6, "rgba(48,28,84,.72)"); g.addColorStop(1, "rgba(70,46,120,0)"); x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
    for (const s of [-1, 1]) { x.save(); x.translate(256 + s * 62, 158); x.scale(s, 1); x.shadowColor = "#ff3b1e"; x.shadowBlur = 34; const g = x.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, "#ffdf6a"); g.addColorStop(1, "#ff4a1c"); x.fillStyle = g; for (let k = 0; k < 2; k++) { x.beginPath(); x.moveTo(-34, 14); x.quadraticCurveTo(0, -14, 46, -26); x.quadraticCurveTo(34, 16, 2, 22); x.quadraticCurveTo(-18, 24, -34, 14); x.fill(); } x.shadowBlur = 0; x.fillStyle = "#3a0710"; x.beginPath(); x.ellipse(5, 2, 5, 15, 0.2, 0, 7); x.fill(); x.restore(); }
  }),
};

export const luz = (map, color, op = 1) => new SpriteMaterial({ map, color, transparent: true, opacity: op, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
export const pinta = (map, op = 1) => new SpriteMaterial({ map, transparent: true, opacity: op, depthWrite: false, toneMapped: false });
const oroVivo = (map, op = 1) => new SpriteMaterial({ map, color: "#ffdf86", transparent: true, opacity: op, depthWrite: false, toneMapped: false, fog: false }); // sin sumar: sobre la hierba, el oro sumado sale verde
function sprite(m, mat, p, e = 1, h = e) { const o = new Sprite(mat); o.position.copy(p); o.scale.set(e, h, 1); m.mesa.mundo.add(o); return o; }
function quitar(o) { o.removeFromParent(); o.traverse((k) => { k.material?.dispose?.(); if (!k.isSprite) k.geometry?.dispose?.(); }); }
/** Hacia la cámara y hacia su derecha, en horizontal, desde la ficha. */
function ejes(m) { const f = m.cam.fi + (m.arrastreFi || 0), a = P(f, 1, 0, new Vector3()); return { cam: a, der: new Vector3(a.z, 0, -a.x) }; }

/** Rayos girando detrás de una ficha. */
export function rayos(m, i, color = "#ffd76a", ms = 1300, tam = 5) {
  const f = m.fichas[i]; if (!f || m.quieto) return Promise.resolve();
  const a = sprite(m, luz(tex(m, "rayos"), color, 0), f.g.position, 0.1), b = sprite(m, luz(tex(m, "rayos"), "#ffffff", 0), f.g.position, 0.1);
  return m.mesa.paso(ms, (t) => {
    const { cam } = ejes(m), k = sube(lim(t * 3.2)), op = Math.min(1, t * 6) * (1 - suave(lim((t - 0.65) / 0.35)));
    for (const [o, s, v] of [[a, 1, 1], [b, 0.62, -1.4]]) { o.position.copy(f.g.position).addScaledVector(cam, -0.45); o.position.y += 1.05; o.scale.setScalar(tam * s * (0.2 + 0.8 * k)); o.material.rotation = v * t * ms * 0.0009; o.material.opacity = op * (v > 0 ? 0.8 : 0.45); }
    if (t >= 1) { quitar(a); quitar(b); }
  });
}

/** Corona de nubes que se abre a ras de suelo. */
export function polvareda(m, s, n = 12, tam = 0.95) {
  if (m.quieto) return;
  const q = sitio(s), c = P(q.fi, q.r, q.y + 0.22, new Vector3()), l = Array.from({ length: n }, (_, i) => { const o = sprite(m, pinta(m.tNube, 0.95), c, 0.2); o.userData = { a: (i / n) * TAU + azar(-0.2, 0.2), v: azar(0.8, 1.35), e: azar(0.7, 1.2) * tam }; return o; });
  m.mesa.paso(850, (t) => { const k = 1 - (1 - t) ** 3; for (const o of l) { const u = o.userData; o.position.set(c.x + Math.cos(u.a) * k * u.v, c.y + k * 0.22, c.z + Math.sin(u.a) * k * u.v); o.scale.set(u.e * (0.4 + k * 0.9), u.e * 0.62 * (0.4 + k * 0.9), 1); o.material.opacity = 0.95 * (1 - t ** 2); } if (t >= 1) l.forEach(quitar); });
}

/** 筋斗云: jirones de nube y de oro entran en espiral hasta los pies del caminante. */
export async function llamarNube(m, i) {
  const f = m.fichas[i]; if (!f || m.quieto) return;
  rayos(m, i, "#ffcf5a", 1350, 5.6);
  const l = Array.from({ length: 16 }, (_, k) => { const oro = k % 3 === 0, o = sprite(m, oro ? luz(m.tHalo, "#ffd870", 0) : pinta(m.tNube, 0), f.g.position, 0.1); o.userData = { a: (k / 16) * TAU * 2, r: azar(2.2, 3.6), d: (k / 16) * 0.35, e: oro ? azar(0.35, 0.6) : azar(0.6, 1.1), oro }; return o; });
  await m.mesa.paso(1150, (t) => {
    for (const o of l) { const u = o.userData, k = lim((t - u.d) / 0.62), z = suave(k), r = u.r * (1 - z) + 0.25, a = u.a + z * 5.5; o.position.set(f.g.position.x + Math.cos(a) * r, f.g.position.y + 0.12 + (1 - z) * 1.7, f.g.position.z + Math.sin(a) * r); o.scale.set(u.e, u.e * (u.oro ? 1 : 0.62), 1); o.material.opacity = Math.min(1, k * 4) * (k > 0.85 ? (1 - k) / 0.15 : 1); }
    f.hop = suave(lim((t - 0.55) / 0.45)) * 0.35;
    if (t >= 1) l.forEach(quitar);
  });
}

export const nubeOro = (m) => ((m.tEfectos ||= {}).nubeOro ||= new TextureLoader().load(`${m.base}theme/hondo/mono-nube.webp`, (t) => { t.colorSpace = SRGBColorSpace; t.needsUpdate = true; m.mesa.pedir(); }));
/** Jirón de nube que se queda atrás durante el vuelo. */
export function jiron(m, p) {
  if (m.quieto) return;
  const o = sprite(m, pinta(m.tNube, 0.85), p, 0.5), e = azar(0.6, 1.1), y = p.y + azar(-0.15, 0.1);
  m.mesa.paso(900, (t) => { const k = e * (0.5 + t * 0.9); o.position.y = y - t * 0.25; o.scale.set(k, k * 0.62, 1); o.material.opacity = 0.85 * (1 - t); if (t >= 1) quitar(o); });
}
/** Cinta de luz a lo largo de un vuelo: oro para la nube, arcoíris para el puente. `punto(t)` da el sitio en cada momento. */
export function cinta(m, punto, arco) {
  const N = 90, pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = [], v = new Vector3();
  for (let i = 0; i <= N; i++) { punto(i / N, v); const an = arco ? 0.5 : 0.34 * Math.sin((Math.PI * i) / N) + 0.04; v.y += arco ? -0.45 : Math.sin(i * 0.32) * 0.16 - 0.15; pos.set([v.x, v.y + 0.35 + an, v.z, v.x, v.y + 0.35 - an, v.z], i * 6); uv.set([0.5, 1, 0.5, 0], i * 4); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("uv", new BufferAttribute(uv, 2)); g.setIndex(idx);
  const o = new Mesh(g, new MeshBasicMaterial({ map: tex(m, arco ? "arco" : "cinta"), transparent: true, opacity: arco ? 0.82 : 0.95, side: DoubleSide, depthWrite: false, toneMapped: false, blending: arco ? undefined : AdditiveBlending })); o.frustumCulled = false; m.mesa.mundo.add(o);
  return { hasta(t) { const fin = Math.floor(t * N), ini = arco ? 0 : Math.max(0, fin - 34); g.setDrawRange(ini * 6, Math.max(0, fin - ini) * 6); }, soltar() { const op = o.material.opacity; m.mesa.paso(700, (t) => { o.material.opacity = op * (1 - t); if (t >= 1) quitar(o); }); } };
}

/** 蟠桃: baja del cielo girando, late y estalla en pétalos que se quedan rodeando al caminante. `alEstallar` enciende el escudo. */
export async function melocoton(m, i, alEstallar) {
  const f = m.fichas[i]; if (!f || m.quieto) { alEstallar?.(); return; }
  const g = new Mesh(new PlaneGeometry(1.75, 1.75), new MeshBasicMaterial({ map: tex(m, "melocoton"), transparent: true, side: DoubleSide, depthWrite: false, toneMapped: false })); g.renderOrder = 5; m.mesa.mundo.add(g);
  const halo = sprite(m, luz(m.tHalo, "#ff9fbd", 0), f.g.position, 4.4), sol = sprite(m, luz(tex(m, "rayos"), "#ffd0a0", 0), f.g.position, 4.6);
  await m.mesa.paso(1500, (t) => {
    const { cam } = ejes(m), baja = 1 - (1 - lim(t / 0.5)) ** 3, late = t > 0.5 ? Math.sin((t - 0.5) * 44) * 0.07 * lim((t - 0.5) * 3) : 0, fin = suave(lim((t - 0.86) / 0.14));
    g.position.copy(f.g.position).addScaledVector(cam, 0.5); g.position.y += 6 - baja * 3.2; g.rotation.set(0, Math.atan2(cam.x, cam.z) + (1 - baja) * TAU * 1.5, Math.sin(t * 9) * 0.09, "YXZ"); g.scale.setScalar((1 + late) * lim(t * 7) * (1 + fin * 0.4));
    for (const o of [halo, sol]) { o.position.copy(g.position).addScaledVector(cam, -0.7); o.material.opacity = Math.min(1, t * 4) * (0.7 + late * 2); } sol.material.rotation = t * 1.6; sol.scale.setScalar(4.6 + fin * 2);
  });
  const c = g.position.clone(); quitar(g); alEstallar?.();
  m.chispas(c, { n: 34, color: "#ffc27a", fuerza: 3.4, sube: 2.2 });
  const pet = Array.from({ length: 46 }, () => { const o = sprite(m, pinta(tex(m, "petalo")), c, azar(0.14, 0.27)); o.userData = { a: azar(0, TAU), r: azar(0.8, 1.35), y: azar(0.15, 1.7), v: azar(1.6, 3), g: azar(-4, 4) }; return o; });
  m.mesa.paso(2300, (t) => {
    const k = 1 - (1 - lim(t / 0.3)) ** 3;
    for (const o of pet) { const u = o.userData, a = u.a + t * u.v * 2.3; o.position.set(c.x + (f.g.position.x + Math.cos(a) * u.r - c.x) * k, c.y + (f.g.position.y + u.y - c.y) * k + (1 - k) * k * 3, c.z + (f.g.position.z + Math.sin(a) * u.r - c.z) * k); o.material.rotation = u.g * t * 2; o.material.opacity = 1 - suave(lim((t - 0.68) / 0.32)); }
    halo.material.opacity = sol.material.opacity = 0.9 * (1 - lim(t * 4)); halo.scale.setScalar(4.4 + t * 16);
    if (t >= 1) { pet.forEach(quitar); quitar(halo); quitar(sol); }
  });
  await m.mesa.paso(420, () => {});
}

/** Se hace de noche (0–1) y vuelve el día. El cielo de detrás lo oscurece ViajePartida con --noche. */
export function anochecer(m, hasta, ms = 500) { if (m.quieto) return; const de = m.noche || 0, k = (m.kNoche = (m.kNoche || 0) + 1); m.mesa.paso(ms, (t) => { if (m.kNoche === k) m.ponerNoche(de + (hasta - de) * suave(t)); }); }

/** 灯笼: cae la noche un momento y suben farolillos por la ladera. */
export function farolillos(m, s) {
  if (m.quieto) return;
  const q = sitio(s), base = P(q.fi, q.r, q.y, new Vector3()), { cam, der } = ejes(m);
  anochecer(m, 0.85, 450);
  const l = Array.from({ length: 22 }, (_, i) => { const o = sprite(m, pinta(tex(m, "farol"), 0), base, 0.1); o.userData = { x: azar(-3.4, 3.4), z: i % 3 === 0 ? azar(1, 2) : azar(-0.2, 0.8), y: azar(-1.6, 0.2), v: azar(3.4, 5.4), e: azar(0.42, 0.85), d: azar(0, 0.22), f: azar(0, 6) }; return o; });
  m.mesa.paso(2900, (t) => {
    for (const o of l) { const u = o.userData, k = lim((t - u.d) / 0.78); o.position.copy(base).addScaledVector(der, u.x + Math.sin(k * 5 + u.f) * 0.25).addScaledVector(cam, u.z); o.position.y += u.y + k * u.v; o.scale.set(u.e * 0.8, u.e, 1); o.material.opacity = Math.min(1, k * 6) * (1 - suave(lim((k - 0.72) / 0.28))); o.material.rotation = Math.sin(k * 6 + u.f) * 0.1; }
    if (t >= 1) l.forEach(quitar);
  });
  setTimeout(() => !m.mesa.muerta && anochecer(m, 0, 800), 1900);
}

/** 井: el agua salta al caer dentro (o al salir). */
export function chapuzon(m, s) {
  if (m.quieto) return;
  const q = sitio(s), c = P(q.fi, q.r, q.y + 0.3, new Vector3());
  m.chispas(c, { n: 64, color: "#7cc6ff", fuerza: 1.5, sube: 5, vida: 1.35, tam: 0.4 }); m.chispas(c, { n: 20, color: "#ffffff", fuerza: 0.9, sube: 5.6, vida: 1.1, tam: 0.16 });
  [0, 160, 320].forEach((d) => setTimeout(() => !m.mesa.muerta && m.onda(s, "#8fd0ff", true), d));
}

/** 迷宫: una espiral de oro gira en el suelo y la niebla cierra el paso. */
export function laberinto(m, s) {
  if (m.quieto) return;
  const q = sitio(s), c = P(q.fi, q.r, q.y + 0.16, new Vector3()), o = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: tex(m, "espiral"), color: "#ffd766", transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); o.rotation.x = -Math.PI / 2; o.position.copy(c); m.mesa.mundo.add(o);
  const l = Array.from({ length: 12 }, (_, i) => { const n = sprite(m, pinta(m.tNube, 0), c, 1.3, 0.8); n.userData = { a: (i / 12) * TAU, r: azar(0.9, 1.5), y: azar(0, 0.55) }; return n; });
  m.mesa.paso(2300, (t) => {
    const op = Math.min(1, t * 4) * (1 - suave(lim((t - 0.7) / 0.3))); o.rotation.z = -t * 8; o.scale.setScalar(1 + sube(lim(t * 2.4)) * 2); o.material.opacity = op;
    for (const n of l) { const u = n.userData, a = u.a + t * 3.4; n.position.set(c.x + Math.cos(a) * u.r, c.y + u.y, c.z + Math.sin(a) * u.r); n.material.opacity = op * 0.8; }
    if (t >= 1) { quitar(o); l.forEach(quitar); }
  });
}

/** Rayo quebrado que cae sobre una casilla. */
export function rayo(m, s) {
  if (m.quieto) return;
  m.fondo.fogonazo("#b9a6ff", 0.75);
  const q = sitio(s), fin = P(q.fi, q.r, q.y + 0.1, new Vector3()), { cam, der } = ejes(m), N = 13, pts = [];
  const desde = azar(-1.6, 1.6); for (let i = 0; i <= N; i++) { const k = i / N; pts.push(fin.clone().addScaledVector(der, desde * (1 - k) + (i && i < N ? azar(-0.42, 0.42) : 0)).addScaledVector(cam, -0.5 * (1 - k)).add(new Vector3(0, (1 - k) * 8, 0))); }
  const tira = (an, color, op) => { const pos = []; for (const [i, p] of pts.entries()) { const w = an * (0.35 + 0.65 * (1 - i / N)); pos.push(...p.clone().addScaledVector(der, w).toArray(), ...p.clone().addScaledVector(der, -w).toArray()); } const g = new BufferGeometry(), idx = []; for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const o = new Mesh(g, new MeshBasicMaterial({ color, transparent: true, opacity: op, side: DoubleSide, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); o.frustumCulled = false; o.renderOrder = 4; m.mesa.mundo.add(o); return [o, op]; };
  const l = [tira(0.26, "#8a6bff", 0.45), tira(0.12, "#c9b8ff", 0.8), tira(0.05, "#ffffff", 1)], b = sprite(m, luz(m.tHalo, "#d8ccff"), fin, 5);
  m.mesa.paso(480, (t) => { const v = t < 0.12 ? 1 : t < 0.2 ? 0.35 : 1 - (t - 0.2) / 0.8; for (const [o, op] of l) o.material.opacity = op * v; b.material.opacity = v; if (t >= 1) { l.forEach(([o]) => quitar(o)); quitar(b); } });
  m.onda(s, "#c9b8ff", true);
}

/** 妖风: el nubarrón del demonio asoma detrás de la casilla. Devuelve cómo despedirlo. */
export function demonio(m, s) {
  if (m.quieto) return () => {};
  const q = sitio(s), o = sprite(m, pinta(tex(m, "demonio"), 0), P(q.fi, q.r, q.y + 3, new Vector3()), 1); o.renderOrder = 2; o.material.depthTest = false; anochecer(m, 1, 420);
  const poner = (k) => { const { cam } = ejes(m); P(q.fi, q.r, q.y + 3.05 + (1 - k) * 1.6, o.position).addScaledVector(cam, -0.3); o.material.opacity = k * 0.96; o.scale.set(5.4 * (0.7 + 0.3 * k), 3.4 * (0.7 + 0.3 * k), 1); };
  m.mesa.paso(700, (t) => poner(suave(t)));
  return () => { anochecer(m, 0, 700); m.mesa.paso(520, (t) => { poner(1 - suave(t)); if (t >= 1) quitar(o); }); };
}

/** Golpe contra el suelo al adelantar: estrella, ondas, polvo y chispas. */
export function impacto(m, s) {
  const q = sitio(s), { cam } = ejes(m), c = P(q.fi, q.r, q.y + 0.75, new Vector3()).addScaledVector(cam, 0.6), o = sprite(m, oroVivo(tex(m, "rayos")), c, 1), an = sprite(m, luz(tex(m, "anillo"), "#ffe3a0"), c, 1), b = sprite(m, luz(m.tHalo, "#ffd9a0"), c, 7); o.material.depthTest = b.material.depthTest = an.material.depthTest = false; o.renderOrder = an.renderOrder = 6;
  o.material.rotation = azar(0, 6);
  m.mesa.paso(560, (t) => { const k = 1 - (1 - t) ** 4; o.scale.setScalar(2 + 6.5 * k); o.material.opacity = 0.9 * (1 - t) ** 1.4; an.scale.setScalar(0.6 + 7.4 * k); an.material.opacity = (1 - t) ** 1.6; b.material.opacity = (1 - t) ** 3 * 0.8; if (t >= 1) [o, an, b].forEach(quitar); });
  polvareda(m, s, 9, 1.2); m.chispas(c, { n: 34, color: "#ffb24a", fuerza: 4.4, sube: 3.4, vida: 1 });
  [40, 180].forEach((d) => setTimeout(() => !m.mesa.muerta && m.onda(s, d > 90 ? "#ff9a5a" : "#ffcf70", true), d));
}
/** Las nubes bajan por delante de la cámara, lo tapan todo y se abren. La promesa acaba cuando está todo tapado. */
export function mantoDeNubes(m) {
  const g = new Group(); g.position.z = -4; m.mesa.camara.add(g); const an = Math.max(1, m.mesa.camara.aspect), H = 2.4;
  const l = Array.from({ length: 30 }, (_, i) => { const o = new Sprite(pinta(tex(m, "vapor"), 0)); o.material.color.set(["#ffffff", "#ffe6d2", "#f7cfd0", "#e2d3ee"][i % 4]); o.material.depthTest = false; o.material.fog = false; o.renderOrder = 12; o.userData = { x: azar(-0.62, 0.62) * H * an, y: azar(-0.6, 0.6) * H, e: azar(1.5, 2.6) * (0.7 + an * 0.3), d: azar(0, 0.16), s: i % 2 ? 1 : -1 }; g.add(o); return o; });
  let avisa; const tapado = new Promise((ok) => { avisa = ok; });
  m.mesa.paso(2300, (t) => {
    for (const o of l) { const u = o.userData, k = suave(lim((t - u.d) / 0.3)), f = suave(lim((t - 0.5 - u.d * 0.6) / 0.38)); o.position.set(u.x + u.s * f * 2.2 * an, u.y + (1 - k) * 3 - f * 1.4, 0); o.scale.set(u.e * (1 + f * 0.6), u.e * 0.66 * (1 + f * 0.6), 1); o.material.opacity = k * (1 - f); }
    if (t > 0.46) avisa(); if (t >= 1) { avisa(); quitar(g); }
  });
  return tapado;
}

// ---------- dado ----------
/** Golpe del dado contra la nube: anillo, destello y jirones. En coordenadas del grupo del dado (1 = lado del dado). */
export function golpeDado(m, k = 1) {
  if (m.quieto) return;
  const g = m.gDado, pon = (mat, x, y, e, h = e) => { const o = new Sprite(mat); mat.depthTest = false; o.position.set(x, y, 0.2); o.scale.set(e, h, 1); o.renderOrder = 8; g.add(o); return o; };
  const an = pon(oroVivo(tex(m, "anillo")), 0, -0.45, 1, 0.4), br = pon(luz(m.tHalo, "#fff2c8"), 0, -0.35, 5 * k, 3 * k);
  const l = Array.from({ length: Math.round(6 * k) }, (_, i) => { const o = pon(pinta(m.tNube, 0.8), 0, -0.6, 0.5); o.userData = { a: (i / (6 * k)) * TAU, v: azar(1.6, 2.6) * k, e: azar(0.7, 1.2) }; return o; }), ch = Array.from({ length: Math.round(12 * k) }, () => { const o = pon(luz(m.tHalo, Math.random() < 0.5 ? "#ffd15a" : "#ff8a3c"), 0, -0.4, azar(0.16, 0.34)); o.userData = { x: azar(-3.4, 3.4) * k, y: azar(1.4, 5) * k }; return o; });
  m.mesa.paso(720, (t) => {
    const q = 1 - (1 - t) ** 3; an.scale.set(1 + q * 6.5 * k, (1 + q * 6.5 * k) * 0.36, 1); an.material.opacity = 1 - t; br.material.opacity = (1 - t) ** 3;
    for (const o of l) { const u = o.userData; o.position.set(Math.cos(u.a) * u.v * q, -0.6 + Math.sin(u.a) * u.v * 0.3 * q, 0.1); o.scale.set(u.e * (0.5 + q), u.e * 0.62 * (0.5 + q), 1); o.material.opacity = 0.95 * (1 - t); }
    for (const o of ch) { const u = o.userData; o.position.set(u.x * q, -0.4 + u.y * t - 5 * t * t, 0.3); o.material.opacity = 1 - t * t; }
    if (t >= 1) [an, br, ...l, ...ch].forEach(quitar);
  });
}
/** Rayos fijos del dado, detrás de la nube. */
export function rayosDado(m) { const o = new Sprite(oroVivo(tex(m, "rayos"), 0)); o.material.depthTest = false; o.renderOrder = 6; o.scale.setScalar(6); return o; }
/** Cola de cometa del dado al caer. */
export function cometa(m) { const o = new Sprite(luz(tex(m, "cola"), "#ffffff")); o.material.depthTest = false; o.renderOrder = 8; o.visible = false; return o; }
/** La energía acude al dado antes de saltar: aros que se cierran y chispas que convergen. */
export function acopio(m, ms) {
  const g = m.gDado, pon = (mat, e) => { const o = new Sprite(mat); mat.depthTest = false; o.renderOrder = 8; o.scale.setScalar(e); g.add(o); return o; };
  const aros = [0, 0.3].map((d) => Object.assign(pon(luz(tex(m, "anillo"), "#ffc75a", 0), 1), { d })), l = Array.from({ length: 22 }, (_, i) => Object.assign(pon(luz(m.tHalo, i % 3 ? "#ffcf6a" : "#fff"), 0.2), { a: (i / 22) * TAU + azar(-0.1, 0.1), R: azar(2.4, 4.2), d: azar(0, 0.35) }));
  m.mesa.paso(ms, (t) => {
    for (const o of aros) { const k = lim((t - o.d) / (1 - o.d)); o.scale.setScalar(5.6 - 4.4 * k ** 1.6); o.material.opacity = k * (k < 0.95 ? 0.9 : 0); }
    for (const o of l) { const k = lim((t - o.d) / (1 - o.d)) ** 1.8, r = o.R * (1 - k), a = o.a + k * 1.6; o.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.8, 0.1); o.scale.setScalar(0.14 + 0.24 * k); o.material.opacity = Math.min(1, k * 5) * (k < 1 ? 1 : 0); }
    if (t >= 1) [...aros, ...l].forEach(quitar);
  });
}
/** Aro fino que se abre al quedar el número a la vista. */
export function anilloDado(m) { const o = new Sprite(luz(tex(m, "anillo"), "#ffca5c")); o.material.blending = NormalBlending; o.material.depthTest = false; o.renderOrder = 8; m.gDado.add(o); m.mesa.paso(620, (t) => { o.scale.setScalar(1.2 + 5.6 * (1 - (1 - t) ** 3)); o.material.opacity = (1 - t) ** 1.5; if (t >= 1) quitar(o); }); }
/** Una brasa que el dado deja al volar. */
export function brasa(m, y, e) {
  const o = new Sprite(luz(m.tHalo, Math.random() < 0.5 ? "#ffb13c" : "#ffe08a")); o.material.depthTest = false; o.renderOrder = 7; const x = azar(-0.35, 0.35) * e, v = azar(-0.5, 0.5); o.position.set(x, y, -0.1); m.gDado.add(o);
  m.mesa.paso(430, (t) => { o.position.set(x + v * t, y - t * 0.5, -0.1); o.scale.setScalar(e * 0.8 * (1 - t)); o.material.opacity = 0.9 * (1 - t); if (t >= 1) quitar(o); });
}
export function soltarTexturas(m) { for (const t of Object.values(m.tEfectos || {})) t.dispose(); m.tEfectos = null; }
