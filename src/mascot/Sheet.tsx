import React from "react";
import { AbsoluteFill } from "remotion";
import { Expr, Ikili, Not, Uc } from "./Mascots";

const EXPRS: [Expr, string][] = [["normal", "Normal"], ["saskin", "Şaşkın"], ["goz-kirp", "Göz kırpan"]];
const ROWS = [
  { t: "1 · UÇ (dolma kalem)", C: Uc },
  { t: "2 · NOT (spiralli defter)", C: Not },
  { t: "3 · NOT & UÇ (ikili)", C: Ikili },
];

export const MascotSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FAFAF7", backgroundImage: "radial-gradient(rgba(20,24,43,0.12) 2px, transparent 2.5px)", backgroundSize: "36px 36px", padding: 50, fontFamily: "InterDisplay, Inter, sans-serif" }}>
    <div style={{ fontWeight: 900, fontSize: 56, color: "#14182B" }}>Hukuk Notu · Maskot önerileri</div>
    {ROWS.map((r, i) => (
      <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 30 }}>
        <div style={{ width: 260, fontWeight: 800, fontSize: 34, color: "#14182B" }}>{r.t}</div>
        {EXPRS.map(([e, l], k) => (
          <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 300 }}>
            <r.C size={200} expr={e} mouth={k === 0 && i === 2 ? 0.6 : 0} arm={k === 2 ? 1 : 0} />
            <div style={{ fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 24, color: "#6B7280" }}>{l}</div>
          </div>
        ))}
      </div>
    ))}
  </AbsoluteFill>
);
