# Hukuk Notu — Video Üretim Hattı

Remotion (React) ile TTS seslerinden kısa (9:16) ve uzun (16:9) video üretimi.

## Akış
1. **Veri:** `data/tts/kisa_tts1.xlsx` (video id → TTS metni), ses: `public/audio/kisa/<ID>_kisa.mp3`
2. **Hizalama:** `jobs/align.txt` dosyasına `VID_003 kisa` yazıp push → GitHub Actions Whisper ile kelime zamanlarını çıkarır,
   ardından ffmpeg sessizlik sınırlarına oturtur (`scripts/refine.py`) → `src/timing/<ID>.json`. TTS metni değiştirilmez.
3. **Ses efektleri:** `python3 scripts/sfx.py` → `public/sfx/*.wav` (tamamen sentetik, lisanssız). Müzik yok.
4. **Taslak (GitHub Actions):** `jobs/render.txt` içine `VID-003 draft` yazıp push → Actions render alır, `previews/` içine commit eder. Yerelde: `node scripts/render.mjs VID-003 draft` → `previews/VID_003_draft.mp4` (360x640, en düşük kalite)
5. **Final (yalnızca onay sonrası):** `node scripts/render.mjs VID-003 final` → `renders/final/` (1080x1920, CRF 18, AAC 320k)

Yerelde Playwright Chromium kullanmak için: `BROWSER_EXECUTABLE=/opt/pw-browsers/chromium`.

## Durum
| Video | Taslak | Onay | Final |
|---|---|---|---|
| VID_003 (kısa) | ✅ `previews/VID_003_draft.mp4` | bekliyor | — |
