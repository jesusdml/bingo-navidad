"""Repite cada número hasta que un reconocedor (Whisper small) lo entienda bien y guarda esa toma.
Uso: python3 afinar_voz.py MODELOS CARPETA_WHISPER ../web/audio [voz/clip ...]"""
import pathlib, re, subprocess, sys, unicodedata, difflib
import numpy as np, sherpa_onnx, soundfile as sf
from frases import clips, palabra
mod, wh, out = map(pathlib.Path, sys.argv[1:4])
solo = set(sys.argv[4:])  # p. ej. ella/n13 el/mc3; vacío = todos
TOMAS = 45 if solo else 14
W = str(wh) + "/small-"
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+"encoder.int8.onnx", decoder=W+"decoder.int8.onnx", tokens=W+"tokens.txt", language="es", num_threads=2)
NUM = {palabra(n): str(n) for n in range(1, 100)} | {"cero": "0", "una": "1", "unos": "1", "un": "1"}
plano = lambda t: "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")
NUM |= {"veintiun": "21", "cien": "100", "doscientos": "200", "trescientos": "300", "cuatrocientos": "400", "quinientos": "500", "seiscientos": "600", "setecientos": "700", "ochocientos": "800", "novecientos": "900"}
NUM |= {f"{d} y un": str(i*10+1) for i, d in enumerate("treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(), 3)}
NUM = {plano(k): v for k, v in NUM.items()}
def cifras(t):
    t = re.sub(r"[^a-z0-9 ]", " ", plano(t)); t = " ".join(t.split())
    t = re.sub(r"\b([3-9])0 y (\d|un|uno)\b", lambda m: m[1]+m[2].replace("uno","1").replace("un","1"), t)
    return NUM[t] if t in NUM else "".join(NUM.get(w, w) for w in t.split())
def oye(x, sr):
    s = rec.create_stream(); z = np.zeros(int(sr*.45), np.float32)
    s.accept_waveform(sr, np.concatenate([z, x, z])); rec.decode_stream(s); return s.result.text.strip()
def limpia(x, sr):
    i = np.flatnonzero(np.abs(x) > .006); m = int(sr*.05)
    x = x[max(0, i[0]-m): i[-1]+2*m].copy(); k = int(sr*.018)
    x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    r = np.sqrt(np.mean(x[np.abs(x) > .02]**2)); return np.tanh(x*(.17/r))*.95
def motor(carp, ns, nw):
    d = mod/carp
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(
        model=str(next(d.glob("*.onnx"))), tokens=str(d/"tokens.txt"), data_dir=str(d/"espeak-ng-data"), noise_scale=ns, noise_scale_w=nw), num_threads=2)))
for voz, (carp, sid) in {"el": ("davefx", 0), "ella": ("sharvard", 1)}.items():
    ms = [motor(carp, .35, .4), motor(carp, .6, .7)]
    for k, t in clips().items():
        if k[0] not in "ncm" or k == "mcon" or (solo and f"{voz}/{k}" not in solo): continue
        num = k[0] in "nc"; quiero = k[1:] if num else plano(t); mejor = (-1,)
        T = t[0].upper()+t[1:]
        for i in range(TOMAS):
            texto = [T+".", t+".", "¡"+T+"!", t+","][(i//2) % 4]
            a = ms[i % 2].generate(texto, sid=sid, speed=[.88, .82, .95, .76, 1.05][i % 5])
            x = limpia(np.array(a.samples, np.float32), a.sample_rate); h = oye(x, a.sample_rate)
            p = difflib.SequenceMatcher(None, quiero, cifras(h) if num else re.sub(r"[^a-z ]", "", plano(h)).strip()).ratio()
            if not num and cifras(h) == cifras(t): p = 1
            if p > mejor[0]: mejor = (p, x, h, i)
            if p == 1: break
        w = out/voz/f"{k}.wav"; sf.write(w, mejor[1], a.sample_rate)
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",w,"-c:a","libmp3lame","-b:a","64k",w.with_suffix(".mp3")], check=True); w.unlink()
        if solo or mejor[0] < 1 or mejor[3] > 5: print(voz, k, t, "| oye:", mejor[2], "| tomas", mejor[3]+1, round(mejor[0],2), flush=True)
    print(voz, "terminado", flush=True)
