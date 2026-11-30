/**
 * VID_003 · STİL B — "Kareli Defter / Canlı Çizim"
 * Kesme yok: kamera tek bir kareli defter sayfasında istasyondan istasyona süzülür.
 * Tükenmez kalem eskizleri (titrek çift çizgi) canlı çizilir, el yazısı açılır, fosforlu kalem vurgular.
 * Finalde kamera geri çekilir: tüm sayfa konunun özet haritası olarak görünür.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { AUDIO, beat, DURATION, s, T } from "./beats_003";

const P = { paper: "#FDFDF8", grid: "rgba(70,120,200,0.16)", gridMajor: "rgba(70,120,200,0.26)", margin: "rgba(224,49,49,0.35)", ink: "#1D3A8A", black: "#1A1A1A", red: "#E03131", green: "#2F9E44", hi: "rgba(255,224,102,0.85)", note: "#FFE97A" };
const HAND = "Caveat, cursive";
const UI = "InterDisplay, Inter, sans-serif";
const SW = 1080, SH = 1300; // istasyon boyutu (dünya koordinatı)
const ROWS = 5, WW = SW * 2, WH = SH * ROWS;
const ease = Easing.bezier(0.65, 0, 0.35, 1);
const pr = (f: number, a: number, d = 12) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });

// ── Titrek (el çizimi) yol üreticileri ─────────────────────────────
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

/** Çizilen yol: iki titrek kopya, pathLength=1 ile çizim ilerlemesi */
const Ink: React.FC<{ d: string; p: number; c?: string; w?: number; fill?: string }> = ({ d, p, c = P.ink, w = 6, fill }) => (
  <>
    <path d={d} pathLength={1} fill={p >= 1 && fill ? fill : "none"} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} />
    <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w * 0.45} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.5} transform="translate(2.5 -2)" />
  </>
);

/** El yazısı: soldan sağa yazılıyormuş gibi açılır */
const Hand: React.FC<{ p: number; x: number; y: number; size?: number; c?: string; rot?: number; children: React.ReactNode; hi?: number; weight?: number }> = ({ p, x, y, size = 90, c = P.ink, rot = -2, children, hi }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap" }}>
    {hi !== undefined && <div style={{ position: "absolute", left: -14, right: -14, top: "38%", height: "52%", background: P.hi, transformOrigin: "left", transform: `scaleX(${hi}) skewX(-8deg)`, borderRadius: 6 }} />}
    <div style={{ position: "relative", fontFamily: HAND, fontWeight: 700, fontSize: size, lineHeight: 1, color: c, clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)` }}>{children}</div>
  </div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);

// ── İstasyonlar (yerel koordinat 1080x960) ─────────────────────────
type St = React.FC<{ f: number }>;

const St0: St = ({ f }) => {
  const a = s(0) + 2, b = s(1), c = s(2);
  return (
    <>
      <Hand p={pr(f, a, 16)} x={90} y={70} size={96} c={P.black}>Kredi çekerken…</Hand>
      <Svg>
        <Ink d={`${rLine(150, 420, 330, 330, "r1")} ${rLine(330, 330, 510, 420, "r2")} ${rLine(150, 420, 510, 420, "r3")}`} p={pr(f, a + 4, 14)} />
        {[190, 260, 330, 400, 470].map((x, k) => <Ink key={k} d={rLine(x, 440, x, 640, "c" + k, 4)} p={pr(f, a + 10 + k * 2, 8)} />)}
        <Ink d={rLine(130, 660, 530, 660, "b0")} p={pr(f, a + 20, 8)} />
        <Ink d={rArrow(580, 500, 760, 500, "ar")} p={pr(f, b, 10)} c={P.red} />
        <Ink d={rRect(790, 420, 220, 150, "bill")} p={pr(f, b + 6, 12)} c={P.green} />
        <Ink d={rEllipse(900, 495, 44, 44, "bc")} p={pr(f, b + 14, 10)} c={P.green} w={5} />
      </Svg>
      <Hand p={pr(f, a + 18, 10)} x={240} y={690} size={70}>Banka</Hand>
      <Hand p={pr(f, b + 16, 8)} x={880} y={462} size={70} c={P.green} rot={0}>₺</Hand>
      <Hand p={pr(f, c, 10)} x={800} y={600} size={70} c={P.green}>kredi</Hand>
    </>
  );
};

const St1: St = ({ f }) => {
  const a = s(3), b = s(5);
  return (
    <>
      <Svg>
        <Ink d={rRect(100, 100, 600, 600, "rc")} p={pr(f, a - 6, 14)} />
        {[220, 320].map((y, k) => <Ink key={k} d={rLine(150, y, 650, y, "l" + k, 4)} p={pr(f, a + k * 3, 8)} w={4} />)}
        <Ink d={`M120 470 L680 470`} p={pr(f, a + 2, 14)} c={P.red} w={4} />
        <Ink d={rLine(150, 580, 520, 580, "l9", 4)} p={pr(f, a + 8, 8)} w={4} />
        <Ink d={zig(560, 830, 440, 26, 10)} p={pr(f, b + 10, 12)} c={P.red} w={6} />
      </Svg>
      <Hand p={pr(f, a - 4, 10)} x={150} y={160} size={56}>Kredi tutarı</Hand>
      <Hand p={pr(f, a + 4, 14)} x={150} y={385} size={60} c={P.red} hi={pr(f, a + 16, 8)}>Hayat sigortası primi</Hand>
      <Hand p={pr(f, a + 2, 8)} x={600} y={440} size={56} c={P.red} rot={0}>✂</Hand>
      <Hand p={pr(f, b - 2, 14)} x={560} y={690} size={150} c={P.red} rot={-6}>binlerce ₺!</Hand>
    </>
  );
};

const St2: St = ({ f }) => {
  const a = s(7);
  const shield = "M540 120 L760 200 Q770 480 540 640 Q310 480 320 200 Z";
  const heart = "M540 470 C430 390 450 300 540 340 C630 300 650 390 540 470 Z";
  return (
    <>
      <Svg>
        <Ink d={shield} p={pr(f, a - 6, 16)} w={7} />
        <Ink d={heart} p={pr(f, a + 6, 12)} c={P.red} w={6} />
      </Svg>
      <Hand p={pr(f, s(8) - 4, 14)} x={250} y={700} size={110} c={P.black} hi={pr(f, s(8) + 6, 10)}>hayat sigortası</Hand>
    </>
  );
};

const St3: St = ({ f }) => {
  const z = s(12), d = s(13);
  return (
    <>
      <Hand p={pr(f, s(9) - 2, 14)} x={110} y={80} size={84}>aslında yasal olarak…</Hand>
      <div style={{ position: "absolute", left: 100, top: 230, fontFamily: UI, fontWeight: 900, fontSize: 170, letterSpacing: -4, color: P.black, clipPath: `inset(-10% ${(1 - pr(f, z - 4, 12)) * 100}% -10% 0)` }}>ZORUNLU</div>
      <Svg>
        <Ink d={zig(90, 340, 880, 70, 9)} p={pr(f, d - 2, 10)} c={P.red} w={11} />
        <Ink d={rEllipse(560, 640, 330, 140, "dg")} p={pr(f, d + 6, 14)} c={P.red} w={8} />
      </Svg>
      <Hand p={pr(f, d, 10)} x={340} y={555} size={180} c={P.red} rot={-5}>DEĞİL!</Hand>
    </>
  );
};

const St4: St = ({ f }) => {
  const a = s(14), m = s(16), g = s(17);
  const bubble = "M150 140 Q140 100 190 100 L800 100 Q850 100 850 150 L850 380 Q850 430 800 430 L330 430 L230 540 L260 430 L190 430 Q140 430 150 380 Z";
  return (
    <>
      <Svg>
        <Ink d={bubble} p={pr(f, a, 16)} w={7} />
        <Ink d={rArrow(820, 700, 690, 480, "ga")} p={pr(f, g, 10)} c={P.red} />
      </Svg>
      <Hand p={pr(f, m - 2, 12)} x={230} y={180} size={160} c={P.black}>“Mecburi!”</Hand>
      <Hand p={pr(f, s(15) - 2, 6)} x={880} y={60} size={300} c={P.red} rot={8}>?</Hand>
      <Hand p={pr(f, g + 4, 12)} x={600} y={700} size={96} c={P.red}>…gibi gösterir</Hand>
      <Hand p={pr(f, a - 2, 10)} x={120} y={600} size={70}>banka:</Hand>
    </>
  );
};

const St5: St = ({ f }) => {
  const k = s(20), sb = s(23), g = s(25);
  return (
    <>
      <Svg>
        <Ink d={rRect(70, 330, 280, 170, "k1")} p={pr(f, k - 4, 12)} c={P.green} />
        <Ink d={rArrow(370, 415, 440, 415, "a1")} p={pr(f, sb - 6, 6)} />
        <Ink d={rRect(460, 330, 260, 170, "k2")} p={pr(f, sb - 2, 12)} />
        <Ink d={`${rLine(450, 300, 740, 530, "x1", 10)} ${rLine(740, 300, 450, 530, "x2", 10)}`} p={pr(f, sb + 8, 10)} c={P.red} w={10} />
        <Ink d={rArrow(740, 415, 810, 415, "a2")} p={pr(f, g - 6, 6)} />
        <Ink d={rEllipse(930, 415, 120, 110, "k3")} p={pr(f, g - 2, 12)} c={P.green} />
      </Svg>
      <Hand p={pr(f, k, 10)} x={95} y={370} size={76} c={P.green}>Kredi ✓</Hand>
      <Hand p={pr(f, sb, 10)} x={505} y={370} size={80}>Şube</Hand>
      <Hand p={pr(f, g, 10)} x={858} y={380} size={60} c={P.green}>gerek</Hand>
      <Hand p={pr(f, g + 6, 8)} x={880} y={430} size={60} c={P.green}>yok!</Hand>
      <Hand p={pr(f, s(21), 14)} x={100} y={620} size={82}>aldıktan sonra, şubeye bile gitmeden</Hand>
    </>
  );
};

const St6: St = ({ f }) => {
  const a = s(26), ip = s(27);
  const stamp = pr(f, ip, 4);
  return (
    <>
      <Svg>
        <Ink d={`M300 90 L680 90 L780 190 L780 760 L300 760 Z M680 90 L680 190 L780 190`} p={pr(f, a - 6, 14)} w={6} />
        {[260, 330, 400, 470, 540, 610].map((y, k) => <Ink key={k} d={rLine(350, y, 720 - (k % 3) * 60, y, "dl" + k, 3)} p={pr(f, a + k * 2, 6)} w={4} c="rgba(29,58,138,0.55)" />)}
      </Svg>
      <Hand p={pr(f, a - 2, 10)} x={330} y={110} size={70}>Poliçe</Hand>
      <div style={{ position: "absolute", left: 250, top: 330, transform: `rotate(-14deg) scale(${interpolate(stamp, [0, 1], [1.8, 1])})`, opacity: stamp, border: `10px solid ${P.red}`, borderRadius: 18, padding: "0 40px", fontFamily: UI, fontWeight: 900, fontSize: 170, color: P.red, letterSpacing: 6, mixBlendMode: "multiply" }}>İPTAL</div>
      <Hand p={pr(f, s(28), 8)} x={800} y={700} size={80} c={P.red}>edip…</Hand>
    </>
  );
};

const St7: St = ({ f }) => {
  const a = s(29), g = s(32);
  const p = interpolate(f, [a + 4, g + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const hatch = Array.from({ length: 22 }).map((_, k) => {
    const x = 300 + k * 22;
    return rLine(x, 220, x - 140, 640, "h" + k, 5);
  });
  const shown = Math.floor(p * hatch.length);
  return (
    <>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs><clipPath id="pie"><circle cx="400" cy="430" r="230" /></clipPath></defs>
        <g clipPath="url(#pie)">{hatch.slice(0, shown).map((d, k) => <path key={k} d={d} stroke={P.green} strokeWidth={8} strokeLinecap="round" fill="none" />)}</g>
        <Ink d={rEllipse(400, 430, 240, 240, "pie")} p={pr(f, a - 4, 14)} w={7} />
      </svg>
      <Hand p={pr(f, g - 2, 10)} x={680} y={300} size={170} c={P.green} rot={-4}>%{Math.round(p * 100)}</Hand>
      <Hand p={pr(f, g + 2, 10)} x={690} y={480} size={86} c={P.black}>geri!</Hand>
      <Hand p={pr(f, s(30) - 2, 14)} x={160} y={730} size={96} c={P.black} hi={pr(f, s(31) + 4, 10)}>kuruşu kuruşuna</Hand>
    </>
  );
};

const St8: St = ({ f }) => {
  const a = s(34), w = s(35), y = s(36);
  const drop = interpolate(f, [a - 8, a + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: "absolute", left: 200, top: 120, width: 680, height: 680, background: P.note, boxShadow: "0 30px 40px rgba(0,0,0,0.12), 0 4px 0 rgba(0,0,0,0.04)", transform: `rotate(${-4 + (1 - drop) * 20}deg) scale(${drop})`, opacity: drop > 0 ? 1 : 0 }}>
      <div style={{ position: "absolute", left: 240, top: -30, width: 200, height: 60, background: "rgba(255,255,255,0.65)", transform: "rotate(3deg)", boxShadow: "0 2px 4px rgba(0,0,0,0.08)" }} />
      <Hand p={pr(f, a, 12)} x={60} y={90} size={90}>Yorumlara yaz:</Hand>
      <Hand p={pr(f, w - 2, y - w + 2)} x={70} y={250} size={190} c={P.red} rot={-3}>SİGORTA</Hand>
      <svg width={680} height={680} style={{ position: "absolute", inset: 0 }}>
        <Ink d={zig(80, 500, 520, 18, 8)} p={pr(f, y, 10)} c={P.red} w={6} />
      </svg>
    </div>
  );
};

const St9: St = ({ f }) => {
  const rows = [
    { at: s(37), t: "kredi hayat sigortası" },
    { at: s(40), t: "parasını" },
    { at: s(41), t: "geri alma" },
  ];
  return (
    <>
      <Hand p={pr(f, s(37) - 6, 10)} x={120} y={60} size={120} c={P.black} hi={pr(f, s(37) + 4, 10)}>REHBER</Hand>
      <Svg>
        {rows.map((r, k) => (
          <React.Fragment key={k}>
            <Ink d={rRect(120, 260 + k * 190, 110, 110, "cb" + k)} p={pr(f, r.at - 4, 8)} />
            <Ink d={`M140 ${320 + k * 190} L175 ${355 + k * 190} L250 ${250 + k * 190}`} p={pr(f, r.at + 6, 6)} c={P.green} w={9} />
          </React.Fragment>
        ))}
      </Svg>
      {rows.map((r, k) => <Hand key={k} p={pr(f, r.at, 12)} x={280} y={270 + k * 190} size={84}>{r.t}</Hand>)}
    </>
  );
};

const STATIONS: St[] = [St0, St1, St2, St3, St4, St5, St6, St7, St8, St9];
const pos = (k: number) => {
  const row = Math.floor(k / 2);
  const col = row % 2 === 0 ? k % 2 : 1 - (k % 2);
  return { x: col * SW, y: row * SH };
};

// ── Kamera ─────────────────────────────────────────────────────────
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
  const dip = k === 10 ? 0 : Math.sin(t * Math.PI) * 0.16; // yolculukta hafif geri çekil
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

const cues: Cue[] = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => ({ at: beat(k).from - 8, name: "whoosh", vol: 0.35 })),
  { at: s(0) + 2, name: "scribble_long", vol: 0.8 },
  { at: s(1), name: "scribble", vol: 0.8 },
  { at: s(3) - 6, name: "scribble_long", vol: 0.7 },
  { at: s(5) - 2, name: "marker", vol: 0.9 },
  { at: s(7) - 6, name: "scribble_long", vol: 0.7 },
  { at: s(8) + 6, name: "marker", vol: 0.8 },
  { at: s(12) - 4, name: "marker", vol: 0.8 },
  { at: s(13) - 2, name: "scribble", vol: 1 },
  { at: s(13) + 6, name: "scribble", vol: 0.8 },
  { at: s(14), name: "scribble_long", vol: 0.7 },
  { at: s(16) - 2, name: "marker", vol: 0.8 },
  { at: s(17), name: "scribble", vol: 0.7 },
  { at: s(20) - 4, name: "scribble", vol: 0.7 },
  { at: s(23) - 2, name: "scribble", vol: 0.7 },
  { at: s(23) + 8, name: "scribble", vol: 1 },
  { at: s(25) - 2, name: "scribble", vol: 0.7 },
  { at: s(26) - 6, name: "scribble_long", vol: 0.6 },
  { at: s(27), name: "thud", vol: 0.9 },
  { at: s(29), name: "scribble_long", vol: 0.6 },
  { at: s(32) + 2, name: "chime", vol: 0.8 },
  { at: s(34) - 6, name: "slap", vol: 0.8 },
  { at: s(35) - 2, name: "marker", vol: 0.9 },
  { at: s(36), name: "scribble", vol: 0.8 },
  { at: s(37) - 6, name: "marker", vol: 0.7 },
  { at: s(37) + 2, name: "tick" }, { at: s(40) + 6, name: "tick" }, { at: s(41) + 6, name: "tick" },
  { at: beat(10).from - 8, name: "riser", vol: 0.5 },
  { at: beat(10).from + 20, name: "slap", vol: 0.8 },
  { at: beat(10).from + 28, name: "chime", vol: 0.6 },
];

export const VID_003_B: React.FC = () => {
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
          <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 70, lineHeight: 1 }}>yorumlara SİGORTA yaz ↓</div>
          <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 120, letterSpacing: -3, lineHeight: 1.05 }}>Hukuk Notu</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 56, color: P.ink, background: "rgba(253,253,248,0.9)", padding: "4px 26px", borderRadius: 14, border: `3px solid ${P.ink}`, transform: "rotate(-2deg)" }}>Hukuk Notu ✎</div>
      </div>
      <Caption />
      <Audio src={staticFile(AUDIO)} />
      <Sfx cues={cues} master={0.3} />
    </AbsoluteFill>
  );
};
