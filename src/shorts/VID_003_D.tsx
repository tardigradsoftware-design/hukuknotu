/**
 * VID_003 · STİL D — "Kil Diorama" (izometrik 3D)
 * Beyaz kil maket dünyası: CSS 3D kutular, jeton kuleleri, zeminde 3D (ekstrüde) harfler,
 * nesneler zeminden "büyüyerek" çıkar, kamera yavaşça döner. Stüdyo ışığı, yumuşak gölgeler.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { AUDIO, beat, DURATION, s, T } from "./beats_003";
import { FPS } from "../theme";

const P = { bg1: "#FFFFFF", bg2: "#E9EDF3", ink: "#1E2633", mute: "#7C8798", coral: "#FF6B4A", mint: "#2FC48A", sky: "#4D8BFF", sun: "#FFC24B", clay: "#FFFFFF" };
const UI = "InterDisplay, Inter, sans-serif";
const ROT_X = 58;

// renk tonlama
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  return `rgb(${c.join(",")})`;
};
const grow = (f: number, at: number, d = 12, mass = 0.9) => spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 140, mass } });
const life = (f: number, from: number, to: number) => (f < from - 2 || f > to + 14 ? 0 : Math.min(grow(f, from), 1 - interpolate(f, [to, to + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })));

/** Kutu: (x,y) zemin, z yükseklik ofseti; w×d taban, h yükseklik */
const Box: React.FC<{ x: number; y: number; z?: number; w: number; d: number; h: number; c?: string; p?: number; r?: number; top?: React.ReactNode }> = ({ x, y, z = 0, w, d, h, c = P.clay, p = 1, r = 0, top }) => {
  if (p <= 0.001) return null;
  const face: React.CSSProperties = { position: "absolute", left: 0, top: 0, transformOrigin: "0 0", backfaceVisibility: "visible" };
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - d / 2, width: w, height: d, transformStyle: "preserve-3d", transform: `translateZ(${z}px) scale3d(1,1,${p})` }}>
      <div style={{ ...face, width: w, height: h, background: shade(c, 0.86), transform: `translateY(${d}px) rotateX(90deg)` }} />
      <div style={{ ...face, width: h, height: d, background: shade(c, 0.74), transform: `translateX(${w}px) rotateY(-90deg)` }} />
      <div style={{ ...face, width: h, height: d, background: shade(c, 0.9), transform: `rotateY(-90deg)` }} />
      <div style={{ ...face, width: w, height: h, background: shade(c, 0.95), transform: `rotateX(90deg)` }} />
      <div style={{ ...face, width: w, height: d, background: shade(c, 1.0), transform: `translateZ(${h}px)`, borderRadius: r, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.4)" }}>{top}</div>
    </div>
  );
};

/** Jeton kulesi: üst üste diskler */
const Coins: React.FC<{ x: number; y: number; n: number; p?: number; c?: string; fly?: number }> = ({ x, y, n, p = 1, c = P.sun, fly = 0 }) => (
  <>
    {Array.from({ length: n }).map((_, k) => {
      const q = Math.max(0, Math.min(1, p * n - k));
      if (q <= 0) return null;
      const off = fly * (k + 1) * 30;
      return (
        <div key={k} style={{ position: "absolute", left: x - 60 + off, top: y - 60 - off * 0.4, width: 120, height: 120, transformStyle: "preserve-3d", transform: `translateZ(${k * 18 + (1 - q) * 160 + fly * k * 40}px)`, opacity: Math.min(1, q * 2) * (1 - fly) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: shade(c, 0.78), transform: "translateZ(0px)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: shade(c, 0.86), transform: "translateZ(8px)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, ${shade(c, 1.12)}, ${c})`, transform: "translateZ(16px)", display: "grid", placeItems: "center", fontFamily: UI, fontWeight: 900, fontSize: 56, color: shade(c, 0.6) }}>₺</div>
        </div>
      );
    })}
  </>
);

/** Zeminde ekstrüde 3D yazı (katmanlı) */
const FloorText: React.FC<{ x: number; y: number; text: string; size: number; c: string; p: number; depth?: number; crush?: number }> = ({ x, y, text, size, c, p, depth = 3.5, crush = 0 }) => {
  if (p <= 0.001) return null;
  const L = 7;
  return (
    <div style={{ position: "absolute", left: x, top: y, transformStyle: "preserve-3d", transform: "translate(-50%,-50%)" }}>
      {Array.from({ length: L }).map((_, k) => (
        <div key={k} style={{ position: k ? "absolute" : "relative", left: 0, top: 0, whiteSpace: "nowrap", fontFamily: UI, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.03, lineHeight: 1, color: k === L - 1 ? (crush > 0.5 ? "#C9CFD8" : c) : shade(crush > 0.5 ? "#C9CFD8" : c, 0.55 + (k / L) * 0.3), transform: `translateZ(${(k * depth * p * (1 - crush * 0.9)) / 1}px)` }}>{text}</div>
      ))}
    </div>
  );
};

/** Kameraya bakan etiket */
const Bill: React.FC<{ x: number; y: number; z: number; rot: number; p?: number; children: React.ReactNode }> = ({ x, y, z, rot, p = 1, children }) => (
  <div style={{ position: "absolute", left: x, top: y, transformStyle: "preserve-3d", transform: `translateZ(${z}px) rotateZ(${-rot}deg) rotateX(${-ROT_X}deg) scale(${p})`, opacity: Math.min(1, p * 2) }}>
    <div style={{ transform: "translate(-50%,-100%)" }}>{children}</div>
  </div>
);
const Chip: React.FC<{ c?: string; bg?: string; children: React.ReactNode; size?: number }> = ({ c = P.ink, bg = "#fff", children, size = 44 }) => (
  <div style={{ background: bg, color: c, fontFamily: UI, fontWeight: 800, fontSize: size, letterSpacing: -0.5, padding: "16px 30px", borderRadius: 999, boxShadow: "0 18px 40px rgba(30,38,51,0.18)", whiteSpace: "nowrap" }}>{children}</div>
);
const Shadow: React.FC<{ x: number; y: number; w: number; d: number; p?: number }> = ({ x, y, w, d, p = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2 + 20, top: y - d / 2 + 20, width: w + 40, height: d + 40, borderRadius: "40%", background: "radial-gradient(closest-side, rgba(30,38,51,0.22), transparent)", transform: "translateZ(1px)", opacity: p }} />
);

const World: React.FC<{ f: number; rot: number }> = ({ f, rot }) => {
  const b = (k: number) => beat(k);
  // görünürlükler
  const bank = life(f, b(0).from, b(4).to);
  const coinsIn = interpolate(f, [b(0).from + 6, s(2) + 4], [0, 1], clamp);
  const cut = interpolate(f, [s(3), s(3) + 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const shield = life(f, s(7) - 2, b(2).to);
  const zor = life(f, s(12) - 4, b(3).to);
  const crush = interpolate(f, [s(13) - 2, s(13) + 4], [0, 1], clamp);
  const deg = life(f, s(13), b(3).to);
  const bubble = life(f, s(15) - 2, s(18) + 2);
  const path = life(f, b(5).from, b(5).to);
  const doc = life(f, b(6).from, b(6).to);
  const drop = interpolate(f, [s(27) - 8, s(27)], [600, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const stampOn = f >= s(27);
  const refund = interpolate(f, [b(7).from + 4, s(32) + 4], [0, 1], clamp);
  const r7 = life(f, b(7).from, b(7).to);
  const tiles = "SİGORTA".split("");
  const tileAt = (i: number) => s(35) - 6 + Math.round(((s(36) - s(35)) / tiles.length) * i);
  const t8 = life(f, b(8).from, b(8).to);
  const box9 = life(f, b(9).from, b(9).to);
  const lid = interpolate(f, [s(38), s(39) + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const logo = grow(f, b(10).from + 2);

  const coinVis = f < b(3).from + 8 || (f >= b(7).from - 2 && f < b(7).to + 10);
  const coinFly = f < b(7).from ? cut : Math.max(0, cut - refund * 1.2);
  const coinMain = f >= b(7).from ? Math.min(1, 0.45 + refund * 0.55) : f >= s(3) ? 1 - cut * 0.55 : coinsIn;

  return (
    <>
      {/* zemin */}
      <Box x={0} y={0} w={980} d={980} h={34} c="#F7F8FA" z={-34} />
      <div style={{ position: "absolute", left: -490, top: -490, width: 980, height: 980, transform: "translateZ(0.5px)", backgroundImage: "radial-gradient(rgba(30,38,51,0.13) 2.5px, transparent 3px)", backgroundSize: "49px 49px" }} />

      {/* banka */}
      <Shadow x={-220} y={-160} w={300} d={240} p={bank} />
      <Box x={-220} y={-160} w={300} d={240} h={40} p={bank} />
      {[-320, -253, -187, -120].map((x, k) => <Box key={k} x={x} y={-90} w={36} d={36} h={170} p={bank} z={40} />)}
      <Box x={-220} y={-160} w={320} d={260} h={46} p={bank} z={210} c="#F2F4F8" />
      <Box x={-220} y={-160} w={240} d={180} h={40} p={bank} z={256} c={P.sky} />
      <Bill x={-220} y={-160} z={380} rot={rot} p={bank * (f < b(4).from ? 1 : 0)}><Chip>Banka</Chip></Bill>
      {bubble > 0 && (
        <Bill x={-220} y={-160} z={420} rot={rot} p={bubble * (f > s(18) ? 1 + (f - s(18)) * 0.25 : 1)}>
          <div style={{ opacity: f > s(18) ? Math.max(0, 1 - (f - s(18)) / 4) : 1 }}>
            <Chip size={70} c="#fff" bg={P.coral}>“Mecburi” ?</Chip>
          </div>
        </Bill>
      )}

      {/* jetonlar */}
      {coinVis && (
        <>
          <Shadow x={150} y={80} w={140} d={140} />
          <Coins x={150} y={80} n={9} p={coinMain} />
          {f >= s(3) && <Coins x={260} y={-40} n={4} p={1} c={P.coral} fly={coinFly > 0 ? 0 : 1} />}
          <Bill x={150} y={80} z={260} rot={rot} p={grow(f, s(1))}><Chip>kredi</Chip></Bill>
        </>
      )}
      {f >= s(3) && f < b(3).from + 8 && (
        <>
          <Box x={320} y={-120} w={180} d={140} h={110} c={P.coral} p={grow(f, s(3) + 6)} />
          <Bill x={320} y={-120} z={220} rot={rot} p={grow(f, s(5) - 2)}><Chip c="#fff" bg={P.coral}>binlerce ₺ prim</Chip></Bill>
          <div style={{ position: "absolute", left: 40, top: 70, width: 240, height: 14, background: P.coral, transformOrigin: "left", transform: `translateZ(${100}px) scaleX(${cut}) rotate(-30deg)`, opacity: 1 - interpolate(f, [s(3) + 12, s(3) + 18], [0, 1], clamp), boxShadow: `0 0 30px ${P.coral}` }} />
        </>
      )}

      {/* kalkan */}
      {shield > 0 && (
        <>
          <Box x={160} y={-200} w={140} d={60} h={300} c={P.coral} p={shield} r={20} />
          <Bill x={160} y={-200} z={360} rot={rot} p={shield}><Chip>hayat sigortası ♥</Chip></Bill>
        </>
      )}

      {/* ZORUNLU / DEĞİL */}
      <FloorText x={0} y={170} text="ZORUNLU" size={170} c={P.ink} p={zor} crush={crush} />
      <FloorText x={60} y={360} text="DEĞİL" size={210} c={P.coral} p={deg} depth={4.5} />

      {/* süreç yolu */}
      {path > 0 && (
        <>
          <div style={{ position: "absolute", left: -380, top: 230, width: 760, height: 40, background: "#DDE3EC", borderRadius: 20, transform: "translateZ(1px)", opacity: path }} />
          {[{ x: -320, c: P.mint, t: "Kredi ✓", at: s(20) }, { x: 0, c: "#C9CFD8", t: "Şube ✕", at: s(23) }, { x: 320, c: P.sky, t: "Gerek yok", at: s(25) }].map((n, k) => {
            const q = grow(f, n.at - 2);
            const sink = k === 1 ? interpolate(f, [n.at + 8, n.at + 16], [1, 0.25], clamp) : 1;
            return (
              <React.Fragment key={k}>
                <Box x={n.x} y={250} w={150} d={150} h={k === 1 ? 160 : 60} c={n.c} p={q * path * sink} r={24} />
                <Bill x={n.x} y={250} z={(k === 1 ? 160 * sink : 60) + 40} rot={rot} p={q * path}><Chip c={k === 1 ? P.coral : P.ink}>{n.t}</Chip></Bill>
              </React.Fragment>
            );
          })}
          {(() => {
            const t = interpolate(f, [s(20), s(25) + 6], [0, 1], clamp);
            const x = -320 + t * 640;
            const hop = Math.sin(t * Math.PI) * 260;
            return <div style={{ position: "absolute", left: x - 40, top: 210, width: 80, height: 80, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #fff, ${P.ink})`, transform: `translateZ(${100 + hop}px) rotateZ(${-rot}deg) rotateX(${-ROT_X}deg)`, opacity: path }} />;
          })()}
        </>
      )}

      {/* poliçe + damga */}
      {doc > 0 && (
        <>
          <Box x={0} y={60} w={420} d={520} h={16} c="#FFFFFF" p={doc} top={
            <div style={{ padding: 40 }}>
              <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 52, color: P.ink }}>Poliçe</div>
              {[0.9, 0.7, 0.8, 0.6, 0.75].map((w, k) => <div key={k} style={{ height: 18, width: `${w * 100}%`, background: "#E3E7EE", borderRadius: 9, marginTop: 22 }} />)}
              {stampOn && <div style={{ marginTop: 30, border: `10px solid ${P.coral}`, color: P.coral, fontFamily: UI, fontWeight: 900, fontSize: 96, textAlign: "center", borderRadius: 16, transform: "rotate(-10deg)" }}>İPTAL</div>}
            </div>
          } />
          <Box x={0} y={140} w={260} d={200} h={180} z={16 + drop} c={P.coral} p={doc * (f < s(27) + 10 ? 1 : interpolate(f, [s(27) + 10, s(27) + 20], [1, 0], clamp))} r={20} />
        </>
      )}

      {/* iade */}
      {r7 > 0 && (
        <>
          <div style={{ position: "absolute", left: 150 - 150, top: 80 - 150, width: 300, height: 300, borderRadius: "50%", border: `16px solid ${P.mint}`, transform: "translateZ(2px)", opacity: refund, boxShadow: `0 0 60px ${P.mint}` }} />
          <FloorText x={-230} y={260} text={`%${Math.round(refund * 100)}`} size={180} c={P.mint} p={r7} />
          <Bill x={150} y={80} z={280} rot={rot} p={grow(f, s(32))}><Chip c="#fff" bg={P.mint}>geri alabilirsin</Chip></Bill>
        </>
      )}

      {/* SİGORTA karoları */}
      {t8 > 0 && tiles.map((ch, i) => {
        const at = tileAt(i);
        const dz = interpolate(f, [at - 6, at], [500, 0], { ...clamp, easing: Easing.in(Easing.quad) });
        if (f < at - 6) return null;
        return <Box key={i} x={-375 + i * 125} y={0} w={110} d={110} h={50} z={dz} c={i % 2 ? "#FFFFFF" : "#FFF4D6"} p={t8} r={14} top={<div style={{ height: "100%", display: "grid", placeItems: "center", fontFamily: UI, fontWeight: 900, fontSize: 72, color: P.ink }}>{ch}</div>} />;
      })}
      {t8 > 0 && <Bill x={0} y={-140} z={80} rot={rot} p={grow(f, b(8).from)}><Chip>Yorumlara yaz</Chip></Bill>}

      {/* rehber kutusu */}
      {box9 > 0 && (
        <>
          <Box x={0} y={0} w={360} d={260} h={160} c={P.sky} p={box9} />
          <Box x={0} y={0} w={380} d={280} h={30} c={shade(P.sky, 1.15)} p={box9} z={160 + lid * 260} />
          {[0, 1, 2].map((k) => {
            const at = [s(39), s(41), s(42)][k];
            const q = grow(f, at);
            return <Bill key={k} x={-120 + k * 120} y={0} z={200 + q * (180 + k * 70)} rot={rot} p={q * box9}><Chip c="#fff" bg={P.mint} size={40}>✓ Adım {k + 1}</Chip></Bill>;
          })}
          <Bill x={0} y={0} z={160 + lid * 330 + 80} rot={rot} p={box9}><Chip size={50}>REHBER</Chip></Bill>
        </>
      )}

      {/* logo */}
      {f >= b(10).from && (
        <>
          <Box x={0} y={0} w={520} d={520} h={60} c="#FFFFFF" p={logo} r={60} />
          <Box x={0} y={0} w={200} d={200} h={160} z={60} c={P.coral} p={logo} r={40} />
          <Bill x={0} y={0} z={330} rot={rot} p={logo}>
            <div style={{ background: "#fff", borderRadius: 40, padding: "26px 56px", boxShadow: "0 30px 60px rgba(30,38,51,0.2)", fontFamily: UI, fontWeight: 900, fontSize: 110, letterSpacing: -3, color: P.ink, whiteSpace: "nowrap" }}>Hukuk <span style={{ color: P.coral }}>Notu</span></div>
          </Bill>
        </>
      )}
    </>
  );
};

const Caption: React.FC<{ f: number }> = ({ f }) => {
  if (f >= beat(10).from + 30) return null;
  const page = paginate(T.words, 4, 26).find((p) => f >= p.from && f < p.to);
  if (!page) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1500, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 999, padding: "24px 44px", boxShadow: "0 30px 60px rgba(30,38,51,0.16), inset 0 -4px 0 rgba(30,38,51,0.06)", display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center", maxWidth: 960 }}>
        {page.words.map((w) => {
          const on = f >= sec(w.start) && f < sec(w.end) + 2;
          return <span key={w.i} style={{ fontFamily: UI, fontWeight: 800, fontSize: 70, letterSpacing: -1.5, color: on ? P.coral : f >= sec(w.start) ? P.ink : "#C3CAD5", transform: `translateY(${on ? -4 : 0}px)`, display: "inline-block" }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

const cues: Cue[] = [
  { at: 2, name: "riser", vol: 0.4 }, { at: 8, name: "thud", vol: 0.6 },
  ...Array.from({ length: 9 }).map((_, k) => ({ at: 8 + Math.round(k * ((s(2) - 4) / 9)), name: "coin", vol: 0.3 })),
  { at: s(3), name: "whoosh", vol: 0.6 }, { at: s(3) + 6, name: "thud", vol: 0.5 }, { at: s(5) - 2, name: "pop", vol: 0.7 },
  { at: s(7) - 2, name: "thud", vol: 0.6 }, { at: s(7) + 4, name: "pop", vol: 0.5 },
  { at: s(12) - 4, name: "riser", vol: 0.4 }, { at: s(13) - 2, name: "thud", vol: 1 }, { at: s(13) + 2, name: "pop", vol: 0.7 },
  { at: s(15) - 2, name: "pop", vol: 0.6 }, { at: s(18), name: "pop", vol: 1 },
  { at: s(20), name: "thud", vol: 0.5 }, { at: s(23), name: "thud", vol: 0.5 }, { at: s(23) + 10, name: "alert", vol: 0.4 }, { at: s(25), name: "thud", vol: 0.5 },
  { at: s(26), name: "thud", vol: 0.5 }, { at: s(27) - 8, name: "whoosh_down", vol: 0.6 }, { at: s(27), name: "thud", vol: 1 },
  ...Array.from({ length: 6 }).map((_, k) => ({ at: beat(7).from + 6 + k * 6, name: "coin", vol: 0.35 })), { at: s(32) + 4, name: "chime", vol: 0.8 },
  ...Array.from({ length: 7 }).map((_, i) => ({ at: s(35) - 6 + Math.round(((s(36) - s(35)) / 7) * i), name: "thud", vol: 0.45 })),
  { at: s(38), name: "pop", vol: 0.6 }, { at: s(39), name: "pop", vol: 0.5 }, { at: s(41), name: "pop", vol: 0.5 }, { at: s(42), name: "pop", vol: 0.5 },
  { at: beat(10).from + 2, name: "thud", vol: 0.7 }, { at: beat(10).from + 10, name: "chime", vol: 0.6 },
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ at: beat(k).from - 4, name: "whoosh", vol: 0.25 })),
];

export const VID_003_D: React.FC = () => {
  const f = useCurrentFrame();
  const rot = -45 + Math.sin(f / 70) * 9 + interpolate(f, [beat(10).from, DURATION], [0, 20], clamp);
  const zoom = 1.08 + Math.sin(f / 50) * 0.02 + (f >= beat(10).from ? interpolate(f, [beat(10).from, DURATION], [0, 0.12], clamp) : 0);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, ${P.bg1}, ${P.bg2})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540, top: 900, transformStyle: "preserve-3d", transform: `scale(${zoom}) rotateX(${ROT_X}deg) rotateZ(${rot}deg)` }}>
        <World f={f} rot={rot} />
      </div>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, display: f >= beat(10).from ? "none" : "flex", justifyContent: "center" }}>
        <div style={{ background: "#fff", borderRadius: 999, padding: "14px 30px", boxShadow: "0 14px 30px rgba(30,38,51,0.12)", fontFamily: UI, fontWeight: 900, fontSize: 36, color: P.ink, display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ width: 22, height: 22, borderRadius: 7, background: P.coral, display: "inline-block" }} /> Hukuk Notu
        </div>
      </div>
      <Caption f={f} />
      <Audio src={staticFile(AUDIO)} />
      <Sfx cues={cues} master={0.3} />
    </AbsoluteFill>
  );
};
