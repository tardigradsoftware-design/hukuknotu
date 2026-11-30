/**
 * "Kalem" — Hukuk Notu maskotu (özgün vektör). Siyah lake dolma kalem, altın bantlar, papyon, beyaz eldiven.
 * Props: expr (normal|saskin|goz-kirp|ciddi|mutlu), mouth 0..1 (konuşma, ses senkronu), blink 0..1, wave 0..1 (el sallama), tilt (derece)
 */
import React from "react";

export type KExpr = "normal" | "saskin" | "goz-kirp" | "ciddi" | "mutlu";
export type Outfit = "yok" | "papyon" | "cuppe" | "kep";
type P = { outfit?: Outfit; expr?: KExpr; mouth?: number; blink?: number; wave?: number; tilt?: number; size?: number; outline?: boolean; bust?: boolean };

const OUT = "#0A0A0C";

const Glove: React.FC<{ x: number; y: number; r?: number; open?: boolean }> = ({ x, y, r = 0, open = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-24} y={22} width={48} height={20} rx={9} fill="#ECEDEF" stroke={OUT} strokeWidth={5} />
    {open ? (
      <>
        <ellipse cx={-26} cy={4} rx={12} ry={18} fill="#fff" stroke={OUT} strokeWidth={5} transform="rotate(-30 -26 4)" />
        <rect x={-24} y={-34} width={48} height={64} rx={24} fill="#fff" stroke={OUT} strokeWidth={5} />
      </>
    ) : (
      <circle cx={0} cy={2} r={28} fill="#fff" stroke={OUT} strokeWidth={5} />
    )}
  </g>
);

export const Kalem: React.FC<P> = ({ outfit = "yok", expr = "normal", mouth = 0, blink = 0, wave = 0, tilt = 8, size = 400, outline = false, bust = false }) => {
  const cx = 200, ey = 148;
  const er = expr === "saskin" ? 30 : 27, ery = (expr === "saskin" ? 34 : 31) * (1 - blink * 0.93);
  const open = Math.max(mouth, expr === "saskin" ? 0.55 : expr === "mutlu" ? 0.45 : 0);
  const browL = expr === "ciddi" ? "M146 104 Q166 96 188 112" : expr === "saskin" ? "M144 90 Q164 76 186 88" : "M146 102 Q166 90 186 100";
  const browR = expr === "ciddi" ? "M212 112 Q234 96 254 104" : expr === "saskin" ? "M214 88 Q236 76 256 90" : "M214 100 Q234 90 254 102";
  const eye = (x: number, wink: boolean) =>
    wink ? <path d={`M${x - 24} ${ey + 4} Q${x} ${ey - 18} ${x + 24} ${ey + 4}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" /> : (
      <g>
        <ellipse cx={x} cy={ey} rx={er} ry={Math.max(3, ery)} fill="#fff" stroke={OUT} strokeWidth={5} />
        {ery > 8 && <><circle cx={x + 3} cy={ey + 4} r={expr === "saskin" ? 11 : 15} fill={OUT} /><circle cx={x + 9} cy={ey - 2} r={5.5} fill="#fff" /></>}
      </g>
    );
  const armY = 300;
  const hx = 84 - wave * 20, hy = 410 - wave * 230;
  return (
    <svg width={size} height={bust ? size * 1.03 : size * 1.6} viewBox={bust ? "56 -28 288 296" : "-20 -10 440 660"} style={{ overflow: bust ? "hidden" : "visible" }}>
      <defs>
        <linearGradient id="kBlack" x1="0" x2="1"><stop offset="0" stopColor="#3B3D44" /><stop offset="0.22" stopColor="#1A1B20" /><stop offset="0.7" stopColor="#0E0F12" /><stop offset="1" stopColor="#2A2C33" /></linearGradient>
        <linearGradient id="kGold" x1="0" x2="1"><stop offset="0" stopColor="#B07A1E" /><stop offset="0.35" stopColor="#FFE08A" /><stop offset="0.6" stopColor="#E3A93A" /><stop offset="1" stopColor="#9C6614" /></linearGradient>
        <linearGradient id="kSilver" x1="0" x2="1"><stop offset="0" stopColor="#8E949D" /><stop offset="0.4" stopColor="#F5F6F8" /><stop offset="1" stopColor="#7D838C" /></linearGradient>
        <linearGradient id="kRobe" x1="0" x2="1"><stop offset="0" stopColor="#3A3D4A" /><stop offset="0.5" stopColor="#1E2029" /><stop offset="1" stopColor="#2E3140" /></linearGradient>
        <radialGradient id="kFace" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#4A4C55" /><stop offset="1" stopColor="#1A1B20" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx={200} cy={642} rx={90} ry={12} fill="rgba(10,10,12,0.16)" />
      <g transform={`rotate(${tilt} 200 330)`} style={{ filter: outline ? "drop-shadow(0 0 0 #fff)" : undefined }}>
        {/* sol kol (sallayan) */}
        <path d={`M150 ${armY} Q${110 - wave * 20} ${armY + 10 - wave * 60} ${hx + 8} ${hy + 24}`} stroke={OUT} strokeWidth={16} fill="none" strokeLinecap="round" />
        {/* sağ kol (belde) */}
        <path d={`M250 ${armY + 20} Q300 ${armY + 40} 286 ${armY + 92}`} stroke={OUT} strokeWidth={16} fill="none" strokeLinecap="round" />
        {/* uç */}
        <path d="M160 520 Q158 572 200 634 Q242 572 240 520 Z" fill="url(#kSilver)" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        <path d="M178 526 Q178 566 200 600 Q222 566 222 526 Z" fill="url(#kGold)" opacity={0.95} />
        <line x1={200} y1={562} x2={200} y2={630} stroke={OUT} strokeWidth={4} />
        <circle cx={200} cy={560} r={7} fill={OUT} />
        {/* tutma bölümü */}
        <path d="M150 482 L250 482 L242 526 L158 526 Z" fill="url(#kBlack)" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        {/* gövde */}
        <rect x={142} y={250} width={116} height={240} rx={34} fill="url(#kBlack)" stroke={OUT} strokeWidth={5} />
        <rect x={136} y={470} width={128} height={20} rx={6} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />
        {/* kapak */}
        <rect x={130} y={36} width={140} height={232} rx={62} fill="url(#kBlack)" stroke={OUT} strokeWidth={5} />
        <rect x={150} y={58} width={16} height={180} rx={8} fill="rgba(255,255,255,0.16)" />
        <rect x={146} y={24} width={108} height={30} rx={14} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />
        <rect x={126} y={246} width={148} height={26} rx={7} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />
        {/* kep (avukat / mezuniyet şapkası) */}
        {outfit === "kep" && (
          <g transform="rotate(-6 200 40)">
            <path d="M138 44 Q200 62 262 44 L262 86 Q200 104 138 86 Z" fill="#16171C" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            <path d="M200 -22 L330 30 L200 82 L70 30 Z" fill="#1E2027" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            <path d="M200 -22 L330 30 L200 40 L70 30 Z" fill="rgba(255,255,255,0.07)" />
            <path d="M200 30 Q270 36 318 34 L322 112" stroke="url(#kGold)" strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M312 108 L332 108 L338 150 Q322 160 306 150 Z" fill="url(#kGold)" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            {[312, 318, 324, 330].map((x) => <line key={x} x1={x} y1={128} x2={x + 1} y2={152} stroke="#9C6614" strokeWidth={2} />)}
            <circle cx={200} cy={30} r={10} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />
          </g>
        )}
        {/* yüz */}
        <ellipse cx={cx} cy={160} rx={78} ry={82} fill="url(#kFace)" />
        <path d={browL} stroke="#E9EBEF" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={browR} stroke="#E9EBEF" strokeWidth={10} fill="none" strokeLinecap="round" />
        {eye(cx - 34, false)}
        {eye(cx + 34, expr === "goz-kirp")}
        {open > 0.05 ? (
          <g>
            <path d={`M${cx - 34} 192 Q${cx} ${200 + 18 + open * 34} ${cx + 34} 192 Q${cx} ${197 + open * 4} ${cx - 34} 192 Z`} fill="#7A1E24" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M${cx - 24} 194 Q${cx} ${199 + open * 3} ${cx + 24} 194`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
            <ellipse cx={cx + 2} cy={206 + open * 18} rx={15} ry={5 + open * 6} fill="#F0606E" />
          </g>
        ) : (
          <path d={expr === "ciddi" ? `M${cx - 22} 204 L${cx + 22} 201` : `M${cx - 30} 192 Q${cx} 222 ${cx + 30} 192`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
        )}
        {/* papyon */}
        {outfit === "papyon" && <g transform="translate(200 232)">
          <path d="M-8 0 L-46 -20 Q-54 0 -46 20 Z" fill="#17181C" stroke="#9CA0AA" strokeWidth={4} strokeLinejoin="round" />
          <path d="M8 0 L46 -20 Q54 0 46 20 Z" fill="#17181C" stroke="#9CA0AA" strokeWidth={4} strokeLinejoin="round" />
          <rect x={-10} y={-10} width={20} height={20} rx={6} fill="#26282E" stroke="#9CA0AA" strokeWidth={4} />
          <circle cx={-28} cy={-4} r={2.5} fill="#8A8E98" /><circle cx={30} cy={3} r={2.5} fill="#8A8E98" />
        </g>}
        {/* cüppe */}
        {outfit === "cuppe" && (
          <g>
            <path d={`M150 ${armY} Q${110 - wave * 20} ${armY + 10 - wave * 60} ${hx + 8} ${hy + 24}`} stroke={OUT} strokeWidth={46} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.72 1" />
            <path d={`M150 ${armY} Q${110 - wave * 20} ${armY + 10 - wave * 60} ${hx + 8} ${hy + 24}`} stroke="url(#kRobe)" strokeWidth={38} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.72 1" />
            <path d={`M250 ${armY + 20} Q300 ${armY + 40} 286 ${armY + 92}`} stroke={OUT} strokeWidth={46} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.7 1" />
            <path d={`M250 ${armY + 20} Q300 ${armY + 40} 286 ${armY + 92}`} stroke="url(#kRobe)" strokeWidth={38} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.7 1" />
            <path d="M134 262 L266 262 L300 478 Q200 500 100 478 Z" fill="url(#kRobe)" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            {[150, 175, 225, 250].map((x, i) => <path key={i} d={`M${x} 290 Q${x + (i < 2 ? -8 : 8)} 400 ${x + (i < 2 ? -20 : 20)} 480`} stroke="rgba(255,255,255,0.07)" strokeWidth={4} fill="none" />)}
            <path d="M178 264 L170 488 L192 490 L196 266 Z" fill="#7A1E2E" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            <path d="M222 264 L230 488 L208 490 L204 266 Z" fill="#7A1E2E" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            <path d="M172 262 L200 300 L228 262 Z" fill="#F4F1EA" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
          </g>
        )}
        {/* eldivenler */}
        <Glove x={hx} y={hy} r={-18 + wave * 8} open />
        <Glove x={290} y={armY + 100} r={10} open={false} />
      </g>
    </svg>
  );
};
