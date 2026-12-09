// Sardor Valixonov / "Ko'p sot" referens uslubi (DgpWM, DgkXe, DgXvE, DgXQN, DgSXq):
// - har kesimda kamera yaqindan uzoqqa "zoom-out" (0.35 s) + yengil surilish
// - qizil hook-yorliq, shisha (glass) kartochkalar burchakka uchib yig'iladi,
// - rangli chiplar "pop" (overshoot) bilan chiqadi, oxirida logo-avatar.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data.json";

const INTER = "Inter";
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "400" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "700" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "800" });
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outCubic = Easing.out(Easing.cubic);
const R = (data as unknown as { r: RData }).r;
type RData = {
  hook: { small: string; big: string; end: number };
  cards: { t: string; w: string; at: number }[]; cardsEnd: number;
  chips: { t: string; at: number; c: string }[]; chipsEnd: number;
  labelSets: { end: number; items: { t: string; at: number; red: boolean }[] }[];
  badge: number;
};

// Har kesim boshida: 1.14 -> 1.0 zoom-out, x bo'yicha 36 px suriladi (navbatma-navbat chap/o'ng)
const visualCuts = (): number[] => {
  const s = new Set<number>(data.cuts);
  data.cutaways.forEach((c) => s.add(+c.end.toFixed(2)));
  return [...s].sort((a, b) => a - b);
};
const CUTS = visualCuts();
const entry = (t: number) => {
  let i = 0;
  while (i + 1 < CUTS.length && t >= CUTS[i + 1]) i++;
  const e = t - CUTS[i];
  const p = interpolate(e, [0, 0.35], [0, 1], { ...clamp, easing: outCubic });
  return { z: 1.14 - 0.14 * p, x: (i % 2 ? -36 : 36) * (1 - p), idx: i, local: e, len: (CUTS[i + 1] ?? data.total) - CUTS[i] };
};

const Speaker: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps; const en = entry(t);
  const drift = 1 + 0.03 * Math.min(1, en.local / Math.max(en.len, 0.5));
  const punch = data.punch.some(([a, b]) => t >= a && t < b) ? 1.12 : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `translateX(${en.x}px) scale(${en.z * drift * punch})`, transformOrigin: "50% 32%" }}>
        <Video src={staticFile("speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Cutaway: React.FC<{ src: string; trim: number; dur: number; show?: boolean }> = ({ src, trim, dur, show }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = frame / (dur * fps);
  const e = interpolate(frame, [0, 0.35 * fps], [1.12, 1], { ...clamp, easing: outCubic });
  const tr = show
    ? `scale(${1.75 * e}) translateX(${interpolate(p, [0, 1], [90, -60])}px)`
    : `scale(${e * (1.0 + 0.03 * p)})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: tr, transformOrigin: show ? "45% 17%" : "50% 50%" }}>
        <Video src={staticFile(src)} trimBefore={Math.round(trim * fps)} muted objectFit="cover" style={{ width: W, height: H }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// "Pop": 0.35 -> 1.1 -> 1.0, xiralikdan chiqadi (referensdagi chip/yorliq)
const pop = (f: number) => {
  const s = interpolate(f, [0, 4, 8], [0.35, 1.1, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const o = interpolate(f, [0, 3], [0, 1], clamp);
  const b = interpolate(f, [0, 4], [6, 0], clamp);
  return { s, o, b };
};

// Ikki qatorli subtitr (Agzamov/Valixonov): 1-qator katta qalin, 2-qator kichik
type Wd = { t: string; at: number };
const FadeWord: React.FC<{ w: Wd }> = ({ w }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = interpolate(frame - w.at * fps, [0, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return <span style={{ opacity: p, filter: `blur(${(1 - p) * 8}px)`, display: "inline-block", margin: "0 0.1em",
    transform: `translateY(${(1 - p) * 10}px)` }}>{w.t}</span>;
};
const Caption2: React.FC<{ l1: Wd[]; l2: Wd[]; dur: number; last: boolean }> = ({ l1, l2, dur, last }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const out = interpolate(frame, [dur * fps - 4, dur * fps], [1, 0], clamp);
  const chars = l1.map((w) => w.t).join(" ").length;
  const fs = Math.min(last ? 104 : 96, Math.round(960 / (chars * 0.56)));
  return (
    <div style={{ position: "absolute", top: 1030, left: 40, width: W - 80, textAlign: "center", fontFamily: INTER, color: "white",
      opacity: out, textShadow: "0 2px 16px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.5)" }}>
      <div style={{ fontWeight: 800, fontSize: fs, letterSpacing: "-0.045em", lineHeight: 1.08 }}>
        {l1.map((w, i) => <FadeWord key={i} w={w} />)}
      </div>
      {l2.length ? (
        <div style={{ fontWeight: 400, fontSize: 38, letterSpacing: "-0.02em", lineHeight: 1.25, marginTop: 6, color: "rgba(255,255,255,0.93)" }}>
          {l2.map((w, i) => <FadeWord key={i} w={w} />)}
        </div>
      ) : null}
    </div>
  );
};

// Hook: qizil yorliq (oq kichik qator + katta qator), birinchi kadrdan ko'rinadi
const Hook: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(frame + 2);
  const out = interpolate(frame, [R.hook.end * fps - 4, R.hook.end * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 1000, width: W, display: "flex", justifyContent: "center", opacity: p.o * out }}>
      <div style={{ background: "#E11D2E", borderRadius: 14, padding: "14px 30px 16px", textAlign: "center", fontFamily: INTER, color: "white",
        transform: `scale(${p.s}) rotate(-1.5deg)`, filter: `blur(${p.b}px)`, boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
        <div style={{ fontWeight: 700, fontSize: 30, letterSpacing: "0.01em" }}>{R.hook.small}</div>
        <div style={{ fontWeight: 800, fontSize: 70, letterSpacing: "-0.04em", lineHeight: 1.0 }}>{R.hook.big}</div>
      </div>
    </div>
  );
};

// Shisha kartochka: markazda paydo bo'ladi, keyin chap tepaga uchib, ustma-ust yig'iladi
const CARD_W = 430, CARD_H = 170, SLOT = 0.5;
const GlassCard: React.FC<{ t: string; w: string; at: number; i: number }> = ({ t, w, at, i }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const f = frame - at * fps;
  if (f < 0) return null;
  const p = pop(f);
  const fly = interpolate(f, [12, 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = interpolate(fly, [0, 1], [W / 2, 60 + (CARD_W * SLOT) / 2]);
  const cy = interpolate(fly, [0, 1], [870, 250 + i * (CARD_H * SLOT + 14) + (CARD_H * SLOT) / 2]) - Math.sin(fly * Math.PI) * 60;
  const sc = p.s * interpolate(fly, [0, 1], [1, SLOT]);
  const end = interpolate(frame, [R.cardsEnd * fps - 6, R.cardsEnd * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: cx - CARD_W / 2, top: cy - CARD_H / 2, width: CARD_W, height: CARD_H,
      transform: `scale(${sc})`, opacity: p.o * end, filter: `blur(${p.b}px)`,
      borderRadius: 26, background: "linear-gradient(160deg, rgba(255,255,255,0.34), rgba(255,255,255,0.10))",
      border: "2.5px solid rgba(255,255,255,0.65)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
      boxShadow: "0 12px 34px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.5)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: INTER, fontWeight: 800, fontSize: 62, letterSpacing: "-0.04em", color: "white", textShadow: "0 2px 10px rgba(0,0,0,0.4)", lineHeight: 1.0 }}>
      <div>{t}</div>
      <div style={{ fontSize: 44, color: "#FFD23F", marginTop: 6 }}>{w}</div>
    </div>
  );
};

// Rangli chiplar (referensdagi "MUOMALASI ZO'R / MAHSULOTI ZO'R")
const Chip: React.FC<{ t: string; at: number; c: string; i: number }> = ({ t, at, c, i }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const f = frame - at * fps;
  if (f < 0) return null;
  const p = pop(f);
  const end = interpolate(frame, [R.chipsEnd * fps - 4, R.chipsEnd * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 300 + i * 104, right: 50, display: "flex", justifyContent: "flex-end", opacity: p.o * end }}>
      <div style={{ background: c, borderRadius: 16, padding: "10px 30px 12px", fontFamily: INTER, fontWeight: 800, fontSize: 60,
        letterSpacing: "-0.03em", color: "white", transform: `scale(${p.s}) rotate(${i % 2 ? 1.5 : -1.5}deg)`, filter: `blur(${p.b}px)`,
        boxShadow: `0 0 34px ${c}99, 0 8px 20px rgba(0,0,0,0.35)` }}>{t}</div>
    </div>
  );
};

// Qizil / oq yorliqlar ("LAVOZIMINGIZ / OBRO'YINGIZ")
const Label: React.FC<{ t: string; at: number; red: boolean; i: number; endT: number }> = ({ t, at, red, i, endT }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const f = frame - at * fps;
  if (f < 0) return null;
  const p = pop(f);
  const end = interpolate(frame, [endT * fps - 4, endT * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 1010 + i * 118, width: W, display: "flex", justifyContent: "center", opacity: p.o * end }}>
      <div style={{ background: red ? "#E11D2E" : "white", color: red ? "white" : "#E11D2E", borderRadius: 14, padding: "10px 28px 12px",
        fontFamily: INTER, fontWeight: 800, fontSize: red ? 82 : 60, letterSpacing: "-0.04em",
        transform: `scale(${p.s}) rotate(${i ? 1.2 : -1.2}deg)`, filter: `blur(${p.b}px)`, boxShadow: "0 10px 28px rgba(0,0,0,0.45)" }}>{t}</div>
    </div>
  );
};

// Oxirida: logo-avatar pastdan chiqadi
const Badge: React.FC = () => {
  const frame = useCurrentFrame();
  const p = pop(frame);
  const y = interpolate(frame, [0, 8], [40, 0], { ...clamp, easing: outCubic });
  return (
    <div style={{ position: "absolute", top: 1290, width: W, display: "flex", flexDirection: "column", alignItems: "center",
      opacity: p.o, transform: `translateY(${y}px) scale(${p.s})` }}>
      <Img src={staticFile("logo.png")} style={{ width: 170, height: 170, borderRadius: "50%", border: "5px solid white",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }} />
      <div style={{ marginTop: -16, background: "white", borderRadius: 30, padding: "6px 20px", fontFamily: INTER, fontWeight: 700,
        fontSize: 28, color: "#111", boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>Premium Solar</div>
    </div>
  );
};

const Note: React.FC = () => {
  const frame = useCurrentFrame();
  const p = pop(frame);
  return (
    <div style={{ position: "absolute", top: 230, width: W, textAlign: "center", fontFamily: INTER, opacity: p.o,
      textShadow: "0 3px 14px rgba(0,0,0,0.6)" }}>
      <div style={{ fontWeight: 800, fontSize: 96, color: "white", letterSpacing: "-0.045em", transform: `scale(${p.s})`, filter: `blur(${p.b}px)` }}>{data.note.l1}</div>
      <div style={{ fontWeight: 400, fontSize: 38, color: "rgba(255,255,255,0.92)", marginTop: 2 }}>{data.note.l2}</div>
    </div>
  );
};

export const Reel: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (t: number) => Math.round(t * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Speaker />
      {data.cutaways.map((c, i) => (
        <Sequence key={i} name={`Kadr: ${c.src}`} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none">
          <Cutaway src={c.src} trim={c.trim} dur={c.end - c.start} show={(c as { show?: boolean }).show} />
        </Sequence>
      ))}
      {data.caps2.map((c, i) => (
        <Sequence key={i} name={`Subtitr ${i + 1}`} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none">
          <Caption2 l1={c.l1} l2={c.l2} dur={c.end - c.start} last={i === data.caps2.length - 1} />
        </Sequence>
      ))}
      <Sequence name="Hook" durationInFrames={f(R.hook.end)} layout="none"><Hook /></Sequence>
      {R.cards.map((c, i) => <GlassCard key={c.t} t={c.t} w={c.w} at={c.at} i={i} />)}
      {R.chips.map((c, i) => <Chip key={c.t} {...c} i={i} />)}
      {R.labelSets.map((ls) => ls.items.map((c, i) => <Label key={c.t} {...c} i={i} endT={ls.end} />))}
      <Sequence name="CTA" from={f(data.note.start)} durationInFrames={f(data.note.end) - f(data.note.start)} layout="none"><Note /></Sequence>
      <Sequence name="Logo" from={f(R.badge)} layout="none"><Badge /></Sequence>
      <Audio src={staticFile("audio.wav")} />
    </AbsoluteFill>
  );
};
