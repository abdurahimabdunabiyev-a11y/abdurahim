// Silliq montaj komponentlari (Remotion). Hamma harakat bitta egri chiziqlar to'plamidan: keskin "pop" yo'q.
import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// asosiy egrilar: kirish — expo-out (tez boshlanib yumshoq to'xtaydi), o'tish — sine in-out, chiqish — quad-in
export const E_IN = Easing.bezier(0.16, 1, 0.3, 1);
export const E_MOVE = Easing.bezier(0.45, 0, 0.55, 1);
export const E_OUT = Easing.bezier(0.5, 0, 0.75, 0);
export const ease = (f: number, a: number, n: number, e = E_IN) => interpolate(f, [a, a + n], [0, 1], { ...clamp, easing: e });

// Sahna kirishi/chiqishi: zoom + blur + shaffoflik birga. Qattiq kesish o'rniga 7 kadr kirish, 5 kadr chiqish.
export const SmoothScene: React.FC<{ dur: number; inF?: number; outF?: number; from?: number; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ dur, inF = 7, outF = 5, from = 1.14, children, style }) => {
    const f = useCurrentFrame(); const { fps } = useVideoConfig(); const end = dur * fps;
    const a = ease(f, 0, inF); const b = interpolate(f, [end - outF, end], [0, 1], { ...clamp, easing: E_OUT });
    const s = from - (from - 1) * a + 0.04 * b; const blur = (1 - a) * 14 + b * 10;
    return <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: Math.min(a * 1.4, 1) * (1 - b),
      transform: `scale(${s})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, ...style }}>{children}</div>;
  };

// Virtual kamera: har kesimda 0.06 yaqindan 0.45 s da yumshoq orqaga chiqadi, keyin juda sekin drift — hech qachon to'xtamaydi.
export const cameraZoom = (t: number, cuts: number[], total: number, settle = 0.45, kick = 0.06) => {
  let i = 0; cuts.forEach((c, k) => { if (t >= c - 1e-3) i = k; });
  const c0 = cuts[i], c1 = cuts[i + 1] ?? total; const base = i % 2 ? 1.07 : 1.0;
  const k = interpolate(t - c0, [0, settle], [kick, 0], { ...clamp, easing: E_IN });
  return base + k + 0.035 * Math.min(1, (t - c0) / Math.max(1, c1 - c0));
};

// So'z kirishi: pastdan 18px, blur 8→0, scale 0.92→1, 7 kadr. Turganda 1→1.03 sekin o'sadi. Chiqish 5 kadr blur bilan.
export const softIn = (f: number, L: number, n = 7) => { const q = ease(f, L, n);
  return { opacity: q, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined, transform: `translateY(${(1 - q) * 18}px) scale(${0.92 + 0.08 * q})` } as React.CSSProperties; };
export const softOut = (f: number, end: number, n = 5) => { const q = interpolate(f, [end - n, end], [0, 1], { ...clamp, easing: E_OUT });
  return { opacity: 1 - q, filter: q > 0.01 ? `blur(${q * 8}px)` : undefined } as React.CSSProperties; };
// Quti/teg kirishi: overshoot yo'q, 0.85→1 + blur, 8 kadr
export const boxIn = (f: number, L: number, n = 8) => { const q = ease(f, L, n);
  return { opacity: q, transform: `scale(${0.85 + 0.15 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 6}px)` : undefined } as React.CSSProperties; };
