// El paisaje de detrás del mapa de los sonidos: una foto del valle al atardecer (scripts/valle-arte/ocaso.py) que cobra vida.
// Con su mapa de cercanía (rojo) y de mar de nubes (verde): el mar fluye, la niebla pasa entre las rocas, el sol late y todo se mueve con el ratón.
// Va a media resolución y a 30 fotogramas: es fondo, y las letras necesitan el resto del equipo.
import { LinearSRGBColorSpace, Mesh, NoColorSpace, Camera, PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, TextureLoader, Vector2, WebGLRenderer } from "three";

const FS = `precision highp float;uniform sampler2D tF,tH,tN,tV;uniform float uT,uBaja;uniform vec2 uEsc,uMira,uSol;varying vec2 v;
vec4 hondo(vec2 p){return texture2D(tH,p);}
void main(){vec2 p=(v-.5)*uEsc+.5;vec2 mv=uMira*vec2(.020,.012)+vec2(sin(uT*.11)*.006,sin(uT*.083)*.003+uBaja*.02);p-=mv*.35;
// dos pasos bastan para que lo cercano se mueva más que lo lejano
float h=hondo(p).r;vec2 q=p-mv*h;h=hondo(q).r;q=p-mv*h;vec4 H=hondo(q);h=H.r;float mar=smoothstep(.35,.9,H.g);
vec3 c=texture2D(tF,q).rgb;
// el mar de nubes fluye: la propia foto se desplaza en dos fases que se relevan
if(mar>.01){vec2 vel=vec2(.030,.004)*(.25+h*1.3)+(texture2D(tN,q*vec2(1.6,2.4)+uT*.004).rg-.5)*.022*h;float f0=fract(uT*.085),f1=fract(uT*.085+.5);vec2 a=q-vel*(f0-.5)*2.,b=q-vel*(f1-.5)*2.;vec3 A=texture2D(tF,a).rgb,B=texture2D(tF,b).rgb;float wa=hondo(a).g*(1.-abs(f0*2.-1.)),wb=hondo(b).g*(1.-abs(f1*2.-1.));c=mix(c,(A*wa+B*wb+c*.02)/(wa+wb+.02),mar);
float z=1./max(h,.06);vec2 w=vec2((q.x-.5)*z*1.1,z*1.7);float o=texture2D(tV,w*.5+vec2(uT*.010,uT*.004)).g*.6+texture2D(tN,w*.31-vec2(uT*.006,0.)).r*.6;c+=mix(vec3(-.10,-.09,-.04),vec3(.20,.13,.10),smoothstep(.30,.86,o))*mar*.9;}
float lejos=1.-smoothstep(.0,.05,h);vec2 d=(p-mv*.0-uSol)*vec2(uEsc.x/uEsc.y*AS,1.);float r=length(d);
// cielo: velos altos que cruzan, encendidos cerca del sol
if(lejos>.01){vec2 w=vec2(p.x*1.3+uT*.0045,p.y*3.4+p.x*.5);float n=texture2D(tN,w*.42).r*.7+texture2D(tN,w*1.1+.3).g*.4,u=texture2D(tN,w*.42+vec2(.012,-.03)).r*.7+texture2D(tN,w*1.1+.3).g*.4;float al=smoothstep(.50,.74,n)*lejos*smoothstep(.50,.72,p.y);vec3 k=mix(vec3(.46,.28,.62),vec3(1.,.62,.52),clamp(.5+(n-u)*6.,0.,1.));k=mix(k,vec3(1.,.88,.66),exp(-r*3.4));c=mix(c,k,al*.62);}
// niebla en tres distancias: cada banco tapa solo lo que tiene detrás
for(int i=0;i<3;i++){float g=float(i),z=.13+g*.20;vec2 w=vec2(p.x*(1.5-g*.35)-mv.x*z*2.+uT*(.006+g*.006)+g*.37,p.y*(1.7-g*.3)+g*.21);float n=texture2D(tN,w*.55).r*.75+texture2D(tV,w*1.2+vec2(uT*.004,0.)).g*.4;float a=smoothstep(.40,.82,n)*(1.-smoothstep(z-.05,z+.03,h))*smoothstep(.70-g*.10,.36-g*.08,p.y)*smoothstep(-.1,.16,p.y);c=mix(c,mix(vec3(.78,.56,.80),vec3(1.,.76,.62),exp(-r*1.7)),a*.46);}
// sol: halo que respira y haces que giran despacio, tapados por las rocas
float an=atan(d.y,d.x),ray=texture2D(tN,vec2(an*.42+uT*.004,.3)).r*texture2D(tN,vec2(an*.95-uT*.006,.7)).r;c+=vec3(1.,.56,.26)*(exp(-r*4.6)*(.30+.05*sin(uT*.8))+smoothstep(.16,.46,ray)*exp(-r*2.)*.34*(1.-h*.7));
// motas de polen que flotan a contraluz
vec2 m=p*vec2(26.*AS,26.)+vec2(uT*.22,uT*.10+sin(uT*.3+p.x*9.)*.3),id=floor(m),fr=fract(m)-.5;float az=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5);c+=vec3(1.,.80,.50)*smoothstep(.09,.0,length(fr-vec2(az-.5,fract(az*7.)-.5)*.7))*step(.86,az)*(.35+.65*sin(uT*1.7+az*40.))*.55;
c=mix(c,c*c*(3.-2.*c),.22);gl_FragColor=vec4(c,1.);}`;

export class Paisaje {
  constructor(caja, { alto, base = "./theme/valle/", quieto, alListo }) {
    const lienzo = document.createElement("canvas"); this.r = new WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: "high-performance" }); this.r.outputColorSpace = LinearSRGBColorSpace; this.r.setPixelRatio(1);
    this.escena = new Scene(); this.cam = new Camera(); this.t = 0; this.debe = 0; this.x = this.y = 0; this.quieto = quieto; this.calidad = 0.62; this.lienzo = lienzo; caja.append(lienzo); lienzo.addEventListener("webglcontextlost", () => caja.classList.remove("is-vivo")); this.prop = alto ? 900 / 1900 : 1.6;
    const c = new TextureLoader(), n = alto ? "-movil" : ""; let quedan = 4; this.tex = []; const trae = (f, rep) => { const t = c.load(`${base}${f}.webp`, () => { if (!--quedan) this.listo = true; }); t.colorSpace = NoColorSpace; t.generateMipmaps = !!rep; if (rep) (t.wrapS = t.wrapT = RepeatWrapping), (t.flipY = false); else t.minFilter = 1006; this.tex.push(t); return { value: t }; };
    this.u = { tF: trae(`ocaso${n}`), tH: trae(`ocaso-hondo${n}`), tN: trae("tex-nube", 1), tV: trae("tex-vetas", 1), uT: { value: 0 }, uBaja: { value: 0 }, uEsc: { value: new Vector2(1, 1) }, uMira: { value: new Vector2() }, uSol: { value: alto ? new Vector2(0.67, 0.555) : new Vector2(0.612, 0.554) } };
    this.m = new ShaderMaterial({ uniforms: this.u, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: FS.replaceAll("AS", this.prop.toFixed(3)), depthTest: false }); this.g = new PlaneGeometry(2, 2); this.escena.add(new Mesh(this.g, this.m)); this.alListo = alListo;
  }
  medir() { const W = this.lienzo.clientWidth, H = this.lienzo.clientHeight; if (!W || !H) return; this.r.setSize(Math.round(W * this.calidad), Math.round(H * this.calidad), false); const a = W / H / this.prop; this.u.uEsc.value.set(Math.min(1, a) * 0.96, Math.min(1, 1 / a) * 0.96); this.debe = 1; }
  cuadro(dt, { x = 0, y = 0, baja = 0 }) {
    if (!this.listo) return; this.debe += dt; if (this.debe < 0.03 || (this.quieto && this.pintado && this.debe < 1)) return;
    const k = 1 - Math.exp(-this.debe * 3); this.x += (x - this.x) * k; this.y += (y - this.y) * k; if (!this.quieto) this.t += Math.min(this.debe, 0.1); this.debe = 0;
    this.u.uT.value = this.t + 20; this.u.uMira.value.set(this.x, -this.y); this.u.uBaja.value = baja; this.r.render(this.escena, this.cam); if (!this.pintado) (this.pintado = true), this.alListo?.();
  }
  destruir() { this.tex.forEach((t) => t.dispose()); this.m.dispose(); this.g.dispose(); this.r.dispose(); this.r.forceContextLoss(); this.lienzo.remove(); }
}
