// Karışık stil motoru — video başına kısa sahne planı (src/plans/<ID>.json).
// Plan, LLM tarafından yazılır; kelime indeksleri yerine metindeki kelimeler verilir, motor zamanlamayı kendisi bulur.
import { FPS } from "../theme";
import type { Timing, Word } from "../lib/timing";

/** Çıktı hızı: ses 1.35x çalar, tüm zamanlamalar 1/1.35 ölçeklenir (kare atlama yok). */
export const SPEED = 1.35;

export type Style = "A" | "B" | "E" | "F";
export type Row = [string, string] | [string, string, "!"];

export type Beat = {
  /** sahnenin başladığı kelime (metinde geçtiği gibi) */
  at: string;
  st: Style;
  /** sahne tipi — A: hook|not|count  B: note|steps  E: zoom  F: phone|cta */
  sc: string;
  /** satırlar / maddeler. Her satır kendi ilk kelimesi okunduğunda belirir. "~" ile başlayan madde üstü çizilir. */
  t?: string[];
  /** vurgulanacak satır indeksi */
  hi?: number;
  /** A.not: büyük kelime ve olumsuzlayan kelime */
  big?: string;
  neg?: string;
  /** A.count: hedef sayı */
  n?: number;
  unit?: string;
  /** üst etiket */
  label?: string;
  /** F.phone */
  title?: string;
  rows?: Row[];
  /** F.cta: yorumlara yazılacak kelime */
  word?: string;
};

export type Plan = {
  id: string; seed?: number; accent?: string; mascot?: "yok" | "papyon" | "kep"; beats: Beat[];
  /** Stil değişiminde geçiş: "soft" = her zaman portal (yumuşak), "hard" = her zaman sert kesme. Boş: stil değişince portal, değişmezse sert kesme. */
  transition?: "soft" | "hard";
};

export type SWord = Word & { f0: number; f1: number };

const norm = (s: string) =>
  s.toLocaleLowerCase("tr-TR").replace(/[^a-zçğıöşü0-9]/g, "");

/** Zamanlamayı hıza göre kare cinsine çevirir */
export const scaleWords = (t: Timing, speed = SPEED): SWord[] =>
  t.words.map((w) => ({ ...w, f0: Math.round((w.start / speed) * FPS), f1: Math.round((w.end / speed) * FPS) }));

/** `from` indeksinden itibaren metin parçasının ilk kelimesini bulur; yoksa -1 */
export const findWord = (words: SWord[], token: string, from = 0, to = words.length) => {
  const first = norm(token.replace(/^~/, "").split(/\s+/)[0] ?? "");
  if (!first) return -1;
  for (let i = from; i < to; i++) if (norm(words[i].w) === first) return i;
  for (let i = from; i < to; i++) if (norm(words[i].w).startsWith(first) || first.startsWith(norm(words[i].w))) return i;
  return -1;
};

export type Resolved = Beat & { from: number; to: number; w0: number; w1: number; cues: number[]; k: number };

/** Plan vuruşlarını kare aralıklarına ve satır işaret karelerine çözer */
export const resolve = (plan: Plan, words: SWord[], total: number): Resolved[] => {
  const starts: number[] = [];
  let cur = 0;
  plan.beats.forEach((b, k) => {
    const i = k === 0 ? 0 : findWord(words, b.at, cur);
    const idx = i < 0 ? Math.min(words.length - 1, Math.round((k / plan.beats.length) * words.length)) : i;
    starts.push(Math.max(idx, cur));
    cur = Math.max(idx, cur) + 1;
  });
  return plan.beats.map((b, k) => {
    const w0 = starts[k];
    const w1 = k + 1 < starts.length ? starts[k + 1] : words.length;
    const from = k === 0 ? 0 : words[w0].f0 - 3;
    const to = k + 1 < starts.length ? words[starts[k + 1]].f0 - 3 : total;
    // işaret sırası: t satırları, ardından big, neg, word (varsa)
    const items = [...(b.t ?? []), ...[b.big, b.neg, b.word].filter((x): x is string => !!x)];
    let c = w0;
    const cues = items.map((line, n) => {
      const i = findWord(words, line, c, w1);
      if (i >= 0) { c = i + 1; return words[i].f0 - from; }
      return Math.round(((n + 0.3) / Math.max(1, items.length)) * (to - from) * 0.8);
    });
    return { ...b, from, to, w0, w1, cues, k };
  });
};

/** Basit tohumlu rastgele (0..1) */
export const rnd = (seed: number, n: number) => {
  const x = Math.sin(seed * 9301 + n * 49297) * 233280;
  return x - Math.floor(x);
};
