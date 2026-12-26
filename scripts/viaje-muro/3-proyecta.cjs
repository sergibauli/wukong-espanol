const {chromium}=require('playwright');const S=__dirname;const body=require('fs').readFileSync(S+'/fx.cjs','utf8').match(/body:`([\s\S]*?)`\}\)\)/)[1];const [,,lista,W=560,H=640]=process.argv;
(async()=>{const b=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,400))});await p.route('**/bancofx.html',r=>r.fulfill({contentType:'text/html',body}));await p.goto('http://127.0.0.1:5190/bancofx.html');await p.waitForFunction('window.listo',null,{timeout:25000});await p.waitForTimeout(500);
await p.evaluate(()=>{const M=m.mesa;cancelAnimationFrame(M.cuadro);window.requestAnimationFrame=()=>1;let r=M.antes||0;window.a=n=>{for(let i=0;i<n;i++){r+=40;M.cuadro=0;M.latido(r)}}});

await p.route('**/pinta-*.png',r=>r.fulfill({contentType:'image/png',body:require('fs').readFileSync(S+'/'+r.request().url().split('/').pop())}));
await p.addScriptTag({type:'module',content:'import * as T from "/src/pages/juegos/viaje/_three.js"; window.T3=T;'});await p.waitForFunction('window.T3');
for(const x of lista.split(',')){const d=await p.evaluate(async x=>{const T=window.T3;m.repartir(true);m.general(true);a(3);const M=m.mesa,C=M.camara,E=M.escena,R=M.renderer;
const roca=[];E.traverse(o=>{const mt=o.material;if(!mt)return;if(mt.type==='ShaderMaterial'||o.renderOrder<=-900||o.isPoints||o.isSprite||mt.blending===2)o.visible=false;if(o.isInstancedMesh)o.visible=false;if(o.geometry?.attributes.aW)roca.push(o)});
for(const f of m.fichas)for(const c of Object.values(f))if(c&&c.isObject3D)c.visible=false;m.objetos.o.visible=m.objetos.sombra.visible=false;m.loto.g.visible=false;
const az={frente:0,arriba:0,lado:Math.PI/2,detras:Math.PI,otrolado:-Math.PI/2}[x],P0=-Math.PI/2+.35+az,up=x=='arriba',D=up?25:29;m.estampas.girar(P0,0,0);
if(!['frente','arriba'].includes(x))E.traverse(o=>{if(o.material?.transparent||o.geometry?.attributes.aE)o.visible=false});
E.traverse(o=>{if(o.visible&&o.material&&!Array.isArray(o.material)&&o.material.transparent){o.material.depthWrite=true}});
C.position.set(Math.cos(P0)*D,6.2+(up?24:5),-Math.sin(P0)*D);C.lookAt(0,up?4:4.6,0);C.fov=36;C.near=5;C.far=60;C.aspect=1500/1300;C.updateProjectionMatrix();C.updateMatrixWorld(true);
const rt=new T.WebGLRenderTarget(3000,2600,{depthTexture:new T.DepthTexture(3000,2600,T.FloatType)});R.setRenderTarget(rt);R.setClearColor(0,1);R.clear();R.render(E,C);
const pin=await new T.TextureLoader().loadAsync('/pinta-'+x+'.png');pin.anisotropy=8;pin.colorSpace='';pin.minFilter=T.LinearFilter;pin.generateMipmaps=false;
const W=6144,H=2048,salida=[];
for(const k of ['pared','camino']){const esc=new T.Scene();const src=k=='pared'?roca.slice(0,2):[];
 const mk=(u0)=>new T.ShaderMaterial({side:2,uniforms:{pin:{value:pin},dep:{value:rt.depthTexture},VP:{value:new T.Matrix4().multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse)},ojo:{value:C.position.clone()},off:{value:u0}},vertexShader:`uniform float off;varying vec3 vP;varying vec3 vN;void main(){vP=position;vN=normal;gl_Position=vec4((uv.x/4.-off)*2.-1.,(position.y+.1)/12.5*2.-1.,0.,1.);}`,fragmentShader:`uniform sampler2D pin,dep;uniform mat4 VP;uniform vec3 ojo;varying vec3 vP;varying vec3 vN;void main(){vec4 q=VP*vec4(vP,1.);vec3 n=q.xyz/q.w*.5+.5;float z=2.*5.*60./(65.-(n.z*2.-1.)*55.),s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float d=texture2D(dep,n.xy+vec2(float(i),float(j))/vec2(3000.,2600.)*2.).r;float zz=2.*5.*60./(65.-(d*2.-1.)*55.);s+=step(z,zz+.10);}vec3 N=normalize(vN),fu=normalize(vec3(vP.x,0.,vP.z));float f=dot(fu,normalize(ojo-vP));gl_FragColor=vec4(texture2D(pin,n.xy).rgb,s>8.5?clamp(f,0.,1.):0.);}`,depthTest:false,blending:0});
 for(const o of src)for(let q=0;q<4;q++){const g=new T.Mesh(o.geometry,mk(q));g.frustumCulled=false;esc.add(g)}
 if(!src.length)continue;const r2=new T.WebGLRenderTarget(W,H);R.setRenderTarget(r2);R.setClearColor(0,0);R.clear();R.render(esc,C);const b=new Uint8Array(W*H*4);R.readRenderTargetPixels(r2,0,0,W,H,b);
 let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));salida.push(btoa(s))}
return salida},x);require('fs').writeFileSync(`${S}/desp-${x}.raw`,Buffer.from(d[0],'base64'))}await b.close()})()
