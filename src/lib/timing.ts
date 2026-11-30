import { FPS } from "../theme";

export type Word = { i: number; w: string; start: number; end: number; block: number };
export type Block = { i: number; start: number; end: number; text: string };
export type Timing = { id: string; text: string; duration: number; words: Word[]; blocks: Block[]; method: string };

export const sec = (s: number) => Math.round(s * FPS);

export const makeT = (t: Timing) => ({
  /** i. kelimenin başlangıç karesi */
  s: (i: number) => sec(t.words[i].start),
  /** i. kelimenin bitiş karesi */
  e: (i: number) => sec(t.words[i].end),
  words: t.words,
  total: sec(t.duration),
});
