// v38 · El telón: dos paños de terciopelo que se abren y se cierran de verdad (los pliegues se aprietan, el bajo llega tarde y se recogen).
// Un solo rectángulo con WebGL que pinta mientras se mueve y luego se para. Sin WebGL, dos paños en CSS; con movimiento reducido, sin recorrido.
import * as React from "react";
import { sinMovimiento } from "../entrarSala.js";

const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;
varying vec2 v;uniform float o,t,asp,brisa,fin;
float suave(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
void main(){
  float lado=v.x<.5?1.:-1.,s=v.x<.5?v.x:1.-v.x,y=v.y;
  // El bajo va con retraso y, al final, la borla lo recoge
  float a=clamp(o*1.32-(1.-y)*.32,0.,1.),k=y<.4?suave(-.12,.4,y):1.-suave(.4,1.06,y);
  float recogido=mix(.15,.062,pow(k,1.5))*fin,w=mix(.512,recogido,a);
  float d=sin(y*5.+t*1.7)*.004*brisa*(1.-y)+sin(t*2.3+y*9.)*.002*brisa;w+=d;
  float u=s/w,bajo=.012+.010*cos(u*44.)*(.4+a);
  float borde=fwidth_(0.);
  float al=smoothstep(1.,1.-borde/w,u)*smoothstep(bajo-.004,bajo+.002,y);
  if(al<=0.){gl_FragColor=vec4(0.);return;}
  float ph=u*42.+sin(y*3.+u*5.)*.55+sin(y*7.-u*3.+t*.9)*.18*brisa+(1.-k)*a*.0,hondo=mix(.62,1.,a);
  float h=cos(ph),pend=-sin(ph)*hondo*lado;
  float luz=clamp(.5+pend*.42+h*.26*hondo,0.,1.),roce=pow(1.-abs(h*.5+.5),3.);
  vec3 c=mix(vec3(.13,.0,.018),vec3(.74,.045,.075),luz*luz*.9+luz*.1);
  c+=vec3(.55,.12,.10)*pow(luz,6.)*.55+vec3(.4,.05,.06)*roce*.1;
  // Flores redondas bordadas en oro, que siguen los pliegues
  vec2 q=vec2((u-.5)*.512*asp,y-.54);float r=length(q),an=atan(q.y,q.x),oro=0.;
  oro+=smoothstep(.007,.003,abs(r-.19))+smoothstep(.005,.002,abs(r-.172));
  // Moneda antigua (círculo y cuadrado) dentro de una nube de ocho lóbulos
  oro+=smoothstep(.007,.003,abs(r-(.112+.016*abs(cos(an*4.)))))+smoothstep(.010,.006,abs(r-.072));
  oro+=smoothstep(.007,.003,abs(max(abs(q.x),abs(q.y))-.027));
  oro+=smoothstep(.018,.014,length(vec2(r-.148,(fract(an*1.9099+.5)-.5)*r/1.9099)));
  // Orla del canto y del bajo, con su fleco
  float canto=(1.-u)*w*asp;oro+=smoothstep(.030,.026,canto)*smoothstep(.006,.010,canto)+smoothstep(.004,.002,abs(canto-.042));
  float z=y-bajo;float fleco=smoothstep(.052,.048,z);oro+=smoothstep(.078,.074,z)*smoothstep(.056,.060,z)+smoothstep(.004,.002,abs(z-.092))+fleco*(.55+.45*sin(u*420.));
  oro=clamp(oro,0.,1.);
  vec3 g=mix(vec3(.30,.14,.02),vec3(1.,.78,.34),luz)+vec3(1.,.9,.6)*pow(luz,5.)*.35;
  c=mix(c,g,oro*.94);
  // Lazo de oro que lo sujeta cuando ya está abierto
  float lz=smoothstep(.93,1.,a)*smoothstep(.020,.015,abs(y-.4-.02*sin(u*3.)));c=mix(c,g*1.08,lz);
  c*=mix(.62,1.,suave(-.1,.35,y))*mix(1.,.55,suave(.8,1.02,y));
  c*=mix(1.,.72,smoothstep(.75,1.,u)*.5);
  gl_FragColor=vec4(c*al,al);
}`;
const curva = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function motor(lienzo) {
  const gl = lienzo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const pr = gl.createProgram();
  // El suavizado del borde se mide en píxeles del lienzo, sin extensiones
  for (const [tipo, txt] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG.replace("fwidth_(0.)", "pix").replace("uniform float o,", "uniform float pix,o,")]]) {
    const sh = gl.createShader(tipo);
    gl.shaderSource(sh, txt);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["pix", "o", "t", "asp", "brisa", "fin"].map((n) => [n, gl.getUniformLocation(pr, n)]));
  return {
    mide() {
      const d = Math.min(1.5, window.devicePixelRatio || 1), w = Math.round(lienzo.clientWidth * d), h = Math.round(lienzo.clientHeight * d);
      if (!w || !h) return false;
      if (lienzo.width !== w || lienzo.height !== h) (lienzo.width = w), (lienzo.height = h), gl.viewport(0, 0, w, h);
      return true;
    },
    pinta(o, t, brisa, fin) {
      gl.uniform1f(U.pix, 1.5 / lienzo.width);
      gl.uniform1f(U.o, o);
      gl.uniform1f(U.t, t);
      gl.uniform1f(U.asp, lienzo.width / lienzo.height);
      gl.uniform1f(U.brisa, brisa);
      gl.uniform1f(U.fin, fin);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    suelta: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** `abierto` mueve el telón hasta ahí. `recoge` = cuánto paño queda a los lados (1 en el teatro, menos a pantalla completa). `alLlegar(abierto)` al terminar. */
export const Telon = React.memo(function Telon({ abierto, dura = 1250, recoge = 1, alLlegar }) {
  const ref = React.useRef(null);
  const est = React.useRef(null);
  const [css, setCss] = React.useState(false);
  const avisa = React.useRef(alLlegar);
  avisa.current = alLlegar;
  React.useEffect(() => {
    if (css) return undefined; // sin WebGL ya se ha cambiado a la tela de CSS
    const m = motor(ref.current);
    if (!m) return void setCss(true);
    const e = (est.current = { m, o: 0, recoge, raf: 0, t: 0 });
    const quieto = () => m.mide() && m.pinta(e.o, e.t, 0, e.recoge);
    quieto();
    const ro = new ResizeObserver(() => e.raf || quieto());
    ro.observe(ref.current);
    const roto = (ev) => (ev.preventDefault(), setCss(true));
    ref.current.addEventListener("webglcontextlost", roto);
    const lienzo = ref.current;
    return () => {
      cancelAnimationFrame(e.raf);
      ro.disconnect();
      lienzo.removeEventListener("webglcontextlost", roto);
      est.current = null;
      m.suelta();
    };
  }, [css]);
  React.useEffect(() => {
    const e = est.current, meta = abierto ? 1 : 0;
    if (!e || css || sinMovimiento()) {
      if (e) (e.o = meta), e.m.mide() && e.m.pinta(meta, 0, 0, e.recoge);
      const id = setTimeout(() => avisa.current?.(abierto), e && !css ? 0 : sinMovimiento() ? 0 : 700);
      return () => clearTimeout(id);
    }
    const de = e.o, t0 = performance.now(), T = Math.max(300, dura * Math.abs(meta - de));
    let llego = de === meta;
    cancelAnimationFrame(e.raf);
    const paso = (ahora) => {
      const x = Math.min(1, (ahora - t0) / T), cola = Math.max(0, (ahora - t0 - T) / 1100);
      e.o = de + (meta - de) * curva(x);
      e.t = (ahora - t0) / 1000;
      if (e.m.mide()) e.m.pinta(e.o, e.t, Math.sin(Math.min(1, x * 1.6) * Math.PI * 0.5) * Math.max(0, 1 - cola), e.recoge);
      if (x >= 1 && !llego) (llego = true), avisa.current?.(abierto);
      e.raf = cola < 1 ? requestAnimationFrame(paso) : 0;
    };
    e.raf = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(e.raf);
      e.raf = 0;
    };
  }, [abierto, css]);
  return css ? (
    <span className="un38d-telon es-css" data-abierto={abierto || undefined} aria-hidden="true">
      <i />
      <i />
    </span>
  ) : (
    <canvas ref={ref} className="un38d-telon" data-abierto={abierto || undefined} aria-hidden="true" />
  );
});
