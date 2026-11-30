import { Easing, interpolate, spring } from "remotion";
import { FPS } from "../theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 yay animasyonu, `at` karesinde başlar */
export const sp = (frame: number, at: number, damping = 14, stiffness = 170, mass = 0.8) =>
  spring({ frame: frame - at, fps: FPS, config: { damping, stiffness, mass } });

/** a..b karesi arasında 0→1, easeOutCubic */
export const ramp = (frame: number, a: number, b: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(frame, [a, b], [0, 1], { ...clamp, easing: ease });

export const mix = (p: number, a: number, b: number) => a + (b - a) * p;
