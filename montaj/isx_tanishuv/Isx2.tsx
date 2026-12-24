import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame,
} from "remotion";
import track from "./track.json";
import head from "./head.json";

loadFont({ family: "IDp", url: staticFile("IDMedium.otf"), weight: "500" });
loadFont({ family: "IDp", url: staticFile("IDSemiBold.otf"), weight: "600" });
loadFont({ family: "IDp", url: staticFile("IDBold.otf"), weight: "700" });
loadFont({ family: "IDp", url: staticFile("IDExtraBold.otf"), weight: "800" });

const W = 1080, H = 1920, FPS = 30;
const VIDEO_END = 42.5333;
export const ISX2_TOTAL = 43.9;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SOFT = Easing.bezier(0.22, 1, 0.36, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const F = "IDp, sans-serif";
const GOLD = "#F2B632";
const SH = "0 4px 30px rgba(0,0,0,0.45), 0 1px 4px rgba(0,0,0,0.35)";
const f = (t: number) => Math.round(t * FPS);
const LAST = f(VIDEO_END) - 1;
const JOINS = [362, 546, 994];

// ---------- kamera kuzatuvi: har klip uchun gomografiya (3x3) ----------
type Clip = { start: number; m: number[][] };
const clips = (track as { clips: Clip[] }).clips;
const clipOf = (fr: number) => { let i = 0; while (i + 1 < clips.length && fr >= clips[i + 1].start) i++; return i; };
const Hm = (fr: number) => { const c = clips[clipOf(fr)]; return c.m[Math.min(Math.max(fr - c.start, 0), c.m.length - 1)]; };
const mul = (A: number[], B: number[]) => {
  const r = new Array(9).fill(0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i * 3 + j] += A[i * 3 + k] * B[k * 3 + j];
  return r;
};
const inv = (m: number[]) => {
  const [a, b, c, d, e, g, h, i, k] = m;
  const A = e * k - g * i, B = -(d * k - g * h), C = d * i - e * h;
  const det = a * A + b * B + c * C;
  return [A, -(b * k - c * i), b * g - c * e, B, a * k - c * h, -(a * g - c * d), C, -(a * i - b * h), a * e - b * d].map((x) => x / det);
};
// anchor kadrdagi ekran koordinatasidan t kadrga
const relM = (fr: number, anchor: number) => {
  const t = Math.min(fr, LAST);
  if (clipOf(t) !== clipOf(anchor)) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  return mul(Hm(t), inv(Hm(anchor)));
};
const css = (r: number[]) => `matrix3d(${r[0]},${r[3]},0,${r[6]},${r[1]},${r[4]},0,${r[7]},0,0,1,0,${r[2]},${r[5]},0,${r[8]})`;
const mapPt = (r: number[], x: number, y: number) => { const w = r[6] * x + r[7] * y + r[8]; return [(r[0] * x + r[1] * y + r[2]) / w, (r[3] * x + r[4] * y + r[5]) / w]; };

// ---------- bosh balandligi (maskadan) ----------
const HT = (head as { top: number[]; x: number[] }).top, HX = (head as { top: number[]; x: number[] }).x;

type Word = { t: string; size: number; at?: number };
type Blk = { s: number; e: number; words: Word[]; pre?: string; post?: string; postAt?: number; x?: number; bottom?: number; counter?: boolean; fg?: boolean };
type Placed = Blk & { yb: number; k: number; anchor: number };

// Matn bloki boshga tegmasligi uchun avtomatik joylash
const place = (b: Blk): Placed => {
  const anchor = Math.min(f((b.s + b.e) / 2), LAST), cx = b.x ?? 540;
  const hgt = (k: number) => (b.pre ? 64 : 0) + b.words.reduce((s, w) => s + w.size * k * 0.92 + 4, 0) + (b.post ? 60 : 0);
  const wid = (k: number) => Math.max(...b.words.map((w) => [...w.t].length * w.size * k * 0.62), 300);
  let k = 1, yb = b.bottom ?? 900;
  for (let it = 0; it < 6; it++) {
    let worst = -1e9;
    for (let fr = f(b.s); fr < Math.min(f(b.e), LAST); fr += 2) {
      const r = relM(fr, anchor);
      const half = wid(k) / 2;
      for (const px of [cx - half, cx, cx + half]) {
        const [sx, sy] = mapPt(r, px, yb);
        if (Math.abs(sx - HX[fr]) < 210) worst = Math.max(worst, sy - (HT[fr] - 40));
      }
    }
    if (worst > 0) yb -= worst + 4;
    const top = yb - hgt(k);
    if (top < 80) { const nk = Math.max(0.62, k * (yb - 80) / hgt(k)); if (nk === k) { yb = 80 + hgt(k); break; } k = nk; }
    if (worst <= 0 && yb - hgt(k) >= 78) break;
  }
  return { ...b, yb, k, anchor };
};

// ---------- silliq matn ----------
const Reveal: React.FC<{ text: string; d: number; dur: number; size: number; color?: string; weight?: number; ls?: string; stagger?: number }> = ({ text, d, dur, size, color = "#fff", weight = 800, ls = "-0.04em", stagger = 1.1 }) => {
  const fr = useCurrentFrame();
  const out = interpolate(fr, [dur - 12, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <div style={{ display: "flex", justifyContent: "center", whiteSpace: "pre", opacity: 1 - out, transform: `translateY(${-out * 18}px)` }}>
      {[...text].map((ch, i) => {
        const p = interpolate(fr, [d + i * stagger, d + i * stagger + 20], [0, 1], { ...clamp, easing: SOFT });
        return (
          <span key={i} style={{ display: "inline-block", fontFamily: F, fontWeight: weight, fontSize: size, lineHeight: 0.92, letterSpacing: ls, color, textShadow: SH,
            opacity: p, transform: `translateY(${(1 - p) * size * 0.28}px)` }}>{ch}</span>
        );
      })}
    </div>
  );
};

const Counter: React.FC<{ size: number; d: number; dur: number }> = ({ size, d, dur }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [d, d + 26], [0, 1], { ...clamp, easing: SOFT });
  const out = interpolate(fr, [dur - 12, dur], [0, 1], clamp);
  return (
    <div style={{ fontFamily: F, fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: "-0.05em", color: "#fff", textShadow: SH, fontVariantNumeric: "tabular-nums",
      opacity: Math.min(1, p * 2.5) * (1 - out), transform: `translateY(${(1 - p) * 30 - out * 18}px)` }}>
      {Math.round(30 * p)} <span style={{ color: GOLD }}>YIL</span>
    </div>
  );
};

const Block: React.FC<{ b: Placed }> = ({ b }) => {
  const fr = useCurrentFrame();
  const dur = f(b.e - b.s);
  const r = relM(fr + b.anchor, b.anchor);
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: css(r) }}>
      <div style={{ position: "absolute", left: (b.x ?? 540) - 700, width: 1400, bottom: H - b.yb, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        {b.pre ? <Reveal text={b.pre} d={0} dur={dur} size={46 * Math.max(b.k, 0.8)} weight={600} ls="-0.01em" stagger={0.4} /> : null}
        {b.words.map((w, i) => b.counter
          ? <Counter key={i} size={w.size * b.k} d={2} dur={dur} />
          : <Reveal key={i} text={w.t} d={f(w.at ?? 0) + (b.pre ? 4 : 0)} dur={dur} size={w.size * b.k} />)}
        {b.post ? <Reveal text={b.post} d={f(b.postAt ?? 0.5)} dur={dur} size={44 * Math.max(b.k, 0.8)} color={GOLD} weight={700} ls="-0.01em" stagger={0.4} /> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- matnlar (vaqtlar ovozga mos) ----------
const BLOCKS: Blk[] = [
  { s: 0.15, e: 2.85, bottom: 1010, words: [{ t: "TANISHING", size: 190 }] },
  { s: 2.85, e: 5.9, bottom: 760, pre: "quyosh paneli va invertor", words: [{ t: "IMPORTYORI", size: 170 }] },
  { s: 7.81, e: 9.45, bottom: 700, pre: "to‘g‘ridan-to‘g‘ri", words: [{ t: "XITOYDAN", size: 190 }] },
  { s: 12.1, e: 14.05, bottom: 720, pre: "ko‘rib turganingiz", words: [{ t: "OMBORIMIZ", size: 180 }] },
  { s: 14.08, e: 16.0, bottom: 720, pre: "bu yerdan", words: [{ t: "O‘ZBEKISTON", size: 160 }] },
  { s: 16.0, e: 18.2, bottom: 720, words: [{ t: "BO‘YLAB", size: 200 }], post: "panel va invertor jo‘natamiz", postAt: 0.3 },
  { s: 22.03, e: 25.68, bottom: 400, pre: "dunyo brendlarining", words: [{ t: "RASMIY", size: 170 }, { t: "HAMKORI", size: 160, at: 0.3 }] },
  { s: 25.71, e: 27.95, bottom: 400, pre: "biz quyosh panel", words: [{ t: "O‘RNATMAYMIZ", size: 130 }] },
  { s: 27.97, e: 31.45, bottom: 400, pre: "biz ta’minlaymiz", words: [{ t: "USTALAR", size: 130, at: 1.0 }, { t: "KOMPANIYALAR", size: 110, at: 1.5 }, { t: "DILERLAR", size: 130, at: 2.4 }] },
  { s: 33.25, fg: true, e: 34.81, bottom: 400, counter: true, pre: "quyosh paneliga", words: [{ t: "30", size: 240 }], post: "kafolat", postAt: 0.5 },
  { s: 34.81, fg: true, e: 35.45, bottom: 400, pre: "invertorga", words: [{ t: "5 YIL", size: 240 }], post: "kafolat", postAt: 0.4 },
  { s: 39.4, fg: true, e: 42.5, bottom: 380, words: [{ t: "OBUNA", size: 200 }, { t: "BO‘LING", size: 180, at: 0.25 }], post: "@premiumsolar.uz", postAt: 0.6 },
];
const PLACED = BLOCKS.map(place);

// Brendlar: har biri aytilganda panel devoriga yopishadi
const BRANDS: Placed[] = ([
  { s: 18.45, e: 18.99, x: 330, bottom: 380, words: [{ t: "LONGi", size: 150 }] },
  { s: 18.99, e: 19.75, x: 750, bottom: 380, words: [{ t: "Jinko", size: 150 }] },
  { s: 19.75, e: 20.37, x: 330, bottom: 380, words: [{ t: "Deye", size: 160 }] },
  { s: 20.37, e: 21.41, x: 750, bottom: 380, words: [{ t: "ERA", size: 170 }] },
  { s: 21.41, e: 22.03, x: 540, bottom: 380, words: [{ t: "Ronma", size: 150 }] },
] as Blk[]).map(place);

// ---------- B-roll (o‘z kadrlarimiz) ----------
type BR = { s: number; e: number; src: string; trim: number; label?: string; sub?: string };
const BROLLS: BR[] = [
  { s: 9.45, e: 11.0, src: "b_C0640.mp4", trim: 0.2, label: "IMPORT", sub: "panel va invertor" },
  { s: 31.2, e: 33.55, src: "b_C0630.mp4", trim: 0.4, label: "SIFATLI", sub: "original mahsulot" },
  { s: 35.3, e: 37.1, src: "b_C0637.mp4", trim: 0.3, label: "5 YIL", sub: "invertorga kafolat" },
  { s: 37.1, e: 38.45, src: "b_C0633.mp4", trim: 0.5 },
];

const BRoll: React.FC<{ b: BR }> = ({ b }) => {
  const fr = useCurrentFrame();
  const D = f(b.e - b.s);
  const pin = interpolate(fr, [0, 8], [0, 1], { ...clamp, easing: SOFT });
  const pout = interpolate(fr, [D - 8, D], [0, 1], { ...clamp, easing: INOUT });
  const z = interpolate(fr, [0, D], [1.08, 1.0]);
  return (
    <AbsoluteFill style={{ opacity: pin * (1 - pout) }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <OffthreadVideo src={staticFile(b.src)} trimBefore={f(b.trim)} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      {b.label ? (
        <div style={{ position: "absolute", left: 0, width: W, top: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Reveal text={b.label} d={3} dur={D} size={b.label.length > 8 ? 150 : 200} />
          {b.sub ? <Reveal text={b.sub} d={8} dur={D} size={46} color={GOLD} weight={700} ls="-0.01em" stagger={0.4} /> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- klip ulanishlari: silliq zoom-o‘tish ----------
const joinFx = (fr: number) => {
  let sc = 1, bl = 0;
  for (const j of JOINS) {
    const d = fr - j;
    if (d >= -5 && d < 0) { const p = interpolate(d, [-5, 0], [0, 1], { easing: Easing.in(Easing.cubic) }); sc *= 1 + 0.12 * p; bl = Math.max(bl, 10 * p); }
    if (d >= 0 && d < 7) { const p = interpolate(d, [0, 7], [1, 0], { easing: Easing.out(Easing.cubic) }); sc *= 1 + 0.12 * p; bl = Math.max(bl, 10 * p); }
  }
  return { sc, bl };
};

// ---------- yakun: logo ----------
const EndCard: React.FC = () => {
  const fr = useCurrentFrame();
  const bg = interpolate(fr, [0, 16], [0, 1], { ...clamp, easing: INOUT });
  const lg = interpolate(fr, [6, 30], [0, 1], { ...clamp, easing: SOFT });
  return (
    <AbsoluteFill style={{ backgroundColor: `rgba(7,20,14,${bg})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, opacity: lg, transform: `translateY(${(1 - lg) * 30}px) scale(${0.94 + 0.06 * lg})` }}>
        <Img src={staticFile("ps_logo.png")} style={{ width: 640 }} />
        <div style={{ fontFamily: F, fontWeight: 600, fontSize: 46, color: "rgba(255,255,255,0.85)", letterSpacing: "-0.01em" }}>@premiumsolar.uz</div>
      </div>
    </AbsoluteFill>
  );
};

export const Isx2: React.FC = () => {
  const fr = useCurrentFrame();
  const { sc, bl } = joinFx(fr);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, filter: bl > 0.05 ? `blur(${bl}px)` : undefined }}>
        <Video src={staticFile("isx2_speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
        {[...PLACED.filter((b) => !b.fg), ...BRANDS].map((b, i) => (
          <Sequence key={i} name={`Matn: ${b.words.map((w) => w.t).join(" ")}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
            <Block b={b} />
          </Sequence>
        ))}
        <OffthreadVideo src={staticFile("isx2_person.webm")} transparent muted style={{ position: "absolute", width: W, height: H }} />
        {PLACED.filter((b) => b.fg).map((b, i) => (
          <Sequence key={`fg${i}`} name={`Matn (old): ${b.words.map((w) => w.t).join(" ")}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
            <Block b={b} />
          </Sequence>
        ))}
      </AbsoluteFill>
      {BROLLS.map((b, i) => (
        <Sequence key={i} name={`B-roll ${b.src}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
          <BRoll b={b} />
        </Sequence>
      ))}
      <Sequence name="Yakun: logo" from={f(VIDEO_END) - 6} layout="none">
        <EndCard />
      </Sequence>
      <Audio src={staticFile("isx2_audio.wav")} />
    </AbsoluteFill>
  );
};
