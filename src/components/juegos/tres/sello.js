// v34 · Ficha monumental del juego: placa de laca roja tallada (剔红) entre dos cantos de oro, con su carácter en relieve, sobre peana giratoria.
// valores: { modo, texto: "谜" | "UNO"… (1–4 caracteres) }. Se talla de nuevo si cambia el texto.
import { ExtrudeGeometry, Float32BufferAttribute, BufferGeometry, Group, LatheGeometry, PerspectiveCamera, PointLight, Scene, Shape, SphereGeometry, Vector2, InstancedMesh, Object3D } from "three";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido } from "../../tres/relieve.js";
import {
  TAU, cargarFuentes, encuadrar, greca, halo, letrero, luzPrincipal, malla, matLaca, matMadera, matPbr, mezcla, nube, oro, oroVivo, pbr, pon, relieveDe, repite, rincones, sueloSombra, texHalo, tope, uvCaja,
} from "./utiles-demo.js";

const AN = 1.86, AL = 1.86, CY = 1.46, MU = 0.17; // placa y su centro
const FW = 1.66, FH = 1.66; // cara tallada

/** Contorno con las esquinas en arco entrante (委角). */
function contorno(w, h, n, f = new Shape()) {
  const a = w / 2, b = h / 2, r = n;
  f.moveTo(-a + r, -b); f.lineTo(a - r, -b); f.absarc(a, -b, r, Math.PI, Math.PI / 2, true); f.lineTo(a, b - r); f.absarc(a, b, r, Math.PI * 1.5, Math.PI, true);
  f.lineTo(-a + r, b); f.absarc(-a, b, r, 0, -Math.PI / 2, true); f.lineTo(-a, -b + r); f.absarc(-a, -b, r, Math.PI / 2, 0, true);
  return f;
}
const placa = (w, h, n, z, g, b) => uvCaja(pon(new ExtrudeGeometry(contorno(w - b * 2, h - b * 2, n), { depth: g - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 10 }), [0, 0, z + b]), 0.7);

/** Fondo del 剔红: retícula de rombos con flor, casi sin contraste para que el carácter mande. */
function reticula(x, S, k) {
  const p = 0.06 * k; x.lineWidth = 0.007 * k;
  for (let i = -S; i < S * 2; i += p) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.moveTo(i, 0); x.lineTo(i - S, S); x.stroke(); }
  for (let y = 0, f = 0; y < S + p; y += p / 2, f++) for (let q = f % 2 ? p / 2 : 0; q < S + p; q += p) {
    for (let j = 0; j < 4; j++) { const a = j * TAU / 4; x.beginPath(); x.ellipse(q + Math.cos(a) * p * 0.1, y + Math.sin(a) * p * 0.1 , p * 0.085, p * 0.06, a, 0, TAU); x.fill(); }
  }
}

function cara(S, texto) {
  const k = S / FW, C = S / 2, mk = () => { const c = lienzo(S), x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = x.strokeStyle = "#fff"; return [c, x]; };
  const [cf, xf] = mk(), [co, xo] = mk();
  // marco de greca entre dos filetes
  const m = 0.1 * k, an = 0.082 * k, L = S - 2 * m;
  xo.lineWidth = 0.013 * k;
  const e = m + an; // la greca deja libres las esquinas, donde van cuatro nubes
  const n = 15, dl = L - 2 * (0.24 * k);
  for (const [g, s] of [[m, 1], [S - m, -1]]) {
    xo.save(); xo.translate(m + 0.24 * k, g); xo.scale(1, s); greca(xo, 0, 0, dl, an, n); xo.restore();
    xo.save(); xo.translate(g, m + 0.24 * k); xo.scale(s, 1); greca(xo, 0, 0, dl, an, n, true); xo.restore();
  }
  xo.lineWidth = 0.014 * k;
  const h = e + 0.036 * k; xo.save(); xo.translate(C, C); xo.beginPath();
  const q = C - h, r = 0.2 * k;
  xo.moveTo(-q + r, -q); xo.lineTo(q - r, -q); xo.arc(q, -q, r, Math.PI, Math.PI / 2, true); xo.lineTo(q, q - r); xo.arc(q, q, r, Math.PI * 1.5, Math.PI, true); xo.lineTo(-q + r, q); xo.arc(-q, q, r, 0, -Math.PI / 2, true); xo.lineTo(-q, -q + r); xo.arc(-q, -q, r, Math.PI / 2, 0, true); xo.stroke(); xo.restore();
  xo.lineWidth = 0.019 * k;
  for (const [a, b, g] of [[0, 0, -45], [1, 0, 45], [1, 1, 135], [0, 1, 225]]) nube(xo, a ? S - 0.215 * k : 0.215 * k, b ? S - 0.215 * k : 0.215 * k, 0.125 * k, (g * Math.PI) / 180, 1, 0);
  if (texto) { // la retícula solo en la orla; el campo del carácter queda en laca lisa
    xf.beginPath(); xf.rect(0, 0, S, S); xf.rect(S - h, h, 2 * h - S, S - 2 * h); xf.clip(); reticula(xf, S, k);
  }
  const [cm, xm] = mk();
  if (texto) {
    const l = [...texto], latino = /^[\u0000-\u024f]+$/.test(texto), F = latino ? "Cinzel, 'Times New Roman', serif" : undefined;
    const poner = (t, x, y, w, a) => { letrero(xm, t, C + x * k, C + y * k, w * k, a * k, F, 700, latino ? 1.9 : 1.12); };
    // un filete ensancha el trazo: gana cuerpo para tallarlo redondo
    const gordo = xm.fillText.bind(xm); xm.fillText = (...q) => { xm.lineWidth = (latino ? 0.014 : 0.026) * k; xm.lineJoin = 'round'; xm.strokeText(...q); gordo(...q); };
    if (latino || l.length === 1) poner(texto, 0, 0, latino && l.length > 1 ? 1.1 : 0.98, latino ? 0.84 : 0.98);
    else if (l.length === 2) l.forEach((c, i) => poner(c, (i - 0.5) * 0.54, 0, 0.5, 0.62));
    else l.forEach((c, i) => (l.length === 3 ? poner(c, (i - 1) * 0.37, 0, 0.35, 0.46) : poner(c, ((i % 2) - 0.5) * 0.5, ((i >> 1) - 0.5) * 0.5, 0.45, 0.45)));
  } else {
    // reverso: greca de nubes encadenadas
    xm.lineWidth = 0.02 * k; xm.save(); xm.beginPath(); xm.rect(h + 0.05 * k, h + 0.05 * k, S - 2 * h - 0.1 * k, S - 2 * h - 0.1 * k); xm.clip();
    for (let f = 0; f < 5; f++) for (let c = 0; c < 3 - (f % 2); c++) nube(xm, C + ((c - 1 + (f % 2) * 0.5) * 0.42 + (f % 2 ? 0.03 : -0.03)) * k, C + (f - 2) * 0.245 * k, 0.16 * k, 0, f % 2 ? -1 : 1);
    xm.restore();
  }
  return { cf, co, cm, k };
}

async function tallar(S, texto) {
  const { cf, co, cm, k } = cara(S, texto);
  const F = relieveDe(cf, 0.008 * k, 0.007 * k), O = relieveDe(co, 0.008 * k, 0.015 * k);
  await respiro();
  const M = relieveDe(cm, (texto ? 0.075 : 0.013) * k, (texto ? 0.085 : 0.026) * k, 0.8);
  await respiro();
  const al = new Float32Array(S * S), C = S / 2, ru = ruido(S, S, 6, 9, 5), gr = ruido(S, S, 60, 4, 2);
  for (let i = 0; i < al.length; i++) {
    // el fondo se retira alrededor del carácter: asienta mejor la sombra
    al[i] = Math.max(F.al[i], O.al[i], M.al[i]);
  }
  const rin = rincones(al, S, S, 0.012 * k, 1 / (0.012 * k)), rio = rincones(al, S, S, 0.04 * k, 1 / (0.026 * k));
  await respiro();
  const m = pbr(S, S, (o, i, x, y) => {
    const g = Math.max(O.a[i], M.a[i]), v = 0.8 + 0.4 * ru[i], oc = tope(rin[i] * 0.55 + rio[i] * 0.55, 0, 1), dx = (x - C) / C, dy = (y - C) / C, vi = 1.1 - 0.34 * suave(Math.hypot(dx, dy) / 1.2), fo = F.a[i];
    const L = (texto ? 0.66 + 0.2 * fo : 0.62) * v * vi * (1 - 0.72 * oc), pat = 1 - 0.42 * oc;
    o.r = mezcla(196 * L, 255 * (1 - 0.2 * oc), g); o.g = mezcla(12 * L, 212 * pat, g); o.b = mezcla(32 * L, 118 * pat * (1 - 0.3 * oc), g);
    o.ru = mezcla(0.3 - 0.06 * fo, 0.24 + 0.1 * gr[i] + 0.3 * oc, g); o.me = g; o.ao = 1 - 0.5 * oc; o.al = al[i] + g * gr[i] * 0.003 * k;
  }, { aniso: 8, blando: 1 });
  return { m, k, S };
}

/** Malla con el relieve de verdad, recortada al contorno de la placa. */
function mallaCara({ m, k, S }, n) {
  const pos = [], uv = [], nor = [], idx = [], N = n + 1, r = 0.21, a = FW / 2, dentro = (x, y) => Math.hypot(Math.abs(x) - a - 0.02, Math.abs(y) - a - 0.02) > r - 0.03;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const u = i / n, v = j / n, px = Math.min(S - 1, Math.round(u * (S - 1))), py = Math.min(S - 1, Math.round((1 - v) * (S - 1)));
    pos.push((u - 0.5) * FW, (v - 0.5) * FH, m.alt[py * S + px] / k); uv.push(u, v); nor.push(0, 0, 1);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = j * N + i; if (!dentro(pos[p * 3] + FW / n / 2, pos[p * 3 + 1] + FH / n / 2)) continue;
    idx.push(p, p + 1, p + N, p + 1, p + N + 1, p + N);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

export default async function crear(vista, ini) {
  const quieto = vista.quieto, S = (vista.px || 400) > 500 ? 1024 : 512;
  await cargarFuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 30);
  luzPrincipal(escena, { pos: [-2.6, 5.6, 4.2], int: 2.4, r: 2 });
  escena.environmentIntensity = 0.95;
  const barrido = new PointLight("#ffe2a6", 0, 9, 1.5); escena.add(barrido);
  const mesa = new Group(), plato = new Group(), ficha = new Group();
  escena.add(mesa); mesa.add(plato); plato.add(ficha); ficha.position.y = CY;
  sueloSombra(mesa, { an: 3, fo: 2.7, op: 0.75, lado: 7 });

  const mOro = oro(256), mLaca = matLaca(256, { tono: "#9c0d22" }), mMad = matMadera(512, { oscuro: "#0f0605", claro: "#34170f", vetas: 6 });
  repite(mMad, 3, 0.35);
  await respiro();

  // --- placa: dos cantos de oro y, en medio, un alma de laca rehundida ---
  const canto = [placa(AN, AL, MU, 0.05, 0.13, 0.026), placa(AN, AL, MU, -0.18, 0.13, 0.026)];
  // moldura que abraza la cara
  const aro = (z, w, g, n, b) => { const f = contorno(w, w, n), h = contorno(w - 0.075, w - 0.075, n + 0.012); f.holes.push(h); return uvCaja(pon(new ExtrudeGeometry(f, { depth: g, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 10 }), [0, 0, z]), 0.7); };
  canto.push(aro(0.175, 1.79, 0.012, MU + 0.02, 0.018), aro(-0.187, 1.79, 0.012, MU + 0.02, 0.018));
  ficha.add(malla(canto, mOro), malla([placa(AN - 0.09, AL - 0.09, MU, -0.06, 0.12, 0.004)], mLaca));
  const frente = malla(new BufferGeometry(), oroVivo(matPbr({}, { clearcoat: 0.35, clearcoatRoughness: 0.12, envMapIntensity: 1.35 }), 0.1), 2);
  const dorso = malla(new BufferGeometry(), oroVivo(frente.material.clone(), 0.1), 2);
  frente.position.z = 0.182; dorso.position.z = -0.182; dorso.rotation.y = Math.PI;
  ficha.add(frente, dorso);
  const vestir = (o, t, n) => {
    o.geometry.dispose(); o.geometry = mallaCara(t, n);
    for (const q of ["map", "normalMap", "roughnessMap"]) o.material[q]?.dispose();
    const { alt, ...mapas } = t.m; Object.assign(o.material, mapas); o.material.needsUpdate = true;
  };

  // --- abrazadera en nube ruyi y plato giratorio ---
  const f = new Shape();
  f.moveTo(-0.2, -0.12); f.bezierCurveTo(-0.62, -0.1, -0.7, 0.16, -0.46, 0.17); f.bezierCurveTo(-0.36, 0.17, -0.33, 0.1, -0.36, 0.06); f.bezierCurveTo(-0.3, 0.2, -0.14, 0.18, 0, 0.32);
  f.bezierCurveTo(0.14, 0.18, 0.3, 0.2, 0.36, 0.06); f.bezierCurveTo(0.33, 0.1, 0.36, 0.17, 0.46, 0.17); f.bezierCurveTo(0.7, 0.16, 0.62, -0.1, 0.2, -0.12); f.closePath();
  const garra = (z) => uvCaja(pon(new ExtrudeGeometry(f, { depth: 0.035, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.026, bevelSegments: 5, curveSegments: 14 }), [0, 0.475, z], [0, 0, 0], [0.8, 0.62, 1]), 0.8);
  const torno = (p, n = 72) => new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)), n, Math.PI);
  const gema = [0.27, -0.27].map((z) => pon(new SphereGeometry(0.042, 20, 14), [0, 0.5, z], [0, 0, 0], [1, 1, 0.6]));
  plato.add(malla([garra(0.215), garra(-0.25), torno([[0, 0.46], [0.5, 0.46], [0.56, 0.45], [0.58, 0.43], [0.56, 0.4], [0.6, 0.39], [0.62, 0.37], [0.6, 0.345], [0, 0.345]].reverse())], mOro));
  plato.add(malla([...gema], matLaca(64, { tono: "#c8102e" }, { envMapIntensity: 1.6 })));

  // --- peana 须弥座: cornisa, cintura con pétalos y zócalo ---
  mesa.add(malla([torno([[0, 0.35], [0.98, 0.35], [1.03, 0.335], [1.045, 0.31], [1.03, 0.285], [0.96, 0.27], [0.9, 0.255], [0.86, 0.2], [0.88, 0.15], [0.97, 0.12], [1.1, 0.105], [1.13, 0.085], [1.135, 0.04], [1.12, 0.012], [1.09, 0], [0, 0]].reverse(), 96)], mMad));
  const hilo = (r, y, g) => torno(Array.from({ length: 7 }, (_, i) => [r + Math.cos((i / 6) * TAU) * g, y + Math.sin((i / 6) * TAU) * g]).reverse(), 72);
  mesa.add(malla([hilo(1.035, 0.31, 0.02), hilo(0.965, 0.122, 0.014), hilo(1.128, 0.062, 0.016), hilo(0.8, 0.352, 0.012)], mOro));
  const petalo = new SphereGeometry(1, 14, 10), N = 40, petalos = new InstancedMesh(petalo, mOro, N), o3 = new Object3D();
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU; o3.position.set(Math.sin(a) * 0.885, 0.2, Math.cos(a) * 0.885); o3.rotation.set(-0.12, a, 0, "YXZ"); o3.scale.set(0.07, 0.074, 0.03); o3.updateMatrix(); petalos.setMatrixAt(i, o3.matrix); }
  petalos.castShadow = petalos.receiveShadow = true; mesa.add(petalos);

  const tE = texHalo(true), brillos = [[-0.8, 0.82], [0.83, 0.66]].map(([x, y]) => { const b = halo(tE, "#fff0c8", 0.8); b.position.set(x, y, 0.24); ficha.add(b); return b; });
  await respiro();
  const poner = (v) => { const t = [...String(v?.texto || "玩").trim()].slice(0, 4).join(""); return t || "玩"; };
  let texto = poner(ini);
  vestir(frente, await tallar(S, texto), S > 512 ? 128 : 120);
  vestir(dorso, await tallar(512, ""), 84);

  const DE = -0.36, giro = { x: quieto ? 0 : -1.5, v: 0 }, cab = { x: 0, v: 0 };
  let meta = 0, t = 0, ix = 0, iy = 0, cogida = false, vx = 0, luz = -1, turno = 0;
  const colocar = (s = 0) => { plato.rotation.y = DE + giro.x + s; mesa.rotation.x = cab.x; };
  colocar();
  return {
    escena, camara,
    redim(w, h) { encuadrar(camara, w, h, { cajas: [[-0.95, 0.95, 0.5, 2.42, -0.2, 0.2], [-1.08, 1.08, 0, 0.35, -0.6, 0.6]], giros: [-0.7, DE, 0, 0.3], alza: 0.13, lleno: 0.9 }); },
    actualizar(v, primera) {
      const n = poner(v);
      if (n === texto) return;
      const mio = ++turno;
      // se vuelve a tallar y se presenta con una vuelta
      tallar(S, n).then((r) => { if (vista.muerta || mio !== turno) { for (const q of ["map", "normalMap", "roughnessMap"]) r.m[q].dispose(); return; } texto = n; vestir(frente, r, S > 512 ? 128 : 120); if (!quieto && !primera) { meta += TAU; luz = 0; } vista.repintar(); });
      if (primera) texto = n;
    },
    puntero(x, y) { ix = tope(x, -1, 1) * 0.3; iy = tope(y, -1, 1) * 0.1; },
    arrastre(fase, dx, dy, dt, an) {
      if (fase === "inicio") { cogida = true; vx = 0; ix = iy = 0; }
      else if (fase === "mueve") { const d = (dx / (an || 300)) * 4; giro.x += d; vx = vx * 0.6 + (d / (dt / 1000)) * 0.4; cab.x = tope(cab.x + (dy / (an || 300)) * 0.6, -0.12, 0.2); }
      else { cogida = false; giro.v = dt > 90 ? 0 : tope(vx, -22, 22); meta = Math.round((giro.x + giro.v * 0.4) / TAU) * TAU; }
    },
    pulsar() { vista.alPasar({ tipo: "girar" }); if (quieto) return; meta += TAU; luz = 0; },
    paso(dt) {
      if (quieto) return false;
      t += dt;
      if (!cogida) { const lejos = Math.abs(giro.x - meta) > 0.8; muelle(giro, meta + ix, dt, lejos ? 13 : 34, lejos ? 4.6 : 7.4); muelle(cab, iy, dt, 50, 10); }
      if (luz >= 0) {
        luz += dt; const p = tramo(luz, 0.5, 1.7);
        barrido.position.set(-2.4 + 4.8 * p, 2.9 - 1.6 * p, 2); barrido.intensity = Math.sin(p * Math.PI) * 15;
        if (luz > 2.1) { luz = -1; barrido.intensity = 0; }
      }
      // destello ocasional del canto, como al pasar una lámpara
      brillos.forEach((b, i) => { const c = (t + i * 2.6) % 5.2, p = luz >= 0 ? tramo(luz, 1.1 + i * 0.25, 2) : tramo(c, 0.6, 1.5), s = Math.sin(p * Math.PI); b.material.opacity = s * (Math.cos(plato.rotation.y) > 0.3 ? 1 : 0); b.scale.setScalar(0.15 + 0.5 * s); b.material.rotation = p * 0.7; });
      colocar(Math.sin(t * 0.7) * 0.13);
      return true;
    },
    fuera() { tE.dispose(); },
  };
}
