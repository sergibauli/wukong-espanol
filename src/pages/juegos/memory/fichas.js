// v37 · Memory: las fichas, cartas de colección. Una baraja por mundo: laca de su color, sol de rayos de oro en relieve y, dentro,
// su templo entre nubes, en capas que se mueven con la mirada como tras un cristal. La cara es papel pintado con marco de laca:
// español en cinabrio, chino en jade; al levantarla, la palabra se escribe con un filo de oro.
import { CanvasTexture, DataTexture, MeshPhysicalMaterial, MeshStandardMaterial, SRGBColorSpace, Vector2 } from "three";
import { lienzo, ruido } from "../../../components/tres/relieve.js";
import { dado, HANZI, incrustar, texCanvas } from "../../../components/juegos/tres/taller.js";
import { componer } from "./arte.js";
import { baraja } from "./disposicion.js";


const medida = (C, prop) => (prop < 1 ? [C, Math.round(C / prop)] : [Math.round(C * prop), C]);
const caja = (x, m, W, H, r) => { x.beginPath(); x.roundRect(m, m, W - 2 * m, H - 2 * m, r); };
const imagen = (url) => new Promise((si) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => si(null); i.src = url; });
const premul = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; return t; };
const NADA = () => { const t = new DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; };

/** Relieve del reverso: marco con clavos, esquinas y sol de rayos de oro sobre laca */
function relieveDorso(prop, { laca, luz }) {
  const [W, H] = medida(400, prop), c = lienzo(W, H), x = c.getContext("2d", { willReadFrequently: true }), cx = W / 2, cy = H * 0.47, M = 50;
  x.strokeStyle = x.fillStyle = "#fff";
  // rayos: finos junto al sol y anchos en el borde, recortados al marco
  x.save(); caja(x, M, W, H, 20); x.clip();
  const L = Math.hypot(W, H);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * 6.2832 + 0.098, w = i % 2 ? 0.012 : 0.032, r0 = Math.min(W, H) * (i % 2 ? 0.36 : 0.33);
    x.beginPath(); x.moveTo(cx + Math.cos(a - w * 0.5) * r0, cy + Math.sin(a - w * 0.5) * r0); x.lineTo(cx + Math.cos(a - w) * L, cy + Math.sin(a - w) * L); x.lineTo(cx + Math.cos(a + w) * L, cy + Math.sin(a + w) * L); x.lineTo(cx + Math.cos(a + w * 0.5) * r0, cy + Math.sin(a + w * 0.5) * r0); x.fill();
  }
  x.restore();
  x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, Math.min(W, H) * 0.305, 0, 7); x.stroke();
  // marco: filo, clavos y filo
  x.lineWidth = 8; caja(x, 10, W, H, 30); x.stroke();
  x.lineWidth = 5; caja(x, M, W, H, 20); x.stroke();
  // clavos dorados sobre la laca, como en las puertas de palacio
  const m = 31, paso = 30, fila = (de, a, fn) => { const n = Math.round((a - de) / paso); for (let i = 0; i <= n; i++) { x.beginPath(); x.arc(...fn(de + ((a - de) * i) / n), 4.6, 0, 7); x.fill(); } };
  fila(94, W - 94, (v) => [v, m]); fila(94, W - 94, (v) => [v, H - m]); fila(94, H - 94, (v) => [m, v]); fila(94, H - 94, (v) => [W - m, v]);
  // cantoneras de oro macizo
  for (const sx of [0, 1]) for (const sy of [0, 1]) {
    x.save(); x.translate(sx ? W : 0, sy ? H : 0); x.scale(sx ? -1 : 1, sy ? -1 : 1);
    x.beginPath(); x.moveTo(17, 70); x.lineTo(17, 36); x.quadraticCurveTo(17, 17, 36, 17); x.lineTo(70, 17); x.quadraticCurveTo(64, 34, 78, 46); x.quadraticCurveTo(58, 50, 58, 58); x.quadraticCurveTo(50, 58, 46, 78); x.quadraticCurveTo(34, 64, 17, 70); x.fill();
    x.restore();
  }
  const n = ruido(W, H, 5, 9, 4), R = Math.max(W, H) * 0.62;
  return incrustar(c, (i) => {
    const px = i % W, py = Math.floor(i / W), dentro = px > M && px < W - M && py > M && py < H - M, d = Math.min(1, Math.hypot(px - cx, py - cy) / R);
    const f = dentro ? (1 - d) ** 1.4 : 0, k = (0.9 + n[i] * 0.22) * (dentro ? 1 : 0.8);
    return [0, 1, 2].map((q) => (laca[q] + (luz[q] - laca[q]) * f) * k);
  }, { alto: 0.01, ancho: 0.009 });
}

/** Templo y nubes en dos capas transparentes con el tamaño de la carta */
function capas(prop, templo, nube) {
  const [W, H] = medida(400, prop), a = lienzo(W, H), b = lienzo(W, H), x = a.getContext("2d"), y = b.getContext("2d"), lado = Math.min(W, H);
  if (templo) {
    const e = Math.min((W * 0.8) / templo.width, (H * 0.68) / templo.height), w = templo.width * e, h = templo.height * e;
    x.shadowColor = "rgba(255,226,150,.9)"; x.shadowBlur = 9;
    x.drawImage(templo, (W - w) / 2, H * 0.5 - h * 0.52, w, h);
  }
  if (nube) {
    y.beginPath(); y.roundRect(52, 52, W - 104, H - 104, 18); y.clip();
    const p = (cx, cy, w, al, esp) => { const h = (w * nube.height) / nube.width; y.save(); y.globalAlpha = al; y.translate(cx, cy); y.scale(esp, 1); y.drawImage(nube, -w / 2, -h / 2, w, h); y.restore(); };
    p(W * 0.2, H - lado * 0.21, lado * 0.56, 0.9, 1); p(W * 0.84, H - lado * 0.19, lado * 0.6, 0.9, -1); p(W * 0.5, H - lado * 0.13, lado * 0.7, 1, 1);
    // la nube, dorada por abajo: no se pega de blanco al marco
    y.globalCompositeOperation = "source-atop"; const g = y.createLinearGradient(0, H - lado * 0.32, 0, H - 52); g.addColorStop(0, "rgba(255,214,130,0)"); g.addColorStop(1, "rgba(214,120,40,.75)"); y.fillStyle = g; y.fillRect(0, 0, W, H);
  }
  return [premul(a), premul(b)];
}

const TRAS = `
  vec3 ojo = normalize(cameraPosition - vMundo);
  vec2 par = clamp(ojo.xz / max(ojo.y, .3) - uMira, -.8, .8) * vec2(1., -1.);
  vec4 te = texture2D(uTemplo, vMapUv - par * .075), nu = texture2D(uNubes, vMapUv + par * .04);
  float som = texture2D(uTemplo, vMapUv - par * .075 + vec2(-.028, .03)).a;
  diffuseColor.rgb *= 1. - som * .55;
  diffuseColor.rgb = diffuseColor.rgb * (1. - te.a) + te.rgb;
  diffuseColor.rgb = diffuseColor.rgb * (1. - nu.a) + nu.rgb;
  float tapa = 1. - (1. - te.a) * (1. - nu.a);`;

/** Reverso de un mundo. `listo` avisa cuando llegan los dibujos (hasta entonces, el sol de oro solo). */
export function crearDorso(viva, prop, templo, listo) {
  const un = { uTemplo: { value: NADA() }, uNubes: { value: NADA() }, uMira: { value: new Vector2(0, 0.95) } };
  const mapas = relieveDorso(prop, baraja(templo));
  const mat = viva(new MeshPhysicalMaterial({ ...mapas, metalness: 1, roughness: 1, clearcoat: 0.5, clearcoatRoughness: 0.16 }), {
    clave: "dorso", mate: true, uniformes: un, cabeza: "uniform sampler2D uTemplo, uNubes; uniform vec2 uMira;",
    tras: {
      map_fragment: TRAS,
      metalnessmap_fragment: "metalnessFactor *= 1. - tapa; roughnessFactor = mix(roughnessFactor, .62, tapa);",
      normal_fragment_maps: "normal = normalize(mix(normal, nonPerturbedNormal, tapa));",
      emissivemap_fragment: "totalEmissiveRadiance += diffuseColor.rgb * (.1 + .12 * tapa);",
    },
    // lámina: el oro cambia de tono con la mirada y una barra de luz recorre la baraja
    final: `
      vec3 iris = .5 + .5 * cos(6.2832 * (vec3(0., .33, .67) + dot(vMundo.xz, vec2(.31, .2)) + par.x * .9 + par.y * .5));
      float barra = exp(-pow((fract(dot(vMundo.xz, vec2(.075, .045)) - uT * .1) - .5) / .03, 2.));
      outgoingLight += metalnessFactor * (iris * vec3(.1, .045, .06) + vec3(1., .86, .5) * barra * .8) + (1. - metalnessFactor) * iris * barra * .1;`,
  });
  let muerto = false;
  Promise.all([imagen(`./juegos/memory/pieza-${templo}.webp`), imagen("./juegos/memory/pieza-nube.webp")]).then(([a, b]) => {
    if (muerto) return;
    un.uTemplo.value.dispose(); un.uNubes.value.dispose();
    [un.uTemplo.value, un.uNubes.value] = capas(prop, a, b); listo();
  });
  return { mat, mira: un.uMira.value, fuera() { muerto = true; un.uTemplo.value.dispose(); un.uNubes.value.dispose(); for (const k of ["map", "normalMap", "roughnessMap"]) mapas[k].dispose(); setTimeout(() => mat.dispose(), 6000); } }; // con espera: el motor puede estar compilándolo aún
}

/** Las caras de un mundo: el papel y el relieve se hacen una vez por idioma; cada palabra solo escribe encima. */
export function crearCaras(viva, prop, url, listo) {
  const [W, H] = medida(420, prop), papeles = {};
  let foto = null, muerto = false;
  imagen(url).then((i) => { if (muerto) return; foto = i; for (const k of Object.keys(papeles)) delete papeles[k].hecho; listo(); });
  const papel = (es) => {
    const p = (papeles[es] ||= {});
    if (p.hecho) return p;
    const tono = es ? [158, 14, 30] : [10, 92, 66], base = es ? [255, 238, 204] : [228, 244, 222], M = 27;
    if (!p.mapas) {
      const c = lienzo(W, H), x = c.getContext("2d", { willReadFrequently: true });
      x.strokeStyle = x.fillStyle = "#fff"; x.lineWidth = 6; caja(x, 8, W, H, 26); x.stroke(); x.lineWidth = 5; caja(x, M, W, H, 17); x.stroke();
      for (const sx of [0, 1]) for (const sy of [0, 1]) {
        x.save(); x.translate(sx ? W : 0, sy ? H : 0); x.scale(sx ? -1 : 1, sy ? -1 : 1);
        x.beginPath(); x.moveTo(12, 62); x.lineTo(12, 32); x.quadraticCurveTo(12, 12, 32, 12); x.lineTo(62, 12); x.quadraticCurveTo(58, 26, 68, 34); x.quadraticCurveTo(40, 34, 34, 68); x.quadraticCurveTo(26, 58, 12, 62); x.fill(); x.restore();
      }
      const n = ruido(W, H, 7, 6, 5), az = dado(3);
      p.mapas = incrustar(c, (i) => {
        const px = i % W, py = Math.floor(i / W), b = Math.min(px, W - 1 - px, py, H - 1 - py);
        if (b < M) return tono.map((v) => v * (0.86 + n[i] * 0.3));
        const s = 16 * Math.exp(-(b - M) / 14), v = (n[i] - 0.5) * 14 + (az() - 0.5) * 5;
        return base.map((q, k) => q + v - s * (1 + k * 0.6));
      }, { alto: 0.009, ancho: 0.008, rugBase: 0.62 });
    }
    // DataTexture guarda las filas al revés: se devuelven a un lienzo para pintar encima
    const c = p.lienzo || (p.lienzo = lienzo(W, H)), x = c.getContext("2d"), d = x.createImageData(W, H), o = p.mapas.map.image.data;
    for (let y = 0; y < H; y++) d.data.set(o.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    x.putImageData(d, 0, 0);
    if (foto) { // el cuadro, a la acuarela, asoma por abajo
      const k = lienzo(W, H), y = k.getContext("2d"), an = W - 2 * M - 6, al = H * 0.5, e = Math.max(an / foto.width, al / foto.height);
      y.beginPath(); y.roundRect(M + 3, H - M - 3 - al, an, al, 14); y.clip();
      y.filter = "saturate(1.5) brightness(1.35)"; y.drawImage(foto, (W - foto.width * e) / 2, H - M - 3 - al + (al - foto.height * e) * 0.6, foto.width * e, foto.height * e); y.filter = "none";
      const g = y.createLinearGradient(0, H - M - al, 0, H - M); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.45, "rgba(0,0,0,.34)"); g.addColorStop(1, "rgba(0,0,0,.95)");
      y.globalCompositeOperation = "destination-in"; y.fillStyle = g; y.fillRect(0, 0, W, H);
      x.drawImage(k, 0, 0);
    }
    // sello del idioma, sobre el filo de arriba
    x.fillStyle = `rgb(${tono})`; x.strokeStyle = "#e8b64a"; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 31, 14, 62, 38, 19); x.fill(); x.stroke();
    x.fillStyle = "#ffe9b0"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = es ? '800 22px "Plus Jakarta Sans", sans-serif' : `700 25px ${HANZI}`; x.fillText(es ? "ES" : "中", W / 2, 34);
    p.tex?.dispose(); p.tex = texCanvas(c); p.hecho = true;
    return p;
  };
  return {
    preparar() { papel(true); papel(false); },
    cara(texto, es) {
      const p = papel(es), c = lienzo(W, H), x = c.getContext("2d");
      x.drawImage(p.lienzo, 0, 0);
      const f = es ? (t) => `800 ${t}px "Plus Jakarta Sans", sans-serif` : (t) => `700 ${t}px ${HANZI}`;
      const { lineas, tam } = componer(x, texto, f, W - 74, H - 150, es ? 132 : 184, es);
      x.font = f(tam); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.lineJoin = "round";
      const paso = tam * (es ? 1.08 : 1.14), y0 = H * 0.5 - ((lineas.length - 1) * paso) / 2;
      // halo de papel: la letra se lee igual aunque la acuarela suba
      x.strokeStyle = "rgba(255,248,230,.85)"; x.lineWidth = tam * 0.16; lineas.forEach((l, i) => x.strokeText(l, W / 2, y0 + i * paso + tam * 0.35));
      x.fillStyle = es ? "#1f0d08" : "#8f0c18"; lineas.forEach((l, i) => x.fillText(l, W / 2, y0 + i * paso + tam * 0.35));
      const un = { uPapel: { value: p.tex }, uRev: { value: 0 } }, { normalMap, roughnessMap, metalnessMap } = p.mapas;
      const mat = viva(new MeshStandardMaterial({ map: texCanvas(c), normalMap, roughnessMap, metalnessMap, metalness: 1, roughness: 1, envMapIntensity: 0.7, emissive: "#ffffff", emissiveIntensity: 0.12 }), {
        clave: "cara", mate: true, uniformes: un, cabeza: "uniform sampler2D uPapel; uniform float uRev;",
        tras: {
          map_fragment: `
            vec3 limpio = texture2D(uPapel, vMapUv).rgb, escrito = diffuseColor.rgb;
            float fr = uRev * 1.75 - vMapUv.x - .25 * (1. - vMapUv.y) - .07 * sin(vMapUv.y * 34.) * sin(vMapUv.x * 23.);
            float ya = smoothstep(0., .1, fr), tinta = clamp(distance(limpio, escrito) * 1.6, 0., 1.);
            float filo = ya * (1. - smoothstep(.1, .55, fr)) * step(uRev, .999);
            diffuseColor.rgb = mix(limpio, escrito, ya);`,
          metalnessmap_fragment: "metalnessFactor *= 1. - tinta;",
          emissivemap_fragment: "totalEmissiveRadiance *= diffuseColor.rgb; totalEmissiveRadiance += vec3(1., .56, .1) * filo * (tinta * 2.4 + .1);",
        },
      });
      return { mat, rev: un.uRev };
    },
    fuera() { muerto = true; for (const p of Object.values(papeles)) { p.tex?.dispose(); for (const k of ["map", "normalMap", "roughnessMap"]) p.mapas?.[k].dispose(); } },
  };
}
