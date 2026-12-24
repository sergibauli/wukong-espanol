// v30 · Sello de jade: lleva tallada la probabilidad de aprobar y estampa 合格 (o 加油) en un papel xuan.
import {
  CanvasTexture, CatmullRomCurve3, DirectionalLight, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  Path, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "./motor.js";
import { alfaDe, desenfocar, distancia, lienzo, normales, respiro, ruido, textura } from "./relieve.js";
import { pintarTalla } from "./trazos.js";

const AN = 0.86, AL = 1.02, FO = 1.0; // cuerpo del sello
const PW = 3.0, PH = 2.2; // papel
const PUNTO = [0.66, 0.3]; // dónde estampa (x, z)
const REPOSO = [-0.62, -0.16];

/** Piel de jade: nubes lechosas y vetas. Devuelve bytes sRGB. */
function piel(S, semilla) {
  const a = ruido(S, S, 3, semilla, 6), b = ruido(S, S, 4, semilla + 5, 5), o = new Uint8Array(S * S * 4);
  const osc = [6, 58, 36], med = [20, 104, 66], cla = [120, 186, 142];
  for (let i = 0; i < a.length; i++) {
    const v = suave((a[i] - 0.3) / 0.42), veta = Math.pow(1 - Math.min(1, Math.abs(b[i] - 0.5) * 11), 2) * 0.4;
    const m = suave((a[i] + b[i] - 1.05) / 0.4) * 0.42 + veta * 0.5;
    for (let c = 0; c < 3; c++) {
      const q = osc[c] + (med[c] - osc[c]) * v;
      o[i * 4 + c] = q + (cla[c] - q) * m;
    }
    o[i * 4 + 3] = 255;
  }
  return o;
}

// El jade deja pasar algo de luz: brillo propio en los bordes finos y hacia arriba
const traslucido = (m) => {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float jf = 1.0 - saturate(dot(normalize(vViewPosition), normal));
      totalEmissiveRadiance += diffuseColor.rgb * (0.10 + 0.5 * jf * jf) * vec3(0.75, 1.0, 0.8);`);
  };
  return m;
};

function carasTalladas(S, base, texto) {
  const H = Math.round((S * AL) / AN), cv = lienzo(S, H), x = cv.getContext("2d", { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = "#fff";
  x.textAlign = "center";
  const pct = texto.endsWith("%"), num = pct ? texto.slice(0, -1) : texto;
  // primero la cifra, lo más grande que cabe; el signo debajo
  let t = S * 0.62;
  const letra = (q) => { x.font = `700 ${q}px Cinzel, "Times New Roman", serif`; };
  letra(t);
  const w0 = x.measureText(num).width;
  if (w0 > S * 0.7) letra((t *= (S * 0.7) / w0));
  x.fillText(num, S / 2, H * (pct ? 0.45 : 0.5) + t * 0.36);
  if (pct) { letra(S * 0.25); x.fillText("%", S / 2, H * 0.845); }
  x.lineWidth = S * 0.02;
  // marco con las esquinas entrantes
  const m = S * 0.11, e = S * 0.07;
  x.beginPath();
  x.moveTo(m + e, m); x.lineTo(S - m - e, m); x.lineTo(S - m - e, m + e); x.lineTo(S - m, m + e); x.lineTo(S - m, H - m - e); x.lineTo(S - m - e, H - m - e); x.lineTo(S - m - e, H - m);
  x.lineTo(m + e, H - m); x.lineTo(m + e, H - m - e); x.lineTo(m, H - m - e); x.lineTo(m, m + e); x.lineTo(m + e, m + e); x.closePath(); x.stroke();
  const a = alfaDe(cv), d = desenfocar(distancia(a, S, H), S, H, 1, 2);
  const alt = new Float32Array(S * H), col = new Uint8Array(S * H * 4), orm = new Uint8Array(S * H * 4);
  for (let i = 0; i < alt.length; i++) {
    const p = Math.min(1, d[i] / (S * 0.022));
    alt[i] = -S * 0.02 * Math.sin((p * Math.PI) / 2);
    const j = (Math.floor(((Math.floor(i / S) / H) * S)) * S + (i % S)) * 4, q = i * 4, sombra = 1 - 0.3 * (1 - p);
    const oro = [255, 205, 104];
    for (let c = 0; c < 3; c++) col[q + c] = oro[c] * sombra * a[i] + base[j + c] * (1 - a[i]);
    col[q + 3] = orm[q + 3] = orm[q] = 255;
    orm[q + 1] = 255 * (0.24 + 0.08 * a[i]);
    orm[q + 2] = 255 * a[i];
  }
  return [textura(col, S, H, { srgb: true }), textura(orm, S, H), textura(normales(alt, S, H), S, H)];
}

function pintarPapel(x, W, H, { grano, sello, apto, giro, dorado, firme }) {
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.drawImage(grano, 0, 0);
  const u = W / PW;
  x.strokeStyle = "rgba(168,32,40,.62)";
  x.lineWidth = u * 0.016;
  x.strokeRect(u * 0.15, u * 0.15, W - u * 0.3, H - u * 0.3);
  x.lineWidth = u * 0.006;
  x.strokeRect(u * 0.19, u * 0.19, W - u * 0.38, H - u * 0.38);
  const cx = W / 2 + PUNTO[0] * u, cy = H / 2 + PUNTO[1] * u, w = AN * 0.86 * u, h = FO * 0.88 * u;
  if (!sello) {
    x.setLineDash([u * 0.05, u * 0.04]);
    x.lineWidth = u * 0.012;
    x.strokeStyle = "rgba(168,32,40,.42)";
    x.strokeRect(cx - w / 2, cy - h / 2, w, h);
    x.setLineDash([]);
    return;
  }
  const c = lienzo(Math.ceil(w), Math.ceil(h)), y = c.getContext("2d");
  y.fillStyle = y.strokeStyle = dorado ? "#b07a08" : "#b8141f";
  const g = u * 0.036;
  y.lineWidth = g * 1.25;
  y.lineJoin = "round";
  y.strokeRect(g * 0.7, g * 0.7, c.width - g * 1.4, c.height - g * 1.4);
  pintarTalla(y, apto ? "合格" : "加油", c.width * 0.19, c.height * 0.13, c.width * 0.62, c.height * 0.74, g);
  // el cinabrio nunca agarra igual en todo el papel
  const d = y.getImageData(0, 0, c.width, c.height), r = ruido(c.width, c.height, 9, 21 + Math.round(giro * 100), 5);
  for (let i = 0; i < r.length; i++) {
    const f = firme ? 0.84 + 0.3 * r[i] : suave((r[i] - 0.27) / 0.16) * (0.82 + 0.3 * r[i]); // firme: trazos enteros, solo cambia el tono
    d.data[i * 4 + 3] *= Math.min(1, f);
  }
  y.putImageData(d, 0, 0);
  x.save();
  x.translate(cx, cy);
  x.rotate(giro);
  x.globalCompositeOperation = "multiply";
  x.drawImage(c, -w / 2, -h / 2, w, h);
  x.restore();
}

function granoPapel(W, H) {
  const c = lienzo(W, H), x = c.getContext("2d"), d = x.createImageData(W, H);
  const a = ruido(W, H, 6, 3, 6);
  let s = 12345;
  const az = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < a.length; i++) {
    const v = (a[i] - 0.5) * 26 + (az() - 0.5) * 7;
    d.data[i * 4] = 252 + v; d.data[i * 4 + 1] = 238 + v; d.data[i * 4 + 2] = 203 + v * 1.2; d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  for (let i = 0; i < 90; i++) { // fibras de morera
    x.strokeStyle = `rgba(150,110,60,${0.08 + az() * 0.14})`; x.lineWidth = 0.6 + az();
    const px = az() * W, py = az() * H, q = az() * 6.3; x.beginPath(); x.moveTo(px, py);
    x.quadraticCurveTo(px + Math.cos(q) * 14, py + Math.sin(q) * 14, px + Math.cos(q + 0.9) * 26, py + Math.sin(q + 0.9) * 26); x.stroke();
  }
  for (let i = 0; i < 70; i++) { // motas de pan de oro
    x.fillStyle = `rgba(${200 + az() * 30},${150 + az() * 30},60,${0.35 + az() * 0.4})`; const r = 1 + az() * 4.5, px = az() * W, py = az() * H;
    x.beginPath(); for (let k = 0; k < 5; k++) x.lineTo(px + Math.cos(k * 1.26 + r) * r * (0.5 + az()), py + Math.sin(k * 1.26 + r) * r * (0.5 + az())); x.fill();
  }
  return c;
}

export default async function crearSello(vista, ini) {
  const quieto = vista.quieto, S = (vista.px || 400) > 420 ? 512 : 256;
  await document.fonts?.load?.('700 60px Cinzel').catch(() => {});
  const escena = new Scene(), camara = new PerspectiveCamera(25, 1.2, 0.1, 30);
  const luz = new DirectionalLight("#fff0d6", 2.3);
  luz.position.set(-2.6, 4.6, 2.2);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -2.8, right: 2.8, top: 2.4, bottom: -2.4, near: 1, far: 10 });
  luz.shadow.radius = 5;
  luz.shadow.bias = -0.0006;
  luz.shadow.normalBias = 0.02;
  escena.add(luz);
  escena.environmentIntensity = 0.72;
  const mesa = new Group();
  escena.add(mesa);

  // --- papel, algo levantado por las esquinas ---
  const W = S * 2, H = Math.round((W * PH) / PW), grano = granoPapel(W, H), cp = lienzo(W, H), xp = cp.getContext("2d");
  const tp = new CanvasTexture(cp);
  tp.colorSpace = SRGBColorSpace;
  tp.anisotropy = 4;
  const gp = new PlaneGeometry(PW, PH, 40, 28);
  gp.rotateX(-Math.PI / 2);
  const p = gp.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (PW / 2), zz = p.getZ(i) / (PH / 2);
    p.setY(i, 0.012 + 0.16 * Math.pow(Math.max(0, (x + zz * 0.55 - 0.86) / 0.7), 2) + 0.12 * Math.pow(Math.max(0, (-x - zz * 0.7 - 0.95) / 0.75), 2) + 0.006 * Math.sin(x * 5 + zz * 3));
  }
  gp.computeVertexNormals();
  const papel = new Mesh(gp, new MeshStandardMaterial({ map: tp, roughness: 0.92, metalness: 0, envMapIntensity: 0.75, side: 2 }));
  papel.castShadow = papel.receiveShadow = true;
  const suelo = new Mesh(new PlaneGeometry(9, 9), new ShadowMaterial({ opacity: 0.34 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.012;
  suelo.receiveShadow = true;
  mesa.add(suelo, papel);
  await respiro();

  // --- sello ---
  const base = piel(S, 4);
  await respiro();
  const mJade = traslucido(new MeshPhysicalMaterial({ map: textura(base, S, S, { srgb: true, repetir: true }), roughness: 0.26, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }));
  const mFrente = traslucido(new MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: 0.5, clearcoatRoughness: 0.14, envMapIntensity: 1.1 }));
  const mPasta = new MeshStandardMaterial({ color: "#a80f1c", roughness: 0.55, bumpScale: 3 });
  const seda = (rx, ry, incl) => {
    const n = 64, alt = new Float32Array(n * n), col = new Uint8Array(n * n * 4);
    for (let i = 0; i < alt.length; i++) {
      const h = Math.abs(Math.sin((((i % n) + incl * Math.floor(i / n)) / n) * Math.PI * 4));
      alt[i] = h * 5;
      for (let c = 0; c < 3; c++) col[i * 4 + c] = [188, 16, 32][c] * (0.35 + 0.65 * h);
      col[i * 4 + 3] = 255;
    }
    const o = { srgb: true, repetir: true }, m = textura(col, n, n, o), nn = textura(normales(alt, n, n), n, n, { repetir: true });
    m.repeat.set(rx, ry); nn.repeat.set(rx, ry);
    return new MeshStandardMaterial({ map: m, normalMap: nn, roughness: 0.5, side: 2 });
  };
  const mSeda = seda(16, 1, 1), mBorla = seda(7, 1, 0);
  const mOro = new MeshStandardMaterial({ color: "#ffc861", metalness: 1, roughness: 0.26 });

  const sello = new Group(), eje = new Group();
  sello.add(eje);
  const cuerpo = new Mesh(new RoundedBoxGeometry(AN, AL, FO, 4, 0.05), [mJade, mJade, mJade, mPasta, mFrente, mJade]);
  cuerpo.position.y = AL / 2;
  // faja de oro y escalón
  const faja = new Mesh(new RoundedBoxGeometry(AN + 0.035, 0.05, FO + 0.035, 2, 0.02), mOro);
  faja.position.y = AL - 0.09;
  const escalon = new Mesh(new RoundedBoxGeometry(AN - 0.14, 0.12, FO - 0.16, 3, 0.05), mJade);
  escalon.position.y = AL + 0.03;
  // tirador de puente en nube ruyi (如意钮), con su ojo para el cordón
  const f = new Shape();
  f.moveTo(-0.27, 0);
  f.bezierCurveTo(-0.27, 0.04, -0.27, 0.05, -0.28, 0.07);
  f.bezierCurveTo(-0.44, 0.08, -0.46, 0.3, -0.27, 0.3);
  f.bezierCurveTo(-0.25, 0.3, -0.24, 0.3, -0.22, 0.29);
  f.bezierCurveTo(-0.2, 0.46, -0.08, 0.47, 0, 0.53);
  f.bezierCurveTo(0.08, 0.47, 0.2, 0.46, 0.22, 0.29);
  f.bezierCurveTo(0.24, 0.3, 0.25, 0.3, 0.27, 0.3);
  f.bezierCurveTo(0.46, 0.3, 0.44, 0.08, 0.28, 0.07);
  f.bezierCurveTo(0.27, 0.05, 0.27, 0.04, 0.27, 0);
  f.closePath();
  const ojo = new Path();
  ojo.absellipse(0, 0.14, 0.085, 0.085, 0, Math.PI * 2, true);
  f.holes.push(ojo);
  const gPuente = new ExtrudeGeometry(f, { depth: 0.3, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.08, bevelSegments: 7, curveSegments: 14 });
  gPuente.translate(0, 0, -0.15);
  const uvp = gPuente.attributes.uv;
  for (let i = 0; i < uvp.count; i++) uvp.setXY(i, uvp.getX(i) * 0.8 + 0.5, uvp.getY(i) * 0.8);
  const puente = new Mesh(gPuente, mJade);
  puente.position.y = AL + 0.09;
  // volutas y contorno en oro embutido
  const hilo = (pts, r) => new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 40, r, 6), mOro);
  for (const m of [-1, 1]) {
    const v = [];
    for (let i = 0; i <= 22; i++) { const q = i / 22, an = 0.4 + q * 7.4, r = 0.092 * (1 - q * 0.82); v.push(new Vector3(m * (0.295 - Math.cos(an) * r), 0.185 + Math.sin(an) * r, 0.232)); }
    const t = hilo(v, 0.011);
    t.position.y = puente.position.y;
    eje.add(t);
  }
  const aroOjo = new Mesh(new TorusGeometry(0.1, 0.016, 8, 32), mOro);
  aroOjo.position.set(0, puente.position.y + 0.14, 0.23);
  eje.add(aroOjo);
  // cordón de seda con borla, por el lado derecho
  const y0 = AL + 0.23;
  const curva = new CatmullRomCurve3([[0, y0, -0.36], [0, y0 - 0.02, 0], [0.02, y0 - 0.02, 0.36], [0.24, AL + 0.13, 0.55], [0.46, AL - 0.08, 0.56], [0.49, AL - 0.42, 0.53]].map((v) => new Vector3(...v)));
  const cordel = new Mesh(new TubeGeometry(curva, 48, 0.03, 10), mSeda);
  const atras = new Mesh(new TorusGeometry(0.07, 0.026, 8, 18), mSeda);
  atras.position.set(0, y0 - 0.02, -0.4);
  atras.rotation.y = Math.PI / 2;
  const nudo = new Mesh(new SphereGeometry(0.062, 16, 12), mOro);
  nudo.position.set(0.49, AL - 0.45, 0.53);
  const borla = new Mesh(new LatheGeometry([[0.001, 0], [0.04, -0.01], [0.052, -0.04], [0.043, -0.075], [0.056, -0.13], [0.075, -0.24], [0.088, -0.36], [0.06, -0.352], [0, -0.345]].map((v) => new Vector2(...v)).reverse(), 28), mBorla);
  borla.position.set(0.49, AL - 0.49, 0.53);
  eje.add(cuerpo, faja, escalon, puente, cordel, atras, nudo, borla);
  eje.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  mesa.add(sello);

  let texto = null, apto = false, hayDatos = false, anim = -1, sellado = false, dorado = false, firme = false, giroSello = -0.05, golpe = false, primera = true;
  const orb = { x: 0, v: 0 }, alz = { x: 0, v: 0 };
  let ix = 0, iy = 0, cogida = false;

  const tinta = () => { pintarPapel(xp, W, H, { grano, sello: sellado, apto: apto && hayDatos, giro: giroSello, dorado, firme }); tp.needsUpdate = true; };
  const tallar = () => {
    for (const k of ["map", "roughnessMap", "normalMap"]) mFrente[k]?.dispose();
    const [m, o, n] = carasTalladas(S, base, texto);
    mFrente.map = m; mFrente.roughnessMap = mFrente.metalnessMap = o; mFrente.normalMap = n;
  };
  const mezcla = (a, b, t) => a + (b - a) * t;
  function postura(t) {
    // reposo → sobre el papel → golpe → despega ladeado → reposo
    const ida = suave(tramo(t, 0, 0.5)), baja = tramo(t, 0.5, 0.66) ** 2, sube = suave(tramo(t, 0.98, 1.4)), vuelta = suave(tramo(t, 1.3, 1.95));
    const f = ida - vuelta;
    sello.position.set(mezcla(REPOSO[0], PUNTO[0], f), 0.012 + 0.4 * Math.sin(Math.min(1, ida) * Math.PI * 0.5) * (1 - baja) + 0.4 * sube * (1 - tramo(t, 1.45, 1.95) ** 2), mezcla(REPOSO[1], PUNTO[1], f));
    sello.rotation.y = mezcla(0.3, -giroSello, f);
    const carga = Math.sin(tramo(t, 0.1, 0.58) * Math.PI) * -0.16, pela = Math.sin(tramo(t, 0.98, 1.8) * Math.PI) * -0.34;
    eje.rotation.x = carga + pela;
    // al apretar, vaivén de muñeca
    const ap = tramo(t, 0.66, 0.98);
    eje.rotation.z = Math.sin(ap * Math.PI * 2) * 0.022;
    eje.scale.y = 1 - 0.02 * Math.sin(ap * Math.PI);
  }
  postura(0);

  return {
    escena, camara,
    redim(w, h) { camara.fov = 25 * Math.max(1, (1.25 * h) / w); },
    actualizar(v) {
      const n = v.probabilidad;
      hayDatos = typeof n === "number" && isFinite(n);
      apto = hayDatos && n >= v.umbral;
      dorado = !!v.dorado;
      firme = !!v.texto;
      // texto: lo que se talla en lugar del porcentaje (la nota de un examen: «10/25»)
      const t = v.texto ? v.texto : hayDatos ? `${Math.round(Math.max(0, Math.min(100, n)))}%` : "?";
      if (t !== texto) { texto = t; tallar(); }
      if (primera) { sellado = !!v.estampado; primera = false; }
      tinta();
      vista.repintar();
    },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.16; iy = Math.max(-1, Math.min(1, y)) * -0.07; },
    arrastre(fase, dx, dy, dt, ancho) {
      if (fase === "inicio") { cogida = true; ix = iy = 0; }
      else if (fase === "mueve") { orb.x = Math.max(-1.1, Math.min(1.1, orb.x + (dx / (ancho || 300)) * 2.4)); orb.v = 0; }
      else cogida = false;
    },
    pulsar() {
      if (quieto) { sellado = !sellado; tinta(); vista.repintar(); return; }
      if (anim >= 0) return;
      anim = 0;
      golpe = false;
    },
    paso(dt) {
      let vivo = false;
      if (!quieto) {
        if (!cogida) vivo = muelle(orb, ix, dt, 40, 9) || vivo; else vivo = true;
        vivo = muelle(alz, iy, dt, 40, 10) || vivo;
      }
      if (anim >= 0) {
        anim += dt;
        if (!golpe && anim > 0.7) { golpe = true; sellado = true; giroSello = -0.09 + Math.random() * 0.1; tinta(); }
        if (anim >= 1.95) anim = -1;
        postura(Math.max(0, anim));
        vivo = true;
      }
      mesa.rotation.y = orb.x;
      const e = 0.6 + alz.x, r = 6.8;
      camara.position.set(0, 0.66 + Math.sin(e) * r, Math.cos(e) * r);
      camara.lookAt(0, 0.66, 0);
      return vivo;
    },
  };
}
