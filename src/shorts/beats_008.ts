// VID_008 anlatım vuruşları (kelime indeksleri). Dört stil içerik mantığına göre: F (servis ekranı) → A (uyarı) → B (kanun) → F (çağrı).
import timing from "../timing/VID_008.json";
import { makeT, Timing } from "../lib/timing";

export const T = makeT(timing as Timing);
export const s = T.s;
export const e = T.e;
export const BEAT_STARTS = [0, 6, 18, 31];
export const DURATION = T.total + 24;
export const beat = (k: number) => ({
  from: k === 0 ? 0 : s(BEAT_STARTS[k]),
  to: k + 1 < BEAT_STARTS.length ? s(BEAT_STARTS[k + 1]) : DURATION,
});
export const AUDIO = "audio/kisa/VID_008_kisa.mp3";
