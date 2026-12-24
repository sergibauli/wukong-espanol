import * as React from "react";
import { Volume2Icon } from "lucide-react";
import { Zh } from "../nueva/Marco.jsx";
import { decir } from "../../../lib/decirPractica.js";

// Dictado del audio, frase a frase: se oye una, se escribe y se ve al momento qué palabras faltan.
const palabras = (t) => String(t).toLowerCase().replace(/[^\p{L}\d\s]/gu, " ").split(/\s+/).filter(Boolean);
/** Qué palabras del modelo están en lo escrito, en su orden (subsecuencia común más larga) */
function acertadas(modelo, mias) {
  const n = modelo.length, m = mias.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let a = n - 1; a >= 0; a--) for (let b = m - 1; b >= 0; b--) L[a][b] = modelo[a] === mias[b] ? 1 + L[a + 1][b + 1] : Math.max(L[a + 1][b], L[a][b + 1]);
  const ok = new Array(n).fill(false);
  for (let a = 0, b = 0; a < n && b < m; ) {
    if (modelo[a] === mias[b]) { ok[a] = true; a++; b++; }
    else if (L[a + 1][b] >= L[a][b + 1]) a++;
    else b++;
  }
  return ok;
}
export function Dictado({ texto }) {
  const frases = React.useMemo(() => texto.split(/(?<=[.!?…])\s+|\n+/).map((f) => f.replace(/^[^:]{1,24}:\s+/, "").trim()).filter((f) => palabras(f).length > 2), [texto]);
  const [i, setI] = React.useState(0);
  const [escrito, setEscrito] = React.useState("");
  const [visto, setVisto] = React.useState(false);
  const todas = palabras(frases[i] || "");
  const mias = palabras(escrito);
  const ok = acertadas(todas, mias);
  const bien = ok.filter(Boolean).length;
  let k0 = 0; // por dónde va el modelo al pintarlo
  const trozos = (frases[i] || "").split(/(\s+)/).map((w) => {
    const n = palabras(w).length;
    k0 += n;
    return { w, mal: ok.slice(k0 - n, k0).includes(false) };
  });
  const otra = () => {
    setI((v) => (v + 1) % frases.length);
    setEscrito("");
    setVisto(false);
  };
  return (
    <div className="pr36-dictado">
      <p>Frase {i + 1} de {frases.length} <Zh>第{i + 1}句</Zh></p>
      <div className="fila">
        <button type="button" className="de34s-btn oro" onClick={() => decir(frases[i], 0.9)}><Volume2Icon size={20} aria-hidden="true" /> Escuchar <Zh>听</Zh></button>
        <button type="button" className="de34s-btn" onClick={() => decir(frases[i], 0.65)}>Más despacio <Zh>慢速</Zh></button>
      </div>
      <textarea value={escrito} onChange={(e) => setEscrito(e.target.value)} readOnly={visto} rows={3} spellCheck={false} lang="es" aria-label="Escribe lo que oyes · 写下你听到的内容" placeholder="Escribe lo que oyes… 写下你听到的内容" />
      {visto && (
        <div role="status">
          <p>{bien === todas.length && mias.length === todas.length ? <>¡Perfecto! <Zh>全对！</Zh></> : <>{bien} de {todas.length} palabras. {bien < todas.length ? <>En rojo, las que faltan o están en otro sitio. <Zh>红色为遗漏或顺序不对的词。</Zh></> : <>Has escrito alguna de más. <Zh>多写了词。</Zh></>}</>}</p>
          <blockquote lang="es">{trozos.map(({ w, mal }, k) => (mal ? <mark key={k}>{w}</mark> : w))}</blockquote>
        </div>
      )}
      <div className="fila">
        {!visto && <button type="button" className="de34s-btn" disabled={!escrito.trim()} onClick={() => setVisto(true)}>Comprobar <Zh>检查</Zh></button>}
        <button type="button" className={`de34s-btn ${visto ? "oro" : ""}`} onClick={otra}>Otra frase <Zh>下一句</Zh></button>
      </div>
    </div>
  );
}
