import * as React from "react";
import { Zh, conHuecos, parrafosDe, Lineas, Folio, Apertura, CabEjercicio, CabSeccion, Opciones, Hoja, LETRAS, cifraZh } from "./papel.jsx";

// Cuaderno de unidad (documento de cuadernoUnidad.js) → libro de unidades y bloques que reparte paginador.js

const b = (id, el, extra) => ({ id, el, ...extra });

// Los emojis de los textos de pantalla (🔹 📌…) no se imprimen bien: aquí se cambian por el estilo del papel
const sinAdorno = (l) => String(l).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "");
const esSubtitulo = (l) => /^🔹|^🔸/u.test(l) || (l.length < 60 && /^[^a-záéíóúñ]*(\([^)]*\))?:?$/.test(l) && /[A-ZÁÉÍÓÚÑ]{3}/.test(l));
// Un enunciado largo o en chino no sirve de título: pasa a instrucciones
const tituloLargo = (t) => t.length > 58 || /[\u4e00-\u9fff]/.test(t);

// Teoría: párrafos, viñetas y avisos (📌 NOTA / ❌ ERROR COMÚN) como piezas sueltas que no se parten
function bloquesTeoria(id, textoEs) {
  const trozos = [];
  let aviso = null;
  for (const linea of String(textoEs).split("\n").map((l) => l.trim())) {
    if (!linea) {
      aviso = null;
      continue;
    }
    const nota = /^📌|^NOTA/i.test(linea);
    if (nota || /^❌|^ERROR/i.test(linea)) {
      aviso = { tipo: nota ? "nota" : "error", lineas: [sinAdorno(linea)] };
      trozos.push(aviso);
    } else if (aviso) aviso.lineas.push(linea);
    else if (/^[•\-–]\s*/.test(linea)) {
      const ultimo = trozos[trozos.length - 1];
      const l = linea.replace(/^[•\-–]\s*/, "");
      if (ultimo?.tipo === "lista") ultimo.lineas.push(l);
      else trozos.push({ tipo: "lista", lineas: [l] });
    } else trozos.push({ tipo: "p", lineas: [linea] });
  }
  return trozos.flatMap((t, i) => {
    if (t.tipo === "p" && esSubtitulo(t.lineas[0])) return [b(`${id}-${i}`, <p className="hp-teosub">{sinAdorno(t.lineas[0])}</p>, { pegado: i < trozos.length - 1 })];
    if (t.tipo === "p") return [b(`${id}-${i}`, <p className="hp-teo">{t.lineas[0]}</p>, { pegado: /:$/.test(t.lineas[0]) && i < trozos.length - 1 })];
    if (t.tipo === "lista") {
      const cortas = t.lineas.length >= 6 && t.lineas.every((l) => l.length < 44);
      // Las listas largas van de fila en fila para poder seguir en la página siguiente
      const paso = cortas ? 2 : 1;
      const filas = [];
      for (let k = 0; k < t.lineas.length; k += paso) filas.push(t.lineas.slice(k, k + paso));
      return filas.map((f, k) =>
        b(
          `${id}-${i}-${k}`,
          <ul className={`hp-vineta ${cortas ? "dos" : ""}`}>
            {f.map((l, m) => (
              <li key={m}>{l}</li>
            ))}
          </ul>,
          { pegado: k === 0 && filas.length > 1 },
        ),
      );
    }
    return [
      b(
        `${id}-${i}`,
        <div className={`hp-aviso ${t.tipo}`}>
          <b translate="no" aria-hidden="true">
            {t.tipo === "nota" ? "注" : "误"}
          </b>
          <div>
            {t.lineas.map((l, k) => (
              <p key={k}>{sinAdorno(l).replace(/^[•\-–]\s*/, "· ")}</p>
            ))}
          </div>
        </div>,
      ),
    ];
  });
}

const cerrar = (lista) => lista.map((x, i) => (i === lista.length - 1 ? { ...x, pegado: false } : x));

function bloquesEjercicio(id, e, opciones) {
  const item = (i, el) => b(`${id}-${i}`, <div className="hp-pregunta g"><b className="hp-num">{i + 1}</b>{el}</div>, { item: true });
  if (e.tipo === "completar")
    return e.items.map((x, i) =>
      item(
        i,
        <div>
          <p className="hp-q amplio">{conHuecos(x.enunciado)}</p>
          <Zh bloque>{conHuecos(x.zh)}</Zh>
          {x.pista && (
            <small className="hp-pista">
              Pista <Zh>提示</Zh>: {x.pista}
            </small>
          )}
        </div>,
      ),
    );
  if (e.tipo === "seleccionar")
    return e.items.map((x, i) =>
      item(
        i,
        <div>
          <p className="hp-q">{conHuecos(x.enunciado)}</p>
          <Zh bloque>{x.zh}</Zh>
          <Opciones opciones={x.opciones.map((texto, j) => ({ letra: LETRAS[j], texto }))} />
        </div>,
      ),
    );
  if (e.tipo === "vf")
    return e.items.map((x, i) =>
      b(
        `${id}-${i}`,
        <div className="hp-pregunta letra g">
          <b className="hp-num">{i + 1}</b>
          <div>
            <p className="hp-q">{x.enunciado}</p>
            <Zh bloque>{x.zh}</Zh>
          </div>
          <span className="hp-vf" translate="no">
            <b className="hp-letra">V</b>
            <b className="hp-letra">F</b>
          </span>
        </div>,
        { item: true },
      ),
    );
  if (e.tipo === "emparejar")
    return [
      b(
        id + "-par",
        <div className="hp-pares">
          <ol>
            {e.izquierda.map((x, i) => (
              <li key={i}>
                <b className="hp-num">{i + 1}</b>
                <span>{x}</span>
                <i />
              </li>
            ))}
          </ol>
          <ol>
            {e.derecha.map((x, i) => (
              <li key={i}>
                <i />
                <b className="hp-letra">{LETRAS[i]}</b>
                <span className="hp-zh fijo" lang="zh-CN" translate="no">
                  {x}
                </span>
              </li>
            ))}
          </ol>
        </div>,
      ),
    ];
  if (e.tipo === "ordenar")
    return e.items.map((x, i) =>
      item(
        i,
        <div>
          <div className="hp-fichas">
            {x.fichas.map((f, j) => (
              <span key={j}>{f}</span>
            ))}
          </div>
          {opciones.lineas && <Lineas n={2} />}
        </div>,
      ),
    );
  if (e.tipo === "traducir")
    return e.items.map((x, i) =>
      item(
        i,
        <div>
          <p className="hp-q hp-zh fijo grande" lang="zh-CN" translate="no">
            {x.enunciado}
          </p>
          {opciones.lineas && <Lineas n={2} />}
        </div>,
      ),
    );
  if (e.tipo === "dialogo") {
    const grupo = { id: `${id}-dlg`, clase: "guion ejercicio" };
    return e.lineas.map((l, i) =>
      b(
        `${id}-${i}`,
        <p className="hp-turno">
          <b>{l.quien}</b>
          <span>{conHuecos(l.texto)}</span>
        </p>,
        { grupo, item: true },
      ),
    );
  }
  return [];
}

const ORIGEN = (c) => (
  <>
    Clase {c.n} · {c.titulo}
  </>
);

function unidadesClase(c, doc, opciones) {
  const gid = `c${c.n}`;
  const u = [];
  c.teoria.forEach((t, i) => {
    const id = `${gid}-teo${i}`;
    u.push({
      id,
      titulo: t.titulo,
      flujo: true,
      bloques: cerrar([
        b(`${id}-c`, <CabSeccion sello="语" titulo={t.titulo} zh={t.tituloZh} />, { pegado: true }),
        ...bloquesTeoria(`${id}-es`, t.texto),
        ...(t.ejemplos.length
          ? t.ejemplos.map((x, j) =>
              b(
                `${id}-e${j}`,
                <div className="hp-fila v2">
                  <b>{x.es}</b>
                  <Zh>{x.zh}</Zh>
                </div>,
                { grupo: { id: `${id}-ej`, clase: "tabla ejemplos" } },
              ),
            )
          : []),
        ...(opciones.zh && t.textoZh
          ? parrafosDe(t.textoZh).map((x, j) =>
              b(
                `${id}-z${j}`,
                <p className="hp-zh hp-teozh" lang="zh-CN">
                  {sinAdorno(x)}
                </p>,
              ),
            )
          : []),
      ]),
    });
  });
  if (c.vocabulario.length)
    u.push({
      id: `${gid}-voc`,
      titulo: "Vocabulario",
      flujo: true,
      bloques: [
        b(`${gid}-voc-c`, <CabSeccion sello="词" titulo="Vocabulario" zh="词汇" />, { pegado: true }),
        ...c.vocabulario.map((v, i) =>
          b(
            `${gid}-voc-${i}`,
            <div className="hp-fila v4">
              <b>{v.es}</b>
              <Zh>{v.zh}</Zh>
              <span>{v.ejemplo}</span>
              <i className="hp-check" />
            </div>,
            {
              grupo: {
                id: `${gid}-voc-g`,
                clase: "tabla",
                cab: (
                  <div className="hp-fila v4 cab">
                    <span>Español</span>
                    <Zh>中文</Zh>
                    <span>Ejemplo</span>
                    <span>Lo sé</span>
                  </div>
                ),
              },
            },
          ),
        ),
      ],
    });
  c.dialogos.forEach((d, i) => {
    const id = `${gid}-dia${i}`;
    u.push({
      id,
      titulo: d.titulo,
      flujo: true,
      bloques: [
        b(`${id}-c`, <CabSeccion sello="话" titulo={d.titulo || "Diálogo"} zh={d.tituloZh || "对话"} />, { pegado: true }),
        ...d.lineas.map((l, j) =>
          b(
            `${id}-${j}`,
            <p className="hp-turno">
              <b>{l.quien}</b>
              <span>
                {l.texto}
                <Zh bloque>{l.zh}</Zh>
              </span>
            </p>,
            { grupo: { id: `${id}-g`, clase: "guion" } },
          ),
        ),
      ],
    });
  });
  if (c.frases.length || c.errores.length)
    u.push({
      id: `${gid}-fra`,
      titulo: "Frases útiles y errores típicos",
      flujo: true,
      bloques: [
        b(`${gid}-fra-c`, <CabSeccion sello="句" titulo="Frases útiles y errores típicos" zh="常用句与常见错误" />, { pegado: true }),
        ...c.frases.map((f, i) =>
          b(
            `${gid}-fra-${i}`,
            <div className="hp-fila v2">
              <b>{f.es}</b>
              <Zh>{f.zh}</Zh>
            </div>,
            { grupo: { id: `${gid}-fra-g`, clase: "tabla" } },
          ),
        ),
        ...c.errores.map((x, i) =>
          b(
            `${gid}-err-${i}`,
            <div className="hp-error">
              <p>
                <s>{x.mal}</s> <b>{x.bien}</b>
              </p>
              <Zh bloque>{x.zh}</Zh>
            </div>,
          ),
        ),
      ],
    });

  if (opciones.ejercicios || opciones.deberes) {
    let n = 0;
    c.ejercicios.forEach((e, i) => {
      const id = `${gid}-ej${i}`;
      const cuantos = e.items?.length || e.izquierda?.length || e.lineas?.filter((l) => l.solucion).length || 0;
      n++;
      const largo = tituloLargo(e.titulo);
      u.push({
        id,
        ejercicio: true,
        grupo: gid,
        titulo: largo ? "Completa el diálogo" : e.titulo,
        tituloZh: largo ? "完成对话" : e.tituloZh,
        etiqueta: `Ejercicio ${n}`,
        detalle: `${cuantos} ${cuantos === 1 ? "apartado" : "apartados"} · ${cuantos}题`,
        bloques: [
          b(`${id}-c`, <CabEjercicio id={id} numero={n} titulo={largo ? "Completa el diálogo" : e.titulo} zh={largo ? "完成对话" : e.tituloZh} origen={ORIGEN(c)} meta={cuantos ? <>{cuantos} {cuantos === 1 ? "apartado" : "apartados"} <Zh>{cuantos}题</Zh></> : null} />, { pegado: true }),
          ...(largo ? [b(`${id}-in`, <div className="hp-instr">{!/[\u4e00-\u9fff]/.test(e.titulo) && <p>{e.titulo}</p>}<Zh bloque>{e.tituloZh || e.titulo}</Zh></div>, { pegado: true })] : []),
          ...bloquesEjercicio(id, e, opciones),
        ],
      });
    });
    if (c.abiertas.length) {
      const id = `${gid}-abi`;
      n++;
      u.push({
        id,
        ejercicio: true,
        grupo: gid,
        titulo: "Habla y escribe",
        tituloZh: "说一说，写一写",
        etiqueta: `Ejercicio ${n}`,
        detalle: `${c.abiertas.length} ${c.abiertas.length === 1 ? "pregunta abierta" : "preguntas abiertas"} · ${c.abiertas.length}题`,
        bloques: [
          b(`${id}-c`, <CabEjercicio id={id} numero={n} titulo="Habla y escribe" zh="说一说，写一写" origen={ORIGEN(c)} />, { pegado: true }),
          ...c.abiertas.map((p, i) =>
            b(
              `${id}-${i}`,
              <div className="hp-pregunta g">
                <b className="hp-num">{i + 1}</b>
                <div>
                  <p className="hp-q">{p.es}</p>
                  <Zh bloque>{p.zh}</Zh>
                  {p.ayuda && (
                    <small className="hp-pista">
                      Ayuda <Zh>提示</Zh>: {p.ayuda}
                    </small>
                  )}
                  {opciones.lineas && <Lineas n={6} />}
                </div>
              </div>,
              { item: true },
            ),
          ),
        ],
      });
    }
  }
  return u;
}

function Indice({ doc }) {
  const { paginaDe } = React.useContext(Hoja);
  const filas = doc.clases.map((c) => ({ id: `c${c.n}`, titulo: c.titulo, zh: c.tituloZh, n: `Clase ${c.n}`, pal: c.vocabulario.length, ej: c.ejercicios.length + (c.abiertas.length ? 1 : 0), min: c.minutos }));
  return (
    <table className="hp-indice">
      <thead>
        <tr>
          <th>
            Clase <Zh>课</Zh>
          </th>
          <th>
            Palabras <Zh>词汇</Zh>
          </th>
          <th>
            Ejercicios <Zh>练习</Zh>
          </th>
          <th>
            Tiempo <Zh>时间</Zh>
          </th>
          <th>
            Página <Zh>页</Zh>
          </th>
        </tr>
      </thead>
      <tbody>
        {filas.map((f) => (
          <tr key={f.id}>
            <td>
              <b>
                {f.n} · {f.titulo}
              </b>
              <Zh bloque>{f.zh}</Zh>
            </td>
            <td>{f.pal}</td>
            <td>{f.ej}</td>
            <td>{f.min} min</td>
            <td>
              <b>{paginaDe?.get(f.id) || "—"}</b>
            </td>
          </tr>
        ))}
        {paginaDe?.get("fin") && (
          <tr>
            <td>
              <b>Para terminar</b>
              <Zh bloque>单元收尾</Zh>
            </td>
            <td>—</td>
            <td>—</td>
            <td>—</td>
            <td>
              <b>{paginaDe.get("fin")}</b>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function TituloSolucion({ id, children }) {
  const { numeros } = React.useContext(Hoja);
  const n = numeros?.get(id);
  return (
    <h4>
      {n && <b className="hp-solnum">{n}</b>}
      {children}
    </h4>
  );
}
const listaSol = (id, soluciones) =>
  soluciones.map((x, j) =>
    b(
      `${id}-${j}`,
      <p className="hp-soldet">
        <b>{j + 1}</b> {x}
      </p>,
    ),
  );

export function libroCuaderno(doc, opciones) {
  const conEj = opciones.ejercicios || opciones.deberes;
  const grupos = doc.clases.map((c) => ({
    id: `c${c.n}`,
    etiqueta: `Clase ${c.n} · ${c.titulo}`,
    etiquetaZh: c.tituloZh,
    apertura: {
      id: `c${c.n}`,
      titulo: `Clase ${c.n}`,
      apertura: true,
      bloques: [
        b(
          `c${c.n}-ap`,
          <Apertura
            sello={cifraZh(c.n)}
            sobre={`Unidad ${doc.numero} · Clase ${c.n}${doc.totalClases > 1 ? ` de ${doc.totalClases}` : ""}`}
            titulo={c.titulo}
            zh={c.tituloZh}
            datos={[
              [c.minutos, "minutos"],
              [c.vocabulario.length, "palabras"],
            ].filter((x) => x[0])}
          />,
          { pegado: Boolean(c.objetivo) },
        ),
        ...(c.objetivo
          ? [
              b(
                `c${c.n}-obj`,
                <div className="hp-apinstr">
                  <p>
                    <b>Objetivo</b> {c.objetivo.es}
                  </p>
                  <Zh bloque>{c.objetivo.zh}</Zh>
                </div>,
              ),
            ]
          : []),
      ],
    },
    unidades: unidadesClase(c, doc, opciones),
  }));

  // Cierre: lectura, cultura, reto y autoevaluación
  const fin = [];
  let n = 0;
  const l = doc.lectura;
  if (l) {
    n++;
    const conPreguntas = conEj && l.preguntas.length > 0;
    fin.push({
      id: "fin-lec",
      ejercicio: conPreguntas,
      grupo: "fin",
      titulo: l.titulo || "Lectura",
      tituloZh: l.tituloZh,
      etiqueta: "Lectura",
      detalle: `${l.preguntas.length} preguntas · ${l.preguntas.length}题`,
      bloques: cerrar([
        b("fin-lec-c", <CabEjercicio id="fin-lec" numero={n} titulo={l.titulo || "Lectura"} zh={l.tituloZh || "阅读"} origen={<>Lectura <Zh>阅读</Zh></>} meta={conPreguntas && <>{l.preguntas.length} preguntas <Zh>{l.preguntas.length}题</Zh></>} />, { pegado: true }),
        ...parrafosDe(l.texto).map((p, i) => b(`fin-lec-${i}`, <p>{p}</p>, { grupo: { id: "fin-lec-g", clase: "lectura" } })),
        ...(conPreguntas
          ? l.preguntas.map((x, i) =>
              b(
                `fin-lec-q${i}`,
                <div className="hp-pregunta">
                  <b className="hp-num">{i + 1}</b>
                  <div>
                    <p className="hp-q">{x.enunciado}</p>
                    <Zh bloque>{x.zh}</Zh>
                    <Opciones opciones={x.opciones.map((texto, j) => ({ letra: LETRAS[j], texto }))} />
                  </div>
                </div>,
                { item: true },
              ),
            )
          : []),
      ]),
    });
  }
  if (doc.cultura)
    fin.push({
      id: "fin-cul",
      titulo: doc.cultura.titulo || "Cultura",
      flujo: true,
      bloques: cerrar([
        b("fin-cul-c", <CabSeccion sello="文" titulo={doc.cultura.titulo || "Cultura"} zh={doc.cultura.tituloZh || "文化"} />, { pegado: true }),
        ...parrafosDe(doc.cultura.texto).map((x, i) => b(`fin-cul-${i}`, <p className="hp-teo">{x}</p>)),
        ...(opciones.zh ? parrafosDe(doc.cultura.textoZh).map((x, i) => b(`fin-cul-z${i}`, <p className="hp-zh hp-teozh" lang="zh-CN">{x}</p>)) : []),
      ]),
    });
  if (doc.reto) {
    n++;
    fin.push({
      id: "fin-reto",
      ejercicio: true,
      grupo: "fin",
      titulo: "Reto final",
      tituloZh: "终极挑战",
      etiqueta: "Reto",
      detalle: "Escritura · 写作",
      bloques: [
        b("fin-reto-c", <CabEjercicio id="fin-reto" numero={n} titulo="Reto final" zh="终极挑战" origen={`Unidad ${doc.numero}`} />, { pegado: true }),
        b("fin-reto-i", <div className="hp-instr grande"><p>{doc.reto.es}</p><Zh bloque>{doc.reto.zh}</Zh></div>, { pegado: opciones.lineas }),
        ...(opciones.lineas ? [b("fin-reto-f", <Folio lineas={17} />)] : []),
      ],
    });
  }
  if (doc.objetivos.length)
    fin.push({
      id: "fin-auto",
      titulo: "Autoevaluación",
      flujo: true,
      bloques: [
        b("fin-auto-c", <CabSeccion sello="省" titulo="Autoevaluación" zh="自我评价" />, { pegado: true }),
        ...doc.objetivos.map((o, i) =>
          b(
            `fin-auto-${i}`,
            <div className="hp-fila auto">
              <span>
                {o.es}
                <Zh bloque>{o.zh}</Zh>
              </span>
              <i className="hp-check" />
              <i className="hp-check" />
              <i className="hp-check" />
            </div>,
            {
              grupo: {
                id: "fin-auto-g",
                clase: "tabla",
                cab: (
                  <div className="hp-fila auto cab">
                    <span>Al terminar, puedo…</span>
                    <span>
                      Todavía no <Zh>还不会</Zh>
                    </span>
                    <span>
                      Casi <Zh>差不多</Zh>
                    </span>
                    <span>
                      Sí <Zh>会了</Zh>
                    </span>
                  </div>
                ),
              },
            },
          ),
        ),
      ],
    });
  if (fin.length)
    grupos.push({
      id: "fin",
      etiqueta: "Para terminar",
      etiquetaZh: "单元收尾",
      apertura: {
        id: "fin",
        titulo: "Para terminar",
        apertura: true,
        bloques: [b("fin-ap", <Apertura sello="终" sobre={`Unidad ${doc.numero}`} titulo="Para terminar" zh="单元收尾" />)],
      },
      unidades: fin,
    });

  const soluciones = [
    ...doc.clases.flatMap((c) =>
      c.ejercicios.map((e, i) => {
        const id = `s-c${c.n}-${i}`;
        const largo = tituloLargo(e.titulo);
        const sol = e.tipo === "emparejar" ? [] : e.tipo === "dialogo" ? e.lineas.filter((x) => x.solucion).map((x) => x.solucion) : e.items.map((x) => x.solucion);
        return {
          unidad: `c${c.n}-ej${i}`,
          bloques: [
            b(`${id}-t`, <TituloSolucion id={`c${c.n}-ej${i}`}>Clase {c.n} · {i + 1}. {largo ? "Completa el diálogo" : e.titulo}</TituloSolucion>, { pegado: true }),
            ...(e.tipo === "emparejar" ? [b(`${id}-p`, <p className="hp-solpar" translate="no">{e.solucion}</p>)] : listaSol(id, sol)),
          ],
        };
      }),
    ),
    ...(l?.preguntas.length ? [{ unidad: "fin-lec", bloques: [b("s-lec-t", <TituloSolucion id="fin-lec">Lectura · {l.titulo}</TituloSolucion>, { pegado: true }), ...listaSol("s-lec", l.preguntas.map((x) => x.solucion))] }] : []),
  ];

  const palabras = doc.clases.reduce((a, c) => a + c.vocabulario.length, 0);
  return {
    nivel: doc.nivel,
    nombre: `Unidad ${doc.numero}${doc.unaClase ? ` · Clase ${doc.clases[0].n}` : ""} · ${doc.titulo}`,
    corto: `${doc.nivel ? `${doc.nivel} · ` : ""}Unidad ${doc.numero}`,
    titulo: `Unidad ${doc.numero} · ${doc.titulo}`,
    deberes: `Deberes · Unidad ${doc.numero}`,
    portada: {
      tipo: doc.unaClase ? `Cuaderno de la clase ${doc.clases[0].n}` : "Cuaderno de la unidad",
      tipoZh: doc.unaClase ? `第${doc.clases[0].n}课学习册` : "单元学习册",
      nivel: doc.nivel,
      rotulo: doc.unaClase && doc.clases[0].tituloZh ? doc.clases[0].tituloZh : doc.tituloZh || "单元学习册",
      titulo: doc.titulo,
      subtitulo: doc.unaClase ? doc.clases[0].titulo : doc.subtitulo,
      sello: doc.numero,
      datos: [`Unidad ${doc.numero}`, `${doc.clases.length} ${doc.clases.length === 1 ? "clase" : "clases"}`, `${palabras} palabras`].join(" · "),
    },
    indice: {
      id: "indice",
      titulo: "Contenido",
      salto: true,
      bloques: [
        b("ind-cab", <CabSeccion sello="目" titulo="Contenido" zh="目录" />, { pegado: true }),
        b("ind-tabla", <Indice doc={doc} />),
        ...(doc.objetivos.length
          ? [
              b("ind-obj-c", <CabSeccion sello="标" titulo="Al terminar, podré…" zh="学完以后，我能……" />, { pegado: true }),
              ...doc.objetivos.map((o, i) =>
                b(
                  `ind-obj-${i}`,
                  <div className="hp-objetivo">
                    <i className="hp-check" />
                    <p>
                      {o.es}
                      <Zh bloque>{o.zh}</Zh>
                    </p>
                  </div>,
                ),
              ),
            ]
          : []),
        ...(doc.parada
          ? [
              b(
                "ind-par",
                <p className="hp-util">
                  <b>
                    Parada del viaje <Zh>旅程站点</Zh>
                  </b>{" "}
                  {doc.parada.ciudad} · {doc.parada.lugar} <Zh>{doc.parada.ciudadZh} · {doc.parada.lugarZh}</Zh>
                </p>,
              ),
            ]
          : []),
      ],
    },
    grupos,
    finales: [],
    soluciones,
  };
}
