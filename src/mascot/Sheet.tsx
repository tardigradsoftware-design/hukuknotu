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

import { Kalem, KExpr } from "./Kalem";
const KX: [KExpr, string, number, number][] = [["normal", "Normal", 0, 0], ["mutlu", "Konuşuyor", 0.8, 0], ["saskin", "Şaşkın", 0, 0], ["ciddi", "Ciddi / uyarı", 0, 0], ["goz-kirp", "Göz kırpıp el sallıyor", 0, 1]];
export const KalemSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FAFAF7", backgroundImage: "radial-gradient(rgba(20,24,43,0.1) 2px, transparent 2.5px)", backgroundSize: "36px 36px", fontFamily: "InterDisplay, Inter, sans-serif" }}>
    <div style={{ position: "absolute", left: 60, top: 50, fontWeight: 900, fontSize: 60, color: "#14182B" }}>Kalem · Hukuk Notu maskotu</div>
    <div style={{ position: "absolute", left: 40, top: 150 }}><Kalem size={420} expr="mutlu" wave={1} mouth={0.5} /></div>
    <div style={{ position: "absolute", left: 520, top: 170, display: "grid", gridTemplateColumns: "repeat(3, 250px)", rowGap: 20 }}>
      {KX.map(([e, l, m, w], k) => (
        <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Kalem size={180} expr={e} mouth={m} wave={w} />
          <div style={{ fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 24, color: "#6B7280", marginTop: 6 }}>{l}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

export const KalemSheet2: React.FC = () => (
  <AbsoluteFill style={{ background: "#FAFAF7", backgroundImage: "radial-gradient(rgba(20,24,43,0.1) 2px, transparent 2.5px)", backgroundSize: "36px 36px", fontFamily: "InterDisplay, Inter, sans-serif" }}>
    {[{ o: "yok" as const, t: "Sade (papyonsuz)", x: 40 }, { o: "kep" as const, t: "Kepli", x: 680 }].map((v) => (
      <div key={v.o} style={{ position: "absolute", left: v.x, top: 40, width: 600 }}>
        <div style={{ fontWeight: 900, fontSize: 48, color: "#14182B", textAlign: "center" }}>{v.t}</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}><Kalem outfit={v.o} size={330} expr="mutlu" wave={1} mouth={0.5} /></div>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 10 }}>
          {(["normal", "saskin", "ciddi"] as const).map((e) => <Kalem key={e} outfit={v.o} size={150} expr={e} />)}
        </div>
      </div>
    ))}
  </AbsoluteFill>
);

export const KalemSheet3: React.FC = () => (
  <AbsoluteFill style={{ background: "#FAFAF7", backgroundImage: "radial-gradient(rgba(20,24,43,0.1) 2px, transparent 2.5px)", backgroundSize: "36px 36px", fontFamily: "InterDisplay, Inter, sans-serif" }}>
    <div style={{ position: "absolute", left: 40, top: 30, display: "flex", gap: 40 }}>
      <Kalem outfit="yok" size={320} expr="mutlu" wave={1} mouth={0.6} />
      <Kalem outfit="kep" size={320} expr="mutlu" wave={1} mouth={0.6} />
    </div>
    <div style={{ position: "absolute", left: 760, top: 40, fontWeight: 900, fontSize: 30, color: "#14182B" }}>Küçük mod: yakın plan (konuşma)</div>
    <div style={{ position: "absolute", left: 740, top: 140, display: "grid", gridTemplateColumns: "repeat(4, 130px)", rowGap: 24 }}>
      {[0, 0.5, 1, 0.3].map((m, k) => <div key={k} style={{ width: 120, height: 120, borderRadius: 60, overflow: "hidden", background: "#E8EBF2", border: "4px solid #14182B" }}><Kalem bust outfit="kep" size={120} expr="normal" mouth={m} tilt={0} /></div>)}
      {(["saskin", "ciddi", "goz-kirp", "mutlu"] as const).map((e) => <div key={e} style={{ width: 120, height: 120, borderRadius: 60, overflow: "hidden", background: "#E8EBF2", border: "4px solid #14182B" }}><Kalem bust outfit="kep" size={120} expr={e} tilt={0} /></div>)}
    </div>
  </AbsoluteFill>
);
