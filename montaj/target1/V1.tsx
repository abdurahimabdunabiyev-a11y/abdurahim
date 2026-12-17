// Xitoy safari — 10 kishi. Javohir v6/v7 uslubi (foydalanuvchi tasdiqlagan): Inter, harflar to'q sariq nur bilan yonadi,
// kichik qator kulrangdan oqqa, to'q sariq pill, 50/50 da chiziq ustida karamel plashka. Matn yuzga tushmaydi (top >= 1080).
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

for (const w of ["400", "500", "600"]) loadFont({ family: "Inter", url: staticFile("Inter.woff2"), weight: w });
export const FPS = 30;
export const TOTAL = 36.2;
const W = 1080, H = 1920, HALF = 960;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.25, 0.1, 0.25, 1);
const smooth = Easing.bezier(0.33, 1, 0.68, 1);
const SH = "0 2px 12px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.35)";
const f = (s: number) => Math.round(s * FPS);
const seq = (s: number, e: number) => ({ from: f(s), durationInFrames: Math.max(1, f(e) - f(s)) });

// ================= Vaqt chizig'i =================
// 50/50: pastda B-roll, tepada spiker
const SPLITS: { s: number; e: number; clips: { src: string; s: number; e: number; trim?: number }[] }[] = [
  { s: 9.44, e: 12.8, clips: [{ src: "h68.mp4", s: 9.44, e: 11.1, trim: 1.5 }, { src: "h69.mp4", s: 11.1, e: 12.8, trim: 0.5 }] },
  { s: 20.0, e: 24.5, clips: [{ src: "h28000.mp4", s: 20.0, e: 22.3, trim: 0.5 }, { src: "h20806.mp4", s: 22.3, e: 24.5, trim: 1 }] },
];
// To'liq ekran B-roll
const FULL: { src: string; s: number; e: number; trim?: number; dim?: number; top?: boolean }[] = [
  { src: "b20107.mp4", s: 1.72, e: 4.3, trim: 1, dim: 0.2 },
  { src: "bar1.mp4", s: 14.6, e: 17.2, top: true },
  { src: "b4204.mp4", s: 26.4, e: 27.3, trim: 2, dim: 0.25 },
  { src: "b4196.mp4", s: 27.3, e: 27.95, trim: 3, dim: 0.25 },
  { src: "b48802.mp4", s: 27.95, e: 28.75, trim: 3, dim: 0.25 },
];
// Kamera zoom nuqtalari
const SHOTS = [0, 4.3, 8.18, 12.84, 17.24, 24.52, 28.75, 30.58, 33.26];

const splitAmt = (t: number) => {
  for (const sp of SPLITS) {
    if (t >= sp.s - 0.01 && t <= sp.e) {
      const i = interpolate(t, [sp.s, sp.s + 0.28], [0, 1], { ...clamp, easing: smooth });
      const o = interpolate(t, [sp.e - 0.24, sp.e], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
      return Math.min(i, o);
    }
  }
  return 0;
};
const zoomAt = (t: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1]) i++;
  const end = i + 1 < SHOTS.length ? SHOTS[i + 1] : TOTAL;
  const base = (k: number) => (k % 2 === 0 ? 1.0 : 1.13);
  const p = (t - SHOTS[i]) / Math.max(end - SHOTS[i], 0.01);
  const drift = base(i) + 0.03 * p;
  const from = i === 0 ? 1.12 : base(i - 1) + 0.03;
  const b = interpolate(t - SHOTS[i], [0, i === 0 ? 0.6 : 0.32], [0, 1], { ...clamp, easing: smooth });
  return from + (drift - from) * b;
};

const Speaker: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const s = splitAmt(t);
  const z = zoomAt(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translateY(${-300 * s}px) scale(${z})`, transformOrigin: "50% 32%" }}>
        <Video src={staticFile("speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Clip: React.FC<{ src: string; trim?: number; dur: number; h: number }> = ({ src, trim = 0, dur, h }) => {
  const fr = useCurrentFrame();
  const sc = interpolate(fr, [0, dur], [1.1, 1.0], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Video src={staticFile(src)} muted trimBefore={f(trim)} objectFit="cover" style={{ width: W, height: h, transform: `scale(${sc})` }} />
    </AbsoluteFill>
  );
};

const SplitPanel: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const s = splitAmt(t);
  if (s <= 0) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: HALF, width: W, height: HALF, overflow: "hidden", background: "#0d0d0d", clipPath: `inset(${(1 - s) * 100}% 0 0 0)` }}>
        {SPLITS.flatMap((sp) => sp.clips).map((c, i) => (
          <Sequence key={i} {...seq(c.s, c.e)} layout="none">
            <div style={{ position: "absolute", inset: 0 }}><Clip src={c.src} trim={c.trim} dur={f(c.e - c.s)} h={HALF} /></div>
          </Sequence>
        ))}
      </div>
      <div style={{ position: "absolute", top: HALF - 2, left: (W * (1 - s)) / 2, width: W * s, height: 4, background: "linear-gradient(90deg,#FFB25E,#F57F17)" }} />
    </>
  );
};

const FullBroll: React.FC<{ c: (typeof FULL)[number] }> = ({ c }) => {
  const fr = useCurrentFrame();
  const d = f(c.e - c.s);
  const sc = interpolate(fr, [0, d], [1.12, 1.0], { ...clamp, easing: Easing.out(Easing.quad) });
  const flash = interpolate(fr, [0, 3], [0.35, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Video src={staticFile(c.src)} muted trimBefore={f(c.trim ?? 0)} objectFit="cover" style={{ width: W, height: H, transform: `scale(${sc})` }} />
      <AbsoluteFill style={{ background: c.top ? "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 30%, rgba(0,0,0,0) 45%)" : `linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,${c.dim ?? 0.2}) 50%, rgba(0,0,0,0) 75%)` }} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

// ================= Matn komponentlari (Javohir v6 uslubi) =================
const GlowLetter: React.FC<{ ch: string; d: number }> = ({ ch, d }) => {
  const fr = useCurrentFrame() - d;
  const o = interpolate(fr, [0, 3], [0, 1], { ...clamp, easing: ease });
  const c = interpolate(fr, [2, 12], [0, 1], { ...clamp, easing: ease });
  const g = 1 - c;
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", opacity: o, color: interpolateColors(c, [0, 1], ["#FFB347", "#FFFFFF"]),
      filter: `blur(${(1 - o) * 6 + g * 1.2}px)`,
      textShadow: `0 0 ${18 * g}px rgba(255,150,40,${0.95 * g}), 0 0 ${40 * g}px rgba(255,120,20,${0.6 * g}), ${SH}` }}>{ch}</span>
  );
};
const GlowWord: React.FC<{ text: string; size: number; d: number }> = ({ text, size, d }) => {
  const chars = [...text];
  const step = Math.min(1.6, 12 / Math.max(chars.length, 1));
  return (
    <div style={{ fontFamily: "Inter", fontWeight: 500, fontSize: size, letterSpacing: "-0.045em", wordSpacing: "0.18em", lineHeight: 1.0 }}>
      {chars.map((ch, i) => ch === " " ? <span key={i} style={{ display: "inline-block", width: "0.32em" }} /> : <GlowLetter key={i} ch={ch} d={d + i * step} />)}
    </div>
  );
};
const FadeWord: React.FC<{ t: string; d: number }> = ({ t, d }) => {
  const fr = useCurrentFrame() - d;
  const o = interpolate(fr, [0, 3], [0, 1], clamp);
  const c = interpolate(fr, [2, 7], [0, 1], { ...clamp, easing: ease });
  return <span style={{ display: "inline-block", margin: "0 0.12em", opacity: o, color: interpolateColors(c, [0, 1], ["rgba(255,255,255,0.45)", "#FFFFFF"]) }}>{t}</span>;
};
type WT = [string, number];
const Line: React.FC<{ words: WT[]; base: number; size: number }> = ({ words, base, size }) => (
  <div style={{ fontFamily: "Inter", fontWeight: 500, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.15, textShadow: SH, maxWidth: 940, margin: "0 auto" }}>
    {words.map(([t, a], i) => <FadeWord key={i} t={t} d={(a - base) * FPS} />)}
  </div>
);
const Pill: React.FC<{ t: string; d: number; size?: number }> = ({ t, d, size = 40 }) => {
  const fr = useCurrentFrame() - d;
  const p = interpolate(fr, [0, 5], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.3, 1.15) });
  const o = interpolate(fr, [0, 2], [0, 1], clamp);
  return (
    <span style={{ display: "inline-block", padding: `${size * 0.22}px ${size * 0.6}px ${size * 0.28}px`, borderRadius: size * 0.42,
      background: "linear-gradient(180deg, #FFB25E 0%, #F57F17 100%)", color: "white", fontFamily: "Inter", fontWeight: 500,
      fontSize: size, letterSpacing: "-0.02em", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), 0 6px 18px rgba(0,0,0,0.25)",
      opacity: o, transform: `scale(${0.45 + 0.55 * p})`, margin: "0 8px" }}>{t}</span>
  );
};

type Block = { s: number; e: number; top?: number; tag?: [string, number]; big?: [string, number]; sub?: WT[]; line?: WT[]; pills?: [string, number][]; after?: [string, number] };
const bigSize = (t: string) => Math.min(170, Math.floor((W * 0.86) / (0.56 * t.length)));
const BlockView: React.FC<{ b: Block }> = ({ b }) => {
  const dur = f(b.e - b.s);
  const out = interpolate(useCurrentFrame(), [dur - 4, dur], [1, 0], clamp);
  const d = (x: number) => (x - b.s) * FPS;
  return (
    <div style={{ position: "absolute", top: b.top ?? (b.big ? 1090 : 1190), width: W, textAlign: "center", opacity: out }}>
      {b.tag ? <div style={{ marginBottom: 10 }}><Pill t={b.tag[0]} d={d(b.tag[1])} size={32} /></div> : null}
      {b.line ? <div style={{ marginBottom: b.big ? 6 : 0 }}><Line words={b.line} base={b.s} size={b.big ? 42 : 56} /></div> : null}
      {b.big ? <GlowWord text={b.big[0]} size={bigSize(b.big[0])} d={d(b.big[1])} /> : null}
      {b.sub ? <div style={{ marginTop: 8 }}><Line words={b.sub} base={b.s} size={42} /></div> : null}
      {b.pills ? <div style={{ marginTop: 18 }}>{b.pills.map(([t, a], i) => <Pill key={i} t={t} d={d(a)} size={50} />)}</div> : null}
      {b.after ? <div style={{ marginTop: 16 }}><Pill t={b.after[0]} d={d(b.after[1])} size={44} /></div> : null}
    </div>
  );
};

// 50/50 chizig'i ustidagi karamel plashka (v7)
const SeamCap: React.FC<{ t: string; dur: number }> = ({ t, dur }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [0, 5], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.3, 1.1) });
  const out = interpolate(fr, [dur - 3, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: HALF - 40, width: W, display: "flex", justifyContent: "center", opacity: Math.min(p * 1.5, 1) * out }}>
      <div style={{ height: 80, display: "flex", alignItems: "center", padding: "0 28px", borderRadius: 6,
        background: "linear-gradient(180deg, #C99559 0%, #B47C40 100%)", border: "2px solid rgba(255,225,180,0.55)",
        boxShadow: "0 6px 18px rgba(0,0,0,0.3)", color: "white", fontFamily: "Inter", fontWeight: 500, fontSize: 44, letterSpacing: "-0.02em",
        transform: `scale(${0.92 + 0.08 * p})` }}>{t}</div>
    </div>
  );
};

export const SEAMS: [number, number, string][] = [
  [9.5, 11.1, "Premium Solar’ga murojaat qilib"],
  [11.14, 12.75, "1 dona panel olsangiz ham"],
  [20.0, 20.84, "yanvar oyida"],
  [20.86, 22.3, "Premium Solar bilan birga"],
  [22.34, 24.45, "Xitoyga tekin borasiz"],
];

export const BLOCKS: Block[] = [
  { s: 0.0, e: 1.7, big: ["1 dona panel", 0.05], sub: [["sotib", 1.18], ["olib", 1.34]] },
  { s: 1.72, e: 4.3, top: 820, big: ["Xitoyga tekin", 1.74], sub: [["borish", 2.58], ["mumkinligini", 3.12], ["bilarmidingiz?", 3.56]] },
  { s: 4.32, e: 5.56, line: [["Aynan", 4.32], ["shu", 4.92], ["imkoniyatni", 5.18]] },
  { s: 5.56, e: 8.15, big: ["Premium Solar", 5.58], sub: [["o‘z", 6.84], ["mijozlariga", 7.08], ["beryapti", 7.7]] },
  { s: 8.18, e: 9.44, line: [["Buning", 8.18], ["uchun", 8.6]], big: ["nima qilish kerak?", 8.9] },
  { s: 12.84, e: 14.6, line: [["Ismingiz", 13.28], ["va", 13.7], ["telefon", 13.78], ["raqamingiz", 14.0]] },
  { s: 14.6, e: 15.9, top: 300, big: ["baraban", 14.8], sub: [["ichiga", 15.16], ["solinadi", 15.38]] },
  { s: 15.9, e: 17.2, top: 300, tag: ["dekabr oxirida", 15.9], big: ["o‘yin o‘ynaladi", 16.4] },
  { s: 17.24, e: 20.0, line: [["O‘yinda", 17.24], ["ismingiz", 18.46], ["chiqib", 19.38], ["qolsa", 19.7]] },
  { s: 24.52, e: 26.4, line: [["Barcha", 25.08]], big: ["xarajatlarni", 25.56] },
  { s: 26.4, e: 27.3, top: 820, pills: [["aviabilet", 26.46]] },
  { s: 27.3, e: 27.95, top: 820, pills: [["mehmonxona", 27.34]] },
  { s: 27.95, e: 28.75, top: 820, pills: [["yeb-ichish", 27.96]] },
  { s: 28.75, e: 30.55, line: [["Premium", 28.76], ["Solar", 28.94]], big: ["qoplab beradi", 29.76] },
  { s: 30.58, e: 33.24, top: 1010, line: [["pastdagi", 31.52], ["havola", 32.0], ["orqali", 32.3]], after: ["raqamingizni qoldiring ↓", 32.68] },
  { s: 33.26, e: TOTAL, top: 1010, line: [["Menejerlarimiz", 33.66], ["batafsil", 34.42], ["ma’lumot", 34.9], ["berishadi", 35.22]], after: ["@premiumsolar.uz", 34.0] },
];

export const V1: React.FC = () => {
  const { fps } = useVideoConfig();
  void fps;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Speaker />
      <SplitPanel />
      {FULL.map((c, i) => <Sequence key={`f${i}`} name={`B-roll ${c.src}`} {...seq(c.s, c.e)}><FullBroll c={c} /></Sequence>)}
      {SEAMS.map(([a, b, t], i) => <Sequence key={`s${i}`} name={t} {...seq(a, b)} layout="none"><SeamCap t={t} dur={f(b - a)} /></Sequence>)}
      {BLOCKS.map((b, i) => <Sequence key={`b${i}`} name={`Blok ${i + 1}`} {...seq(b.s, b.e)} layout="none"><BlockView b={b} /></Sequence>)}
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
