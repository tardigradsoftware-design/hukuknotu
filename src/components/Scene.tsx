import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import { mix, sp } from "../lib/anim";
import { C } from "../theme";

/** Sahne kabı: giriş (yay + bulanıklık) ve çıkış (büyüme + bulanıklık) geçişleri. */
export const Scene: React.FC<{
  from: number;
  to: number;
  children: (l: number, d: number) => React.ReactNode;
  exit?: number;
}> = ({ from, to, children, exit = 7 }) => {
  const d = Math.max(1, to - from);
  return (
    <Sequence from={from} durationInFrames={d + exit} layout="none">
      <Inner d={d} exit={exit}>{children}</Inner>
    </Sequence>
  );
};

const Inner: React.FC<{ d: number; exit: number; children: (l: number, d: number) => React.ReactNode }> = ({ d, exit, children }) => {
  const l = useCurrentFrame();
  const pin = sp(l, 0, 16, 190, 0.7);
  const pout = Math.min(1, Math.max(0, (l - d) / exit));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: Math.min(1, pin * 1.4) * (1 - pout),
        transform: `translateY(${mix(pin, 70, 0) - pout * 30}px) scale(${mix(pin, 0.9, 1) + pout * 0.08})`,
        filter: `blur(${mix(pin, 14, 0) + pout * 16}px)`,
      }}
    >
      {children(l, d)}
    </div>
  );
};

/** Sahne içindeki ortak sahne alanı (üst bölge; altyazı altta) */
export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 250, height: 960, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    {children}
  </div>
);

/** Kart yüzeyi — temaya göre (cam / beyaz kart / editoryal çerçeve) */
export const glass = (): React.CSSProperties => ({
  background: C.glassBg,
  border: `${C.borderW}px solid ${C.glassBorder}`,
  borderRadius: C.radius,
  boxShadow: C.glassShadow,
  backdropFilter: C.pattern === "hatch" ? undefined : "blur(18px)",
});
