/**
 * VID_003 · STİL A — "İsviçre Kinetik Tipografi"
 * Beyaz + nokta ızgara, siyah + tek vurgu kırmızısı. Görselin kendisi tipografi:
 * maske açılışları, dev rakamlar, sert kesmeler, tam ekran renk panelleri. Kart/ikon yok.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { AUDIO, beat, DURATION, s, T } from "./beats_003";

const P = { bg: "#FFFFFF", ink: "#0A0A0A", red: "#FF2D20", gray: "#9A9A9A", dot: "rgba(10,10,10,0.2)" };
const D = "InterDisplay, Inter, sans-serif";
const M = "PlexMono, monospace";
const L = 90; // sol kenar boşluğu (ızgara)
const expo = Easing.bezier(0.16, 1, 0.3, 1);
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: expo });

/** Maske içinden yukarı kayarak açılan satır */
/** Metni 900 px genişliğe sığdıran yazı boyutu (Inter Display Black ortalama glif genişliğine göre) */
export const fit = (text: string, max: number, width = 900) => {
  const upper = text.replace(/[^A-ZÇĞİÖŞÜ]/g, "").length / Math.max(1, text.length);
  const ratio = 0.6 + upper * 0.12;
  return Math.min(max, Math.floor(width / (text.length * ratio)));
};
const Up: React.FC<{ f: number; at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({ f, at, children, style, dur = 9 }) => {
  const p = io(f, at, at + dur);
  const fs = typeof children === "string" && style?.fontSize ? fit(children, Number(style.fontSize)) : style?.fontSize;
  return (
    <div style={{ overflow: "hidden", lineHeight: 0.92, paddingTop: 14, paddingBottom: 8, marginTop: -14 }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, whiteSpace: "nowrap", ...style, fontSize: fs }}>{children}</div>
    </div>
  );
};

const Big: React.CSSProperties = { fontFamily: D, fontWeight: 900, fontSize: 230, letterSpacing: -9, color: P.ink };
const Label: React.FC<{ n: string; t: string }> = ({ n, t }) => (
  <div style={{ position: "absolute", left: L, top: 300, fontFamily: M, fontWeight: 600, fontSize: 30, letterSpacing: 3, color: P.ink, display: "flex", gap: 18 }}>
    <span style={{ color: P.red }}>{n}</span>
    <span>—</span>
    <span>{t}</span>
  </div>
);

const Dots: React.FC = () => (
  <AbsoluteFill style={{ backgroundImage: `radial-gradient(${P.dot} 2.4px, transparent 2.8px)`, backgroundSize: "45px 45px", backgroundPosition: "22px 22px" }} />
);

const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const k = [...Array(11).keys()].reverse().find((i) => f >= beat(i).from) ?? 0;
  const t = (f / 30).toFixed(1).padStart(4, "0");
  const ink = k === 7 ? P.bg : P.ink;
  return (
    <>
      <div style={{ position: "absolute", left: L, top: 110, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 30, height: 30, background: P.red }} />
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 38, letterSpacing: -1, color: ink }}>Hukuk Notu</span>
      </div>
      <div style={{ position: "absolute", right: L, top: 118, fontFamily: M, fontWeight: 500, fontSize: 28, color: ink }}>
        {String(k + 1).padStart(2, "0")}/11 · {t}s
      </div>
      <div style={{ position: "absolute", left: L, right: L, top: 190, height: 4, background: "rgba(10,10,10,0.1)" }}>
        <div style={{ height: "100%", width: `${(f / DURATION) * 100}%`, background: ink }} />
      </div>
    </>
  );
};

// Kesme tipi sahne (geçiş efekti yok — sert kesme)
const Cut: React.FC<{ k: number; children: (f: number) => React.ReactNode; bg?: string }> = ({ k, children, bg }) => {
  const b = beat(k);
  return (
    <Sequence from={b.from} durationInFrames={b.to - b.from} layout="none">
      <Frame bg={bg}>{children}</Frame>
    </Sequence>
  );
};
const Frame: React.FC<{ bg?: string; children: (f: number) => React.ReactNode }> = ({ bg, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: bg }}>
      {bg && <AbsoluteFill style={{ background: P.bg, clipPath: `inset(0 0 ${io(f, 0, 7) * 100}% 0)` }} />}
      {children(f)}
    </AbsoluteFill>
  );
};
const at = (i: number, k: number) => s(i) - beat(k).from; // sahne içi kare

// ── Sahneler ──────────────────────────────────────────────────────
const S0 = (f: number) => (
  <>
    <Label n="01" t="KREDİ" />
    <div style={{ position: "absolute", right: L, top: 330, width: 220, height: 220, borderRadius: "50%", background: P.red, transform: `scale(${io(f, 4, 16)})` }} />
    <div style={{ position: "absolute", left: L, top: 640 }}>
      <Up f={f} at={0} style={Big}>Bankadan</Up>
      <Up f={f} at={at(1, 0) - 3} style={Big}>kredi</Up>
      <div style={{ height: 26, width: 560 * io(f, at(1, 0), at(1, 0) + 12), background: P.red, margin: "4px 0 18px" }} />
      <Up f={f} at={at(2, 0) - 3} style={{ ...Big, color: P.gray }}>çekerken</Up>
    </div>
  </>
);

const S1 = (f: number) => {
  const split = io(f, 0, 10);
  const lira = io(f, at(5, 1) - 4, at(5, 1) + 10);
  return (
    <>
      <Label n="02" t="KESİNTİ" />
      <div style={{ position: "absolute", top: 520, left: 0, width: 540 - split * 60, height: 14, background: P.ink }} />
      <div style={{ position: "absolute", top: 520, right: 0, width: 540 - split * 60, height: 14, background: P.ink }} />
      <div style={{ position: "absolute", top: 470, left: 0, right: 0, textAlign: "center", fontFamily: M, fontSize: 36, color: P.red, opacity: split }}>✂ kesilen</div>
      <div style={{ position: "absolute", right: -60, top: 520, fontFamily: D, fontWeight: 900, fontSize: 980, lineHeight: 1, color: P.red, transform: `translateY(${(1 - lira) * 200}px) rotate(${(1 - lira) * -20}deg)`, opacity: lira }}>₺</div>
      <div style={{ position: "absolute", left: L, top: 820 }}>
        <Up f={f} at={at(5, 1) - 2} style={{ ...Big, color: "transparent", WebkitTextStroke: `5px ${P.ink}` }}>binlerce</Up>
        <Up f={f} at={at(6, 1) - 2} style={Big}>liralık</Up>
      </div>
    </>
  );
};

const S2 = (f: number) => (
  <>
    <Label n="03" t="KONU" />
    <div style={{ position: "absolute", left: 0, top: 640, height: 560, width: `${io(f, 0, 8) * 100}%`, background: P.ink }} />
    <div style={{ position: "absolute", left: L, top: 700 }}>
      <Up f={f} at={3} style={{ ...Big, color: P.bg }}>hayat</Up>
      <Up f={f} at={at(8, 2) - 2} style={{ ...Big, color: P.red }}>sigortası</Up>
    </div>
  </>
);

const S3 = (f: number) => {
  const z = at(12, 3), dg = at(13, 3);
  const strike = io(f, dg - 2, dg + 5);
  const shake = f > dg && f < dg + 8 ? (random(f) - 0.5) * 30 : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, 0)` }}>
      <div style={{ position: "absolute", left: L, top: 300, fontFamily: M, fontWeight: 600, fontSize: 30, letterSpacing: 3, color: P.bg }}>04 — GERÇEK</div>
      <div style={{ position: "absolute", left: L, top: 520 }}>
        <Up f={f} at={2} style={{ ...Big, fontSize: 120, letterSpacing: -4, color: P.bg }}>aslında</Up>
        <Up f={f} at={at(10, 3) - 2} style={{ ...Big, fontSize: 120, letterSpacing: -4, color: P.bg }}>yasal olarak</Up>
        <div style={{ position: "relative", marginTop: 40 }}>
          <Up f={f} at={z - 3} style={{ ...Big, fontSize: 215, color: P.bg }}>ZORUNLU</Up>
          <div style={{ position: "absolute", left: -10, top: "46%", height: 30, width: `${strike * 104}%`, background: P.ink }} />
        </div>
        <Up f={f} at={dg - 1} dur={6} style={{ ...Big, fontSize: 300, color: P.ink }}>DEĞİL.</Up>
      </div>
    </div>
  );
};

const SCR = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";
const S4 = (f: number) => {
  const word = "MECBURİ";
  const a = at(16, 4), b = at(18, 4) + 6;
  const hollow = io(f, b, b + 8);
  const txt = word.split("").map((ch, i) => {
    if (f < a - 4) return "";
    const resolve = a + ((b - a) * (i + 1)) / word.length;
    return f >= resolve ? ch : SCR[Math.floor(random(`${i}-${Math.floor(f / 2)}`) * SCR.length)];
  }).join("");
  return (
    <>
      <Label n="05" t="ALGI" />
      <div style={{ position: "absolute", left: L, top: 560 }}>
        <Up f={f} at={0} style={{ ...Big, fontSize: 130, letterSpacing: -4 }}>Banka sana</Up>
        <div style={{ ...Big, fontSize: fit("“MECBURİ”", 205), letterSpacing: -6, marginTop: 30, whiteSpace: "nowrap", color: hollow > 0.5 ? "transparent" : P.red, WebkitTextStroke: hollow > 0.5 ? `5px ${P.red}` : undefined, minHeight: 210 }}>
          “{txt}”
        </div>
        <Up f={f} at={at(17, 4) - 1} style={{ ...Big, fontSize: 130, letterSpacing: -4, color: P.gray }}>gibi gösterse de</Up>
      </div>
    </>
  );
};

const S5 = (f: number) => {
  const nodes = [
    { at: at(20, 5), t: "Kredi alındı", mark: "●", c: P.ink },
    { at: at(23, 5), t: "Şubeye gitmek", mark: "✕", c: P.red, off: true },
    { at: at(25, 5), t: "Gerek yok", mark: "→", c: P.ink },
  ];
  return (
    <>
      <Label n="06" t="SÜREÇ" />
      <div style={{ position: "absolute", left: L + 40, top: 520, width: 6, height: 740 * io(f, 0, at(25, 5) + 6), background: P.ink }} />
      {nodes.map((n, k) => {
        const p = io(f, n.at - 3, n.at + 7);
        return (
          <div key={k} style={{ position: "absolute", left: L, top: 500 + k * 300, display: "flex", alignItems: "center", gap: 50, opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>
            <div style={{ width: 92, height: 92, borderRadius: "50%", background: n.off ? P.red : P.ink, color: P.bg, display: "grid", placeItems: "center", fontFamily: D, fontWeight: 900, fontSize: 52 }}>{n.mark}</div>
            <div>
              <div style={{ fontFamily: M, fontSize: 28, color: P.gray }}>{String(k + 1).padStart(2, "0")}</div>
              <div style={{ ...Big, fontSize: 104, letterSpacing: -3, color: n.off ? P.gray : P.ink, textDecoration: n.off && f > n.at + 6 ? `line-through ${P.red} 12px` : "none" }}>{n.t}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

const S6 = (f: number) => {
  const red = io(f, at(27, 6) - 2, at(27, 6) + 5);
  return (
    <>
      <Label n="07" t="İŞLEM" />
      <div style={{ position: "absolute", left: L, top: 620, position2: "relative" } as React.CSSProperties}>
        <div style={{ position: "relative" }}>
          <Up f={f} at={0} style={Big}>poliçeyi</Up>
          <div style={{ position: "absolute", left: -20, top: 20, height: 200, width: `${red * 108}%`, background: P.ink }} />
        </div>
        <Up f={f} at={at(27, 6) + 2} dur={6} style={{ ...Big, fontSize: 290, color: P.red, marginTop: 30 }}>İPTAL</Up>
        <Up f={f} at={at(28, 6) - 2} style={{ ...Big, fontSize: 130, color: P.gray, marginTop: 10 }}>edip</Up>
      </div>
    </>
  );
};

const S7 = (f: number) => {
  const p = interpolate(f, [4, at(32, 7) + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <div style={{ position: "absolute", left: L, top: 300, fontFamily: M, fontWeight: 600, fontSize: 30, letterSpacing: 3, color: P.bg }}>08 — İADE · KURUŞU KURUŞUNA</div>
      <div style={{ position: "absolute", left: L - 10, top: 470, fontFamily: D, fontWeight: 900, fontSize: 480, letterSpacing: -26, color: P.bg, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
        {Math.round(p * 100)}
        <span style={{ fontSize: 200, color: P.red, letterSpacing: -6 }}>%</span>
      </div>
      <div style={{ position: "absolute", left: L, right: L, top: 1060, display: "flex", gap: 14, height: 200, alignItems: "flex-end" }}>
        {Array.from({ length: 10 }).map((_, k) => {
          const q = Math.max(0, Math.min(1, p * 10 - k));
          return <div key={k} style={{ flex: 1, height: `${q * 100}%`, background: k === 9 && q >= 1 ? P.red : P.bg }} />;
        })}
      </div>
    </>
  );
};

const S8 = (f: number) => {
  const w = "SİGORTA";
  const n = Math.round(interpolate(f, [at(35, 8) - 2, at(36, 8) - 2], [0, w.length], clamp));
  return (
    <>
      <Label n="09" t="YORUMLARA YAZ ↓" />
      <div style={{ position: "absolute", left: L, top: 560 }}>
        <Up f={f} at={0} style={{ ...Big, fontSize: 130, letterSpacing: -4, color: P.gray }}>Yorumlara</Up>
        <div style={{ display: "flex", alignItems: "center", marginTop: 30 }}>
          <span style={{ ...Big, fontSize: fit("SİGORTA", 210, 840), letterSpacing: -6 }}>{w.slice(0, n)}</span>
          <span style={{ width: 34, height: 190, background: P.red, marginLeft: 10, opacity: Math.floor(f / 7) % 2 ? 1 : 0.15 }} />
        </div>
        <div style={{ height: 14, width: 900 * io(f, at(36, 8) - 4, at(36, 8) + 8), background: P.ink, marginTop: 20 }} />
        <Up f={f} at={at(36, 8) - 2} style={{ ...Big, fontSize: 130, letterSpacing: -4, color: P.red, marginTop: 30 }}>yaz.</Up>
      </div>
    </>
  );
};

const S9 = (f: number) => {
  const rows = [
    { at: at(37, 9), n: "01", t: "Kredi hayat sigortası" },
    { at: at(40, 9), n: "02", t: "parasını" },
    { at: at(41, 9), n: "03", t: "geri alma" },
  ];
  return (
    <>
      <Label n="10" t="REHBER" />
      <div style={{ position: "absolute", left: L, right: L, top: 540 }}>
        {rows.map((r, k) => {
          const p = io(f, r.at - 3, r.at + 8);
          return (
            <div key={k} style={{ borderTop: `6px solid ${P.ink}`, padding: "26px 0 40px", display: "flex", gap: 40, opacity: p > 0 ? 1 : 0 }}>
              <span style={{ fontFamily: M, fontWeight: 600, fontSize: 40, color: P.red, paddingTop: 14 }}>{r.n}</span>
              <div style={{ overflow: "hidden" }}>
                <div style={{ ...Big, fontSize: 104, letterSpacing: -3, lineHeight: 1.1, transform: `translateY(${(1 - p) * 110}%)` }}>{r.t}</div>
              </div>
            </div>
          );
        })}
        <div style={{ height: 6, width: `${io(f, at(42, 9), at(42, 9) + 10) * 100}%`, background: P.ink }} />
      </div>
    </>
  );
};

const S10 = (f: number) => {
  const end = io(f, at(45, 10) + 10, at(45, 10) + 22);
  return (
    <>
      <div style={{ position: "absolute", left: L, top: 600 }}>
        <Up f={f} at={0} style={{ ...Big, fontSize: 150, letterSpacing: -5, color: P.gray }}>rehberini</Up>
        <Up f={f} at={at(44, 10) - 2} style={Big}>hemen</Up>
        <Up f={f} at={at(45, 10) - 2} style={{ ...Big, color: P.red }}>göndereyim.</Up>
      </div>
      <AbsoluteFill style={{ background: P.red, clipPath: `inset(${(1 - end) * 100}% 0 0 0)` }}>
        <div style={{ position: "absolute", left: L, bottom: 380 }}>
          <div style={{ ...Big, fontSize: 280, color: P.bg, letterSpacing: -12, lineHeight: 0.85 }}>Hukuk</div>
          <div style={{ ...Big, fontSize: 280, color: P.ink, letterSpacing: -12, lineHeight: 0.85 }}>Notu.</div>
        </div>
      </AbsoluteFill>
    </>
  );
};

// küçük altyazı yalnızca tipografinin anlatıyı yazmadığı sahnelerde
const SUB_BEATS = [1, 5, 7, 9];
const Sub: React.FC = () => {
  const f = useCurrentFrame();
  const k = [...Array(11).keys()].reverse().find((i) => f >= beat(i).from) ?? 0;
  if (!SUB_BEATS.includes(k)) return null;
  const page = paginate(T.words, 6, 30).find((p) => f >= p.from && f < p.to);
  if (!page) return null;
  const dark = k === 7;
  return (
    <div style={{ position: "absolute", left: L, right: L, top: 1560, fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 54, lineHeight: 1.2, color: dark ? "rgba(255,255,255,0.55)" : P.gray }}>
      {page.words.map((w) => (
        <span key={w.i} style={{ color: f >= sec(w.start) ? (f < sec(w.end) + 2 ? P.red : dark ? P.bg : P.ink) : undefined, marginRight: 16 }}>{w.w}</span>
      ))}
    </div>
  );
};

const cues: Cue[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ at: beat(k).from, name: "cut", vol: 0.9 })),
  { at: s(1), name: "tick", vol: 0.6 },
  { at: beat(1).from + 2, name: "paper", vol: 0.5 },
  { at: s(5) - 2, name: "pop", vol: 0.7 },
  { at: beat(3).from, name: "whoosh", vol: 0.5 },
  { at: s(13), name: "thud" },
  ...Array.from({ length: 10 }).map((_, k) => ({ at: s(16) - 4 + k * 3, name: "tick", vol: 0.5 })),
  { at: s(20), name: "pop", vol: 0.5 },
  { at: s(23) + 2, name: "alert", vol: 0.4 },
  { at: s(25), name: "pop", vol: 0.5 },
  { at: s(27) - 2, name: "whoosh_down", vol: 0.5 },
  { at: s(27) + 2, name: "thud", vol: 0.8 },
  ...Array.from({ length: 10 }).map((_, k) => ({ at: beat(7).from + 6 + Math.round(k * ((s(32) - beat(7).from) / 10)), name: "tick", vol: 0.5 })),
  { at: s(32) + 4, name: "chime", vol: 0.8 },
  ...Array.from({ length: 7 }).map((_, k) => ({ at: s(35) - 2 + Math.round(((s(36) - s(35)) / 7) * k), name: "key", vol: 0.8 })),
  { at: s(37) + 2, name: "tick" }, { at: s(40), name: "tick" }, { at: s(41), name: "tick" },
  { at: s(45) + 10, name: "whoosh", vol: 0.6 },
  { at: s(45) + 20, name: "chime", vol: 0.6 },
];

export const VID_003_A: React.FC = () => (
  <AbsoluteFill style={{ background: P.bg }}>
    <Dots />
    <Cut k={0}>{S0}</Cut>
    <Cut k={1}>{S1}</Cut>
    <Cut k={2}>{S2}</Cut>
    <Cut k={3} bg={P.red}>{S3}</Cut>
    <Cut k={4}>{S4}</Cut>
    <Cut k={5}>{S5}</Cut>
    <Cut k={6}>{S6}</Cut>
    <Cut k={7} bg={P.ink}>{S7}</Cut>
    <Cut k={8}>{S8}</Cut>
    <Cut k={9}>{S9}</Cut>
    <Cut k={10}>{S10}</Cut>
    <Sub />
    <Hud />
    <Audio src={staticFile(AUDIO)} />
    <Sfx cues={cues} master={0.3} />
  </AbsoluteFill>
);
