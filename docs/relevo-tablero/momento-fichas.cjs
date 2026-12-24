// node momento.cjs SALIDA tam disp : fotogramas de la fusión y partida entera hasta el final
const { chromium } = require("playwright"); const fs=require("fs");
const [out,t="pc",disp="patio",entera="1"]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
const T={apaisado:[1180,820],pc:[1440,900],tableta:[820,1180],movil:[390,844],bajo:[844,390],mini:[360,640]};
(async()=>{const nav=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const [width,height]=T[t];
 const p=await(await nav.newContext({viewport:{width,height},hasTouch:t!="pc",isMobile:t!="pc"})).newPage();p.on("pageerror",e=>console.log("ERR",e.message.slice(0,300)));p.on("console",e=>e.type()=="error"&&console.log("CON",e.text().slice(0,200)));
 await p.addInitScript(d=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));localStorage.setItem("dele_mahjong_disposicion",d);localStorage.setItem("dele_mahjong_tutorial_visto","1")},disp);
 await p.goto("http://127.0.0.1:5173/#/juegos/fichas-palacio?m=3",{waitUntil:"domcontentloaded"});await p.waitForSelector(".jt34-mahjong-botones",{timeout:40000});await p.waitForTimeout(1500);
 await p.locator(".jt34-mahjong-botones button").first().click();await p.waitForFunction(()=>window.__mj?.escena?.()?.piezas?.length&&!window.__mj.escena().mesa.movs.size,null,{timeout:40000});await p.waitForTimeout(800);
 const foto=n=>p.screenshot({path:`${out}/${n}.jpg`,type:"jpeg",quality:88,timeout:60000});
 // reloj a mano: se congela el latido y se avanza a los ms pedidos
 const avanzar=(ms)=>p.evaluate(ms=>{const M=window.__mj.escena().mesa;M.pedir=()=>{};cancelAnimationFrame(M.cuadro);let r=ms;while(r>0){const d=Math.min(16,r);M.antes=1;M.latido(1+d);r-=d;}},ms);
 const soltar=()=>p.evaluate(()=>{const M=window.__mj.escena().mesa;delete M.pedir;M.cuadro=0;M.pedir();});
 const par=()=>p.evaluate(()=>{const j=window.__mj.jugadas(),F=window.__mj.fichas;return j.find(([a,b])=>F.some(f=>f.id==a&&f.lang!=F.find(g=>g.id==b).lang))||j[0]});
 let j=await par();await p.evaluate(i=>window.__mj.pulsar(i),j[0]);await p.waitForTimeout(500);await avanzar(400);await p.evaluate(i=>window.__mj.pulsar(i),j[1]);await p.waitForTimeout(200);
 let previo=0,k=1;for(const ms of [250,400,610,700,870,1120]){await avanzar(ms-previo);previo=ms;await foto("momento-"+k+++"-"+t);}
 await soltar();
 if(entera=="1"){const t0=Date.now();
 for(let n=0;n<40;n++){const v=await p.evaluate(()=>({v:window.__mj.vivas,f:window.__mj.fase}));if(v.f!="juego"||!v.v)break;j=await par();if(!j){console.log("sin jugadas",v.v);await p.waitForTimeout(1500);await foto("sinjugadas-"+t);await p.locator(".jt34-hoja footer button").first().click();await p.waitForTimeout(1500);continue;}
  await p.evaluate(i=>window.__mj.pulsar(i),j[0]);await p.waitForTimeout(60);await p.evaluate(i=>window.__mj.pulsar(i),j[1]);await p.waitForTimeout(120);if(n==7){await foto("media-"+t);}}
 await p.waitForFunction(()=>{const e=window.__mj.escena();if(!e)return false;return e.formada&&e.piezas.filter(q=>q.gr==1&&Math.abs(q.position.y-q.reposo.y)<.05&&Math.abs(q.position.x-q.reposo.x)<.05).length>e.piezas.length*.45},null,{timeout:60000,polling:"raf"});await p.evaluate(()=>{window.__mj.escena().mesa.pedir=()=>{}});await foto("formando-"+t);await soltar();await p.waitForSelector(".jt34-mahjong-final",{timeout:60000});await p.waitForTimeout(2500);await p.waitForFunction(()=>{const M=window.__mj.escena().mesa;return !M.movs.size&&!M.pasos.size},null,{timeout:60000});await p.waitForTimeout(500);await foto("mahjong-final-"+t);
 console.log("final ok",Date.now()-t0);await p.locator(".jt34-mahjong-final footer button").first().click();await p.waitForTimeout(4000);console.log(await p.evaluate(()=>window.__mj.fase+" "+window.__mj.vivas));}
 await nav.close();})().catch(e=>{console.log("MAL",e.message);process.exit(1)});
