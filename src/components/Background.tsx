import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Hareketli ışık küreleri + ızgara + film greni. `accent` sahneye göre değişir. */
export const Background: React.FC<{ accent: string }> = ({ accent }) => {
  const f = useCurrentFrame();
  const x1 = 30 + Math.sin(f / 70) * 18;
  const y1 = 22 + Math.cos(f / 90) * 8;
  const x2 = 70 + Math.cos(f / 80) * 16;
  const y2 = 74 + Math.sin(f / 60) * 7;
  const gridShift = (f * 0.6) % 90;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at ${x1}% ${y1}%, ${accent}2E, transparent 60%),
                       radial-gradient(800px 800px at ${x2}% ${y2}%, ${C.blue}1A, transparent 62%)`,
          transition: "none",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `0 ${gridShift}px`,
          opacity: 0.35,
          maskImage: "radial-gradient(ellipse 70% 55% at 50% 40%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 55% at 50% 40%, black 20%, transparent 75%)",
        }}
      />
      <AbsoluteFill
        style={{
          opacity: interpolate(f % 3, [0, 2], [0.07, 0.09]),
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          backgroundPosition: `${(f * 37) % 220}px ${(f * 53) % 220}px`,
          mixBlendMode: "overlay",
        }}
      />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 60px rgba(0,0,0,0.85)" }} />
    </AbsoluteFill>
  );
};
