"""Kelime zamanlaması çıkarır (model gerektirmeyen yöntem).

TTS metni DEĞİŞTİRİLMEZ; yalnızca kelimelere zaman atanır.
1) ffmpeg silencedetect ile konuşma blokları bulunur.
2) Sessizlik boşlukları, hece oranına en yakın kelime sınırına yerleştirilir
   (noktalama sınırları tercih edilir).
3) Blok içinde kelimeler hece ağırlığına göre dağıtılır.

Kullanım: python3 scripts/align.py VID_003 kisa
"""
import json, re, subprocess, sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
VOWELS = set("aeıioöuüAEIİOÖUÜâîûÂÎÛ")


def load_text(vid: str, kind: str) -> str:
    wb = openpyxl.load_workbook(ROOT / f"data/tts/{kind}_tts1.xlsx", read_only=True)
    for row in wb.active.iter_rows(min_row=2, values_only=True):
        if row and str(row[0]).strip() == vid:
            return str(row[1]).strip()
    raise SystemExit(f"{vid} Excel'de yok")


def probe_duration(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout
    return float(out.strip())


def silences(path: Path, noise="-35dB", dur=0.12):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af",
                          f"silencedetect=noise={noise}:d={dur}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(starts, ends + [None] * (len(starts) - len(ends))))


def syl(word: str) -> int:
    return max(1, sum(c in VOWELS for c in word))


def main(vid: str, kind: str):
    audio = ROOT / f"public/audio/{kind}/{vid}_{kind}.mp3"
    text = load_text(vid, kind)
    total = probe_duration(audio)
    sil = silences(audio)
    words = text.split()
    w = [syl(x) + 0.6 for x in words]          # hece + sabit kelime payı
    cum = [0.0]
    for x in w:
        cum.append(cum[-1] + x)
    W = cum[-1]

    # konuşma başlangıcı / bitişi
    t0 = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    t1 = sil[-1][0] if sil and (sil[-1][1] is None or sil[-1][1] >= total - 0.1) else total
    inner = [(s, e) for s, e in sil if s > t0 + 0.05 and e is not None and e < t1 - 0.05]
    # birleşik boşlukları tek boşluk say
    gaps = []
    for s, e in inner:
        if gaps and s - gaps[-1][1] < 0.15:
            gaps[-1] = (gaps[-1][0], e)
        else:
            gaps.append((s, e))
    speech = (t1 - t0) - sum(e - s for s, e in gaps)

    # boşlukları kelime sınırlarına monoton DP ile eşle:
    # her bloğun süresi, hece ağırlığıyla orantılı olmalı; noktalama sınırı ödüllendirilir
    rate = speech / W
    n, G = len(words), len(gaps)
    edges = [t0] + [x for g in gaps for x in g] + [t1]
    seg = [(edges[2 * k], edges[2 * k + 1]) for k in range(G + 1)]   # konuşma blokları
    punct = [False] + [bool(re.search(r"[.,;:!?]$", words[i - 1])) for i in range(1, n)]
    INF = float("inf")
    # dp[k][i]: ilk k blok, ilk i kelimeyi kapsıyor
    dp = [[INF] * (n + 1) for _ in range(G + 2)]
    bk = [[-1] * (n + 1) for _ in range(G + 2)]
    dp[0][0] = 0.0
    for k in range(1, G + 2):
        dur = seg[k - 1][1] - seg[k - 1][0]
        for i in range(1, n + 1):
            if k == G + 1 and i != n:
                continue
            bonus = (-0.08 if punct[i] else 0.0) if i < n else 0.0
            for j in range(k - 1, i):
                if dp[k - 1][j] == INF:
                    continue
                c = dp[k - 1][j] + ((dur - rate * (cum[i] - cum[j])) / max(dur, 0.3)) ** 2 + bonus
                if c < dp[k][i]:
                    dp[k][i], bk[k][i] = c, j
    cuts, i = [], n
    for k in range(G + 1, 0, -1):
        j = bk[k][i]
        if k > 1:
            cuts.append(j)
        i = j
    cuts.reverse()
    boundaries = {c: gaps[gi] for gi, c in enumerate(cuts)}

    # blokları kur
    cuts = sorted(boundaries)
    blocks, start_i, start_t = [], 0, t0
    for i in cuts:
        s, e = boundaries[i]
        blocks.append((start_i, i, start_t, s))
        start_i, start_t = i, e
    blocks.append((start_i, len(words), start_t, t1))

    out_words = []
    for bi, (a, b, ts, te) in enumerate(blocks):
        bw = sum(w[a:b])
        t = ts
        for k in range(a, b):
            d = (te - ts) * w[k] / bw
            out_words.append({"i": k, "w": words[k], "start": round(t, 3),
                              "end": round(t + d, 3), "block": bi})
            t += d
    data = {
        "id": vid, "kind": kind, "text": text, "duration": round(total, 3),
        "method": "silence+syllable",
        "blocks": [{"i": bi, "start": round(ts, 3), "end": round(te, 3),
                    "text": " ".join(words[a:b])} for bi, (a, b, ts, te) in enumerate(blocks)],
        "words": out_words,
    }
    if " ".join(x["w"] for x in out_words) != text:
        raise SystemExit("HATA: metin bütünlüğü bozuldu")
    dst = ROOT / f"src/timing/{vid}.json"
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    for b in data["blocks"]:
        print(f'{b["start"]:6.2f}-{b["end"]:6.2f}  {b["text"]}')


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
