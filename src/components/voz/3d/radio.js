// v34 · La radio de los acentos: aparato de sobremesa de los años cuarenta en laca roja y oro. Elegir acento es
// sintonizar: la aguja viaja por la esfera hasta la ciudad. Lo que late (ondas tras la celosía, ojo mágico, luz) es la
// fuerza real de la voz que suena, leída con leerPulso(); si no se puede saber, no se mueve.
import {
  AdditiveBlending, BoxGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, Matrix4,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Raycaster, Scene,
  ShaderMaterial, Shape, ShapeGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { muelle, suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido } from "../../tres/relieve.js";
import { leerPulso } from "../pulso.js";

const W = 4.7, H = 2.78, F = 1.15, BI = 0.06, ZF = F / 2 + BI; // caja y cara delantera
const ESF = { w: 4.06, h: 1.17, y: 0.58 }, ALT = { w: 2.44, h: 1.0, y: -0.73 }, MANDO = { x: 1.79, y: -0.73 };
const SITIO = [-1.2, 0.02, 1.22], BANDAS = ["A2", "B1", "B2"], GIRO = [0.68, 0, -0.68];
const N = 40; // memoria de la voz: ~1,3 s de ondas
const SANS = '"Plus Jakarta Sans",system-ui,"PingFang SC","Microsoft YaHei",sans-serif', KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif SC",serif';
const mezcla = (a, b, t) => a + (b - a) * t;

const redondo = (s, w, h, r, r2 = r) => {
  const a = w / 2, b = h / 2;
  s.moveTo(-a + r2, -b); s.lineTo(a - r2, -b); s.quadraticCurveTo(a, -b, a, -b + r2);
  s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r2); s.quadraticCurveTo(-a, -b, -a + r2, -b);
  return s;
};
const contorno = (x, w, h, r) => { x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, r); };

/* Siluetas de cada ciudad, grabadas en el cristal: Puerta de Alcalá, pirámide del Sol y Obelisco */
function ciudad(x, k, u) {
  x.save(); x.scale(u, u); x.lineWidth = 0.035; x.lineJoin = "round";
  if (k === 0) {
    x.strokeRect(-0.75, -0.42, 1.5, 0.42); x.strokeRect(-0.3, -0.56, 0.6, 0.14); x.beginPath(); x.moveTo(-0.3, -0.56); x.quadraticCurveTo(0, -0.74, 0.3, -0.56); x.stroke();
    for (const [a, r] of [[-0.26, 0.1], [0, 0.11], [0.26, 0.1], [-0.56, 0.07], [0.56, 0.07]]) { x.beginPath(); x.moveTo(a - r, 0); x.lineTo(a - r, -0.2); x.arc(a, -0.2, r, Math.PI, 0); x.lineTo(a + r, 0); x.stroke(); }
  } else if (k === 1) {
    [[0.95, 0], [0.74, -0.17], [0.52, -0.34], [0.3, -0.51]].forEach(([w, y], i) => { x.beginPath(); x.moveTo(-w, y); x.lineTo(-w + 0.13, y - 0.17); x.lineTo(w - 0.13, y - 0.17); x.lineTo(w, y); x.closePath(); x.stroke(); if (i < 3) return; x.strokeRect(-0.1, y - 0.27, 0.2, 0.1); });
    x.beginPath(); for (const a of [-0.07, 0.07]) { x.moveTo(a * 1.5, 0); x.lineTo(a, -0.68); } x.stroke();
  } else {
    x.beginPath(); x.moveTo(-0.11, 0); x.lineTo(-0.075, -0.72); x.lineTo(0, -0.84); x.lineTo(0.075, -0.72); x.lineTo(0.11, 0); x.stroke();
    for (const [a, w, h] of [[-0.72, 0.2, 0.3], [-0.46, 0.18, 0.42], [0.28, 0.18, 0.38], [0.52, 0.22, 0.27]]) x.strokeRect(a, -h, w, h);
    x.beginPath(); x.moveTo(-0.85, 0); x.lineTo(0.85, 0); x.stroke();
  }
  x.restore();
}

// Celosía de octógonos y cuadros (八角景), recortada al hueco del altavoz: lista de tramos [x1,y1,x2,y2]
function celosia(w, h, t) {
  const o = [], a = w / 2, b = h / 2, c = t * 0.293;
  const recorta = (x1, y1, x2, y2) => {
    let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
    for (const [p, q] of [[-dx, x1 + a], [dx, a - x1], [-dy, y1 + b], [dy, b - y1]]) { if (Math.abs(p) < 1e-9) { if (q < 0) return; continue; } const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
    if (t1 - t0 > 0.02) o.push([x1 + dx * t0, y1 + dy * t0, x1 + dx * t1, y1 + dy * t1]);
  };
  const nx = Math.ceil(a / t) + 1, ny = Math.ceil(b / t) + 1;
  for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
    const x = i * t, y = j * t, m = t / 2;
    recorta(x - m + c, y + m, x + m - c, y + m); recorta(x + m, y - m + c, x + m, y + m - c);
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) recorta(x + sx * (m - c), y + sy * m, x + sx * m, y + sy * (m - c));
    if ((i + j) & 1) { recorta(x - m, y, x + m, y); recorta(x, y - m, x, y + m); } else { const q = t * 0.2; for (const [p, r, s, u] of [[-q, -q, q, -q], [q, -q, q, q], [q, q, -q, q], [-q, q, -q, -q]]) recorta(x + p, y + r, x + s, y + u); }
  }
  return o;
}

export default async function crearRadio(vista, ini) {
  const quieto = vista.quieto, chico = (vista.px || 600) < 560;
  if (document.fonts) await Promise.all([`800 60px ${SANS}`, "700 60px Cinzel"].map((f) => document.fonts.load(f).catch(() => {})));
  const escena = new Scene(), camara = new PerspectiveCamera(22, 1.6, 0.1, 60);
  escena.environmentIntensity = 0.62;
  const luz = new DirectionalLight("#ffe6c0", 2.4);
  luz.position.set(-3.4, 5, 5.4); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -4, right: 4, top: 3.4, bottom: -3, near: 1, far: 15 });
  luz.shadow.radius = 5; luz.shadow.bias = -0.0008; luz.shadow.normalBias = 0.02;
  const calor = new PointLight("#ffb347", 0, 7, 1.6);
  calor.position.set(0, ESF.y + 0.1, ZF + 1.1);
  escena.add(luz, calor);
  const radio = new Group();
  escena.add(radio);
  const aniso = Math.min(8, vista.motor.renderer.capabilities.getMaxAnisotropy());
  const lona = (a, b, srgb = true) => { const c = lienzo(a, b), t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return { c, x: c.getContext("2d"), t }; };
  const pon = (g, m, p = radio, sombra = true) => { const o = new Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; p.add(o); return o; };

  const mOro = new MeshStandardMaterial({ color: "#ffc65c", metalness: 1, roughness: 0.24 });
  const mLaca = new MeshPhysicalMaterial({ color: "#8a0a1c", roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 0.9 });
  const mNegro = new MeshPhysicalMaterial({ color: "#1c0b0a", roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.4 });

  // --- caja: laca con filetes de oro embutidos ---
  {
    const PX = 1024 / W, c = lona(1024, Math.round(H * PX)), o = lona(1024, Math.round(H * PX), false), r = ruido(256, 256, 4, 5, 9);
    const g = c.x.createLinearGradient(0, 0, 0, c.c.height); g.addColorStop(0, "#a30f24"); g.addColorStop(0.55, "#860a1b"); g.addColorStop(1, "#5e0512");
    c.x.fillStyle = g; c.x.fillRect(0, 0, 1024, c.c.height); o.x.fillStyle = "rgb(0,105,0)"; o.x.fillRect(0, 0, 1024, c.c.height);
    for (let i = 0; i < 260; i++) { c.x.fillStyle = `rgba(${i % 2 ? "190,40,50" : "30,0,6"},${0.03 + r[i * 91] * 0.05})`; c.x.fillRect(0, (i * 7919) % c.c.height, 1024, 1 + (i % 3)); }
    for (const [x, k] of [[c.x, "#eab550"], [o.x, "rgb(0,66,255)"]]) {
      x.save(); x.translate(512, c.c.height / 2); x.scale(PX, -PX); x.strokeStyle = x.fillStyle = k; x.lineJoin = "round";
      x.lineWidth = 0.02; x.beginPath(); redondo(x, W - 0.18, H - 0.18, 0.5, 0.12); x.closePath(); x.stroke();
      // grecas en las dos esquinas de abajo y a los lados del altavoz
      for (const s of [-1, 1]) {
        x.lineWidth = 0.014;
        for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r1 = 0.415, r2 = i % 5 ? 0.445 : 0.475; if (s > 0 && Math.sin(a) > 0.45) continue; x.beginPath(); x.moveTo(s * MANDO.x + Math.cos(a) * r1, MANDO.y + Math.sin(a) * r1); x.lineTo(s * MANDO.x + Math.cos(a) * r2, MANDO.y + Math.sin(a) * r2); x.stroke(); }
      }
      x.scale(1, -1); x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 0.15px ${SANS}`;
      BANDAS.forEach((b, i) => { const a = Math.PI / 2 + GIRO[i]; x.save(); x.translate(MANDO.x + Math.cos(a) * 0.48, -(MANDO.y + Math.sin(a) * 0.475)); x.scale(0.01, 0.01); x.font = `800 14px ${SANS}`; x.fillText(b, 0, 0); x.restore(); });
      x.restore();
    }
    for (const t of [c.t, o.t]) { t.repeat.set(1 / W, 1 / H); t.offset.set(0.5, 0.5); }
    const frente = new MeshPhysicalMaterial({ map: c.t, roughnessMap: o.t, metalnessMap: o.t, roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9 });
    const caja = new ExtrudeGeometry(redondo(new Shape(), W - 2 * BI, H - 2 * BI, 0.56, 0.16), { depth: F, bevelEnabled: true, bevelSize: BI, bevelThickness: BI, bevelSegments: 5, curveSegments: 14 });
    caja.translate(0, 0, -F / 2);
    pon(caja, [frente, mLaca]);
  }
  await respiro();
  // zócalo, patas y asa de latón
  pon(new RoundedBoxGeometry(W + 0.12, 0.14, F + 0.24, 3, 0.05), mNegro).position.y = -H / 2 - 0.05;
  pon(new RoundedBoxGeometry(W + 0.02, 0.035, F + 0.17, 2, 0.015), mOro).position.y = -H / 2 + 0.035;
  for (const x of [-1.95, 1.95]) for (const z of [-0.42, 0.52]) pon(new RoundedBoxGeometry(0.44, 0.13, 0.2, 3, 0.05), mOro).position.set(x, -H / 2 - 0.17, z);

  const marco = (w, h, r, g, z0, alto) => { const s = redondo(new Shape(), w + 2 * g, h + 2 * g, r + g); s.holes.push(redondo(new Path(), w, h, r)); const e = new ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4, curveSegments: 10 }); e.translate(0, 0, z0); return e; };

  // --- esfera: cristal ámbar iluminado por detrás; cada banda es una línea y cada ciudad, una columna ---
  const PE = (chico ? 1024 : 1400) / ESF.w, esfera = lona(Math.round(ESF.w * PE), Math.round(ESF.h * PE)), halo = lona(128, 128);
  let banda = -1;
  function pintarEsfera(k) {
    if (k === banda) return;
    banda = k;
    const { x, c } = esfera;
    x.setTransform(1, 0, 0, 1, 0, 0);
    const g = x.createRadialGradient(c.width / 2, c.height * 0.5, 0, c.width / 2, c.height * 0.5, c.width * 0.56);
    g.addColorStop(0, "#ffd68a"); g.addColorStop(0.55, "#f2b254"); g.addColorStop(1, "#a85312");
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    x.translate(c.width / 2, c.height / 2); x.scale(PE, PE); x.textAlign = "center"; x.textBaseline = "alphabetic";
    ["Madrid", "México", "Buenos Aires"].forEach((n, i) => {
      const zh = ["马德里", "墨西哥", "布宜诺斯艾利斯"][i], cx = SITIO[i];
      x.save(); x.translate(cx, 0.17); x.strokeStyle = "rgba(110,40,6,.36)"; ciudad(x, i, 0.72); x.restore();
      x.fillStyle = "#360903";
      x.save(); x.translate(cx, -0.12); x.scale(0.01, 0.01); x.font = `800 ${i === 2 ? 21 : 24}px ${SANS}`; x.fillText(n, 0, 0); x.fillStyle = "#4d1405"; x.font = `600 16px ${KAI}`; x.fillText(zh, 0, 20); x.restore();
    });
    BANDAS.forEach((b, i) => {
      const y = 0.265 + i * 0.118, on = i === k;
      x.strokeStyle = x.fillStyle = on ? "#a30c1e" : "rgba(66,20,4,.72)"; x.lineWidth = on ? 0.022 : 0.009;
      x.beginPath(); x.moveTo(-1.74, y); x.lineTo(1.86, y); x.stroke();
      x.lineWidth = on ? 0.012 : 0.007;
      for (let q = 0; q <= 60; q++) { const px = -1.74 + q * 0.06, l = q % 5 ? 0.024 : 0.046; x.beginPath(); x.moveTo(px, y); x.lineTo(px, y - l); x.stroke(); }
      for (const s of SITIO) { x.beginPath(); x.arc(s, y, on ? 0.043 : 0.026, 0, 7); x.fill(); }
      x.save(); x.translate(-1.88, y + 0.038); x.scale(0.01, 0.01); x.font = `800 ${on ? 12.5 : 10.5}px ${SANS}`; x.fillText(b, 0, 0); x.restore();
    });
    // viñeteado: la lámpara queda en el centro
    x.setTransform(1, 0, 0, 1, 0, 0);
    const v = x.createLinearGradient(0, 0, 0, c.height); v.addColorStop(0, "rgba(90,30,0,.42)"); v.addColorStop(0.16, "rgba(90,30,0,0)"); v.addColorStop(0.86, "rgba(90,30,0,0)"); v.addColorStop(1, "rgba(90,30,0,.36)");
    x.fillStyle = v; x.fillRect(0, 0, c.width, c.height);
    esfera.t.needsUpdate = true;
  }
  esfera.t.repeat.set(1 / ESF.w, 1 / ESF.h); esfera.t.offset.set(0.5, 0.5);
  const gEsf = new ShapeGeometry(redondo(new Shape(), ESF.w, ESF.h, 0.34, 0.1), 12);
  const mEsf = new MeshPhysicalMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: esfera.t, emissiveIntensity: 0, roughness: 1, specularIntensity: 0, envMapIntensity: 0.2 });
  const visor = pon(gEsf, mEsf, radio, false); visor.position.set(0, ESF.y, ZF + 0.006);
  { const s = redondo(new Shape(), ESF.w + 0.14, ESF.h + 0.14, 0.41, 0.17); s.holes.push(redondo(new Path(), ESF.w, ESF.h, 0.34, 0.1)); const e = new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4, curveSegments: 12 }); pon(e, mOro).position.set(0, ESF.y, ZF - 0.02); }
  { const g = halo.x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,236,190,.95)"); g.addColorStop(0.35, "rgba(255,206,120,.42)"); g.addColorStop(1, "rgba(255,170,60,0)"); halo.x.fillStyle = g; halo.x.fillRect(0, 0, 128, 128); }
  const mHalo = new MeshBasicMaterial({ map: halo.t, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0 });
  const foco = pon(new PlaneGeometry(1.35, ESF.h), mHalo, radio, false); foco.receiveShadow = false; foco.position.set(0, ESF.y, ZF + 0.012);
  // reflejo del cristal: una franja de luz que se desliza al mover la radio
  const brillo = lona(256, 128);
  { const g = brillo.x.createLinearGradient(40, 0, 190, 128); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.3, "rgba(255,250,235,.55)"); g.addColorStop(0.42, "rgba(255,250,235,.16)"); g.addColorStop(0.5, "rgba(255,250,235,.4)"); g.addColorStop(0.53, "rgba(255,255,255,0)"); brillo.x.fillStyle = g; brillo.x.fillRect(0, 0, 256, 128); }
  brillo.t.repeat.set(1 / ESF.w, 1 / ESF.h); brillo.t.offset.set(0.5, 0.5);
  const cristal = pon(gEsf, new MeshBasicMaterial({ map: brillo.t, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0.2 }), radio, false);
  cristal.receiveShadow = false; cristal.position.set(0, ESF.y, ZF + 0.075); cristal.renderOrder = 2;
  const aguja = new Group();
  pon(new BoxGeometry(0.026, ESF.h - 0.06, 0.012), new MeshStandardMaterial({ color: "#c00f22", emissive: "#d01024", emissiveIntensity: 0.55, roughness: 0.35 }), aguja);
  pon(new CylinderGeometry(0.05, 0.05, 0.03, 20).rotateX(Math.PI / 2), mOro, aguja).position.y = ESF.h / 2 - 0.05;
  aguja.position.set(-1.9, ESF.y, ZF + 0.055); radio.add(aguja);
  await respiro();

  // --- altavoz: tela con las ondas de la voz, celosía tallada y ojo mágico ---
  const historia = new Float32Array(N), uTela = { uH: { value: historia }, uLuz: { value: 0 } };
  const mTela = new ShaderMaterial({
    uniforms: uTela,
    vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vP; uniform float uH[${N}]; uniform float uLuz;
    void main(){
      float r = length(vP * vec2(0.86, 1.0)), k = clamp((r - 0.14) * ${(N / 1.25).toFixed(1)}, 0.0, ${(N - 1.01).toFixed(2)});
      int i = int(k); float h = mix(uH[i], uH[i + 1], fract(k)) * (1.0 - 0.45 * smoothstep(0.2, 1.3, r));
      float hilo = 0.82 + 0.18 * sin(vP.x * 190.0) * sin(vP.y * 190.0);
      vec3 c = mix(vec3(0.045, 0.004, 0.006), vec3(0.2, 0.035, 0.012), uLuz * exp(-r * 1.6));
      c += vec3(1.0, 0.3, 0.03) * pow(h, 1.2) * 2.3 + vec3(1.0, 0.72, 0.26) * pow(h, 3.0) * 1.9;
      gl_FragColor = vec4(c * hilo, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const tela = pon(new ShapeGeometry(redondo(new Shape(), ALT.w, ALT.h, 0.3), 10), mTela, radio, false); tela.receiveShadow = false; tela.position.set(0, ALT.y, ZF + 0.004);
  pon(marco(ALT.w, ALT.h, 0.3, 0.075, -0.02, 0.07), mOro).position.set(0, ALT.y, ZF);
  const reja = new Group(); reja.position.set(0, ALT.y, ZF + 0.05); radio.add(reja);
  {
    const dentro = (x, y) => { const a = Math.abs(x) - (ALT.w / 2 - 0.3), b = Math.abs(y) - (ALT.h / 2 - 0.3); return a < 0 || b < 0 || Math.hypot(a, b) < 0.3; };
    const tr = celosia(ALT.w, ALT.h, 0.25).filter(([a, b, c, d]) => dentro((a + c) / 2, (b + d) / 2) && Math.hypot((a + c) / 2, (b + d) / 2) > 0.24);
    const m = new InstancedMesh(new RoundedBoxGeometry(1, 0.026, 0.05, 1, 0.008), new MeshPhysicalMaterial({ color: "#7c0a19", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }), tr.length);
    const M = new Matrix4(), q = new Quaternion(), eje = new Vector3(0, 0, 1);
    tr.forEach(([a, b, c, d], i) => m.setMatrixAt(i, M.compose(new Vector3((a + c) / 2, (b + d) / 2, 0), q.setFromAxisAngle(eje, Math.atan2(d - b, c - a)), new Vector3(Math.hypot(c - a, d - b) + 0.02, 1, 1))));
    m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; reja.add(m);
  }
  const uOjo = { uA: { value: 0.62 }, uB: { value: 0 } };
  const ojo = pon(new CircleGeometry(0.17, 48), new ShaderMaterial({
    uniforms: uOjo,
    vertexShader: "varying vec2 vP; void main(){ vP = position.xy / 0.17; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 vP; uniform float uA, uB;
    void main(){
      float r = length(vP), a = atan(abs(vP.x), abs(vP.y)); // sombra doble: arriba y abajo
      float luz = smoothstep(uA - 0.05, uA + 0.05, a) * smoothstep(0.2, 0.25, r) * (1.0 - smoothstep(0.93, 1.0, r));
      vec3 c = vec3(0.008, 0.02, 0.014) + vec3(0.03, 0.62, 0.2) * (luz * (0.85 + 0.35 * r) + 0.05 * (1.0 - r)) * uB;
      c += vec3(0.5) * smoothstep(0.16, 0.0, length(vP - vec2(-0.42, 0.5))) * 0.5;
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }), reja, false);
  ojo.position.z = 0.045; ojo.receiveShadow = false;
  pon(new TorusGeometry(0.19, 0.034, 14, 48), mOro, reja).position.z = 0.04;
  pon(new CylinderGeometry(0.19, 0.19, 0.06, 40).rotateX(Math.PI / 2), mNegro, reja).position.z = 0.01;

  // --- mandos estriados: izquierda, sintonía · derecha, banda (nivel) ---
  const mandos = [-1, 1].map((s) => {
    const g = new Group(), f = new Shape();
    for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2, r = 0.31 + 0.011 * Math.cos(a * 24); f[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    pon(new CylinderGeometry(0.375, 0.39, 0.04, 48).rotateX(Math.PI / 2), mOro, g).position.z = 0.02;
    pon(new ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 3 }), mNegro, g).position.z = 0.05;
    pon(new CylinderGeometry(0.215, 0.225, 0.03, 40).rotateX(Math.PI / 2), mOro, g).position.z = 0.285;
    pon(new CylinderGeometry(0.17, 0.17, 0.02, 40).rotateX(Math.PI / 2), mLaca, g).position.z = 0.297;
    pon(new RoundedBoxGeometry(0.034, 0.2, 0.03, 2, 0.012), mOro, g).position.set(0, 0.2, 0.3);
    g.position.set(s * MANDO.x, MANDO.y, ZF); radio.add(g);
    return g;
  });

  // --- repisa de laca en penumbra ---
  {
    const al = lona(256, 256, false), g = al.x.createRadialGradient(128, 110, 20, 128, 128, 126); g.addColorStop(0, "#fff"); g.addColorStop(0.55, "#8a8a8a"); g.addColorStop(1, "#000");
    al.x.fillStyle = g; al.x.fillRect(0, 0, 256, 256);
    const p = pon(new PlaneGeometry(13, 7), new MeshPhysicalMaterial({ color: "#3d0810", roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2, alphaMap: al.t, transparent: true, envMapIntensity: 0.35 }), escena, false);
    p.rotation.x = -Math.PI / 2; p.position.set(0, -H / 2 - 0.235, 0.4);
  }

  // --- estado ---
  let v = ini, lejos = 14, ix = 0, iy = 0, dx = 0, cogido = false, encendido = 0, nivel = 0, cola = 0, pasoAnt = 0, luzAire = 0;
  const ag = { x: -1.9, v: 0 }, gi = { x: GIRO[ini.banda] || 0, v: 0 }, ox = { x: 0, v: 0 }, oy = { x: 0, v: 0 }, oro = new Color("#ffb347");
  calor.color.copy(oro);
  const meta = () => SITIO[v.emisora] ?? 0;
  if (quieto) { encendido = 1; ag.x = meta(); }
  // Qué pieza hay bajo el dedo (0–1 dentro del lienzo): se cruza el rayo de la cámara con la cara de la radio
  const rayo = new Raycaster(), raton = new Vector2(), inv = new Matrix4(), MEDIO = [0.44, 0.46, 0.7]; // medio ancho de cada rótulo
  function zona(fx, fy) {
    radio.updateWorldMatrix(true, false); camara.updateMatrixWorld();
    rayo.setFromCamera(raton.set(fx * 2 - 1, 1 - fy * 2), camara);
    const { origin: o, direction: d } = rayo.ray.applyMatrix4(inv.copy(radio.matrixWorld).invert()), t = (ZF - o.z) / d.z, x = o.x + d.x * t, y = o.y + d.y * t;
    if (Math.abs(y - ESF.y) < ESF.h / 2 + 0.12 && Math.abs(x) < ESF.w / 2 + 0.12) {
      const lejosDe = SITIO.map((s, i) => Math.max(0, Math.abs(x - s) - MEDIO[i]));
      return { emisora: lejosDe.indexOf(Math.min(...lejosDe)) };
    }
    const mx = Math.abs(x) - MANDO.x, my = y - MANDO.y;
    if (Math.hypot(mx, my) < 0.42) return x > 0 ? { banda: (v.banda + 1) % 3 } : { emisora: (v.emisora + 1) % 3 };
    if (x > 0 && Math.hypot(mx, my) < 0.72 && my > 0) { // los rótulos A2 · B1 · B2 alrededor del mando
      const a = Math.atan2(my, mx) - Math.PI / 2, k = GIRO.map((g) => Math.abs(g - a));
      return { banda: k.indexOf(Math.min(...k)) };
    }
    return Math.abs(x) < ALT.w / 2 + 0.1 && Math.abs(y - ALT.y) < ALT.h / 2 + 0.1 ? { rejilla: true } : null;
  }
  return {
    escena, camara,
    redim(w, h) { const a = w / h, t = Math.tan((11 * Math.PI) / 180); lejos = Math.max(2.5 / (t * a), 1.66 / t) + ZF; vista.repintar(); },
    actualizar(n) { v = n; if (n.mapa) n.mapa.current = zona; pintarEsfera(v.banda); if (quieto) { ag.x = meta(); gi.x = GIRO[v.banda]; } vista.repintar(); },
    puntero(x, y) { ix = Math.max(-1, Math.min(1, x)) * 0.16; iy = Math.max(-1, Math.min(1, y)) * -0.05; },
    arrastre(fase, d, _dy, _dt, ancho) {
      if (fase === "inicio") { cogido = true; dx = 0; ix = iy = 0; }
      else if (fase === "mueve") dx += (d / (ancho || 600)) * 5; // la aguja va con el dedo
      else {
        cogido = false;
        const x = meta() + dx; let k = 0;
        SITIO.forEach((s, i) => { if (Math.abs(s - x) < Math.abs(SITIO[k] - x)) k = i; });
        if (k === v.emisora && Math.abs(dx) > 0.42) k = Math.max(0, Math.min(2, k + Math.sign(dx)));
        if (k !== v.emisora) vista.alPasar?.(k - v.emisora);
        dx = 0;
      }
    },
    paso(dt) {
      let vivo = false;
      if (!quieto) { vivo = muelle(ox, ix, dt, 45, 11) || vivo; vivo = muelle(oy, iy, dt, 45, 11) || vivo; }
      if (encendido < 1) { encendido = Math.min(1, encendido + dt / 1.3); vivo = true; }
      // la aguja sale cuando la lámpara ya alumbra
      if (encendido > 0.4) vivo = muelle(ag, cogido ? Math.max(-1.75, Math.min(1.8, meta() + dx)) : meta(), dt, cogido ? 260 : 30, cogido ? 30 : 9.5) || vivo;
      vivo = muelle(gi, GIRO[v.banda], dt, 120, 14) || vivo;
      // la voz de verdad: nivel de este instante y su memoria, que viaja del centro hacia fuera
      const p = v.sonando ? leerPulso() : null, n = p?.sonando && p.nivel != null ? p.nivel : 0;
      nivel += (n - nivel) * (1 - Math.exp(-dt * (n > nivel ? 38 : 14)));
      pasoAnt += dt;
      while (pasoAnt > 1 / 32) { pasoAnt -= 1 / 32; historia.copyWithin(1, 0, N - 1); historia[0] = nivel; }
      cola = v.sonando || nivel > 0.004 ? 1.5 : Math.max(0, cola - dt);
      if (cola > 0) vivo = true; else { historia.fill(0); nivel = 0; }

      const e = suave(tramo(encendido, 0, 1)), temblor = encendido < 0.55 ? 0.72 + 0.28 * Math.sin(encendido * 74) : 1;
      const cerca = Math.min(1, Math.min(...SITIO.map((s) => Math.abs(s - ag.x))) / 0.5), sint = e * (1 - 0.35 * cerca);
      // apagada se lee en penumbra; en espera alumbra a media luz y, con el programa en el aire, del todo
      luzAire += ((v.sonando ? 1 : 0) - luzAire) * (quieto ? 1 : 1 - Math.exp(-dt * 6));
      if (Math.abs((v.sonando ? 1 : 0) - luzAire) > 0.01) vivo = true;
      mEsf.emissiveIntensity = mezcla(0.27, 0.6 + luzAire * 0.24 + nivel * 0.16, e * temblor);
      mHalo.opacity = e * temblor * mezcla(0.42, 0.1, cerca) + nivel * 0.12;
      foco.position.x = aguja.position.x = ag.x;
      calor.intensity = e * temblor * (3.2 + nivel * 3.5);
      calor.position.x = ag.x * 0.35;
      uTela.uLuz.value = sint;
      uOjo.uB.value = e;
      uOjo.uA.value = mezcla(mezcla(0.62, 1.3, cerca), 0.05, Math.min(1, nivel * 1.15));
      reja.position.z = ZF + 0.05 + (quieto ? 0 : nivel * 0.022);
      mandos[0].rotation.z = -(ag.x + 1.9) * 2.1; mandos[1].rotation.z = gi.x;
      radio.rotation.y = -0.085 + ox.x; radio.rotation.x = oy.x;
      brillo.t.offset.x = 0.5 - ox.x * 1.6;
      if (!quieto) radio.position.y = nivel * 0.006;
      const a = 0.11;
      camara.position.set(0, Math.sin(a) * lejos - 0.06, Math.cos(a) * lejos);
      camara.lookAt(0, -0.1, 0);
      return vivo;
    },
    fuera() {},
  };
}
