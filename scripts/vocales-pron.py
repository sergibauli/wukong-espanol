# Vocales sueltas a, e, i, o, u para Pronunciación: la vocal de «sa, se, si, so, su» (misma voz), sin la s.
# Uso: python3 scripts/vocales-pron.py  → public/audio/<huella>.mp3 y su entrada en src/data/audio-index.json. Necesita ffmpeg y numpy.
import json, subprocess, numpy as np
HZ = 44100
def fnv(t):
    h = 0x811c9dc5
    for b in t.encode(): h = ((h ^ b) * 0x01000193) & 0xffffffff
    return f"{h:08x}"
idx = json.load(open("src/data/audio-index.json"))
for v in "aeiou":
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"public/audio/{fnv('s' + v)}.mp3", "-ac", "1", "-ar", str(HZ), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
    n = HZ // 100; T = [x[i:i + n * 3] for i in range(0, len(x) - n * 3, n)]
    rms = np.array([np.sqrt((t ** 2).mean()) for t in T]); cruces = np.array([(np.diff(np.sign(t)) != 0).mean() for t in T])
    voz = (rms > rms.max() * .3) & (cruces < .12)  # la s cruza el cero muchísimo más que la vocal
    a = next(i for i in range(len(voz) - 5) if voz[i:i + 5].all()); fin = max(i for i in range(len(rms)) if rms[i] > rms.max() * .02)
    y = x[a * n + int(HZ * .02): (fin + 3) * n]; e = int(HZ * .022); y[:e] *= np.linspace(0, 1, e) ** 1.5; s = int(HZ * .06); y[-s:] *= np.linspace(1, 0, s)
    y = np.concatenate([np.zeros(int(HZ * .05), np.float32), y * (.85 / abs(y).max()), np.zeros(int(HZ * .08), np.float32)])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(HZ), "-ac", "1", "-i", "-", "-b:a", "64k", f"public/audio/{fnv(v)}.mp3"], input=y.astype(np.float32).tobytes(), check=True)
    if fnv(v) not in idx: idx.append(fnv(v))
    # formantes, para comprobar que es la vocal: raíces de la predicción lineal en el centro
    m = y[len(y) // 3: len(y) // 3 + HZ // 25][:: 4]; m = np.append(m[0], m[1:] - .97 * m[:-1]) * np.hamming(len(m)); r = np.correlate(m, m, "full")[len(m) - 1:][:13]
    c = np.linalg.solve(np.array([[r[abs(i - j)] for j in range(12)] for i in range(12)]), r[1:]); z = np.roots(np.r_[1, -c]); z = z[z.imag > 0]
    f = sorted(np.angle(q) * HZ / 4 / 2 / np.pi for q in z if -np.log(abs(q)) * HZ / 4 / np.pi < 400)
    print(v, f"{len(y) / HZ:.2f} s", [round(q) for q in f if q > 150][:3])
json.dump(idx, open("src/data/audio-index.json", "w"))
