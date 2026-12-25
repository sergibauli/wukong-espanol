// v37 · Palabra desordenada: la poza de la Puerta del Dragón. Fondo modelado en Blender (scripts/juegos-arte/poza.py) SIN agua; aquí se pintan
// encima las carpas, el agua que se ondula al tocarla (refracta de verdad lo que hay debajo), la cascada, las fichas con su letra y el salto.
import { BufferAttribute, BufferGeometry, CanvasTexture, Group, LinearFilter, LinearSRGBColorSpace, Mesh, NoBlending, NoColorSpace, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Points, RepeatWrapping, Scene, ShaderMaterial, TextureLoader, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget } from "three";
import { crearCarpa } from "./carpa.js";

// La misma cámara que CAMARA en poza.py
const VISTAS = { ancho: { w: 1920, h: 1200, fov: 34, dist: 23, ang: 43, mira: 1.6, G: 1.75 }, alto: { w: 1080, h: 1620, fov: 34, dist: 23, ang: 43, mira: 1.9, G: 1.1 } };
const ALTO = 2.5, PIE = 1.7, NO = 14, NG = 260;
const arte = (n) => `${import.meta.env.BASE_URL}juegos/desordenada/${n}.webp`;
const PASA = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const PLANO = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const RUIDO = `float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`;

/** Red de luz del sol en el fondo, que se repite sin costuras */
function caustica(n = 256) {
  const l = document.createElement("canvas"); l.width = l.height = n; const x = l.getContext("2d"), im = x.createImageData(n, n), T = Math.PI * 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const px = (((i / n) * T * 1) % T) - 250, py = (((j / n) * T * 1) % T) - 250; let a = px, b = py, c = 1;
    for (let k = 0; k < 5; k++) { const t = 23 * (1 - 3.5 / (k + 1)); const na = px + Math.cos(t - a) + Math.sin(t + b), nb = py + Math.sin(t - b) + Math.cos(t + a); a = na; b = nb; c += 1 / Math.hypot(px / (Math.sin(a + t) / 0.005), py / (Math.cos(b + t) / 0.005)); }
    c = 1.17 - Math.pow(c / 5, 1.4); const v = Math.min(255, Math.pow(Math.abs(c), 8) * 255); im.data.set([v, v, v, 255], (j * n + i) * 4);
  }
  x.putImageData(im, 0, 0); return l;
}
/** Ficha de marfil con aro de oro y la letra; la dorada es la de la palabra acertada */
function ficha(letra, tono) {
  const n = 192, l = document.createElement("canvas"); l.width = l.height = n; const x = l.getContext("2d"), m = n / 2, R = n * 0.47;
  const aro = x.createLinearGradient(0, 0, n, n); aro.addColorStop(0, "#fff3bf"); aro.addColorStop(0.35, "#e2ab3c"); aro.addColorStop(0.65, "#a86d17"); aro.addColorStop(1, "#ffe08a");
  x.fillStyle = aro; x.beginPath(); x.arc(m, m, R, 0, 7); x.fill();
  const [a, b, c, tinta] = { marfil: ["#fffdf3", "#fbefd2", "#e5cd9b", "#8f0c21"], oro: ["#fffbe0", "#ffe07a", "#f0a92a", "#7a0a1c"], jade: ["#f1fff4", "#c9f2d3", "#7fcf9c", "#0d5230"] }[tono];
  const g = x.createRadialGradient(m * 0.78, m * 0.68, n * 0.04, m, m, R * 0.92); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c); x.fillStyle = g; x.beginPath(); x.arc(m, m, R * 0.89, 0, 7); x.fill();
  x.strokeStyle = tinta; x.globalAlpha = 0.28; x.lineWidth = 2; x.beginPath(); x.arc(m, m, R * 0.79, 0, 7); x.stroke(); x.globalAlpha = 1;
  x.font = `800 ${n * 0.6}px "Plus Jakarta Sans", system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "alphabetic"; const k = x.measureText(letra), alto = letra === "Ñ" ? k.actualBoundingBoxAscent * 0.94 : k.actualBoundingBoxAscent;
  x.fillStyle = "rgba(255,255,255,.8)"; x.fillText(letra, m, m + alto / 2 + 3); x.fillStyle = tinta; x.fillText(letra, m, m + alto / 2);
  const t = new CanvasTexture(l); t.colorSpace = NoColorSpace; t.anisotropy = 4; return t;
}

export class Poza {
  constructor(canvas, { cual, quieto = false, alListo, alFallar }) {
    this.V = VISTAS[cual]; this.quieto = quieto; this.t = 0; this.canvas = canvas; this.muerta = false; this.lista = false;
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: "default" })); r.debug.checkShaderErrors = Boolean(import.meta.env.DEV); r.outputColorSpace = LinearSRGBColorSpace; r.autoClear = false;
    canvas.addEventListener("webglcontextlost", (this.perdido = (e) => { e.preventDefault(); if (!this.muerta) alFallar?.(); }));
    const V = this.V, a = (V.ang * Math.PI) / 180; this.cam = new PerspectiveCamera(V.fov, V.w / V.h, 0.5, 90); this.cam.position.set(0, V.mira - V.dist * Math.cos(a), V.dist * Math.sin(a)); this.cam.up.set(0, 0, 1); this.cam.lookAt(0, V.mira, 0);
    this.orto = new OrthographicCamera(-1, 1, 1, -1, 0, 1); this.bajo = new Scene(); this.agua = new Scene(); this.sobre = new Scene();
    this.rt = new WebGLRenderTarget(4, 4, { samples: 4, colorSpace: NoColorSpace }); this.ondas = Array.from({ length: NO }, () => new Vector4(0, 0, -99, 0)); this.io = 0;
    const cau = new CanvasTexture(caustica()); cau.wrapS = cau.wrapT = RepeatWrapping; cau.colorSpace = NoColorSpace;
    this.rayos = Array.from({ length: 4 }, () => new Vector3()); this.marco = new Vector4(0, 0, 1, 1);
    this.u = { t: { value: 0 }, fondo: { value: null }, masc: { value: null }, vista: { value: this.rt.texture }, cau: { value: cau }, ondas: { value: this.ondas }, marco: { value: this.marco }, ray: { value: this.rayos }, ojo: { value: this.cam.position }, G: { value: V.G }, luz: { value: 0 } };
    this.montar(); this.texturas = new Map(); this.peces = []; this.saltos = [];
    const cl = new TextureLoader(), carga = (n) => new Promise((ok, no) => cl.load(arte(n), (x) => { x.colorSpace = NoColorSpace; x.minFilter = LinearFilter; x.generateMipmaps = false; ok(x); }, undefined, no));
    Promise.all([carga(`poza-${cual}-0`), carga(`mascara-${cual}`), document.fonts?.load?.('800 100px "Plus Jakarta Sans"').catch(() => 0)]).then(([f, m]) => { if (this.muerta) return f.dispose(), m.dispose(); this.u.fondo.value = f; this.u.masc.value = m; this.lista = true; this.texturas.forEach((x) => x.dispose()); this.texturas.clear(); alListo?.(); }).catch(() => !this.muerta && alFallar?.());
  }

  montar() {
    const q = new PlaneGeometry(2, 2), u = this.u;
    const fondo = new Mesh(q, new ShaderMaterial({ depthTest: false, depthWrite: false, blending: NoBlending, uniforms: u, vertexShader: PASA, fragmentShader: `uniform sampler2D fondo; uniform vec4 marco; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(fondo,marco.xy+vUv*marco.zw).rgb,1.); }` })); fondo.renderOrder = -10; fondo.frustumCulled = false; this.bajo.add(fondo);
    const agua = new Mesh(q, new ShaderMaterial({ depthTest: false, depthWrite: false, blending: NoBlending, uniforms: u, vertexShader: PASA, fragmentShader: /* glsl */ `
      precision highp float; uniform sampler2D vista, masc, cau; uniform vec4 marco, ondas[${NO}]; uniform vec3 ray[4], ojo; uniform float t, G, luz; varying vec2 vUv; ${RUIDO}
      vec2 rizo(vec2 p){ float a=ru(p*1.1+vec2(t*.22,-t*.30)), b=ru(p*2.6+vec2(-t*.31,-t*.42)); return vec2(ru(p*1.1+vec2(.35+t*.22,-t*.30))-a, ru(p*1.1+vec2(t*.22,.35-t*.30))-a)*1.1+vec2(ru(p*2.6+vec2(.3-t*.31,-t*.42))-b, ru(p*2.6+vec2(-t*.31,.3-t*.42))-b)*.5; }
      void main(){ vec2 mu=marco.xy+vUv*marco.zw; vec4 m=texture2D(masc,mu); vec3 rd=mix(mix(ray[0],ray[1],vUv.x),mix(ray[2],ray[3],vUv.x),vUv.y); vec2 p=ojo.xy-rd.xy*(ojo.z/rd.z);
        float poza=smoothstep(.3,.7,m.r); vec2 n=vec2(0.); float cresta=0.;
        if(poza>0.){ n=rizo(p)*.75; float pie=max(0.,1.-length(vec2(max(0.,abs(p.x)-G)*.8,p.y-${PIE.toFixed(2)}))/3.4); n+=(vec2(ru(p*4.+vec2(0.,t*1.7)),ru(p*4.+vec2(9.,t*1.9)))-.5)*pie*.9;
          for(int i=0;i<${NO};i++){ vec4 o=ondas[i]; float e=t-o.z; if(e>0.&&e<3.2){ vec2 d=p-o.xy; float l=length(d)+1e-3, w=l-e*2.1; float s=exp(-w*w*5.)*exp(-e*1.5)*o.w; float c=cos(w*9.); n+=d/l*c*s*1.35; cresta+=max(0.,sin(w*9.+1.2))*s; } } }
        vec3 c=texture2D(vista,vUv+n*.0125*poza).rgb;
        if(poza>0.){ vec2 k=p*.17+n*.05; float ca=min(texture2D(cau,k+vec2(t*.012,t*.009)).r,texture2D(cau,k*1.18+vec2(-t*.011,.37+t*.010)).r); float sol=smoothstep(.12,.42,dot(c,vec3(.33))); vec3 cc=c*(1.+ca*(.75+.95*sol))+vec3(.35,.6,.5)*ca*.16;
          vec3 nn=normalize(vec3(-n*.62,1.)); vec3 v=normalize(-rd); float fr=.035+.55*pow(1.-max(0.,dot(nn,v)),4.); vec3 rf=reflect(rd,nn); vec3 cielo=mix(vec3(.62,.84,.86),vec3(.97,.98,.92),smoothstep(.35,.65,ru(rf.xy/rf.z*2.4+t*.02))); cc=mix(cc,cielo,clamp(fr,0.,.5)); 
          float g=pow(max(0.,dot(reflect(-normalize(vec3(-.42,.95,.9)),nn),v)),240.); cc+=vec3(1.,.96,.84)*g*.45+vec3(.8,1.,.96)*cresta*.13;
          // espuma al pie de la cascada, que se deshace río abajo
          float ab=1.-smoothstep(G*.75,G+.7,abs(p.x)); float dy=${PIE.toFixed(2)}-p.y; float es=ru(vec2(p.x*3.,p.y*3.+t*2.2))*.55+ru(vec2(p.x*7.,p.y*6.+t*3.1))*.45; float en=ab*smoothstep(1.7,-.1,dy); float fo=smoothstep(1.-en*.95,1.12-en*.62,es+.12); cc=mix(cc,vec3(.95,1.,.99),fo*.9*step(.01,en));
          vec2 or=vec2(.0035,.005); float bo=texture2D(masc,mu+or*vec2(1.,0.)).r+texture2D(masc,mu-or*vec2(1.,0.)).r+texture2D(masc,mu+or*vec2(0.,1.)).r+texture2D(masc,mu-or*vec2(0.,1.)).r; cc+=vec3(.75,.95,.9)*smoothstep(3.9,2.2,bo)*(.16+.16*sin(t*1.6+p.x*3.+p.y*2.)*ru(p*3.));
          c=mix(c,cc,poza); }
        float rio=smoothstep(.3,.7,m.g); if(rio>0.){ vec2 q=ojo.xy-rd.xy*((ojo.z-${ALTO.toFixed(1)})/rd.z); float ve=ru(vec2(q.x*4.5,q.y*.9+t*2.4))*.6+ru(vec2(q.x*11.,q.y*2.2+t*3.6))*.4; vec3 cr=mix(c*vec3(.42,.78,.76)+vec3(.02,.12,.12),vec3(.93,1.,.98),smoothstep(.5,.86,ve)*.8); c=mix(c,cr,rio*.92*smoothstep(G+1.5,G+1.1,abs(q.x))); }
        c+=vec3(1.,.72,.3)*luz*.16; gl_FragColor=vec4(c,1.); }` })); agua.frustumCulled = false; this.agua.add(agua);

    // cascada: una lámina que asoma por el borde y cae
    const nu = 24, nv = 22, G = this.V.G + 0.12, p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, x = (i / nu) * 2 - 1; let y, z; if (v < 0.25) { y = PIE + 1.5 - v * 4.6; z = ALTO + 0.02; } else { const c = (v - 0.25) / 0.75; y = PIE + 0.35 - 0.62 * Math.sqrt(c) - 0.12 * Math.cos(x * 5) * c; z = ALTO + 0.02 - c * c * (ALTO + 0.02); } p.push(x * G * (0.96 + v * 0.1), y, z); uv.push(i / nu, v); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); }
    const gc = new BufferGeometry(); gc.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); gc.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); gc.setIndex(ix);
    const cae = new Mesh(gc, new ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: u, vertexShader: PLANO, fragmentShader: `precision highp float; uniform float t,G,luz; varying vec2 vUv; ${RUIDO} void main(){ float v=vUv.y, x=vUv.x*G*2.; float c=max(0.,(v-.25)/.75); float y=sqrt(c+.02)*3.2; float a=ru(vec2(x*5.,y*1.3-t*3.4)), b=ru(vec2(x*13.+3.,y*2.4-t*5.2)), e=ru(vec2(x*2.1,y*.5-t*1.5)); float d=ru(vec2(x*29.+7.,y*3.6-t*6.6)); float h=a*.36+b*.28+e*.2+d*.16; vec3 col=mix(vec3(.24,.62,.64),vec3(.72,.93,.92),smoothstep(.28,.52,h)); col=mix(col,vec3(1.),smoothstep(.5,.72,h+c*.16)); col+=vec3(1.,.75,.3)*luz*.25; float bo=min(vUv.x,1.-vUv.x); float al=smoothstep(0.,.06,bo+(a-.5)*.09)*smoothstep(0.,.2,v)*mix(.72,.97,smoothstep(.35,.6,h)); al*=1.-smoothstep(.9,1.,v)*.55; gl_FragColor=vec4(col,al); }` })); cae.renderOrder = 1; this.sobre.add(cae);

    // gotas y pétalos: un solo dibujado por grupo
    this.gotas = Array.from({ length: NG }, () => ({ v: 0 })); this.ig = 0; const gg = (this.gg = new BufferGeometry()); gg.setAttribute("position", new BufferAttribute(new Float32Array(NG * 3), 3)); gg.setAttribute("tam", new BufferAttribute(new Float32Array(NG * 2), 2)); this.uPx = { value: 1 };
    const pg = new Points(gg, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: this.uPx }, vertexShader: `attribute vec2 tam; uniform float px; varying float vA; void main(){ vA=tam.y; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=tam.x*px/-m.z; }`, fragmentShader: `varying float vA; void main(){ vec2 c=gl_PointCoord-.5; float d=length(c); if(d>.5) discard; gl_FragColor=vec4(mix(vec3(.72,.94,.96),vec3(1.),smoothstep(.45,.0,length(c+vec2(.12,.14)))),vA*smoothstep(.5,.34,d)); }` })); pg.frustumCulled = false; pg.renderOrder = 30; this.sobre.add(pg);
    const NP = this.quieto ? 16 : 30, gp = (this.gp = new BufferGeometry()); this.petalos = Array.from({ length: NP }, (_, i) => ({ x: (Math.random() * 2 - 1) * 8, y: -7 + Math.random() * 9, z: i % 3 ? 0.02 : 1 + Math.random() * 5, g: Math.random() * 6, v: 0.6 + Math.random() * 0.6 })); gp.setAttribute("position", new BufferAttribute(new Float32Array(NP * 3), 3)); gp.setAttribute("giro", new BufferAttribute(new Float32Array(NP), 1));
    const pp = new Points(gp, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: this.uPx }, vertexShader: `attribute float giro; uniform float px; varying float vG; void main(){ vG=giro; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=.34*px/-m.z; }`, fragmentShader: `varying float vG; void main(){ vec2 c=(gl_PointCoord-.5)*2.; float s=sin(vG),k=cos(vG); c=vec2(c.x*k-c.y*s,c.x*s+c.y*k); c.y*=1.35+.5*sin(vG*1.7); float w=.62*(1.-c.x*c.x*.9)*(1.+c.x*.35); float d=abs(c.y)/max(w,.01); float mu=smoothstep(.72,.95,c.x)*smoothstep(.22,.0,abs(c.y)); float a=smoothstep(1.,.86,d)*step(abs(c.x),.95)*(1.-mu); if(a<.02) discard; gl_FragColor=vec4(mix(vec3(.98,.55,.68),vec3(1.,.9,.93),smoothstep(-.9,.6,c.x)),a); }` })); pp.frustumCulled = false; pp.renderOrder = 6; this.sobre.add(pp);

    const an = (this.gAro = new PlaneGeometry(1, 1)); this.mAro = () => new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { t: u.t, lleno: { value: 0 }, i: { value: 0 } }, vertexShader: PLANO, fragmentShader: `uniform float t,lleno,i; varying vec2 vUv; void main(){ float r=length(vUv-.5)*2.; float l=.5+.5*sin(t*2.2-i*.7); float w=mix(.055,.03,lleno); float a=smoothstep(w,.0,abs(r-.8))*.95+smoothstep(.22,.0,abs(r-.8))*.28*(.5+l*.5); a+=(1.-lleno)*smoothstep(.8,.2,r)*.24; vec3 c=mix(vec3(1.,.86,.46),vec3(1.,.97,.8),l*.4); gl_FragColor=vec4(mix(c,vec3(.0,.13,.16),(1.-lleno)*step(r,.72)*.9),a*(1.-lleno*.35)); }` });
    this.mSombra = new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { f: { value: 0.5 } }, vertexShader: PLANO, fragmentShader: `uniform float f; varying vec2 vUv; void main(){ vec2 c=(vUv-.5)*2.; gl_FragColor=vec4(0.,.07,.09,f*smoothstep(1.,.15,length(c))); }` }); void an;
    this.aros = [];
  }

  /** Coloca la pintura cubriendo la pantalla; `ancla` 0–1: qué altura de la pintura no se recorta */
  medir(w, h, dpr, ancla = 0.5) {
    const V = this.V, s = Math.max(w / V.w, h / V.h), W = V.w * s, H = V.h * s, ox = (w - W) / 2, oy = (h - H) * ancla; this.w = w; this.h = h; this.W = W; this.H = H; this.ox = ox; this.oy = oy;
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.rt.setSize(Math.round(w * dpr), Math.round(h * dpr)); this.cam.setViewOffset(W, H, -ox, -oy, w, h); this.cam.updateMatrixWorld(); this.uPx.value = (H * dpr) / (2 * Math.tan((V.fov * Math.PI) / 360));
    this.marco.set(-ox / W, 1 - (h - oy) / H, w / W, h / H);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y], i) => this.rayos[i].copy(new Vector3(x, y, 0.5).unproject(this.cam)).sub(this.cam.position).multiplyScalar(1));
    // direcciones sin normalizar pero en el mismo plano: así se interpolan bien
    const f = new Vector3(); this.cam.getWorldDirection(f); this.rayos.forEach((r) => r.divideScalar(r.dot(f)));
    this.colocarAros();
  }
  aPantalla(x, y, z = 0) { const v = new Vector3(x, y, z).project(this.cam); return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h }; }
  aMundo(px, py, z = 0) { const v = new Vector3((px / this.w) * 2 - 1, 1 - (py / this.h) * 2, 0.5).unproject(this.cam).sub(this.cam.position); return v.multiplyScalar((z - this.cam.position.z) / v.z).add(this.cam.position); }
  /** Unidades de la escena que mide un píxel en ese punto */
  escala(v) { const f = new Vector3(); this.cam.getWorldDirection(f); return (f.dot(new Vector3().copy(v).sub(this.cam.position)) * 2 * Math.tan((this.V.fov * Math.PI) / 360)) / this.H; }

  textura(letra, tono) { const k = letra + tono; if (!this.texturas.has(k)) this.texturas.set(k, ficha(letra, tono)); return this.texturas.get(k); }
  /** Carpas nuevas para el cardumen `c` */
  poblar(c) {
    this.c = c; this.vaciar();
    c.peces.forEach((p, i) => {
      const g = crearCarpa((p.id * 3 + Math.floor(p.semilla * 7)) % 7, p.semilla); g.u.ojo.value = this.cam.position; g.sombra = new Mesh(this.gAro, this.mSombra); g.sombra.renderOrder = -5; this.bajo.add(g.sombra, g);
      const m = new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { f: { value: this.textura(p.letra, "marfil") }, a: { value: 1 }, b: { value: 0 } }, vertexShader: PLANO, fragmentShader: `uniform sampler2D f; uniform float a,b; varying vec2 vUv; void main(){ vec2 c=(vUv-.5)*1.36+.5; vec4 k=vec4(0.); if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.) k=texture2D(f,c); float r=length(vUv-.5)*2.; vec4 s=vec4(0.,.07,.09,.42*smoothstep(.98,.5,length((vUv-vec2(.53,.44))*2.))); vec4 o=mix(s,vec4(k.rgb,1.),k.a); o.rgb=mix(o.rgb,vec3(1.,.8,.35),b*(1.-k.a)*.9); o.a=max(o.a,b*smoothstep(1.,.6,r)*.85); gl_FragColor=vec4(o.rgb,o.a*a); }` });
      g.ficha = new Mesh(this.gAro, m); g.ficha.quaternion.copy(this.cam.quaternion); g.ficha.renderOrder = 12 + i * 0.01; this.sobre.add(g.ficha); g.p = p; this.peces.push(g);
      const a = new Mesh(this.gAro, this.mAro()); a.material.uniforms.i.value = i; a.renderOrder = 3; this.aros.push(a); this.sobre.add(a);
    });
    this.colocarAros();
  }
  colocarAros() { if (!this.c || !this.w) return; this.aros.forEach((a, i) => { const h = this.c.hueco(i), v = this.aMundo(h.x, h.y), s = this.escala(v) * this.c.rFila * 2.36; a.position.set(v.x, v.y, 0.01); a.scale.set(s, s, 1); a.quaternion.copy(this.cam.quaternion); }); }
  vaciar() { for (const g of this.peces) { g.removeFromParent(); g.sombra.removeFromParent(); g.ficha.removeFromParent(); g.ficha.material.dispose(); g.soltar(); } for (const a of this.aros) { a.removeFromParent(); a.material.dispose(); } this.peces = []; this.aros = []; this.saltos = []; }
  tono(id, tono) { const g = this.peces.find((x) => x.p.id === id); if (g) g.ficha.material.uniforms.f.value = this.textura(g.p.letra, tono); }

  onda(px, py, f = 1) { if (this.quieto || !this.w) return; const v = this.aMundo(px, py); this.ondaEn(v.x, v.y, f); }
  ondaEn(x, y, f) { this.ondas[this.io++ % NO].set(x, y, this.t, f); }
  salpica(x, y, z, n, f = 1) { if (this.quieto) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = (0.4 + Math.random() * 1.3) * f; Object.assign(this.gotas[this.ig++ % NG], { x, y, z, vx: Math.cos(a) * r, vy: Math.sin(a) * r * 0.8, vz: (1.8 + Math.random() * 3.4) * f, v: 1, s: 0.05 + Math.random() * 0.1 }); } }

  /** ¡Palabra bien! La fila salta la cascada y cruza la puerta. Devuelve cuánto tarda (ms) */
  saltar(orden) {
    orden.forEach((id, i) => { this.tono(id, "oro"); const g = this.peces.find((x) => x.p.id === id); if (!this.quieto) this.saltos.push({ g, t: -0.12 - i * 0.075, x: 0, i, n: orden.length }); g.brillo = 1; });
    return this.quieto ? 0 : 1300 + orden.length * 75;
  }
  pasoSalto(s, dt) {
    const antes = s.t; s.t += dt; const g = s.g, D = 1.05, q = s.t / D; if (q < 0) { g.u.brio.value = 2.2; return; }
    if (antes < 0) { const v = this.aMundo(g.p.x, g.p.y); s.o = v; s.e = g.scale.x; this.bajo.remove(g); this.sobre.add(g); g.renderOrder = 20; g.sombra.visible = false; g.u.aire.value = 1; this.ondaEn(v.x, v.y, 1.5); this.salpica(v.x, v.y, 0.1, 13, 0.95); }
    if (q >= 1.02) { if (g.visible) { g.visible = false; this.salpica(g.position.x, g.position.y, ALTO, 9, 0.8); } return; }
    const d = { x: (((s.i + 0.5) / s.n) * 2 - 1) * this.V.G * 0.72, y: PIE + 2.2, z: ALTO - 0.1 }, f = (k) => { const c = Math.max(0, k); return [s.o.x + (d.x - s.o.x) * c, s.o.y + (d.y - s.o.y) * c, d.z * c + 4 * 2.05 * c * (1 - c)]; }, [x, y, z] = f(q), [x2, y2, z2] = f(q + 0.02);
    g.position.set(x, y, z); g.up.set(0, 0, 1); const dir = new Vector3(x2 - x, y2 - y, z2 - z).normalize(), lado = new Vector3().crossVectors(dir, new Vector3(0, 0, 1)).normalize(), arr = new Vector3().crossVectors(lado, dir); g.matrix.makeBasis(lado, dir, arr); g.quaternion.setFromRotationMatrix(g.matrix); g.scale.setScalar(s.e * (1 + 0.25 * Math.sin(Math.PI * q)));
    g.u.fase.value += dt * 26; g.u.brio.value = 1.7; g.u.giro.value = 0; g.u.oro.value = Math.min(1, Math.max(0, (q - 0.25) * 2.2)); if (Math.random() < 0.5) this.salpica(x, y, z - 0.1, 1, 0.25);
  }

  paso(dt) {
    if (!this.lista || !this.w) return; dt = Math.min(dt, 0.05); if (!this.quieto) this.t += dt; this.u.t.value = this.t + (this.quieto ? 7.3 : 0);
    const enSalto = new Set(this.saltos.map((s) => s.g)); this.u.luz.value *= Math.exp(-dt * 1.4);
    for (const g of this.peces) {
      const p = g.p, v = this.aMundo(p.x, p.y), e = this.escala(v); const f = g.ficha; f.position.set(v.x, v.y, 0.12); const br = (g.brillo = (g.brillo || 0) * Math.exp(-dt * 0.9)); f.scale.setScalar(e * p.r * 2 * 1.36 * 1.064 * (p.estado === "mano" ? 1.1 : 1) * (1 + 0.12 * br * (enSalto.has(g) ? 1 : 0))); f.material.uniforms.b.value = br; f.renderOrder = p.estado === "mano" ? 14 : 12 + p.id * 0.01;
      if (enSalto.has(g)) { const s = this.saltos.find((k) => k.g === g); this.pasoSalto(s, dt); if (s.t >= 0) continue; }
      const L = e * p.r * 6.3, h = { x: Math.cos(p.ang), y: -Math.sin(p.ang) }, ang = Math.atan2(h.y, h.x) - Math.PI / 2, a = L * 0.07;
      g.position.set(v.x - h.x * a, v.y - h.y * a, -0.18); g.rotation.set(0, 0, ang); g.scale.setScalar(L); g.u.fase.value = p.fase; g.u.giro.value = -p.giro; g.u.brio.value = 0.25 + Math.min(1.8, p.vel / 170);
      g.sombra.position.set(g.position.x + L * 0.1, g.position.y - L * 0.13, -0.9); g.sombra.rotation.z = ang; g.sombra.scale.set(L * 0.36, L * 1.02, 1);
    }
    this.aros.forEach((a, i) => { const q = this.c.peces.some((p) => p.hueco === i && p.estado === "fila"); const u = a.material.uniforms.lleno; u.value += ((q ? 1 : 0) - u.value) * Math.min(1, dt * 9); });
    // salpicaduras de la cascada
    if (!this.quieto && Math.random() < dt * 40) this.salpica((Math.random() * 2 - 1) * this.V.G, PIE - 0.35, 0.05, 1, 0.42);
    const P = this.gg.attributes.position, T = this.gg.attributes.tam; this.gotas.forEach((g, i) => { if (g.v > 0) { g.vz -= 9.5 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; g.v -= dt * 1.1; if (g.z < 0 && g.vz < 0) { g.v = 0; if (i % 5 === 0) this.ondaEn(g.x, g.y, 0.22); } } P.setXYZ(i, g.x || 0, g.y || 0, g.z || 0); T.setXY(i, g.v > 0 ? g.s : 0, Math.max(0, Math.min(1, g.v * 1.6))); }); P.needsUpdate = T.needsUpdate = true;
    const Q = this.gp.attributes.position, R = this.gp.attributes.giro, k = this.quieto ? 0 : dt; this.petalos.forEach((g, i) => { if (g.z > 0.03) { g.z -= k * 0.55 * g.v; g.x += k * (0.35 + 0.5 * Math.sin(this.t * 1.3 + g.g)); g.y -= k * 0.12; g.g += k * 1.6 * g.v; if (g.z <= 0.03) this.ondaEn(g.x, g.y, 0.2); } else { g.z = 0.02; g.y -= k * 0.26 * g.v; g.x += k * 0.12 * Math.sin(this.t * 0.4 + i); g.g += k * 0.15; if (g.y < -8) Object.assign(g, { x: (Math.random() * 2 - 1) * 7, y: -5 + Math.random() * 8, z: 5 + Math.random() * 2 }); } Q.setXYZ(i, g.x, g.y, g.z); R.setX(i, g.g); }); Q.needsUpdate = R.needsUpdate = true;
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(this.bajo, this.cam); r.setRenderTarget(null); r.clear(); r.render(this.agua, this.orto); r.render(this.sobre, this.cam);
  }
  soltar() { this.muerta = true; this.canvas.removeEventListener("webglcontextlost", this.perdido); this.vaciar(); this.texturas.forEach((t) => t.dispose()); for (const k of ["fondo", "masc", "cau"]) this.u[k].value?.dispose?.(); this.rt.dispose(); [this.bajo, this.agua, this.sobre].forEach((s) => s.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); })); this.r.dispose(); this.r.forceContextLoss?.(); }
}
export { VISTAS, PIE, ALTO }; void Group; void Vector2;
