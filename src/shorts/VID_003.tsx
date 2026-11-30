/**
 * VID_003 — "Kredi hayat sigortası zorunlu değil"
 * Konsept: koyu premium zemin, altın marka vurgusu; kırmızı = tehlike/kesinti, yeşil = iade.
 * Her sahne kelime indekslerine bağlıdır; zamanlama src/timing/VID_003.json'dan gelir.
 */
import React from "react";
import { AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import timing from "../timing/VID_003.json";
import { Background } from "../components/Background";
import { Captions } from "../components/Captions";
import { Chrome } from "../components/Chrome";
import { Bank, Check, Cross, Cursor, Doc, Scales, Send, Shield } from "../components/Icons";
import { Scene, Stage, glass } from "../components/Scene";
import { Cue, Sfx } from "../components/Sfx";
import { clamp, mix, ramp, sp } from "../lib/anim";
import { makeT, Timing } from "../lib/timing";
import { C, F } from "../theme";

const T = makeT(timing as Timing);
const s = T.s;
export const VID_003_DURATION = T.total + 24; // marka kapanışı için kısa kuyruk

const label: React.CSSProperties = { fontFamily: F.ui, fontWeight: 700, fontSize: 30, letterSpacing: 5, textTransform: "uppercase", color: C.gold };

// ── Sahne A: Kredi başvurusu onaylanır ───────────────────────────────
const A: React.FC<{ l: number }> = ({ l }) => {
  const tilt = mix(sp(l, 0, 18, 120), 28, 0);
  const fill = ramp(l, 6, s(2) - s(0) + 4);
  const ok = sp(l, s(2) - s(0) + 6, 11, 240);
  return (
    <Stage style={{ perspective: 1400 }}>
      <div style={{ ...glass, width: 820, padding: 56, transform: `rotateX(${tilt}deg)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ width: 110, height: 110, borderRadius: 30, background: `${C.gold}1F`, display: "grid", placeItems: "center", border: `1px solid ${C.gold}55` }}>
            <Bank size={70} color={C.gold} draw={ramp(l, 0, 20)} />
          </div>
          <div>
            <div style={label}>Kredi başvurusu</div>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 56, color: C.ink, marginTop: 6 }}>İhtiyaç Kredisi</div>
          </div>
        </div>
        <div style={{ marginTop: 50, fontFamily: F.ui, fontSize: 30, color: C.mute }}>Tutar</div>
        <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 92, color: C.ink, letterSpacing: 4 }}>₺ ••• •••</div>
        <div style={{ marginTop: 36, height: 16, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${fill * 100}%`, background: `linear-gradient(90deg, ${C.goldDeep}, ${C.gold})`, boxShadow: `0 0 24px ${C.gold}` }} />
        </div>
        <div style={{ marginTop: 40, display: "inline-flex", alignItems: "center", gap: 14, padding: "16px 30px", borderRadius: 99, background: `${C.green}22`, border: `1px solid ${C.green}77`, transform: `scale(${ok})`, opacity: ok }}>
          <Check size={40} color={C.green} draw={ok} />
          <span style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 34, color: C.green, letterSpacing: 2 }}>ONAYLANDI</span>
        </div>
      </div>
    </Stage>
  );
};

// ── Sahne B: Kesinti — binlerce lira ────────────────────────────────
const Coin: React.FC<{ y: number; o: number }> = ({ y, o }) => (
  <div style={{ width: 170, height: 46, borderRadius: "50%", background: `linear-gradient(180deg, ${C.gold}, ${C.goldDeep})`, border: "2px solid #F7DDA4", transform: `translateY(${y}px)`, opacity: o, boxShadow: "0 8px 18px rgba(0,0,0,0.5)", marginTop: -22, display: "grid", placeItems: "center", fontFamily: F.display, fontWeight: 900, fontSize: 26, color: "#5A3F12" }}>₺</div>
);
const B: React.FC<{ l: number }> = ({ l }) => {
  const cut = ramp(l, 2, 16);
  const stackAt = s(5) - s(3) - 4;
  return (
    <Stage style={{ flexDirection: "column", gap: 70 }}>
      <div style={{ ...glass, width: 860, padding: "44px 52px", position: "relative", overflow: "hidden" }}>
        <div style={label}>Kredi dökümü</div>
        {[
          ["Kredi tutarı", C.ink, false],
          ["Hayat sigortası primi", C.red, true],
        ].map(([t, c, hot], k) => (
          <div key={k} style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 26px", borderRadius: 22, background: hot ? `${C.red}1A` : "rgba(255,255,255,0.04)", border: `1px solid ${hot ? C.red + "66" : C.line}`, transform: `translateX(${hot ? mix(sp(l, 4), 120, 0) : 0}px)`, opacity: hot ? sp(l, 4) : 1 }}>
            <span style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 38, color: c as string }}>{t as string}</span>
            <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 40, color: c as string }}>{hot ? "− kesinti" : "₺ •••"}</span>
          </div>
        ))}
        {/* makas çizgisi */}
        <svg width="860" height="20" style={{ position: "absolute", left: 0, bottom: 34 }}>
          <line x1="40" y1="10" x2={40 + 780 * cut} y2="10" stroke={C.red} strokeWidth="4" strokeDasharray="16 12" />
        </svg>
      </div>
      <div style={{ display: "flex", gap: 46, alignItems: "flex-end", height: 330 }}>
        {[5, 7, 9].map((n, col) => (
          <div key={col} style={{ display: "flex", flexDirection: "column-reverse" }}>
            {Array.from({ length: n }).map((_, k) => {
              const p = sp(l, stackAt + col * 3 + k * 1.6, 12, 260);
              return <Coin key={k} y={mix(p, -300, 0)} o={p} />;
            })}
          </div>
        ))}
      </div>
    </Stage>
  );
};

// ── Sahne C: Hayat sigortası kalkanı ────────────────────────────────
const Cs: React.FC<{ l: number }> = ({ l }) => {
  const pulse = (l % 24) / 24;
  return (
    <Stage style={{ flexDirection: "column", gap: 40 }}>
      <div style={{ position: "relative", width: 440, height: 440, display: "grid", placeItems: "center" }}>
        {[0, 1].map((k) => {
          const p = ((l + k * 12) % 24) / 24;
          return <div key={k} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `2px solid ${C.gold}`, opacity: (1 - p) * 0.5, transform: `scale(${0.7 + p * 0.6})` }} />;
        })}
        <div style={{ position: "absolute", inset: 60, borderRadius: "50%", background: `radial-gradient(circle, ${C.gold}33, transparent 70%)`, transform: `scale(${1 + Math.sin(pulse * Math.PI * 2) * 0.03})` }} />
        <Shield size={300} color={C.gold} stroke={1.2} draw={ramp(l, 0, 22)} />
      </div>
      <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 84, letterSpacing: mix(ramp(l, 4, 30), 30, 6), color: C.ink, opacity: ramp(l, 4, 14) }}>HAYAT SİGORTASI</div>
    </Stage>
  );
};

// ── Sahne D: ZORUNLU DEĞİL (kinetik tipografi) ─────────────────────
const D: React.FC<{ l: number; base: number }> = ({ l, base }) => {
  const a = sp(l, s(10) - base - 2);
  const b = sp(l, s(12) - base - 3, 12, 200);
  const strike = ramp(l, s(13) - base - 2, s(13) - base + 6);
  const slam = sp(l, s(13) - base, 9, 320, 0.9);
  const shake = l > s(13) - base && l < s(13) - base + 10 ? (random(l) - 0.5) * 24 : 0;
  return (
    <Stage style={{ flexDirection: "column", transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <div style={{ ...label, fontSize: 40, letterSpacing: 10, color: C.mute, opacity: a, transform: `translateY(${mix(a, 30, 0)}px)` }}>Yasal olarak</div>
      <div style={{ position: "relative", marginTop: 26 }}>
        <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 200, letterSpacing: -6, color: C.ink, opacity: b, transform: `scale(${mix(b, 1.3, 1)})`, filter: `blur(${mix(b, 20, 0)}px)` }}>ZORUNLU</div>
        <div style={{ position: "absolute", left: -20, top: "52%", height: 22, width: `${strike * 108}%`, background: C.red, borderRadius: 12, transform: "rotate(-4deg)", boxShadow: `0 0 40px ${C.red}` }} />
      </div>
      <div style={{ marginTop: 30, padding: "18px 64px", border: `8px solid ${C.red}`, borderRadius: 26, transform: `rotate(-6deg) scale(${mix(slam, 2.4, 1)})`, opacity: slam, boxShadow: `0 0 80px ${C.red}55, inset 0 0 40px ${C.red}33` }}>
        <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 170, color: C.red, letterSpacing: 4 }}>DEĞİL</span>
      </div>
    </Stage>
  );
};

// ── Sahne E: "Mecburi" balonu çatlıyor ─────────────────────────────
const E: React.FC<{ l: number; base: number }> = ({ l, base }) => {
  const bub = sp(l, s(15) - base - 4, 12, 200);
  const crack = ramp(l, s(18) - base - 2, s(18) - base + 10, (x) => x * x);
  const glitch = l > s(17) - base - 2 && l < s(18) - base ? (random(l * 3) - 0.5) * 18 : 0;
  const half = (side: 1 | -1) => ({
    position: "absolute" as const,
    inset: 0,
    clipPath: side === -1 ? "polygon(0 0, 55% 0, 45% 40%, 58% 62%, 42% 100%, 0 100%)" : "polygon(55% 0, 100% 0, 100% 100%, 42% 100%, 58% 62%, 45% 40%)",
    transform: `translate(${side * crack * 90}px, ${crack * 40}px) rotate(${side * crack * 9}deg)`,
  });
  const bubble = (
    <div style={{ ...glass, borderRadius: 60, width: 780, height: 380, display: "grid", placeItems: "center", background: "linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))" }}>
      <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 150, color: C.ink, letterSpacing: -3, textShadow: `${glitch}px 0 0 ${C.red}, ${-glitch}px 0 0 ${C.blue}` }}>“Mecburi”</div>
    </div>
  );
  return (
    <Stage style={{ flexDirection: "column", gap: 50 }}>
      <div style={{ position: "relative", width: 780, height: 380, transform: `scale(${bub})`, opacity: bub }}>
        <div style={half(-1)}>{bubble}</div>
        <div style={half(1)}>{bubble}</div>
        <div style={{ position: "absolute", left: 120, bottom: -46, width: 0, height: 0, borderLeft: "40px solid transparent", borderRight: "40px solid transparent", borderTop: "50px solid rgba(255,255,255,0.08)", opacity: 1 - crack }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: sp(l, 0), alignSelf: "flex-start", marginLeft: 150 }}>
        <div style={{ width: 120, height: 120, borderRadius: 34, background: "rgba(255,255,255,0.06)", border: `1px solid ${C.line}`, display: "grid", placeItems: "center" }}>
          <Bank size={74} color={C.ink} />
        </div>
        <span style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 36, color: C.mute }}>Banka</span>
      </div>
    </Stage>
  );
};

// ── Sahne F: Kredi alındı → Şubeye gitmeden ────────────────────────
const F_: React.FC<{ l: number; base: number }> = ({ l, base }) => {
  const steps = [
    { at: s(20) - base, icon: <Check size={70} color={C.green} draw={ramp(l, s(20) - base, s(20) - base + 10)} />, t: "Kredi alındı", c: C.green },
    { at: s(23) - base, icon: <Bank size={78} color={C.ink} />, t: "Şubeye gitmek", c: C.red, x: true },
    { at: s(25) - base, icon: <Doc size={74} color={C.gold} />, t: "Poliçe iptali", c: C.gold },
  ];
  return (
    <Stage style={{ flexDirection: "column", gap: 0 }}>
      {steps.map((st, k) => {
        const p = sp(l, st.at - 3, 13, 200);
        const line = k < steps.length - 1 ? ramp(l, st.at, steps[k + 1].at) : 0;
        return (
          <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ ...glass, borderRadius: 34, width: 760, padding: "30px 40px", display: "flex", alignItems: "center", gap: 36, opacity: mix(p, 0.15, 1), transform: `scale(${mix(p, 0.92, 1)})`, borderColor: p > 0.5 ? st.c + "88" : C.line }}>
              <div style={{ position: "relative", width: 120, height: 120, borderRadius: 30, background: `${st.c}1C`, display: "grid", placeItems: "center" }}>
                {st.icon}
                {st.x && (
                  <div style={{ position: "absolute", inset: -6, display: "grid", placeItems: "center" }}>
                    <Cross size={130} color={C.red} stroke={2.6} draw={ramp(l, st.at + 4, st.at + 16)} />
                  </div>
                )}
              </div>
              <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 58, color: C.ink, textDecoration: st.x && l > st.at + 12 ? `line-through ${C.red} 5px` : "none" }}>{st.t}</span>
            </div>
            {k < steps.length - 1 && (
              <div style={{ width: 6, height: 90, background: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: "100%", height: `${line * 100}%`, background: C.gold }} />
              </div>
            )}
          </div>
        );
      })}
    </Stage>
  );
};

// ── Sahne G: Poliçe — İPTAL damgası ────────────────────────────────
const G: React.FC<{ l: number; base: number }> = ({ l, base }) => {
  const st = s(27) - base;
  const slam = sp(l, st, 9, 320, 0.9);
  const shake = l > st && l < st + 9 ? (random(l + 5) - 0.5) * 22 : 0;
  return (
    <Stage style={{ transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
      <div style={{ position: "relative", width: 700, height: 860, borderRadius: 30, background: "#F4EFE4", boxShadow: "0 50px 140px rgba(0,0,0,0.6)", padding: 60, transform: `rotate(${mix(sp(l, 0), -8, -2)}deg)`, filter: `grayscale(${slam * 0.6})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Shield size={80} color="#9A7430" stroke={1.8} />
          <div>
            <div style={{ fontFamily: F.ui, fontWeight: 700, fontSize: 26, letterSpacing: 5, color: "#9A7430" }}>POLİÇE</div>
            <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 48, color: "#1B1A17" }}>Hayat Sigortası</div>
          </div>
        </div>
        {[0.9, 0.75, 0.85, 0.6, 0.8, 0.5, 0.7].map((w, k) => (
          <div key={k} style={{ marginTop: k === 0 ? 60 : 28, height: 22, width: `${w * 100}%`, borderRadius: 8, background: "rgba(27,26,23,0.12)" }} />
        ))}
        <div style={{ position: "absolute", left: "50%", top: "52%", transform: `translate(-50%,-50%) rotate(-16deg) scale(${mix(slam, 2.6, 1)})`, opacity: slam, border: `12px solid ${C.red}`, borderRadius: 24, padding: "10px 50px", color: C.red, fontFamily: F.display, fontWeight: 900, fontSize: 170, letterSpacing: 8, mixBlendMode: "multiply" }}>İPTAL</div>
      </div>
    </Stage>
  );
};

// ── Sahne H: Kuruşu kuruşuna iade (%100) ───────────────────────────
const Hs: React.FC<{ l: number; base: number }> = ({ l, base }) => {
  const p = ramp(l, 4, s(32) - base + 4, (x) => 1 - Math.pow(1 - x, 2.2));
  const done = sp(l, s(32) - base + 4, 10, 220);
  const R = 300, circ = 2 * Math.PI * R;
  return (
    <Stage style={{ flexDirection: "column", gap: 30 }}>
      <div style={{ position: "relative", width: 720, height: 720 }}>
        {Array.from({ length: 10 }).map((_, k) => {
          const st = 2 + k * 3;
          const q = ramp(l, st, st + 16, (x) => x * x);
          const ang = random(k) * Math.PI * 2;
          const d = 520 * (1 - q);
          return (
            <div key={k} style={{ position: "absolute", left: 360 - 30 + Math.cos(ang) * d, top: 360 - 30 + Math.sin(ang) * d, width: 60, height: 60, borderRadius: "50%", background: `linear-gradient(180deg, ${C.gold}, ${C.goldDeep})`, display: "grid", placeItems: "center", fontFamily: F.display, fontWeight: 900, fontSize: 30, color: "#5A3F12", opacity: q > 0 && q < 1 ? 1 : 0, transform: `scale(${1 - q * 0.6})` }}>₺</div>
          );
        })}
        <svg width="720" height="720" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx="360" cy="360" r={R} stroke="rgba(255,255,255,0.08)" strokeWidth="34" fill="none" />
          <circle cx="360" cy="360" r={R} stroke={C.green} strokeWidth="34" fill="none" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - p)} style={{ filter: `drop-shadow(0 0 22px ${C.green})` }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...label, color: C.green, fontSize: 34, letterSpacing: 10 }}>İADE</div>
          <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 190, color: C.ink, letterSpacing: -6, transform: `scale(${1 + done * 0.06})` }}>%{Math.round(p * 100)}</div>
        </div>
      </div>
    </Stage>
  );
};

// ── Sahne I: Yorum kutusu — SİGORTA yaz ────────────────────────────
const WORD = "SİGORTA";
const I_: React.FC<{ l: number; base: number }> = ({ l, base }) => {
  const t0 = s(35) - base - 2;
  const t1 = s(36) - base - 2;
  const n = Math.round(interpolate(l, [t0, t1], [0, WORD.length], clamp));
  const clickAt = s(36) - base + 6;
  const cx = interpolate(l, [t1 - 4, clickAt], [520, 836], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const cy = interpolate(l, [t1 - 4, clickAt], [760, 560], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const press = l >= clickAt && l < clickAt + 5 ? 0.9 : 1;
  const sent = sp(l, clickAt + 3, 12, 200);
  return (
    <Stage>
      <div style={{ ...glass, width: 900, padding: 48, position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 48, color: C.ink }}>Yorumlar</span>
          <span style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 30, color: C.mute }}>Temsili görünüm</span>
        </div>
        {/* gönderilen yorum */}
        <div style={{ height: mix(sent, 0, 150), overflow: "hidden", opacity: sent }}>
          <div style={{ marginTop: 34, display: "flex", gap: 22, alignItems: "center", transform: `translateY(${mix(sent, 40, 0)}px)` }}>
            <div style={{ width: 84, height: 84, borderRadius: "50%", background: `linear-gradient(135deg, ${C.blue}, #4B5BD7)` }} />
            <div>
              <div style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 28, color: C.mute }}>Sen · şimdi</div>
              <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: 56, color: C.gold, letterSpacing: 2 }}>{WORD}</div>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 38, display: "flex", gap: 22, alignItems: "center" }}>
          <div style={{ width: 84, height: 84, borderRadius: "50%", background: `linear-gradient(135deg, ${C.blue}, #4B5BD7)`, flexShrink: 0 }} />
          <div style={{ flex: 1, height: 110, borderRadius: 30, background: "rgba(255,255,255,0.06)", border: `2px solid ${n > 0 && sent < 0.5 ? C.gold : C.line}`, display: "flex", alignItems: "center", padding: "0 32px" }}>
            <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 56, color: sent > 0.5 ? C.mute : C.ink, letterSpacing: 2 }}>
              {sent > 0.5 ? "Yorum ekle…" : WORD.slice(0, n)}
            </span>
            {sent < 0.5 && <span style={{ width: 5, height: 60, background: C.gold, marginLeft: 6, opacity: Math.floor(l / 8) % 2 ? 1 : 0.2 }} />}
          </div>
          <div style={{ width: 110, height: 110, borderRadius: 30, background: n === WORD.length ? C.gold : "rgba(255,255,255,0.08)", display: "grid", placeItems: "center", transform: `scale(${press})`, flexShrink: 0 }}>
            <Send size={54} color={n === WORD.length ? "#1B1407" : C.mute} />
          </div>
        </div>
        <div style={{ position: "absolute", left: cx, top: cy, opacity: ramp(l, t1 - 6, t1), transform: `scale(${press})` }}>
          <Cursor size={78} />
        </div>
      </div>
    </Stage>
  );
};

// ── Sahne J: Rehber kartı ──────────────────────────────────────────
const J: React.FC<{ l: number; base: number }> = ({ l, base }) => {
  const checks = [s(39) - base, s(41) - base, s(42) - base];
  return (
    <Stage style={{ perspective: 1600 }}>
      <div style={{ ...glass, width: 860, padding: 56, transform: `rotateY(${mix(sp(l, 0, 18, 110), -30, 0)}deg)` }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "12px 24px", borderRadius: 99, background: `${C.gold}22`, border: `1px solid ${C.gold}66` }}>
          <Doc size={36} color={C.gold} />
          <span style={{ ...label, fontSize: 26 }}>Rehber</span>
        </div>
        <div style={{ marginTop: 30, fontFamily: F.display, fontWeight: 900, fontSize: 70, lineHeight: 1.05, color: C.ink, letterSpacing: -1.5 }}>
          Kredi hayat sigortası parasını geri alma
        </div>
        {checks.map((at, k) => {
          const p = sp(l, at, 12, 220);
          return (
            <div key={k} style={{ marginTop: k === 0 ? 46 : 22, display: "flex", alignItems: "center", gap: 24, opacity: mix(p, 0.3, 1) }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, border: `3px solid ${p > 0.5 ? C.green : C.line}`, background: p > 0.5 ? `${C.green}22` : "transparent", display: "grid", placeItems: "center" }}>
                <Check size={44} color={C.green} draw={p} />
              </div>
              <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 42, color: C.ink }}>Adım {k + 1}</span>
              <div style={{ flex: 1, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.1)" }} />
            </div>
          );
        })}
      </div>
    </Stage>
  );
};

// ── Sahne K: Bildirim + marka kapanışı ─────────────────────────────
const K: React.FC<{ l: number; d: number }> = ({ l, d }) => {
  const drop = sp(l, 4, 13, 180);
  const plane = ramp(l, 0, 22, (x) => x * x);
  const end = sp(l, d - 26, 14, 160);
  return (
    <Stage style={{ flexDirection: "column", gap: 70 }}>
      <div style={{ position: "absolute", left: mix(plane, 80, 1100), top: mix(plane, 820, 60), transform: `rotate(-20deg) scale(${1 - plane * 0.4})`, opacity: 1 - plane }}>
        <Send size={120} color={C.gold} />
      </div>
      <div style={{ ...glass, borderRadius: 40, width: 880, padding: "34px 40px", display: "flex", gap: 28, alignItems: "center", transform: `translateY(${mix(drop, -500, 0)}px)`, opacity: drop * (1 - end * 0.6) }}>
        <div style={{ width: 112, height: 112, borderRadius: 30, background: `linear-gradient(145deg, ${C.gold}, ${C.goldDeep})`, display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Scales size={66} color="#1B1407" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: 42, color: C.ink }}>Hukuk Notu</span>
            <span style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 28, color: C.mute }}>şimdi</span>
          </div>
          <div style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 20px", borderRadius: 16, background: "rgba(255,255,255,0.07)" }}>
            <Doc size={34} color={C.gold} />
            <span style={{ fontFamily: F.ui, fontWeight: 600, fontSize: 32, color: C.ink }}>Rehber</span>
            <Check size={34} color={C.green} draw={ramp(l, 16, 26)} />
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: end, transform: `scale(${mix(end, 0.8, 1)})` }}>
        <Scales size={130} color={C.gold} stroke={1.6} />
        <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 96, letterSpacing: 14, color: C.ink }}>HUKUK NOTU</span>
      </div>
    </Stage>
  );
};

// ── Kompozisyon ────────────────────────────────────────────────────
const scenes = [
  { from: 0, to: s(3), accent: C.gold },
  { from: s(3), to: s(7), accent: C.red },
  { from: s(7), to: s(9), accent: C.gold },
  { from: s(9), to: s(14), accent: C.red },
  { from: s(14), to: s(20), accent: C.blue },
  { from: s(20), to: s(26), accent: C.gold },
  { from: s(26), to: s(29), accent: C.red },
  { from: s(29), to: s(34), accent: C.green },
  { from: s(34), to: s(37), accent: C.gold },
  { from: s(37), to: s(43), accent: C.gold },
  { from: s(43), to: VID_003_DURATION, accent: C.gold },
];

const capColor = (i: number) => {
  if ([5, 6].includes(i)) return C.gold;
  if ([12, 13, 16, 27].includes(i)) return C.red;
  if ([31, 32, 33].includes(i)) return C.green;
  if ([35, 43].includes(i)) return C.gold;
  return undefined;
};

const cues: Cue[] = [
  ...scenes.slice(1).map((sc) => ({ at: sc.from - 6, name: "whoosh", vol: 0.55 })),
  { at: s(2) + 6, name: "pop" },
  { at: s(3) + 2, name: "paper", vol: 0.7 },
  ...Array.from({ length: 6 }).map((_, k) => ({ at: s(5) - 4 + k * 5, name: "coin", vol: 0.35 })),
  { at: s(12) - 3, name: "pop", vol: 0.8 },
  { at: s(13), name: "thud" },
  { at: s(17) - 2, name: "alert", vol: 0.6 },
  { at: s(18) - 2, name: "paper", vol: 0.9 },
  { at: s(20), name: "pop", vol: 0.7 },
  { at: s(23) + 4, name: "alert", vol: 0.5 },
  { at: s(25), name: "pop", vol: 0.7 },
  { at: s(27), name: "thud" },
  { at: s(29), name: "riser", vol: 0.5 },
  { at: s(32) + 4, name: "chime" },
  ...Array.from({ length: WORD.length }).map((_, k) => ({ at: s(35) - 2 + Math.round(((s(36) - s(35)) / WORD.length) * k), name: "tick", vol: 0.8 })),
  { at: s(36) + 6, name: "click" },
  { at: s(36) + 9, name: "pop", vol: 0.6 },
  { at: s(39), name: "pop", vol: 0.5 },
  { at: s(41), name: "pop", vol: 0.5 },
  { at: s(42), name: "pop", vol: 0.5 },
  { at: s(43) + 4, name: "whoosh_down", vol: 0.6 },
  { at: s(43) + 16, name: "chime", vol: 0.7 },
];

export const VID_003: React.FC = () => {
  const f = useCurrentFrame();
  const cur = scenes.find((sc) => f >= sc.from && f < sc.to) ?? scenes[scenes.length - 1];
  const hideCaps = (f >= s(9) && f < s(14)) || f >= T.total + 4;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Background accent={cur.accent} />
      <Scene from={scenes[0].from} to={scenes[0].to}>{(l) => <A l={l} />}</Scene>
      <Scene from={scenes[1].from} to={scenes[1].to}>{(l) => <B l={l} />}</Scene>
      <Scene from={scenes[2].from} to={scenes[2].to}>{(l) => <Cs l={l} />}</Scene>
      <Scene from={scenes[3].from} to={scenes[3].to}>{(l) => <D l={l} base={scenes[3].from} />}</Scene>
      <Scene from={scenes[4].from} to={scenes[4].to}>{(l) => <E l={l} base={scenes[4].from} />}</Scene>
      <Scene from={scenes[5].from} to={scenes[5].to}>{(l) => <F_ l={l} base={scenes[5].from} />}</Scene>
      <Scene from={scenes[6].from} to={scenes[6].to}>{(l) => <G l={l} base={scenes[6].from} />}</Scene>
      <Scene from={scenes[7].from} to={scenes[7].to}>{(l) => <Hs l={l} base={scenes[7].from} />}</Scene>
      <Scene from={scenes[8].from} to={scenes[8].to}>{(l) => <I_ l={l} base={scenes[8].from} />}</Scene>
      <Scene from={scenes[9].from} to={scenes[9].to}>{(l) => <J l={l} base={scenes[9].from} />}</Scene>
      <Scene from={scenes[10].from} to={scenes[10].to} exit={0}>{(l, d) => <K l={l} d={d} />}</Scene>
      {!hideCaps && <Captions words={T.words} color={capColor} />}
      <Chrome total={VID_003_DURATION} />
      <Audio src={staticFile("audio/kisa/VID_003_kisa.mp3")} />
      <Sfx cues={cues} />
    </AbsoluteFill>
  );
};
