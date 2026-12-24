import {T,R,semilla,cielo,agua,niebla} from './motor.js';
import * as P from './piezas.js';const {V,mat,une,caja,cil}=P;
export default function({movil,frente}){semilla(41);const S=[-.95,.42,.55];
 niebla({alto:14,base:.0012,baja:.0035,color:'#7a5a9a',luz:'#f0a070',dir:[-.5,.05,-1],exp:3,gan:.75});
 const s=new T.Scene();s.fog=new T.FogExp2(0,0);const cam=new T.PerspectiveCamera(movil?46:32,1,.2,1500);cam.position.set(0,4.2,34);
 const teja=mat('#e39a1e',{roughness:.3,metalness:.12}),cab=mat('#f0ab2c',{roughness:.28,metalness:.15}),oro=mat('#e8b45a',{metalness:.85,roughness:.3}),rojo=mat('#a3201c',{roughness:.42}),verde=mat('#1d6f78',{roughness:.5}),mar=mat('#efe6da',{roughness:.6});
 if(!frente){
 s.add(cielo(`float y=max(r.y,0.);c=mix(C(255.,176.,112.),C(196.,96.,140.),smoothstep(0.,.13,y));c=mix(c,C(84.,58.,150.),smoothstep(.1,.28,y));c=mix(c,C(34.,30.,96.),smoothstep(.26,.6,y));float n=fbm(vec2(r.x*2.2+4.,r.y*13.));float n2=fbm(vec2(r.x*5.,r.y*30.)+9.);float nb=smoothstep(.46,.78,n+.18*(n2-.5));vec3 k=mix(C(255.,150.,110.),C(214.,110.,160.),smoothstep(.05,.3,y));c=mix(c,k*1.15,nb*.8*smoothstep(.0,.05,y));c+=C(255.,150.,90.)*.35*exp(-acos(clamp(dot(r,normalize(vec3(-.6,.03,-1.))),-1.,1.))*3.);`));
 const tex=P.celosia('#ffc27a','#8a1c16',4);const O={mt:teja,mc:cab,mb:oro,rojo,verde,piedra:mar,tex,luz:.95};
 const k=movil?.55:1;
 // terrazas de mármol de tres gradas con balaustrada
 const ter=[],bal=[];const tz=(w,d,y,h,z)=>{ter.push(caja(w,h,d,0,y+h/2,z),caja(w+.5,.18,d+.5,0,y+h-.05,z));const n=Math.round(w/1.15);for(let i=0;i<=n;i++){const x=-w/2+i*w/n;if(Math.abs(x)<3.1)continue;bal.push(cil(.1,.1,1.15,x,y+h+.55,z+d/2-.1,8));const c=new T.SphereGeometry(.14,8,6);c.scale(1,1.5,1);c.translate(x,y+h+1.2,z+d/2-.1);bal.push(c);if(i<n&&Math.abs(x+w/n)>3.05)bal.push(caja(w/n-.2,.55,.09,x+w/n/2,y+h+.38,z+d/2-.1),caja(w/n-.1,.1,.12,x+w/n/2,y+h+.84,z+d/2-.1))}};
 tz(58,40,0,1.5,-58);tz(50,34,1.5,1.5,-58);tz(42,28,3,1.5,-58);for(let i=0;i<22;i++)ter.push(caja(5.6,.21,.5,0,i*.205+.1,-27.6-i*.46-1.0+0));
 // rampa: escalera al frente
 for(let i=0;i<22;i++)ter.push(caja(5.8,.205*(i+1),.42,0,.1025*(i+1),-29+(-i)*.42+9));
 s.add(une(ter,mar),une(bal,mar));
 const T1=P.pabellon({...O,W:30,D:13,pisos:2,h:5,Hr:5.4,vano:2.7,red:.86,paso:.5,alza:1.3,baranda:false,base:0});T1.position.set(0,4.5,-60);s.add(T1);
 // cartela
 {const c=document.createElement('canvas');c.width=128;c.height=200;const x=c.getContext('2d');x.fillStyle='#17306e';x.fillRect(0,0,128,200);x.strokeStyle='#e8b45a';x.lineWidth=12;x.strokeRect(6,6,116,188);x.fillStyle='#ffd77a';x.font='62px "WenQuanYi Zen Hei"';x.textAlign='center';x.fillText('太和',64,86,110);x.fillText('殿',64,156);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.BoxGeometry(1.5,2.3,.2),mat('#fff',{map:t}));m.position.set(0,13.1,-52.6);m.rotation.x=.18;s.add(m)}
 // pabellones laterales y galerías
 for(const q of [-1,1]){const a=P.pabellon({...O,W:8,D:8,pisos:2,h:3.6,Hr:3.8,vano:2,base:1.6,alza:1.1});a.position.set(q*(20.5*k+(movil?.2:0)),0,-16);a.rotation.y=-q*.12;s.add(a);
  const b=P.pabellon({...O,W:22,D:6,pisos:1,h:3.4,Hr:2.8,base:1.2});b.position.set(q*(27*k+3),0,-34);b.rotation.y=q*Math.PI/2*-1;s.add(b);const c=P.pabellon({...O,W:12,D:8,pisos:2,h:3.8,Hr:3.4,base:2});c.position.set(q*(37*k+4),0,-66);s.add(c)}
 for(const [x,z,w] of [[-26,-105,20],[24,-110,20],[0,-125,26]]){const c=P.pabellon({...O,W:w,D:9,pisos:2,h:4.4,Hr:4.4,base:4});c.position.set(x,0,z);s.add(c)}
 // patio: losas mojadas
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=150+R(38)|0;x.fillStyle=`rgb(${v},${v-8},${v-14})`;x.fillRect(i*64,j*64,64,64);x.strokeStyle='rgba(50,40,60,.55)';x.lineWidth=2.4;x.strokeRect(i*64,j*64,64,64)}const tt=new T.CanvasTexture(c);tt.colorSpace=T.SRGBColorSpace;tt.wrapS=tt.wrapT=T.RepeatWrapping;tt.repeat.set(26,26);tt.anisotropy=8;const pg=new T.PlaneGeometry(300,300);const su=new T.Mesh(pg,mat('#d9cfd0',{map:tt,roughness:.75,transparent:true,opacity:.62}));su.rotation.x=-Math.PI/2;su.position.set(0,.03,-60);su.receiveShadow=true;s.add(su);const w=agua({tinte:[.12,.09,.16],fuerza:.12,brillo:.95});s.add(w);
 // incensarios de bronce y faroles de piedra
 for(const q of [-1,1])for(const [x,z] of [[7.4,6],[7.4,-4],[7.4,-14]]){const g=new T.LatheGeometry([[0,0],[.75,0],[.8,.15],[.5,.3],[.42,.55],[.8,.95],[.95,1.4],[.85,1.75],[1,1.82],[1,1.95],[.4,2.1],[.36,2.3],[.75,2.55],[.62,2.9],[.2,3.15],[.12,3.35],[.18,3.45],[0,3.6]].map(p=>new T.Vector2(...p)),30);g.translate(q*x*(movil?.55:1),0,z);s.add(une([g],mat('#8a6a34',{metalness:.8,roughness:.42})))}
 for(const [x,y,z] of [[-14,4,-10],[14,4,-10],[0,11,-48],[-12,11,-48],[12,11,-48]]){const l=new T.PointLight('#ffa050',55,30,1.8);l.position.set(x*(movil?.7:1),y,z);s.add(l)}
 }else{cam.position.set(0,0,10);cam.fov=32;
  // esquina de alero con campanilla
  const t=P.tejado({W:9,D:7,RL:3,H:2.6,alza:1.0,paso:.3,mt:teja,mc:cab,mb:oro});t.position.set(-6.1,1.9,-3.6);t.rotation.y=-.35;s.add(t);
  const g=new T.Group();const b=new T.LatheGeometry([[0,.62],[.1,.6],[.2,.5],[.26,.25],[.3,.05],[.4,-.06],[.37,-.08],[.27,0],[0,.3]].map(p=>new T.Vector2(...p)),36);g.add(une([b,cil(.015,.015,.5,0,.85,0,6),cil(.012,.012,.5,0,-.2,0,6),caja(.26,.34,.02,0,-.6,0)],oro));g.position.set(-1.62,1.0,-.9);g.scale.setScalar(.8);s.add(g)}
 return {scene:s,cam,mira:frente?[0,0,0]:(movil?[0,11.6,-60]:[0,9.2,-60]),foco:frente?11:78,apertura:frente?.03:.10,luz:{dir:frente?[-.4,.7,.8]:S,color:'#ffbe82',int:frente?3.6:5,blando:.05,ext:frente?8:70,foco:[0,frente?0:6,frente?0:-45]},cielo:d=>[.30,.24,.44],expo:.95,bloom:.35,umbral:1.3,sat:1.06,vineta:.22}}
