// v35 · El mundo vivo de la Ruta: un solo lienzo WebGL (sin Three) pinta tres cosas.
//   1. Un dragón que cruza el paisaje por detrás del camino. Sus piezas son pintura propia (scripts/ruta/dragon.py) y el
//      cuerpo es una cinta con textura que sigue la ruta. Donde aún no se ha aprendido, se vuelve de tinta china.
//   2. Un mar de nubes sobre la frontera, que se abre al pasar el ratón o el dedo.
//   3. La frontera: tinta que se diluye como en agua. Se copia a un lienzo 2D que baja con la página (no baila al hacer scroll).
// Nubes y tinta se calculan a baja resolución con un ruido ya preparado: sirve para teléfonos modestos.

const ALTA = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n`;
const VERT = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const NUBES = `${ALTA}varying vec2 uv;
uniform sampler2D ruido;uniform vec2 tam;uniform float t,frente,desp;uniform vec3 luz,sombra,brillo;uniform vec3 dedo;uniform vec2 sol;uniform float fuerza;
float n(vec2 p){return texture2D(ruido,p).r;}
vec2 masa(vec2 q,float mar,vec2 px){
  vec2 w=vec2(n(q*.55+vec2(t*.0035,0.)),n(q*.55+vec2(.37,t*.003)))-.5;
  float a=n(q+w*.34+vec2(t*.0060,0.));
  float b=n(q*2.7+w*.6-vec2(t*.011,.2));
  float c=n(q*5.9+w*.9+vec2(t*.016,.4));
  float d=a*.60+b*.27+c*.13+.035;
  return vec2(smoothstep(.0,.24,d-.84+mar*.50),d);
}
void main(){
  vec2 px=vec2(uv.x,1.-uv.y)*tam;                       // píxeles de pantalla, y hacia abajo
  float suelo=min(frente,tam.y+70.);
  float alto=max(tam.y*.24,150.);
  float h=(px.y-(suelo-alto))/alto;                     // 0 = arriba del mar de nubes, 1 = frontera
  float mar=smoothstep(-.25,.70,h)*(1.-.30*smoothstep(.8,1.15,h));
  vec2 q=vec2(px.x,(px.y+desp)*1.55)/820.;
  vec2 v=px-dedo.xy;float lejos=length(v*vec2(1.,1.35));float hueco=exp(-lejos*lejos/22000.)*dedo.z;
  q-=normalize(v+.01)*hueco*.10;
  float m=mar-hueco*.62;
  vec2 md=masa(q,m,px);float d=md.x;
  vec2 dl=normalize(sol*tam-px)*.024;
  float rel=md.y-masa(q+vec2(dl.x,dl.y*1.55),m,px).y;       // relieve hacia la luz
  float cara=clamp(.56+rel*2.5+(md.y-.55)*.40,0.,1.);
  vec3 c=mix(sombra,luz,smoothstep(.05,.95,cara));
  c+=brillo*smoothstep(.70,1.,cara)*.20;                 // borde al sol, sin quemar
  c+=brillo*hueco*.35*d;
  float fin=1.-smoothstep(suelo-34.,suelo+58.,px.y+(n(q*1.7)-.5)*90.);
  float al=d*fin*fuerza*smoothstep(.0,.35,mar)*.95;
  gl_FragColor=vec4(c*al,al);
}`;

const TINTA = `${ALTA}varying vec2 uv;
uniform sampler2D ruido;uniform vec2 tam;uniform float t;uniform vec3 color;
float n(vec2 p){return texture2D(ruido,p).r;}
void main(){
  vec2 px=vec2(uv.x,1.-uv.y)*tam;float y=px.y/tam.y*2.-1.;       // −1 arriba (color) · +1 abajo (papel)
  vec2 q=px/980.;
  vec2 w=vec2(n(q*.7+vec2(t*.005,t*.003)),n(q*.7+vec2(.43,-t*.004)))-.5;
  vec2 w2=vec2(n(q*1.6+w*.8-vec2(0.,t*.008)),n(q*1.6+w*.8+vec2(.21,t*.006)))-.5;
  float a=n(q+w*.5+w2*.16);
  float b=n(q*2.6+w*1.2+w2*.4+vec2(0.,t*.006));
  float hilo=texture2D(ruido,q*vec2(.9,1.2)+w*.8+w2*.30).g;
  float ola=(n(vec2(q.x*.5+t*.0018,.13))-.5)*.9;
  float e=y-ola*.7;
  float borde=1.-smoothstep(.62,.98,abs(y));
  // Papel mojado: tapa el corte entre los dos mundos
  float velo=smoothstep(-.60,-.20,e*.45+y*.55+(a-.5)*.62)*(1.-smoothstep(.45,.98,y));
  vec3 papel=vec3(.965,.906,.78);
  // Tinta diluida: aguada ancha y gris, corazón oscuro y plumas que caen
  float cerca=exp(-e*e*6.);
  float cae=smoothstep(-.25,.15,e)*smoothstep(1.,.2,y);
  float aguada=smoothstep(.36,.80,a*.60+b*.18+cerca*.34)*max(cerca,cae*.55);
  float nucleo=smoothstep(.62,.92,a*.50+b*.26+cerca*.42)*cerca;
  float pluma=smoothstep(.74,1.02,hilo+cerca*.18)*max(cerca,cae)*.5;
  float tinta=clamp(aguada*.42+nucleo*.44+pluma*.34,0.,.96)*borde;
  vec3 negro=mix(vec3(.36,.31,.30),vec3(.07,.055,.07),smoothstep(.2,.9,tinta));
  negro=mix(negro,color,.55*(1.-smoothstep(-.45,.20,e)));
  float linea=abs(e+.06+(a-.5)*.75);
  float oro=smoothstep(.020,.0,linea)*(.40+.60*sin(px.x*.010+t*.7+a*9.));
  oro=max(oro,0.)*borde;
  float al=velo;vec3 c=papel*velo;
  c=mix(c,negro,tinta);al=al+tinta-al*tinta;
  c=mix(c,vec3(1.,.80,.36),oro*.85);al=clamp(al+oro*.85*(1.-al),0.,1.);
  gl_FragColor=vec4(c,al);
}`;

const COPIA = `${ALTA}varying vec2 uv;uniform sampler2D mapa;void main(){gl_FragColor=texture2D(mapa,uv);}`;

const VDRAG = `attribute vec4 p;attribute vec2 l;uniform vec2 tam;varying vec2 uv;varying vec2 px;varying vec2 lz;
void main(){uv=p.zw;px=p.xy;lz=l;gl_Position=vec4(p.x/tam.x*2.-1.,1.-p.y/tam.y*2.,0.,1.);}`;
const FDRAG = `${ALTA}varying vec2 uv;varying vec2 px;varying vec2 lz;
uniform sampler2D mapa,ruido,niebla;uniform vec2 vista;uniform float frente,t,ver;uniform vec3 aire;uniform float bruma;
void main(){
  if(lz.y>1.5){                                             // la perla luminosa que persigue
    float q=length(uv);float an=atan(uv.y,uv.x);
    float llama=texture2D(ruido,vec2(an*.16+t*.05,q*.30-t*.16)).r;
    float halo=pow(max(0.,1.-q),2.6)*.75+smoothstep(.50,.0,q-llama*.34+.06)*.55;
    float bola=smoothstep(.235,.215,q);
    float luzB=clamp(1.-length(uv-vec2(-.07,-.08))*3.4,0.,1.);
    vec3 cp=mix(vec3(1.,.50,.12),vec3(1.,.93,.66),clamp(halo*1.1,0.,1.));
    cp=mix(cp,mix(vec3(.98,.74,.40),vec3(1.,1.,.97),luzB),bola);
    float ap=clamp(max(halo*smoothstep(1.,.75,q),bola),0.,1.)*ver;
    float ik=smoothstep(-40.,40.,px.y-frente);cp=mix(cp,vec3(dot(cp,vec3(.33))),ik*.55);
    gl_FragColor=vec4(cp*ap,ap*mix(.80,1.,bola));return;
  }
  vec4 c=texture2D(mapa,uv);
  float a=c.a;vec3 k=a>.003?c.rgb/a:vec3(0.);
  k=mix(vec3(dot(k,vec3(.3,.55,.15))),k,1.08);k=k*k*(3.-2.*k)*.30+k*.68;
  k*=.70+.42*lz.x;                                          // luz de arriba, sombra en el vientre de cada curva
  k=mix(k,aire,bruma);
  float g=dot(k,vec3(.30,.55,.15));
  float r=texture2D(ruido,px/520.+t*.003).r;
  float ink=smoothstep(-46.,46.,px.y-frente+(r-.5)*150.);
  vec3 tinta=mix(vec3(.05,.04,.05),vec3(.86,.78,.64),smoothstep(.16,.98,g));
  k=mix(k,tinta,ink);
  vec4 nb=texture2D(niebla,vec2(px.x/vista.x,1.-px.y/vista.y));
  float velo=smoothstep(.55,1.,texture2D(ruido,px/700.+vec2(t*.006,.3)).r+nb.a*.35)*.62*nb.a;
  k=mix(k,nb.rgb/max(nb.a,.01),velo);
  a*=mix(1.,.90,ink)*ver;
  gl_FragColor=vec4(k*a,a);
}`;

// Colores de la nube por mundo: luz, sombra y filo de sol · posición de la luz · color que tiñe la tinta
const TONOS = {
  A1: { luz: [1, 0.985, 0.95], sombra: [0.52, 0.63, 0.82], brillo: [0.5, 0.38, 0.18], sol: [0.78, 0.1], tinta: [0.16, 0.3, 0.55], aire: [0.74, 0.8, 0.9] },
  A2: { luz: [1, 0.86, 0.64], sombra: [0.66, 0.33, 0.36], brillo: [0.6, 0.34, 0.1], sol: [0.7, 0.25], tinta: [0.6, 0.22, 0.14], aire: [0.95, 0.68, 0.5] },
  B1: { luz: [0.66, 0.73, 0.95], sombra: [0.13, 0.15, 0.35], brillo: [0.32, 0.36, 0.55], sol: [0.3, 0.05], tinta: [0.12, 0.16, 0.42], aire: [0.24, 0.27, 0.5] },
  B2: { luz: [0.97, 1, 0.95], sombra: [0.42, 0.63, 0.62], brillo: [0.4, 0.42, 0.24], sol: [0.6, 0.1], tinta: [0.1, 0.38, 0.35], aire: [0.72, 0.86, 0.84] },
};
const NOCHE = 0.62;

function lienzoRuido(lado = 256) {
  let s = 7;
  const azar = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const capa = (n) => {
    const g = Float32Array.from({ length: n * n }, azar);
    return (x, y) => {
      const fx = (x / lado) * n, fy = (y / lado) * n, i = Math.floor(fx), j = Math.floor(fy);
      const u = fx - i, v = fy - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
      const q = (k, l) => g[((l + n) % n) * n + ((k + n) % n)];
      return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
    };
  };
  const suave = [4, 8, 16, 32, 64].map(capa), hilos = [5, 10, 20, 40].map(capa);
  const d = new Uint8Array(lado * lado * 4);
  for (let y = 0, k = 0; y < lado; y++)
    for (let x = 0; x < lado; x++, k += 4) {
      let f = 0, h = 0, p = 0.5;
      for (const c of suave) { f += c(x, y) * p; p *= 0.5; }
      p = 0.55;
      for (const c of hilos) { h += (1 - Math.abs(c(x, y) * 2 - 1)) * p; p *= 0.45; }
      d[k] = Math.max(0, Math.min(255, ((f - 0.484) * 1.75 + 0.5) * 255));
      d[k + 1] = Math.min(255, h * 262);
      d[k + 3] = 255;
    }
  return d;
}

// Rutas del dragón en unidades de pantalla: [x, y, escala]. Cruza siempre en un sentido (nunca vuela boca abajo salvo en lo
// alto del rizo) y «rizo» = vuelta completa: [centro x, centro y, radio (fracción del lado menor), escala].
const RUTAS = {
  ancha: [
    [[1.2, 0.34, 0.62], [0.98, 0.22, 0.68], [0.8, 0.34, 0.74], [0.62, 0.2, 0.82], [0.44, 0.3, 0.92], { rizo: [0.25, 0.63, 0.21, 1.02] }, [0.05, 0.56, 1.1], [-0.12, 0.7, 1.14], [-0.7, 0.6, 1.2]],
    [[-0.25, 0.62, 0.7], [0.03, 0.5, 0.78], { rizo: [0.25, 0.63, 0.205, 0.94] }, [0.47, 0.6, 1], [0.61, 0.38, 0.98], [0.78, 0.17, 0.94], [0.98, 0.3, 0.9], [1.5, 0.12, 0.85]],
  ],
  alta: [ // en vertical, el rizo rodea el pabellón
    [[1.5, 0.3, 0.78], [1.02, 0.17, 0.84], [0.78, 0.25, 0.9], { rizo: [0.5, 0.56, 0.41, 1.02] }, [0.12, 0.42, 1.06], [-0.3, 0.6, 1.1], [-1.4, 0.5, 1.1]],
    [[-0.6, 0.34, 0.8], [0.1, 0.42, 0.88], { rizo: [0.5, 0.56, 0.41, 1] }, [0.86, 0.38, 1.04], [1.05, 0.22, 1], [1.3, 0.3, 0.95], [2.2, 0.2, 0.9]],
  ],
};

export function iniciarMundoVivo({ cielo, nivel, noche = false, borde, urlDragon, alIrLento }) {
  const gl = cielo.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const compilar = (v, f) => {
    const pr = gl.createProgram();
    for (const [tipo, txt] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const sh = gl.createShader(tipo);
      gl.shaderSource(sh, txt);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(pr, sh);
    }
    gl.bindAttribLocation(pr, 0, "p");
    gl.bindAttribLocation(pr, 1, "l");
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(pr));
    const u = {};
    return { usar: () => gl.useProgram(pr), u: (n) => (u[n] !== undefined ? u[n] : (u[n] = gl.getUniformLocation(pr, n))) };
  };
  const tono = TONOS[nivel] || TONOS.A1;
  const apaga = (c) => (noche && nivel !== "B1" ? c.map((v, i) => v * (i === 2 ? NOCHE + 0.16 : NOCHE)) : c);
  const movil = window.matchMedia("(max-width: 767px)").matches;
  const NIEBLA = 0.3;
  const progs = { nubes: compilar(VERT, NUBES), tinta: compilar(VERT, TINTA), copia: compilar(VERT, COPIA), dragon: compilar(VDRAG, FDRAG) };
  const textura = (filtro, repite) => {
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const eje of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, eje, repite ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return x;
  };
  const ruido = textura(gl.LINEAR_MIPMAP_LINEAR, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, lienzoRuido());
  gl.generateMipmap(gl.TEXTURE_2D);
  const mapaNiebla = textura(gl.LINEAR, false);
  const fbo = gl.createFramebuffer();
  const cuadro = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, cuadro);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const buf = gl.createBuffer();
  let piezas = null;
  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    if (muerto) return;
    piezas = textura(gl.LINEAR_MIPMAP_LINEAR, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  img.src = urlDragon;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let vez = 0, lentos = 0, suave = 16.7, sinDragon = false, nitidez = 1; // nitidez baja un escalón antes de retirar nada
  let W = 0, H = 0, dpr = 1, fw = 0, fh = 0, muerto = false, raf = 0, antes = 0, reloj = 0, visible = true;
  let scrollAntes = window.scrollY;
  const dedo = { x: -999, y: -999, mx: -999, my: -999, f: 0, mf: 0 };
  const medir = () => {
    const c = cielo.parentElement;
    W = c.clientWidth;
    H = c.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, movil ? 1.6 : 1.25) * nitidez;
    cielo.width = Math.round(W * dpr);
    cielo.height = Math.round(H * dpr);
    fw = Math.max(2, Math.round(W * NIEBLA));
    fh = Math.max(2, Math.round(H * NIEBLA));
    gl.bindTexture(gl.TEXTURE_2D, mapaNiebla);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mapaNiebla, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    ruta = null;
  };

  /* ---------- Dragón ---------- */
  let ruta = null, turno = 0, avance = 0, pausa = 0.8;
  const trazar = () => {
    const juego = RUTAS[W > H * 0.95 ? "ancha" : "alta"];
    const cruda = juego[turno % juego.length], sentido = cruda[1][0] < cruda[0][0] ? -1 : 1;
    const p = cruda.flatMap((q) => {
      if (!q.rizo) return [[q[0] * W, q[1] * H, q[2]]];
      const [cx, cy, rr, e] = q.rizo, R = rr * Math.min(W, H);
      return Array.from({ length: 9 }, (_, k) => { // de arriba a arriba: el vientre queda por dentro y lo volteado se hunde en la tinta
        const a = (k / 8) * Math.PI * 2;
        return [cx * W + sentido * (Math.sin(a) * R + (k - 4) * R * 0.05), cy * H - Math.cos(a) * R, e];
      });
    });
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || p[i + 1];
      for (let k = 0; k < 24; k++) {
        const t = k / 24;
        pts.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
      }
    }
    let l = 0;
    const largo = pts.map((q, i) => (l += i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0));
    ruta = { pts, largo, total: l, lado: sentido };
  };
  const en = (s) => {
    const { pts, largo, total } = ruta;
    if (s <= 0 || s >= total) { // se prolonga recto fuera de la pantalla
      const [a, b] = s <= 0 ? [pts[0], pts[1]] : [pts[pts.length - 2], pts[pts.length - 1]];
      const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = s <= 0 ? a : b, r = s <= 0 ? s : s - total;
      return [o[0] + ((b[0] - a[0]) / m) * r, o[1] + ((b[1] - a[1]) / m) * r, o[2]];
    }
    let i = 0, j = largo.length - 1;
    while (j - i > 1) { const m = (i + j) >> 1; if (largo[m] > s) j = m; else i = m; }
    const k = (s - largo[i]) / (largo[j] - largo[i] || 1);
    return [0, 1, 2].map((c) => pts[i][c] + (pts[j][c] - pts[i][c]) * k);
  };
  const TRAMOS = 120, BIGOTE = 18;
  const datos = new Float32Array((TRAMOS * 6 + 6 * 9 + BIGOTE * 12) * 6);
  const pintarDragon = (t, dt, frente) => {
    if (!piezas || sinDragon) return;
    if (pausa > 0) { pausa -= dt; return; }
    if (!ruta) trazar();
    const base = Math.max(50, Math.min(96, W * 0.056 + 24)); // alto de la cinta (cuerpo + cresta) a escala 1
    const cuerpo = base * 11.5;
    avance += dt * base * 2.05;
    if (avance > ruta.total + cuerpo) { turno++; avance = 0; ruta = null; pausa = 9; return; }
    let n = 0;
    const vert = (x, y, u, v, l, c) => { datos[n++] = x; datos[n++] = y; datos[n++] = u; datos[n++] = v; datos[n++] = l; datos[n++] = c; };
    const L = ruta.lado;
    // Punto del lomo a distancia d de la cabeza: posición, dirección hacia la cabeza, normal hacia la cresta y grosor
    const nudo = (d) => {
      const s = avance - d, a = en(s - 3), b = en(s + 3), q = en(s);
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const m = Math.hypot(dx, dy) || 1;
      dx /= m; dy /= m;
      const onda = Math.sin(d * 0.021 / (base / 80) - t * 3.1) * base * 0.12 * Math.min(1, d / (base * 2));
      const nx = -dy * -L, ny = dx * -L; // hacia la cresta
      const k = d / cuerpo;
      const g = base * q[2] * (0.86 + 0.22 * Math.sin(Math.min(1, k * 2.4) * Math.PI * 0.5)) * Math.pow(Math.max(0, 1 - Math.pow(k, 2.1)), 0.8);
      return { x: q[0] + nx * onda, y: q[1] + ny * onda, dx, dy, nx, ny, g, e: q[2], luz: 0.5 - ny * 0.5 };
    };
    const pata = (d, fase, atras) => {
      const o = nudo(d), T = o.g * 1.12, giro = Math.sin(t * 2.1 + fase) * 0.24 + (atras ? -0.3 : 0.1), c = Math.cos(giro), s = Math.sin(giro);
      const P = (u, v) => { // u hacia atrás, v hacia abajo; ancla en la cadera
        const a = (u - 0.36) * 0.94 * T, b = (v - 0.14) * T, A = a * c - b * s, B = a * s + b * c + o.g * 0.16;
        return [o.x - o.dx * A - o.nx * B, o.y - o.dy * A - o.ny * B, (300 + u * 200) / 512, (192 + v * 213) / 512, (atras ? 0.12 : 0.5) + 0.2 * o.luz, 1];
      };
      const q = [P(0, 0), P(1, 0), P(0, 1), P(1, 1)];
      for (const i of [0, 1, 2, 2, 1, 3]) vert(...q[i]);
    };
    pata(cuerpo * 0.235, 1.7, true);
    pata(cuerpo * 0.60, 0.4, true);
    const paso = cuerpo / TRAMOS, rep = base * 2.75;
    const canto = (o, d, arriba) => {
      const v = arriba ? 0.0 : 1;
      const f = arriba ? 0.55 : -0.45;
      return [o.x + o.nx * o.g * f, o.y + o.ny * o.g * f, d / rep, (3 + v * 178) / 512, 0.25 + 0.75 * o.luz, 1];
    };
    { // Cola: dos penachos de llama que se abren
      const o = nudo(cuerpo * 0.955), T = base * o.e * 0.92;
      for (const cara of [-1, 1]) {
        const g = Math.sin(t * 2.7 + cara) * 0.16 + cara * 0.10, c = Math.cos(g), s = Math.sin(g);
        const P = (u, v) => {
          const a = (u - 0.10) * 1.45 * T, b = (v - 0.40) * 0.70 * T * cara, A = a * c - b * s, B = a * s + b * c;
          return [o.x - o.dx * A - o.nx * B, o.y - o.dy * A - o.ny * B, (302 + u * 145) / 512, (406 + v * 105) / 512, 0.5 + 0.4 * o.luz, 1];
        };
        const q = [P(0, 0), P(1, 0), P(0, 1), P(1, 1)];
        for (const i of [0, 1, 2, 2, 1, 3]) vert(...q[i]);
      }
    }
    let sig = nudo(cuerpo);
    for (let i = TRAMOS - 1; i >= 0; i--) {
      const o = nudo(i * paso + base * 0.1), d0 = i * paso, d1 = d0 + paso;
      const a = canto(o, d0, true), b = canto(o, d0, false), c = canto(sig, d1, true), e = canto(sig, d1, false);
      vert(...a); vert(...b); vert(...c); vert(...c); vert(...b); vert(...e);
      sig = o;
    }
    pata(cuerpo * 0.205, 0, false);
    pata(cuerpo * 0.57, 2.2, false);
    { // Cabeza: el cuello pintado va a (0.86, 0.46) de la lámina
      const o = nudo(base * 0.1), a = en(avance + base * 0.6), T = o.g * 2.16;
      let hx = a[0] - o.x, hy = a[1] - o.y;
      const m = Math.hypot(hx, hy) || 1;
      hx = hx / m; hy = hy / m;
      const g = Math.sin(t * 1.3) * 0.05 * L, c = Math.cos(g), s = Math.sin(g);
      [hx, hy] = [hx * c - hy * s, hx * s + hy * c];
      const nx = hy * L, ny = -hx * L;
      const P = (u, v) => {
        const A = (0.86 - u) * 0.88 * T, B = (0.445 - v) * T;
        return [o.x + hx * A + nx * B, o.y + hy * A + ny * B, (u * 280) / 512, (190 + v * 318) / 512, 0.62, 1];
      };
      const bigote = (u0, v0, fase, largoB) => { // 龙须: nacen en el hocico y ondean hacia atrás
        const [bx, by] = P(u0, v0);
        let ax = 0, ay = 0, aa = 0;
        for (let i = 0; i <= BIGOTE; i++) {
          const k = i / BIGOTE;
          const A = -k * largoB * T, B = (Math.sin(k * 5.2 - t * 3.4 + fase) * 0.13 * k - 0.10 * Math.sin(k * 3.1)) * T;
          const x = bx + hx * A + nx * B, y = by + hy * A + ny * B, gr = Math.max(0.4, T * 0.017 * (1 - k * 0.85));
          if (i) {
            const m2 = Math.hypot(x - ax, y - ay) || 1, ex = -(y - ay) / m2, ey = (x - ax) / m2, U = 236 / 512, V = 146 / 512;
            const v1 = [ax + ex * aa, ay + ey * aa, U, V, 0.9, 1], v2 = [ax - ex * aa, ay - ey * aa, U, V, 0.45, 1], v3 = [x + ex * gr, y + ey * gr, U, V, 0.9, 1], v4 = [x - ex * gr, y - ey * gr, U, V, 0.45, 1];
            for (const w of [v1, v2, v3, v3, v2, v4]) vert(...w);
          }
          ax = x; ay = y; aa = gr;
        }
      };
      bigote(0.13, 0.70, 1.9, 0.95);
      const q = [P(0, 0), P(1, 0), P(0, 1), P(1, 1)];
      for (const i of [0, 1, 2, 2, 1, 3]) vert(...q[i]);
      bigote(0.10, 0.71, 0, 1.12);
      // Perla
      const f = en(avance + base * (2.75 + Math.sin(t * 0.9) * 0.22)), R = base * f[2] * 0.95, py = Math.sin(t * 2.2) * base * 0.08;
      const e = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a1, b1]) => [f[0] + a1 * R, f[1] + py + b1 * R, a1, b1, 1, 2]);
      for (const i of [0, 1, 2, 2, 1, 3]) vert(...e[i]);
    }
    const { usar, u } = progs.dragon;
    usar();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, datos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, ruido);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, piezas);
    gl.uniform1i(u("mapa"), 0);
    gl.uniform1i(u("ruido"), 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, mapaNiebla);
    gl.uniform1i(u("niebla"), 2);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u("tam"), W, H);
    gl.uniform2f(u("vista"), W, H);
    gl.uniform1f(u("frente"), frente);
    gl.uniform1f(u("t"), t);
    gl.uniform1f(u("ver"), 1);
    gl.uniform3fv(u("aire"), apaga(tono.aire));
    gl.uniform1f(u("bruma"), Math.max(0, 0.34 * (1.05 - en(avance)[2])) + (noche ? 0.14 : 0.03));
    gl.drawArrays(gl.TRIANGLES, 0, n / 6);
    gl.disableVertexAttribArray(1);
  };

  const pleno = (pr) => {
    pr.usar();
    gl.bindBuffer(gl.ARRAY_BUFFER, cuadro);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  };
  const usarRuido = (u) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, ruido);
    gl.uniform1i(u("ruido"), 0);
  };
  const cuadroNuevo = (t, dt) => {
    const el = borde();
    const tela = el?.querySelector("canvas");
    const caja = tela?.getBoundingClientRect();
    const mio = cielo.getBoundingClientRect();
    const frente = caja ? caja.top + caja.height / 2 - mio.top : H + 900;
    const vivo = !gl.isContextLost();
    if (!vivo) return;
    // 1 · Tinta de la frontera → se pinta aquí y se copia a su lienzo
    vez++;
    const parado = Math.abs(window.scrollY - scrollAntes) < 2; // al desplazarse, la tinta espera: copiar el lienzo quita fluidez
    scrollAntes = window.scrollY;
    if (tela && (parado || !el.classList.contains("vivo")) && vez % 4 === 1 && caja.bottom > mio.top && caja.top < mio.bottom) {
      const esc = movil ? 1 : 0.75, tw = Math.min(cielo.width, Math.round(caja.width * esc)), th = Math.min(cielo.height, Math.round(caja.height * esc));
      if (tela.width !== tw || tela.height !== th) { tela.width = tw; tela.height = th; }
      gl.viewport(0, 0, tw, th);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      pleno(progs.tinta);
      const { u } = progs.tinta;
      usarRuido(u);
      gl.uniform2f(u("tam"), caja.width, caja.height);
      gl.uniform1f(u("t"), t);
      gl.uniform3fv(u("color"), tono.tinta);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const c = tela.getContext("2d");
      c.clearRect(0, 0, tw, th);
      c.drawImage(cielo, 0, cielo.height - th, tw, th, 0, 0, tw, th);
      el.classList.add("vivo");
    }
    // 2 · Nubes a baja resolución
    dedo.x += (dedo.mx - dedo.x) * 0.16;
    dedo.y += (dedo.my - dedo.y) * 0.16;
    dedo.f += (dedo.mf - dedo.f) * (dedo.mf > dedo.f ? 0.12 : 0.03);
    dedo.mf *= 0.965;
    const nuevasNubes = vez % 2 === 0 || vez < 3;
    if (nuevasNubes) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, fw, fh);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    if (nuevasNubes && frente > -60) {
      pleno(progs.nubes);
      const { u } = progs.nubes;
      usarRuido(u);
      gl.uniform2f(u("tam"), W, H);
      gl.uniform1f(u("t"), t);
      gl.uniform1f(u("frente"), frente);
      gl.uniform1f(u("desp"), window.scrollY * 0.35);
      gl.uniform3fv(u("luz"), apaga(tono.luz));
      gl.uniform3fv(u("sombra"), apaga(tono.sombra));
      gl.uniform3fv(u("brillo"), apaga(tono.brillo));
      gl.uniform2fv(u("sol"), tono.sol);
      gl.uniform3f(u("dedo"), dedo.x, dedo.y, dedo.f);
      gl.uniform1f(u("fuerza"), nivel === "B1" ? 0.8 : 0.94);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // 3 · Nubes y dragón (que se cubre él mismo con jirones de esas nubes)
    gl.viewport(0, 0, cielo.width, cielo.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    pleno(progs.copia);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, mapaNiebla);
    gl.uniform1i(progs.copia.u("mapa"), 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pintarDragon(t, dt, frente);
  };
  const bucle = (ahora) => {
    raf = 0;
    if (muerto || !visible || document.hidden) return;
    raf = requestAnimationFrame(bucle);
    const ms = ahora - antes;
    if (ms < 10) return; // pantallas de 120 Hz: basta con 60
    antes = ahora;
    if (ms > 400) return;
    suave += (Math.min(50, ms) - suave) * 0.12; // el vuelo no hereda los tirones de un fotograma suelto
    const dt = suave / 1000;
    // Seguro: por debajo de unas 50 imágenes por segundo sostenidas baja la nitidez, luego se va el dragón y luego todo;
    // por debajo de 30 se retira todo de una vez
    lentos = suave > 20.5 ? lentos + 1 : Math.max(0, lentos - 1);
    if (alIrLento && lentos > 40) {
      if (suave > 34 || sinDragon) { alIrLento(); return; }
      lentos = 0;
      if (nitidez === 1) { nitidez = 0.66; medir(); }
      else { sinDragon = true; ruta = null; }
    }
    reloj += dt;
    cuadroNuevo(reloj + 40, dt);
  };
  const arrancar = () => { if (!raf && !muerto && visible && !document.hidden) raf = requestAnimationFrame(bucle); };
  gl.enableVertexAttribArray(0);
  gl.clearColor(0, 0, 0, 0);
  medir();
  const ojoTam = new ResizeObserver(medir);
  ojoTam.observe(cielo.parentElement);
  const ojo = new IntersectionObserver(([e]) => { visible = e.isIntersecting; arrancar(); });
  ojo.observe(cielo.parentElement);
  const alMover = (e) => {
    const r = cielo.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (dedo.f < 0.03) { dedo.x = x; dedo.y = y; }
    dedo.mx = x; dedo.my = y; dedo.mf = 1;
  };
  // Si el sistema retira el contexto, vuelve la frontera pintada y el paisaje sigue como estaba
  const alPerder = () => { muerto = true; borde()?.classList.remove("vivo"); cielo.style.display = "none"; };
  cielo.addEventListener("webglcontextlost", alPerder);
  window.addEventListener("pointermove", alMover, { passive: true });
  window.addEventListener("pointerdown", alMover, { passive: true });
  document.addEventListener("visibilitychange", arrancar);
  arrancar();
  return {
    ir: (s, cual = turno) => { pausa = 0; turno = cual; trazar(); avance = s; }, // para pruebas
    parar() {
      muerto = true;
      cancelAnimationFrame(raf);
      ojoTam.disconnect();
      ojo.disconnect();
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("pointerdown", alMover);
      document.removeEventListener("visibilitychange", arrancar);
      cielo.removeEventListener("webglcontextlost", alPerder);
      borde()?.classList.remove("vivo");
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
