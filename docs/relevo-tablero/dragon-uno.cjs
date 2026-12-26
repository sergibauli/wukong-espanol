// Congela el dragón de UNO para fotos (necesita el servidor local en 5173). node dragon-uno.cjs SALIDA pc|tab|mov|bajo quien(0 tira el alumno, 1 el Rey Mono) ms,ms [paseo|gana]
const { chromium } = require("playwright");
const [out,t,quien,mss,modo=""]=process.argv.slice(2);const T={pc:[1440,900],mov:[390,844],tab:[820,1180],bajo:[844,390]};
(async()=>{const nav=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const [width,height]=T[t],tac=t!="pc";
const c=await nav.newContext({viewport:{width,height},deviceScaleFactor:2,hasTouch:tac,isMobile:tac});await c.addInitScript(()=>{sessionStorage.setItem("dele_auth","true");sessionStorage.setItem("dele_expiry",String(Date.now()+3600e3));});
const p=await c.newPage(),err=new Set();p.on("pageerror",e=>err.add("ERR "+e.message));p.on("console",m=>["error","warning"].includes(m.type())&&!/GPU stall/.test(m.text())&&err.add(m.text().slice(0,250)));
await p.addInitScript(()=>{let D;window.__vuelos=0;Object.defineProperty(window,"__dragon",{get:()=>D,set(v){D=v;const o=v.volar.bind(v);v.volar=x=>{window.__vuelos++;v.fijo=1;o(x)}}})});await p.goto("http://127.0.0.1:5173/#/juegos/uno?m=3");await p.waitForSelector(".jt34-uno-mano button",{timeout:40000});await p.waitForFunction(()=>window.__unoPon&&window.__dragon&&window.__uno&&window.__mundo?.actual&&!__uno.m.movs.size,null,{timeout:40000});
if(modo!="paseo"){await p.waitForFunction(()=>window.__vuelos>0,null,{timeout:20000});await p.evaluate(()=>{__dragon.parar();window.__vuelos=0});}
if(modo!="paseo")await p.evaluate(({quien,modo})=>__unoPon(e=>{let id=9e5;const c=(color,type,value,w)=>({id:++id,color,type,value,word:w||"Encantado",translation:"很高兴",voz:""});
 const a=c("wild","wild4",0,"Me llamo"),r=["red","green","yellow","blue"].map((x,i)=>c(x,"number",i+2)),o=["red","yellow","green","red","yellow"].map((x,i)=>c(x,"number",i+1));window.__a=a;
 const col=["blue","red","green","yellow"][+(new URLSearchParams(location.search).get("c")||0)];const gana=modo=="gana";
 return {...e,color:col,manos:gana?[[],o]:quien?[[...o,...r],r]:[r,[...o,...r.map(x=>({...x,id:x.id+50}))]],descarte:[...e.descarte,c("red","number",1),a],fin:gana?0:null,turno:0,suceso:{tipo:"juega",quien,carta:a,color:col,robadas:gana?0:4,repite:!gana},paso:e.paso+1}}),{quien:+quien,modo});
await p.waitForFunction(()=>window.__vuelos>0,null,{timeout:20000});
await p.waitForFunction(()=>!__uno.m.movs.size,null,{timeout:60000,polling:300});await p.waitForTimeout(1500);for(const ms of mss.split(",")){await p.evaluate(ms=>{__dragon.fijo=ms},+ms);await p.waitForTimeout(500);await p.screenshot({path:`${out}/F-${t}${quien}${modo}-${ms}.jpg`,type:"jpeg",quality:88});}
console.log(t,[...err].join(" | "));await nav.close();})();
