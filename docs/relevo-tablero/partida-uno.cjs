// Juega partidas enteras (clic, teclado o dedo) y captura hojas y final. node partida.cjs SALIDA tam modo [plana|quieto]
const { chromium } = require("playwright");
const [out,t="pc",modo="clic",extra=""]=process.argv.slice(2);const T={pc:[1440,900,0],movil:[390,844,1],tableta:[820,1180,1],bajo:[844,390,1],chico:[360,640,1]};
(async()=>{const args=extra=="plana"?["--disable-gpu","--disable-3d-apis"]:["--use-gl=swiftshader","--enable-unsafe-swiftshader"];const nav=await chromium.launch({args});const [width,height,tac]=T[t];
const c=await nav.newContext({viewport:{width,height},hasTouch:!!tac,isMobile:!!tac,reducedMotion:extra=="quieto"?"reduce":"no-preference"});
await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st(f,ms===1700?120:ms,...a);});
const p=await c.newPage(),err=[];p.on("pageerror",e=>err.push(e.message.slice(0,200)));p.on("console",m=>["error","warning"].includes(m.type())&&err.push(m.text().slice(0,160)));
const foto=async n=>{await p.evaluate(()=>{window.__todo=1;window.__uno?.m.pedir()});await p.waitForTimeout(700);const m=await p.evaluate(()=>{const a=[...document.querySelectorAll(".jt34-hoja *, .jt34 *")].filter(e=>e.getClientRects().length);const h=document.querySelector(".jt34-hoja__cuerpo");return {letra:[...new Set(a.filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.className||e.tagName))].join("/"),tac:[...new Set(a.filter(e=>e.matches("button")&&!e.closest(".jt34-uno-mano")).filter(e=>{const r=e.getBoundingClientRect();return r.height<43.5||r.width<43.5}).map(e=>e.className||e.getAttribute("aria-label")))].join("/"),hoja:h&&[h.scrollHeight,h.clientHeight]}});await p.screenshot({path:`${out}/uno-${n}-${t}${extra}.jpg`,type:"jpeg",quality:86});await p.evaluate(()=>{window.__todo=0});console.log(n,t,JSON.stringify(m));};
await p.goto("http://127.0.0.1:5173/#/juegos/uno?m=3");await p.waitForSelector(".jt34-uno-mano button",{timeout:40000});await p.waitForTimeout(1500);await p.evaluate(()=>{const u=window.__uno;if(!u)return;const r=u.m.renderer,f=r.render.bind(r);let k=0;r.render=(...a)=>{if(window.__todo||++k%25===0)f(...a)};});
if(extra=="plana")await foto("juego");
await p.keyboard.press("h");await foto("ayuda");await p.keyboard.press("Escape");
for(let q=0;q<(+process.env.ROBA||0);q++){await p.waitForFunction(()=>!document.querySelector(".jt34-uno-mazo").disabled,null,{timeout:9000}).catch(()=>{});await p.locator(".jt34-uno-mazo").click({force:true}).catch(()=>{});await p.waitForTimeout(60);}
let color=false,max=0,n=0;const jugar=async()=>{for(let k=0;k<400;k++){
 if(await p.locator(".jt34-uno-final").count())return true;
 const e=await p.evaluate(()=>({mio:document.querySelector(".jt34-uno-campo")?.dataset.turno,val:[...document.querySelectorAll('.jt34-uno-mano button[aria-disabled="false"]')].map(b=>b.dataset.carta),n:document.querySelectorAll('.jt34-uno-mano button').length,fin:/Fin/.test(document.querySelector(".jt34-uno-estado strong")?.textContent)}));
 if(e.n>max)max=e.n; if(e.n>=15&&!color.mucho){}
 if(e.fin){const w=await p.evaluate(()=>/enhorabuena/i.test(document.querySelector(".jt34-uno-globo")?.textContent));if(w&&!color.v){color=true;await p.evaluate(()=>{window.__todo=1});await p.waitForTimeout(700);await foto("celebra");}await p.waitForTimeout(500);continue;}
 if(e.mio!=="yo"){await p.waitForTimeout(80);continue;}
 n++;
 if(!e.val.length){if(modo=="teclado")await p.keyboard.press("r");else if(modo=="dedo")await p.locator(".jt34-uno-botones button").first().tap();else await p.locator(".jt34-uno-mazo").click();await p.waitForTimeout(60);continue;}
 const id=e.val[0];
 if(modo=="teclado"){for(let q=0;q<30;q++){const s=await p.evaluate(()=>document.activeElement?.dataset?.carta);if(s==id)break;await p.keyboard.press("ArrowRight");}await p.keyboard.press("Enter");}
 else if(modo=="dedo"){const b=p.locator(`[data-carta="${id}"]`);const pos={x:14,y:20};await b.tap({position:pos,force:true});await p.waitForTimeout(40);if(n==1)await foto("elegida");await p.locator(".jt34-uno-botones button").nth(1).tap({timeout:3000}).catch(()=>{});}
 else await p.evaluate(id=>document.querySelector(`[data-carta="${id}"]`)?.click(),id);
 await p.waitForTimeout(60);
 if(await p.locator(".jt34-uno-ficha").count()){if(!color){color=true;await foto("color");}if(modo=="teclado")await p.keyboard.press("2");else await p.locator(".jt34-uno-ficha").nth(k%4).click();await p.waitForTimeout(60);}
}return false;};
console.log("fin1",await jugar(),"jugadas",n,"mano máx",max);await foto("final");for(let v=0;v<6&&process.env.GANA&&!(await p.locator(".es-victoria").count());v++){await p.locator(".jt34-hoja .jt34-boton--oro").click();await p.waitForTimeout(300);await jugar();}if(process.env.GANA)await foto("victoria");
await p.keyboard.press("Tab");await p.locator(".jt34-hoja .jt34-boton--oro").click();await p.waitForTimeout(1500);
console.log("otra:",await p.evaluate(()=>document.querySelectorAll(".jt34-uno-mano button").length+" cartas, turno "+document.querySelector(".jt34-uno-campo").dataset.turno));
if(process.env.DOS){console.log("fin2",await jugar());}
await p.keyboard.press("p");await foto("palabras");await p.keyboard.press("Escape");
console.log("errores:",[...new Set(err)].join(" | "));await nav.close();})();
