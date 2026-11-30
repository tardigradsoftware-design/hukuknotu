"""Özgün sentetik ses efektleri (lisans riski yok). Çıktı: public/sfx/*.wav (48 kHz mono)."""
from pathlib import Path
import numpy as np
import wave

SR = 48000
OUT = Path(__file__).resolve().parent.parent / "public/sfx"
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.002, r=0.1, curve=4.0):
    x = np.arange(n) / SR
    att = np.clip(x / max(a, 1e-4), 0, 1)
    rel = np.exp(-curve * x / max(r, 1e-4))
    return att * rel


def lp(x, cutoff):
    # tek kutuplu alçak geçiren (zamanla değişebilir)
    c = np.broadcast_to(np.asarray(cutoff, float), x.shape)
    k = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += k[i] * (x[i] - s); y[i] = s
    return y


def hp(x, cutoff):
    return x - lp(x, cutoff)


def save(name, x, peak=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def whoosh(d=0.45, up=True):
    n = int(SR * d); x = rng.standard_normal(n)
    p = np.linspace(0, 1, n)
    cut = 300 + 5000 * (p if up else 1 - p) ** 1.5
    y = lp(hp(x, 150), cut)
    e = np.sin(np.pi * p) ** 1.6
    return y * e


def click():
    n = int(SR * 0.05); x = t(0.05)
    tone = np.sin(2 * np.pi * 2400 * x) * env(n, 0.0005, 0.012, 3)
    noise = hp(rng.standard_normal(n), 2000) * env(n, 0.0003, 0.006, 3)
    return tone * 0.6 + noise * 0.5


def pop():
    n = int(SR * 0.12); x = t(0.12)
    f = 900 * np.exp(-x * 30) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.06, 3)


def thud():
    n = int(SR * 0.5); x = t(0.5)
    f = 110 * np.exp(-x * 8) + 45
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.25, 3)
    hit = lp(rng.standard_normal(n), 1800) * env(n, 0.0005, 0.03, 3)
    return body + hit * 0.7


def chime():
    d = 0.9; n = int(SR * d); x = t(d); y = np.zeros(n)
    for f0, delay in ((1046.5, 0.0), (1568.0, 0.09)):
        k = int(delay * SR); xx = x[: n - k]
        tone = (np.sin(2 * np.pi * f0 * xx) + 0.3 * np.sin(2 * np.pi * 2 * f0 * xx))
        y[k:] += tone * env(n - k, 0.004, 0.35, 3)
    return y


def alert():
    d = 0.42; n = int(SR * d); x = t(d); y = np.zeros(n)
    for f0, delay in ((740, 0.0), (554, 0.13)):
        k = int(delay * SR); xx = x[: n - k]
        sq = np.sign(np.sin(2 * np.pi * f0 * xx)) * 0.35 + np.sin(2 * np.pi * f0 * xx)
        y[k:] += lp(sq, 3000) * env(n - k, 0.002, 0.12, 3)
    return y


def tick():
    n = int(SR * 0.03)
    return hp(rng.standard_normal(n), 3000) * env(n, 0.0002, 0.006, 3)


def coin():
    d = 0.5; n = int(SR * d); x = t(d)
    y = sum(np.sin(2 * np.pi * f * x) * a for f, a in ((2637, 1), (3951, 0.5), (5274, 0.25)))
    return y * env(n, 0.001, 0.18, 3)


def riser(d=0.8):
    n = int(SR * d); x = t(d); p = x / d
    f = 200 + 1200 * p ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    nz = lp(rng.standard_normal(n), 600 + 6000 * p) * 0.6
    return (tone + nz) * p ** 2


def paper():
    n = int(SR * 0.35); p = np.linspace(0, 1, n)
    x = rng.standard_normal(n) * (0.4 + 0.6 * (rng.random(n) > 0.85))
    return lp(hp(x, 1200), 6000) * np.sin(np.pi * p) ** 0.8


def scribble(d=0.6):
    # kalem/kurşun kalem çizimi: modüle edilmiş bant geçiren gürültü
    n = int(SR * d); x = t(d)
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * (9 + 4 * np.sin(2 * np.pi * 1.3 * x)) * x)
    y = lp(hp(rng.standard_normal(n), 1800), 7000) * mod
    return y * np.sin(np.pi * x / d) ** 0.5


def marker(d=0.45):
    # keçeli kalem gıcırtısı
    n = int(SR * d); x = t(d)
    f = 900 + 180 * np.sin(2 * np.pi * 6 * x)
    squeak = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
    nz = lp(hp(rng.standard_normal(n), 600), 3500) * 0.8
    return (nz + squeak) * np.sin(np.pi * x / d) ** 0.7


def tape(d=0.35):
    n = int(SR * d); p = np.linspace(0, 1, n)
    crack = (rng.random(n) > 0.7) * rng.standard_normal(n)
    return hp(crack, 2500) * (1 - p) ** 0.6


def slap():
    n = int(SR * 0.25); x = t(0.25)
    body = lp(rng.standard_normal(n), 2500) * env(n, 0.0005, 0.05, 3)
    low = np.sin(2 * np.pi * 140 * x) * env(n, 0.001, 0.06, 3)
    return body + low * 0.8


def key():
    n = int(SR * 0.08); x = t(0.08)
    clack = hp(rng.standard_normal(n), 1500) * env(n, 0.0003, 0.01, 3)
    body = np.sin(2 * np.pi * 420 * x) * env(n, 0.0005, 0.02, 3)
    return clack + body * 0.6


def cut():
    # keskin dijital kesme (İsviçre stili)
    n = int(SR * 0.09); x = t(0.09)
    return np.sin(2 * np.pi * 180 * x) * env(n, 0.0003, 0.03, 3) + hp(rng.standard_normal(n), 4000) * env(n, 0.0002, 0.008, 3) * 0.6


if __name__ == "__main__":
    save("whoosh", whoosh()); save("whoosh_down", whoosh(0.4, False))
    save("click", click()); save("pop", pop()); save("thud", thud(), 0.9)
    save("chime", chime()); save("alert", alert()); save("tick", tick(), 0.5)
    save("coin", coin(), 0.6); save("riser", riser(), 0.7); save("paper", paper(), 0.6)
    save("scribble", scribble(), 0.5); save("scribble_long", scribble(1.2), 0.5); save("marker", marker(), 0.5)
    save("tape", tape(), 0.5); save("slap", slap(), 0.8); save("key", key(), 0.6); save("cut", cut(), 0.7)
    print("ok:", sorted(p.name for p in OUT.glob("*.wav")))
