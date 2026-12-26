// Motor del reino del cielo (portada y acceso), en WebGL2: cuatro islas que flotan sobre un mar de nubes, cada una a su hora del día.
// Cada mundo es un trozo del mismo panorama (public/theme/reino/, hecho con scripts/portada-arte): pintura, mapas (profundidad, agua y
// nubes, luces, profundidad de lo de detrás) y la pintura de detrás. Los trozos vecinos se tocan, así que al elegir otro mundo la cámara
// vuela de una isla a la siguiente detrás del Rey Mono mientras cambia la luz. El sol, la luna, las estrellas, los fuegos, el agua que
// cae y las luces los pone el sombreador.
// Un solo lienzo para las dos pantallas: al pasar de la portada al formulario se muda de sitio y no se nota el cambio.
// Sin WebGL2 se queda la pintura fija que pone MundoHondo.jsx; con movimiento reducido se dibuja un solo fotograma.
import { prefiereQuietud } from "./vida.js";
import { MUNDOS } from "./mundosPuerta.js";
import { esMovilLigero, pedirLatido, soltarLatido } from "../../lib/latido.js";
import { cargarTextura, pedirPrograma, programasListos } from "../../lib/webglSuave.js";

const RUTA = `${import.meta.env.BASE_URL}theme/`;
const VERTICE = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
const PIXEL = `#version 300 es
precision highp float;
out vec4 sale;
uniform vec2 uTam, uCam; uniform float uT, uZ, uViaje, uNublo, uLuz, uVert, uAbre;
uniform sampler2D uImA, uMaA, uImB, uMaB, uPose, uVuela, uNube, uTrA, uTrB;
uniform vec4 uKA, uKB;           // recorte de la pintura: escala.xy, centro.zw (durante el vuelo, el centro se sale)
uniform vec2 uVel;               // velocidad del vuelo (con signo) y cuánto se lleva recorrido
uniform vec4 uNieA, uNieB;       // niebla: color y cantidad
uniform vec4 uSolA, uSolB;       // sol o luna: sitio.xy, rayos, radio (negativo: luna)
uniform vec4 uAstA, uAstB;       // color del astro · estrellas y fuegos artificiales
uniform vec4 uRueA, uRueB;       // la noria: centro.xy, radio, —
uniform vec2 uLodA, uLodB;       // nivel de detalle y horizonte de la niebla
uniform vec2 uOri;               // de dónde nace la mancha de tinta
uniform vec4 uVidaA, uVidaB;     // qué vuela por el aire (0 hojas, 1 pétalos, 2 chispas, 3 farolillos), viento en las ramas, cantidad, luz de las grullas
uniform vec4 uM, uM2;            // Rey Mono: pies.xy, alto, profundidad · giro, aplastado, opacidad, reflejo
uniform vec4 uQ;                 // lámina (0 de pie, 1 volando), fotograma, el siguiente, cuánto de cada uno
uniform vec4 uQ2;                // espejo (1, -1), ancho de la nube, cuánto se hunde, inclinación de la nube
uniform vec4 uEst[15];           // estela: sitio.xy, grueso, profundidad
uniform vec4 uDest, uAro;        // destello: sitio.xy, fuerza · aro de nubes al posarse: sitio.xy, avance, tamaño
uniform vec3 uGota[4];
const float D0=.45;

float azar(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y); }
float nube(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ruido(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
float capa(sampler2D m, vec2 q, float n){ return texture(m,vec2(clamp(q.x,.002,.998),(clamp(q.y,.004,.996)+n)/4.)).r; }
// La profundidad se lee sin suavizar: un borde es un escalón, no una cuesta
vec2 pizca=vec2(0);
float hondura(sampler2D m, vec2 q){ q+=pizca; vec2 t=vec2(textureSize(m,0)); q=vec2(clamp(q.x,.002,.998),clamp(q.y,.004,.996)/4.); return texelFetch(m,ivec2(q*t),0).r; }

// Busca qué punto de la pintura se ve por este píxel con la cámara desplazada
vec2 mirar(sampler2D m, vec2 uv, vec2 v, out float d, out bool tras){
  vec2 tam=vec2(textureSize(m,0)); pizca=(vec2(azar(gl_FragCoord.xy),azar(gl_FragCoord.yx+7.))-.5)*.5/vec2(tam.x,tam.y/4.); // deshace el escalón del mapa
  float paso=1./float(PASOS), h=1., antes=1., dAntes=0.; tras=false; vec2 q=uv-v*(1.-D0); d=hondura(m,q); bool toca=d>=h-paso;
  for(int i=0;i<PASOS&&!toca;i++){
    antes=h; dAntes=d; h-=paso; q=uv-v*(h-D0); d=hondura(m,q);
    toca=d>=h&&d-h<paso*2.4; // si lo que hay está mucho más cerca, la mirada le pasa por detrás: así el canto no se estira
  }
  if(!toca||h<dAntes-paso){ // salió por detrás de algo: lo que se ve ahí es la pintura de detrás
    tras=true; q=uv-v*(h-D0); for(int i=0;i<3;i++){ d=capa(m,q,3.); q=uv-v*(d-D0); } return q;
  }
  float e=d-h, f=max(0.,antes-dAntes), k=clamp(e/max(1e-4,e+f),0.,1.);
  h=mix(h,antes,k); q=uv-v*(h-D0); d=hondura(m,q); return q;
}
vec3 pintura(sampler2D im, vec2 q, float lod, float b){
  if(b<.15) return textureLod(im,q,lod+b).rgb;
  vec2 r=vec2(exp2(lod+b)*.8)/vec2(textureSize(im,0)); float g=azar(gl_FragCoord.xy)*6.28; mat2 R=mat2(cos(g),sin(g),-sin(g),cos(g));
  return (textureLod(im,q+R*vec2(r.x,0),lod+b).rgb+textureLod(im,q-R*vec2(r.x,0),lod+b).rgb+textureLod(im,q+R*vec2(0,r.y),lod+b).rgb+textureLod(im,q-R*vec2(0,r.y),lod+b).rgb)*.25;
}
// Cielo de verdad: astro nítido, estrellas y fuegos artificiales, detrás de todo
vec3 cielo(vec3 c, vec2 q, vec2 esc, vec4 sol, vec4 ast){
  vec2 l=(q-sol.xy)*esc; float r=length(l), ra=abs(sol.w); // en altos de pantalla
  if(ast.a>0.){
    vec2 g=q*esc*62., id=floor(g); float h=azar(id); vec2 o=fract(g)-.5-(vec2(azar(id+3.1),azar(id+8.7))-.5)*.7;
    float br=step(.72,h)*exp(-dot(o,o)*mix(260.,70.,step(.965,h)))*(.45+.55*sin(uT*(1.+h*3.)+h*50.))*smoothstep(.42,.1,q.y);
    c+=vec3(.85,.9,1.)*max(0.,br)*ast.a;
  }
  c+=ast.rgb*(exp(-max(0.,r-ra)*7.)*.42+exp(-max(0.,r-ra)*26.)*.4)*(1.-.35*c);
  float borde=1.6/uTam.y, m=1.-smoothstep(ra-borde,ra+borde,r); vec3 cu=ast.rgb;
  if(sol.w<0.){ vec2 b=l/ra; float cr=nube(b*2.1+4.)*.7+ruido(b*6.)*.3; cu=mix(ast.rgb*vec3(.74,.76,.9),vec3(1.,.985,.93),smoothstep(.3,.62,cr))*(1.-.22*dot(b,b)); }
  else cu=mix(vec3(1.,.99,.93),ast.rgb*1.08,smoothstep(.2,1.,r/ra));
  return mix(c,cu,m);
}
vec3 fuegos(vec2 q, vec2 esc){
  vec3 s=vec3(0.);
  for(int i=0;i<3;i++){
    float fi=float(i), T=uT/3.4+fi*.37, n=floor(T), e=fract(T); vec2 c0=vec2(.12+.62*azar(vec2(n,fi*7.+1.)),.1+.17*azar(vec2(n+5.,fi)));
    if(uVert>.5) c0=vec2(.2+.6*azar(vec2(n,fi*7.+1.)),.05+.11*azar(vec2(n+5.,fi)));
    vec2 l=(q-c0)*esc; float tam=.10+.07*azar(vec2(n,fi+2.)); vec3 co=.6+.4*cos(6.28*(azar(vec2(n,fi+9.))+vec3(0.,.33,.67)));
    if(e<.2){ float k=e/.2; vec2 b=l-vec2(0.,(1.-k)*(1.-k)*.42); s+=vec3(1.,.8,.5)*exp(-abs(b.x)*900.)*smoothstep(.09,0.,b.y)*step(0.,b.y)*.8; continue; }
    float k=(e-.2)/.8, R=tam*(1.-pow(1.-k,3.2)); l.y-=k*k*.05; float r=length(l); if(r>tam*1.4) continue;
    for(int j=0;j<2;j++){
      float N=j==0?26.:15., Rj=R*(j==0?1.:.56), a=atan(l.y,l.x)/6.2832*N+fi, id=floor(a); float ja=azar(vec2(id,n+float(j)*3.));
      vec2 g=vec2((fract(a)-.5)*6.2832*r/N,r-Rj*(.9+.2*ja)); float cola=g.y<0.?.16:1.; g.y*=cola;
      float br=exp(-dot(g,g)*mix(130000.,60000.,k)); s+=mix(co,vec3(1.,.93,.75),j==0?.25:.7)*br*(1.-k)*(1.+.7*sin(uT*30.+ja*60.)*k)*1.6;
    }
    s+=co*exp(-r*r*900.)*max(0.,1.-k*5.)*1.5+co*exp(-r*r*50.)*.16*(1.-k)*(1.-k);
  }
  return s;
}
vec3 escena(sampler2D im, sampler2D ma, sampler2D tr, vec4 k, vec4 nie, vec4 sol, vec2 lod, vec4 vida, vec4 ast, vec4 rue, vec2 p, float b, out float d){
  vec2 asp=vec2(uTam.x/uTam.y,1.), uv=(p-.5)*k.xy+k.zw, esc=asp/k.xy;
  vec2 v=uCam*k.xy+(uv-vec2(k.z,sol.y))*uZ;
  bool tras; vec2 q=mirar(ma,uv,v,d,tras);
  float ma1=capa(ma,q,1.), agua=smoothstep(.72,.95,ma1), nu=smoothstep(.3,.45,ma1)*(1.-smoothstep(.55,.7,ma1));
  // viento: racha que recorre el reino y mueve las hojas y los farolillos, no la piedra ni las nubes
  float racha=.45+.55*ruido(vec2(q.x*2.-uT*.55,uT*.13));
  // el dedo abre ondas en las nubes
  float brillo=0.;
  if(nu>.05){ vec2 o=vec2(0.); for(int i=0;i<4;i++){ float e=uGota[i].z; if(e<0.) continue; vec2 l=(p-uGota[i].xy)*asp*vec2(1.,1.9); float r=length(l);
      float w=sin((r-e*.26)*52.)*exp(-abs(r-e*.26)*17.)*exp(-e*1.5); o+=l/max(r,.02)*w*.010; brillo+=max(0.,w)*.16; } q+=o*nu; }
  vec3 c=tras?pintura(tr,q,max(0.,lod.x-1.),max(0.,b-1.2)):pintura(im,q,lod.x,b);
  float ci=1.-smoothstep(.04,.15,capa(ma,q,0.)); // con el mapa suavizado: el canto de los montes no sale dentado
  if(ci>.01){ // las nubes altas corren (dos copias que se relevan) y detrás va el cielo
    float f1=fract(uT*.035), f2=fract(uT*.035+.5); vec2 co=vec2(-.06,.005*sin(q.x*9.)), a1=q+co*(f1-.5), a2=q+co*(f2-.5);
    vec3 k1=hondura(ma,a1)<.04?pintura(im,a1,lod.x,b):c, k2=hondura(ma,a2)<.04?pintura(im,a2,lod.x,b):c;
    vec3 y=mix(k1,k2,abs(f1*2.-1.)); y=cielo(y,q,esc,sol,ast); c=mix(c,y,ci);
  }
  if(ast.a>.5&&d<.4&&uNublo<.9) c+=fuegos(q,esc)*(1.-smoothstep(.2,.36,d))*(1.-uNublo);
  if(nu>.05&&!tras){ // el mar de nubes hierve despacio
    float f1=fract(uT*.05), f2=fract(uT*.05+.5); vec2 co=vec2(-.016,-.004)*(.3+d);
    c=mix(c,mix(textureLod(im,q+co*(f1-.5),lod.x+b).rgb,textureLod(im,q+co*(f2-.5),lod.x+b).rgb,abs(f1*2.-1.)),nu*(1.-smoothstep(.0,.12,fwidth(d)*4.)));
    c+=nie.rgb*brillo*nu;
  }
  if(agua>.02){ // cascadas: hilos que caen, más deprisa cuanto más abajo
    float h=ruido(vec2(q.x*520.,q.y*34.-uT*3.4))*.6+ruido(vec2(q.x*210.,q.y*15.-uT*2.1))*.4; c+=(h-.46)*agua*.5*(.35+.65*dot(c,vec3(.33)));
  }
  // luces: titilan; las de la noria corren en círculo
  float l=capa(ma,q,2.), t=.5+.5*sin(uT*1.3+floor(q.x*43.)*2.1)*sin(uT*2.7+floor(q.x*37.)*1.3);
  if(rue.z>0.){ vec2 w=(q-rue.xy)*esc; if(length(w)<rue.z) t=pow(.5+.5*sin(atan(w.y,w.x)*2.-uT*2.4),2.)*1.7; }
  c+=c*l*(.1+.5*t);
  // resplandor de lo que brilla (faroles, ventanas, canto de las nubes)
  vec3 re=textureLod(im,clamp(q,.01,.99),lod.x+4.5).rgb; float lu=max(re.r,re.g); c+=re*smoothstep(ast.a>.5?.42:.8,1.,lu)*(ast.a>.5?.75:.16)*(1.-c*.7);
  // jirones que pasan por entre las islas
  float banda=exp(-pow((q.y-lod.y)*4.2,2.));
  float f=smoothstep(.40,.8,nube(q*esc*vec2(1.3,3.6)+vec2(uT*.05,sin(uT*.05)*.3)+d*3.));
  c=mix(c,nie.rgb,clamp(f*nie.a*(.2+banda)*(1.-d*.95)*(1.-ci*.8),0.,.8));
  float bajo=smoothstep(.42,.82,nube(vec2(p.x*asp.x*1.3-uT*.05-uVel.y*3.,p.y*3.4+uT*.012)-uCam*3.))*smoothstep(.62,1.05,p.y);
  c=mix(c,nie.rgb,bajo*nie.a*.5);
  // rayos de luz: los tapa lo cercano
  vec2 s=(q-sol.xy)*esc; float r=length(s); vec2 di=s/max(r,1e-4);
  float ra=ruido(di*3.4+vec2(uT*.11,7.))*.6+ruido(di*8.5+vec2(3.,uT*.15))*.4; ra=smoothstep(.36,.86,ra);
  c+=ast.rgb*sol.z*(ra*.8*smoothstep(1.3,.0,r)*smoothstep(.05,.25,r)+.3*exp(-r*r*7.))*(1.-d*.8)*(1.-.55*c);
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
// Bandada que cruza el valle por detrás de los montes cercanos
vec3 grullas(vec3 c, vec2 p, vec2 asp, float d, float luz, vec3 nie){
  if(luz<=0.||d>.42) return c;
  float ciclo=uT/24., paso=fract(ciclo), fila=floor(ciclo);
  for(int i=0;i<6;i++){
    float fi=float(i), k=ceil(fi/2.)*(mod(fi,2.)<.5?1.:-1.);
    vec2 pos=vec2(-uVel.y*2.+1.2-paso*1.55+abs(k)*.034/asp.x*1.6,(uVert>.5?.2:.17)+azar(vec2(fila,3.))*.1+k*.021-paso*.05+sin(uT*.8+fi)*.005)-uCam*(.25-D0);
    float tam=.021*(1.-.07*fi); vec2 l=(p-pos)*asp/tam; if(abs(l.x)>1.3||abs(l.y)>1.3) continue;
    // dos trazos de pincel que baten: el ala se dobla por la mitad y se afina en la punta
    float al=sin(uT*(3.4+.3*mod(fi,3.))+fi*1.3), x=abs(l.x), px=1.8/(tam*uTam.y);
    float y=l.y+.1*al+(.62*al+.12)*x*(1.-.62*x)*1.3-.16*x*x, gr=.085*(1.-smoothstep(.15,1.,x))+.012;
    float m=(1.-smoothstep(gr-px,gr+px,abs(y)))*(1.-smoothstep(.96,1.,x));
    m=max(m,1.-smoothstep(1.-px*8.,1.+px*8.,length(vec2(l.x/.13,(l.y+.1*al)/.1))));
    c=mix(c,mix(mix(vec3(.92,.84,.8),vec3(.13,.15,.2),luz),nie,.28),m*.8);
  }
  return c;
}
vec4 fotograma(vec2 l, float n){
  vec2 reja=uQ.x<.5?vec2(8,5):vec2(7,5); vec2 c=clamp(l,.004,.996);
  vec2 uv=(vec2(mod(n,reja.x),floor(n/reja.x))+c)/reja, t=vec2(uQ.x<.5?textureSize(uPose,0):textureSize(uVuela,0));
  float lod=clamp(log2(t.y/reja.y/(uM.z*uTam.y)),0.,3.);
  return uQ.x<.5?textureLod(uPose,uv,lod):textureLod(uVuela,uv,lod);
}
// l: respecto a los pies, en altos del mono (y hacia arriba es negativa)
vec4 elMono(vec2 l){
  l.x*=uQ2.x; vec2 c=uQ.x<.5?vec2(l.x*CELDA_P.x+.5,l.y*CELDA_P.y+CELDA_P.z):vec2(l.x*CELDA_V.x+.5,l.y*CELDA_V.y+CELDA_V.z);
  if(c.x<0.||c.x>1.||c.y<0.||c.y>1.) return vec4(0);
  vec4 m=fotograma(c,uQ.y); if(uQ.w>.01) m=mix(m,fotograma(c,uQ.z),uQ.w); return m;
}
// La nube dorada: la misma pintura, con los bordes siempre rizándose
vec4 laNube(vec2 l, float frente){
  l.y-=uQ2.z; float s=sin(uQ2.w),k=cos(uQ2.w); l=mat2(k,-s,s,k)*l; l.x*=uQ2.x;
  vec2 q=l/vec2(uQ2.y,uQ2.y*.3); if(abs(q.x)>.62||abs(q.y)>.8) return vec4(0);
  q+=(vec2(ruido(q*vec2(5.,3.)+vec2(uT*.9,0.)),ruido(q*vec2(6.,3.)+vec2(uT*1.1,7.)))-.5)*vec2(.05,.13); q.y*=1.+.05*sin(uT*2.1+q.x*5.);
  vec2 c=q+.5; float halo=exp(-dot(q*vec2(1.7,1.5),q*vec2(1.7,1.5))*2.6)*.3;
  vec4 m=c.x<0.||c.x>1.||c.y<0.||c.y>1.?vec4(0):textureLod(uNube,c,clamp(log2(900./(uQ2.y*uM.z*uTam.y)),0.,5.));
  m.rgb=min(m.rgb*1.1,vec3(m.a));
  if(frente>0.) return m*smoothstep(.02,.2,q.y+.04*sin(q.x*19.));
  return vec4(m.rgb+vec3(1.,.66,.24)*halo*(1.-m.a),m.a);
}
// Estela de luz y nube por donde ha pasado
vec3 estela(vec3 c, vec2 p, vec2 asp, float d){
  float cerca=9., t=0., gr=0., z=0.;
  for(int i=0;i<14;i++){
    vec4 a=uEst[i], b=uEst[i+1]; if(b.z<=0.) break;
    vec2 pa=(p-a.xy)*asp, ba=(b.xy-a.xy)*asp; float h=clamp(dot(pa,ba)/max(1e-6,dot(ba,ba)),0.,1.), g=mix(a.z,b.z,h);
    float e=length(pa-ba*h)/max(g,1e-4); if(e<cerca){ cerca=e; t=(float(i)+h)/14.; gr=g; z=mix(a.w,b.w,h); }
  }
  if(cerca>3.) return c;
  float ve=smoothstep(-.03,.04,z-d)*(1.-t), hilo=ruido(vec2(t*26.+uT*5.,cerca*3.)), nu=smoothstep(1.25,.1,cerca+hilo*.55);
  c=mix(c,vec3(1.,.88,.58),nu*ve*.72);
  return c+vec3(1.,.7,.28)*(exp(-cerca*cerca*1.6)*.42+exp(-cerca*cerca*26.)*.8)*ve;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uTam.y-gl_FragCoord.y)/uTam, asp=vec2(uTam.x/uTam.y,1.);
  float lado=uVert>.5?smoothstep(.34,.62,p.y):1.-smoothstep(.22,.6,p.x), b=lado*uNublo*4.6;
  float d; vec3 c; vec4 nie=uNieA, vida=uVidaA;
  float ve0=abs(uVel.x); b+=ve0*2.6*(.35+.65*smoothstep(.3,.9,p.y));
  float w=0.; if(uViaje>.0){ // vuelo: el trozo de panorama que llega entra por delante y se funde con el que se va
    float s=sign(uVel.x), a=(p.x-.5)*uKA.x+uKA.z, z=(p.x-.5)*uKB.x+uKB.z, da=s>0.?1.-a:a, db=s>0.?z:1.-z, n=(nube(p*asp*2.6)-.47)*.3;
    w=da<=.012?1.:db<=.012?0.:smoothstep(.2,.8,db/(da+db)+n);
  }
  if(w<1.) c=escena(uImA,uMaA,uTrA,uKA,uNieA,uSolA,uLodA,uVidaA,uAstA,uRueA,p,b,d);
  if(w>0.){ float d2; vec3 c2=escena(uImB,uMaB,uTrB,uKB,uNieB,uSolB,uLodB,uVidaB,uAstB,uRueB,p,b,d2); if(w<1.){ c=mix(c,c2,w); d=mix(d,d2,step(.5,w)); } else { c=c2; d=d2; } nie=mix(nie,uNieB,w); if(w>.5) vida=uVidaB; }
  if(ve0>.02){ // nubes que pasan volando a los lados
    float x=p.x*asp.x+uVel.y*6.; float n1=nube(vec2(x*.8,p.y*5.+2.)), n2=nube(vec2(x*1.7+uVel.y*7.,p.y*9.));
    float m=smoothstep(.44,.8,n1*.65+n2*.4)*ve0*(.35+.9*pow(abs(p.y-.45)*2.,1.2)); c=mix(c,mix(nie.rgb,vec3(1.),.3),min(.9,m));
  }
  c=grullas(c,p,asp,d,vida.w,nie.rgb);
  // Rey Mono: estela, nube, él, y el borde de la nube por delante de los pies
  if(uEst[1].z>0.) c=estela(c,p,asp,d);
  vec2 pm=uM.xy-uCam*(uM.w-D0);
  if(uAro.z>0.&&uAro.z<1.){ // al posarse, la nube salpica
    vec2 l=(p-uAro.xy+uCam*(uM.w-D0))*asp/uAro.w; l.y*=2.7; float a=atan(l.y,l.x), rr=.25+.95*(1.-pow(1.-uAro.z,3.)), an=.1+.17*uAro.z;
    float m=smoothstep(an,0.,abs(length(l)-rr)-an*(ruido(vec2(cos(a),sin(a))*4.+uT*.6)-.35)*1.6);
    c=mix(c,vec3(1.,.9,.66),m*.8*(1.-uAro.z)*(1.-uAro.z*.4));
  }
  float cs=cos(uM2.x), sn=sin(uM2.x);
  {
    vec2 pp=p; float f=uM2.z;
    vec2 l0=(pp-pm)*asp/uM.z; if(f>0.&&abs(l0.x)<1.7&&abs(l0.y)<1.7){
    vec2 l=mat2(cs,-sn,sn,cs)*(l0+vec2(0.,.45))-vec2(0.,.45); vec2 lm=vec2(l.x*uM2.y,l.y/uM2.y);
    float ve=smoothstep(-.015,.03,uM.w-d)*f, le=clamp((1.-uM.w)*.7,0.,.6);
    vec4 n=laNube(l,0.), m=elMono(lm), n2=laNube(l,1.);
    m.rgb*=mix(vec3(1.),nie.rgb*1.25,.13);
    vec3 v=c*(1.-n.a)+n.rgb; v=v*(1.-m.a)+m.rgb; v=v*(1.-n2.a)+n2.rgb;
    c=mix(c,mix(v,mix(v,nie.rgb,le),max(max(n.a,m.a),n2.a)),ve); }
  }
  if(uDest.z>0.){ // destello donde desaparece o de donde llega
    vec2 l=(p-uDest.xy)*asp; float r=length(l), g=uDest.z;
    c+=vec3(1.,.82,.5)*(exp(-r*r*900.)*2.2+exp(-r*22.)*.55+(exp(-abs(l.x)*9.)*exp(-l.y*l.y*90000./(1.+g*8.))+exp(-abs(l.y)*16.)*exp(-l.x*l.x*90000./(1.+g*8.)))*1.3)*g;
  }
  c=mix(c,aire(c,p,asp,d,vida,nie.rgb),1.-lado*.55);
  if(uAbre>0.){ // apertura: se sale de entre las nubes y el reino aparece
    vec2 l=(p-vec2(uVert>.5?.5:.62,.4))*asp; float r=length(l), n=nube(l*(2.6-uAbre*1.3)+vec2(uT*.1,3.))*.75+nube(l*7.+uT*.2)*.22;
    float m=smoothstep(-.12,.2,uAbre*2.3-.32-n*.9-(1.-uAbre)*.2+(r-.55)*.75*step(uAbre,.98)); vec3 bl=mix(nie.rgb,vec3(1.),.5)*(.8+.45*n)+vec3(1.,.85,.6)*exp(-r*r*5.)*.22;
    c=mix(c,bl,m);
  }
  c*=1.-.3*pow(length((p-.5)*vec2(1.,1.05)),2.);
  c=mix(c,vec3(1.,.95,.82),clamp(uLuz*1.6-length((p-uOri)*asp)*(1.-uLuz)*1.2,0.,1.));
  c+=(azar(gl_FragCoord.xy+fract(uT)*61.)-.5)/90.;
  sale=vec4(c,1.);
}`;

// Láminas del Rey Mono (public/theme/hondo/mono-*.webp): altos del mono que caben en una celda (x, y) y dónde pisa
const CELDA_P = "vec3(1./1.4, 1./1.65, .86)", CELDA_V = "vec3(1./1.75, 1./1.75, .74)";
const PASO = 60; // grados de una isla a la siguiente (scripts/portada-arte/reino.py)
const VUELO = 2.5; // s que dura el vuelo de una isla a otra
const GIRO = 27, POSES = 39; // de pie: 0–26 gira el bastón, 27–38 respira
const LLEGA = 14, SEVA = 21; // volando: 0–13 llega de frente, 14–34 se da la vuelta y se aleja

const CLAVES = Object.keys(MUNDOS), vecino = (c) => CLAVES[(CLAVES.indexOf(c) + 1) % CLAVES.length];
const suave = (t) => t * t * (3 - 2 * t);
const mezclar = (a, b, t) => a + (b - a) * t;

const pixel = (pasos) => PIXEL.replaceAll("PASOS", String(pasos)).replaceAll("CELDA_P", CELDA_P).replaceAll("CELDA_V", CELDA_V);

function crear() {
  const lienzo = document.createElement("canvas");
  lienzo.className = "mh-lienzo";
  const gl = lienzo.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const quieto = prefiereQuietud();
  const pequeno = Math.min(innerWidth, innerHeight) < 600;
  // El sombreador es largo: se compila mientras la página se pinta y, hasta que está, se ve la pintura fija
  const prog = pedirPrograma(gl, VERTICE, pixel(pequeno ? 16 : 30), { a: 0 });
  let compilado = false;
  programasListos(gl, [prog]).then(
    () => {
      gl.useProgram(prog);
      ["uImA", "uMaA", "uImB", "uMaB", "uPose", "uVuela", "uNube", "uTrA", "uTrB"].forEach((n, i) => gl.uniform1i(u[n], i));
      compilado = true;
      andar();
    },
    (e) => {
      console.warn("Mundo de la portada sin WebGL:", e.message);
      lienzo.remove();
      unico = false;
    },
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(prog, k)) });

  const textura = (img, mip) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mip === "mono"); // solo cuenta si `img` es una <img>
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    img.close?.();
    return t;
  };

  // --- mundos cargados (como mucho tres en la tarjeta gráfica)
  const guardados = new Map();
  let vertical = false;
  const mono = {};
  const pedirMundo = (clave) => {
    const id = clave + (vertical ? "-m" : "");
    if (guardados.has(id)) return guardados.get(id).promesa;
    const m = { id, clave, lista: false };
    m.promesa = Promise.all([cargarTextura(pinturaDe(clave, vertical)), cargarTextura(`${RUTA}reino/${id}-mapa.webp`), cargarTextura(`${RUTA}reino/${id}-tras.webp`)]).then(([im, ma, tr]) => {
      m.ancho = im.naturalWidth || im.width; // antes de subirla: después ya no tiene medidas
      m.alto = im.naturalHeight || im.height;
      m.im = textura(im, true);
      m.ma = textura(ma);
      m.tr = textura(tr, true);
      m.vista = { ...MUNDOS[clave], ...MUNDOS[clave][vertical ? "movil" : "pc"] };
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
      gl.deleteTexture(m.tr);
      guardados.delete(id);
    }
  };

  let lucida = false, tranquilo = false;
  let caja = null, cuadro = 0, antes = 0, reloj = 8, escala = 1, lentos = [];
  let actual = null, proximo = null, pedido = "", escenaVista = "portada", turno = 0;
  let viaje = 0, sentido = 1, abre = 0, origen = [0.6, 0.35], luz = 0, nublo = 0, zoom = 0.02, espalda = false, alAcabar = null;
  const raton = { x: 0, y: 0, dx: 0, dy: 0 };
  const gotas = Array.from({ length: 4 }, () => [0, 0, -1]);
  let gota = 0, ultimaGota = 0;
  // Vuelo del Rey Mono: reposo · ida (toma impulso y se aleja) · lejos · vuelta (llega, frena y se posa)
  const vuelo = { fase: "lejos", t: 0, x: 0.6, y: 0.4, giro: 9, vuelta: 0 };
  const rastro = Array.from({ length: 15 }, () => [0, 0, 0, 0]);
  let destello = [0, 0, 0], aro = [0, 0, 0, 0.2], pulso = 0;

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
    const { isla, foco } = m.vista, a = escenaVista === "acceso" ? 1 : 0;
    const fx = isla[0] - (foco[a] - 0.5) * x; // la isla cae siempre en el mismo sitio de la pantalla
    return [x, y, Math.min(1 - x / 2 - 0.02, Math.max(x / 2 + 0.02, fx)), Math.min(1 - y / 2 - 0.02, Math.max(y / 2 + 0.02, isla[1]))];
  };
  // Un punto de la pintura (0–1) llevado a la pantalla
  const enPantalla = (m, [x, y]) => {
    const [kx, ky, cx, cy] = recorte(m);
    return [Math.min(0.95, Math.max(0.05, (x - cx) / kx + 0.5)), Math.min(0.9, Math.max(0.08, (y - cy) / ky + 0.5))];
  };

  // Dónde pisa el Rey Mono en este mundo
  const posada = (m) => {
    const [x, y, s] = m.vista.mono[escenaVista === "acceso" ? 1 : 0];
    return { x, y: y + s * 0.34 };
  };

  const ponerMundo = (letra, m, corre) => {
    const k = recorte(m), v = m.vista;
    k[2] += corre;
    gl.uniform4f(u[`uK${letra}`], ...k);
    gl.uniform4f(u[`uNie${letra}`], ...v.niebla);
    gl.uniform4f(u[`uSol${letra}`], v.sol[0], v.sol[1], v.rayos, v.sol[2]);
    gl.uniform4f(u[`uAst${letra}`], ...v.astro);
    gl.uniform4f(u[`uRue${letra}`], ...(v.rueda || [0, 0, 0]), 0);
    gl.uniform2f(u[`uLod${letra}`], Math.max(0, Math.log2((m.ancho * k[0]) / lienzo.width)), v.bruma);
    gl.uniform4f(u[`uVida${letra}`], ...v.vida);
    const i = letra === "A" ? 0 : 2;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, m.im);
    gl.activeTexture(gl.TEXTURE0 + i + 1);
    gl.bindTexture(gl.TEXTURE_2D, m.ma);
    gl.activeTexture(gl.TEXTURE7 + i / 2);
    gl.bindTexture(gl.TEXTURE_2D, m.tr);
  };

  // dtR: tiempo de reloj; la apertura y los vuelos duran lo mismo aunque el equipo vaya a tirones
  function dibujar(dt, dtR = dt) {
    if (!actual || !compilado) return;
    const k = quieto ? 1 : 1 - Math.exp(-dt * 3.2);
    raton.x += (raton.dx - raton.x) * k;
    raton.y += (raton.dy - raton.y) * k;
    const acceso = escenaVista === "acceso";
    nublo += ((acceso ? 1 : 0) - nublo) * k * 0.7;
    const zMeta = (acceso ? 0.13 : 0.045) + (quieto ? 0 : 0.035 * Math.sin(reloj * 0.21)) + (vuelo.fase === "ida" ? 0.07 : 0) + luz * 0.5;
    zoom += (zMeta - zoom) * k * 0.55;
    abre = Math.max(0, abre - dtR / 2.4);
    // Vuelo entre islas: se arranca y se frena con suavidad; lo cercano pasa más deprisa
    if (viaje) viaje = Math.min(1, viaje + dtR / VUELO);
    const ev = viaje ** 3 * (viaje * (viaje * 6 - 15) + 10), vel = 16 * (viaje * (1 - viaje)) ** 2 * sentido;
    const camx = raton.x * 0.036 + vel * 0.05 + (quieto ? 0 : Math.sin(reloj * 0.27) * 0.024), camy = raton.y * 0.026 + (quieto ? 0 : Math.sin(reloj * 0.19 + 1) * 0.012);

    // --- Rey Mono
    const m = proximo && viaje > 0.4 ? proximo : actual;
    const lejos = enPantalla(m, m.vista.sol), marco = lienzo.width / lienzo.height;
    const [rx, ry0, rs] = m.vista.mono[acceso ? 1 : 0], ry = ry0 + rs * 0.34;
    const alto = rs * 0.82;
    if (vuelo.fase !== "viaje") vuelo.x += (rx - vuelo.x) * k * 0.6;
    if (vuelo.fase !== "viaje") vuelo.y += (ry - vuelo.y) * k * 0.6;
    const listo = mono.pose && mono.vuela && mono.nube;
    if (listo || vuelo.fase === "ida") vuelo.t += dt;
    const flota = quieto ? 0 : Math.sin(reloj * 1.15);
    const cx = vuelo.x + raton.x * 0.018 + (quieto ? 0 : Math.sin(reloj * 0.43) * 0.01), cy = vuelo.y + raton.y * 0.014 + flota * 0.009;
    let x = cx, y = cy, s = alto, d = 0.86, op = 1, gira = -raton.x * 0.05 + (quieto ? 0 : Math.sin(reloj * 0.7) * 0.018);
    let aplasta = 1 + flota * 0.008, lamina = 0, foto = POSES - 1, foto2 = foto, entre = 0, espejo = 1, ancho = 1.42, hunde = 0.05, ladea = 0, volando = false;
    if (vuelo.fase === "reposo") {
      vuelo.giro += dt;
      if (vuelo.giro > 13 && !espalda) vuelo.giro = 0; // de vez en cuando vuelve a lucirse con el bastón
      const n = vuelo.giro * 15;
      if (quieto) foto = foto2 = GIRO + 4;
      else if (n < GIRO) foto = foto2 = Math.floor(n);
      else {
        const v = (n / 15 - GIRO / 15) * 2.4, pares = POSES - GIRO - 1, q = pares - Math.abs((v % (pares * 2)) - pares);
        foto = GIRO + Math.floor(q);
        foto2 = Math.min(POSES - 1, foto + 1);
        entre = suave(q % 1);
      }
      // Al posarse, rebota y se asienta
      const b = vuelo.t;
      if (!quieto) aplasta *= 1 - 0.17 * Math.exp(-b * 5.5) * Math.cos(b * 15);
      if (!quieto) y += 0.03 * Math.exp(-b * 5) * Math.sin(b * 13);
      // Se da la vuelta de verdad: se agacha y gira sobre la nube
      vuelo.vuelta = quieto ? Number(espalda) : Math.max(0, Math.min(1, vuelo.vuelta + (espalda ? dt : -dt) / 0.55));
      if (vuelo.vuelta > 0) {
        lamina = 1;
        foto = foto2 = LLEGA + Math.round(vuelo.vuelta * (SEVA - 5));
        entre = 0;
        aplasta *= 1 - 0.1 * Math.sin(vuelo.vuelta * Math.PI);
        ancho = mezclar(1.5, 1.05, vuelo.vuelta);
        vuelo.giro = 1.9;
      }
    } else if (vuelo.fase === "viaje") {
      // Va delante de la cámara: se echa a volar de lado, se adelanta y frena sobre la isla nueva
      const t = viaje || 1, giroT = Math.min(1, t / 0.12), ade = Math.sin(Math.min(1, t * 1.12) * Math.PI);
      espejo = sentido > 0 ? -1 : 1;
      x = mezclar(vuelo.x, rx, suave(t)) + sentido * ade * (vertical ? 0.2 : 0.13) + Math.sin(reloj * 2.3) * 0.006;
      y = mezclar(vuelo.y, ry, suave(t)) - ade * (vertical ? 0.03 : 0.045) + Math.sin(reloj * 3.1) * 0.012;
      s = alto * (1 + 0.1 * ade);
      d = 0.93;
      lamina = 1;
      const v = (reloj * 11) % 12;
      foto = foto2 = Math.floor(v < 6 ? v : 12 - v);
      gira = sentido * (0.2 * Math.sin(giroT * Math.PI) + 0.1 * ade - 0.26 * Math.sin(Math.max(0, (t - 0.76) / 0.24) * Math.PI));
      ladea = gira * 0.35;
      aplasta = 1 - 0.12 * Math.sin(giroT * Math.PI);
      ancho = 1.55;
      hunde = 0.03;
      volando = true;
      if (t === 1) {
        Object.assign(vuelo, { fase: "reposo", t: 0, giro: 0, vuelta: 0, x: rx, y: ry });
        aro = [x, y + 0.02, 0.001, alto * 0.95];
        volando = false;
      }
    } else if (vuelo.fase === "ida") {
      const t = Math.min(1, vuelo.t / 1.25), a = 0.17;
      espejo = lejos[0] < cx - 0.02 ? -1 : 1;
      if (t < a) { // coge impulso
        const e = Math.sin((t / a) * Math.PI * 0.5);
        aplasta = 1 - 0.2 * e;
        y += 0.02 * e;
        ancho = 1.42 + 0.22 * e;
        foto = foto2 = GIRO;
      } else { // y sale: primero hacia quien mira, luego se pierde al fondo
        const v = (t - a) / (1 - a), e = v * v * (1.75 - 0.75 * v), arco = Math.sin(Math.min(1, v * 1.15) * Math.PI);
        const p1 = [cx + espejo * 0.2 / Math.max(1, marco), cy + 0.13], p2 = [lejos[0] + espejo * 0.16, lejos[1] + 0.1], q = 1 - e;
        x = q ** 3 * cx + 3 * q * q * e * p1[0] + 3 * q * e * e * p2[0] + e ** 3 * lejos[0];
        y = q ** 3 * cy + 3 * q * q * e * p1[1] + 3 * q * e * e * p2[1] + e ** 3 * lejos[1];
        s = alto * (1 + 0.2 * Math.sin(Math.min(1, v * 2.6) * Math.PI)) * (1 - e) ** 0.8 + 0.008;
        d = mezclar(0.93, 0.2, e);
        lamina = 1;
        foto = foto2 = LLEGA + Math.min(SEVA - 1, Math.floor(v * 1.5 * SEVA));
        gira = -espejo * 0.3 * arco;
        ladea = gira * 0.35;
        aplasta = 1 + 0.12 * Math.exp(-v * 9);
        ancho = mezclar(1.65, 1.05, Math.min(1, v * 1.6));
        hunde = 0.03;
        op = 1 - Math.max(0, (v - 0.94) / 0.06);
        volando = true;
        if (v > 0.9) destello = [lejos[0], lejos[1], 1];
      }
    } else if (vuelo.fase === "lejos") op = 0;
    else if (vuelo.fase === "vuelta") {
      const t = Math.max(0, Math.min(1, vuelo.t / 1.5)), e = 1 - (1 - t) ** 2.3;
      espejo = lejos[0] < cx ? -1 : 1; // la lámina mira a la izquierda
      const p1 = [lejos[0] + espejo * 0.22, lejos[1] + 0.02], p2 = [cx + espejo * 0.3 / Math.max(1, marco), cy + 0.1], q = 1 - e;
      x = q ** 3 * lejos[0] + 3 * q * q * e * p1[0] + 3 * q * e * e * p2[0] + e ** 3 * cx;
      y = q ** 3 * lejos[1] + 3 * q * q * e * p1[1] + 3 * q * e * e * p2[1] + e ** 3 * cy;
      s = mezclar(0.01, alto, e ** 1.7) * (1 + 0.14 * Math.sin(e ** 3 * Math.PI));
      d = mezclar(0.2, 0.93, e);
      lamina = 1;
      foto = foto2 = Math.min(LLEGA - 1, Math.floor(t * 1.12 * LLEGA));
      gira = espejo * 0.24 * Math.sin(e * Math.PI) - espejo * 0.16 * Math.sin(Math.max(0, t - 0.7) / 0.3 * Math.PI); // frena echándose atrás
      ladea = gira * 0.35;
      ancho = 1.5;
      hunde = 0.03;
      op = vuelo.t < 0 ? 0 : Math.min(1, t * 9);
      volando = vuelo.t > 0;
      if (vuelo.t > -0.12 && t < 0.06) destello = [lejos[0], lejos[1], 1];
      if (t === 1) {
        Object.assign(vuelo, { fase: "reposo", t: 0, giro: 0, vuelta: 0 });
        aro = [x, y + 0.02, 0.001, alto * 0.95];
        volando = false;
      }
    }
    if (!listo) op = 0;
    destello[2] *= Math.exp(-dt * 4.2);
    if (destello[2] < 0.01) destello[2] = 0;
    if (aro[2]) aro[2] = aro[2] + dt / 0.85 >= 1 ? 0 : aro[2] + dt / 0.85;
    // Estela: el rastro nace en la nube y se deshace solo
    pulso += dt;
    if (volando && listo) {
      if (pulso > 0.042) { rastro.pop(); rastro.unshift([x, y, 0, d]); pulso = 0; }
      rastro[0] = [x, y + s * 0.05, s * 0.13, d];
    } else if (pulso > 0.042 && rastro[0][2] > 0) pulso = 0;
    for (const p of rastro) p[0] -= vel * dt * 0.42;
    for (const p of rastro) if (p[2]) p[2] = p[2] < 0.0006 ? 0 : p[2] * Math.exp(-dt * (volando ? 0.9 : 4.5));

    if (viaje === 1) {
      actual = proximo;
      proximo = null;
      viaje = 0;
      limpiar();
      if (pedido !== actual.clave) cambiar(pedido);
      else pedirMundo(vecino(actual.clave)).catch(() => {}); // el siguiente del paseo, ya preparado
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
    gl.uniform1f(u.uViaje, viaje);
    gl.uniform2f(u.uVel, viaje ? vel : 0, viaje ? ev * sentido : 0);
    gl.uniform1f(u.uAbre, abre && suave(abre));
    gl.uniform2f(u.uOri, ...origen);
    gl.uniform4f(u.uM, x, y, s, d);
    gl.uniform4f(u.uM2, gira, aplasta, op, 0);
    gl.uniform4f(u.uQ, lamina, foto, foto2, entre);
    gl.uniform4f(u.uQ2, espejo, ancho, hunde, ladea);
    gl.uniform4fv(u.uEst, rastro.flat());
    gl.uniform4f(u.uDest, ...destello, 0);
    gl.uniform4f(u.uAro, ...aro);
    gl.uniform3fv(u.uGota, gotas.flat());
    // Dos trozos vecinos del panorama están a PASO anchos de pintura uno de otro
    const largo = PASO / (vertical ? 64 : 84), e2 = viaje ? ev : 0;
    ponerMundo("A", actual, sentido * largo * e2);
    ponerMundo("B", proximo || actual, proximo ? -sentido * largo * (1 - e2) : 0);
    [mono.pose, mono.vuela, mono.nube].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE4 + i);
      gl.bindTexture(gl.TEXTURE_2D, t || null);
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!lucida) (lucida = true), lienzo.classList.add("lista");
  }

  const paso = (ahora) => {
    // En el móvil, con el mono posado y sin tocar nada, basta el ritmo de los adornos (30); los vuelos y el dedo, a 60
    const calma = ligero && vuelo.fase === "reposo" && vuelo.t > 1.5 && !viaje && !abre && !proximo && !alAcabar && ahora - ultimaGota > 2500;
    if (calma) pedirLatido(paso);
    else cuadro = requestAnimationFrame(paso);
    const dt = Math.min(tranquilo ? 0.12 : 0.06, (ahora - antes) / 1000 || 0.016);
    if (calma !== tranquilo) (tranquilo = calma), (lentos = []);
    else if (antes && ahora - antes < 400) lentos.push(ahora - antes);
    const dtR = antes ? (ahora - antes) / 1000 : 0.016;
    antes = ahora;
    reloj += dt;
    for (const g of gotas) if (g[2] >= 0) g[2] = g[2] + dt > 3.5 ? -1 : g[2] + dt;
    // Si el equipo no llega, menos píxeles antes que menos fluidez
    if (lentos.length >= 24) {
      const media = lentos.reduce((a, b) => a + b) / lentos.length;
      lentos = [];
      if (media > (tranquilo ? 48 : 23) && escala > 0.45) {
        escala = Math.max(0.45, escala * 0.8);
        medir();
      }
    }
    dibujar(dt, Math.min(0.4, dtR));
  };
  const pintarUno = () => requestAnimationFrame(() => dibujar(0));
  const ligero = esMovilLigero();
  const parar = () => (cancelAnimationFrame(cuadro), soltarLatido(paso));
  const andar = () => {
    parar();
    cuadro = antes = 0;
    if (!caja || !actual || !compilado || document.hidden) return;
    if (quieto) pintarUno();
    else cuadro = requestAnimationFrame(paso);
  };

  function cambiar(clave, deGolpe = false) {
    pedido = clave;
    const mio = ++turno;
    const primero = !actual;
    pedirMundo(clave).then((m) => {
      if (mio !== turno) return;
      if (primero || deGolpe || quieto) {
        actual = m;
        proximo = null;
        viaje = 0;
        const fija = caja?.parentNode.querySelector("picture");
        if (primero && !quieto && !deGolpe && (!fija || getComputedStyle(fija).opacity < 0.05)) abre = 1; // si ya se ve la pintura fija, no se vuelve a tapar
        Object.assign(vuelo, { fase: quieto || deGolpe ? "reposo" : "vuelta", t: abre ? -1.1 : -0.5, ...posada(m) });
        limpiar();
        if (!quieto) setTimeout(() => pedirMundo(vecino(clave)).catch(() => {}), 1800);
        return andar();
      }
      if (viaje || m === actual || alAcabar) return; // al acabar el vuelo en curso se atiende lo último pedido
      proximo = m;
      const i = CLAVES.indexOf(actual.clave), j = CLAVES.indexOf(clave);
      sentido = j > i || (i === CLAVES.length - 1 && !j) ? 1 : -1; // de la última a la primera sigue adelante: la noche acaba en otro día
      viaje = 0.0001;
      Object.assign(vuelo, { fase: "viaje", t: 0 });
    }, () => {});
  }

  const mover = (e) => {
    raton.dx = (e.clientX / innerWidth) * 2 - 1;
    raton.dy = (e.clientY / innerHeight) * 2 - 1;
    if (e.pointerType === "mouse" && performance.now() - ultimaGota > 420) soltar(e);
  };
  const soltar = (e) => {
    // Al tocarlo, gira el bastón
    const px = e.clientX / innerWidth - vuelo.x, py = e.clientY / innerHeight - vuelo.y;
    if (e.type === "pointerdown" && vuelo.fase === "reposo" && vuelo.giro > 2 && Math.abs(px) < 0.09 && py < 0.05 && py > -0.32) Object.assign(vuelo, { giro: 0, t: 0 });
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
    parar();
    lienzo.remove();
    unico = null; // la próxima pantalla lo vuelve a crear; mientras, la pintura fija
  });
  for (const n of ["nube", "vuela", "pose"]) cargarTextura(`${RUTA}hondo/mono-${n}.webp`, true).then((i) => { mono[n] = textura(i, "mono"); if (quieto) andar(); }, () => {});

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
        parar();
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
  return `${RUTA}reino/${clave}${vertical ? "-m" : ""}.webp`;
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
