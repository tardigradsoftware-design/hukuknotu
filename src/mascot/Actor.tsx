/**
 * Kalem oyuncusu: jest kütüphanesi + zaman çizelgesi + ses senkronlu ağız + otomatik göz kırpma + süzülme.
 * Kullanım: <KalemActor cues={[{ at: 30, g: "wave", e: "mutlu" }, ...]} audio="audio/kisa/X.mp3" />
 */
import React from "react";
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import { Hand, KExpr, Kalem, Outfit } from "./Kalem";

export type Gesture = "idle" | "wave" | "point" | "pointDown" | "shrug" | "stop" | "think" | "thumbs" | "celebrate" | "slam" | "facepalm" | "explain";
export type Cue = { at: number; g: Gesture; e?: KExpr; x?: number; y?: number; s?: number };
type Pose = { L: Hand; R: Hand; look: { x: number; y: number }; brow: number; tilt: number; squash: number; lift: number };

const H = (x: number, y: number, r: number, s: Hand["s"]): Hand => ({ x, y, r, s });
/** t: jest başlangıcından beri geçen kare */
const POSES: Record<Gesture, (t: number) => Pose> = {
  idle: (t) => ({ L: H(84, 420 + Math.sin(t / 14) * 6, -14, "yumruk"), R: H(306, 414 + Math.cos(t / 14) * 6, 12, "yumruk"), look: { x: 0, y: 0 }, brow: 0, tilt: 6 + Math.sin(t / 30) * 3, squash: 0, lift: 0 }),
  wave: (t) => ({ L: H(56, 160, -10 + Math.sin(t / 3) * 24, "acik"), R: H(306, 414, 12, "yumruk"), look: { x: -0.2, y: 0 }, brow: 0.4, tilt: 10 + Math.sin(t / 6) * 3, squash: 0, lift: 0 }),
  point: (t) => ({ L: H(90, 420, -14, "yumruk"), R: H(400 + Math.sin(t / 5) * 8, 250, -78, "isaret"), look: { x: 1, y: -0.1 }, brow: 0.3, tilt: -4, squash: 0, lift: 0 }),
  pointDown: (t) => ({ L: H(90, 420, -14, "yumruk"), R: H(350, 470 + Math.sin(t / 5) * 10, 176, "isaret"), look: { x: 0.6, y: 1 }, brow: 0.2, tilt: 4, squash: 0, lift: 0 }),
  shrug: (t) => ({ L: H(34, 262, -46, "acik"), R: H(366, 262, 46, "acik"), look: { x: 0, y: -0.3 }, brow: 1, tilt: 8 + Math.sin(t / 5) * 4, squash: Math.max(0, Math.sin(t / 4)) * 0.3, lift: 0 }),
  stop: (t) => ({ L: H(90, 420, -14, "yumruk"), R: H(330, 190, 6, "acik"), look: { x: 0, y: 0 }, brow: -0.4, tilt: Math.sin(t / 3) * 6, squash: 0, lift: 0 }),
  think: (t) => ({ L: H(150, 400, 30, "yumruk"), R: H(258, 226, -24, "yumruk"), look: { x: 0.7, y: -0.9 }, brow: 0.5, tilt: 10 + Math.sin(t / 10) * 2, squash: 0, lift: 0 }),
  thumbs: (t) => ({ L: H(84, 420, -14, "yumruk"), R: H(340, 250 + Math.sin(t / 4) * 6, -6, "basparmak"), look: { x: -0.3, y: 0 }, brow: 0.3, tilt: 4, squash: 0, lift: 0 }),
  celebrate: (t) => ({ L: H(46, 96, -24, "acik"), R: H(354, 96, 24, "acik"), look: { x: 0, y: -0.5 }, brow: 1, tilt: Math.sin(t / 4) * 6, squash: Math.max(0, -Math.sin(t / 3.5)) * 0.5, lift: Math.abs(Math.sin(t / 3.5)) * 40 }),
  slam: (t) => {
    const d = interpolate(t, [0, 6], [0, 1], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
    return { L: H(90, 420, -14, "yumruk"), R: H(330, 120 + d * 320, 10, "yumruk"), look: { x: 0.5, y: 0.6 * d }, brow: -0.6, tilt: -6 + d * 10, squash: t >= 6 && t < 12 ? 0.6 : 0, lift: 0 };
  },
  facepalm: (t) => ({ L: H(168, 176, 24, "acik"), R: H(306, 414, 12, "yumruk"), look: { x: 0, y: 0.6 }, brow: -0.2, tilt: 14 + Math.sin(t / 8) * 2, squash: 0.1, lift: 0 }),
  explain: (t) => ({ L: H(70 + Math.sin(t / 6) * 14, 330 + Math.sin(t / 6) * 30, -30, "acik"), R: H(330 - Math.sin(t / 6 + 1.5) * 14, 330 + Math.sin(t / 6 + 1.5) * 30, 30, "acik"), look: { x: 0, y: 0 }, brow: 0.3, tilt: 6 + Math.sin(t / 12) * 3, squash: 0, lift: 0 }),
};

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const lerpH = (a: Hand, b: Hand, p: number): Hand => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), r: lerp(a.r ?? 0, b.r ?? 0, p), s: p > 0.5 ? b.s : a.s });

/** Ses genliğinden ağız açıklığı */
const useMouth = (audio: string | undefined, f: number, fps: number) => {
  const data = useAudioData(audio ? staticFile(audio) : "");
  if (!audio || !data) return 0;
  const v = visualizeAudio({ fps, frame: f, audioData: data, numberOfSamples: 32 });
  const e = (v[1] + v[2] + v[3] + v[4] + v[5]) / 5;
  return Math.max(0, Math.min(1, (e - 0.02) * 6));
};

export const KalemActor: React.FC<{ cues: Cue[]; audio?: string; size?: number; outfit?: Outfit; float?: boolean; bust?: boolean }> = ({ cues, audio, size = 520, outfit = "kep", float = true, bust }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let i = 0;
  cues.forEach((c, k) => { if (f >= c.at) i = k; });
  const cur = cues[i], prev = cues[Math.max(0, i - 1)];
  const p = i === 0 ? 1 : interpolate(f - cur.at, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) });
  const A = POSES[prev.g](f - prev.at), B = POSES[cur.g](f - cur.at);
  const pose: Pose = { L: lerpH(A.L, B.L, p), R: lerpH(A.R, B.R, p), look: { x: lerp(A.look.x, B.look.x, p), y: lerp(A.look.y, B.look.y, p) }, brow: lerp(A.brow, B.brow, p), tilt: lerp(A.tilt, B.tilt, p), squash: lerp(A.squash, B.squash, p), lift: lerp(A.lift, B.lift, p) };
  const mouth = useMouth(audio, f, fps);
  const blinkT = f % 104;
  const blink = blinkT < 4 ? Math.sin((blinkT / 4) * Math.PI) : 0;
  // süzülme + sahne içi konum
  const x = lerp(prev.x ?? 0, cur.x ?? 0, p), y = lerp(prev.y ?? 0, cur.y ?? 0, p), sc = lerp(prev.s ?? 1, cur.s ?? 1, p);
  const hover = float ? Math.sin(f / 20) * 18 : 0;
  return (
    <div style={{ position: "absolute", left: 540 - size / 2 + x, top: y - pose.lift + hover, transform: `scale(${sc})`, transformOrigin: "50% 100%" }}>
      {!bust && <div style={{ position: "absolute", left: size * 0.25, top: size * 1.46 + pose.lift - hover, width: size * 0.5, height: size * 0.07, borderRadius: "50%", background: "rgba(10,10,12,0.18)", transform: `scale(${1 - (pose.lift - hover) / 300})` }} />}
      <Kalem size={size} outfit={outfit} bust={bust} expr={cur.e ?? "normal"} mouth={mouth} blink={blink} tilt={pose.tilt} L={pose.L} R={pose.R} look={pose.look} brow={pose.brow} squash={pose.squash} />
    </div>
  );
};
