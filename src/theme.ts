// Hukuk Notu — tema sistemi. `C` render sırasında applyTheme() ile seçilen temaya göre doldurulur.
export type Pattern = "none" | "dots" | "grid" | "hatch";

export type Theme = {
  name: string;
  pattern: Pattern;
  bg: string;
  patternColor: string;
  ink: string;
  mute: string;
  line: string;
  soft: string; // hafif yüzey (kutu içi alanlar)
  track: string; // ilerleme çubuğu / pasif alan
  gold: string; // marka vurgu rengi
  goldDeep: string;
  red: string;
  green: string;
  blue: string;
  glassBg: string;
  glassBgStrong: string;
  glassBorder: string;
  glassShadow: string;
  shadowSm: string;
  shadowLg: string;
  capIdle: string;
  capShadow: string;
  glow: string; // renkli parlama alfa (hex 2 hane), açık temada düşük
  orb: string; // arka plan ışık küresi alfa
  vignette: string;
  grain: number;
  paper: string;
  paperInk: string;
  paperAccent: string;
  paperLine: string;
  coinA: string;
  coinB: string;
  coinEdge: string;
  coinText: string;
  onGold: string;
  avatar2: string;
  radius: number;
  borderW: number;
};

const coin = { coinA: "#F2C14E", coinB: "#C98E1C", coinEdge: "#F8DE9C", coinText: "#5A3F12" };

export const THEMES: Record<string, Theme> = {
  dark: {
    name: "Koyu Premium", pattern: "grid", bg: "#06070A", patternColor: "rgba(255,255,255,0.09)",
    ink: "#F5F1E8", mute: "rgba(245,241,232,0.55)", line: "rgba(255,255,255,0.09)",
    soft: "rgba(255,255,255,0.06)", track: "rgba(255,255,255,0.08)",
    gold: "#E8C27A", goldDeep: "#B8893E", red: "#FF4D5E", green: "#3DDC97", blue: "#7AA7FF",
    glassBg: "linear-gradient(160deg, rgba(255,255,255,0.085), rgba(255,255,255,0.025))",
    glassBgStrong: "linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
    glassBorder: "rgba(255,255,255,0.12)",
    glassShadow: "0 40px 120px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)",
    shadowSm: "0 8px 18px rgba(0,0,0,0.5)", shadowLg: "0 50px 140px rgba(0,0,0,0.6)",
    capIdle: "rgba(245,241,232,0.82)", capShadow: "0 6px 30px rgba(0,0,0,0.6)", glow: "66",
    orb: "2E", vignette: "inset 0 0 260px 60px rgba(0,0,0,0.85)", grain: 0.08,
    paper: "#F4EFE4", paperInk: "#1B1A17", paperAccent: "#9A7430", paperLine: "rgba(27,26,23,0.12)",
    ...coin, onGold: "#1B1407", avatar2: "#4B5BD7", radius: 44, borderW: 1,
  },
  // A — Noktalı: saf beyaz, nokta ızgara, cam yerine yumuşak gölgeli beyaz kartlar, altın vurgu
  A: {
    name: "Noktalı Stüdyo", pattern: "dots", bg: "#FFFFFF", patternColor: "rgba(15,17,21,0.22)",
    ink: "#0F1115", mute: "rgba(15,17,21,0.52)", line: "rgba(15,17,21,0.09)",
    soft: "rgba(15,17,21,0.04)", track: "rgba(15,17,21,0.08)",
    gold: "#B8842A", goldDeep: "#8C6116", red: "#E11D48", green: "#0E9F6E", blue: "#2563EB",
    glassBg: "#FFFFFF", glassBgStrong: "#FFFFFF", glassBorder: "rgba(15,17,21,0.08)",
    glassShadow: "0 30px 80px rgba(15,23,42,0.12), 0 2px 8px rgba(15,23,42,0.06)",
    shadowSm: "0 6px 14px rgba(15,23,42,0.18)", shadowLg: "0 40px 100px rgba(15,23,42,0.18)",
    capIdle: "rgba(15,17,21,0.78)", capShadow: "0 2px 0 rgba(255,255,255,0.9)", glow: "22",
    orb: "14", vignette: "inset 0 0 220px 30px rgba(15,23,42,0.05)", grain: 0.03,
    paper: "#FFFDF8", paperInk: "#1B1A17", paperAccent: "#9A7430", paperLine: "rgba(27,26,23,0.1)",
    ...coin, onGold: "#FFFFFF", avatar2: "#1E40AF", radius: 44, borderW: 1,
  },
  // B — Kareli defter: kırık beyaz, mavi kareli kâğıt, kobalt marka rengi
  B: {
    name: "Kareli Defter", pattern: "grid", bg: "#FBFBF8", patternColor: "rgba(43,89,255,0.15)",
    ink: "#0E1424", mute: "rgba(14,20,36,0.52)", line: "rgba(14,20,36,0.1)",
    soft: "rgba(43,89,255,0.05)", track: "rgba(14,20,36,0.08)",
    gold: "#2B59FF", goldDeep: "#1B3DCC", red: "#E5383B", green: "#12A150", blue: "#7C3AED",
    glassBg: "rgba(255,255,255,0.92)", glassBgStrong: "#FFFFFF", glassBorder: "rgba(43,89,255,0.18)",
    glassShadow: "0 24px 60px rgba(27,61,204,0.12), 0 1px 0 rgba(255,255,255,1) inset",
    shadowSm: "0 6px 14px rgba(14,20,36,0.18)", shadowLg: "0 40px 100px rgba(14,20,36,0.16)",
    capIdle: "rgba(14,20,36,0.8)", capShadow: "0 2px 0 rgba(255,255,255,0.9)", glow: "1F",
    orb: "12", vignette: "inset 0 0 200px 20px rgba(14,20,36,0.04)", grain: 0.03,
    paper: "#FFFFFF", paperInk: "#0E1424", paperAccent: "#2B59FF", paperLine: "rgba(14,20,36,0.09)",
    ...coin, onGold: "#FFFFFF", avatar2: "#2B59FF", radius: 32, borderW: 2,
  },
  // C — Taralı editoryal: sıcak kâğıt, çapraz tarama, kalın siyah çerçeve + sert gölge, turuncu vurgu
  C: {
    name: "Taralı Editoryal", pattern: "hatch", bg: "#F6F3EC", patternColor: "rgba(20,20,20,0.09)",
    ink: "#141414", mute: "rgba(20,20,20,0.55)", line: "rgba(20,20,20,0.85)",
    soft: "rgba(20,20,20,0.05)", track: "rgba(20,20,20,0.1)",
    gold: "#E8590C", goldDeep: "#B9440A", red: "#D62839", green: "#2B9348", blue: "#3A86FF",
    glassBg: "#FFFFFF", glassBgStrong: "#FFFFFF", glassBorder: "#141414",
    glassShadow: "10px 10px 0 #141414",
    shadowSm: "4px 4px 0 #141414", shadowLg: "14px 14px 0 #141414",
    capIdle: "#141414", capShadow: "none", glow: "00",
    orb: "00", vignette: "none", grain: 0.04,
    paper: "#FFFFFF", paperInk: "#141414", paperAccent: "#E8590C", paperLine: "rgba(20,20,20,0.12)",
    ...coin, onGold: "#FFFFFF", avatar2: "#141414", radius: 26, borderW: 4,
  },
};

export const C: Theme = { ...THEMES.dark };
export const applyTheme = (key: string) => Object.assign(C, THEMES[key] ?? THEMES.dark);

export const F = {
  display: "InterDisplay, Inter, sans-serif",
  ui: "Inter, sans-serif",
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;
