// v40 · El Rey Mono que toca el gong: lámina de 39 poses (theme/hondo/mono-pose.webp, 8×5; 0–26 gira el bastón, 27–38 respira) en un
// plano que mira a cámara. Salta hasta el gong, lo golpea, vuelve con una voltereta, carga el bastón, se marea al fallar y baila al final.
// Tiempos: el gong del modelo suena 0,42 s después de la orden; el salto llega justo ahí.
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector3, Color } from "three";

const TAU = Math.PI * 2, tope = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sua = (t) => { t = tope(t); return t * t * (3 - 2 * t); }, tr = (t, a, b) => tope((t - a) / (b - a));
const ALTO = 1.62, CASA = new Vector3(1.88, 0.32, 1), GOLPE = new Vector3(0.98, 0.95, 0.8), TOCA = 0.42, VUELVE = 1.12;
const textura = (url) => new Promise((ok, mal) => new TextureLoader().load(url, (t) => { t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.anisotropy = 4; ok(t); }, undefined, mal));

export async function crearGongista(escena, { ligero, halo, pequeno }) {
  const t = await textura(`./${pequeno ? "juegos/kahoot/mono-s" : "theme/hondo/mono-pose"}.webp`);
  const u = { t: { value: t }, a: { value: 31 }, b: { value: 31 }, k: { value: 0 }, tinte: { value: new Color(1, 1, 1) }, luz: { value: 0 } };
  const mat = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 v; uniform sampler2D t; uniform float a, b, k, luz; uniform vec3 tinte;
      vec4 f(float n){ vec2 c = vec2(mod(n, 8.), floor(n / 8.)); vec2 p = clamp(vec2(v.x, 1. - v.y), .004, .996); vec4 q = texture2D(t, vec2((c.x + p.x) / 8., 1. - (c.y + p.y) / 5.)); q.rgb *= q.a; return q; }
      void main(){ vec4 q = f(a); if (k > .01) q = mix(q, f(b), k); if (q.a < .012) discard; q.rgb /= q.a; q.rgb = q.rgb * tinte + vec3(1., .72, .3) * luz * (.35 + q.rgb); gl_FragColor = vec4(q.rgb, q.a);
      #include <colorspace_fragment>
      }`,
  });
  const G = new Group(), cuerpo = new Group(), dibujo = new Mesh(new PlaneGeometry(ALTO * 1.4, ALTO * 1.65), mat);
  // `cuerpo` gira y se aplasta desde los pies; la voltereta gira por la cintura
  const cintura = new Group(); cintura.position.y = ALTO * 0.45; dibujo.position.y = ALTO * (0.36 * 1.65 - 0.45); cintura.add(dibujo); cuerpo.add(cintura); G.add(cuerpo); dibujo.renderOrder = 14; escena.add(G);
  const sombra = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: halo, color: "#05010c", transparent: true, depthWrite: false, toneMapped: false })); sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = 3; escena.add(sombra);
  // Estrellas de mareo
  const f = new Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.032 : 0.075, a = (i / 10) * TAU + Math.PI / 2; f[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } f.closePath();
  const geoE = new ShapeGeometry(f), matE = new MeshBasicMaterial({ color: "#ffd24a", toneMapped: false, transparent: true }), estrellas = [0, 1, 2, 3, 4].map(() => { const m = new Mesh(geoE, matE); m.renderOrder = 16; G.add(m); return m; });
  const P = CASA.clone(), desde = new Vector3(), punta = new Vector3();
  let modo = "reposo", T = 0, reloj = 0, racha = 0, aplasta = 0, va = 0, tension = 0, mareo = 0, salto = 0, dado = false, prox = 5, aire = 0;
  const cambia = (m) => { modo = m; T = 0; desde.copy(P); dado = false; };
  const lam = (a, b = a, k = 0) => { u.a.value = Math.round(a); u.b.value = Math.round(b); u.k.value = k; };
  const respira = () => { const v = (reloj * 6.2) % 14, q = v < 7 ? v : 14 - v, i = Math.floor(q); lam(31 + i, Math.min(38, 32 + i), q - i); };
  return {
    G,
    /** Extremo del bastón en alto (de ahí sale la luz mientras se decide) */
    punta() { return punta.set(P.x - 0.4, P.y + ALTO * 0.92, P.z + 0.06); },
    entrar() { P.set(3.4, 5.4, 1.2); }, // el siguiente golpe lo da cayendo del cielo
    golpear(r = 0) { racha = r; cambia("golpe"); },
    cargar() { cambia("carga"); },
    caer() { cambia("mareo"); mareo = 1; },
    calma() { if (modo !== "golpe") cambia(mareo > 0.3 ? "sacude" : "reposo"); },
    bailar() { cambia("baile"); },
    tension(q) { tension = q; },
    latir() { if (modo === "reposo") va -= 3.4; },
    /** oscuro 0–1, rojo 0–1, fiesta 0/1 · azi: giro de la cámara · alSuelo(pos): al caer */
    paso(dt, { oscuro = 0, rojo = 0, azi = 0, alSuelo }) {
      T += dt; reloj += dt; let giro = 0, y = 0, inclina = 0, luz = 0; mareo += ((modo === "mareo" ? 1 : 0) - mareo) * Math.min(1, dt * 5);
      if (modo === "golpe") {
        if (T < TOCA) { // salta girando el bastón hacia el gong
          const k = T / TOCA, e = k * k * (3 - 2 * k); P.lerpVectors(desde, GOLPE, e); y = Math.sin(k * Math.PI) * 0.42; lam(k < 0.75 ? 7 : 8 + tr(k, 0.75, 1) * 1.4); inclina = -0.34 * Math.sin(tr(k, 0, 0.8) * Math.PI) + 0.34 * sua(tr(k, 0.7, 1)); if (desde.y > 3) giro = -TAU * (1 - e); luz = 0.2 * k;
        } else if (T < TOCA + 0.13) { if (!dado) { dado = true; va += 2.2; } P.copy(GOLPE); lam(10 + (T - TOCA) * 14); inclina = 0.4; luz = 0.9 * (1 - (T - TOCA) / 0.13); }
        else if (T < VUELVE) { const k = (T - TOCA - 0.13) / (VUELVE - TOCA - 0.13); P.lerpVectors(GOLPE, CASA, sua(k)); y = Math.sin(k * Math.PI) * (racha >= 3 ? 1.5 : 0.95); giro = -TAU * (racha >= 3 ? 2 : 1) * sua(tr(k, 0.04, 0.94)); lam(14 + k * 8); inclina = 0.4 * (1 - sua(k * 2.5)); }
        else { if (aire > 0.02) { va -= 7; alSuelo?.(CASA); } P.copy(CASA); lam(Math.min(30, 23 + (T - VUELVE) * 11)); if (T > VUELVE + 1.5) cambia("reposo"); }
      } else if (modo === "carga") { P.lerp(CASA, Math.min(1, dt * 12)); const k = sua(T / 0.2); lam(6 + 2 * k); y = Math.abs(Math.sin(T * 34)) * 0.018 * k; inclina = -0.1 * k; luz = 0.12 + 0.1 * Math.sin(T * 30); }
      else if (modo === "mareo") { // un respingo, cae de culo y se queda viendo estrellas
        P.lerp(CASA, Math.min(1, dt * 9)); lam(T < 0.3 ? 14 : 24); y = T < 0.36 ? Math.sin((T / 0.36) * Math.PI) * 0.34 : 0; if (T >= 0.36 && !dado) { dado = true; va -= 9.5; alSuelo?.(CASA); } inclina = T > 0.36 ? Math.sin(T * 4.2) * 0.13 : -0.16;
      } else if (modo === "sacude") { P.lerp(CASA, Math.min(1, dt * 9)); lam(23 + Math.min(5, T * 9)); inclina = Math.sin(T * 38) * 0.06 * (1 - tope(T / 0.45)); if (T > 0.6) cambia("reposo"); }
      else if (modo === "baile") { P.lerp(CASA, Math.min(1, dt * 6)); lam(Math.floor((reloj * 13) % 27)); const c = (T % 1.7) / 1.7; if (c > 0.55) { const k = (c - 0.55) / 0.45; y = Math.sin(k * Math.PI) * 0.8; giro = -TAU * sua(tr(k, 0.08, 0.92)); } }
      else { P.lerp(CASA, Math.min(1, dt * 8)); respira(); inclina = Math.sin(reloj * 1.1) * 0.014; // de vez en cuando, y cuando queda poco tiempo, se impacienta
        const n = tr(tension, 0.55, 1); y = Math.abs(Math.sin(reloj * 9)) * 0.055 * n; if ((prox -= dt) < 0) { if (salto <= 0) salto = 1; } if (salto > 0) { salto -= dt / 1.9; lam(Math.min(26, (1 - salto) * 27)); if (salto <= 0) prox = 6 + Math.random() * 5; } }
      aire = y + Math.max(0, P.y - CASA.y); const reposo = modo === "mareo" && T > 0.36 ? -0.2 : modo === "carga" ? -0.1 : 0;
      for (let i = 0, h = Math.min(dt, 0.05) / 3; i < 3; i++) { va += (-260 * (aplasta - reposo) - 15 * va) * h; aplasta = tope(aplasta + va * h, -0.5, 0.35); }
      G.position.set(P.x, P.y + y, P.z); G.rotation.y = azi; cuerpo.rotation.z = inclina; cuerpo.scale.set(1 - aplasta * 0.55, 1 + aplasta, 1); cintura.rotation.z = giro;
      const o = 1 - oscuro * 0.42; u.tinte.value.setRGB(o, o * (1 - rojo * 0.25), o * (1 - rojo * 0.2)); u.luz.value = Math.max(0, luz);
      const s = 1 / (1 + aire * 0.9); sombra.position.set(P.x, 0.327, P.z - 0.02); sombra.scale.set(1.5 * s, 0.8 * s, 1); sombra.material.opacity = 0.75 * s;
      estrellas.forEach((e, i) => { const a = reloj * 3.4 + (i / 5) * TAU; e.visible = mareo > 0.15 && T > 0.3; e.position.set(Math.cos(a) * 0.52, ALTO * 0.98 + Math.sin(a * 2) * 0.03, Math.sin(a) * 0.34); e.scale.setScalar(mareo * (0.85 + 0.35 * Math.sin(a))); e.rotation.z = reloj * 2 + i; });
    },
    fuera() { t.dispose(); },
  };
}
