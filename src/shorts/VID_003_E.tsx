/**
 * VID_003 · STİL E — "Sonsuz Zoom" (tek plan, kesme yok)
 * Her sahnenin merkezindeki halka bir sonraki sahnenin kapısıdır: kamera her vuruşta halkadan içeri dalar
 * (×7 ölçek), iç sahne açılır. Beyaz zemin, ince çizgi illüstrasyon, tek mavi vurgu; tünel halkaları.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { AUDIO, beat, DURATION, s, T } from "./beats_003";

const P = { ink: "#111827", mute: "#9CA3AF", blue: "#2F6BFF", coral: "#FF5A47", mint: "#10B981", faint: "#E5E7EB" };
const UI = "InterDisplay, Inter, sans-serif";
const R = 7; // her katman bir öncekinin 1/7'si
const CX = 540, CY = 900;
const PR = 76; // kapı yarıçapı (katman ölçeğinde)
const N = 11;
const io = Easing.bezier(0.7, 0, 0.2, 1);

/** Kamera derinliği: vuruş başlarında bir sonraki katmana dalış */
const depthAt = (f: number) => {
  let d = 0;
  for (let k = 1; k < N; k++) {
    const st = beat(k).from - 10;
    d += interpolate(f, [st, st + 16], [0, 1], { ...clamp, easing: io });
  }
  return d + interpolate(f, [0, DURATION], [0, 0.18]) * 0; // dalışlar arası sabit
};

const pr = (f: number, a: number, d = 12) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

type LayerFC = React.FC<{ f: number }>;
const S = 1080; // katman karo boyutu, merkez (540,540)
const c = 540;
const Ring: React.FC<{ r?: number; color?: string; w?: number; p?: number }> = ({ r = PR + 8, color = P.ink, w = 6, p = 1 }) => (
  <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={w} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} transform={`rotate(-90 ${c} ${c})`} />
);
const Line: React.FC<{ d: string; p: number; color?: string; w?: number }> = ({ d, p, color = P.ink, w = 6 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
);
const Txt: React.FC<{ x: number; y: number; size: number; color?: string; children: React.ReactNode; o?: number; weight?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, size, color = P.ink, children, o = 1, weight = 900, anchor = "middle" }) => (
  <text x={x} y={y} fontFamily={UI} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor} opacity={o} letterSpacing={-size * 0.02}>{children}</text>
);

const L0: LayerFC = ({ f }) => (
  <>
    <Line d="M140 330 L540 120 L940 330 Z" p={pr(f, 0, 16)} />
    {[180, 290, 790, 900].map((x, k) => <Line key={k} d={`M${x} 400 L${x} 800`} p={pr(f, 4 + k * 2, 12)} />)}
    <Line d="M120 840 L960 840 M90 900 L990 900" p={pr(f, 10, 14)} />
    <Ring p={pr(f, s(1) - 4, 12)} color={P.blue} w={8} />
    <Txt x={540} y={300} size={70} o={pr(f, 6, 10)}>BANKA</Txt>
  </>
);
const L1: LayerFC = ({ f }) => {
  const cut = pr(f, s(3), 12);
  const a0 = -20, a1 = a0 + 70 * cut;
  const P2 = (a: number, r: number) => `${c + Math.cos((a * Math.PI) / 180) * r} ${c + Math.sin((a * Math.PI) / 180) * r}`;
  return (
    <>
      <circle cx={c} cy={c} r={470} fill="#FFF7E0" stroke={P.ink} strokeWidth={6} />
      <circle cx={c} cy={c} r={400} fill="none" stroke={P.ink} strokeWidth={3} strokeDasharray="6 16" />
      {cut > 0 && <path d={`M${P2(a0, 120)} L${P2(a0, 470)} A470 470 0 0 1 ${P2(a1, 470)} L${P2(a1, 120)} Z`} fill={P.coral} />}
      <defs><path id="rim" d={`M${c - 320} ${c} A320 320 0 1 1 ${c + 320} ${c} A320 320 0 1 1 ${c - 320} ${c}`} /></defs>
      <text fontFamily={UI} fontWeight={900} fontSize={54} fill={P.ink} letterSpacing={6} opacity={pr(f, s(5) - 4, 10)}>
        <textPath href="#rim">BİNLERCE LİRA • HAYAT SİGORTASI PRİMİ • BİNLERCE LİRA •</textPath>
      </text>
      <circle cx={c} cy={c} r={PR + 8} fill="#fff" />
      <Ring w={8} color={P.blue} />
    </>
  );
};
const L2: LayerFC = ({ f }) => (
  <>
    <Line d="M540 70 L900 190 Q920 640 540 1000 Q160 640 180 190 Z" p={pr(f, s(7) - 6, 16)} w={8} />
    <Line d="M540 760 C300 600 330 370 540 440 C750 370 780 600 540 760 Z" p={pr(f, s(7), 14)} color={P.coral} w={8} />
    <Ring color={P.blue} w={8} />
  </>
);
const L3: LayerFC = ({ f }) => {
  const z = s(12), d = s(13);
  return (
    <>
      <Txt x={540} y={210} size={56} weight={700} color={P.mute} o={pr(f, s(9), 10)}>aslında yasal olarak</Txt>
      <Txt x={540} y={390} size={150} o={pr(f, z - 4, 8)}>ZORUNLU</Txt>
      <Line d="M230 345 L850 330" p={pr(f, d - 2, 8)} color={P.coral} w={18} />
      <Txt x={540} y={830} size={190} color={P.coral} o={pr(f, d, 6)}>DEĞİL</Txt>
      <circle cx={c} cy={c} r={PR + 8} fill="none" stroke={P.ink} strokeWidth={30} />
      <Ring color={P.blue} w={8} r={PR + 26} />
    </>
  );
};
const L4: LayerFC = ({ f }) => (
  <>
    <Line d="M200 160 Q200 100 260 100 L820 100 Q880 100 880 160 L880 760 Q880 820 820 820 L460 820 L330 960 L360 820 L260 820 Q200 820 200 760 Z" p={pr(f, s(14) - 4, 16)} w={7} />
    <Txt x={540} y={260} size={110} o={pr(f, s(16) - 2, 8)}>“Mecburi”</Txt>
    <Line d="M430 380 Q430 300 540 300 Q650 300 650 380 Q650 430 590 450 Q540 465 540 420" p={pr(f, s(17), 12)} color={P.coral} w={22} />
    <Ring color={P.coral} w={10} p={pr(f, s(18), 8)} />
    <Txt x={540} y={760} size={64} weight={700} color={P.mute} o={pr(f, s(18), 10)}>gibi gösterse de</Txt>
  </>
);
const L5: LayerFC = ({ f }) => (
  <>
    <Line d="M540 150 L540 440 M540 640 L540 930" p={pr(f, s(20) - 4, 20)} color={P.faint} w={8} />
    <circle cx={540} cy={150} r={70} fill={P.mint} opacity={pr(f, s(20), 6)} />
    <Txt x={540} y={175} size={70} color="#fff" o={pr(f, s(20), 6)}>✓</Txt>
    <Txt x={640} y={175} size={70} anchor="start" o={pr(f, s(20), 8)}>Kredi</Txt>
    <Ring color={P.ink} w={8} p={pr(f, s(23) - 2, 8)} />
    <Txt x={650} y={565} size={80} anchor="start" color={P.mute} o={pr(f, s(23), 8)}>Şube</Txt>
    <Line d="M660 540 L880 560" p={pr(f, s(23) + 8, 6)} color={P.coral} w={12} />
    <Txt x={430} y={570} size={90} anchor="end" color={P.coral} o={pr(f, s(23) + 6, 6)}>✕</Txt>
    <Txt x={540} y={1000} size={70} color={P.blue} o={pr(f, s(25), 8)}>gitmeden ↓</Txt>
  </>
);
const L6: LayerFC = ({ f }) => {
  const st = pr(f, s(27), 5);
  return (
    <>
      <Line d="M270 90 L700 90 L810 200 L810 990 L270 990 Z" p={pr(f, s(26) - 6, 14)} w={6} />
      {[200, 260, 320, 760, 820, 880].map((y, k) => <Line key={k} d={`M330 ${y} L${740 - (k % 3) * 80} ${y}`} p={pr(f, s(26) + k, 8)} color={P.faint} w={14} />)}
      <Txt x={330} y={160} size={46} anchor="start" o={pr(f, s(26), 8)}>POLİÇE</Txt>
      <g opacity={st} transform={`rotate(-12 ${c} ${c}) translate(${c} ${c}) scale(${2.2 - st * 1.2}) translate(${-c} ${-c})`}>
        <circle cx={c} cy={c} r={230} fill="none" stroke={P.coral} strokeWidth={14} />
        <defs><path id="stamp" d={`M${c - 170} ${c} A170 170 0 1 1 ${c + 170} ${c} A170 170 0 1 1 ${c - 170} ${c}`} /></defs>
        <text fontFamily={UI} fontWeight={900} fontSize={60} fill={P.coral} letterSpacing={10}><textPath href="#stamp">İPTAL • İPTAL • İPTAL •</textPath></text>
      </g>
      <Ring color={P.coral} w={10} />
    </>
  );
};
const L7: LayerFC = ({ f }) => {
  const p = interpolate(f, [beat(7).from + 4, s(32) + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <circle cx={c} cy={c} r={420} fill="none" stroke={P.faint} strokeWidth={40} />
      <circle cx={c} cy={c} r={420} fill="none" stroke={P.mint} strokeWidth={40} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} transform={`rotate(-90 ${c} ${c})`} />
      <Txt x={540} y={330} size={150} color={P.ink}>%{Math.round(p * 100)}</Txt>
      <Txt x={540} y={800} size={62} weight={700} color={P.mint} o={pr(f, s(32), 8)}>geri alabilirsin</Txt>
      <Ring color={P.mint} w={10} />
    </>
  );
};
const L8: LayerFC = ({ f }) => {
  const w = "SİGORTA";
  const n = Math.round(interpolate(f, [s(35) - 2, s(36) - 2], [0, w.length], clamp));
  return (
    <>
      <Txt x={540} y={330} size={64} weight={700} color={P.mute} o={pr(f, s(34) - 4, 8)}>Yorumlara yaz</Txt>
      <rect x={60} y={c - 80} width={420} height={160} rx={80} fill="#fff" stroke={P.ink} strokeWidth={6} opacity={pr(f, s(34) - 6, 8)} />
      <Txt x={110} y={c + 30} size={84} anchor="start">{w.slice(0, n)}</Txt>
      <circle cx={c} cy={c} r={PR + 8} fill={n >= w.length ? P.blue : "none"} opacity={0.15} />
      <Ring color={P.blue} w={10} />
      <Txt x={540} y={760} size={90} color={P.blue} o={pr(f, s(36), 6)}>↑ gönder</Txt>
    </>
  );
};
const L9: LayerFC = ({ f }) => (
  <>
    <Txt x={540} y={250} size={110} o={pr(f, s(37) - 6, 8)}>REHBER</Txt>
    {[{ y: 330, at: s(39), t: "kredi hayat sigortası" }, { y: 760, at: s(41), t: "parasını" }, { y: 880, at: s(42), t: "geri alma" }].map((r, k) => (
      <g key={k} opacity={pr(f, r.at - 4, 8)}>
        <rect x={200} y={r.y} width={64} height={64} rx={14} fill={P.mint} />
        <Txt x={232} y={r.y + 50} size={50} color="#fff">✓</Txt>
        <Txt x={290} y={r.y + 50} size={54} anchor="start" weight={700}>{r.t}</Txt>
      </g>
    ))}
    <Ring color={P.blue} w={10} />
  </>
);
const L10: LayerFC = ({ f }) => (
  <>
    <circle cx={c} cy={c} r={520} fill={P.blue} />
    <Txt x={540} y={500} size={150} color="#fff">Hukuk</Txt>
    <Txt x={540} y={660} size={150} color="#fff">Notu</Txt>
    <Txt x={540} y={800} size={50} weight={700} color="rgba(255,255,255,0.75)" o={pr(f, s(44), 10)}>yorumlara SİGORTA yaz</Txt>
  </>
);
const LAYERS: LayerFC[] = [L0, L1, L2, L3, L4, L5, L6, L7, L8, L9, L10];

const HEAD = ["Kredi çekerken", "binlerce lira", "hayat sigortası", "zorunlu değil", "mecburi gibi", "şubeye gitmeden", "iptal edip", "kuruşu kuruşuna", "SİGORTA yaz", "geri alma rehberi", "hemen göndereyim"];

export const VID_003_E: React.FC = () => {
  const f = useCurrentFrame();
  const D = depthAt(f);
  const k = [...Array(N).keys()].reverse().find((i) => f >= beat(i).from) ?? 0;
  const frac = D - Math.floor(D);
  const page = paginate(T.words, 5, 30).find((p) => f >= p.from && f < p.to);
  const hp = interpolate(f, [beat(k).from - 2, beat(k).from + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "#FFFFFF", overflow: "hidden" }}>
      {/* tünel halkaları (sonsuz dalış hissi) */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 6 }).map((_, i) => {
          const r = 90 * Math.pow(R, (i + frac) / 2);
          return <circle key={i} cx={CX} cy={CY} r={r} fill="none" stroke="rgba(17,24,39,0.06)" strokeWidth={2 + i} />;
        })}
      </svg>
      {LAYERS.map((Layer, i) => {
        const sc = Math.pow(R, D - i);
        if (sc < 1 / (R * 1.05) || sc > R * 1.6) return null;
        const o = interpolate(sc, [2.2, 5], [1, 0], clamp);
        return (
          <svg key={i} width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ position: "absolute", left: CX - S / 2, top: CY - S / 2, overflow: "visible", transformOrigin: "50% 50%", transform: `scale(${sc})`, opacity: o }}>
            <defs><clipPath id={`cl${i}`}><circle cx={c} cy={c} r={540} /></clipPath></defs>
            <g clipPath={`url(#cl${i})`}><Layer f={f} /></g>
          </svg>
        );
      })}
      {/* başlık */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: UI, fontWeight: 900, fontSize: 104, letterSpacing: -3.5, color: P.ink, opacity: hp, textShadow: "0 0 18px #fff, 0 0 18px #fff, 0 0 8px #fff", transform: `scale(${0.9 + hp * 0.1})`, filter: `blur(${(1 - hp) * 12}px)` }}>
        {HEAD[k]}
        <div style={{ margin: "18px auto 0", height: 8, width: 140 * hp, background: P.blue, borderRadius: 4 }} />
      </div>
      <div style={{ position: "absolute", top: 100, left: 0, right: 0, textAlign: "center", fontFamily: UI, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: P.mute }}>HUKUK NOTU · {String(k + 1).padStart(2, "0")}</div>
      {page && f < beat(10).from + 20 && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1560, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 54, lineHeight: 1.3 }}>
          {page.words.map((w) => {
            const on = f >= sec(w.start) && f < sec(w.end) + 2;
            return <span key={w.i} style={{ color: f >= sec(w.start) ? P.ink : "#D1D5DB", borderBottom: on ? `6px solid ${P.blue}` : "6px solid transparent", marginRight: 16 }}>{w.w}</span>;
          })}
        </div>
      )}
      <Audio src={staticFile(AUDIO)} />
      <Sfx cues={cues} master={0.3} />
    </AbsoluteFill>
  );
};

const cues: Cue[] = [
  { at: 0, name: "riser", vol: 0.3 },
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ at: beat(k).from - 12, name: "riser", vol: 0.35 })),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ at: beat(k).from + 4, name: "whoosh_down", vol: 0.45 })),
  { at: s(1) - 4, name: "pop", vol: 0.5 }, { at: s(3), name: "cut", vol: 0.8 }, { at: s(5) - 4, name: "tick", vol: 0.6 },
  { at: s(7), name: "pop", vol: 0.5 }, { at: s(13) - 2, name: "cut", vol: 1 }, { at: s(13), name: "thud", vol: 0.8 },
  { at: s(17), name: "pop", vol: 0.5 }, { at: s(18), name: "alert", vol: 0.4 },
  { at: s(20), name: "pop", vol: 0.5 }, { at: s(23) + 6, name: "cut", vol: 0.7 }, { at: s(27), name: "thud", vol: 1 },
  { at: s(32) + 4, name: "chime", vol: 0.8 },
  ...Array.from({ length: 7 }).map((_, i) => ({ at: s(35) - 2 + Math.round(((s(36) - s(35)) / 7) * i), name: "key", vol: 0.7 })), { at: s(36), name: "click" },
  { at: s(39), name: "tick" }, { at: s(41), name: "tick" }, { at: s(42), name: "tick" }, { at: s(44), name: "chime", vol: 0.6 },
];
