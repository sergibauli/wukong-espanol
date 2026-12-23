# Genera los MP3 de los audios DELE con voces de España de Piper (rhasspy/piper-voices, Hugging Face) para las voces
# pv-* que asigna scripts/reparto-dele-piper.mjs. Escribe public/audio/dele/<clave>.mp3 y añade las claves a
# src/data/audio-index-dele.json (sin quitar ninguna).
#   pip install piper-tts  (y ffmpeg)
#   python3 scripts/voces-dele-piper.py /tmp/lista.json <carpeta con es_ES-davefx-medium.onnx y es_ES-sharvard-medium.onnx>
import json, os, sys, wave, subprocess, tempfile

lista = json.load(open(sys.argv[1]))
modelos = sys.argv[2]
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
salida = os.path.join(raiz, "public", "audio", "dele")
indice = os.path.join(raiz, "src", "data", "audio-index-dele.json")
os.makedirs(salida, exist_ok=True)

# voz → (modelo, hablante, ritmo, tono): tono = factor de altura (1 = sin cambio) para tener voces distintas
VOCES = {
    "pv-h1": ("es_ES-davefx-medium", None, 1.08, 1.0),
    "pv-h2": ("es_ES-sharvard-medium", 0, 1.08, 1.0),
    "pv-h3": ("es_ES-davefx-medium", None, 1.12, 0.92),
    "pv-m1": ("es_ES-sharvard-medium", 1, 1.08, 1.0),
    "pv-m2": ("es_ES-sharvard-medium", 1, 1.02, 1.07),
    "pv-m3": ("es_ES-sharvard-medium", 1, 1.14, 0.95),
}

os.environ.setdefault("OMP_NUM_THREADS", "4")
from piper import PiperVoice, SynthesisConfig

cargadas, hechas = {}, []
for n, item in enumerate(lista):
    destino = os.path.join(salida, item["clave"] + ".mp3")
    if os.path.exists(destino) and os.path.getsize(destino) > 400:
        hechas.append(item["clave"]); continue
    modelo, hablante, ritmo, tono = VOCES[item["voz"]]
    if modelo not in cargadas:
        cargadas[modelo] = PiperVoice.load(os.path.join(modelos, modelo + ".onnx"))
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        ruta_wav = tmp.name
    try:
        with wave.open(ruta_wav, "wb") as wav:
            cargadas[modelo].synthesize_wav(item["texto"], wav, syn_config=SynthesisConfig(speaker_id=hablante, length_scale=ritmo))
        filtro = "apad=pad_dur=0.25"
        if tono != 1.0:
            # Cambia la altura sin cambiar la duración: asetrate sube/baja el tono, atempo compensa la velocidad
            filtro = f"asetrate=22050*{tono},aresample=22050,atempo={1 / tono:.4f},{filtro}"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", ruta_wav, "-af", filtro, "-ac", "1", "-ar", "22050", "-b:a", "32k", destino], check=True)
        hechas.append(item["clave"])
    except Exception as error:
        print("fallo", item["clave"], error, flush=True)
    finally:
        os.unlink(ruta_wav)
    if n % 50 == 0:
        print(n, "de", len(lista), flush=True)

previas = set(json.load(open(indice))) if os.path.exists(indice) else set()
json.dump(sorted(previas | set(hechas)), open(indice, "w"))
print("fin", len(hechas), "de", len(lista))
