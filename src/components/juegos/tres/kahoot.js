// v34 · Concurso de palacio: gong de bronce batido en su bastidor lacado, maza y cuatro pulsadores (triángulo, rombo, círculo, cuadrado).
// valores: { modo, golpes, luz, toque }. En modo «juego»: cada vez que sube `golpes`, suena el gong; `luz` = pulsador encendido y `toque` = pulsador hundido (0–3 o null).
// pulsar(): la maza golpea, el gong vibra y se mece, salen ondas de luz y los botones se encienden en cadena.
import { AdditiveBlending, CatmullRomCurve3, CircleGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Scene, ShaderMaterial, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { suave, tramo } from "../../tres/motor.js";
import { lienzo, respiro, ruido } from "../../tres/relieve.js";
import {
  TAU, azar, borla, cargarFuentes, cuerda, encuadrar, extruir, greca, halo, laca, letrero, luzPrincipal, malla, mano, matLaca, matMadera, matPbr, mezcla, oro, pbr, poligono, pon, relieveDe, repite, rincones, seda, sueloSombra, texHalo, tope, torno, voluta,
} from "./utiles-demo.js";

const R = 0.9, GY = 1.62, VY = 2.68, TALUD = 0.72; // gong, su centro, altura de la viga y caída del atril
const BOT = [["#a50a20", "#e8000c"], ["#0b3288", "#1668ff"], ["#c07a06", "#ff9d0a"], ["#0a5e35", "#0cc460"]];

/** Bronce batido: cada golpe de martillo es un hoyuelo; el centro va pulido y lleva 答 (responder). */
async function bronce(S) {
  const al = new Float32Array(S * S), z = azar(91), C = S / 2, k = S / (2 * R);
  for (let j = 0; j < 10; j++) {
    const r = [0.365, 0.41, 0.455, 0.5, 0.545, 0.59, 0.7, 0.745, 0.785, 0.82][j] * k, n = Math.round((TAU * r) / (0.058 * k));
    for (let i = 0; i < n; i++) {
      const a = ((i + (z() - 0.5) * 0.45 + (j % 2) / 2) / n) * TAU, q = r + (z() - 0.5) * 0.034 * k, cx = C + Math.cos(a) * q, cy = C + Math.sin(a) * q, d = (0.03 + z() * 0.017) * k, h = (0.0022 + z() * 0.0042) * k;
      for (let y = Math.max(0, (cy - d) | 0); y < Math.min(S, cy + d); y++) for (let x = Math.max(0, (cx - d) | 0); x < Math.min(S, cx + d); x++) {
        const e = ((x - cx) ** 2 + (y - cy) ** 2) / (d * d); if (e < 1) al[y * S + x] = Math.min(al[y * S + x], -h * (1 - e) ** 1.3);
      }
    }
  }
  await respiro();
  const c = lienzo(S), x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = x.strokeStyle = "#fff";
  x.lineWidth = 0.02 * k; x.lineJoin = "round"; const f = x.fillText.bind(x); x.fillText = (...q) => { x.strokeText(...q); f(...q); };
  letrero(x, "答", C, C, 0.36 * k, 0.35 * k);
  const T = relieveDe(c, 0.026 * k, 0.02 * k), n1 = ruido(S, S, 5, 17, 6), n2 = ruido(S, S, 26, 8, 3), n3 = ruido(S, S, 3, 33, 5);
  await respiro();
  const alt = new Float32Array(S * S);
  for (let i = 0; i < alt.length; i++) alt[i] = al[i] + T.al[i];
  const rin = rincones(alt, S, S, 0.012 * k, 1 / (0.009 * k));
  await respiro();
  return pbr(S, S, (o, i, px, py) => {
    const r = Math.hypot(px + 0.5 - C, py + 0.5 - C) / k, surco = Math.sin(r * 420 + n1[i] * 3) * 0.5 + 0.5;
    const banda = suave((r - 0.255) / 0.02) * (1 - suave((r - 0.345) / 0.02)); // aro negro alrededor del centro
    const fuera = suave((r - 0.78) / 0.06), verd = suave((n3[i] - 0.56) / 0.16) * (0.25 + 0.75 * fuera) * 0.6;
    const aro = Math.exp(-(((r - 0.645) / 0.026) ** 4)), junto = Math.exp(-(((r - 0.61) / 0.012) ** 2)) + Math.exp(-(((r - 0.68) / 0.012) ** 2));
    const pat = tope(rin[i] * 0.5 + banda * 0.82 + junto * 0.6 + fuera * 0.5 + suave((r - 0.36) / 0.06) * (1 - aro) * 0.16 + suave((n1[i] - 0.52) / 0.2) * 0.22, 0, 0.92), pulido = Math.max(1 - suave((r - 0.23) / 0.03), aro);
    o.r = mezcla(mezcla(236, 74, pat), 74, verd); o.g = mezcla(mezcla(163 + pulido * 22, 40, pat), 112, verd); o.b = mezcla(mezcla(78 + pulido * 16, 22, pat), 92, verd);
    o.ru = tope(0.27 + 0.16 * n2[i] + 0.22 * pat + 0.3 * verd - 0.05 * pulido, 0.05, 1); o.me = 1 - verd * 0.6; o.ao = 1 - 0.4 * rin[i];
    o.al = alt[i] + (pulido > 0.5 ? surco * 0.0007 * k : 0) + aro * 0.008 * k + n2[i] * 0.002 * k;
  }, { aniso: 8, blando: S > 512 ? 1 : 0 });
}

export default async function crear(vista) {
  const quieto = vista.quieto, S = (vista.px || 400) > 500 ? 1024 : 512;
  await cargarFuentes();
  const escena = new Scene(), camara = new PerspectiveCamera(26, 1, 0.1, 40);
  luzPrincipal(escena, { pos: [-3, 5.4, 5], int: 2.2, r: 2.6 });
  escena.environmentIntensity = 0.95;
  const mesa = new Group(); escena.add(mesa);
  sueloSombra(mesa, { an: 5, fo: 3.4, op: 0.75, lado: 8 });
  const mOro = oro(256), mLaca = matLaca(512, { tono: "#7c0a1b" }), mNoche = matLaca(256, { tono: "#2a0a10", polvo: 0.004 }), mSeda = seda("#c41128");

  // --- bastidor ---
  const roja = [], dor = [], CU = 1.2;
  const viga = new Shape();
  viga.moveTo(0, -0.085); viga.lineTo(1.4, -0.085); viga.bezierCurveTo(1.66, -0.1, 1.98, -0.04, 1.97, 0.2); viga.bezierCurveTo(1.96, 0.4, 1.7, 0.42, 1.65, 0.25); viga.bezierCurveTo(1.55, 0.3, 1.47, 0.2, 1.5, 0.12); viga.bezierCurveTo(1.44, 0.1, 1.4, 0.085, 1.3, 0.085); viga.lineTo(0, 0.085);
  const p = viga.getPoints(12).map((q) => q.setX(q.x > 1.2 ? 1.2 + (q.x - 1.2) * 0.86 : q.x).setX(q.x * 0.94)), toda = new Shape([...p, ...p.slice(1, -1).reverse().map((q) => q.clone().setX(-q.x))]);
  roja.push(pon(extruir(toda, 0.2, 0.03, { eje: "x" }), [0, VY, -0.1]));
  for (const m of [-1, 1]) {
    dor.push(voluta(m * 1.614, VY + 0.19, 0.104, 0.12, m > 0 ? -1.2 : Math.PI + 1.2, 1.55, m, 0.013));
    roja.push(pon(torno([[0, 0.12], [0.078, 0.12], [0.074, 1.2], [0.07, VY - 0.06], [0, VY - 0.06]], 28), [m * CU, 0, 0]));
    const aro = (y, r, g) => pon(new TorusGeometry(r, g, 8, 36), [m * CU, y, 0], [Math.PI / 2, 0, 0]);
    dor.push(aro(0.34, 0.082, 0.02), aro(0.41, 0.078, 0.012), aro(VY - 0.14, 0.078, 0.022), aro(VY - 0.22, 0.074, 0.012), pon(torno([[0, 0.19], [0.07, 0.17], [0.088, 0.12], [0.07, 0.09], [0.05, 0.085], [0, 0.085]], 28), [m * CU, VY, 0]), pon(new SphereGeometry(0.07, 20, 14), [m * CU, VY + 0.25, 0]));
    // patín con cabezas de nube
    const f = new Shape(); f.moveTo(0, 0); f.lineTo(0.42, 0); f.bezierCurveTo(0.72, 0, 0.74, 0.26, 0.55, 0.27); f.bezierCurveTo(0.42, 0.28, 0.42, 0.14, 0.36, 0.15); f.bezierCurveTo(0.28, 0.16, 0.2, 0.3, 0.1, 0.34); f.lineTo(0, 0.34);
    const q = f.getPoints(10), pie = new Shape([...q, ...q.slice(1, -1).reverse().map((v) => v.clone().setX(-v.x))]);
    roja.push(pon(extruir(pie, 0.2, 0.03), [m * CU - 0.1, 0, 0], [0, Math.PI / 2, 0]));
    // cartelas caladas bajo la viga
    const c = new Shape(); c.moveTo(0, 0); c.lineTo(0, -0.42); c.bezierCurveTo(0.1, -0.4, 0.05, -0.22, 0.16, -0.22); c.bezierCurveTo(0.28, -0.22, 0.2, -0.08, 0.36, -0.1); c.bezierCurveTo(0.44, -0.1, 0.46, -0.03, 0.46, 0); c.closePath();
    const g = extruir(c, 0.06, 0.016); if (m > 0) g.rotateY(Math.PI);
    dor.push(pon(g, [m * (CU - 0.07), VY - 0.08, m > 0 ? 0.03 : -0.03]));
  }
  const lin = (pts) => new TubeGeometry(new CatmullRomCurve3(pts.map((q) => new Vector3(...q)), false, "catmullrom", 0.2), 40, 0.009, 6);
  dor.push(lin([[-1.4, VY + 0.032, 0.101], [-1.2, VY + 0.045, 0.101], [1.2, VY + 0.045, 0.101], [1.4, VY + 0.032, 0.101]]), lin([[-1.52, VY - 0.04, 0.101], [-1.3, VY - 0.048, 0.101], [1.3, VY - 0.048, 0.101], [1.52, VY - 0.04, 0.101]]));
  // remate: nube ruyi con perla
  const rem = new Shape(); rem.moveTo(-0.34, 0); rem.bezierCurveTo(-0.62, 0.02, -0.56, 0.24, -0.34, 0.2); rem.bezierCurveTo(-0.3, 0.38, -0.12, 0.36, 0, 0.52); rem.bezierCurveTo(0.12, 0.36, 0.3, 0.38, 0.34, 0.2); rem.bezierCurveTo(0.56, 0.24, 0.62, 0.02, 0.34, 0); rem.closePath();
  dor.push(pon(extruir(rem, 0.1, 0.03), [0, VY + 0.075, -0.05]), voluta(-0.36, VY + 0.19, 0.055, 0.075, 0, 1.4, 1, 0.01), voluta(0.36, VY + 0.19, 0.055, 0.075, Math.PI, 1.4, -1, 0.01), pon(new TorusGeometry(0.088, 0.018, 8, 30), [0, VY + 0.27, 0.05]));
  mesa.add(malla(roja, mLaca), malla([pon(new SphereGeometry(0.078, 22, 16), [0, VY + 0.27, 0.045])], matLaca(64, { tono: "#e01532" }, { envMapIntensity: 1.6 })));
  await respiro();

  // --- atril de los pulsadores ---
  const LZ = 0.62, AT = new Group(); AT.position.set(0, 0, 0.42); mesa.add(AT);
  const perfil = new Shape(); perfil.moveTo(0, 0); perfil.lineTo(0.62, 0); perfil.lineTo(0.62, 0.17); perfil.lineTo(0.1, 0.17 + 0.52 * Math.tan(TALUD)); perfil.lineTo(0, 0.17 + 0.52 * Math.tan(TALUD)); perfil.closePath();
  const LA = 2.76, cuerpo = pon(extruir(perfil, LA, 0.022, { seg: 3 }), [LA / 2, 0, 0], [0, -Math.PI / 2, 0]);
  AT.add(malla([cuerpo], mNoche));
  dor.push(...[0.045].map((y) => pon(new RoundedBoxGeometry(LA + 0.09, 0.09, LZ + 0.1, 3, 0.03), [0, y, 0.42 + LZ / 2 ])));
  // frente con greca de oro
  { const w = 1024, h = 64, c = lienzo(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.strokeStyle = "#fff"; x.lineWidth = 4.2; greca(x, 6, 10, w - 12, h - 20, 34);
    const T = relieveDe(c, 2.5, 5), rin = rincones(T.al, w, h, 5, 0.3), m = pbr(w, h, (o, i) => { const g = T.a[i], s = 1 - 0.7 * rin[i]; o.r = mezcla(120 * s, 255, g); o.g = mezcla(8 * s, 200, g); o.b = mezcla(24 * s, 104, g); o.ru = 0.28; o.me = g; o.al = T.al[i]; });
    const f = malla([pon(new PlaneGeometry(LA - 0.06, 0.1), [0, 0.123, LZ + 0.0015])], matPbr(m, { clearcoat: 0.5 }), 2); AT.add(f); }
  const placa = new Group(); placa.position.set(0, 0.17 + 0.26 * Math.tan(TALUD), 0.36); placa.rotation.x = -(Math.PI / 2 - TALUD); AT.add(placa);
  const D = [
    poligono([[-0.245, -0.2], [0.245, -0.2], [0, 0.225]], 0.075), poligono([[0, -0.25], [0.25, 0], [0, 0.25], [-0.25, 0]], 0.07),
    (() => { const f = new Shape(); f.absarc(0, 0, 0.215, 0, TAU); return f; })(), poligono([[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]], 0.07),
  ];
  const agranda = (f, e, n = 12) => { const q = f.getPoints(n), o = []; q.pop?.(); for (let i = 0; i < q.length; i++) { const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length], t = b.clone().sub(a).normalize(); o.push(q[i].clone().set(q[i].x + t.y * e, q[i].y - t.x * e)); } return new Shape(o); };
  const engaste = [], fondo = [], tE = texHalo();
  const botones = D.map((f, i) => {
    const x = (i - 1.5) * 0.655, fuera = agranda(f, 0.058), dentro = agranda(f, 0.018);
    fuera.holes.push(dentro);
    engaste.push(pon(extruir(fuera, 0.075, 0.016, { seg: 4 }), [x, 0, -0.01])); fondo.push(pon(extruir(agranda(f, 0.02), 0.012, 0.002), [x, 0, 0]));
    const g = new Group(); g.position.set(x, i === 0 ? 0.0 : 0, 0.02);
    const mat = new MeshPhysicalMaterial({ color: BOT[i][0], roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, emissive: BOT[i][1], emissiveIntensity: 0.05, envMapIntensity: 1.1 });
    // cuerpo de esmalte muy abombado
    const c = malla([pon(extruir(f, 0.17, 0.075, { seg: 9, curva: 16 }), [0, 0, 0])], mat);
    const fil = f.getPoints(14).slice(0, -1).map((q) => new Vector3(q.x * 0.6, (q.y + (i ? 0 : 0.055)) * 0.6 - (i ? 0 : 0.055), 0.169));
    const filete = new Mesh(new TubeGeometry(new CatmullRomCurve3(fil, true, "catmullrom", 0.4), 90, 0.0065, 6, true), mOro);
    const l = halo(tE, BOT[i][1], 0.95, 0); l.position.set(0, 0, 0.2);
    g.add(c, filete, l); placa.add(g);
    return { g, mat, l, x: 0, v: 0, meta: 0, luz: 0 };
  });
  placa.add(malla(engaste, mOro), malla(fondo, mNoche, 2));
  // filetes del plano inclinado
  const pl = (w, h, r) => { const f = poligono([[-w, -h], [w, -h], [w, h], [-w, h]], r); f.holes.push(poligono([[-w + 0.018, -h + 0.018], [w - 0.018, -h + 0.018], [w - 0.018, h - 0.018], [-w + 0.018, h - 0.018]], r)); return f; };
  placa.add(malla([extruir(pl(1.345, 0.315, 0.05), 0.012, 0.004)], mOro));
  mesa.add(malla(dor, mOro));
  await respiro();

  // --- gong: péndulo colgado de la viga ---
  const pend = new Group(); pend.position.y = VY - 0.05; mesa.add(pend);
  const mb = await bronce(S), mGong = matPbr(mb, { envMapIntensity: 1.3 }), u = { uT: { value: 9 }, uA: { value: 0 } };
  mGong.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uT, uA;")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        vec2 gq = vMapUv - .5; float gr = length(gq) * 2.; // la vibración ondula los reflejos
        normal = normalize(normal + vec3(gq / max(gr, .02), 0.) * sin(gr * 46. - uT * 34.) * uA * .32 * smoothstep(0., .2, gr));`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float ge = length(vMapUv - .5) * 2.; float gf = 0.;
        for (int i = 0; i < 3; i++) { float t = uT - float(i) * .22; gf += t > 0. ? exp(-pow((ge - t * 1.15) * 13., 2.)) * exp(-t * 1.9) : 0.; }
        totalEmissiveRadiance += (vec3(1., .62, .2) * gf * 1.5 + diffuseColor.rgb * (.07 + .2 * uA * exp(-ge * 3.)));`);
  };
  const perf = [[0.001, 0.075], [0.12, 0.074], [0.2, 0.066], [0.235, 0.05], [0.262, 0.03], [0.3, 0.022], [0.34, 0.03], [0.362, 0.034], [0.385, 0.026], [0.42, 0.02], [0.6, 0.012], [0.74, 0.004], [0.775, 0.016], [0.8, 0.02], [0.825, 0.012], [0.845, -0.004], [0.872, -0.018], [0.893, -0.045], [0.9, -0.08], [0.896, -0.16], [0.88, -0.17], [0.87, -0.15]];
  const gg = torno([...perf].reverse().map(([r, z]) => [r, z]).reverse(), 120); gg.rotateX(Math.PI / 2);
  { const q = gg.attributes.position, w = gg.attributes.uv; for (let i = 0; i < q.count; i++) w.setXY(i, 0.5 + q.getX(i) / (2 * R * 1.004), 0.5 + q.getY(i) / (2 * R * 1.004)); }
  const gong = new Group(); gong.position.y = GY - pend.position.y; pend.add(gong);
  const gm = malla(gg, mGong); gm.material.side = 2; gong.add(gm);
  const cor = [], anillas = [];
  for (const m of [-1, 1]) {
    const hx = m * 0.5, hy = GY - pend.position.y + 0.72, top = [m * 0.62, 0.02, 0];
    cor.push(cuerda(new CatmullRomCurve3([[top[0], top[1] + 0.02, 0.12], [m * 0.6, -0.1, 0.1], [hx + m * 0.02, hy + 0.06, 0.05], [hx, hy - 0.015, 0.015]].map((q) => new Vector3(...q))), 0.03, 9, 54));
    cor.push(cuerda(new CatmullRomCurve3([[top[0], top[1] + 0.02, -0.12], [m * 0.6, -0.1, -0.1], [hx + m * 0.02, hy + 0.06, -0.09], [hx, hy - 0.01, -0.03]].map((q) => new Vector3(...q))), 0.03, 9, 54));
    cor.push(pon(cuerda(new CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => new Vector3(Math.cos((i / 12) * TAU) * 0.13, Math.sin((i / 12) * TAU) * 0.135, 0)), true), 0.03, 12, 60), [top[0], 0.05, 0], [0, Math.PI / 2, 0]));
    anillas.push(pon(new TorusGeometry(0.036, 0.013, 8, 22), [hx, hy - 0.02, 0.02]));
  }
  pend.add(malla(cor, mSeda), malla(anillas, mOro));

  // ondas de luz en el aire
  const mOnda = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: u, vertexShader: "varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 v; uniform float uT; void main(){ float r = length(v) * 2., s = 0.; for (int i = 0; i < 4; i++) { float t = uT - float(i) * .2, q = .5 + t * .42; s += t > 0. ? (exp(-pow((r - q) * 60., 2.)) + .35 * exp(-pow((r - q) * 16., 2.))) * exp(-t * 2.) : 0.; } s *= smoothstep(1., .82, r) * smoothstep(.5, .56, r); if (s < .004) discard; gl_FragColor = vec4(vec3(1., .74, .34) * s, s); }" });
  const onda = new Mesh(new CircleGeometry(1.62, 64), mOnda); onda.position.set(0, GY, 0.13); onda.renderOrder = 5; onda.visible = false; mesa.add(onda);
  const chispa = new PointLight("#ffd08a", 0, 6, 1.6); chispa.position.set(0, GY, 0.9); mesa.add(chispa);
  const fogonazo = halo(texHalo(true), "#ffe6b0", 1, 0); fogonazo.position.set(0, GY, 0.24); mesa.add(fogonazo);

  // --- maza: mango torneado, cabeza de fieltro atada con cordón ---
  const maza = new Group(); mesa.add(maza);
  const mm = matMadera(256, { oscuro: "#2a0f07", claro: "#7a3d1d", vetas: 5 }); repite(mm, 0.5, 2);
  maza.add(malla([torno([[0.001, -0.02], [0.03, -0.03], [0.038, -0.06], [0.026, -0.1], [0.022, -0.2], [0.03, -0.42], [0.034, -0.55], [0.026, -0.68], [0.026, -0.8], [0.001, -0.8]], 22)], mm));
  maza.add(malla([pon(new TorusGeometry(0.03, 0.012, 8, 20), [0, -0.1, 0], [Math.PI / 2, 0, 0]), pon(torno([[0.028, 0.03], [0.05, 0.02], [0.06, -0.01], [0.055, -0.03], [0.02, -0.035]], 24), [0, -0.735, 0]), pon(new TorusGeometry(0.05, 0.011, 8, 22), [0, 0.03, 0]), pon(torno([[0.001, -0.03], [0.035, -0.02], [0.045, 0], [0.03, 0.02], [0.001, 0.02]], 20), [0, -1.055, 0])], mOro));
  const fiel = [pon(torno([[0.02, 0.155], [0.09, 0.15], [0.142, 0.11], [0.162, 0.04], [0.162, -0.04], [0.142, -0.11], [0.09, -0.15], [0.02, -0.155]], 40), [0, -0.9, 0])];
  maza.add(malla(fiel, new MeshStandardMaterial({ color: "#b51226", roughness: 0.95, envMapIntensity: 0.7, bumpMap: laca(128).map, bumpScale: 0 })));
  const red = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = []; for (let j = 0; j <= 8; j++) { const e = (j / 8) * Math.PI, b = a + (j / 8) * 1.5; q.push(new Vector3(Math.sin(b) * Math.sin(e) * 0.172 + 0.0001, -0.9 + Math.cos(e) * 0.16, Math.cos(b) * Math.sin(e) * 0.172)); } red.push(new TubeGeometry(new CatmullRomCurve3(q), 16, 0.008, 5)); }
  maza.add(malla(red, mOro, 0));
  const col = new Group(); maza.add(col); col.add(malla([pon(borla(0.3, 12), [0, -0.16, 0]), cuerda(new CatmullRomCurve3([[0, 0.03, 0.05], [0.01, -0.04, 0.045], [0, -0.17, 0]].map((q) => new Vector3(...q))), 0.013, 4, 16)], mSeda)); col.position.set(0.075, 0.02, 0.02);

  // posturas de la maza: [pivote, dirección de la cabeza]
  const V = (x, y, z) => new Vector3(x, y, z), abajo = V(0, -1, 0), qd = (d) => new Quaternion().setFromUnitVectors(abajo, d.normalize());
  const pose = [[V(1.615, VY - 0.17, 0.06), qd(V(0, -1, 0.02))], [V(1.12, 1.62, 1.02), qd(V(0.25, 0.55, 0.75))], [V(0.72, 1.6, 0.68), qd(V(-0.72, 0.02, -0.52))], [V(0.95, 1.58, 0.95), qd(V(-0.35, 0.3, 0.05))]];
  // gancho de donde cuelga
  if (vista.sinMaza) maza.visible = false; // lo golpea el Rey Mono con su bastón
  else mesa.add(malla([new TubeGeometry(new CatmullRomCurve3([[1.62, VY - 0.05, 0.02], [1.62, VY - 0.1, 0.05], [1.62, VY - 0.155, 0.09], [1.615, VY - 0.13, 0.13]].map((q) => V(...q))), 20, 0.012, 6)], mOro));
  const poner = (t) => {
    const [a, b, e] = t < 0.5 ? [0, 1, suave(t / 0.5)] : t < 0.66 ? [1, 2, ((t - 0.5) / 0.16) ** 2] : t < 0.95 ? [2, 3, 1 - (1 - tramo(t, 0.66, 0.95)) ** 2] : [3, 0, suave(tramo(t, 0.95, 1.75))];
    maza.position.lerpVectors(pose[a][0], pose[b][0], e); maza.quaternion.slerpQuaternions(pose[a][1], pose[b][1], e);
    if (a === 3) maza.position.z += Math.sin(e * Math.PI) * 0.15;
  };
  poner(0);

  const m = mano({ topeY: 0.55, topeX: 0.12, ix: 0.22, iy: 0.06 }), P = { x: 0, v: 0 }, col2 = { x: 0, v: 0 };
  let t = 0, golpe = -1, dado = false, vib = 0, prox = 0.9, cual = 0, juego = false, golpes = 0, luz = null, toque = null;
  const orden = [0, 2, 1, 3, 2, 0, 3, 1];
  return {
    escena, camara,
    redim(w, h) { encuadrar(camara, w, h, { cajas: [[-1.78, 1.78, 1.5, 3.02, -0.1, 0.1], [-0.4, 0.4, 3, 3.3, -0.05, 0.05], [-1.4, 1.4, 0, 0.5, -0.65, 1.1]], giros: [-0.26, 0, 0.18], alza: 0.17, lleno: 0.93 }); },
    actualizar(v, primera) {
      juego = v.modo === "juego"; luz = v.luz ?? null; toque = v.toque ?? null;
      if (!primera && (v.golpes || 0) > golpes && !quieto) { golpe = 0.24; dado = false; } // sin el arranque de la maza: suena a los 0,4 s
      golpes = v.golpes || 0;
      if (quieto && juego) { botones.forEach((b, i) => { b.mat.emissiveIntensity = i === luz ? 0.75 : 0.05; b.g.position.z = i === toque ? -0.05 : 0.02; }); vista.repintar(); }
    },
    puntero: m.puntero, arrastre: m.arrastre,
    pulsar() {
      vista.alPasar({ tipo: "gong" });
      if (quieto && juego) return;
      if (quieto) { botones.forEach((b) => { b.mat.emissiveIntensity = b.mat.emissiveIntensity > 0.2 ? 0.05 : 0.55; }); vista.repintar(); return; }
      if (golpe >= 0 && golpe < 1.1) return;
      golpe = 0; dado = false;
    },
    paso(dt) {
      if (quieto) return false;
      t += dt; m.paso(dt);
      mesa.rotation.y = -0.1 + m.y.x + Math.sin(t * 0.45) * 0.035; mesa.rotation.x = m.x.x;
      if (golpe >= 0) {
        golpe += dt;
        if (!dado && golpe >= 0.66) { dado = true; P.v = -1.7; vib = 1; u.uT.value = 0; onda.visible = true; cual = 0; }
        poner(Math.min(1.75, golpe));
        if (!juego) botones.forEach((b, i) => { const q = golpe - 0.74 - i * 0.13; b.meta = (q > 0 && q < 0.3) || (q > 0.95 - i * 0.13 && q < 1.75 - i * 0.13) ? 1 : 0; });
        if (golpe > 2.7) { golpe = -1; prox = t + 1.4; }
      } else if (!juego && t > prox) { // calentamiento: un botón cada vez
        const b = botones[orden[cual++ % 8]]; botones.forEach((q) => { q.meta = 0; }); b.meta = 1; b.hasta = t + 0.75; prox = t + 1.7;
      }
      if (juego) botones.forEach((b, i) => { b.meta = i === luz || i === toque ? 1 : 0; });
      else if (golpe < 0) for (const b of botones) if (b.meta && t > b.hasta) b.meta = 0;
      // péndulo real: g/L y rozamiento
      const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
      for (let i = 0; i < n; i++) {
        P.v += (-9 * Math.sin(P.x - 0.012 * Math.sin(t * 1.3)) - 0.75 * P.v) * h; P.x += P.v * h;
        col2.v += (-40 * col2.x - 2.4 * col2.v) * h; col2.x += col2.v * h;
        for (const b of botones) { b.v += (-420 * (b.x - b.meta) - 24 * b.v) * h; b.x += b.v * h; const l = juego ? Number(botones[luz] === b) : b.meta; b.luz += (l - b.luz) * Math.min(1, h * (l ? 22 : 5)); }
      }
      if (golpe >= 0.66 && golpe - dt < 0.66) col2.v = 5;
      pend.rotation.x = P.x + (vib > 0.02 ? Math.sin(t * 95) * 0.006 * vib : 0);
      col.rotation.z = col2.x * 0.4 + Math.sin(t * 1.1) * 0.03;
      vib *= Math.exp(-dt * 1.7); u.uT.value += dt; u.uA.value = vib < 0.01 ? 0 : vib;
      if (u.uT.value > 2.4) onda.visible = false;
      const f = dado ? Math.exp(-u.uT.value * 4) : 0; chispa.intensity = f * 5; fogonazo.material.opacity = f; fogonazo.scale.setScalar(0.4 + (1 - f) * 1.4); fogonazo.visible = f > 0.01;
      for (const b of botones) { b.g.position.z = 0.02 - 0.075 * b.x; b.mat.emissiveIntensity = 0.05 + b.luz * 0.8; b.l.material.opacity = b.luz * 0.42; b.l.visible = b.luz > 0.01; }
      return true;
    },
    fuera() { tE.dispose(); fogonazo.material.map.dispose(); },
  };
}
