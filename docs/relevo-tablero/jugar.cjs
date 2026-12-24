// node jugar.cjs SALIDA juego[,juego] [tam,tam]   → intro, juego, jugada + medidas
const { chromium } = require("playwright"); const fs=require("fs");
const [out,js,ts="pc,tableta,movil"]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
const T={pc:[1440,900,false],tableta:[820,1180,true],movil:[390,844,true],apaisado:[1180,820,true]};
const R={dragon:"dragon-jade",mahjong:"fichas-palacio",brisca:"brisca",uno:"uno",palacio:"palacio-palabras",viaje:"viaje-mono",pincel:"pincel-magico",pinball:"pinball-dragon",kart:"turbo-kart"};
const B={dragon:/^\s*Jugar/,mahjong:/Empezar ·|Aprender a jugar/,brisca:/./,palacio:/./,viaje:/Empezar el viaje/,pincel:/^\s*Jugar/,pinball:/^\s*Jugar/};
const J={
 brisca:async p=>{await p.locator(".bz-boton-carta:not([disabled])").first().click({timeout:5000});},
 uno:async p=>{const c=p.locator(".uno-mano__hueco button:not([disabled]), .uno-mano__hueco [role=button]"); await c.first().click({timeout:5000});},
 pinball:async p=>{await p.keyboard.down("Space");await p.waitForTimeout(900);await p.keyboard.up("Space");},
 mahjong:async p=>{const m=await p.evaluate(()=>window.__mj?.jugadas?.()[0]); if(m) await p.evaluate(()=>0);},
 viaje:async p=>{await p.locator(".vm-boton-tirar").click({timeout:5000});},
 kart:async p=>{await p.keyboard.press("Enter");await p.waitForTimeout(3000);await p.keyboard.press("Enter");},
};
(async()=>{const nav=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});
for(const j of js.split(",")) await Promise.all(ts.split(",").map(async t=>{
 const [width,height,tac]=T[t]; const c=await nav.newContext({viewport:{width,height},hasTouch:tac,isMobile:tac});
 await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));});
 const p=await c.newPage(),err=[];p.on("pageerror",e=>err.push(e.message.slice(0,140)));
 const med=async n=>{const d=await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!="hidden"&&r.top<innerHeight};const a=[...document.querySelectorAll("body *")].filter(v);return{alto:document.documentElement.scrollHeight-innerHeight,desb:document.documentElement.scrollWidth-innerWidth,letra:[...new Set(a.filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.className||e.tagName))].slice(0,8).join("/"),tac:[...new Set(a.filter(e=>e.matches("button,a[href],select")).filter(e=>{const r=e.getBoundingClientRect();return r.height<43.5||r.width<43.5}).map(e=>e.className||e.tagName))].slice(0,8).join("/")}});
  await p.screenshot({path:`${out}/${j}-${n}-${t}.jpg`,type:"jpeg",quality:80,timeout:60000});
  console.log(j,n,t,`sobra ${d.alto} desb ${d.desb} | letra: ${d.letra} | tac: ${tac?d.tac:""}`,err.join("|"));};
 try{await p.goto("http://127.0.0.1:5190/#/juegos/"+R[j]+(j=="palacio"?"":"?m=3"),{waitUntil:"domcontentloaded",timeout:90000});await p.waitForTimeout(6000);await med("intro");
  if(B[j]){let b=j=="brisca"?p.locator(".bz-boton--grande"):j=="palacio"?p.locator("button",{hasText:/Empezar|Jugar|Entrar|Nueva/}).last():p.locator("button",{hasText:B[j]}).first(); await b.click({timeout:15000,force:true});}
  await p.waitForTimeout(j=="kart"?1000:4500);await med("juego");
  if(J[j]){await J[j](p).catch(e=>console.log(j,t,"jugada:",e.message.slice(0,100)));await p.waitForTimeout(j=="kart"?9000:1800);await med("jugada");}
 }catch(e){console.log("MAL",j,t,e.message.slice(0,200));}
 await c.close();}));
await nav.close();})();
