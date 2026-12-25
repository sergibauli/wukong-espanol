// v37 · Palabra desordenada: la carpa koi, hecha aquí mismo (cuerpo, aletas y dibujo de la piel). Mira hacia +Y y mide 1 de largo.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, ShaderMaterial } from "three";

const PERFIL = [[0, 0], [0.02, 0.034], [0.07, 0.064], [0.15, 0.088], [0.26, 0.106], [0.38, 0.11], [0.52, 0.1], [0.68, 0.074], [0.84, 0.045], [0.95, 0.031], [1, 0.028]];
const ancho = (t) => { for (let i = 1; i < PERFIL.length; i++) if (t <= PERFIL[i][0]) { const [a, x] = PERFIL[i - 1], [b, y] = PERFIL[i], q = (t - a) / (b - a), s = q * q * (3 - 2 * q); return x + (y - x) * (q * 0.5 + s * 0.5); } return 0.028; };
const LARGO = 0.74; // del morro a la raíz de la cola

function cuerpo() {
  const N = 30, K = 18, p = [], a = [], ix = [];
  for (let i = 0; i <= N; i++) { const t = (i / N) ** 1.25, w = ancho(t); for (let k = 0; k <= K; k++) { const s = (k / K) * Math.PI * 2; p.push(Math.sin(s) * w, 0.5 - t * LARGO, Math.cos(s) * w * (0.92 + t * 0.3)); a.push(t, s, w); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const q = i * (K + 1) + k; ix.push(q, q + K + 1, q + 1, q + 1, q + K + 1, q + K + 2); }
  return arma(p, a, ix);
}
function arma(p, a, ix) { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("dato", new BufferAttribute(new Float32Array(a), 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
/** Aletas: abanicos de velo. dato = (t del cuerpo donde nace o avanza, u a lo ancho del abanico, v de la raíz al borde) */
function aletas() {
  const p = [], a = [], ix = [];
  const abanico = (f, nu = 9, nv = 6) => { const b = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, [x, y, z, t] = f(u, v); p.push(x, y, z); a.push(t, u, v); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = b + j * (nu + 1) + i; ix.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } };
  for (const s of [-1, 1]) {
    abanico((u, v) => { const an = 0.15 + u * 1.25, l = v * (0.2 - 0.07 * Math.abs(u - 0.35)); return [s * (0.078 + Math.cos(an) * l), 0.5 - 0.2 * LARGO - u * 0.05 - Math.sin(an) * l, -0.02 - v * 0.02, 0.24]; });
    abanico((u, v) => { const an = 0.5 + u * 1.0, l = v * 0.11; return [s * (0.066 + Math.cos(an) * l), 0.5 - 0.6 * LARGO - u * 0.03 - Math.sin(an) * l, -0.03 - v * 0.02, 0.62]; });
    abanico((u, v) => { const an = Math.PI / 2 - s * (0.06 + u * 0.62), l = v * (0.33 - 0.12 * (1 - u) ** 1.5 - 0.06 * u * u); return [Math.cos(an) * l + s * u * 0.018, 0.5 - 0.985 * LARGO - Math.sin(an) * l, 0.012 - v * 0.02 * u, 1 + v * 0.42]; }, 9, 10);
  }
  abanico((u, v) => [(v - 0.5) * 0.002 + v * 0.03, 0.5 - (0.36 + u * 0.3 + v * 0.07) * LARGO, ancho(0.4 + u * 0.3) * 1.02 + v * 0.05 * Math.sin(Math.PI * (0.12 + u * 0.8)), 0.4 + u * 0.3], 9, 3);
  return arma(p, a, ix);
}

const VERT = /* glsl */ `
attribute vec3 dato; uniform float fase, giro, brio; varying vec3 vD; varying vec3 vN; varying vec3 vP; varying float vX;
void main(){ vec3 p=position; float t=dato.x; float a=(.012+.085*t*t)*(.55+brio*.75);
  float o=a*sin(fase-t*3.1)-.012*sin(fase); float d=a*cos(fase-t*3.1)*-3.1+(.17*t)*(.55+brio*.75)*sin(fase-t*3.1);
  o+=giro*.11*(t-.3)*(t-.3)*sign(t-.3); vX=p.x; 
  #ifdef ALETA
  p.z+=sin(fase*.6+dato.y*2.+t*6.)*.018*dato.z; p.x*=1.+.05*sin(fase*.5)*dato.z;
  #endif
  float c=cos(d*.75), s=sin(d*.75); p.x=p.x*c+o; p.y+=position.x*s;
  vD=dato; vN=normalize(mat3(modelMatrix)*vec3(normal.x*c,normal.y+normal.x*s,normal.z)); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const RUIDO = /* glsl */ `
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`;
const FRAG = /* glsl */ `
precision highp float; uniform vec3 base, mancha, punto; uniform float semilla, aire, cuanta, oro; uniform vec3 ojo; varying vec3 vD; varying vec3 vN; varying vec3 vP; varying float vX; ${RUIDO}
void main(){ float t=vD.x; vec3 n=normalize(vN); vec3 sol=normalize(vec3(-.5,.42,.82)); vec3 v=normalize(ojo-vP); vec3 col; float al=1.;
  #ifdef ALETA
  float ray=.5+.5*sin(vD.y*46.); col=mix(base,mancha,smoothstep(.75,.1,vD.z)*step(.9,t)*.75*cuanta); col=mix(col*vec3(.98,.95,.9),vec3(1.),.25*ray); al=mix(.95,.42,vD.z)*(.72+.28*ray)*smoothstep(1.02,.86,vD.z)*smoothstep(0.,.05,vD.y)*smoothstep(1.,.95,vD.y); col*=.92+.16*(1.-vD.z);
  if(!gl_FrontFacing) n=-n;
  #else
  float s=vD.y>3.14159?vD.y-6.28318:vD.y; vec2 q=vec2(s*.9,t*4.2)+semilla*37.; float r=ru(q*1.15)*.65+ru(q*2.7)*.35;
  float m=smoothstep(.53-.03,.53+.03,r+(cuanta-.5)*.55); m*=smoothstep(2.2,1.5,abs(s)); col=mix(base,mancha,m);
  float k=smoothstep(.66,.69,ru(q*1.9+19.)*.7+ru(q*4.+7.)*.3); col=mix(col,punto,k*step(.001,punto.r+punto.g+punto.b)*smoothstep(1.9,1.3,abs(s)));
  // escamas en hileras alternas, con el borde claro; la cabeza es lisa
  vec2 e=vec2(s*5.2,t*25.); e.x+=mod(floor(e.y),2.)*.5; vec2 f=fract(e)-vec2(.5,0.); float arco=length(vec2(f.x*1.05,f.y*.85)); float esc=smoothstep(.62,.5,arco)-smoothstep(.5,.3,arco)*.55; float zona=smoothstep(.2,.26,t)*smoothstep(1.02,.9,t)*smoothstep(1.7,1.2,abs(s));
  col*=mix(1.,.74+.36*esc,zona*.8); col=mix(col,col*vec3(1.06,.97,.9),smoothstep(.2,.17,t)*.5);
  col=mix(col,vec3(.2,.08,.05),smoothstep(.012,.0,abs(t-.205-.02*cos(s*2.)))*.22*step(.35,abs(s))); // agallas
  float oj=length(vec2((t-.085)*7.,(abs(s)-1.02)*.42)); col=mix(col,vec3(.93,.8,.45),smoothstep(.13,.11,oj)); col=mix(col,vec3(.02),smoothstep(.09,.075,oj));
  col*=1.-.16*smoothstep(.12,.0,abs(s))*smoothstep(.3,.4,t)*smoothstep(.75,.62,t);
  #endif
  float d=max(0.,dot(n,sol)); float luz=.5+.62*d; luz*=mix(.62,1.,smoothstep(-.7,.55,n.z));
  vec3 h=normalize(sol+v); float br=pow(max(0.,dot(n,h)),38.); col=col*luz*mix(vec3(.9,1.,1.02),vec3(1.05,1.02,.97),d)+vec3(1.,.97,.88)*br*(.28+.5*aire+.5*oro);
  col=mix(col,vec3(1.,.8,.32)*(.55+.75*d)+br*.8,oro*.86);
  col=mix(mix(col,vec3(.05,.42,.42),.13),col,aire); gl_FragColor=vec4(col,al); }`;

const c = (h) => { const k = new Color(); k.setStyle(h, ""); return k; };
const RAZAS = [
  { base: "#fff6ea", mancha: "#e8361c", cuanta: 0.56 }, // kohaku
  { base: "#fff3e2", mancha: "#f0591c", cuanta: 0.46, punto: "#1d1a1c" }, // sanke
  { base: "#f7b733", mancha: "#fff0c4", cuanta: 0.3 }, // ogon
  { base: "#fffaf2", mancha: "#d9240f", cuanta: 0.4 }, // tancho
  { base: "#f26a1f", mancha: "#fff2e0", cuanta: 0.42 }, // hi
  { base: "#2a2a30", mancha: "#e8401c", cuanta: 0.6 }, // showa
  { base: "#fbeec9", mancha: "#f5a01c", cuanta: 0.6 }, // hariwake
];
let geos = null;
export function crearCarpa(i, semilla) {
  geos ||= [cuerpo(), aletas()]; const z = RAZAS[i % RAZAS.length];
  const uniforms = { fase: { value: 0 }, giro: { value: 0 }, brio: { value: 0.3 }, aire: { value: 0 }, oro: { value: 0 }, semilla: { value: semilla }, cuanta: { value: z.cuanta }, base: { value: c(z.base) }, mancha: { value: c(z.mancha) }, punto: { value: z.punto ? c(z.punto) : new Color(0, 0, 0) }, ojo: { value: null } };
  const mc = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms }), ma = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, defines: { ALETA: 1 }, transparent: true, depthWrite: false, side: DoubleSide });
  const g = new Group(), a = new Mesh(geos[1], ma), b = new Mesh(geos[0], mc); a.frustumCulled = b.frustumCulled = false; b.renderOrder = 2; a.renderOrder = 3; g.add(b, a); g.u = uniforms;
  g.soltar = () => { mc.dispose(); ma.dispose(); }; return g;
}
