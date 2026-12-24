// v34 · La acuñación: la medalla de tres/medallon.js nace en piedra del nivel y el oro sube por dentro hasta la altura
// de lo estudiado. Al completar la unidad, el oro funde el relieve, un aro de acuñar baja, se cierra sobre el canto y,
// con el golpe, el motivo nace del centro hacia fuera. El aro es abierto: la medalla se ve todo el rato.
// Envuelve a crearMedallon sin tocarlo: parchea sus materiales con un uniforme común (altura del oro en el mundo).
import {
  AdditiveBlending, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PointLight, Points, PointsMaterial, RingGeometry, TorusGeometry, Vector2,
} from "three";
import crearMedallon, { oro } from "../tres/medallon.js";
import { suave, tramo } from "../tres/motor.js";
import { textura } from "../tres/relieve.js";
import { MATERIAL, RF } from "./acunar.js";
import { pedirCara } from "./moneda.js";

export const MEDIO = 1.75; // media altura del encuadre, en radios de medalla (deja sitio al cuño y a las chispas)
const altura = (p) => -1.06 + 2.12 * p;

// Disco polar con el relieve de la talla (los mapas ponen el detalle fino)
function disco({ n, k, alt }) {
  const NR = 44, NA = 132, pos = [], uv = [], nor = [], idx = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
    const r = (i / NR) * RF, a = (j / NA) * Math.PI * 2, x = Math.sin(a) * r, y = Math.cos(a) * r;
    const u = Math.min(n - 1, Math.round((x + RF) * k)), v = Math.min(n - 1, Math.round((RF - y) * k));
    pos.push(x, y, i === NR ? 0 : alt[v * n + u]);
    uv.push((x + RF) / (2 * RF), (y + RF) / (2 * RF));
    nor.push(0, 0, 1);
    if (i < NR && j < NA) { const p = i * (NA + 1) + j, q = p + NA + 1; idx.push(p, q + 1, q, p, p + 1, q + 1); }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

// El anverso lleva la talla de la unidad (la misma que su moneda del mueble); el reverso, su número en caligrafía
async function crearPieza(vista, ini) {
  // el anverso propio del medallón no se usa: se le pide pequeño y en blanco
  const pequena = new Proxy(vista, { get: (o, c) => (c === "px" ? 256 : typeof o[c] === "function" ? o[c].bind(o) : o[c]) });
  const n = (vista.px || 400) > 420 ? 1024 : 768;
  const [base, c] = await Promise.all([crearMedallon(pequena, { ...ini, motivo: "icono", icono: " " }), pedirCara({ unidad: ini.unidad, nivel: ini.nivel, n })]);
  let cara = null;
  base.escena.traverse((o) => { if (!cara && o.isMesh && o.material.normalMap) cara = o; });
  const orm = textura(c.orm, n, n, { aniso: 8 });
  cara.geometry = disco(c);
  cara.material = new MeshStandardMaterial({
    map: textura(c.mapa, n, n, { srgb: true, aniso: 8 }), aoMap: orm, roughnessMap: orm, metalnessMap: orm, normalMap: textura(c.nor, n, n, { aniso: 8 }),
    roughness: 1, metalness: 1, envMapIntensity: 1.2, aoMapIntensity: 0.9,
  });
  return base;
}

export default async function crearAcunacion(vista, ini) {
  const base = await crearPieza(vista, ini);
  const { escena, camara } = base, quieto = vista.quieto;
  const [r, g, b] = (MATERIAL[ini.nivel] || MATERIAL.A1).piedra;
  const uni = { uOro: { value: altura((ini.progreso || 0) / 100) }, uCalor: { value: 0 }, uFase: { value: ini.unidad || 0 }, uFunde: { value: 0 }, uNace: { value: 0 }, uPiedra: { value: new Color().setRGB(r / 255, g / 255, b / 255, "srgb") } };

  const parchear = (m) => {
    if (!m.isMeshStandardMaterial || m.userData.acunada) return;
    m.userData.acunada = true;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;\nvarying vec3 vPieza;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz; vPieza = transformed;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;\nvarying vec3 vPieza;\nuniform float uOro, uCalor, uFase, uFunde, uNace;\nuniform vec3 uPiedra;")
        .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
          float onda = 0.028 * sin(vMundo.x * 7.0 + uFase) + 0.014 * sin(vMundo.x * 17.0 + uFase * 2.0);
          float frente = uOro - vMundo.y - onda;
          float dorado = smoothstep(-0.02, 0.02, frente);
          float veta = 1.0 + 0.06 * sin(vPieza.x * 9.0 + vPieza.y * 13.0 + sin(vPieza.y * 7.0 + uFase) * 2.4) + 0.035 * sin(vPieza.x * 31.0 - vPieza.y * 23.0);
          vec3 roca = uPiedra * sqrt(uPiedra) * vec3(0.5, 0.62, 0.72) * veta * mix(0.36, 2.1, smoothstep(0.66, 0.97, metalnessFactor));
          vec3 pulido = mix(diffuseColor.rgb * 1.25, pow(diffuseColor.rgb, vec3(0.62)) * vec3(1.0, 0.93, 0.72), metalnessFactor);
          // oro fundido sin relieve; el motivo nace del centro hacia fuera al golpe
          float radio = length(vPieza.xy);
          float liso = uFunde * dorado * step(radio, 0.79) * smoothstep(uNace - 0.05, uNace + 0.05, radio);
          pulido = mix(pulido, vec3(1.0, 0.5, 0.1), liso);
          metalnessFactor = mix(metalnessFactor, 1.0, liso);
          roughnessFactor = mix(roughnessFactor, 0.44, liso);
          diffuseColor.rgb = mix(roca, pulido, dorado);
          roughnessFactor = mix(0.46, roughnessFactor, dorado);
          metalnessFactor = mix(0.04, metalnessFactor, dorado);`)
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, liso * 0.94));")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          diffuseColor.rgb *= mix(0.25 + 0.75 * smoothstep(0.45, 0.98, normal.z), 1.0, dorado); // la talla de la piedra, marcada en las laderas
          float filo = exp(-abs(frente) * 26.0) * step(-1.04, uOro) * step(uOro, 1.04);
          float brasa = smoothstep(0.55, 0.0, frente) * dorado * step(uOro, 1.04);
          totalEmissiveRadiance += vec3(1.0, 0.46, 0.1) * (filo * (0.2 + 3.2 * uCalor) + brasa * 0.75 * uCalor);
          totalEmissiveRadiance += vec3(1.0, 0.62, 0.2) * uFunde * exp(-abs(radio - uNace) * 22.0) * step(0.01, uNace) * step(radio, 0.79) * 1.6;
          totalEmissiveRadiance += vec3(0.55, 0.17, 0.01) * liso * uCalor * (0.55 + 0.25 * sin(vPieza.x * 6.0 + vPieza.y * 4.0 + sin(vPieza.y * 9.0) * 1.3));
          totalEmissiveRadiance += diffuseColor.rgb * dorado * metalnessFactor * 0.16;`);
    };
    m.customProgramCacheKey = () => "acunada-v34";
    m.needsUpdate = true;
  };
  // el progreso ya lo cuenta la altura del oro: el canal del borde conserva su colada tal cual
  const coladas = new Set();
  const repasar = () => escena.traverse((o) => { if (o.isMesh && !coladas.has(o.material)) o.material.emissiveIntensity === 0.35 ? coladas.add(o.material) : parchear(o.material); });
  repasar();

  // ---- El aro de acuñar: virola de acero y laca con abrazaderas de oro, abierta por el centro ----
  const cuno = new Group();
  const acero = new MeshStandardMaterial({ color: "#8a8d96", metalness: 1, roughness: 0.3, envMapIntensity: 1.1 });
  const laca = new MeshStandardMaterial({ color: "#8c0f22", metalness: 0.25, roughness: 0.24, envMapIntensity: 1 });
  const dorado = oro({ roughness: 0.3 });
  const anillo = (perfil, mat) => {
    const geo = new LatheGeometry(perfil.map(([x, y]) => new Vector2(x, y)), 96);
    geo.rotateX(Math.PI / 2);
    cuno.add(new Mesh(geo, mat));
  };
  anillo([[1.03, -0.1], [1.02, 0.02], [1.04, 0.1], [1.1, 0.13], [1.13, 0.1]].reverse(), acero);
  anillo([[1.11, 0.08], [1.13, 0.12], [1.2, 0.12], [1.23, 0.06], [1.23, -0.1]].reverse(), laca);
  for (const [R, t, z] of [[1.125, 0.016, 0.125], [1.22, 0.016, 0.09]]) {
    const m = new Mesh(new TorusGeometry(R, t, 10, 110), dorado);
    m.position.z = z;
    cuno.add(m);
  }
  const gRemache = new LatheGeometry([[0, 0.032], [0.02, 0.026], [0.03, 0]].map(([x, y]) => new Vector2(x, y)), 16);
  gRemache.rotateX(Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const m = new Mesh(gRemache, dorado), a = ((i + 0.5) / 16) * Math.PI * 2;
    m.position.set(Math.cos(a) * 1.168, Math.sin(a) * 1.168, 0.118);
    cuno.add(m);
  }
  // cuatro mordazas que se cierran sobre el canto en el golpe
  const mordazas = [0, 1, 2, 3].map((i) => {
    const eje = new Group(), m = new Mesh(new CylinderGeometry(0.055, 0.08, 0.2, 4, 1), dorado);
    eje.rotation.z = (i * Math.PI) / 2;
    m.rotation.y = Math.PI / 4;
    m.scale.z = 0.6;
    m.position.set(0, 1.32, 0.14);
    eje.add(m);
    cuno.add(eje);
    return m;
  });
  cuno.visible = false;
  escena.add(cuno);

  // ---- Golpe: destello, onda y chispas ----
  const flash = new PointLight("#ffdf9a", 0, 9, 1.4);
  flash.position.set(-0.3, 0.5, 1.5);
  escena.add(flash);
  const onda = new Mesh(new RingGeometry(1.14, 1.22, 96), new MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  onda.position.z = -0.2;
  onda.visible = false;
  escena.add(onda);
  const N = 130, pos = new Float32Array(N * 3), vel = [];
  const gCh = new BufferGeometry();
  gCh.setAttribute("position", new Float32BufferAttribute(pos, 3));
  const chispas = new Points(gCh, new PointsMaterial({ color: "#ffd27a", size: 0.085, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  chispas.visible = false;
  chispas.frustumCulled = false;
  escena.add(chispas);
  const soltarChispas = () => {
    const p = gCh.attributes.position;
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2, v = 1.1 + Math.random() * 2.3;
      p.setXYZ(i, Math.cos(a) * 1.04, Math.sin(a) * 1.04, 0.12);
      vel[i] = [Math.cos(a) * v, Math.sin(a) * v + 0.7, Math.random() * 1.2];
    }
    p.needsUpdate = true;
  };

  let v = { ...ini }, desde = 0, hasta = (ini.progreso || 0) / 100, t = -1, dura = 1, golpe = -9, orden = null, haDado = false;
  const poner = (p) => { uni.uOro.value = p >= 1 ? 1.4 : p <= 0 ? -1.4 : altura(p); };
  const verter = (a, b, seg) => { desde = a; hasta = b; t = 0; dura = seg; poner(a); };
  poner(hasta);

  return {
    ...base,
    redim(w, h) { camara.fov = (Math.atan(MEDIO / 5.15) * 360) / Math.PI; if (w < h) camara.fov = (Math.atan(((MEDIO / 5.15) * h) / w) * 360) / Math.PI; },
    actualizar(nuevo, primera) {
      v = nuevo;
      const meta = (v.progreso || 0) / 100;
      if (quieto) { poner(meta); base.actualizar(v, primera); return; }
      if (primera) {
        base.actualizar({ ...v, progreso: v.desde ?? v.progreso }, true);
        if (v.entrada && meta > 0 && v.desde == null) verter(0, meta, 0.7 + meta * 0.7);
        else poner(v.desde != null ? v.desde / 100 : meta);
        return;
      }
      // «acunar» lanza el momento: el oro sube de lo que había a lo que hay y, si la unidad está completa, cae el cuño
      if (v.acunar && v.acunar !== orden) {
        orden = v.acunar;
        verter((v.desde ?? 0) / 100, meta >= 1 ? 1.04 : meta, meta >= 1 ? 1.25 : 1.1);
        if (meta >= 1) golpe = -2.05; // el aro entra cuando el oro está casi arriba
        else base.actualizar({ ...v }, false);
      } else if (golpe < -5 && t < 0) { base.actualizar(v, false); poner(meta); }
    },
    paso(dt) {
      let vivo = base.paso(dt);
      repasar();
      if (quieto) return vivo;
      if (t >= 0) {
        t += dt;
        const k = suave(tramo(t / dura, 0, 1));
        poner(Math.min(1.03, desde + (hasta - desde) * k));
        uni.uCalor.value = Math.min(1, tramo(t, 0, 0.2));
        if (t >= dura) { t = -1; if (hasta < 1) poner(hasta); }
        vivo = true;
      } else if (uni.uCalor.value > 0 && golpe < 0) {
        uni.uCalor.value = Math.max(0, uni.uCalor.value - dt * 1.3);
        vivo = true;
      }
      if (orden && golpe > -5 && (v.progreso || 0) >= 100) {
        golpe += dt;
        // baja por delante, se centra, se cierra de golpe y se retira hacia quien mira
        const cae = suave(tramo(golpe, -0.95, -0.3)), cierra = tramo(golpe, -0.14, 0) ** 3, sube = suave(tramo(golpe, 0.75, 1.35));
        cuno.visible = golpe > -0.95 && sube < 1;
        cuno.position.set(0, 2.9 * (1 - cae) + 3.1 * sube, 0.55 - 0.5 * cierra + 0.5 * sube);
        cuno.rotation.set(-0.75 * (1 - cae) - 0.5 * sube, 0, 0.9 * (1 - cae) + 0.3 * cierra);
        for (const m of mordazas) m.position.y = 1.3 - 0.17 * cierra + 0.17 * tramo(golpe, 0.6, 0.75);
        uni.uFunde.value = golpe < 0.9 ? suave(tramo(golpe, -0.95, -0.35)) : 0;
        uni.uNace.value = golpe < 0 ? 0 : 0.9 * suave(tramo(golpe, 0.02, 0.8));
        if (golpe < 0) uni.uCalor.value = Math.max(uni.uCalor.value, 0.8 * uni.uFunde.value);
        if (golpe >= 0 && !haDado) {
          haDado = true;
          poner(1);
          t = -1;
          soltarChispas();
          v.alGolpe?.();
          mandarFinal();
        }
        if (golpe >= 0) {
          const f = golpe;
          uni.uCalor.value = Math.max(0, 1 - f * 1.1);
          flash.intensity = 34 * Math.exp(-f * 6);
          onda.visible = f < 0.7;
          onda.scale.setScalar(1 + 0.9 * suave(tramo(f, 0, 0.7)));
          onda.material.opacity = 0.75 * (1 - tramo(f, 0, 0.7));
          chispas.visible = f < 1.1;
          chispas.material.opacity = 1 - tramo(f, 0.35, 1.1);
          const p = gCh.attributes.position;
          for (let i = 0; i < N; i++) {
            const q = vel[i];
            q[1] -= 3.4 * dt;
            p.setXYZ(i, p.getX(i) + q[0] * dt, p.getY(i) + q[1] * dt, p.getZ(i) + q[2] * dt);
          }
          p.needsUpdate = true;
          // retroceso de la medalla y temblor del plano
          camara.position.y = 0.05 * Math.exp(-f * 9) * Math.sin(f * 70);
          camara.position.z = 5.15 - 0.2 * Math.exp(-f * 8);
        }
        if (golpe > 3.2) { golpe = -9; flash.intensity = 0; uni.uCalor.value = 0; camara.position.set(0, 0, 5.15); cuno.visible = onda.visible = chispas.visible = false; }
        vivo = true;
      }
      return vivo;
    },
  };
  // la vuelta de honor y el barrido de luz son los del propio medallón al pasar a 100
  function mandarFinal() { setTimeout(() => { if (!vista.muerta) { base.actualizar({ ...v, progreso: 100 }, false); vista.repintar(); } }, 1350); }
}
