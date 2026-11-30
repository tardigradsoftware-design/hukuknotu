import React from "react";

type P = { size?: number; color?: string; stroke?: number; draw?: number };
// draw: 0..1 çizim ilerlemesi (stroke-dash animasyonu)
const dash = (draw = 1, len = 400) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - draw) });

export const Scales: React.FC<P> = ({ size = 40, color = "#fff", stroke = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18M7 21h10M4 7h16M12 4.5 4 7l-2.5 6a3.5 3.5 0 0 0 5 0L4 7m16 0 2.5 6a3.5 3.5 0 0 1-5 0L20 7" />
  </svg>
);

export const Bank: React.FC<P> = ({ size = 120, color = "#fff", stroke = 1.6, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path style={dash(draw, 120)} d="M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18" />
  </svg>
);

export const Shield: React.FC<P> = ({ size = 120, color = "#fff", stroke = 1.6, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path style={dash(draw, 80)} d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
    <path style={dash(draw, 40)} d="M12 15.5s-3.2-2-3.2-4.2a1.8 1.8 0 0 1 3.2-1.1 1.8 1.8 0 0 1 3.2 1.1c0 2.2-3.2 4.2-3.2 4.2Z" />
  </svg>
);

export const Phone: React.FC<P> = ({ size = 120, color = "#fff", stroke = 1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
    <path d="M10.5 18.5h3" />
  </svg>
);

export const Check: React.FC<P> = ({ size = 60, color = "#fff", stroke = 3, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path style={dash(draw, 30)} d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const Cross: React.FC<P> = ({ size = 60, color = "#fff", stroke = 3, draw = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round">
    <path style={dash(Math.min(1, draw * 2), 25)} d="M6 6l12 12" />
    <path style={dash(Math.max(0, draw * 2 - 1), 25)} d="M18 6 6 18" />
  </svg>
);

export const Send: React.FC<P> = ({ size = 60, color = "#fff", stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" />
  </svg>
);

export const Doc: React.FC<P> = ({ size = 60, color = "#fff", stroke = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);

export const Cursor: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M5 3l14 8-6 1.5L10 19 5 3Z" fill="#fff" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);
