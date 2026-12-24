// Tutor (#/tutor-voz) en ordenador y tableta: la conversación ocupa la pantalla y el Rey Mono, el nivel y los temas
// van en un panel estrecho (≥ 1024 px) o en una tira encima del chat (tableta vertical).
import * as React from "react";
import { MicIcon, SendIcon, Volume2Icon, PlusIcon } from "lucide-react";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { CuotaIA } from "../ui/CuotaIA.jsx";
import { Zh, useMedia } from "./comun.jsx";

export function TutorEscritorio({ level, cambiarNivel, niveles, temas, sugerencias, msgs, input, setInput, busy, talking, listening, listen, send, repetir, nueva, estado, vacia, agotada, videoRef, listaRef, errorDe }) {
  const conPanel = useMedia("(min-width: 1024px)");
  const campo = React.useRef(null);
  const [estadoEs, estadoZh] = estado[1].split(" · ");
  // El cuadro crece con el texto hasta seis líneas
  React.useEffect(() => {
    const c = campo.current;
    if (!c) return;
    c.style.height = "auto";
    c.style.height = `${Math.min(c.scrollHeight, 168)}px`;
  }, [input]);
  // Con ratón se puede escribir nada más entrar; en tableta no se abre el teclado sin pedirlo
  React.useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) campo.current?.focus({ preventScroll: true });
  }, []);

  const mono = (
    <div className={`v3p-mono ${talking ? "habla" : ""} ${busy ? "piensa" : ""} ${listening ? "escucha" : ""}`}>
      <span className="v3p-mono__marco">
        <video ref={videoRef} src="./video/tutor-mono.mp4" poster="./video/tutor-mono.jpg" muted loop playsInline autoPlay aria-hidden="true" />
      </span>
      <div>
        <b>Rey Mono</b>
        <span className={`v3p-mono__estado ${estado[0]}`} role="status" aria-live="polite">
          <i aria-hidden="true" /> {estadoEs} <Zh>{estadoZh}</Zh>
        </span>
      </div>
    </div>
  );
  const selector = (
    <div className="v3p-seg oscuro" role="group" aria-label="Tu nivel · 你的级别">
      {niveles.map((n) => (
        <button key={n} type="button" aria-pressed={level === n} onClick={() => cambiarNivel(n)}>
          {n}
        </button>
      ))}
    </div>
  );
  const listaTemas = (
    <ul className="v3p-temas" aria-label="Practica un tema · 选择话题">
      {temas.map(([emoji, es, zh, prompt]) => (
        <li key={es}>
          <button type="button" onClick={() => send(prompt)} disabled={busy || agotada}>
            <Emoji3D emoji={emoji} size={24} />
            <span>
              {es} <Zh>{zh}</Zh>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="v3p gm-no-adapt v3p-tutor">
      <aside className="v3p-tutor__lado" aria-label="Rey Mono · 西语老师">
        {mono}
        <div className="v3p-tutor__nivel">
          {conPanel && (
            <h2>
              Tu nivel <Zh>你的级别</Zh>
            </h2>
          )}
          {selector}
        </div>
        {conPanel && (
          <div className="v3p-tutor__temas">
            <h2>
              Practica un tema <Zh>选择话题</Zh>
            </h2>
            {listaTemas}
          </div>
        )}
        <CuotaIA variante="linea" className="v3p-tutor__cuota" />
      </aside>

      <section className="v3p-chat" aria-label="Conversación con Rey Mono · 对话">
        <header className="v3p-chat__cab">
          <h1>
            Tutor <Zh>西语老师</Zh>
          </h1>
          <button type="button" className="v3p-btn borde" onClick={nueva} disabled={vacia}>
            <PlusIcon size={18} aria-hidden="true" /> Nueva conversación <Zh>新对话</Zh>
          </button>
        </header>
        <div className="v3p-chat__msgs" ref={listaRef} aria-live="polite" tabIndex={0} role="log" aria-label="Mensajes · 消息">
          <div className="v3p-chat__col">
            {msgs.map((m, i) =>
              m.role === "error" ? (
                <React.Fragment key={i}>{errorDe(m)}</React.Fragment>
              ) : (
                <div key={i} className={`v3p-msg ${m.role}`}>
                  {m.role === "assistant" && <img src="./mono-face.webp" alt="" />}
                  <div className="v3p-msg__txt">
                    <span className="v3p-sr">{m.role === "assistant" ? "Rey Mono:" : "Tú:"}</span>
                    {m.content.split("\n").map((linea, k) => (
                      <p key={k} className={linea.startsWith("✏️") ? "fix" : ""}>
                        {linea}
                      </p>
                    ))}
                    {m.role === "assistant" && (
                      <button type="button" className="v3p-msg__oir" onClick={() => repetir(m.content)}>
                        <Volume2Icon size={17} aria-hidden="true" /> Escuchar <Zh>朗读</Zh>
                      </button>
                    )}
                  </div>
                </div>
              )
            )}
            {vacia && (
              <div className="v3p-chat__vacio">
                <h2>
                  Empieza con una frase <Zh>用一句话开始</Zh>
                </h2>
                <ul>
                  {sugerencias.map(([es, zh]) => (
                    <li key={es}>
                      <button type="button" onClick={() => send(es)} disabled={agotada}>
                        {es} <Zh>{zh}</Zh>
                      </button>
                    </li>
                  ))}
                </ul>
                {!conPanel && (
                  <>
                    <h2>
                      O practica un tema <Zh>选择话题</Zh>
                    </h2>
                    {listaTemas}
                  </>
                )}
                {agotada && (
                  <p>
                    Esta semana ya no quedan consultas al tutor. <Zh>本周导师次数已用完</Zh>
                  </p>
                )}
              </div>
            )}
            {busy && (
              <div className="v3p-msg assistant">
                <img src="./mono-face.webp" alt="" />
                <div className="v3p-msg__txt v3p-msg__escribe" role="status">
                  <i />
                  <i />
                  <i />
                  <span>
                    Está escribiendo <Zh>正在输入</Zh>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
        <form
          className="v3p-chat__caja"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <button type="button" className={`v3p-chat__mic ${listening ? "on" : ""}`} onClick={listen} aria-label="Hablar · 语音输入" title="Hablar · 语音输入" aria-pressed={listening}>
            <MicIcon size={22} />
          </button>
          <textarea
            ref={campo}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder="Escribe en español o chino · 用西语或中文"
            aria-label="Tu mensaje · 你的消息"
          />
          <button type="submit" className="v3p-chat__enviar" disabled={!input.trim() || busy} aria-label="Enviar · 发送" title="Enviar · 发送">
            <SendIcon size={20} />
          </button>
        </form>
      </section>
    </div>
  );
}
