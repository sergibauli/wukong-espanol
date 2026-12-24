// v34 · Memory: bandeja de laca negra con doce cartas de laca roja; dos se levantan, giran en el aire y forman pareja.
import {
  ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShapeGeometry,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido } from "../../tres/relieve.js";
import { colocar, contacto, cotas, dado, encuadre, fuentes, HANZI, incrustar, luzMesa, meandro, moldura, pincel, rectRedondo, relojes, texCanvas } from "./taller.js";

const CW = 0.88, CH = 1.2, T = 0.085, PX = 0.99, PZ = 1.31, BW = PX * 4 + 0.1, BD = PZ * 3 + 0.1;
const PAREJAS = [["gato", "猫", "māo"], ["luna", "月亮", "yuèliang"], ["té", "茶", "chá"], ["sol", "太阳", "tàiyáng"], ["flor", "花", "huā"], ["casa", "家", "jiā"]];
// qué carta (pareja × 2 + cara) hay en cada hueco, de izquierda a derecha y de atrás adelante
const REPARTO = [6, 1, 9, 4, 0, 10, 3, 7, 5, 8, 11, 2];
const YI = [[[16, 34, 5], [12, 45, 9], [11, 56, 5]], [[36, 28, 6], [42, 36, 9], [44, 44, 4]], [[27, 8, 9], [27.5, 30, 7], [27, 60, 7], [27, 95, 5]],
  [[50, 24, 9], [66, 21, 6], [84, 18, 9]], [[84, 18, 10], [70, 40, 7], [56, 62, 7], [49, 78, 9], [56, 87, 9], [76, 88, 8], [91, 85, 9], [93, 76, 7], [93, 66, 3]]];

function dorso() {
  const W = 384, H = Math.round((W * CH) / CW), c = lienzo(W, H), x = c.getContext("2d", { willReadFrequently: true }), cx = W / 2, cy = H / 2;
  x.strokeStyle = x.fillStyle = "#fff";
  x.lineWidth = 5; x.stroke(camino(x, 13, 13, W - 26, H - 26, 26));
  // greca por los cuatro lados y taco en las esquinas
  const a = 25.5, m = 25, nx = Math.round((W - 2 * m - 2 * a - 8) / a), ny = Math.round((H - 2 * m - 2 * a - 8) / a), ax = (W - 2 * m - 2 * a - 8) / nx, ay = (H - 2 * m - 2 * a - 8) / ny;
  for (let k = 0; k < 4; k++) {
    x.save(); x.translate(cx, cy); x.rotate((k * Math.PI) / 2);
    const [L, A, n, q] = k % 2 ? [H, W, ny, ay] : [W, H, nx, ax];
    meandro(x, -L / 2 + m + a + 4, -A / 2 + m, q, n, 3.6);
    x.lineWidth = 3.6; x.strokeRect(-L / 2 + m + 2, -A / 2 + m + 2, a - 5, a - 5); x.fillRect(-L / 2 + m + 9, -A / 2 + m + 9, a - 19, a - 19);
    x.restore();
  }
  x.lineWidth = 3; x.strokeRect(m + a + 9, m + a + 9, W - 2 * (m + a + 9), H - 2 * (m + a + 9));
  // nubes ruyi en las cuatro esquinas del campo
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    x.save(); x.translate(cx + sx * (cx - m - a - 20), cy + sy * (cy - m - a - 20)); x.scale(-sx, -sy); x.lineWidth = 4; x.lineCap = "round";
    x.beginPath(); x.moveTo(2, 74); x.bezierCurveTo(4, 50, 26, 54, 25, 38); x.bezierCurveTo(24, 26, 10, 27, 11, 37); x.stroke();
    x.beginPath(); x.moveTo(74, 2); x.bezierCurveTo(50, 4, 54, 26, 38, 25); x.bezierCurveTo(26, 24, 27, 10, 37, 11); x.stroke();
    x.beginPath(); x.arc(13, 13, 6, 0, 7); x.fill(); x.restore();
  }
  // medallón: aro, perlas y pétalos alrededor del carácter
  const R = 92;
  x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
  x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, R - 21, 0, 7); x.stroke();
  for (let i = 0; i < 28; i++) { const q = (i / 28) * 6.2832; x.beginPath(); x.arc(cx + Math.cos(q) * (R - 11), cy + Math.sin(q) * (R - 11), 4, 0, 7); x.fill(); }
  for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) {
    x.save(); x.translate(cx, cy + s * (R + 3)); x.rotate(i * 0.42 + (s > 0 ? Math.PI : 0)); x.lineWidth = 4;
    const l = 46 - Math.abs(i) * 7; x.beginPath(); x.moveTo(-9, 0); x.quadraticCurveTo(-13, -l * 0.6, 0, -l); x.quadraticCurveTo(13, -l * 0.6, 9, 0); x.stroke(); x.restore();
  }
  pincel(x, YI, cx - 57, cy - 55, 1.1);
  const n = ruido(W, H, 5, 9, 4);
  // brocado tono sobre tono bajo el oro
  return incrustar(c, (i) => {
    const px = i % W, py = Math.floor(i / W), u = Math.abs(((px + py) % 22) - 11), v = Math.abs((((px - py) % 22) + 22) % 22 - 11), dentro = Math.hypot(px - cx, py - cy) < R - 22;
    const k = 0.84 + n[i] * 0.3 - (dentro ? 0.36 : u < 1.4 || v < 1.4 ? 0.26 : u > 8 && v > 8 ? -0.16 : 0);
    return [164 * k, 8 * k, 24 * k];
  }, { alto: 0.0075, ancho: 0.0075 });
}
function camino(x, a, b, w, h, r) { const p = new Path2D(); p.roundRect(a, b, w, h, r); return p; }

function cara(txt, sub, es) {
  const W = 352, H = Math.round((W * CH) / CW), c = lienzo(W, H), x = c.getContext("2d"), d = x.createImageData(W, H), n = ruido(W, H, 7, es ? 4 : 8, 6), az = dado(es ? 2 : 5);
  for (let i = 0; i < n.length; i++) {
    const v = (n[i] - 0.5) * 20 + (az() - 0.5) * 6, b = Math.min(i % W, W - 1 - (i % W), Math.floor(i / W), H - 1 - Math.floor(i / W)), s = 16 * Math.exp(-b / 16);
    d.data.set([251 + v - s, 240 + v - s * 1.5, 217 + v - s * 2.4, 255], i * 4);
  }
  x.putImageData(d, 0, 0);
  x.strokeStyle = x.fillStyle = "#a3141f";
  x.lineWidth = 5; x.stroke(camino(x, 19, 19, W - 38, H - 38, 16));
  x.lineWidth = 1.6; x.stroke(camino(x, 28, 28, W - 56, H - 56, 10));
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { x.save(); x.translate(sx ? W - 38 : 38, sy ? H - 38 : 38); x.scale(sx ? -1 : 1, sy ? -1 : 1); x.lineWidth = 3; x.beginPath(); x.moveTo(0, 32); x.lineTo(0, 0); x.lineTo(32, 0); x.moveTo(9, 22); x.lineTo(9, 9); x.lineTo(22, 9); x.stroke(); x.restore(); }
  x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#2b1610";
  const pon = (t, f, y, max, tam) => { x.font = f(tam); const w = x.measureText(t).width; if (w > max) { tam *= max / w; x.font = f(tam); } x.fillText(t, W / 2, y + tam * 0.35); };
  if (es) pon(txt, (t) => `800 ${t}px "Plus Jakarta Sans", sans-serif`, H * 0.46, W * 0.72, 124);
  else pon(txt, (t) => `700 ${t}px ${HANZI}`, H * 0.44, W * 0.76, 196);
  // adorno y lectura al pie
  x.fillStyle = x.strokeStyle = "#a3141f"; x.lineWidth = 2.4;
  const y = H * 0.72; x.beginPath(); x.moveTo(W * 0.24, y); x.lineTo(W * 0.42, y); x.moveTo(W * 0.58, y); x.lineTo(W * 0.76, y); x.stroke();
  x.save(); x.translate(W / 2, y); x.rotate(Math.PI / 4); x.fillRect(-7, -7, 14, 14); x.restore();
  if (sub) { x.fillStyle = "#7a2a22"; pon(sub, (t) => `600 ${t}px "Plus Jakarta Sans", sans-serif`, H * 0.82, W * 0.6, 40); }
  else { x.fillStyle = "#1d6339"; for (const k of [-26, 0, 26]) { x.beginPath(); x.arc(W / 2 + k, H * 0.82, k ? 5 : 8, 0, 7); x.fill(); } }
  return texCanvas(c);
}

export default async function crear(vista) {
  const quieto = vista.quieto;
  await fuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1, 0.5, 60);
  escena.environmentIntensity = 0.8;
  escena.add(luzMesa({ x: -2.4, y: 6, z: 1.2, r: 3.9, fuerza: 2.5 }), contacto(BW + 0.7, BD + 0.7, -0.36, 0.7, 0.8));
  await respiro();

  // --- bandeja: laca negra honda, filos de oro y greca en el costado ---
  const mLaca = new MeshPhysicalMaterial({ color: "#0c0506", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 1.1 });
  const mOro = new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.25, envMapIntensity: 1.15 });
  const aro = new Mesh(moldura([[0.2, -0.36], [0.27, -0.33], [0.35, 0.1], [0.345, 0.17], [0.3, 0.215], [0.12, 0.215], [0.07, 0.19], [0.02, 0.02], [0, -0.05]], BW, BD, 0.22), mLaca);
  const filo = (o, y, r) => moldura(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI * 1.2 - 0.3; return [o + Math.cos(a) * r, y + Math.sin(a) * r]; }), BW, BD, 0.22);
  const filos = new Mesh(mergeGeometries([filo(0.325, 0.196, 0.026), filo(0.1, 0.205, 0.02), filo(0.27, -0.33, 0.024)]), mOro);
  const cg = lienzo(512, 128), xg = cg.getContext("2d", { willReadFrequently: true });
  xg.strokeStyle = xg.fillStyle = "#fff"; meandro(xg, 0, 22, 128 * 0.667, 6, 9); xg.fillRect(0, 4, 512, 6); xg.fillRect(0, 118, 512, 6);
  const banda = new Mesh(moldura([[0.286, -0.27], [0.352, 0.1]], BW, BD, 0.22, { u: 1.5 }), new MeshPhysicalMaterial({ ...incrustar(cg, [13, 5, 6], { repetir: true, alto: 0.03, ancho: 0.03, rugBase: 0.3 }), metalness: 1, roughness: 1, clearcoat: 0.6, clearcoatRoughness: 0.1 }));
  { const u = banda.geometry.attributes.uv; let m = 0; for (let i = 0; i < u.count; i++) m = Math.max(m, u.getY(i)); for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) / m); }
  // fondo con polvo de oro (描金)
  const cf = lienzo(768), xf = cf.getContext("2d", { willReadFrequently: true }), az = dado(4);
  xf.strokeStyle = xf.fillStyle = "#fff"; xf.lineWidth = 3; xf.stroke(camino(xf, 9, 9, 750, 750, 30));
  for (let i = 0; i < 1500; i++) { const r = 0.5 + az() ** 4 * 2.6; xf.globalAlpha = 0.35 + az() * 0.6; xf.beginPath(); xf.arc(az() * 768, az() * 768, r, 0, 7); xf.fill(); }
  const gf = new ShapeGeometry(rectRedondo(BW + 0.02, BD + 0.02, 0.23), 6), uf = gf.attributes.uv;
  for (let i = 0; i < uf.count; i++) uf.setXY(i, uf.getX(i) / (BW + 0.02) + 0.5, uf.getY(i) / (BD + 0.02) + 0.5);
  gf.rotateX(-Math.PI / 2);
  const fondo = new Mesh(gf, new MeshPhysicalMaterial({ ...incrustar(cf, [22, 5, 8], { alto: 0.001, ancho: 0.002, rugBase: 0.3 }), metalness: 1, roughness: 1, clearcoat: 0.8, clearcoatRoughness: 0.12 }));
  fondo.position.y = -0.045;
  aro.castShadow = true;
  for (const o of [aro, filos, banda, fondo]) o.receiveShadow = true;
  escena.add(aro, filos, banda, fondo);
  await respiro();

  // --- cartas: canto dorado, dorso lacado y cara de papel ---
  const b = 0.018, gc = new ExtrudeGeometry(rectRedondo(CW - b * 2, CH - b * 2, 0.085), { depth: T - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 7 });
  gc.translate(0, 0, -T / 2 + b); gc.rotateX(-Math.PI / 2);
  const gp = new ShapeGeometry(rectRedondo(CW - 0.03, CH - 0.03, 0.083), 7), up = gp.attributes.uv;
  for (let i = 0; i < up.count; i++) up.setXY(i, up.getX(i) / (CW - 0.03) + 0.5, up.getY(i) / (CH - 0.03) + 0.5);
  gp.rotateX(-Math.PI / 2);
  const gCara = gp.clone().rotateZ(Math.PI).translate(0, -T / 2 - 0.0015, 0);
  gp.translate(0, T / 2 + 0.0015, 0);
  const cuerpos = new InstancedMesh(gc, new MeshStandardMaterial({ color: "#f3b750", metalness: 1, roughness: 0.34, envMapIntensity: 1.05 }), 12);
  const dorsos = new InstancedMesh(gp, new MeshPhysicalMaterial({ ...dorso(), metalness: 1, roughness: 1, clearcoat: 0.55, clearcoatRoughness: 0.12, envMapIntensity: 1 }), 12);
  cuerpos.castShadow = cuerpos.receiveShadow = dorsos.receiveShadow = true;
  cuerpos.frustumCulled = dorsos.frustumCulled = false;
  escena.add(cuerpos, dorsos);
  await respiro();
  const cartas = REPARTO.map((id, i) => {
    const [es, zh, py] = PAREJAS[id >> 1], g = new Group(), m = new Mesh(gCara, new MeshStandardMaterial({ map: id % 2 ? cara(zh, py) : cara(es, "", true), roughness: 0.78, envMapIntensity: 0.75 }));
    m.receiveShadow = true; g.add(m); escena.add(g);
    const q = dado(i + 3);
    return { id, g, m, col: i % 4, fila: Math.floor(i / 4), casa: [((i % 4) - 1.5) * PX, (Math.floor(i / 4) - 1) * PZ], tuerce: (q() - 0.5) * 0.045,
      x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, z: { x: 0, v: 0 }, giro: { x: 0, v: 0 }, incl: { x: 0, v: 0 }, esc: { x: 1, v: 0 }, meta: null, ola: -1 };
  });
  // filo y halo de jade de la pareja encontrada
  const S = 128, ch = lienzo(S), xh = ch.getContext("2d");
  xh.strokeStyle = "#fff"; xh.lineJoin = "round";
  for (let i = 0; i < 16; i++) { xh.globalAlpha = 0.03 + i * 0.006; xh.lineWidth = 34 - i * 2; xh.stroke(camino(xh, 20, 20, 88, 88, 8)); }
  const mHalo = new MeshBasicMaterial({ map: texCanvas(ch), color: "#46d596", transparent: true, opacity: 0, depthWrite: false, side: 2, toneMapped: false });
  const mFilo = new MeshStandardMaterial({ color: "#1d6339", emissive: "#2fe08c", emissiveIntensity: 0, roughness: 0.25, transparent: true, opacity: 0 });
  const gHalo = new PlaneGeometry((CW * 128) / 88, (CH * 128) / 88).rotateX(-Math.PI / 2), gFilo = moldura([[-0.03, -T / 2 - 0.007], [0.008, -T / 2 - 0.007], [0.022, 0], [0.008, T / 2 + 0.007], [-0.03, T / 2 + 0.007]], CW, CH, 0.09);
  const brillos = [0, 1].map(() => { const g = new Group(), h = new Mesh(gHalo, mHalo); h.position.y = 0.0; g.add(h, new Mesh(gFilo, mFilo)); g.visible = false; escena.add(g); return g; });

  // --- guion ---
  const reloj = relojes(vista), orb = { x: 0, v: 0 }, alz = { x: 0, v: 0 }, luzJade = { x: 0, v: 0 };
  let cam = null, alza = 0.9, n = 0, t = -1, olaT = -1, ix = 0, iy = 0, cogida = false, metaLuz = 0, avisado = false;
  const pareja = () => { const p = [0, 1, 2, 3, 4, 5][n % 6]; return [cartas.find((c) => c.id === p * 2), cartas.find((c) => c.id === p * 2 + 1)]; };
  const ALTO = 1.3, SEP = 0.68;
  const arriba = (c, lado, junto) => { c.meta = { x: lado * (SEP + (junto ? 0 : 0.12)), y: ALTO, z: 0.34 + (1.16 - alza) * 1.5, giro: Math.PI, incl: (Math.PI / 2 - alza) * 0.86, esc: 1.38 }; };
  const guion = () => {
    const [a, c] = pareja();
    if (t > 0) arriba(a, -1, t > 1.75);
    if (t > 0.5) arriba(c, 1, t > 1.75);
    if (t > 1.95) { metaLuz = 1; if (!avisado) { avisado = true; vista.alPasar({ tipo: "pareja", es: PAREJAS[n % 6][0], zh: PAREJAS[n % 6][1] }); } }
    if (t > 3.9) metaLuz = 0;
    if (t > 4.05) a.meta = null;
    if (t > 4.2) c.meta = null;
    if (t > 5.4) { t = -1; n++; avisado = false; if (!quieto) reloj.en(1.1, () => { t = 0; }); }
  };
  const mover = (c, dt) => {
    let vivo = false;
    const m = c.meta, [hx, hz] = c.casa;
    // al subir primero despega y luego viaja; al volver viaja y luego posa
    const lejos = Math.hypot(c.x.x - hx, c.z.x - hz), sube = c.y.x > 0.35;
    const mx = m ? (sube ? m.x : hx) : hx, mz = m ? (sube ? m.z : hz) : hz, my = m ? m.y : lejos > 0.3 || c.giro.x > 1.1 ? Math.max(0.72, Math.min(c.y.x, ALTO * 0.8)) : 0;
    vivo = muelle(c.x, mx, dt, 46, 10.5) || vivo; vivo = muelle(c.z, mz, dt, 46, 10.5) || vivo;
    vivo = muelle(c.y, my, dt, 62, 11) || vivo;
    if (c.y.x < 0) { c.y.x = 0; c.y.v = Math.abs(c.y.v) > 0.5 ? -c.y.v * 0.22 : 0; }
    vivo = muelle(c.giro, m && sube ? m.giro : 0, dt, 40, 8.6) || vivo;
    if (!m && c.y.x < 0.3 && c.giro.x < 0) { c.giro.x = 0; c.giro.v = 0; }
    vivo = muelle(c.incl, m && sube ? m.incl : 0, dt, 50, 11) || vivo; vivo = muelle(c.esc, m ? m.esc : 1, dt, 50, 12) || vivo;
    return vivo;
  };
  const posar = () => {
    let k = 0;
    for (const c of cartas) {
      let ola = 0, salto = 0, cabeceo = 0;
      if (olaT >= 0 && c.ola >= 0) {
        const s = olaT - c.ola, i = tramo(s, 0, 0.62), v = tramo(s, 1.75, 2.37);
        ola = Math.PI * (suave(i) + suave(v)); salto = (c.fila ? 0.86 : 0.64) * 4 * (i * (1 - i) + v * (1 - v)); cabeceo = 0.16 * (Math.sin(i * Math.PI) + Math.sin(v * Math.PI));
      }
      c.g.position.set(c.x.x, T / 2 - 0.045 + c.y.x + salto, c.z.x);
      c.g.rotation.set(c.incl.x + cabeceo, c.tuerce * (1 - c.y.x), c.giro.x + ola);
      c.g.scale.setScalar(c.esc.x);
      c.g.updateMatrixWorld();
      const gt = Math.cos(c.giro.x + ola);
      c.m.visible = gt < 0.5;
      cuerpos.setMatrixAt(k, c.g.matrixWorld); dorsos.setMatrixAt(k++, c.g.matrixWorld);
    }
    cuerpos.instanceMatrix.needsUpdate = dorsos.instanceMatrix.needsUpdate = true;
    const l = Math.max(0, luzJade.x);
    pareja().forEach((c, i) => { const q = brillos[i]; q.visible = l > 0.01; q.position.copy(c.g.position); q.rotation.copy(c.g.rotation); q.scale.copy(c.g.scale); });
    mHalo.opacity = l * 0.7; mFilo.opacity = Math.min(1, l * 1.5); mFilo.emissiveIntensity = l * 0.42;
  };
  const alEstado = () => { for (const c of cartas) { const m = c.meta || { x: c.casa[0], y: 0, z: c.casa[1], giro: 0, incl: 0, esc: 1 }; for (const k in m) { c[k].x = m[k]; c[k].v = 0; } } luzJade.x = metaLuz; };
  const fija = () => { cartas.forEach((c) => (c.meta = null)); const [a, c] = pareja(); arriba(a, -1, true); arriba(c, 1, true); metaLuz = 1; alEstado(); };
  alEstado();

  return {
    escena, camara,
    redim(w, h) {
      const as = w / h;
      alza = cotas(1.14 - (as - 0.85) * 0.5, 0.76, 1.16);
      // el reflejo del estudio gira con el picado: cruza la laca en diagonal en vez de velar una fila entera
      escena.environmentRotation.set(0.12 + (alza - 0.76) * 0.65, 0.5 + (alza - 0.76) * 0.9, 0);
      const ps = [], X = BW / 2 + 0.35, Z = BD / 2 + 0.35;
      for (const x of [-X, X]) for (const z of [-Z, Z]) ps.push([x, 0.2, z], [x * 0.98, -0.36, z * 0.98]);
      for (const x of [-1.9, 1.9]) ps.push([x, 1.2, -PZ - 0.35]);
      cam = encuadre(camara, ps, as, { alza, lleno: 0.9 });
      if (quieto && cam) fija();
    },
    actualizar(v, primera) { if (primera) { if (quieto) fija(); else reloj.en(0.7, () => { t = 0; }); } },
    puntero(x, y) { ix = cotas(x, -1, 1) * 0.13; iy = cotas(y, -1, 1) * -0.06; },
    arrastre(f, dx, dy, dt, ancho) {
      if (f === "inicio") { cogida = true; ix = iy = 0; } else if (f === "mueve") { orb.x = cotas(orb.x + (dx / (ancho || 300)) * -1.1, -0.34, 0.34); alz.x = cotas(alz.x + (dy / (ancho || 300)) * 0.6, -0.14, 0.12); orb.v = alz.v = 0; } else cogida = false;
    },
    pulsar() {
      if (quieto) { n++; fija(); vista.repintar(); return; }
      if (olaT >= 0) return;
      olaT = 0;
      // la pareja que está en el aire se queda arriba mientras la ola pasa por debajo
      for (const c of cartas) c.ola = c.meta || c.y.x > 0.05 ? -1 : (c.col + (2 - c.fila)) * 0.085;
      vista.alPasar({ tipo: "ola" });
    },
    paso(dt) {
      let vivo = false;
      if (!quieto) {
        if (!cogida) { vivo = muelle(orb, ix, dt, 40, 10) || vivo; vivo = muelle(alz, iy, dt, 40, 10) || vivo; } else vivo = true;
        if (t >= 0) { if (olaT < 0 || t < 2.6) t += dt; guion(); vivo = true; }
        if (olaT >= 0) { olaT += dt; if (olaT > 2.9) olaT = -1; vivo = true; }
        for (const c of cartas) if (olaT < 0 || c.ola < 0) vivo = mover(c, dt) || vivo;
        vivo = muelle(luzJade, metaLuz, dt, 70, 11) || vivo;
      }
      posar();
      if (cam) colocar(camara, cam.obj, cam.dist, orb.x, alza + alz.x);
      return vivo;
    },
    fuera() { reloj.parar(); },
  };
}
