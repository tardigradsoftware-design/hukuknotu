// Karışık stil motorunun sahne kütüphanesi (V1=A kinetik tipografi, V2=B kareli defter, V5=E sonsuz zoom, V6=F 3D telefon).
// Her sahne yalnızca plan verisiyle çalışır; video başına kod yazılmaz.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { clamp } from "../lib/anim";
import { Kalem } from "../mascot/Kalem";
import { FPS } from "../theme";
import type { Resolved } from "./plan";

export const INK = "#0E1116";
export const GRAY = "#9A9A9A";
const D = "InterDisplay, Inter, sans-serif";
const UI = "Inter, sans-serif";
const M = "PlexMono, monospace";
const HAND = "Caveat, cursive";
const L = 90;
const expo = Easing.bezier(0.16, 1, 0.3, 1);
const io = (f: number, a: number, b: number, e = expo) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const sp = (f: number, at: number, d = 13, s = 150) => spring({ frame: f - at, fps: FPS, config: { damping: d, stiffness: s, mass: 0.8 } });

export type SceneProps = { b: Resolved; f: number; ac: string; seed: number; mo: "yok" | "papyon" | "kep" };
const dur = (b: Resolved) => b.to - b.from;
const cue = (b: Resolved, i: number) => b.cues[i] ?? Math.round((i / Math.max(1, (b.t?.length ?? 1))) * dur(b) * 0.7);
const clean = (s: string) => s.replace(/^~/, "");

/** Metni genişliğe sığdıran yazı boyutu (Inter Display Black) */
export const fit = (text: string, max: number, width = 900) => {
  const upper = text.replace(/[^A-ZÇĞİÖŞÜ0-9]/g, "").length / Math.max(1, text.length);
  return Math.min(max, Math.floor(width / (Math.max(1, text.length) * (0.6 + upper * 0.12))));
};

// ── A · Kinetik tipografi ──────────────────────────────────────────
const Up: React.FC<{ f: number; at: number; size: number; color?: string; children: string; stroke?: boolean; d?: number }> = ({ f, at, size, color = INK, children, stroke, d = 9 }) => {
  const p = io(f, at, at + d);
  return (
    <div style={{ overflow: "hidden", lineHeight: 0.92, paddingTop: 14, paddingBottom: 8, marginTop: -14 }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, whiteSpace: "nowrap", fontFamily: D, fontWeight: 900, fontSize: fit(children, size), letterSpacing: -size * 0.035, color: stroke ? "transparent" : color, WebkitTextStroke: stroke ? `5px ${color}` : undefined }}>{children}</div>
    </div>
  );
};
const Label: React.FC<{ n: number; t?: string; ac: string; color?: string }> = ({ n, t, ac, color = INK }) =>
  t ? (
    <div style={{ position: "absolute", left: L, top: 300, fontFamily: M, fontWeight: 600, fontSize: 30, letterSpacing: 3, color, display: "flex", gap: 18 }}>
      <span style={{ color: ac }}>{String(n + 1).padStart(2, "0")}</span><span>—</span><span>{t}</span>
    </div>
  ) : null;
export const Dots: React.FC<{ c?: string }> = ({ c = "rgba(10,10,10,0.18)" }) => (
  <AbsoluteFill style={{ backgroundImage: `radial-gradient(${c} 2.4px, transparent 2.8px)`, backgroundSize: "45px 45px", backgroundPosition: "22px 22px" }} />
);

const AHook: React.FC<SceneProps> = ({ b, f, ac, seed }) => {
  const lines = b.t ?? [];
  const n = lines.length;
  const size = n <= 2 ? 240 : n === 3 ? 210 : 160;
  const top = 960 - (n * size * 0.95) / 2;
  const dot = io(f, 4, 16);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Dots />
      <Label n={b.k} t={b.label} ac={ac} />
      <div style={{ position: "absolute", right: L, top: top - 260, width: 200, height: 200, borderRadius: random(`sh${seed}${b.k}`) > 0.5 ? "50%" : 0, background: ac, transform: `scale(${dot}) rotate(${(1 - dot) * 45}deg)` }} />
      <div style={{ position: "absolute", left: L, top }}>
        {lines.map((l, i) => (
          <React.Fragment key={i}>
            <Up f={f} at={cue(b, i) - 3} size={size} color={i === b.hi ? ac : i === n - 1 && n > 2 ? GRAY : INK}>{l}</Up>
            {i === b.hi && <div style={{ height: 24, width: 600 * io(f, cue(b, i), cue(b, i) + 12), background: ac, margin: "4px 0 18px" }} />}
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const ANot: React.FC<SceneProps> = ({ b, f, ac }) => {
  const lines = b.t ?? [];
  const negAt = cue(b, lines.length + 1);
  const bigAt = cue(b, lines.length);
  const strike = io(f, negAt - 2, negAt + 5);
  const shake = f > negAt && f < negAt + 8 ? (random(f) - 0.5) * 30 : 0;
  const wipe = io(f, 0, 7);
  return (
    <AbsoluteFill style={{ background: ac }}>
      <AbsoluteFill style={{ background: "#fff", clipPath: `inset(0 0 ${wipe * 100}% 0)` }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <Label n={b.k} t={b.label} ac={INK} color="#fff" />
        <div style={{ position: "absolute", left: L, top: 520 }}>
          {lines.map((l, i) => <Up key={i} f={f} at={cue(b, i) - 2} size={120} color="#fff">{l}</Up>)}
          <div style={{ position: "relative", marginTop: 40 }}>
            <Up f={f} at={bigAt - 3} size={215} color="#fff">{b.big ?? ""}</Up>
            <div style={{ position: "absolute", left: -10, top: "46%", height: 30, width: `${strike * 104}%`, background: INK }} />
          </div>
          <Up f={f} at={negAt - 1} d={6} size={300} color={INK}>{b.neg ?? "DEĞİL."}</Up>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const ACount: React.FC<SceneProps> = ({ b, f, ac }) => {
  const p = interpolate(f, [6, dur(b) * 0.75], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const val = Math.round(p * (b.n ?? 100));
  const s = String(val);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Label n={b.k} t={b.label} ac={ac} color="#fff" />
      <div style={{ position: "absolute", left: L - 10, top: 470, fontFamily: D, fontWeight: 900, fontSize: fit(s + (b.unit ?? ""), 480, 900), letterSpacing: -20, color: "#fff", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
        {s.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
        <span style={{ fontSize: "0.42em", color: ac, letterSpacing: -6 }}>{b.unit ?? "%"}</span>
      </div>
      <div style={{ position: "absolute", left: L, right: L, top: 1060, display: "flex", gap: 14, height: 200, alignItems: "flex-end" }}>
        {Array.from({ length: 10 }).map((_, k) => {
          const q = Math.max(0, Math.min(1, p * 10 - k));
          return <div key={k} style={{ flex: 1, height: `${q * 100}%`, background: k === 9 && q >= 1 ? ac : "#fff" }} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── B · Kareli defter / canlı çizim ────────────────────────────────
const BLUE = "#1D3A8A";
const HI = "rgba(255,224,102,0.85)";
const j = (sd: string, a = 6) => (random(sd) - 0.5) * a;
const rLine = (x1: number, y1: number, x2: number, y2: number, sd: string, a = 6) =>
  `M${x1 + j(sd + 1, a)} ${y1 + j(sd + 2, a)} Q${(x1 + x2) / 2 + j(sd + 3, a * 2)} ${(y1 + y2) / 2 + j(sd + 4, a * 2)} ${x2 + j(sd + 5, a)} ${y2 + j(sd + 6, a)}`;
const rRect = (x: number, y: number, w: number, h: number, sd: string) =>
  [rLine(x - 6, y, x + w + 8, y, sd + "a"), rLine(x + w, y - 6, x + w, y + h + 8, sd + "b"), rLine(x + w + 6, y + h, x - 8, y + h, sd + "c"), rLine(x, y + h + 6, x, y - 8, sd + "d")].join(" ");
const rEllipse = (cx: number, cy: number, rx: number, ry: number, sd: string) => {
  const a0 = random(sd) * Math.PI * 2;
  return Array.from({ length: 41 }).map((_, i) => {
    const a = a0 + (i / 40) * Math.PI * 2 * 1.12, k = 1 + (random(sd + i) - 0.5) * 0.06 + i * 0.002;
    return `${i ? "L" : "M"}${cx + Math.cos(a) * rx * k} ${cy + Math.sin(a) * ry * k}`;
  }).join(" ");
};
const Ink: React.FC<{ d: string; p: number; c?: string; w?: number }> = ({ d, p, c = BLUE, w = 6 }) => (
  <>
    <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />
    <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w * 0.45} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.5} transform="translate(2.5 -2)" />
  </>
);
export const Paper: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#FDFDF8", backgroundImage: "linear-gradient(rgba(70,120,200,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(70,120,200,0.16) 2px, transparent 2px)", backgroundSize: "54px 54px", backgroundPosition: `0 ${-f * 0.6}px` }}>
    <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 3, background: "rgba(224,49,49,0.35)" }} />
  </AbsoluteFill>
);
/** "Kalemim çiziyor" izlenimi: aktif çizim/yazımın ucunda beliren küçük tükenmez kalem. */
/** Çizen bizzat maskotun kendisi (minik hali) — ucu (alt tarafı) kâğıda değerek yazıyor, el değil. */
const Pen: React.FC<{ p: number; rot?: number; outfit?: "yok" | "papyon" | "kep" }> = ({ p, rot = 52, outfit = "papyon" }) =>
  p > 0.015 && p < 0.99 ? (
    <div style={{ position: "absolute", left: -8, top: "50%", width: 0, height: 0, transformOrigin: "0 0", transform: `rotate(${rot - 90}deg)` }}>
      <div style={{ position: "absolute", left: -46, top: -108, transformOrigin: "50% 100%" }}>
        <Kalem size={108} outfit={outfit} bust tilt={0} expr="ciddi" L={{ x: 30, y: 60, r: -10, s: "yumruk" }} R={{ x: 78, y: 60, r: 10, s: "yumruk" }} />
      </div>
    </div>
  ) : null;

const Hand: React.FC<{ p: number; size: number; c?: string; rot: number; hi?: number; children: string; strike?: number }> = ({ p, size, c = BLUE, rot, hi, children, strike }) => (
  <div style={{ position: "relative", transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", display: "inline-block" }}>
    {hi !== undefined && <div style={{ position: "absolute", left: -14, right: -14, top: "38%", height: "52%", background: HI, transformOrigin: "left", transform: `scaleX(${hi}) skewX(-8deg)`, borderRadius: 6 }} />}
    <div style={{ position: "relative", fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: c, clipPath: `inset(-20% ${(1 - p) * 110 - 10}% -20% -5%)` }}>{children}</div>
    <div style={{ position: "absolute", left: `${Math.min(100, p * 103)}%`, top: 0, bottom: 0 }}><Pen p={p} rot={44} /></div>
    {strike !== undefined && <div style={{ position: "absolute", left: -10, top: "52%", height: 8, borderRadius: 4, width: `${strike * 106}%`, background: "#E03131" }} />}
  </div>
);
/** Nokta dizisi üstünde p (0..1) ilerlemesine karşılık gelen konum + yön açısı */
const tipOn = (pts: [number, number][], p: number) => {
  const n = pts.length - 1, t = Math.min(0.999, Math.max(0, p)) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
  const [ax, ay] = pts[i], [bx, by] = pts[Math.min(n, i + 1)];
  return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f, rot: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI };
};

const BNote: React.FC<SceneProps> = ({ b, f, ac, seed, mo }) => {
  const lines = b.t ?? [];
  const size = lines.length > 3 ? 112 : 136;
  const gap = size * 1.45;
  const top = 980 - (lines.length * gap) / 2;
  return (
    <AbsoluteFill>
      <Paper f={f} />
      {b.label && <div style={{ position: "absolute", left: 170, top: 300, fontFamily: HAND, fontWeight: 700, fontSize: 64, color: "#E03131", transform: "rotate(-3deg)" }}>{b.label}</div>}
      {lines.map((l, i) => {
        const a = cue(b, i) - 2;
        const p = io(f, a, a + Math.max(8, clean(l).length * 1.1), Easing.linear);
        const isHi = i === b.hi;
        const y = top + i * gap;
        return (
          <div key={i} style={{ position: "absolute", left: 170 + j(`x${seed}${b.k}${i}`, 40), top: y }}>
            <Hand p={p} size={isHi ? size * 1.25 : size} rot={j(`r${seed}${b.k}${i}`, 5)} c={isHi ? INK : BLUE} hi={isHi ? io(f, a + 10, a + 20) : undefined}>{clean(l)}</Hand>
          </div>
        );
      })}
      {b.hi !== undefined && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <Ink d={rEllipse(540, top + b.hi * gap + size * 0.75, 470, size * 0.95, `e${seed}${b.k}`)} p={io(f, cue(b, b.hi) + 14, cue(b, b.hi) + 30)} c={ac} w={7} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const BSteps: React.FC<SceneProps> = ({ b, f, ac, seed, mo }) => {
  const items = b.t ?? [];
  const gap = 260;
  const top = 980 - (items.length * gap) / 2;
  return (
    <AbsoluteFill>
      <Paper f={f} />
      {b.label && <div style={{ position: "absolute", left: 170, top: top - 170, fontFamily: HAND, fontWeight: 700, fontSize: 80, color: INK, transform: "rotate(-2deg)" }}>{b.label}</div>}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {items.map((it, i) => {
          const a = cue(b, i), off = it.startsWith("~"), y = top + i * gap;
          return (
            <g key={i}>
              <Ink d={rRect(170, y, 96, 96, `b${seed}${i}`)} p={io(f, a - 6, a + 4)} />
              {off
                ? <Ink d={`${rLine(182, y + 12, 254, y + 84, `x${i}`)} ${rLine(254, y + 12, 182, y + 84, `y${i}`)}`} p={io(f, a + 10, a + 18)} c="#E03131" w={9} />
                : <Ink d={`M184 ${y + 50} L212 ${y + 80} L262 ${y + 8}`} p={io(f, a + 8, a + 16)} c={ac} w={10} />}
            </g>
          );
        })}
      </svg>
      {items.map((it, i) => {
        const a = cue(b, i), off = it.startsWith("~"), y = top + i * gap;
        const pBox = io(f, a - 6, a + 4), pMark = off ? io(f, a + 10, a + 18) : io(f, a + 8, a + 16);
        const tip = pBox < 0.995
          ? tipOn([[170, y], [266, y], [266, y + 96], [170, y + 96], [170, y]], pBox)
          : off
            ? tipOn([[182, y + 12], [254, y + 84], [254, y + 12], [182, y + 84]], pMark)
            : tipOn([[184, y + 50], [212, y + 80], [262, y + 8]], pMark);
        const penP = pBox < 0.995 ? pBox : pMark;
        return (
          <React.Fragment key={i}>
            {penP > 0.015 && penP < 0.985 && (
              <div style={{ position: "absolute", left: tip.x, top: tip.y }}><Pen p={0.5} rot={tip.rot + 90} outfit={mo} /></div>
            )}
            <div style={{ position: "absolute", left: 310, top: y - 14 }}>
              <Hand p={io(f, a - 2, a + 12, Easing.linear)} size={fit(clean(it), 104, 1400)} rot={j(`s${seed}${i}`, 3)} c={off ? GRAY : BLUE} strike={off ? io(f, a + 12, a + 20) : undefined}>{clean(it)}</Hand>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ── E · Sonsuz zoom tüneli ─────────────────────────────────────────
const EZoom: React.FC<SceneProps> = ({ b, f, ac }) => {
  const lines = b.t ?? [];
  const ph = (f / Math.max(30, dur(b))) * 1.6; // sürekli içeri dalış
  const rings = Array.from({ length: 9 }).map((_, i) => 60 * Math.pow(1.9, i + (ph % 1)));
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {rings.map((r, i) => <circle key={i} cx={540} cy={900} r={r} fill="none" stroke={i === 3 ? ac : "#111827"} strokeOpacity={i === 3 ? 0.9 : 0.12 + i * 0.02} strokeWidth={i === 3 ? 10 : 4} />)}
      </svg>
      <div style={{ position: "absolute", left: 60, right: 60, top: 900, transform: "translateY(-50%)", textAlign: "center" }}>
        {b.label && <div style={{ fontFamily: M, fontWeight: 600, fontSize: 30, letterSpacing: 3, color: ac, marginBottom: 30, opacity: io(f, 0, 8) }}>{b.label}</div>}
        {lines.map((l, i) => {
          const p = sp(f, cue(b, i) - 3);
          return <div key={i} style={{ fontFamily: D, fontWeight: 900, fontSize: fit(l, 150, 900), letterSpacing: -4, lineHeight: 1.02, color: i === b.hi ? ac : "#111827", opacity: Math.min(1, p * 1.5), transform: `scale(${0.6 + p * 0.4})`, background: "rgba(255,255,255,0.86)", display: "inline-block", padding: "0 18px", margin: "6px 0" }}>{l}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── F · 3D telefon ─────────────────────────────────────────────────
const PW = 560, PH = 1150, SW = 520, SH = 1110;
const BG_F = "#F6F7FB";
const Row_: React.FC<{ l: string; r: string; hot?: boolean; f: number; at: number; ac: string }> = ({ l, r, hot, f, at, ac }) => {
  const p = sp(f, at, 13, 160);
  const pop = sp(f, at + 4, 10, 220);
  const pulse = hot && f > at + 20 ? 1 + Math.sin((f - at) / 10) * 0.06 : 1;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "24px 26px", borderRadius: 26, background: hot ? `${ac}14` : "#fff", border: `2px solid ${hot ? ac : "#EEF0F5"}`, marginTop: 16, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 34}px) scale(${pulse})` }}>
      <div style={{ width: 54, height: 54, borderRadius: "50%", flex: "none", background: hot ? ac : "#EDF5EF", display: "grid", placeItems: "center", transform: `scale(${pop}) rotate(${(1 - pop) * -90}deg)`, fontSize: 28, color: hot ? "#fff" : "#1FA668", fontWeight: 900 }}>{hot ? "!" : "✓"}</div>
      <div style={{ display: "flex", justifyContent: "space-between", flex: 1, fontFamily: UI }}>
        <span style={{ fontWeight: 600, fontSize: 30, color: hot ? ac : INK }}>{l}</span>
        <span style={{ fontWeight: 700, fontSize: 30, color: hot ? ac : INK }}>{r}</span>
      </div>
    </div>
  );
};
const Phone: React.FC<{ f: number; seed: number; k: number; children: React.ReactNode; over?: React.ReactNode }> = ({ f, seed, k, children, over }) => {
  const ry = (random(`ry${seed}${k}`) > 0.5 ? 1 : -1) * (12 + random(`a${seed}${k}`) * 10);
  const enter = io(f, 0, 16, Easing.out(Easing.cubic));
  const float = Math.sin(f / 26) * 6;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #FFFFFF, ${BG_F})` }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(11,16,32,0.11) 2px, transparent 2.5px)", backgroundSize: "40px 40px", maskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 75%)" }} />
      <div style={{ position: "absolute", left: 240, top: 1440, width: 600, height: 90, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(11,16,32,0.22), transparent)" }} />
      <div style={{ position: "absolute", inset: 0, perspective: 2200, perspectiveOrigin: "50% 45%" }}>
        <div style={{ position: "absolute", left: 540 - PW / 2, top: 290 + float, width: PW, height: PH, transformStyle: "preserve-3d", transform: `rotateX(6deg) rotateY(${ry * (0.4 + 0.6 * enter) + (1 - enter) * -ry}deg) rotateZ(${ry > 0 ? -2 : 2}deg)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 92, background: "linear-gradient(145deg, #2A2F3D, #0B0E16)", boxShadow: "inset 0 0 0 3px #3A4050" }} />
          <div style={{ position: "absolute", left: (PW - SW) / 2, top: (PH - SH) / 2, width: SW, height: SH, borderRadius: 74, overflow: "hidden", background: "#FBFBFE", transform: "translateZ(1px)" }}>
            {children}
            <div style={{ position: "absolute", top: 22, left: "50%", width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: "#0B0E16" }} />
            <div style={{ position: "absolute", top: 26, left: 44, fontFamily: UI, fontWeight: 700, fontSize: 24, color: INK }}>9:41</div>
          </div>
          <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>{over}</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 210, right: 70, fontFamily: UI, fontWeight: 600, fontSize: 24, color: "#8A93A6", border: "2px solid #EEF0F5", borderRadius: 99, padding: "6px 16px", background: "#fff" }}>Temsili arayüz</div>
    </AbsoluteFill>
  );
};
const Out: React.FC<{ p: number; y: number; children: React.ReactNode }> = ({ p, y, children }) => (
  <div style={{ position: "absolute", left: (PW - SW) / 2, top: y, width: SW, transform: `translateZ(${320 * p}px) rotateY(${-10 * p}deg) scale(${0.96 + p * 0.1})`, opacity: p > 0.01 ? 1 : 0, filter: `drop-shadow(0 ${30 * p}px ${40 * p}px rgba(11,16,32,${0.25 * p}))` }}>{children}</div>
);

const FPhone: React.FC<SceneProps> = ({ b, f, ac, seed }) => {
  const rows = b.rows ?? [];
  const step = (dur(b) * 0.6) / Math.max(1, rows.length);
  const hot = rows.findIndex((r) => r[2] === "!");
  const hotAt = 8 + hot * step + 10;
  const p = hot >= 0 ? sp(f, hotAt, 12, 120) : 0;
  return (
    <Phone f={f} seed={seed} k={b.k} over={hot >= 0 && (
      <Out p={p} y={330 + hot * 110}>
        <div style={{ margin: "0 20px", borderRadius: 30, background: "#fff", border: `3px solid ${ac}`, padding: "26px 30px", fontFamily: UI }}>
          <div style={{ fontWeight: 700, fontSize: 30, color: ac }}>{rows[hot][0]}</div>
          <div style={{ fontFamily: D, fontWeight: 900, fontSize: fit(rows[hot][1], 76, 440), color: INK, marginTop: 8, letterSpacing: -2 }}>{rows[hot][1]}</div>
        </div>
      </Out>
    )}>
      <div style={{ padding: "90px 34px 10px", fontFamily: D }}>
        {b.label && <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 24, color: "#8A93A6", letterSpacing: 1 }}>{b.label}</div>}
        <div style={{ fontWeight: 900, fontSize: fit(b.title ?? "", 60, 450), letterSpacing: -1.5, color: INK }}>{b.title}</div>
      </div>
      <div style={{ margin: "26px 34px 0", height: 6, borderRadius: 3, background: "#EEF0F5" }}>
        <div style={{ height: "100%", borderRadius: 3, background: ac, width: `${io(f, 6, dur(b) * 0.6) * 100}%` }} />
      </div>
      <div style={{ padding: "0 26px" }}>
        {rows.map((r, i) => <Row_ key={i} l={r[0]} r={r[1]} hot={r[2] === "!"} f={f} at={6 + i * step} ac={ac} />)}
      </div>
    </Phone>
  );
};

const FCta: React.FC<SceneProps> = ({ b, f, ac, seed }) => {
  const w = b.word ?? "";
  const a = Math.max(6, cue(b, b.t?.length ?? 0));
  const n = Math.round(interpolate(f, [a, a + Math.max(10, w.length * 3)], [0, w.length], clamp));
  const sent = a + w.length * 3 + 8;
  const bub = sp(f, sent, 12, 140);
  const end = io(f, dur(b) - 26, dur(b) - 12);
  return (
    <>
      <Phone f={f} seed={seed} k={b.k}>
        <div style={{ padding: "90px 34px 10px", fontFamily: D, fontWeight: 900, fontSize: 52, color: INK }}>Yorumlar</div>
        <div style={{ position: "absolute", left: 26, right: 26, top: 220, opacity: bub, transform: `translateY(${(1 - bub) * 60}px) scale(${0.9 + bub * 0.1})`, display: "flex", gap: 18, fontFamily: UI }}>
          <div style={{ width: 70, height: 70, borderRadius: "50%", background: ac, flex: "none" }} />
          <div style={{ background: "#fff", border: "2px solid #EEF0F5", borderRadius: 24, padding: "16px 22px" }}>
            <div style={{ fontWeight: 600, fontSize: 24, color: "#8A93A6" }}>sen · şimdi</div>
            <div style={{ fontWeight: 800, fontSize: 44, color: INK }}>{w}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, bottom: 40, display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ flex: 1, background: "#fff", border: `3px solid ${n > 0 ? ac : "#EEF0F5"}`, borderRadius: 40, padding: "22px 28px", fontFamily: UI, fontWeight: 700, fontSize: 36, color: n ? INK : "#B0B6C3" }}>
            {n ? w.slice(0, n) : "Yorum ekle…"}<span style={{ opacity: Math.floor(f / 7) % 2 && f < sent ? 1 : 0, color: ac }}>|</span>
          </div>
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: f >= sent - 4 ? ac : "#D5D9E2", color: "#fff", display: "grid", placeItems: "center", fontSize: 40, transform: `scale(${f >= sent - 4 && f < sent ? 0.85 : 1})` }}>➤</div>
        </div>
      </Phone>
      <AbsoluteFill style={{ background: ac, clipPath: `circle(${end * 120}% at 50% 90%)` }}>
        <div style={{ position: "absolute", left: L, bottom: 420 }}>
          <div style={{ fontFamily: D, fontWeight: 900, fontSize: 260, color: "#fff", letterSpacing: -10, lineHeight: 0.86 }}>Hukuk</div>
          <div style={{ fontFamily: D, fontWeight: 900, fontSize: 260, color: INK, letterSpacing: -10, lineHeight: 0.86 }}>Notu.</div>
          <div style={{ fontFamily: M, fontWeight: 600, fontSize: 34, color: "#fff", marginTop: 40 }}>yorumlara {w} yaz ↓</div>
        </div>
      </AbsoluteFill>
    </>
  );
};

export const SCENES: Record<string, React.FC<SceneProps>> = {
  "A.hook": AHook, "A.not": ANot, "A.count": ACount,
  "B.note": BNote, "B.steps": BSteps,
  "E.zoom": EZoom,
  "F.phone": FPhone, "F.cta": FCta,
};
/** Altyazı gösterilecek sahneler (metni kendisi yazmayanlar) */
export const NEEDS_CAPTION = new Set(["A.count", "E.zoom", "F.phone", "F.cta"]);
