import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F } from "../theme";
import { Scales } from "./Icons";

/** Marka rozeti + üst ilerleme çubuğu */
export const Chrome: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, height: 8, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${C.goldDeep}, ${C.gold})`, boxShadow: `0 0 18px ${C.gold}` }} />
      <div style={{ position: "absolute", top: 96, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 26px", borderRadius: 999, background: "rgba(255,255,255,0.05)", border: `1px solid ${C.line}`, backdropFilter: "blur(10px)" }}>
          <Scales size={34} color={C.gold} />
          <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: C.ink }}>HUKUK NOTU</span>
        </div>
      </div>
    </>
  );
};
