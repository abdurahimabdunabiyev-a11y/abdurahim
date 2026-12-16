// Xitoy safari — 10 kishi. Javohir v6/v7 uslubi (foydalanuvchi tasdiqlagan): Inter, harflar to'q sariq nur bilan yonadi,
// kichik qator kulrangdan oqqa, to'q sariq pill, 50/50 da chiziq ustida karamel plashka. Matn yuzga tushmaydi (top >= 1080).
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import cutsData from "../cuts.json";

for (const w of ["400", "500", "600"]) loadFont({ family: "Inter", url: staticFile("InterVar.ttf"), weight: w });
export const FPS = 30;
export const TOTAL = cutsData.total;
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
  { s: 7.73, e: 11.26, clips: [{ src: "b28000.mp4", s: 7.73, e: 11.26, trim: 0.5 }] },
  { s: 13.3, e: 18.42, clips: [{ src: "own68.mp4", s: 13.3, e: 15.95, trim: 2.5 }, { src: "own69.mp4", s: 15.95, e: 18.42, trim: 1.0 }] },
  { s: 31.3, e: 35.7, clips: [{ src: "b4204.mp4", s: 31.3, e: 33.5 }, { src: "b20806.mp4", s: 33.5, e: 35.7, trim: 1 }] },
];
// To'liq ekran B-roll
const FULL: { src: string; s: number; e: number; trim?: number; dim?: number }[] = [
  { src: "b20107.mp4", s: 3.27, e: 4.62, trim: 1, dim: 0.15 },
  { src: "b47257.mp4", s: 38.54, e: 42.7, dim: 0.25 },
  { src: "b46623.mp4", s: 42.7, e: 45.52, trim: 2, dim: 0.25 },
  { src: "b31089.mp4", s: 45.52, e: 46.75, trim: 2, dim: 0.2 },
  { src: "b4108.mp4", s: 46.75, e: 48.0, trim: 1, dim: 0.25 },
];
// Kamera zoom nuqtalari (kesishlar + uzun gaplar ichidagi urg'u)
const SHOTS = [...cutsData.cuts, 20.8, 24.9, 28.6, 50.4].sort((a, b) => a - b);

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
  const z = zoomAt(t) * (1 - 0.06 * s);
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
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,${c.dim ?? 0.2}) 50%, rgba(0,0,0,0) 75%)` }} />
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
  [7.95, 9.95, "avval va’da qilganimizdek"],
  [9.97, 11.2, "5 kishini Xitoyga"],
  [13.55, 15.93, "5 tasi — eng ko‘p panel olgan mijoz"],
  [15.97, 18.35, "5 tasi — 1 dona olgan mijoz"],
  [31.4, 32.72, "yanvar boshida"],
  [32.74, 34.3, "Premium Solar bilan birga"],
  [34.32, 35.62, "Xitoyga yo‘l olasiz"],
];

export const BLOCKS: Block[] = [
  // hook
  { s: 0.15, e: 1.9, big: ["2027", 0.3], sub: [["yilni", 0.98], ["boshlayotib", 1.66]] },
  { s: 1.92, e: 3.27, line: [["ham", 2.24]], big: ["malaka oshirib", 2.44] },
  { s: 3.27, e: 4.62, top: 820, line: [["ham", 3.14]], big: ["Xitoyda", 3.32], sub: [["dam", 3.7], ["olishni", 3.94], ["istaysizmi?", 4.12]] },
  // imkoniyat
  { s: 4.65, e: 5.86, line: [["Aynan", 4.82], ["shu", 5.22], ["imkoniyatni", 5.36]] },
  { s: 5.86, e: 7.72, big: ["Premium Solar", 5.88], sub: [["sizlarga", 7.22], ["beradi", 7.52]] },
  // 10 kishi
  { s: 11.28, e: 12.45, line: [["Hozir", 11.56], ["bu", 11.92], ["imkoniyat", 12.02]] },
  { s: 12.45, e: 13.3, big: ["10 kishiga", 12.5], after: ["yetdi", 13.12] },
  // buning uchun
  { s: 18.44, e: 20.8, line: [["Buning", 18.68], ["uchun", 18.88], ["Premium", 19.14], ["Solar’ga", 19.38], ["murojaat", 20.2], ["qilib", 20.52]] },
  { s: 20.8, e: 22.3, big: ["1 dona", 20.82], sub: [["bo‘lsa", 21.14], ["ham", 21.3], ["panel", 21.52], ["olsangiz", 21.92]] },
  { s: 22.3, e: 24.9, line: [["ismingiz", 22.6], ["va", 23.12], ["telefon", 23.28], ["raqamingiz", 23.46], ["yozilib", 24.2]] },
  { s: 24.9, e: 26.18, big: ["baraban", 25.1], sub: [["ichiga", 25.64], ["solinadi", 25.96]] },
  { s: 26.2, e: 28.58, tag: ["dekabr oxirida", 26.5], big: ["o‘yin o‘ynaladi", 27.86] },
  { s: 28.6, e: 31.3, line: [["Sizning", 29.5], ["ismingiz", 29.98], ["va", 30.22], ["raqamingiz", 30.5], ["chiqsa", 31.04]] },
  // Xitoyda nima qilamiz
  { s: 35.77, e: 37.6, line: [["Biz", 36.02], ["o‘z", 36.2], ["mijozlarimiz", 36.6], ["bilan", 37.34]] },
  { s: 37.6, e: 38.52, big: ["Xitoyda", 37.72], sub: [["nima", 38.12], ["qilamiz?", 38.32]] },
  { s: 38.56, e: 42.7, top: 800, line: [["Xitoyning", 38.78], ["gigant", 39.14], ["kompaniyalari", 39.54]], pills: [["LONGi", 40.36], ["Deye", 40.9], ["Ronma", 41.32]], sub: [["zavodlariga", 41.56], ["tashrif", 42.26], ["buyuramiz", 42.5]] },
  { s: 42.72, e: 45.5, top: 820, line: [["qanday", 43.08], ["ishlab", 43.42], ["chiqarishini", 43.82]], big: ["noldan yuzgacha", 44.26], after: ["ko‘ramiz", 45.2] },
  { s: 45.54, e: 47.98, top: 820, line: [["Undan", 45.9], ["tashqari", 46.18], ["Xitoyda", 46.66]], big: ["maroqli dam olamiz", 47.1] },
  // xarajat
  { s: 48.0, e: 50.4, line: [["Va", 48.22], ["bu", 48.38], ["barcha", 48.48], ["xarajatlarni", 48.88]] },
  { s: 50.4, e: 52.88, line: [["Premium", 50.48], ["Solar", 50.78]], big: ["o‘z yonidan", 51.68], after: ["qoplab beradi", 52.4] },
  // yakun
  { s: 52.9, e: 55.66, big: ["Vaqt oz qoldi", 53.2], sub: [["imkoniyatni", 54.4], ["qo‘ldan", 55.04], ["boy", 55.4], ["bermang", 55.56]] },
  { s: 55.7, e: TOTAL, line: [["Menejerlarimiz", 55.98], ["bog‘lanib,", 56.6], ["batafsil", 57.32], ["ma’lumot", 57.88], ["berishadi", 58.3]], after: ["@premiumsolar.uz", 56.9] },
];

export const X10: React.FC = () => {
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
