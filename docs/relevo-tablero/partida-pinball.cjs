const { chromium } = require("/opt/node-tools/node_modules/playwright");
const T={pc:[1440,900,0],tableta:[820,1180,1],movil:[390,844,1]},cual=process.argv[2]||'movil',[W,H,tac]=T[cual];
(async()=>{const nav=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});
const c=await nav.newContext({viewport:{width:W,height:H},hasTouch:!!tac,isMobile:!!tac});
await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));});
const p=await c.newPage();p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>["error","warning"].includes(m.type())&&!/GPU stall|net::|404/.test(m.text())&&console.log(m.type(),m.text().slice(0,300)));
await p.goto("http://localhost:5173/#/juegos/pinball-dragon?m=3",{waitUntil:"domcontentloaded"});await p.waitForSelector(".jt34-pinball__entrada .jt34-boton--oro",{timeout:40000});await p.waitForTimeout(3000);
console.log("foco",await p.evaluate(()=>document.activeElement.textContent));
// ayuda
await p.locator(".jt34-pinball__entrada button",{hasText:"Cómo se juega"}).click();await p.waitForTimeout(400);await p.screenshot({path:`reglas-${cual}.jpg`,type:"jpeg"});await p.keyboard.press("Escape");await p.waitForTimeout(300);
await p.locator(".jt34-pinball__entrada .jt34-boton--oro").click();await p.waitForTimeout(700);
console.log("dibujos",JSON.stringify(await p.evaluate(()=>({...__maquina.dibujos()}))));
await p.evaluate(()=>{const m=__pinball;let n=0;setInterval(()=>{const b=m.bola;const izq=b.y>598&&b.y<650&&b.x<190&&b.x>118,der=b.y>598&&b.y<650&&b.x>=184&&b.x<258;m.flipper(-1,izq);m.flipper(1,der);if(b.enCarril&&!m.lanzada&&!m.pausado&&!m.fin&&!m.cargando){m.cargar(true);setTimeout(()=>m.cargar(false),300+Math.random()*500)};if(m.aciertos<9&&m.enfriamiento<=0&&!b.rota&&!b.enCarril&&b.x>108&&b.x<268&&b.y>590&&b.y<665&&b.vy>0){const d=m.dianas.find(d=>d.correcta);if(d){const t=.35,dx=d.x-b.x,dy=d.y+20-b.y;b.vx=dx/t;b.vy=(dy-.5*1150*t*t)/t;b.y=Math.min(b.y,600)}}},15);const L=window.__log=[];const o=m.alEvento;m.alEvento=e=>{if(['acierto','fallo','bolaPerdida','bolaExtra','fin','multiplicador','rampa'].includes(e.tipo))L.push(e.tipo);o(e)};new MutationObserver(()=>{const s=document.querySelector('.jt34-pinball__subida');if(s&&!s.__v){s.__v=1;L.push('LETRERO '+s.textContent)}}).observe(document.body,{childList:true,subtree:true});
 // simulación acelerada: el pintado con CPU es lento
 const a=m.avanzar.bind(m);m.avanzar=dt=>{for(let i=0;i<2&&!m.fin;i++)a(Math.min(.05,dt))};const R=__maquina.mesa.renderer,r=R.render.bind(R);let u=0;R.render=(...x)=>{if(m.fin||performance.now()-u>900){r(...x);u=performance.now()}};});
const t0=Date.now();while(Date.now()-t0<170000){await p.waitForTimeout(2000);const s=await p.evaluate(()=>({p:__pinball.puntos,b:__pinball.bolas,a:__pinball.aciertos,f:__pinball.fallos,fin:__pinball.fin,x:__pinball.bola.x|0,y:__pinball.bola.y|0}));if((Date.now()-t0)%20000<2100)console.log(JSON.stringify(s));if(s.fin)break;}
console.log("log",await p.evaluate(()=>__log.join(",")));await p.waitForTimeout(5000);await p.screenshot({path:`fin-partida-${cual}.jpg`,type:"jpeg"});
await p.locator(".jt34-hoja button",{hasText:"Otra partida"}).click();await p.waitForTimeout(900);console.log("otra",JSON.stringify(await p.evaluate(()=>({p:__pinball.puntos,b:__pinball.bolas,hojas:document.querySelectorAll(".jt34-hoja").length,pausado:__pinball.pausado}))));
await p.locator(".jt34-cab button").first().click();await p.waitForTimeout(2500);console.log("salir",await p.evaluate(()=>location.hash+" "+document.querySelectorAll(".jt34").length+" motor "+!!window.__pinball));
await nav.close();})().catch(e=>{console.log("MAL",e.message);process.exit(1)});
