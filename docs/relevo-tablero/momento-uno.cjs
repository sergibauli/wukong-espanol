// fotogramas deterministas del despertar: node momento.cjs SALIDA tam tipo(number|draw2|wild4) color
const { chromium } = require("playwright");
const [out,t="pc",tipo="number",color=""]=process.argv.slice(2);const T={pc:[1440,900],movil:[390,844],tableta:[820,1180],bajo:[844,390],chico:[360,640],apaisado:[1180,820]};
(async()=>{const nav=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const [width,height]=T[t];
const c=await nav.newContext({viewport:{width,height}});await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));});
const p=await c.newPage();p.on("pageerror",e=>console.log(e.message));await p.goto("http://127.0.0.1:5173/#/juegos/uno?m=3");await p.waitForSelector(".jt34-uno-mano button",{timeout:40000});await p.waitForTimeout(1500);
await p.evaluate(()=>{const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,ms===1700||ms===4000?9e5:ms,...a)});const av=(ms)=>p.evaluate(ms=>{const m=__uno.m;if(!m.fake){m.fake=performance.now();m.pedir=()=>{};cancelAnimationFrame(m.cuadro);m.antes=m.fake;m.rr=m.renderer.render.bind(m.renderer);m.renderer.render=(...a)=>{if(m.ult)m.rr(...a)};}for(let q=0;q<ms;q+=20){m.ult=q+20>=ms;m.antes=m.fake;m.fake+=20;m.latido(m.fake);}},ms);
await av(2400);await p.addStyleTag({content:'.jt34 *,.jt34{animation-play-state:paused!important}'});
for(let k=0;k<25;k++){const sel=await p.evaluate(({tipo,color})=>{const b=[...document.querySelectorAll('.jt34-uno-mano button[aria-disabled="false"]')];const n={number:/ \d/,draw2:/\+2/,wild4:/\+4/}[tipo];const x=b.find(e=>n.test(e.getAttribute("aria-label").split(":")[0])&&(color=="cambia"?!e.getAttribute("aria-label").startsWith(document.querySelector(".jt34-uno-dato .jt34-dato__es").textContent.trim()):!color||e.getAttribute("aria-label").startsWith(color)));return x?.dataset.carta},{tipo,color});
 if(sel){await p.evaluate(id=>document.querySelector(`[data-carta="${id}"]`).click(),sel);break;}
 // nueva partida
 await p.keyboard.press("h");await p.waitForTimeout(100);await p.locator(".jt34-hoja footer button").first().click();await p.waitForTimeout(150);await av(1700);}
await p.waitForTimeout(150);if(await p.locator(".jt34-uno-ficha").count()){await p.locator(".jt34-uno-ficha").nth(2).click();await p.waitForTimeout(60);}
let ant=0;const F=(process.env.F||"400,440,500,560,640,740,840,980,1080,1140,1300,1700").split(",").map(Number);
for(let i=0;i<F.length;i++){await av(F[i]-ant);ant=F[i];await p.evaluate(t=>document.getAnimations().forEach(a=>{const n=a.animationName||'';a.currentTime=/Globo/.test(n)?t:/Velo|SeVa/.test(n)?t:/Llega|Sella|Aro/.test(n)?Math.max(0,t-1100):5000}),F[i]);
await p.screenshot({path:`${out}/momento-${t}-${tipo}-${String(F[i]).padStart(4,0)}.jpg`,type:"jpeg",quality:86});}
await nav.close();})();
