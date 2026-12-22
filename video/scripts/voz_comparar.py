"""Compara la voz clonada de Pablo (Chatterbox Multilingual, es) con la voz actual (edge-tts Álvaro).

Uso (lo lanza .github/workflows/voz-chatterbox.yml, en CPU):
    python -I video/scripts/voz_comparar.py --referencia voz-referencia.wav --salida voz-prueba

Criterios (instagram/reels/VOCES.md):
  - WER < 5 % con faster-whisper (modelo small, es) sobre frases reales de los Reels.
  - Términos: HYROX, SkiErg, DEKA, ATHX se tienen que oír y transcribir como tales (se admite la grafía fonética
    que usa la narración, «Jai rox», «Esquí erg»…: lo que cuenta es que Whisper la reconozca igual que en Álvaro).
  - Sin seseo: pares mínimos (caza/casa, cocer/coser, cien/sien, abrazar/abrasar) transcritos con la letra correcta.
    Es una prueba aproximada: la decisión final es de oído, con las muestras que deja el workflow.
Si Chatterbox no gana a Álvaro en todo, se queda Álvaro (resultado.json → "ganador").
"""
import argparse, asyncio, json, os, re, sys, time, unicodedata

FRASES = [
    "¿Tu primer Jai rox? Esto es lo que te espera en las ocho estaciones.",
    "En el Esquí erg, la fuerza sale de la cadera, no de los brazos.",
    "Del dos al cuatro de enero, DEKA en Torremolinos; el nueve, ATHX en Móstoles.",
    "Quienes tenían más motor tendían a acabar antes. Es una asociación, no prueba causa.",
    "Cuerpo bajo, tronco inclinado y pasos cortos sin parar a mitad de carril.",
    "Dos días de fuerza por semana. Estirar no parece proteger de lesiones.",
    "Treinta gramos de carbohidratos por hora a partir de la primera hora de carrera.",
]
# Pares mínimos para el seseo: la palabra con z/ce/ci tiene que transcribirse con z/c, no con s
SESEO = [("La caza empieza al amanecer.", "caza"), ("Hay que cocer la pasta diez minutos.", "cocer"),
         ("Cien metros de remo a tope.", "cien"), ("Vas a abrazar el saco en las zancadas.", "abrazar")]
TERMINOS = {"HYROX": r"\b(hyrox|jai ?rox|hai ?rox)\b", "SkiErg": r"\b(ski ?erg|esqu[ií] ?erg)\b",
            "DEKA": r"\bdeka\b|\bdeca\b", "ATHX": r"\bathx\b|\ba ?te ?hache ?equis\b"}


def norm(s):
    s = unicodedata.normalize("NFC", s.lower())
    return re.sub(r"[^\wáéíóúüñ ]", " ", s).split()


def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev, d[j] = d[j], cur
    return d[len(h)] / max(1, len(r))


async def edge(texto, ruta):
    import edge_tts
    await edge_tts.Communicate(texto, "es-ES-AlvaroNeural", rate="-3%").save(ruta)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--referencia", required=True)
    ap.add_argument("--salida", default="voz-prueba")
    a = ap.parse_args()
    os.makedirs(a.salida, exist_ok=True)

    import torch, torchaudio
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel

    torch.set_num_threads(os.cpu_count() or 2)
    t = time.time()
    tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    print(f"Chatterbox cargado en {time.time() - t:.0f} s", flush=True)
    asr = WhisperModel("small", device="cpu", compute_type="int8")

    textos = FRASES + [f for f, _ in SESEO]
    res = {"chatterbox": [], "alvaro": []}
    for k, texto in enumerate(textos):
        rc, ra = f"{a.salida}/chatterbox-{k:02d}.wav", f"{a.salida}/alvaro-{k:02d}.mp3"
        t = time.time()
        wav = tts.generate(texto, language_id="es", audio_prompt_path=a.referencia, exaggeration=0.45, cfg_weight=0.5)
        torchaudio.save(rc, wav, tts.sr)
        print(f"  {k:02d} chatterbox en {time.time() - t:.0f} s", flush=True)
        asyncio.run(edge(texto, ra))
        for voz, ruta in (("chatterbox", rc), ("alvaro", ra)):
            segs, _ = asr.transcribe(ruta, language="es", beam_size=5)
            hyp = " ".join(s.text for s in segs).strip()
            res[voz].append({"texto": texto, "transcripcion": hyp, "wer": round(wer(texto, hyp), 3)})

    resumen = {}
    for voz, filas in res.items():
        frases = filas[: len(FRASES)]
        total = sum(len(norm(f["texto"])) for f in frases)
        w = sum(f["wer"] * len(norm(f["texto"])) for f in frases) / total
        terminos = {n: any(re.search(p, f["transcripcion"].lower()) for f in frases) for n, p in TERMINOS.items()}
        seseo = {pal: bool(re.search(rf"\b{pal}\b", f["transcripcion"].lower())) for f, (_, pal) in zip(filas[len(FRASES):], SESEO)}
        resumen[voz] = {"wer": round(w, 4), "terminos": terminos, "sin_seseo": seseo}

    c, al = resumen["chatterbox"], resumen["alvaro"]
    ok = c["wer"] < 0.05 and all(c["terminos"].values()) and all(c["sin_seseo"].values())
    gana = ok and c["wer"] <= al["wer"] and sum(c["terminos"].values()) >= sum(al["terminos"].values())
    resumen["ganador"] = "chatterbox" if gana else "alvaro"
    resumen["nota"] = "Decisión automática. Escuchar las muestras antes de cambiar instagram/reels/voz.json."
    json.dump({"resumen": resumen, "detalle": res}, open(f"{a.salida}/resultado.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(json.dumps(resumen, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    sys.exit(main())
