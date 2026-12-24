// partida entera: node entera.cjs tam unidad [plana]
const {chromium}=require("playwright");const [k,u,m]=process.argv.slice(2);const T={pc:[1440,900,0],tableta:[820,1180,1],movil:[390,844,1],mini:[360,640,1],bajo:[1280,650,0]}[k];
(async()=>{const n=await chromium.launch({args:m?["--disable-gpu","--disable-3d-apis"]:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});
const c=await n.newContext({viewport:{width:T[0],height:T[1]},hasTouch:!!T[2],isMobile:!!T[2]});await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));localStorage.setItem("dele_mahjong_tutorial_visto","1");});
const p=await c.newPage(),e=[];p.on("pageerror",x=>e.push(x.message.slice(0,200)));p.on("console",x=>x.type()=="error"&&e.push(x.text().slice(0,150)));
const foto=q=>p.screenshot({path:`${__dirname}/medidas/${k}-${u}${m||""}-${q}.jpg`,type:"jpeg",quality:85,timeout:60000});
await p.goto("http://localhost:5191/#/juegos/fichas-palacio?m="+u);await p.waitForSelector(".jt34-mahjong-botones",{timeout:40000});await p.waitForTimeout(2500);await foto("intro");
await p.locator(".jt34-mahjong-botones button").first().click();await p.waitForTimeout(6000);await foto("juego");
const t0=Date.now();let i=0,sin=0;while(Date.now()-t0<130000){if(await p.locator(".jt34-mahjong-final").count())break;const j=await p.evaluate(()=>window.__mj.jugadas()[0]);
 if(!j){const b=p.locator(".jt34-hoja footer button").first();if(await b.count()&&!(await p.locator(".jt34-mahjong-final").count())){sin++;await b.click({timeout:3000}).catch(()=>{});}await p.waitForTimeout(900);continue;}
 for(const id of j){await p.evaluate(x=>window.__mj.pulsar(x),id);await p.waitForTimeout(60);}i++;if(i==1){await p.waitForTimeout(1100);await foto("pareja");}await p.waitForTimeout(150);}
await p.waitForTimeout(3500);await foto("final");console.log(k,u,m||"","parejas",i,"sinJugadas",sin,"final",await p.locator(".jt34-mahjong-final").count(),"tam ficha",await p.evaluate(()=>{const a=[...document.querySelectorAll("[data-id]")].map(x=>x.getBoundingClientRect());return a.length?Math.min(...a.map(r=>Math.min(r.width,r.height)))|0:"-"}),"err",[...new Set(e)].join("|"));await n.close();})().catch(e=>{console.log("MAL",k,u,e.message.slice(0,300));process.exit(1)});
