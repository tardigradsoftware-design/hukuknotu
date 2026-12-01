// Karışık stil kompozisyonu: plan + zamanlama → 1.35x dikey video.
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import type { Timing } from "../lib/timing";
import { KalemActor, Cue as MCue } from "../mascot/Actor";
import { FPS } from "../theme";
import { Plan, resolve, Resolved, rnd, scaleWords, SPEED, SWord } from "./plan";
import { INK, NEEDS_CAPTION, SCENES } from "./scenes";

/** Anlatıcı maskot sabit bir köşede beklemez: her sahnede uygun bir duruş noktasına gezer.
 * Havuzdaki noktaların hepsi güvenli alan içinde (üst ~190, alt ~1620), büyük ve belirgin. */
const SPOTS: { x: number; y: number; s: number }[] = [
  { x: -300, y: 900, s: 0.92 }, { x: 300, y: 900, s: 0.9 }, { x: 0, y: 980, s: 0.86 },
  { x: -180, y: 1160, s: 0.8 }, { x: 220, y: 1160, s: 0.8 }, { x: 0, y: 760, s: 0.8 },
];
const GEST: Record<string, MCue["g"][]> = {
  hook: ["wave", "point"], not: ["stop", "shrug"], count: ["celebrate", "thumbs"],
  note: ["explain", "point"], steps: ["explain", "pointDown"], zoom: ["think", "explain"],
  phone: ["point", "explain"], cta: ["thumbs", "wave"],
};
const autoMascot = (beats: Resolved[], seed: number): MCue[] => {
  const out: MCue[] = [];
  let lastI = -1;
  beats.forEach((b, k) => {
    // B.note/B.steps'te yazan zaten kendisi (minik, kâğıdın üstünde) — büyük hali o anda sahneden çekilir
    if (b.st === "B" && (b.sc === "note" || b.sc === "steps")) {
      out.push({ at: b.from + 2, g: "idle", e: "normal", x: 0, y: 2200, s: 0.4 });
      return;
    }
    // bir önceki duraktan farklı bir noktaya geç (gezinme hissi)
    let i = Math.floor(rnd(seed, 50 + k) * SPOTS.length);
    if (i === lastI) i = (i + 1) % SPOTS.length;
    lastI = i;
    const c = SPOTS[i];
    const gs = GEST[b.sc] ?? ["explain"];
    out.push({ at: b.from + 2, g: gs[0], e: "normal", x: c.x, y: c.y, s: c.s });
    if (gs[1] && b.to - b.from > 50) out.push({ at: b.from + Math.round((b.to - b.from) / 2), g: gs[1], e: "normal", x: c.x, y: c.y, s: c.s });
  });
  if (beats.length) { const last = beats[beats.length - 1]; out.push({ at: last.to - 14, g: "wave", e: "mutlu", x: 0, y: 820, s: 1 }); }
  return out;
};

const ACCENTS = ["#FF2D20", "#2B59FF", "#E8590C", "#0E9F6E", "#7C3AED", "#D6336C"];
const D = "InterDisplay, Inter, sans-serif";

export type MixData = { plan: Plan; timing: Timing; audio: string };

export const mixDuration = (t: Timing) => Math.round((t.duration / SPEED) * FPS) + 18;

/** Stil değişince E tarzı "kapıdan geçiş": yeni sahne merkezdeki halkadan açılır. Aynı stilde sert kesme. */
const Enter: React.FC<{ portal: boolean; children: React.ReactNode }> = ({ portal, children }) => {
  const f = useCurrentFrame();
  if (!portal) return <>{children}</>;
  const p = interpolate(f, [0, 10], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${p * 120}% at 50% 47%)`, transform: `scale(${1.18 - p * 0.18})` }}>{children}</AbsoluteFill>
  );
};

const Scene: React.FC<{ b: Resolved; ac: string; seed: number; mo: "yok" | "papyon" | "kep" }> = ({ b, ac, seed, mo }) => {
  const f = useCurrentFrame();
  const C = SCENES[`${b.st}.${b.sc}`] ?? SCENES["A.hook"];
  return <C b={b} f={f} ac={ac} seed={seed} mo={mo} />;
};

const Caption: React.FC<{ words: SWord[]; beats: Resolved[]; ac: string }> = ({ words, beats, ac }) => {
  const f = useCurrentFrame();
  const b = beats.find((x) => f >= x.from && f < x.to);
  if (!b || !NEEDS_CAPTION.has(`${b.st}.${b.sc}`) || (b.sc === "cta" && f > b.to - 30)) return null;
  // 4 kelimelik sayfalar (vuruş içinde)
  const i = words.findIndex((w, k) => k >= b.w0 && k < b.w1 && f < w.f1 + 2);
  if (i < 0) return null;
  const p0 = b.w0 + Math.floor((i - b.w0) / 4) * 4;
  const page = words.slice(p0, Math.min(p0 + 4, b.w1));
  const top = b.st === "F" ? 1470 : 1440;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 18, background: b.st === "A" ? "rgba(14,17,22,0.85)" : "rgba(255,255,255,0.88)", border: "2px solid rgba(255,255,255,0.6)", borderRadius: 34, padding: "18px 32px", boxShadow: "0 20px 50px rgba(11,16,32,0.12)" }}>
        {page.map((w) => {
          const on = f >= w.f0 && f < w.f1 + 2;
          const dark = b.st === "A";
          return <span key={w.i} style={{ fontFamily: D, fontWeight: 800, fontSize: 64, letterSpacing: -1.5, color: on ? ac : f >= w.f0 ? (dark ? "#fff" : INK) : dark ? "rgba(255,255,255,0.35)" : "#C8CDD8" }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

const Hud: React.FC<{ total: number; beats: Resolved[]; ac: string; right: boolean }> = ({ total, beats, ac, right }) => {
  const f = useCurrentFrame();
  const b = beats.find((x) => f >= x.from && f < x.to);
  const dark = b && ((b.st === "A" && (b.sc === "count" || b.sc === "not")) || (b.sc === "cta" && f > b.to - 20));
  const ink = dark ? "#fff" : INK;
  return (
    <>
      <div style={{ position: "absolute", [right ? "right" : "left"]: 90, top: 110, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 30, height: 30, background: dark && b?.sc === "not" ? INK : ac, borderRadius: right ? "50%" : 0 }} />
        <span style={{ fontFamily: D, fontWeight: 900, fontSize: 38, letterSpacing: -1, color: ink }}>Hukuk Notu</span>
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 190, height: 4, background: dark ? "rgba(255,255,255,0.2)" : "rgba(10,10,10,0.1)" }}>
        <div style={{ height: "100%", width: `${(f / total) * 100}%`, background: ink }} />
      </div>
    </>
  );
};

const isPortal = (plan: Plan, beats: Resolved[], k: number) =>
  k > 0 && (plan.transition === "hard" ? false : plan.transition === "soft" ? true : beats[k - 1].st !== beats[k].st);

/** Sahne tipine göre otomatik efekt listesi */
const autoCues = (plan: Plan, beats: Resolved[]): Cue[] => {
  const c: Cue[] = [];
  beats.forEach((b, k) => {
    const portal = isPortal(plan, beats, k);
    if (k > 0) c.push({ at: b.from, name: portal ? "whoosh" : "cut", vol: portal ? 0.45 : 0.8 });
    const key = `${b.st}.${b.sc}`;
    b.cues.forEach((q, i) => {
      const at = b.from + q;
      if (key === "B.note") c.push({ at, name: i === 0 ? "scribble" : "marker", vol: 0.55 });
      else if (key === "B.steps") c.push({ at: at + 8, name: "tick", vol: 0.7 });
      else if (key === "A.not" && i === b.cues.length - 1) c.push({ at, name: "thud", vol: 1 });
      else if (key.startsWith("A") || key === "E.zoom") c.push({ at, name: "pop", vol: 0.45 });
    });
    if (key === "A.count") for (let i = 0; i < 10; i++) c.push({ at: b.from + 6 + Math.round(((b.to - b.from) * 0.7 * i) / 10), name: "tick", vol: 0.45 });
    if (key === "A.count") c.push({ at: b.from + Math.round((b.to - b.from) * 0.75), name: "chime", vol: 0.7 });
    if (key === "F.phone") c.push({ at: b.from + 4, name: "whoosh", vol: 0.3 }, { at: b.from + 24, name: "pop", vol: 0.6 });
    if (key === "F.cta") {
      const a = b.from + Math.max(6, b.cues[b.t?.length ?? 0] ?? 10), n = (b.word ?? "").length;
      for (let i = 0; i < n; i++) c.push({ at: a + i * 3, name: "key", vol: 0.7 });
      c.push({ at: a + n * 3 + 8, name: "click" }, { at: b.to - 26, name: "whoosh", vol: 0.6 }, { at: b.to - 14, name: "chime", vol: 0.6 });
    }
  });
  return c;
};

export const Mix: React.FC<MixData> = ({ plan, timing, audio }) => {
  const words = scaleWords(timing);
  const total = mixDuration(timing);
  const beats = resolve(plan, words, total);
  const seed = plan.seed ?? parseInt(plan.id.replace(/\D/g, ""), 10) ?? 1;
  const ac = plan.accent ?? ACCENTS[Math.floor(rnd(seed, 1) * ACCENTS.length)];
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {beats.map((b, k) => (
        <Sequence key={k} from={b.from} durationInFrames={Math.max(1, b.to - b.from)}>
          <Enter portal={isPortal(plan, beats, k)}><Scene b={b} ac={ac} seed={seed} mo={plan.mascot ?? "papyon"} /></Enter>
        </Sequence>
      ))}
      <Caption words={words} beats={beats} ac={ac} />
      <Hud total={total} beats={beats} ac={ac} right={rnd(seed, 2) > 0.5} />
      {plan.mascot !== undefined && <KalemActor cues={autoMascot(beats, seed)} audio={audio} size={330} outfit={plan.mascot} />}
      <Audio src={staticFile(audio)} playbackRate={SPEED} />
      <Sfx cues={autoCues(plan, beats)} master={0.3} />
    </AbsoluteFill>
  );
};
