// Uysot "Ijara yoki uy?" — Valixonov "Ko'p sot" uslubi (ref-montaj skill)
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data.json";

const INTER = "Inter";
loadFont({ family: INTER, url: staticFile("Inter.woff2"), weight: "100 900" });
const W = 1080;
const TEAL = "#16A394";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outCubic = Easing.out(Easing.cubic);
type Wd = { t: string; at: number };
type Cap = { start: number; end: number; l1: Wd[]; l2: Wd[] };
type D = {
  total: number; cuts: number[]; punch: number[][];
  cutaways: { src: string; start: number; end: number; trim: number }[];
  caps: Cap[];
  hook: { small: string; big: string; end: number };
  cards: { t: string; sub: string; at: number }[]; cardsEnd: number;
  chip: { t: string; at: number; end: number };
  labels: { t: string; at: number; red: boolean }[]; labelsEnd: number;
  badge: number;
};
const d = data as unknown as D;

const CUTS = (() => {
  const s = new Set<number>(d.cuts);
  d.cutaways.forEach((c) => s.add(+c.end.toFixed(2)));
  return [...s].sort((a, b) => a - b);
})();
const entry = (t: number) => {
  let i = 0;
  while (i + 1 < CUTS.length && t >= CUTS[i + 1]) i++;
  const e = t - CUTS[i];
  const p = interpolate(e, [0, 0.35], [0, 1], { ...clamp, easing: outCubic });
  return { z: 1.14 - 0.14 * p, x: (i % 2 ? -36 : 36) * (1 - p), local: e, len: (CUTS[i + 1] ?? d.total) - CUTS[i] };
};

const Speaker: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps; const en = entry(t);
  const drift = 1 + 0.03 * Math.min(1, en.local / Math.max(en.len, 0.5));
  const punch = d.punch.some(([a, b]) => t >= a && t < b) ? 1.12 : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `translateX(${en.x}px) scale(${en.z * drift * punch})`, transformOrigin: "50% 32%" }}>
        <Video src={staticFile("speaker.mp4")} muted style={{ width: W, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Cutaway: React.FC<{ src: string; trim: number; dur: number }> = ({ src, trim, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = frame / (dur * fps);
  const e = interpolate(frame, [0, 0.35 * fps], [1.12, 1], { ...clamp, easing: outCubic });
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${e * (1.0 + 0.03 * p)})` }}>
        <Video src={staticFile(src)} trimBefore={Math.round(trim * fps)} muted style={{ width: W, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const pop = (f: number) => ({
  s: interpolate(f, [0, 4, 8], [0.35, 1.1, 1], { ...clamp, easing: Easing.out(Easing.quad) }),
  o: interpolate(f, [0, 3], [0, 1], clamp),
  b: interpolate(f, [0, 4], [6, 0], clamp),
});

const FadeWord: React.FC<{ w: Wd }> = ({ w }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = interpolate(frame - w.at * fps, [0, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return <span style={{ opacity: p, filter: `blur(${(1 - p) * 8}px)`, display: "inline-block", margin: "0 0.1em",
    transform: `translateY(${(1 - p) * 10}px)` }}>{w.t}</span>;
};
const Caption: React.FC<{ c: Cap }> = ({ c }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const dur = c.end - c.start;
  const out = interpolate(frame, [dur * fps - 4, dur * fps], [1, 0], clamp);
  const chars = c.l1.map((w) => w.t).join(" ").length;
  const fs = Math.min(96, Math.round(960 / (chars * 0.56)));
  return (
    <div style={{ position: "absolute", top: 1060, left: 40, width: W - 80, textAlign: "center", fontFamily: INTER, color: "white",
      opacity: out, textShadow: "0 2px 16px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.5)" }}>
      <div style={{ fontWeight: 800, fontSize: fs, letterSpacing: "-0.045em", lineHeight: 1.08 }}>
        {c.l1.map((w, i) => <FadeWord key={i} w={{ t: w.t, at: w.at }} />)}
      </div>
      {c.l2.length ? (
        <div style={{ fontWeight: 400, fontSize: 40, letterSpacing: "-0.02em", lineHeight: 1.25, marginTop: 6, color: "rgba(255,255,255,0.93)" }}>
          {c.l2.map((w, i) => <FadeWord key={i} w={w} />)}
        </div>
      ) : null}
    </div>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(frame + 2);
  const out = interpolate(frame, [d.hook.end * fps - 4, d.hook.end * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 250, width: W, display: "flex", justifyContent: "center", opacity: p.o * out }}>
      <div style={{ background: "#E11D2E", borderRadius: 14, padding: "14px 34px 18px", textAlign: "center", fontFamily: INTER, color: "white",
        transform: `scale(${p.s}) rotate(-1.5deg)`, filter: `blur(${p.b}px)`, boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
        <div style={{ fontWeight: 700, fontSize: 32 }}>{d.hook.small}</div>
        <div style={{ fontWeight: 800, fontSize: 84, letterSpacing: "-0.04em", lineHeight: 1.0 }}>{d.hook.big}</div>
      </div>
    </div>
  );
};

const CARD_W = 380, CARD_H = 190, SLOT = 0.5;
const GlassCard: React.FC<{ t: string; sub: string; at: number; i: number }> = ({ t, sub, at, i }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const f = frame - at * fps;
  if (f < 0) return null;
  const p = pop(f);
  const fly = interpolate(f, [16, 28], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = interpolate(fly, [0, 1], [W / 2, 50 + (CARD_W * SLOT) / 2]);
  const cy = interpolate(fly, [0, 1], [760, 250 + i * (CARD_H * SLOT + 16) + (CARD_H * SLOT) / 2]) - Math.sin(fly * Math.PI) * 60;
  const sc = p.s * interpolate(fly, [0, 1], [1, SLOT]);
  const end = interpolate(frame, [d.cardsEnd * fps - 6, d.cardsEnd * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: cx - CARD_W / 2, top: cy - CARD_H / 2, width: CARD_W, height: CARD_H,
      transform: `scale(${sc})`, opacity: p.o * end, filter: `blur(${p.b}px)`,
      borderRadius: 28, background: "linear-gradient(160deg, rgba(255,255,255,0.34), rgba(255,255,255,0.10))",
      border: "2.5px solid rgba(255,255,255,0.65)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
      boxShadow: "0 12px 34px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.5)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: INTER, color: "white", textShadow: "0 2px 10px rgba(0,0,0,0.4)" }}>
      <div style={{ fontWeight: 800, fontSize: 80, letterSpacing: "-0.045em", lineHeight: 1 }}>{t}</div>
      <div style={{ fontWeight: 500, fontSize: 32, marginTop: 6, opacity: 0.95 }}>{sub}</div>
    </div>
  );
};

const Chip: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(frame);
  const dur = d.chip.end - d.chip.at;
  const end = interpolate(frame, [dur * fps - 4, dur * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 300, width: W, display: "flex", justifyContent: "center", opacity: p.o * end }}>
      <div style={{ background: TEAL, borderRadius: 16, padding: "12px 34px 14px", fontFamily: INTER, fontWeight: 800, fontSize: 66,
        letterSpacing: "-0.03em", color: "white", transform: `scale(${p.s}) rotate(-1.5deg)`, filter: `blur(${p.b}px)`,
        boxShadow: `0 0 34px ${TEAL}99, 0 8px 20px rgba(0,0,0,0.35)` }}>{d.chip.t}</div>
    </div>
  );
};

const Label: React.FC<{ t: string; at: number; red: boolean; i: number }> = ({ t, at, red, i }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const f = frame - at * fps;
  if (f < 0) return null;
  const p = pop(f);
  const end = interpolate(frame, [d.labelsEnd * fps - 4, d.labelsEnd * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 270 + i * 120, width: W, display: "flex", justifyContent: "center", opacity: p.o * end }}>
      <div style={{ background: red ? "#E11D2E" : "white", color: red ? "white" : TEAL, borderRadius: 14, padding: "10px 28px 12px",
        fontFamily: INTER, fontWeight: 800, fontSize: 62, letterSpacing: "-0.04em",
        transform: `scale(${p.s}) rotate(${i ? 1.2 : -1.2}deg)`, filter: `blur(${p.b}px)`, boxShadow: "0 10px 28px rgba(0,0,0,0.45)" }}>{t}</div>
    </div>
  );
};

const Badge: React.FC = () => {
  const frame = useCurrentFrame();
  const p = pop(frame);
  const y = interpolate(frame, [0, 8], [40, 0], { ...clamp, easing: outCubic });
  return (
    <div style={{ position: "absolute", top: 1330, width: W, display: "flex", flexDirection: "column", alignItems: "center",
      opacity: p.o, transform: `translateY(${y}px) scale(${p.s})` }}>
      <div style={{ width: 170, height: 170, borderRadius: "50%", border: "5px solid white", background: TEAL,
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "white", letterSpacing: "0.02em" }}>UYSOT</div>
      <div style={{ marginTop: -16, background: "white", borderRadius: 30, padding: "6px 22px", fontFamily: INTER, fontWeight: 700,
        fontSize: 30, color: "#111", boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>Uysot</div>
    </div>
  );
};

export const Reel: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (t: number) => Math.round(t * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Speaker />
      {d.cutaways.map((c, i) => (
        <Sequence key={i} name={`Kadr: ${c.src}`} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none">
          <Cutaway src={c.src} trim={c.trim} dur={c.end - c.start} />
        </Sequence>
      ))}
      {d.caps.map((c, i) => (
        <Sequence key={i} name={`Subtitr ${i + 1}`} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none">
          <Caption c={c} />
        </Sequence>
      ))}
      <Sequence name="Hook" durationInFrames={f(d.hook.end)} layout="none"><Hook /></Sequence>
      {d.cards.map((c, i) => <GlassCard key={c.t} {...c} i={i} />)}
      <Sequence name="Chip" from={f(d.chip.at)} durationInFrames={f(d.chip.end - d.chip.at)} layout="none"><Chip /></Sequence>
      {d.labels.map((c, i) => <Label key={c.t} {...c} i={i} />)}
      <Sequence name="Logo" from={f(d.badge)} layout="none"><Badge /></Sequence>
      <Audio src={staticFile("audio.wav")} />
    </AbsoluteFill>
  );
};
