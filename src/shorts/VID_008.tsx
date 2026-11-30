/**
 * VID_008 · "Yetkili Servis — Kullanıcı Hatası Tuzağı"
 * Dört stil içerik mantığına göre elle kurgulanmış (jenerik sahne motoru değil, VID_003_A/B/F ile aynı el işçiliği):
 *   F — servis uygulaması ekranı (arıza kaydı) → A — sert tipografi uyarısı → B — kareli defter / kanun maddesi → F — yorum çağrısı.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { Cue as MCue, KalemActor } from "../mascot/Actor";
import { AUDIO, beat, DURATION, s, T } from "./beats_008";

const D = "InterDisplay, Inter, sans-serif";
const UI = "Inter, sans-serif";
const M = "PlexMono, monospace";
const HAND = "Caveat, cursive";
const BRAND = "#5B5BF7", RED = "#E03131", INK = "#0E1116";
const expo = Easing.bezier(0.16, 1, 0.3, 1);
const io = (f: number, a: number, b: number, e2 = expo) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e2 });
const sp = (f: number, at: number, d = 13, st = 150) => spring({ frame: f - at, fps: 30, config: { damping: d, stiffness: st, mass: 0.8 } });
const at = (i: number, k: number) => s(i) - beat(k).from;
const fit = (text: string, max: number, width = 900) => {
  const upper = text.replace(/[^A-ZÇĞİÖŞÜ0-9]/g, "").length / Math.max(1, text.length);
  return Math.min(max, Math.floor(width / (Math.max(1, text.length) * (0.6 + upper * 0.12))));
};

const Cut: React.FC<{ k: number; bg?: string; children: React.ReactNode }> = ({ k, bg, children }) => {
  const b = beat(k);
  return (
    <Sequence from={b.from} durationInFrames={b.to - b.from} layout="none">
      <AbsoluteFill style={{ background: bg ?? "#fff" }}>{children}</AbsoluteFill>
    </Sequence>
  );
};

// ── 0 · F — servis uygulaması ekranı ────────────────────────────────
const PW = 560, PH = 1150, SW = 520, SH = 1110;
const Row: React.FC<{ l: string; r: string; hot?: boolean; o: number }> = ({ l, r, hot, o }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 28px", borderRadius: 26, background: hot ? "#FFF1EF" : "#fff", border: `2px solid ${hot ? RED : "#EEF0F5"}`, marginTop: 16, opacity: o, transform: `translateY(${(1 - o) * 26}px)`, fontFamily: UI }}>
    <span style={{ fontWeight: 600, fontSize: 30, color: hot ? RED : INK }}>{l}</span>
    <span style={{ fontWeight: 700, fontSize: 30, color: hot ? RED : INK }}>{r}</span>
  </div>
);
const Phone: React.FC<{ f: number; children: React.ReactNode; over?: React.ReactNode }> = ({ f, children, over }) => {
  const enter = io(f, 0, 16, Easing.out(Easing.cubic));
  const float = Math.sin(f / 26) * 6;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #FFFFFF, #F6F7FB)" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(11,16,32,0.11) 2px, transparent 2.5px)", backgroundSize: "40px 40px", maskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 75%)" }} />
      <div style={{ position: "absolute", left: 240, top: 1440, width: 600, height: 90, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(11,16,32,0.22), transparent)" }} />
      <div style={{ position: "absolute", inset: 0, perspective: 2200, perspectiveOrigin: "50% 45%" }}>
        <div style={{ position: "absolute", left: 540 - PW / 2, top: 290 + float, width: PW, height: PH, transformStyle: "preserve-3d", transform: `rotateX(6deg) rotateY(${-14 + enter * 14}deg)` }}>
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
const S0: React.FC<{ f: number }> = ({ f }) => {
  const hotP = sp(f, at(8, 0), 12, 120);
  return (
    <Phone f={f} over={
      <div style={{ position: "absolute", left: (PW - SW) / 2, top: 560, width: SW, transform: `translateZ(${320 * hotP}px) scale(${0.96 + hotP * 0.1})`, opacity: hotP > 0.01 ? 1 : 0, filter: `drop-shadow(0 ${30 * hotP}px 40px rgba(11,16,32,${0.25 * hotP}))` }}>
        <div style={{ margin: "0 20px", borderRadius: 30, background: "#fff", border: `3px solid ${RED}`, padding: "26px 30px", fontFamily: UI }}>
          <div style={{ fontWeight: 700, fontSize: 30, color: RED }}>Servis beyanı</div>
          <div style={{ fontFamily: D, fontWeight: 900, fontSize: 56, color: INK, marginTop: 8, letterSpacing: -2 }}>“Kullanıcı hatası”</div>
        </div>
      </div>
    }>
      <div style={{ padding: "90px 34px 10px", fontFamily: D }}>
        <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 24, color: "#8A93A6", letterSpacing: 1 }}>TEMSİLİ SERVİS</div>
        <div style={{ fontWeight: 900, fontSize: 60, letterSpacing: -1.5, color: INK }}>Arıza kaydı</div>
      </div>
      <div style={{ padding: "0 26px" }}>
        <Row l="Cihaz" r="Telefon" o={io(f, 6, 16)} />
        <Row l="Bilgisayar / beyaz eşya" r="dahil" o={io(f, 18, 28)} />
        <Row l="Yetkili servis beyanı" r="hazırlanıyor…" hot o={io(f, at(6, 0), at(6, 0) + 14)} />
      </div>
    </Phone>
  );
};

// ── 1 · A — sert tipografi uyarısı ──────────────────────────────────
const Big: React.CSSProperties = { fontFamily: D, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: INK };
const Up: React.FC<{ f: number; at: number; size: number; color?: string; children: string; stroke?: boolean; dur?: number }> = ({ f, at: a, size, color = INK, children, stroke, dur = 9 }) => {
  const p = io(f, a, a + dur);
  return (
    <div style={{ overflow: "hidden", lineHeight: 0.95, paddingTop: 10, marginTop: -10 }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, whiteSpace: "nowrap", ...Big, fontSize: fit(children, size), color: stroke ? "transparent" : color, WebkitTextStroke: stroke ? `4px ${color}` : undefined }}>{children}</div>
    </div>
  );
};
const S1: React.FC<{ f: number }> = ({ f }) => {
  const wipe = io(f, 0, 7);
  const payAt = at(16, 1), strike = io(f, payAt - 1, payAt + 6);
  const shake = f > payAt && f < payAt + 8 ? (random(f) - 0.5) * 24 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", clipPath: `inset(0 0 ${wipe * 100}% 0)` }} />
      <div style={{ position: "absolute", inset: 0, background: RED, transform: `translate(${shake}px,0)` }}>
        <div style={{ position: "absolute", left: 90, top: 300, fontFamily: M, fontWeight: 600, fontSize: 28, letterSpacing: 3, color: "#fff" }}>DİKKAT · YETKİLİ SERVİS</div>
        <div style={{ position: "absolute", left: 90, top: 540 }}>
          <Up f={f} at={2} size={130} color="#fff">“Kullanıcı hatası”</Up>
          <Up f={f} at={at(11, 1) - 2} size={130} color="#fff">deyip senden</Up>
          <Up f={f} at={at(12, 1) - 2} size={210} color={INK}>YÜKSEK TAMİR</Up>
          <div style={{ position: "relative", marginTop: 20 }}>
            <Up f={f} at={payAt - 2} size={230} color="#fff">ÖDEME</Up>
            <div style={{ position: "absolute", left: -10, top: "46%", height: 26, width: `${strike * 104}%`, background: INK }} />
          </div>
          <Up f={f} at={payAt + 2} dur={6} size={260} color={INK}>YAPMA.</Up>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── 2 · B — kareli defter / kanun maddesi ───────────────────────────
const Paper: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#FDFDF8", backgroundImage: "linear-gradient(rgba(70,120,200,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(70,120,200,0.16) 2px, transparent 2px)", backgroundSize: "54px 54px", backgroundPosition: `0 ${-f * 0.5}px` }}>
    <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 3, background: "rgba(224,49,49,0.35)" }} />
  </AbsoluteFill>
);
const j = (sd: string, a = 6) => (random(sd) - 0.5) * a;
const rRect = (x: number, y: number, w: number, h: number, sd: string) => {
  const jj = (k: string, a: number) => j(sd + k, a);
  return `M${x + jj("a", 6)} ${y + jj("b", 6)} L${x + w + jj("c", 6)} ${y + jj("d", 6)} L${x + w + jj("e", 6)} ${y + h + jj("f", 6)} L${x + jj("g", 6)} ${y + h + jj("h", 6)} Z`;
};
const Ink: React.FC<{ d: string; p: number; c?: string; w?: number }> = ({ d, p, c = "#1D3A8A", w = 7 }) => (
  <>
    <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />
    <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w * 0.4} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.5} transform="translate(2.5 -2)" />
  </>
);
const HandText: React.FC<{ p: number; size: number; c?: string; rot?: number; strike?: number; children: string }> = ({ p, size, c = "#1D3A8A", rot = 0, strike, children }) => (
  <div style={{ position: "relative", display: "inline-block", transform: `rotate(${rot}deg)`, whiteSpace: "nowrap" }}>
    <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: c, clipPath: `inset(-20% ${(1 - p) * 110 - 10}% -20% -5%)` }}>{children}</div>
    {strike !== undefined && <div style={{ position: "absolute", left: -10, top: "52%", height: 8, borderRadius: 4, width: `${strike * 106}%`, background: RED }} />}
  </div>
);
const S2: React.FC<{ f: number }> = ({ f }) => {
  const items: [number, number][] = [[at(20, 2), 0], [at(25, 2), 1], [at(28, 2), 2]];
  const lines = ["İlk 6 ay", "~Hata ispatı sende değil", "Satıcı kanıtlamak zorunda"];
  const y0 = 760, gap = 240;
  return (
    <AbsoluteFill>
      <Paper f={f} />
      <div style={{ position: "absolute", left: 170, top: 540, fontFamily: HAND, fontWeight: 700, fontSize: 84, color: INK, transform: "rotate(-2deg)" }}>Kanun ne diyor?</div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {items.map(([a, i]) => {
          const y = y0 + i * gap, off = lines[i].startsWith("~");
          return (
            <g key={i}>
              <Ink d={rRect(170, y, 96, 96, `b${i}`)} p={io(f, a - 6, a + 4)} />
              {off
                ? <Ink d={`M184 ${y + 16} L250 ${y + 80} M250 ${y + 16} L184 ${y + 80}`} p={io(f, a + 10, a + 18)} c={RED} w={9} />
                : <Ink d={`M184 ${y + 50} L212 ${y + 80} L262 ${y + 8}`} p={io(f, a + 8, a + 16)} c="#1D3A8A" w={10} />}
            </g>
          );
        })}
      </svg>
      {items.map(([a, i]) => {
        const y = y0 + i * gap, off = lines[i].startsWith("~"), text = lines[i].replace(/^~/, "");
        return (
          <div key={i} style={{ position: "absolute", left: 310, top: y - 16 }}>
            <HandText p={io(f, a - 2, a + 14, Easing.linear)} size={fit(text, 100, 1300)} rot={j(`r${i}`, 3)} c={off ? "#9A9A9A" : "#1D3A8A"} strike={off ? io(f, a + 14, a + 22) : undefined}>{text}</HandText>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── 3 · F — yorum çağrısı ────────────────────────────────────────────
const S3: React.FC<{ f: number }> = ({ f }) => {
  const w = "SERVİS";
  const a0 = at(32, 3), n = Math.round(interpolate(f, [a0, a0 + 20], [0, w.length], clamp));
  const sent = a0 + w.length * 3 + 10, bub = sp(f, sent, 12, 140);
  const end = io(f, beat(3).to - beat(3).from - 26, beat(3).to - beat(3).from - 12);
  return (
    <>
      <Phone f={f}>
        <div style={{ padding: "90px 34px 10px", fontFamily: D, fontWeight: 900, fontSize: 52, color: INK }}>Yorumlar</div>
        <div style={{ position: "absolute", left: 26, right: 26, top: 220, opacity: bub, transform: `translateY(${(1 - bub) * 60}px) scale(${0.9 + bub * 0.1})`, display: "flex", gap: 18, fontFamily: UI }}>
          <div style={{ width: 70, height: 70, borderRadius: "50%", background: BRAND, flex: "none" }} />
          <div style={{ background: "#fff", border: "2px solid #EEF0F5", borderRadius: 24, padding: "16px 22px" }}>
            <div style={{ fontWeight: 600, fontSize: 24, color: "#8A93A6" }}>sen · şimdi</div>
            <div style={{ fontWeight: 800, fontSize: 44, color: INK }}>{w}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 22, right: 22, bottom: 40, display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ flex: 1, background: "#fff", border: `3px solid ${n > 0 ? BRAND : "#EEF0F5"}`, borderRadius: 40, padding: "22px 28px", fontFamily: UI, fontWeight: 700, fontSize: 36, color: n ? INK : "#B0B6C3" }}>
            {n ? w.slice(0, n) : "Yorum ekle…"}<span style={{ opacity: Math.floor(f / 7) % 2 && f < sent ? 1 : 0, color: BRAND }}>|</span>
          </div>
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: f >= sent - 4 ? BRAND : "#D5D9E2", color: "#fff", display: "grid", placeItems: "center", fontSize: 40 }}>➤</div>
        </div>
      </Phone>
      <AbsoluteFill style={{ background: BRAND, clipPath: `circle(${end * 120}% at 50% 90%)` }}>
        <div style={{ position: "absolute", left: 90, bottom: 420 }}>
          <div style={{ fontFamily: D, fontWeight: 900, fontSize: 240, color: "#fff", letterSpacing: -10, lineHeight: 0.86 }}>Hukuk</div>
          <div style={{ fontFamily: D, fontWeight: 900, fontSize: 240, color: INK, letterSpacing: -10, lineHeight: 0.86 }}>Notu.</div>
          <div style={{ fontFamily: M, fontWeight: 600, fontSize: 32, color: "#fff", marginTop: 36 }}>yorumlara {w} yaz ↓</div>
        </div>
      </AbsoluteFill>
    </>
  );
};

// ── altyazı + maskot ─────────────────────────────────────────────────
const Caption: React.FC<{ dark: boolean }> = ({ dark }) => {
  const f = useCurrentFrame();
  const page = paginate(T.words, 4, 24).find((p) => f >= p.from && f < p.to);
  if (!page) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1460, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 18, background: dark ? "rgba(14,17,22,0.85)" : "rgba(255,255,255,0.88)", border: "2px solid rgba(255,255,255,0.6)", borderRadius: 34, padding: "18px 32px" }}>
        {page.words.map((w) => {
          const on = f >= sec(w.start) && f < sec(w.end) + 2;
          return <span key={w.i} style={{ fontFamily: D, fontWeight: 800, fontSize: 60, letterSpacing: -1.5, color: on ? BRAND : f >= sec(w.start) ? (dark ? "#fff" : INK) : dark ? "rgba(255,255,255,0.35)" : "#C8CDD8" }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
const mascotCues: MCue[] = [
  { at: 2, g: "wave", e: "mutlu", x: -300, y: 900, s: 0.9 },
  { at: at(6, 0) + 2, g: "point", e: "ciddi", x: 300, y: 900, s: 0.86 },
  { at: beat(1).from + 2, g: "idle", e: "normal", x: 0, y: 2200, s: 0.4 },
  { at: beat(2).from + 2, g: "idle", e: "normal", x: 0, y: 2200, s: 0.4 },
  { at: beat(3).from + 2, g: "explain", e: "mutlu", x: -260, y: 900, s: 0.9 },
  { at: beat(3).to - 16, g: "thumbs", e: "mutlu", x: 0, y: 820, s: 1 },
];

const cues: Cue[] = [
  { at: 0, name: "whoosh", vol: 0.4 }, { at: at(6, 0), name: "alert", vol: 0.5 },
  { at: beat(1).from, name: "thud", vol: 0.9 }, { at: at(16, 1), name: "thud", vol: 1 },
  { at: beat(2).from, name: "whoosh", vol: 0.4 },
  { at: at(20, 2) + 8, name: "tick" }, { at: at(25, 2) + 8, name: "scribble", vol: 0.6 }, { at: at(28, 2) + 8, name: "tick" },
  { at: beat(3).from, name: "whoosh", vol: 0.5 }, { at: at(32, 3) + 20, name: "click" },
  { at: beat(3).to - 26, name: "whoosh", vol: 0.6 }, { at: beat(3).to - 12, name: "chime", vol: 0.6 },
];

export const VID_008: React.FC = () => {
  const f = useCurrentFrame();
  const dark = f >= beat(1).from && f < beat(1).to;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Cut k={0}><S0 f={f - beat(0).from} /></Cut>
      <Cut k={1} bg={RED}><S1 f={f - beat(1).from} /></Cut>
      <Cut k={2}><S2 f={f - beat(2).from} /></Cut>
      <Cut k={3}><S3 f={f - beat(3).from} /></Cut>
      <Caption dark={dark} />
      <KalemActor cues={mascotCues} audio={AUDIO} size={330} outfit="kep" />
      <Audio src={staticFile(AUDIO)} />
      <Sfx cues={cues} master={0.3} />
    </AbsoluteFill>
  );
};
