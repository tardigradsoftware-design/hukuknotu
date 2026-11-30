/**
 * VID_005 · STİL B — "Kareli Defter / Canlı Çizim"
 * Konu: İnternet aboneliği cayma bedeli — kanunen ödemeden çıkış.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { AUDIO, beat, DURATION, s, T } from "./beats_005";

const P = { paper: "#FDFDF8", grid: "rgba(70,120,200,0.16)", gridMajor: "rgba(70,120,200,0.26)", margin: "rgba(224,49,49,0.35)", ink: "#1D3A8A", black: "#1A1A1A", red: "#E03131", green: "#2F9E44", hi: "rgba(255,224,102,0.85)", note: "#FFE97A" };
const HAND = "Caveat, cursive";
const UI = "InterDisplay, Inter, sans-serif";
const SW = 1080, SH = 1300;
const ROWS = 5, WW = SW * 2, WH = SH * ROWS;
const ease = Easing.bezier(0.65, 0, 0.35, 1);
const pr = (f: number, a: number, d = 12) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });

const j = (seed: string, amt = 6) => (random(seed) - 0.5) * amt;
const rLine = (x1: number, y1: number, x2: number, y2: number, sd: string, a = 6) =>
  `M${x1 + j(sd + 1, a)} ${y1 + j(sd + 2, a)} Q${(x1 + x2) / 2 + j(sd + 3, a * 2)} ${(y1 + y2) / 2 + j(sd + 4, a * 2)} ${x2 + j(sd + 5, a)} ${y2 + j(sd + 6, a)}`;
const rRect = (x: number, y: number, w: number, h: number, sd: string) =>
  [rLine(x - 6, y, x + w + 8, y, sd + "a"), rLine(x + w, y - 6, x + w, y + h + 8, sd + "b"), rLine(x + w + 6, y + h, x - 8, y + h, sd + "c"), rLine(x, y + h + 6, x, y - 8, sd + "d")].join(" ");
const rEllipse = (cx: number, cy: number, rx: number, ry: number, sd: string, turns = 1.12) => {
  const pts: string[] = [];
  const a0 = random(sd) * Math.PI * 2;
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const a = a0 + (i / N) * Math.PI * 2 * turns;
    const k = 1 + (random(sd + i) - 0.5) * 0.06 + i * 0.002;
    pts.push(`${i ? "L" : "M"}${cx + Math.cos(a) * rx * k} ${cy + Math.sin(a) * ry * k}`);
  }
  return pts.join(" ");
};
const rArrow = (x1: number, y1: number, x2: number, y2: number, sd: string) => {
  const ang = Math.atan2(y2 - y1, x2 - x1), L = 34;
  const h1 = [x2 - L * Math.cos(ang - 0.45), y2 - L * Math.sin(ang - 0.45)];
  const h2 = [x2 - L * Math.cos(ang + 0.45), y2 - L * Math.sin(ang + 0.45)];
  return `${rLine(x1, y1, x2, y2, sd, 8)} M${h1[0]} ${h1[1]} L${x2} ${y2} L${h2[0]} ${h2[1]}`;
};
const zig = (x: number, y: number, w: number, h: number, n = 7) =>
  "M" + Array.from({ length: n * 2 + 1 }).map((_, i) => `${x + (w * i) / (n * 2)} ${y + (i % 2 ? -h : h) / 2}`).join(" L");

const Ink: React.FC<{ d: string; p: number; c?: string; w?: number; fill?: string }> = ({ d, p, c = P.ink, w = 6, fill }) => (
  <>
    <path d={d} pathLength={1} fill={p >= 1 && fill ? fill : "none"} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />
    <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w * 0.45} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.5} transform="translate(2.5 -2)" />
  </>
);

const Hand: React.FC<{ p: number; x: number; y: number; size?: number; c?: string; rot?: number; children: React.ReactNode; hi?: number }> = ({ p, x, y, size = 90, c = P.ink, rot = -2, children, hi }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap" }}>
    {hi !== undefined && <div style={{ position: "absolute", left: -14, right: -14, top: "38%", height: "52%", background: P.hi, transformOrigin: "left", transform: `scaleX(${hi}) skewX(-8deg)`, borderRadius: 6 }} />}
    <div style={{ position: "relative", fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 1, color: c, clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)` }}>{children}</div>
  </div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);

type St = React.FC<{ f: number }>;

// St0: İnternet aboneliğini kapatırken…
const St0: St = ({ f }) => {
  const a = s(0) + 2, b = s(1), c5 = s(2);
  const wifi1 = rEllipse(510, 240, 90, 50, "w1", 0.5);
  const wifi2 = rEllipse(510, 240, 150, 80, "w2", 0.5);
  return (
    <>
      <Hand p={pr(f, a, 16)} x={80} y={70} size={92} c={P.black}>İnternet aboneliği…</Hand>
      <Svg>
        <Ink d={`M390 300 L390 240 L630 240 L630 300 Z M510 300 L510 400`} p={pr(f, a + 4, 14)} />
        <Ink d={wifi1} p={pr(f, a + 10, 10)} c={P.ink} w={5} />
        <Ink d={wifi2} p={pr(f, a + 14, 10)} c={P.ink} w={5} />
        <Ink d={rArrow(630, 270, 820, 270, "arr")} p={pr(f, b, 10)} c={P.red} />
        <Ink d={`${rLine(810, 200, 920, 320, "x1", 10)} ${rLine(920, 200, 810, 320, "x2", 10)}`} p={pr(f, b + 6, 10)} c={P.red} w={12} />
      </Svg>
      <Hand p={pr(f, a + 18, 10)} x={340} y={420} size={70}>kapatmak</Hand>
      <Hand p={pr(f, c5, 10)} x={690} y={360} size={80} c={P.red} rot={6}>iptal!</Hand>
    </>
  );
};

// St1: istenen o yüksek cayma bedelini
const St1: St = ({ f }) => {
  const a = s(3), b = s(5);
  return (
    <>
      <Svg>
        <Ink d={rRect(100, 100, 580, 500, "rc")} p={pr(f, a - 6, 14)} />
        {[200, 290, 380].map((y, k) => <Ink key={k} d={rLine(150, y, 630, y, "l" + k, 4)} p={pr(f, a + k * 4, 8)} w={4} />)}
        <Ink d={rLine(150, 480, 500, 480, "l9", 4)} p={pr(f, a + 14, 8)} w={4} />
        <Ink d={zig(80, 750, 480, 30, 9)} p={pr(f, b + 8, 12)} c={P.red} w={7} />
      </Svg>
      <Hand p={pr(f, a - 4, 10)} x={150} y={120} size={56}>Fatura / Sözleşme</Hand>
      <Hand p={pr(f, a + 6, 12)} x={130} y={520} size={56} c={P.red} hi={pr(f, a + 16, 8)}>cayma bedeli</Hand>
      <Hand p={pr(f, b, 14)} x={560} y={640} size={160} c={P.red} rot={-5}>₺₺₺!</Hand>
    </>
  );
};

// St2: bedelini [yüksek tutar konsepti]
const St2: St = ({ f }) => {
  const a = s(7);
  return (
    <>
      <Hand p={pr(f, a - 4, 14)} x={120} y={80} size={96} c={P.black}>cayma bedeli</Hand>
      <Svg>
        <Ink d={rRect(120, 260, 820, 300, "big")} p={pr(f, a - 2, 14)} c={P.red} w={8} />
      </Svg>
      <div style={{ position: "absolute", left: 130, top: 270, fontFamily: UI, fontWeight: 900, fontSize: 240, letterSpacing: -6, color: P.red, clipPath: `inset(-10% ${(1 - pr(f, a + 4, 14)) * 100}% -10% 0)` }}>%30</div>
      <Hand p={pr(f, a + 14, 10)} x={130} y={570} size={80} c={P.black}>kalan taksitlerin</Hand>
    </>
  );
};

// St3: hemen ödeme. → HAYIR!
const St3: St = ({ f }) => {
  const a = s(9) - 2, z = s(9) + 4;
  return (
    <>
      <div style={{ position: "absolute", left: 90, top: 180, fontFamily: UI, fontWeight: 900, fontSize: 180, letterSpacing: -4, color: P.black, clipPath: `inset(-10% ${(1 - pr(f, a, 12)) * 100}% -10% 0)` }}>ÖDEME!</div>
      <Svg>
        <Ink d={zig(80, 390, 900, 70, 10)} p={pr(f, z - 2, 10)} c={P.red} w={12} />
        <Ink d={rEllipse(530, 620, 370, 180, "dno")} p={pr(f, z + 6, 14)} c={P.red} w={8} />
      </Svg>
      <Hand p={pr(f, z + 2, 10)} x={280} y={530} size={190} c={P.red} rot={-4}>HAYIR!</Hand>
    </>
  );
};

// St4: Operatörler bunu mecburi gibi
const St4: St = ({ f }) => {
  const a = s(10), m = s(12), g = s(13);
  const bubble = "M150 140 Q140 100 190 100 L800 100 Q850 100 850 150 L850 380 Q850 430 800 430 L330 430 L230 540 L260 430 L190 430 Q140 430 150 380 Z";
  return (
    <>
      <Svg>
        <Ink d={bubble} p={pr(f, a, 16)} w={7} />
        <Ink d={rArrow(820, 700, 690, 480, "ga")} p={pr(f, g, 10)} c={P.red} />
      </Svg>
      <Hand p={pr(f, m - 2, 12)} x={200} y={180} size={150} c={P.black}>"Mecburi!"</Hand>
      <Hand p={pr(f, s(11) - 2, 6)} x={880} y={60} size={300} c={P.red} rot={8}>?</Hand>
      <Hand p={pr(f, g + 4, 12)} x={580} y={700} size={90} c={P.red}>operatör</Hand>
      <Hand p={pr(f, a - 2, 10)} x={120} y={600} size={70}>şirket:</Hand>
    </>
  );
};

// St5: gösterir ama [X üzerinden geçiş]
const St5: St = ({ f }) => {
  const a = s(14), b = s(15);
  return (
    <>
      <Hand p={pr(f, a - 4, 12)} x={110} y={80} size={96} c={P.black}>…gibi gösterir</Hand>
      <Svg>
        <Ink d={rRect(140, 260, 760, 340, "fr")} p={pr(f, a, 12)} />
        <Ink d={`${rLine(140, 260, 900, 600, "cr1", 10)} ${rLine(900, 260, 140, 600, "cr2", 10)}`} p={pr(f, b - 2, 10)} c={P.red} w={12} />
      </Svg>
      <Hand p={pr(f, a + 4, 10)} x={240} y={380} size={130} c={P.ink}>mecburi</Hand>
      <Hand p={pr(f, b + 8, 12)} x={700} y={700} size={110} c={P.green} rot={4}>ama…</Hand>
    </>
  );
};

// St6: kanunen tek kuruş ödemeden çıkabileceğin net durumlar var.
const St6: St = ({ f }) => {
  const a = s(16), z = s(18), g = s(20);
  const scale = "M540 380 Q490 280 390 320 L390 580 Q490 620 540 520 Q590 620 690 580 L690 320 Q590 280 540 380 Z";
  return (
    <>
      <Svg>
        <Ink d={scale} p={pr(f, a - 4, 16)} w={7} />
        <Ink d={rLine(390, 600, 690, 600, "base")} p={pr(f, a + 8, 10)} w={6} />
        <Ink d={rRect(70, 320, 280, 170, "k1")} p={pr(f, z - 4, 12)} c={P.green} />
      </Svg>
      <Hand p={pr(f, a - 2, 10)} x={120} y={80} size={80} c={P.black}>KANUN</Hand>
      <Hand p={pr(f, z, 10)} x={90} y={360} size={76} c={P.green}>0 ₺ !</Hand>
      <Hand p={pr(f, g - 2, 14)} x={100} y={560} size={96} c={P.black} hi={pr(f, g + 8, 10)}>net durumlar var</Hand>
    </>
  );
};

// St7: net durumlar var — 3 durum listesi
const St7: St = ({ f }) => {
  const rows = [
    { at: s(23) - 2, t: "sözleşme süresi dolmuşsa" },
    { at: s(23) + 6, t: "hizmet kalitesi düştüyse" },
    { at: s(23) + 14, t: "taşındıysan (hizmet yok)" },
  ];
  return (
    <>
      <Hand p={pr(f, s(23) - 8, 10)} x={120} y={60} size={110} c={P.green} hi={pr(f, s(23) + 2, 10)}>ÜCRETSİZ ÇIKIŞ</Hand>
      <Svg>
        {rows.map((r, k) => (
          <React.Fragment key={k}>
            <Ink d={rRect(120, 260 + k * 190, 110, 110, "cb" + k)} p={pr(f, r.at - 4, 8)} />
            <Ink d={`M140 ${320 + k * 190} L175 ${355 + k * 190} L250 ${250 + k * 190}`} p={pr(f, r.at + 6, 6)} c={P.green} w={9} />
          </React.Fragment>
        ))}
      </Svg>
      {rows.map((r, k) => <Hand key={k} p={pr(f, r.at, 12)} x={280} y={270 + k * 190} size={76}>{r.t}</Hand>)}
    </>
  );
};

// St8: Çoğu kişi bu detayı bilmediği için hakkından vazgeçiyor.
const St8: St = ({ f }) => {
  const a = s(24), b = s(28), c5 = s(31);
  const person = "M540 200 C540 160 510 130 540 100 C570 130 540 160 540 200 L540 460 M540 280 L440 380 M540 280 L640 380 M540 460 L460 640 M540 460 L620 640";
  return (
    <>
      <Svg>
        <Ink d={rEllipse(540, 100, 60, 60, "head")} p={pr(f, a - 4, 10)} w={7} />
        <Ink d={person} p={pr(f, a, 14)} w={6} />
        <Ink d={rArrow(540, 650, 540, 820, "wa")} p={pr(f, b - 2, 8)} c={P.red} />
      </Svg>
      <Hand p={pr(f, a + 8, 12)} x={700} y={240} size={76} c={P.ink}>detayı</Hand>
      <Hand p={pr(f, a + 12, 8)} x={700} y={340} size={76} c={P.ink}>bilmiyor</Hand>
      <Hand p={pr(f, c5 - 2, 14)} x={110} y={760} size={82} c={P.red} hi={pr(f, c5 + 8, 10)}>hakkından vazgeçiyor!</Hand>
    </>
  );
};

// St9: Yorumlara İPTAL yaz (sticky note CTA)
const St9: St = ({ f }) => {
  const a = s(32), w5 = s(33), y5 = s(34);
  const drop = interpolate(f, [a - 8, a + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: "absolute", left: 180, top: 100, width: 720, height: 700, background: P.note, boxShadow: "0 30px 40px rgba(0,0,0,0.12), 0 4px 0 rgba(0,0,0,0.04)", transform: `rotate(${-4 + (1 - drop) * 20}deg) scale(${drop})`, opacity: drop > 0 ? 1 : 0 }}>
      <div style={{ position: "absolute", left: 240, top: -30, width: 240, height: 60, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)", boxShadow: "0 2px 4px rgba(0,0,0,0.08)" }} />
      <Hand p={pr(f, a, 12)} x={60} y={90} size={90}>Yorumlara yaz:</Hand>
      <Hand p={pr(f, w5 - 2, y5 - w5 + 2)} x={70} y={260} size={200} c={P.red} rot={-3}>İPTAL</Hand>
      <svg width={720} height={700} style={{ position: "absolute", inset: 0 }}>
        <Ink d={zig(80, 530, 560, 18, 8)} p={pr(f, y5, 10)} c={P.red} w={6} />
      </svg>
    </div>
  );
};

const STATIONS: St[] = [St0, St1, St2, St3, St4, St5, St6, St7, St8, St9];
const pos = (k: number) => {
  const row = Math.floor(k / 2);
  const col = row % 2 === 0 ? k % 2 : 1 - (k % 2);
  return { x: col * SW, y: row * SH };
};

const camAt = (f: number) => {
  const target = (k: number) => {
    if (k >= 10) return { cx: WW / 2, cy: WH / 2, z: 0.29, sy: 900 };
    const p = pos(k);
    return { cx: p.x + SW / 2, cy: p.y + 480, z: 1, sy: 820 };
  };
  let k = 0;
  for (let i = 0; i < 11; i++) if (f >= beat(i).from - 8) k = i;
  const start = k === 0 ? -100 : beat(k).from - 8;
  const dur = k === 10 ? 26 : 16;
  const t = ease(Math.min(1, Math.max(0, (f - start) / dur)));
  const A = target(Math.max(0, k - 1)), B = target(k);
  const dip = k === 10 ? 0 : Math.sin(t * Math.PI) * 0.16;
  return { cx: A.cx + (B.cx - A.cx) * t, cy: A.cy + (B.cy - A.cy) * t, z: (A.z + (B.z - A.z) * t) * (1 - dip), sy: A.sy + (B.sy - A.sy) * t };
};

const Caption: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= beat(10).from + 30) return null;
  const page = paginate(T.words, 4, 24).find((p) => f >= p.from && f < p.to);
  if (!page) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1470, padding: "26px 20px", background: "rgba(253,253,248,0.96)", border: `3px solid ${P.ink}`, borderRadius: 26, boxShadow: "6px 8px 0 rgba(29,58,138,0.18)", transform: "rotate(-1deg)", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 22, rowGap: 6 }}>
      {page.words.map((w) => {
        const st = sec(w.start);
        const hp = pr(f, st - 1, 5);
        return (
          <span key={w.i} style={{ position: "relative", fontFamily: UI, fontWeight: 800, fontSize: 84, letterSpacing: -2, color: P.black, opacity: f >= st - 2 ? 1 : 0.18 }}>
            <span style={{ position: "absolute", left: -8, right: -8, top: "45%", height: "48%", background: P.hi, transformOrigin: "left", transform: `scaleX(${hp}) skewX(-8deg)`, borderRadius: 6, zIndex: 0 }} />
            <span style={{ position: "relative" }}>{w.w}</span>
          </span>
        );
      })}
    </div>
  );
};

const sfxCues: Cue[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => ({ at: beat(k).from - 8, name: "whoosh", vol: 0.35 })),
  { at: s(0) + 2, name: "scribble_long", vol: 0.8 },
  { at: s(1), name: "scribble", vol: 0.8 },
  { at: s(3) - 4, name: "scribble_long", vol: 0.7 },
  { at: s(5) - 2, name: "marker", vol: 0.9 },
  { at: s(7) - 4, name: "scribble_long", vol: 0.7 },
  { at: s(9) + 2, name: "scribble", vol: 1 },
  { at: s(9) + 6, name: "marker", vol: 0.9 },
  { at: s(10), name: "scribble_long", vol: 0.7 },
  { at: s(12) - 2, name: "marker", vol: 0.8 },
  { at: s(14) - 4, name: "scribble_long", vol: 0.7 },
  { at: s(15) - 2, name: "scribble", vol: 0.8 },
  { at: s(16) - 4, name: "scribble_long", vol: 0.6 },
  { at: s(18), name: "marker", vol: 0.8 },
  { at: s(20) - 2, name: "scribble", vol: 0.7 },
  { at: s(23) - 4, name: "scribble_long", vol: 0.6 },
  { at: s(23) + 6, name: "tick" }, { at: s(23) + 14, name: "tick" }, { at: s(23) + 22, name: "tick" },
  { at: s(24), name: "scribble_long", vol: 0.6 },
  { at: s(31) - 2, name: "marker", vol: 0.8 },
  { at: s(32) - 6, name: "slap", vol: 0.8 },
  { at: s(33) - 2, name: "marker", vol: 0.9 },
  { at: s(34), name: "scribble", vol: 0.8 },
  { at: beat(10).from - 8, name: "riser", vol: 0.5 },
  { at: beat(10).from + 20, name: "slap", vol: 0.8 },
  { at: beat(10).from + 28, name: "chime", vol: 0.6 },
];

export const VID_005_B: React.FC = () => {
  const f = useCurrentFrame();
  const c = camAt(f);
  const endBadge = interpolate(f, [beat(10).from + 18, beat(10).from + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <AbsoluteFill style={{ background: "#ECEDEA", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: WW, height: WH, transformOrigin: "0 0", transform: `translate(${540 - c.cx * c.z}px, ${c.sy - c.cy * c.z}px) scale(${c.z})` }}>
        <div style={{ position: "absolute", inset: -400, background: P.paper, boxShadow: "0 0 0 2px rgba(0,0,0,0.04)",
          backgroundImage: `linear-gradient(${P.gridMajor} 2px, transparent 2px), linear-gradient(90deg, ${P.gridMajor} 2px, transparent 2px), linear-gradient(${P.grid} 1px, transparent 1px), linear-gradient(90deg, ${P.grid} 1px, transparent 1px)`,
          backgroundSize: "240px 240px, 240px 240px, 48px 48px, 48px 48px" }} />
        <div style={{ position: "absolute", left: 40, top: -400, bottom: -400, width: 3, background: P.margin }} />
        {STATIONS.map((St, k) => {
          const p = pos(k);
          return (
            <div key={k} style={{ position: "absolute", left: p.x, top: p.y, width: SW, height: SH }}>
              <St f={f} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", transform: `scale(${endBadge}) rotate(-8deg)`, opacity: endBadge }}>
        <div style={{ background: P.red, color: "#fff", borderRadius: 40, padding: "36px 70px", boxShadow: "0 30px 60px rgba(0,0,0,0.25)", textAlign: "center" }}>
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 70, lineHeight: 1 }}>yorumlara İPTAL yaz ↓</div>
          <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 120, letterSpacing: -3, lineHeight: 1.05 }}>Hukuk Notu</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 56, color: P.ink, background: "rgba(253,253,248,0.9)", padding: "4px 26px", borderRadius: 14, border: `3px solid ${P.ink}`, transform: "rotate(-2deg)" }}>Hukuk Notu ✎</div>
      </div>
      <Caption />
      <Audio src={staticFile(AUDIO)} />
      <Sfx cues={sfxCues} master={0.3} />
    </AbsoluteFill>
  );
};
