// Fondo vivo de toda la web: seda brocada (云锦) que se ondula, con nubes y greca tejidas en hilo de oro.
// El ratón o el dedo llevan la luz de un farol; cada toque lanza una onda por la tela; al desplazarse la página, sopla viento.
// Un solo lienzo WebGL para toda la app (el marco se vuelve a montar en cada pantalla): se mueve de sitio, no se crea otro.
// Sin WebGL, con movimiento reducido o si el equipo no puede con él, queda el fondo de laca de siempre (v18-laca.css).

import { pedirLatido, soltarLatido } from "../../lib/latido.js";
import { pedirPrograma, programasListos } from "../../lib/webglSuave.js";

const VERTICE = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const PIXEL = `precision highp float;
uniform vec2 uTam; uniform float uEsc, uT, uBaja, uViento; uniform vec3 uLuz; uniform vec3 uOnda[4];
uniform vec3 uHondo, uSeda, uBrillo; uniform sampler2D uHilo;
float tela(vec2 q){
  vec2 p=q/900.; float t=uT;
  float a=sin(p.x*2.6+p.y*1.1+1.5*sin(p.y*1.9+t*.11)+t*.16);
  float b=sin(p.x*4.3-p.y*3.4+1.2*sin(p.x*2.1-t*.13)+t*.21);
  float c=sin(p.y*7.2+p.x*2.2+1.7*sin(p.x*3.7+t*.17)-t*.26);
  float f=p.x*3.1+p.y*5.6+1.1*sin(p.y*2.3-p.x*1.7+t*.12)-t*.14; // pliegues largos, en diagonal
  float h=a*46.+b*24.+c*(8.+uViento*10.)+30.*(1.-sqrt(sin(f)*sin(f)+.018))*(.6+.4*sin(p.x*1.3+t*.08));
  float d=length(q-uLuz.xy); h-=uLuz.z*26.*exp(-d*d/26000.);
  for(int i=0;i<4;i++){ float e=uOnda[i].z; if(e<0.)continue; float r=length(q-uOnda[i].xy)-e*430.; h+=17.*sin(r*.05)*exp(-abs(r)*.017)*exp(-e*1.5); }
  return h;
}
float azar(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){
  vec2 v=vec2(gl_FragCoord.x,uTam.y-gl_FragCoord.y)/uEsc, q=v+vec2(0.,uBaja);
  // la tela se mide en la pantalla (la luz y las ondas también); el dibujo sube con la página, más despacio
  float h=tela(v); vec2 g=vec2(tela(v+vec2(3.,0.))-h,tela(v+vec2(0.,3.))-h)/3.;
  vec3 n=normalize(vec3(-g*2.1,1.));
  float luz=dot(n,normalize(vec3(-.45,-.6,.75)));
  float satin=pow(max(0.,1.-abs(dot(n,normalize(vec3(.75,.35,-.42))))),7.); // el brillo largo de la seda
  vec3 c=mix(uHondo,uSeda,smoothstep(.35,.98,luz)); c+=uBrillo*satin*.46;
  float d=length(v-uLuz.xy), farol=uLuz.z*exp(-d*d/42000.);
  vec2 hilo=texture2D(uHilo,(q+n.xy*13.)/288.).rg;
  float oro=hilo.r*(.2+satin*.8+farol*.62)+hilo.g*(.075+satin*.28+farol*.26);
  c+=vec3(1.,.72,.32)*oro*.42; c+=vec3(.42,.13,.06)*farol*.36;
  // motas de pan de oro que suben despacio
  vec2 m=q/118.+vec2(sin(uT*.13)*.3,uT*.055), k=floor(m), s=vec2(azar(k),azar(k+7.));
  if(s.x>.62){ vec2 o=fract(m)-.5-(s-.5)*.6*vec2(sin(uT*.3+s.y*9.),1.); float r=length(o)*118.; float w=.35+.65*abs(sin(uT*(.5+s.y)+s.x*30.)); c+=vec3(1.,.74,.36)*w*(.5*smoothstep(1.7,.4,r)+.07*exp(-r*r/60.)); }
  float borde=smoothstep(1.25,.35,length((v/(uTam/uEsc)-.5)*vec2(1.,1.1))); c*=mix(.72,1.,borde);
  c+=(azar(gl_FragCoord.xy)-.5)/220.;
  gl_FragColor=vec4(c,1.);
}`;

/** El dibujo del brocado, en un azulejo sin costuras: rojo = nubes de ruyi, verde = greca fina. */
function tejido() {
  const L = 1024, c = document.createElement("canvas");
  c.width = c.height = L;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, L, L);
  g.lineCap = g.lineJoin = "round";
  g.globalCompositeOperation = "lighter";
  g.strokeStyle = "#0f0";
  g.lineWidth = 5;
  const u = L / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    g.save();
    g.translate((i + 0.5) * u, (j + 0.5) * u);
    if ((i + j) % 2) g.rotate(Math.PI / 2);
    g.scale(u / 72, u / 72);
    g.lineWidth = 1.3;
    g.beginPath();
    [[-30, 30], [-30, -30], [30, -30], [30, 18], [-18, 18], [-18, -18], [18, -18], [18, 6], [-6, 6], [-6, -6], [6, -6]].forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.restore();
  }
  // nube de ruyi: tres volutas que nacen de un nudo y una cola que se va con el viento
  const voluta = (x, y, r, giro, mano) => {
    g.beginPath();
    for (let k = 0; k <= 60; k++) {
      const t = k / 60, a = giro + mano * t * 9.2, q = r * (1 - t * 0.86);
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.stroke();
  };
  const nube = (X, Y, e, lado) => {
    for (const dx of [-L, 0, L]) for (const dy of [-L, 0, L]) {
      g.save();
      g.translate(X + dx, Y + dy);
      g.scale(e * lado, e);
      // hueco en la greca para que la nube se lea
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "#000";
      g.beginPath();
      g.ellipse(0, 4, 165, 84, 0, 0, 7);
      g.fill();
      g.globalCompositeOperation = "lighter";
      g.strokeStyle = "#f00";
      g.lineWidth = 7;
      voluta(-44, 6, 40, 0.4, 1);
      voluta(44, 6, 40, Math.PI - 0.4, -1);
      voluta(0, -34, 36, Math.PI / 2, 1);
      g.beginPath();
      g.moveTo(-84, 10);
      g.bezierCurveTo(-96, 52, -30, 58, 0, 44);
      g.bezierCurveTo(30, 58, 96, 52, 84, 10);
      g.moveTo(20, 58);
      g.bezierCurveTo(70, 78, 112, 30, 158, 44);
      g.moveTo(-30, 60);
      g.bezierCurveTo(-74, 78, -108, 44, -144, 60);
      g.stroke();
      g.restore();
    }
  };
  nube(L * 0.25, L * 0.25, 1.1, 1);
  nube(L * 0.75, L * 0.75, 1.1, -1);
  return c;
}

const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255);
// Tinte de la seda por sección: siempre laca, un punto más cálida o más morada. [hondo, seda, brillo]
const TINTES = [
  [/^\/(oficial|examenes|mi-dele|diagnostico|examinador)/, ["#3c0610", "#7a1220", "#d8583c"]],
  [/^\/(juegos|enjambre)/, ["#3a0620", "#7a1032", "#e0567a"]],
  [/^\/(pronunciacion|karaoke|tutor|audicion)/, ["#430a0a", "#85200f", "#ee8a3c"]],
  [/^\/(gramatica|ayudas|consejos|memoria|tv|videos)/, ["#3e0813", "#781526", "#d9664a"]],
];
const BASE = ["#40070f", "#7e1420", "#e0603f"];
// Pantallas que tapan el fondo con su propio paisaje: ahí no se gasta nada
const TAPADO = /^\/($|sign-in|ruta|diccionarios|pronunciacion|(oficial|examenes)\/[^/]+\/[^/]+|juegos\/[^/]+)/;

let seda = null; // null: sin pedir · "viene": preparándose · false: aquí no se puede

async function crear() {
  const lienzo = document.createElement("canvas");
  lienzo.className = "v34-seda";
  const gl = lienzo.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: false });
  if (!gl) return null;
  const U = {};
  let prog;
  let dibujo = null;
  const montar = async () => {
    prog = pedirPrograma(gl, VERTICE, PIXEL);
    await programasListos(gl, [prog]);
    dibujo ||= tejido();
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(gl.getAttribLocation(prog, "a"));
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, dibujo);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const n of ["uTam", "uEsc", "uT", "uBaja", "uViento", "uLuz", "uOnda", "uHondo", "uSeda", "uBrillo"]) U[n] = gl.getUniformLocation(prog, n);
  };
  await montar();

  const ondas = [];
  let luz = { x: innerWidth * 0.7, y: innerHeight * 0.3, z: 0 }, meta = { ...luz };
  let tinte = BASE.map(rgb), destino = tinte, casa = null, activa = false, perdido = false;
  let antes = 0, luzX = "", pintada = false, t = Math.random() * 90, calidad = Math.min(1, devicePixelRatio), cada = 32, lentos = 0, vistos = 0;
  let baja = scrollY, viento = 0, calma = 0;

  const pintar = (ahora) => {
    pedirLatido(pintar);
    const paso = ahora - antes;
    if (paso < cada - 4) return;
    antes = ahora;
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (!w || !h) return; // oculto por otra capa
    // Equipos lentos: menos resolución, luego menos ritmo y, si aún no pueden, la tela se queda quieta
    vistos++;
    if (vistos > 12 && paso < 1000) {
      lentos += paso > cada + 26 ? 1 : -0.5;
      if (lentos < 0) lentos = 0;
      if (lentos > 14) {
        lentos = 0;
        vistos = 0;
        if (calidad > 0.55) calidad = 0.5;
        else if (cada < 60) cada = 66;
        else return parar();
      }
    }
    const dt = Math.min(0.1, paso / 1000), W = Math.round(w * calidad), H = Math.round(h * calidad);
    if (lienzo.width !== W || lienzo.height !== H) (lienzo.width = W), (lienzo.height = H), gl.viewport(0, 0, W, H);
    const s = scrollY, salto = s - baja;
    baja = s;
    viento += (Math.min(1, Math.abs(salto) / 60) - viento) * (salto ? 0.3 : 0.04);
    t += dt * (1 + viento * 2.4);
    if (ahora > calma) meta.z = 0;
    const k = 1 - Math.exp(-dt * 7);
    luz.x += (meta.x - luz.x) * k;
    luz.y += (meta.y - luz.y) * k;
    luz.z += (meta.z - luz.z) * (1 - Math.exp(-dt * 3));
    tinte = tinte.map((c, i) => c.map((v, j) => v + (destino[i][j] - v) * (1 - Math.exp(-dt * 2.5))));
    const o = new Float32Array(12).fill(-1);
    for (let i = ondas.length - 1; i >= 0; i--) if ((ondas[i][2] += dt) > 3) ondas.splice(i, 1);
    ondas.forEach((q, i) => o.set(q, i * 3));
    gl.uniform2f(U.uTam, W, H);
    gl.uniform1f(U.uEsc, calidad);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uBaja, (s * 0.35) % 288);
    gl.uniform1f(U.uViento, viento);
    gl.uniform3f(U.uLuz, luz.x, luz.y, luz.z);
    gl.uniform3fv(U.uOnda, o);
    gl.uniform3fv(U.uHondo, tinte[0]);
    gl.uniform3fv(U.uSeda, tinte[1]);
    gl.uniform3fv(U.uBrillo, tinte[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // las nubes del fondo acompañan un poco a la luz
    const x = ((luz.x / w - 0.5) * luz.z).toFixed(2);
    if (x !== luzX) casa?.style.setProperty("--seda-x", (luzX = x));
    if (!pintada && vistos > 1) (pintada = true), casa?.classList.add("con-seda"), document.documentElement.classList.add("hay-seda");
  };
  const parar = () => soltarLatido(pintar);
  const andar = () => {
    parar();
    if (activa && casa && !document.hidden && !perdido) (antes = performance.now()), (vistos = 0), pedirLatido(pintar);
  };
  const alumbrar = (e) => {
    meta = { x: e.clientX, y: e.clientY, z: 1 };
    calma = performance.now() + (e.pointerType === "mouse" ? 6000 : 1400);
  };
  const tocar = (e) => {
    alumbrar(e);
    if (e.pointerType !== "mouse" && luz.z < 0.1) (luz.x = e.clientX), (luz.y = e.clientY);
    ondas.push([e.clientX, e.clientY, 0]);
    if (ondas.length > 4) ondas.shift();
  };
  addEventListener("pointermove", alumbrar, { passive: true });
  addEventListener("pointerdown", tocar, { passive: true });
  document.addEventListener("visibilitychange", andar);
  lienzo.addEventListener("webglcontextlost", (e) => (e.preventDefault(), (perdido = true), (pintada = false), parar(), casa?.classList.remove("con-seda"), document.documentElement.classList.remove("hay-seda")));
  lienzo.addEventListener("webglcontextrestored", () => montar().then(() => ((perdido = false), (lienzo.width = 1), andar()), () => {}));

  return {
    poner(caja, ruta) {
      casa = caja;
      luzX = "";
      activa = !TAPADO.test(ruta);
      destino = (TINTES.find(([re]) => re.test(ruta))?.[1] || BASE).map(rgb);
      if (lienzo.parentElement !== caja) caja.prepend(lienzo);
      if (pintada) caja.classList.add("con-seda"); // ya hay tela: sin fundido
      andar();
    },
    quitar(caja) {
      if (casa === caja) (casa = null), parar();
    },
  };
}

let sitio = null; // [caja, ruta] que la espera

/** Pone la seda en la caja del fondo (FondoV18). Devuelve cómo quitarla. */
export function ponerSeda(caja, ruta) {
  if (seda === false || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
  sitio = [caja, ruta];
  // En las pantallas que la tapan no se prepara: allí solo costaría tiempo de carga
  if (seda === null && !TAPADO.test(ruta)) {
    seda = "viene";
    crear().then((s) => { seda = s || false; }, () => { seda = false; }).then(() => seda && sitio && seda.poner(...sitio));
  }
  if (seda?.poner) seda.poner(caja, ruta);
  return () => {
    if (sitio?.[0] === caja) sitio = null;
    seda?.quitar?.(caja);
  };
}
