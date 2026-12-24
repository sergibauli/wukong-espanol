// v36 · El lago de los seis pabellones, la entrada de cada unidad. La escena es una imagen por nivel (public/theme/unidades/lago), siempre nítida;
// encima, un lienzo transparente pinta solo lo que se mueve: el agua, las nubes, la bruma, el brillo del astro y las luces de los pabellones encendidos.
// Como el lienzo no repite la imagen, en un aparato lento puede bajar de resolución sin que los pabellones se vean peor. Sin WebGL queda la imagen.
// K.webp la escena · K-mapa.webp rojo profundidad, verde agua, azul cielo · K-luces.webp la luz que se suma al encender.
import * as React from "react";
import { pedirLatido, soltarLatido } from "../../../lib/latido.js";
import { sinMovimiento } from "../../herramientas/comun.jsx";
import { Vida } from "../../diccionario/Vida.jsx";
import { LUGARES, encaja } from "./lugares.js";

const BASE = `${import.meta.env.BASE_URL}theme/unidades/lago/`;
// astro: dónde está el sol o la luna (ancha y alta) · color: su luz · niebla: el color de nubes y bruma · cielo: lo que sigue por encima de la imagen (ancha y alta)
const NIVEL = {
  A1: { astro: [[0.63, 0.127], [0.594, 0.116]], color: [1, 0.93, 0.66], niebla: [0.96, 0.98, 0.88], cielo: ["#73c8b2", "#8ccab1"] },
  A2: { astro: [[0.75, 0.127], [0.68, 0.116]], color: [1, 0.88, 0.66], niebla: [0.72, 0.5, 0.82], cielo: ["#403287", "#4b3788"] },
  B1: { astro: [[0.74, 0.118], [0.673, 0.113]], color: [1, 1, 1], niebla: [0.95, 0.98, 1], cielo: ["#6da1d1", "#70a1d2"] },
  B2: { astro: [[0.6, 0.242], [0.572, 0.157]], color: [1, 0.78, 0.36], niebla: [1, 0.68, 0.56], cielo: ["#ac3760", "#b34b69"] },
};
const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
// Sale con alfa multiplicado: lo que cubre (agua, nubes) lleva alfa; lo que solo suma luz, alfa 0.
const FRAG = `precision highp float;
varying vec2 v;uniform sampler2D img,mapa,luces;uniform vec2 luz,tam;uniform vec3 color,niebla,golpe;uniform vec4 pab[6];uniform float t,prop,ori,alto,on[6];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float nube(vec2 p){return n(p)*.62+n(p*2.3+7.)*.38;}
void main(){
  vec2 q=vec2(v.x,1.-v.y*alto);vec3 m=q.y<0.?vec3(1.,0.,1.):texture2D(mapa,q).rgb;
  vec3 c=vec3(0.);float a=0.,ma=smoothstep(.35,.65,m.g);
  if(ma>0.){
    float hondo=clamp((1.-m.r)*1.5,0.,1.);vec2 w=vec2(q.x*prop,q.y);
    float x=n(vec2(w.x*22.,w.y*95.-t*1.1)),y=n(vec2(w.x*9.-t*.35,w.y*46.+t*.8));
    vec2 d=vec2((x+y-1.)*.0085,(y-.5)*.009)*(.25+hondo);float o=0.;
    if(golpe.z>=0.){vec2 g=(vec2(v.x,1.-v.y)*tam-golpe.xy)*vec2(1.,3.2);float r=length(g)-golpe.z*430.;o=sin(r*.055)*exp(-r*r/9000.)*2.6*exp(-golpe.z*1.05);d.y+=o*.0052;}
    vec2 r=q+d;if(texture2D(mapa,r).g<.5)r=q;
    vec3 agua=texture2D(img,r).rgb;
    float brillo=smoothstep(.74,.96,n(vec2(w.x*46.+t*.5,w.y*210.-t*1.7))*(.55+.6*y)),sol=smoothstep(.2,0.,abs(q.x-luz.x))*.7+.16;
    agua+=color*(brillo*sol*(.2+dot(agua,vec3(.3)))+max(o,0.)*.14);
    c=min(agua,1.)*ma;a=ma;
  }else if(m.b>.5){
    a=smoothstep(.48,.86,nube(vec2(q.x*prop*2.4-t*.014,q.y*7.+t*.004)))*.36*smoothstep(ori,ori-.3,q.y);c=niebla*a;
    vec2 e=(q-luz)*vec2(prop,1.);float di=length(e),an=atan(e.y,e.x);
    c+=color*exp(-di*4.)*n(vec2(an*7.+t*.09,t*.12))*(.10+.03*sin(t*.8))*(1.-a);
  }
  float banda=(q.y-ori)*7.;banda=exp(-banda*banda)*smoothstep(.45,.95,m.r)*(1.-m.b);
  if(banda>.02){float b=banda*.3*nube(vec2(q.x*prop*2.1-t*.035,q.y*5.5+t*.01));c=mix(c,niebla,b);a=mix(a,1.,b);}
  float en=0.;for(int i=0;i<6;i++){vec2 w=abs(q-pab[i].xy)/pab[i].zw;en=max(en,on[i]*smoothstep(1.,.8,w.x)*smoothstep(1.,.75,w.y));}
  if(en>0.)c+=texture2D(luces,q+vec2(sin(t*1.7+q.y*70.),0.)*.003*ma).rgb*en*(.93+.07*sin(t*2.1+q.x*9.));
  gl_FragColor=vec4(c,a);
}`;

const imagenes = new Map();
const carga = (src) => {
  if (!imagenes.has(src)) imagenes.set(src, new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => (imagenes.delete(src), no(new Error(src))); i.src = src; }));
  return imagenes.get(src);
};

/** Prepara el programa y devuelve la función que pinta un fotograma, o null si el aparato no puede. */
function prepara(gl, { im, mapa, alto, nivel }) {
  const pr = gl.createProgram(), U = {}, M = NIVEL[nivel], L = LUGARES[alto ? "alto" : "ancho"];
  for (const [tipo, txt] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, txt);
    gl.compileShader(s);
    gl.attachShader(pr, s);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  for (const n of ["img", "mapa", "luces", "luz", "tam", "color", "niebla", "golpe", "pab", "t", "prop", "ori", "alto", "on"]) U[n] = gl.getUniformLocation(pr, n);
  const textura = (i, x) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    if (x) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, x);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  };
  [["img", im], ["mapa", mapa], ["luces", null]].forEach(([n, x], i) => (textura(i, x), gl.uniform1i(U[n], i)));
  gl.uniform4fv(U.pab, Object.values(L).slice(1).flatMap(({ caja: [x, y, w, h] }) => (alto ? [x + w / 2, y + h * 0.62, w * 0.75, h * 0.62] : [x + w / 2, y + h * 0.75, w * 0.62, h * 0.95]).map((v) => v / 100)));
  gl.uniform1f(U.prop, alto ? 0.6 : 16 / 9);
  gl.uniform1f(U.ori, L.orilla);
  gl.uniform2fv(U.luz, M.astro[alto ? 1 : 0]);
  gl.uniform3fv(U.color, M.color);
  gl.uniform3fv(U.niebla, M.niebla);
  return {
    luces: (x) => textura(2, x),
    pinta: ({ W, H, t, golpe, prende }) => {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(U.tam, W, H);
      gl.uniform1f(U.alto, H / encaja(W, H).h);
      gl.uniform1fv(U.on, prende);
      gl.uniform3fv(U.golpe, golpe);
      gl.uniform1f(U.t, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

function Escena({ nivel, alto, luces, tapado }) {
  const ref = React.useRef(null), foto = React.useRef(null), mando = React.useRef({});
  const nombre = `${BASE}${nivel}${alto ? "-alto" : ""}`;
  mando.current.luces = luces.split(",").map(Number);
  mando.current.tapado = tapado;
  React.useEffect(() => void mando.current.pinta?.(), [luces]);
  // La imagen, a todo el ancho y apoyada abajo, igual que los botones (Fachada.jsx) y el lienzo
  React.useLayoutEffect(() => {
    const caja = foto.current.parentElement, pon = () => {
      if (!caja.clientWidth) return;
      foto.current.style.height = `${encaja(caja.clientWidth, caja.clientHeight).h}px`;
      mando.current.pinta?.();
    };
    pon();
    const ro = new ResizeObserver(pon);
    ro.observe(caja);
    return () => ro.disconnect();
  }, []);
  React.useEffect(() => {
    const el = ref.current, escena = el.closest(".un34p-escena, .un34u-sala"), gl = el.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return undefined;
    const quieta = sinMovimiento(), yo = mando.current, prende = [0, 0, 0, 0, 0, 0];
    let vivo = true, visto = true, bucle = null, antes = 0, t = 20, calidad = 1, lentos = 0, vistos = 0, golpe = [0, 0, -1];
    // Tocar el agua la agita
    const toca = (e) => { if (e.target.closest("a, button, input, .un34p-isla")) return; const r = el.getBoundingClientRect(), z = el.clientWidth / r.width; golpe = [(e.clientX - r.left) * z, (e.clientY - r.top) * z, 0]; };
    escena.addEventListener("click", toca);
    const io = new IntersectionObserver(([e]) => (visto = e.isIntersecting));
    io.observe(el);
    (async () => {
      const [im, mapa] = await Promise.all([carga(`${nombre}.webp`), carga(`${nombre}-mapa.webp`)]);
      const pincel = vivo && prepara(gl, { im, mapa, alto, nivel });
      if (!pincel) return;
      const pinta = (dt = 0) => {
        const W = el.clientWidth, H = el.clientHeight, e = Math.min(1.5, window.devicePixelRatio || 1, 1700 / W) * calidad, w = Math.round(W * e), h = Math.round(H * e);
        if (!w || !h) return;
        if (el.width !== w || el.height !== h) (el.width = w, el.height = h);
        prende.forEach((x, i) => (prende[i] += ((yo.luces[i] || 0) - x) * (dt ? 1 - Math.exp(-dt * 1.8) : 1)));
        if (golpe[2] >= 0) golpe[2] = golpe[2] > 4 ? -1 : golpe[2] + dt;
        pincel.pinta({ W, H, t, golpe, prende });
        el.dataset.vivo = "";
      };
      const suelta = () => (yo.pinta = () => requestAnimationFrame(() => vivo && pinta()));
      carga(`${nombre}-luces.webp`).then((x) => vivo && (pincel.luces(x), yo.pinta?.()), () => {});
      if (quieta) return void (suelta(), pinta());
      const paso = bucle = (ahora) => {
        pedirLatido(paso);
        const dt = ahora - antes;
        if (dt < 30 || document.hidden || !visto || yo.tapado) return;
        antes = ahora;
        // Aparato lento: primero, menos puntos en el agua; si aun así no llega, la escena se queda quieta y nítida
        if (dt < 400 && ++vistos > 8 && (lentos = dt > 75 ? lentos + 1 : Math.max(0, lentos - 1)) > 14) {
          if (calidad <= 0.5) return void (soltarLatido(bucle), (calidad = 1), suelta(), pinta());
          calidad *= 0.7;
          lentos = vistos = 0;
        }
        const s = Math.min(dt, 80) / 1000;
        t += s;
        pinta(s);
      };
      pedirLatido(paso);
    })().catch(() => {});
    return () => {
      vivo = false;
      yo.pinta = null;
      escena.removeEventListener("click", toca);
      io.disconnect();
      soltarLatido(bucle);
      if (!el.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [nombre, nivel, alto]);
  return (
    <div className="un34p-lago__capa" style={{ background: NIVEL[nivel].cielo[alto ? 1 : 0] }}>
      <i ref={foto} style={{ backgroundImage: `url("${nombre}.webp")` }} />
      <canvas ref={ref} width="1" height="1" />
    </div>
  );
}

const ESTRECHA = window.matchMedia("(max-width: 1023px)");
const oirAncho = (f) => (ESTRECHA.addEventListener?.("change", f), () => ESTRECHA.removeEventListener?.("change", f));

/** `luces`: cuánto está encendido cada pabellón, en el orden de SALAS ("1,0,0.55…"). `tapado`: hay una sala abierta encima y no hace falta pintar. */
export const Lago = React.memo(function Lago({ nivel, luces, tapado }) {
  const alto = React.useSyncExternalStore(oirAncho, () => ESTRECHA.matches);
  return (
    <div className="un34p-lago" aria-hidden="true" translate="no">
      <Escena key={`${nivel}${alto}`} nivel={nivel} alto={alto} luces={luces} tapado={tapado} />
      {!tapado && <Vida mundo={nivel} />}
      <i className="un34p-lago__velo" />
    </div>
  );
});

const ORDEN = Object.keys(LUGARES.ancho).slice(1);
/** El fondo de una sala: el mismo lago, con la cámara cerca de su pabellón, que es el único encendido. Nada nuevo que descargar.
    En PC el pabellón queda en la columna izquierda, encima de la lista de salas; los de la mitad derecha del lago se ven en espejo para que siempre haya agua detrás del contenido. */
export const LagoSala = React.memo(function LagoSala({ nivel, sala, tapado }) {
  const alto = React.useSyncExternalStore(oirAncho, () => ESTRECHA.matches), ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = ref.current, pon = () => {
      const W = el.clientWidth, H = el.clientHeight, { h } = encaja(W, H), [x, y, w, a] = LUGARES[alto ? "alto" : "ancho"][sala].caja;
      if (!W) return;
      const espejo = !alto && x + w / 2 > 50, cx = (espejo ? 100 - x - w / 2 : x + w / 2) / 100, z = alto ? 1.7 : 1.9;
      const sitio = alto ? [W < 700 ? W * 0.68 : W * 0.5, 112] : [W * 0.125, H * 0.35];
      const tx = Math.min(0, Math.max(W - W * z, sitio[0] - cx * W * z)), ty = sitio[1] - (H - h + ((y + a / 2) / 100) * h) * z;
      el.firstChild.style.transform = `translate(${tx + (espejo ? W * z : 0)}px, ${ty}px) scale(${espejo ? -z : z}, ${z})`;
    };
    pon();
    const ro = new ResizeObserver(pon);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sala, alto]);
  return (
    <div className="un34u-escena es-lago" ref={ref} aria-hidden="true" translate="no">
      <div className="un34p-lago">
        <Escena key={`${nivel}${alto}`} nivel={nivel} alto={alto} luces={ORDEN.map((x) => (x === sala ? 1 : 0)).join()} tapado={tapado} />
      </div>
      {!tapado && <Vida mundo={nivel} />}
    </div>
  );
});
