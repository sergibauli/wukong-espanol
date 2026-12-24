// v34 · El mundo vivo de Unidades: el lago del nivel. Parte del sombreador del Diccionario (components/diccionario/Mundo.jsx)
// y añade lo propio de esta sección: una cámara que avanza de una orilla a otra según la unidad, la hora del día, el reflejo de la puerta
// y del puente con su espuma, las ondas al tocar el agua y las luces de los pabellones que se encienden.
// Tres vistas: la lista (el mundo del nivel desde el puente), la entrada (`dentro`: el lago de los seis pabellones) y las salas (`sala`: el lago desde ese pabellón).
// Cada escena es una imagen con su mapa (rojo profundidad · verde agua · azul cielo). Sin WebGL queda la imagen, con la misma cámara.
import * as React from "react";
import { sinMovimiento } from "../herramientas/comun.jsx";
import { Vida } from "../diccionario/Vida.jsx";
import { LUGARES, encaja } from "./lugares.js";

const BASE = `${import.meta.env.BASE_URL}theme/`;
const ORILLA = 0.608; // el horizonte de los mundos de la lista
// espejo: la escena, del revés · luz: dónde está el sol o la luna en la imagen (ancha y alta)
const NIVEL = {
  A1: { espejo: 1, luz: [0.378, 0.225], luzAlto: [0.38, 0.286], color: [1, 0.93, 0.66], niebla: [1, 0.95, 0.72], viento: 1, rayos: 0.75 },
  A2: { espejo: 0, luz: [0.695, 0.27], luzAlto: [0.69, 0.305], color: [1, 0.88, 0.66], niebla: [0.86, 0.55, 0.78], viento: 0, rayos: 0.3 },
  B1: { espejo: 0, luz: [0.68, 0.33], luzAlto: [0.63, 0.29], color: [1, 1, 1], niebla: [0.95, 0.98, 1], viento: 0.25, rayos: 0.5 },
  B2: { espejo: 1, luz: [0.5, 0.37], luzAlto: [0.5, 0.4], color: [1, 0.78, 0.36], niebla: [1, 0.62, 0.5], viento: 0, rayos: 0.7 },
};
// El sol o la luna del lago de los pabellones (ancha y alta)
const ASTRO = { A1: [[0.63, 0.127], [0.594, 0.116]], A2: [[0.75, 0.127], [0.68, 0.116]], B1: [[0.74, 0.118], [0.673, 0.113]], B2: [[0.6, 0.242], [0.58, 0.16]] };
const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;
varying vec2 v;uniform sampler2D img,mapa,halo,puerta,muelle,luces;uniform vec2 vista,centro,raton,luz,tam;uniform vec3 color,niebla,hora,golpe;uniform vec4 cp,cm,pab[6];uniform float t,viento,rayos,prop,espejo,suelo,honda,ori,bruma,on[6];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
vec4 trozo(sampler2D s,vec4 c,vec2 p){vec2 u=(p-c.xy)/c.zw;return u.x<.004||u.y<.004||u.x>.996||u.y>.996?vec4(0.):texture2D(s,u);}
void main(){
  vec2 u=(v-.5)*vista;u.y=-u.y;u=u+centro;float cielo=max(0.,-u.y);if(u.y>ori)u.y=ori+(u.y-ori)*honda;if(espejo>.5)u.x=1.-u.x;
  vec2 px=vec2(v.x,1.-v.y)*tam;
  vec2 q=u;vec4 m=texture2D(mapa,q);vec2 rt=raton*vec2(espejo>.5?-1.:1.,1.);
  for(int i=0;i<2;i++){q=u+rt*(.62-m.r)*.028;m=texture2D(mapa,q);}
  float cerca=(1.-m.r)*(1.-m.g);
  if(viento>0.){float s=(sin(t*.9+q.x*9.)+.5*sin(t*1.7+q.y*14.+q.x*5.))*.0042*viento*smoothstep(.35,.62,cerca)*smoothstep(.75,.1,q.y);q.x+=s;q.y+=s*.3;}
  vec3 c=texture2D(img,q).rgb,agua=c;float ma=smoothstep(.35,.65,m.g);
  if(ma>0.){
    float hondo=clamp((1.-m.r)*1.5,0.,1.);vec2 w=vec2(q.x*prop,q.y);
    float a=n(vec2(w.x*22.,w.y*95.-t*1.1)),b=n(vec2(w.x*9.-t*.35,w.y*46.+t*.8));
    vec2 d=vec2((a+b-1.)*.0085,(b-.5)*.009)*(.25+hondo);
    // ondas: las que nacen despacio al pie de la puerta y la del golpe (un medallón que cae, un toque)
    vec2 e=(px-vec2(cp.x+cp.z*.5,suelo+cm.w*.1))*vec2(1.,3.6)/max(cp.z,1.);float re=length(e),hay=step(1.,cp.z);
    float o=sin(re*34.-t*2.6)*smoothstep(1.35,.5,re)*smoothstep(.3,.5,re)*.35*hay;
    vec2 g=(px-golpe.xy)*vec2(1.,3.2);float rg=length(g),fr=golpe.z*430.;
    o+=sin((rg-fr)*.055)*exp(-pow((rg-fr)/95.,2.))*2.6*exp(-golpe.z*1.05)*step(0.,golpe.z);
    d.y+=o*.0052;
    vec2 r=q+d;if(texture2D(mapa,r).g<.5)r=q;agua=texture2D(img,r).rgb;
    float brillo=smoothstep(.74,.96,n(vec2(w.x*46.+t*.5,w.y*210.-t*1.7))*(.55+.6*b));
    float sol=smoothstep(.2,0.,abs(q.x-luz.x))*.9+.16;
    brillo*=mix(1.,smoothstep(.04,.42,v.y),hay);
    agua+=color*brillo*sol*(.25+dot(agua,vec3(.4)));
    agua+=color*max(o,0.)*.16;
    // reflejo: la puerta y el puente, del revés y rotos por las ondas, solo cerca del pie; y la espuma donde el mármol toca el agua
    if(hay>0.&&px.y>cm.y+cm.w*.6){
      float dx=abs(px.x-cm.x-cm.z*.5)/cm.z,pie=suelo+cm.w*.117*smoothstep(.15,.09,dx),ba=px.y-pie;
      float se=smoothstep(.2,.36,(px.x-cm.x)/cm.z),k=smoothstep(.34,.02,ba/cp.w)*se,am=2.+ba*.07;
      vec2 mp=vec2(px.x+((a-.5)*2.2+(b-.5)*1.4+o*.8)*am,pie*2.-px.y+(b-.5+o*.5)*am*1.5);
      vec4 R=trozo(puerta,cp,mp),T=trozo(muelle,cm,mp);if(mp.y>pie)R=T=vec4(0.);
      agua=agua*(1.-R.a*.7*k)+R.rgb*.6*k;agua=agua*(1.-T.a*.62*k)+T.rgb*vec3(.5,.56,.52)*k;
      float bo=0.;for(int i=1;i<4;i++)bo+=trozo(muelle,cm,px-vec2(0.,float(i)*3.4+a*4.)).a*(1.-float(i)*.24);
      agua=mix(agua,vec3(1.,1.,.96),clamp(bo*.5*smoothstep(.25,.75,n(vec2(px.x*.11+t*.5,px.y*.25-t*.7))+.25),0.,.85)*se*(1.-trozo(muelle,cm,px).a));
    }
  }
  if(ma<1.){
    if(m.b>.5){float nu=f(vec2(q.x*prop*2.4-t*.014,q.y*7.+t*.004));c=mix(c,niebla,smoothstep(.5,.85,nu)*.34*smoothstep(.0,.25,q.y+.08));}
    else{float l=dot(c,vec3(.33,.5,.17));float par=sin(t*(3.+4.*h(floor(q*70.)))+h(floor(q*70.))*6.28);float lu=smoothstep(.72,.9,l)*smoothstep(.25,.6,c.r-c.b);c*=1.+par*.07*lu;c.g*=1.-.13*lu;}
  }
  c=mix(c,agua,ma);
  float lejos=smoothstep(.45,.95,m.r)*(1.-m.b);
  float banda=exp(-pow((q.y-ori)*6.5,2.));
  float ni=f(vec2(q.x*prop*2.1-t*.035,q.y*5.5+t*.01))*f(vec2(q.x*prop*1.2+t*.022,q.y*3.));
  c=mix(c,niebla,clamp(ni*1.9*banda*(.2+lejos),0.,.5)*bruma);
  vec2 oo=q+vec2(sin(t*1.3+q.y*60.),0.)*.004*ma;vec3 ha=texture2D(halo,oo).rgb;c+=ha*vec3(1.,.66,.36)*(.8+.2*sin(t*2.3+q.x*14.))*(1.-c*.8);
  float en=0.;for(int i=0;i<6;i++){vec4 z=pab[i];vec2 w=abs(q-z.xy)/z.zw;en=max(en,on[i]*smoothstep(1.,.8,w.x)*smoothstep(1.,.75,w.y));}
  if(en>0.)c+=texture2D(luces,q+vec2(sin(t*1.7+q.y*70.),0.)*.003*ma).rgb*en*(.93+.07*sin(t*2.1+q.x*9.));
  if(cielo>0.){vec3 ar=(texture2D(img,vec2(.3,.012)).rgb+texture2D(img,vec2(.5,.03)).rgb+texture2D(img,vec2(.7,.012)).rgb)/3.;ar=mix(ar*(1.-cielo*.4),niebla,smoothstep(.45,.85,f(vec2(q.x*3.-t*.014,cielo*9.)))*.32);c=mix(c,ar,smoothstep(0.,.07,cielo));}
  vec2 dl=(vec2(q.x,q.y-cielo)-luz)*vec2(prop,1.);float di=length(dl),an=atan(dl.y,dl.x);
  float ra=(.5+.5*n(vec2(an*5.+t*.05,t*.09)))*n(vec2(an*11.-t*.07,3.));
  c+=color*(exp(-di*5.)*(.16+.03*sin(t*.8))+exp(-di*2.6)*ra*.26*rayos)*(1.-.75*cerca)*(.45+.55*bruma);
  c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.12)*hora;
  gl_FragColor=vec4(c,1.);
}`;

const imagenes = new Map();
export const carga = (src) => {
  if (!imagenes.has(src)) imagenes.set(src, new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => (imagenes.delete(src), no(new Error(src))); i.src = src; }));
  return imagenes.get(src);
};

/** Lo más luminoso de la escena, desenfocado: al sumarlo, las luces brillan de verdad. */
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

/** Qué parte de la imagen se ve: { vista: [ancho, alto], centro: [x, y] } de 0 a 1. `avance` lleva la cámara de una orilla a otra; `orilla`, a qué altura queda el agua. */
function camara({ W, H, prop, zoom, orilla, avance }) {
  // Si el agua empieza alta, se acerca la cámara y, lo que falte, se estira el agua del primer plano (`honda`)
  const s = W / H, base = s > prop ? prop / s : 1, z = Math.max(zoom, Math.min(prop < 1 ? 1.14 : 1.36, ((1 - orilla) * base) / 0.374));
  const vista = [(s > prop ? 1 : s / prop) / z, base / z], y = ORILLA - (orilla - 0.5) * vista[1], abajo = y + vista[1] / 2;
  return { vista, honda: Math.min(1, 0.372 / (abajo - ORILLA)), centro: [vista[0] / 2 + 0.018 + (0.964 - vista[0]) * avance, Math.max(vista[1] / 2 + 0.018, y)] };
}
// Alba, día y tarde: cada unidad del nivel tiene su hora
const HORAS = [[1.07, 0.96, 0.9], [1, 1, 1], [0.94, 1.02, 1.06], [1.1, 0.95, 0.84]];
const horaDe = (a) => { const x = a * (HORAS.length - 1), i = Math.min(HORAS.length - 2, Math.floor(x)); return HORAS[i].map((v, c) => v + (HORAS[i + 1][c] - v) * (x - i)); };

/** Ondas en el agua, en coordenadas de la ventana. */
export const agita = (x, y) => window.dispatchEvent(new CustomEvent("un34p-agua", { detail: { x, y } }));

/** Desde dónde se mira el lago de los pabellones: entero (la entrada) o desde un pabellón (su sala). */
function camaraLago({ W, H, sala }) {
  if (!sala) {
    const c = encaja(W, H);
    return { vista: [1, H / c.h], centro: [0.5, 1 - H / c.h / 2], honda: 1 };
  }
  const alto = W / H < 1, L = LUGARES[alto ? "alto" : "ancho"][sala].caja, s = W / H, prop = alto ? 0.6 : 16 / 9, base = s > prop ? prop / s : 1, z = alto ? 1.75 : 2.1;
  const vista = [(s > prop ? 1 : s / prop) / z, base / z], dentro = (c, v) => Math.max(v / 2 + 0.02, Math.min(0.98 - v / 2, c));
  return { vista, honda: 1, centro: [dentro((L[0] + L[2] / 2) / 100, vista[0]), dentro((L[1] + L[3] * 0.45) / 100, vista[1])] };
}

function Escena({ nivel, alto, zoom, avance, nueva, dentro, sala, luces }) {
  const ref = React.useRef(null), foto = React.useRef(null), mando = React.useRef({}), lago = dentro || sala;
  const nombre = `${BASE}${lago ? "unidades/lago" : "botica/mundos"}/${nivel}${alto ? "-alto" : ""}`, M = NIVEL[nivel], prop = alto ? 0.6 : 16 / 9, espejo = lago ? 0 : M.espejo;
  mando.current.luces = luces?.split(",").map(Number);
  // La imagen, con la misma cámara que el sombreador
  React.useLayoutEffect(() => {
    const el = foto.current, yo = mando.current, pon = () => {
      const W = el.parentElement.clientWidth, H = el.parentElement.clientHeight;
      if (!W || !H) return;
      if (!lago) {
        // el agua empieza un poco por detrás del pie de la puerta (con la página arriba del todo)
        const linea = document.querySelector("[data-espejo=linea]")?.getBoundingClientRect(), fondo = el.parentElement.getBoundingClientRect();
        const y = linea ? (linea.top + window.scrollY - fondo.top - (el.closest(".un34p-lago").getBoundingClientRect().top + window.scrollY - fondo.top)) / fondo.height - 0.11 : 0.5;
        yo.meta = { zoom, orilla: Math.max(0.3, Math.min(0.62, y || 0.5)), avance };
      }
      const c = lago ? camaraLago({ W, H, sala }) : camara({ W, H, prop, ...yo.meta }), w = W / c.vista[0], h = H / c.vista[1], cx = espejo ? 1 - c.centro[0] : c.centro[0];
      Object.assign(el.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${W / 2 - (espejo ? 1 - cx : cx) * w}px, ${H / 2 - c.centro[1] * h}px)${espejo ? " scaleX(-1)" : ""}` });
      yo.pinta?.();
    };
    pon();
    const ro = new ResizeObserver(pon);
    ro.observe(el.parentElement);
    const t = setTimeout(pon, 80);
    return () => (clearTimeout(t), ro.disconnect());
  }, [zoom, avance, prop, espejo, lago, sala, luces]);
  React.useEffect(() => {
    const el = ref.current, gl = el.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", premultipliedAlpha: false });
    if (!gl) return undefined;
    const quieta = sinMovimiento(), yo = mando.current;
    let vivo = true, visto = true, marco = 0, antes = 0, t = 20, calidad = 1, lentos = 0, vistos = 0, rx = 0, ry = 0, mx = 0, my = 0, pausa = 0, golpe = [0, 0, -1], cam = null, listo = false;
    const prende = [0, 0, 0, 0, 0, 0];
    const cede = () => (pausa = performance.now() + 350);
    const raton = (e) => ((mx = (e.clientX / innerWidth - 0.5) * 2), (my = (e.clientY / innerHeight - 0.5) * 2));
    const agua = (e) => { const r = el.getBoundingClientRect(); golpe = [e.detail.x - r.left, e.detail.y - r.top, 0]; };
    document.addEventListener("input", cede, true);
    const fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fino) window.addEventListener("pointermove", raton, { passive: true });
    window.addEventListener("un34p-agua", agua);
    const io = new IntersectionObserver(([e]) => (visto = e.isIntersecting));
    io.observe(el);
    const textura = (i, im, alfa) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, (yo.tex ||= [])[i] ||= gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!alfa);
      const k = alfa ? gl.RGBA : gl.RGB;
      if (im) gl.texImage2D(gl.TEXTURE_2D, 0, k, k, gl.UNSIGNED_BYTE, im);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    };
    (async () => {
      const [im, mapa] = await Promise.all([carga(`${nombre}.webp`), carga(`${nombre}-mapa.webp`)]);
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
      const p = gl.getAttribLocation(pr, "p"), U = {};
      for (const n of ["img", "mapa", "halo", "puerta", "muelle", "luces", "vista", "centro", "raton", "luz", "tam", "color", "niebla", "hora", "golpe", "cp", "cm", "pab", "on", "ori", "bruma", "t", "viento", "rayos", "prop", "espejo", "suelo", "honda"]) U[n] = gl.getUniformLocation(pr, n);
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      [im, mapa, resplandor(im), null, null, null].forEach((x, i) => (textura(i, x, i > 2), gl.uniform1i(U[["img", "mapa", "halo", "puerta", "muelle", "luces"][i]], i)));
      const L = LUGARES[alto ? "alto" : "ancho"];
      if (lago) {
        gl.uniform4fv(U.pab, Object.values(L).slice(1).flatMap(({ caja: [x, y, w, h] }) => (alto ? [x + w / 2, y + h * 0.62, w * 0.75, h * 0.62] : [x + w / 2, y + h * 0.75, w * 0.62, h * 0.95]).map((v) => v / 100)));
        carga(`${nombre}-luces.webp`).then((x) => vivo && (textura(5, x, false), quieta && pinta()), () => {});
      }
      gl.uniform1f(U.bruma, lago ? 0.4 : 1);
      gl.uniform1f(U.ori, lago ? L.orilla : ORILLA);
      gl.uniform1f(U.prop, prop);
      gl.uniform1f(U.viento, M.viento);
      gl.uniform1f(U.rayos, M.rayos);
      gl.uniform1f(U.espejo, espejo);
      gl.uniform2fv(U.luz, lago ? ASTRO[nivel][alto ? 1 : 0] : alto ? M.luzAlto : M.luz);
      gl.uniform3fv(U.color, M.color);
      gl.uniform3fv(U.niebla, M.niebla);
      const pinta = (dt = 0) => {
        const W = el.clientWidth, H = el.clientHeight, e = Math.min(1.25, window.devicePixelRatio || 1, 1500 / W) * calidad, w = Math.round(W * e), hh = Math.round(H * e);
        if (!w || !hh) return;
        if (el.width !== w || el.height !== hh) (el.width = w, el.height = hh, gl.viewport(0, 0, w, hh));
        // la cámara se desliza hasta la unidad nueva
        const meta = yo.meta || { zoom: 1.1, orilla: 0.5, avance: 0.5 };
        cam ||= { ...meta };
        for (const k in cam) cam[k] += (meta[k] - cam[k]) * (dt ? 1 - Math.exp(-dt * 2.6) : 1);
        const v = lago ? camaraLago({ W, H, sala }) : camara({ W, H, prop, ...cam });
        gl.uniform2fv(U.vista, v.vista);
        gl.uniform2fv(U.centro, v.centro);
        gl.uniform1f(U.honda, v.honda);
        gl.uniform3fv(U.hora, horaDe(cam.avance));
        gl.uniform2f(U.tam, W, H);
        rx += (mx - rx) * 0.07;
        ry += (my - ry) * 0.07;
        gl.uniform2f(U.raton, quieta ? 0 : rx + Math.sin(t * 0.17) * 0.55, quieta ? 0 : ry * 0.5 + Math.sin(t * 0.23) * 0.2);
        // lo que se refleja: la puerta y su puente, donde estén ahora en la pantalla
        const de = el.getBoundingClientRect(), rect = (n) => { const b = !lago && document.querySelector(`[data-espejo=${n}]`)?.getBoundingClientRect(); return b?.width ? [b.left - de.left, b.top - de.top, b.width, b.height] : [0, 0, 0, 0]; };
        const cp = rect("puerta");
        if (cp[2] && !yo.puerta) {
          yo.puerta = 1;
          ["puerta", "muelle"].forEach((n, i) => carga(document.querySelector(`[data-espejo=${n}]`).src).then((x) => vivo && (textura(3 + i, x, true), quieta && pinta()), () => {}));
        }
        gl.uniform4fv(U.cp, cp);
        gl.uniform4fv(U.cm, rect("muelle"));
        gl.uniform1f(U.suelo, rect("linea")[1]);
        prende.forEach((x, i) => (prende[i] += ((yo.luces?.[i] || 0) - x) * (dt ? 1 - Math.exp(-dt * 1.8) : 1)));
        gl.uniform1fv(U.on, prende);
        if (golpe[2] >= 0) golpe[2] = golpe[2] > 4 ? -1 : golpe[2] + dt;
        gl.uniform3fv(U.golpe, golpe);
        gl.uniform1f(U.t, t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        el.dataset.vivo = "";
      };
      if (quieta) return void ((yo.pinta = () => requestAnimationFrame(() => vivo && pinta())), pinta());
      const paso = (ahora) => {
        marco = requestAnimationFrame(paso);
        const dt = ahora - antes;
        if (dt < 30 || document.hidden || !visto || ahora < pausa) return;
        antes = ahora;
        // Aparato lento: primero menos puntos; si aun así no llega, la escena se queda quieta
        if (dt < 400 && ++vistos > 8) { lentos = dt > 75 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 14) { if (calidad > 0.5) (calidad *= 0.6, lentos = 0, vistos = 0); else return void (cancelAnimationFrame(marco), (yo.pinta = () => requestAnimationFrame(() => vivo && pinta()))); } }
        t += Math.min(dt, 80) / 1000;
        pinta(Math.min(dt, 80) / 1000);
      };
      listo = true;
      marco = requestAnimationFrame(paso);
    })().catch(() => {});
    return () => {
      vivo = false;
      yo.pinta = yo.tex = yo.puerta = null;
      document.removeEventListener("input", cede, true);
      window.removeEventListener("pointermove", raton);
      window.removeEventListener("un34p-agua", agua);
      io.disconnect();
      cancelAnimationFrame(marco);
      if (listo || quieta) gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [nombre]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="un34p-lago__capa" data-nueva={nueva || undefined}>
      <i ref={foto} style={{ backgroundImage: `url("${nombre}.webp")` }} />
      <canvas ref={ref} width="1" height="1" />
    </div>
  );
}

const ALTA = window.matchMedia("(max-aspect-ratio: 1/1)"), ESTRECHA = window.matchMedia("(max-width: 1023px)");
const oye = (m) => (f) => (m.addEventListener?.("change", f), () => m.removeEventListener?.("change", f));
const oirGiro = oye(ALTA), oirAncho = oye(ESTRECHA);

/** El lago de un nivel. `avance` (0 a 1): por dónde va la unidad en el nivel. `luces`: qué pabellones están encendidos (0 a 1 cada uno).
 *  Al cambiar de nivel, el mundo nuevo se abre en círculo desde la puerta. */
export const Lago = React.memo(function Lago({ nivel, avance = 0, dentro = false, sala = null, luces = null }) {
  const vertical = React.useSyncExternalStore(oirGiro, () => ALTA.matches), estrecho = React.useSyncExternalStore(oirAncho, () => ESTRECHA.matches);
  const alto = dentro ? estrecho : vertical;
  const [capas, setCapas] = React.useState([nivel]), ultima = capas[capas.length - 1];
  React.useEffect(() => {
    if (nivel !== ultima) return void setCapas([ultima, nivel]);
    if (capas.length < 2) return undefined;
    const t = setTimeout(() => setCapas([ultima]), 1500);
    return () => clearTimeout(t);
  }, [nivel, ultima, capas.length]);
  // Tocar el agua la agita
  React.useEffect(() => {
    if (sala) return undefined;
    const toca = (e) => !e.target.closest("a, button, input, dialog, [role=dialog]") && e.target.closest(".un34p, .un34p-escena") && agita(e.clientX, e.clientY);
    document.addEventListener("click", toca);
    return () => document.removeEventListener("click", toca);
  }, [sala]);
  return (
    <div className="un34p-lago" data-nivel={nivel} data-dentro={dentro || undefined} data-sala={sala || undefined} aria-hidden="true" translate="no">
      <div className="un34p-lago__fondo">
        {capas.map((k, i) => <Escena key={`${k}${alto}`} nivel={k} alto={alto} dentro={dentro} sala={sala} luces={luces} zoom={alto ? 1.06 : 1.2} avance={0.15 + avance * 0.7} nueva={i > 0} />)}
        {!sala && <Vida mundo={ultima} />}
        <i className="un34p-lago__velo" />
      </div>
    </div>
  );
});
