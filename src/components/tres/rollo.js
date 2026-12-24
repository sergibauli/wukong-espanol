// v34 · Rollo de examen (卷): seda brocada por fuera, papel xuan por dentro, eje de laca con remates, cordón y etiqueta.
// El papel es una tira de verdad: lo que está en el rollo sigue una espiral y lo que sale se apoya en la mesa con el
// extremo aún curvado. Ejes: x = hacia donde se desenrolla, y = eje del rollo, z = sale de la mesa hacia quien mira.
// valores: { nivel, numero, titulo, tituloZh, abierto, sellado: null|{nota}, pose: "mesa"|"nicho" }
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage,
  ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera,
  PlaneGeometry, Scene, ShadowMaterial, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { muelle, suave, tramo } from "./motor.js";
import { alfaDe, desenfocar, lienzo, normales, respiro, ruido, textura } from "./relieve.js";
import { MUNDO, motivo, paisaje } from "./rolloDibujos.js";

const KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC","Songti SC","SimSun",serif', SERIF = '"Source Serif 4",Georgia,serif', SANS = '"Plus Jakarta Sans",system-ui,"PingFang SC","Microsoft YaHei",sans-serif';
const HAN = /[\u3400-\u9fff]/;
const LARGO = 4.78; // tira completa
const ORILLA = 0.44, PAPEL = 2.74, CENEFA = 0.15; // seda a la izquierda, papel, seda arriba y abajo
const PASO = 0.036, R0 = 0.11; // grueso aparente de cada vuelta y radio del eje
const O0 = -0.6, O1 = ORILLA + PAPEL + 0.2; // salida del papel: cerrado y abierto del todo
const NS = 230;
const radio = (u) => Math.sqrt(R0 * R0 + (Math.max(0, u) * PASO) / Math.PI);
const mezcla = (a, b, t) => a + (b - a) * t;
const Ro = radio(LARGO);

/** Brocado: fondo de sarga del color del nivel, dibujo de hilo de oro en relieve y rombos tono sobre tono. */
function brocado(nivel, S) {
  const cv = lienzo(S), x = cv.getContext("2d", { willReadFrequently: true });
  motivo(x, S, nivel);
  const oro = alfaDe(cv);
  x.clearRect(0, 0, S, S);
  x.strokeStyle = "#fff";
  x.lineWidth = S * 0.007;
  const q = S / 8;
  for (let i = -8; i <= 16; i++) { x.beginPath(); x.moveTo(i * q, 0); x.lineTo(i * q + S, S); x.moveTo(i * q, 0); x.lineTo(i * q - S, S); x.stroke(); }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc((i + 0.5) * q, (j + 0.5 ) * q + (i % 2 ? 0 : 0), S * 0.012, 0, 7); x.fill(); }
  x.fillStyle = "#fff";
  const tono = alfaDe(cv), borde = desenfocar(oro, S, S, S * 0.006, 2), nube = ruido(S, S, 4, 9, 4);
  const [base, clara, hilo] = [MUNDO[nivel].seda, MUNDO[nivel].clara, MUNDO[nivel].hilo].map((c) => new Color(c).convertLinearToSRGB()).map((c) => [c.r * 255, c.g * 255, c.b * 255]);
  const alt = new Float32Array(S * S), col = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4);
  for (let i = 0; i < alt.length; i++) {
    const px = i % S, py = (i / S) | 0, g = oro[i], t = tono[i] * (1 - g);
    const sarga = Math.sin(((px + py) * Math.PI * 2) / 4), pasada = Math.sin((py * Math.PI * 2) / 4) * 0.7 + Math.sin((px * Math.PI * 2) / 8 + (((py / 4) | 0) % 2) * Math.PI) * 0.3;
    alt[i] = borde[i] * 3.4 + t * 0.7 + (1 - g) * sarga * 0.34 + g * pasada * 0.42;
    const luz = 0.86 + nube[i] * 0.24 + (1 - g) * sarga * 0.05 + g * pasada * 0.13 - 0.42 * borde[i] * (1 - g);
    for (let c = 0; c < 3; c++) col[i * 4 + c] = Math.max(0, Math.min(255, (mezcla(mezcla(base[c], clara[c], t * 0.75), hilo[c], g)) * luz));
    col[i * 4 + 3] = orm[i * 4 + 3] = orm[i * 4] = 255;
    orm[i * 4 + 1] = 255 * mezcla(0.56 - t * 0.12, 0.36, g);
    orm[i * 4 + 2] = 255 * g * 0.82;
  }
  const o = { repetir: true, aniso: 8 }, mr = textura(orm, S, S, o);
  return new MeshPhysicalMaterial({
    map: textura(col, S, S, { ...o, srgb: true }), normalMap: textura(normales(alt, S, S), S, S, o), normalScale: new Vector2(1.1, 1.1), roughnessMap: mr, metalnessMap: mr, roughness: 1, metalness: 1,
    sheen: 0.55, sheenRoughness: 0.38, sheenColor: new Color(MUNDO[nivel].clara), envMapIntensity: 1.15, side: 2,
  });
}

/** Papel xuan con fibra de morera y pan de oro: color y altura. */
function papelBase(W, H, semilla) {
  const c = lienzo(W, H), x = c.getContext("2d"), d = x.createImageData(W, H), a = ruido(W, H, 5, semilla, 5);
  let s = 777 + semilla;
  const az = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < a.length; i++) {
    const py = (i / W) | 0, v = (a[i] - 0.5) * 30 - 4 + (az() - 0.5) * 8 + (py % 7 < 1 ? -3 : 0); // marca del tamiz de bambú
    d.data[i * 4] = 255 + v; d.data[i * 4 + 1] = 234 + v; d.data[i * 4 + 2] = 180 + v * 1.3; d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  const bulto = lienzo(W, H), b = bulto.getContext("2d");
  b.fillStyle = "#808080"; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) {
    const px = az() * W, py = az() * H, q = az() * 6.3, l = 8 + az() * 30, w = 0.5 + az() * 1.1, cl = az() > 0.45;
    for (const [k, e] of [[x, cl ? `rgba(255,252,240,${0.3 + az() * 0.4})` : `rgba(140,92,40,${0.16 + az() * 0.24})`], [b, "rgba(210,210,210,.5)"]]) {
      k.strokeStyle = e; k.lineWidth = w; k.beginPath(); k.moveTo(px, py);
      k.quadraticCurveTo(px + Math.cos(q) * l * 0.5, py + Math.sin(q) * l * 0.5, px + Math.cos(q + 0.8) * l, py + Math.sin(q + 0.8) * l); k.stroke();
    }
  }
  for (let i = 0; i < 120; i++) {
    const r = 1 + az() ** 2 * 6, px = az() * W, py = az() * H;
    x.fillStyle = `rgba(${205 + az() * 30},${155 + az() * 30},62,${0.3 + az() * 0.45})`;
    x.beginPath(); for (let k = 0; k < 5; k++) x.lineTo(px + Math.cos(k * 1.26 + r) * r * (0.4 + az()), py + Math.sin(k * 1.26 + r) * r * (0.4 + az())); x.fill();
  }
  return [c, bulto];
}

function partir(x, texto, ancho) {
  const trozos = HAN.test(texto) ? [...texto] : texto.split(" ").map((p, i) => (i ? " " + p : p)), r = [];
  let l = "";
  for (const p of trozos) { if (l && x.measureText(l + p).width > ancho) { r.push(l.trim()); l = p; } else l += p; }
  r.push(l.trim());
  return r;
}
function escribir(x, W, H, base, v) {
  const m = MUNDO[v.nivel];
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.drawImage(base, 0, 0);
  paisaje(x, W, H, v.nivel);
  // filete de oro pegado a la seda y marco fino
  x.strokeStyle = "#b98a2c"; x.lineWidth = 12; x.strokeRect(0, 0, W, H);
  x.strokeStyle = "#f4d58a"; x.lineWidth = 3; x.strokeRect(5, 5, W - 10, H - 10);
  x.strokeStyle = m.tinta; x.globalAlpha = 0.5; x.lineWidth = 2; x.strokeRect(24, 24, W - 48, H - 48); x.globalAlpha = 1;
  x.textBaseline = "alphabetic";
  // a la derecha, el número en grande y el sello debajo; el resto del papel es para el título
  const dx = W - 162, hayNumero = v.numero != null;
  x.textAlign = "center";
  if (hayNumero) {
    const n = String(v.numero).padStart(2, "0");
    let c = 216; x.font = `700 ${c}px Cinzel, Georgia, serif`;
    c = Math.min(c, (c * 236) / x.measureText(n).width);
    x.fillStyle = m.tinta; x.font = `700 ${c}px Cinzel, Georgia, serif`; x.fillText(n, dx, 74 + c * 0.72);
  }
  // sello rojo: el nivel o, si el examen está hecho, la nota
  const q = 132, sx = dx - q / 2, sy = H - 60 - q;
  x.save();
  x.translate(sx + q / 2, sy + q / 2); x.rotate(-0.05); x.translate(-q / 2, -q / 2);
  x.fillStyle = "#9a0c16"; x.globalAlpha = 0.95;
  x.beginPath(); x.roundRect(0, 0, q, q, 11); x.fill();
  x.fillStyle = "#fdf0d4"; x.strokeStyle = "#fdf0d4"; x.lineWidth = 3; x.beginPath(); x.roundRect(8, 8, q - 16, q - 16, 6); x.stroke();
  const nota = v.sellado ? (v.sellado.nota ?? "已考") : v.nivel;
  x.font = `700 62px ${HAN.test(nota) ? KAI : "Cinzel, Georgia, serif"}`;
  const an = x.measureText(nota).width;
  if (an > q - 28) x.font = x.font.replace("62px", `${(62 * (q - 28)) / an}px`);
  x.fillText(nota, q / 2, q / 2 + 22);
  x.restore();
  // título: lo más grande que quepa en tres líneas, centrado en alto con su traducción
  const ix = 88, ancho = W - ix - 304;
  x.textAlign = "left";
  let t = 136, ls, z = v.tituloZh ? 92 : 0;
  for (; t > 44; t -= 3) { x.font = `700 ${t}px ${SERIF}`; ls = partir(x, v.titulo || "", ancho); if (ls.length <= 3 && ls.length * t * 1.02 <= 360 && ls.every((l) => x.measureText(l).width <= ancho)) break; }
  x.font = `700 ${z}px ${KAI}`;
  while (z > 44 && x.measureText(v.tituloZh).width > ancho) x.font = `700 ${(z -= 3)}px ${KAI}`;
  const alto = ls.length * t * 1.02 + (z ? z * 1.3 : 0);
  let y = (H - alto) / 2 - t * 0.2;
  x.fillStyle = "#24140d"; x.font = `700 ${t}px ${SERIF}`;
  for (const l of ls) { y += t * 1.02; x.fillText(l, ix, y); }
  if (z) { x.fillStyle = "#8f0c18"; x.font = `700 ${z}px ${KAI}`; x.fillText(v.tituloZh, ix, y + z * 1.32); }
}

function etiquetaPintada(cv, v) {
  const x = cv.getContext("2d"), W = cv.width, H = cv.height, m = MUNDO[v.nivel];
  x.fillStyle = "#f7e8c4"; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(150,105,50,${0.05 + (i % 5) * 0.02})`; x.beginPath(); x.moveTo((i * 53) % W, 0); x.lineTo(((i * 53) % W) + 5, H); x.stroke(); }
  x.strokeStyle = "#a80f1c"; x.lineWidth = 5; x.strokeRect(17, 17, W - 34, H - 34);
  x.lineWidth = 1.5; x.strokeRect(26, 26, W - 52, H - 52);
  x.textAlign = "center"; x.fillStyle = m.tinta;
  const n = v.numero != null ? String(v.numero).padStart(2, "0") : v.nivel;
  let t = 118; x.font = `700 ${t}px Cinzel, Georgia, serif`;
  const an = x.measureText(n).width; if (an > W - 70) x.font = `700 ${(t *= (W - 70) / an)}px Cinzel, Georgia, serif`;
  x.fillText(n, W / 2, 200);
  x.fillStyle = "#a80f1c"; x.fillRect(W / 2 - 34, 226, 68, 3);
  x.fillStyle = "#2b1a12"; const zh = [...(v.numero != null ? "试卷" : (v.tituloZh || "试卷").replace(/级$/, ""))].slice(0, 2); x.font = `700 82px ${KAI}`;
  zh.forEach((c, i) => x.fillText(c, W / 2, 320 + i * 94));
}

export default async function crearRollo(vista, ini) {
  const quieto = vista.quieto, nicho = ini.pose === "nicho", nivel = ini.nivel, mundo = MUNDO[nivel];
  // en un nicho muy estrecho (móvil) el rollo es más largo, para llenarlo
  const as0 = vista.canvas.width / vista.canvas.height, ANCHO = nicho && as0 < 0.3 ? Math.max(1.9, Math.min(2.75, 0.68 / as0 - 0.95)) : 2;
  const FILAS = [0, 0.4, 0.8, 1].map((k) => -ANCHO / 2 + CENEFA * k).concat(Array.from({ length: 9 }, (_, i) => -ANCHO / 2 + CENEFA + ((ANCHO - 2 * CENEFA) * (i + 1)) / 10), [0, 0.2, 0.6, 1].map((k) => ANCHO / 2 - CENEFA * (1 - k)));
  const NF = FILAS.length;
  if (document.fonts) await Promise.all(["700 60px Cinzel", `700 60px ${SERIF}`, `600 30px ${SANS}`].map((f) => document.fonts.load(f).catch(() => {})));
  const escena = new Scene(), camara = new PerspectiveCamera(24, 1.4, 0.1, 60);
  escena.environmentIntensity = 0.62;
  const luz = new DirectionalLight("#fff0d8", 2.7);
  luz.position.set(-2.7, 3.1, 6.4);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, nicho ? { left: -1.2, right: 1.2, top: 1.8, bottom: -1.8 } : { left: -2.7, right: 2.7, top: 2.2, bottom: -2.2 }, { near: 1, far: 14 });
  luz.shadow.radius = 4;
  luz.shadow.bias = -0.0008;
  luz.shadow.normalBias = 0.018;
  escena.add(luz);
  const filo = new DirectionalLight("#cfe0ff", 0.7);
  filo.position.set(5, 1.5, 2.4);
  escena.add(filo);
  const mesa = new Group(), rollo = new Group();
  mesa.add(rollo);
  escena.add(mesa);
  const suelo = new Mesh(new PlaneGeometry(14, 10), new ShadowMaterial({ opacity: 0.42, color: "#1d0a06" }));
  suelo.receiveShadow = true;
  mesa.add(suelo);

  const mSeda = brocado(nivel, (vista.px || 400) > 300 ? 512 : 256);
  await respiro();
  const PW = 1024, PH = Math.round((PW * (ANCHO - 2 * CENEFA)) / PAPEL);
  let hoja = null; // el papel solo se fabrica si se va a abrir
  const mPapel = new MeshStandardMaterial({ color: "#f6e7c6", roughness: 0.9, envMapIntensity: 0.62, side: 2 });
  const fabricarPapel = () => {
    const [base, bulto] = papelBase(PW, PH, 3 + nivel.charCodeAt(0) + +nivel[1]), cv = lienzo(PW, PH), t = new CanvasTexture(cv), b = new CanvasTexture(bulto);
    t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.channel = b.channel = 1;
    mPapel.map = t; mPapel.bumpMap = b; mPapel.bumpScale = 2.4; mPapel.emissiveMap = t; mPapel.emissive.set("#fff3dc"); mPapel.emissiveIntensity = 0.2; mPapel.color.set("#fff"); mPapel.needsUpdate = true;
    hoja = { base, cv, x: cv.getContext("2d"), t };
  };

  // --- la tira: dos caras (papel y seda) con canto ---
  const NC = NS + 1, NV = NC * NF * 2, pos = new Float32Array(NV * 3), uv = new Float32Array(NV * 2), uv1 = new Float32Array(NV * 2), ind = [[], []];
  const deS = Float32Array.from({ length: NC }, (_, i) => (LARGO * i) / NS);
  const cA = Math.round((ORILLA / LARGO) * NS), cB = Math.round(((ORILLA + PAPEL) / LARGO) * NS);
  deS[cA] = ORILLA; deS[cB] = ORILLA + PAPEL;
  for (let i = 0; i < NC; i++) for (let j = 0; j < NF; j++) for (let c = 0; c < 2; c++) {
    const k = (i * NF + j) * 2 + c;
    uv[k * 2] = deS[i] / 0.74 + 0.2; uv[k * 2 + 1] = FILAS[j] / 0.74 + 0.5;
    uv1[k * 2] = (deS[i] - ORILLA) / PAPEL; uv1[k * 2 + 1] = (FILAS[j] + ANCHO / 2 - CENEFA) / (ANCHO - 2 * CENEFA);
  }
  for (let i = 0; i < NS; i++) {
    for (let j = 0; j < NF - 1; j++) {
      const a = (i * NF + j) * 2, b = a + NF * 2, dentro = i >= cA && i < cB && j >= 3 && j < NF - 4;
      ind[dentro ? 0 : 1].push(a, b, a + 2, a + 2, b, b + 2);
      ind[1].push(a + 1, a + 3, b + 1, a + 3, b + 3, b + 1);
    }
    for (const j of [0, NF - 1]) { const a = (i * NF + j) * 2, b = a + NF * 2; ind[0].push(...(j ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); }
  }
  const gTira = new BufferGeometry(), aPos = new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage);
  gTira.setAttribute("position", aPos);
  gTira.setAttribute("uv", new BufferAttribute(uv, 2));
  gTira.setAttribute("uv1", new BufferAttribute(uv1, 2));
  gTira.setIndex([...ind[0], ...ind[1]]);
  gTira.addGroup(0, ind[0].length, 0);
  gTira.addGroup(ind[0].length, ind[1].length, 1);
  const tira = new Mesh(gTira, [mPapel, mSeda]);
  tira.frustumCulled = false;
  rollo.add(tira);

  // --- eje de laca y remates ---
  const mLaca = new MeshPhysicalMaterial({ color: "#2a0508", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
  const mOro = new MeshStandardMaterial({ color: "#f0bd5a", metalness: 1, roughness: 0.27 });
  const mRemate = mundo.jade
    ? new MeshPhysicalMaterial({ color: mundo.remate, roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.1, sheen: 0.7, sheenColor: new Color("#dff5e4"), envMapIntensity: 1.1 })
    : new MeshStandardMaterial({ color: mundo.remate, metalness: 1, roughness: 0.34, envMapIntensity: 1.2 });
  const torno = (pts, seg = 48) => new LatheGeometry(pts.map(([r, h]) => new Vector2(r, h)), seg);
  const LE = ANCHO + 0.1;
  const eje = new Group();
  eje.add(new Mesh(new CylinderGeometry(R0 * 0.97, R0 * 0.97, LE, 32), mLaca));
  const bulbo = torno([[0.1, 0], [0.128, 0.018], [0.15, 0.055], [0.156, 0.1], [0.146, 0.15], [0.118, 0.192], [0.086, 0.214]], 72);
  { // gajos de loto tallados en el remate
    const p = bulbo.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), h = p.getY(i) / 0.214, k = 1 - 0.12 * Math.pow(Math.abs(Math.cos(a * 5)), 5) * Math.sin(h * Math.PI); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    bulbo.computeVertexNormals();
  }
  const oros = [torno([[0.1, -0.05], [0.135, -0.048], [0.144, -0.034], [0.135, -0.02], [0.118, -0.012], [0.13, 0.002], [0.118, 0.014]]), torno([[0.092, 0.206], [0.1, 0.218], [0.09, 0.232], [0.06, 0.238], [0.045, 0.252], [0.052, 0.272], [0.036, 0.296], [0.001, 0.306]])];
  const dos = (gs) => { const a = mergeGeometries(gs.map((g) => g.clone())), b = a.clone(); a.translate(0, LE / 2, 0); b.rotateX(Math.PI); b.translate(0, -LE / 2, 0); return mergeGeometries([a, b]); };
  eje.add(new Mesh(dos([bulbo]), mRemate), new Mesh(dos(oros), mOro));
  // varilla del extremo, con sus casquillos y argollas
  const varilla = new Group();
  varilla.add(new Mesh(new CylinderGeometry(0.042, 0.042, ANCHO + 0.05, 20), mLaca));
  const casq = torno([[0.046, -0.07], [0.056, -0.066], [0.056, 0.0], [0.05, 0.012], [0.058, 0.024], [0.04, 0.05], [0.001, 0.06]], 24), cb = casq.clone().rotateX(Math.PI);
  casq.translate(0, ANCHO / 2 + 0.03, 0); cb.translate(0, -ANCHO / 2 - 0.03, 0);
  const anillas = [-0.09, 0, 0.09].map((y) => new TorusGeometry(0.047, 0.011, 8, 24).rotateX(Math.PI / 2).translate(0, y, 0));
  varilla.add(new Mesh(mergeGeometries([casq, cb, ...anillas]), mOro));
  rollo.add(eje, varilla);
  await respiro();

  // --- cordón trenzado ---
  const n = 64, altC = new Float32Array(n * n), colC = new Uint8Array(n * n * 4), hc = new Color(mundo.cordon).convertLinearToSRGB();
  for (let i = 0; i < altC.length; i++) {
    const h = Math.abs(Math.sin((((i % n) + ((i / n) | 0)) / n) * Math.PI * 2)); altC[i] = h * 6;
    [hc.r, hc.g, hc.b].forEach((q, c) => (colC[i * 4 + c] = 255 * q * (0.34 + 0.66 * h))); colC[i * 4 + 3] = 255;
  }
  const trenza = (rx, ry) => { const m = textura(colC, n, n, { srgb: true, repetir: true }), k = textura(normales(altC, n, n), n, n, { repetir: true }); m.repeat.set(rx, ry); k.repeat.set(rx, ry); return new MeshStandardMaterial({ map: m, normalMap: k, roughness: 0.46 }); };
  const mCordon = trenza(46, 1), mBorla = trenza(9, 0.4);
  const MC = 120, LADOS = 8, GC = 0.021, gCord = new TubeGeometry(new CatmullRomCurve3([new Vector3(), new Vector3(0, 1, 0)]), MC - 1, GC, LADOS);
  gCord.attributes.position.setUsage(DynamicDrawUsage);
  const cordon = new Mesh(gCord, mCordon);
  cordon.frustumCulled = false;
  const pc = Array.from({ length: MC }, () => new Vector3()), tt = new Vector3(), nn = new Vector3(), bb = new Vector3(), arriba = new Vector3(0, 0, 1);
  const VUELTAS = 3.0;
  // cómo queda el cordón suelto, medido desde la varilla: una lazada por fuera y vuelta sobre la orilla de seda
  const tendido = new CatmullRomCurve3([[0, 0.02], [-0.15, 0.1], [-0.3, 0.3], [-0.27, 0.56], [-0.08, 0.66], [0.1, 0.55], [0.17, 0.4], [0.11, 0.28], [0.17, 0.16]].map(([x, y]) => new Vector3(x, y, 0)));
  // lazo de mariposa, plano sobre el rollo
  const lazo = new Group();
  const ala = (m) => { const v = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * Math.PI * 2, r = Math.sin(a / 2); v.push(new Vector3(m * (0.02 + 0.2 * r * r * (1 - 0.12 * Math.cos(a))), 0.02 + 0.085 * Math.sin(a) * r + m * 0.0, 0.028 + 0.035 * r)); } return new TubeGeometry(new CatmullRomCurve3(v), 44, GC, 8); };
  const punta = (m) => new TubeGeometry(new CatmullRomCurve3([[0, 0, 0.03], [m * 0.05, -0.08, 0.04], [m * 0.1, -0.17, 0.02], [m * 0.095, -0.27, 0.012]].map((v) => new Vector3(...v))), 20, GC * 0.9, 8);
  const alas = [ala(1), ala(-1), punta(1.2), punta(-1.35)].map((g) => { const m = new Mesh(g, mCordon); lazo.add(m); return m; });
  const nudo = new Mesh(new SphereGeometry(0.05, 18, 14), mCordon); nudo.scale.set(1.15, 0.9, 0.85); nudo.position.z = 0.04; lazo.add(nudo);
  rollo.add(cordon, lazo);

  // --- etiqueta colgante con cuenta y borla ---
  const etiqueta = new Group(), EW = 0.36, EH = 0.7, sh = new Shape(), ch = 0.055;
  sh.moveTo(-EW / 2 + ch, 0); sh.lineTo(EW / 2 - ch, 0); sh.lineTo(EW / 2, -ch); sh.lineTo(EW / 2, -EH + ch); sh.lineTo(EW / 2 - ch, -EH); sh.lineTo(-EW / 2 + ch, -EH); sh.lineTo(-EW / 2, -EH + ch); sh.lineTo(-EW / 2, -ch); sh.closePath();
  const gEt = new ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.006, bevelSegments: 2 }), ue = gEt.attributes.uv, pe = gEt.attributes.position;
  for (let i = 0; i < ue.count; i++) ue.setXY(i, pe.getX(i) / EW + 0.5, 1 + pe.getY(i) / EH);
  const cvE = lienzo(256, 498), tE = new CanvasTexture(cvE); tE.colorSpace = SRGBColorSpace; tE.anisotropy = 8;
  const placa = new Mesh(gEt, [new MeshPhysicalMaterial({ map: tE, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.7 }), mOro]);
  placa.position.y = -0.1;
  const cuenta = new Mesh(new SphereGeometry(0.043, 20, 14), mRemate); cuenta.position.set(0, -0.045, 0.012);
  const gorro = new Mesh(torno([[0.012, 0.05], [0.03, 0.045], [0.038, 0.02], [0.034, 0], [0.042, -0.012], [0.03, -0.02]], 24), mOro); gorro.position.set(0, -EH - 0.155, 0.02);
  const borla = new Mesh(torno([[0.0, -0.3], [0.05, -0.3], [0.062, -0.29], [0.052, -0.18], [0.043, -0.09], [0.036, -0.03], [0.03, 0]], 26), mBorla); borla.position.set(0, -EH - 0.17, 0.02); borla.scale.z = 0.7;
  const tallo = new Mesh(new CylinderGeometry(0.009, 0.009, 0.09, 8), mCordon); tallo.position.set(0, -EH - 0.105, 0.012);
  etiqueta.add(placa, cuenta, gorro, borla, tallo);
  rollo.add(etiqueta);
  rollo.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

  // sombra de contacto bajo el rollo
  const cs = lienzo(64, 128), xs = cs.getContext("2d"), dc = xs.createImageData(64, 128);
  for (let i = 0; i < 64 * 128; i++) { const a = Math.abs(((i % 64) + 0.5) / 32 - 1), b = Math.abs((((i / 64) | 0) + 0.5) / 64 - 1); dc.data.set([20, 6, 4, 215 * (1 - suave(a)) ** 1.6 * (1 - suave(tramo(b, 0.72, 1)))], i * 4); }
  xs.putImageData(dc, 0, 0);
  const contacto = new Mesh(new PlaneGeometry(1, ANCHO + 0.3), new MeshBasicMaterial({ map: new CanvasTexture(cs), transparent: true, depthWrite: false, toneMapped: false }));
  contacto.position.z = 0.022;
  rollo.add(contacto);

  // --- estado ---
  let meta = ini, clave = null, abre = 0, suelta = 0, lado = 0, saliendo = 0, sentido = 1, espera = nicho ? 0 : 0.45, primera = true;
  const vibra = { x: 0, v: 0 }, orx = { x: 0, v: 0 }, ory = { x: 0, v: 0 }, balance = { x: 0, v: 0 }, alza = { x: 0, v: 0 };
  let px = 0, py = 0, cogida = false, tira0 = 0, encima = 0, tiempo = 0;
  const firma = (v) => JSON.stringify([v.numero, v.titulo, v.tituloZh, v.sellado]);
  let pintadaPapel = null, antes = performance.now();
  const pintar = () => { etiquetaPintada(cvE, meta); tE.needsUpdate = true; clave = firma(meta); tapaNumero = +meta.numero || 0; if (hoja || !nicho || meta.abierto) pintarHoja(); };
  let tapaNumero = 0;
  const pintarHoja = () => { if (!hoja) fabricarPapel(); escribir(hoja.x, PW, PH, hoja.base, meta); hoja.t.needsUpdate = true; pintadaPapel = clave; };

  const xs2 = new Float32Array(NC), zs = new Float32Array(NC), fin = new Vector3();
  function forma() {
    const p = suave(abre), o = mezcla(O0, O1, p), w = LARGO - Math.max(0, o), R = radio(w), beta = o < 0 ? -o / Ro : 0;
    const cx = mezcla(0, 1.62, p), xL = cx - Math.max(0, o), cz = R + 0.012, fw = (2 * Math.PI * (R - R0)) / PASO;
    // extremo libre: conserva la curva del rollo y se va aplanando
    const l = Math.min(1.25, Math.max(0, o)), giroFin = mezcla(3.3, 0.74, suave(tramo(abre, 0.05, 0.95))) + vibra.x * 0.5, kap = l > 0.001 ? Math.min(giroFin * 2, l / 0.13) / l : 0;
    let i0 = 0;
    while (i0 < NC && deS[i0] < l) i0++;
    let x = xL + l, z = 0.014, ps = 0, prev = l;
    let vx = 0, vz = 0;
    for (let i = Math.min(i0, NC) - 1; i >= 0; i--) {
      const ds = prev - deS[i], sm = (prev + deS[i]) / 2; ps = (kap * (l - sm) ** 2) / (2 * l);
      x -= Math.cos(ps) * ds; z += Math.sin(ps) * ds; xs2[i] = x; zs[i] = z; prev = deS[i];
    }
    for (let i = i0; i < NC; i++) {
      const s = deS[i];
      if (s <= o) { xs2[i] = xL + s; zs[i] = 0.014; continue; }
      const u = LARGO - s, r = radio(u), a = -Math.PI / 2 - beta + fw - (2 * Math.PI * (r - R0)) / PASO;
      xs2[i] = cx + Math.cos(a) * r; zs[i] = cz + Math.sin(a) * r;
    }
    for (let i = 0; i < NC; i++) {
      const a = Math.max(0, i - 1), b = Math.min(NS, i + 1); let tx = xs2[b] - xs2[a], tz = zs[b] - zs[a]; const q = Math.hypot(tx, tz) || 1; tx /= q; tz /= q;
      const s = deS[i], plano = s < o ? Math.min(1, (o - s) / 0.4) * Math.min(1, s / 0.3) : 0;
      for (let j = 0; j < NF; j++) {
        const y = FILAS[j], e = y / (ANCHO / 2), onda = plano * (0.016 * e * e * (1 + Math.sin(s * 3.1 + e * 1.3)) + 0.007 * (1 + Math.sin(s * 2.2 - e * 2.4 + 1)) + 0.05 * vibra.x * Math.sin(s * 4 - tiempo * 9));
        for (let c = 0; c < 2; c++) {
          const k = ((i * NF + j) * 2 + c) * 3, g = c ? -0.005 : 0.005; // cara de papel hacia dentro del rollo
          pos[k] = xs2[i] - tz * g; pos[k + 1] = y; pos[k + 2] = Math.max(0.003 + (c ? 0 : 0.006), zs[i] + tx * g + Math.max(0, onda));
        }
      }
    }
    aPos.needsUpdate = true;
    gTira.computeVertexNormals();
    gTira.computeBoundingSphere();
    eje.position.set(cx, 0, cz);
    eje.rotation.y = -(fw - beta);
    contacto.position.x = cx; contacto.scale.x = R * 3.4;
    vx = xs2[0]; vz = zs[0];
    varilla.position.set(vx, 0, Math.max(0.05, vz));
    if (o < 0) { const a = -Math.PI / 2 - beta; varilla.position.set(cx + Math.cos(a) * (R + 0.004), 0, cz + Math.sin(a) * (R + 0.004)); }
    // cordón: enrollado ↔ tendido junto a la varilla, soltándose desde la punta
    const h = quieto ? suelta : suelta, Rc = Ro + 0.026, cv = varilla.position, fuera = 0.72 * (1 - suave(tramo(o, 0, 0.75))); // aún cerrado, el cordón cae a la izquierda, sobre la mesa
    for (let i = 0; i < MC; i++) {
      const q = i / (MC - 1), a = Math.PI / 2 - VUELTAS * Math.PI * 2 * (1 - q), k = suave(tramo(h, 0.18 + 0.5 * (1 - q) * 0.9, 0.5 + 0.5 * (1 - q)));
      const ex = Math.cos(a) * Rc, ez = Ro + 0.012 + Math.sin(a) * Rc, ey = 0.085 - 0.17 * q + (q > 0.985 ? 0.0 : 0);
      tendido.getPoint(q, tt);
      const lx = cv.x + tt.x - fuera * q, ly = tt.y, sobre = mezcla(altura(lx) + 0.034, cv.z + 0.05, Math.max(0, 1 - q * 5)), mesaZ = mezcla(cv.z, 0.03, Math.min(1, q * 5)), lz = lx > cv.x + 0.02 ? sobre : q < 0.35 ? mesaZ : mezcla(mesaZ, cv.z + 0.05, tramo(lx - cv.x, -0.13, 0.02));
      const aire = Math.sin(k * Math.PI) * (0.34 + 0.3 * q);
      pc[i].set(mezcla(ex + (cx), lx, k) - aire * 0.4 * Math.cos(a), mezcla(ey, ly, k) + aire * 0.16 * Math.sin(a * 0.5), mezcla(ez, lz, k) + aire * (ez > Ro ? 0.8 : 0.25));
      if (k > 0 && k < 1) { const d = Math.hypot(pc[i].x - cx, pc[i].z - cz), m = R + 0.028; if (d < m && d > 0.001) { pc[i].x = cx + ((pc[i].x - cx) / d) * m; pc[i].z = cz + ((pc[i].z - cz) / d) * m; } }
      pc[i].z = Math.max(0.024, pc[i].z);
    }
    const gp = gCord.attributes.position, gn = gCord.attributes.normal;
    for (let i = 0; i < MC; i++) {
      tt.subVectors(pc[Math.min(MC - 1, i + 1)], pc[Math.max(0, i - 1)]).normalize();
      bb.crossVectors(tt, Math.abs(tt.z) > 0.93 ? arriba.set(0, 1, 0) : arriba.set(0, 0, 1)).normalize(); nn.crossVectors(bb, tt);
      for (let j = 0; j <= LADOS; j++) {
        const a = (j / LADOS) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = i * (LADOS + 1) + j, X = nn.x * c + bb.x * s, Y = nn.y * c + bb.y * s, Z = nn.z * c + bb.z * s;
        gn.setXYZ(k, X, Y, Z); gp.setXYZ(k, pc[i].x + X * GC, pc[i].y + Y * GC, pc[i].z + Z * GC);
      }
    }
    gp.needsUpdate = gn.needsUpdate = true;
    // el lazo se deshace tirando de las puntas
    const d = suave(tramo(h, 0, 0.3));
    lazo.visible = d < 0.99;
    lazo.position.set(cx, -0.03, Ro * 2 + 0.03);
    alas[0].scale.setScalar(Math.max(0.02, 1 - d)); alas[1].scale.setScalar(Math.max(0.02, 1 - tramo(d, 0.2, 1)));
    alas[2].scale.set(1 + d * 0.6, 1 - d * 0.7, 1); alas[3].scale.set(1 + d * 0.6, 1 - d * 0.7, 1); nudo.scale.set(1.15 * (1 - d * 0.8), 0.9 * (1 - d * 0.8), 0.85);
    // la etiqueta cuelga del nudo; suelta, descansa sobre la orilla de seda
    const kE = suave(tramo(h, 0.16, 0.62)); fin.copy(pc[MC - 1]);
    etiqueta.position.set(mezcla(cx, fin.x, kE), mezcla(-0.1, fin.y, kE), mezcla(Ro * 2 + 0.05, (p > 0.02 ? (altura(fin.x - 0.17) + altura(fin.x + 0.17)) / 2 : 0.014) + 0.034, kE) + Math.sin(kE * Math.PI) * 0.25);
    etiqueta.rotation.set(mezcla(0, 0.05, kE), mezcla(0, Math.max(-0.2, Math.min(0.9, Math.atan2(altura(fin.x - 0.17) - altura(fin.x + 0.17), 0.34))) * p, kE), balance.x + mezcla(0, -0.04, kE));
    etiqueta.scale.setScalar(mezcla(1, 0.84, kE * p));
  }
  // alto del papel tendido en x (el extremo está curvado)
  function altura(x) { let z = 0.014; for (let i = 0; i < 60; i++) { const a = xs2[i], b = xs2[i + 1]; if ((a <= x && b >= x) || (a >= x && b <= x)) z = Math.max(z, mezcla(zs[i], zs[i + 1], (x - a) / (b - a || 1))); } return z; }
  function encuadre() {
    const p = suave(abre), as = camara.aspect, tan = Math.tan((camara.fov * Math.PI) / 360);
    const alto = nicho ? ANCHO + 0.86 : 2.8, ancho = nicho ? 0.68 : mezcla(1.6, 4.12, p), dA = alto / (2 * tan), dB = ancho / (2 * tan * as);
    const d = Math.max(dA, dB) + (nicho ? 0.35 : 0.2), inc = (nicho ? 0.1 : mezcla(0.42, 0.44, p)) + ory.x;
    mesa.rotation.set(0, orx.x, nicho ? 0 : mezcla(-0.26, 0, p));
    camara.position.set(nicho ? 0 : -0.06 * p, -Math.sin(inc) * d, Math.cos(inc) * d);
    camara.up.set(0, 1, 0);
    camara.lookAt(nicho ? 0 : -0.06 * p, nicho ? 0 : 0.03, 0.12);
    const v = 2 * tan * d * as; // ancho visible: por ahí salen y entran los rollos
    rollo.position.x = lado * (v / 2 + 0.7) + tira0; rollo.position.z = alza.x * 0.45;
    rollo.rotation.z = lado * -0.35;
  }
  const hacia = (a, b, v) => (a < b ? Math.min(b, a + v) : Math.max(b, a - v));

  return {
    escena, camara,
    redim() {},
    actualizar(v) {
      meta = v;
      const k = firma(v);
      if (primera || quieto) {
        pintar(); primera = false;
        if (quieto) { abre = v.abierto ? 1 : 0; suelta = v.abierto ? 1 : 0; forma(); encuadre(); }
      } else if (k !== clave && !saliendo) sentido = (+v.numero || 0) >= tapaNumero ? 1 : -1;
      if (v.abierto && pintadaPapel !== clave && k === clave) pintarHoja();
      vista.repintar();
    },
    puntero(x, y) { px = Math.max(-1, Math.min(1, x)); py = Math.max(-1, Math.min(1, y)); encima = x || y ? 1 : 0; },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "inicio") { cogida = true; px = py = 0; }
      else if (fase === "mueve") { tira0 = Math.max(-0.9, Math.min(0.9, tira0 + (dx / (ancho || 300)) * 3)); balance.v += dx * 0.03; }
      else { cogida = false; if (Math.abs(tira0) > 0.4 && !nicho) vista.alPasar(tira0 < 0 ? 1 : -1); }
    },
    pulsar() { balance.v += 2.2; },
    paso(dt) {
      if (quieto) { forma(); encuadre(); return false; }
      // en un equipo lento el motor recorta dt a 50 ms: se recupera el tiempo real para que abrir el rollo no se eternice
      const ahora = performance.now();
      if (dt >= 0.05) dt = Math.max(dt, Math.min(0.3, (ahora - antes) / 1000));
      antes = ahora;
      let vivo = false;
      tiempo += dt;
      const cambio = firma(meta) !== clave, quiereAbrir = meta.abierto && !cambio && !saliendo && lado === 0, quiereSuelto = quiereAbrir || abre > 0;
      if (espera > 0) { espera -= dt; vivo = true; }
      else {
        const a0 = abre, s0 = suelta, prisa = cambio ? 1.9 : 1;
        if (quiereAbrir ? suelta > 0.62 : true) abre = hacia(abre, quiereAbrir ? 1 : 0, (dt / (quiereAbrir ? 1.1 : 0.7)) * prisa);
        if (abre === 0 || quiereAbrir) suelta = hacia(suelta, quiereSuelto ? 1 : 0, (dt / 0.85) * (quiereSuelto ? 1 : 1.7 * prisa));
        if (abre === 1 && a0 < 1) vibra.v = -5;
        if (a0 !== abre || s0 !== suelta) vivo = true;
        if (cambio && abre === 0 && suelta < 0.45) saliendo = 1;
        if (saliendo) {
          vivo = true;
          lado = hacia(lado, saliendo === 1 ? -sentido : 0, dt / (saliendo === 1 ? 0.24 : 0.34));
          if (saliendo === 1 && lado === -sentido) { pintar(); lado = sentido; saliendo = 2; suelta = 0; balance.v = 5 * sentido; }
          else if (saliendo === 2 && lado === 0) saliendo = 0;
        }
      }
      if (!cogida) { const q = { x: tira0, v: 0 }; if (Math.abs(tira0) > 0.001) { tira0 = q.x * Math.exp(-dt * 11); vivo = true; } else tira0 = 0; } else vivo = true;
      vivo = muelle(vibra, 0, dt, 60, 7) || vivo;
      vivo = muelle(orx, px * (nicho ? 0.3 : 0.1), dt, 40, 10) || vivo;
      vivo = muelle(ory, py * -0.06, dt, 40, 10) || vivo;
      vivo = muelle(balance, nicho ? -px * 0.08 : 0, dt, 46, 3.6) || vivo;
      vivo = muelle(alza, nicho ? encima : 0, dt, 70, 11) || vivo;
      forma(); encuadre();
      return vivo;
    },
  };
}
