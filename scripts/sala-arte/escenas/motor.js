// Motor de horneado: acumula N muestras (luz de cielo, sol/luna y lente muestreados) -> sombras de contacto, AO y desenfoque reales
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
export {T};
let s=7;export const semilla=n=>{s=n};export const R=(a=1,b)=>{s=(s*16807)%2147483647;const r=(s&0xfffffff)/0x10000000;return b===undefined?r*a:a+r*(b-a)};
// niebla con altura y color hacia la luz
T.ShaderChunk.fog_pars_vertex=`varying vec3 vFW;`;
T.ShaderChunk.fog_vertex=`{vec4 fw=vec4(transformed,1.);
#ifdef USE_INSTANCING
fw=instanceMatrix*fw;
#endif
vFW=(modelMatrix*fw).xyz;}`;
T.ShaderChunk.fog_pars_fragment=`varying vec3 vFW;uniform vec3 fogColor;uniform float fogDensity;`;
export function niebla(o){const v=c=>{const k=new T.Color(c);return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`};
T.ShaderChunk.fog_fragment=`{vec3 dv=vFW-cameraPosition;float d=length(dv);vec3 rd=dv/d;float H=${o.alto.toFixed(2)};float y0=cameraPosition.y,y1=vFW.y;
float a=exp(-max(y0,0.)/H),b=exp(-max(y1,0.)/H);float dh=y1-y0;float m=abs(dh)<.05?a:abs((a-b)*H/dh);
float f=1.-exp(-d*(${o.base.toFixed(5)}+${o.baja.toFixed(5)}*m)*1.);float sun=pow(max(dot(rd,normalize(vec3(${o.dir.join(',')}))),0.),${(o.exp||6).toFixed(1)});
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(${v(o.color)},${v(o.luz)},sun)*${(o.gan||1).toFixed(2)},clamp(f,0.,1.));}`}
export const RUIDO=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}`;
export function cielo(frag){const m=new T.Mesh(new T.SphereGeometry(900,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;'+RUIDO+'vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}void main(){vec3 r=normalize(d);vec3 c;'+frag+'gl_FragColor=vec4(c,1.);}'}));m.renderOrder=-10;m.frustumCulled=false;return m}
export function agua({tam=600,tinte=[.02,.03,.06],fuerza=1,brillo=.9,res=[1024,640],escala=1}){
 const sh={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vFW;void main(){vU=textureMatrix*vec4(position,1.);vFW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;varying vec4 vU;varying vec3 vFW;uniform vec3 color;${RUIDO}
 void main(){vec2 p=vFW.xz*${escala.toFixed(2)};float d=length(vFW-cameraPosition);
 float e=.02;vec2 q=vec2(p.x*.55,p.y*1.6);float a=fbm(q),bx=fbm(q+vec2(e,0.)),by=fbm(q+vec2(0.,e));vec2 q2=vec2(p.x*2.,p.y*5.);float a2=fbm(q2),b2=fbm(q2+vec2(0.,e));
 vec2 n=vec2((bx-a)/e,(by-a)/e*1.+ (b2-a2)/e*.35);n*=${(.010*fuerza).toFixed(4)};
 vec4 u=vU;vec2 uv=u.xy/u.w;uv+=n*vec2(.5,1.6)*clamp(24./d,.12,1.5);uv=clamp(uv,.002,.998);
 vec3 r=texture2D(tDiffuse,uv).rgb;vec3 v=normalize(cameraPosition-vFW);float f=.08+.92*pow(1.-max(v.y+n.y*.8,0.),3.2);
 vec3 c=mix(vec3(${tinte.join(',')}),r*${brillo.toFixed(2)},clamp(f,0.,1.));gl_FragColor=vec4(c,1.);FOGX}`.replace('FOGX',T.ShaderChunk.fog_fragment)};
 const m=new Reflector(new T.PlaneGeometry(tam,tam),{textureWidth:res[0],textureHeight:res[1],clipBias:.003,shader:sh,multisample:0});m.rotation.x=-Math.PI/2;return m}

export function hornear(M,{W,H,ss=1,N=32,alfa=false}){
 const r=new T.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});r.setPixelRatio(ss);r.setSize(W,H);document.body.appendChild(r.domElement);
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NoToneMapping;r.setClearColor(0,0);
 const w=Math.round(W*ss),h=Math.round(H*ss),op={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,colorSpace:T.LinearSRGBColorSpace};
 const A=new T.WebGLRenderTarget(w,h,op),S=new T.WebGLRenderTarget(w,h,{...op,type:T.FloatType,depthBuffer:false});
 const {scene,cam,luz,cielo:cl}=M;cam.aspect=W/H;cam.updateProjectionMatrix();
 const mk=(o)=>{const l=new T.DirectionalLight(0xffffff,1);l.castShadow=!o.nosombra;l.shadow.mapSize.set(o.mapa||2048,o.mapa||2048);const c=l.shadow.camera,e=o.ext;c.left=-e;c.right=e;c.top=e;c.bottom=-e;c.near=1;c.far=400;l.shadow.bias=-.0006;l.shadow.normalBias=.06;scene.add(l,l.target);l.target.position.fromArray(o.foco);return l};
 if(M.entorno){const g=new T.PMREMGenerator(r);scene.environment=g.fromScene(M.entorno(),.03).texture;scene.environmentIntensity=M.entInt||1}
 const L=mk(luz),K=mk({...luz,mapa:1024});L.color.set(luz.color);L.intensity=luz.int;
 const pos=cam.position.clone(),mira=new T.Vector3().fromArray(M.mira),foco=M.foco,ap=M.apertura;
 const fwd=mira.clone().sub(pos).normalize(),der=fwd.clone().cross(new T.Vector3(0,1,0)).normalize(),arr=der.clone().cross(fwd);
 const pf=pos.clone().addScaledVector(fwd,foco);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene();qs.add(quad);const qc=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const sum=new T.ShaderMaterial({uniforms:{t:{value:null},k:{value:1/N}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec4 c=texture2D(t,u);uvec3 bi=floatBitsToUint(c.rgb)&0x7f800000u;if(bi.r==0x7f800000u||bi.g==0x7f800000u||bi.b==0x7f800000u)c=vec4(.2,.3,.15,1.);gl_FragColor=min(c,vec4(40.))*k;}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,depthTest:false,depthWrite:false,transparent:true});
 r.autoClear=false;r.setRenderTarget(S);r.clear();
 const pase=(i)=>{const g=(k)=>((i+.5)*k)%1;const a1=g(.754877666),a2=g(.569840296),b1=g(.618034),b2=(i+.5)/N,c1=g(.819172513),c2=g(.671043607);
  // lente: disco
  const rr=Math.sqrt(b2)*ap,th=i*2.399963;const o=der.clone().multiplyScalar(Math.cos(th)*rr).addScaledVector(arr,Math.sin(th)*rr);cam.position.copy(pos).add(o);cam.up.set(0,1,0);cam.lookAt(pos.clone().add(o).add(fwd));
  // desplaza el tronco para enfocar el plano pf
  cam.setViewOffset(w,h,a1-.5-(-o.dot(der))*0,a2-.5,w,h);cam.updateProjectionMatrix();
  const e=cam.projectionMatrix.elements;const nx=e[0],ny=e[5];e[8]+= -o.dot(der)/foco*nx*1;e[9]+= -o.dot(arr)/foco*ny*1;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const d=new T.Vector3().fromArray(luz.dir).normalize();d.x+=(c1-.5)*luz.blando;d.y+=(c2-.5)*luz.blando;d.z+=(b1-.5)*luz.blando;d.normalize();L.position.copy(L.target.position).addScaledVector(d,160);
  const ph=6.28318*b1,z=Math.sqrt(1-a2*.94),q=Math.sqrt(1-z*z);const sd=new T.Vector3(Math.cos(ph)*q,z,Math.sin(ph)*q);K.position.copy(K.target.position).addScaledVector(sd,160);
  const cc=cl(sd);K.color.setRGB(cc[0],cc[1],cc[2],T.LinearSRGBColorSpace);K.intensity=Math.PI;
  r.shadowMap.needsUpdate=true;r.setRenderTarget(A);r.clear();r.render(scene,cam);
  quad.material=sum;sum.uniforms.t.value=A.texture;r.setRenderTarget(S);r.render(qs,qc)};
 const fin=()=>{const bl=(src,ww,hh,dx,dy,um)=>{const t=new T.WebGLRenderTarget(ww,hh,op);quad.material=new T.ShaderMaterial({uniforms:{t:{value:src},d:{value:new T.Vector2(dx/ww,dy/hh)},um:{value:um}},vertexShader:vs,depthTest:false,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float um;void main(){vec4 c=vec4(0.);float s=0.;for(int i=-12;i<=12;i++){float f=float(i);float w=exp(-f*f/50.);vec4 k=texture2D(t,u+d*f);if(um>0.){float l=max(k.r,max(k.g,k.b));k.rgb*=smoothstep(um,um*2.5,l);}c+=k*w;s+=w;}gl_FragColor=c/s;}'});r.setRenderTarget(t);r.clear();r.render(qs,qc);return t.texture};
  const niv=[];let w2=w>>1,h2=h>>1;let src=S.texture;const um=M.umbral??.9;for(let i=0;i<4;i++){const a=bl(src,w2,h2,1,0,i?0:um),b=bl(a,w2,h2,0,1,0);niv.push(b);src=b;w2=Math.max(8,w2>>1);h2=Math.max(8,h2>>1)}
  // rayos: difuminado radial de lo brillante
  const uni={t:{value:S.texture},b0:{value:niv[0]},b1:{value:niv[1]},b2:{value:niv[2]},b3:{value:niv[3]},sol:{value:new T.Vector2(...(M.sol||[.5,.8]))},ray:{value:M.rayos||0},gl:{value:M.bloom??.5},ex:{value:M.expo||1},al:{value:alfa?1:0},sat:{value:M.sat||1},vig:{value:M.vineta??.25},con:{value:M.contraste||1}};
  quad.material=new T.ShaderMaterial({uniforms:uni,vertexShader:vs,depthTest:false,fragmentShader:`varying vec2 u;uniform sampler2D t,b0,b1,b2,b3;uniform vec2 sol;uniform float ray,gl,ex,al,sat,vig,con;${RUIDO}
  vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec4 k=texture2D(t,u);vec3 c=k.rgb;c+=gl*(texture2D(b0,u).rgb*.35+texture2D(b1,u).rgb*.3+texture2D(b2,u).rgb*.22+texture2D(b3,u).rgb*.2);
  if(ray>0.){vec3 s=vec3(0.);vec2 d=(sol-u)/70.;vec2 p=u+d*h21(u*913.);float w=1.,z=0.;for(int i=0;i<70;i++){s+=texture2D(b0,p).rgb*w;z+=w;w*=.975;p+=d;}c+=s/z*ray;}
  c*=ex;c=aces(c);float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,sat);vec2 q=u-.5;c*=1.-vig*smoothstep(.15,.75,dot(q,q)*1.6);
  c=pow(c,vec3(1./2.2));c=clamp(mix(c,c*c*(3.-2.*c),con-1.),0.,1.);c+=(h21(u*vec2(1731.,977.))-.5)/160.;float a=al>.5?clamp(k.a,0.,1.):1.;gl_FragColor=vec4(al>.5?min(c/max(pow(a,1./2.2),.001),1.)*a:c,a);}`});
  r.setRenderTarget(null);r.clear();r.render(qs,qc)};
 return {pase,fin,N,info:()=>r.info.render}}
