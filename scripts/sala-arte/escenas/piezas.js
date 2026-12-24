import {T,R} from './motor.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,metalness:0,...o});
const caja=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
const cil=(r1,r2,h,x,y,z,n=14)=>{const g=new T.CylinderGeometry(r1,r2,h,n);g.translate(x,y,z);return g};
const limpia=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);const n=g.attributes.normal;for(let i=0;i<n.count;i++){const l=n.getX(i)**2+n.getY(i)**2+n.getZ(i)**2;if(!(l>.2))n.setXYZ(i,0,1,0)}return g};
export const une=(gs,m,o={})=>{const a=new T.Mesh(mergeGeometries(gs.map(limpia)),m);a.castShadow=o.c??true;a.receiveShadow=true;return a};
// tubo ligero por puntos
export const tubo=(pts,r,n=5)=>{const c=new T.CatmullRomCurve3(pts);return new T.TubeGeometry(c,Math.max(2,(pts.length-1)*2),r,n)};
// tejado chino: faldones cóncavos, aleros que suben en las esquinas, tejas en relieve, caballetes
export function tejado({W,D,RL,H,vm=1,alza=.9,paso=.34,mt,mc,mb}){const g=new T.Group();const ex=v=>T.MathUtils.lerp(W/2,RL/2,v),ez=v=>D/2*(1-v);
 const yy=(v,t)=>H*(.42*v+.58*v*v)+alza*Math.pow(Math.abs(t),5)*Math.pow(1-v,2.2);
 const P=(lado,t,v)=>{const s=1+.05*Math.pow(Math.abs(t),6)*(1-v);const x=ex(v)*s,z=ez(v)*s;const y=yy(v,t);return lado==0?V(t*x,y,z):lado==1?V(-t*x,y,-z):lado==2?V(x,y,-t*z):V(-x,y,t*z)};
 const nu=40,nv=12,base=[],rib=[],bor=[];
 for(let l=0;l<4;l++){const p=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=P(l,i/nu*2-1,j/nv*vm);p.push(q.x,q.y,q.z)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1)}
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length/3*2),2));b.setIndex(ix);b.computeVertexNormals();base.push(b);
  // tejas
  const e0=l<2?W/2:D/2,e=v=>l<2?ex(v):ez(v);const n=Math.round(e0*2/paso);
  for(let i=0;i<=n;i++){const x=-e0+i*(2*e0/n);const pts=[];for(let j=0;j<=7;j++){let v=j/7*vm;if(Math.abs(x)>e(v)){const v2=l<2?(W/2-Math.abs(x))/(W/2-RL/2):1-Math.abs(x)/(D/2);if(v2>.02&&pts.length){const q=P(l,Math.sign(x),v2);pts.push(q)}break}const q=P(l,Math.min(1,Math.max(-1,x/Math.max(e(v),1e-4))),v);q.y+=.03;pts.push(q)}
   if(pts.length>1){rib.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length+1,paso*.24,4));const q=pts[0];const c=new T.SphereGeometry(paso*.3,6,5);c.translate(q.x,q.y-.02,q.z);bor.push(c)}}
  // alero
  const al=[];for(let i=0;i<=24;i++){const q=P(l,i/12-1,0);q.y-=.13;al.push(q)}bor.push(tubo(al,.11,5));}
 const cab=[];for(const sx of [1,-1])for(const sz of [1,-1]){const c=[];for(let j=0;j<=9;j++){const v=j/9*vm;const q=P(sz>0?0:1,sx*sz,v);q.y+=.16;c.push(q)}cab.push(tubo(c,.17,6));const f=c[0];const k=new T.ConeGeometry(.16,.7,6);k.rotateZ(-sx*.9);k.translate(f.x+sx*.12,f.y+.22,f.z);cab.push(k);
   for(let j=1;j<5;j++){const q=c[0].clone().lerp(c[2],j/5.5);const s=new T.SphereGeometry(.13,6,5);s.scale(1,1.7,1);s.translate(q.x,q.y+.25,q.z);cab.push(s)}}
 if(vm==1){const y=yy(1,0);cab.push(caja(RL+.3,.55,.36,0,y+.18,0));cab.push(caja(RL+.5,.12,.5,0,y+.48,0));for(const s of [1,-1]){const c=new T.TorusGeometry(.42,.17,6,12,4.2);c.rotateZ(s>0?-.4:Math.PI-3.4+.0);if(s<0)c.rotateY(Math.PI);c.translate(s*(RL/2+.05),y+.75,0);cab.push(c)}}
 const mdoble=mt.clone();mdoble.side=T.DoubleSide;g.add(une(base,mdoble),une(rib,mt),une(bor,mb||mc),une(cab,mc));return g}
// textura de celosía iluminada
export function celosia(luz='#ffb45a',marco='#4a1010',n=4){const c=document.createElement('canvas');c.width=256;c.height=384;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,384);g.addColorStop(0,luz);g.addColorStop(.6,luz);g.addColorStop(1,'#7a2a10');x.fillStyle=g;x.fillRect(0,0,256,384);x.strokeStyle=marco;x.fillStyle=marco;x.lineWidth=7;x.strokeRect(4,4,248,376);x.fillRect(0,270,256,14);x.fillRect(0,284,256,100);x.lineWidth=5;for(let i=1;i<n*2;i++){x.beginPath();x.moveTo(i*256/n/2,0);x.lineTo(i*256/n/2,270);x.stroke()}for(let i=1;i<9;i++){x.beginPath();x.moveTo(0,i*30);x.lineTo(256,i*30);x.stroke()}x.fillRect(122,0,12,384);x.strokeStyle='#c78b3a';x.lineWidth=3;x.strokeRect(22,300,84,66);x.strokeRect(150,300,84,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// pabellón: pisos con columnas, celosías, dougong y tejado
export function pabellon(o){const {W,D,pisos=2,h=2.6,Hr=2.4,vano=2,mt,mc,mb,rojo,verde,luz=1.6,tex,base=.8,piedra,red=.78,baranda=true}=o;const g=new T.Group();let y=0,w=W,d=D;
 if(base){const b=[];b.push(caja(W+2.2,base,D+2.2,0,base/2,0),caja(W+2.6,.14,D+2.6,0,base,0));g.add(une(b,piedra));y=base}
 const mv=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:luz,roughness:.8});
 for(let p=0;p<pisos;p++){const cols=[],vig=[],dg=[],bar=[];const nx=Math.max(3,Math.round(w/vano)),nz=Math.max(2,Math.round(d/vano));const hh=p?h*.82:h;
  for(let i=0;i<=nx;i++)for(const z of [-d/2,d/2])cols.push(cil(.15,.17,hh,-w/2+i*w/nx,y+hh/2,z));for(let i=1;i<nz;i++)for(const x of [-w/2,w/2])cols.push(cil(.15,.17,hh,x,y+hh/2,-d/2+i*d/nz));
  vig.push(caja(w+.4,.34,.26,0,y+hh-.1,d/2),caja(w+.4,.34,.26,0,y+hh-.1,-d/2),caja(.26,.34,d+.4,w/2,y+hh-.1,0),caja(.26,.34,d+.4,-w/2,y+hh-.1,0));
  for(let k=0;k<3;k++){const s=.12+k*.2;const yy=y+hh+.16+k*.17;const mx=Math.round(w/.7),mz=Math.round(d/.7);for(let i=0;i<=mx;i++){const x=-w/2+i*w/mx;dg.push(caja(.3+k*.06,.13,.34,x,yy,d/2+s),caja(.3+k*.06,.13,.34,x,yy,-d/2-s))}for(let i=0;i<=mz;i++){const z=-d/2+i*d/mz;dg.push(caja(.34,.13,.3+k*.06,w/2+s,yy,z),caja(.34,.13,.3+k*.06,-w/2-s,yy,z))}}
  const cu=caja(w-.5,hh-.2,d-.5,0,y+hh/2,0);const uv=cu.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4);uv.setX(i,uv.getX(i)*(f<2?nz:nx))}tex.wrapS=T.RepeatWrapping;const m=new T.Mesh(cu,mv);m.receiveShadow=true;g.add(m);
  if(p&&baranda){const e=.75,yb=y-.05;for(const [a,b,c] of [[w+2*e,0,d/2+e],[w+2*e,0,-d/2-e]]){bar.push(caja(a,.08,.08,0,yb+.75,c),caja(a,.06,.06,0,yb+.4,c));const n=Math.round(a/.55);for(let i=0;i<=n;i++)bar.push(caja(.07,.8,.07,-a/2+i*a/n,yb+.4,c))}for(const x of [w/2+e,-w/2-e]){bar.push(caja(.08,.08,d+2*e,x,yb+.75,0));}bar.push(caja(w+2*e+.2,.12,d+2*e+.2,0,yb,0))}
  g.add(une(cols,rojo),une(vig,verde),une(dg,verde));if(bar.length)g.add(une(bar,rojo));
  y+=hh+.6;const ult=p==pisos-1;const sal=1.25;const Wt=w+sal*2,Dt=d+sal*2;const w2=w*red,d2=d*red;
  const t=tejado({W:Wt,D:Dt,RL:Math.max(.4,ult?(Wt-Dt)*.9+.6:(w-d)*.9),H:ult?Hr:Hr*1.0,vm:ult?1:.42,alza:o.alza??.9,paso:o.paso||.34,mt,mc,mb});t.position.y=y-.12;g.add(t);
  y+=ult?Hr:Hr*.24;w=w2;d=d2}
 g.userData.alto=y;return g}
// farol
const perfil=(r=1,h=.84,n=22)=>{const p=[];for(let i=0;i<=n;i++){const a=-Math.PI/2*.8+i/n*Math.PI*.8;p.push(new T.Vector2(r*Math.pow(Math.cos(a),.62),h*Math.sin(a)/Math.sin(Math.PI*.4)))}return p};
export function geoFarol(seg=64,lob=16,r=1){const g=new T.LatheGeometry(perfil(),seg);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x);const k=1+.05*(Math.abs(Math.cos(a*lob/2))-.6);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();g.scale(r,r,r);return g}
export function matFarol({alto='#ffd27a',medio='#ff6a1c',bajo='#b81408',g=2.2,lob=16,op={}}={}){return new T.ShaderMaterial({fog:false,side:T.FrontSide,uniforms:{A:{value:new T.Color(alto)},B:{value:new T.Color(medio)},C:{value:new T.Color(bajo)},g:{value:g}},
 vertexShader:'varying vec3 n,o,v;varying vec3 vFW;void main(){o=position;mat4 m=modelMatrix;\n#ifdef USE_INSTANCING\nm=modelMatrix*instanceMatrix;\n#endif\nvec4 w=m*vec4(position,1.);n=normalize(mat3(m)*normal);v=normalize(cameraPosition-w.xyz);vFW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec3 n,o,v;varying vec3 vFW;uniform vec3 A,B,C;uniform float g;void main(){vec3 N=normalize(n);float f=max(dot(N,normalize(v)),0.);float y=o.y/length(vec3(1.,.84,0.));float a=atan(o.z,o.x);
 float rib=smoothstep(.0,.16,abs(cos(a*${(lob/2).toFixed(1)})));float core=pow(f,2.2)*exp(-pow((y+.08)*1.9,2.));vec3 c=mix(C,B,smoothstep(.1,.85,f));c=mix(c,A,smoothstep(.25,1.,core));c*=mix(.62,1.,rib);c*=.62+.5*smoothstep(-.75,.1,y)*(1.-.45*smoothstep(.2,.8,y));
 gl_FragColor=vec4(c*g,1.);${T.ShaderChunk.fog_fragment}}`})}
export function farol(S,{oro,mf,cuerda=4,borla=true}){const g=new T.Group();const c=new T.Mesh(geoFarol(96,16),mf);g.add(c);const o=[cil(.42,.5,.13,0,.82,0,24),cil(.3,.34,.1,0,.93,0,24),cil(.5,.42,.13,0,-.82,0,24),cil(.32,.28,.1,0,-.92,0,24)];const t=new T.TorusGeometry(.09,.025,6,14);t.translate(0,1.06,0);o.push(t);g.add(une(o,oro));
 g.add(une([cil(.012,.012,cuerda,0,1.12+cuerda/2,0,5)],mat('#3a1a12')));
 if(borla){const h=[];h.push(cil(.02,.02,.25,0,-1.08,0,5));const s=new T.SphereGeometry(.09,12,8);s.translate(0,-1.22,0);h.push(s);for(let i=0;i<60;i++){const a=i*2.4,r=.07*Math.sqrt(i/60);const k=cil(.008,.01,.75+R(.1),r*Math.cos(a)*1.2,-1.65,r*Math.sin(a)*1.2,4);h.push(k)}g.add(une(h,mat('#d98a2c',{roughness:.6,emissive:'#5a1c04',emissiveIntensity:.6})))}
 g.scale.setScalar(S);return g}
// montaña por ruido
const hsh=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
export const ruido=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g};
export const fbm=(x,y,o=5)=>{let a=.5,r=0;for(let i=0;i<o;i++){r+=a*ruido(x,y);[x,y]=[1.6*x+1.2*y,-1.2*x+1.6*y];a*=.5}return r};
export const cresta=(x,y,o=5)=>{let a=.5,r=0,p=1;for(let i=0;i<o;i++){let n=1-Math.abs(2*ruido(x,y)-1);n*=n;r+=a*n*p;p=n;[x,y]=[1.6*x+1.2*y,-1.2*x+1.6*y];a*=.5}return r};
const h3=(x,y,z)=>{let n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
export const n3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let f=x-i,g=y-j,h=z-k;f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);const L=(a,b,t)=>a+(b-a)*t;return L(L(L(h3(i,j,k),h3(i+1,j,k),f),L(h3(i,j+1,k),h3(i+1,j+1,k),f),g),L(L(h3(i,j,k+1),h3(i+1,j,k+1),f),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),f),g),h)};
export const fbm3=(x,y,z,o=4)=>{let a=.5,r=0;for(let i=0;i<o;i++){r+=a*n3(x,y,z);x=x*2.03+1.7;y=y*2.03+9.2;z=z*2.03+4.1;a*=.5}return r/(1-Math.pow(.5,o))};
export const cre3=(x,y,z,o=4)=>{let a=.5,r=0;for(let i=0;i<o;i++){r+=a*(1-Math.abs(2*n3(x,y,z)-1));x=x*2.03+1.7;y=y*2.03+9.2;z=z*2.03+4.1;a*=.5}return r/(1-Math.pow(.5,o))};
export {V,caja,cil};
