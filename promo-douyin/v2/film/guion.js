import * as M from "./motor.js"; import { LUZ } from "./mundos.js";
const { THREE, tex, lamina, tira, texto, rotulo, tableta, aro, halo, particulas, cinta, entorno, tr, sal, ent, io, reb, suave, lim, mez, azar, TH, P } = M;
const X = "/promo-douyin/v2/film/pruebas/";
export const ESCENAS = [
  { id: "unidades", ini: 0, fin: 10, mundo: "lagoA1",
    monta(E) { E.g.environment = entorno(...LUZ.A1); const L = new THREE.DirectionalLight("#fff2cc", 2.2); L.position.set(4, 8, 10); E.g.add(L);
      E.tab = tableta(); E.tab.pon(tex(X + "2x-unidades.jpg")); E.g.add(E.tab);
      E.tit = texto("90个*单元*", { alto: 1.75 }); E.tit.position.set(-0.3, 5.75, 6); E.g.add(E.tit);
      E.pet = particulas("hoja", 120, { color: "#a9d65a" }); E.g.add(E.pet); E.chi = particulas("chispa", 90, { color: "#ffe49a" }); E.g.add(E.chi);
      E.tes = [13, 19, 24, 34, 65, 72].map((n, i) => { const o = lamina(`${TH}unidades/tesoros/${n}.webp`, 3); o.renderOrder = 80; E.g.add(o); return o; }); },
    pinta(E, t) { const v = E.v, e = sal(tr(t, 0.2, 1.6)); v.mz = t * 0.5; v.mx = Math.sin(t * 0.4) * 0.6; v.foco = 0.12; v.x = Math.sin(t * 0.5) * 0.8;
      E.tab.position.set(0, mez(-16, -0.9, e), mez(-6, 0, e)); E.tab.rotation.set(-0.06, mez(-1.6, -0.42, e) + Math.sin(t * 0.7) * 0.1, 0.05);
      E.tit.entra(t - 0.6); E.tit.brillo(mez(-8, 8, tr(t, 1.4, 2.4))); E.pet.u.uT.value = E.chi.u.uT.value = t + 9;
      E.tes.forEach((o, i) => { const p = reb(tr(t, 1.2 + i * 0.12, 2 + i * 0.12)), a = (i / 6) * 6.28 + t * 0.35; const c = Math.cos(a), s = Math.sin(a); o.position.set(c * 4.6 * p, -1 + s * 4.6 * p + Math.sin(t * 2 + i) * 0.15, 2.5 + p * 1.5); o.talla(mez(0.2, 2.3 + 0.4 * Math.sin(a + 1), p)); o.rotation.y = Math.sin(t * 1.4 + i) * 0.35; o.u.a.value = lim(p * 3); }); } },
];
