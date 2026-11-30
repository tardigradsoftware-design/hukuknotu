/**
 * Hukuk Notu maskotları — tamamen özgün vektör karakterler, animasyona hazır.
 * "Uç" (dolma kalem) ve "Not" (spiralli defter).
 * expr: normal | saskin | goz-kirp ; mouth: 0..1 (konuşma ağzı, ses senkronu için) ; blink: 0..1
 */
import React from "react";

export type Expr = "normal" | "saskin" | "goz-kirp";
type MP = { expr?: Expr; mouth?: number; blink?: number; size?: number; arm?: number };

const NAVY = "#1F3A8A", NAVY2 = "#152A66", GOLD = "#F2C14E", GOLD2 = "#C98E1C", CORAL = "#FF6B4A", CORAL2 = "#E2502F", INK = "#14182B", BLUSH = "rgba(255,120,120,0.45)";

/** Ortak yüz: göz, kaş, ağız */
const Face: React.FC<{ cx: number; cy: number; expr: Expr; mouth: number; blink: number; s?: number; dark?: boolean }> = ({ cx, cy, expr, mouth, blink, s = 1, dark }) => {
  const ex = 30 * s, er = expr === "saskin" ? 25 * s : 21 * s, ery = (expr === "saskin" ? 29 : 25) * s * (1 - blink * 0.92);
  const eye = (x: number, wink: boolean) =>
    wink ? (
      <path d={`M${x - er} ${cy + 2} Q${x} ${cy - 16 * s} ${x + er} ${cy + 2}`} stroke={INK} strokeWidth={6 * s} fill="none" strokeLinecap="round" />
    ) : (
      <g>
        <ellipse cx={x} cy={cy} rx={er} ry={Math.max(2, ery)} fill="#fff" stroke={INK} strokeWidth={4 * s} />
        {ery > 6 && <circle cx={x + 3 * s} cy={cy + 3 * s} r={(expr === "saskin" ? 9 : 11) * s} fill={INK} />}
        {ery > 6 && <circle cx={x + 7 * s} cy={cy - 3 * s} r={4 * s} fill="#fff" />}
      </g>
    );
  const browY = cy - (expr === "saskin" ? 48 : 38) * s;
  const my = cy + 50 * s;
  const open = Math.max(mouth, expr === "saskin" ? 0.7 : 0);
  return (
    <g>
      <path d={`M${cx - ex - 18 * s} ${browY + 4 * s} Q${cx - ex} ${browY - 8 * s} ${cx - ex + 18 * s} ${browY}`} stroke={dark ? "#fff" : INK} strokeWidth={6 * s} fill="none" strokeLinecap="round" />
      <path d={`M${cx + ex - 18 * s} ${browY} Q${cx + ex} ${browY - 8 * s} ${cx + ex + 18 * s} ${browY + 4 * s}`} stroke={dark ? "#fff" : INK} strokeWidth={6 * s} fill="none" strokeLinecap="round" />
      {eye(cx - ex, false)}
      {eye(cx + ex, expr === "goz-kirp")}
      <ellipse cx={cx - ex - 14 * s} cy={cy + 34 * s} rx={13 * s} ry={8 * s} fill={BLUSH} />
      <ellipse cx={cx + ex + 14 * s} cy={cy + 34 * s} rx={13 * s} ry={8 * s} fill={BLUSH} />
      {open > 0.05 ? (
        <g>
          <ellipse cx={cx} cy={my} rx={(expr === "saskin" ? 12 : 18) * s} ry={(6 + open * 14) * s} fill={INK} />
          <ellipse cx={cx} cy={my + (3 + open * 6) * s} rx={9 * s} ry={4 * s * open} fill={CORAL} />
        </g>
      ) : (
        <path d={`M${cx - 20 * s} ${my - 4 * s} Q${cx} ${my + (expr === "goz-kirp" ? 18 : 12) * s} ${cx + 20 * s} ${my - 4 * s}`} stroke={INK} strokeWidth={6 * s} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

/** UÇ — dolma kalem */
export const Uc: React.FC<MP> = ({ expr = "normal", mouth = 0, blink = 0, size = 400, arm = 0 }) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 400 600">
    <defs>
      <linearGradient id="ucBody" x1="0" x2="1"><stop offset="0" stopColor="#2E4FB0" /><stop offset="0.55" stopColor={NAVY} /><stop offset="1" stopColor={NAVY2} /></linearGradient>
      <linearGradient id="ucGold" x1="0" x2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset="1" stopColor={GOLD2} /></linearGradient>
    </defs>
    <ellipse cx={200} cy={585} rx={70} ry={10} fill="rgba(20,24,43,0.15)" />
    {/* kollar */}
    <path d={`M135 330 Q80 ${350 - arm * 90} 70 ${390 - arm * 150}`} stroke={NAVY2} strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={70} cy={390 - arm * 150} r={18} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M265 330 Q320 350 330 390" stroke={NAVY2} strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={330} cy={390} r={18} fill="#fff" stroke={INK} strokeWidth={4} />
    {/* uç */}
    <path d="M148 445 L252 445 L214 548 Q200 572 186 548 Z" fill="url(#ucGold)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <line x1={200} y1={490} x2={200} y2={556} stroke={INK} strokeWidth={4} />
    <circle cx={200} cy={488} r={8} fill={INK} />
    {/* gövde */}
    <rect x={128} y={70} width={144} height={385} rx={72} fill="url(#ucBody)" stroke={INK} strokeWidth={5} />
    <rect x={144} y={96} width={18} height={300} rx={9} fill="rgba(255,255,255,0.18)" />
    {/* kapak bandı + klips */}
    <rect x={128} y={178} width={144} height={26} fill="url(#ucGold)" stroke={INK} strokeWidth={4} />
    <rect x={262} y={84} width={22} height={170} rx={11} fill="url(#ucGold)" stroke={INK} strokeWidth={4} />
    <circle cx={200} cy={92} r={12} fill="url(#ucGold)" stroke={INK} strokeWidth={4} />
    {/* yüz alanı */}
    <rect x={138} y={220} width={124} height={190} rx={56} fill="#FFF7E6" stroke={INK} strokeWidth={4} />
    <Face cx={200} cy={290} expr={expr} mouth={mouth} blink={blink} s={0.95} />
  </svg>
);

/** NOT — spiralli defter */
export const Not: React.FC<MP> = ({ expr = "normal", mouth = 0, blink = 0, size = 400, arm = 0 }) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 400 600">
    <defs><linearGradient id="notBody" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#FF8A6B" /><stop offset="1" stopColor={CORAL2} /></linearGradient></defs>
    <ellipse cx={200} cy={585} rx={110} ry={12} fill="rgba(20,24,43,0.15)" />
    {/* bacaklar */}
    <path d="M160 470 L150 560" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d="M240 470 L250 560" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <ellipse cx={140} cy={565} rx={30} ry={14} fill={NAVY} stroke={INK} strokeWidth={4} />
    <ellipse cx={262} cy={565} rx={30} ry={14} fill={NAVY} stroke={INK} strokeWidth={4} />
    {/* kollar */}
    <path d={`M88 300 Q40 ${320 - arm * 90} 34 ${370 - arm * 160}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
    <circle cx={34} cy={370 - arm * 160} r={18} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M318 300 Q362 330 364 372" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
    <circle cx={364} cy={372} r={18} fill="#fff" stroke={INK} strokeWidth={4} />
    {/* sayfa kenarı */}
    <rect x={96} y={112} width={232} height={362} rx={24} fill="#fff" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((k) => <line key={k} x1={318 - k * 6} y1={130} x2={318 - k * 6} y2={458} stroke="#D9DEE8" strokeWidth={2} />)}
    {/* kapak */}
    <rect x={84} y={104} width={228} height={362} rx={24} fill="url(#notBody)" stroke={INK} strokeWidth={5} />
    <rect x={104} y={120} width={14} height={330} rx={7} fill="rgba(255,255,255,0.22)" />
    {/* etiket + yüz */}
    <rect x={106} y={160} width={184} height={226} rx={34} fill="#FFFDF7" stroke={INK} strokeWidth={4} />
    {[200, 230, 260, 290, 320, 350].map((y) => <line key={y} x1={118} y1={y} x2={278} y2={y} stroke="rgba(77,139,255,0.18)" strokeWidth={2} />)}
    <Face cx={198} cy={248} expr={expr} mouth={mouth} blink={blink} s={1.15} />
    {/* spiral */}
    {[110, 150, 190, 230, 270].map((x) => <path key={x} d={`M${x} 118 Q${x} 78 ${x + 16} 82 Q${x + 26} 86 ${x + 20} 118`} stroke="#9AA3B5" strokeWidth={7} fill="none" strokeLinecap="round" />)}
    {/* ayraç kurdelesi */}
    <path d="M250 466 L250 520 L262 508 L274 520 L274 466 Z" fill={NAVY} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {/* § rozeti */}
    <circle cx={198} cy={414} r={26} fill={GOLD} stroke={INK} strokeWidth={4} />
    <text x={198} y={426} textAnchor="middle" fontFamily="InterDisplay, Inter, sans-serif" fontWeight={900} fontSize={34} fill={INK}>§</text>
  </svg>
);

/** NOT & UÇ — defter, kalemi kulağının arkasında taşır */
export const Ikili: React.FC<MP> = (p) => (
  <div style={{ position: "relative", width: (p.size ?? 400), height: (p.size ?? 400) * 1.5 }}>
    <div style={{ position: "absolute", left: (p.size ?? 400) * 0.52, top: -(p.size ?? 400) * 0.06, transform: "rotate(28deg)", transformOrigin: "50% 80%" }}>
      <Uc size={(p.size ?? 400) * 0.42} expr={p.expr === "saskin" ? "saskin" : "goz-kirp"} />
    </div>
    <div style={{ position: "absolute", left: 0, top: 0 }}><Not {...p} /></div>
  </div>
);
