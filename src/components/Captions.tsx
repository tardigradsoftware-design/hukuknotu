import React from "react";
import { useCurrentFrame } from "remotion";
import { sp, mix } from "../lib/anim";
import { sec, Word } from "../lib/timing";
import { C, F } from "../theme";

type Page = { words: Word[]; from: number; to: number };

/** Kelimeleri ekran sayfalarına böler (blok sınırına saygılı, ≤3 kelime / ≤20 karakter). */
export const paginate = (words: Word[], maxWords = 3, maxChars = 20): Page[] => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    const newBlock = cur.length && cur[cur.length - 1].block !== w.block;
    if (cur.length && (newBlock || cur.length >= maxWords || len > maxChars)) {
      pages.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) pages.push(cur);
  return pages.map((ws, k) => {
    const next = pages[k + 1];
    const last = ws[ws.length - 1];
    const to = next && next[0].block === last.block ? sec(next[0].start) : sec(last.end + 0.3);
    return { words: ws, from: sec(ws[0].start) - 2, to };
  });
};

/** Kinetik altyazı: kelime kelime belirir, konuşulan kelime vurgulanır. */
export const Captions: React.FC<{
  words: Word[];
  color: (i: number) => string | undefined;
  y?: number;
}> = ({ words, color, y = 1390 }) => {
  const f = useCurrentFrame();
  const pages = paginate(words);
  const page = pages.find((p) => f >= p.from && f < p.to);
  if (!page) return null;
  const out = Math.min(1, Math.max(0, (f - (page.to - 4)) / 4));
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: y,
        transform: "translateY(-50%)",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "baseline",
        columnGap: 26,
        rowGap: 4,
        opacity: 1 - out,
        filter: `blur(${out * 8}px)`,
      }}
    >
      {page.words.map((w) => {
        const st = sec(w.start);
        const p = sp(f, st - 2, 13, 220, 0.6);
        const speaking = f >= st && f < sec(w.end) + 2;
        const c = color(w.i);
        return (
          <span
            key={w.i}
            style={{
              fontFamily: F.display,
              fontWeight: 900,
              fontSize: 104,
              lineHeight: 1.08,
              letterSpacing: -2.5,
              color: c ?? (speaking ? C.ink : "rgba(245,241,232,0.82)"),
              opacity: f < st - 2 ? 0 : 1,
              transform: `translateY(${mix(p, 40, 0)}px) scale(${mix(p, 0.86, 1) * (speaking ? 1.04 : 1)})`,
              filter: `blur(${mix(p, 10, 0)}px)`,
              textShadow: c ? `0 0 40px ${c}66, 0 6px 30px rgba(0,0,0,0.6)` : "0 6px 30px rgba(0,0,0,0.6)",
              display: "inline-block",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
