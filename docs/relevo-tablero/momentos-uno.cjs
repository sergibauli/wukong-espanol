// node momentos.cjs SALIDA tam caso[,caso] : pone una mano preparada y juega de verdad; foto del golpe de efecto
const { chromium } = require("playwright");
const [out,t="pc",casos="mas4",extra=""]=process.argv.slice(2);const T={pc:[1440,900],mov:[390,844],tab:[820,1180],bajo:[844,390],chico:[360,640]};
(async()=>{const nav=await chromium.launch({args:extra=="plana"?["--disable-gpu","--disable-3d-apis"]:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const [width,height]=T[t],tac=t!="pc";
const c=await nav.newContext({viewport:{width,height},hasTouch:tac,isMobile:tac,reducedMotion:extra=="quieto"?"reduce":"no-preference"});await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));});
const p=await c.newPage(),err=new Set();p.on("pageerror",e=>err.add("ERR "+e.message));p.on("console",m=>["error","warning"].includes(m.type())&&!/GPU stall/.test(m.text())&&err.add(m.text().slice(0,250)));
await p.goto("http://127.0.0.1:5173/#/juegos/uno?m=3");await p.waitForSelector(".jt34-uno-mano button",{timeout:40000});await p.waitForFunction(()=>window.__unoPon&&(!window.__uno||window.__mundo?.actual&&!__uno.m.movs.size),null,{timeout:40000});
const foto=n=>p.screenshot({path:`${out}/m-${t}${extra}-${n}.jpg`,type:"jpeg",quality:90,animations:"allow"});
for(const k of casos.split(",")){
 const quien=/mono/.test(k)?1:0,tipo=k.replace("mono","");
 await p.evaluate(({k,tipo,quien})=>__unoPon(e=>{const w=(i)=>({word:["Me llamo","Encantado","Soy de"][i%3],translation:["我叫","很高兴","我来自"][i%3],voz:""});let id=9000+Math.random()*1e6|0;const c=(color,type,value,i)=>({id:++id,color,type,value,...w(i)});
  const carta=tipo==="mas4"?c("wild","wild4",0,0):tipo==="mas2"?c("blue","draw2",0,1):tipo==="salto"?c("blue","skip",0,2):tipo==="giro"?c("blue","reverse",0,0):c("blue","number",7,1);
  const n=tipo==="uno"?1:tipo==="gana"?0:4,resto=Array.from({length:n},(_,i)=>c(["red","green","yellow","blue"][i%4],"number",i+2,i));
  const otras=Array.from({length:5},(_,i)=>c(["red","yellow","green"][i%3],"number",i+1,i));
  window.__carta=carta.id;const cima=c("blue","number",1,2);
  return {...e,manos:quien?[otras,[carta,...(tipo==='uno'?[c('red','number',9,0)]:[c('red','number',9,0),c('green','number',8,1),c('red','number',6,1)])]]:[[carta,...resto],otras].map(x=>x),color:"blue",descarte:[...e.descarte,cima],fin:null,turno:quien,suceso:{tipo:"reparto"},paso:e.paso+1};}),{k,tipo,quien});
 await p.waitForTimeout(900);
 if(!quien){await p.evaluate(()=>document.querySelector(`[data-carta="${__carta}"]`).click());if(tipo==="mas4"){await p.waitForSelector(".jt34-uno-ficha");await p.waitForTimeout(500);await foto("color");await p.locator(".jt34-uno-ficha").nth(0).click();}}
 if(tipo==="gana"){for(const [i,ms] of [[1,1600],[2,1500],[3,3200]]){await p.waitForTimeout(ms);await foto("gana"+i);}await p.waitForSelector(".jt34-uno-final",{timeout:9000}).catch(()=>{});await p.waitForTimeout(900);await foto("final");continue;}
 // congela las animaciones del momento a mitad para que la foto no dependa de la velocidad del equipo
 await p.waitForSelector(tipo==='uno'?'.un-uno':'.un-momentos > *',{state:"attached",timeout:9000});await p.evaluate(ms=>{document.querySelectorAll(".un-momentos, .un-momentos *").forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=ms}))},extra=="quieto"?900:tipo==="uno"?1900:1000);await p.waitForTimeout(1300);await foto(k);}
console.log(t,"ok",[...err].join(" | "));await nav.close();})();
