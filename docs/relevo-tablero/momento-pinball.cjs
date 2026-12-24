// Fotogramas del momento a tiempo controlado: node momento.cjs SALIDA tam acierto|mayor|fallo t1,t2…
const { chromium } = require("/opt/node-tools/node_modules/playwright"); const fs=require("fs");
const [out,t="movil",que="acierto",ts="80,300,520,760,1000,1400",pre="momento"]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const T={pc:[1440,900,0],tableta:[820,1180,1],movil:[390,844,1],tumbado:[844,390,1],mini:[360,640,1]};
(async()=>{const nav=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const [width,height,tac]=T[t];
const c=await nav.newContext({viewport:{width,height},hasTouch:!!tac,isMobile:!!tac});
await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));
 // reloj propio: temporizadores, rAF y performance.now avanzan solo cuando se les dice
 window.__reloj=()=>{let ya=performance.now(),id=1;const q=new Map(),raf=new Map(),r0=window.requestAnimationFrame.bind(window);performance.now=()=>ya;
  window.setTimeout=(f,ms=0)=>{q.set(++id,{f,t:ya+ms});return id};window.clearTimeout=i=>q.delete(i);window.requestAnimationFrame=f=>{raf.set(++id,f);return id};window.cancelAnimationFrame=i=>raf.delete(i);
  window.__avanza=async ms=>{const fin=ya+ms,R=__maquina.mesa.renderer,r0=R.__r||=R.render.bind(R);while(ya<fin){ya=Math.min(fin,ya+20);R.render=ya>=fin?r0:()=>{};for(const [i,x] of [...q])if(x.t<=ya){q.delete(i);x.f()}const l=[...raf.values()];raf.clear();for(const f of l)f(ya);await new Promise(o=>{const mc=new MessageChannel();mc.port1.onmessage=o;mc.port2.postMessage(0)});for(const a of document.getAnimations()){if(!a.__t){a.__t=ya;a.pause()}a.currentTime=ya-a.__t}}}}});
const p=await c.newPage();p.on("pageerror",e=>console.log("ERR",e.message));
await p.goto("http://localhost:5173/#/juegos/pinball-dragon?m=3",{waitUntil:"domcontentloaded"});await p.waitForSelector(".jt34-pinball__entrada .jt34-boton--oro",{timeout:40000});await p.waitForTimeout(3000);
await p.locator(".jt34-pinball__entrada .jt34-boton--oro").click();await p.waitForTimeout(1200);await p.evaluate(()=>{__reloj()});await p.evaluate(()=>{const f=()=>__maquina.mesa.latido(performance.now());__maquina.mesa.cuadro=0;f();});
const dar=async(mal)=>p.evaluate(mal=>{const m=__pinball;m.lanzada=true;m.cargando=false;m.puertaCerrada=true;m.enfriamiento=0;m.salvabola=9;m.bolas=3;const d=m.dianas.find(d=>d.correcta!=mal);d.aparece=1;Object.assign(m.bola,{enCarril:false,rota:0,x:d.x,y:d.y+29,vx:30,vy:-420});},mal);
await p.evaluate(()=>__avanza(700));
if(que=="mayor")for(let i=0;i<3;i++){await dar(false);await p.evaluate(async()=>{await __avanza(700);__pinball.nuevaBola();await __avanza(2600)});}
await dar(que=="fallo");let ya=0,n=0;for(const x of ts.split(",").map(Number)){await p.evaluate(ms=>__avanza(ms),x-ya);ya=x;console.log(x,await p.evaluate(()=>{const a=document.querySelector(".jt34-pinball__aliento");const m=__pinball;return JSON.stringify({pal:a&&[...a.querySelectorAll("strong,em")].map(e=>{const r=e.getBoundingClientRect(),q=a.getBoundingClientRect();return e.textContent+" "+parseFloat(getComputedStyle(e).fontSize).toFixed(1)+(r.left<q.left+8||r.right>q.right-8||r.bottom>q.bottom+1||r.top<q.top-1?" DESBORDA":"")}),caja:a&&[a.offsetWidth,a.offsetHeight],marc:document.querySelector(".jt34-pinball__zh")?.textContent+(document.querySelector(".es-apagada")?"(apagada)":""),callado:__maquina.callar+' '+__maquina.callado,ritmo:+m.ritmo.toFixed(2),bola:[m.bola.x|0,m.bola.y|0,m.bola.enCarril],dianas:m.dianas.length,niv:document.querySelector(".jt34-pinball__subida")?.textContent})}));await p.screenshot({path:`${out}/${pre}-${++n}.jpg`,type:"jpeg",quality:90});}
await nav.close();})().catch(e=>{console.log("MAL",e.message);process.exit(1)});
