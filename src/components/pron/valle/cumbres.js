// El mapa de los sonidos en 3D: el valle al atardecer, una montaña por sonido con su letra tallada encima.
// Cada montaña copia el sitio de su hueco en la página (`[data-cima]`); las sílabas son botones normales, por delante.
// El lienzo es transparente: detrás está el paisaje animado (paisaje.js), y si no hay WebGL, su foto.
// Las montañas son fotos con luz física de Blender que aquí cobran vida; las letras, 3D de verdad que reflejan el mismo valle.
import * as THREE from "three";
import CAPITALES from "./capitales.json"; // Noto Sans Black (OFL)

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const V3 = (...a) => new THREE.Vector3(...a);
const FOV = 24, FILA = 5, MARGEN = 140;

// ───────── montaña: foto con luz física (scripts/valle-arte/cimas.py) y máscara para darle vida ─────────
const VS_PLANO = `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// p = posición en unidades de la montaña (0,0 = centro de la losa). uEco baja por la roca y enciende las vetas de oro.
const FS_CIMA = `uniform sampler2D tC,tM,tN;uniform float uT,uEco,uLuz,uLejos,uFase;varying vec2 v;
float onda(float y){float d=y+uEco*13.-1.6;return uEco>0.?exp(-d*d*.5)*(1.-uEco*.6):0.;}
void main(){vec2 p=vec2((v.x-.5)*9.,(v.y-1.)*13.+4.4);float h=max(p.y-.5,0.),e=onda(p.y);
vec2 d=vec2(sin(uT*1.1+uFase+p.y*.7)*.012+sin(uT*2.9+p.x*2.3+p.y*1.9)*.004,sin(uT*2.3+p.x*2.9)*.004)*h+vec2(sin(uT*24.+p.x*7.),cos(uT*21.+p.y*8.))*.012*e*min(h,1.);vec2 u=v+d/vec2(9.,13.);
vec4 c=texture2D(tC,u);vec3 m=texture2D(tM,v).rgb;
float ag=smoothstep(.22,.78,m.b);if(ag>.01){float y=-p.y,k=sqrt(max(y,0.)+.05)*.62;float a=texture2D(tN,vec2(p.x*.62+uFase,k-uT*.30)).b,b=texture2D(tN,vec2(p.x*1.5+.4,k*1.6-uT*.52)).g,f=texture2D(tN,vec2(p.x*3.1,k*2.6-uT*.8)).b;float s=smoothstep(.30,.74,a*.6+b*.34+f*.18);vec3 w=mix(vec3(.50,.44,.66),vec3(1.,.95,.94),s)+vec3(1.,.62,.25)*e*.5;float al=ag*(.34+.66*s);c=vec4(mix(c.rgb,w*max(c.a,al),al),max(c.a,al*.9));}
float ve=m.g*step(p.y,.4);c.rgb+=c.a*(vec3(1.,.62,.20)*ve*(.10+.10*sin(uT*1.3+p.y*1.7+uFase)+e*2.4+uLuz*(.75+.25*sin(uT*2.+p.y)))+vec3(1.,.50,.24)*(e*.16+uLuz*.05))+vec3(1.,.55,.18)*m.g*step(.4,p.y)*(.25+.12*sin(uT*3.1+uFase*5.));
c.rgb=mix(c.rgb,vec3(.80,.46,.62)*c.a,clamp(uLejos,0.,1.)*.8);c.rgb=mix(c.rgb,vec3(.86,.58,.70)*c.a,smoothstep(-4.4,-9.,p.y)*.75);c*=smoothstep(-8.55,-5.2,p.y)*(1.-uLejos*.45);gl_FragColor=c;}`;
const FS_MANTO = `uniform sampler2D tN,tV;uniform float uT,s,a,uAn;varying vec2 v;void main(){float y=v.y*2.-1.;vec2 p=vec2(v.x*uAn+s,y*.30),q=p*.95+vec2(uT*.012+s,-uT*.004);float m=texture2D(tN,p+vec2(uT*.009,uT*.003)).r,b=texture2D(tV,q).g,b2=texture2D(tV,q+vec2(.014,.034)).g,h=texture2D(tV,q*2.3+.3).g;float f=-.02+(m-.5)*1.7+b*.38+h*.10,al=smoothstep(.0,.62,f-y);float l=clamp(.52+(b-b2)*.9+(m-.5)*.8,0.,1.);vec3 c=mix(vec3(.60,.42,.68),vec3(.97,.72,.76),l);c=mix(c,vec3(1.,.86,.76),smoothstep(.55,1.,l)*v.x);al*=smoothstep(-1.,-.35,y+a)*.80;gl_FragColor=vec4(c,al);}`;

// ───────── letra: marco de oro macizo y piedra con vetas de oro ─────────
const trazo = (sp, L, lienzo, dx) => { let n = 0; for (const [o, ...q] of L) { const a = q.map((v, i) => (i % 2 ? v : v + dx)); if (o === "M") { if (lienzo && n++) sp.closePath(); sp.moveTo(...a); } else if (o === "L") sp.lineTo(...a); else if (o === "Q") sp.quadraticCurveTo(...a); else sp.bezierCurveTo(...a); } if (lienzo) sp.closePath(); };
/** Geometría y mapas de una letra: color, y otro con relieve (r), rugosidad (g) y metal (b). */
function letra(texto, [claro, oscuro], n) {
  let x = 0; const trozos = [...texto].map((c) => { const [w, L] = CAPITALES[c], t = [L, x]; x += w * 0.985; return t; }), sp = new THREE.ShapePath(); trozos.forEach(([L, dx]) => trazo(sp, L, 0, dx));
  const g = new THREE.ExtrudeGeometry(sp.toShapes(), { depth: 0.25, bevelThickness: 0.05, bevelSize: 0.032, bevelSegments: 4, curveSegments: 9 }); g.computeBoundingBox(); const b = g.boundingBox.clone(), bw = b.max.x - b.min.x, bh = b.max.y - b.min.y, p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / bw, (p.getY(i) - b.min.y) / bh);
  const H = 320, W = Math.round((H * bw) / bh), hoja = () => { const e = document.createElement("canvas"); e.width = W; e.height = H; const q = e.getContext("2d"); q.setTransform(W / bw, 0, 0, -H / bh, (-b.min.x * W) / bw, (b.max.y * H) / bh); q.lineJoin = q.lineCap = "round"; return q; }, C = hoja(), R = hoja();
  const borde = (q, fn) => trozos.forEach(([L, dx]) => { q.save(); q.beginPath(); trazo(q, L, 1, dx); q.clip(); fn(q); q.restore(); }), todo = (q, f) => { q.fillStyle = f; q.fillRect(b.min.x, b.min.y, bw, bh); };
  todo(C, "#ffdc94"); todo(R, "rgb(255,64,255)");
  // vetas: grietas que se ramifican, iguales en los dos mapas
  let sem = n * 17 + 3; const az = () => azar(sem++), grietas = []; const parte = (x0, y0, a, largo, gr, niv) => { const pts = [[x0, y0]]; let px = x0, py = y0; for (let i = 0; i < largo; i++) { a += (az() - 0.5) * 1.1; px += Math.cos(a) * 0.055; py += Math.sin(a) * 0.055; pts.push([px, py]); if (niv < 2 && az() < 0.2) parte(px, py, a + (az() < 0.5 ? 1 : -1) * (0.7 + az() * 0.6), largo * 0.6, gr * 0.7, niv + 1); } grietas.push([pts, gr]); };
  for (let i = 0; i < 2 + Math.round(bw * 1.6); i++) parte(b.min.x + az() * bw, b.min.y + az() * bh, az() * 6.28, 11, 0.013 + az() * 0.009, 0);
  const raya = (q, color, mas) => { q.strokeStyle = color; for (const [pts, gr] of grietas) { q.lineWidth = gr + mas; q.beginPath(); pts.forEach(([a, c], i) => (i ? q.lineTo(a, c) : q.moveTo(a, c))); q.stroke(); } };
  const piedra = C.createLinearGradient(b.min.x, b.max.y, b.min.x + bw * 0.35, b.min.y); piedra.addColorStop(0, claro); piedra.addColorStop(1, oscuro);
  borde(C, (q) => {
    todo(q, piedra); for (let i = 0; i < 90; i++) { const cx = b.min.x + az() * bw, cy = b.min.y + az() * bh, r = 0.04 + az() * 0.16, m = q.createRadialGradient(cx, cy, 0, cx, cy, r); m.addColorStop(0, az() < 0.5 ? "rgba(255,240,220,.13)" : "rgba(10,0,20,.13)"); m.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = m; q.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
    raya(q, "rgba(30,6,10,.55)", 0.014); raya(q, "#ffd680", 0);
  });
  trozos.forEach(([L, dx]) => { C.save(); C.beginPath(); trazo(C, L, 1, dx); C.clip(); C.lineWidth = 0.128; C.strokeStyle = "rgba(24,4,10,.75)"; C.stroke(); C.lineWidth = 0.104; C.strokeStyle = "#ffdc94"; C.stroke(); C.restore(); });
  borde(R, (q) => { todo(q, "rgb(60,74,0)"); raya(q, "rgb(190,84,255)", 0); }); trozos.forEach(([L, dx]) => { R.save(); R.beginPath(); trazo(R, L, 1, dx); R.clip(); R.lineWidth = 0.104; R.strokeStyle = "rgb(255,64,255)"; R.stroke(); R.restore(); });
  const tex = (q, srgb) => { const t = new THREE.CanvasTexture(q.canvas); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; }; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -0.125);
  return { g, mapa: tex(C, true), orm: tex(R), ancho: bw, alto: bh };
}

// ───────── grullas: cuerpo fino y alas de tres paños que baten ─────────
const geoGrulla = () => {
  const P = [], C = [], K = [], I = [], pon = (x, y, z, c, k) => { P.push(x, y, z); C.push(...c); K.push(k); return P.length / 3 - 1; }, B = [1, 0.97, 0.94], S = [0.86, 0.76, 0.84], N = [0.1, 0.06, 0.12], R = [0.86, 0.1, 0.12];
  const tubo = (pts) => { let ant = null; for (const [z, y, r, c] of pts) { const an = [0, 1, 2, 3, 4].map((i) => pon(Math.cos(i * 1.2566) * r, y + Math.sin(i * 1.2566) * r, z, c, 0)); if (ant) for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; I.push(ant[i], ant[j], an[i], ant[j], an[j], an[i]); } ant = an; } };
  tubo([[-0.62, 0, 0.01, N], [-0.45, 0, 0.07, S], [-0.12, 0, 0.13, B], [0.15, 0.02, 0.11, B], [0.34, 0.06, 0.05, B], [0.62, 0.12, 0.03, N], [0.8, 0.15, 0.03, B], [0.86, 0.165, 0.045, R], [1.1, 0.14, 0.004, N]]); tubo([[-0.5, -0.02, 0.018, N], [-1.12, -0.05, 0.01, N]]);
  for (const s of [-1, 1]) { let a = null; for (const [x, z1, z2, c1, c2] of [[0.06, 0.2, -0.3, B, B], [0.45, 0.3, -0.34, B, B], [0.85, 0.26, -0.4, B, N], [1.18, 0.1, -0.44, B, N], [1.45, -0.18, -0.5, N, N]]) { const f = [pon(s * x, 0.05, z1, c1, x), pon(s * x, 0.05, (z1 + z2) / 2, c1 === N ? N : S, x), pon(s * x, 0.05, z2, c2, x)]; if (a) for (let i = 0; i < 2; i++) I.push(a[i], f[i], a[i + 1], f[i], f[i + 1], a[i + 1]); a = f; } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("k", new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); return g;
};
// suma luz sin tocar la transparencia del lienzo
const SUMA = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const mate = (vs, fs, uniforms, o = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, ...o });

export class Cumbres {
  /** cimas: [{ id, letra, color: [claro, oscuro] }] en el orden de la página · quieto: un solo fotograma por cambio */
  constructor(lienzo, { cimas, movil, quieto, base = "./theme/valle/", alListo, alFallar }) {
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 1.2; this.r.setClearColor(0, 0); this.dpr = Math.min(window.devicePixelRatio || 1, movil ? 1.75 : 2);
    this.lienzo = lienzo; this.quieto = quieto; this.movil = movil; this.escena = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);
    this.t = 0; this.lento = 12; this.pintados = 0; this.ratonX = this.ratonY = this.rx = this.ry = 0; this.ecos = []; this.basura = []; this.sucio = 3; this.alListo = alListo;
    this.base = base; this.u = { uT: { value: 0 }, tN: { value: null }, tV: { value: null } };
    this.datos = cimas; this.cimas = []; this.fotos = []; this.sitio = null;
    const carga = new THREE.TextureLoader(); let quedan = 11; const ya = () => { if (!--quedan) (this.conTexturas = true), (this.sucio = 3); }, trae = (n, o) => this.guarda(Object.assign(carga.load(`${base}${n}.webp`, ya, undefined, () => alFallar?.()), { colorSpace: THREE.NoColorSpace, ...o }));
    for (const [k, n] of [["tN", "tex-nube"], ["tV", "tex-vetas"]]) this.u[k].value = trae(n, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, flipY: false });
    for (let i = 0; i < 4; i++) this.fotos.push({ c: trae(`cima-${i}`, { premultiplyAlpha: true, anisotropy: 4 }), m: trae(`mascara-${i}`) });
    this.panorama = trae("entorno", { mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.SRGBColorSpace });
  }
  guarda(x) { this.basura.push(x); return x; }
  /** El montaje va por pasos, uno por fotograma, para no parar la página. Devuelve true al acabar. */
  montar() {
    if (this.montado) return true;
    if (!this.entorno) {
      const pm = new THREE.PMREMGenerator(this.r); // el valle de verdad más tres focos y un suelo oscuro: sin contraste que reflejar, el oro parece plástico
      const plato = new THREE.Scene(), pon = (geo, color, x, y, z, o) => { const q = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, ...o })); q.position.set(x, y, z); q.lookAt(0, 0, 0); plato.add(q); return q; }, foco = (c, k, w, h, x, y, z) => pon(new THREE.PlaneGeometry(w, h), new THREE.Color(c).multiplyScalar(k), x, y, z);
      pon(new THREE.SphereGeometry(20, 32, 16), "#c9b4c4", 0, 0, 0, { map: this.panorama }); this.panorama.mapping = THREE.UVMapping; foco("#fff4dc", 9, 9, 2.6, -5, 8, 7); foco("#ffd9a0", 7, 2, 9, 11, 2, 4); foco("#fff8ee", 5, 1.6, 8, -11, 1, 5); foco("#ffe2b0", 3, 20, 7, 0, 3.6, 13); foco("#fff3d8", 5, 1.2, 12, 5, 4, 12); foco("#1a0a24", 1, 16, 6, 0, -7, 8);
      this.entorno = this.guarda(pm.fromScene(plato, 0.015)); plato.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); pm.dispose(); this.escena.environment = this.entorno.texture;
      const sol = new THREE.DirectionalLight("#ffc890", 3.4), frente = new THREE.DirectionalLight("#fff4ea", 2.2); sol.position.set(0.75, 0.6, -0.45); frente.position.set(-0.55, 0.75, 0.9); this.escena.add(sol, frente);
      this.plano = this.guarda(new THREE.PlaneGeometry(9, 13)); this.plano.translate(0, -2.1, 0); this.sombra = this.guarda(new THREE.PlaneGeometry(3.6, 0.9)); this.oro = this.guarda(new THREE.MeshPhysicalMaterial({ color: "#ffd98c", metalness: 1, roughness: 0.2, envMapIntensity: 1.35 }));
      return false;
    }
    if (this.cimas.length < this.datos.length) {
      for (let q = 0; q < 2 && this.cimas.length < this.datos.length; q++) {
        const i = this.cimas.length, d = this.datos[i], f = this.fotos[(i * 3 + (i >> 2)) % 4], g = new THREE.Group(), u = { ...this.u, tC: { value: f.c }, tM: { value: f.m }, uFase: { value: i * 1.7 }, uEco: { value: 0 }, uLuz: { value: 0 }, uLejos: { value: 0 } };
        const foto = new THREE.Mesh(this.plano, this.guarda(mate(VS_PLANO, FS_CIMA, u, { transparent: true, premultipliedAlpha: true, depthWrite: false }))), som = new THREE.Mesh(this.sombra, this.guarda(mate(VS_PLANO, "uniform float a;varying vec2 v;void main(){float d=length((v-.5)*2.);gl_FragColor=vec4(.05,.02,.10,a*.62*smoothstep(1.,.15,d));}", { a: { value: 0 } }, { transparent: true, depthWrite: false })));
        const l = letra(d.letra, d.color, i); [l.g, l.mapa, l.orm].forEach((x) => this.guarda(x)); const cara = this.guarda(new THREE.MeshPhysicalMaterial({ map: l.mapa, metalnessMap: l.orm, roughnessMap: l.orm, bumpMap: l.orm, bumpScale: 5, metalness: 1, roughness: 1, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 1.15, emissive: "#ffb850", emissiveMap: l.orm, emissiveIntensity: 0 })), canto = this.guarda(this.oro.clone()); canto.emissive.set("#ffa030"); canto.emissiveIntensity = 0;
        const ml = new THREE.Mesh(l.g, [cara, canto]); foto.position.z = -1.1; som.position.set(0, 0.03, -1); g.add(foto, som, ml); [foto, som, ml].forEach((o) => (o.frustumCulled = false)); g.visible = false; this.escena.add(g);
        this.cimas.push({ id: d.id, g, u, foto, som, cara, canto, ml, l, golpe: 9, eco: 9, luz: 0, ap: 0, nace: null });
      }
      return false;
    }
    // onda del eco, pétalos, grullas y chispas
    this.aro = [0, 1].map(() => { const o = new THREE.Mesh(this.guarda(new THREE.PlaneGeometry(2, 2)), this.guarda(mate(VS_PLANO, `uniform sampler2D tN;uniform float R,a,uT;varying vec2 v;void main(){vec2 q=v*2.-1.;float r=length(q),d=(r-.96)*R;float n=texture2D(tN,q*R*.05+uT*.02).g,w=.13+R*.012;float k=exp(-d*d/(w*w))+.45*exp(-pow((d+.9)/(w*1.3),2.))+.22*exp(-pow((d+1.8)/(w*1.7),2.));gl_FragColor=vec4(mix(vec3(1.,.62,.5),vec3(1.,.86,.5),smoothstep(-.9,.1,d))*k*(.45+.9*n)*a*step(r,1.),1.);}`, { tN: this.u.tN, uT: this.u.uT, R: { value: 1 }, a: { value: 0 } }, { transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, ...SUMA }))); o.visible = false; o.renderOrder = 48; o.frustumCulled = false; this.escena.add(o); return o; });
    { const N = this.movil ? 60 : 110, g = this.guarda(new THREE.InstancedBufferGeometry()), s = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) s[i] = azar(i * 3 + 5); g.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, -0.55, 0, 0.22, 0.55, 0, 0.22, -0.28, 0.85, 0, 0.28, 0.85, 0], 3)); g.setIndex([0, 2, 1, 1, 2, 4, 1, 4, 3]); g.setAttribute("s", new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = N;
      this.petalos = new THREE.Mesh(g, this.guarda(mate(`attribute vec4 s;uniform vec3 uCaja;uniform vec2 uSoplo;uniform float uT,uBaja;varying float l;void main(){vec3 q=fract(vec3(s.x-uT*(.012+.012*s.w)+sin(uT*.7+s.w*30.)*.02,s.y-uT*(.022+.016*s.z)+uBaja,s.z));float a=uT*(1.1+2.*s.x)+s.y*40.,b=uT*(.8+1.6*s.z)+s.w*20.;vec3 p=position*uSoplo.x*(.6+.7*s.w);p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy;p.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*p.yz;l=.72+.28*sin(b);gl_Position=projectionMatrix*viewMatrix*vec4((q-.5)*uCaja+vec3(0.,0.,uSoplo.y)+p,1.);}`, "varying float l;void main(){gl_FragColor=vec4(mix(vec3(.82,.24,.44),vec3(1.,.80,.82),l),1.);}", { uT: this.u.uT, uCaja: { value: V3(1, 1, 1) }, uSoplo: { value: new THREE.Vector2(6, 0) }, uBaja: { value: 0 } }, { side: THREE.DoubleSide }))); this.petalos.frustumCulled = false; this.escena.add(this.petalos); }
    this.grullas = new THREE.InstancedMesh(this.guarda(geoGrulla()), this.guarda(mate("attribute vec3 color;attribute float k;uniform float uT;varying vec3 c;varying float s;void main(){float f=float(gl_InstanceID);float a=uT*(5.6+mod(f,3.)*.4)+f*1.7,b=sin(a)*.62+.12,b2=b+sin(a-.9)*.55;vec3 p=position;float q=abs(p.x),d=sign(p.x);if(k>0.){float m=min(q,.8),r=max(q-.8,0.);p.x=d*(cos(b)*m+cos(b2)*r);p.y+=sin(b)*m+sin(b2)*r;}c=color;s=k>0.?.5+.5*sin(q>.8?b2:b)*d:.6;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);}", "varying vec3 c;varying float s;void main(){gl_FragColor=vec4(c*mix(vec3(.86,.64,.76),vec3(1.12,1.,.92),s),1.);}", { uT: this.u.uT }, { side: THREE.DoubleSide })), 7); this.grullas.frustumCulled = false; this.escena.add(this.grullas);
    { const n = 150, g = this.guarda(new THREE.BufferGeometry()); this.ch = { n, i: 0, o: new Float32Array(n * 4).fill(-99), v: new Float32Array(n * 4) }; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("o", new THREE.BufferAttribute(this.ch.o, 4)); g.setAttribute("q", new THREE.BufferAttribute(this.ch.v, 4));
      this.chispas = new THREE.Points(g, this.guarda(mate("attribute vec4 o,q;uniform float uT,uPx;varying float a;void main(){float u=uT-o.w,vi=.6+.8*q.w;vec3 c=o.xyz+q.xyz*(1.-exp(-2.4*max(u,0.)))/1.6+vec3(sin(u*5.+q.w*40.)*4.,-110.*u*u,0.);a=step(0.,u)*(1.-smoothstep(vi*.4,vi,u))*(.6+.4*sin(u*40.+q.w*90.));gl_PointSize=a>0.?uPx*(5.+9.*fract(q.w*13.)):0.;gl_Position=projectionMatrix*viewMatrix*vec4(c,1.);}", "varying float a;void main(){float d=max(0.,1.-length(gl_PointCoord*2.-1.));gl_FragColor=vec4(mix(vec3(1.,.55,.16),vec3(1.,.96,.8),d*d)*d*d*a*2.2,1.);}", { uT: this.u.uT, uPx: { value: 1 } }, { transparent: true, depthWrite: false, depthTest: false, ...SUMA }))); this.chispas.frustumCulled = false; this.chispas.renderOrder = 70; this.escena.add(this.chispas); }
    this.montado = true; if (this.sitio) this.colocar(this.sitio); return true;
  }
  /** sitio: { W, H (parte visible), alto (todo el contenido), u (px por unidad), cimas: [{ x, y, fila, col }] } en píxeles del contenido */
  colocar(s) {
    this.sitio = s; const M = s.alto > s.H + 2 ? MARGEN : 0, Hc = s.H + 2 * M; this.M = M; this.Hc = Hc;
    this.r.setPixelRatio(this.dpr); this.r.setSize(s.W, Hc); this.cam.aspect = s.W / Hc; this.D = Hc / 2 / Math.tan((FOV * Math.PI) / 360); this.cam.position.z = this.D; this.cam.near = this.D * 0.35; this.cam.far = this.D * 1.6; this.cam.updateProjectionMatrix(); this.sucio = 3;
    if (!this.montado) return;
    this.mantos?.forEach((m) => { this.escena.remove(m); m.geometry.dispose(); m.material.dispose(); }); const filas = [...new Set(s.cimas.map((c) => c.fila))];
    this.mantos = filas.map((f) => { const suyas = s.cimas.filter((c) => c.fila === f), pie = Math.max(...suyas.map((c) => c.pie)), alto = s.u * 5, m = new THREE.Mesh(new THREE.PlaneGeometry(s.W * 1.3, alto), mate(VS_PLANO, FS_MANTO, { tN: this.u.tN, tV: this.u.tV, uT: this.u.uT, s: { value: f * 0.37 }, a: { value: f === filas.length - 1 ? 1 : 0 }, uAn: { value: (s.W * 1.3) / s.u / 26 } }, { transparent: true, depthWrite: false })); m.fila = f; m.y = pie + s.u * 0.4; m.renderOrder = f * 4 + 2; m.frustumCulled = false; this.escena.add(m); return m; });
  }
  // un punto del contenido, llevado a la profundidad de su fila sin que se mueva en pantalla
  lugar(o, x, y, z, tam) { const k = (this.D - z) / this.D; o.position.set((x - this.sitio.W / 2) * k, (this.Hc / 2 - (y - this.y0)) * k, z); if (tam) o.scale.setScalar(tam * k); }
  /** Golpe de eco: la letra salta, las vetas se encienden y las vecinas responden según lo lejos que estén. */
  sonar(id, fuerte = 1) {
    const i = this.cimas.findIndex((c) => c.id === id), s = this.sitio?.cimas[i]; if (i < 0 || !s || !this.montado || this.quieto) return;
    const c = this.cimas[i], u = this.sitio.u; c.golpe = 0; c.eco = 0; this.ecos = [{ x: s.x, y: s.y - u * 1.4, t: 0, f: fuerte, fila: s.fila }, ...this.ecos].slice(0, 2);
    this.cimas.forEach((o, j) => { if (j === i) return; const q = this.sitio.cimas[j]; o.eco = -Math.hypot(q.x - s.x, q.y - s.y) / (u * 34); });
    this.lugar(this.tmp ??= new THREE.Object3D(), s.x, s.y - u * 0.6, this.fz(s.fila) + u * 1.5); const h = this.ch, p = this.tmp.position;
    for (let k = 0; k < 34; k++, h.i = (h.i + 1) % h.n) { const a = Math.random() * 6.283, f = 0.5 + Math.random(); h.o.set([p.x + Math.cos(a) * u * 1.4, p.y, p.z, this.t + Math.random() * 0.08], h.i * 4); h.v.set([Math.cos(a) * u * 3 * f, u * 6 * f, 0, Math.random()], h.i * 4); }
    this.chispas.geometry.attributes.o.needsUpdate = this.chispas.geometry.attributes.q.needsUpdate = true;
  }
  /** Qué montañas brillan (las dominadas) y cuáles se apagan con un filtro. */
  estado(luces, apagadas) { this.quiere = { luces, apagadas }; this.sucio = 3; }
  mirar(x, y) { this.ratonX = x; this.ratonY = y; }
  // las filas se escalonan en profundidad alrededor de la que está en el centro de la pantalla
  fz(f) { return (f - this.medio) * FILA * this.sitio.u; }
  cuadro(dt, arriba) {
    if (!this.conTexturas || !this.sitio || !this.montar()) return;
    if (arriba !== this.arriba) (this.arriba = arriba), (this.sucio = Math.max(this.sucio, 1));
    if (this.quieto && this.sucio <= 0) return; this.sucio--;
    dt = Math.min(dt, 0.06); const s = this.sitio, u = s.u, t = (this.t += this.quieto ? 0 : dt), k = (v) => (this.quieto ? 1 : 1 - Math.exp(-dt * v)); this.u.uT.value = this.quieto ? 7 : t;
    this.y0 = arriba - this.M; this.medio = ((arriba + s.H / 2) / s.alto) * s.filas - 0.5; this.lienzo.style.transform = `translate3d(0,${this.y0}px,0)`;
    this.rx += (this.ratonX - this.rx) * k(4); this.ry += (this.ratonY - this.ry) * k(4); const nacido = this.quieto ? 9 : t;
    this.cimas.forEach((c, i) => {
      const q = s.cimas[i], enPantalla = q.y - u * 6 < arriba + s.H + this.M && q.pie + u * 3 > arriba - this.M, ap = this.quiere?.apagadas.has(c.id) ? 1 : 0; c.g.visible = enPantalla; c.golpe += dt; c.eco += dt;
      if (enPantalla && c.nace === null) c.nace = this.sinEntrada ? nacido - 9 : nacido + (this.presentado ? 0 : (q.x / s.W) * 0.45 + (q.fila - (this.fila0 ??= q.fila)) * 0.16);
      if (!enPantalla) return;
      const a = this.quieto ? 9 : nacido - c.nace, sube = 1 - (1 - lim(a / 0.75)) ** 3, cae = lim((a - 0.35) / 0.42), pos = lim((a - 0.77) / 0.5), z = this.fz(q.fila), gol = Math.exp(-c.golpe * 4.2), e = c.eco > 0 && c.eco < 0.95 ? c.eco / 0.95 : 0;
      this.lugar(c.g, q.x, q.y + (1 - sube) * u * 7, z, u); c.foto.renderOrder = q.fila * 4; c.som.renderOrder = q.fila * 4 + 1;
      c.u.uEco.value = e; c.luz += ((this.quiere?.luces.get(c.id) || 0) - c.luz) * k(3); c.u.uLuz.value = c.luz; c.ap += (ap - c.ap) * k(6); c.u.uLejos.value = c.ap * 0.62 + (1 - q.fila / Math.max(1, s.filas - 1)) * (s.filas < 5 ? 0.07 : 0);
      const esc = Math.min(2.75 / c.l.alto, 3.75 / c.l.ancho), salto = Math.abs(Math.sin(c.golpe * 9)) * gol, ch = e > 0 ? Math.sin(Math.min(1, e * 2) * Math.PI) * 0.12 : 0, apl = pos > 0 && pos < 1 ? Math.sin(pos * Math.PI * 2) * (1 - pos) * 0.12 : 0; // al posarse se aplasta un poco
      c.ml.position.set(0, -0.12 + (1 - cae * cae) * 6 + salto * 0.7 + ch, 0.1); c.ml.rotation.set(0.1 + this.ry * 0.1, (this.quieto ? -0.26 : Math.sin(t * 0.55 + i * 0.9) * 0.2 - 0.2) + this.rx * 0.22 + (1 - cae) * 1.4 + Math.sin(c.golpe * 11) * gol * 0.35, 0); /* se balancea, nunca da la vuelta */
      c.ml.scale.set(esc * (1 + apl), esc * (1 - apl), esc); c.ml.visible = a > 0.3; const br = gol * (c.golpe < 3 ? 1 : 0) + ch * 2; c.cara.emissiveIntensity = br * 0.7; c.canto.emissiveIntensity = br * 0.35; c.som.material.uniforms.a.value = lim(a / 0.6) * lim(cae * cae) * (1 - salto * 0.5) * (1 - c.ap * 0.8); const gris = 1 - c.ap * 0.55; c.cara.color.setScalar(gris); c.canto.color.set("#ffd98c").multiplyScalar(gris); c.cara.envMapIntensity = 1.15 * gris;
      if (cae >= 1 && !c.posada) { c.posada = true; c.eco = Math.min(c.eco, 0); if (!this.quieto) c.eco = 0; }
    });
    if (nacido > 1.4) this.presentado = true;
    this.mantos.forEach((m) => { m.visible = m.y - u * 4 < arriba + s.H + this.M && m.y + u * 4 > arriba - this.M; const z = this.fz(m.fila) + u * 3.3; this.lugar(m, s.W / 2 + Math.sin(t * 0.2 + m.fila) * u * 0.5, m.y, z); const e = (this.D - z) / this.D; m.scale.set(e, e, 1); });
    this.aro.forEach((o, i) => { const e = this.ecos[i]; o.visible = !!e && (e.t += dt) < 1.5; if (!o.visible) return; const R = 1 + e.t * 17; this.lugar(o, e.x, e.y, this.fz(e.fila) + u * 1.5, u * R); o.material.uniforms.R.value = R; o.material.uniforms.a.value = (1 - e.t / 1.5) ** 1.6 * 0.75 * e.f; });
    { const p = this.petalos.material.uniforms, z = u * FILA * Math.min(1.5, s.filas * 0.5) + u * 2; p.uCaja.value.set(s.W * 1.1, this.Hc * 1.1, u * 6); p.uSoplo.value.set(lim(u * 0.17, 4, 8), Math.min(z, this.D * 0.4)); p.uBaja.value = arriba / (this.Hc * 1.1); this.petalos.visible = !this.quieto; }
    // la bandada cruza cada 26 segundos, por detrás de las montañas de arriba
    { const v = (t % 26) / 13, q = (this.tmp2 ??= new THREE.Object3D()); this.grullas.visible = v < 1 && !this.quieto && arriba < s.H; if (this.grullas.visible) { for (let i = 0; i < 7; i++) { const f = Math.ceil(i / 2) * (i % 2 ? 1 : -1); this.lugar(q, s.W * (1.12 - v * 1.35) + Math.abs(f) * u * 1.3, s.cimas[0].y - u * 3.1 + f * u * 0.42 - Math.sin(v * 3) * u * 0.8 + arriba * 0.6, this.fz(0) - u * 6, u * 0.62); q.rotation.set(0.35, -1.35, 0); q.updateMatrix(); this.grullas.setMatrixAt(i, q.matrix); } this.grullas.instanceMatrix.needsUpdate = true; } }
    this.chispas.material.uniforms.uPx.value = this.dpr;
    this.r.render(this.escena, this.cam); if (!this.pintados++) this.alListo?.();
  }
  /** Equipo justo: primero menos resolución, después la mitad de fotogramas, al final solo se mueve al tocar. */
  medir(ms) { this.lento = this.lento * 0.93 + ms * 0.07; if (this.pintados < 60 || this.pintados - (this.ajuste || 0) < 45 || this.lento < 34 || window.__cumbresSinTope) return; this.ajuste = this.pintados; if (this.dpr > 1) { this.dpr = Math.max(1, this.dpr * 0.72); this.colocar(this.sitio); this.alAjustar?.(); } else if (this.lento > 60) { this.quieto = true; this.sucio = 2; } }
  destruir() { this.mantos?.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); this.grullas?.dispose(); this.basura.forEach((x) => x.dispose()); this.r.dispose(); this.r.forceContextLoss(); }
}
