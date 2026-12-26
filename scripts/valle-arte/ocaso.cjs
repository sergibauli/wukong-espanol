// Hornea el arte del mapa de los sonidos en public/theme/valle/: texturas (tex-roca, tex-nube, tex-vetas),
// cielo del atardecer (ocaso, ocaso-movil) y las cuatro montañas de reserva para equipos sin WebGL (cima-0..3).
// Uso: con el servidor de Vite abierto → URL=http://127.0.0.1:5190 node scripts/valle-arte/ocaso.cjs [texturas|cielo|cimas]
const { chromium } = require("playwright"), { writeFileSync, mkdtempSync } = require("fs"), { execFileSync } = require("child_process"), { join } = require("path"), { tmpdir } = require("os");
const URL_ = process.env.URL || "http://127.0.0.1:5190", FUERA = join(__dirname, "../../public/theme/valle"), solo = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage(), dir = mkdtempSync(join(tmpdir(), "ocaso-"));
  await p.goto(`${URL_}/theme/valle/roca.webp`); p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600)));
  const guarda = (n, url, q) => { const f = join(dir, `${n}.png`); writeFileSync(f, Buffer.from(url.split(",")[1], "base64")); execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", f, "-c:v", "libwebp", "-quality", String(q), "-compression_level", "6", join(FUERA, `${n}.webp`)]); };
  if (!solo || solo === "texturas") {
    const t = await p.evaluate(() => {
      const lim = (x) => Math.min(1, Math.max(0, x)), mez = (a, b, k) => a + (b - a) * k, suave = (x) => x * x * (3 - 2 * x), azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
      const r2 = (x, y, n, s) => { const X = Math.floor(x), Y = Math.floor(y), f = suave(x - X), g = suave(y - Y), h = (i, j) => azar((((X + i) % n) + n) % n + ((((Y + j) % n) + n) % n) * 57 + s * 131); return mez(mez(h(0, 0), h(1, 0), f), mez(h(0, 1), h(1, 1), f), g); };
      const fbm = (x, y, n, s, o = 4) => { let a = 0, k = 0.5, w = 0; for (let i = 0; i < o; i++) { a += k * r2(x, y, n, s + i); w += k; x *= 2; y *= 2; n *= 2; k *= 0.5; } return a / w; };
      const N = 256, hoja = (fn) => { const c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), d = x.createImageData(N, N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = fn(i / N, j / N); for (let k = 0; k < 3; k++) d.data[(j * N + i) * 4 + k] = lim(q[k]) * 255; d.data[(j * N + i) * 4 + 3] = 255; } x.putImageData(d, 0, 0); return c.toDataURL(); };
      const H = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, a = fbm(u * 8, v * 4, 8, 3, 5), g = 1 - Math.abs(fbm(u * 8, v * 4, 8, 9, 4) * 2 - 1); H[y * N + x] = a * 0.5 + g * g * 0.5; } const h = (x, y) => H[((y + N) % N) * N + ((x + N) % N)];
      return {
        "tex-roca": hoja((u, v) => { const x = Math.round(u * N), y = Math.round(v * N); return [0.5 + (h(x + 1, y) - h(x - 1, y)) * 3, 0.5 + (h(x, y + 1) - h(x, y - 1)) * 3, h(x, y)]; }),
        "tex-nube": hoja((u, v) => { const w = fbm(u * 4, v * 4, 4, 41, 3); return [fbm(u * 4 + w * 0.7, v * 4 + w * 0.5, 4, 51, 6), fbm(u * 8, v * 8, 8, 61, 5), fbm(u * 32, v * 3, 96, 71, 2)]; }),
        "tex-vetas": hoja((u, v) => { const w = fbm(u * 4, v * 4, 4, 21, 3), q = Math.abs(fbm(u * 4 + w * 1.2, v * 4 + w * 0.8, 4, 33, 4) - 0.5), z = fbm(u * 4, v * 4, 4, 41, 3); let a = 0, k = 0.56; for (let i = 0; i < 4; i++) { const f = 6 << i; a += k * Math.abs(r2(u * f + z * 0.6, v * f, f, 81 + i) * 2 - 1); k *= 0.5; } return [Math.pow(lim(1 - q * 26), 1.6) * (0.35 + 0.65 * lim(w * 3 - 0.9)), a, 0]; }),
      };
    });
    for (const [n, u] of Object.entries(t)) guarda(n, u, 88);
  }
  if (!solo || solo === "cielo") for (const [n, W, H, hz] of [["ocaso", 1600, 1000, 0.6], ["ocaso-movil", 720, 1360, 0.66]]) {
    const u = await p.evaluate(async ([W, H, hz]) => {
      const THREE = await import("/node_modules/three/build/three.module.js"), carga = (n) => new THREE.TextureLoader().loadAsync(`/theme/valle/${n}.webp?${Date.now()}`), [tN, tV] = await Promise.all([carga("tex-nube"), carga("tex-vetas")]); for (const t of [tN, tV]) (t.wrapS = t.wrapT = THREE.RepeatWrapping), (t.flipY = false);
      const r = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, antialias: false }); r.setSize(W, H); r.outputColorSpace = THREE.LinearSRGBColorSpace; const e = new THREE.Scene();
      e.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { tN: { value: tN }, tV: { value: tV }, hz: { value: hz }, as: { value: W / H } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `uniform sampler2D tN,tV;uniform float hz,as;varying vec2 v;
void main(){vec2 p=vec2((v.x-.5)*as,(v.y-hz)/(1.-hz));float x=p.x;vec2 so=vec2(.29*as,.36);
vec3 c=mix(vec3(1.,.64,.34),vec3(.93,.30,.44),smoothstep(.02,.50,p.y));c=mix(c,vec3(.34,.12,.50),smoothstep(.38,.86,p.y));c=mix(c,vec3(.10,.05,.28),smoothstep(.78,1.25,p.y));
vec2 q=vec2(x*.30+.12,p.y*.42+x*.14);vec4 n=texture2D(tN,q),n2=texture2D(tN,q*2.7+.2);float m=n.r*.75+n2.g*.3,u=texture2D(tN,q+vec2(.012,-.030)).r*.75+n2.g*.3;float al=smoothstep(.44,.62,m)*smoothstep(.30,.55,p.y);float l=clamp((m-u)*7.+.40,0.,1.);float D=length((vec2(x,p.y)-so)*vec2(1.6,.9));vec3 k=mix(vec3(.38,.12,.46),vec3(1.,.42,.38),l);k=mix(k,vec3(1.,.84,.56),smoothstep(.62,1.,l)*exp(-D*2.)*1.4);c=mix(c,k,al*.85);
float s=length((v-vec2(.5+so.x/as,hz+so.y*(1.-hz)))*vec2(as,1.));c+=vec3(1.,.62,.30)*.5*exp(-s*5.)+vec3(1.,.93,.76)*smoothstep(.062,.055,s)*.75;
for(int i=0;i<4;i++){float g=float(i);vec2 r=vec2(x*(.24+g*.08)+g*.37,.13+g*.21);float a=texture2D(tN,r).r,b=texture2D(tN,vec2(r.x*3.1,r.y+.4)).r;float t=smoothstep(.34,.64,a)*.55+smoothstep(.40,.60,b)*.45*smoothstep(.3,.55,a)+texture2D(tN,vec2(r.x*9.,.77)).g*.10;float y=.10-g*.08+(.26-g*.02)*t;float b2=texture2D(tN,r+vec2(.006,0.)).r;vec3 kk=mix(vec3(.88,.40,.52),vec3(.34,.16,.44),g/3.);kk+=vec3(1.,.55,.28)*clamp((a-b2)*7.,0.,.5)*(1.-g*.15)*smoothstep(y-.14,y,p.y);kk=mix(kk,vec3(1.,.62,.50),smoothstep(.26,-.16,p.y-(-.02-g*.08))*.85);c=mix(c,kk,smoothstep(y+.004,y-.004,p.y));}
for(int i=0;i<6;i++){float g=float(i),y0=hz-.02-g*g*.012-g*.055,es=1.05-g*.12;vec2 w=vec2(x*es+g*.37,(v.y-y0)*es*1.9);float mm=texture2D(tN,w).r,bb=texture2D(tV,w*.95+g*.2).g,b2=texture2D(tV,w*.95+g*.2+vec2(.014,.034)).g,h=texture2D(tV,w*2.3+.3).g;float f=y0+((mm-.5)*.9+bb*.35+h*.15)*.13,a=smoothstep(.0,.045,f-v.y);float L=clamp(.44+(bb-b2)*.9+(h-.36)*.45+(mm-.5)*.8+smoothstep(.0,.10,v.y-f+.10)*.22-g*.045,0.,1.);vec3 kk=mix(vec3(.44,.20,.50),vec3(.93,.47,.60),smoothstep(0.,.60,L));kk=mix(kk,mix(vec3(1.,.74,.74),vec3(1.,.86,.62),smoothstep(-.4*as,.5*as,x)),smoothstep(.50,1.,L));c=mix(c,kk,a*.92);}
gl_FragColor=vec4(c,1.);}` })));
      r.render(e, new THREE.Camera()); return r.domElement.toDataURL();
    }, [W, H, hz]);
    guarda(n, u, 82);
  }
  if (!solo || solo === "cimas") {
    const t = await p.evaluate(async () => {
      const { Cumbres } = await import("/src/components/pron/valle/cumbres.js"); const c = document.createElement("canvas"); document.body.append(c); const u = 44, W = 9 * u * 4, H = 13 * u; window.__cumbresSinTope = true;
      const m = new Cumbres(c, { cimas: [0, 1, 2, 3].map((i) => ({ id: String(i), letra: "L", color: ["#f00", "#800"] })), quieto: true, base: "/theme/valle/" }); m.r.setPixelRatio = () => {}; m.colocar({ W, H, alto: H, u, filas: 1, cimas: [0, 1, 2, 3].map((i) => ({ x: (i + 0.5) * 9 * u, y: 4.4 * u, pie: H, fila: 0 })) });
      for (let i = 0; i < 80 && !m.pintados; i++) { m.cuadro(0.05, 0); await new Promise((r) => setTimeout(r, 60)); }
      m.cimas.forEach((x) => x.g.remove(x.ml)); m.mantos.forEach((x) => m.escena.remove(x)); m.sucio = 2; m.cuadro(0.05, 0);
      const f = document.createElement("canvas"); return [0, 1, 2, 3].map((i) => { f.width = 9 * u; f.height = H; m.sucio = 2; m.cuadro(0.05, 0); f.getContext("2d").drawImage(c, i * 9 * u, 0, 9 * u, H, 0, 0, 9 * u, H); return f.toDataURL(); });
    });
    t.forEach((u, i) => guarda(`cima-${i}`, u, 82));
  }
  await b.close();
})();
