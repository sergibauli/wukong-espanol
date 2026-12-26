// v37 · Memory: el mundo que rodea la bandeja. Flota sobre un mar de nubes, de noche; con cada pareja brota una pieza
// (pabellón, pagoda, árbol, barca…), sube un farolillo y amanece un poco más. `dia` va de 0 (noche) a 1.
import { AdditiveBlending, Color, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector2, Vector3 } from "three";
import { muelle } from "../../../components/tres/motor.js";
import { chispa } from "./arte.js";

const NOCHE = new Color("#5a6cc4"), DIA = new Color("#ffffff"), NUBE_N = new Color("#5a68b4"), NUBE_D = new Color("#fff0d8");
const FAROLES = 22;
export function crearMundo(escena, texturas, repintar) {
  const g = new Group(); escena.add(g);
  const geo = new PlaneGeometry(1, 1).translate(0, 0.5, 0), gN = new PlaneGeometry(1, 1);
  const mapas = new Map(), pedir = (url) => { if (!mapas.has(url)) mapas.set(url, texturas.load(url, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.userData.lista = true; repintar(); })); return mapas.get(url); };
  const tinte = new Color(), tNube = new Color();
  let piezas = [], nubes = [], clase = null, dia = 0, metaDia = 0, M = null;

  /* farolillos de papel: cuerpo torneado que se ilumina por dentro y su halo */
  const perfil = [[0.001, 0], [0.26, 0], [0.3, 0.08], [0.4, 0.5], [0.42, 0.74], [0.34, 0.96], [0.16, 1.06], [0.001, 1.08]].map(([x, y]) => new Vector2(x, y));
  const gF = new LatheGeometry(perfil, 20), mF = new MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
  mF.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vF;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvF = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vF;").replace("#include <opaque_fragment>", `
      float n = smoothstep(1.1, -.05, vF.y), nerv = .9 + .1 * cos(atan(vF.z, vF.x) * 8.);
      outgoingLight = mix(vec3(.8, .13, .03), vec3(1.5, .82, .3), n * n) * nerv;
      #include <opaque_fragment>`);
  };
  const faroles = new InstancedMesh(gF, mF, FAROLES), mH = new MeshBasicMaterial({ map: chispa(), color: "#ff8a2e", transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), halos = new InstancedMesh(gN, mH, FAROLES);
  faroles.frustumCulled = halos.frustumCulled = false; halos.renderOrder = 1; g.add(faroles, halos);
  const F = Array.from({ length: FAROLES }, (_, i) => ({ x: ((i * 0.618) % 1) - 0.5, y: (i * 0.377) % 1, z: 0.3 + ((i * 0.733) % 1) * 1.5, v: 0.018 + ((i * 0.291) % 1) * 0.018, tam: 0.13 + ((i * 0.457) % 1) * 0.12 }));
  const m4 = new Matrix4(), v = new Vector3(), e = new Vector3(), q = new Quaternion(), q0 = new Quaternion();

  // resplandor cálido detrás del templo
  const gloria = new Mesh(gN, new MeshBasicMaterial({ map: mH.map, color: "#ff9a48", transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false, toneMapped: false })); gloria.renderOrder = -4; g.add(gloria);
  const quitarPiezas = () => { for (const p of piezas) { g.remove(p.g); p.mats.forEach((m) => m.dispose()); } piezas = []; };
  const pintar = () => { tinte.copy(NOCHE).lerp(DIA, dia); tNube.copy(NUBE_N).lerp(NUBE_D, dia); piezas.forEach((p, i) => { p.mats[0].color.copy(tinte); if (!i) p.mats[0].color.lerp(DIA, 0.55 * (1 - dia)); p.mats[1].color.copy(tinte).multiplyScalar(0.42); }); for (const n of nubes) n.m.material.color.copy(tNube); };
  const colocar = () => {
    const { bw, bd, u } = M;
    for (const p of piezas) p.g.position.set(p.x * Math.max(bw, u * 2.6), 0, -bd / 2 - p.z * u - 0.35);
  };
  return {
    get piezas() { return piezas.length; },
    /** m: { bw, bd, u (tamaño del decorado), mundo: el de MUNDOS, hechas: cuántas piezas ya están en pie } */
    montar(m) {
      const cambia = clase !== m.mundo || !piezas.length || !M; M = m; clase = m.mundo;
      if (cambia) {
        quitarPiezas();
        piezas = m.mundo.piezas.map(([n, x, z, alto, vuela = 0]) => {
          const p = { g: new Group(), x, z, alto, vuela, s: { x: 0, v: 0 }, pie: false };
          const t = pedir(`./juegos/memory/pieza-${n}.webp`); p.t = t;
          const cara = new MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.25, toneMapped: false }), lado = new MeshBasicMaterial({ map: t, alphaTest: 0.5, toneMapped: false });
          p.mats = [cara, lado];
          for (let i = 0; i < 6; i++) { const o = new Mesh(geo, i ? lado : cara); o.position.z = -i * 0.018; p.g.add(o); }
          p.g.visible = false; g.add(p.g); return p;
        });
      }
      piezas.forEach((p, i) => { p.pie = i < m.hechas; p.s.x = p.pie ? 1 : 0; p.s.v = 0; });
      // mar de nubes: bancos detrás, a los pies del decorado y por delante de la bandeja
      for (const n of nubes) { g.remove(n.m); n.m.material.dispose(); }
      const { bw, bd, u } = m, an = Math.max(bw, u * 2.6), t = [0, 1, 2].map((i) => pedir(`./theme/ruta/mundo/A1/nube${i}.webp`));
      const pon = (i, x, y, z, w, op, orden) => { const o = new Mesh(gN, new MeshBasicMaterial({ map: t[i % 3], transparent: true, opacity: op, depthWrite: false, toneMapped: false })); o.renderOrder = orden; g.add(o); return { m: o, x, y, z, w, f: x * 3 + z }; };
      nubes = [];
      for (let i = 0; i < 9; i++) nubes.push(pon(i, (i / 8 - 0.5) * an * 2.5, -0.25 * u - (i % 2) * 0.12 * u, -bd / 2 - 1.5 * u, u * 1.7, 0.9, -5));
      for (let i = 0; i < 8; i++) nubes.push(pon(i + 1, (i / 7 - 0.5) * an * 2.1, -0.12 * u - (i % 2) * 0.1 * u, -bd / 2 - 0.16 * u - 0.3, u * 1.05, 0.95, 3));
      for (let i = 0; i < 9; i++) nubes.push(pon(i, (i / 8 - 0.5) * an * 2.6, -1.5 - (i % 3) * 0.25, bd / 2 - 0.2 - (i % 2) * bd * 0.5, u * 1.9, 0.92, -4));
      for (let i = 0; i < 7; i++) nubes.push(pon(i + 2, (i / 6 - 0.5) * an * 2.3, -1 - (i % 2) * 0.2, bd / 2 + 0.75, u * 1.35, 0.9, -3));
      colocar(); pintar();
    },
    /** brota la siguiente pieza; devuelve dónde, para el polvo de oro */
    brotar(cuantas, quieto) {
      const nuevas = [];
      piezas.forEach((p, i) => { if (i < cuantas && !p.pie) { p.pie = true; if (quieto) p.s.x = 1; nuevas.push(p.g.position); } });
      return nuevas;
    },
    /** final: el pabellón del fondo se hunde en las nubes; el bueno se levanta en la bandeja */
    fiesta(quieto) { const p = piezas[0]; if (p) { p.pie = false; if (quieto) p.s.x = 0; } },
    dia(x, ya) { metaDia = x; if (ya) { dia = x; pintar(); } },
    paso(dt, t, camara, quieto) {
      if (!M) return;
      if (Math.abs(metaDia - dia) > 0.0005) { dia += (metaDia - dia) * (quieto ? 1 : Math.min(1, dt * 1.3)); pintar(); }
      const { u, bw, bd } = M, T = quieto ? 0 : t;
      for (const p of piezas) {
        if (!quieto) muelle(p.s, p.pie ? 1 : 0, dt, 60, p.pie ? 7.5 : 14);
        const k = p.s.x, im = p.t.image;
        p.g.visible = k > 0.01 && !!im;
        if (!p.g.visible) continue;
        const h = p.alto * u;
        p.g.position.y = -0.36 + p.vuela * u + (p.vuela ? Math.sin(T * 0.55 + p.x * 11) * 0.05 * u : 0) - (1 - k) * (h * 0.95 + p.vuela * u);
        p.g.rotation.set(-0.34, 0, Math.sin(T * 0.8 + p.x * 9) * 0.006);
        p.g.scale.set(h * (im.width / im.height) * (1 + (1 - Math.min(1, k)) * 0.1), h, h);
      }
      for (const n of nubes) {
        const im = n.m.material.map.image; n.m.visible = !!im; if (!im) continue;
        n.m.position.set(n.x + Math.sin(T * 0.11 + n.f) * 0.35, n.y + Math.sin(T * 0.4 + n.f * 2) * 0.05, n.z);
        n.m.quaternion.copy(camara.quaternion); n.m.scale.set(n.w, (n.w * im.height) / im.width, 1);
      }
      gloria.position.set(0, 0.5 * u, -bd / 2 - 0.75 * u - 0.35); gloria.quaternion.copy(camara.quaternion); gloria.scale.setScalar(u * 3.4); gloria.material.opacity = (0.42 + Math.sin(T * 1.3) * 0.04) * (1 - dia * 0.35) * (piezas[0]?.s.x || 0);
      const alto = u * 2.6, an = Math.max(bw, u * 2.6) * 2.1;
      F.forEach((f, i) => {
        const y = (f.y + T * f.v) % 1, z = -bd / 2 - (0.5 + f.z) * u, s = f.tam * u * 0.8 * Math.min(1, y * 8);
        v.set(f.x * an + Math.sin(T * 0.3 + i) * 0.2, -0.6 + y * alto, z);
        q0.set(Math.sin(T * 0.7 + i) * 0.05, 0, Math.cos(T * 0.6 + i) * 0.05, 1).normalize();
        faroles.setMatrixAt(i, m4.compose(v, q0, e.setScalar(s)));
        v.y += s * 0.45; halos.setMatrixAt(i, m4.compose(v, q.copy(camara.quaternion), e.setScalar(s * 4.2 * (1 + Math.sin(T * 3 + i * 2) * 0.05))));
      });
      faroles.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = true;
      mH.opacity = 0.62 - dia * 0.25;
    },
    fuera() { quitarPiezas(); gloria.material.dispose(); for (const n of nubes) n.m.material.dispose(); for (const t of mapas.values()) t.dispose(); for (const x of [geo, gN, gF, mF, mH.map, mH, faroles, halos]) x.dispose(); },
  };
}
