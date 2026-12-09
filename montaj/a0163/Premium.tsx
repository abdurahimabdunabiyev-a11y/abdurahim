// A0163 — "premium" (After Effects uslubi) versiya.
// Qoidalar: kesish yo'q (jump cut yo'q), kamera faqat silliq sekin yaqinlashadi (easeInOut, 1.2–2.5 s),
// hamma grafika yuzdan pastda (y > 1150), animatsiyalar 10–16 kadr, blur + opacity + yumshoq siljish.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data_p.json";

const INTER = "Inter";
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "500" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "700" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "800" });
const W = 1080;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const quint = Easing.bezier(0.22, 1, 0.36, 1); // easeOutQuint — "After Effects" yumshoqligi
const sine = Easing.bezier(0.37, 0, 0.63, 1); // easeInOutSine — kamera
const GOLD = "#FFC94A";

type Word = { t: string; at: number };
type Cap = { start: number; end: number; l1: Word[]; l2: Word[] };
type Item = { t: string; sub?: string; at: number };
type D = {
  total: number;
  zoom: [number, number][];
  broll: { src: string; start: number; end: number; trim: number; from: number; to: number; ox: string; out?: boolean }[];
  caps: Cap[];
  hook: { small: string; big: string; start: number; end: number };
  lists: { title: string; start: number; end: number; items: Item[] }[];
  tags: { start: number; end: number; items: Item[] }[];
  cta: { start: number; l1: string; l2: string };
};
const d = data as unknown as D;

// Kamera: kalit nuqtalar orasida easeInOutSine — hech qachon sakramaydi
const zoomAt = (t: number) => {
  const k = d.zoom;
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i + 1 < k.length; i++) {
    const [t0, z0] = k[i], [t1, z1] = k[i + 1];
    if (t <= t1) return interpolate(t, [t0, t1], [z0, z1], { ...clamp, easing: sine });
  }
  return k[k.length - 1][1];
};

const Speaker: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const z = zoomAt(frame / fps);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 27%" }}>
        <Video src={staticFile("speaker_p.mp4")} muted objectFit="cover" style={{ width: W, height: 1920 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// B-roll: 0.45 s yumshoq kirish (opacity + 1.06→1 + blur), ichida sekin harakat, 0.4 s chiqish
const BRoll: React.FC<{ b: D["broll"][number] }> = ({ b }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const dur = (b.end - b.start) * fps;
  const inP = interpolate(frame, [0, 0.45 * fps], [0, 1], { ...clamp, easing: quint });
  const outP = b.out === false ? 1 : interpolate(frame, [dur - 0.4 * fps, dur], [1, 0], { ...clamp, easing: sine });
  const p = frame / dur;
  const s = interpolate(p, [0, 1], [b.from, b.to]) * interpolate(inP, [0, 1], [1.06, 1]);
  return (
    <AbsoluteFill style={{ opacity: Math.min(inP, outP), filter: `blur(${(1 - inP) * 10}px)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: b.ox }}>
        <Video src={staticFile(b.src)} trimBefore={Math.round(b.trim * fps)} muted objectFit="cover" style={{ width: W, height: 1920 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Pastki qismda yumshoq qoraytirish — matn o'qiladi, yuz tegilmaydi
const Shade: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.35) 65%, rgba(0,0,0,0.55) 100%)" }} />
);

const reveal = (f: number, len = 12) => {
  const p = interpolate(f, [0, len], [0, 1], { ...clamp, easing: quint });
  return { o: p, y: (1 - p) * 22, b: (1 - p) * 10 };
};

const WordIn: React.FC<{ w: Word; base: number }> = ({ w, base }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const r = reveal(frame - (base + w.at) * fps, 12);
  return <span style={{ display: "inline-block", margin: "0 0.12em", opacity: r.o, transform: `translateY(${r.y}px)`, filter: `blur(${r.b}px)` }}>{w.t}</span>;
};

const Caption: React.FC<{ c: Cap }> = ({ c }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const dur = (c.end - c.start) * fps;
  const out = interpolate(frame, [dur - 8, dur], [1, 0], { ...clamp, easing: sine });
  const outBlur = (1 - out) * 6;
  const len = c.l1.map((w) => w.t).join(" ").length;
  const fs = Math.min(84, Math.round(940 / (len * 0.56)));
  return (
    <div style={{ position: "absolute", top: 1180, left: 50, width: W - 100, textAlign: "center", fontFamily: INTER, color: "white",
      opacity: out, filter: `blur(${outBlur}px)`, textShadow: "0 2px 18px rgba(0,0,0,0.55)" }}>
      <div style={{ fontWeight: 800, fontSize: fs, letterSpacing: "-0.04em", lineHeight: 1.08 }}>
        {c.l1.map((w, i) => <WordIn key={i} w={w} base={0} />)}
      </div>
      {c.l2.length ? (
        <div style={{ fontWeight: 500, fontSize: 40, letterSpacing: "-0.02em", lineHeight: 1.25, marginTop: 10, color: "rgba(255,255,255,0.88)" }}>
          {c.l2.map((w, i) => <WordIn key={i} w={w} base={0} />)}
        </div>
      ) : null}
    </div>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const dur = (d.hook.end - d.hook.start) * fps;
  const a = reveal(frame, 16), b = reveal(frame - 6, 18);
  const out = interpolate(frame, [dur - 10, dur], [1, 0], { ...clamp, easing: sine });
  const line = interpolate(frame, [8, 30], [0, 1], { ...clamp, easing: quint });
  return (
    <div style={{ position: "absolute", top: 1130, width: W, textAlign: "center", fontFamily: INTER, color: "white", opacity: out,
      filter: `blur(${(1 - out) * 8}px)`, textShadow: "0 2px 18px rgba(0,0,0,0.55)" }}>
      <div style={{ fontWeight: 700, fontSize: 34, letterSpacing: "0.18em", opacity: a.o, transform: `translateY(${a.y}px)`, filter: `blur(${a.b}px)` }}>{d.hook.small}</div>
      <div style={{ margin: "16px auto 14px", height: 3, width: 220 * line, background: GOLD, borderRadius: 2 }} />
      <div style={{ fontWeight: 800, fontSize: 96, letterSpacing: "-0.045em", lineHeight: 1.0, opacity: b.o, transform: `translateY(${b.y}px)`, filter: `blur(${b.b}px)` }}>{d.hook.big}</div>
    </div>
  );
};

// Ro'yxat (panellar / invertorlar): pastda shisha qatorlar chapdan sekin sirpanib chiqadi, ustma-ust to'planadi
const List: React.FC<{ l: D["lists"][number] }> = ({ l }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const dur = (l.end - l.start) * fps;
  const out = interpolate(frame, [dur - 12, dur], [1, 0], { ...clamp, easing: sine });
  const t = reveal(frame, 14);
  const rowH = 86, n = l.items.length;
  const top = 1640 - n * rowH;
  return (
    <div style={{ position: "absolute", left: 70, top, width: 640, fontFamily: INTER, opacity: out, filter: `blur(${(1 - out) * 8}px)` }}>
      <div style={{ color: GOLD, fontWeight: 700, fontSize: 30, letterSpacing: "0.16em", marginBottom: 14, opacity: t.o, transform: `translateY(${t.y}px)` }}>{l.title}</div>
      {l.items.map((it, i) => {
        const r = reveal(frame - (it.at - l.start) * fps, 16);
        return (
          <div key={i} style={{ height: rowH - 12, marginBottom: 12, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "0 26px", background: "linear-gradient(100deg, rgba(255,255,255,0.20), rgba(255,255,255,0.07))",
            border: "1.5px solid rgba(255,255,255,0.35)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)", opacity: r.o, transform: `translateX(${-(1 - r.o) * 60}px)`, filter: `blur(${r.b}px)` }}>
            <span style={{ color: "white", fontWeight: 800, fontSize: 40, letterSpacing: "-0.03em" }}>{it.t}</span>
            {it.sub ? <span style={{ color: GOLD, fontWeight: 700, fontSize: 36, letterSpacing: "-0.02em" }}>{it.sub}</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// Urg'u yorliqlari: pastda, yumshoq ko'tarilib chiqadi
const Tags: React.FC<{ g: D["tags"][number] }> = ({ g }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const dur = (g.end - g.start) * fps;
  const out = interpolate(frame, [dur - 10, dur], [1, 0], { ...clamp, easing: sine });
  return (
    <div style={{ position: "absolute", top: 1170, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
      fontFamily: INTER, opacity: out, filter: `blur(${(1 - out) * 8}px)` }}>
      {g.items.map((it, i) => {
        const r = reveal(frame - (it.at - g.start) * fps, 16);
        const main = i === 0;
        return (
          <div key={i} style={{ opacity: r.o, transform: `translateY(${r.y}px) scale(${0.96 + 0.04 * r.o})`, filter: `blur(${r.b}px)`,
            padding: main ? "14px 34px 16px" : "10px 28px 12px", borderRadius: 18,
            background: main ? `linear-gradient(135deg, ${GOLD}, #F59E0B)` : "rgba(255,255,255,0.14)",
            border: main ? "none" : "1.5px solid rgba(255,255,255,0.4)", backdropFilter: "blur(14px)",
            color: main ? "#1A1300" : "white", fontWeight: 800, fontSize: main ? 76 : 46, letterSpacing: "-0.035em",
            boxShadow: main ? "0 14px 40px rgba(245,158,11,0.35)" : "0 10px 30px rgba(0,0,0,0.25)" }}>{it.t}</div>
        );
      })}
    </div>
  );
};

const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const a = reveal(frame, 16), b = reveal(frame - 8, 16), c = reveal(frame - 14, 18);
  const pulse = 1 + 0.015 * Math.sin(frame / 9);
  return (
    <div style={{ position: "absolute", top: 1100, width: W, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: INTER,
      color: "white", textShadow: "0 2px 18px rgba(0,0,0,0.55)" }}>
      <Img src={staticFile("logo.png")} style={{ width: 132, height: 132, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.9)",
        boxShadow: "0 12px 34px rgba(0,0,0,0.45)", opacity: a.o, transform: `translateY(${a.y}px) scale(${pulse})`, filter: `blur(${a.b}px)` }} />
      <div style={{ marginTop: 24, fontWeight: 800, fontSize: 70, letterSpacing: "-0.04em", opacity: b.o, transform: `translateY(${b.y}px)`, filter: `blur(${b.b}px)` }}>{d.cta.l1}</div>
      <div style={{ marginTop: 8, fontWeight: 500, fontSize: 40, color: "rgba(255,255,255,0.9)", opacity: c.o, transform: `translateY(${c.y}px)`, filter: `blur(${c.b}px)` }}>{d.cta.l2}</div>
    </div>
  );
};

export const Premium: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (t: number) => Math.round(t * fps);
  const seq = (s: number, e: number) => ({ from: f(s), durationInFrames: Math.max(1, f(e) - f(s)) });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Speaker />
      {d.broll.map((b, i) => (
        <Sequence key={i} name={`B-roll ${b.src}`} {...seq(b.start, b.end)} layout="none"><BRoll b={b} /></Sequence>
      ))}
      <Shade />
      <Sequence name="Hook" {...seq(d.hook.start, d.hook.end)} layout="none"><Hook /></Sequence>
      {d.caps.map((c, i) => (
        <Sequence key={i} name={`Subtitr ${i + 1}`} {...seq(c.start, c.end)} layout="none"><Caption c={c} /></Sequence>
      ))}
      {d.lists.map((l, i) => (
        <Sequence key={i} name={l.title} {...seq(l.start, l.end)} layout="none"><List l={l} /></Sequence>
      ))}
      {d.tags.map((g, i) => (
        <Sequence key={i} name={`Yorliq ${i + 1}`} {...seq(g.start, g.end)} layout="none"><Tags g={g} /></Sequence>
      ))}
      <Sequence name="CTA" from={f(d.cta.start)} layout="none"><CTA /></Sequence>
      <Audio src={staticFile("audio_p.wav")} />
    </AbsoluteFill>
  );
};
