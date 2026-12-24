# Lo llama scripts/tiempos-voces-dele.mjs. Entrada: [[clave, texto]…]; salida: {clave: [centésimas…]}.
# Vosk solo puede oír las palabras del texto (gramática cerrada): no transcribe, coloca cada palabra en su instante.
import json, re, subprocess, sys, time
from difflib import SequenceMatcher
from multiprocessing import Pool

from num2words import num2words
from vosk import KaldiRecognizer, Model, SetLogLevel

SetLogLevel(-1)
modelo = None


def iniciar(ruta):
    global modelo
    modelo = Model(ruta)


def sonidos(palabra):
    """Lo que se oye en una palabra escrita: «8:30» → ocho treinta; «¿Sí?» → sí"""
    p = re.sub(r"(\d)\.(\d{3})\b", r"\1\2", palabra.lower()).replace("%", " por ciento ").replace("€", " euros ")
    p = re.sub(r"\d+", lambda n: f" {num2words(int(n.group()), lang='es')} ", p)
    return re.findall(r"[a-záéíóúñü]+", p)


def peso(palabra):
    vocales = len(re.findall(r"[aeiouáéíóúü]+", " ".join(sonidos(palabra))))
    return (vocales + 0.4) if vocales else 0.4 if sonidos(palabra) else 0


def alinear(par):
    clave, texto = par
    pcm = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", f"public/audio/dele/{clave}.mp3", "-ar", "16000", "-ac", "1", "-f", "s16le", "-"],
        capture_output=True,
    ).stdout
    dura = len(pcm) / 32000
    palabras = texto.split(" ")
    dichas = [(s, i) for i, p in enumerate(palabras) for s in sonidos(p)]
    rec = KaldiRecognizer(modelo, 16000, json.dumps([" ".join(s for s, _ in dichas)], ensure_ascii=False))
    rec.SetWords(True)
    oidas = []
    for i in range(0, len(pcm), 8000):
        if rec.AcceptWaveform(pcm[i : i + 8000]):
            oidas += json.loads(rec.Result()).get("result", [])
    oidas += json.loads(rec.FinalResult()).get("result", [])
    inicio = [None] * len(palabras)
    fin = [None] * len(palabras)
    iguales = SequenceMatcher(None, [s for s, _ in dichas], [o["word"] for o in oidas], autojunk=False)
    for a, b, n in iguales.get_matching_blocks():
        for k in range(n):
            i = dichas[a + k][1]
            if inicio[i] is None and (a + k == 0 or dichas[a + k - 1][1] != i):
                inicio[i] = oidas[b + k]["start"]
            fin[i] = oidas[b + k]["end"]
    ancladas = sum(x is not None for x in inicio)
    # Las que Vosk no conoce (nombres propios, siglas) se reparten por sílabas entre sus vecinas
    ultimo = next((f for f in reversed(fin) if f is not None), dura)
    n = 0
    while n < len(palabras):
        if inicio[n] is not None:
            n += 1
            continue
        m = n
        while m < len(palabras) and inicio[m] is None:
            m += 1
        desde = n - 1 if n and fin[n - 1] is None else n
        t0 = inicio[desde] if desde < n else (fin[n - 1] if n else 0)
        t1 = inicio[m] if m < len(palabras) else max(dura - 0.1, t0)
        pesos = [peso(p) for p in palabras[desde:m]]
        total = sum(pesos) or 1
        t = t0
        for k, w in zip(range(desde, m), pesos):
            inicio[k] = t
            t += (t1 - t0) * w / total
        if m == len(palabras):
            ultimo = t1
        n = m
    marcas, antes = [], 0
    for t in [*inicio, max(ultimo, inicio[-1])]:
        c = max(antes, round(t * 100))
        marcas.append(c - antes)
        antes = c
    return clave, marcas, ancladas, len(palabras)


if __name__ == "__main__":
    entrada = json.load(sys.stdin)
    salida, ancladas, total, t0 = {}, 0, 0, time.time()
    with Pool(3, iniciar, (sys.argv[1],)) as grupo:
        for i, (clave, marcas, a, n) in enumerate(grupo.imap_unordered(alinear, entrada, 8)):
            salida[clave] = marcas
            ancladas += a
            total += n
            if i % 500 == 499:
                print(f"{i + 1}/{len(entrada)} · {time.time() - t0:.0f} s", file=sys.stderr, flush=True)
    print(f"palabras oídas en su sitio: {ancladas}/{total} ({100 * ancladas / max(total, 1):.1f} %)", file=sys.stderr)
    json.dump(salida, sys.stdout)
