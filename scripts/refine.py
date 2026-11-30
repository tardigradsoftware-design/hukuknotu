"""Whisper kelime zamanlarını ffmpeg sessizlik sınırlarına oturtur (hibrit hizalama).

Whisper: kelime sırası/kaba zaman. silencedetect: kesin duraklama sınırları.
Kullanım: python3 scripts/refine.py VID_003 kisa
"""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from align import ROOT, silences  # noqa: E402

TOL = 0.35


def refine(data: dict, audio: Path) -> dict:
    words = data["words"]
    sil = silences(audio)
    total = data["duration"]
    snapped = 0
    for s, e in sil:
        if e is None or s < 0.05:          # baştaki sessizlik
            if s < 0.05 and e is not None and e < words[0]["end"]:
                words[0]["start"] = round(e, 3)
            if e is None or e >= total - 0.1:
                if words[-1]["start"] < s < words[-1]["end"] + TOL:
                    words[-1]["end"] = round(s, 3)
            continue
        if e >= total - 0.1:
            if words[-1]["start"] < s:
                words[-1]["end"] = round(s, 3)
            continue
        best, bc = None, 9e9
        for k in range(1, len(words)):
            c = abs(words[k - 1]["end"] - s) + abs(words[k]["start"] - e)
            if c < bc:
                best, bc = k, c
        if best is not None and abs(words[best - 1]["end"] - s) < TOL and abs(words[best]["start"] - e) < TOL + (e - s):
            a, b = words[best - 1], words[best]
            if s > a["start"] + 0.05 and e < b["end"] - 0.05:
                a["end"], b["start"] = round(s, 3), round(e, 3)
                snapped += 1
    blocks, cur = [], [words[0]]
    for prev, w in zip(words, words[1:]):
        if w["start"] - prev["end"] > 0.1:
            blocks.append(cur); cur = []
        cur.append(w)
    blocks.append(cur)
    for bi, bl in enumerate(blocks):
        for w in bl:
            w["block"] = bi
    data["blocks"] = [{"i": bi, "start": bl[0]["start"], "end": bl[-1]["end"],
                       "text": " ".join(w["w"] for w in bl)} for bi, bl in enumerate(blocks)]
    data["method"] = data["method"].split("+")[0] + "+silence-snap"
    data["snapped"] = snapped
    return data


def main(vid, kind):
    p = ROOT / f"src/timing/{vid}.json"
    data = refine(json.loads(p.read_text()), ROOT / f"public/audio/{kind}/{vid}_{kind}.mp3")
    p.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    print(f"{vid}: {data['snapped']} sınır sessizliğe oturtuldu")
    for b in data["blocks"]:
        print(f'{b["start"]:6.2f}-{b["end"]:6.2f}  {b["text"]}')


if __name__ == "__main__":
    main(*sys.argv[1:])
