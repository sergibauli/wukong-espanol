// Motor del mundo de la portada y del acceso: una pintura con su mapa de profundidad (public/theme/hondo/) dibujada en WebGL2.
// La cámara se mueve por dentro (lo cercano tapa a lo lejano), hay niebla entre las capas, agua que ondea y responde al
// toque, faroles que titilan, y el Rey Mono vuela entre los árboles. Al cambiar de mundo se va hacia el fondo y, donde
// desaparece, el paisaje nuevo se abre como una mancha de tinta.
// Un solo lienzo para las dos pantallas: al pasar de la portada al formulario se muda de sitio y no se nota el cambio.
// Sin WebGL2 se queda la pintura fija que pone MundoHondo.jsx; con movimiento reducido se dibuja un solo fotograma.
import { prefiereQuietud } from "./vida.js";
import { MUNDOS } from "./mundosPuerta.js";

const RUTA = `${import.meta.env.BASE_URL}theme/`;
const VERTICE = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
const PIXEL = `#version 300 es
precision highp float;
out vec4 sale;
uniform vec2 uTam, uCam; uniform float uT, uZ, uMezcla, uNublo, uLuz, uVert;
uniform sampler2D uImA, uMaA, uImB, uMaB, uMono;
uniform vec4 uKA, uKB;           // recorte de la pintura: escala.xy, centro.zw
uniform vec4 uNieA, uNieB;       // niebla: color y cantidad
uniform vec4 uSolA, uSolB;       // sol: sitio.xy, rayos, brillo del agua
uniform vec2 uLodA, uLodB;       // nivel de detalle y horizonte de la niebla
uniform vec2 uOri;               // de dónde nace la mancha de tinta
uniform vec4 uVidaA, uVidaB;     // qué vuela por el aire (0 hojas, 1 pétalos, 2 chispas, 3 farolillos), viento en las ramas, cantidad, luz de las grullas
uniform vec4 uBarcaA, uBarcaB;   // lo que se mece en el agua: centro.xy, radio.zw
uniform vec4 uM, uM2;            // Rey Mono: sitio.xy, tamaño, profundidad · giro, vuelta (1 frente, -1 espalda), opacidad, espejo
uniform vec3 uGota[4];
const float D0=.45;

float azar(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y); }
float nube(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ruido(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
float capa(sampler2D m, vec2 q, float n){ return texture(m,vec2(clamp(q.x,.002,.998),(clamp(q.y,.004,.996)+n)/3.)).r; }

// Busca qué punto de la pintura se ve por este píxel con la cámara desplazada
vec2 mirar(sampler2D m, vec2 uv, vec2 v, out float d){
  float paso=1./float(PASOS), h=1., antes=1., dAntes=0.; vec2 q=uv-v*(1.-D0); d=capa(m,q,0.);
  for(int i=0;i<PASOS;i++){ if(d>=h) break; antes=h; dAntes=d; h-=paso; q=uv-v*(h-D0); d=capa(m,q,0.); }
  float e=d-h, f=antes-dAntes; float k=clamp(e/max(1e-4,e+f),0.,1.);
  h=mix(h,antes,k); q=uv-v*(h-D0); d=capa(m,q,0.); return q;
}
vec3 pintura(sampler2D im, vec2 q, float lod, float b){
  if(b<.15) return textureLod(im,q,lod+b).rgb;
  vec2 r=vec2(exp2(lod+b)*.8)/vec2(textureSize(im,0)); float g=azar(gl_FragCoord.xy)*6.28; mat2 R=mat2(cos(g),sin(g),-sin(g),cos(g));
  return (textureLod(im,q+R*vec2(r.x,0),lod+b).rgb+textureLod(im,q-R*vec2(r.x,0),lod+b).rgb+textureLod(im,q+R*vec2(0,r.y),lod+b).rgb+textureLod(im,q-R*vec2(0,r.y),lod+b).rgb)*.25;
}
vec3 escena(sampler2D im, sampler2D ma, vec4 k, vec4 nie, vec4 sol, vec2 lod, vec4 vida, vec4 barca, vec2 p, float b, out float d, out float ag){
  vec2 asp=vec2(uTam.x/uTam.y,1.), uv=(p-.5)*k.xy+k.zw;
  vec2 v=uCam*k.xy+(uv-sol.xy)*uZ;
  vec2 q=mirar(ma,uv,v,d);
  ag=capa(ma,q,1.);
  float brillo=0.;
  // viento: racha que recorre la pintura y mueve lo cercano que cuelga (ramas, hojas)
  float racha=.45+.55*ruido(vec2(q.x*2.-uT*.55,uT*.13));
  float rama=vida.y*smoothstep(.66,.9,d)*(1.-smoothstep(.55,.72,q.y));
  q+=vec2(sin(uT*1.5+q.y*9.+q.x*5.)+.6*sin(uT*3.7+q.x*31.+q.y*17.),.5*sin(uT*2.1+q.x*13.))*rama*racha*.0052;
  // la barca se mece y arrastra el agua de alrededor
  if(barca.z>0.){ vec2 bl=(q-barca.xy)/barca.zw; float bm=exp(-dot(bl,bl)*1.3); q+=vec2(-bl.y*.4*sin(uT*.62),sin(uT*.95)+bl.x*.9*sin(uT*.62))*bm*.0046; }
  if(ag>.02){
    float cerca=.25+d*d*1.5; vec2 o=vec2(0.);
    float n=ruido(vec2(q.x*9.,q.y*60./cerca)+vec2(uT*.25,-uT*.5));
    o.x+=(sin(q.y*300./cerca+uT*1.7+n*5.)*.0011+(n-.5)*.0042)*cerca; o.y+=(n-.5)*.0026*cerca;
    for(int i=0;i<4;i++){ float e=uGota[i].z; if(e<0.) continue; vec2 l=(p-uGota[i].xy)*asp*vec2(1.,2.6); float r=length(l);
      float w=sin((r-e*.34)*95.)*exp(-abs(r-e*.34)*20.)*exp(-e*1.5); o+=l/max(r,.02)*w*.006; brillo+=max(0.,w)*.22; }
    q+=o*ag;
    float c=ruido(vec2(q.x*150.,q.y*520.)+vec2(uT*.8,uT*1.3)); float eje=exp(-pow((q.x-sol.x)*7.,2.));
    brillo+=pow(c,7.)*(.25+eje*2.2)*sol.w;
  }
  vec3 c=pintura(im,q,lod.x,b);
  // cielo: las nubes corren (dos copias que se relevan), menos el sol y la luna
  float ci=(1.-smoothstep(.03,.1,d))*smoothstep(.11,.2,length((q-sol.xy)*vec2(1.6,1.)));
  if(ci>.01){
    float f1=fract(uT*.045), f2=fract(uT*.045+.5); vec2 co=vec2(-.075,.006*sin(q.x*9.));
    vec2 a1=q+co*(f1-.5), a2=q+co*(f2-.5);
    vec3 k1=capa(ma,a1,0.)<.08?pintura(im,a1,lod.x,b):c, k2=capa(ma,a2,0.)<.08?pintura(im,a2,lod.x,b):c;
    c=mix(c,mix(k1,k2,abs(f1*2.-1.)),ci);
  }
  float l=capa(ma,q,2.)*smoothstep(.09,.16,length((q-sol.xy)*vec2(1.6,1.))), t=.5+.5*sin(uT*1.3+floor(q.x*23.)*2.1)*sin(uT*2.7+floor(q.x*17.)*1.3);
  c+=c*l*(.22+.42*t);
  c+=ag*brillo*vec3(1.,.9,.72);
  // niebla que pasa por entre las capas
  float banda=exp(-pow((q.y-lod.y)*4.2,2.));
  float f=smoothstep(.34,.78,nube(q*vec2(2.6,5.2)*vec2(1.,1.)+vec2(uT*.06,sin(uT*.05)*.3)+d*3.));
  c=mix(c,nie.rgb,clamp(f*nie.a*(.25+banda)*(1.-d*.92),0.,.85));
  float bajo=smoothstep(.42,.82,nube(vec2(p.x*asp.x*1.3-uT*.05,p.y*3.4+uT*.012)-uCam*3.))*smoothstep(.62,1.05,p.y);
  c=mix(c,nie.rgb,bajo*nie.a*.42); // jirones que pasan por delante
  // rayos de luz: los tapa lo cercano
  vec2 s=(q-sol.xy)*vec2(k.x>0.?asp.x*k.y/k.x:1.,1.); float r=length(s); vec2 di=s/max(r,1e-4);
  float ra=ruido(di*3.4+vec2(uT*.11,7.))*.6+ruido(di*8.5+vec2(3.,uT*.15))*.4; ra=smoothstep(.36,.86,ra);
  c+=nie.rgb*sol.z*(ra*.8*smoothstep(1.3,.0,r)*smoothstep(.02,.22,r)+.4*exp(-r*r*9.))*(1.-d*.85)*(1.-.5*c);
  return c;
}
mat2 gira(float a){ float s=sin(a),c=cos(a); return mat2(c,-s,s,c); }
// Lo que flota en el aire, en cuatro planos: lo tapa lo que esté más cerca
vec3 aire(vec3 c, vec2 p, vec2 asp, float d, vec4 vida, vec3 luz){
  int tipo=int(vida.x+.5);
  for(int i=0;i<4;i++){
    float z=.98-float(i)*.2, e=3.2+float(i)*(2.4+float(i)*.9); if(d>z+.02) continue;
    if(tipo==3) e*=.8;
    float sube=tipo>=2?1.:-1., v=(tipo==3?.028:tipo==2?.085:.075)*(1.15-float(i)*.2);
    vec2 g=(p+uCam*(z-D0)*1.6)*asp; g.y+=uT*v*sube; g.x+=(tipo<2?uT*v*.75:sin(uT*.13+g.y*2.)*.05)+float(i)*3.7; g*=e;
    vec2 id=floor(g), l=fract(g)-.5; float h=azar(id+float(i)*7.3); if(h>vida.z) continue;
    float h2=azar(id+31.7), fa=uT*(1.1+h2*1.6)+h2*40.;
    l-=vec2(sin(fa*.7)*.2,(h2-.5)*.4+cos(fa*.9)*.07);
    float borde=.012*e*(i==0?2.2:.7); vec3 col; float m;
    if(tipo<2){
      l=gira(fa*.8+h2*6.)*l; l.y/=.28+.72*abs(sin(fa*1.3)); // da vueltas al caer
      vec2 t=tipo==0?vec2(.125,.03):vec2(.062,.046);
      m=1.-smoothstep(1.-borde*6.,1.+borde*9.,length(l/t)+(tipo==0?abs(l.x)*3.:0.));
      col=tipo==0?mix(vec3(.55,.72,.2),vec3(.93,.86,.42),h2):mix(vec3(.98,.62,.62),vec3(1.,.9,.88),h2); col*=.72+.4*luz;
      c=mix(c,col,m*(i==0?.72:.92));
    } else if(tipo==2){
      float r=length(l); c+=vec3(1.,.55,.18)*(exp(-r*r*2600.)*1.5+exp(-r*r*240.)*.32)*(.5+.5*sin(fa*3.));
    } else {
      vec2 q=l*vec2(1.,.82); q.x*=1.+q.y*1.6; float r=length(max(abs(q)-vec2(.052,.062),0.));
      m=1.-smoothstep(.018,.026+borde,r); float fu=exp(-dot(l-vec2(0.,.05),l-vec2(0.,.05))*260.);
      c+=vec3(1.,.46,.14)*exp(-dot(l,l)*42.)*.42*(1.-m);
      c=mix(c,mix(vec3(.93,.34,.12),vec3(1.,.86,.5),fu)*(.9+.12*sin(fa*4.)),m*(.96-float(i)*.13));
    }
  }
  return c;
}
// Bandada de grullas que cruza el valle por detrás de los montes cercanos
vec3 grullas(vec3 c, vec2 p, vec2 asp, float d, float luz, vec3 nie){
  if(luz<=0.||d>.42) return c;
  float ciclo=uT/24., paso=fract(ciclo), fila=floor(ciclo);
  for(int i=0;i<6;i++){
    float fi=float(i), k=ceil(fi/2.)*(mod(fi,2.)<.5?1.:-1.);
    vec2 pos=vec2(1.2-paso*1.55+abs(k)*.034/asp.x*1.6,(uVert>.5?.2:.17)+azar(vec2(fila,3.))*.1+k*.021-paso*.05+sin(uT*.8+fi)*.005)-uCam*(.25-D0);
    float tam=.03*(1.-.05*fi); vec2 l=(p-pos)*asp/tam; if(abs(l.x)>1.3||abs(l.y)>1.3) continue;
    float al=sin(uT*4.6+fi*1.3), x=abs(l.x*.6+l.y*.12), px=1.6/(tam*uTam.y);
    float cu=length(vec2(max(abs(l.x)-.62,0.),l.y+.04*l.x))-.052*(1.-.55*abs(l.x)); // cuello, cuerpo y patas
    vec2 w=vec2(l.x-.06,l.y); float env=w.y*-sign(al+.001); // las alas suben y bajan
    float an=.3*(1.-clamp(env/ (abs(al)*.95+.08),0.,1.)); float alas=max(abs(w.x+env*.25)-an*.75,max(-env,env-(abs(al)*.95+.08)));
    float m=1.-smoothstep(-px,px,min(cu,alas));
    c=mix(c,mix(mix(vec3(.1,.1,.14),vec3(1.),luz)*(.9+.1*al),nie,.2),m*.95);
  }
  return c;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uTam.y-gl_FragCoord.y)/uTam, asp=vec2(uTam.x/uTam.y,1.);
  float lado=uVert>.5?smoothstep(.34,.62,p.y):1.-smoothstep(.22,.6,p.x), b=lado*uNublo*4.6;
  float d,ag; vec3 c; vec4 nie=uNieA, vida=uVidaA;
  float n=nube(p*asp*3.4)*.62+nube(p*asp*11.)*.16, u=uMezcla*2.2+.3-length((p-uOri)*asp)-n;
  bool cambia=uMezcla>0.&&uMezcla<1.;
  if(!cambia||u<.0){ c=escena(uImA,uMaA,uKA,uNieA,uSolA,uLodA,uVidaA,uBarcaA,p,b,d,ag); }
  else { c=escena(uImB,uMaB,uKB,uNieB,uSolB,uLodB,uVidaB,uBarcaB,p,b,d,ag); nie=uNieB; vida=uVidaB; }
  c=grullas(c,p,asp,d,vida.w,nie.rgb);
  // Rey Mono
  vec2 pm=uM.xy-uCam*(uM.w-D0);
  float cs=cos(uM2.x), sn=sin(uM2.x);
  for(int i=0;i<2;i++){
    vec2 pp=p; float f=uM2.z;
    if(i==0){ if(ag<.05||uM2.w<=0.) continue; float yw=pm.y+uM.z*.62; if(p.y<yw) continue; pp.y=2.*yw-p.y; pp.x+=(ruido(vec2(p.x*20.,p.y*130.)+uT*1.4)-.5)*.02; f*=uM2.w*ag*exp(-(p.y-yw)*3.5); }
    vec2 l=(pp-pm)*asp; l=mat2(cs,-sn,sn,cs)*l/uM.z; float an=max(.12,abs(uM2.y)); l.x/=an;
    if(abs(l.x)<.5&&abs(l.y)<.5){
      vec4 m=textureLod(uMono,vec2((l.x+.5)*.5+(uM2.y<0.?.5:0.),l.y+.5),max(0.,log2(640./(uM.z*uTam.y))));
      float ve=i==0?1.:smoothstep(-.015,.03,uM.w-d);
      vec3 luz=mix(m.rgb,nie.rgb*m.a,clamp((1.-uM.w)*.7,0.,.6)); luz*=mix(vec3(1.),nie.rgb*1.25,.16);
      c=mix(c,c*(1.-m.a)+luz,ve*f);
    }
  }
  c=mix(c,aire(c,p,asp,d,vida,nie.rgb),1.-lado*.55);
  if(cambia){ // borde de la mancha: tinta fuera, brasa dentro
    c*=1.-.82*exp(-abs(min(u,0.))*13.)*step(u,0.);
    c+=vec3(1.,.6,.22)*exp(-abs(u)*46.)*.85+vec3(1.,.5,.15)*exp(-max(u,0.)*9.)*.28*step(0.,u);
  }
  c*=1.-.3*pow(length((p-.5)*vec2(1.,1.05)),2.);
  c=mix(c,vec3(1.,.95,.82),clamp(uLuz*1.6-length((p-uOri)*asp)*(1.-uLuz)*1.2,0.,1.));
  c+=(azar(gl_FragCoord.xy+fract(uT)*61.)-.5)/90.;
  sale=vec4(c,1.);
}`;

const suave = (t) => t * t * (3 - 2 * t);
const mezclar = (a, b, t) => a + (b - a) * t;

function programa(gl, pasos) {
  const p = gl.createProgram();
  for (const [tipo, texto] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, PIXEL.replaceAll("PASOS", String(pasos))]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, texto);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

const cargar = (src) => {
  const i = new Image();
  i.src = src;
  return i.decode().then(() => i);
};

function crear() {
  const lienzo = document.createElement("canvas");
  lienzo.className = "mh-lienzo";
  const gl = lienzo.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const quieto = prefiereQuietud();
  const pequeno = Math.min(innerWidth, innerHeight) < 600;
  const prog = programa(gl, pequeno ? 14 : 22);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
  const u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(prog, k)) });
  ["uImA", "uMaA", "uImB", "uMaB", "uMono"].forEach((n, i) => gl.uniform1i(u[n], i));

  const textura = (img, mip) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mip === "mono");
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };

  // --- mundos cargados (como mucho tres en la tarjeta gráfica)
  const guardados = new Map();
  let vertical = false, mono = null;
  const pedirMundo = (clave) => {
    const id = clave + (vertical ? "-m" : "");
    if (guardados.has(id)) return guardados.get(id).promesa;
    const m = { id, clave, lista: false };
    m.promesa = Promise.all([cargar(pinturaDe(clave, vertical)), cargar(`${RUTA}hondo/${id}.webp`)]).then(([im, ma]) => {
      m.im = textura(im, true);
      m.ma = textura(ma);
      m.ancho = im.naturalWidth;
      m.alto = im.naturalHeight;
      m.vista = MUNDOS[clave][vertical ? "movil" : "pc"].hondo;
      m.lista = true;
      return m;
    });
    m.promesa.catch(() => guardados.delete(id));
    guardados.set(id, m);
    return m.promesa;
  };
  const limpiar = () => {
    for (const [id, m] of guardados) {
      if (guardados.size <= 3) break;
      if (m === actual || m === proximo || !m.lista) continue;
      gl.deleteTexture(m.im);
      gl.deleteTexture(m.ma);
      guardados.delete(id);
    }
  };

  let caja = null, cuadro = 0, antes = 0, reloj = 8, escala = 1, lentos = [];
  let actual = null, proximo = null, pedido = "", escenaVista = "portada", turno = 0;
  let mezcla = 0, origen = [0.6, 0.35], luz = 0, nublo = 0, zoom = 0.02, espalda = false, alAcabar = null;
  const raton = { x: 0, y: 0, dx: 0, dy: 0 };
  const gotas = Array.from({ length: 4 }, () => [0, 0, -1]);
  let gota = 0, ultimaGota = 0;
  // Vuelo del Rey Mono: reposo · ida (hacia el fondo) · lejos · vuelta
  const vuelo = { fase: "lejos", t: 0, x: 0.6, y: 0.4, giro: 1, inclina: 0 };

  const medir = () => {
    if (!caja) return;
    const w = caja.clientWidth, h = caja.clientHeight;
    if (!w || !h) return;
    const e = Math.min(devicePixelRatio || 1, pequeno ? 1.7 : 1.5) * escala;
    const W = Math.round(w * e), H = Math.round(h * e);
    if (lienzo.width !== W || lienzo.height !== H) {
      lienzo.width = W;
      lienzo.height = H;
      gl.viewport(0, 0, W, H);
    }
    const v = w <= h;
    if (v !== vertical) {
      vertical = v;
      if (pedido) cambiar(pedido, true);
    }
    if (quieto) pintarUno();
  };
  const observador = new ResizeObserver(medir);

  const recorte = (m) => {
    const marco = lienzo.width / lienzo.height, pintura = m.ancho / m.alto, aire = 0.93; // un margen para mover la cámara
    const x = Math.min(1, marco / pintura) * aire, y = Math.min(1, pintura / marco) * aire;
    const [fx, fy] = m.vista.foco;
    return [x, y, Math.min(1 - x / 2 - 0.02, Math.max(x / 2 + 0.02, fx)), Math.min(1 - y / 2 - 0.02, Math.max(y / 2 + 0.02, fy))];
  };
  // Un punto de la pintura (0–1) llevado a la pantalla
  const enPantalla = (m, [x, y]) => {
    const [kx, ky, cx, cy] = recorte(m);
    return [Math.min(0.95, Math.max(0.05, (x - cx) / kx + 0.5)), Math.min(0.9, Math.max(0.08, (y - cy) / ky + 0.5))];
  };

  const ponerMundo = (letra, m) => {
    const k = recorte(m), v = m.vista;
    gl.uniform4f(u[`uK${letra}`], ...k);
    gl.uniform4f(u[`uNie${letra}`], ...v.niebla);
    gl.uniform4f(u[`uSol${letra}`], v.sol[0], v.sol[1], v.rayos, v.brillo);
    gl.uniform2f(u[`uLod${letra}`], Math.max(0, Math.log2((m.ancho * k[0]) / lienzo.width)), v.bruma);
    gl.uniform4f(u[`uVida${letra}`], ...v.vida);
    gl.uniform4f(u[`uBarca${letra}`], ...(v.barca || [0, 0, 0, 0]));
    const i = letra === "A" ? 0 : 2;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, m.im);
    gl.activeTexture(gl.TEXTURE0 + i + 1);
    gl.bindTexture(gl.TEXTURE_2D, m.ma);
  };

  function dibujar(dt) {
    if (!actual) return;
    const k = quieto ? 1 : 1 - Math.exp(-dt * 3.2);
    raton.x += (raton.dx - raton.x) * k;
    raton.y += (raton.dy - raton.y) * k;
    const acceso = escenaVista === "acceso";
    nublo += ((acceso ? 1 : 0) - nublo) * k * 0.7;
    const zMeta = (acceso ? 0.13 : 0.045) + (quieto ? 0 : 0.045 * Math.sin(reloj * 0.21)) + (vuelo.fase === "ida" || mezcla ? 0.07 : 0) + luz * 0.5;
    zoom += (zMeta - zoom) * k * 0.55;
    const camx = raton.x * 0.034 + (quieto ? 0 : Math.sin(reloj * 0.27) * 0.026), camy = raton.y * 0.02 + (quieto ? 0 : Math.sin(reloj * 0.19 + 1) * 0.012);

    // --- Rey Mono
    const m = proximo && mezcla > 0.4 ? proximo : actual;
    const lejos = enPantalla(m, m.vista.sol);
    const [rx, ry, rs] = m.vista.mono[acceso ? 1 : 0];
    vuelo.x += (rx - vuelo.x) * k * 0.6;
    vuelo.y += (ry - vuelo.y) * k * 0.6;
    vuelo.t += dt;
    let x = vuelo.x + raton.x * 0.018 + (quieto ? 0 : Math.sin(reloj * 0.43) * 0.012), y = vuelo.y + raton.y * 0.014 + (quieto ? 0 : Math.sin(reloj * 0.9) * 0.012), s = rs, d = 0.86, op = 1, cara = espalda ? -1 : 1;
    let gira = -raton.x * 0.07 + (quieto ? 0 : Math.sin(reloj * 0.7) * 0.03);
    if (vuelo.fase === "ida") {
      const t = Math.min(1, vuelo.t / 0.95), e = t * t * (2.2 - 1.2 * t);
      x = mezclar(x, lejos[0], e) + Math.sin(e * Math.PI) * 0.11;
      y = mezclar(y, lejos[1], e) - Math.sin(e * Math.PI) * 0.1;
      s = mezclar(s, 0.02, e ** 0.75);
      d = mezclar(d, 0.16, e);
      gira += Math.sin(e * Math.PI) * 0.5;
      op = 1 - Math.max(0, (t - 0.9) / 0.1);
      cara = -1;
    } else if (vuelo.fase === "lejos") op = 0;
    else if (vuelo.fase === "vuelta") {
      const t = Math.min(1, vuelo.t / 1.35), e = 1 - (1 - t) ** 3;
      x = mezclar(lejos[0], x, e) - Math.sin(e * Math.PI) * 0.13;
      y = mezclar(lejos[1], y, e) + Math.sin(e * Math.PI) * 0.09;
      s = mezclar(0.02, s, e ** 1.5);
      d = mezclar(0.16, d, e);
      gira -= Math.sin(e * Math.PI) * 0.35;
      op = Math.min(1, t * 8);
      if (t === 1) vuelo.fase = "reposo";
    }
    vuelo.giro += (cara - vuelo.giro) * (quieto ? 1 : 1 - Math.exp(-dt * 11));

    // --- mancha de tinta
    if (proximo && vuelo.fase === "lejos" && !mezcla) {
      origen = lejos;
      mezcla = 0.0001;
    }
    if (mezcla) {
      mezcla = Math.min(1, mezcla + dt / 1.7);
      if (mezcla > 0.42 && vuelo.fase === "lejos") Object.assign(vuelo, { fase: "vuelta", t: 0, x: proximo.vista.mono[acceso ? 1 : 0][0], y: proximo.vista.mono[acceso ? 1 : 0][1] });
      if (mezcla === 1) {
        actual = proximo;
        proximo = null;
        mezcla = 0;
        limpiar();
        if (pedido !== actual.clave) cambiar(pedido);
      }
    }
    if (alAcabar) {
      origen = lejos;
      luz = Math.min(1, luz + dt / 1.25);
    }

    gl.uniform2f(u.uTam, lienzo.width, lienzo.height);
    gl.uniform2f(u.uCam, camx, camy);
    gl.uniform1f(u.uT, reloj);
    gl.uniform1f(u.uZ, zoom);
    gl.uniform1f(u.uVert, vertical ? 1 : 0);
    gl.uniform1f(u.uNublo, nublo);
    gl.uniform1f(u.uLuz, suave(luz));
    gl.uniform1f(u.uMezcla, mezcla && suave(mezcla * 0.86 + 0.14 * mezcla));
    gl.uniform2f(u.uOri, ...origen);
    gl.uniform4f(u.uM, x, y, s, d);
    gl.uniform4f(u.uM2, gira, vuelo.giro, mono ? op : 0, vuelo.fase === "reposo" ? m.vista.reflejo || 0 : 0);
    gl.uniform3fv(u.uGota, gotas.flat());
    ponerMundo("A", actual);
    ponerMundo("B", proximo || actual);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, mono);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const paso = (ahora) => {
    cuadro = requestAnimationFrame(paso);
    const dt = Math.min(0.06, (ahora - antes) / 1000 || 0.016);
    if (antes && ahora - antes < 400) lentos.push(ahora - antes);
    antes = ahora;
    reloj += dt;
    for (const g of gotas) if (g[2] >= 0) g[2] = g[2] + dt > 3.5 ? -1 : g[2] + dt;
    // Si el equipo no llega, menos píxeles antes que menos fluidez
    if (lentos.length >= 24) {
      const media = lentos.reduce((a, b) => a + b) / lentos.length;
      lentos = [];
      if (media > 23 && escala > 0.45) {
        escala = Math.max(0.45, escala * 0.8);
        medir();
      }
    }
    dibujar(dt);
  };
  const pintarUno = () => requestAnimationFrame(() => dibujar(0));
  const andar = () => {
    cancelAnimationFrame(cuadro);
    cuadro = antes = 0;
    if (!caja || !actual || document.hidden) return;
    if (quieto) pintarUno();
    else cuadro = requestAnimationFrame(paso);
  };

  function cambiar(clave, deGolpe = false) {
    pedido = clave;
    const mio = ++turno;
    const primero = !actual;
    // Sale volando ya: si la pintura tarda, el hueco lo llena el vuelo y no una espera
    pedirMundo(clave).then((m) => {
      if (mio !== turno) return;
      if (primero || deGolpe || quieto) {
        actual = m;
        proximo = null;
        mezcla = 0;
        Object.assign(vuelo, { fase: quieto || deGolpe ? "reposo" : "vuelta", t: -0.5, x: m.vista.mono[escenaVista === "acceso" ? 1 : 0][0], y: m.vista.mono[escenaVista === "acceso" ? 1 : 0][1] });
        lienzo.classList.add("lista");
        limpiar();
        return andar();
      }
      if (mezcla || m === actual) return; // al acabar la mancha en curso se atiende lo último pedido
      proximo = m;
      Object.assign(vuelo, { fase: "ida", t: 0 });
      setTimeout(() => vuelo.fase === "ida" && !alAcabar && (vuelo.fase = "lejos"), 950);
    }, () => {});
  }

  const mover = (e) => {
    raton.dx = (e.clientX / innerWidth) * 2 - 1;
    raton.dy = (e.clientY / innerHeight) * 2 - 1;
    if (e.pointerType === "mouse" && performance.now() - ultimaGota > 420) soltar(e);
  };
  const soltar = (e) => {
    ultimaGota = performance.now();
    gotas[gota++ % 4] = [e.clientX / innerWidth, e.clientY / innerHeight, 0];
  };
  const inclinar = (e) => {
    if (e.gamma == null) return;
    raton.dx = Math.max(-1, Math.min(1, e.gamma / 28));
    raton.dy = Math.max(-1, Math.min(1, (e.beta - 45) / 32));
  };
  const oyentes = [["pointermove", mover], ["pointerdown", soltar], ["deviceorientation", inclinar]];

  lienzo.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(cuadro);
    lienzo.remove();
    unico = null; // la próxima pantalla lo vuelve a crear; mientras, la pintura fija
  });
  cargar(`${RUTA}hondo/mono.webp`).then((i) => { mono = textura(i, "mono"); if (quieto) andar(); }, () => {});

  return {
    montar(sitio, mundo, vista) {
      caja = sitio;
      escenaVista = vista;
      luz = 0;
      alAcabar = null;
      espalda = false;
      sitio.append(lienzo);
      observador.disconnect();
      observador.observe(sitio);
      medir();
      if (mundo !== pedido) cambiar(mundo, Boolean(actual));
      andar();
      document.addEventListener("visibilitychange", andar);
      if (!quieto) for (const [n, f] of oyentes) addEventListener(n, f, { passive: true });
      return () => {
        if (caja !== sitio) return;
        caja = null;
        observador.disconnect();
        cancelAnimationFrame(cuadro);
        document.removeEventListener("visibilitychange", andar);
        for (const [n, f] of oyentes) removeEventListener(n, f);
      };
    },
    elegir: (clave) => clave !== pedido && cambiar(clave),
    preparar: pedirMundo,
    /** Se da la vuelta mientras se escribe la contraseña. */
    deEspaldas(si) {
      espalda = si;
      if (quieto) andar();
    },
    /** Ha entrado: sale volando hacia la luz, y la luz lo llena todo. */
    despegar() {
      if (quieto) return;
      alAcabar = true;
      Object.assign(vuelo, { fase: "ida", t: 0 });
    },
  };
}

export const pinturaDe = (clave, vertical) => {
  const { arte } = MUNDOS[clave];
  return `${RUTA}sala/${arte}/${vertical ? "fondo-movil" : arte === "a2" ? "paisaje" : "fondo"}.webp`;
};

let unico;
/** El motor, o null si el navegador no puede con él. */
export function mundoHondo() {
  if (unico) return unico;
  if (unico === false) return null;
  try {
    unico = crear() || false;
  } catch (e) {
    console.warn("Mundo de la portada sin WebGL:", e.message);
    unico = false;
  }
  return unico || null;
}
