import {T,R,semilla,cielo,agua,niebla} from './motor.js';
import * as P from './piezas.js';import {matHoja,geoHoja,perfilCana,matCana,ramas} from './bambu.js';const {V,mat,une,caja,cil}=P;
export default function({movil,frente}){semilla(23);const S=[-.34,.42,-1];
 niebla({alto:16,base:.004,baja:.014,color:'#a9d3a6',luz:'#fff0b4',dir:S,exp:4,gan:.95});
 const s=new T.Scene();s.fog=new T.FogExp2(0,0);const cam=new T.PerspectiveCamera(movil?48:36,1,.2,1500);cam.position.set(0,2.3,16);
 const hojas=[],GH=geoHoja();
 const canas=(lista,radio)=>{const im=new T.InstancedMesh(new T.LatheGeometry(perfilCana(1,26),frente?64:22),matCana(),lista.length);const m=new T.Matrix4(),q=new T.Quaternion();lista.forEach((c,i)=>{q.setFromEuler(new T.Euler(c.iz||0,R(6),c.ix||0));const k=c.r;m.compose(V(c.x,c.y||-.3,c.z),q,V(k,1,k));im.setMatrixAt(i,m);im.setColorAt(i,new T.Color().setHSL(.255+R(-.03,.035),R(.38,.55),R(.30,.42)))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;return im};
 if(!frente){
 s.add(cielo(`float y=max(r.y,0.);c=mix(C(238.,246.,206.),C(150.,206.,176.),smoothstep(0.,.5,y));vec3 m=normalize(vec3(${S.join(',')}));float a=acos(clamp(dot(r,m),-1.,1.));c+=C(255.,238.,170.)*(1.5*exp(-a*7.)+.5*exp(-a*2.5));c+=C(255.,250.,230.)*4.*smoothstep(.05,.03,a);`));
 const L=[];const k=movil?.62:1;
 // calle central despejada: troncos a los lados
 for(const [x,z,r] of [[-6.1,3.5,.24],[-7.6,1,.2],[-5.2,-2,.17],[-8.8,-1,.2],[6.3,3,.25],[7.7,.5,.19],[5.4,-3,.16],[9,-2,.21],[-6.7,-5,.17],[7,-6,.17]])L.push({x:x*k,z,r:r*.95,ix:R(-.03,.03),iz:R(-.02,.02)});
 for(let i=0;i<150;i++){const z=-7-Math.pow(R(),1.2)*62;const w=6+(-z)*.55;let x=R(-w,w)*1.35;const claro=2.2+(-z)*.10;if(Math.abs(x-(z*.02))<claro*(movil?.8:1))x+=Math.sign(x||1)*claro;L.push({x,z,r:R(.10,.19),ix:R(-.05,.05),iz:R(-.04,.04)})}
 s.add(canas(L,1));
 for(const c of L){const n=c.z>-12?26:13;for(let i=0;i<n;i++){const y=c.z>-3?R(5.2,14):R(4.2,17);ramas(hojas,c.x-(c.ix||0)*y,y,c.z+(c.iz||0)*y,R(.7,1.05),R(6.28),c.z>-20?8:6)}}
 // sotobosque
 for(let i=0;i<260;i++){const z=R(5,-40),q=Math.sign(R(-1,1)),x=q*(R(3.2,9)+(-z)*.16)*(movil?.75:1);ramas(hojas,x,R(.05,.5),z,R(.35,.6),R(6.28),6)}
 // suelo y senda de losas
 const sg=new T.PlaneGeometry(160,120,160,120);sg.rotateX(-Math.PI/2);const p=sg.attributes.position,col=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-40;const b=Math.min(1,Math.max(0,(Math.abs(x)-2.6)/4));p.setY(i,-.12+b*(.35+1.2*P.fbm(x*.22,z*.22,4))+Math.max(0,Math.abs(x)-16)*.1);const n=P.fbm(x*.9+5,z*.9,4);const c=new T.Color('#3f6b2c').lerp(new T.Color('#8ba24a'),n);col.push(c.r,c.g,c.b)}sg.setAttribute('color',new T.Float32BufferAttribute(col,3));sg.computeVertexNormals();const su=new T.Mesh(sg,mat('#fff',{vertexColors:true,roughness:.95}));su.position.z=-40;su.receiveShadow=true;s.add(su);
 const lo=[];for(let i=0;i<46;i++){const z=13-i*1.15;const g=new T.CylinderGeometry(1,1.04,.16,9);const pp=g.attributes.position;for(let j=0;j<pp.count;j++){const a=Math.atan2(pp.getZ(j),pp.getX(j));const f=1+.13*Math.sin(a*3+i)+.08*Math.sin(a*5+i*2);pp.setX(j,pp.getX(j)*f);pp.setZ(j,pp.getZ(j)*f)}g.computeVertexNormals();g.scale(R(.75,1),1,.46);g.rotateY(R(-.2,.2));g.translate(Math.sin(i*.33)*.55+(i%2?.35:-.35)*.6,.0,z);lo.push(g)}s.add(une(lo,mat('#a9ab96',{roughness:.85})));
 // pabellón al fondo
 const tex=P.celosia('#ffe2a0','#7a2a1c',3);const g=P.pabellon({W:5,D:5,pisos:2,h:2.5,Hr:2.3,luz:.55,tex,mt:mat('#2f8a72',{roughness:.35}),mc:mat('#3f9c80',{roughness:.35}),mb:mat('#d6a04a',{metalness:.5,roughness:.4}),rojo:mat('#c03a26',{roughness:.5}),verde:mat('#2b7d6c'),piedra:mat('#cfcdb8')});g.position.set(movil?.4:2.6,.1,-27);g.rotation.y=-.3;s.add(g);
 }else{ // rama de primer plano
  cam.position.set(0,0,10);cam.fov=32;
  const tr=[];for(let j=0;j<7;j++){const a=R(-.5,.5)-.55,x=-3.2+j*.35,y=2.9-j*.1;ramas(hojas,x,y,R(-.6,.6),1.15,a*1.0+.3,9)}
  for(let j=0;j<5;j++)ramas(hojas,-3.4+j*.1,2.2-j*.55,R(-.5,.5),1.0,R(-.4,.7),8);
  tr.push(P.tubo([V(-4.2,2.2,0),V(-2.6,2.85,0),V(-.9,2.75,.1),V(.3,2.2,.1)],.028,6),P.tubo([V(-4,.8,0),V(-3,1.9,0),V(-2,2,.1),V(-1.2,1.5,.1)],.022,6));s.add(une(tr,mat('#6f8f3c')));
 }
 const im=new T.InstancedMesh(GH,matHoja(),hojas.length);hojas.forEach((m,i)=>{im.setMatrixAt(i,m);im.setColorAt(i,new T.Color().setHSL(.25+R(-.035,.03),R(.45,.7),R(.36,.62)))});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;s.add(im);
 return {scene:s,cam,mira:frente?[0,0,0]:[0,movil?5.2:4.0,-20],foco:frente?10:24,apertura:frente?.1:.075,luz:{dir:frente?[-.5,.9,-.35]:S,color:'#fff0c0',int:frente?4.5:6,blando:.05,ext:frente?7:44,foco:[0,frente?0:5,frente?0:-18]},cielo:d=>[.50,.66,.50],expo:.88,bloom:.4,umbral:1.4,rayos:frente?0:.55,sol:movil?[.2,.98]:[.27,1.02],sat:1.1,contraste:1.45,vineta:.12}}
