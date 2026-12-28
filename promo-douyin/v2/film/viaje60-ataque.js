// Prueba del duelo hecho con el propio juego: tirada, energía, lanzamiento, 金箍棒 del cielo, impacto y vida que baja.
import * as M from "./motor.js"; import * as C from "./duelo-capas.js"; import { luces, prisa, B } from "./viaje60.js"; import BOLA from "./duelo-bola.js";
const { THREE, tr, lim, mez, azar, sal, ent } = M, { sitio, V3, s2 } = C;
// fotogramas de la grabación en que empieza cada fase
export const G = { rueda: 1280, sale: 1378, choque: 1395, golpe: 1533, fin: 1700 };
// segundos de la escena
export const A = { cae: 0.55, carga: 1.3, lanza: 2.62, cielo: 3.05, baja: 3.33, da: 3.75, sigue: 3.86, lento: 4.75, fin: 6.09375 };
const L = [[0, G.sale - 26], [A.cae, G.sale - 8], [A.carga - 0.12, G.choque - 1], [A.carga, G.choque], [A.lanza, G.choque + 87], [A.baja, G.choque + 124], [A.da, G.golpe - 1], [A.da + 0.001, G.golpe], [A.da + 0.034, G.golpe + 3], [A.sigue, G.golpe + 6], [A.lento, G.golpe + 46], [A.fin, G.golpe + 168]];
const cuadro = (t) => { let i = 1; while (i < L.length - 1 && t > L[i][0]) i++; const [a, x] = L[i - 1], [b, y] = L[i]; return mez(x, y, lim((t - a) / (b - a))); };
const curva = (t, l) => { let i = 1; while (i < l.length - 1 && t > l[i][0]) i++; const p = l[i - 1], q = l[i], k = lim((t - p[0]) / (q[0] - p[0])), e = (q[2] || s2)(k); return p[1].map((x, j) => mez(x, q[1][j], e)); };
const ZR = -4, ZM = 3, CAPAS = ["fondo", "rival", "mono", "poder", "bola", "marca"], RIFT = [[0, 365], [90, 372], [180, 415], [290, 480], [380, 510], [470, 545], [540, 600]];
const lerpR = (x) => { let i = 1; while (i < RIFT.length - 1 && x > RIFT[i][0]) i++; const [a, b] = RIFT[i - 1], [c, d] = RIFT[i]; return mez(b, d, lim((x - a) / (c - a))); };
const puls = (t, a, k = 6) => (t < a ? 0 : Math.exp(-(t - a) * k));
export const ataque = { id: "vj-ataque", ini: 0, fin: A.fin, mundo: "nubes", clips: [],
  async monta(E) {
    luces(E); E.g.environment = M.entorno("#fff0c8", "#c9842c", "#20103a"); E.c = CAPAS.map((n) => C.tomaCapa("vj-duelo-capas", n)); const K = Object.fromEntries(E.c.map((c) => [c.n, c]));
    E.fo = C.campo(E, K.fondo); E.ri = C.hojaCapa(E, K.rival, ZR, 20); E.po = C.hojaCapa(E, K.poder, ZR + 0.1, 24); E.mo = C.hojaCapa(E, K.mono, ZM, 50); E.bo = C.hojaCapa(E, K.bola, 1, 60);
    E.acu = C.acude(E, "#ffb63e", 210, 58); E.acu2 = C.acude(E, "#69c8ff", 90, 57); E.fu = C.fuego(E, { orden: 59 }); E.fu2 = C.fuego(E, { orden: 61 }); E.h1 = C.halo(E, "#ffb040", 56); E.h2 = C.halo(E, "#ffd98a", 26); E.hc = C.halo(E, "#ffcf70", 10); E.ho = C.halo(E, "#8fe8ff", 6);
    E.ba = C.rey(E, 23); E.ba.traverse((o) => { if (o.material?.map) { o.material.map = null; o.material.color.set("#ffb531"); o.material.metalnessMap = null; o.material.emissive.set("#ff9420"); o.material.emissiveIntensity = 0.35; o.material.roughness = 0.24; o.material.bumpScale = 7; } if (o.material) o.material.transparent = true; });
    E.lu = new THREE.PointLight("#ffdf9a", 0, 60, 1.2); E.g.add(E.lu);
    const cu = (E.cu = C.vaho(THREE, M.R)); E.hu1 = C.humo(E, cu, "#d8a878", 22, 40); E.hu2 = C.humo(E, cu, "#e2b487", 52, 46); E.hn = C.humo(E, cu, "#a9cdf5", 8, 30);
    E.ro = C.trozos(E, "roca", 70, 2, 27); E.hi = C.trozos(E, "hielo", 90, 5, 28); E.ce = C.trozosCerca(E, "hielo", 16, 31, 96); E.ce2 = C.trozosCerca(E, "roca", 12, 47, 97);
    E.c1 = C.chispas(E, "#ffb040", 220, 3, 66); E.c2 = C.chispas(E, "#6fc4ff", 170, 5, 65); E.c3 = C.chispas(E, "#ffd880", 260, 7, 67); E.c4 = C.chispas(E, "#ff7a20", 180, 9, 48); E.ar = [C.aro(E, "#ffd27a", 25), C.aro(E, "#8fd0ff", 25), C.aro(E, "#ffe9b8", 68)];
    E.ry = [0, 1, 2, 3, 4].map((i) => C.rayo3d(E, i % 2 ? "#ffa94a" : "#5aa8ff", 12)); E.pr = prisa(E); E.br = M.particulas("brasa", 150, { color: "#ff9a4a", vel: 3.4 }); E.br.renderOrder = 92; E.ni = M.particulas("nieve", 120, { color: "#dcefff", vel: 2.6 }); E.ni.renderOrder = 91; E.g.add(E.br, E.ni);
    E.pv = C.placa(E, K.marca, [252, 6, 288, 118]); E.py = C.placa(E, K.marca, [252, 716, 288, 118]); E.ca = C.placa(E, K.marca, [10, 826, 520, 134], 596); },
  marcos: (t) => { const f = Math.round(cuadro(t)), hay = f >= G.choque; return CAPAS.map((n) => (!hay && (n === "poder" || n === "bola") ? -1 : f)); },
  pinta(E, t) {
    const v = E.v, T = t, da = t - A.da, f = Math.round(cuadro(t)), bo = BOLA[f], q0 = V3();
    const carga = s2(tr(t, A.carga, A.lanza - 0.1)) * (1 - tr(t, A.lanza, A.lanza + 0.35)), cielo = s2(tr(t, A.lanza + 0.1, A.baja)) * (da < 0 ? 1 : Math.exp(-da * 3)), imp = da < 0 ? 0 : Math.exp(-da * 3.2), osc = mez(1, 0.42, Math.max(carga, cielo * 0.75)) * (da < 0 ? 1 : 1);
    // cámara: del dado al mono, sigue la bola al cielo, baja con el bastón y se abre
    const c = curva(t, [[0, [-0.6, -4.2, 21, 1.2, -4.6, 0, 0.05]], [A.cae, [0.9, -4.4, 17.5, 1.7, -4.4, 0, 0.0], sal], [A.carga - 0.05, [0.2, -4.0, 18.5, -0.3, -4.0, 0, -0.01]], [A.carga + 0.35, [-2.4, -3.9, 16.6, -3.0, -3.5, 0, -0.045]], [A.lanza - 0.05, [-4.3, -4.5, 12.6, -2.9, -3.1, 0, -0.075]], [A.cielo, [-1.4, -1.6, 20, 0.6, 3.4, -6, 0.05]], [A.baja, [0.8, 0.4, 24, 1.4, 5.0, -8, 0.03]], [A.da, [2.2, 0.7, 19.5, 2.0, 2.4, -6, -0.035], ent], [A.da + 0.12, [2.3, 0.8, 18.6, 2.0, 2.2, -6, -0.045]], [A.lento, [3.7, 2.9, 16.4, 2.2, 2.7, -6, -0.02]], [A.fin, [0.5, 0.6, 29.5, 0.2, 0.7, -6, 0.0]]]);
    const sac = da < 0 ? 0 : Math.exp(-da * 5.5) * 0.62, re = 0.05 * carga + 0.10 * tr(t, A.baja, A.da) * (da < 0 ? 1 : 0), sx = Math.sin(t * 91) * sac + Math.sin(t * 73) * re, sy = Math.cos(t * 107) * sac + Math.cos(t * 67) * re;
    C.mira(E, V3(c[0] + sx, c[1] + sy, c[2]), V3(c[3] + sx * 0.7, c[4] + sy * 0.7, c[5]), c[6] + sac * 0.03 * Math.sin(t * 60), 34);
    v.luz = 0; v.foco = 0; v.glow = 0.5 + 0.25 * carga + 0.5 * imp; v.rayos = 0.1; v.vin = 0.5; v.umbral = 0.9;
    // la bola: la del juego, envuelta en fuego de oro que crece mientras se carga y deja cola al salir
    const bp = bo ? sitio(bo[0], bo[1], 1) : sitio(165, 610, 1), ba = K_(f - 3), dir = ba && bo ? bp.clone().sub(sitio(ba[0], ba[1], 1)) : V3(0, 1, 0), vuela = t > A.lanza - 0.05, r = bo ? mez(0.55, 1.5, s2(tr(t, A.carga + 0.3, A.lanza))) * (bp.y > 13 ? 0 : 1) : 0;
    E.fu.pon(bp, r, T, 0, vuela && dir.length() > 0.05 ? dir : null); E.fu2.visible = false; E.h1.pon(bp, r * 11, 0.5 * Math.min(1, r)); E.acu.pon(bp, 6.2, T * 1.15, carga); E.acu2.pon(bp, 7.5, T * 0.9 + 3, carga * 0.8);
    E.c4.pon(t - A.lanza, sitio(150, 620, 2), 9, 7, 0.9); if (E.c4.visible && t > A.lanza + 1.3) E.c4.visible = false;
    // el cielo se abre donde va a caer el bastón
    const pie = sitio(408, 392, ZR); E.hc.pon(sitio(408, 40, -9), 26, cielo * 0.75 + imp * 0.4);
    // el bastón de oro
    const cae = tr(t, A.baja, A.da), y = da < 0 ? mez(34, 0, cae * cae * (0.55 + 0.45 * cae)) : -0.5, sale = tr(da, 0.42, 0.95); E.ba.visible = t > A.baja - 0.02 && sale < 1; E.ba.position.set(pie.x + 0.15, pie.y - 0.4 + y + sale * sale * 40, da < 0 ? ZR + 0.7 : ZR - 0.9); E.ba.scale.set(21, 30, 21); E.ba.rotation.set(0, t * 5 * (da < 0 ? 1 : 0), 0.035 + (da > 0 ? 0.02 * Math.sin(da * 70) * Math.exp(-da * 9) : 0)); E.ba.traverse((o) => { o.renderOrder = da < 0 ? 23 : 18; if (o.material?.emissiveMap) o.material.emissiveIntensity = 0.45 + 1.5 * imp; });
    E.lu.position.set(pie.x - 3, pie.y + 5, 3); E.lu.intensity = E.ba.visible ? 60 : 0;
    // impacto
    const suelo = pie.clone().setY(pie.y + 0.2); E.ar[0].pulsa(da, suelo, 13, 0.75, true); E.ar[1].pulsa(da - 0.09, suelo, 17, 0.9, true); E.ar[2].pulsa(da - 0.01, pie.clone().setY(pie.y + 2), 9, 0.45); E.h2.pon(suelo.clone().setY(pie.y + 1.2), 20, da < 0 ? 0 : 1.5 * Math.exp(-da * 9) + 0.35 * Math.exp(-da * 2));
    const len = da < 0 ? -1 : da < 0.11 ? da * 0.35 : 0.04 + (da - 0.11) * mez(0.62, 1, tr(da, 0.8, 1.4)); E.ro.pon(len, suelo, 10, 9, 1.7, 1.0); E.hi.pon(len, suelo, 12, 11, 1.8, 0.85); const hacia = V3(-0.35, 0, 2.0); E.ce.pon(len, suelo.clone().setZ(ZR + 2), 10, 6, 1.3, 1.1, hacia); E.ce2.pon(len, suelo.clone().setZ(ZR + 2), 9, 7, 1.3, 1.2, hacia); E.c3.pon(len, suelo, 17, 10, 1.3); E.c1.pon(len, suelo, 11, 14, 1.5); E.c2.pon(len, suelo, 19, 6, 1.1);
    const hum = (n, sem, delante) => [...Array(n)].map((_, i) => { const a = azar(i * 3 + sem), d = len - 0.02 * (i % 4), k = 1 - Math.exp(-Math.max(0, d) * 3.4), an = (i / n) * 6.283 + a, R = mez(0.6, delante ? 6.5 : 5.5, k) * (0.7 + 0.5 * a); return { x: suelo.x + Math.cos(an) * R, y: suelo.y - 0.3 + Math.abs(Math.sin(an)) * R * 0.28 + k * 1.6 * a + (delante ? -0.7 : 0.8), z: ZR + (delante ? 1.2 : -0.8) + Math.sin(an) * 1.4, e: mez(0.9, 3.4, k) * (0.6 + 0.8 * azar(i * 7 + sem)), k: i % 6, op: d <= 0 ? 0 : 0.55 * lim(d * 16) * Math.pow(1 - tr(d, 0.15, 1.7), 1.4), g: a * 6 + d * (a - 0.5) * 1.6, c: 0.95 * Math.exp(-Math.max(0, d) * 2.6) }; }); E.hu1.pinta(hum(70, 3, false), M.cam); E.hu2.pinta(hum(48, 11, true), M.cam);
    // el escenario responde: ruge el dragón, revienta la grieta y saltan lava y nieve
    const ru = Math.max(0.75 * cielo, 1.25 * imp, 0.35 * carga), gr = Math.max(0.9 * carga * (0.6 + 0.4 * Math.sin(t * 37)), 0.5 * cielo, 1.7 * imp), u = E.fo.u; u.T.value = T; u.osc.value = osc; u.dra.value = ru; u.gri.value = gr; u.lava.value = Math.max(0.7 * carga, 1.5 * imp); E.ho.pon(sitio(OJO[0], OJO[1], -14.5), 3.4 + 2 * ru, ru * 0.85);
    E.ry.forEach((o, i) => { const n = Math.floor(t * 15) + i * 7, viva = azar(n * 3.1 + i) < (da >= 0 && da < 0.6 ? 0.95 : carga * 0.75 + cielo * 0.35), x = 40 + azar(n + i * 13) * 440, y0 = lerpR(x), al = 60 + 150 * azar(n * 1.7 + i) * (da >= 0 ? 1.5 : 1); o.pon(sitio(x, y0, -7), sitio(x + (azar(n + 5) - 0.5) * 240, y0 - al * (i % 2 ? -0.6 : 1), -7), n, viva ? 0.8 + 0.5 * imp : 0, 1, 0.24); });
    const vaho = [...Array(12)].map((_, i) => { const p = (t * 1.1 + i / 12) % 1; return { x: sitio(BOCA[0], BOCA[1], -13).x - p * 3.5 + azar(i) * 1.2, y: sitio(BOCA[0], BOCA[1], -13).y - p * 2.6 - azar(i * 3), z: -13, e: 1.5 + p * 4, k: i % 6, op: 0.55 * ru * Math.sin(p * 3.14), g: i + p, c: 0 }; }); E.hn.pinta(vaho, M.cam);
    E.br.visible = E.ni.visible = true; E.br.u.uT.value = E.ni.u.uT.value = T;
    // luz sobre los personajes, la roca y el fondo
    const Lb = r * (0.8 + 0.7 * carga), oro = new THREE.Color("#ffae48"), claro = new THREE.Color("#ffd48a"), azul = new THREE.Color("#5fb4ff"); const lc = da < 0 ? cae * 1.6 + cielo * 0.6 : 2.6 * Math.exp(-da * 3) + 0.25; for (const o of [E.mo, E.ri, E.fo]) { const w = o.u; w.L1.value.copy(bp); w.L1.value.z += o === E.mo ? 1.5 : 2; w.C1.value.copy(oro).multiplyScalar(Lb * (o === E.fo ? 0.8 : 0.75)); w.L2.value.set(pie.x - 2.2, pie.y + (da < 0 ? 8 : 1.0), ZR + 3.2); w.C2.value.copy(da < 0 ? claro : claro).multiplyScalar(lc * (o === E.fo ? 1.1 : 0.62)); } void azul;
    E.mo.u.osc.value = mez(1, 0.72, carga) * mez(1, 0.8, cielo); E.ri.u.osc.value = mez(1, 0.5, Math.max(carga, 0.35 * cielo)); E.po.u.a.value = da < 0 ? 0 : 0.85; E.bo.u.a.value = 1; for (const o of [E.mo, E.ri, E.po, E.bo]) o.ve(); q0.set(0, 0, 0);
    // remate de cine
    v.flash = da >= 0 && da < 0.07 ? 0.34 : 0; v.croma = da >= 0 ? 0.022 * Math.exp(-da * 7) : 0.006 * cae; v.zoom = da >= 0 ? 0.10 * Math.exp(-da * 12) : 0.05 * Math.sin(3.1416 * tr(t, A.lanza - 0.05, A.cielo + 0.1)) + 0.06 * cae; const pc = suelo.clone().setY(pie.y + 1.5).project(M.cam); v.foco2 = da >= -0.4 ? [pc.x / 2 + 0.5, pc.y / 2 + 0.5] : [0.5, 0.5]; if (da >= 0 && da < 0.8) { v.onda = [pc.x / 2 + 0.5, pc.y / 2 + 0.5, sal(da / 0.8) * 0.95, 0.055 * (1 - da / 0.8)]; v.onda2 = [pc.x / 2 + 0.5, pc.y / 2 + 0.5, sal(tr(da, 0.12, 0.8)) * 0.7, 0.03 * (1 - da / 0.8)]; }
    E.pr.pinta(T, 0.45 * carga * tr(t, A.lanza - 0.6, A.lanza) + 0.5 * cae * (da < 0 ? 1 : 0));
    // marcador del juego: placas de vida y cartel
    const pon = (o, on, x, y2, e, a = 1) => { o.visible = on; o.position.set(x, y2, 1); o.scale.setScalar(e); o.u.a.value = a; }, gol = puls(t, A.da, 7), en = sal(tr(t, A.baja - 0.1, A.baja + 0.2)), zo = s2(tr(t, A.lento - 0.1, A.lento + 0.3));
    pon(E.pv, t > A.baja - 0.1, mez(1.4, mez(1.25, -0.4, zo), en) + 0.25 * gol * Math.sin(t * 90), mez(9.5, mez(5.75, 5.35, zo), en), mez(1.0, 1.42, zo) + 0.12 * gol, en); E.pv.u.luz.value = 0.9 * gol;
    pon(E.py, t < A.lanza - 0.1, 0.9, -5.15 - 1.5 * tr(t, A.lanza - 0.3, A.lanza - 0.1), 1.0, 1 - tr(t, A.lanza - 0.3, A.lanza - 0.1)); const g2 = t >= A.da + 0.1, cp = reb_(g2 ? tr(t, A.da + 0.1, A.da + 0.42) : 1); pon(E.ca, t < A.lanza || g2, -0.45, -6.35, (g2 ? mez(0.6, 0.98, cp) : 0.86), g2 ? lim(cp * 2) : 1 - tr(t, A.lanza - 0.25, A.lanza)); E.ca.u.luz.value = g2 ? 0.6 * puls(t, A.da + 0.1, 5) : 0;
  } };
const K_ = (f) => BOLA[f], reb_ = M.reb, OJO = [135, 95], BOCA = [110, 170]; void B;
export const ESCENAS = [ataque];
