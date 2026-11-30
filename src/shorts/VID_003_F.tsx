/**
 * VID_003 · STİL F — "Ekrandan Taşan" (3D cihaz + arayüz kırılması)
 * Havada süzülen 3D telefon içinde temsili banka arayüzü; kritik öğeler ekrandan dışarı kırılıp
 * cihazın önünde süzülür (derinlik, gölge). Cihaz her vuruşta döner; finalde arkasını çevirip logoyu gösterir.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { paginate } from "../components/Captions";
import { Cue, Sfx } from "../components/Sfx";
import { clamp } from "../lib/anim";
import { sec } from "../lib/timing";
import { AUDIO, beat, DURATION, s, T } from "./beats_003";
import { FPS } from "../theme";

const P = { bg: "#F6F7FB", ink: "#0B1020", mute: "#8A93A6", line: "#EEF0F5", brand: "#5B5BF7", coral: "#FF5847", mint: "#17C381", sun: "#FFB938" };
const UI = "Inter, sans-serif";
const DISP = "InterDisplay, Inter, sans-serif";
const PW = 560, PH = 1150, SW = 520, SH = 1110;
const sp = (f: number, at: number, damping = 14, stiffness = 150) => spring({ frame: f - at, fps: FPS, config: { damping, stiffness, mass: 0.8 } });
const io = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const kOf = (f: number) => [...Array(11).keys()].reverse().find((i) => f >= beat(i).from) ?? 0;

// cihaz pozları (rotateX, rotateY, rotateZ, x, y, scale) — vuruş başına
const POSE = [
  [8, -18, 2, 0, 0, 1], [4, 16, -2, -40, 0, 1], [6, 24, -3, -150, 20, 0.92], [10, -12, 2, 0, 160, 0.8], [2, -12, 2, 0, 0, 1],
  [6, 18, -2, 0, 0, 1], [4, -16, 2, 0, 0, 1], [10, 22, -3, -60, 40, 0.94], [2, -10, 1, 0, 0, 1], [6, 14, -2, 0, 0, 1], [0, 180, 0, 0, 0, 1],
];
const pose = (f: number) => {
  const k = kOf(f);
  const A = POSE[Math.max(0, k - 1)], B = POSE[k];
  const t = k === 0 ? 1 : io(f, beat(k).from - 6, beat(k).from + (k === 10 ? 26 : 14));
  const float = Math.sin(f / 26) * 6;
  return A.map((a, i) => a + (B[i] - a) * t).map((v, i) => (i === 4 ? v + float : v));
};

const Row: React.FC<{ l: string; r: string; hot?: boolean; o?: number }> = ({ l, r, hot, o = 1 }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 28px", borderRadius: 26, background: hot ? "#FFF1EF" : "#fff", border: `2px solid ${hot ? P.coral : P.line}`, marginTop: 16, opacity: o, fontFamily: UI }}>
    <span style={{ fontWeight: 600, fontSize: 30, color: hot ? P.coral : P.ink }}>{l}</span>
    <span style={{ fontWeight: 700, fontSize: 30, color: hot ? P.coral : P.ink }}>{r}</span>
  </div>
);
const Header: React.FC<{ t: string; sub?: string }> = ({ t, sub }) => (
  <div style={{ padding: "90px 34px 10px", fontFamily: DISP }}>
    {sub && <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 24, color: P.mute, letterSpacing: 1 }}>{sub}</div>}
    <div style={{ fontWeight: 900, fontSize: 60, letterSpacing: -1.5, color: P.ink }}>{t}</div>
  </div>
);
const Tap: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => {
  const a = interpolate(f, [at - 10, at - 2], [0, 1], clamp), r = interpolate(f, [at, at + 14], [0, 1], clamp);
  if (f < at - 10 || f > at + 16) return null;
  return (
    <>
      <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: "50%", background: "rgba(11,16,32,0.25)", border: "3px solid rgba(255,255,255,0.9)", transform: `scale(${f >= at && f < at + 4 ? 0.85 : 1})`, opacity: a * (1 - r) }} />
      <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: "50%", border: `4px solid ${P.brand}`, transform: `scale(${1 + r * 2})`, opacity: f >= at ? 1 - r : 0 }} />
    </>
  );
};

// ── Ekranlar ───────────────────────────────────────────────────────
const Screen: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  switch (k) {
    case 0: {
      const ok = sp(f, s(2));
      return (
        <>
          <Header sub="Temsili banka uygulaması" t="Kredilerim" />
          <div style={{ margin: "20px 30px", padding: 34, borderRadius: 34, background: `linear-gradient(135deg, ${P.brand}, #8B5CF6)`, color: "#fff", fontFamily: UI }}>
            <div style={{ fontWeight: 600, fontSize: 26, opacity: 0.8 }}>İhtiyaç kredisi</div>
            <div style={{ fontFamily: DISP, fontWeight: 900, fontSize: 64, marginTop: 8 }}>₺ ••• •••</div>
            <div style={{ height: 10, background: "rgba(255,255,255,0.25)", borderRadius: 5, marginTop: 30 }}><div style={{ height: "100%", width: `${io(f, 6, s(2)) * 100}%`, background: "#fff", borderRadius: 5 }} /></div>
            <div style={{ marginTop: 26, display: "inline-block", background: "#fff", color: P.mint, fontWeight: 800, fontSize: 28, padding: "10px 22px", borderRadius: 99, transform: `scale(${ok})` }}>✓ Onaylandı</div>
          </div>
          <Row l="Hesap" r="•••• 0423" /><Row l="Vade" r="•• ay" />
        </>
      );
    }
    case 1:
    case 2:
      return (
        <>
          <Header sub="İhtiyaç kredisi" t="Kredi detayı" />
          <div style={{ padding: "0 30px" }}>
            <Row l="Kredi tutarı" r="₺ •••" />
            <Row l="Faiz" r="% ••" />
            <Row l="Hayat sigortası primi" r="− ₺ •••" hot o={f >= s(5) ? 0.25 : 1} />
            <Row l="Hesaba geçen" r="₺ •••" />
          </div>
        </>
      );
    case 3:
      return (<><Header t="Sigorta" sub="Bilgi" /><div style={{ padding: "0 30px" }}><Row l="Yasal zorunluluk" r="?" /></div></>);
    case 4: {
      const b = sp(f, s(15) - 2);
      return (
        <>
          <Header sub="Canlı destek" t="Mesajlar" />
          <div style={{ padding: "10px 30px", fontFamily: UI }}>
            <div style={{ fontSize: 22, color: P.mute, fontWeight: 600 }}>Banka · şimdi</div>
            <div style={{ marginTop: 12, display: "inline-block", background: "#EEF0F5", borderRadius: "28px 28px 28px 6px", padding: "24px 30px", fontWeight: 700, fontSize: 36, color: P.ink, transform: `scale(${b})`, transformOrigin: "left bottom", opacity: f >= s(16) ? 0.2 : 1 }}>Sigorta mecburi…</div>
          </div>
        </>
      );
    }
    case 5:
      return (
        <>
          <Header sub="Poliçe işlemleri" t="Adımlar" />
          <div style={{ padding: "0 30px" }}>
            <Row l="✓  Kredi alındı" r="" o={sp(f, s(20) - 2)} />
            <div style={{ position: "relative" }}><Row l="Şubeye git" r="✕" hot o={sp(f, s(23) - 2)} /></div>
            <Row l="→  Gerek yok" r="" o={sp(f, s(25) - 2)} />
          </div>
        </>
      );
    case 6: {
      const pressed = f >= s(27) - 2 && f < s(27) + 3;
      return (
        <>
          <Header sub="Hayat sigortası" t="Poliçem" />
          <div style={{ padding: "0 30px" }}>
            <Row l="Poliçe no" r="•••• ••" /><Row l="Durum" r={f >= s(27) + 6 ? "İptal" : "Aktif"} hot={f >= s(27) + 6} />
            <div style={{ marginTop: 40, textAlign: "center", background: P.coral, color: "#fff", fontFamily: UI, fontWeight: 800, fontSize: 36, padding: "30px 0", borderRadius: 28, transform: `scale(${pressed ? 0.95 : 1})` }}>Poliçeyi iptal et</div>
          </div>
          <Tap f={f} at={s(27) - 1} x={260} y={590} />
        </>
      );
    }
    case 7: {
      const p = io(f, beat(7).from + 4, s(32) + 4);
      return (
        <>
          <Header sub="Prim iadesi" t="İade" />
          <div style={{ padding: "0 30px" }}><Row l="İade oranı" r={`%${Math.round(p * 100)}`} /><Row l="Durum" r={p >= 1 ? "Tamamlandı ✓" : "İşleniyor…"} /></div>
        </>
      );
    }
    case 8: {
      const w = "SİGORTA";
      const n = Math.round(interpolate(f, [s(35) - 2, s(36) - 2], [0, w.length], clamp));
      return (
        <>
          <Header sub="Video" t="Yorumlar" />
          <div style={{ padding: "0 30px", fontFamily: UI }}>
            {["••••• •••", "•••• ••••••"].map((t, i) => <div key={i} style={{ display: "flex", gap: 16, marginTop: 24 }}><div style={{ width: 60, height: 60, borderRadius: "50%", background: "#E3E6EF" }} /><div style={{ flex: 1, height: 60, borderRadius: 18, background: "#F1F3F8" }} /></div>)}
            {f >= s(36) + 6 && <div style={{ display: "flex", gap: 16, marginTop: 24 }}><div style={{ width: 60, height: 60, borderRadius: "50%", background: P.brand }} /><div style={{ fontFamily: DISP, fontWeight: 900, fontSize: 40, color: P.ink, paddingTop: 8 }}>{w}</div></div>}
          </div>
          <div style={{ position: "absolute", left: 24, right: 24, bottom: 40, display: "flex", gap: 14 }}>
            <div style={{ flex: 1, height: 96, borderRadius: 48, border: `3px solid ${n ? P.brand : P.line}`, background: "#fff", display: "flex", alignItems: "center", padding: "0 30px", fontFamily: DISP, fontWeight: 800, fontSize: 40, color: P.ink }}>{f >= s(36) + 6 ? <span style={{ color: P.mute, fontFamily: UI, fontWeight: 500, fontSize: 30 }}>Yorum ekle…</span> : w.slice(0, n)}</div>
            <div style={{ width: 96, height: 96, borderRadius: "50%", background: n >= w.length ? P.brand : P.line, color: "#fff", display: "grid", placeItems: "center", fontSize: 44 }}>↑</div>
          </div>
          <Tap f={f} at={s(36) + 4} x={448} y={1022} />
        </>
      );
    }
    case 9:
      return (<><Header sub="Hukuk Notu" t="Rehber" /><div style={{ padding: "0 30px" }}>{[s(39), s(41), s(42)].map((at, i) => <Row key={i} l={`${f >= at ? "✓" : "○"}  Adım ${i + 1}`} r="" o={0.3 + sp(f, at) * 0.7} />)}</div></>);
    default:
      return null;
  }
};

/** Ekrandan taşan katman (cihazın önünde, z ekseninde) */
const Out: React.FC<{ z: number; x?: number; y: number; p: number; children: React.ReactNode; rotY?: number }> = ({ z, x = 0, y, p, children, rotY = 0 }) => (
  <div style={{ position: "absolute", left: (PW - SW) / 2 + x, top: y, width: SW, transformStyle: "preserve-3d", transform: `translateZ(${z * p}px) rotateY(${rotY * p}deg) scale(${0.96 + p * 0.1})`, opacity: p > 0.01 ? 1 : 0, filter: `drop-shadow(0 ${30 * p}px ${40 * p}px rgba(11,16,32,${0.25 * p}))` }}>{children}</div>
);

const Breakouts: React.FC<{ f: number }> = ({ f }) => {
  const k = kOf(f);
  const els: React.ReactNode[] = [];
  if (k === 1 || k === 2) {
    const p = sp(f, s(5) - 2, 12, 120);
    const morph = io(f, s(7) - 4, s(7) + 8);
    els.push(
      <Out key="prim" z={320} y={560 - morph * 140} x={morph * 220} p={p} rotY={-10}>
        <div style={{ margin: "0 30px", borderRadius: 30, background: "#fff", border: `3px solid ${P.coral}`, padding: "28px 30px", fontFamily: UI }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 32, color: P.coral }}><span>{morph > 0.5 ? "♥ Hayat sigortası" : "Hayat sigortası primi"}</span><span>{morph > 0.5 ? "" : "− ₺ •••"}</span></div>
          <div style={{ fontFamily: DISP, fontWeight: 900, fontSize: 70, color: P.ink, marginTop: 10, letterSpacing: -2 }}>{morph > 0.5 ? "poliçesi" : "binlerce ₺"}</div>
        </div>
      </Out>,
    );
  }
  if (k === 3) {
    const a = sp(f, s(12) - 4, 12, 160), d = sp(f, s(13), 9, 260), strike = io(f, s(13) - 2, s(13) + 4);
    els.push(
      <Out key="z" z={380} y={260} x={0} p={a}>
        <div style={{ textAlign: "center", fontFamily: DISP, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: P.ink, position: "relative", whiteSpace: "nowrap" }}>
          ZORUNLU
          <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 22, background: P.coral, transformOrigin: "left", transform: `scaleX(${strike}) rotate(-3deg)`, borderRadius: 11 }} />
        </div>
      </Out>,
      <Out key="d" z={460} y={470} x={0} p={d}>
        <div style={{ textAlign: "center", fontFamily: DISP, fontWeight: 900, fontSize: 220, letterSpacing: -8, color: P.coral, transform: `scale(${2 - d})` }}>DEĞİL</div>
      </Out>,
    );
  }
  if (k === 4) {
    const p = sp(f, s(16) - 2, 12, 140), crack = io(f, s(18), s(18) + 10);
    const half = (side: number) => (
      <div style={{ position: "absolute", inset: 0, clipPath: side < 0 ? "polygon(0 0,54% 0,46% 50%,56% 100%,0 100%)" : "polygon(54% 0,100% 0,100% 100%,56% 100%,46% 50%)", transform: `translate(${side * crack * 80}px, ${crack * 60}px) rotate(${side * crack * 12}deg)`, opacity: 1 - crack * 0.6 }}>
        <div style={{ margin: "0 20px", background: "#EEF0F5", borderRadius: "40px 40px 40px 8px", padding: "36px 40px", fontFamily: DISP, fontWeight: 900, fontSize: 96, color: P.ink, letterSpacing: -3 }}>“Mecburi”</div>
      </div>
    );
    els.push(<Out key="m" z={380} y={420} p={p}><div style={{ position: "relative", height: 190 }}>{half(-1)}{half(1)}</div></Out>);
  }
  if (k === 5) {
    const p = sp(f, s(23), 12, 140);
    els.push(
      <Out key="b" z={300} y={420} x={140} p={p}>
        <div style={{ width: 240, height: 240, borderRadius: 50, background: "#fff", display: "grid", placeItems: "center", fontSize: 130, position: "relative" }}>
          <svg width="150" height="150" viewBox="0 0 24 24" fill="none" stroke="#0B1020" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18" /></svg><div style={{ position: "absolute", inset: 20, display: "grid", placeItems: "center", fontFamily: DISP, fontWeight: 900, fontSize: 220, color: P.coral, opacity: io(f, s(23) + 8, s(23) + 14) }}>✕</div>
        </div>
      </Out>,
    );
  }
  if (k === 6) {
    const lift = io(f, s(27) + 4, s(27) + 14);
    const slam = sp(f, s(27) - 1, 9, 300);
    els.push(
      <Out key="st" z={160 + lift * 260} y={360} p={slam} rotY={-8}>
        <div style={{ margin: "0 50px", border: `14px solid ${P.coral}`, borderRadius: 26, textAlign: "center", fontFamily: DISP, fontWeight: 900, fontSize: 150, color: P.coral, background: "rgba(255,255,255,0.85)", transform: "rotate(-10deg)", letterSpacing: 6 }}>İPTAL</div>
      </Out>,
    );
  }
  if (k === 7) {
    const p = io(f, beat(7).from + 4, s(32) + 4), a = sp(f, beat(7).from, 12, 120);
    const R = 190, circ = 2 * Math.PI * R;
    els.push(
      <Out key="r" z={420} y={260} p={a} rotY={-14}>
        <div style={{ display: "grid", placeItems: "center" }}>
          <svg width={460} height={460} style={{ transform: "rotate(-90deg)" }}>
            <circle cx={230} cy={230} r={R} fill="#fff" stroke={P.line} strokeWidth={34} />
            <circle cx={230} cy={230} r={R} fill="none" stroke={P.mint} strokeWidth={34} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - p)} />
          </svg>
          <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center", fontFamily: DISP, fontWeight: 900, fontSize: 110, color: P.ink, letterSpacing: -4 }}>%{Math.round(p * 100)}</div>
        </div>
      </Out>,
    );
    for (let i = 0; i < 8; i++) {
      const at = beat(7).from + 4 + i * 5;
      const q = io(f, at, at + 14);
      if (q <= 0 || q >= 1) continue;
      els.push(<Out key={"c" + i} z={600 * (1 - q)} x={(random(i) - 0.5) * 600 * (1 - q)} y={-200 + q * 900} p={1}><div style={{ width: 90, height: 90, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFE08A, ${P.sun})`, margin: "0 auto", display: "grid", placeItems: "center", fontFamily: DISP, fontWeight: 900, fontSize: 44, color: "#8A5A00" }}>₺</div></Out>);
    }
  }
  if (k === 8) {
    const p = sp(f, s(36) - 2, 12, 140);
    els.push(<Out key="sg" z={360 * (1 - io(f, s(36) + 4, s(36) + 10))} y={760} p={p}><div style={{ margin: "0 20px", textAlign: "center", fontFamily: DISP, fontWeight: 900, fontSize: 130, color: P.brand, letterSpacing: -3 }}>SİGORTA</div></Out>);
  }
  if (k === 9) {
    const p = sp(f, s(37) - 2, 13, 150);
    els.push(
      <Out key="n" z={300} y={70 + (1 - p) * -260} p={p}>
        <div style={{ margin: "0 10px", background: "rgba(255,255,255,0.96)", borderRadius: 36, padding: "26px 28px", display: "flex", gap: 22, alignItems: "center", fontFamily: UI }}>
          <div style={{ width: 90, height: 90, borderRadius: 24, background: P.ink, color: "#fff", display: "grid", placeItems: "center", fontFamily: DISP, fontWeight: 900, fontSize: 40 }}>HN</div>
          <div><div style={{ fontWeight: 800, fontSize: 32, color: P.ink }}>Hukuk Notu</div><div style={{ fontWeight: 500, fontSize: 26, color: P.mute }}>Kredi hayat sigortası parasını geri alma</div></div>
        </div>
      </Out>,
    );
  }
  return <>{els}</>;
};

const Phone: React.FC<{ f: number }> = ({ f }) => {
  const k = kOf(f);
  const [rx, ry, rz, x, y, sc] = pose(f);
  const slide = k > 0 && k < 10 ? io(f, beat(k).from - 4, beat(k).from + 6) : 1;
  const prevK = Math.max(0, k - 1);
  const sameScreen = (k === 2 && prevK === 1);
  return (
    <div style={{ position: "absolute", left: 540 - PW / 2 + x, top: 330 + y, width: PW, height: PH, transformStyle: "preserve-3d", transform: `scale(${sc}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>
      {/* gövde */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 92, background: "linear-gradient(145deg, #2A2F3D, #0B0E16)", boxShadow: "inset 0 0 0 3px #3A4050", backfaceVisibility: "hidden" }} />
      {/* ekran */}
      <div style={{ position: "absolute", left: (PW - SW) / 2, top: (PH - SH) / 2, width: SW, height: SH, borderRadius: 74, overflow: "hidden", background: "#FBFBFE", transform: "translateZ(1px)", backfaceVisibility: "hidden" }}>
        {!sameScreen && k > 0 && k < 10 && slide < 1 && <div style={{ position: "absolute", inset: 0, transform: `translateX(${-slide * 100}%)` }}><Screen f={f} k={prevK} /></div>}
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${sameScreen ? 0 : (1 - slide) * 100}%)` }}><Screen f={f} k={k} /></div>
        <div style={{ position: "absolute", top: 22, left: "50%", width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: "#0B0E16" }} />
        <div style={{ position: "absolute", top: 26, left: 44, fontFamily: UI, fontWeight: 700, fontSize: 24, color: P.ink }}>9:41</div>
      </div>
      {/* arka yüz (final) */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 92, background: `linear-gradient(160deg, ${P.brand}, #2F2FB8)`, transform: "rotateY(180deg) translateZ(2px)", backfaceVisibility: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: DISP }}>
        <div style={{ width: 160, height: 160, borderRadius: 44, background: "rgba(255,255,255,0.16)", display: "grid", placeItems: "center", fontWeight: 900, fontSize: 70 }}>§</div>
        <div style={{ fontWeight: 900, fontSize: 96, letterSpacing: -3, marginTop: 40, lineHeight: 1 }}>Hukuk</div>
        <div style={{ fontWeight: 900, fontSize: 96, letterSpacing: -3, lineHeight: 1 }}>Notu</div>
        <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 30, marginTop: 30, opacity: 0.8 }}>yorumlara SİGORTA yaz</div>
      </div>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}><Breakouts f={f} /></div>
    </div>
  );
};

const cues: Cue[] = [
  { at: 0, name: "whoosh", vol: 0.4 }, { at: s(2), name: "pop", vol: 0.6 },
  ...[1, 3, 4, 5, 6, 7, 8, 9].map((k) => ({ at: beat(k).from - 4, name: "whoosh", vol: 0.35 })),
  { at: s(5) - 2, name: "riser", vol: 0.4 }, { at: s(5) + 4, name: "pop", vol: 0.8 }, { at: s(7), name: "whoosh", vol: 0.4 },
  { at: s(12) - 4, name: "whoosh", vol: 0.5 }, { at: s(13), name: "thud", vol: 1 },
  { at: s(15) - 2, name: "pop", vol: 0.5 }, { at: s(16), name: "riser", vol: 0.3 }, { at: s(18), name: "paper", vol: 1 },
  { at: s(20), name: "tick" }, { at: s(23), name: "pop", vol: 0.6 }, { at: s(23) + 8, name: "alert", vol: 0.5 }, { at: s(25), name: "tick" },
  { at: s(27) - 1, name: "click" }, { at: s(27), name: "thud", vol: 1 },
  ...Array.from({ length: 8 }).map((_, i) => ({ at: beat(7).from + 16 + i * 5, name: "coin", vol: 0.35 })), { at: s(32) + 4, name: "chime", vol: 0.8 },
  ...Array.from({ length: 7 }).map((_, i) => ({ at: s(35) - 2 + Math.round(((s(36) - s(35)) / 7) * i), name: "key", vol: 0.7 })), { at: s(36) + 4, name: "click" }, { at: s(36) + 8, name: "pop", vol: 0.6 },
  { at: s(37), name: "chime", vol: 0.5 }, { at: s(39), name: "tick" }, { at: s(41), name: "tick" }, { at: s(42), name: "tick" },
  { at: beat(10).from - 4, name: "riser", vol: 0.5 }, { at: beat(10).from + 18, name: "whoosh_down", vol: 0.6 }, { at: beat(10).from + 26, name: "chime", vol: 0.7 },
];

export const VID_003_F: React.FC = () => {
  const f = useCurrentFrame();
  const page = paginate(T.words, 5, 28).find((p) => f >= p.from && f < p.to);
  const [, ry] = pose(f);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #FFFFFF, ${P.bg})`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(11,16,32,0.11) 2px, transparent 2.5px)", backgroundSize: "40px 40px", maskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, black 30%, transparent 75%)" }} />
      <div style={{ position: "absolute", left: 540 - 300 - ry * 2, top: 1450, width: 600, height: 90, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(11,16,32,0.22), transparent)" }} />
      <div style={{ position: "absolute", inset: 0, perspective: 2200, perspectiveOrigin: "50% 45%" }}>
        <Phone f={f} />
      </div>
      <div style={{ position: "absolute", top: 120, left: 70, fontFamily: DISP, fontWeight: 900, fontSize: 40, color: P.ink }}>Hukuk Notu</div>
      <div style={{ position: "absolute", top: 130, right: 70, fontFamily: UI, fontWeight: 600, fontSize: 24, color: P.mute, border: `2px solid ${P.line}`, borderRadius: 99, padding: "6px 16px", background: "#fff" }}>Temsili arayüz</div>
      {page && f < beat(10).from + 10 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1560, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 18, background: "rgba(255,255,255,0.8)", backdropFilter: "blur(20px)", border: "2px solid #fff", borderRadius: 34, padding: "20px 34px", boxShadow: "0 20px 50px rgba(11,16,32,0.12)" }}>
            {page.words.map((w) => {
              const on = f >= sec(w.start) && f < sec(w.end) + 2;
              return <span key={w.i} style={{ fontFamily: DISP, fontWeight: 800, fontSize: 66, letterSpacing: -1.5, color: on ? P.brand : f >= sec(w.start) ? P.ink : "#C8CDD8" }}>{w.w}</span>;
            })}
          </div>
        </div>
      )}
      <Audio src={staticFile(AUDIO)} />
      <Sfx cues={cues} master={0.3} />
    </AbsoluteFill>
  );
};
