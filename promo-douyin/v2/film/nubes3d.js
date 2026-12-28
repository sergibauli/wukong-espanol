// Nubes con volumen. `cumulos`: seis cúmulos de densidad trazada rayo a rayo, con luz y sombra propias, guardados en una textura. `banco`: muchos a la vez, de lejos a cerca.
// `nubeMagica`: la 筋斗云, un cuerpo esponjoso con espirales que nace de la casilla, cede bajo los pies y se estira al volar. Sirve en el juego (herramientas/coreo-pasos.js) y en la película.
const RUIDO = `float hz(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// `vaho`: el mismo atlas de seis, pero de vapor fino: poca densidad, sin borde, con luz por dentro. Para polvo, humo y estelas.
export function vaho(THREE, r, lado = 300) { return cumulos(THREE, r, lado, true); }
export function cumulos(THREE, r, lado = 420, fino = false) {
  const rt = new THREE.WebGLRenderTarget(lado * 3, lado * 2, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), e = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  e.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, defines: fino ? { FINO: 1, GRUESO: "0.085", SOMBRA: "0.17" } : { GRUESO: "1.0", SOMBRA: "0.36" }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `varying vec2 v;float sm;${RUIDO}
    float h1(float n){return fract(sin(n*127.1+sm*31.7)*43758.5);}
    float cu(vec3 p){float d=9.;for(int i=0;i<9;i++){float n=float(i),x=(n/8.-.5)*1.36+(h1(n)-.5)*.16,R=mix(.40,.17,pow(abs(x)/.72,1.3))*(.8+.45*h1(n+3.));vec3 q=p-vec3(x,-.24+R*.72+h1(n+7.)*.14*(1.-abs(x)),(h1(n+5.)-.5)*.42);d=min(d,length(q)-R);}return d;}
    float den(vec3 p){
#ifdef FINO
float R=length(p*vec3(1.,1.12,1.));if(R>.98)return 0.;vec3 w=p*2.3+sm*7.;w+=1.3*vec3(vz(w+3.),vz(w+9.),vz(w+17.));float m=vz(w)*.5+vz(w*2.1+5.)*.3+vz(w*4.6)*.2;return smoothstep(.0,.55,(1.-R)*.85+(m-.63)*3.1)*smoothstep(.98,.45,R);
#else
float d=cu(p);if(d>.16)return 0.;float n=vz(p*6.+sm*5.)*.55+vz(p*13.+sm)*.28+vz(p*28.)*.14;d+=(n-.42)*.25;return smoothstep(.045,-.12,d)*smoothstep(-.50,-.22,p.y+n*.09);
#endif
}
    void main(){vec2 g=v*vec2(3.,2.),k=floor(g);sm=k.x+k.y*3.+1.;vec2 q=(fract(g)*2.-1.)*vec2(1.02,.80);q.y+=.02;vec3 o=vec3(q,1.1),L=normalize(vec3(-.5,.8,.45));float T=1.,s=hz(vec3(gl_FragCoord.xy,3.))*.045;vec3 C=vec3(0.);
      for(int i=0;i<46;i++){vec3 p=o-vec3(0.,0.,s);float d=den(p);if(d>.01){float l=0.;for(int j=1;j<5;j++)l+=den(p+L*float(j*j)*.028)*float(j);float lu=exp(-l*SOMBRA),po=1.-exp(-d*2.);vec3 som=mix(vec3(.40,.50,.80),vec3(.66,.74,.98),smoothstep(-.4,.5,p.y));
#ifdef FINO
som=vec3(.62,.63,.70);
#endif
vec3 col=som*.62+vec3(.78,.66,.46)*lu*(.5+.5*po);float a=1.-exp(-d*GRUESO);C+=T*a*col;T*=1.-a;if(T<.02)break;}s+=.045;if(s>2.1)break;}
      float A=1.-T;vec2 b=abs(fract(g)*2.-1.);A*=smoothstep(1.,.93,max(b.x,b.y));gl_FragColor=vec4(C/max(1.-T,.001),A);}` })));
  const pinta = r.__de || r.render, antes = r.getRenderTarget(); r.setRenderTarget(rt); pinta.call(r, e, c); r.setRenderTarget(antes); rt.texture.anisotropy = 4; return rt.texture;
}
export function banco(THREE, mapa, N) {
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), b = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute("sitio", a); g.setAttribute("dato", b); g.instanceCount = 0; a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: mapa }, sol: { value: new THREE.Color(1.0, 0.98, 0.94) } }, vertexShader: "attribute vec4 sitio,dato;varying vec2 v;varying vec3 w;void main(){float s=sin(dato.w),c=cos(dato.w);vec2 q=position.xy*sitio.w*vec2(1.,.8);q=mat2(c,s,-s,c)*q;vec4 p=modelViewMatrix*vec4(sitio.xyz,1.);w=vec3(dato.y,dato.z,-p.z);p.xy+=q;float k=dato.x;v=(uv+vec2(mod(k,3.),floor(k/3.)))/vec2(3.,2.);gl_Position=projectionMatrix*p;}", fragmentShader: "uniform sampler2D m;uniform vec3 sol;varying vec2 v;varying vec3 w;void main(){vec4 c=texture2D(m,v);float a=c.a*w.x*smoothstep(.9,2.6,w.z);vec3 k=mix(c.rgb*sol,vec3(1.,.80,.46)*(.45+c.rgb*.62),w.y);gl_FragColor=vec4(k,a);\n#include <colorspace_fragment>\n}" })); o.frustumCulled = false; o.renderOrder = 88; const p = new THREE.Vector3();
  return { o, pinta(l, C) { for (const n of l) n.d = p.set(n.x, n.y, n.z).applyMatrix4(C.matrixWorldInverse).z; l = l.filter((n) => n.op > 0.004 && n.d < -1).sort((x, y) => x.d - y.d).slice(-N); l.forEach((n, i) => { a.setXYZW(i, n.x, n.y, n.z, n.e); b.setXYZW(i, n.k, n.op, n.c, n.g); }); g.instanceCount = l.length; a.needsUpdate = b.needsUpdate = true; } };
}
export function nubeMagica(THREE, { orden = 94, delante = 104, talla = 1 } = {}) {
  const g = new THREE.Group(), u = { T: { value: 0 }, nace: { value: 0 }, pisa: { value: 0 }, lado: { value: 0 }, ojo: { value: new THREE.Vector3() }, corte: { value: -9 }, desh: { value: 0 } }, FS = `uniform float T,nace,pisa,lado,corte,desh;uniform vec3 ojo;varying vec3 P;${RUIDO}
    float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
    float gr;vec4 bo(int i){if(i==0)return vec4(0.,-.05,0.,.50);if(i==1)return vec4(-.56,-.03,.10,.40);if(i==2)return vec4(.58,-.02,.08,.41);if(i==3)return vec4(-.30,-.10,.42,.34);if(i==4)return vec4(.30,-.12,.44,.35);if(i==5)return vec4(-.98,-.10,.02,.27);if(i==6)return vec4(1.0,-.09,.0,.28);if(i==7)return vec4(-.34,.02,-.38,.36);if(i==8)return vec4(.40,.0,-.36,.36);if(i==9)return vec4(0.,-.24,.50,.24);return vec4(1.34,-.13,-.02,.16);}
    float f(vec3 p){float d=9.;gr=0.;float mj=9.;for(int i=0;i<11;i++){vec4 b=bo(i);float n=float(i),e=smoothstep(n*.05,n*.05+.5,nace)*(1.+.05*sin(T*2.6+n*1.7));if(e<.02)continue;b.x+=lado*-.34*abs(b.x)*sign(lado)*sign(b.x)*.5-lado*b.y*.3;b.x*=1.+abs(lado)*.16;b.xyz*=mix(.25,1.,e);b.y+=.035*sin(T*3.1+n*2.1);b.w*=e;vec3 q=p-b.xyz;float r=length(q),s=r-b.w;if(i!=0&&i!=7&&i!=8&&q.z>-.12){vec2 z=q.xy;float R=length(z)/b.w,sg=b.x<0.?-1.:1.,fa=atan(z.y,z.x*sg)+7.2*R+n;float ra=pow(.5+.5*cos(fa),6.)*smoothstep(1.02,.80,R)*smoothstep(.04,.16,R);s+=.040*ra;if(s<mj){mj=s;gr=ra;}}else if(s<mj){mj=s;gr=0.;}d=sm(d,s,.10);}
      d+=.10*pisa*exp(-dot(p.xz,p.xz)*7.)*smoothstep(-.1,.4,p.y);d-=desh*.07*vz(p*3.+vec3(0.,-T,0.));return d;}
    void main(){vec3 d=normalize(P-ojo),o=P;float t=0.,c=1.,mn=9.;bool si=false;for(int i=0;i<44;i++){vec3 p=o+d*t;c=f(p);mn=min(mn,c);if(c<.005){si=true;break;}t+=max(c*.86,.006);if(t>4.4)break;}
      vec3 p=o+d*t;if(p.z<corte)discard;float a=si?1.:smoothstep(.030,.0,mn);if(a<.02||(corte>-5.&&!si))discard;f(p);float G=gr;vec2 e=vec2(.02,-.02);vec3 n=normalize(e.xyy*f(p+e.xyy)+e.yyx*f(p+e.yyx)+e.yxy*f(p+e.yxy)+e.xxx*f(p+e.xxx));
      vec3 L=normalize(vec3(-.5,.8,.5));float l=clamp(dot(n,L)*.5+.5,0.,1.),ao=clamp(.35+f(p+n*.16)/.16*.65,0.,1.),bo2=clamp(.6+.4*n.y,0.,1.),fr=pow(1.-clamp(dot(n,-d),0.,1.),2.4);
      vec3 k=mix(vec3(.62,.27,.05),vec3(1.,.62,.17),smoothstep(.12,.58,l*ao));k=mix(k,vec3(1.,.90,.62),smoothstep(.55,1.,l*ao));k*=.72+.28*bo2;k=mix(k,vec3(.78,.36,.05),G*.7);k+=vec3(1.,.80,.42)*fr*.42+pow(max(dot(reflect(d,n),L),0.),18.)*vec3(1.,.95,.8)*.16;k*=.93+.14*vz(p*22.+T*.4);gl_FragColor=vec4(pow(k,vec3(1.75)),a*smoothstep(0.,.12,nace)*(1.-smoothstep(vz(P*2.2+vec3(0.,-T*.8,0.))*.55,.45+vz(P*2.2+vec3(0.,-T*.8,0.))*.55,desh)));
      #include <colorspace_fragment>
      }`, geo = new THREE.BoxGeometry(3.5, 1.6, 2.0), VS = "varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", H = new THREE.Vector3();
  const caja = (corte, ord) => { const o = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, corte: { value: corte } }, vertexShader: VS, fragmentShader: FS })); o.renderOrder = ord; o.frustumCulled = false; g.add(o); return o; }, tras = caja(-9, orden); caja(0.2, delante); g.scale.setScalar(talla);
  return { g, u, pinta({ T, nace, pisa = 0, lado = 0, giro = 0, deshace = 0, camara, fi }) { u.T.value = T; u.nace.value = nace; u.pisa.value = pisa; u.lado.value = lado; u.desh.value = deshace; if (fi !== undefined) g.rotation.set(0, fi + Math.PI / 2, giro); g.updateMatrixWorld(true); u.ojo.value.copy(tras.worldToLocal(H.copy(camara.position))); } };
}
