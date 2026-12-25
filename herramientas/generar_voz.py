"""Regenera los audios. Solo hace falta si cambias frases.py.
pip install "sherpa-onnx<1.13" soundfile numpy ; ffmpeg instalado
Modelos: github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
  vits-piper-es_ES-davefx-medium -> MODELOS/davefx   y   vits-piper-es_ES-sharvard-medium -> MODELOS/sharvard
Uso: python3 generar_voz.py MODELOS ../web/audio [clip clip ...]"""
import json, pathlib, subprocess, sys
import numpy as np, sherpa_onnx, soundfile as sf
from frases import clips, CHISTES, PROPOSITOS

modelos, salida = map(pathlib.Path, sys.argv[1:3])
solo = set(sys.argv[3:])
VOCES = {"el": ("davefx", 0), "ella": ("sharvard", 1)}


def recorta(x, sr, umbral=0.012):
    i = np.flatnonzero(np.abs(x) > umbral)
    if not len(i):
        return x
    m = int(sr * .04)
    return x[max(0, i[0] - m): i[-1] + 2 * m]


for voz, (carpeta, sid) in VOCES.items():
    d = modelos / carpeta
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(
            vits=sherpa_onnx.OfflineTtsVitsModelConfig(
                model=str(next(d.glob("*.onnx"))), tokens=str(d / "tokens.txt"), data_dir=str(d / "espeak-ng-data"),
                noise_scale=.5, noise_scale_w=.6),
            num_threads=2)))
    (salida / voz).mkdir(parents=True, exist_ok=True)
    for k, t in clips().items():
        if solo and k not in solo:
            continue
        corto = k[0] in "nc"
        texto = t if t[-1] in ".!?" else t + ("," if k[0] == "m" or k.startswith("f_") else ".")
        a = tts.generate(texto[0].upper() + texto[1:], sid=sid, speed=.88 if corto else 1.0)
        x = recorta(np.array(a.samples, dtype=np.float32), a.sample_rate)
        # Mismo nivel percibido en todos los clips, sin saturar
        rms = np.sqrt(np.mean(x[np.abs(x) > .02] ** 2))
        x = np.tanh(x * (.17 / rms)) * .95
        w = salida / voz / f"{k}.wav"
        sf.write(w, x, a.sample_rate)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-c:a", "libmp3lame", "-b:a", "64k", w.with_suffix(".mp3")], check=True)
        w.unlink()
    print(voz, "listo")

(salida.parent / "chistes.js").write_text("const CHISTES=" + json.dumps(CHISTES, ensure_ascii=False) + ";\nconst PROPOSITOS=" + json.dumps(PROPOSITOS, ensure_ascii=False) + ";\n", encoding="utf-8")
