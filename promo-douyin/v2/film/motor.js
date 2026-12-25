// Motor del tráiler v2: mundos con profundidad real, tableta 3D, texto con cuerpo, partículas y acabado de cine.
// Unidades: 1 = 100 px a la distancia de la tableta (z = 0). El cuadro mide 10,8 × 19,2.
import * as THREE from "/promo-douyin/node_modules/three/build/three.module.js";
import { RoundedBoxGeometry } from "/promo-douyin/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js";
THREE.ColorManagement.enabled = false;
export { THREE };
export const W = 1080, H = 1920, DIST = 9.6 / Math.tan((16 * Math.PI) / 180);
const ESC = +(new URLSearchParams(location.search).get("escala") || 1);
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, k) => a + (b - a) * k;
export const tr = (t, a, b) => lim((t - a) / (b - a)), suave = (x) => x * x * (3 - 2 * x);
export const sal = (x) => 1 - Math.pow(1 - lim(x), 4), ent = (x) => Math.pow(lim(x), 3), io = (x) => ((x = lim(x)) < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const reb = (x) => { x = lim(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// ---------- lienzo ----------
export const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
R.setPixelRatio(1); R.setSize(W * ESC, H * ESC); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.autoClear = false;
document.body.appendChild(R.domElement);
const px = (n) => Math.max(2, Math.round(n * ESC));
const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(px(w), px(h), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
// ---------- texturas ----------
const TX = {}; const esperas = [];
export function tex(url) {
  if (TX[url]) return TX[url];
  const t = new THREE.Texture(); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; TX[url] = t;
  t.listo = new Promise((ok) => { const i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; t.asp = i.width / i.height; ok(t); }; i.onerror = () => { console.error("falta " + url); ok(t); }; i.src = url; });
  esperas.push(t.listo); return t;
}
export const todoListo = async () => { let n = -1; while (n !== esperas.length) { n = esperas.length; await Promise.all(esperas); } await document.fonts.ready; };
export const P = "/public/", TH = P + "theme/";
// ---------- mundos (pintura + profundidad → malla que se mueve de verdad) ----------
const RUIDO = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}`;
export function mundo({ img, mapa, k = 15, F = 1100 / 1400, asp = 0.6, hor = 0.22, plano = 0, seg = 300, sol = [0.6, 0.1], agua = 1 }) {
  const g = new THREE.PlaneGeometry(1, 1, seg, Math.round(seg / asp)), u = { uI: { value: img.isTexture ? img : tex(img) }, uM: { value: mapa ? tex(mapa) : null }, uT: { value: 0 }, uK: { value: k }, uF: { value: F }, uA: { value: asp }, uH: { value: hor }, uAgua: { value: agua }, uSol: { value: new THREE.Vector2(...sol) }, uPl: { value: plano }, uTi: { value: new THREE.Color(1, 1, 1) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `uniform sampler2D uM;uniform float uK,uF,uA,uH,uPl;varying vec2 v;varying float vz;void main(){v=uv;vec2 q=vec2(uv.x,uv.y);float r=${mapa ? "1." : "0."};${mapa ? "vec2 e=vec2(1./uA,1.)*uA/"+seg.toFixed(1)+";for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)r=min(r,textureLod(uM,q+vec2(float(i),float(j))*e*1.15,0.).r);" : ""}float z=uPl>0.?uPl:clamp(-uK*log(max(1.-r,.0035)),2.,uK*5.6);vz=z;vec3 p=vec3((uv.x-.5)*uA/uF*z,(uH-(1.-uv.y))/uF*z,-z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D uI,uM;uniform float uT,uAgua,uH;uniform vec2 uSol;uniform vec3 uTi;varying vec2 v;varying float vz;${RUIDO}void main(){vec2 q=v;${mapa ? "vec3 m=texture2D(uM,v).rgb;" : "vec3 m=vec3(1.,0.,0.);"}float ag=smoothstep(.4,.8,m.g)*uAgua,ci=smoothstep(.5,.9,m.b)*(1.-ag);float y=1.-v.y;float ce=clamp((y-uH)*1.6,0.,1.);vec2 w=vec2(v.x*(26.-ce*14.),y*(110.-ce*62.));float o=ns(w+vec2(uT*.5,-uT*1.3))+ns(w*1.9-vec2(uT*.7,uT*1.7))-1.;q+=ag*vec2(o*.0035*(.4+ce),o*.0028*(.3+ce));q.x+=ci*(fb(vec2(v.x*3.+uT*.03,y*7.))-.5)*.012;vec3 c=texture2D(uI,q).rgb;float br=pow(max(ns(w*vec2(1.6,1.2)+vec2(uT*.9,-uT*2.))*ns(w*2.3+vec2(-uT,uT*1.1)),0.),5.);c+=ag*br*vec3(1.,.93,.72)*(.7+2.2*exp(-pow((v.x-uSol.x)*7.,2.)));c*=uTi;gl_FragColor=vec4(c,1.);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.u = u; return o;
}
// ---------- piezas ----------
export function lamina(url, ancho, { alto, aditivo = false, brillo = 1, uv } = {}) {
  const t = tex(url), g = new THREE.PlaneGeometry(1, 1), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: aditivo ? THREE.AdditiveBlending : THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { t: { value: t }, a: { value: 1 }, b: { value: brillo }, c: { value: new THREE.Color(1, 1, 1) }, r: { value: new THREE.Vector4(...(uv || [0, 0, 1, 1])) }, d: { value: 0 } },
    vertexShader: `uniform vec4 r;varying vec2 v;void main(){v=r.xy+uv*r.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D t;uniform float a,b,d;uniform vec3 c;varying vec2 v;void main(){vec4 q=d>0.?textureLod(t,v,d):texture2D(t,v);q.a=clamp(q.a,0.,1.);gl_FragColor=vec4(q.rgb*c*b*q.a*a,${aditivo ? "0." : "q.a*a"});}` });
  const o = new THREE.Mesh(g, m); o.u = m.uniforms; o.ancho = ancho; o.scale.set(ancho, alto || ancho, 1); t.listo.then(() => { if (!alto) o.scale.y = (o.scale.x * (uv ? uv[3] / uv[2] : 1)) / t.asp; o.prop = o.scale.y / o.scale.x; });
  o.talla = (w) => o.scale.set(w, w * (o.prop || 1), 1); return o;
}
export function tira(url, ancho, cols, filas, total) { const o = lamina(url, ancho, { uv: [0, 1 - 1 / filas, 1 / cols, 1 / filas] }); o.paso = (i) => { i = ((Math.floor(i) % total) + total) % total; o.u.r.value.set((i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / filas, 1 / cols, 1 / filas); }; return o; }
let ENV; export function entorno(alto = "#fff3d6", medio = "#d99a4a", bajo = "#5a1420", luz = "#ffffff", fz = 1) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(50, 32, 24), col = [], c = new THREE.Color(), A = new THREE.Color(alto), M = new THREE.Color(medio), B = new THREE.Color(bajo), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 50; y > 0 ? c.copy(M).lerp(A, Math.pow(y, 0.7)) : c.copy(M).lerp(B, Math.pow(-y, 0.5)); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [x, y, z, w, h, k] of [[-22, 14, 18, 10, 26, 7], [24, 4, 16, 5, 30, 6], [0, 30, 6, 30, 7, 5], [6, -20, 22, 18, 4, 1.6]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(luz).multiplyScalar(k * fz), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); }
  const p = new THREE.PMREMGenerator(R), e = p.fromScene(s, 0.01).texture; return e;
}
const forma = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI); return s; };
const hueco = (w, h, r, m) => { const s = forma(w, h, r); s.holes.push(forma(w - 2 * m, h - 2 * m, Math.max(0.02, r - m))); return s; };
function greca() { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#0d5a3c"; x.fillRect(0, 0, 128, 128); x.strokeStyle = "#ffd977"; x.lineWidth = 11; x.beginPath(); x.moveTo(0, 112); x.lineTo(112, 112); x.lineTo(112, 20); x.lineTo(24, 20); x.lineTo(24, 80); x.lineTo(74, 80); x.lineTo(74, 52); x.moveTo(112, 112); x.lineTo(128, 112); x.stroke(); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
let ENO; const envOro = () => (ENO ||= entorno("#ffe9c4", "#8a4a16", "#1c0703", "#fff1d6", 0.5));
export const oro = (o = {}) => new THREE.MeshPhysicalMaterial({ color: "#ffb648", metalness: 1, roughness: 0.17, clearcoat: 0.5, clearcoatRoughness: 0.06, envMap: envOro(), envMapIntensity: 1.05, ...o });
export const jade = (o = {}) => new THREE.MeshPhysicalMaterial({ color: "#12835a", metalness: 0.1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.1, ...o });
// Tableta: marco de oro, filo de jade con greca y pantalla de cristal
export function tableta(asp = 820 / 1180, alto = 10.6) {
  const g = new THREE.Group(), h = alto, w = h * asp, e = 0.2, M = 0.36, r = 0.62, ex = (s, d, b, mt, z) => { const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 14 }), mt); q.position.z = z; g.add(q); return q; };
  ex(forma(w + 2 * M - 0.08, h + 2 * M - 0.08, r), 0.3, 0.05, jade({ color: "#0c5c40" }), -0.36);            // cuerpo de jade
  ex(hueco(w + 2 * M, h + 2 * M, r + 0.03, 0.13), 0.14, 0.05, oro(), -0.1);                                     // aro de oro de fuera
  ex(hueco(w + 2 * M, h + 2 * M, r + 0.03, 0.05), 0.02, 0.03, oro({ roughness: 0.3 }), -0.42);
  const gr = greca(); gr.repeat.set(3.2, 3.2); const banda = new THREE.Mesh(new THREE.ShapeGeometry(hueco(w + 2 * M - 0.2, h + 2 * M - 0.2, r, 0.18), 14), new THREE.MeshPhysicalMaterial({ map: gr, metalness: 0.35, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 })); banda.position.z = 0.03; g.add(banda);
  ex(hueco(w + 0.1, h + 0.1, 0.3, 0.05), 0.05, 0.025, oro({ roughness: 0.14 }), 0.0);                          // filo interior
  const sg = new THREE.ShapeGeometry(forma(w, h, 0.26), 14), p = sg.attributes.position, U = sg.attributes.uv; for (let i = 0; i < p.count; i++) U.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const u = { a: { value: null }, b: { value: null }, k: { value: 0 }, luz: { value: 1 }, br: { value: 0 }, z: { value: new THREE.Vector4(0, 0, 1, 1) }, zb: { value: new THREE.Vector4(0, 0, 1, 1) }, tq: { value: new THREE.Vector4(0, 0, 0, 0) }, asp: { value: asp } };
  const s = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: u, vertexShader: `varying vec2 v;varying vec3 n,e;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform sampler2D a,b;uniform float k,luz,br,asp;uniform vec4 z,zb,tq;varying vec2 v;varying vec3 n,e;void main(){vec3 c=texture2D(a,z.xy+v*z.zw).rgb;if(k>0.)c=mix(c,texture2D(b,zb.xy+v*zb.zw).rgb,k);if(tq.z>0.){float d=length((v-tq.xy)*vec2(asp,1.));c+=vec3(1.,.86,.5)*tq.w*(smoothstep(.006,.0,abs(d-tq.z))+.35*smoothstep(tq.z,0.,d));}vec3 N=normalize(n),E=normalize(e);vec3 r=reflect(-E,N);float s=smoothstep(.10,.0,abs(r.x*.8+r.y*.55-.42+br))*.22+smoothstep(.03,.0,abs(r.x*.8+r.y*.55-.22+br))*.12;float f=pow(1.-max(dot(N,E),0.),3.);gl_FragColor=vec4(c*luz+vec3(1.,.96,.88)*(s+f*.35),1.);}` })); s.position.z = 0.035; g.add(s);
  g.pant = u; g.w = w; g.h = h; g.pon = (t, rec, t2, k = 0, rec2) => { u.a.value = t; u.z.value.set(...(rec || [0, 0, 1, 1])); if (t2) { u.b.value = t2; u.zb.value.set(...(rec2 || rec || [0, 0, 1, 1])); } u.k.value = t2 ? k : 0; };
  g.punto = (x, y, z = 0) => new THREE.Vector3((x - 0.5) * w, (0.5 - y) * h, z); // de píxel relativo de la pantalla a sitio 3D
  // halo de luz que la pantalla echa alrededor
  const hal = halo(w * 2.1, h * 1.7, "#ffe2a0"); hal.position.z = -0.8; hal.u.a.value = 0.2; g.add(hal); g.halo = hal; return g;
}
export function halo(w, h, color = "#ffd27a") { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, a: { value: 1 } }, vertexShader: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform vec3 c;uniform float a;varying vec2 v;void main(){float d=max(0.,1.-length(v));gl_FragColor=vec4(c*a*d*d,1.);}` }); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.u = m.uniforms; return o; }
// Aro de la puerta de luna, modelado: tres cordones, greca y cuentas
export function aro(r = 6) {
  const g = new THREE.Group(), T = (a, b, m) => { const q = new THREE.Mesh(new THREE.TorusGeometry(a, b, 20, 128), m); g.add(q); return q; }; T(r, 0.3 * r / 6, oro()); T(r * 1.12, 0.14 * r / 6, oro({ roughness: 0.3 }));
  const laca = new THREE.MeshPhysicalMaterial({ color: "#a80f1e", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }), k = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, 0.34 * r / 6, 20, 128), laca); k.scale.z = 1.3; g.add(k);
  const n = 40, c = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13 * r / 6, 14, 10), oro(), n), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; m.makeTranslation(Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, 0.42 * r / 6); c.setMatrixAt(i, m); } g.add(c); return g;
}
// ---------- texto con cuerpo ----------
const CT = {};
function letra(ch, fuente, tipo) {
  const id = ch + fuente + tipo; if (CT[id]) return CT[id]; const N = 384, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"); x.font = `${fuente.includes("Noto") ? 900 : fuente.includes("Cinzel") ? 900 : 400} ${N * 0.62}px ${fuente}`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; const X = N / 2, Y = N * 0.53, an = x.measureText(ch).width / (N * 0.62);
  if (tipo === "cuerpo") { x.fillStyle = x.strokeStyle = "#fff"; x.lineWidth = N * 0.055; x.strokeText(ch, X, Y); x.fillText(ch, X, Y); }
  else { const G = { oro: ["#fffbe0", "#ffe07a", "#f6a821", "#fff0a8", "#d97a0c"], jade: ["#f2fff4", "#9df5c8", "#1fb57f", "#c8ffe2", "#0b7a52"], blanco: ["#ffffff", "#ffffff", "#fff4d8", "#ffffff", "#ffe6b0"], rojo: ["#ffd9c2", "#ff6a4d", "#e01b2c", "#ff8a66", "#a30a1c"] }[tipo], g = x.createLinearGradient(0, N * 0.2, 0, N * 0.84); [0, 0.3, 0.52, 0.6, 1].forEach((p, i) => g.addColorStop(p, G[i])); x.lineWidth = N * 0.05; x.strokeStyle = tipo === "blanco" ? "#7a0f1c" : tipo === "rojo" ? "#fff2cf" : "#5b1204"; x.strokeText(ch, X, Y); x.fillStyle = g; x.fillText(ch, X, Y); x.save(); x.globalCompositeOperation = "source-atop"; x.lineWidth = N * 0.012; x.strokeStyle = "rgba(255,255,255,.75)"; x.strokeText(ch, X - N * 0.006, Y - N * 0.008); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return (CT[id] = { t, an });
}
export const HY = '"ZCOOL QingKe HuangYou"', MS = '"Ma Shan Zheng"', NT = '"Noto Sans SC"', CZ = '"Cinzel"';
const geoL = new THREE.PlaneGeometry(1, 1);
// texto("九十个单元", { alto: 1.4, estilo: "oro" }) · las letras entre * salen en el segundo estilo
export function texto(s, { alto = 1.4, fuente = HY, estilo = "blanco", estilo2 = "oro", capas = 9, hondo = 0.3, cuerpo = "#6d0b12", junto = 1, orden = 500 } = {}) {
  const g = new THREE.Group(); g.letras = []; let dos = false, x = 0; const T = alto / 0.62, us = [];
  for (const ch of s) {
    if (ch === "*") { dos = !dos; continue; } if (ch === " ") { x += alto * 0.32; continue; }
    const f = letra(ch, fuente, dos ? estilo2 : estilo), c = letra(ch, fuente, "cuerpo"), L = new THREE.Group(), an = f.an * alto * junto;
    for (let i = 0; i <= capas; i++) { const fr = i === capas, u = { t: { value: fr ? f.t : c.t }, a: { value: 1 }, c: { value: new THREE.Color(fr ? "#ffffff" : cuerpo).multiplyScalar(fr ? 1 : mez(0.35, 1.15, i / capas)) }, br: { value: -1 }, fr: { value: fr ? 1 : 0 } }; us.push(u);
      const q = new THREE.Mesh(geoL, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: u, vertexShader: `varying vec2 v;varying vec2 w;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xy;gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `uniform sampler2D t;uniform float a,br,fr;uniform vec3 c;varying vec2 v,w;void main(){vec4 q=texture2D(t,v);vec3 k=q.rgb/max(q.a,.001)*c;if(fr>.5)k+=vec3(1.,.95,.75)*smoothstep(.55,0.,abs(w.x+w.y*.35-br))*1.1;gl_FragColor=vec4(k*q.a*a,q.a*a);}` }));
      q.scale.set(T, T, 1); q.position.z = -hondo * (1 - i / capas); q.renderOrder = orden + i; L.add(q); }
    L.x0 = x + an / 2; x += an; g.letras.push(L); g.add(L);
  }
  g.ancho = x; g.letras.forEach((L) => { L.x0 -= x / 2; L.position.x = L.x0; });
  g.alfa = (a) => us.forEach((u) => (u.a.value = a)); g.brillo = (x0) => us.forEach((u) => (u.br.value = x0));
  // entrada letra a letra: modo golpe (caen hacia cámara), sube, gira
  g.entra = (t, { cada = 0.05, dur = 0.42, modo = "golpe" } = {}) => g.letras.forEach((L, i) => { const p = tr(t, i * cada, i * cada + dur), a = lim(p * 4); const e = reb(p); L.children.forEach((q) => (q.material.uniforms.a.value = a)); if (modo === "golpe") { L.position.set(L.x0, 0, (1 - sal(p)) * 9); L.scale.setScalar(mez(1.8, 1, sal(p))); L.rotation.set(0, 0, (1 - sal(p)) * (i % 2 ? 0.5 : -0.5)); } else if (modo === "gira") { L.position.set(L.x0, 0, 0); L.rotation.set(0, (1 - e) * 2.2, 0); L.scale.setScalar(mez(0.4, 1, e)); } else { L.position.set(L.x0, (1 - e) * -1.6, 0); L.rotation.set((1 - e) * -1, 0, 0); L.scale.setScalar(1); } });
  return g;
}
// placa de cristal o laca detrás de una frase
export function rotulo(s, { alto = 0.56, fondo = ["#b3121f", "#7a0713"], borde = "#ffd879", color = "#fff6dc", fuente = NT, orden = 480 } = {}) {
  const f = 100, c = document.createElement("canvas"), x = c.getContext("2d"), px_ = alto * f * 2, F = `900 ${px_}px ${fuente}`; x.font = F; const partes = s.split("*"); const w = x.measureText(partes.join("")).width; c.width = w + px_ * 1.3; c.height = px_ * 1.75; x.font = F; const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, fondo[0]); g.addColorStop(1, fondo[1]); const r = c.height * 0.3, b = px_ * 0.07; x.beginPath(); x.roundRect(b, b, c.width - 2 * b, c.height - 2 * b, r); x.fillStyle = g; x.fill(); x.lineWidth = b; x.strokeStyle = borde; x.stroke(); x.beginPath(); x.roundRect(b * 2.6, b * 2.6, c.width - 5.2 * b, c.height - 5.2 * b, r * 0.75); x.lineWidth = b * 0.35; x.stroke(); x.textBaseline = "middle"; let X = px_ * 0.65; partes.forEach((q, i) => { x.fillStyle = i % 2 ? "#ffdf6e" : color; x.fillText(q, X, c.height * 0.53); X += x.measureText(q).width; });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const o = new THREE.Mesh(geoL, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); o.scale.set(c.width / (2 * f), c.height / (2 * f), 1); o.w = o.scale.x; o.h = o.scale.y; o.renderOrder = orden; const G = new THREE.Group(); G.add(o); G.alfa = (a) => (o.material.opacity = a); G.w = o.w; G.h = o.h; return G;
}
// ---------- partículas ----------
export function particulas(tipo, n = 160, { caja = [16, 26, 26], vel = 1, color = "#ffd27a", tam = 1, semilla = 1 } = {}) {
  const p = new Float32Array(n * 3), s = new Float32Array(n * 4); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) p[i * 3 + j] = azar(i * 3 + j + semilla * 97); for (let j = 0; j < 4; j++) s[i * 4 + j] = azar(i * 7 + j + semilla * 31); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("s", new THREE.BufferAttribute(s, 4)); const T = { chispa: 0, petalo: 1, hoja: 1, nieve: 2, brasa: 0 }[tipo], u = { uT: { value: 0 }, uC: { value: new THREE.Vector3(...caja) }, uV: { value: vel }, uK: { value: new THREE.Color(color) }, uS: { value: tam * ESC }, uA: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T === 0 ? THREE.AdditiveBlending : THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 s;uniform float uT,uV,uS;uniform vec3 uC;varying float vr,va,vd;varying vec3 vk;void main(){vec3 d=${T === 0 ? "vec3(sin(uT*.6+s.x*40.)*.03,.03+.05*s.y,.02)" : "vec3(-.05-.05*s.x,-.06-.06*s.y,.02)"};vec3 q=fract(position+d*uT*uV+vec3(${T === 0 ? "0." : "sin(uT*1.3+s.z*30.)*.02"},0.,0.));vec3 p=(q-.5)*uC+vec3(0.,0.,3.);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float z=-v.z;vd=smoothstep(12.,24.,z);gl_PointSize=uS*(mix(9.,34.,s.w*s.w))*33./max(z,2.);vr=uT*(1.+3.*s.z)*(s.x>.5?1.:-1.)+s.y*6.;vec3 b=smoothstep(vec3(0.),vec3(.12),q)*smoothstep(vec3(0.),vec3(.12),1.-q);va=b.x*b.y*b.z*${T === 0 ? "(.45+.55*sin(uT*(2.+4.*s.y)+s.x*30.))" : "1."};vk=vec3(.82+.36*s.y);}`,
    fragmentShader: `uniform vec3 uK;uniform float uA;varying float vr,va,vd;varying vec3 vk;void main(){vec2 p=gl_PointCoord*2.-1.;float d;${T === 1 ? "float c=cos(vr),s=sin(vr);p=mat2(c,-s,s,c)*p;p.y/=.32+.3*abs(sin(vr*.7));p.x+=p.y*p.y*.25;d=1.-smoothstep(mix(.35,.8,vd),1.,length(p));float sh=.72+.4*p.x;gl_FragColor=vec4(uK*vk*sh,1.)*d*va*uA*mix(.5,1.,vd);" : T === 2 ? "d=1.-smoothstep(mix(.1,.5,vd),1.,length(p));gl_FragColor=vec4(uK,1.)*d*va*uA*mix(.45,.95,vd);" : "d=max(0.,1.-length(p));float n=d*d*d*2.2+smoothstep(.75,1.,d)*1.5;gl_FragColor=vec4(uK*n*va*uA,0.);"}}` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.u = u; o.renderOrder = 60; return o;
}
// cinta de luz (estela de la nube, trazo del bastón): pts(k, t) → Vector3
export function cinta(n = 80, ancho = 0.5, color = "#ffc95a") {
  const g = new THREE.BufferGeometry(), p = new Float32Array((n + 1) * 6), uv = new Float32Array((n + 1) * 4), ix = []; for (let i = 0; i <= n; i++) { uv.set([i / n, 0, i / n, 1], i * 4); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
  const u = { c: { value: new THREE.Color(color) }, a: { value: 1 }, T: { value: 0 } }, o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform vec3 c;uniform float a,T;varying vec2 v;${RUIDO}void main(){float y=1.-abs(v.y*2.-1.);float f=pow(y,1.6)*(.55+.6*ns(vec2(v.x*14.-T*5.,v.y*5.)))+pow(y,9.)*.9;float k=pow(v.x,1.4)*smoothstep(1.,.96,v.x);gl_FragColor=vec4(c*f*k*a,1.);}` })); o.frustumCulled = false; o.u = u;
  const q = new THREE.Vector3(), d = new THREE.Vector3(), nn = new THREE.Vector3(); o.traza = (fn, anchoFn) => { for (let i = 0; i <= n; i++) { const k = i / n; fn(k, q); fn(Math.min(1, k + 0.01), d); d.sub(q); if (i === n) { fn(0.99, nn); d.copy(q).sub(nn); fn(1, q); } nn.set(-d.y, d.x, 0).normalize().multiplyScalar(ancho * (anchoFn ? anchoFn(k) : 0.3 + 0.7 * k)); p.set([q.x + nn.x, q.y + nn.y, q.z, q.x - nn.x, q.y - nn.y, q.z], i * 6); } g.attributes.position.needsUpdate = true; }; o.renderOrder = 40; return o;
}
// ---------- cámara y pintado ----------
export const cam = new THREE.PerspectiveCamera(32, W / H, 0.5, 400), camM = new THREE.PerspectiveCamera(50, W / H, 0.05, 600);
const pant = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), escP = new THREE.Scene(), camP = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pant.frustumCulled = false; escP.add(pant);
const pase = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: fs });
const corre = (m, d) => { pant.material = m; R.setRenderTarget(d); R.render(escP, camP); };
const tM = rt(1080, 1920, { depthBuffer: true }), tm1 = rt(540, 960), tm2 = rt(540, 960), tA = rt(1080, 1920, { depthBuffer: true, samples: 4 }), tB = rt(1080, 1920, { depthBuffer: true, samples: 4 }), tX = rt(1080, 1920), b1 = rt(270, 480), b2 = rt(270, 480), c1 = rt(108, 192), c2 = rt(108, 192), g1 = rt(270, 480);
const G9 = `vec4 g9(sampler2D t,vec2 p,vec2 d){return texture2D(t,p)*.2+(texture2D(t,p+d*1.4)+texture2D(t,p-d*1.4))*.18+(texture2D(t,p+d*3.3)+texture2D(t,p-d*3.3))*.13+(texture2D(t,p+d*5.2)+texture2D(t,p-d*5.2))*.09;}`;
const mBl = pase(`uniform sampler2D t;uniform vec2 d;varying vec2 v;${G9}void main(){gl_FragColor=g9(t,v,d);}`, { t: { value: null }, d: { value: new THREE.Vector2() } });
const mFo = pase(`uniform sampler2D t,b;uniform float k,luz;uniform vec3 ti;varying vec2 v;void main(){vec3 c=mix(texture2D(t,v).rgb,texture2D(b,v).rgb,k);gl_FragColor=vec4(c*luz*ti,1.);}`, { t: { value: null }, b: { value: null }, k: { value: 0 }, luz: { value: 1 }, ti: { value: new THREE.Color(1, 1, 1) } });
const mCl = pase(`uniform sampler2D t;uniform float u;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)/vec2(540.,960.);c+=texture2D(t,v+o).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c,vec3(3.))*smoothstep(u,u+.35,l),1.);}`, { t: { value: null }, u: { value: 0.82 } });
const mRa = pase(`uniform sampler2D t;uniform vec2 s;varying vec2 v;void main(){vec2 d=(s-v)*.85/22.;vec2 p=v;vec3 c=vec3(0.);float w=1.;for(int i=0;i<22;i++){c+=texture2D(t,p).rgb*w;w*=.93;p+=d;}gl_FragColor=vec4(c/13.,1.);}`, { t: { value: null }, s: { value: new THREE.Vector2(0.5, 0.8) } });
const mTr = pase(`uniform sampler2D a,b;uniform float k,modo,T;uniform vec2 c;varying vec2 v;${RUIDO}void main(){float m=0.,e=0.;vec2 q=(v-c)*vec2(.5625,1.);if(modo<.5){float d=length(q);m=smoothstep(k+.003,k-.003,d);e=smoothstep(.05,.0,abs(d-k));}else if(modo<1.5){float n=fb(v*vec2(3.,5.)+T*.15);float d=k*1.9-.45-(v.y*.55+n*.9-.35);m=smoothstep(0.,.05,d);e=smoothstep(.1,0.,abs(d))*step(.001,k)*step(k,.999);}else{float n=fb(vec2(atan(q.y,q.x)*2.,T*.6))*.16;float d=length(q)+n-k;m=smoothstep(.01,-.01,d);e=smoothstep(.07,.0,abs(d));}vec3 A=texture2D(a,v+(modo<1.5?vec2(0.):q*0.)).rgb,B=texture2D(b,v).rgb;gl_FragColor=vec4(mix(A,B,m)+vec3(1.,.78,.36)*e*1.3,1.);}`, { a: { value: null }, b: { value: null }, k: { value: 0 }, modo: { value: 0 }, T: { value: 0 }, c: { value: new THREE.Vector2(0.5, 0.5) } });
const mFi = pase(`uniform sampler2D t,b,c,g;uniform float bl,ry,zo,fl,T,vi,cr,ne;uniform vec3 fc;uniform vec2 zc;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+T*7.)*43758.5453);}void main(){vec2 d=v-zc;vec3 x;if(zo>.001){x=vec3(0.);float j=h(gl_FragCoord.xy)*.09;for(int i=0;i<11;i++){float s=1.-zo*(float(i)/11.+j);x+=texture2D(t,zc+d*s).rgb;}x/=11.;}else if(cr>.0001){x=vec3(texture2D(t,v-d*cr).r,texture2D(t,v).g,texture2D(t,v+d*cr).b);}else x=texture2D(t,v).rgb;x+=texture2D(b,v).rgb*bl+texture2D(c,v).rgb*bl*.9+texture2D(g,v).rgb*ry;x=mix(x,fc,fl);x=mix(vec3(dot(x,vec3(.3,.59,.11))),x,1.1);x=x*(1.+.12*(x-.5));float w=length((v-.5)*vec2(.85,1.));x*=1.-vi*smoothstep(.36,.78,w);x*=ne;x=mix(x,1.-.18*exp(-(x-.82)*5.5),step(.82,x));x+=(h(gl_FragCoord.xy)-.5)*.022;gl_FragColor=vec4(clamp(x,0.,1.),1.);}`, { t: { value: null }, b: { value: null }, c: { value: null }, g: { value: null }, bl: { value: 0.55 }, ry: { value: 0.35 }, zo: { value: 0 }, fl: { value: 0 }, T: { value: 0 }, vi: { value: 0.5 }, cr: { value: 0 }, ne: { value: 1 }, fc: { value: new THREE.Color("#fff3cf") }, zc: { value: new THREE.Vector2(0.5, 0.5) } });
const escM = new THREE.Scene();
const reposa = (E) => Object.assign(E.v, { x: 0, y: 0, z: 0, gx: 0, gy: 0, gz: 0, mx: 0, my: 0, mz: 0, mgx: 0, mgy: 0, foco: 0.35, luz: 1, rayos: 0.3, glow: 0.5, zoom: 0, flash: 0, vin: 0.5, croma: 0, sx: null, sy: null, negro: 1, umbral: 0.93 });
export function nuevaEscena(def) { const E = { ...def, g: new THREE.Scene(), v: {}, ti: new THREE.Color(1, 1, 1) }; E.g.environment = null; E.hud = new THREE.Group(); E.g.add(E.hud); E.tx = new THREE.Group(); E.tx.position.z = -DIST; E.hud.add(E.tx); return E; }
function pintaEscena(E, t, d) {
  reposa(E); E.pinta(E, t); const v = E.v, w = E.mundo;
  camM.fov = w.fov || 62; camM.updateProjectionMatrix(); camM.projectionMatrix.elements[9] = w.shift || 0; camM.projectionMatrixInverse.copy(camM.projectionMatrix).invert(); camM.rotation.set((w.rx || 0) + v.mgx, v.mgy, 0, "YXZ"); camM.position.set((w.x || 0) + v.mx, (w.y || 0) + v.my, (w.z || 0) - v.mz * (w.km || 1)); camM.position.x *= w.kx || 1; camM.zoom = 1 + v.mz * (w.kz || 0); camM.updateProjectionMatrix(); camM.projectionMatrix.elements[9] = w.shift || 0; camM.projectionMatrixInverse.copy(camM.projectionMatrix).invert(); escM.clear(); escM.add(w.malla); w.malla.u.uT.value = t + 5; R.setRenderTarget(tM); R.setClearColor(w.cielo || "#000000", 1); R.clear(); R.render(escM, camM);
  if (v.foco > 0) { mBl.uniforms.t.value = tM.texture; const f = 0.6 + v.foco * 1.7; mBl.uniforms.d.value.set(f / 540, 0); corre(mBl, tm1); mBl.uniforms.t.value = tm1.texture; mBl.uniforms.d.value.set(0, f / 960); corre(mBl, tm2); }
  mFo.uniforms.t.value = tM.texture; mFo.uniforms.b.value = tm2.texture; mFo.uniforms.k.value = lim(v.foco * 2.4); mFo.uniforms.luz.value = v.luz; mFo.uniforms.ti.value.copy(E.ti);
  R.setRenderTarget(d); R.setClearColor("#000000", 1); R.clear(); pant.material = mFo; R.render(escP, camP);
  cam.position.set(v.x, v.y, DIST + v.z); cam.rotation.set(v.gx, v.gy, v.gz, "YXZ"); cam.updateMatrixWorld(); E.hud.position.copy(cam.position); E.hud.quaternion.copy(cam.quaternion); R.clearDepth(); R.render(E.g, cam);
  if (v.sx === null) { const s = w.solP || (w.solP = new THREE.Vector3(...(w.sol3 || [0.25, 0.4, -1])).multiplyScalar(300)); const q = s.clone().project(camM); v.sx = q.x * 0.5 + 0.5; v.sy = q.y * 0.5 + 0.5; }
}
// A = escena actual, B = la que entra (o null), k 0–1 y modo de transición (0 círculo, 1 tinta/nubes, 2 llama)
export function pintaTodo(A, ta, B, tb, tr_, T, extra = {}) {
  pintaEscena(A, ta, tA); let f = tA, v = A.v;
  if (B) { pintaEscena(B, tb, tB); const u = mTr.uniforms; u.a.value = tA.texture; u.b.value = tB.texture; u.k.value = tr_.k; u.modo.value = tr_.modo; u.T.value = T; u.c.value.set(...(tr_.c || [0.5, 0.5])); corre(mTr, tX); f = tX; v = {}; const q = lim(tr_.mez ?? tr_.k); for (const i in A.v) v[i] = typeof A.v[i] === "number" ? mez(A.v[i], B.v[i], q) : A.v[i]; }
  mCl.uniforms.t.value = f.texture; mCl.uniforms.u.value = v.umbral; corre(mCl, b1); mBl.uniforms.t.value = b1.texture; mBl.uniforms.d.value.set(1 / 270, 0); corre(mBl, b2); mBl.uniforms.t.value = b2.texture; mBl.uniforms.d.value.set(0, 1 / 480); corre(mBl, b1);
  mBl.uniforms.t.value = b1.texture; mBl.uniforms.d.value.set(1.2 / 108, 0); corre(mBl, c1); mBl.uniforms.t.value = c1.texture; mBl.uniforms.d.value.set(0, 1.2 / 192); corre(mBl, c2);
  mRa.uniforms.t.value = b1.texture; mRa.uniforms.s.value.set(v.sx, v.sy); corre(mRa, g1);
  const u = mFi.uniforms; u.t.value = f.texture; u.b.value = b1.texture; u.c.value = c2.texture; u.g.value = g1.texture; u.bl.value = v.glow; u.ry.value = v.rayos; u.zo.value = v.zoom + (extra.zoom || 0); u.fl.value = lim(v.flash + (extra.flash || 0)); u.T.value = (T * 30) % 97; u.vi.value = v.vin; u.cr.value = v.croma; u.ne.value = v.negro; corre(mFi, null);
}
// ---------- clips de la web ----------
export function clip(n, total, ext = "/promo-douyin/v2/capturas/") {
  const t = new THREE.Texture(); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; let u = -1; const c = { t, total, async pon(i) { i = Math.round(lim(i, 0, total - 1)); if (i === u) return; const m = new Image(); m.src = `${ext}${n}/f_${String(i).padStart(3, "0")}.jpg`; try { await m.decode(); } catch { console.log('sin fotograma', m.src.slice(-30)); u = i; return; } t.image = m; t.needsUpdate = true; u = i; } }; return c;
}
// ---------- etiqueta de detalle: punto que late, hilo de oro y placa de cristal ----------
export function etiqueta(s, dx, dy, { alto = 0.44, sub = "" } = {}) {
  const g = new THREE.Group(), f = 100, c = document.createElement("canvas"), x = c.getContext("2d"), A = alto * f * 2, F1 = `900 ${A}px ${NT}`, F2 = `900 ${A * 0.56}px ${NT}`; x.font = F1; let w = x.measureText(s.replaceAll("*", "")).width; if (sub) { x.font = F2; w = Math.max(w, x.measureText(sub).width); } c.width = w + A * 1.1; c.height = A * (sub ? 2.35 : 1.7);
  const G = x.createLinearGradient(0, 0, c.width, c.height); G.addColorStop(0, "rgba(58,8,18,.94)"); G.addColorStop(1, "rgba(20,4,10,.9)"); x.beginPath(); x.roundRect(3, 3, c.width - 6, c.height - 6, A * 0.38); x.fillStyle = G; x.fill(); x.lineWidth = 5; const B = x.createLinearGradient(0, 0, c.width, 0); B.addColorStop(0, "#fff0b8"); B.addColorStop(0.5, "#e29a26"); B.addColorStop(1, "#fff0b8"); x.strokeStyle = B; x.stroke(); x.textBaseline = "middle"; x.font = F1; let X = A * 0.55; s.split("*").forEach((q, i) => { x.fillStyle = i % 2 ? "#ffd75e" : "#fffaf0"; x.fillText(q, X, A * (sub ? 0.86 : 0.88)); X += x.measureText(q).width; }); if (sub) { x.font = F2; x.fillStyle = "#ffdf9c"; x.fillText(sub, A * 0.57, A * 1.76); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const mp = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }), pl = new THREE.Mesh(geoL, mp), W2 = c.width / (2 * f), H2 = c.height / (2 * f); pl.renderOrder = 420; g.add(pl);
  const L = Math.hypot(dx, dy), an = Math.atan2(dy, dx), ml = new THREE.MeshBasicMaterial({ color: "#ffe08a", transparent: true, depthTest: false, depthWrite: false }), hi = new THREE.Mesh(geoL, ml); hi.renderOrder = 418; hi.rotation.z = an; g.add(hi);
  const pu = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, depthTest: false })), an1 = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 40), ml.clone()); pu.renderOrder = an1.renderOrder = 419; g.add(pu, an1);
  g.entra = (t) => { const a = sal(tr(t, 0, 0.25)), b = sal(tr(t, 0.15, 0.45)), d = reb(tr(t, 0.32, 0.72)); g.visible = t > 0; pu.scale.setScalar(a + 0.001); const la = (t * 1.1) % 1; an1.scale.setScalar((0.6 + la * 1.6) * a + 0.001); an1.material.opacity = 1 - la; hi.scale.set(L * b + 0.001, 0.05, 1); hi.position.set((dx * b) / 2, (dy * b) / 2, 0); pl.position.set(dx + Math.sign(dx || 1) * W2 * 0.5 * (Math.abs(dx) < 0.3 ? 0 : 1) * 0.9, dy + (Math.abs(dx) < 0.3 ? Math.sign(dy) * H2 * 0.5 : 0), 0.05); pl.scale.set(W2 * mez(0.5, 1, d), H2 * d + 0.001, 1); mp.opacity = lim(d * 2); };
  g.sale = (k) => { mp.opacity *= 1 - k; ml.opacity = 1 - k; pu.material.opacity = 1 - k; an1.material.opacity *= 1 - k; }; g.W = W2; g.H = H2; return g;
}
// ---------- reflejo de la tableta en el agua ----------
export function reflejo(tab) {
  const u = { a: tab.pant.a, uT: { value: 0 }, f: { value: 0.6 }, z: tab.pant.z }, o = new THREE.Mesh(new THREE.PlaneGeometry(tab.w + 0.8, tab.h * 0.62), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D a;uniform vec4 z;uniform float uT,f;varying vec2 v;${RUIDO}void main(){float y=1.-v.y;vec2 q=v;q.x+=(ns(vec2(v.x*4.,y*46.+uT*2.6))-.5)*(.03+.10*y)+(ns(vec2(v.x*2.+uT*.4,y*15.+uT*1.4))-.5)*.05*y;float b=min(q.x,1.-q.x);float m=smoothstep(-.0,.02,b);vec3 c=texture2D(a,z.xy+vec2(clamp((q.x-.05)/.9,0.,1.),y*.6)*z.zw,1.5).rgb;c=mix(vec3(1.,.72,.3),c,smoothstep(.04,.06,b)*smoothstep(.03,.05,y));float k=m*f*pow(1.-y,1.5)*(.75+.5*ns(vec2(v.x*8.,y*70.+uT*3.)));gl_FragColor=vec4(c*k*.9,k*.8);}` })); o.u = u; o.renderOrder = -1; return o;
}
// ---------- nubes de verdad (ruido con luz) para atravesar ----------
export function nubes(n = 10, { luz = "#fff1d2", sombra = "#c48a6a", semilla = 1 } = {}) {
  const g = new THREE.Group(); for (let i = 0; i < n; i++) { const u = { uT: { value: 0 }, s: { value: azar(i + semilla) * 40 }, a: { value: 1 }, L: { value: new THREE.Color(luz) }, S: { value: new THREE.Color(sombra) } }, o = new THREE.Mesh(geoL, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float uT,s,a;uniform vec3 L,S;varying vec2 v;${RUIDO}float d(vec2 q){vec2 p=(q-.5)*2.;float b=1.-length(p*vec2(.92,1.25+.5*step(p.y,0.)));return b*1.5+(fb(q*vec2(5.,3.6)+s+uT*.06)-.5)*1.5+(fb(q*13.+s*2.-uT*.09)-.5)*.5;}void main(){float k=d(v),k2=d(v+vec2(-.035,.06));vec2 bo=min(v,1.-v);float al=smoothstep(.12,.7,k)*smoothstep(0.,.2,bo.x)*smoothstep(0.,.22,bo.y)*a;float l=clamp(.55+(k-k2)*1.5+(v.y-.45)*.7,0.,1.);gl_FragColor=vec4(mix(S,L,l)*al,al);}` })); o.u = u; g.add(o); } g.renderOrder = 90; return g;
}
export { RoundedBoxGeometry };
