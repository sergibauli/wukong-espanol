// v38 · Tornillos: el taller en 3D. Placas de vidrio de color con canto de oro, sujetas con tornillos esmaltados a la puerta lacada
// de un palacio. Al soltarse cuelgan y caen; al vaciar el nivel, la puerta se abre. Usa Mesa3D: el tablero está tumbado (x, z) y
// se mira casi desde arriba; +z es «abajo» en la pantalla.
import {
  AdditiveBlending, BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Path, PlaneGeometry, Points, PointsMaterial, Quaternion, Shape, SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Mesa3D } from "../tablero/mesa3d.js";
import { laca, oro, textura } from "../tablero/materiales.js";
import { FORMAS, R, aflojar, pesar, tapadoPor } from "./logica.js";

export const TINTAS = ["#c81e36", "#0d7346", "#1d58b8", "#7434b8"]; // 1.ª, 2.ª, 3.ª y 4.ª sílaba (la misma tinta que su hueco)
const VIDRIO = ["#21c08a", "#3b8bff", "#ffa800", "#ff5c8f", "#9a6bff", "#25c8e6"];
const MUNDOS = { A1: { puerta: "#0c3b30", luz: "#7dffc4" }, A2: { puerta: "#3a1450", luz: "#f0a8ff" }, B1: { puerta: "#0d2c55", luz: "#9adcff" }, B2: { puerta: "#4a0a18", luz: "#ffc070" } };
const FOTO = { A1: "a1/fondo", A2: "a2/paisaje", B1: "b1/fondo", B2: "b2/fondo" };
const PASO = 0.3, LETRA = "'Plus Jakarta Sans', 'PingFang SC', 'Noto Sans SC', sans-serif";
const suave = (t) => t * t * (3 - 2 * t), sale = (t) => 1 - (1 - t) ** 3, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const altura = (i) => 0.12 + i * PASO;

// ---------- geometrías ----------
const camino = (pts, C) => { const s = new C(); pts.forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x, -y)); s.closePath(); return s; }; // en la forma, +y es hacia arriba
const tumbar = (g, y = 0) => g.rotateX(-Math.PI / 2).translate(0, y, 0);
const hueco = ([x, y], r = 0.27) => { const p = new Path(); p.absarc(x, -y, r, 0, Math.PI * 2, true); return p; };
const cache = new Map();
function geoPlaca(f, agujeros) {
  const v = camino(f.dentro, Shape); agujeros.forEach((a) => v.holes.push(hueco(a)));
  const vidrio = tumbar(new ExtrudeGeometry(v, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 14 }), 0.03);
  if (!cache.has(f.nombre)) {
    const o = camino(f.borde, Shape); o.holes.push(camino([...f.dentro].reverse(), Path));
    cache.set(f.nombre, tumbar(new ExtrudeGeometry(o, { depth: 0.1, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 4 }), 0.02));
  }
  return [vidrio, mergeGeometries([cache.get(f.nombre), ...agujeros.map(([x, y]) => new TorusGeometry(0.275, 0.028, 6, 26).rotateX(Math.PI / 2).translate(x, 0.13, y).toNonIndexed())])];
}
/** Cuerpo dorado: cabeza con muescas y espiga con rosca (se ve al salir) */
function geoTornillo() {
  const perfil = [[0, -0.5], [0.07, -0.42], [0.13, -0.3], [0.13, 0], [R * 0.93, 0], [R, 0.03], [R, 0.1], [R * 0.95, 0.145], [R * 0.86, 0.15], [R * 0.84, 0.125], [0, 0.125]].map(([a, b]) => new Vector2(a, b));
  const l = [new LatheGeometry(perfil, 40).toNonIndexed()];
  for (let i = 0; i < 5; i++) l.push(new TorusGeometry(0.14, 0.026, 5, 18).rotateX(Math.PI / 2 + 0.14).translate(0, -0.07 - i * 0.072, 0).toNonIndexed());
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; l.push(new BoxGeometry(0.05, 0.1, 0.09).rotateY(-a).translate(Math.cos(a) * R, 0.065, Math.sin(a) * R).toNonIndexed()); }
  return mergeGeometries(l);
}

const caras = new Map();
function texCara(sil, pos) {
  const k = sil + pos; if (caras.has(k)) return caras.get(k);
  const t = textura(160, 160, (x, w) => {
    const c = new Color(TINTAS[pos]), g = x.createRadialGradient(62, 50, 8, 80, 80, 84), hex = (q) => `#${c.clone().lerp(new Color(q > 0 ? "#ffffff" : "#000000"), Math.abs(q)).getHexString()}`;
    g.addColorStop(0, hex(0.2)); g.addColorStop(0.55, hex(0)); g.addColorStop(1, hex(-0.42)); x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.strokeStyle = "rgba(255,226,150,.55)"; x.lineWidth = 3; x.beginPath(); x.arc(80, 80, 70, 0, 7); x.stroke();
    let px = 74; do { px -= 2; x.font = `800 ${px}px ${LETRA}`; } while (x.measureText(sil).width > 126);
    x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "rgba(0,0,0,.4)"; x.fillText(sil, 80, 82 + px * 0.27 + 3); x.fillStyle = "#fff"; x.fillText(sil, 80, 82 + px * 0.27);
    x.fillStyle = "#ffe39a"; for (let i = 0; i <= pos; i++) { x.beginPath(); x.arc(80 + (i - pos / 2) * 14, 133, 4.4, 0, 7); x.fill(); }
  });
  caras.set(k, t); return t;
}

/** Hoja de la puerta: laca con marco de oro, nubes y media rueda de la fortuna */
function texPuerta(color, lado, W, H) {
  const k = 512 / W; return textura(512, Math.round(H * k), (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h), c = new Color(color), t = (q) => `#${c.clone().lerp(new Color(q > 0 ? "#ffffff" : "#000000"), Math.abs(q)).getHexString()}`;
    g.addColorStop(0, t(0.1)); g.addColorStop(0.5, t(0)); g.addColorStop(1, t(-0.32)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = "rgba(240,190,92,.34)"; x.lineWidth = 5; x.strokeRect(20, 20, w - 40, h - 40); x.lineWidth = 2; x.strokeRect(32, 32, w - 64, h - 64);
    const cx = lado < 0 ? w : 0, cy = h / 2; x.save(); x.beginPath(); x.rect(33, 33, w - 66 + 33, h - 66); x.rect(0, 33, w, h - 66); x.clip();
    for (const [r, l] of [[1.02, 5], [0.95, 2], [0.62, 3], [0.57, 2]]) { x.lineWidth = l; x.beginPath(); x.arc(cx, cy, r * w * 0.8, 0, 7); x.stroke(); }
    x.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = w * 0.63, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; x.beginPath(); for (let j = 0; j < 22; j++) { const b = a + j * 0.42, q = 24 * (1 - j / 24); x[j ? "lineTo" : "moveTo"](px + Math.cos(b) * q, py + Math.sin(b) * q); } x.stroke(); }
    x.restore();
  });
}
const texBrillo = () => textura(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fff"); g.addColorStop(0.25, "rgba(255,240,200,.8)"); g.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });

export class Taller {
  /** @param op { mundo: "A1"…, alMover(): tras cada fotograma, alCaer(placa) } */
  constructor(canvas, { mundo = "A1", alMover, alCaer } = {}) {
    this.mesa = new Mesa3D(canvas, { alPintar: () => alMover?.(this) }); this.quieto = this.mesa.quieto; this.mundo = mundo; this.alCaer = alCaer;
    const m = this.mesa; m.escena.environmentIntensity = 0.8; m.sol.intensity = 2.5; m.sol.position.set(-6, 15, -8); m.foco.intensity = 0;
    this.gTornillo = geoTornillo(); this.gCara = new CircleGeometry(R * 0.85, 36).rotateX(-Math.PI / 2).translate(0, 0.128, 0);
    this.mOro = oro({ roughness: 0.24 }); this.mBorde = oro({ color: "#ffd98a", roughness: 0.2 });
    this.vidrios = VIDRIO.map((c) => new MeshPhysicalMaterial({ color: c, transparent: true, opacity: 0.7, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5, emissive: c, emissiveIntensity: 0.3, depthWrite: false }));
    this.tBrillo = texBrillo(); this.placas = []; this.tornillos = new Map(); this.efectos = new Set();
    m.alLatir = (dt) => this.latir(Math.min(0.05, dt / 1000));
  }

  ponerNivel(nivel, { entrada = true } = {}) {
    const m = this.mesa, { W, H } = nivel; this.vaciar(); this.nivel = nivel; const g = (this.g = new Group()); m.mundo.add(g);
    this.puerta(W + 0.9, H + 0.9);
    const colores = [...VIDRIO.keys()].sort(() => Math.random() - 0.5);
    this.placas = nivel.placas.map((p, i) => {
      const suyos = nivel.tornillos.filter((t) => t.placa === i), [gv, gb] = geoPlaca(p.f, suyos.map((t) => t.local)), o = new Group();
      const vidrio = new Mesh(gv, this.vidrios[colores[i % colores.length]]), borde = new Mesh(gb, this.mBorde); vidrio.renderOrder = 10 + i; borde.castShadow = true; vidrio.receiveShadow = borde.receiveShadow = true;
      o.add(vidrio, borde); g.add(o); o.userData = { cae: 0, sacude: 0 }; return o;
    });
    for (const t of nivel.tornillos) {
      const o = new Group(), cuerpo = new Mesh(this.gTornillo, this.mOro), cara = new Mesh(this.gCara, new MeshPhysicalMaterial({ map: texCara(t.sil, t.pos), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.7, emissive: "#ffffff", emissiveMap: texCara(t.sil, t.pos), emissiveIntensity: 0.18 }));
      cuerpo.castShadow = true; o.add(cuerpo, cara); o.position.set(t.x, altura(t.placa) + 0.13, t.y); g.add(o); this.tornillos.set(t.id, o); o.userData = { cara, llama: 0 };
    }
    const s = m.sol.shadow.camera, q = Math.max(W, H) / 2 + 2; Object.assign(s, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 40 }); s.updateProjectionMatrix();
    this.colocar(); this.encuadrar();
    if (!entrada || this.quieto) return Promise.resolve();
    // Las placas llegan una a una y cada tornillo se aprieta en su sitio
    this.placas.forEach((o, i) => { o.userData.entra = 7; m.paso(460, (t) => { o.userData.entra = 7 * (1 - sale(t)); this.colocar(); }, i * 85); });
    let fin = Promise.resolve();
    nivel.tornillos.forEach((t) => { const o = this.tornillos.get(t.id), y = altura(t.placa) + 0.13; o.visible = false; fin = m.paso(380, (k) => { o.visible = true; o.position.y = y + 2.4 * (1 - sale(k)); o.rotation.y = -(1 - sale(k)) * 9; }, 330 + t.placa * 85 + (t.id % 4) * 40); });
    return fin;
  }

  puerta(W, H) {
    const { puerta, luz } = MUNDOS[this.mundo] || MUNDOS.A1, g = this.g, canto = new RoundedBoxGeometry(W / 2, 0.24, H, 2, 0.05);
    this.hojas = [-1, 1].map((s) => {
      const eje = new Group(), o = new Mesh(canto, laca(puerta)), cara = new Mesh(new PlaneGeometry(W / 2 - 0.06, H - 0.06).rotateX(-Math.PI / 2), new MeshPhysicalMaterial({ map: texPuerta(puerta, s, W / 2, H), roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.45 }));
      o.position.set((-s * W) / 4, -0.13, 0); cara.position.set((-s * W) / 4, -0.006, 0); o.receiveShadow = cara.receiveShadow = true; eje.position.x = (s * W) / 2; eje.add(o, cara); g.add(eje); return eje;
    });
    const mMarco = laca("#8f0c21"); g.add(this.mesa.anillo(W + 0.06, H + 0.06, 0.12, 0.42, 0.5, -0.32, mMarco), this.mesa.anillo(W + 0.02, H + 0.02, 0.1, 0.07, 0.36, -0.22, this.mOro), this.mesa.anillo(W + 0.86, H + 0.86, 0.5, 0.07, 0.4, -0.26, this.mOro));
    // clavos de palacio en el marco
    const n = [], paso = 1.05; for (let x = -W / 2; x <= W / 2 + 0.01; x += W / Math.round(W / paso)) for (const z of [-1, 1]) n.push([x, z * (H / 2 + 0.24)]); for (let z = -H / 2 + 1; z <= H / 2 - 0.9; z += (H - 2) / Math.round((H - 2) / paso)) for (const x of [-1, 1]) n.push([x * (W / 2 + 0.24), z]);
    const im = new InstancedMesh(new LatheGeometry([[0, 0.1], [0.06, 0.09], [0.1, 0.05], [0.12, 0]].map(([a, b]) => new Vector2(a, b)).reverse(), 14), this.mOro, n.length), M = new Matrix4(); n.forEach(([x, z], i) => im.setMatrixAt(i, M.makeTranslation(x, 0.17, z))); g.add(im);
    // detrás de la puerta: el paisaje y su luz
    this.vista = new Mesh(new PlaneGeometry(W, H).rotateX(-Math.PI / 2).translate(0, -0.6, 0), new MeshBasicMaterial({ color: luz, toneMapped: false })); this.vista.visible = false; g.add(this.vista);
    const alto = H > W, f = `${import.meta.env.BASE_URL}theme/sala/${FOTO[this.mundo] || FOTO.A1}`, url = alto ? f.replace(/[a-z]+$/, "fondo-movil") : f;
    new TextureLoader().load(`${url}.webp`, (t) => {
      if (this.mesa.muerta) return t.dispose(); t.colorSpace = SRGBColorSpace; const a = t.image.width / t.image.height, b = W / H; if (a > b) { t.repeat.x = b / a; t.offset.x = (1 - b / a) / 2; } else { t.repeat.y = a / b; t.offset.y = (1 - a / b) * 0.45; }
      this.vista.material.map = t; this.vista.material.color.set("#fff"); this.vista.material.needsUpdate = true; this.mesa.pedir(); return undefined;
    });
  }

  encuadrar(libre = this.libre || {}) { this.libre = libre; if (this.nivel) this.mesa.encuadrar({ ancho: this.nivel.W + 1.75, fondo: this.nivel.H + 1.75, inclinacion: 7, libre, alto: 0.4 }); }

  colocar() {
    this.nivel.placas.forEach((p, i) => { const o = this.placas[i], u = o.userData; o.visible = !p.fuera; o.position.set(p.x + (u.sacude ? Math.sin(u.sacude * 40) * 0.06 * u.sacude : 0), altura(i) + (u.entra || 0) + (p.suelta ? u.cae : 0), p.y); o.rotation.set(p.suelta ? u.cae * 0.12 : 0, -p.a, 0); });
  }

  latir(dt) {
    let sigue = false; const n = this.nivel; if (!n) return false;
    if (pesar(n, dt, this.quieto)) { sigue = true; n.placas.forEach((p, i) => { if (p.suelta && !p.fuera) this.placas[i].userData.cae += dt * 3.4; }); }
    for (const o of this.placas) if (o.userData.sacude > 0) { o.userData.sacude = Math.max(0, o.userData.sacude - dt * 2.4); sigue = true; }
    for (const [, o] of this.tornillos) { const u = o.userData; if (u.brilla) { u.llama += dt; u.cara.material.emissiveIntensity = this.quieto ? 0.75 : 0.5 + 0.35 * Math.sin(u.llama * 5); sigue = !this.quieto; } }
    for (const e of [...this.efectos]) if (e(dt)) sigue = true; else this.efectos.delete(e);
    if (sigue) this.colocar();
    return sigue;
  }

  libre_(t) { return t.en === "placa" && !tapadoPor(this.nivel.placas, t); }
  /** Caja en pantalla de un tornillo: { x, y, d } */
  donde(t) { const o = this.tornillos.get(t.id), a = this.mesa.aPantalla(o.position.x, o.position.y, o.position.z), b = this.mesa.aPantalla(o.position.x + R, o.position.y, o.position.z); return { x: a.x, y: a.y, d: Math.abs(b.x - a.x) * 2 }; }
  sacudir(p) { const i = this.nivel.placas.indexOf(p); if (i >= 0 && !this.quieto) { this.placas[i].userData.sacude = 1; this.mesa.pedir(); } }
  brillar(ids) { for (const [id, o] of this.tornillos) { const u = o.userData, b = ids.has(id); if (u.brilla && !b) u.cara.material.emissiveIntensity = 0.18; u.brilla = b; if (b) u.llama = 0; } this.mesa.pedir(); }

  mundoDe(x, y, alto) { const m = this.mesa, v = new Vector3((x / m.w) * 2 - 1, 1 - (y / m.h) * 2, 0.5).unproject(m.camara).sub(m.camara.position).normalize(), c = m.camara.position; return c.clone().addScaledVector(v, (alto - c.y) / v.y); }

  /** Saca un tornillo y lo lleva al hueco { x, y, d } (px del lienzo). `alSalir`: cuando deja la placa libre. */
  async quitar(t, meta, alSalir) {
    const m = this.mesa, o = this.tornillos.get(t.id), de = o.position.clone(); o.userData.brilla = false; o.userData.cara.material.emissiveIntensity = 0.18;
    const soltar = () => { const p = aflojar(this.nivel, t); if (p.suelta) { this.alCaer?.(p); if (!this.quieto) this.astillas(p); } alSalir?.(p); m.pedir(); };
    if (this.quieto) { soltar(); o.visible = false; m.pedir(); return; }
    let hecho = false; this.chispas(de, 9, TINTAS[t.pos]);
    await m.paso(230, (k) => { o.position.y = de.y + 0.95 * suave(k); o.rotation.y = suave(k) * 11; if (k > 0.55 && !hecho) { hecho = true; soltar(); } }); if (!hecho) soltar();
    if (m.muerta) return;
    const a = o.position.clone(), alto = 3.4, b = this.mundoDe(meta.x, meta.y, alto), p1 = m.aPantalla(b.x, alto, b.z), p2 = m.aPantalla(b.x + 1, alto, b.z), e = meta.d / (Math.abs(p2.x - p1.x) * R * 2), giro = o.rotation.y, arco = 1.5 + a.distanceTo(b) * 0.12;
    const q0 = new Quaternion(), eje = new Vector3(b.z - a.z, 0, a.x - b.x).normalize(), q1 = new Quaternion(), qy = new Quaternion(), Y = new Vector3(0, 1, 0), estela = { t: 0 };
    await m.paso(400, (k) => {
      const s = suave(k); o.position.lerpVectors(a, b, s); o.position.y += Math.sin(Math.PI * k) * arco; q1.setFromAxisAngle(eje, Math.sin(Math.PI * k) * 0.75); qy.setFromAxisAngle(Y, giro + (Math.ceil(giro / (Math.PI * 2)) * Math.PI * 2 - giro) * s); o.quaternion.copy(q0).multiply(q1).multiply(qy); o.scale.setScalar(1 + (e - 1) * s);
      if (k - estela.t > 0.09) { estela.t = k; this.chispas(o.position, 2, "#ffd36a", 0.5); }
    });
    if (m.muerta) return;
    this.chispas(b, 8, "#ffe6a0", 0.8); o.visible = false;
  }

  // ---------- chispas ----------
  chispas(p, n, color, fuerza = 1) {
    if (this.quieto) return;
    const pos = new Float32Array(n * 3), v = Array.from({ length: n }, () => { const a = Math.random() * Math.PI * 2, r = (1.5 + Math.random() * 2.6) * fuerza; return [Math.cos(a) * r, Math.random() * 2 * fuerza, Math.sin(a) * r]; });
    for (let i = 0; i < n; i++) pos.set([p.x, p.y + 0.15, p.z], i * 3);
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); const mat = new PointsMaterial({ map: this.tBrillo, color: new Color(color).lerp(new Color("#fff2c8"), 0.45), size: 0.42 * (0.6 + 0.4 * fuerza), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), o = new Points(g, mat); o.renderOrder = 90; o.frustumCulled = false; this.g.add(o);
    let t = 0; this.efectos.add((dt) => { t += dt / 0.55; const q = g.attributes.position; for (let i = 0; i < n; i++) { v[i][2] += dt * 6; q.setXYZ(i, q.getX(i) + v[i][0] * dt, q.getY(i) + v[i][1] * dt, q.getZ(i) + v[i][2] * dt); } q.needsUpdate = true; mat.opacity = Math.max(0, 1 - t * t); if (t < 1) return true; o.removeFromParent(); g.dispose(); mat.dispose(); return false; }); this.mesa.pedir();
  }
  astillas(p) { const i = this.nivel.placas.indexOf(p), b = p.f.borde, c = Math.cos(p.a), s = Math.sin(p.a), col = this.placas[i].children[0].material.color; for (let k = 0; k < b.length; k += 14) this.chispas({ x: p.x + b[k][0] * c - b[k][1] * s, y: altura(i), z: p.y + b[k][0] * s + b[k][1] * c }, 2, col, 0.7); }

  /** Se acabó el nivel: la puerta se abre y entra la luz del paisaje */
  async abrir() {
    const m = this.mesa, W = this.nivel.W + 0.9, H = this.nivel.H + 0.9, ini = { d: m.cam.d }; this.vista.visible = true;
    const rayos = [0, 1, 2, 3, 4].map((i) => { const o = new Mesh(new PlaneGeometry(0.5 + (i % 2) * 0.5, H * 1.25).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.tRayo ||= textura(64, 8, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(255,240,190,0)"); g.addColorStop(0.5, "rgba(255,240,190,.8)"); g.addColorStop(1, "rgba(255,240,190,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: AdditiveBlending, side: DoubleSide, toneMapped: false })); o.position.set((i - 2) * W * 0.17, 0.4 + i * 0.05, 0); o.rotation.y = (i - 2) * -0.13; this.g.add(o); return o; });
    let ch = 0;
    await m.paso(1900, (t) => {
      const k = t < 0.12 ? -0.02 * Math.sin((t / 0.12) * Math.PI) : suave((t - 0.12) / 0.88) * 0.985; this.hojas[0].rotation.z = -k * (Math.PI / 2) * -1; this.hojas[1].rotation.z = k * (Math.PI / 2) * -1;
      m.cam.d = ini.d * (1 - 0.07 * suave(t)); m.aplicarCamara(); rayos.forEach((o, i) => { o.material.opacity = Math.sin(Math.PI * lim(t * 1.15, 0, 1)) * 0.7; o.scale.x = 1 + t * (1.5 + (i % 3)); });
      if (t - ch > 0.12) { ch = t; for (let i = 0; i < 3; i++) this.chispas({ x: (Math.random() - 0.5) * W * t, y: 1, z: (Math.random() - 0.5) * H * 0.8 }, 6, ["#ffd36a", "#ff8fa8", "#9affd0"][i], 1.1); }
    });
    rayos.forEach((o) => { o.removeFromParent(); o.geometry.dispose(); o.material.map = null; o.material.dispose(); });
  }

  vaciar() {
    if (!this.g) return; for (const m of [...this.mesa.pasos]) { this.mesa.pasos.delete(m); m.ok(); } this.efectos.clear(); this.g.removeFromParent();
    const fijo = new Set([this.gTornillo, this.gCara, ...cache.values(), this.mOro, this.mBorde, ...this.vidrios]);
    this.g.traverse((o) => { if (o.geometry && !fijo.has(o.geometry)) o.geometry.dispose(); const q = o.material; if (q && !fijo.has(q)) { if (q.map && ![...caras.values(), this.tBrillo, this.tRayo].includes(q.map)) q.map.dispose(); q.dispose(); } });
    this.g = null; this.placas = []; this.tornillos.clear(); this.nivel = null;
  }
  destruir() { this.vaciar(); this.mesa.destruir(); this.gTornillo.dispose(); this.gCara.dispose(); [this.mOro, this.mBorde, ...this.vidrios].forEach((q) => q.dispose()); this.tBrillo.dispose(); this.tRayo?.dispose(); caras.forEach((t) => t.dispose()); caras.clear(); }
}
