"""Muestras de voz para elegir narrador: la misma frase (~20 s) con cada voz gratuita en castellano de España.

    python video/scripts/muestras_voz.py            -> instagram/voice-samples/*.mp3 + LEEME.md

edge-tts (voces neuronales es-ES de Microsoft Edge, gratis y sin clave), Piper (es_ES davefx y sharvard)
y Kokoro (voces en español). Si un motor no está instalado, se salta y queda anotado.
"""
from __future__ import annotations

import asyncio
import io
import os
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "instagram" / "voice-samples"
FFMPEG = os.environ.get("FFMPEG_PATH", "ffmpeg")

FRASE = (
    "HYROX son ocho kilómetros de carrera y ocho estaciones. Parece mucho, pero se prepara en doce semanas. "
    "La clave no es correr más rápido, sino llegar entero a la segunda mitad. "
    "Entrena las estaciones con peso real, practica las transiciones y descansa la última semana. "
    "Nos vemos en la línea de salida."
)

EDGE = [("es-ES-AlvaroNeural", "-3%"), ("es-ES-ElviraNeural", "-3%"), ("es-ES-XimenaNeural", "-3%"), ("es-ES-AlvaroNeural", "+0%")]
PIPER = ["es_ES-davefx-medium", "es_ES-sharvard-medium"]
KOKORO = ["em_alex", "ef_dora", "em_santa"]


def a_mp3(wav_or_mp3: Path, dest: Path):
    import subprocess

    import motores

    motores.postproceso(FFMPEG, wav_or_mp3, dest)


async def edge(voz: str, rate: str, dest: Path):
    import edge_tts

    tmp = dest.with_suffix(".raw.mp3")
    await edge_tts.Communicate(FRASE, voz, rate=rate).save(str(tmp))
    a_mp3(tmp, dest)
    tmp.unlink()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    notas = []
    for voz, rate in EDGE:
        dest = OUT / f"edge-{voz.split('-')[2].replace('Neural', '').lower()}{'' if rate == '-3%' else '-rate0'}.mp3"
        try:
            asyncio.run(edge(voz, rate, dest))
            notas.append(f"- `{dest.name}`: edge-tts {voz}, velocidad {rate}")
        except Exception as e:  # noqa: BLE001
            notas.append(f"- edge-tts {voz}: no se pudo generar ({e})")
    import motores

    for m in PIPER:
        dest = OUT / f"piper-{m.split('-')[1]}.mp3"
        try:
            cfg = {"motor": "piper", "modelo": m, "length_scale": 1.05, "noise_scale": 0.6, "noise_w": 0.8}
            v = motores.cargar_motor(cfg)
            wav = dest.with_suffix(".wav")
            motores.sintetizar_texto(v, cfg, [f for f, _ in motores.trozos(FRASE, cfg)], 0.2, wav)
            a_mp3(wav, dest)
            wav.unlink()
            notas.append(f"- `{dest.name}`: Piper {m}")
        except Exception as e:  # noqa: BLE001
            notas.append(f"- Piper {m}: no se pudo generar ({e})")
    for v in KOKORO:
        dest = OUT / f"kokoro-{v}.mp3"
        try:
            cfg = {"motor": "kokoro", "voz": v, "velocidad": 0.95}
            k = motores.cargar_motor(cfg)
            wav = dest.with_suffix(".wav")
            motores.sintetizar_texto(k, cfg, [f for f, _ in motores.trozos(FRASE, cfg)], 0.25, wav)
            a_mp3(wav, dest)
            wav.unlink()
            notas.append(f"- `{dest.name}`: Kokoro {v} (las voces de Kokoro en español no son de España: acento neutro/latino)")
        except Exception as e:  # noqa: BLE001
            notas.append(f"- Kokoro {v}: no se pudo generar ({e})")
    (OUT / "LEEME.md").write_text(
        "# Muestras de voz\n\nLa misma frase con cada voz, normalizada a -14 LUFS:\n\n> " + FRASE + "\n\n" + "\n".join(notas)
        + "\n\nLa voz por defecto se cambia en `instagram/reels/voz.json` o con la variable de entorno `TTS_VOICE`.\n",
        encoding="utf-8",
    )
    print("\n".join(notas))


if __name__ == "__main__":
    main()
