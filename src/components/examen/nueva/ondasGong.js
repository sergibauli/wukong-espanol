import * as React from "react";
import { elementoAudioExamen } from "../../../lib/audioExamen.jsx";
import { cargarTiempos } from "../../../lib/transcripcionViva.js";
import { reducirMovimiento } from "../SalaExamen.jsx";

// El gong vivo: cada palabra que suena golpea el bronce, que ondula, y salen aros de luz hacia fuera.
// Se dibuja en un lienzo WebGL encima de la imagen del gong. El sonido no se toca: solo se mira por dónde va el MP3.
// Sin WebGL, sin la imagen o con movimiento reducido no hay lienzo y queda el gong de siempre.

const GOLPES = 8;
const VIDA = 2.6; // segundos que se ve un golpe
const VERTICES = "attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
const FRAGMENTOS = `precision highp float;varying vec2 uv;uniform sampler2D gong;uniform vec2 h[${GOLPES}];uniform float k,luz,chispa;
float azar(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){
  vec2 g=(uv-.5)*k+.5;vec2 p=vec2(g.x-.508,(g.y-.5205)*.968);float d=length(p);vec2 dir=p/max(d,.001);float an=atan(p.y,p.x);
  float s=0.,aro=0.,vida=0.;
  for(int i=0;i<${GOLPES};i++){
    float t=h[i].x,f=h[i].y;if(f<=0.)continue;
    float e=f*exp(-t*2.3),x=d-.03-t*.5;
    e=min(e,1.25);s+=e*sin(x*80.)*exp(-x*x*260.)+min(f,1.3)*.55*exp(-t*4.5)*sin(t*62.)*cos(d*30.);
    float y=d-.455-t*.40;aro+=f*exp(-t*2.1)*(exp(-y*y*5200.)+.30*exp(-y*y*260.))*(.66+.34*sin(an*7.+t*5.+float(i)*2.));
    vida+=f*exp(-t*3.);
  }
  float dentro=1.-smoothstep(.372,.388,d);
  vec2 q=clamp(g+dir*vec2(1.,1.033)*s*.014,0.,1.);vec4 b=texture2D(gong,q);
  vec3 metal=b.rgb*(1.+clamp(s,-.7,1.)*.75)+vec3(1.,.72,.30)*(max(s,0.)*.20+min(vida,1.6)*.07*(1.-d*2.));
  float hueco=(g.x<0.||g.y<0.||g.x>1.||g.y>1.)?1.:1.-texture2D(gong,g).a;
  float fuera=hueco*(1.-smoothstep(k*.33,k*.475,d));
  vec3 oro=mix(vec3(1.,.86,.52),vec3(1.,.50,.16),smoothstep(.46,.85,d));
  float halo=exp(-max(d-.44,0.)*11.)*min(vida,2.)*.26;
  float c=0.;
  if(chispa>=0.&&chispa<1.5)for(int j=0;j<2;j++){
    float n=j==0?34.:21.,z=(an/6.2832+.5)*n,id=floor(z)+float(j)*50.,r=.44+(1.-exp(-chispa*(1.6+2.*azar(id))))*(.16+.30*azar(id+9.));
    float ax=(fract(z)-.3-.4*azar(id+3.))*6.2832*d/n,ay=d-r+.10*chispa*chispa*dir.y;c+=exp(-(ax*ax*90000.+ay*ay*9000.))*exp(-chispa*2.6)*2.2;
  }
  vec3 col=oro*(aro*.85+halo)*luz*fuera+vec3(1.,.84,.5)*c*luz*fuera;float al=min(1.,max(col.r,max(col.g,col.b)))*.62;
  gl_FragColor=vec4(col*(1.-dentro)+metal*dentro,al*(1.-dentro)+dentro);
}`;

function preparar(lienzo, imagen) {
  const gl = lienzo.getContext("webgl", { premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, FRAGMENTOS]]) {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    gl.attachShader(programa, s);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(programa, "a"));
  gl.vertexAttribPointer(gl.getAttribLocation(programa, "a"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagen);
  for (const [p, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
  const u = (n) => gl.getUniformLocation(programa, n);
  const [h, k, luz, chispa] = [u("h[0]"), u("k"), u("luz"), u("chispa")];
  return {
    pintar(golpes, escala, brillo, edadChispa) {
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.uniform2fv(h, golpes);
      gl.uniform1f(k, escala);
      gl.uniform1f(luz, brillo);
      gl.uniform1f(chispa, edadChispa);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    soltar: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

const claveDe = (audio) => audio?.src.match(/([\w-]+)\.mp3/)?.[1];

/** refs: botón y lienzo. suena: hay audio en marcha. voz: suena la voz (no la espera). abierto: gong pequeño, con el texto al lado. */
export function useOndasGong({ boton, lienzo, examenClave, suena, voz, abierto, inicio }) {
  const vivo = React.useRef({ golpes: [], chispa: -1, tiempos: {} });
  vivo.current.voz = voz;
  vivo.current.abierto = abierto;
  const [listo, setListo] = React.useState(false);
  const [mazo, setMazo] = React.useState(0);

  React.useEffect(() => {
    let sigue = true;
    cargarTiempos(examenClave).then((t) => sigue && (vivo.current.tiempos = t));
    return () => void (sigue = false);
  }, [examenClave]);

  // Prepara el lienzo con la misma imagen del gong
  React.useEffect(() => {
    const url = getComputedStyle(boton.current).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
    if (!url || reducirMovimiento()) return;
    const v = vivo.current;
    let sigue = true;
    let cuadro = 0;
    const imagen = new Image();
    const medir = () => {
      const { offsetWidth: w, offsetHeight: h } = lienzo.current;
      const r = Math.min(window.devicePixelRatio || 1, 2, 1000 / Math.max(w, 1));
      lienzo.current.width = Math.max(1, Math.round(w * r));
      lienzo.current.height = Math.max(1, Math.round(h * r));
    };
    const ojo = new ResizeObserver(medir);
    imagen.onload = () => {
      if (!sigue) return;
      try {
        v.gl = preparar(lienzo.current, imagen);
      } catch {
        v.gl = null; // imagen de otro origen (app nativa antigua): se queda el gong fijo
      }
      if (!v.gl) return;
      medir();
      ojo.observe(lienzo.current);
      setListo(true);
    };
    imagen.src = url;

    let marca = null; // { clave, i }: por qué palabra va
    let ultimo = 0;
    const palabras = (ahora) => {
      const audio = elementoAudioExamen();
      if (!v.voz || !audio || audio.paused) return;
      const clave = claveDe(audio);
      const t = audio.currentTime;
      const saltos = v.tiempos[clave];
      if (!saltos?.length) {
        if (ahora - ultimo > 0.42) golpe((ultimo = ahora), 0.6); // sin tiempos medidos: un pulso regular
        return;
      }
      if (marca?.clave !== clave || t < marca.t - 0.3) {
        let suma = 0;
        marca = { clave, i: 0, desde: saltos.map((s) => (suma += s) / 100) };
        while (marca.i < marca.desde.length && marca.desde[marca.i] < t - 0.1) marca.i += 1;
      }
      marca.t = t;
      while (marca.i < marca.desde.length - 1 && marca.desde[marca.i] <= t) {
        const dura = marca.desde[marca.i + 1] - marca.desde[marca.i];
        if (ahora - ultimo > 0.17) golpe((ultimo = ahora), Math.min(1, 0.42 + dura));
        marca.i += 1;
      }
    };
    const golpe = (ahora, fuerza) => {
      v.golpes.push([ahora, fuerza]);
      if (v.golpes.length > GOLPES) v.golpes.shift();
    };
    const datos = new Float32Array(GOLPES * 2);
    const paso = (ms) => {
      const ahora = ms / 1000;
      palabras(ahora);
      v.golpes = v.golpes.filter(([t]) => ahora - t < VIDA);
      datos.fill(0);
      v.golpes.forEach(([t, f], i) => datos.set([Math.max(0, ahora - t), f], i * 2));
      v.gl.pintar(datos, v.abierto ? 1.4 : 2, v.abierto ? 0.6 : 1, v.abierto || v.chispa < 0 ? -1 : ahora - v.chispa);
      cuadro = v.voz || v.golpes.length ? requestAnimationFrame(paso) : 0;
    };
    v.arrancar = () => {
      if (v.gl && !cuadro) cuadro = requestAnimationFrame(paso);
    };
    v.golpear = (fuerza, chispas) => {
      const ahora = performance.now() / 1000;
      golpe(ahora, fuerza);
      if (chispas) v.chispa = ahora;
      v.arrancar();
    };
    return () => {
      sigue = false;
      cancelAnimationFrame(cuadro);
      ojo.disconnect();
      v.gl?.soltar();
      v.gl = v.arrancar = v.golpear = null;
    };
  }, [boton, lienzo]);

  React.useEffect(() => {
    if (voz && listo) vivo.current.arrancar?.();
  }, [voz, listo]);

  // Al empezar o seguir: el mazo golpea, saltan chispas y el gong se balancea de sus cuerdas
  const alEmpezar = React.useRef(null);
  React.useEffect(() => {
    if (!suena || !listo) return;
    if (!vivo.current.abierto) setMazo((n) => n + 1);
    alEmpezar.current = window.setTimeout(() => {
      vivo.current.golpear?.(2.4, true);
      boton.current?.animate?.(
        [0, -1.5, 1.2, -0.85, 0.55, -0.3, 0.12, 0].map((g, i) => ({ transform: `translateX(${i % 2 ? -2 : 2}px) rotate(${g}deg)`.replace(i === 0 || i === 7 ? /-?2px/ : /$^/, "0px") })),
        { duration: 1500, easing: "ease-out" },
      );
    }, vivo.current.abierto ? 0 : 230);
    return () => window.clearTimeout(alEmpezar.current);
  }, [suena, inicio, listo, boton]);

  return { listo, mazo };
}
