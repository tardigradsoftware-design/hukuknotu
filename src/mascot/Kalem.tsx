/**
 * "Kalem" — Hukuk Notu maskotu (özgün vektör, rig'li).
 * Kollar omuzdan ele bezier; eller serbest konum/açı/şekil (acik|yumruk|basparmak|isaret).
 * Yüz: ifade, bakış yönü, kaş kaldırma, göz kırpma, ağız (ses senkronu). Gövde: eğim, esneme (squash).
 */
import React from "react";

export type KExpr = "normal" | "saskin" | "goz-kirp" | "ciddi" | "mutlu" | "suphe" | "uzgun";
export type Outfit = "yok" | "papyon" | "kep";
export type HandShape = "acik" | "yumruk" | "basparmak" | "isaret";
export type Hand = { x: number; y: number; r?: number; s?: HandShape };
export type KProps = {
  outfit?: Outfit; expr?: KExpr; mouth?: number; blink?: number; tilt?: number; size?: number; bust?: boolean;
  wave?: number; L?: Hand; R?: Hand; look?: { x: number; y: number }; brow?: number; squash?: number;
};

const OUT = "#0A0A0C";
const SH_L = { x: 152, y: 300 }, SH_R = { x: 248, y: 312 };

/** Eldiven: yumuşak hatlı karikatür eldiveni (parmak çizgisiz) */
const Glove: React.FC<Hand & { flip?: boolean }> = ({ x, y, r = 0, s = "acik", flip }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -1 : 1} 1)`}>
    {/* cuff */}
    <rect x={-20} y={22} width={40} height={18} rx={9} fill="#DDDFE6" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
    {s === "acik" && (
      <>
        {/* palm */}
        <rect x={-20} y={-10} width={40} height={36} rx={14} fill="#fff" stroke={OUT} strokeWidth={5} />
        {/* 3 finger bubbles */}
        <ellipse cx={-12} cy={-20} rx={9} ry={13} fill="#fff" stroke={OUT} strokeWidth={5} />
        <ellipse cx={0} cy={-25} rx={9} ry={13} fill="#fff" stroke={OUT} strokeWidth={5} />
        <ellipse cx={12} cy={-20} rx={9} ry={13} fill="#fff" stroke={OUT} strokeWidth={5} />
        {/* thumb bubble */}
        <ellipse cx={-27} cy={2} rx={8} ry={13} fill="#fff" stroke={OUT} strokeWidth={5} transform="rotate(-28 -27 2)" />
      </>
    )}
    {s === "yumruk" && (
      <>
        <rect x={-20} y={-14} width={40} height={38} rx={14} fill="#fff" stroke={OUT} strokeWidth={5} />
        <path d="M-16 -2 Q0 4 16 -2" stroke="#C8CBD3" strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={-27} cy={4} rx={7} ry={11} fill="#fff" stroke={OUT} strokeWidth={5} transform="rotate(-20 -27 4)" />
      </>
    )}
    {s === "basparmak" && (
      <>
        <rect x={-20} y={0} width={40} height={26} rx={14} fill="#fff" stroke={OUT} strokeWidth={5} />
        {/* thumb up */}
        <ellipse cx={-14} cy={-18} rx={9} ry={16} fill="#fff" stroke={OUT} strokeWidth={5} transform="rotate(12 -14 -18)" />
        <path d="M-16 6 Q0 12 16 6" stroke="#C8CBD3" strokeWidth={4} fill="none" strokeLinecap="round" />
      </>
    )}
    {s === "isaret" && (
      <>
        <rect x={-20} y={0} width={40} height={26} rx={14} fill="#fff" stroke={OUT} strokeWidth={5} />
        {/* index finger up */}
        <ellipse cx={6} cy={-22} rx={9} ry={16} fill="#fff" stroke={OUT} strokeWidth={5} />
        <path d="M-16 6 Q0 12 16 6" stroke="#C8CBD3" strokeWidth={4} fill="none" strokeLinecap="round" />
      </>
    )}
  </g>
);

const arm = (sh: { x: number; y: number }, h: Hand, side: -1 | 1) => {
  const mx = (sh.x + h.x) / 2 + side * 34, my = (sh.y + h.y) / 2 + 26;
  return `M${sh.x} ${sh.y} Q${mx} ${my} ${h.x} ${h.y + 22}`;
};

export const Kalem: React.FC<KProps> = ({ outfit = "yok", expr = "normal", mouth = 0, blink = 0, tilt = 8, size = 400, bust = false, wave = 0, L, R, look = { x: 0, y: 0 }, brow = 0, squash = 0 }) => {
  const cx = 200, ey = 148;
  const lh: Hand = L ?? { x: 84 - wave * 20, y: 420 - wave * 240, r: -14 + wave * 6, s: wave > 0.5 ? "acik" : "yumruk" };
  const rh: Hand = R ?? { x: 300, y: 412, r: 10, s: "yumruk" };
  const er = expr === "saskin" ? 30 : 27, ery = (expr === "saskin" ? 34 : expr === "suphe" ? 22 : 31) * (1 - blink * 0.93);
  const open = Math.max(mouth, expr === "saskin" ? 0.5 : 0);
  const by = -brow * 10;
  const browPaths: Record<string, [string, string]> = {
    ciddi: ["M146 104 Q166 96 188 112", "M212 112 Q234 96 254 104"],
    saskin: ["M144 90 Q164 76 186 88", "M214 88 Q236 76 256 90"],
    suphe: ["M146 106 Q166 102 186 106", "M214 92 Q234 80 254 94"],
    uzgun: ["M148 98 Q168 100 186 112", "M214 112 Q232 100 252 98"],
  };
  const [bl, br] = browPaths[expr] ?? ["M146 102 Q166 90 186 100", "M214 100 Q234 90 254 102"];
  const px = look.x * 9, py = look.y * 9;
  const eye = (x: number, wink: boolean) =>
    wink ? <path d={`M${x - 24} ${ey + 4} Q${x} ${ey - 18} ${x + 24} ${ey + 4}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" /> : (
      <g>
        <ellipse cx={x} cy={ey} rx={er} ry={Math.max(3, ery)} fill="#fff" stroke={OUT} strokeWidth={5} />
        {ery > 8 && <><circle cx={x + 2 + px} cy={ey + 3 + py} r={expr === "saskin" ? 11 : 15} fill={OUT} /><circle cx={x + 8 + px} cy={ey - 3 + py} r={5.5} fill="#fff" /></>}
        {expr === "suphe" && ery > 8 && <rect x={x - er - 4} y={ey - ery - 6} width={er * 2 + 8} height={ery * 0.7} fill="#1A1B20" />}
      </g>
    );
  const mouthEl = open > 0.05 ? (
    <g>
      <path d={`M${cx - 34} 192 Q${cx} ${218 + open * 34} ${cx + 34} 192 Q${cx} ${197 + open * 4} ${cx - 34} 192 Z`} fill="#7A1E24" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${cx - 24} 194 Q${cx} ${199 + open * 3} ${cx + 24} 194`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={cx + 2} cy={206 + open * 18} rx={15} ry={5 + open * 6} fill="#F0606E" />
    </g>
  ) : expr === "uzgun" ? (
    <path d={`M${cx - 26} 210 Q${cx} 190 ${cx + 26} 210`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
  ) : (
    <path d={expr === "ciddi" || expr === "suphe" ? `M${cx - 22} 204 L${cx + 22} 200` : `M${cx - 30} 192 Q${cx} ${expr === "mutlu" ? 230 : 222} ${cx + 30} 192`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
  );
  const sq = 1 - squash * 0.12, sx = 1 + squash * 0.08;
  return (
    <svg width={size} height={bust ? size * 1.03 : size * 1.6} viewBox={bust ? "56 -28 288 296" : "-30 -60 460 720"} style={{ overflow: bust ? "hidden" : "visible" }}>
      <defs>
        <linearGradient id="kBlack" x1="0" x2="1"><stop offset="0" stopColor="#3B3D44" /><stop offset="0.22" stopColor="#1A1B20" /><stop offset="0.7" stopColor="#0E0F12" /><stop offset="1" stopColor="#2A2C33" /></linearGradient>
        <linearGradient id="kGold" x1="0" x2="1"><stop offset="0" stopColor="#B07A1E" /><stop offset="0.35" stopColor="#FFE08A" /><stop offset="0.6" stopColor="#E3A93A" /><stop offset="1" stopColor="#9C6614" /></linearGradient>
        <linearGradient id="kSilver" x1="0" x2="1"><stop offset="0" stopColor="#8E949D" /><stop offset="0.4" stopColor="#F5F6F8" /><stop offset="1" stopColor="#7D838C" /></linearGradient>
        <radialGradient id="kFace" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#4A4C55" /><stop offset="1" stopColor="#1A1B20" stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`rotate(${tilt} 200 330) translate(200 634) scale(${sx} ${sq}) translate(-200 -634)`}>
        <path d={arm(SH_L, lh, -1)} stroke={OUT} strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d={arm(SH_R, rh, 1)} stroke={OUT} strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d="M160 520 Q158 572 200 634 Q242 572 240 520 Z" fill="url(#kSilver)" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        <path d="M178 526 Q178 566 200 600 Q222 566 222 526 Z" fill="url(#kGold)" opacity={0.95} />
        <line x1={200} y1={562} x2={200} y2={630} stroke={OUT} strokeWidth={4} />
        <circle cx={200} cy={560} r={7} fill={OUT} />
        <path d="M150 482 L250 482 L242 526 L158 526 Z" fill="url(#kBlack)" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
        <rect x={142} y={250} width={116} height={240} rx={34} fill="url(#kBlack)" stroke={OUT} strokeWidth={5} />
        <rect x={136} y={470} width={128} height={20} rx={6} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />
        <rect x={130} y={36} width={140} height={232} rx={62} fill="url(#kBlack)" stroke={OUT} strokeWidth={5} />
        <rect x={150} y={58} width={16} height={180} rx={8} fill="rgba(255,255,255,0.16)" />
        {outfit !== "kep" && <rect x={146} y={24} width={108} height={30} rx={14} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />}
        <rect x={126} y={246} width={148} height={26} rx={7} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />
        {outfit === "kep" && (
          <g transform="rotate(-6 200 40)">
            <path d="M138 44 Q200 62 262 44 L262 86 Q200 104 138 86 Z" fill="#16171C" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            <path d="M200 -22 L330 30 L200 82 L70 30 Z" fill="#1E2027" stroke={OUT} strokeWidth={5} strokeLinejoin="round" />
            <path d="M200 -22 L330 30 L200 40 L70 30 Z" fill="rgba(255,255,255,0.07)" />
            <path d="M200 30 Q270 36 318 34 L322 112" stroke="url(#kGold)" strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M312 108 L332 108 L338 150 Q322 160 306 150 Z" fill="url(#kGold)" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={200} cy={30} r={10} fill="url(#kGold)" stroke={OUT} strokeWidth={4} />
          </g>
        )}
        <ellipse cx={cx} cy={160} rx={78} ry={82} fill="url(#kFace)" />
        <g transform={`translate(0 ${by})`}>
          <path d={bl} stroke="#E9EBEF" strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d={br} stroke="#E9EBEF" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        {eye(cx - 34, false)}
        {eye(cx + 34, expr === "goz-kirp")}
        {mouthEl}
        {outfit === "papyon" && (
          <g transform="translate(200 232)">
            <path d="M-8 0 L-46 -20 Q-54 0 -46 20 Z" fill="#17181C" stroke="#9CA0AA" strokeWidth={4} strokeLinejoin="round" />
            <path d="M8 0 L46 -20 Q54 0 46 20 Z" fill="#17181C" stroke="#9CA0AA" strokeWidth={4} strokeLinejoin="round" />
            <rect x={-10} y={-10} width={20} height={20} rx={6} fill="#26282E" stroke="#9CA0AA" strokeWidth={4} />
          </g>
        )}
        <Glove {...lh} />
        <Glove {...rh} flip />
      </g>
    </svg>
  );
};
