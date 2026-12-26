"""Música del Viaje del Rey Mono: dos temas originales sintetizados (guzheng, flauta dizi, cuerdas, bajo y tambores).
Uso: python3 scripts/musica-viaje.py  →  public/juegos/viaje/musica/{camino,victoria}.mp3   (necesita numpy, scipy y ffmpeg)
Se mezclan en un bucle circular (colas y eco dan la vuelta); cada mp3 lleva 0,5 s de margen a cada lado: musica.js repite solo el centro."""
import os, subprocess, sys, tempfile
import numpy as np
from scipy.signal import butter, lfilter, sosfilt
from scipy.io import wavfile

SR, AZ = 44100, np.random.default_rng(8)
NOTA = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
hz = lambda n: 440 * 2 ** ((NOTA[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def filtro(x, f, tipo="low", o=2): return sosfilt(butter(o, f, tipo, fs=SR, output="sos"), x)

def cuerda(f, dur, brillo=0.5, cae=0.996):
    """Cuerda pulsada (Karplus-Strong) con caja de madera."""
    n = int(dur * SR); T = SR / f - 0.5; N = int(T); fr = T - N
    x = np.zeros(n); e = AZ.uniform(-1, 1, N); e = lfilter([brillo], [1, brillo - 1], e); p = max(1, int(N * 0.13)); e = e - np.roll(e, p); x[:N] = e
    a = np.zeros(N + 3); a[0] = 1; g = cae ** (220 / f) ; a[N] -= g * 0.5 * (1 - fr); a[N + 1] -= g * 0.5; a[N + 2] -= g * 0.5 * fr
    y = lfilter([1], a, x); y = y + 0.35 * filtro(y, [180, 420], "band") + 0.2 * filtro(y, [700, 1500], "band")
    y *= np.minimum(1, np.arange(n)[::-1] / (0.05 * SR)); return y / (np.abs(y).max() + 1e-9)
def flauta(f, dur, desde=None):
    n = int((dur + 0.12) * SR); t = np.arange(n) / SR; vib = 0.006 * np.clip((t - 0.25) / 0.35, 0, 1) * np.sin(2 * np.pi * 5.3 * t)
    ff = np.full(n, f); 
    if desde: k = np.clip(t / 0.09, 0, 1); ff = desde * (f / desde) ** (k * k * (3 - 2 * k))
    ph = 2 * np.pi * np.cumsum(ff * (1 + vib)) / SR
    y = np.sin(ph) + 0.32 * np.sin(2 * ph + 0.4) + 0.16 * np.sin(3 * ph) + 0.05 * np.sin(4 * ph + 1)
    aire = filtro(AZ.normal(size=n), [min(f * 0.9, 9000), min(f * 3.2, 12000)], "band") * 0.13
    env = np.clip(t / 0.07, 0, 1) ** 1.3 * np.clip((dur + 0.1 - t) / 0.12, 0, 1) * (0.86 + 0.14 * np.sin(np.pi * np.clip(t / dur, 0, 1))); return (y + aire * (1 + 2 * np.exp(-t * 22))) * env * 0.6
def cuerdas(f, dur):
    n = int((dur + 0.9) * SR); t = np.arange(n) / SR; y = sum(((t * f * d + p) % 1) * 2 - 1 for d, p in [(1, 0), (1.004, 0.3), (0.996, 0.7), (2.003, 0.1)])
    return filtro(y, 1500) * np.clip(t / 0.7, 0, 1) * np.clip((dur + 0.9 - t) / 0.9, 0, 1) * 0.2
def bajo(f, dur): n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 1.7) * np.clip(t / 0.012, 0, 1) * np.clip((dur - t) / 0.05, 0, 1)
def tambor(f=72, dur=0.9): n = int(dur * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * (f * t + 5 * (1 - np.exp(-t * 26)))) * np.exp(-t * 6); return y + filtro(AZ.normal(size=n), 900) * np.exp(-t * 48) * 0.7
def madera(f=880): n = int(0.16 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.71 * t)) * np.exp(-t * 46)
def grano(): n = int(0.09 * SR); t = np.arange(n) / SR; return filtro(AZ.normal(size=n), 6000, "high") * np.exp(-t * 60) * np.clip(t / 0.008, 0, 1)
def platillo(dur=2.4, sube=False): n = int(dur * SR); t = np.arange(n) / SR; y = filtro(AZ.normal(size=n), 3800, "high") + sum(np.sin(2 * np.pi * f * t) for f in (3170, 4390, 5230, 6710)) * 0.12; return y * ((t / dur) ** 3 * np.clip((dur - t) / 0.03, 0, 1) if sube else np.exp(-t * 2.1) * np.clip(t / 0.004, 0, 1))
def campana(f, dur=2.2): n = int(dur * SR); t = np.arange(n) / SR; return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * c) for r, a, c in [(1, 1, 2), (2.76, 0.5, 4), (5.4, 0.25, 7)]) * np.clip(t / 0.002, 0, 1)

class Tema:
    def __init__(s, bpm, compases): s.p = 60 / bpm; s.n = int(round(compases * 4 * s.p * SR)); s.b = np.zeros((2, s.n)); s.eco = np.zeros((2, s.n))
    def pon(s, y, pulso, vol, pan=0.0, eco=0.3):
        i = (int(pulso * s.p * SR) + np.arange(len(y))) % s.n
        for c, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))): np.add.at(s.b[c], i, y * vol * g); np.add.at(s.eco[c], i, y * vol * g * eco)
    def guarda(s, ruta, kbps):
        t = np.arange(int(2.6 * SR)) / SR
        for c in range(2): ir = np.zeros(s.n); r = filtro(AZ.normal(size=len(t)), 5200) * np.exp(-t * 2.4) * np.clip(t / 0.02, 0, 1); ir[: len(t)] = r / np.sqrt((r ** 2).sum()); s.b[c] += np.fft.irfft(np.fft.rfft(s.eco[c]) * np.fft.rfft(ir), s.n)
        y = s.b - s.b.mean(axis=1, keepdims=True); y /= np.sqrt((y ** 2).mean()) / 0.115; y = np.tanh(y * 1.05) * 0.92 # a volumen parejo y sin picos
        m = SR // 2; y = np.concatenate([y[:, -m:], y, y[:, :m]], axis=1); w = tempfile.mktemp(".wav"); wavfile.write(w, SR, (y.T * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-ac", "2", "-b:a", kbps, ruta], check=True); os.remove(w); print(ruta, "bucle", s.n / SR, "s", "pico", round(float(np.abs(y).max()), 2))

def melodia(tema, texto, ini, toca):
    p, antes = ini, None
    for x in texto.split():
        if x == "|": continue
        n, d = x.split(":"); d = float(d)
        if n != "r": toca(tema, n, p, d, antes); antes = n
        p += d
def en_flauta(vol, pan=0.15): return lambda T, n, p, d, a: T.pon(flauta(hz(n), d * T.p * 0.96, hz(a) if a and d >= 1 else None), p, vol, pan, 0.5)
def en_guzheng(vol, pan=-0.15):
    def f(T, n, p, d, a):
        T.pon(cuerda(hz(n), 2.6, 0.62), p, vol, pan, 0.4); T.pon(cuerda(hz(n) / 2, 2.4, 0.4), p + 0.012, vol * 0.4, pan, 0.3)
        if d >= 2: # trémolo que se apaga: la mano temblando sobre la cuerda
            for k in range(1, int((d - 0.5) * 6)): T.pon(cuerda(hz(n), 0.7, 0.5), p + 0.5 + k / 6, vol * 0.3 * (1 - k / (d * 6)), pan + 0.1, 0.4)
    return f
AC = {"D": ["D3", "A3", "D4", "F#4", "A4", "D5"], "Bm": ["B2", "F#3", "B3", "D4", "F#4", "B4"], "G": ["G2", "D3", "B3", "D4", "G4", "B4"], "A": ["A2", "E3", "A3", "C#4", "E4", "A4"], "Em": ["E3", "B3", "E4", "G4", "B4", "E5"], "F#m": ["F#2", "C#3", "A3", "C#4", "F#4", "A4"]}
baja = lambda n: n[:-1] + str(int(n[-1]) - 1)
ESCALA = [f"{n}{o}" for o in (3, 4, 5, 6) for n in ("D", "E", "F#", "A", "B")]

def camino(ruta):
    T = Tema(92, 24); acordes = "D Bm G A D Bm Em A G A F#m Bm G Em A A D Bm G A G A D D".split()
    dib = [0, 2, 3, 4, 5, 4, 3, 2]; dib2 = [0, 3, 2, 4, 3, 5, 4, 2]
    for c, ac in enumerate(acordes):
        a, B = AC[ac], c * 4; medio = 8 <= c < 16
        for k in range(8): T.pon(cuerda(hz(a[(dib2 if c % 2 else dib)[k]]), 1.9, 0.42), B + k / 2 + AZ.uniform(-0.008, 0.008), (0.2 if k % 4 else 0.27) * (0.8 if medio else 1), 0.35, 0.35)
        T.pon(bajo(hz(baja(a[0])) if hz(a[0]) > 100 else hz(a[0]), 1.9 * T.p), B, 0.27, 0, 0.05); T.pon(bajo(hz(a[1]) if hz(a[1]) < 140 else hz(baja(a[1])), 1.4 * T.p), B + 2.5, 0.16, 0, 0.05)
        for n, pan in ((a[2], -0.5), (a[3], 0.5), (a[4], 0)): T.pon(cuerdas(hz(n), 4 * T.p), B, 0.16 if medio else 0.1, pan, 0.6)
        if c >= 4: T.pon(tambor(70), B, 0.4, 0, 0.3); T.pon(tambor(96, 0.5), B + 2.5, 0.2, -0.2, 0.3)
        if c >= 4 and c != 23:
            for k in range(8): T.pon(grano(), B + k / 2, 0.07 if k % 2 else 0.035, 0.5, 0.1)
            T.pon(madera(), B + 1, 0.09, -0.5, 0.35); T.pon(madera(740), B + 3, 0.09, -0.5, 0.35); T.pon(madera(880), B + 3.5, 0.06, -0.5, 0.35)
        if c in (0, 8, 16): T.pon(campana(hz("D5")), B, 0.1, 0.3, 0.8); T.pon(platillo(2.6), B, 0.05, 0, 0.6)
    A = "A4:1.5 B4:.5 D5:1 E5:1 | F#5:1.5 E5:.5 D5:1 B4:1 | D5:1 B4:.5 A4:.5 B4:2 | A4:3 r:1 | A4:1.5 B4:.5 D5:1 F#5:1 | E5:.5 F#5:.5 D5:1 B4:2 | E5:1 D5:.5 B4:.5 A4:1 B4:1 | A4:3 r:1"
    Bq = "B4:1 D5:1 G5:1.5 F#5:.5 | E5:3 F#5:.5 E5:.5 | A5:1.5 F#5:.5 E5:1 F#5:1 | D5:1 E5:.5 D5:.5 B4:2 | B4:1 D5:1 E5:1 G5:1 | E5:1.5 D5:.5 B4:1 D5:1 | E5:2 F#5:1 E5:1 | A4:3 r:1"
    C = "A4:1.5 B4:.5 D5:1 E5:1 | F#5:1.5 E5:.5 D5:1 B4:1 | D5:1 E5:1 F#5:1 A5:1 | E5:3 r:1 | B4:1 D5:1 E5:1.5 D5:.5 | E5:1 D5:.5 E5:.5 F#5:2 | D5:4 | r:4"
    melodia(T, A, 0, en_guzheng(0.5)); melodia(T, Bq, 32, en_flauta(0.3)); melodia(T, C, 64, en_flauta(0.26)); melodia(T, C, 64, en_guzheng(0.26))
    for c, sube in ((7, 1), (15, 1), (23, 1)): # glissando que da paso a la siguiente parte
        for k in range(14): T.pon(cuerda(hz(ESCALA[k + 3]), 1.4, 0.5), c * 4 + 2.6 + k * 0.1, 0.08 + k * 0.007, -0.4 + k * 0.06, 0.6)
    T.guarda(ruta, "96k")

def victoria(ruta):
    T = Tema(120, 16); acordes = "D D G A D Bm G A Bm G D A G A D D".split()
    for c, ac in enumerate(acordes):
        a, B = AC[ac], c * 4
        for k in range(16): T.pon(cuerda(hz(a[[2, 3, 4, 5, 4, 3, 5, 4][k % 8]]), 1.0, 0.55), B + k / 4, 0.17 if k % 4 else 0.24, 0.4 if k % 2 else -0.4, 0.35)
        for k in (0, 1.5, 2, 3): T.pon(bajo(hz(baja(a[0])) if hz(a[0]) > 100 else hz(a[0]), 0.9 * T.p), B + k, 0.22, 0, 0.05)
        for n, pan in ((a[2], -0.6), (a[3], 0.6), (a[4], -0.2), (a[5], 0.2)): T.pon(cuerdas(hz(n), 4 * T.p), B, 0.17, pan, 0.6)
        for k, v in ((0, 0.6), (0.75, 0.25), (1.5, 0.4), (2, 0.5), (2.75, 0.25), (3, 0.35), (3.5, 0.35)): T.pon(tambor(68 if v > 0.4 else 98, 0.7), B + k, v, 0.2 if v < 0.3 else 0, 0.3)
        for k in range(8): T.pon(grano(), B + k / 2, 0.09 if k % 2 else 0.05, 0.5, 0.1)
        for k in (1, 3): T.pon(madera(980), B + k, 0.1, -0.5, 0.35)
        if c % 4 == 0: T.pon(platillo(), B, 0.15, 0.1, 0.5); T.pon(campana(hz("D5")), B, 0.16, 0.3, 0.8)
        if c % 4 == 3: T.pon(platillo(4 * T.p * 0.5, True), B + 2, 0.12, -0.1, 0.4)
    M = "D5:1 F#5:.5 A5:1.5 B5:1 | A5:1.5 F#5:.5 D5:2 | B4:.5 D5:.5 E5:1 G5:1 F#5:1 | E5:3 r:1 | D5:1 F#5:.5 A5:1.5 B5:1 | D6:1.5 B5:.5 A5:1 F#5:1 | G5:1 F#5:.5 E5:.5 D5:1 G5:1 | A5:3 r:1 | B5:1.5 A5:.5 F#5:1 D5:1 | G5:1.5 F#5:.5 E5:1 D5:1 | F#5:1 A5:1 D6:1.5 A5:.5 | E5:1 F#5:.5 A5:.5 E5:2 | G5:1 B5:1 D6:1 B5:1 | A5:1 B5:.5 A5:.5 E5:1 F#5:1 | D5:4 | r:4"
    melodia(T, M, 0, en_flauta(0.3)); melodia(T, M, 0, en_guzheng(0.34))
    for k in range(18): T.pon(cuerda(hz(ESCALA[min(19, k + 1)]), 1.2, 0.55), 61.8 + k * 0.115, 0.1 + k * 0.006, -0.4 + k * 0.05, 0.6)
    T.guarda(ruta, "96k")

d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/juegos/viaje/musica/")
if len(sys.argv) < 2 or "camino" in sys.argv: camino(d + "camino.mp3")
if len(sys.argv) < 2 or "victoria" in sys.argv: victoria(d + "victoria.mp3")
