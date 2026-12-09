// A0163 — G'ulomjon Alimov referensi (DgvDHshNrSY) uslubida.
// Yashil hook-quti (ko'krakdan tepaga ko'tariladi), tor qiya kalit iboralar + kichik izoh, qizil chiziq bilan inkor,
// odam orqasida katta raqam, sariq urg'u, tez-tez B-roll, qizil CTA + logo-avatar. Hammasi silliq (easeOutQuint).
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data_a.json";

loadFont({ family: "Inter", url: staticFile("InterVar.ttf"), weight: "400" });
loadFont({ family: "Inter", url: staticFile("InterVar.ttf"), weight: "600" });
loadFont({ family: "Inter", url: staticFile("InterVar.ttf"), weight: "800" });
loadFont({ family: "Anton", url: staticFile("AntonRegular.ttf") });
loadFont({ family: "MontX", url: staticFile("MontserratExtraBold.ttf") });
const W = 1080;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const quint = Easing.bezier(0.22, 1, 0.36, 1);
const sine = Easing.bezier(0.37, 0, 0.63, 1);
const SH = "0 3px 20px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.45)";

type W3 = { t: string; at: number };
type Cap = { start: number; end: number; top: string; big: W3[]; bottom: string; gold?: boolean };
type Key = { start: number; end: number; t: string; sub: string; strike?: number };
type D = {
  total: number; zoom: [number, number][];
  broll: { src: string; start: number; end: number; out?: boolean }[];
  hook: { l1: string; l2: string; end: number; up: number };
  caps: Cap[]; keys: Key[];
  behind: { start: number; end: number; t: string; cut: string }[];
  cta: { start: number };
};
const d = data as unknown as D;

const zoomAt = (t: number) => {
  const k = d.zoom;
  for (let i = 0; i + 1 < k.length; i++) if (t <= k[i + 1][0]) return interpolate(t, [k[i][0], k[i + 1][0]], [k[i][1], k[i + 1][1]], { ...clamp, easing: sine });
  return k[k.length - 1][1];
};
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const rv = (f: number, len = 12) => { const p = interpolate(f, [0, len], [0, 1], { ...clamp, easing: quint }); return { o: p, y: (1 - p) * 24, b: (1 - p) * 10 }; };
const outFade = (f: number, dur: number, len = 8) => interpolate(f, [dur - len, dur], [1, 0], { ...clamp, easing: sine });

const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ transform: `scale(${zoomAt(t)})`, transformOrigin: "50% 26%" }}>{children}</AbsoluteFill>;
};

// Odam orqasidagi katta raqam: fon videosi → raqam → kesilgan odam (alfa)
const Behind: React.FC<{ b: D["behind"][number] }> = ({ b }) => {
  const { f, fps } = useT();
  const dur = (b.end - b.start) * fps;
  const r = rv(f, 16); const o = outFade(f, dur, 10);
  const drift = interpolate(f, [0, dur], [1.0, 1.05]);
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: b.t.length < 3 ? 40 : 150, opacity: r.o * o }}>
        <div style={{ fontFamily: "Anton", fontSize: b.t.length < 3 ? 760 : 420, lineHeight: 1, letterSpacing: "-0.01em", color: "rgba(235,235,235,0.92)",
          transform: `translateY(${r.y * 2}px) scale(${drift}) skewX(-6deg)`, filter: `blur(${r.b}px)`, textShadow: "0 10px 50px rgba(0,0,0,0.35)" }}>{b.t}</div>
      </AbsoluteFill>
      <Cam><OffthreadVideo src={staticFile(b.cut)} muted transparent style={{ width: W, height: 1920 }} /></Cam>
    </>
  );
};

const BRoll: React.FC<{ b: D["broll"][number] }> = ({ b }) => {
  const { f, fps } = useT();
  const dur = (b.end - b.start) * fps;
  const inP = interpolate(f, [0, 0.3 * fps], [0, 1], { ...clamp, easing: quint });
  const o = b.out === false ? 1 : outFade(f, dur, 0.3 * fps);
  const s = interpolate(f, [0, dur], [1.0, 1.07]) * interpolate(inP, [0, 1], [1.05, 1]);
  return (
    <AbsoluteFill style={{ opacity: Math.min(inP, o), filter: `blur(${(1 - inP) * 8}px)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <Video src={staticFile(b.src)} muted objectFit="cover" style={{ width: W, height: 1920 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Yashil hook: ko'krak balandligida chiqadi, keyin tepaga silliq ko'tariladi
const Hook: React.FC = () => {
  const { f, fps } = useT();
  const dur = d.hook.end * fps;
  const p = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.4, 0.64, 1) });
  const up = interpolate(f, [d.hook.up * fps, d.hook.up * fps + 16], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const top = interpolate(up, [0, 1], [980, 230]);
  const sc = interpolate(up, [0, 1], [1, 0.82]);
  const o = outFade(f, dur, 8);
  return (
    <div style={{ position: "absolute", top, width: W, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.5) * o }}>
      <div style={{ background: "linear-gradient(180deg,#38C95A,#22A846)", borderRadius: 22, padding: "16px 34px 18px", textAlign: "center",
        fontFamily: "MontX", color: "white", transform: `scale(${(0.7 + 0.3 * p) * sc})`, boxShadow: "0 14px 40px rgba(0,0,0,0.35)", lineHeight: 1.02 }}>
        <div style={{ fontSize: 74, letterSpacing: "-0.01em" }}>{d.hook.l1}</div>
        <div style={{ fontSize: 46, letterSpacing: "0em", marginTop: 4 }}>{d.hook.l2}</div>
      </div>
    </div>
  );
};

// Oddiy subtitr: tepada kichik izoh, o'rtada katta kichik-harfli ibora (so'zma-so'z), pastda kichik qator
const Caption: React.FC<{ c: Cap }> = ({ c }) => {
  const { f, fps } = useT();
  const dur = (c.end - c.start) * fps;
  const o = outFade(f, dur, 7);
  const a = rv(f, 12), z = rv(f - 10, 12);
  const len = c.big.map((w) => w.t).join(" ").length;
  const fs = Math.min(92, Math.round(900 / (len * 0.52)));
  return (
    <div style={{ position: "absolute", top: 960, width: W, textAlign: "center", fontFamily: "Inter", color: "white", textShadow: SH,
      opacity: o, filter: `blur(${(1 - o) * 6}px)` }}>
      {c.top ? <div style={{ fontWeight: 400, fontSize: 36, opacity: a.o, transform: `translateY(${a.y}px)`, filter: `blur(${a.b}px)` }}>{c.top}</div> : null}
      <div style={{ fontWeight: 800, fontSize: fs, letterSpacing: "-0.045em", lineHeight: 1.05, marginTop: 4 }}>
        {c.big.map((w, i) => {
          const r = rv(f - w.at * fps, 11);
          return <span key={i} style={{ display: "inline-block", margin: "0 0.12em", opacity: r.o, transform: `translateY(${r.y}px)`, filter: `blur(${r.b}px)`,
            ...(c.gold ? { color: "#FFD43B", textShadow: "0 0 2px rgba(0,0,0,0.6), 0 4px 18px rgba(0,0,0,0.6)" } : {}) }}>{w.t}</span>;
        })}
      </div>
      {c.bottom ? <div style={{ fontWeight: 400, fontSize: 36, marginTop: 6, opacity: z.o, transform: `translateY(${z.y}px)`, filter: `blur(${z.b}px)` }}>{c.bottom}</div> : null}
    </div>
  );
};

// Kalit ibora: tor qiya BOSH HARF (Anton), ostida kichik izoh; ixtiyoriy qizil chiziq bilan chizib tashlash
const KeyLine: React.FC<{ k: Key }> = ({ k }) => {
  const { f, fps } = useT();
  const dur = (k.end - k.start) * fps;
  const o = outFade(f, dur, 8);
  const letters = k.t.split("");
  const s = rv(f - 8, 12);
  const strikeP = k.strike !== undefined ? interpolate(f, [k.strike * fps, k.strike * fps + 9], [0, 1], { ...clamp, easing: quint }) : 0;
  const fs = Math.min(150, Math.round(980 / (k.t.length * 0.47)));
  return (
    <div style={{ position: "absolute", top: 900, width: W, textAlign: "center", opacity: o, filter: `blur(${(1 - o) * 8}px)` }}>
      <div style={{ position: "relative", display: "inline-block", fontFamily: "Anton", fontSize: fs, lineHeight: 1.05, color: "white",
        transform: "skewX(-8deg)", textShadow: SH, letterSpacing: "0.005em" }}>
        {letters.map((ch, i) => {
          const r = rv(f - i * 0.9, 10);
          return <span key={i} style={{ display: "inline-block", opacity: r.o, transform: `translateY(${r.y * 1.4}px)`, filter: `blur(${r.b}px)`, whiteSpace: "pre" }}>{ch}</span>;
        })}
        {k.strike !== undefined ? (
          <div style={{ position: "absolute", left: -12, top: "52%", height: 12, width: `calc(${strikeP * 100}% + 24px)`, background: "#E5262E",
            borderRadius: 6, boxShadow: "0 2px 10px rgba(229,38,46,0.5)" }} />
        ) : null}
      </div>
      {k.sub ? <div style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 38, color: "white", textShadow: SH, marginTop: 2,
        opacity: s.o, transform: `translateY(${s.y}px)`, filter: `blur(${s.b}px)` }}>{k.sub}</div> : null}
    </div>
  );
};

const CTA: React.FC = () => {
  const { f } = useT();
  const a = rv(f, 14), b = rv(f - 6, 12), c = rv(f - 14, 14);
  const pop = interpolate(f - 6, [0, 10], [0.6, 1], { ...clamp, easing: Easing.bezier(0.34, 1.5, 0.64, 1) });
  return (
    <div style={{ position: "absolute", top: 930, width: W, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 38, color: "white", textShadow: SH, opacity: a.o, transform: `translateY(${a.y}px)` }}>pastdagi havola orqali</div>
      <div style={{ marginTop: 10, background: "white", borderRadius: 14, padding: "6px 26px 8px", opacity: b.o, transform: `scale(${pop}) rotate(-1.5deg)`,
        boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>
        <div style={{ fontFamily: "Anton", fontSize: 92, color: "#E5262E", transform: "skewX(-8deg)", lineHeight: 1.08 }}>RO‘YXATDAN O‘TING</div>
      </div>
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column", alignItems: "center", opacity: c.o, transform: `translateY(${c.y}px)` }}>
        <Img src={staticFile("logo.png")} style={{ width: 170, height: 170, borderRadius: "50%", border: "5px solid white", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }} />
        <div style={{ marginTop: -18, background: "white", borderRadius: 24, padding: "6px 20px", fontFamily: "Inter", fontWeight: 600, fontSize: 28, color: "#111",
          boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }}>@premiumsolar.uz</div>
      </div>
    </div>
  );
};

export const Alimov: React.FC = () => {
  const { fps } = useVideoConfig();
  const fr = (t: number) => Math.round(t * fps);
  const seq = (s: number, e: number) => ({ from: fr(s), durationInFrames: Math.max(1, fr(e) - fr(s)) });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam><Video src={staticFile("speaker_a.mp4")} muted objectFit="cover" style={{ width: W, height: 1920 }} /></Cam>
        {d.behind.map((b, i) => <Sequence key={i} name={`Orqada ${b.t}`} {...seq(b.start, b.end)} layout="none"><Behind b={b} /></Sequence>)}
      </AbsoluteFill>
      {d.broll.map((b, i) => <Sequence key={i} name={`B-roll ${b.src}`} {...seq(b.start, b.end)} layout="none"><BRoll b={b} /></Sequence>)}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.22) 60%, rgba(0,0,0,0.30) 100%)" }} />
      {d.caps.map((c, i) => <Sequence key={i} name={`Subtitr ${i + 1}`} {...seq(c.start, c.end)} layout="none"><Caption c={c} /></Sequence>)}
      {d.keys.map((k, i) => <Sequence key={i} name={`Kalit ${k.t}`} {...seq(k.start, k.end)} layout="none"><KeyLine k={k} /></Sequence>)}
      <Sequence name="Hook" durationInFrames={fr(d.hook.end)} layout="none"><Hook /></Sequence>
      <Sequence name="CTA" from={fr(d.cta.start)} layout="none"><CTA /></Sequence>
      <Audio src={staticFile("audio_a.wav")} />
    </AbsoluteFill>
  );
};
