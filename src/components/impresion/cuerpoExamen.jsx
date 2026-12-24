import * as React from "react";
import { Zh, conHuecos, parrafosDe, Lineas, Folio, Apertura, CabEjercicio, CabSeccion, Opciones, Hoja, Sello, cifraZh } from "./papel.jsx";

// Examen (documento de modeloImpresion.js) → libro de unidades y bloques que reparte paginador.js

const SELLO_PRUEBA = { lectura: "读", auditiva: "听", escrita: "写", oral: "说", uso: "语" };
const b = (id, el, extra) => ({ id, el, ...extra });
// Un texto es una sola pieza: solo se corta, entre párrafos, si no cabe en una página
const texto = (id, titulo, cuerpo, clase = "lectura") => {
  // Los textos largos de B1 y B2 van en letra algo menor: caben enteros y sus preguntas quedan en la página de enfrente
  const grupo = { id, clase: clase === "lectura" && String(cuerpo).length > 1700 ? `lectura densa ${String(cuerpo).length > 2250 ? "mucho" : ""}` : clase };
  return [
    ...(titulo ? [b(`${id}-t`, <h4>{titulo}</h4>, { grupo, pegado: true })] : []),
    ...parrafosDe(cuerpo).map((p, i) => b(`${id}-${i}`, <p>{conHuecos(p)}</p>, { grupo })),
  ].map((x, i, l) => (i === l.length - 1 ? { ...x, pegado: false } : x));
};

// «______» sin numerar: si las preguntas son «Hueco 1, Hueco 2…» y hay tantas como huecos, cada uno lleva su número
function numerarHuecos(cuerpo, preguntas = []) {
  const nums = preguntas.map((p) => /^Hueco (\d+)/i.exec(p.enunciado || "")?.[1]);
  const huecos = String(cuerpo || "").match(/_{2,}/g) || [];
  if (!huecos.length || huecos.length !== nums.length || nums.some((n) => !n)) return cuerpo;
  let i = 0;
  return cuerpo.replace(/_{2,}/g, () => `[${nums[i++]}]`);
}

function Pregunta({ p }) {
  const num = <b className="hp-num">{p.num}</b>;
  if (p.modo === "letra")
    return (
      <div className="hp-pregunta letra">
        {num}
        <div>
          <p className="hp-q">{conHuecos(p.enunciado)}</p>
          <Zh bloque>{p.enunciadoZh}</Zh>
        </div>
        <i className="hp-caja" />
      </div>
    );
  return (
    <div className="hp-pregunta">
      {num}
      <div>
        {p.texto && (
          <div className="hp-breve">
            {p.texto.titulo && <b>{p.texto.titulo}</b>}
            {parrafosDe(p.texto.texto).map((x, i) => (
              <p key={i}>{conHuecos(x)}</p>
            ))}
          </div>
        )}
        <p className="hp-q">{conHuecos(p.enunciado)}</p>
        <Zh bloque>{p.enunciadoZh}</Zh>
        {p.modo === "escribir" ? (
          <>
            {p.pista && (
              <small className="hp-pista">
                Pista <Zh>提示</Zh>: {p.pista}
              </small>
            )}
            <Lineas n={1} />
          </>
        ) : (
          <Opciones opciones={p.opciones || []} />
        )}
      </div>
    </div>
  );
}

function Guia({ titulo, zh, puntos }) {
  return (
    <div className="hp-guia">
      <b>
        {titulo} <Zh>{zh}</Zh>
      </b>
      <ul>
        {puntos.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

function bloquesEscritura(id, e, opciones) {
  const fichas = [
    ["Situación", "情境", e.situacion],
    ["Destinatario", "收件人", e.destinatario],
    ["Propósito", "目的", e.proposito],
  ].filter((x) => x[2]);
  const extension = e.extension || (e.min ? `${e.min}–${e.max} palabras` : "");
  return [
    ...(fichas.length
      ? [
          b(
            `${id}-ficha`,
            <dl className="hp-ficha">
              {fichas.map(([es, zh, v]) => (
                <React.Fragment key={es}>
                  <dt>
                    {es} <Zh>{zh}</Zh>
                  </dt>
                  <dd>{v}</dd>
                </React.Fragment>
              ))}
            </dl>,
          ),
        ]
      : []),
    ...(e.material ? texto(`${id}-mat`, "", e.material, "documento") : []),
    ...(e.puntosGuia?.length ? [b(`${id}-guia`, <Guia titulo="En su texto debe" zh="写作要点" puntos={e.puntosGuia} />)] : []),
    ...(e.conectores?.length
      ? [
          b(
            `${id}-con`,
            <p className="hp-util">
              <b>
                Conectores útiles <Zh>常用连接词</Zh>
              </b>{" "}
              {e.conectores.join(" · ")}
            </p>,
          ),
        ]
      : []),
    ...(opciones.lineas
      ? [b(`${id}-folio`, <Folio lineas={Math.min(23, e.lineas || 12)} extension={extension} />)]
      : extension
        ? [
            b(
              `${id}-ext`,
              <p className="hp-util">
                <b>
                  Extensión <Zh>字数</Zh>
                </b>{" "}
                {extension}
              </p>,
            ),
          ]
        : []),
  ];
}

function bloquesOral(id, o, opciones) {
  return [
    ...(o.tiempo || o.situacion
      ? [
          b(
            `${id}-sit`,
            <dl className="hp-ficha">
              {o.tiempo && (
                <>
                  <dt>
                    Duración <Zh>时长</Zh>
                  </dt>
                  <dd>{o.tiempo}</dd>
                </>
              )}
              {o.situacion && (
                <>
                  <dt>
                    Situación <Zh>情境</Zh>
                  </dt>
                  <dd>{o.situacion}</dd>
                </>
              )}
            </dl>,
          ),
        ]
      : []),
    ...(o.lamina ? texto(`${id}-lam`, <>Lámina del candidato <Zh>考生任务卡</Zh></>, o.lamina, "documento") : []),
    ...(o.escena
      ? [
          b(
            `${id}-esc`,
            <p className="hp-util">
              <b>
                Fotografía <Zh>图片</Zh>
              </b>{" "}
              {o.escena}
            </p>,
          ),
        ]
      : []),
    ...(o.opciones?.length ? listaLetras(`${id}-op`, o.opciones.map((x, i) => ({ letra: String.fromCharCode(65 + i), texto: x }))) : []),
    ...(o.puntosGuia?.length ? [b(`${id}-guia`, <Guia titulo="Puntos para hablar" zh="口语要点" puntos={o.puntosGuia} />)] : []),
    ...(o.conectores?.length
      ? [
          b(
            `${id}-con`,
            <p className="hp-util">
              <b>
                Expresiones útiles <Zh>常用表达</Zh>
              </b>{" "}
              {o.conectores.join(" · ")}
            </p>,
          ),
        ]
      : []),
    ...(o.preguntasEntrevistador || []).map((q, i) =>
      b(
        `${id}-q${i}`,
        <div className="hp-pregunta">
          <b className="hp-num">{i + 1}</b>
          <div>
            <p className="hp-q">{q.pregunta}</p>
            {q.ayuda && <small className="hp-pista">{q.ayuda}</small>}
            {q.frases?.length > 0 && <p className="hp-frase">{q.frases.join(" · ")}</p>}
          </div>
        </div>,
        { item: true },
      ),
    ),
    ...(opciones.lineas
      ? [
          b(
            `${id}-notas`,
            <div className="hp-notas">
              <b>
                Notas para preparar <Zh>准备笔记</Zh>
              </b>
              <Lineas n={o.notas || 5} />
            </div>,
            { relevo: true },
          ),
        ]
      : []),
  ];
}

function listaLetras(id, lista) {
  const grupo = { id, clase: "lista-letras" };
  return [
    b(
      `${id}-t`,
      <h4>
        Opciones <Zh>选项</Zh>
      </h4>,
      { grupo, pegado: true },
    ),
    ...lista.map((x) =>
      b(
        `${id}-${x.letra}`,
        <p className="hp-letra-fila">
          <b className="hp-letra">{x.letra}</b>
          <span>
            {x.titulo && <strong>{x.titulo} </strong>}
            {x.texto}
          </span>
        </p>,
        { grupo },
      ),
    ),
  ].map((x, i, l) => (i === l.length - 1 ? { ...x, pegado: false } : x));
}

function unidadTarea(t, k, prueba, i, opciones) {
  const id = `p${i + 1}t${k + 1}`;
  const nPreg = t.preguntas?.length || 0;
  const audio = t.audio || prueba.audio;
  const instr = t.instrucciones || t.instruccionesZh;
  const cuerpo = [
    ...(t.textos || []).flatMap((x, j) => [
      ...texto(`${id}-tx${j}`, x.titulo && x.titulo !== t.titulo ? x.titulo : "", numerarHuecos(x.texto, t.preguntas)),
      ...(opciones.zh && x.textoZh ? texto(`${id}-tz${j}`, "", x.textoZh, "lectura zh") : []),
    ]),
    ...(t.bloques || []).map((x) =>
      b(
        `${id}-b${x.letra}`,
        <div className={`hp-anuncio ${x.texto.length > 600 ? "denso" : ""}`}>
          <b className="hp-letra">{x.letra}</b>
          <div>
            {x.titulo && <b>{x.titulo}</b>}
            {parrafosDe(x.texto).map((p, j) => (
              <p key={j}>{conHuecos(p)}</p>
            ))}
          </div>
        </div>,
      ),
    ),
    ...(t.listaOpciones?.length ? listaLetras(`${id}-lo`, t.listaOpciones) : []),
    ...(t.sinOpciones
      ? [
          b(
            `${id}-so`,
            <p className="hp-util">
              Este modelo no incluye el texto de las opciones: responda después de escuchar el audio. <Zh>本卷缺少各选项的文字，请听录音后作答。</Zh>
            </p>,
            { pegado: true },
          ),
        ]
      : []),
    ...(t.preguntas || []).map((p) => b(`${id}-q${p.num}`, <Pregunta p={p} />, { item: true })),
    ...(t.escritura ? bloquesEscritura(id, t.escritura, opciones) : []),
    ...(t.oral ? bloquesOral(id, t.oral, opciones) : []),
  ];
  return {
    id,
    ejercicio: true,
    titulo: t.titulo || prueba.nombre,
    tituloZh: t.tituloZh,
    etiqueta: `Tarea ${k + 1}`,
    detalle: nPreg ? `${nPreg} ${nPreg === 1 ? "pregunta" : "preguntas"} · ${nPreg}题` : t.escritura ? "Escritura · 写作" : "Oral · 口语",
    notas: t.escritura ? ["Plan y borrador", "提纲与草稿"] : t.oral ? ["Notas para preparar", "准备笔记"] : undefined,
    bloques: [
      b(
        `${id}-cab`,
        <CabEjercicio
          id={id}
          numero={k + 1}
          titulo={t.titulo || `Tarea ${k + 1}`}
          zh={t.tituloZh}
          origen={
            <>
              {prueba.nombre} · Tarea {k + 1} <Zh>任务{cifraZh(k + 1)}</Zh>
            </>
          }
          meta={
            nPreg > 0 && (
              <>
                {nPreg} {nPreg === 1 ? "pregunta" : "preguntas"} <Zh>{nPreg}题</Zh>
              </>
            )
          }
        />,
        { pegado: true },
      ),
      ...(instr
        ? [
            b(
              `${id}-ins`,
              <div className="hp-instr">
                {audio && (
                  <span className="hp-audio">
                    Con audio <Zh>配录音</Zh>
                  </span>
                )}
                {parrafosDe(t.instrucciones).map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
                <Zh bloque>{t.instruccionesZh}</Zh>
              </div>,
              { pegado: cuerpo.length > 0 },
            ),
          ]
        : []),
      ...cuerpo,
    ],
  };
}

function bloquesSolucion(p, i, t, k) {
  const id = `s-p${i + 1}t${k + 1}`;
  const modelo = t.escritura?.modelo || t.oral?.modelo;
  if (!t.preguntas?.length && !modelo) return [];
  const Cab = () => {
    const { numeros } = React.useContext(Hoja);
    const n = numeros?.get(`p${i + 1}t${k + 1}`);
    return (
      <h4>
        {n && <b className="hp-solnum">{n}</b>}
        {p.nombre} · Tarea {k + 1}
      </h4>
    );
  };
  return [
    b(`${id}-t`, <Cab />, { pegado: true }),
    ...(t.preguntas?.length
      ? [
          b(
            `${id}-c`,
            <div className="hp-claves">
              {t.preguntas.map((q) => (
                <span key={q.num} className={String(q.correcta).length > 2 ? "ancha" : ""}>
                  {q.num} <b>{q.correcta}</b>
                </span>
              ))}
            </div>,
          ),
          ...t.preguntas
            .filter((q) => q.explicacion || (q.respuesta && q.modo === "opcion"))
            .map((q) =>
              b(
                `${id}-${q.num}`,
                <p className="hp-soldet">
                  <b>
                    {q.num} {q.correcta}
                  </b>{" "}
                  {q.respuesta && q.modo === "opcion" ? <strong>{q.respuesta.replace(/[.。]+$/, "")}. </strong> : null}
                  {q.explicacion}
                </p>,
              ),
            ),
        ]
      : []),
    ...(modelo
      ? [
          b(
            `${id}-mt`,
            <p className="hp-soldet">
              <strong>Modelo de respuesta</strong> <Zh>参考范文</Zh>
            </p>,
            { pegado: true },
          ),
          ...parrafosDe(modelo).map((x, j) => b(`${id}-m${j}`, <p className="hp-solmod">{x}</p>)),
        ]
      : []),
  ];
}

function unidadHojaRespuestas(doc) {
  const pruebas = doc.pruebas.map((p, i) => ({ p, i, tareas: p.tareas.map((t, k) => ({ t, k })).filter(({ t }) => t.preguntas?.length) })).filter((x) => x.tareas.length);
  if (!pruebas.length) return null;
  return {
    id: "hoja",
    titulo: "Hoja de respuestas",
    salto: true,
    notas: ["Observaciones", "备注"],
    bloques: [
      b(
        "hoja-cab",
        <div className="hp-hr-cab">
          <Sello>答</Sello>
          <h3>
            Hoja de respuestas <Zh cali>答题卡</Zh>
          </h3>
          <span>
            Rellene el círculo <Zh>请涂满圆圈</Zh> <b className="hp-letra llena">A</b>
          </span>
        </div>,
        { pegado: true },
      ),
      ...pruebas.flatMap(({ p, i, tareas }) => [
        b(
          `hoja-p${i}`,
          <h4 className="hp-hr-prueba">
            {p.nombre} <Zh>{p.nombreZh}</Zh>
          </h4>,
          { pegado: true },
        ),
        ...tareas.map(({ t, k }) =>
          b(
            `hoja-p${i}t${k}`,
            <div className="hp-hr-tarea">
              <b>Tarea {k + 1}</b>
              <div className={t.preguntas.some((q) => q.modo === "escribir") ? "anchas" : (t.preguntas[0].opciones || []).length > 5 ? "medias" : ""}>
                {t.preguntas.map((q) => (
                  <span key={q.num}>
                    <em>{q.num}</em>
                    {q.modo === "escribir" ? <i className="hp-hr-raya" /> : q.modo === "letra" && q.opciones.length > 6 ? <i className="hp-caja" /> : (q.opciones || []).map((o) => <b key={o.letra} className="hp-letra">{o.letra}</b>)}
                  </span>
                ))}
              </div>
            </div>,
          ),
        ),
      ]),
      b(
        "hoja-nota",
        <table className="hp-notas-tabla">
          <tbody>
            <tr>
              <th>
                Puntuación <Zh>得分</Zh>
              </th>
              {doc.pruebas.map((p, i) => (
                <td key={i}>
                  <small>{p.nombre}</small>/ {p.puntos ?? "—"}
                </td>
              ))}
              <td>
                <small>Total</small>/ {doc.puntosTotal || 100}
              </td>
            </tr>
          </tbody>
        </table>,
      ),
    ],
  };
}

function Indice({ doc, grupos }) {
  const { paginaDe } = React.useContext(Hoja);
  const preguntas = (p) => p.tareas.reduce((a, t) => a + (t.preguntas?.length || 0), 0);
  return (
    <table className="hp-indice">
      <thead>
        <tr>
          <th>
            Prueba <Zh>部分</Zh>
          </th>
          <th>
            Tareas <Zh>任务</Zh>
          </th>
          <th>
            Preguntas <Zh>题数</Zh>
          </th>
          <th>
            Tiempo <Zh>时间</Zh>
          </th>
          <th>
            Puntos <Zh>分值</Zh>
          </th>
          <th>
            Página <Zh>页</Zh>
          </th>
        </tr>
      </thead>
      <tbody>
        {doc.pruebas.map((p, i) => (
          <tr key={i}>
            <td>
              <b>{p.nombre}</b>
              <Zh bloque>{p.nombreZh}</Zh>
            </td>
            <td>{p.tareas.length}</td>
            <td>{preguntas(p) || "—"}</td>
            <td>{p.minutos ? `${p.minutos} min` : "—"}</td>
            <td>{p.puntos ?? "—"}</td>
            <td>
              <b>{paginaDe?.get(grupos[i]) || "—"}</b>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function libroExamen(doc, opciones) {
  const grupos = doc.pruebas.map((p, i) => {
    const gid = `p${i + 1}`;
    return {
      id: gid,
      etiqueta: p.nombre,
      etiquetaZh: p.nombreZh,
      apertura: {
        id: gid,
        titulo: p.nombre,
        apertura: true,
        bloques: [
          b(
            `${gid}-ap`,
            <Apertura
              sello={SELLO_PRUEBA[p.clave] || "考"}
              sobre={`Prueba ${i + 1} de ${doc.pruebas.length}`}
              titulo={p.nombre}
              zh={p.nombreZh}
              datos={[
                [p.minutos, "minutos"],
                [p.preparacion, "min de preparación"],
                [p.puntos, "puntos"],
              ].filter((x) => x[0])}
            />,
            { pegado: true },
          ),
          b(
            `${gid}-api`,
            <div className="hp-apinstr">
              <p>{p.instrucciones}</p>
              <Zh bloque>{p.instruccionesZh}</Zh>
            </div>,
          ),
        ],
        extra: b(
          `${gid}-apx`,
          <ol className="hp-aptareas">
            {p.tareas.map((t, k) => (
              <li key={k}>
                <b>Tarea {k + 1}</b> <span>{t.titulo}</span>
                <em>{t.preguntas?.length ? `${t.preguntas.length} preguntas` : ""}</em>
              </li>
            ))}
          </ol>,
        ),
      },
      unidades: p.tareas.map((t, k) => ({ ...unidadTarea(t, k, p, i, opciones), grupo: gid })),
    };
  });

  const finales = [];
  if (doc.vocabulario?.length)
    finales.push({
      id: "vocab",
      titulo: "Vocabulario del tema",
      salto: true,
      bloques: [
        b("vocab-cab", <CabSeccion sello="词" titulo="Vocabulario del tema" zh="主题词汇" />, { pegado: true }),
        ...doc.vocabulario.map((v, i) =>
          b(
            `vocab-${i}`,
            <div className="hp-fila v3">
              <b>{v.es}</b>
              <Zh>{v.zh}</Zh>
              <span>
                {v.def} {v.ej && <em>«{v.ej}»</em>}
              </span>
            </div>,
            { grupo: { id: "vocab-g", clase: "tabla" } },
          ),
        ),
      ],
    });
  if (opciones.transcripciones) {
    const con = doc.pruebas.flatMap((p, i) => p.tareas.map((t, k) => ({ p, i, t, k })).filter((x) => x.t.transcripcion));
    con.forEach(({ t, i, k }, j) =>
      finales.push({
        id: `tr${i}-${k}`,
        titulo: "Transcripciones de los audios",
        salto: j === 0,
        flujo: true,
        bloques: [
          b(`tr${i}-${k}-c`, <CabSeccion sello="听" titulo={`Transcripción · Tarea ${k + 1}`} zh="听力原文" />, { pegado: true }),
          ...parrafosDe(t.transcripcion.replace(/\s+(?=Voz \d+:)/g, "\n")).map((x, m) => b(`tr${i}-${k}-${m}`, <p className={/^—.*—$/.test(x) ? "hp-transc audio" : "hp-transc"}>{x}</p>, { pegado: /^—.*—$/.test(x) })),
        ],
      }),
    );
  }
  const hoja = opciones.hoja ? unidadHojaRespuestas(doc) : null;
  if (hoja) finales.push(hoja);

  const nombre = `${doc.nivel ? `${doc.nivel} · ` : ""}${doc.titulo}`;
  return {
    nivel: doc.nivel,
    nombre,
    corto: doc.codigo || doc.titulo,
    titulo: doc.titulo,
    deberes: `Deberes · ${doc.titulo}`,
    agrupa: ["prueba", "部分"],
    portada: {
      tipo: doc.tipo,
      tipoZh: doc.tipoZh,
      nivel: doc.nivel,
      rotulo: { "Modelo de examen": "西班牙语模拟考试", "Simulacro de examen": "西班牙语模拟考试" }[doc.tipo] || doc.tipoZh,
      titulo: doc.titulo,
      subtitulo: "",
      sello: doc.sello,
      datos: [doc.codigo, doc.minutos ? `${doc.minutos} minutos` : "", `${doc.puntosTotal || 100} puntos`].filter(Boolean).join(" · "),
    },
    indice: {
      id: "indice",
      titulo: "Contenido",
      salto: true,
      bloques: [
        b("ind-cab", <CabSeccion sello="目" titulo="Contenido del examen" zh="目录" />, { pegado: true }),
        b("ind-tabla", <Indice doc={doc} grupos={grupos.map((g) => g.id)} />),
        b("ind-nc", <CabSeccion sello="须" titulo="Antes de empezar" zh="考试须知" />, { pegado: true }),
        b(
          "ind-normas",
          <div className="hp-normas">
            <ul>
              <li>No abra este cuadernillo hasta que se lo indiquen.</li>
              <li>Escriba con bolígrafo azul o negro y con letra clara.</li>
              {opciones.hoja && hoja && <li>Marque cada respuesta en la Hoja de respuestas: rellene el círculo entero.</li>}
              <li>{doc.criterio}</li>
            </ul>
            <ul className="hp-zh" lang="zh-CN">
              <li>听到指令后再打开试卷。</li>
              <li>请用蓝色或黑色笔书写，字迹清楚。</li>
              {opciones.hoja && hoja && <li>在答题卡上涂满对应的圆圈。</li>}
              <li>{doc.criterioZh}</li>
            </ul>
          </div>,
        ),
      ],
    },
    grupos,
    finales,
    soluciones: doc.pruebas.flatMap((p, i) => p.tareas.map((t, k) => ({ unidad: `p${i + 1}t${k + 1}`, bloques: bloquesSolucion(p, i, t, k) }))).filter((s) => s.bloques.length),
    notaSoluciones: [doc.criterio, doc.criterioZh],
  };
}
