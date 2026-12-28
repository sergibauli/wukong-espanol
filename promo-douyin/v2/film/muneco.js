// El Rey Mono con volumen: cada dibujo del juego se infla según la distancia a su silueta y se cierra por detrás con el dibujo de espaldas.
// Así gira, se inclina y coge luz como una figura. Un solo dibujo cada vez: nunca se mezclan dos poses. Sirve en el juego (herramientas/coreo-pasos.js) y en la película.
const NX = 72, NY = 96;
async function molde(THREE, url, alto, grueso) {
  const i = new Image(); i.crossOrigin = "anonymous"; i.src = url; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0);
  const d = x.getImageData(0, 0, w, h).data; let a = w, b = 0, e = h, f = 0; for (let y = 0; y < h; y++) for (let k = 0; k < w; k++) if (d[(y * w + k) * 4 + 3] > 120) { a = Math.min(a, k); b = Math.max(b, k); e = Math.min(e, y); f = Math.max(f, y); }
  const W = b - a + 1, H = f - e + 1, o = document.createElement("canvas"), M = 8; o.width = W + 2 * M; o.height = H + 2 * M; o.getContext("2d").drawImage(c, a, e, W, H, M, M, W, H);
  // distancia a la silueta (dos pasadas) y perfil redondeado
  const gw = 150, gh = Math.round((gw * o.height) / o.width), p = document.createElement("canvas"); p.width = gw; p.height = gh; const q = p.getContext("2d"); q.drawImage(o, 0, 0, gw, gh); const al = q.getImageData(0, 0, gw, gh).data; let D = new Float32Array(gw * gh); const I = (X, Y) => (X < 0 || Y < 0 || X >= gw || Y >= gh ? 0 : D[Y * gw + X]);
  for (let k = 0; k < gw * gh; k++) D[k] = al[k * 4 + 3] > 110 ? 1e4 : 0;
  for (let Y = 0; Y < gh; Y++) for (let X = 0; X < gw; X++) if (D[Y * gw + X]) D[Y * gw + X] = Math.min(D[Y * gw + X], I(X - 1, Y) + 1, I(X, Y - 1) + 1, I(X - 1, Y - 1) + 1.41, I(X + 1, Y - 1) + 1.41);
  for (let Y = gh - 1; Y >= 0; Y--) for (let X = gw - 1; X >= 0; X--) if (D[Y * gw + X]) D[Y * gw + X] = Math.min(D[Y * gw + X], I(X + 1, Y) + 1, I(X, Y + 1) + 1, I(X + 1, Y + 1) + 1.41, I(X - 1, Y + 1) + 1.41);
  const R = gh * 0.17; for (let k = 0; k < D.length; k++) { const u = Math.min(1, D[k] / R); D[k] = Math.sqrt(1 - (1 - u) * (1 - u)); }
  for (let v = 0; v < 5; v++) { const S = D; D = new Float32Array(S.length); for (let Y = 0; Y < gh; Y++) for (let X = 0; X < gw; X++) { let s = 0, n = 0; for (let j = -2; j <= 2; j++) for (let l = -2; l <= 2; l++) { const A = X + l, B = Y + j; if (A >= 0 && B >= 0 && A < gw && B < gh) { s += S[B * gw + A]; n++; } } D[Y * gw + X] = s / n; } }
  const as = o.width / o.height, g = new THREE.PlaneGeometry(as * alto, alto, NX, NY), P = g.attributes.position, U = g.attributes.uv; for (let k = 0; k < P.count; k++) { const X = U.getX(k) * (gw - 1), Y = (1 - U.getY(k)) * (gh - 1); P.setZ(k, D[Math.round(Y) * gw + Math.round(X)] * grueso * alto); } g.translate(0, alto / 2, 0); g.computeVertexNormals();
  const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { g, t };
}
/** `rutas`: { pose: url }, con `espalda`. Devuelve { g, pose(n), listo, mat }. La figura pisa y = 0. */
export function muneco(THREE, rutas, { alto = 1.72, grueso = 0.15, talla = {}, fuego = 0.52, filo = 0.55, orden = 0, tono = 1, tinte = [1, 1, 1], dorso = 0.35, claro = 0 } = {}) {
  const g = new THREE.Group(), P = {}, cuerpo = new THREE.Group(); g.add(cuerpo); let ya = null; const mats = [];
  const listo = Promise.all(Object.entries(rutas).map(async ([n, u]) => { P[n] = await molde(THREE, u, alto * (talla[n] || 1), grueso); })).then(() => {
    for (const n in P) { const f = new THREE.Group(), hacer = (m, espejo) => { const mt = new THREE.MeshStandardMaterial({ map: m.t, emissiveMap: m.t, emissive: "#ffffff", emissiveIntensity: fuego, roughness: 0.62, metalness: 0, alphaTest: 0.5, side: THREE.FrontSide }); mt.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `${claro ? `float lz=dot(outgoingLight,vec3(.3,.59,.11));outgoingLight=mix(outgoingLight,vec3(lz)*vec3(1.16,1.12,1.14),${claro.toFixed(2)}*(1.-smoothstep(.25,.6,outgoingLight.r-outgoingLight.g)));` : ""}float filo=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=vec3(1.,.72,.34)*filo*${filo.toFixed(2)};\n#include <opaque_fragment>`); }; mt.color.setScalar(tono); mt.emissive.setRGB(...tinte); mats.push(mt); const o = new THREE.Mesh(m.g, mt); o.castShadow = true; o.frustumCulled = false; o.renderOrder = orden; void espejo; return o; };
      const de = hacer(P[n]), tr = hacer({ g: P[n].g, t: P[n].t }); // la espalda: el mismo cuerpo visto por detrás, más oscuro; en la pose de reposo, el dibujo de espaldas
      tr.scale.z = -1; tr.material.side = THREE.BackSide; if (dorso < 0.5) tr.material.color.set("#7a4a34"); tr.material.emissiveIntensity = fuego * dorso; f.add(de, tr); f.visible = false; cuerpo.add(f); P[n].f = f; } if (ya) { const n = ya; ya = null; r.pose(n); } });
  const r = { g, cuerpo, mats, listo, pose(n) { if (n === ya) return; if (P[ya]?.f) P[ya].f.visible = false; ya = n; if (P[n]?.f) P[n].f.visible = true; } }; return r;
}
