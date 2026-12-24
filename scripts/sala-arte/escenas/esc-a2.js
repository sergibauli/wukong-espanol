import {T,R,semilla,cielo,agua,niebla} from './motor.js';
import * as P from './piezas.js';const {V,mat,une,caja,cil}=P;
export default function({movil,frente}){semilla(11);
 niebla({alto:9,base:.0012,baja:.0085,color:'#2a2a6e',luz:'#c0567a',dir:[.05,.02,-1],exp:3,gan:.55});
 const s=new T.Scene();s.fog=new T.FogExp2(0,0);
 const cam=new T.PerspectiveCamera(movil?46:34,1,.3,1500);cam.position.set(0,2.6,20);
 const oro=mat('#d9a040',{metalness:.85,roughness:.32});
 const F=[];
 if(!frente){
 s.add(cielo(`float y=max(r.y,0.);c=mix(C(196.,86.,112.),C(66.,46.,128.),smoothstep(0.,.16,y));c=mix(c,C(18.,24.,80.),smoothstep(.12,.42,y));c*=.75;
 float n=fbm(vec2(r.x/max(r.y+.12,.05)*1.3,1./(r.y+.12)*1.1));c+=C(170.,90.,140.)*.35*smoothstep(.45,.85,n)*smoothstep(.0,.12,y)*(1.-smoothstep(.2,.5,y));
 vec3 m=normalize(vec3(${movil?'.115,.30':'.045,.212'},-1.));float a=acos(clamp(dot(r,m),-1.,1.));float R0=${movil?'.047':'.047'};float disc=smoothstep(R0,R0-.0016,a);vec2 q=(r.xy-m.xy)/R0;float mar=fbm(q*1.6+7.);vec3 mo=mix(C(255.,232.,190.),C(236.,178.,128.),smoothstep(.42,.7,mar)*.75);c=mix(c,mo*1.12,disc);c+=C(255.,180.,140.)*(.32*exp(-max(a-R0,0.)*16.)+.10*exp(-a*4.));
 vec2 sp=vec2(atan(r.x,-r.z),r.y)*90.;vec2 g=floor(sp);float st=h21(g);vec2 pp=fract(sp)-.5-.6*(vec2(h21(g+7.),h21(g+13.))-.5);c+=vec3(1.,.92,.9)*step(.93,h21(g*1.37+41.7))*smoothstep(.085,.0,length(pp))*smoothstep(.1,.28,y)*(1.-disc)*(.3+1.4*h21(g*.71+3.));`));
 // montes lejanos
 for(let k=0;k<3;k++){const p=[],W=420,n=160,z=-150-k*70;const sh=new T.Shape();sh.moveTo(-W,-5);for(let i=0;i<=n;i++){const x=-W+i*2*W/n;sh.lineTo(x,(10+k*13)*(.35+1.3*P.fbm(x*.014+k*9,k*3.1,5)))}sh.lineTo(W,-5);const m=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:['#241f56','#3a2c6c','#5c3c7c'][k],fog:true}));m.position.z=z;s.add(m)}
 // casas
 const tex=P.celosia('#ffb860','#5a1512',3),tex2=P.celosia('#ff9a48','#3c0e12',4);
 const mt=mat('#33406e',{roughness:.42,metalness:.1}),mc=mat('#46558a',{roughness:.4}),mb=mat('#c98a3c',{metalness:.6,roughness:.4}),rojo=mat('#a8241c',{roughness:.5}),verde=mat('#1f6a62',{roughness:.6}),piedra=mat('#6a5f78',{roughness:.9});
 const C=(x,z,ry,o)=>{const g=P.pabellon({mt,mc,mb,rojo,verde,piedra,tex:R()>.5?tex:tex2,luz:1.25,...o});g.position.set(x,.5,z);g.rotation.y=ry;s.add(g);return g};
 const e=movil?.62:1;
 C(-15.2*e-(movil?.6:0),-16,.42,{W:7.6,D:6.4,pisos:3,h:2.9,Hr:2.7});C(15.6*e+(movil?1:0),-19,-.42,{W:8,D:6.6,pisos:3,h:3.1,Hr:2.8});
 C(-22,-34,.3,{W:11,D:7,pisos:2,h:3});C(22,-38,-.3,{W:12,D:7,pisos:2,h:3});C(-10,-44,.12,{W:9,D:6,pisos:2,h:2.7,luz:1.5});C(10.5,-50,-.1,{W:9,D:6.4,pisos:3,h:2.6,luz:1.5});C(-17,-66,.1,{W:12,D:7,pisos:2,h:3,luz:1.7});C(20,-70,-.1,{W:12,D:7,pisos:3,h:3,luz:1.7});C(-3.5,-86,0,{W:13,D:8,pisos:3,h:3.3,Hr:3.2,luz:1.8});
 // muelles
 const mu=[];for(const q of [-1,1]){mu.push(caja(60,1,120,q*(39.4*(movil?.92:1)),0,-78));for(let i=0;i<60;i++)mu.push(caja(.18,.8,.18,q*(9.7*(movil?.9:1)),.85,-20-i*1.6));mu.push(caja(.14,.12,96,q*(9.7*(movil?.9:1)),1.25,-67),caja(.1,.08,96,q*(9.7*(movil?.9:1)),.9,-67))}s.add(une(mu,piedra));
 // puente de arco
 {const sh=new T.Shape();const L=11;sh.moveTo(-L,-.5);sh.quadraticCurveTo(0,6.4,L,-.5);sh.lineTo(L-3,-.5);sh.quadraticCurveTo(0,4.6,-L+3,-.5);const g=new T.ExtrudeGeometry(sh,{depth:3.4,bevelEnabled:false,curveSegments:40});g.translate(0,.2,-58);s.add(une([g],rojo));const b=[];for(let i=-13;i<=13;i++){const x=i*.72,t=x/L;const y=-.5+(1-t*t)*3.45+.3;b.push(cil(.07,.07,.9,x,y+.4,-54.7,6),cil(.07,.07,.9,x,y+.4,-58,6))}const pr=[],pl=[];for(let i=-14;i<=14;i++){const x=i*.7,t=x/L,y=-.5+(1-t*t)*3.45+1.1;pr.push(V(x,y,-54.7))}b.push(P.tubo(pr,.09,6));s.add(une(b,rojo))}
 // farolillos
 const gf=P.geoFarol(28,12),gcap=cil(.45,.45,.16,0,.84,0,10),gc2=cil(.45,.45,.16,0,-.84,0,10),gb=cil(.05,.12,.9,0,-1.4,0,6);
 const L=[];const cuerdas=[];
 const hilo=(a,b,n,caida,r)=>{const pt=[];for(let i=0;i<=24;i++){const t=i/24;pt.push(a.clone().lerp(b,t).add(V(0,-caida*4*t*(1-t),0)))}cuerdas.push(P.tubo(pt,.03,4));for(let i=1;i<n;i++){const t=i/n;const q=a.clone().lerp(b,t).add(V(0,-caida*4*t*(1-t)-r*1.25,0));L.push([q,r*(1+R(-.12,.12))])}};
 hilo(V(-11,11.6,-18),V(11.4,12,-21),9,2.3,.5);hilo(V(-10,9.4,-36),V(12,10,-38),12,1.7,.42);hilo(V(-11,9,-50),V(11,9.4,-52),14,1.4,.4);hilo(V(-14,11,-68),V(16,11,-70),18,1.6,.45);
 for(const q of [-1,1])for(let i=0;i<14;i++){const x=q*(9.9*(movil?.9:1)),z=-19-i*4.6;L.push([V(x,3.1,z),.42]);cuerdas.push(cil(.05,.06,4,x+q*.3,2.5,z,5),caja(.7,.06,.06,x+q*.05,4.0,z))}
 for(const [x,z,y] of [[-11.4,-12.6,4],[-13.2,-12,4],[-15,-11.6,4],[11.8,-15,4.2],[13.8,-14.6,4.2],[15.8,-14.2,4.2],[-11.8,-12.8,7.6],[-14.4,-12.2,7.6],[12.3,-15.2,8],[15,-14.8,8]])L.push([V(x*e,y,z),.5]);
 const mf=P.matFarol({g:2.0,lob:12});const im=new T.InstancedMesh(gf,mf,L.length),ic=new T.InstancedMesh(P.une([gcap,gc2,gb],oro).geometry,oro,L.length);const m4=new T.Matrix4();L.forEach(([p,r],i)=>{m4.compose(p,new T.Quaternion(),V(r,r,r));im.setMatrixAt(i,m4);ic.setMatrixAt(i,m4)});im.frustumCulled=ic.frustumCulled=false;s.add(im,ic,une(cuerdas,mat('#2a1420')));
 // farolillos de río (loto)
 const pet=[],luzr=[];for(let i=0;i<70;i++){const z=R(9,-46),w=Math.min(8.6,(24-z)*(movil?.17:.34));const x=R(-w,w);const k=.16+R(.06);for(let j=0;j<8;j++){const g=new T.SphereGeometry(k,8,6);g.scale(.5,.95,.16);g.rotateX(.62);g.translate(0,k*.55,k*.72);g.rotateY(j*.785+i);g.translate(x,.02,z);pet.push(g)}const b=new T.SphereGeometry(k*.42,10,8);b.scale(1,1.5,1);b.translate(x,k*.85,z);luzr.push(b)}
 s.add(une(pet,mat('#ff8a7a',{emissive:'#ff4a28',emissiveIntensity:.85,side:T.DoubleSide,roughness:.6}),{c:false}));{const m=une(luzr,new T.MeshBasicMaterial({color:new T.Color(5,3,1.2),fog:false}),{c:false});s.add(m)}
 // barca
 {const g=new T.Group();const q=[];const h=new T.SphereGeometry(1,32,12,0,6.283,Math.PI/2,Math.PI/2);h.scale(4.2,.85,1.05);const p=h.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)+Math.pow(Math.abs(x)/4.2,3)*.9)}h.computeVertexNormals();const mm=mat('#5a2a20',{side:T.DoubleSide});g.add(une([h,caja(5,.06,1.6,0,-.1,0)],mm));const t=[];for(const x of [-1.4,1.4])for(const z of [-.7,.7])t.push(cil(.05,.05,1.7,x,.75,z,6));g.add(une(t,rojo));const c=new T.CylinderGeometry(1.05,1.05,3.6,24,1,true,Math.PI/2,Math.PI);c.rotateX(0);c.rotateZ(Math.PI/2);c.scale(1,.62,1);c.translate(0,1.5,0);g.add(une([c],mat('#7a4a2a',{side:T.DoubleSide})));const f=P.farol(.3,{oro,mf:P.matFarol({g:2.4}),cuerda:.4,borla:false});f.position.set(2.3,1.3,0);g.add(f);g.position.set(movil?2.6:5.1,.35,movil?-14:-13);g.rotation.y=.5;s.add(g)}
 const w=agua({tinte:[.012,.014,.05],fuerza:1.15,brillo:.92});s.add(w);
 for(const [x,y,z,i] of [[-9,4,-10,60],[9.6,4.4,-12,60],[-9,4,-32,70],[9,4,-36,70],[0,7,-30,60],[0,6,-56,90]]){const l=new T.PointLight('#ff7a30',i,26,1.8);l.position.set(x*(movil?.8:1),y,z);s.add(l)}
 }else{ // primer plano, con alfa
  const mf=P.matFarol({g:1.55,alto:'#ffd88a',medio:'#f5571a',bajo:'#9c1208'});
  const f=P.farol(1,{oro,mf,cuerda:8});F.push(f);s.add(f);cam.position.set(0,0,8.2);cam.fov=30;}
 return {scene:s,cam,mira:frente?[0,0,0]:(movil?[0,5.0,-20]:[0,3.1,-20]),foco:frente?8.2:41,apertura:frente?0:.11,luz:{dir:frente?[.6,.8,.8]:[.12,.34,-1],color:frente?'#ffe2c0':'#ffb8a0',int:frente?2.2:1.5,blando:.05,ext:frente?6:60,foco:frente?[0,0,0]:[0,4,-30]},
  cielo:d=>frente?[.35,.3,.45]:[.085+.05*Math.max(0,-d.z),.08,.21],expo:1.12,bloom:.75,umbral:.8,sat:1.05,vineta:.3}}
