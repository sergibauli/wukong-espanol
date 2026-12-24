import * as React from "react";
import { sinMovimiento } from "../herramientas/comun.jsx";
import { Vida } from "./Vida.jsx";

// El mundo del nivel, vivo y a pantalla completa. Cada escena es una imagen 3D con su mapa (R profundidad · G agua · B cielo):
// con él, la tarjeta gráfica mueve el agua, la niebla, las nubes, las hojas y la profundidad. Sin WebGL o con movimiento reducido queda la imagen quieta.
const BASE = "./theme/botica/mundos/";
// luz: dónde está el sol o la luna (de 0 a 1, desde arriba a la izquierda), en ancho y en alto · viento: cuánto se mece lo cercano
const MUNDOS = {
  A1: { luz: [0.378, 0.225], luzAlto: [0.38, 0.286], color: [1, 0.93, 0.66], niebla: [1, 0.95, 0.72], viento: 1, rayos: 0.6 },
  A2: { luz: [0.695, 0.27], luzAlto: [0.69, 0.305], color: [1, 0.88, 0.66], niebla: [0.86, 0.55, 0.78], viento: 0, rayos: 0.2 },
  B1: { luz: [0.68, 0.33], luzAlto: [0.63, 0.29], color: [1, 1, 1], niebla: [0.95, 0.98, 1], viento: 0.25, rayos: 0.5 },
  B2: { luz: [0.5, 0.37], luzAlto: [0.5, 0.4], color: [1, 0.78, 0.36], niebla: [1, 0.62, 0.5], viento: 0, rayos: 0.7 },
};
const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision mediump float;
varying vec2 v;uniform sampler2D img,mapa,halo;uniform vec2 esc,raton,luz;uniform vec3 color,niebla;uniform float t,viento,rayos,prop;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){
  vec2 u=(v-.5)*esc*.955+.5;u.y=1.-u.y;
  vec2 q=u;vec4 m=texture2D(mapa,q);
  for(int i=0;i<2;i++){q=u+raton*(.62-m.r)*.028;m=texture2D(mapa,q);}
  float cerca=(1.-m.r)*(1.-m.g);
  if(viento>0.){float s=(sin(t*.9+q.x*9.)+.5*sin(t*1.7+q.y*14.+q.x*5.))*.0042*viento*smoothstep(.35,.62,cerca)*smoothstep(.75,.1,q.y);q.x+=s;q.y+=s*.3;}
  float orilla=.608;vec3 c=texture2D(img,q).rgb,agua=c;float ma=smoothstep(.35,.65,m.g);
  if(ma>0.){
    float hondo=clamp((1.-m.r)*1.5,0.,1.);vec2 w=vec2(q.x*prop,q.y);
    float a=n(vec2(w.x*22.,w.y*95.-t*1.1)),b=n(vec2(w.x*9.-t*.35,w.y*46.+t*.8));
    vec2 d=vec2((a+b-1.)*.0085,(b-.5)*.009)*(.25+hondo);
    vec2 r=q+d;if(texture2D(mapa,r).g<.5)r=q;agua=texture2D(img,r).rgb;
    float brillo=smoothstep(.74,.96,n(vec2(w.x*46.+t*.5,w.y*210.-t*1.7))*(.55+.6*b));
    float sol=smoothstep(.2,0.,abs(q.x-luz.x))*.9+.16;
    agua+=color*brillo*sol*(.25+dot(agua,vec3(.4)));
  }
  if(ma<1.){
    if(m.b>.5){float nu=f(vec2(q.x*prop*2.4-t*.014,q.y*7.+t*.004));c=mix(c,niebla,smoothstep(.5,.85,nu)*.34*smoothstep(.0,.25,q.y+.08));}
    else{float l=dot(c,vec3(.33,.5,.17));float par=sin(t*(3.+4.*h(floor(q*70.)))+h(floor(q*70.))*6.28);float lu=smoothstep(.72,.9,l)*smoothstep(.25,.6,c.r-c.b);c*=1.+par*.07*lu;c.g*=1.-.13*lu;}
  }
  c=mix(c,agua,ma);
  float lejos=smoothstep(.45,.95,m.r)*(1.-m.b);
  float banda=exp(-pow((q.y-orilla)*6.5,2.));
  float ni=f(vec2(q.x*prop*2.1-t*.035,q.y*5.5+t*.01))*f(vec2(q.x*prop*1.2+t*.022,q.y*3.));
  c=mix(c,niebla,clamp(ni*1.9*banda*(.2+lejos),0.,.5));
  vec2 o=q+vec2(sin(t*1.3+q.y*60.),0.)*.004*ma;vec3 ha=texture2D(halo,o).rgb;c+=ha*vec3(1.,.66,.36)*(.8+.2*sin(t*2.3+q.x*14.))*(1.-c*.8);
  vec2 dl=(q-luz)*vec2(prop,1.);float di=length(dl),an=atan(dl.y,dl.x);
  float ra=(.5+.5*n(vec2(an*5.+t*.05,t*.09)))*n(vec2(an*11.-t*.07,3.));
  c+=color*(exp(-di*5.)*(.16+.03*sin(t*.8))+exp(-di*2.6)*ra*.26*rayos)*(1.-.75*cerca);
  c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.1);
  gl_FragColor=vec4(c,1.);
}`;

const carga = (src) => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = src; });

/** Lo más luminoso de la escena (farolillos, ventanas, sol), desenfocado: al sumarlo, las luces brillan de verdad. */
function resplandor(foto) {
  const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const W = Math.round(foto.width / 4), H = Math.round(foto.height / 4), a = lienzo(W, H), x = a.getContext("2d");
  x.drawImage(foto, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const k = Math.max(0, (p[i] * 0.45 + p[i + 1] * 0.5 + p[i + 2] * 0.05 - 178) / 77) * (p[i] - p[i + 2] > 60 ? 2.6 : p[i] + p[i + 1] + p[i + 2] > 735 ? 0.35 : 0);
    for (let c = 0; c < 3; c++) p[i + c] *= k;
  }
  x.putImageData(d, 0, 0);
  const fin = lienzo(W, H), y = fin.getContext("2d");
  y.globalCompositeOperation = "lighter";
  // sin ctx.filter (Safari no lo tiene): se encoge y se vuelve a ampliar varias veces
  let antes = a;
  [2, 4, 8, 16].forEach((n, i) => {
    const b = lienzo(Math.max(2, Math.ceil(W / n)), Math.max(2, Math.ceil(H / n))), z = b.getContext("2d");
    z.imageSmoothingQuality = y.imageSmoothingQuality = "high";
    z.drawImage(antes, 0, 0, b.width, b.height);
    y.globalAlpha = [0.25, 0.4, 0.7, 0.8][i];
    y.drawImage(b, 0, 0, W, H);
    antes = b;
  });
  return fin;
}

function Escena({ mundo, alto, nueva }) {
  const ref = React.useRef(null), nombre = alto ? `${mundo}-alto` : mundo;
  React.useEffect(() => {
    const el = ref.current;
    if (!el || sinMovimiento()) return;
    const gl = el.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    let vivo = true, marco = 0, antes = 0, t = 20, calidad = 1, lentos = 0, vistos = 0, rx = 0, ry = 0, mx = 0, my = 0;
    const M = MUNDOS[mundo] || MUNDOS.A2, capa = el.closest(".bt34");
    let pausa = 0;
    const cede = () => (pausa = performance.now() + 350); // al escribir, primero el resultado
    document.addEventListener("input", cede, true);
    (async () => {
      const [foto, mapa] = await Promise.all([carga(`${BASE}${nombre}.webp`), carga(`${BASE}${nombre}-mapa.webp`)]);
      if (!vivo) return;
      const pr = gl.createProgram();
      for (const [tipo, txt] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, txt);
        gl.compileShader(s);
        gl.attachShader(pr, s);
      }
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(pr, "p"), U = (n) => gl.getUniformLocation(pr, n);
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      [foto, mapa, resplandor(foto)].forEach((im, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.uniform1i(U(["img", "mapa", "halo"][i]), i);
      });
      const prop = foto.width / foto.height, uEsc = U("esc"), uT = U("t"), uR = U("raton");
      gl.uniform1f(U("prop"), prop);
      gl.uniform1f(U("viento"), M.viento);
      gl.uniform1f(U("rayos"), M.rayos);
      gl.uniform2fv(U("luz"), alto ? M.luzAlto : M.luz);
      gl.uniform3fv(U("color"), M.color);
      gl.uniform3fv(U("niebla"), M.niebla);
      const paso = (ahora) => {
        marco = requestAnimationFrame(paso);
        const dt = ahora - antes;
        if (dt < 30 || document.hidden || ahora < pausa) return;
        antes = ahora;
        // Aparato lento: primero menos puntos y, si aun así no llega, la escena se queda quieta
        if (dt < 400 && ++vistos > 8) { lentos = dt > 75 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 14) { if (calidad > 0.5) (calidad *= 0.6, lentos = 0, vistos = 0); else return cancelAnimationFrame(marco); } }
        t += Math.min(dt, 80) / 1000;
        const W = el.clientWidth, H = el.clientHeight, e = Math.min(1.25, window.devicePixelRatio || 1, 1500 / W) * calidad, w = Math.round(W * e), hh = Math.round(H * e);
        if (!w || !hh) return;
        if (el.width !== w || el.height !== hh) (el.width = w, el.height = hh, gl.viewport(0, 0, w, hh));
        const s = W / H;
        gl.uniform2f(uEsc, s > prop ? 1 : s / prop, s > prop ? prop / s : 1);
        mx = +capa?.style.getPropertyValue("--mx") || 0;
        my = +capa?.style.getPropertyValue("--my") || 0;
        rx += (mx - rx) * 0.07;
        ry += (my - ry) * 0.07;
        gl.uniform2f(uR, rx + Math.sin(t * 0.17) * 0.55, ry * 0.5 + Math.sin(t * 0.23) * 0.2);
        gl.uniform1f(uT, t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        el.dataset.vivo = "";
      };
      marco = requestAnimationFrame(paso);
    })().catch(() => {});
    return () => ((vivo = false), document.removeEventListener("input", cede, true), cancelAnimationFrame(marco), gl.getExtension("WEBGL_lose_context")?.loseContext());
  }, [mundo, nombre, alto]);
  return (
    <div className="bt34-mundo__capa" data-mundo={mundo} data-nueva={nueva || undefined}>
      <i style={{ backgroundImage: `url("${BASE}${nombre}.webp")` }} />
      <canvas ref={ref} width="1" height="1" />
    </div>
  );
}

/** Al cambiar de nivel, el mundo nuevo se abre en círculo desde la puerta de luna. */
// Móvil tumbado: imagen ancha, aunque la pantalla se ordene como en vertical
const TUMBADO = window.matchMedia("(min-width: 600px) and (min-aspect-ratio: 6/5)");
const oirGiro = (f) => (TUMBADO.addEventListener?.("change", f), () => TUMBADO.removeEventListener?.("change", f));

export const Mundo = React.memo(function Mundo({ mundo, alto: vertical }) {
  const alto = !React.useSyncExternalStore(oirGiro, () => TUMBADO.matches) && vertical;
  const [capas, setCapas] = React.useState([mundo]), ultima = capas[capas.length - 1];
  React.useEffect(() => {
    if (mundo !== ultima) {
      // Al teclear, la palabra cambia a cada letra: el mundo solo cambia cuando uno se queda en ella
      const t = setTimeout(() => setCapas([ultima, mundo]), 200);
      return () => clearTimeout(t);
    }
    if (capas.length > 1) {
      const t = setTimeout(() => setCapas([ultima]), 1500);
      return () => clearTimeout(t);
    }
  }, [mundo, ultima, capas.length]);
  return (
    <div className="bt34-mundo" aria-hidden="true">
      {capas.map((k, i) => <Escena key={k + alto} mundo={k} alto={alto} nueva={i > 0} />)}
      <Vida mundo={ultima} />
    </div>
  );
});
