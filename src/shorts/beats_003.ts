// VID_003 anlatım vuruşları (kelime indeksleri). Üç stil de aynı vuruşlara senkronlu.
import timing from "../timing/VID_003.json";
import { makeT, Timing } from "../lib/timing";

export const T = makeT(timing as Timing);
export const s = T.s;
export const e = T.e;
export const BEAT_STARTS = [0, 3, 7, 9, 14, 20, 26, 29, 34, 37, 43];
export const DURATION = T.total + 24;
export const beat = (k: number) => ({
  from: k === 0 ? 0 : s(BEAT_STARTS[k]),
  to: k + 1 < BEAT_STARTS.length ? s(BEAT_STARTS[k + 1]) : DURATION,
});
export const AUDIO = "audio/kisa/VID_003_kisa.mp3";
