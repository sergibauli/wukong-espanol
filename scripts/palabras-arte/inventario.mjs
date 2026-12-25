// Todas las palabras de las 90 unidades, una entrada por palabra y traducción: node scripts/palabras-arte/inventario.mjs SALIDA.json
import { readdirSync, writeFileSync } from "node:fs";
const D = new URL("../../src/data/modulos/", import.meta.url), M = new Map();
for (const f of readdirSync(D).filter((x) => /^modulos-.*js$/.test(x))) for (const v of Object.values(await import(new URL(f, D)))) for (const u of Array.isArray(v) ? v : Object.values(v)) for (const p of u?.vocabulario || []) { const k = `${p.espanol.trim()}=${p.chino}`; M.has(k) || M.set(k, { w: p.espanol.trim(), zh: p.chino, u: [] }); M.get(k).u.push(u.numero || u.id); }
writeFileSync(process.argv[2], JSON.stringify([...M.values()])); console.log(M.size, "palabras");
