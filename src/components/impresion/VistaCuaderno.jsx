import * as React from "react";
import { PrinterIcon, XIcon, LoaderCircleIcon, CheckIcon } from "lucide-react";
import { crearCuaderno } from "./cuadernoUnidad.js";
import { EstiloPagina } from "./paginaImpresion.jsx";
import { clasesDe } from "../../lib/clases.js";
import "../../styles/impresion.css";
import "../../styles/impresion-unidad.css";

// Vista previa e impresión («Guardar como PDF») del cuaderno de una unidad o de una de sus clases.
const BASE = import.meta.env.BASE_URL || "./";
const CLAVE_OPCIONES = "wk_cuaderno_opciones";
const OPCIONES_DEF = { zh: true, ejercicios: true, lineas: true, soluciones: true };
const OPCIONES = [
  { k: "ejercicios", es: "Ejercicios de cada clase", zh: "每课练习", d: "Una selección de cada tipo de ejercicio" },
  { k: "lineas", es: "Espacio para escribir", zh: "书写横线", d: "Líneas para responder y producir" },
  { k: "zh", es: "Traducciones al chino", zh: "中文翻译", d: "Explicaciones y diálogos bilingües" },
  { k: "soluciones", es: "Solucionario al final", zh: "参考答案（附在最后）", d: "Respuestas de todos los ejercicios" },
];
const NUMERALES = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];

function leerOpciones() {
  try {
    return { ...OPCIONES_DEF, ...JSON.parse(localStorage.getItem(CLAVE_OPCIONES) || "{}") };
  } catch {
    return { ...OPCIONES_DEF };
  }
}

function Zh({ children, bloque = false }) {
  if (!children) return null;
  return (
    <span className={`ip-zh ${bloque ? "bloque" : ""}`} lang="zh-CN">
      {children}
    </span>
  );
}

function Nube({ className }) {
  return (
    <svg className={className} viewBox="0 0 220 90" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
        <path d="M14 70c-9-2-12-14-4-20 6-5 15-2 16 5" />
        <path d="M26 55c-2-14 10-25 24-22 4-13 22-18 33-8 8-12 30-11 36 3 12-4 25 5 23 18 10 0 17 9 14 18" />
        <path d="M60 52c-1-8 6-13 12-11 5 1 7 7 4 11-3 3-8 2-8-2" />
        <path d="M104 46c1-9 10-13 17-9 6 4 5 12-1 14-4 1-7-2-6-5" />
        <path d="M150 62c0-7 7-11 13-8 5 3 4 10-1 11-3 0-5-2-4-4" />
        <path d="M8 76h160c14 0 20-8 26-12" />
        <path d="M30 84h110" />
      </g>
    </svg>
  );
}

function Lineas({ n = 2 }) {
  return (
    <div className="cu-lineas" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}

// Huecos «_____» como casillas para escribir
function conHuecos(texto) {
  const partes = String(texto).split(/(_{3,})/);
  if (partes.length === 1) return texto;
  return partes.map((p, i) => (/^_{3,}$/.test(p) ? <span key={i} className="cu-hueco" /> : <React.Fragment key={i}>{p}</React.Fragment>));
}

// Texto de teoría: párrafos, viñetas y notas (📌 NOTA / ❌ ERROR COMÚN) como recuadros
function TextoTeoria({ texto, textoZh }) {
  const bloques = [];
  let actual = null;
  for (const linea of String(texto).split("\n").map((l) => l.trim())) {
    if (!linea) {
      actual = null;
      continue;
    }
    if (/^📌|^NOTA/i.test(linea)) {
      actual = { tipo: "nota", lineas: [linea.replace(/^📌\s*/, "")] };
      bloques.push(actual);
    } else if (/^❌|^ERROR/i.test(linea)) {
      actual = { tipo: "error", lineas: [linea.replace(/^❌\s*/, "")] };
      bloques.push(actual);
    } else if (actual && actual.tipo !== "p") {
      actual.lineas.push(linea);
    } else if (/^[•\-–]\s*/.test(linea)) {
      const ultimo = bloques[bloques.length - 1];
      if (ultimo?.tipo === "lista") ultimo.lineas.push(linea.replace(/^[•\-–]\s*/, ""));
      else bloques.push({ tipo: "lista", lineas: [linea.replace(/^[•\-–]\s*/, "")] });
      actual = null;
    } else {
      bloques.push({ tipo: "p", lineas: [linea] });
      actual = null;
    }
  }
  return (
    <div className="cu-teoria-texto">
      {bloques.map((b, i) =>
        b.tipo === "lista" ? (
          <ul key={i} className={b.lineas.length >= 8 ? "dos" : ""}>
            {b.lineas.map((l, j) => (
              <li key={j}>{l}</li>
            ))}
          </ul>
        ) : b.tipo === "p" ? (
          <p key={i}>{b.lineas[0]}</p>
        ) : (
          <div key={i} className={`cu-aviso ${b.tipo}`}>
            <span className="cu-aviso-sello" translate="no" aria-hidden="true">
              {b.tipo === "nota" ? "注" : "误"}
            </span>
            <div>
              {b.lineas.map((l, j) => (
                <p key={j}>{l.replace(/^[•\-–]\s*/, "· ")}</p>
              ))}
            </div>
          </div>
        ),
      )}
      {textoZh && (
        <details open className="cu-teoria-zh ip-zh" lang="zh-CN">
          <summary>中文讲解</summary>
          {textoZh
            .split("\n")
            .filter((l) => l.trim())
            .map((l, i) => (
              <p key={i}>{l}</p>
            ))}
        </details>
      )}
    </div>
  );
}

function Seccion({ num, titulo, zh, children, className = "" }) {
  return (
    <section className={`cu-seccion ${className}`}>
      <header className="cu-seccion-cab">
        <span className="cu-seccion-num" translate="no">
          {NUMERALES[num] || num + 1}
        </span>
        <h3>
          {titulo} <Zh>{zh}</Zh>
        </h3>
        <i aria-hidden="true" />
      </header>
      {children}
    </section>
  );
}

// ---------- Portada ----------
function Portada({ doc }) {
  const palabras = doc.clases.reduce((a, c) => a + c.vocabulario.length, 0);
  return (
    <section className="ip-hoja ip-portada cu-portada">
      <div className="ip-portada-marco">
        <img className="ip-portada-dragon" src={`${BASE}theme/dragon-enroscado.webp`} alt="" aria-hidden="true" />
        <Nube className="ip-portada-nube n1" />
        <Nube className="ip-portada-nube n2" />
        <header className="ip-portada-cab">
          <div className="ip-marca">
            <span className="ip-logo" translate="no" aria-hidden="true">
              悟
            </span>
            <div>
              <b>Wukong Español</b>
              <span lang="zh-CN" translate="no">
                悟空西语
              </span>
            </div>
          </div>
          {doc.nivel && (
            <div className="ip-nivel">
              <small>
                Nivel <Zh>· 级别</Zh>
              </small>
              <b>{doc.nivel}</b>
            </div>
          )}
        </header>

        <div className="cu-portada-centro">
          <div className="ip-tipo">
            {doc.unaClase ? `Cuaderno de la clase ${doc.clases[0].n}` : "Cuaderno de la unidad"} <Zh>· {doc.unaClase ? `第${doc.clases[0].n}课学习册` : "单元学习册"}</Zh>
          </div>
          <div className="cu-portada-sello" translate="no" aria-hidden="true">
            <small>第</small>
            <b>{doc.numero}</b>
            <small>单元</small>
          </div>
          <h1 className="ip-portada-titulo cu-portada-titulo">{doc.titulo}</h1>
          {doc.subtitulo && <div className="cu-portada-sub">{doc.subtitulo}</div>}
          {doc.tituloZh && (
            <div className="ip-portada-zh ip-zh" lang="zh-CN">
              {doc.tituloZh}
              {doc.subtituloZh ? ` · ${doc.subtituloZh}` : ""}
            </div>
          )}
          <div className="ip-filete" aria-hidden="true">
            <i />
            <span>◆</span>
            <i />
          </div>
          {doc.parada && (
            <div className="cu-parada">
              <span aria-hidden="true">{doc.parada.emoji}</span> Parada del viaje · <Zh>旅程站点</Zh>: <b>{doc.parada.ciudad} · {doc.parada.lugar}</b> <Zh>{doc.parada.ciudadZh}·{doc.parada.lugarZh}</Zh>
            </div>
          )}
        </div>

        <table className="ip-indice cu-indice">
          <thead>
            <tr>
              <th>
                Clase <Zh>· 课</Zh>
              </th>
              <th>
                Palabras <Zh>· 词汇</Zh>
              </th>
              <th>
                Ejercicios <Zh>· 练习</Zh>
              </th>
              <th>
                Tiempo <Zh>· 时间</Zh>
              </th>
            </tr>
          </thead>
          <tbody>
            {doc.clases.map((c) => (
              <tr key={c.n}>
                <td>
                  <b>{c.n}.</b> {c.titulo} <Zh>{c.tituloZh}</Zh>
                </td>
                <td>{c.vocabulario.length}</td>
                <td>{c.ejercicios.reduce((a, b) => a + (b.items?.length || b.izquierda?.length || b.lineas?.length || 0), 0)}</td>
                <td>~{c.minutos} min</td>
              </tr>
            ))}
          </tbody>
        </table>

        {doc.objetivos.length > 0 && (
          <div className="cu-objetivos">
            <div className="ip-alumno-titulo">
              Al terminar, podré… <Zh>· 学完以后，我能…</Zh>
            </div>
            <ul>
              {doc.objetivos.map((o, i) => (
                <li key={i}>
                  <span className="cu-check" aria-hidden="true" />
                  <span>
                    {o.es} <Zh bloque>{o.zh}</Zh>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="ip-alumno">
          <div className="ip-campos">
            <label className="ancho">
              Nombre y apellidos <Zh>姓名</Zh>
              <span className="ip-campo-linea" />
            </label>
            <label>
              Grupo <Zh>班级</Zh>
              <span className="ip-campo-linea" />
            </label>
            <label>
              Fecha <Zh>日期</Zh>
              <span className="ip-campo-linea" />
            </label>
          </div>
        </div>
        <footer className="ip-portada-pie">
          <img src={`${BASE}mono/saluda.webp`} alt="" aria-hidden="true" />
          <span>
            {palabras} palabras · {doc.clases.length} {doc.clases.length === 1 ? "clase" : "clases"} — Material de clase de Wukong Español <Zh>· 悟空西语课堂资料</Zh>
          </span>
        </footer>
      </div>
    </section>
  );
}

// ---------- Ejercicios ----------
function Ejercicio({ b, numero, opciones }) {
  return (
    <div className="cu-ej">
      <div className="cu-ej-cab">
        <span className="cu-ej-num">{numero}</span>
        <b>{b.titulo}</b> <Zh>{b.tituloZh}</Zh>
      </div>
      {b.tipo === "completar" && (
        <ol className="cu-items">
          {b.items.map((x, i) => (
            <li key={i}>
              <span>{conHuecos(x.enunciado)}</span>
              {x.zh && <Zh bloque>{conHuecos(x.zh)}</Zh>}
              {x.pista && <small className="cu-pista">Pista · 提示: {x.pista}</small>}
            </li>
          ))}
        </ol>
      )}
      {b.tipo === "seleccionar" && (
        <ol className="cu-items">
          {b.items.map((x, i) => (
            <li key={i}>
              <span>{x.enunciado}</span>
              {x.zh && <Zh bloque>{x.zh}</Zh>}
              <div className="cu-opciones">
                {x.opciones.map((o, j) => (
                  <span key={j}>
                    <i className="cu-circulo">{"ABCD"[j]}</i> {o}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}
      {b.tipo === "vf" && (
        <ol className="cu-items cu-vf">
          {b.items.map((x, i) => (
            <li key={i}>
              <span>
                {x.enunciado}
                {x.zh && <Zh bloque>{x.zh}</Zh>}
              </span>
              <span className="cu-vf-casillas" aria-hidden="true">
                <i>V</i>
                <i>F</i>
              </span>
            </li>
          ))}
        </ol>
      )}
      {b.tipo === "emparejar" && (
        <div className="cu-emparejar">
          <ol>
            {b.izquierda.map((x, i) => (
              <li key={i}>
                <span>{x}</span>
                <i className="cu-punto" />
              </li>
            ))}
          </ol>
          <ol className="letras">
            {b.derecha.map((x, i) => (
              <li key={i}>
                <i className="cu-punto" />
                <b>{"ABCDEFGHIJ"[i]}</b> <span lang="zh-CN">{x}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      {b.tipo === "ordenar" && (
        <ol className="cu-items">
          {b.items.map((x, i) => (
            <li key={i}>
              <div className="cu-fichas">
                {x.fichas.map((f, j) => (
                  <span key={j}>{f}</span>
                ))}
              </div>
              {opciones.lineas && <Lineas n={1} />}
            </li>
          ))}
        </ol>
      )}
      {b.tipo === "traducir" && (
        <ol className="cu-items">
          {b.items.map((x, i) => (
            <li key={i}>
              <span lang="zh-CN" className="cu-traducir">
                {x.enunciado}
              </span>
              {opciones.lineas && <Lineas n={1} />}
            </li>
          ))}
        </ol>
      )}
      {b.tipo === "dialogo" && (
        <div className="cu-guion completar">
          {b.lineas.map((l, i) => (
            <p key={i}>
              <b className="cu-quien">{l.quien}</b>
              <span>{conHuecos(l.texto)}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Una clase ----------
function Clase({ c, doc, opciones }) {
  let n = 0;
  const siguiente = () => n++;
  return (
    <section className="ip-hoja cu-clase">
      <header className="cu-clase-cab">
        <div className="cu-clase-sello" translate="no" aria-hidden="true">
          <small>第</small>
          <b>{c.n}</b>
          <small>课</small>
        </div>
        <div className="cu-clase-tit">
          <small>
            Unidad {doc.numero} · Clase {c.n}
            {doc.totalClases > 1 ? ` de ${doc.totalClases}` : ""} · ~{c.minutos} min
          </small>
          <h2>{c.titulo}</h2>
          <Zh bloque>{c.tituloZh}</Zh>
        </div>
      </header>
      {c.objetivo && (
        <div className="cu-meta">
          <span className="cu-meta-icono" translate="no" aria-hidden="true">
            标
          </span>
          <div>
            <b>Objetivo de la clase · 本课目标</b>
            <p>
              {c.objetivo.es} <Zh bloque>{c.objetivo.zh}</Zh>
            </p>
          </div>
        </div>
      )}

      {c.teoria.length > 0 && (
        <Seccion num={siguiente()} titulo="Teoría" zh="语法与讲解">
          {c.teoria.map((t, i) => (
            <article key={i} className="cu-teoria">
              <h4>
                {t.titulo} <Zh>{t.tituloZh}</Zh>
              </h4>
              <TextoTeoria texto={t.texto} textoZh={opciones.zh ? t.textoZh : ""} />
              {t.ejemplos.length > 0 && (
                <table className="cu-ejemplos">
                  <tbody>
                    {t.ejemplos.map((x, j) => (
                      <tr key={j}>
                        <td>{x.es}</td>
                        <td className="ip-zh" lang="zh-CN">
                          {x.zh}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </article>
          ))}
        </Seccion>
      )}

      {c.vocabulario.length > 0 && (
        <Seccion num={siguiente()} titulo="Vocabulario" zh="词汇" className="cu-vocab-sec">
          <table className="cu-vocab">
            <thead>
              <tr>
                <th>Español</th>
                <th className="ip-zh">中文</th>
                <th>Ejemplo · 例句</th>
                <th aria-label="Lo sé · 我会了">✓</th>
              </tr>
            </thead>
            <tbody>
              {c.vocabulario.map((v, i) => (
                <tr key={i}>
                  <td>
                    <b>{v.es}</b>
                  </td>
                  <td className="ip-zh" lang="zh-CN">
                    {v.zh}
                  </td>
                  <td className="cu-ejemplo">{v.ejemplo}</td>
                  <td>
                    <span className="cu-check" aria-hidden="true" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Seccion>
      )}

      {c.dialogos.length > 0 && (
        <Seccion num={siguiente()} titulo="Diálogos" zh="对话">
          {c.dialogos.map((d, i) => (
            <div key={i} className="cu-dialogo">
              <h4>
                {d.titulo} <Zh>{d.tituloZh}</Zh>
              </h4>
              <div className="cu-guion">
                {d.lineas.map((l, j) => (
                  <p key={j}>
                    <b className="cu-quien">{l.quien}</b>
                    <span>
                      {l.texto}
                      {opciones.zh && l.zh && <Zh bloque>{l.zh}</Zh>}
                    </span>
                  </p>
                ))}
              </div>
            </div>
          ))}
        </Seccion>
      )}

      {opciones.ejercicios && c.ejercicios.length > 0 && (
        <Seccion num={siguiente()} titulo="Ejercicios" zh="练习" className="cu-ejercicios">
          {c.ejercicios.map((b, i) => (
            <Ejercicio key={i} b={b} numero={i + 1} opciones={opciones} />
          ))}
        </Seccion>
      )}

      {(c.abiertas.length > 0 || c.huecos.length > 0) && opciones.ejercicios && (
        <Seccion num={siguiente()} titulo="Habla y escribe" zh="说一说，写一写">
          {c.abiertas.map((p, i) => (
            <div key={i} className="cu-abierta">
              <p>
                <b>{i + 1}.</b> {p.es} <Zh bloque>{p.zh}</Zh>
              </p>
              {p.ayuda && <small className="cu-pista">Ayuda · 提示: {p.ayuda}</small>}
              {opciones.lineas && <Lineas n={3} />}
            </div>
          ))}
        </Seccion>
      )}

      {(c.frases.length > 0 || c.errores.length > 0) && (
        <Seccion num={siguiente()} titulo="Frases útiles y errores típicos" zh="常用句与常见错误">
          <div className="cu-dos">
            {c.frases.length > 0 && (
              <ul className="cu-frases">
                {c.frases.map((f, i) => (
                  <li key={i}>
                    <b>{f.es}</b> <Zh bloque>{f.zh}</Zh>
                  </li>
                ))}
              </ul>
            )}
            {c.errores.length > 0 && (
              <ul className="cu-errores">
                {c.errores.map((x, i) => (
                  <li key={i}>
                    <s>{x.mal}</s>
                    <b>{x.bien}</b>
                    <Zh bloque>{x.zh}</Zh>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Seccion>
      )}
    </section>
  );
}

// ---------- Cierre de la unidad ----------
function Cierre({ doc, opciones }) {
  if (!doc.lectura && !doc.cultura && !doc.reto && !doc.objetivos.length) return null;
  return (
    <section className="ip-hoja cu-cierre">
      <header className="cu-clase-cab cierre">
        <div className="cu-clase-sello" translate="no" aria-hidden="true">
          <b>读</b>
        </div>
        <div className="cu-clase-tit">
          <small>Unidad {doc.numero} · Para terminar</small>
          <h2>Lectura, cultura y reto</h2>
          <Zh bloque>阅读、文化与挑战</Zh>
        </div>
      </header>
      {doc.lectura && (
        <Seccion num={0} titulo={doc.lectura.titulo || "Lectura"} zh={doc.lectura.tituloZh || "阅读"}>
          <div className="cu-lectura">
            {doc.lectura.texto
              .split(/\n+/)
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
          </div>
          {opciones.ejercicios && doc.lectura.preguntas.length > 0 && (
            <ol className="cu-items">
              {doc.lectura.preguntas.map((x, i) => (
                <li key={i}>
                  <span>{x.enunciado}</span>
                  {x.zh && <Zh bloque>{x.zh}</Zh>}
                  <div className="cu-opciones">
                    {x.opciones.map((o, j) => (
                      <span key={j}>
                        <i className="cu-circulo">{"ABCD"[j]}</i> {o}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Seccion>
      )}
      {doc.cultura && (
        <Seccion num={1} titulo={doc.cultura.titulo || "Cultura"} zh={doc.cultura.tituloZh || "文化"}>
          <div className="cu-cultura">
            <p>{doc.cultura.texto}</p>
            {opciones.zh && doc.cultura.textoZh && <Zh bloque>{doc.cultura.textoZh}</Zh>}
          </div>
        </Seccion>
      )}
      {doc.reto && (
        <Seccion num={2} titulo="Reto final" zh="终极挑战">
          <div className="cu-reto">
            <p>
              {doc.reto.es} <Zh bloque>{doc.reto.zh}</Zh>
            </p>
            {opciones.lineas && <Lineas n={7} />}
          </div>
        </Seccion>
      )}
      {doc.objetivos.length > 0 && (
        <Seccion num={3} titulo="Autoevaluación" zh="自我评价">
          <table className="cu-autoeval">
            <thead>
              <tr>
                <th />
                <th>😟 Todavía no · 还不会</th>
                <th>🙂 Casi · 差不多</th>
                <th>😄 ¡Sí! · 会了</th>
              </tr>
            </thead>
            <tbody>
              {doc.objetivos.map((o, i) => (
                <tr key={i}>
                  <td>
                    {o.es} <Zh bloque>{o.zh}</Zh>
                  </td>
                  <td>
                    <span className="cu-check" />
                  </td>
                  <td>
                    <span className="cu-check" />
                  </td>
                  <td>
                    <span className="cu-check" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cu-sello-profe">
            <div>
              <b>Sello del profesor · 老师印章</b>
              <span />
            </div>
            <img src={`${BASE}mono/trofeo.webp`} alt="" aria-hidden="true" />
          </div>
        </Seccion>
      )}
    </section>
  );
}

// ---------- Solucionario ----------
function Solucionario({ doc }) {
  return (
    <section className="ip-hoja cu-soluciones">
      <header className="cu-clase-cab cierre">
        <div className="cu-clase-sello" translate="no" aria-hidden="true">
          <b>答</b>
        </div>
        <div className="cu-clase-tit">
          <small>Unidad {doc.numero}</small>
          <h2>Solucionario</h2>
          <Zh bloque>参考答案</Zh>
        </div>
      </header>
      <div className="cu-sol-columnas">
        {doc.clases.map((c) => (
          <div key={c.n} className="cu-sol-clase">
            <h4>
              Clase {c.n} · {c.titulo}
            </h4>
            {c.ejercicios.map((b, i) => (
              <div key={i} className="cu-sol-ej">
                <b>
                  {i + 1}. {b.titulo}
                </b>
                {b.tipo === "emparejar" ? (
                  <p>{b.solucion}</p>
                ) : b.tipo === "dialogo" ? (
                  <ol>
                    {b.lineas
                      .filter((l) => l.solucion)
                      .map((l, j) => (
                        <li key={j}>{l.solucion}</li>
                      ))}
                  </ol>
                ) : (
                  <ol>
                    {b.items.map((x, j) => (
                      <li key={j}>{x.solucion}</li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
          </div>
        ))}
        {doc.lectura?.preguntas.length > 0 && (
          <div className="cu-sol-clase">
            <h4>Lectura · {doc.lectura.titulo}</h4>
            <ol>
              {doc.lectura.preguntas.map((x, j) => (
                <li key={j}>{x.solucion}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

export function DocumentoCuaderno({ doc, opciones }) {
  const cabecera = `Unidad ${doc.numero} · ${doc.titulo}`;
  return (
    <div className={`ip-doc cu-doc ${opciones.zh ? "" : "ip-sin-zh"}`} lang="es">
      <EstiloPagina
        centro={cabecera.length > 46 ? `${cabecera.slice(0, 44).trim()}…` : cabecera}
        pieIzquierda={`Wukong Español · 悟空西语 — ${doc.nivel ? `${doc.nivel} · ` : ""}Unidad ${doc.numero}`}
        pieCentro={doc.unaClase ? `Clase ${doc.clases[0].n} · 第${doc.clases[0].n}课` : "Cuaderno de la unidad · 单元学习册"}
      />
      <div className="ip-agua" aria-hidden="true">
        <Nube className="ip-agua-nube a1" />
        <Nube className="ip-agua-nube a2" />
        <span className="ip-agua-sello" translate="no">
          学
        </span>
      </div>
      <Portada doc={doc} />
      {doc.clases.map((c) => (
        <Clase key={c.n} c={c} doc={doc} opciones={opciones} />
      ))}
      <Cierre doc={doc} opciones={opciones} />
      {opciones.soluciones && opciones.ejercicios && <Solucionario doc={doc} />}
    </div>
  );
}

/** fuente = { modulo, plus, nivel, clase: número | "todas" } */
export default function VistaCuaderno({ fuente, onCerrar }) {
  const [opciones, setOpciones] = React.useState(leerOpciones);
  const [clase, setClase] = React.useState(fuente.clase || "todas");
  const [preparando, setPreparando] = React.useState(false);
  const clases = React.useMemo(() => clasesDe(fuente.modulo?.numero), [fuente.modulo]);
  const doc = React.useMemo(() => crearCuaderno({ ...fuente, clase }), [fuente, clase]);

  React.useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Noto+Serif+SC:wght@400;600;700&display=swap";
    document.head.appendChild(link);
  }, []);
  React.useEffect(() => {
    try {
      localStorage.setItem(CLAVE_OPCIONES, JSON.stringify(opciones));
    } catch {}
  }, [opciones]);
  React.useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("ip-abierta");
    const tecla = (e) => e.key === "Escape" && onCerrar?.();
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = anterior;
      document.body.classList.remove("ip-abierta");
      window.removeEventListener("keydown", tecla);
    };
  }, [onCerrar]);
  React.useEffect(() => {
    if (!doc) return;
    const anterior = document.title;
    document.title = `Unidad ${doc.numero}${doc.unaClase ? ` · Clase ${doc.clases[0].n}` : ""} · ${doc.titulo} · Wukong Español`;
    return () => {
      document.title = anterior;
    };
  }, [doc]);

  const imprimir = async () => {
    setPreparando(true);
    try {
      await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);
      const imgs = [...document.querySelectorAll(".ip-doc img")];
      await Promise.race([Promise.all(imgs.map((im) => (im.complete ? null : new Promise((r) => (im.onload = im.onerror = r))))), new Promise((r) => setTimeout(r, 2500))]);
    } catch {}
    setPreparando(false);
    window.print();
  };
  const cambiar = (k) => setOpciones((o) => ({ ...o, [k]: !o[k] }));

  return (
    <div className="ip-capa gm-no-adapt" role="dialog" aria-modal="true" aria-label="Cuaderno de la unidad · 单元学习册">
      <aside className="ip-panel">
        <div className="ip-panel-cab">
          <span className="ip-panel-sello" translate="no" aria-hidden="true">
            册
          </span>
          <div>
            <b>Cuaderno · PDF</b>
            <span lang="zh-CN">单元学习册</span>
          </div>
          <button type="button" className="ip-cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭">
            <XIcon size={20} />
          </button>
        </div>
        {clases.length > 1 && (
          <fieldset className="ip-opts">
            <legend>
              Contenido · <span lang="zh-CN">内容</span>
            </legend>
            {[{ n: "todas", titulo: "Toda la unidad", zh: "整个单元" }, ...clases.map((c) => ({ n: c.n, titulo: `Clase ${c.n} · ${c.titulo}`, zh: `第${c.n}课 · ${c.tituloChino || ""}` }))].map((op) => (
              <label key={op.n} className={`ip-opt ${clase === op.n ? "on" : ""}`}>
                <input type="radio" name="cu-clase" checked={clase === op.n} onChange={() => setClase(op.n)} />
                <span className="ip-opt-check" aria-hidden="true">
                  {clase === op.n && <CheckIcon size={14} />}
                </span>
                <span className="ip-opt-txt">
                  <b>{op.titulo}</b>
                  <span lang="zh-CN">{op.zh}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <fieldset className="ip-opts">
          <legend>
            Opciones · <span lang="zh-CN">选项</span>
          </legend>
          {OPCIONES.map((o) => (
            <label key={o.k} className={`ip-opt ${opciones[o.k] ? "on" : ""}`}>
              <input type="checkbox" checked={!!opciones[o.k]} onChange={() => cambiar(o.k)} />
              <span className="ip-opt-check" aria-hidden="true">
                {opciones[o.k] && <CheckIcon size={14} />}
              </span>
              <span className="ip-opt-txt">
                <b>{o.es}</b>
                <span lang="zh-CN">{o.zh}</span>
                <small>{o.d}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="ip-imprimir" onClick={imprimir} disabled={!doc || preparando}>
          {preparando ? <LoaderCircleIcon size={18} className="animate-spin" /> : <PrinterIcon size={18} />}
          Descargar PDF · <span lang="zh-CN">下载</span>
        </button>
        <p className="ip-ayuda">
          En el diálogo elija «Guardar como PDF», papel A4 y active «Gráficos de fondo». <span lang="zh-CN">在打印窗口中选择「另存为 PDF」、A4 纸，并勾选「背景图形」。</span>
        </p>
      </aside>
      <div className="ip-escritorio">{doc ? <DocumentoCuaderno doc={doc} opciones={opciones} /> : <p className="ip-error">No se ha podido preparar el cuaderno · 无法生成学习册</p>}</div>
    </div>
  );
}
