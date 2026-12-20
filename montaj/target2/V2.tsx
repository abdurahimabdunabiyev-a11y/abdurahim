// Yangi yil — Xitoy safari (IMG_9125). Javohir v6/v7 uslubi (foydalanuvchi tasdiqlagan): Inter, harflar to'q sariq nur bilan yonadi,
// kichik qator kulrangdan oqqa, to'q sariq pill, 50/50 da chiziq ustida karamel plashka. Matn yuzga tushmaydi (top >= 1080).
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

for (const w of ["400", "500", "600"]) loadFont({ family: "Inter", url: staticFile("Inter.woff2"), weight: w });
export const FPS = 30;
export const TOTAL = 36.9;
const W = 1080, H = 1920, HALF = 960;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.25, 0.1, 0.25, 1);
const smooth = Easing.bezier(0.33, 1, 0.68, 1);
const SH = "0 2px 12px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.35)";
const f = (s: number) => Math.round(s * FPS);
const seq = (s: number, e: number) => ({ from: f(s), durationInFrames: Math.max(1, f(e) - f(s)) });

// ================= Vaqt chizig'i =================
const SPLITS: { s: number; e: number; clips: { src: string; s: number; e: number; trim?: number }[] }[] = [
  { s: 10.16, e: 14.86, clips: [{ src: "v_arm.mp4", s: 10.16, e: 12.4 }, { src: "v_fac.mp4", s: 12.4, e: 14.86 }] },
  { s: 21.44, e: 25.6, clips: [{ src: "v_plane.mp4", s: 21.44, e: 22.86, trim: 1.2 }, { src: "v_hotel.mp4", s: 22.86, e: 24.12 }, { src: "v_food2.mp4", s: 24.12, e: 25.6 }] },
];
const FULL: { src: string; s: number; e: number; trim?: number; dim?: number; top?: boolean }[] = [
  { src: "v_fw.mp4", s: 2.52, e: 4.37, dim: 0.25 },
  { src: "v_men.mp4", s: 4.37, e: 5.3, top: true },
  { src: "v_pcb.mp4", s: 14.88, e: 16.3, dim: 0.3 },
  { src: "v_cell.mp4", s: 16.3, e: 17.74, dim: 0.3 },
  { src: "v_sh.mp4", s: 18.78, e: 20.28, dim: 0.25 },
  { src: "v_tow.mp4", s: 20.28, e: 21.42, dim: 0.25 },
  { src: "v_suit2.mp4", s: 25.72, e: 27.36, trim: 0.3, dim: 0.3 },
  { src: "bar1.mp4", s: 30.8, e: 32.14, top: true },
];
// Yaqin/uzoq: [vaqt, zoom]. Manbadagi kino (0–4.37) va tog' (5.30–7.82) kadrlariga zoom yo'q.
const ZS: [number, number][] = [[0, 1], [4.37, 1.34], [5.3, 1], [7.82, 1], [8.74, 1.32], [10.16, 1], [17.76, 1.36], [27.38, 1], [29.14, 1.34], [32.16, 1], [34.54, 1.14]];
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
// Silliq yaqin/uzoq: har nuqtada 0.7 s davomida yumshoq o'tish + sekin drift.
const zRaw = (i: number) => ZS[i][1];
const zoomAt = (t: number) => {
  if (t < 4.37 || (t >= 5.3 && t < 7.82)) return 1; // manbadagi kino/tog' kadrlari
  let i = 0;
  while (i + 1 < ZS.length && t >= ZS[i + 1][0]) i++;
  const t0 = ZS[i][0];
  const end = i + 1 < ZS.length ? ZS[i + 1][0] : TOTAL;
  const drift = 0.025 * ((t - t0) / Math.max(end - t0, 0.01));
  const prev = i > 0 ? zRaw(i - 1) + 0.025 : zRaw(i);
  const hard = t0 === 4.37 || t0 === 7.82; // kesimdan keyin darrov
  const b = hard ? 1 : interpolate(t - t0, [0, 0.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return prev + (zRaw(i) + drift - prev) * b;
};

const Speaker: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const s = splitAmt(t);
  const z = zoomAt(t);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translateY(${-300 * s}px) scale(${z})`, transformOrigin: "50% 32%" }}>
        <Video src={staticFile("speaker2.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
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
  [10.16, 11.76, "Xitoyning gigant zavodlari"],
  [11.78, 12.4, "LONGi"],
  [12.42, 12.88, "Deye"],
  [12.9, 14.8, "Ronma"],
  [21.44, 22.86, "barcha xarajatlarni"],
  [22.88, 24.12, "Premium Solar"],
  [24.14, 25.55, "o‘zi qoplab beradi"],
];

export const BLOCKS: Block[] = [
  { s: 2.52, e: 4.37, top: 820, line: [["yangi", 2.52], ["yil", 3.06], ["munosabati", 3.24], ["bilan", 3.8]] },
  { s: 4.37, e: 5.3, top: 300, line: [["o‘zining", 4.37]], big: ["10 ta mijozini", 4.62] },
  { s: 5.3, e: 7.8, top: 820, big: ["Xitoyga", 6.12], sub: [["olib", 6.84], ["ketadi", 7.08]] },
  { s: 7.82, e: 10.1, line: [["Xitoyda", 7.84], ["siz", 8.08], ["Premium", 8.24], ["Solar", 8.52], ["bilan", 8.74]], big: ["nima qilasiz?", 9.46] },
  { s: 14.88, e: 17.74, top: 820, big: ["0 dan 100 gacha", 15.38], sub: [["ishlab", 16.22], ["chiqarishini", 16.52], ["ko‘ramiz", 17.24]] },
  { s: 17.76, e: 18.76, line: [["va", 17.76], ["undan", 18.1], ["tashqari", 18.32]] },
  { s: 18.78, e: 21.42, top: 820, line: [["Xitoyning", 18.8]], big: ["chiroyli shaharlari", 19.32] },
  { s: 25.72, e: 27.36, top: 820, big: ["Chamadon yig‘ish", 25.76], sub: [["vaqti", 26.74], ["keldi", 27.0]] },
  { s: 27.38, e: 29.12, line: [["Premium", 27.38], ["Solar’ga", 27.76], ["murojaat", 28.52], ["qilib", 28.88]] },
  { s: 29.14, e: 30.78, line: [["quyosh", 29.76], ["panel", 29.9], ["xarid", 30.28], ["qiling", 30.5]], big: ["1 dona bo‘lsa ham", 29.14] },
  { s: 30.8, e: 32.14, top: 300, big: ["o‘yinda", 31.16], sub: [["ishtirok", 31.46], ["eting", 31.8]] },
  { s: 32.16, e: 34.52, top: 1010, line: [["pastdagi", 32.16], ["havola", 32.8], ["orqali", 33.1]], after: ["raqamingizni qoldiring ↓", 33.5] },
  { s: 34.54, e: TOTAL, top: 1010, line: [["Menejerlarimiz", 34.54], ["batafsil", 35.4], ["ma’lumot", 35.74], ["berishadi", 36.1]], after: ["@premiumsolar.uz", 35.2] },
];

export const V2: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Speaker />
    <SplitPanel />
    {FULL.map((c, i) => <Sequence key={`f${i}`} name={`B-roll ${c.src}`} {...seq(c.s, c.e)}><FullBroll c={c} /></Sequence>)}
    {SEAMS.map(([a, b, t], i) => <Sequence key={`s${i}`} name={t} {...seq(a, b)} layout="none"><SeamCap t={t} dur={f(b - a)} /></Sequence>)}
    {BLOCKS.map((b, i) => <Sequence key={`b${i}`} name={`Blok ${i + 1}`} {...seq(b.s, b.e)} layout="none"><BlockView b={b} /></Sequence>)}
    <Audio src={staticFile("mix2.wav")} />
  </AbsoluteFill>
);
