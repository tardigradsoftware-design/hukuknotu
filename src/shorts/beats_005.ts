// VID_005 anlatım vuruşları
import timing from "../timing/VID_005.json";
import { makeT, Timing } from "../lib/timing";

export const T = makeT(timing as Timing);
export const s = T.s;
export const e = T.e;
// word-index sınırları: doğal cümle durakları
export const BEAT_STARTS = [0, 3, 7, 9, 10, 14, 16, 23, 24, 32, 33];
export const DURATION = T.total + 24;
export const beat = (k: number) => ({
  from: k === 0 ? 0 : s(BEAT_STARTS[k]),
  to: k + 1 < BEAT_STARTS.length ? s(BEAT_STARTS[k + 1]) : DURATION,
});
export const AUDIO = "audio/kisa/VID_005_kisa.mp3";
