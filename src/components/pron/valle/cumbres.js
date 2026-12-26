// El mapa de los sonidos en 3D: el valle al atardecer, una montaña por sonido con su letra tallada encima.
// Cada montaña copia el sitio de su hueco en la página (`[data-cima]`); las sílabas son botones normales, por delante.
// El lienzo es transparente: detrás está la foto del cielo (public/theme/valle/ocaso.webp), que también sirve si no hay WebGL.
// Formas y luces parten del tráiler (promo-douyin/v2/film/efectos-valle.js), aligeradas para el móvil.
import * as THREE from "three";
import CAPITALES from "./capitales.json"; // Noto Sans Black (OFL)

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, k) => a + (b - a) * k, suave = (x) => x * x * (3 - 2 * x);
const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rebote = (x) => { x = lim(x); const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const V3 = (...a) => new THREE.Vector3(...a);
const FOV = 24, FILA = 7, ALTO_ROCA = 10.5, MARGEN = 140;

// ───────── ruido (solo para la forma de la roca; las texturas ya vienen hechas) ─────────
const ruido = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), f = suave(x - X), g = suave(y - Y), h = (i, j) => azar(X + i + (Y + j) * 57 + s * 131); return mez(mez(h(0, 0), h(1, 0), f), mez(h(0, 1), h(1, 1), f), g); };

// ───────── junta geometrías con color propio · lu: 0 mate, 1 se mece, 2 alumbra, 3 pulida ─────────
const obra = () => {
  const P = [], Q = [], C = [], L = [], I = []; let n = 0;
  return {
    mete(g0, m, color, lu = 0, tinte) {
      const g = m ? g0.clone().applyMatrix4(m) : g0, p = g.attributes.position, q = g.attributes.normal, c = new THREE.Color(color), d = new THREE.Color();
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); Q.push(q.getX(i), q.getY(i), q.getZ(i)); d.copy(c); if (tinte) tinte(d, i); C.push(d.r, d.g, d.b); L.push(lu); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + n); else for (let i = 0; i < p.count; i++) I.push(i + n);
      n += p.count; if (g !== g0 || !m) g.dispose(); return this;
    },
    fin() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("lu", new THREE.Float32BufferAttribute(L, 1)); g.setIndex(I); return g; },
  };
};
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? V3(...s) : V3(s, s, s));
const palo = (a, b, ra, rb, lados = 5) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(rb, ra, d.length(), lados, 1, true); return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(1, 1, 1))); };

// ───────── luz común: sol bajo detrás a la derecha, cielo rosa delante, pie hundido en la niebla ─────────
const SOL = `const vec3 S=vec3(.42,.26,-.87);vec3 bana(vec3 c,vec3 N,vec3 V){float a=max(dot(N,vec3(-.42,.62,.66)),0.),b=max(dot(N,vec3(.86,.30,.28)),0.),f=pow(1.-max(dot(N,V),0.),2.2);return c*(vec3(.40,.28,.46)+vec3(1.05,.76,.70)*a+vec3(1.05,.52,.26)*b*.8)+vec3(1.,.60,.28)*f*smoothstep(-.35,.75,dot(N,S))*.85;}`;
const BRUMA = `uniform float uLejos;vec3 bruma(vec3 c,float l){vec3 k=mix(vec3(.66,.30,.52),vec3(1.,.62,.58),clamp((l+9.)*.12,0.,1.));c=mix(k,c,smoothstep(-9.6,-3.4,l));return mix(c,vec3(.92,.42,.52),uLejos);}`;
const CABEZA = `uniform float uT,uEco;varying vec3 n,w;varying float l;float onda(float y){float d=y+uEco*13.-1.6;return uEco>0.?exp(-d*d*.55)*(1.-uEco*.7):0.;}`;

const radio = (a, y, s) => { const c = Math.cos(a) * 1.3, d = Math.sin(a) * 1.3, g = 1 - Math.abs(ruido(c * 2 + 20 + s * 3, d * 2 + 20 + y * 2.2, s) * 2 - 1), f = ruido(c * 5 + 40, d * 5 + 40 + y * 9, s + 5) - 0.5, e = y * 7 + ruido(c + 9, d + 9, s) * 1.6, t = (e - Math.floor(e)) ** 3; return 2.02 * (1 + 0.42 * (1 - y) ** 1.6 + (g * g - 0.45) * 0.3 * lim((1 - y) * 14 + 0.35) + f * 0.16 + (t - 0.3) * 0.07); };
const roca = (s) => {
  const A = 52, B = 30, g = new THREE.CylinderGeometry(1, 1, 1, A, B, true), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const a = uv.getX(i) * 6.28318 + Math.PI, y = p.getY(i) + 0.5, yy = 1 - (1 - y) ** 1.3, r = radio(a, yy, s) * (y > 0.999 ? 0.93 : 1); p.setXYZ(i, Math.sin(a) * r, (yy - 1) * ALTO_ROCA, Math.cos(a) * r); uv.setXY(i, uv.getX(i) * 3, (yy * ALTO_ROCA) / 5.2 + s * 0.37); }
  g.computeVertexNormals(); const n = g.attributes.normal;
  for (let j = 0; j <= B; j++) { const a = j * (A + 1), b = a + A, v = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
};
const VS_ROCA = `${CABEZA}varying vec2 v;void main(){v=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;l=position.y;gl_Position=projectionMatrix*viewMatrix*p;}`;
const FS_ROCA = `uniform sampler2D tR,tV;uniform float uLuz;varying vec2 v;${CABEZA}${BRUMA}${SOL}void main(){vec3 q=texture2D(tR,v).rgb,k=texture2D(tR,v*vec2(3.,2.6)+.31).rgb;float ve0=texture2D(tV,v).r;vec3 n0=normalize(n),tg=normalize(vec3(n0.z,0.,-n0.x));vec3 N=normalize(n0-tg*((q.r-.5)*1.9+(k.r-.5)*1.3)-vec3(0.,1.,0.)*((q.g-.5)*1.5+(k.g-.5)*.9));vec3 V=normalize(cameraPosition-w);
float es=.5+.5*sin(l*5.+q.b*9.);vec3 c=mix(vec3(.13,.10,.17),vec3(.60,.45,.40),q.b*.75+k.b*.35-.12+es*.12);float mu=smoothstep(.0,.35,N.y*.9+.36*smoothstep(-3.6,-.1,l)+(k.b-.5)*.9-.18+.30*smoothstep(-1.1,0.,l));c=mix(c,mix(vec3(.07,.22,.15),vec3(.36,.52,.18),k.b*1.1),mu*.88);c*=.45+.75*smoothstep(.15,.6,q.b);
float ve=ve0*(1.-mu*.45),pu=onda(l)*1.5+uLuz*(.35+.2*sin(l*2.2+uT*2.));c=mix(c,vec3(.14,.62,.44),ve*.75);c=bana(c,N,V);c+=vec3(1.,.66,.22)*ve*(.12+pu*1.8)+vec3(1.,.42,.18)*(pu*.07+ve*ve*pu*.7);gl_FragColor=vec4(bruma(c,l),1.);}`;
const VS_OBRA = `${CABEZA}attribute vec3 color;attribute float lu;varying vec3 k;varying float u;void main(){k=color;u=lu;n=normalize(mat3(modelMatrix)*normal);l=position.y;vec3 q=position;float m=step(.5,lu)*step(lu,1.5);q+=m*vec3(.04,.06,0.)*(sin(uT*1.7+q.x*2.)*.6+onda(l)*2.*sin(uT*31.+q.x*3.));vec4 p=modelMatrix*vec4(q,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const FS_OBRA = `uniform float uLuz;varying vec3 k;varying float u;${CABEZA}${BRUMA}${SOL}void main(){vec3 V=normalize(cameraPosition-w),N=normalize(n);if(dot(N,V)<0.)N=-N;float e=onda(l);vec3 c=bana(k,N,V)+k*(e*.6);if(u>2.5){float h=reflect(-V,N).y;c=k*(.55+.75*max(dot(N,vec3(-.42,.62,.66)),0.))+vec3(1.,.72,.5)*(smoothstep(.2,.9,h)*.30+exp(-pow((h-.55)*7.,2.))*.35)+k*(e+uLuz*.5);}else if(u>1.5)c=mix(k,vec3(1.,.80,.42),.35)*(1.15+.12*sin(uT*2.3+w.x));gl_FragColor=vec4(bruma(c,l),1.);}`;
const VS_FLOR = `${CABEZA}attribute vec2 k;attribute vec3 o,color;varying vec2 q;varying vec3 c;void main(){q=k;c=color;l=o.y;float f=o.x*3.+o.y*5.,e=onda(-1.);vec3 p0=o+(position-o)*(1.+.4*e)+vec3(.05,.03,.03)*sin(uT*2.1+f)*.7+vec3(.10,.16,.06)*e*sin(uT*27.+f);vec4 p=modelMatrix*vec4(p0,1.);w=p.xyz;n=vec3(0.);gl_Position=projectionMatrix*viewMatrix*p;}`;
const FS_FLOR = `varying vec2 q;varying vec3 c;${CABEZA}${BRUMA}void main(){vec3 a=mix(vec3(.72,.06,.26),c,smoothstep(.05,.6,q.x));a=mix(a,min(c*1.18+.05,1.),smoothstep(.55,1.,q.x));a*=.86+.14*sin(q.y*6.28);a+=vec3(1.,.55,.3)*(.05+.35*onda(-1.)*q.x);gl_FragColor=vec4(bruma(a,l),1.);}`;
const VS_AGUA = `${CABEZA}varying vec2 v;void main(){v=uv;l=position.y;n=normal;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const FS_AGUA = `uniform sampler2D tN;varying vec2 v;${CABEZA}${BRUMA}void main(){float y=1.-v.y,c=sqrt(y+.02)*2.2;float a=texture2D(tN,vec2(v.x*.55,c*.55-uT*.32)).b,b=texture2D(tN,vec2(v.x*1.1+.4,c*.9-uT*.5)).g;float h=smoothstep(.28,.72,a*.62+b*.5);float bo=smoothstep(0.,.20+.12*b,v.x)*smoothstep(1.,.80-.12*b,v.x);vec3 k=mix(vec3(.78,.58,.84),vec3(1.,.96,.94),h)+vec3(1.,.62,.25)*onda(l)*(.35+h);gl_FragColor=vec4(bruma(k,l),bo*(.5+.5*h)*smoothstep(0.,.015,y)*(1.-smoothstep(.62,1.,y)));}`;
const VS_PLANO = `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS_MANTO = `uniform sampler2D tN,tV;uniform float uT,s,a,uAn;varying vec2 v;void main(){float y=v.y*2.-1.;vec2 p=vec2(v.x*uAn+s,y*.30),q=p*.95+vec2(uT*.007+s,-uT*.003);float m=texture2D(tN,p+vec2(uT*.005,uT*.002)).r,b=texture2D(tV,q).g,b2=texture2D(tV,q+vec2(.014,.034)).g,h=texture2D(tV,q*2.3+.3).g*.6+texture2D(tV,q*5.1).g*.4;float f=.10+(m-.5)*1.3+b*.42+h*.24,al=smoothstep(.0,.42,f-y);float l=clamp(.50+(b-b2)*1.7+(h-.36)*1.25+(m-.5)*.6+.1,0.,1.);vec3 c=mix(vec3(.52,.24,.54),vec3(.97,.52,.62),smoothstep(0.,.60,l));c=mix(c,mix(vec3(1.,.76,.76),vec3(1.,.87,.66),v.x),smoothstep(.50,1.,l));al*=smoothstep(-1.,-.45,y+a)*.94;gl_FragColor=vec4(c,al);}`;

// ───────── árboles ─────────
const cerezo = (o, x, z, lado, esc, sem) => {
  const copas = [];
  const rama = (a, dir, largo, gr, niv, k) => {
    let p = a.clone(); const d = dir.clone();
    for (let i = 0; i < 3; i++) { const q = p.clone().addScaledVector(d, largo / 3); o.mete(palo(p, q, gr * (1 - 0.16 * i), gr * (0.84 - 0.16 * i), niv ? 4 : 6), null, "#5b3238"); p = q; d.add(V3((azar(k * 7 + i) - 0.5) * 0.9, 0.12, (azar(k * 11 + i) - 0.5) * 0.7)).normalize(); }
    if (niv >= 2) return void copas.push(p);
    for (let j = 0; j < 3; j++) rama(p, d.clone().add(V3(lado * (0.25 + 0.5 * azar(k + j * 3)) + (j - 1) * 0.75, 0.15 + 0.35 * azar(k * 3 + j), (azar(k * 5 + j) - 0.5) * 1.3)).normalize(), largo * (0.6 + 0.15 * azar(k + j)), gr * 0.55, niv + 1, k * 3 + j + 1);
  };
  rama(V3(x, 0, z), V3(lado * 0.42, 1, 0.05).normalize(), 1.25 * esc, 0.17 * esc, 0, sem);
  return copas.map((p, i) => ({ p, r: esc * (0.4 + 0.16 * azar(i + sem)) }));
};
const pino = (o, x, z, lado, esc, sem) => {
  const c = []; let p = V3(x, -0.12, z);
  for (let i = 0; i < 4; i++) { const q = p.clone().add(V3(lado * (0.3 - i * 0.12) + (azar(sem + i) - 0.5) * 0.2, 0.52, 0.06).multiplyScalar(esc)); o.mete(palo(p, q, 0.1 * esc * (1 - i * 0.2), 0.1 * esc * (0.8 - i * 0.2)), null, "#4a2c2c"); if (i && i < 3) { const s = i % 2 ? lado : -lado, e = q.clone().add(V3(s * (0.62 - i * 0.1), 0.08, 0.12).multiplyScalar(esc)); o.mete(palo(q, e, 0.045 * esc, 0.02 * esc, 4), null, "#4a2c2c"); c.push({ p: e, r: esc * (0.62 - i * 0.08) }); } p = q; }
  c.push({ p, r: esc * 0.42 }); return c;
};
const PETALO = [[0, 0.02, 0, 0], [-0.4, 0.58, 0.16, 0.6], [0.4, 0.58, 0.16, 0.6], [-0.2, 1, 0.34, 1], [0.2, 1, 0.34, 1]];
const flores = (copas) => {
  const P = [], O = [], K = [], C = [], I = [], q = new THREE.Object3D(), v = V3(), cc = new THREE.Color(), nf = 20; let n = 0;
  copas.forEach(({ p, r }, j) => { for (let k = 0; k < nf; k++) {
    const h = 1 - (2 * (k + 0.5)) / nf, a = k * 2.39996 + j, s = Math.sqrt(1 - h * h), d = V3(Math.cos(a) * s, h, Math.sin(a) * s); if (d.z < -0.45) continue; // por detrás no se ven
    const f = 0.98 + 0.22 * azar(k + j * 31); q.position.set(p.x + d.x * r * 1.05 * f, p.y + d.y * r * 0.74 * f, p.z + d.z * r * f); q.lookAt(q.position.x + d.x, q.position.y + d.y + 0.2, q.position.z + d.z + 0.5); q.rotateZ(k); q.scale.setScalar(0.17 + 0.07 * azar(k * 5 + j)); q.updateMatrix();
    cc.set(["#ffc2d2", "#ff9dba", "#ffdbe2", "#f77fa6"][(k + j) % 4]).multiplyScalar(0.84 + 0.22 * lim(h + 0.6));
    for (let i = 0; i < 5; i++) { const t = i * 1.25664, c = Math.cos(t), e = Math.sin(t); for (const [x, y, z, w] of PETALO) { v.set(x * c - y * e, x * e + y * c, z).applyMatrix4(q.matrix); P.push(v.x, v.y, v.z); O.push(q.position.x, q.position.y, q.position.z); K.push(w, i / 5); C.push(cc.r, cc.g, cc.b); } I.push(n, n + 2, n + 1, n + 1, n + 2, n + 4, n + 1, n + 4, n + 3); n += 5; }
  } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("o", new THREE.Float32BufferAttribute(O, 3)); g.setAttribute("k", new THREE.Float32BufferAttribute(K, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
};
const mata = (() => { let g; return () => { if (g) return g; const P = [], N = [], I = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, e = (0.25 + 0.5 * ((i * 0.37) % 1)) * 1.9, d = V3(Math.cos(a) * Math.cos(e), Math.sin(e) * 0.9 + 0.12, Math.sin(a) * Math.cos(e)), s = V3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.13); for (const p of [s, s.clone().negate(), d]) { P.push(p.x, p.y, p.z); N.push(d.x * 0.6, 0.7, d.z * 0.6); } I.push(i * 3, i * 3 + 1, i * 3 + 2); } g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }; })();
const farol = (o, x, z, s) => { const c = (r1, r, h, yy, col, lu = 0) => o.mete(new THREE.CylinderGeometry(r1 * s, r * s, h * s, 6), M4(x, yy * s - 0.04, z, 0, 0.5), col, lu); c(0.3, 0.36, 0.12, 0.06, "#8d7a80"); c(0.11, 0.14, 0.5, 0.36, "#9a868a"); c(0.3, 0.18, 0.12, 0.66, "#8d7a80"); c(0.2, 0.2, 0.3, 0.86, "#ff9a3a", 2); c(0.05, 0.46, 0.24, 1.12, "#6e5a68"); c(0, 0.08, 0.16, 1.32, "#ffcf70"); };

/** Una montaña completa (sin letra): cuatro moldes que se reparten entre los sonidos. */
function molde(i) {
  const lado = i % 2 ? -1 : 1, o = obra(), bulto = new THREE.IcosahedronGeometry(1, 1), piedra = new THREE.DodecahedronGeometry(1, 0);
  o.mete(new THREE.CylinderGeometry(1.95, 2.02, 0.12, 26, 2), M4(0, -0.05, 0), "#4a6a2c", 0, (d, k) => d.multiplyScalar(0.7 + 0.5 * azar(k + i)));
  const co = cerezo(o, lado * 1.6, -0.9, lado, [0.92, 1.08, 0.98, 1.04][i], i * 5 + 2), pi = pino(o, -lado * 1.66, -0.85, -lado, 0.78, i * 9 + 4);
  for (const { p, r } of co) o.mete(bulto, M4(p.x, p.y, p.z, 0, r * 9, 0, [r * 0.95, r * 0.64, r * 0.9]), "#d4668c");
  for (const { p, r } of pi) o.mete(bulto, M4(p.x, p.y + r * 0.1, p.z, 0, r * 9, 0, [r, r * 0.34, r * 0.8]), "#1d4a34");
  for (let k = 0; k < 11; k++) { const a = k * 0.571 + azar(k + i * 7) * 0.4, s = 0.13 + 0.2 * azar(k * 3 + i); o.mete(piedra, M4(Math.sin(a) * 1.95, -0.05, Math.cos(a) * 1.95, a, k, 0, [s * 1.35, s * 0.8, s]), k % 3 ? "#4a3c44" : "#45552c"); }
  farol(o, lado * 1.86, 0.95, 0.72);
  for (let k = 0; k < 34; k++) { const a = azar(k * 3 + i * 17) * 6.283, r = 1.72 + 0.32 * azar(k + i); o.mete(mata(), M4(Math.sin(a) * r, -0.02 - (r > 1.93 ? 0.1 : 0), Math.cos(a) * r, 0, k, 0, 0.14 + 0.18 * azar(k * 7)), ["#6a8a34", "#3f6a34", "#8a9a3a"][k % 3], 1); }
  pi.forEach(({ p, r }, j) => { for (let k = 0; k < 13; k++) { const a = k * 2.4, s = Math.sqrt((k + 0.5) / 13) * r; o.mete(mata(), M4(p.x + Math.cos(a) * s, p.y + r * 0.22, p.z + Math.sin(a) * s * 0.8, 0, k + j, 0, 0.4 * r), k % 2 ? "#2f7a4c" : "#25603f", 1); } });
  o.mete(new THREE.CylinderGeometry(1.6, 1.72, 0.26, 40), M4(0, 0.1, 0), "#1fa67c", 3);
  o.mete(new THREE.TorusGeometry(1.63, 0.06, 7, 44), M4(0, 0.23, 0, Math.PI / 2), "#ffb23a", 3);
  const X = 5, Y = 26, an = lado * -0.72, ag = new THREE.PlaneGeometry(1, 1, X, Y), p = ag.attributes.position;
  for (let k = 0; k <= X; k++) { let m = 0; for (let j = 0; j <= Y; j++) { const q = j / Y, a = an + (k / X - 0.5) * 0.44 * (1 + q * 0.5), y = -0.12 - q * 9; m = Math.max(m + 0.012, radio(a, lim(1 + y / ALTO_ROCA), i + 1) + 0.1 + 0.3 * Math.sqrt(q)); p.setXYZ(j * (X + 1) + k, Math.sin(a) * m, y, Math.cos(a) * m); } }
  bulto.dispose(); piedra.dispose();
  return { roca: roca(i + 1), obra: o.fin(), flor: flores(co), agua: ag, lado };
}

// ───────── letra de laca con filete de oro ─────────
const VS_LETRA = `varying vec3 vN,vP,vL,vNL;varying vec2 v;void main(){v=uv;vL=position;vNL=normal;vN=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);vP=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}`;
const FS_LETRA = `uniform sampler2D tL;uniform float uT,uGolpe,uFase,uLejos;varying vec3 vN,vP,vL,vNL;varying vec2 v;
vec3 cielo(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.20,.05,.10),vec3(.75,.26,.16),smoothstep(.1,.46,y));c=mix(c,vec3(1.45,1.02,.52),smoothstep(.46,.58,y));c=mix(c,vec3(.80,.48,.42),smoothstep(.60,.85,y));return c+vec3(1.8,1.2,.6)*pow(max(0.,dot(r,normalize(vec3(.6,.5,.6)))),16.);}
void main(){vec3 n=normalize(vN),r=reflect(-vP,n);float cara=smoothstep(.86,.98,vNL.z);vec3 t=texture2D(tL,v).rgb;
t=mix(vec3(dot(t,vec3(.3,.6,.1))),t,1.18);vec3 laca=t*(.66+.38*max(dot(n,normalize(vec3(-.4,.7,.6))),0.)+.26*vL.y);float h=r.y*1.3+(vL.y-.5)*.75+r.x*.5+vL.x*.2;laca+=vec3(1.,.62,.46)*exp(-h*h*60.)*.34+vec3(.5,.24,.5)*smoothstep(.12,.9,h)*.24;
vec3 oro=cielo(r)*vec3(1.,.66,.24)*1.02+vec3(.16,.07,.01);vec3 c=mix(oro,laca,cara);
float p=mod(uT*.42+uFase,7.)*1.1-.8,b=vL.y+vL.x*.55-p;c+=vec3(1.,.82,.5)*exp(-b*b*46.)*(.42-.12*cara);c+=vec3(1.,.70,.30)*uGolpe*(.20+.5*(1.-cara)+.35*exp(-vL.y*3.));
gl_FragColor=vec4(mix(c,vec3(.95,.46,.52),uLejos),1.);}`;
const trazo = (sp, L, lienzo, dx) => { let n = 0; for (const [o, ...q] of L) { const a = q.map((v, i) => (i % 2 ? v : v + dx)); if (o === "M") { if (lienzo && n++) sp.closePath(); sp.moveTo(...a); } else if (o === "L") sp.lineTo(...a); else if (o === "Q") sp.quadraticCurveTo(...a); else sp.bezierCurveTo(...a); } if (lienzo) sp.closePath(); };
function letra(texto, [claro, oscuro]) {
  let x = 0; const trozos = [...texto].map((c) => { const [w, L] = CAPITALES[c], t = [L, x]; x += w * 0.985; return t; }), sp = new THREE.ShapePath(); trozos.forEach(([L, dx]) => trazo(sp, L, 0, dx));
  const g = new THREE.ExtrudeGeometry(sp.toShapes(), { depth: 0.24, bevelThickness: 0.045, bevelSize: 0.028, bevelSegments: 3, curveSegments: 7 }); g.computeBoundingBox(); const b = g.boundingBox.clone(), bw = b.max.x - b.min.x, bh = b.max.y - b.min.y, p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / bw, (p.getY(i) - b.min.y) / bh);
  const H = 256, W = Math.round((H * bw) / bh), e = document.createElement("canvas"); e.width = W; e.height = H; const q = e.getContext("2d"); q.setTransform(W / bw, 0, 0, -H / bh, (-b.min.x * W) / bw, (b.max.y * H) / bh);
  const borde = (fn) => trozos.forEach(([L, dx]) => { q.beginPath(); trazo(q, L, 1, dx); fn(); }), fondo = q.createLinearGradient(b.min.x, b.max.y, b.min.x + bw * 0.5, b.min.y); fondo.addColorStop(0, claro); fondo.addColorStop(0.62, oscuro); fondo.addColorStop(1, claro);
  q.fillStyle = oscuro; q.fillRect(b.min.x, b.min.y, bw, bh); q.lineJoin = "round";
  borde(() => {
    q.save(); q.clip(); q.fillStyle = fondo; q.fillRect(b.min.x, b.min.y, bw, bh); const ruta = q; ruta.lineWidth = 0.09; ruta.strokeStyle = "rgba(30,0,10,.5)"; ruta.stroke(); ruta.lineWidth = 0.066; ruta.strokeStyle = "#ffd27a"; ruta.stroke(); ruta.lineWidth = 0.04; ruta.strokeStyle = fondo; ruta.stroke();
    ruta.lineWidth = 0.006; ruta.strokeStyle = "rgba(255,230,170,.2)"; for (let j = -4; j < 15; j++) for (let i = 0; i < 24; i++) { const cx = b.min.x + (i + (j % 2 ? 0.5 : 0)) * 0.085, cy = b.min.y + j * 0.075; if (cx > b.max.x + 0.1) break; for (const r of [0.018, 0.031, 0.043]) { q.beginPath(); q.arc(cx, cy, r, 0, Math.PI); q.stroke(); } }
    q.restore();
  });
  const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -0.12);
  return { g, t, ancho: bw, alto: bh };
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
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.setClearColor(0, 0); this.dpr = Math.min(window.devicePixelRatio || 1, movil ? 1.75 : 2);
    this.lienzo = lienzo; this.quieto = quieto; this.movil = movil; this.escena = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(FOV, 1, 10, 20000);
    this.t = 0; this.lento = 12; this.pintados = 0; this.ratonX = this.ratonY = this.rx = this.ry = 0; this.ecos = []; this.basura = []; this.sucio = 3; this.alListo = alListo;
    this.u = { uT: { value: 0 }, tR: { value: null }, tN: { value: null }, tV: { value: null } };
    this.datos = cimas; this.cimas = []; this.moldes = []; this.sitio = null;
    const carga = new THREE.TextureLoader(); let quedan = 3;
    for (const [k, n] of [["tR", "tex-roca"], ["tN", "tex-nube"], ["tV", "tex-vetas"]]) this.basura.push((this.u[k].value = carga.load(`${base}${n}.webp`, () => { if (!--quedan) (this.conTexturas = true), (this.sucio = 3); }, undefined, () => alFallar?.())));
    for (const k of ["tR", "tN", "tV"]) { const t = this.u[k].value; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 4; }
  }
  guarda(x) { this.basura.push(x); return x; }
  /** El montaje va por pasos, uno por fotograma, para no parar la página. Devuelve true al acabar. */
  montar() {
    if (this.montado) return true;
    const n = this.moldes.length;
    if (n < 4) { const m = molde(n); this.moldes.push(m); [m.roca, m.obra, m.flor, m.agua].forEach((g) => this.guarda(g)); return false; }
    if (this.cimas.length < this.datos.length) {
      for (let q = 0; q < 2 && this.cimas.length < this.datos.length; q++) {
        const i = this.cimas.length, d = this.datos[i], m = this.moldes[(i * 3 + (i >> 2)) % 4], g = new THREE.Group(), u = { ...this.u, uEco: { value: 0 }, uLuz: { value: 0 }, uLejos: { value: 0 } };
        const roca = new THREE.Mesh(m.roca, this.guarda(mate(VS_ROCA, FS_ROCA, u))), obraM = new THREE.Mesh(m.obra, this.guarda(mate(VS_OBRA, FS_OBRA, u, { side: THREE.DoubleSide }))), flor = new THREE.Mesh(m.flor, this.guarda(mate(VS_FLOR, FS_FLOR, u, { side: THREE.DoubleSide }))), agua = new THREE.Mesh(m.agua, this.guarda(mate(VS_AGUA, FS_AGUA, u, { side: THREE.DoubleSide, transparent: true, depthWrite: false })));
        const l = letra(d.letra, d.color); this.guarda(l.g); this.guarda(l.t); const uL = { uT: this.u.uT, tL: { value: l.t }, uGolpe: { value: 0 }, uFase: { value: i * 1.7 }, uLejos: u.uLejos }, ml = new THREE.Mesh(l.g, this.guarda(mate(VS_LETRA, FS_LETRA, uL)));
        g.add(roca, obraM, flor, agua, ml); [roca, obraM, flor, agua, ml].forEach((o) => (o.frustumCulled = false)); g.visible = false; this.escena.add(g);
        this.cimas.push({ id: d.id, g, u, uL, ml, l, golpe: 9, eco: 9, luz: 0, ten: 0, ap: 0, nace: null });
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
    this.mantos = filas.map((f) => { const suyas = s.cimas.filter((c) => c.fila === f), pie = Math.max(...suyas.map((c) => c.pie)), alto = s.u * 5, m = new THREE.Mesh(new THREE.PlaneGeometry(s.W * 1.3, alto), mate(VS_PLANO, FS_MANTO, { tN: this.u.tN, tV: this.u.tV, uT: this.u.uT, s: { value: f * 0.37 }, a: { value: f === filas.length - 1 ? 1 : 0 }, uAn: { value: (s.W * 1.3) / s.u / 26 } }, { transparent: true, depthWrite: false })); m.fila = f; m.y = pie + s.u * 0.4; m.renderOrder = 10; m.frustumCulled = false; this.escena.add(m); return m; });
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
      if (enPantalla && c.nace === null) c.nace = nacido + (this.presentado ? 0 : (q.x / s.W) * 0.45 + (q.fila - (this.fila0 ??= q.fila)) * 0.16);
      if (!enPantalla) return;
      const a = this.quieto ? 9 : nacido - c.nace, sube = 1 - (1 - lim(a / 0.75)) ** 3, cae = lim((a - 0.35) / 0.42), pos = lim((a - 0.77) / 0.5), z = this.fz(q.fila), gol = Math.exp(-c.golpe * 4.2), e = c.eco > 0 && c.eco < 0.95 ? c.eco / 0.95 : 0;
      this.lugar(c.g, q.x, q.y + (1 - sube) * u * 7, z, u); c.g.rotation.set(0.17 + this.ry * 0.05, (0.5 - q.x / s.W) * 0.12 + this.rx * 0.1 + Math.sin(t * 0.3 + i) * 0.015, 0);
      c.u.uEco.value = e; c.luz += ((this.quiere?.luces.get(c.id) || 0) - c.luz) * k(3); c.u.uLuz.value = c.luz; c.ap += (ap - c.ap) * k(6); c.u.uLejos.value = c.ap * 0.62 + (1 - q.fila / Math.max(1, s.filas - 1)) * (s.filas < 5 ? 0.07 : 0);
      const esc = Math.min(2.75 / c.l.alto, 3.75 / c.l.ancho), salto = Math.abs(Math.sin(c.golpe * 9)) * gol, ch = e > 0 ? Math.sin(Math.min(1, e * 2) * Math.PI) * 0.12 : 0, apl = pos > 0 && pos < 1 ? Math.sin(pos * Math.PI * 2) * (1 - pos) * 0.12 : 0; // al posarse se aplasta un poco
      c.ml.position.set(0, 0.22 + (1 - cae * cae) * 6 + salto * 0.7 + ch, 0.15); c.ml.rotation.set(-0.1, (this.quieto ? -0.2 : Math.sin(t * 0.55 + i * 0.9) * 0.2 - 0.16) + (1 - cae) * 1.4 + Math.sin(c.golpe * 11) * gol * 0.35, 0); /* se balancea, nunca da la vuelta */
      c.ml.scale.set(esc * (1 + apl), esc * (1 - apl), esc); c.ml.visible = a > 0.3; c.uL.uGolpe.value = gol * (c.golpe < 3 ? 1 : 0) + ch * 2;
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
  medir(ms) { this.lento = this.lento * 0.93 + ms * 0.07; if (this.pintados < 60 || this.pintados - (this.ajuste || 0) < 45 || this.lento < 34 || window.__cumbresSinTope) return; this.ajuste = this.pintados; if (this.dpr > 1) { this.dpr = Math.max(1, this.dpr * 0.72); this.colocar(this.sitio); } else if (this.lento > 60) { this.quieto = true; this.sucio = 2; } }
  destruir() { this.mantos?.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); this.grullas?.dispose(); this.basura.forEach((x) => x.dispose()); this.r.dispose(); this.r.forceContextLoss(); }
}
