/**
 * VID_003 · STİL C — "Gazete Kolajı / Stop-Motion"
 * Taralı kâğıt zemin, serif manşetler, yırtık kâğıt kartlar, bant, fidye notu harfleri, mürekkep damgası.
 * Hareket 15 fps adımlı (stop-motion hissi); kartlar üst üste yığılır, grup bitince yığın sayfadan süpürülür.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { AUDIO, beat, DURATION, s, T } from "./beats_003";

const P = { bg: "#F1ECE1", hatch: "rgba(30,25,20,0.075)", news: "#FBF8F1", ink: "#121212", ver: "#F0432A", mus: "#F2B705", kraft: "#C9A27A", blue: "#2D5BD8", green: "#2E9E5B" };
const SERIF = "Playfair, Georgia, serif";
const MONO = "PlexMono, monospace";
const SANS = "InterDisplay, Inter, sans-serif";

/** stop-motion: kareyi 2'şer adımla (15 fps) */
const step = (f: number) => Math.floor(f / 2) * 2;
const jit = (f: number, seed: string, a = 1) => (random(`${seed}-${step(f)}`) - 0.5) * a;
const slapP = (f: number, at: number) => interpolate(step(f), [at - 2, at + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });

const halftone = (c: string, size = 14) => ({ backgroundImage: `radial-gradient(${c} 32%, transparent 34%)`, backgroundSize: `${size}px ${size}px` });
const torn = (seed: string, edge: "top" | "bottom" | "both" = "bottom") => {
  const n = 26, pts: string[] = [];
  const jag = (k: number) => (random(seed + k) * 2.2).toFixed(2);
  if (edge === "top" || edge === "both") for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${jag(i)}%`);
  else pts.push("0% 0%", "100% 0%");
  if (edge === "bottom" || edge === "both") for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - Number(jag(i + 50))}%`);
  else pts.push("100% 100%", "0% 100%");
  return `polygon(${pts.join(",")})`;
};

const Tape: React.FC<{ x: number; y: number; r?: number; w?: number }> = ({ x, y, r = -6, w = 210 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 62, background: "rgba(245,232,190,0.78)", transform: `rotate(${r}deg)`, boxShadow: "0 2px 3px rgba(0,0,0,0.12)", clipPath: "polygon(3% 0, 97% 4%, 100% 50%, 96% 100%, 2% 96%, 0 48%)", zIndex: 5 }} />
);

/** Kart: yığına "şaplak" diye iner, adımlı titrer */
const Card: React.FC<{ f: number; at: number; x: number; y: number; w: number; h?: number; r: number; seed: string; bg?: string; clip?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ f, at, x, y, w, h, r, seed, bg = P.news, clip, children, style }) => {
  const p = slapP(f, at);
  if (f < at - 2) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${r + jit(f, seed, 0.9)}deg) scale(${interpolate(p, [0, 1], [1.35, 1])}) translate(${jit(f, seed + "x", 2)}px, ${jit(f, seed + "y", 2)}px)`, opacity: Math.min(1, p * 3), filter: "drop-shadow(0 14px 14px rgba(40,30,20,0.22))" }}>
      <div style={{ position: "absolute", inset: 0, background: bg, clipPath: clip, ...style }} />
      <div style={{ position: "relative", width: "100%", height: "100%" }}>{children}</div>
    </div>
  );
};

/** Fidye notu harfleri: her harf ayrı kâğıt parçası */
const SCRAPS = [
  { bg: P.ink, c: P.news, ff: SERIF }, { bg: P.ver, c: "#fff", ff: SANS }, { bg: P.news, c: P.ink, ff: SERIF },
  { bg: P.mus, c: P.ink, ff: SANS }, { bg: P.blue, c: "#fff", ff: SERIF }, { bg: "#fff", c: P.ver, ff: SANS }, { bg: P.kraft, c: P.ink, ff: SERIF },
];
const Ransom: React.FC<{ f: number; text: string; at: number[]; size: number; seed: string; gap?: number }> = ({ f, text, at, size, seed, gap = 10 }) => (
  <div style={{ display: "flex", gap, alignItems: "center", flexWrap: "nowrap", justifyContent: "center" }}>
    {text.split("").map((ch, i) => {
      const sc = SCRAPS[Math.floor(random(seed + i) * SCRAPS.length)];
      const p = slapP(f, at[i] ?? at[at.length - 1]);
      if (f < (at[i] ?? 0) - 2) return <span key={i} style={{ width: size * 0.7 }} />;
      return (
        <span key={i} style={{ background: sc.bg, color: sc.c, fontFamily: sc.ff, fontWeight: 900, fontStyle: random(seed + "it" + i) > 0.7 ? "italic" : "normal", fontSize: size * (0.85 + random(seed + "s" + i) * 0.3), lineHeight: 1, padding: `${size * 0.08}px ${size * 0.12}px`, transform: `rotate(${(random(seed + "r" + i) - 0.5) * 16 + jit(f, seed + i, 1.5)}deg) scale(${interpolate(p, [0, 1], [1.6, 1])})`, boxShadow: "0 6px 8px rgba(0,0,0,0.18)", display: "inline-block" }}>
          {ch}
        </span>
      );
    })}
  </div>
);

const TextBars: React.FC<{ n: number; w?: number; c?: string }> = ({ n, w = 100, c = "rgba(18,18,18,0.18)" }) => (
  <>{Array.from({ length: n }).map((_, k) => <div key={k} style={{ height: 14, width: `${w - (k % 4) * 9}%`, background: c, marginTop: 14 }} />)}</>
);

// ── Gruplar: aynı gruptaki kartlar yığılır; grup değişince yığın süpürülür ──
const GROUPS = [[0, 1, 2], [3, 4], [5, 6, 7], [8, 9], [10]];
const Group: React.FC<{ f: number; g: number; children: React.ReactNode }> = ({ f, g, children }) => {
  const ks = GROUPS[g];
  const start = beat(ks[0]).from, end = beat(ks[ks.length - 1]).to;
  if (f < start - 4 || f > end + 10) return null;
  const out = interpolate(step(f), [end - 2, end + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ transform: `translateX(${-out * 1300}px) rotate(${-out * 12}deg)` }}>{children}</AbsoluteFill>;
};

const Scenes: React.FC<{ f: number }> = ({ f }) => {
  const b5 = s(5), z = s(12), dg = s(13);
  const z0 = beat(3).from;
  return (
    <>
      <Group f={f} g={0}>
        <Card f={f} at={0} x={90} y={340} w={900} h={640} r={-2} seed="c0">
          <Tape x={340} y={-30} r={3} />
          <div style={{ padding: "50px 56px" }}>
            <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: P.ver }}>EKONOMİ · KREDİ</div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 108, lineHeight: 0.98, color: P.ink, marginTop: 18 }}>Bankadan kredi çekerken…</div>
            <div style={{ display: "flex", gap: 30, marginTop: 30 }}>
              <div style={{ flex: 1 }}><TextBars n={6} /></div>
              <div style={{ width: 230, height: 230, borderRadius: "50%", ...halftone(P.ink, 12), display: "grid", placeItems: "center" }}>
                <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 150, color: P.ver, background: P.news, borderRadius: "50%", width: 170, height: 170, display: "grid", placeItems: "center" }}>₺</span>
              </div>
            </div>
          </div>
        </Card>
        <Card f={f} at={s(3) - 2} x={160} y={760} w={760} h={560} r={4} seed="c1" bg="#FFFFFF" clip={torn("rc", "both")}>
          <div style={{ padding: "70px 60px", fontFamily: MONO, fontWeight: 500, fontSize: 34, color: P.ink }}>
            <div style={{ textAlign: "center", letterSpacing: 6, fontWeight: 600 }}>— DEKONT —</div>
            <div style={{ marginTop: 40, display: "flex", justifyContent: "space-between" }}><span>KREDİ TUTARI</span><span>₺ •••</span></div>
            <div style={{ marginTop: 26, display: "flex", justifyContent: "space-between", background: f > s(3) + 6 ? "rgba(240,67,42,0.22)" : "transparent", padding: "6px 8px", margin: "26px -8px 0" }}><span>HAYAT SİG. PRİMİ</span><span style={{ color: P.ver }}>− kesinti</span></div>
            <div style={{ marginTop: 30, borderTop: "3px dashed rgba(18,18,18,0.4)" }} />
          </div>
        </Card>
        <Card f={f} at={b5} x={600} y={620} w={360} h={360} r={12} seed="st" bg={P.mus} style={{ borderRadius: "50%" }}>
          <div style={{ height: "100%", display: "grid", placeItems: "center", textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 62, lineHeight: 0.95, color: P.ink }}>BİNLERCE<br />LİRA</div>
        </Card>
        <Card f={f} at={s(7) - 2} x={140} y={500} w={800} h={520} r={-5} seed="c2" bg={P.ver} clip="polygon(50% 0, 96% 14%, 92% 62%, 50% 100%, 8% 62%, 4% 14%)">
          <div style={{ height: "100%", display: "grid", placeItems: "center", textAlign: "center" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontStyle: "italic", fontSize: 120, lineHeight: 0.95, color: "#fff" }}>hayat<br />sigortası</div>
          </div>
        </Card>
      </Group>

      <Group f={f} g={1}>
        <Card f={f} at={z0} x={70} y={360} w={940} h={760} r={1} seed="c3" bg={P.news} style={halftone("rgba(18,18,18,0.07)", 10)}>
          <div style={{ padding: "50px 40px", textAlign: "center" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 64, color: P.ink }}>aslında yasal olarak</div>
            <div style={{ marginTop: 50 }}><Ransom f={f} text="ZORUNLU" at={Array.from({ length: 7 }).map((_, i) => z - 6 + i * 2)} size={104} seed="zr" gap={4} /></div>
            <div style={{ position: "relative", marginTop: 60, height: 230 }}>
              <div style={{ position: "absolute", left: -60, right: -60, top: 30, height: 170, background: P.ink, transform: `rotate(-4deg) scaleX(${slapP(f, dg - 1)})`, transformOrigin: "left" }} />
              <div style={{ position: "relative", top: 40 }}><Ransom f={f} text="DEĞİL" at={Array.from({ length: 5 }).map((_, i) => dg + i)} size={150} seed="dg" gap={14} /></div>
            </div>
          </div>
        </Card>
        <Card f={f} at={s(14) - 2} x={120} y={460} w={840} h={640} r={-3} seed="c4" bg={P.blue}>
          <div style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", clipPath: f > s(18) ? "polygon(0 0, 52% 0, 44% 46%, 56% 64%, 46% 100%, 0 100%)" : undefined }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 330, lineHeight: 0.6, color: "rgba(255,255,255,0.35)", alignSelf: "flex-start", marginLeft: 50 }}>“</div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontStyle: "italic", fontSize: 170, color: "#fff", marginTop: -30, opacity: f >= s(16) - 2 ? 1 : 0 }}>Mecburi</div>
            <div style={{ fontFamily: MONO, fontSize: 32, color: "rgba(255,255,255,0.8)", marginTop: 30, letterSpacing: 3 }}>— BANKA</div>
          </div>
          {f > s(18) && <div style={{ position: "absolute", inset: 0, background: P.blue, clipPath: "polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 56% 64%, 44% 46%)", transform: `translate(${Math.min(60, (step(f) - s(18)) * 6)}px, 20px) rotate(4deg)` }} />}
        </Card>
        <Card f={f} at={s(17)} x={720} y={360} w={260} h={260} r={14} seed="q" bg={P.mus} style={{ borderRadius: "50%" }}>
          <div style={{ height: "100%", display: "grid", placeItems: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 220, color: P.ink, lineHeight: 1 }}>?</div>
        </Card>
      </Group>

      <Group f={f} g={2}>
        {[{ at: s(20), t: "Kredi", m: "✓", c: P.green, x: 60, y: 400, r: -6 }, { at: s(23), t: "Şube", m: "✕", c: P.ver, x: 380, y: 470, r: 4 }, { at: s(25), t: "Gerek yok", m: "→", c: P.ink, x: 690, y: 400, r: -3 }].map((pol, k) => (
          <Card key={k} f={f} at={pol.at} x={pol.x} y={pol.y} w={330} h={420} r={pol.r} seed={"p" + k} bg="#FFFFFF">
            <Tape x={70} y={-26} r={pol.r * -1} w={180} />
            <div style={{ margin: 22, height: 270, background: k === 1 ? "#E9E2D3" : "#EFEADF", ...halftone(k === 1 ? "rgba(240,67,42,0.35)" : "rgba(18,18,18,0.18)", 11), display: "grid", placeItems: "center" }}>
              <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 170, color: pol.c, background: "#fff", width: 190, height: 190, borderRadius: "50%", display: "grid", placeItems: "center" }}>{pol.m}</span>
            </div>
            <div style={{ textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 50, color: P.ink, textDecoration: k === 1 ? `line-through ${P.ver} 6px` : "none" }}>{pol.t}</div>
          </Card>
        ))}
        <Card f={f} at={s(26) - 2} x={150} y={420} w={780} h={900} r={-3} seed="doc" bg={P.news}>
          <div style={{ padding: 60 }}>
            <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 28, letterSpacing: 5, color: P.ver }}>POLİÇE NO ••••</div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: P.ink, marginTop: 10 }}>Hayat Sigortası</div>
            <TextBars n={12} />
          </div>
          {f >= s(27) - 1 && (
            <div style={{ position: "absolute", left: 90, top: 330, transform: `rotate(-14deg) scale(${interpolate(step(f), [s(27) - 1, s(27) + 3], [1.8, 1], clamp)})`, border: `14px solid ${P.ver}`, borderRadius: 20, padding: "0 46px", fontFamily: SANS, fontWeight: 900, fontSize: 200, color: P.ver, letterSpacing: 8, mixBlendMode: "multiply", filter: "url(#grunge)" }}>İPTAL</div>
          )}
        </Card>
        <Card f={f} at={s(29) - 2} x={60} y={380} w={960} h={900} r={2} seed="c7" bg={P.ink}>
          <div style={{ padding: "60px 40px", textAlign: "center" }}>
            <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 30, letterSpacing: 6, color: P.mus }}>KURUŞU KURUŞUNA</div>
            <div style={{ marginTop: 60 }}><Ransom f={f} text="%100" at={[s(30), s(30) + 4, s(31), s(32)]} size={200} seed="yz" gap={10} /></div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontStyle: "italic", fontSize: 120, color: P.news, marginTop: 70, opacity: f >= s(32) ? 1 : 0 }}>geri alabilirsin.</div>
          </div>
        </Card>
      </Group>

      <Group f={f} g={3}>
        <Card f={f} at={s(34) - 2} x={110} y={420} w={860} h={700} r={-2} seed="c8" bg="#FFFFFF" clip={torn("cm", "top")}>
          <Tape x={600} y={20} r={10} />
          <div style={{ padding: "90px 60px" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 80, color: P.ink }}>Yorumlara yaz:</div>
            <div style={{ marginTop: 60 }}><Ransom f={f} text="SİGORTA" at={Array.from({ length: 7 }).map((_, i) => s(35) - 2 + Math.round(((s(36) - s(35)) / 7) * i))} size={96} seed="sg" gap={4} /></div>
          </div>
        </Card>
        <Card f={f} at={s(37) - 2} x={150} y={380} w={780} h={960} r={3} seed="c9" bg={P.kraft} style={halftone("rgba(90,60,30,0.12)", 9)}>
          <div style={{ padding: 70 }}>
            <div style={{ display: "inline-block", background: P.ink, color: P.mus, fontFamily: MONO, fontWeight: 600, fontSize: 32, letterSpacing: 8, padding: "10px 22px" }}>REHBER</div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 104, lineHeight: 0.98, color: P.ink, marginTop: 40 }}>Kredi hayat sigortası parasını geri alma</div>
            <div style={{ marginTop: 50, height: 6, background: P.ink }} />
            <div style={{ fontFamily: MONO, fontSize: 30, color: P.ink, marginTop: 20 }}>HUKUK NOTU · SAYI 003</div>
          </div>
        </Card>
      </Group>

      <Group f={f} g={4}>
        <Card f={f} at={beat(10).from} x={90} y={520} w={900} h={620} r={-3} seed="end" bg={P.news}>
          <div style={{ padding: "60px 50px", textAlign: "center" }}>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontStyle: "italic", fontSize: 92, color: P.ink, lineHeight: 1 }}>rehberini hemen göndereyim.</div>
            <div style={{ margin: "50px auto 0", width: 380, height: 380, borderRadius: "50%", border: `12px solid ${P.ver}`, display: "grid", placeItems: "center", transform: `rotate(-12deg) scale(${interpolate(step(f), [s(45), s(45) + 6], [1.8, 1], clamp)})`, opacity: f >= s(45) ? 1 : 0, filter: "url(#grunge)" }}>
              <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 84, lineHeight: 0.9, color: P.ver }}>HUKUK<br />NOTU</div>
            </div>
          </div>
        </Card>
      </Group>
    </>
  );
};

const Caption: React.FC<{ f: number }> = ({ f }) => {
  const k = [...Array(11).keys()].reverse().find((i) => f >= beat(i).from) ?? 0;
  if (k === 10) return null;
  const page = paginate(T.words, 5, 30).find((p) => f >= p.from && f < p.to);
  if (!page) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1440, display: "flex", justifyContent: "center", transform: `rotate(${-1.2 + jit(f, "cap", 0.6)}deg)` }}>
      <div style={{ background: P.ink, padding: "18px 34px", boxShadow: "0 10px 20px rgba(0,0,0,0.2)", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 20 }}>
        {page.words.map((w) => (
          <span key={w.i} style={{ fontFamily: SERIF, fontWeight: 900, fontStyle: "italic", fontSize: 70, lineHeight: 1.15, color: f >= sec(w.start) && f < sec(w.end) + 2 ? P.mus : P.news, opacity: f >= sec(w.start) - 2 ? 1 : 0.25 }}>{w.w}</span>
        ))}
      </div>
    </div>
  );
};

const Masthead: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 90 }}>
    <div style={{ borderTop: `4px solid ${P.ink}`, borderBottom: `1.5px solid ${P.ink}`, padding: "14px 0 10px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 70, color: P.ink, letterSpacing: -1 }}>Hukuk Notu</span>
      <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 24, color: P.ink, letterSpacing: 3 }}>SAYI 003</span>
    </div>
    <div style={{ height: 6, marginTop: 6, background: P.ink, width: `${(f / DURATION) * 100}%` }} />
  </div>
);

const cues: Cue[] = [
  { at: 0, name: "slap", vol: 0.8 }, { at: 2, name: "tape", vol: 0.7 },
  { at: s(3) - 2, name: "slap", vol: 0.8 }, { at: s(3) + 6, name: "marker", vol: 0.5 },
  { at: s(5), name: "slap", vol: 0.9 },
  { at: s(7) - 2, name: "slap", vol: 0.8 },
  { at: beat(2).to - 2, name: "whoosh", vol: 0.5 },
  { at: beat(3).from, name: "slap", vol: 0.8 },
  ...Array.from({ length: 7 }).map((_, i) => ({ at: s(12) - 6 + i * 2, name: "key", vol: 0.8 })),
  { at: s(13) - 1, name: "tape", vol: 0.8 },
  ...Array.from({ length: 5 }).map((_, i) => ({ at: s(13) + i, name: "slap", vol: 0.45 })),
  { at: s(14) - 2, name: "slap", vol: 0.8 },
  { at: s(17), name: "slap", vol: 0.7 },
  { at: s(18), name: "paper", vol: 1 },
  { at: beat(4).to - 2, name: "whoosh", vol: 0.5 },
  { at: s(20), name: "slap", vol: 0.7 }, { at: s(20) + 2, name: "tape", vol: 0.5 },
  { at: s(23), name: "slap", vol: 0.7 }, { at: s(25), name: "slap", vol: 0.7 },
  { at: s(26) - 2, name: "slap", vol: 0.8 },
  { at: s(27) - 1, name: "thud", vol: 1 },
  { at: s(29) - 2, name: "slap", vol: 0.8 },
  { at: s(30), name: "key" }, { at: s(30) + 4, name: "key" }, { at: s(31), name: "key" }, { at: s(32), name: "key" },
  { at: s(32) + 2, name: "chime", vol: 0.7 },
  { at: beat(7).to - 2, name: "whoosh", vol: 0.5 },
  { at: s(34) - 2, name: "slap", vol: 0.8 }, { at: s(34), name: "tape", vol: 0.6 },
  ...Array.from({ length: 7 }).map((_, i) => ({ at: s(35) - 2 + Math.round(((s(36) - s(35)) / 7) * i), name: "key", vol: 0.8 })),
  { at: s(37) - 2, name: "slap", vol: 0.8 },
  { at: beat(9).to - 2, name: "whoosh", vol: 0.5 },
  { at: beat(10).from, name: "slap", vol: 0.8 },
  { at: s(45), name: "thud", vol: 0.9 }, { at: s(45) + 8, name: "chime", vol: 0.6 },
];

export const VID_003_C: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: P.bg, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="grunge"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" /><feComposite in="SourceGraphic" operator="in" /></filter>
      </svg>
      <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(-45deg, ${P.hatch} 0 2px, transparent 2px 20px)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(80,60,40,0.12))" }} />
      <Scenes f={f} />
      <Masthead f={f} />
      <Caption f={f} />
      <Audio src={staticFile(AUDIO)} />
      <Sfx cues={cues} master={0.3} />
    </AbsoluteFill>
  );
};
