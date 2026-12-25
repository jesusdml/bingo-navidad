"""Compone y sintetiza la música de la edición Nochevieja: canción original, sintonías y campanadas.
Uso: python3 musica_nochevieja.py ../web/audio ../web/musica     (numpy, scipy, ffmpeg)"""
import pathlib, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

VOZ, SAL = map(pathlib.Path, sys.argv[1:3])
SAL.mkdir(parents=True, exist_ok=True)
SR, BPM = 44100, 118
N = 60 / BPM  # segundos por negra
rng = np.random.default_rng(31)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def filtro(x, f, tipo="low", orden=2):
    return sosfilt(butter(orden, f, tipo, fs=SR, output="sos"), x)


def sierra(f, t):  # sierra suave por suma de armónicos, sin aliasing
    k = np.arange(1, min(28, int(9000 / f)) + 1)
    return (np.sin(2 * np.pi * f * np.outer(k, t)) / k[:, None]).sum(0) * .6


def env(n, a, r, sost=1.0, caida=.2):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * (sost + (1 - sost) * np.exp(-t / caida))
    m = min(n, int(r * SR))
    e[-m:] *= np.linspace(1, 0, m)
    return e


class Pista:
    def __init__(s, seg):
        s.x = np.zeros(int(seg * SR) + SR)

    def pon(s, y, seg, g=1.0):
        i = int(seg * SR)
        y = y[:max(0, len(s.x) - i)]
        s.x[i:i + len(y)] += y * g


def lead(m, d):  # metal sintético
    n = int(d * SR); t = np.arange(n) / SR
    vib = 1 + .004 * np.sin(2 * np.pi * 5.4 * t) * np.minimum(1, t / .3)
    t2 = np.cumsum(vib) / SR
    y = sierra(hz(m) * .997, t2) + sierra(hz(m) * 1.003, t2)
    return filtro(y, 3600) * env(n, .015, .06, .75, .15)


def pua(m, d):  # arpegio
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * hz(m) * t) + .35 * np.sin(4 * np.pi * hz(m) * t) + .2 * np.sin(8 * np.pi * hz(m) * t)) * np.exp(-t / .16) * env(n, .004, .02)


def colchon(ms, d):
    n = int(d * SR); t = np.arange(n) / SR
    return filtro(sum(sierra(hz(m) * k, t) for m in ms for k in (.996, 1.004)), 1500) * env(n, .08, .12)


def bajo(m, d):
    n = int(d * SR); t = np.arange(n) / SR
    return filtro(sierra(hz(m), t) + .8 * np.sin(2 * np.pi * hz(m) * t), 900) * env(n, .004, .03, .5, .1)


def campana(f, d=4.0):
    t = np.arange(int(d * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t / (d * c)) for k, a, c in
            [(.5, .5, .42), (1, 1, .3), (1.19, .6, .25), (1.5, .35, .2), (2, .55, .18), (2.74, .3, .1), (3.76, .18, .06), (5.4, .1, .03)])
    y[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR))
    y[-SR // 5:] *= np.linspace(1, 0, SR // 5)
    return y


t_b = np.arange(int(.28 * SR)) / SR
BOMBO = np.sin(2 * np.pi * (48 * t_b + 9 * (1 - np.exp(-t_b / .03)))) * np.exp(-t_b / .11)
r = rng.standard_normal(int(.3 * SR)); t_c = np.arange(len(r)) / SR
CAJA = (filtro(r, [900, 7500], "band") * np.where(t_c < .17, .8, np.maximum(0, .8 * (1 - (t_c - .17) / .02))) + .7 * np.sin(2 * np.pi * 190 * t_c) * np.exp(-t_c / .06))  # caja con reverb cortada, muy de los ochenta
h = rng.standard_normal(int(.06 * SR)); PLATO = filtro(h, 7500, "high") * np.exp(-np.arange(len(h)) / SR / .018)
ir = filtro(rng.standard_normal(int(1.3 * SR)), [250, 5500], "band") * np.exp(-np.arange(int(1.3 * SR)) / SR / .32); ir /= np.sqrt((ir ** 2).sum())
eco = lambda x, g=.22: x + g * fftconvolve(x, ir)[:len(x)]

A = {"FaM": (42, [61, 66, 69]), "RE": (38, [62, 66, 69]), "LA": (45, [61, 64, 69]), "MI": (40, [59, 64, 68]), "DOM": (37, [61, 64, 68])}
ESTROFA = ["FaM", "RE", "LA", "MI"]
ESTRIB = ["RE", "MI", "DOM", "FaM", "RE", "MI", "LA", "LA"]
# (nota MIDI o None, negras), un compás por línea
MEL = [[(78, 1.5), (76, .5), (74, 1), (81, 1)], [(80, 1.5), (78, .5), (76, 2)], [(76, 1), (80, 1), (83, 1.5), (81, .5)], [(81, 1), (80, .5), (78, .5), (73, 2)],
       [(74, .5), (76, .5), (78, 1), (81, 1), (78, 1)], [(80, 1), (81, .5), (80, .5), (78, .5), (76, .5), (71, 1)], [(81, 3), (None, 1)], [(73, .5), (76, .5), (81, 3)]]


def base(p, c0, acordes, bateria=True, arpegio=True, g=1.0):
    for i, ac in enumerate(acordes):
        t0 = (c0 + i) * 4 * N; raiz, ms = A[ac]
        p["colchon"].pon(colchon(ms, 4 * N), t0, .055 * g)
        for k in range(8):
            p["bajo"].pon(bajo(raiz + (12 if k % 2 else 0), .5 * N), t0 + k * .5 * N, .30 * g)
        if arpegio:
            nn = [ms[0], ms[1], ms[2], ms[1] + 12, ms[2], ms[1], ms[2], ms[0] + 12]
            for k in range(16):
                p["arpegio"].pon(pua(nn[k % 8] + 12, .3 * N), t0 + k * .25 * N, .07 * g)
        if bateria:
            for k in range(4):
                p["golpe"].pon(BOMBO, t0 + k * N, .75)
                if k % 2:
                    p["golpe"].pon(CAJA, t0 + k * N, .30)
                p["golpe"].pon(PLATO, t0 + (k + .5) * N, .16)


def melodia(p, c0, lineas, g=.15, oct=0):
    for i, l in enumerate(lineas):
        t = (c0 + i) * 4 * N
        for m, d in l:
            if m:
                p["lead"].pon(lead(m + oct, d * N * .95), t, g)
            t += d * N


def mezcla(p, dura):
    x = eco(p["lead"].x, .3) + eco(p["colchon"].x, .3) + eco(p["arpegio"].x, .3) + p["bajo"].x + eco(p["golpe"].x, .08) + eco(p["campana"].x, .35)
    return x[:int(dura * SR)]


def guarda(x, nombre, vol=.5, fundido=.6):
    m = int(fundido * SR); x = x.copy(); x[-m:] *= np.linspace(1, 0, m)
    x = np.tanh(x * 1.25 / np.percentile(np.abs(x), 99.7)) * vol
    w = SAL / f"{nombre}.wav"
    import soundfile as sf
    sf.write(w, x, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-c:a", "libmp3lame", "-b:a", "112k", w.with_suffix(".mp3")], check=True)
    w.unlink(); print(nombre, round(len(x) / SR, 1), "s")


nuevo = lambda c: {k: Pista(c * 4 * N + 4) for k in ("lead", "colchon", "arpegio", "bajo", "golpe", "campana")}


def recita(i):
    y = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", VOZ / "el" / f"letra{i}.mp3", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(y, np.float32)


# Canción: campanada, entrada 4, estrofa 8, estribillo 8, estrofa 8, estribillo 8 (doble) y final
C = 41; p = nuevo(C); voz = Pista(C * 4 * N + 4)
p["campana"].pon(campana(hz(57), 5), 0, .55); p["campana"].pon(campana(hz(57), 5), 4 * N, .55)
c = 2; base(p, c, ["FaM", "RE"], bateria=False); base(p, c + 2, ["LA", "MI"]); c += 4
for vuelta in range(2):
    base(p, c, ESTROFA * 2, g=.8)
    for k in range(4):
        voz.pon(recita(vuelta * 4 + k), (c + 2 * k) * 4 * N + .1)
    c += 8; base(p, c, ESTRIB); melodia(p, c, MEL)
    if vuelta: melodia(p, c, MEL, .07, 12)
    c += 8
base(p, c, ["LA"], bateria=False); p["golpe"].pon(BOMBO, c * 4 * N, .8); p["golpe"].pon(CAJA, c * 4 * N, .4); p["campana"].pon(campana(hz(57), 5), c * 4 * N, .55)
x = mezcla(p, (c + 2) * 4 * N); v = voz.x[:len(x)]
nivel = np.percentile(np.abs(x), 99.7)
agacha = filtro((np.abs(v) > .02).astype(float), 4, orden=1)  # la música baja cuando habla
guarda(x / nivel * (1 - .62 * np.clip(agacha, 0, 1)) + eco(v, .12) * 1.5, "cancion", fundido=1.5)

# Sintonías
p = nuevo(5); base(p, 0, ESTRIB[4:8]); melodia(p, 0, MEL[4:8]); guarda(mezcla(p, 4.3 * 4 * N), "entrada")
p = nuevo(2); base(p, 0, ["LA"]); melodia(p, 0, [MEL[7]]); guarda(mezcla(p, 1.5 * 4 * N), "linea")
p = nuevo(5); base(p, 0, ESTRIB[:3] + ["LA"]); fin = MEL[:3] + [MEL[7]]; melodia(p, 0, fin); melodia(p, 0, fin, .07, 12)
for k in range(2): p["campana"].pon(campana(hz(69), 3), k * 8 * N, .25)
guarda(mezcla(p, 4.4 * 4 * N), "bingo")

# Campanas
guarda(eco(campana(hz(57), 5), .3), "campanada", fundido=1)
y = eco(campana(hz(57), 5), .3)[:int(1.9 * SR)]; y *= np.exp(-np.arange(len(y)) / SR / .7)
guarda(y, "campanada-bola", vol=.24, fundido=.5)  # suave y corta, para no tapar el número
q = Pista(12)
for k in range(4):
    q.pon(campana(hz(76), 2.2), k * 2.0, .6); q.pon(campana(hz(69), 2.6), k * 2.0 + .7, .7)
guarda(eco(q.x[:int(10 * SR)], .3), "cuartos", fundido=1)
