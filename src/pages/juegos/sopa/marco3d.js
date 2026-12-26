// v37 · Sopa de letras: el marco del tablero, como una pieza de orfebrería. Greca de oro (回纹) en relieve sobre laca, cantos de
// oro, nubes ruyi en las esquinas, el sello 寻 arriba y una perla engastada por palabra: apagada hasta que se encuentra.
import {
  BufferAttribute, CatmullRomCurve3, CustomBlending, CylinderGeometry, Group, InstancedBufferAttribute, InstancedMesh, Mesh, MeshPhysicalMaterial, MeshBasicMaterial, Object3D,
  OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { lienzo } from "../../../components/tres/relieve.js";
import { contacto, HANZI, incrustar, meandro, moldura, siluetas, tallar } from "../../../components/juegos/tres/taller.js";

/** Ancho del marco alrededor de las fichas, en fichas. El HTML usa la misma medida (--mol) */
export const MARCO = 1;
/** Luz que se suma; donde el lienzo es transparente solo tapa lo que alumbra */
export const SUMA = { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor };
/** El tablero es un cofre macizo: hasta dónde baja */
const HONDURA = 3.5;
const ESTELA = 22, CHISPAS = 40;

const suelto = (g) => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (!["position", "normal", "uv"].includes(k)) h.deleteAttribute(k); return h; };
const junta = (lista) => mergeGeometries(lista.map(suelto));
const cordon = (o, y, r, W) => moldura(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 3.7 - 0.3; return [o + Math.cos(a) * r, y + Math.sin(a) * r]; }), W, W, 0.16);

/** Cabeza de ruyi: tres lóbulos limpios; la voluta va aparte, como un cordón que se enrosca encima */
function ruyi(x, S) {
  const q = (v) => v * S, disco = (a, b, r) => { x.beginPath(); x.arc(q(a), q(b), q(r), 0, 7); x.fill(); };
  disco(0.5, 0.29, 0.215); disco(0.25, 0.53, 0.215); disco(0.75, 0.53, 0.215); disco(0.5, 0.55, 0.2);
disco(0.5, 0.62, 0.17);
}
/** Voluta de alambre de oro: espiral de sección redonda que se afina hacia dentro */
function voluta(cx, cz, radio, sentido, ini, y) {
  const p = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = ini + sentido * u * 8.4, r = radio * (1 - u * 0.84); p.push(new Vector3(cx + Math.cos(a) * r, y + u * 0.05, cz + Math.sin(a) * r)); }
  return new TubeGeometry(new CatmullRomCurve3(p), 52, 0.036, 8);
}

/**
 * crearMarco(n, { total, laca: [r,g,b], calor (uniform de color), perla: color }) →
 * { grupo, luces (perlas, cometa y chispas; van aparte porque suman luz), paso(dt, t) → sigue?, encender(k, desde, cuando), fijar(cuantas), soltar() }
 */
export function crearMarco(n, { total = 8, laca, calor, perla, pozo, quieto, alEncender }) {
  const W = n + 0.08, grupo = new Group(), R = n / 2 + 0.53;
  const oro = new MeshPhysicalMaterial({ color: "#e2ab48", metalness: 1, roughness: 0.3, envMapIntensity: 1.6 });
  const lacaLisa = new MeshPhysicalMaterial({ color: `rgb(${laca.map((v) => Math.round(v * 0.72)).join()})`, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 });

  // cuerpo: costado alto, para que se vea grueso al inclinarse
  const cuerpo = new Mesh(moldura([[0.7, -HONDURA], [0.98, -HONDURA + 0.12], [0.98, -HONDURA + 0.5], [0.84, -HONDURA + 0.62], [0.84, -0.62], [0.97, -0.5], [0.97, 0.3], [0.86, 0.5], [0.16, 0.56], [0.02, 0.54]], W, W, 0.16, { liso: 0.5 }), lacaLisa);
  // pared interior: mate y en sombra, para que las fichas salgan de un hueco profundo
  const gPared = moldura([[0.02, 0.54], [-0.01, 0.4], [-0.03, -0.05], [-0.03, -1.2], [-0.03, -2.3], [-0.03, -HONDURA]], W, W, 0.16), pos = gPared.attributes.position, tono = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const h = Math.max(0, -pos.getY(i) / HONDURA) ** 1.5; laca.forEach((v, c) => { tono[i * 3 + c] = (v / 255) ** 2.2 * 0.22 + [pozo.r, pozo.g, pozo.b][c] * h * 0.75; }); }
  gPared.setAttribute("color", new BufferAttribute(tono, 3));
  const pared = new Mesh(gPared, new MeshBasicMaterial({ vertexColors: true }));
  // banda tallada
  const S = 128, c = lienzo(S * 4, S), x = c.getContext("2d");
  x.strokeStyle = x.fillStyle = "#fff";
  meandro(x, 0, S * 0.16, S * 0.8, 5, S * 0.088);
  // una franja fina arriba y abajo, y la greca ajustada a un número entero de vueltas
  x.clearRect(0, 0, S * 4, S * 0.13); x.clearRect(0, S * 0.9, S * 4, S); x.fillRect(0, S * 0.03, S * 4, S * 0.05); x.fillRect(0, S * 0.92, S * 4, S * 0.05);
  const mapas = incrustar(c, laca, { oro: [255, 196, 88], alto: 0.07, ancho: 0.045, rugBase: 0.22, rugOro: 0.26, repetir: true });
  const gBanda = moldura([[0.83, 0.515], [0.68, 0.585], [0.34, 0.615], [0.2, 0.575]], W, W, 0.16, { u: 2.7, liso: 0.9 }), uv = gBanda.attributes.uv;
  let alto = 0; for (let i = 0; i < uv.count; i++) alto = Math.max(alto, uv.getY(i));
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) / alto);
  const banda = new Mesh(gBanda, new MeshPhysicalMaterial({ ...mapas, normalScale: new Vector2(1.6, 1.6), roughness: 1, metalness: 1, clearcoat: 0.55, clearcoatRoughness: 0.14, envMapIntensity: 1.6 }));

  // la misma greca, grande, en el costado del cofre
  const gLado = moldura([[0.85, -HONDURA + 0.72], [0.875, -HONDURA + 0.9], [0.875, -0.86], [0.85, -0.7]], W, W, 0.16, { u: 6.6, liso: 0.9 }), uvL = gLado.attributes.uv;
  let altoL = 0; for (let i = 0; i < uvL.count; i++) altoL = Math.max(altoL, uvL.getY(i));
  for (let i = 0; i < uvL.count; i++) uvL.setY(i, uvL.getY(i) / altoL);
  const costado = new Mesh(gLado, banda.material);
  // oros: cordones, nubes de las esquinas, engastes y el sello
  const X = W / 2 + 0.5, nube = siluetas(ruyi, 192), piezas = [cordon(0.9, 0.47, 0.085, W), cordon(0.13, 0.58, 0.05, W), cordon(0.98, -0.5, 0.05, W), cordon(0.985, 0.08, 0.03, W), cordon(0.99, -HONDURA + 0.12, 0.07, W), cordon(0.9, -HONDURA + 0.6, 0.05, W)];
  for (let k = 0; k < 4; k++) piezas.push(junta([tallar(nube, 1.72, 0.17, 0.07), voluta(0, -0.36, 0.25, 1, 1.57, 0.2), voluta(-0.43, 0.05, 0.25, -1, -0.6, 0.2), voluta(0.43, 0.05, 0.25, 1, 3.74, 0.2), new SphereGeometry(0.13, 16, 10).scale(1, 0.8, 1).translate(0, 0.17, 0.2), new TorusGeometry(0.17, 0.03, 8, 24).rotateX(Math.PI / 2).translate(0, 0.17, 0.2)]).rotateY(-Math.PI / 4 - (k * Math.PI) / 2).translate((k === 0 || k === 1 ? 1 : -1) * (X - 0.2), 0.57, (k === 0 || k === 3 ? -1 : 1) * (X - 0.2)));
  // ocho sitios, dos por lado: empiezan a la derecha y acaban arriba. Con menos palabras se reparten
  const sitios = Array.from({ length: total }, (_, i) => { const w = Math.round((i * 8) / total) % 8, k = ((w >> 1) + 1) % 4, f = (w % 2 ? 0.5 : -0.5) * R; return [[f, -R], [R, f], [-f, R], [-R, -f]][k]; });
  for (const [a, b] of sitios) {
    piezas.push(new TorusGeometry(0.33, 0.055, 10, 32).rotateX(Math.PI / 2).translate(a, 0.72, b), new CylinderGeometry(0.4, 0.5, 0.14, 32).translate(a, 0.62, b));
    for (let i = 0; i < 12; i++) { const g = (i / 12) * Math.PI * 2; piezas.push(new SphereGeometry(0.1, 10, 6).scale(1.15, 0.55, 0.82).rotateY(-g).translate(a + Math.cos(g) * 0.48, 0.64, b + Math.sin(g) * 0.48)); }
  }
  const oros = new Mesh(junta(piezas), oro);
  // sello 寻, arriba en el centro
  const sello = new Group(); sello.position.set(0, 0.6, -R - 0.06);
  const letra = siluetas((q, T) => { q.font = `900 ${T * 0.8}px ${HANZI}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("寻", T / 2, T * 0.53); }, 128);
  sello.add(new Mesh(new CylinderGeometry(0.66, 0.72, 0.2, 48).toNonIndexed(), lacaLisa), new Mesh(junta([new TorusGeometry(0.66, 0.075, 12, 56).rotateX(Math.PI / 2).translate(0, 0.1, 0), new TorusGeometry(0.54, 0.022, 8, 48).rotateX(Math.PI / 2).translate(0, 0.11, 0), tallar(letra, 1.02, 0.1, 0.03).translate(0, 0.09, 0)]), oro));
  const sombra = contacto(W + 1.9, W + 1.9, -HONDURA - 0.02, 0.85, 1.5);
  grupo.add(sombra, cuerpo, pared, banda, costado, oros, sello);
  for (const m of [cuerpo, pared, banda, oros, ...sello.children]) m.castShadow = m.receiveShadow = true;

  const gPerla = new SphereGeometry(0.285, 28, 18);
  const perlas = sitios.map(([a, b]) => {
    const m = new Mesh(gPerla, new MeshPhysicalMaterial({ color: "#2b3a3c", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.2, emissive: perla, emissiveIntensity: 0 }));
    m.position.set(a, 0.8, b); m.castShadow = true; grupo.add(m);
    return { m, k: 0, meta: 0, pico: 0, a, b };
  });

  // resplandores: uno por perla, la estela del cometa y las chispas
  const N = total + ESTELA + CHISPAS, gB = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), dato = new InstancedBufferAttribute(new Float32Array(N * 2), 2);
  gB.setAttribute("aDato", dato);
  const brillos = new InstancedMesh(gB, new ShaderMaterial({
    ...SUMA, uniforms: { uCalor: calor, uPerla: { value: perlas[0]?.m.material.emissive } },
    vertexShader: "attribute vec2 aDato; varying vec2 vU, vD; void main(){ vU = uv * 2. - 1.; vD = aDato; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform vec3 uCalor, uPerla; varying vec2 vU, vD;
      void main(){ float d = length(vU), g = pow(max(0., 1. - d), 2.4), rayo = max(0., 1. - abs(vU.x) * 16.) * max(0., 1. - abs(vU.y)) + max(0., 1. - abs(vU.y) * 16.) * max(0., 1. - abs(vU.x));
        vec3 c = (mix(uCalor, uPerla, vD.y) * g + vec3(1., .96, .85) * (pow(g, 4.) + rayo * .45 * vD.y)) * vD.x; if (vD.x < .003) discard;
        gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)), 0., 1.)); }`,
  }), N);
  brillos.frustumCulled = false; brillos.renderOrder = 7;
  const o = new Object3D(), chispas = Array.from({ length: CHISPAS }, () => ({ v: 0 }));
  const pon = (i, px, py, pz, lado, k, tono) => { o.position.set(px, py, pz); o.scale.set(lado, 1, lado); o.updateMatrix(); brillos.setMatrixAt(i, o.matrix); dato.setXY(i, k, tono); };
  let cometas = [], turno = 0, sucio = true;
  const saltan = (a, y, b, cuantas) => { for (let i = 0; i < cuantas; i++) { const g = Math.random() * 6.28, f = 1.2 + Math.random() * 3.4; chispas[turno++ % CHISPAS] = { x: a, y, z: b, vx: Math.cos(g) * f, vy: 2 + Math.random() * 5, vz: Math.sin(g) * f, v: 1, r: 0.16 + Math.random() * 0.3 }; } };
  const llega = (p) => { p.meta = 1; p.pico = 1; saltan(p.a, 1, p.b, 16); alEncender?.(p.a, p.b); };

  return {
    grupo, brillos, sombra, pared,
    /** La palabra manda su luz a la perla k */
    encender(k, desde, espera = 0) { const p = perlas[k]; sucio = true; if (!p) return; if (quieto) { p.meta = p.k = 1; return; } cometas.push({ q: -espera, p, de: desde }); },
    fijar(cuantas) { perlas.forEach((p, i) => { p.meta = p.k = i < cuantas ? 1 : 0; p.pico = 0; }); cometas = []; sucio = true; },
    /** Todas arden a la vez: el tablero se va a abrir */
    todas() { for (const c of cometas) c.p.meta = 1; cometas = []; if (!quieto) for (const p of perlas) { p.pico = 1.4; saltan(p.a, 1, p.b, 5); } sucio = true; },
    prisa() { for (const c of cometas) if (c.q < 0) c.q = Math.max(c.q, -0.12); },
    paso(dt, t) {
      let vivo = sucio; sucio = false;
      for (let i = 0; i < ESTELA; i++) dato.setXY(total + i, 0, 0);
      cometas = cometas.filter((c) => {
        c.q += dt / 0.75; vivo = true;
        if (c.q >= 1) { llega(c.p); return false; }
        for (let i = 0; i < ESTELA; i++) {
          const q = c.q - i * 0.016; if (q <= 0) continue;
          const u = q * q * (3 - 2 * q), lado = Math.sin(Math.PI * u) * 2.2, dx = c.p.a - c.de[0], dz = c.p.b - c.de[2], l = Math.hypot(dx, dz) || 1;
          pon(total + i, c.de[0] + dx * u - (dz / l) * lado, c.de[1] + (1 - c.de[1]) * u + Math.sin(Math.PI * u) * 3.4, c.de[2] + dz * u + (dx / l) * lado, (i ? 1.5 : 2.6) * (1 - i / ESTELA), (1 - i / ESTELA) ** 1.5 * 0.9, i ? 0 : 1);
        }
        return true;
      });
      chispas.forEach((c, i) => {
        if (c.v <= 0) { dato.setXY(total + ESTELA + i, 0, 0); return; }
        vivo = true; c.v -= dt * 1.3; c.vy -= 11 * dt; c.x += c.vx * dt; c.y = Math.max(0.7, c.y + c.vy * dt); c.z += c.vz * dt;
        pon(total + ESTELA + i, c.x, c.y, c.z, c.r * 1.6, Math.max(0, c.v) * 1.1, 0.3);
      });
      perlas.forEach((p, i) => {
        if (Math.abs(p.meta - p.k) > 0.004) { p.k += (p.meta - p.k) * Math.min(1, dt * 7); vivo = true; } else p.k = p.meta;
        if (p.pico > 0) { p.pico = Math.max(0, p.pico - dt * 1.5); vivo = true; }
        const late = quieto ? 1 : 1 + Math.sin(t * 2.2 + i * 1.7) * 0.08;
        p.m.material.emissiveIntensity = p.k * (0.95 * late + p.pico * 3); p.m.material.color.setRGB(0.024 + p.k * 0.6, 0.042 + p.k * 0.5, 0.045 + p.k * 0.4);
        const s = 1 + p.pico * 0.25; p.m.scale.set(s, s, s);
        pon(i, p.a, 1.12, p.b, 2.1 * late + p.pico * 4.2, p.k * 0.62 + p.pico * 0.8, 1);
      });
      if (vivo) brillos.instanceMatrix.needsUpdate = dato.needsUpdate = true;
      return vivo;
    },
    soltar() { for (const k in mapas) mapas[k].dispose(); },
  };
}
