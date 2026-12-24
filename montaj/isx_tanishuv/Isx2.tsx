import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import track from "./track.json";

loadFont({ family: "IDp", url: staticFile("IDMedium.otf"), weight: "500" });
loadFont({ family: "IDp", url: staticFile("IDSemiBold.otf"), weight: "600" });
loadFont({ family: "IDp", url: staticFile("IDBold.otf"), weight: "700" });
loadFont({ family: "IDp", url: staticFile("IDExtraBold.otf"), weight: "800" });

const W = 1080, H = 1920, FPS = 30;
const VIDEO_END = 42.5333;
export const ISX2_TOTAL = 44.2;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const F = "IDp, sans-serif";
const GOLD = "#F2B632";
const GREEN = "#2FB24C";
const SH = "0 6px 40px rgba(0,0,0,0.35), 0 2px 6px rgba(0,0,0,0.25)";
const f = (t: number) => Math.round(t * FPS);

// ---------- kamera tracking (har klip ichida, clip boshiga nisbatan affine) ----------
type Clip = { start: number; m: number[][] };
const clips = (track as { clips: Clip[] }).clips;
const clipOf = (fr: number) => {
  let i = 0;
  while (i + 1 < clips.length && fr >= clips[i + 1].start) i++;
  return i;
};
const mat = (fr: number): number[] => {
  const c = clips[clipOf(fr)];
  const k = Math.min(Math.max(fr - c.start, 0), c.m.length - 1);
  return c.m[k];
};
// rel = M_t * inv(M_a)  (2x3 affine)
const rel = (fr: number, anchor: number) => {
  const [a, b, tx, c, d, ty] = mat(Math.min(fr, f(VIDEO_END) - 1));
  const [A, B, TX, C, D, TY] = mat(anchor);
  const det = A * D - B * C;
  const ia = D / det, ib = -B / det, ic = -C / det, id = A / det;
  const itx = -(ia * TX + ib * TY), ity = -(ic * TX + id * TY);
  const ra = a * ia + b * ic, rb = a * ib + b * id, rtx = a * itx + b * ity + tx;
  const rc = c * ia + d * ic, rd = c * ib + d * id, rty = c * itx + d * ity + ty;
  const k = clipOf(anchor) >= 2 ? 0.55 : 1; // panel devori klipida kuzatuvni yumshatamiz
  const L = (v: number, id0: number) => id0 + (v - id0) * k;
  return `matrix(${L(ra, 1)}, ${L(rc, 0)}, ${L(rb, 0)}, ${L(rd, 1)}, ${L(rtx, 0) + (1 - k) * 0}, ${L(rty, 0)})`;
};

// ---------- silliq zoom (punch-in har blokda) ----------
const ZC = [0, 2.85, 7.81, 12.07, 14.08, 18.2, 22.03, 25.71, 27.97, 33.13, 34.81];
const zoomAt = (t: number) => {
  let i = 0;
  while (i + 1 < ZC.length && t >= ZC[i + 1]) i++;
  const lv = (k: number) => (k % 2 === 0 ? 1.0 : 1.06);
  const from = i === 0 ? 1.0 : lv(i - 1), to = lv(i);
  const p = interpolate(t - ZC[i], [0, 0.7], [0, 1], { ...clamp, easing: INOUT });
  return from + (to - from) * p;
};

// ---------- matn animatsiyasi ----------
const Letters: React.FC<{ text: string; d: number; dur: number; size: number; st?: number; style?: React.CSSProperties; outline?: boolean }> = ({ text, d, dur, size, st = 2, style, outline }) => {
  const fr = useCurrentFrame();
  const out = interpolate(fr, [dur - 8, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ display: "flex", justifyContent: "center", whiteSpace: "pre", opacity: 1 - out, filter: `blur(${out * 14}px)`, transform: `translateY(${-out * 30}px)` }}>
      {[...text].map((ch, i) => {
        const p = interpolate(fr, [d + i * st, d + i * st + 16], [0, 1], { ...clamp, easing: OUT });
        return (
          <span key={i} style={{
            display: "inline-block", fontFamily: F, fontWeight: 800, fontSize: size, lineHeight: 0.9, letterSpacing: "-0.045em",
            color: outline ? "transparent" : "#fff", WebkitTextStroke: outline ? "3px rgba(255,255,255,0.95)" : undefined,
            textShadow: outline ? undefined : SH, opacity: p, filter: `blur(${(1 - p) * 12}px)`,
            transform: `translateY(${(1 - p) * size * 0.45}px) scale(${0.9 + 0.1 * p})`, ...style,
          }}>{ch}</span>
        );
      })}
    </div>
  );
};
const Line: React.FC<{ text: string; d: number; dur: number; size?: number; color?: string; weight?: number }> = ({ text, d, dur, size = 46, color = "rgba(255,255,255,0.95)", weight = 600 }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [d, d + 14], [0, 1], { ...clamp, easing: OUT });
  const out = interpolate(fr, [dur - 8, dur], [0, 1], clamp);
  return (
    <div style={{ fontFamily: F, fontWeight: weight, fontSize: size, letterSpacing: "-0.02em", color, textAlign: "center", textShadow: SH,
      opacity: p * (1 - out), filter: `blur(${(1 - p) * 8 + out * 10}px)`, transform: `translateY(${(1 - p) * 24}px)`, whiteSpace: "pre" }}>{text}</div>
  );
};

// Tracked qatlam: matn kamera bilan birga "devorga yopishgan" holda harakatlanadi
const Tracked: React.FC<{ start: number; anchor: number; y: number; children: React.ReactNode }> = ({ start, anchor, y, children }) => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: rel(fr + start, anchor) }}>
      <div style={{ position: "absolute", left: 0, width: W, top: y, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>{children}</div>
    </AbsoluteFill>
  );
};

type Big = { s: number; e: number; y: number; words: { t: string; size: number; outline?: boolean; at?: number }[]; pre?: string; post?: string; preAt?: number; postAt?: number };
// Orqa fondagi katta matnlar (odam orqasida)
const BIGS: Big[] = [
  { s: 0.15, e: 2.85, y: 300, words: [{ t: "TANISHING", size: 190 }] },
  { s: 2.85, e: 5.9, y: 820, pre: "quyosh panellari va invertorlar", words: [{ t: "IMPORTYOR", size: 200 }], post: "O‘zbekistonda", postAt: 0.9 },
  { s: 7.81, e: 9.55, y: 520, pre: "to‘g‘ridan-to‘g‘ri", words: [{ t: "XITOYDAN", size: 215 }] },
  { s: 10.95, e: 12.07, y: 560, words: [{ t: "IMPORT", size: 240 }], post: "panel va invertor", postAt: 0.2 },
  { s: 12.1, e: 14.05, y: 560, pre: "ko‘rib turganingiz", words: [{ t: "OMBORIMIZ", size: 190 }] },
  { s: 14.08, e: 15.55, y: 520, pre: "bu yerdan", words: [{ t: "BUTUN", size: 250 }] },
  { s: 17.05, e: 18.2, y: 520, words: [{ t: "O‘ZBEKISTON", size: 165 }], post: "bo‘ylab jo‘natamiz", postAt: 0.15 },
  { s: 18.4, e: 18.99, y: 420, words: [{ t: "LONGi", size: 260 }] },
  { s: 18.99, e: 19.75, y: 420, words: [{ t: "Jinko", size: 260 }] },
  { s: 19.75, e: 20.37, y: 420, words: [{ t: "Deye", size: 280 }] },
  { s: 20.37, e: 21.41, y: 420, words: [{ t: "ERA", size: 300 }] },
  { s: 21.41, e: 22.03, y: 420, words: [{ t: "Ronma", size: 260 }] },
  { s: 22.03, e: 25.68, y: 330, pre: "dunyo brendlarining", words: [{ t: "RASMIY", size: 230 }, { t: "HAMKORI", size: 210, at: 0.35 }], post: "O‘zbekistonda", postAt: 1.2 },
  { s: 25.71, e: 27.95, y: 400, pre: "biz quyosh panel", words: [{ t: "O‘RNATMAYMIZ", size: 150 }] },
  { s: 27.97, e: 31.0, y: 300, pre: "biz ta’minlaymiz:", words: [{ t: "USTALAR", size: 170, at: 1.0 }, { t: "KOMPANIYALAR", size: 125, at: 1.5 }, { t: "DILERLAR", size: 165, at: 2.5 }] },
  { s: 33.2, e: 34.81, y: 360, pre: "quyosh paneliga", words: [{ t: "COUNT30", size: 330 }], post: "kafolat", postAt: 0.4 },
  { s: 34.81, e: 38.41, y: 360, pre: "invertorga", words: [{ t: "5 YIL", size: 330 }], post: "kafolat", postAt: 0.4 },
];

const Counter: React.FC<{ size: number; d: number; dur: number }> = ({ size, d, dur }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [d, d + 22], [0, 1], { ...clamp, easing: OUT });
  const out = interpolate(fr, [dur - 8, dur], [0, 1], clamp);
  const n = Math.round(30 * p);
  return (
    <div style={{ fontFamily: F, fontWeight: 800, fontSize: size, lineHeight: 0.9, letterSpacing: "-0.05em", color: "#fff", textShadow: SH,
      opacity: Math.min(1, p * 3) * (1 - out), filter: `blur(${out * 14}px)`, transform: `scale(${0.85 + 0.15 * p})`, fontVariantNumeric: "tabular-nums" }}>
      {n} <span style={{ color: GOLD }}>YIL</span>
    </div>
  );
};

const BigBlock: React.FC<{ b: Big }> = ({ b }) => {
  const dur = f(b.e - b.s);
  return (
    <Tracked start={f(b.s)} anchor={f((b.s + b.e) / 2)} y={b.y}>
      {b.pre ? <Line text={b.pre} d={0} dur={dur} size={48} /> : null}
      {b.words.map((w, i) =>
        w.t === "COUNT30" ? <Counter key={i} size={w.size} d={2} dur={dur} /> :
          <Letters key={i} text={w.t} d={f(w.at ?? 0) + (b.pre ? 3 : 0)} dur={dur} size={Math.min(w.size, Math.floor(860 / ([...w.t].length * 0.6)))} outline={w.outline} />)}
      {b.post ? <Line text={b.post} d={f(b.postAt ?? 0.5)} dur={dur} size={46} color={GOLD} weight={700} /> : null}
    </Tracked>
  );
};

// ---------- B-roll kartochka (tiniq, suzuvchi) ----------
const BRoll: React.FC<{ src: string; trim: number; dur: number; label: string; sub?: string }> = ({ src, trim, dur, label, sub }) => {
  const fr = useCurrentFrame();
  const D = f(dur);
  const pin = interpolate(fr, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const pout = interpolate(fr, [D - 9, D], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const v = pin * (1 - pout);
  const drift = interpolate(fr, [0, D], [1.06, 1.0]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backdropFilter: `blur(${22 * v}px)`, backgroundColor: `rgba(6,10,8,${0.45 * v})` }} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 520, height: 600, borderRadius: 36, overflow: "hidden",
        opacity: v, transform: `translateY(${(1 - pin) * 80 - pout * 40}px) scale(${0.92 + 0.08 * pin})`, filter: `blur(${(1 - pin) * 10 + pout * 10}px)`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)", outline: "1px solid rgba(255,255,255,0.12)" }}>
        <div style={{ width: "100%", height: "100%", transform: `scale(${drift})` }}>
          <OffthreadVideo src={staticFile(src)} trimBefore={f(trim)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 1150, display: "flex", flexDirection: "column", alignItems: "center", opacity: v }}>
        <Letters text={label} d={4} dur={D} size={label.length > 9 ? 120 : 150} />
        {sub ? <Line text={sub} d={10} dur={D} size={44} color={GOLD} weight={700} /> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- yakun: logo + obuna tugmasi ----------
const EndCard: React.FC = () => {
  const fr = useCurrentFrame();
  const bg = interpolate(fr, [0, 14], [0, 1], { ...clamp, easing: OUT });
  const logo = interpolate(fr, [6, 26], [0, 1], { ...clamp, easing: OUT });
  const btn = interpolate(fr, [18, 34], [0, 1], { ...clamp, easing: OUT });
  const tap = f(1.9);
  const hand = interpolate(fr, [26, tap], [0, 1], { ...clamp, easing: INOUT });
  const press = interpolate(fr, [tap, tap + 4, tap + 10], [1, 0.92, 1], clamp);
  const done = fr >= tap + 4;
  const fy = Math.sin(fr / 14) * 4;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backdropFilter: `blur(${26 * bg}px)`, background: `radial-gradient(120% 80% at 50% 40%, rgba(16,52,36,${0.82 * bg}), rgba(4,12,8,${0.95 * bg}))` }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <div style={{ width: 360, height: 360, borderRadius: "50%", overflow: "hidden", opacity: logo, transform: `translateY(${fy}px) scale(${0.7 + 0.3 * logo})`, filter: `blur(${(1 - logo) * 14}px)`,
          boxShadow: `0 0 0 ${10 * logo}px rgba(242,182,50,0.18), 0 30px 90px rgba(0,0,0,0.55)` }}>
          <Img src={staticFile("ps_doira.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ fontFamily: F, fontWeight: 700, fontSize: 54, color: "#fff", letterSpacing: "-0.02em", opacity: logo }}>@premiumsolar.uz</div>
        <div style={{ position: "relative", opacity: btn, transform: `translateY(${(1 - btn) * 40}px) scale(${press})` }}>
          <div style={{ fontFamily: F, fontWeight: 700, fontSize: 56, padding: "30px 74px", borderRadius: 999, letterSpacing: "-0.01em",
            background: done ? "rgba(255,255,255,0.14)" : "linear-gradient(180deg,#3fc25c,#249a3f)", color: "#fff",
            border: done ? "2px solid rgba(255,255,255,0.35)" : "2px solid transparent", boxShadow: done ? "none" : "0 18px 50px rgba(47,178,76,0.45)" }}>
            {done ? "✓  Obuna bo‘lindi" : "Obuna bo‘ling"}
          </div>
          <svg width="110" height="110" viewBox="0 0 24 24" style={{ position: "absolute", left: interpolate(hand, [0, 1], [520, 300]), top: interpolate(hand, [0, 1], [260, 70]),
            opacity: interpolate(fr, [22, 30], [0, 1], clamp), transform: `scale(${press})`, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.5))" }}>
            <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10l.5-.1V8.5a1.5 1.5 0 0 1 3 0v1.7l.3-.1a1.5 1.5 0 0 1 2.7.9V15c0 3.3-2.2 6-5.5 6h-.9c-1.6 0-3-.7-4-1.9L4.6 15a1.5 1.5 0 0 1 2.2-2L9 15V11z" fill="#fff" stroke="#111" strokeWidth="0.9" />
          </svg>
        </div>
        <div style={{ fontFamily: F, fontWeight: 500, fontSize: 40, color: "rgba(255,255,255,0.7)", opacity: btn }}>Quyosh paneli yangiliklari shu yerda</div>
      </div>
    </AbsoluteFill>
  );
};

const BROLLS = [
  { s: 9.55, e: 10.95, src: "br_port.mp4", trim: 1.0, label: "XITOY", sub: "zavoddan to‘g‘ridan-to‘g‘ri" },
  { s: 15.55, e: 17.05, src: "br_truck.mp4", trim: 2.0, label: "HAR BIR NUQTAGA", sub: "O‘zbekiston bo‘ylab" },
  { s: 31.0, e: 33.13, src: "br_panel.mp4", trim: 3.0, label: "SIFATLI", sub: "original mahsulot" },
];

export const Isx2: React.FC = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = fr / fps;
  const z = zoomAt(Math.min(t, VIDEO_END));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 40%" }}>
        <Video src={staticFile("isx2_speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
        {BIGS.map((b, i) => (
          <Sequence key={i} name={`Fon matn ${i + 1}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
            <BigBlock b={b} />
          </Sequence>
        ))}
        <OffthreadVideo src={staticFile("isx2_person.webm")} transparent muted style={{ position: "absolute", width: W, height: H }} />
      </AbsoluteFill>
      {BROLLS.map((b, i) => (
        <Sequence key={i} name={`B-roll ${b.src}`} from={f(b.s)} durationInFrames={f(b.e - b.s)} layout="none">
          <BRoll src={b.src} trim={b.trim} dur={b.e - b.s} label={b.label} sub={b.sub} />
        </Sequence>
      ))}
      <Sequence name="Yakun: obuna" from={f(38.45)} layout="none">
        <EndCard />
      </Sequence>
      <Audio src={staticFile("isx2_audio.wav")} />
    </AbsoluteFill>
  );
};
