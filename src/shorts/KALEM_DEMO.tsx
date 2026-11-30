// Maskot oyunculuk demosu: VID_003 sesiyle jest/mimik/süzülme testi
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { sec } from "../lib/timing";
import { Cue, KalemActor } from "../mascot/Actor";
import { AUDIO, s, T } from "./beats_003";

const cues: Cue[] = [
  { at: 0, g: "wave", e: "mutlu", y: 230 },
  { at: s(1), g: "explain", e: "normal", y: 230 },
  { at: s(3), g: "point", e: "saskin", x: -120, y: 210 },
  { at: s(7), g: "think", e: "suphe", x: -60, y: 230 },
  { at: s(9), g: "explain", e: "ciddi", y: 210 },
  { at: s(12), g: "stop", e: "ciddi", y: 180, s: 1.08 },
  { at: s(14), g: "shrug", e: "suphe", x: 60, y: 230 },
  { at: s(18), g: "facepalm", e: "uzgun", x: 60, y: 230 },
  { at: s(20), g: "explain", e: "normal", x: 0, y: 210 },
  { at: s(26), g: "slam", e: "ciddi", y: 210 },
  { at: s(29), g: "celebrate", e: "mutlu", y: 150 },
  { at: s(34), g: "pointDown", e: "mutlu", x: -80, y: 210 },
  { at: s(37), g: "thumbs", e: "goz-kirp", y: 210 },
  { at: s(43), g: "wave", e: "mutlu", y: 180, s: 0.9 },
];

export const KalemDemo: React.FC = () => {
  const f = useCurrentFrame();
  const page = paginate(T.words, 4, 26).find((p) => f >= p.from && f < p.to);
  return (
    <AbsoluteFill style={{ background: "#FAFAF7", backgroundImage: "radial-gradient(rgba(20,24,43,0.12) 2.4px, transparent 2.8px)", backgroundSize: "44px 44px" }}>
      <KalemActor cues={cues} audio={AUDIO} size={760} />
      {page && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1560, textAlign: "center", fontFamily: "InterDisplay, Inter, sans-serif", fontWeight: 900, fontSize: 80, letterSpacing: -2, color: "#14182B" }}>
          {page.words.map((w) => <span key={w.i} style={{ marginRight: 20, color: f >= sec(w.start) && f < sec(w.end) + 2 ? "#E3A93A" : f >= sec(w.start) ? "#14182B" : "#C9CDD6" }}>{w.w}</span>)}
        </div>
      )}
      <Audio src={staticFile(AUDIO)} />
    </AbsoluteFill>
  );
};
