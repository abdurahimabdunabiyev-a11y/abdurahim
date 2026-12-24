import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame,
} from "remotion";
import track from "./track.json";
import head from "./head.json";
import subs from "./subs.json";

loadFont({ family: "IDp", url: staticFile("IDMedium.otf"), weight: "500" });
loadFont({ family: "IDp", url: staticFile("IDSemiBold.otf"), weight: "600" });
loadFont({ family: "IDp", url: staticFile("IDBold.otf"), weight: "700" });
loadFont({ family: "IDp", url: staticFile("IDExtraBold.otf"), weight: "800" });
loadFont({ family: "Anton", url: staticFile("Anton.ttf"), weight: "400" });
const AN = "Anton, sans-serif";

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

type Word = { t: string; size: number; at?: number; gold?: boolean };
type Blk = { s: number; e: number; words: Word[]; pre?: string; post?: string; postAt?: number; x?: number; bottom?: number; counter?: boolean; fg?: boolean; fixed?: boolean };
type Placed = Blk & { yb: number; k: number; anchor: number };

// Matn bloki boshga tegmasligi uchun avtomatik joylash
const place = (b: Blk): Placed => {
  if (b.fixed) return { ...b, yb: b.bottom ?? 1600, k: 1, anchor: f(b.s) };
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
    if (top < 80) { const nk = Math.max(0.45, k * (yb - 80) / hgt(k)); if (nk === k) { yb = 80 + hgt(k); break; } k = nk; }
    if (worst <= 0 && yb - hgt(k) >= 78) break;
  }
  // kamera yaqinlashganda chetlari kesilmasin
  for (let it = 0; it < 5; it++) {
    let over = 1;
    for (let fr = f(b.s); fr < Math.min(f(b.e), LAST); fr += 2) {
      const r = relM(fr, anchor), half = wid(k) / 2;
      const [lx] = mapPt(r, cx - half, yb), [rx] = mapPt(r, cx + half, yb);
      const [, ty] = mapPt(r, cx, yb - hgt(k));
      over = Math.max(over, (rx - lx) / 960, lx < 50 ? (rx - lx) / Math.max(rx - 50, 1) : 1, rx > 1030 ? (rx - lx) / Math.max(1030 - lx, 1) : 1, ty < 60 ? 1 + (60 - ty) / hgt(k) : 1);
    }
    if (over <= 1.01) break;
    k = k / over;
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
          <span key={i} style={{ display: "inline-block", fontFamily: weight >= 800 ? AN : F, fontWeight: weight >= 800 ? 400 : weight, fontSize: weight >= 800 ? size * 1.12 : size, lineHeight: weight >= 800 ? 1.0 : 0.92, letterSpacing: weight >= 800 ? "0.005em" : ls, color,
            textShadow: color === GOLD ? "0 0 28px rgba(242,182,50,0.55), 0 4px 18px rgba(0,0,0,0.45)" : SH,
            opacity: p, transform: `translateY(${(1 - p) * size * 0.28}px)` }}>{ch}</span>
        );
      })}
    </div>
  );
};

const Kicker: React.FC<{ text: string; d: number; dur: number; size?: number; align?: "center" | "left" }> = ({ text, d, dur, size = 30, align = "center" }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [d, d + 22], [0, 1], { ...clamp, easing: SOFT });
  const out = interpolate(fr, [dur - 12, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const line = <div style={{ width: 70 * p, height: 3, background: GOLD, borderRadius: 2, boxShadow: "0 2px 10px rgba(0,0,0,0.4)" }} />;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: align === "center" ? "center" : "flex-start", gap: 18, opacity: p * (1 - out), marginBottom: 10 }}>
      {line}
      <div style={{ fontFamily: F, fontWeight: 700, fontSize: size, letterSpacing: "0.26em", textTransform: "uppercase", color: "#fff", textShadow: SH,
        transform: `translateY(${(1 - p) * 14}px)` }}>{text}</div>
      {align === "center" ? line : null}
    </div>
  );
};

const Counter: React.FC<{ size: number; d: number; dur: number }> = ({ size, d, dur }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [d, d + 26], [0, 1], { ...clamp, easing: SOFT });
  const out = interpolate(fr, [dur - 12, dur], [0, 1], clamp);
  return (
    <div style={{ fontFamily: AN, fontWeight: 400, fontSize: size * 1.12, lineHeight: 1, letterSpacing: "0.01em", color: "#fff", textShadow: SH, fontVariantNumeric: "tabular-nums",
      opacity: Math.min(1, p * 2.5) * (1 - out), transform: `translateY(${(1 - p) * 30 - out * 18}px)` }}>
      {Math.round(30 * p)} <span style={{ color: GOLD }}>YIL</span>
    </div>
  );
};

const Block: React.FC<{ b: Placed }> = ({ b }) => {
  const fr = useCurrentFrame();
  const dur = f(b.e - b.s);
  const r = b.fixed ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : relM(fr + b.anchor, b.anchor);
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: css(r) }}>
      <div style={{ position: "absolute", left: (b.x ?? 540) - 700, width: 1400, bottom: H - b.yb, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        {b.pre ? <Kicker text={b.pre} d={0} dur={dur} size={32 * Math.max(b.k, 0.85)} /> : null}
        {b.words.map((w, i) => b.counter
          ? <Counter key={i} size={w.size * b.k} d={2} dur={dur} />
          : <Reveal key={i} text={w.t} d={f(w.at ?? 0) + (b.pre ? 4 : 0)} dur={dur} size={w.size * b.k} color={w.gold ? GOLD : "#fff"} />)}
        {b.post ? <Reveal text={b.post} d={f(b.postAt ?? 0.5)} dur={dur} size={44 * Math.max(b.k, 0.8)} color={GOLD} weight={700} ls="-0.01em" stagger={0.4} /> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- matnlar (vaqtlar ovozga mos) ----------
const BLOCKS: Blk[] = [
  { s: 0.15, e: 2.85, bottom: 1000, words: [{ t: "TANISHING", size: 150 }] },
  { s: 2.85, e: 5.9, bottom: 760, pre: "panel va invertor", words: [{ t: "IMPORTYORI", size: 140 }] },
  { s: 7.81, e: 9.45, bottom: 700, pre: "to‘g‘ridan-to‘g‘ri", words: [{ t: "XITOYDAN", size: 170, gold: true }] },
  { s: 12.1, e: 13.45, bottom: 720, pre: "ko‘rib turganingiz", words: [{ t: "OMBORIMIZ", size: 170 }] },
  { s: 15.15, e: 16.55, bottom: 720, pre: "bu yerdan", words: [{ t: "O‘ZBEKISTON", size: 150 }], post: "bo‘ylab", postAt: 0.3 },
  { s: 22.03, e: 25.68, bottom: 400, pre: "dunyo brendlarining", words: [{ t: "RASMIY", size: 170 }, { t: "HAMKORI", size: 160, at: 0.3, gold: true }] },
  { s: 25.71, e: 27.95, bottom: 400, pre: "biz quyosh panel", words: [{ t: "O‘RNATMAYMIZ", size: 130 }] },
  { s: 27.97, e: 31.45, bottom: 400, pre: "biz ta’minlaymiz", words: [{ t: "USTALAR", size: 130, at: 1.0 }, { t: "KOMPANIYALAR", size: 110, at: 1.5 }, { t: "DILERLAR", size: 130, at: 2.4, gold: true }] },
  { s: 33.25, fg: true, e: 34.81, bottom: 400, counter: true, pre: "quyosh paneliga", words: [{ t: "30", size: 240 }], post: "kafolat", postAt: 0.5 },
  { s: 34.81, fg: true, e: 35.45, bottom: 400, pre: "invertorga", words: [{ t: "5 YIL", size: 240, gold: true }], post: "kafolat", postAt: 0.4 },
  { s: 39.4, e: 42.5, fixed: true, fg: true, bottom: 1640, words: [{ t: "OBUNA", size: 170 }, { t: "BO‘LING", size: 160, at: 0.25, gold: true }], post: "@premiumsolar.uz", postAt: 0.5 },
];
const PLACED = BLOCKS.map(place);
const BRANDS: Placed[] = [];

// ---------- B-roll (o‘z kadrlarimiz, 60p -> sekin harakat) ----------
type Row = { src: string; label?: string; at?: number; dur?: number };
type BR = { s: number; e: number; src?: string; trim?: number; dur?: number; label?: string; sub?: string; rows?: Row[] };
const BROLLS: BR[] = [
  { s: 9.45, e: 11.95, src: "n_A9735.mp4", dur: 2.4, label: "IMPORT", sub: "panel va invertor" },
  { s: 13.45, e: 15.15, rows: [{ src: "n_A0186.mp4" }, { src: "n_A0188.mp4" }, { src: "n_A0192.mp4" }] },
  { s: 16.55, e: 18.2, src: "n_A9745.mp4", dur: 2.4, label: "JO‘NATAMIZ", sub: "panel va invertor" },
  { s: 18.4, e: 20.37, rows: [{ src: "n_A0108.mp4", label: "LONGi", at: 0.05 }, { src: "n_A0112.mp4", label: "Jinko", at: 0.6 }, { src: "n_A0107.mp4", label: "Deye", at: 1.35 }] },
  { s: 20.37, e: 22.03, rows: [{ src: "n_A0109.mp4", label: "ERA", at: 0.0 }, { src: "n_A0110.mp4", label: "Ronma", at: 1.04 }, { src: "n_A9603.mp4" }] },
  { s: 31.2, e: 33.55, rows: [{ src: "n_A9672.mp4" }, { src: "n_A0189.mp4" }, { src: "n_A9631.mp4" }], label: "SIFATLI MAHSULOT" },
  { s: 35.3, e: 37.1, src: "n_A9602.mp4", dur: 2.3, label: "5 YIL", sub: "invertorga kafolat" },
  { s: 37.1, e: 38.45, src: "n_A9737.mp4", dur: 2.4 },
];

const Media: React.FC<{ src: string; slot: number; dur: number; style: React.CSSProperties }> = ({ src, slot, dur, style }) => (
  <OffthreadVideo src={staticFile(src)} muted playbackRate={Math.min(1, (dur - 0.08) / slot)} style={style} />
);

const inOut = (fr: number, D: number) => {
  const pin = interpolate(fr, [0, 8], [0, 1], { ...clamp, easing: SOFT });
  const pout = interpolate(fr, [D - 7, D], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { op: Math.min(1, pin * 1.6) * (1 - pout), sc: 1 + 0.12 * (1 - pin) + 0.08 * pout, bl: 14 * (1 - pin) + 12 * pout };
};

const Stack: React.FC<{ b: BR }> = ({ b }) => {
  const fr = useCurrentFrame();
  const D = f(b.e - b.s), slot = b.e - b.s;
  const M = 36, G = 22, RH = Math.round((H - 2 * 130 - 2 * G) / 3), top0 = (H - (RH * 3 + G * 2)) / 2;
  const io = inOut(fr, D);
  return (
    <AbsoluteFill style={{ opacity: io.op, filter: io.bl > 0.3 ? `blur(${io.bl}px)` : undefined }}>
      <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 50% 50%, #12201a, #060a08)" }} />
      {(b.rows ?? []).map((r, i) => {
        const p = interpolate(fr, [i * 3, i * 3 + 16], [0, 1], { ...clamp, easing: SOFT });
        const dir = i % 2 === 0 ? -1 : 1;
        const drift = interpolate(fr, [0, D], [dir * 26, -dir * 26]);
        const lab = r.label ? interpolate(fr, [f(r.at ?? 0), f(r.at ?? 0) + 16], [0, 1], { ...clamp, easing: SOFT }) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: M, top: top0 + i * (RH + G), width: W - 2 * M, height: RH, overflow: "hidden", borderRadius: 30,
            boxShadow: "0 24px 60px rgba(0,0,0,0.55)", opacity: p, transform: `translateX(${(1 - p) * dir * 140}px) scale(${0.96 + 0.04 * p})` }}>
            <div style={{ position: "absolute", left: -40, top: 0, width: W - 2 * M + 80, height: RH, transform: `translateX(${drift}px) scale(1.06)` }}>
              <Media src={r.src} slot={slot} dur={r.dur ?? 1.8} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            {r.label ? (
              <>
                <div style={{ position: "absolute", inset: 0, background: `linear-gradient(0deg, rgba(0,0,0,${0.55 * lab}) 0%, rgba(0,0,0,0) 55%)` }} />
                <div style={{ position: "absolute", left: 44, bottom: 34, display: "flex", alignItems: "center", gap: 18, opacity: lab, transform: `translateY(${(1 - lab) * 24}px)` }}>
                  <div style={{ width: 6, height: 70, background: GOLD, borderRadius: 3 }} />
                  <div style={{ fontFamily: F, fontWeight: 800, fontSize: 92, letterSpacing: "-0.04em", color: "#fff", textShadow: SH }}>{r.label}</div>
                </div>
              </>
            ) : null}
          </div>
        );
      })}
      {b.label ? (
        <div style={{ position: "absolute", left: 0, width: W, top: top0 + RH + G + RH / 2 - 64, display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(6,10,8,0.82)", padding: "20px 46px", borderRadius: 999, border: `2px solid ${GOLD}` }}>
            <Reveal text={b.label} d={6} dur={D + 20} size={80} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const BRoll: React.FC<{ b: BR }> = ({ b }) => {
  const fr = useCurrentFrame();
  const D = f(b.e - b.s);
  const io = inOut(fr, D);
  const z = interpolate(fr, [0, D], [1.07, 1.0]);
  return (
    <AbsoluteFill style={{ opacity: io.op, filter: io.bl > 0.3 ? `blur(${io.bl}px)` : undefined, transform: `scale(${io.sc})` }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Media src={b.src!} slot={b.e - b.s} dur={b.dur ?? 2.3} style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      {b.label ? (
        <>
          <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.0) 45%)" }} />
          <div style={{ position: "absolute", left: 76, right: 60, bottom: 420, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
            {b.sub ? <Kicker text={b.sub} d={4} dur={D} size={30} align="left" /> : null}
            <div style={{ display: "flex" }}><Reveal text={b.label} d={6} dur={D} size={b.label.length > 8 ? 130 : 170} /></div>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- rang, vinyetka, don ----------
const Finish: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(115% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,190,120,0.05), rgba(20,60,90,0.06))", mixBlendMode: "soft-light" }} />
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={fr % 12} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};


// ---------- so'zma-so'z subtitr (referens uslubi) ----------
type SW = { t: number; e: number; w: string; key: boolean };
const SW_ALL: SW[] = (subs as [number, string][]).map((x, i, a) => ({ t: x[0], e: a[i + 1] ? a[i + 1][0] : x[0] + 0.5, w: x[1].replace("*", ""), key: x[1].startsWith("*") })).filter((x) => x.w && x.t < 39.35 && !(x.t >= 18.4 && x.t < 22.03));
type Chunk = { s: number; e: number; words: SW[] };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = []; let cur: SW[] = [];
  const flush = () => { if (cur.length) out.push({ s: cur[0].t, e: Math.min(cur[cur.length - 1].e, cur[0].t + 2.2), words: cur }); cur = []; };
  for (const w of SW_ALL) {
    const len = cur.reduce((n, x) => n + x.w.length, 0);
    if (cur.length && (w.key || cur[cur.length - 1].key || cur.length >= 3 || len + w.w.length > 20 || w.t - cur[cur.length - 1].e > 0.4)) flush();
    cur.push(w);
  }
  flush();
  return out;
})();
const Subs: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const c = CHUNKS.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const out = interpolate(t, [c.e - 0.12, c.e], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1180, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: 16, opacity: out }}>
      {c.words.map((w, i) => {
        const p = interpolate(t, [w.t - 0.04, w.t + 0.16], [0, 1], { ...clamp, easing: SOFT });
        const st: React.CSSProperties = w.key
          ? { fontFamily: AN, fontSize: 124, lineHeight: 1, color: GOLD, textTransform: "uppercase", textShadow: "0 0 30px rgba(242,182,50,0.6), 0 6px 20px rgba(0,0,0,0.5)" }
          : { fontFamily: F, fontWeight: 600, fontSize: 56, lineHeight: 1.05, color: "#fff", letterSpacing: "-0.01em", textShadow: "0 3px 14px rgba(0,0,0,0.75), 0 1px 3px rgba(0,0,0,0.6)" };
        return <span key={i} style={{ ...st, display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 22}px) scale(${0.86 + 0.14 * p})`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined }}>{w.w}</span>;
      })}
    </div>
  );
};

// ---------- klip ulanishlari: silliq zoom-o‘tish ----------
const joinFx = (fr: number) => {
  let sc = 1, bl = 0;
  for (const w of SW_ALL) if (w.key) { const d = fr - f(w.t); if (d >= 0 && d < 14) sc *= 1 + 0.06 * interpolate(d, [0, 4, 14], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }); }
  for (const br of BROLLS) {
    const d = fr - f(br.e);
    if (d >= -4 && d < 8) { const p = interpolate(d, [-4, 0, 8], [0.6, 1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }); sc *= 1 + 0.07 * p; }
  }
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
        <Video src={staticFile("isx2_speaker.mp4")} muted style={{ width: W, height: H, filter: "contrast(1.07) saturate(1.08) brightness(0.98)" }} objectFit="cover" />
        {[...PLACED.filter((b) => !b.fg), ...BRANDS].map((b, i) => (
          <Sequence key={i} name={`Matn: ${b.words.map((w) => w.t).join(" ")}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
            <Block b={b} />
          </Sequence>
        ))}
        <OffthreadVideo src={staticFile("isx2_person.webm")} transparent muted style={{ position: "absolute", width: W, height: H, filter: "contrast(1.07) saturate(1.08) brightness(0.98)" }} />
        {PLACED.filter((b) => b.fg).map((b, i) => (
          <Sequence key={`fg${i}`} name={`Matn (old): ${b.words.map((w) => w.t).join(" ")}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
            <Block b={b} />
          </Sequence>
        ))}
      </AbsoluteFill>
      {BROLLS.map((b, i) => (
        <Sequence key={i} name={`B-roll ${b.src}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
          {b.rows ? <Stack b={b} /> : <BRoll b={b} />}
        </Sequence>
      ))}
      <Subs />
      <Finish />
      <Sequence name="Yakun: logo" from={f(VIDEO_END) - 6} layout="none">
        <EndCard />
      </Sequence>
      <Audio src={staticFile("isx2_audio.wav")} />
    </AbsoluteFill>
  );
};
