"""Whisper (faster-whisper) ile kelime zamanlaması.

TTS metni DEĞİŞTİRİLMEZ. Whisper yalnızca zaman kaynağıdır; kelimeler Excel
metninden gelir. Eşleşmeyen kelimelerin zamanı komşulardan enterpole edilir.
Metin/ses uyuşmazlık oranı raporlanır.

Kullanım: python3 scripts/align_whisper.py VID_003 kisa [model]
"""
import difflib, json, re, subprocess, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel

sys.path.insert(0, str(Path(__file__).resolve().parent))
from align import ROOT, load_text, probe_duration, syl  # noqa: E402
from refine import refine  # noqa: E402


def norm(w: str) -> str:
    w = w.replace("İ", "i").replace("I", "ı").lower()
    return re.sub(r"[^\wçğıöşü]", "", w)


def main(vid, kind, model_name="medium"):
    audio = ROOT / f"public/audio/{kind}/{vid}_{kind}.mp3"
    text = load_text(vid, kind)
    words = text.split()
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(audio), "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    samples = np.frombuffer(pcm, dtype=np.float32)
    segs, _ = model.transcribe(samples, language="tr", word_timestamps=True,
                               initial_prompt=text, vad_filter=False, beam_size=5)
    hyp = [w for s in segs for w in s.words]
    a = [norm(w) for w in words]
    b = [norm(w.word) for w in hyp]
    times = [None] * len(words)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    matched = 0
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                h = hyp[j1 + k]
                times[i1 + k] = [h.start, h.end]
                matched += 1
        elif tag == "replace" and j2 > j1:
            # blok içinde hece oranıyla dağıt
            ts, te = hyp[j1].start, hyp[j2 - 1].end
            ws = [syl(words[i]) for i in range(i1, i2)]
            t = ts
            for i, x in zip(range(i1, i2), ws):
                d = (te - ts) * x / sum(ws)
                times[i] = [t, t + d]
                t += d
    # boşlukları enterpole et
    total = probe_duration(audio)
    for i in range(len(words)):
        if times[i] is None:
            prev_end = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
            nxt = next((j for j in range(i + 1, len(words)) if times[j]), None)
            nxt_start = times[nxt][0] if nxt is not None else total
            span = (nxt if nxt is not None else len(words)) - i
            d = (nxt_start - prev_end) / span
            times[i] = [prev_end, prev_end + d]
    out = [{"i": i, "w": words[i], "start": round(t[0], 3), "end": round(t[1], 3)}
           for i, t in enumerate(times)]
    # blokları: >0.12 sn boşluklarda böl
    blocks, cur = [], [out[0]]
    for prev, w in zip(out, out[1:]):
        if w["start"] - prev["end"] > 0.12:
            blocks.append(cur); cur = []
        cur.append(w)
    blocks.append(cur)
    for bi, bl in enumerate(blocks):
        for w in bl:
            w["block"] = bi
    data = {"id": vid, "kind": kind, "text": text, "duration": round(total, 3),
            "method": f"whisper-{model_name}",
            "match_ratio": round(matched / len(words), 3),
            "asr_text": " ".join(h.word.strip() for h in hyp),
            "blocks": [{"i": bi, "start": bl[0]["start"], "end": bl[-1]["end"],
                        "text": " ".join(w["w"] for w in bl)} for bi, bl in enumerate(blocks)],
            "words": out}
    assert " ".join(w["w"] for w in out) == text
    data = refine(data, audio)
    dst = ROOT / f"src/timing/{vid}.json"
    dst.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    print(f"{vid}: eşleşme %{data['match_ratio']*100:.0f}")
    if data["match_ratio"] < 0.85:
        print("UYARI: metin/ses uyuşmazlığı olabilir")
        print("ASR:", data["asr_text"])
    for b in data["blocks"]:
        print(f'{b["start"]:6.2f}-{b["end"]:6.2f}  {b["text"]}')


if __name__ == "__main__":
    main(*sys.argv[1:])
