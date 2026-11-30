import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Tema desenli zemin (noktalı / kareli / taralı) + yumuşak ışık küreleri + gren. */
export const Background: React.FC<{ accent: string }> = ({ accent }) => {
  const f = useCurrentFrame();
  const x1 = 30 + Math.sin(f / 70) * 18;
  const y1 = 22 + Math.cos(f / 90) * 8;
  const x2 = 70 + Math.cos(f / 80) * 16;
  const y2 = 74 + Math.sin(f / 60) * 7;
  const drift = (f * 0.5) % 120;
  const pc = C.patternColor;
  const pattern: React.CSSProperties =
    C.pattern === "dots"
      ? { backgroundImage: `radial-gradient(${pc} 2.6px, transparent 3px)`, backgroundSize: "44px 44px", backgroundPosition: `0 ${drift % 44}px` }
      : C.pattern === "grid"
        ? {
            backgroundImage: `linear-gradient(${pc} 1.5px, transparent 1.5px), linear-gradient(90deg, ${pc} 1.5px, transparent 1.5px),
                              linear-gradient(${pc} 1px, transparent 1px), linear-gradient(90deg, ${pc} 1px, transparent 1px)`,
            backgroundSize: "240px 240px, 240px 240px, 60px 60px, 60px 60px",
            backgroundPosition: `0 ${drift * 2}px, 0 ${drift * 2}px, 0 ${drift * 2}px, 0 ${drift * 2}px`,
            opacity: C.bg.startsWith("#0") ? 0.35 : 1,
          }
        : C.pattern === "hatch"
          ? { backgroundImage: `repeating-linear-gradient(-45deg, ${pc} 0 2px, transparent 2px 22px)`, backgroundPosition: `${drift}px 0` }
          : {};
  const mask = C.bg.startsWith("#0")
    ? "radial-gradient(ellipse 70% 55% at 50% 40%, black 20%, transparent 75%)"
    : "radial-gradient(ellipse 90% 80% at 50% 45%, black 55%, rgba(0,0,0,0.35) 100%)";
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ ...pattern, maskImage: mask, WebkitMaskImage: mask }} />
      {C.orb !== "00" && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(900px 900px at ${x1}% ${y1}%, ${accent}${C.orb}, transparent 60%),
                         radial-gradient(800px 800px at ${x2}% ${y2}%, ${C.blue}${C.orb}, transparent 62%)`,
          }}
        />
      )}
      <AbsoluteFill
        style={{
          opacity: interpolate(f % 3, [0, 2], [C.grain * 0.9, C.grain]),
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          backgroundPosition: `${(f * 37) % 220}px ${(f * 53) % 220}px`,
          mixBlendMode: C.bg.startsWith("#0") ? "overlay" : "multiply",
        }}
      />
      {C.vignette !== "none" && <AbsoluteFill style={{ boxShadow: C.vignette }} />}
    </AbsoluteFill>
  );
};
