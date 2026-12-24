// Fichas del palacio · la mesa 3D: fichas de hueso y jade sobre laca. Todas las fichas son una sola malla instanciada
// (cuerpo) más una por atlas de caras: medio centenar de piezas en 4-6 llamadas de dibujo.
import {
  AdditiveBlending, BufferAttribute, Euler, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, OctahedronGeometry, PlaneGeometry, Quaternion, ShaderChunk, Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CURVAS, Mesa3D } from "../mesa3d.js";
import { azar, laca, losa, oro, texMadera, textura } from "../materiales.js";
import { GRUESO, huecosBandeja, letraMinima, medirMesa } from "./medidasMesa.js";
import { grabar, grabarMaqueta } from "./letraFicha.js";

const G = GRUESO, BASE = G * 0.36;
const LIBRE = 0.1; // las libres asoman
const APARTA = 170; // ms que tarda la pieza anterior en quitarse de en medio
const FUSION = { sube: 300, choca: 380, funde: 500, gira: 930, fin: 1200 }; // ms
const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const mezcla = (a, b, k) => a + (b - a) * k;
const EJE_X = new Vector3(1, 0, 0), EJE_Z = new Vector3(0, 0, 1);

/** Cuerpo: dorso de jade y frente de hueso, en una geometría con color por vértice. */
function cuerpoFicha(r) {
  const pintar = (g, [cr, cg, cb]) => {
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([cr, cg, cb], i * 3);
    g.setAttribute("color", new BufferAttribute(col, 3));
    g.clearGroups();
    return g;
  };
  const jade = pintar(losa(0.965, r - 0.035, BASE, 0.1, 0.03, 2), [0.03, 0.27, 0.13]);
  const hueso = pintar(losa(0.965, r - 0.035, G - BASE, 0.1, 0.055, 3), [0.93, 0.88, 0.77]);
  hueso.translate(0, BASE, 0);
  const g = mergeGeometries([jade, hueso]);
  jade.dispose();
  hueso.dispose();
  return g;
}

// aEstado: x = luz (0 bloqueada, 1 libre) · y = jade (0 hueso, 1 fundida) · z = tinta
const VERTICE = "attribute vec3 aEstado;\nvarying vec3 vEstado;\nvarying vec3 vSitio;\nvarying float vSemilla;\n";
const ESTADO = "#include <begin_vertex>\nvEstado = aEstado; vSitio = position; vSemilla = float(gl_InstanceID);";
const SOMBRA_BLOQUEADA = "vec3(.42,.37,.36)";
// Las fichas libres no reciben sombra de sus vecinas: siempre a plena luz
const LUCES = ShaderChunk.lights_fragment_begin.replace(/getShadow\(([^;]*)\) : 1\.0;/g, "mix( getShadow($1), 1.0, vEstado.x * .92 ) : 1.0;");
// Veta suave de piedra: ruido en tres escalas, distinta en cada pieza
const PIEDRA = `
  float azar3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float ruido3(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(azar3(i), azar3(i + vec3(1,0,0)), f.x), mix(azar3(i + vec3(0,1,0)), azar3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(azar3(i + vec3(0,0,1)), azar3(i + vec3(1,0,1)), f.x), mix(azar3(i + vec3(0,1,1)), azar3(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float nube(vec3 p) { return ruido3(p) * .55 + ruido3(p * 2.3) * .3 + ruido3(p * 5.1) * .15; }`;
function materialCuerpo() {
  const m = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 0.45, clearcoatRoughness: 0.3, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = VERTICE + s.vertexShader.replace("#include <begin_vertex>", ESTADO);
    s.fragmentShader = `varying vec3 vEstado;\nvarying vec3 vSitio;\nvarying float vSemilla;\nfloat turbio = 0.;\n${PIEDRA}\n` + s.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
        diffuseColor.rgb *= 1. - .045 * smoothstep(.2, 1., sin(vSitio.x * 26. + sin(vSitio.z * 5.) * 1.4));
        if (vEstado.y > .01) {
          vec3 dentro = vSitio * vec3(2.1, 1.6, 2.6) + vSemilla * 5.37;
          turbio = nube(dentro);
          float hebra = 1. - abs(2. * nube(dentro * .8 + 9.) - 1.);
          vec3 piedra = mix(vec3(.006,.088,.047), vec3(.026,.20,.115), smoothstep(.3, .7, turbio)) + vec3(.04,.10,.06) * smoothstep(.9, 1., hebra);
          diffuseColor.rgb = mix(diffuseColor.rgb, piedra, vEstado.y);
        }
        diffuseColor.rgb *= mix(${SOMBRA_BLOQUEADA}, vec3(1.), max(vEstado.x, vEstado.y));`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .46, vEstado.y);")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - .92 * vEstado.y; material.specularColor *= 1. - .6 * vEstado.y;")
      .replace("#include <lights_fragment_begin>", LUCES)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += vEstado.y * vec3(.012,.085,.047) * (.35 + turbio + 1.7 * pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.));`);
  };
  return m;
}
/** Cara grabada. Las libres llevan además un filete de oro en el canto (`filo`), para no depender solo del tono. */
function materialCara(mapa, r, filo) {
  const m = new MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.55, envMapIntensity: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const lado = `vec2(.92, ${(r - 0.07).toFixed(4)})`;
  m.onBeforeCompile = (s) => {
    s.vertexShader = "attribute vec4 aCelda;\nvarying vec2 vCara;\n" + VERTICE + s.vertexShader.replace("#include <begin_vertex>", `${ESTADO} vCara = uv; vMapUv = aCelda.xy + uv * aCelda.zw;`);
    s.fragmentShader = "varying vec3 vEstado;\nvarying vec2 vCara;\n" + s.fragmentShader
      .replace("#include <map_fragment>", `#include <map_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb * mix(${SOMBRA_BLOQUEADA}, vec3(1.), vEstado.x), vec3(1.,.80,.36), vEstado.y);
        diffuseColor.a *= vEstado.z;
        vec2 q = abs(vCara - .5) * ${lado} - ${lado} * .5 + .09;
        float borde = length(max(q, 0.)) - .09;
        float oro = ${filo ? "1." : "0."} * smoothstep(-.040, -.032, borde) * (1. - smoothstep(-.010, -.002, borde)) * vEstado.x * (1. - vEstado.y);
        diffuseColor = mix(diffuseColor, vec4(.78,.44,.05,1.), oro);`)
      .replace("#include <lights_fragment_begin>", LUCES)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vEstado.y * vec3(.34,.25,.09) + oro * vec3(.16,.08,.0);");
  };
  m.customProgramCacheKey = () => `cara${lado}${filo}`;
  return m;
}

/** Tablero de laca bermellón con filetes y nubes de oro incrustados. */
function texLaca(A, F, zonas) {
  const lado = 1024, W = A >= F ? lado : Math.round((lado * A) / F), H = A >= F ? Math.round((lado * F) / A) : lado, u = W / A;
  return textura(W, H, (c) => {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#8d1220"); g.addColorStop(0.55, "#6c0c18"); g.addColorStop(1, "#4c0710");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const r = azar(5);
    // Nubes talladas tono sobre tono
    c.lineWidth = u * 0.035;
    c.lineCap = "round";
    for (let z = 0.7, fila = 0; z < F; z += 1.35, fila++) for (let x = fila % 2 ? 0.3 : 1.4; x < A + 1; x += 2.3) {
      c.strokeStyle = r() > 0.5 ? "rgba(255,150,110,.10)" : "rgba(20,0,4,.20)";
      for (const [dx, dy, rad] of [[-0.34, 0, 0.26], [0.06, -0.14, 0.34], [0.46, 0.02, 0.24]]) for (let k = 0; k < 3; k++) {
        c.beginPath(); c.arc((x + dx) * u, (z + dy) * u, (rad - k * 0.09) * u, Math.PI * 0.95, Math.PI * 2.35); c.stroke();
      }
    }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,190,150,${r() * 0.05})`; c.fillRect(r() * W, r() * H, 1.5, 1.5); }
    // Filete de oro con esquinas en ruyi alrededor del juego
    for (const { x, z, ancho, fondo } of zonas) {
      const x0 = (x - ancho / 2 + A / 2) * u, y0 = (z - fondo / 2 + F / 2) * u, w = ancho * u, h = fondo * u, e = Math.min(0.42 * u, w / 4, h / 4);
      for (const [d, gros, alfa] of [[0, 0.028, 0.85], [0.07 * u, 0.012, 0.6]]) {
        c.strokeStyle = `rgba(240,190,92,${alfa})`;
        c.lineWidth = Math.max(1, gros * u);
        c.beginPath();
        const a = x0 + d, b = y0 + d, m = x0 + w - d, n = y0 + h - d;
        c.moveTo(a + e, b); c.lineTo(m - e, b); c.quadraticCurveTo(m - e, b + e, m, b + e);
        c.lineTo(m, n - e); c.quadraticCurveTo(m - e, n - e, m - e, n);
        c.lineTo(a + e, n); c.quadraticCurveTo(a + e, n - e, a, n - e);
        c.lineTo(a, b + e); c.quadraticCurveTo(a + e, b + e, a + e, b);
        c.stroke();
      }
    }
  });
}

/** Fondo de la bandeja: laca negra con un hueco marcado en oro por cada pareja que falta. */
function texBandeja({ ancho, fondo }, { escala, hueco, total, monton }, r) {
  const u = 1024 / Math.max(ancho, fondo);
  return textura(Math.round(ancho * u), Math.round(fondo * u), (c, W, H) => {
    c.fillStyle = "#170a0c";
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < (monton ? 0 : total); i++) {
      const { x, z } = hueco(i), w = escala * 0.9 * u, h = escala * r * 0.93 * u;
      c.beginPath();
      c.roundRect(W / 2 + x * u - w / 2, H / 2 + z * u - h / 2, w, h, escala * 0.1 * u);
      c.fillStyle = "rgba(0,0,0,.45)";
      c.fill();
      c.strokeStyle = "rgba(226,176,84,.42)";
      c.lineWidth = Math.max(1.5, 0.012 * u);
      c.stroke();
    }
  });
}

const texDestello = () => textura(128, 128, (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, "rgba(255,250,225,1)"); g.addColorStop(0.25, "rgba(255,214,120,.75)"); g.addColorStop(1, "rgba(255,180,60,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
});

export class EscenaMahjong {
  /** alColocar(cajas: Map id → {x,y,w,h}, camara movida) para situar los botones HTML; alChocar() en cada fusión */
  constructor(canvas, { alColocar, alPosar } = {}) {
    this.mesa = new Mesa3D(canvas, { alPintar: () => this.colocar() });
    // Lámpara algo más blanca que la común: el hueso no debe verse amarillo
    this.mesa.sol.color.set("#fff6ea");
    this.mesa.sol.intensity = 2.0;
    this.mesa.foco.color.set("#ffe9cc");
    this.mesa.foco.intensity = 26;
    this.alColocar = alColocar;
    this.alPosar = alPosar;
    this.piezas = [];
    this.mesa.alLatir = (dt) => this.sincronizar(dt);
    this.aux = { m: new Matrix4(), q: new Quaternion(), e: new Vector3(), v: new Vector3() };
  }

  vaciar() {
    for (const m of [...this.mesa.movs, ...this.mesa.pasos]) m.ok(false);
    this.mesa.movs.clear();
    this.mesa.pasos.clear();
    const vistos = new Set(), fuera = (x) => { if (x && !vistos.has(x)) { vistos.add(x); x.dispose?.(); } };
    this.mesa.mundo.traverse((o) => {
      fuera(o.geometry);
      for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture) fuera(m[k]); fuera(m); }
      if (o.isInstancedMesh) fuera(o);
    });
    this.mesa.mundo.clear();
  }

  /** Mesa de laca con marco oscuro y, si hay partida, la bandeja donde se posan las piezas de jade. */
  ponerTablero(A, F, borde, zonas, bandeja, huecos) {
    const M = this.mesa, g = new Group(), radio = Math.min(0.5, borde * 1.6);
    const pieza = (geo, mat, y, x = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    const mOro = oro({ roughness: 0.32 }), mNegra = laca("#1d0709", { roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.5, envMapIntensity: 0.16 });
    const mMadera = new MeshStandardMaterial({ map: texMadera(), roughness: 0.5 });
    const mSuelo = new MeshPhysicalMaterial({ map: texLaca(A, F, zonas), roughness: 0.82, clearcoat: 0.12, clearcoatRoughness: 0.6, specularIntensity: 0.35, envMapIntensity: 0.12 });
    pieza(losa(A + borde * 2 + 0.1, F + borde * 2 + 0.1, 0.45, radio + borde, 0.08), mMadera, -0.62);
    pieza(losa(A + 0.06, F + 0.06, 0.1, radio, 0.01), mSuelo, -0.1);
    g.add(M.anillo(A, F, radio, borde, 0.26, -0.14, mNegra));
    g.add(M.anillo(A - 0.02, F - 0.02, radio, Math.min(0.045, borde / 3), 0.16, -0.02, mOro));
    if (bandeja) {
      const { x, z, ancho, fondo } = bandeja;
      pieza(losa(ancho, fondo, 0.02, 0.1, 0.004), laca("#ffffff", { map: texBandeja(bandeja, huecos, this.med.r), roughness: 0.6, clearcoat: 0.3, envMapIntensity: 0.4 }), 0.002, x, z);
      const aro = M.anillo(ancho - 0.04, fondo - 0.04, 0.1, 0.03, 0.05, 0, mOro);
      aro.position.set(x, 0, z);
      g.add(aro);
    }
    M.mundo.add(g);
    const s = M.sol.shadow.camera, m = Math.max(A, F) / 2 + borde + 1.6;
    s.left = -m; s.right = m; s.top = m; s.bottom = -m; s.near = 1; s.far = 34;
    s.updateProjectionMatrix();
    M.foco.angle = Math.min(1, Math.atan(Math.max(A, F) / 2 / 12) * 1.15);
  }

  /** Crea las mallas instanciadas. `dibujar(ctx, w, h, i)` graba la cara de la ficha i. */
  ponerFichas(n, r, pxCelda, dibujar) {
    const mundo = this.mesa.mundo;
    this.r = r;
    this.dibujar = dibujar;
    this.piezas = Array.from({ length: n }, (_, i) => Object.assign(new Object3D(), { i, gr: 1, luz: 1, jade: 0, tinta: 1, metaLuz: 1, metaJade: 0, metaTinta: 1, metaGr: 1, dx: 0, sec: 0, vista: true }));
    const est = new InstancedBufferAttribute(new Float32Array(n * 3), 3);
    const cuerpo = cuerpoFicha(r);
    cuerpo.setAttribute("aEstado", est);
    this.cuerpo = new InstancedMesh(cuerpo, materialCuerpo(), n);
    this.cuerpo.castShadow = this.cuerpo.receiveShadow = true;
    this.cuerpo.frustumCulled = false;
    mundo.add(this.cuerpo);
    // Atlas de caras (≤ 1024): celdas del tamaño real en pantalla
    const cw = Math.min(256, Math.round(pxCelda)), ch = Math.round(cw * (r - 0.07) / 0.92);
    const cols = Math.floor(1024 / cw), filas = Math.floor(1024 / ch), porAtlas = cols * filas;
    this.celda = { cw, ch, cols, porAtlas };
    this.caras = [];
    for (let desde = 0; desde < n; desde += porAtlas) {
      const cuantas = Math.min(porAtlas, n - desde), ancho = cols * cw, alto = Math.ceil(cuantas / cols) * ch;
      const mapa = textura(ancho, alto, () => {});
      const geo = new PlaneGeometry(0.92, r - 0.07);
      geo.rotateX(-Math.PI / 2);
      geo.translate(0, G + 0.003, 0);
      const celdas = new Float32Array(cuantas * 4);
      for (let k = 0; k < cuantas; k++) celdas.set([((k % cols) * cw) / ancho, 1 - ((Math.floor(k / cols) + 1) * ch) / alto, cw / ancho, ch / alto], k * 4);
      geo.setAttribute("aCelda", new InstancedBufferAttribute(celdas, 4));
      geo.setAttribute("aEstado", new InstancedBufferAttribute(new Float32Array(cuantas * 3), 3));
      const malla = new InstancedMesh(geo, materialCara(mapa, r, this.modo === "partida"), cuantas);
      malla.receiveShadow = true;
      malla.frustumCulled = false;
      malla.renderOrder = 2;
      mundo.add(malla);
      this.caras.push({ desde, cuantas, malla, mapa });
    }
    this.pintarCaras();
  }

  pintarCaras() {
    const { cw, ch, cols } = this.celda;
    for (const { desde, cuantas, mapa } of this.caras) {
      const c = mapa.image.getContext("2d");
      c.clearRect(0, 0, mapa.image.width, mapa.image.height);
      for (let k = 0; k < cuantas; k++) {
        c.save();
        c.translate((k % cols) * cw, Math.floor(k / cols) * ch);
        c.beginPath();
        c.rect(0, 0, cw, ch);
        c.clip();
        this.dibujar(c, cw, ch, desde + k);
        c.restore();
      }
      mapa.needsUpdate = true;
    }
    this.mesa.pedir();
  }

  /** Lleva la posición y el estado de cada pieza a las mallas. Devuelve true si algo sigue cambiando. */
  sincronizar(dt) {
    if (!this.cuerpo) return false;
    const { m, q, e } = this.aux, k = this.mesa.quieto ? 1 : 1 - Math.exp(-dt / 90);
    let sigue = false;
    const est = this.cuerpo.geometry.attributes.aEstado;
    for (const p of this.piezas) {
      for (const [v, meta] of [["luz", "metaLuz"], ["jade", "metaJade"], ["tinta", "metaTinta"], ["gr", "metaGr"]]) {
        const d = p[meta] - p[v];
        if (Math.abs(d) > 0.004) { p[v] += d * k; sigue = true; } else p[v] = p[meta];
      }
      const s = p.vista ? p.scale.x : 0;
      m.compose(this.aux.v.copy(p.position).setX(p.position.x + p.dx), q.copy(p.quaternion), e.set(s, s * p.gr, s));
      this.cuerpo.setMatrixAt(p.i, m);
      est.setXYZ(p.i, p.luz, p.jade, p.tinta);
      const cara = this.caras[Math.floor(p.i / this.celda.porAtlas)], j = p.i - cara.desde;
      cara.malla.setMatrixAt(j, m);
      cara.malla.geometry.attributes.aEstado.setXYZ(j, p.luz, p.jade, p.tinta);
    }
    this.cuerpo.instanceMatrix.needsUpdate = est.needsUpdate = true;
    for (const { malla } of this.caras) malla.instanceMatrix.needsUpdate = malla.geometry.attributes.aEstado.needsUpdate = true;
    for (const a of this.aros || []) {
      a.visible = !!a.pieza;
      if (!a.pieza) continue;
      a.position.copy(a.pieza.position);
      a.position.x += a.pieza.dx;
      a.quaternion.copy(a.pieza.quaternion);
    }
    return sigue;
  }

  // ---------------------------------------------------------------- Partida
  /** Prepara la mesa de una partida. `reparto`: las fichas caen en cascada. */
  montar(fichas, { libre, libres, reparto = false }) {
    this.vaciar();
    this.enVuelo = null;
    this.modo = "partida";
    this.libre = libre;
    const M = this.mesa, W = Math.max(80, M.w - (libre.izq || 0) - (libre.der || 0)), H = Math.max(80, M.h - (libre.arriba || 0) - (libre.abajo || 0));
    // La perspectiva encoge el fondo: se alarga la mesa hasta que de verdad llene el hueco
    let largo = H;
    for (let i = 0; i < 4; i++) {
      this.med = medirMesa(fichas, W, largo);
      const { ancho: a, fondo: f, borde: b, inclinacion } = this.med;
      this.vistaTotal = { ancho: a + b * 2 + 0.06, fondo: f + b * 2 + 0.06, inclinacion, alto: 0.12 };
      M.encuadrar({ ...this.vistaTotal, libre });
      const k = H / this.altoEnPantalla(f / 2 + b);
      if (Math.abs(k - 1) < 0.02) break;
      largo *= k;
    }
    const { ancho, fondo, borde, bandeja, r, centro, cols, filas, chica, margen, lateral } = this.med;
    const marcoJuego = lateral
      ? { x: -bandeja.ancho / 2 - margen / 4, z: 0, ancho: ancho - bandeja.ancho - margen * 1.5, fondo: fondo - margen }
      : { x: 0, z: -bandeja.fondo / 2 - margen / 4, ancho: ancho - margen, fondo: fondo - bandeja.fondo - margen * 1.5 };
    this.huecos = huecosBandeja(bandeja, r, fichas.length / 2, chica);
    this.ponerTablero(ancho, fondo, borde, chica ? [] : [marcoJuego], bandeja, this.huecos);
    // Ancho en pantalla de la ficha más lejana → letra mínima en px del lienzo
    const lejos = centro[1] - ((filas - 1) / 2) * r, a = M.aPantalla(centro[0] - 0.5, G, lejos), b = M.aPantalla(centro[0] + 0.5, G, lejos);
    this.pxFicha = b.x - a.x;
    const dpr = M.renderer.getPixelRatio();
    this.fichas = fichas;
    this.letras = [];
    const minimo = letraMinima(this.pxFicha, chica) + 0.05;
    this.ponerFichas(fichas.length, r, Math.max(120, this.pxFicha * 0.92 * dpr * 1.12), (c, w, h, i) => {
      const f = this.fichas[i], min = (minimo * w) / (this.pxFicha * 0.92);
      this.letras[i] = (grabar(c, w, h, { texto: f.t, tono: f.tono, min }) * this.pxFicha * 0.92) / w;
    });
    this.total = fichas.length / 2;
    this.ganadas = [];
    const oroVivo = oro({ emissive: "#c07a12", emissiveIntensity: 0.55 });
    this.aros = Array.from({ length: 3 }, () => { const aro = M.anillo(0.985, r - 0.015, 0.11, 0.06, G * 0.6, G * 0.2, oroVivo); aro.geometry.translate(0, 0, 0); aro.visible = false; aro.renderOrder = 1; M.mundo.add(aro); return aro; });
    this.ponerChispas();
    this.indice = new Map(fichas.map((f, i) => [f.id, i]));
    fichas.forEach((f, i) => {
      const p = this.piezas[i];
      p.reposo = this.med.sitio(f);
      p.fid = f.id;
      p.viva = f.vivo;
    });
    // Parejas ya retiradas (al girar la pantalla): a la bandeja, sin animación
    const retiradas = fichas.filter((f) => !f.vivo), vistas = new Set();
    for (const f of retiradas) {
      if (vistas.has(f.id)) continue;
      const o = retiradas.find((x) => x.id !== f.id && !vistas.has(x.id) && x.pareja === f.pareja && x.lado !== f.lado) || retiradas.find((x) => x.id !== f.id && !vistas.has(x.id));
      if (!o) break;
      vistas.add(f.id).add(o.id);
      const [A, B] = f.lado === "a" ? [f, o] : [o, f];
      this.enBandeja(this.pieza(A.id), this.pieza(B.id));
    }
    this.situar(libres, null, [], true);
    if (reparto && !M.quieto) this.repartir();
    this.sello = "";
    M.pedir();
  }

  /** Alto en px que ocupa ahora la mesa, del borde de atrás al de delante. */
  altoEnPantalla(medioFondo) { return this.mesa.aPantalla(0, -0.1, medioFondo).y - this.mesa.aPantalla(0, 0.12, -medioFondo).y; }

  pieza(id) { return this.piezas[this.indice.get(id)]; }

  /** Altura de descanso: las libres asoman, la elegida se levanta y las señaladas un poco. */
  altura(p) { return p.reposo.y + (this.elegida === p.fid ? (this.med.chica ? 0.4 : 0.62) : this.senaladas?.includes(p.fid) ? 0.24 : p.metaLuz ? LIBRE : 0); }

  situar(libres, elegida, senaladas, deGolpe = false) {
    this.elegida = elegida;
    this.senaladas = senaladas;
    for (const p of this.piezas) {
      if (!p.viva) continue;
      p.metaLuz = libres.has(p.fid) ? 1 : 0;
      if (deGolpe) p.luz = p.metaLuz;
      const y = this.altura(p), rx = elegida === p.fid ? (this.med.inclinacion * Math.PI) / 180 : 0;
      if (deGolpe) { p.position.set(p.reposo.x, y, p.reposo.z); p.rotation.set(0, 0, 0); p.scale.setScalar(1); continue; }
      if (p.ocupada || (p.meta?.y === y && p.meta?.rx === rx)) continue;
      p.meta = { y, rx };
      this.mesa.mover(p, { x: p.reposo.x, z: p.reposo.z, y, rx, ry: 0, rz: 0, e: 1 }, { ms: elegida === p.fid ? 230 : 260, curva: elegida === p.fid ? "rebote" : "sale" });
    }
    const marcadas = [elegida, ...senaladas].filter((id, i, l) => id != null && l.indexOf(id) === i);
    this.aros?.forEach((a, i) => { const p = marcadas[i] != null && this.pieza(marcadas[i]); a.pieza = p && p.viva ? p : null; });
    this.mesa.pedir();
  }

  repartir() {
    const orden = [...this.piezas].filter((p) => p.viva).sort((a, b) => a.reposo.y - b.reposo.y || a.reposo.x + a.reposo.z - b.reposo.x - b.reposo.z);
    const paso = Math.min(30, 900 / orden.length);
    orden.forEach((p, i) => {
      const y = this.altura(p);
      p.position.set(p.reposo.x, y + 4.2, p.reposo.z - 0.3);
      p.rotation.set(-0.5, 0, (i % 2 ? 1 : -1) * 0.35);
      p.vista = false;
      p.ocupada = true;
      const retraso = i * paso;
      this.mesa.paso(1, () => { p.vista = true; }, retraso);
      this.mesa.mover(p, { x: p.reposo.x, y, z: p.reposo.z, rx: 0, rz: 0 }, { ms: 330, retraso, curva: "cae" }).then((ok) => {
        if (!ok) return;
        p.ocupada = false;
        if (i % 4 === 0) this.alPosar?.(0.35);
        // Rebote corto de hueso contra hueso
        this.mesa.mover(p, { y }, { ms: 110, alto: 0.07 });
      });
    });
  }

  /** Nº de veces que tiembla: la ficha no se puede coger o no es pareja. */
  temblar(ids) {
    for (const id of ids) {
      const p = this.pieza(id);
      if (p?.viva) this.mesa.paso(380, (t) => { p.dx = t >= 1 ? 0 : Math.sin(t * Math.PI * 7) * 0.075 * (1 - t); });
    }
  }

  /** Sitio de la pieza ganada nº i: hueco de la bandeja o, en el móvil, columnas de cinco como un montón de monedas. */
  sitioJade(i) {
    const { escala, gr, hueco } = this.huecos, h = hueco(i), b = this.med.bandeja;
    return new Vector3(b.x + h.x, 0.03 + G * gr * escala * (1 + 2 * (h.piso || 0)), b.z + h.z);
  }

  enBandeja(A, B) {
    const { escala, gr } = this.huecos, sitio = this.sitioJade(this.ganadas.length);
    this.ganadas.push([A, B]);
    for (const p of [A, B]) {
      Object.assign(p, { viva: false, ocupada: false, metaJade: 1, jade: 1, metaTinta: 0, tinta: 0, metaGr: gr, gr, luz: 1, metaLuz: 1, meta: null });
      p.position.copy(sitio);
      p.rotation.set(0, 0, p === B ? Math.PI : 0);
      p.scale.setScalar(escala);
    }
  }

  /** Punto del mundo a la altura y que se ve en (sx, sy) px del lienzo. */
  enAltura(sx, sy, y) {
    const M = this.mesa, o = M.camara.position, v = new Vector3((sx / M.w) * 2 - 1, 1 - (sy / M.h) * 2, 0.5).unproject(M.camara).sub(o);
    return v.multiplyScalar((y - o.y) / v.y).add(o);
  }

  /**
   * Dónde se funden y a qué tamaño: enteras dentro de la zona visible y en el claro de la mesa más cercano, para no tapar
   * las palabras que quedan. Si no hay claro para la pieza grande, prueba con una más pequeña.
   */
  encuentro(posA, posB) {
    const M = this.mesa, l = this.libre, aire = 8, alto = Math.max(M.cam.d * 0.14, this.med.capas * G + 1.3);
    const x0 = (l.izq || 0) + aire, x1 = M.w - (l.der || 0) - aire, y0 = (l.arriba || 0) + aire, y1 = M.h - (l.abajo || 0) - aire;
    const mayor = Math.min(152, (x1 - x0) * 0.26, ((y1 - y0) * 0.36) / this.r), menor = Math.min(mayor, Math.max(this.pxFicha * 1.1, mayor * 0.5));
    const a = M.aPantalla(posA.x, posA.y, posA.z), b = M.aPantalla(posB.x, posB.y, posB.z), entre = (v, i, s) => Math.max(i, Math.min(s, v));
    const quedan = this.piezas.filter((p) => p.viva).map((p) => this.cajas?.get(p.fid)).filter(Boolean);
    const tapa = (x, y, mx, my) => quedan.reduce((t, c) => t + Math.max(0, Math.min(x + mx, c.x + c.w) - Math.max(x - mx, c.x)) * Math.max(0, Math.min(y + my, c.y + c.h) - Math.max(y - my, c.y)), 0);
    let mejor = null;
    for (const S of [1, 0.7, 0.35, 0].map((k) => mezcla(menor, mayor, k))) {
      // Media anchura de las dos fichas separadas y media altura, con el rebote del choque incluido
      const mx = Math.min(S * 1.55, (x1 - x0) / 2), my = Math.min(S * this.r * 0.66, (y1 - y0) / 2), area = S * S * this.r;
      const cx = entre((a.x + b.x) / 2, x0 + mx, x1 - mx), cy = entre((a.y + b.y) / 2, y0 + my, y1 - my), sitios = [[cx, cy]];
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 16; j++) sitios.push([mezcla(x0 + mx, x1 - mx, i / 12), mezcla(y0 + my, y1 - my, j / 16)]);
      for (const [x, y] of sitios) {
        // Pesa sobre todo lo que tapa la pieza ya fundida (es lo que más dura); luego el choque, el viaje y el tamaño
        const coste = (tapa(x, y, S * 0.54, S * this.r * 0.56) * 6 + tapa(x, y, S * 1.45, S * this.r * 0.55) * 2) / area + Math.hypot(x - cx, y - cy) / (x1 - x0 + y1 - y0) + (mayor - S) / mayor;
        if (!mejor || coste < mejor.coste) mejor = { x, y, S, coste };
      }
    }
    const medio = this.enAltura(mejor.x, mejor.y, alto), u = M.aPantalla(medio.x + 0.5, alto, medio.z).x - M.aPantalla(medio.x - 0.5, alto, medio.z).x;
    return { medio, grande: mejor.S / u };
  }

  /** Una pieza alzada se ve más grande y más afuera: si se sale de la zona visible, se arrima hacia dentro. */
  contener(p) {
    const M = this.mesa, l = this.libre, e = p.scale.x, sube = G * e * p.gr;
    for (let i = 0; i < 2; i++) {
      // Se mide en la cara de arriba, que por estar más cerca de la cámara es la que más ocupa
      const { x, y, z } = p.position, s = M.aPantalla(x, y + sube, z), u = M.aPantalla(x + 0.5, y + sube, z).x - M.aPantalla(x - 0.5, y + sube, z).x;
      const hx = u * e * 0.52, hy = u * e * (this.r * 0.52 + 0.08);
      const cx = Math.max((l.izq || 0) + hx, Math.min(M.w - (l.der || 0) - hx, s.x)), cy = Math.max((l.arriba || 0) + hy, Math.min(M.h - (l.abajo || 0) - hy, s.y));
      if (cx === s.x && cy === s.y) return;
      p.position.x += (cx - s.x) / u;
      p.position.z += (cy - s.y) / u;
    }
  }

  /** La pieza que aún estaba en el aire se va deprisa a la bandeja: nunca hay dos grandes a la vez. */
  apartar({ piezas, fin }) {
    const { escala, gr } = this.huecos;
    const de = piezas.map((p, i) => ({ p, pos: p.position.clone(), q: p.quaternion.clone(), e: p.scale.x, sec: ++p.sec, meta: new Quaternion().setFromAxisAngle(EJE_Z, i ? Math.PI : 0) }));
    for (const p of piezas) Object.assign(p, { metaJade: 1, jade: 1, metaTinta: 0, metaGr: gr, metaLuz: 1 });
    this.mesa.paso(APARTA, (t) => {
      const k = CURVAS.sale(t);
      for (const { p, pos, q, e, sec, meta } of de) {
        if (p.sec !== sec) continue;
        p.position.lerpVectors(pos, fin, k);
        p.position.y = mezcla(pos.y, fin.y, t * t * t);
        p.quaternion.slerpQuaternions(q, meta, k);
        p.scale.setScalar(mezcla(e, escala, k));
        if (t < 1) this.contener(p);
        if (t >= 1) p.ocupada = false;
      }
    });
  }

  /** El momento del juego: las dos fichas suben, chocan, se funden en jade, la pieza gira una vez y se posa en la bandeja. */
  fundir(idA, idB) {
    const M = this.mesa, A = this.pieza(idA), B = this.pieza(idB);
    for (const m of [...M.movs]) if (m.obj === A || m.obj === B) { M.movs.delete(m); m.ok(false); }
    if (M.quieto) { this.enBandeja(A, B); M.pedir(); return; }
    if (this.enVuelo) this.apartar(this.enVuelo);
    const de = [A, B].map((p) => ({ p, pos: p.position.clone(), q: p.quaternion.clone(), sec: ++p.sec }));
    const { escala, gr } = this.huecos, fin = this.sitioJade(this.ganadas.length);
    this.ganadas.push([A, B]);
    const vuelo = (this.enVuelo = { piezas: [A, B], fin });
    for (const p of [A, B]) Object.assign(p, { viva: false, ocupada: true, metaLuz: 1, meta: null });
    const frente = new Quaternion().setFromAxisAngle(EJE_X, M.cam.inc), gira = new Quaternion(), vuelta = new Quaternion().setFromAxisAngle(EJE_Z, Math.PI);
    const { medio, grande } = this.encuentro(de[0].pos, de[1].pos);
    const izq = de[0].pos.x <= de[1].pos.x ? 1 : -1; // cada una llega por su lado
    const seguimos = () => de.every((d) => d.p.sec === d.sec);
    let choco = false;
    M.paso(FUSION.fin, (t) => {
      if (!seguimos()) return;
      const ms = t * FUSION.fin, s1 = tramo(ms, 0, FUSION.sube);
      const k1 = CURVAS.suave(s1), k2 = CURVAS.cae(tramo(ms, FUSION.sube, FUSION.choca)), k3 = CURVAS.sale(tramo(ms, FUSION.choca, FUSION.funde));
      const k4 = CURVAS.suave(tramo(ms, FUSION.funde, FUSION.gira)), k5 = CURVAS.suave(tramo(ms, FUSION.gira, FUSION.fin));
      if (ms >= FUSION.choca && !choco) { choco = true; this.estallar(medio, frente); for (const { p } of de) Object.assign(p, { metaJade: 1, metaGr: 0.5 }); }
      const aparte = mezcla(mezcla(0.95, 0.5, k2), 0, k3), golpe = 1 + Math.sin(Math.PI * k3) * 0.08;
      de.forEach(({ p, pos, q }, i) => {
        const lado = (i ? 1 : -1) * izq, e = grande * golpe;
        const v = this.aux.v.set(lado * aparte * e, 0, 0).applyQuaternion(frente).add(medio);
        p.position.lerpVectors(pos, v, k1);
        p.position.y = mezcla(pos.y, v.y, CURVAS.sale(s1)); // primero hacia arriba: no roza a sus vecinas
        p.quaternion.slerpQuaternions(q, frente, k1);
        gira.setFromAxisAngle(EJE_Z, k4 * Math.PI * 2 + (i ? k3 * Math.PI : 0));
        if (k3 > 0) p.quaternion.copy(frente).multiply(gira);
        p.scale.setScalar(mezcla(1, e, k1));
        if (k5 > 0) {
          p.position.lerpVectors(medio, fin, k5);
          p.position.y = mezcla(medio.y, fin.y, k5 * k5 * k5); // pasa por encima de las pilas y baja al llegar
          p.quaternion.slerpQuaternions(frente, new Quaternion(), k5);
          if (i) p.quaternion.multiply(vuelta);
          p.scale.setScalar(mezcla(grande, escala, CURVAS.sale(k5)));
          p.metaTinta = k5 > 0.3 ? 0 : 1;
          p.metaGr = mezcla(0.5, gr, k5);
        }
        if (t < 1) this.contener(p);
      });
    }).then(() => {
      if (this.enVuelo === vuelo) this.enVuelo = null;
      if (!seguimos() || !A.metaJade) return;
      for (const p of [A, B]) { p.ocupada = false; p.metaGr = gr; p.position.copy(fin); p.rotation.set(0, 0, p === B ? Math.PI : 0); p.scale.setScalar(escala); }
      this.alPosar?.(0.5);
      M.pedir();
    });
  }

  ponerChispas() {
    const M = this.mesa, N = 18;
    this.chispas = Array.from({ length: 2 }, () => {
      const malla = new InstancedMesh(new OctahedronGeometry(0.06), new MeshBasicMaterial({ color: "#ffd873", toneMapped: false }), N);
      malla.frustumCulled = false;
      malla.visible = false;
      const luz = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: texDestello(), transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
      luz.visible = false;
      luz.renderOrder = 3;
      M.mundo.add(malla, luz);
      return { malla, luz, N, turno: 0 };
    });
  }

  estallar(centro, frente) {
    const ch = this.chispas.shift();
    this.chispas.push(ch);
    const turno = ++ch.turno, r = azar((performance.now() * 7) | 0), dirs = Array.from({ length: ch.N }, (_, i) => { const a = (i / ch.N) * 6.283 + r() * 0.3, v = 1.2 + r() * 1.5; return [Math.cos(a) * v, 0.2 + r() * 0.6, Math.sin(a) * v, r() * 6]; });
    ch.malla.visible = ch.luz.visible = true;
    ch.luz.quaternion.copy(frente);
    const m = new Matrix4(), v = new Vector3(), q = new Quaternion(), e = new Vector3(), eu = new Euler();
    this.mesa.paso(560, (t) => {
      if (ch.turno !== turno) return;
      const k = CURVAS.sale(t);
      dirs.forEach(([x, y, z, g], i) => {
        v.set(x * k, y * k, z * k).applyQuaternion(frente).add(centro);
        v.y -= t * t * 0.9;
        m.compose(v, q.setFromEuler(eu.set(g + t * 7, g, t * 5)), e.setScalar(Math.max(0.001, (1 - t) * 1.3)));
        ch.malla.setMatrixAt(i, m);
      });
      ch.malla.instanceMatrix.needsUpdate = true;
      ch.luz.position.copy(centro);
      ch.luz.scale.setScalar(1.2 + k * 2.6);
      ch.luz.material.opacity = Math.pow(1 - t, 1.6);
      if (t >= 1) ch.malla.visible = ch.luz.visible = false;
    });
  }

  /** Deshacer: la última pieza de jade se abre y las dos fichas vuelven a su sitio. */
  devolver(ids, libres) {
    this.enVuelo = null;
    this.ganadas = this.ganadas.filter(([a, b]) => !ids.includes(a.fid) && !ids.includes(b.fid));
    ids.forEach((id, i) => {
      const p = this.pieza(id);
      p.sec++;
      Object.assign(p, { viva: true, ocupada: true, metaJade: 0, metaTinta: 1, metaGr: 1, metaLuz: libres.has(id) ? 1 : 0 });
      const y = this.altura(p);
      p.meta = { y, rx: 0 };
      this.mesa.mover(p, { x: p.reposo.x, y, z: p.reposo.z, rx: 0, ry: 0, rz: 0, e: 1 }, { ms: 460, alto: 2.2, retraso: i * 60 }).then((ok) => { if (ok) { p.ocupada = false; this.alPosar?.(0.5); } });
    });
  }

  /** Barajar: las fichas se juntan en un remolino boca abajo, cambian de cara y vuelven a caer en su sitio. */
  barajar(fichas) {
    this.fichas = fichas;
    const vivas = this.piezas.filter((p) => p.viva), M = this.mesa, c = this.med.centro;
    if (M.quieto) { this.pintarCaras(); return; }
    const sec = (this.baraja = (this.baraja || 0) + 1);
    vivas.forEach((p, i) => {
      const a = i * 2.4, rad = 0.35 + 0.16 * Math.sqrt(i) * 2;
      p.ocupada = true;
      M.mover(p, { x: c[0] + Math.cos(a) * rad, z: c[1] + Math.sin(a) * rad * 0.8, y: 1.6 + (i % 5) * 0.35, rx: 0, ry: a % 1.2, rz: Math.PI, e: 0.9 }, { ms: 380, retraso: (i % 6) * 14 });
    });
    this.alPosar?.(0.6);
    M.paso(480, () => {}).then(() => {
      if (this.baraja !== sec || !this.cuerpo) return;
      this.pintarCaras();
      vivas.forEach((p, i) => {
        if (!p.viva) return;
        const y = this.altura(p);
        p.meta = { y, rx: 0 };
        M.mover(p, { x: p.reposo.x, z: p.reposo.z, y, rx: 0, ry: 0, rz: 0, e: 1 }, { ms: 400, retraso: i * 9, alto: 0.6 }).then((ok) => { if (ok) { p.ocupada = false; if (i % 5 === 0) this.alPosar?.(0.35); } });
      });
    });
  }

  /** Mesa vacía: las piezas de jade dejan la bandeja y caen, cada una en vertical sobre su sitio, capa a capa: ninguna se cruza. */
  formar() {
    const M = this.mesa, b = this.med.bandeja, lejos = (p) => Math.hypot(p.reposo.x - b.x, p.reposo.z - b.z);
    const orden = [...this.piezas].sort((p, q) => p.reposo.y - q.reposo.y || lejos(p) - lejos(q)), paso = Math.min(30, 1100 / orden.length);
    this.formada = true;
    this.enVuelo = null;
    this.situar(new Set(), null, []);
    orden.forEach((p, i) => {
      const sec = ++p.sec;
      p.metaJade = 1;
      M.mover(p, { y: p.position.y + 0.3, e: 0.02 }, { ms: 150, retraso: i * paso }).then((ok) => {
        if (!ok || p.sec !== sec) return;
        Object.assign(p, { metaTinta: 1, tinta: 1, metaGr: 1, gr: 1, metaLuz: 1 });
        p.position.set(p.reposo.x, p.reposo.y + 1.7, p.reposo.z);
        p.rotation.set(0, 0, 0);
        p.scale.setScalar(M.quieto ? 1 : 0.35);
        M.mover(p, { ...p.reposo, rx: 0, ry: 0, rz: 0, e: 1 }, { ms: 360, curva: "suave" }).then((bien) => { if (bien && i % 5 === 0) this.alPosar?.(0.4); });
      });
    });
  }

  /** Tras la hoja final la cámara se acerca a la disposición de jade, en el hueco que deja la hoja. */
  mirarFormacion(libre) {
    const { cols, filas, r, centro, capas, inclinacion } = this.med;
    this.libre = libre;
    this.mesa.encuadrar({ ancho: cols + 0.8, fondo: filas * r + 0.8, centro, inclinacion: inclinacion + 8, alto: capas * G, libre, ms: 800 });
  }

  /** Levanta las dos piezas de una pareja en la disposición final (al repasarla en la lista). */
  resaltar(textoA, textoB) {
    if (!this.formada) return;
    let vistos = 0;
    this.piezas.forEach((p, i) => {
      const t = this.fichas[i].t;
      if (t !== textoA && t !== textoB) return;
      if (vistos++ > 1) return;
      this.mesa.mover(p, { ...p.reposo, rx: 0, ry: 0, rz: 0, e: 1 }, { ms: 900, alto: 0.9 });
    });
  }

  /** Botones HTML encima de las fichas: solo se recolocan si ha cambiado la cámara. */
  colocar() {
    if (this.modo !== "partida" || !this.alColocar) return;
    const c = this.mesa.camara, sello = `${c.position.x.toFixed(3)},${c.position.y.toFixed(3)},${c.position.z.toFixed(3)},${this.mesa.w},${this.mesa.h}`;
    if (sello === this.sello) return;
    this.sello = sello;
    const cajas = new Map();
    for (const p of this.piezas) {
      const { x, y, z } = p.reposo, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.mesa.aPantalla(x + a * 0.48, y + G, z + (b * this.r) / 2));
      const xs = q.map((v) => v.x), ys = q.map((v) => v.y), x0 = Math.min(...xs), y0 = Math.min(...ys);
      cajas.set(p.fid, { x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 });
    }
    this.cajas = cajas;
    // Extremo libre de la bandeja del móvil: ahí va el contador del montoncito
    const b = this.med.bandeja, fin = this.huecos.monton && this.mesa.aPantalla(b.x + (this.med.lateral ? 0 : b.ancho / 2), 0, b.z + (this.med.lateral ? b.fondo / 2 : 0));
    this.alColocar(cajas, fin && { x: fin.x, y: fin.y, lateral: this.med.lateral });
  }

  // ---------------------------------------------------------------- Maqueta de la entrada
  /** Muestra una disposición en miniatura; al cambiar de una a otra las mismas fichas vuelan a su sitio nuevo. */
  maqueta(posiciones, { nueva = false } = {}) {
    const M = this.mesa, r = 1.25;
    const forma = Math.max(0.55, Math.min(1.9, M.w / Math.max(1, M.h)));
    if (nueva || this.modo !== "maqueta" || Math.abs(forma - this.forma) > 0.02) {
      this.vaciar();
      this.modo = "maqueta";
      this.forma = forma;
      this.A = forma >= 1 ? 7.6 * Math.sqrt(forma) : 7.6;
      this.F = this.A / forma;
      const aire = Math.min(14, M.w * 0.03);
      for (let i = 0; i < 4; i++) {
        M.encuadrar({ ancho: this.A + 0.75, fondo: this.F + 0.75, inclinacion: forma >= 1 ? 27 : 34, alto: 0.3, libre: { arriba: aire, abajo: aire * 1.6, izq: aire, der: aire } });
        this.F = Math.min(this.A * (forma >= 1 ? 0.74 : 1.7), this.F * ((M.h - aire * 2.6) / this.altoEnPantalla(this.F / 2 + 0.37)));
      }
      this.ponerTablero(this.A, this.F, 0.3, [{ x: 0, z: 0, ancho: this.A - 0.4, fondo: this.F - 0.4 }]);
      M.encuadrar({ ancho: this.A + 0.75, fondo: this.F + 0.75, inclinacion: forma >= 1 ? 27 : 34, alto: 0.3, libre: { arriba: aire, abajo: aire * 1.6, izq: aire, der: aire } });
      this.ponerFichas(48, r, 128, grabarMaqueta);
      nueva = true;
    }
    const cols = Math.max(...posiciones.map((p) => p.x)) / 2 + 1, filas = Math.max(...posiciones.map((p) => p.y)) / 2 + 1;
    const e = Math.min((this.A - 0.9) / cols, (this.F - 0.9) / (filas * r + 0.3), 1.6);
    this.piezas.forEach((p, i) => {
      const s = posiciones[i];
      const meta = s
        ? { x: (s.x / 2 + 0.5 - cols / 2) * e, y: s.z * G * e, z: (s.y / 2 + 0.5 - filas / 2) * r * e + 0.1, rx: 0, ry: 0, rz: 0, e }
        : { x: (i % 2 ? 1 : -1) * 0.3, y: -0.6, z: 0, e: 0.05 };
      if (nueva) { p.position.set(meta.x, meta.y + (s ? 5 : 0), meta.z); p.scale.setScalar(meta.e); }
      M.mover(p, meta, { ms: nueva ? 420 : 520, alto: nueva ? 0 : 1.4, retraso: (nueva ? 14 : 7) * (s ? i : 0), curva: nueva ? "sale" : "suave" });
    });
    M.pedir();
  }

  mirar(x, y) { this.mesa.mirar(x, y); }
  destruir() { this.vaciar(); this.cuerpo = null; this.mesa.destruir(); }
}
