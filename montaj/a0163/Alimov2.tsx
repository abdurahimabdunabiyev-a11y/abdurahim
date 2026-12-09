// A0163 v2 — Alimov uslubi, 2-tahrir.
// Shrift: Manrope (subtitr) + Unbounded (kalit iboralar). To'liq so'zma-so'z subtitr, faol so'z yorishadi.
// Odam ↔ B-roll navbatma-navbat (odam kamida ~2 s), yaqin/uzoq kadr B-roll orqasida almashadi.
// Xitoy: samolyot → Shanxay + oltin "XITOYGA". Pastdagi tugma: tugma belgisi + bosish.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data_b.json";

loadFont({ family: "Manrope", url: staticFile("ManropeExtraBold.ttf"), weight: "800" });
loadFont({ family: "Manrope", url: staticFile("ManropeSemiBold.ttf"), weight: "600" });
loadFont({ family: "Manrope", url: staticFile("ManropeMedium.ttf"), weight: "500" });
loadFont({ family: "Unbounded", url: staticFile("UnboundedSemiBold.ttf"), weight: "600" });
loadFont({ family: "Unbounded", url: staticFile("UnboundedBold.ttf"), weight: "700" });
loadFont({ family: "Unbounded", url: staticFile("UnboundedBlack.ttf"), weight: "900" });
const W = 1080;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const quint = Easing.bezier(0.22, 1, 0.36, 1);
const sine = Easing.bezier(0.37, 0, 0.63, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const SH = "0 2px 4px rgba(0,0,0,0.35), 0 6px 26px rgba(0,0,0,0.45)";
const GOLD = "#FFD24A";

type Shot = { k: "W" | "C"; start: number; end: number };
type CW = { t: string; at: number; g: boolean };
type Cap = { start: number; end: number; w: CW[] };
type Key = { start: number; end: number; t: string; sub: string; strike?: number };
type D = {
  total: number; shots: Shot[];
  broll: { src: string; start: number; end: number; out?: boolean }[];
  hook: { l1: string; l2: string; end: number; up: number };
  caps: Cap[]; keys: Key[];
  behind: { start: number; end: number; t: string; cut: string }[];
  china: { start: number; end: number; l2at: number; l3at: number; l4at: number };
  button: { start: number; tap: number; end: number };
  outro: { start: number };
};
const d = data as unknown as D;

// Virtual kamera: uzoq (W) 1.00→1.035, yaqin (C) 1.30→1.34; ketma-ket ikki odam kadrida silliq o'tish (1 s)
const base = (s: Shot, t: number) => {
  const p = interpolate(t, [s.start, s.end], [0, 1], { ...clamp, easing: sine });
  return s.k === "W" ? 1 + 0.035 * p : 1.3 + 0.04 * p;
};
const zoomAt = (t: number) => {
  const sh = d.shots;
  for (let i = 0; i < sh.length; i++) {
    const s = sh[i];
    if (t < s.end || i === sh.length - 1) {
      if (t < s.start) return base(s, t);
      const prev = sh[i - 1];
      if (prev && Math.abs(prev.end - s.start) < 0.05) {
        const m = interpolate(t, [s.start, s.start + 1.1], [0, 1], { ...clamp, easing: inOut });
        return base(prev, prev.end) * (1 - m) + base(s, t) * m;
      }
      return base(s, t);
    }
  }
  return 1;
};
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const rv = (f: number, len = 12) => { const p = interpolate(f, [0, len], [0, 1], { ...clamp, easing: quint }); return { p, o: p, y: (1 - p) * 22, b: (1 - p) * 9 }; };
const outFade = (f: number, dur: number, len = 8) => interpolate(f, [dur - len, dur], [1, 0], { ...clamp, easing: sine });

const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ transform: `scale(${zoomAt(t)})`, transformOrigin: "50% 21%" }}>{children}</AbsoluteFill>;
};

const Behind: React.FC<{ b: D["behind"][number] }> = ({ b }) => {
  const { f, fps } = useT();
  const dur = (b.end - b.start) * fps;
  const r = rv(f, 18); const o = outFade(f, dur, 8);
  const big = b.t.length < 3;
  const drift = interpolate(f, [0, dur], [1.0, 1.04]);
  return (
    <>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: big ? 30 : 170, opacity: r.o * o }}>
        <div style={{ fontFamily: "Unbounded", fontWeight: 900, fontSize: big ? 720 : 250, lineHeight: 1, letterSpacing: "-0.04em",
          color: "rgba(240,240,240,0.93)", transform: `translateY(${r.y * 2}px) scale(${drift * (0.94 + 0.06 * r.p)})`, filter: `blur(${r.b}px)`,
          textShadow: "0 12px 60px rgba(0,0,0,0.3)" }}>{b.t}</div>
      </AbsoluteFill>
      <Cam><OffthreadVideo src={staticFile(b.cut)} muted transparent style={{ width: W, height: 1920 }} /></Cam>
    </>
  );
};

const BRoll: React.FC<{ b: D["broll"][number] }> = ({ b }) => {
  const { f, fps } = useT();
  const dur = (b.end - b.start) * fps;
  const inP = interpolate(f, [0, 0.42 * fps], [0, 1], { ...clamp, easing: sine });
  const o = b.out === false ? 1 : outFade(f, dur, 0.42 * fps);
  const s = interpolate(f, [0, dur], [1.0, 1.06]) * interpolate(inP, [0, 1], [1.04, 1]);
  return (
    <AbsoluteFill style={{ opacity: Math.min(inP, o), filter: `blur(${(1 - inP) * 6}px)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <Video src={staticFile(b.src)} muted objectFit="cover" style={{ width: W, height: 1920 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => {
  const { f, fps } = useT();
  const dur = d.hook.end * fps;
  const p = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: quint });
  const up = interpolate(f, [d.hook.up * fps, d.hook.up * fps + 20], [0, 1], { ...clamp, easing: inOut });
  const top = interpolate(up, [0, 1], [1000, 250]);
  const sc = interpolate(up, [0, 1], [1, 0.84]);
  const o = outFade(f, dur, 10);
  return (
    <div style={{ position: "absolute", top, width: W, display: "flex", justifyContent: "center", opacity: p * o, filter: `blur(${(1 - p) * 8 + (1 - o) * 6}px)` }}>
      <div style={{ background: "linear-gradient(180deg,#3BCB5E,#1FA347)", borderRadius: 28, padding: "20px 38px 22px", textAlign: "center",
        color: "white", transform: `scale(${(0.9 + 0.1 * p) * sc})`, boxShadow: "0 16px 44px rgba(0,0,0,0.32)" }}>
        <div style={{ fontFamily: "Unbounded", fontWeight: 700, fontSize: 62, letterSpacing: "-0.02em", lineHeight: 1.05 }}>{d.hook.l1}</div>
        <div style={{ fontFamily: "Manrope", fontWeight: 600, fontSize: 40, marginTop: 6, opacity: 0.95 }}>{d.hook.l2}</div>
      </div>
    </div>
  );
};

// To'liq subtitr: Manrope ExtraBold, gap boshidagi so'zlar xira, aytilgani to'liq oq (oltin urg'u)
const Caption: React.FC<{ c: Cap }> = ({ c }) => {
  const { f, fps } = useT();
  const dur = (c.end - c.start) * fps;
  const r = rv(f, 11); const o = outFade(f, dur, 6);
  const len = c.w.map((w) => w.t).join(" ").length;
  const fs = Math.min(80, Math.round(930 / (len * 0.6)));
  return (
    <div style={{ position: "absolute", top: 1120, width: W, textAlign: "center", fontFamily: "Manrope", fontWeight: 800, fontSize: fs,
      letterSpacing: "-0.025em", lineHeight: 1.1, color: "white", textShadow: SH,
      opacity: r.o * o, transform: `translateY(${r.y}px)`, filter: `blur(${r.b + (1 - o) * 5}px)` }}>
      {c.w.map((w, i) => {
        const a = interpolate(f - w.at * fps, [-2, 5], [0, 1], { ...clamp, easing: sine });
        return <span key={i} style={{ display: "inline-block", margin: "0 0.14em", opacity: 0.42 + 0.58 * a,
          color: w.g ? (a > 0.5 ? GOLD : "white") : "white", transform: `scale(${1 + 0.03 * Math.sin(a * Math.PI)})` }}>{w.t}</span>;
      })}
    </div>
  );
};

// Kalit ibora: Unbounded Bold, pastdan ochiladi; ostida Manrope izoh; ixtiyoriy qizil chiziq
const KeyLine: React.FC<{ k: Key }> = ({ k }) => {
  const { f, fps } = useT();
  const dur = (k.end - k.start) * fps;
  const o = outFade(f, dur, 8);
  const s = rv(f - 7, 13);
  const strikeP = k.strike !== undefined ? interpolate(f, [k.strike * fps, k.strike * fps + 12], [0, 1], { ...clamp, easing: quint }) : 0;
  const fs = Math.min(100, Math.round(960 / (k.t.length * 0.8)));
  const words = k.t.split(" ");
  return (
    <div style={{ position: "absolute", top: 1080, width: W, textAlign: "center", opacity: o, filter: `blur(${(1 - o) * 7}px)` }}>
      <div style={{ position: "relative", display: "inline-block", fontFamily: "Unbounded", fontWeight: 700, fontSize: fs, lineHeight: 1.12,
        color: "white", textShadow: SH, letterSpacing: "-0.02em" }}>
        {words.map((w, i) => {
          const r = rv(f - i * 3, 13);
          return (
            <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", margin: "0 0.12em", paddingBottom: 6 }}>
              <span style={{ display: "inline-block", transform: `translateY(${(1 - r.p) * 70}%)`, opacity: r.o, filter: `blur(${r.b * 0.6}px)` }}>{w}</span>
            </span>
          );
        })}
        {k.strike !== undefined ? (
          <div style={{ position: "absolute", left: -14, top: "50%", height: 11, width: `calc((100% + 28px) * ${strikeP})`, opacity: strikeP > 0 ? 1 : 0, background: "#E8333A",
            borderRadius: 6, boxShadow: "0 2px 12px rgba(232,51,58,0.5)" }} />
        ) : null}
      </div>
      {k.sub ? <div style={{ fontFamily: "Manrope", fontWeight: 600, fontSize: 42, color: k.sub.includes("W") ? GOLD : "white", textShadow: SH, marginTop: 6,
        opacity: s.o, transform: `translateY(${s.y}px)`, filter: `blur(${s.b}px)` }}>{k.sub}</div> : null}
    </div>
  );
};

// Xitoy urg'usi: oltin "XITOYGA" + yorug'lik chizig'i, keyin "SAYOHATGA", kichik qatorlar
const China: React.FC = () => {
  const { f, fps } = useT();
  const c = d.china; const dur = (c.end - c.start) * fps;
  const o = outFade(f, dur, 10);
  const a = rv(f - 3, 18), b = rv(f - c.l2at * fps, 14), l3 = rv(f - c.l3at * fps, 12), l4 = rv(f - c.l4at * fps, 12);
  const sweep = interpolate(f, [6, 40], [120, -20], { ...clamp, easing: sine });
  const drift = interpolate(f, [0, dur], [1, 1.05]);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0) 80%)" }} />
      <div style={{ position: "absolute", top: 560, width: W, textAlign: "center", transform: `scale(${drift})` }}>
        <div style={{ fontFamily: "Unbounded", fontWeight: 900, fontSize: 150, letterSpacing: "-0.03em", lineHeight: 1,
          background: `linear-gradient(100deg, #F7B500 0%, #FFE07A 30%, #FFF6D8 ${sweep}%, #FFE07A ${sweep + 12}%, #F2A900 100%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          opacity: a.o, transform: `scale(${1.18 - 0.18 * a.p})`, filter: `blur(${a.b * 1.6}px) drop-shadow(0 6px 30px rgba(255,190,40,${0.45 * a.p}))` }}>XITOYGA</div>
        <div style={{ fontFamily: "Unbounded", fontWeight: 600, fontSize: 70, letterSpacing: "0.16em", color: "white", textShadow: SH, marginTop: 14,
          opacity: b.o, transform: `translateY(${b.y}px)`, filter: `blur(${b.b}px)` }}>SAYOHATGA</div>
        <div style={{ fontFamily: "Manrope", fontWeight: 600, fontSize: 44, color: "white", textShadow: SH, marginTop: 30,
          opacity: l3.o, transform: `translateY(${l3.y}px)`, filter: `blur(${l3.b}px)` }}>o‘zimiz bilan birgalikda</div>
        <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 54, color: GOLD, textShadow: SH, marginTop: 4,
          opacity: l4.o, transform: `translateY(${l4.y}px)`, filter: `blur(${l4.b}px)` }}>olib ketamiz</div>
      </div>
    </AbsoluteFill>
  );
};

// "Pastdagi havola": tugma belgisi, pastga ko'rsatuvchi o'qlar va bosish effekti
const Button: React.FC = () => {
  const { f, fps } = useT();
  const bt = d.button; const dur = (bt.end - bt.start) * fps;
  const r = rv(f, 16); const o = outFade(f, dur, 9);
  const tapF = (bt.tap - bt.start) * fps;
  const press = interpolate(f, [tapF - 2, tapF + 3, tapF + 12], [1, 0.94, 1], { ...clamp, easing: sine });
  const ring = interpolate(f, [tapF, tapF + 18], [0, 1], { ...clamp, easing: quint });
  const glow = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <div style={{ position: "absolute", top: 1330, width: W, display: "flex", flexDirection: "column", alignItems: "center",
      opacity: r.o * o, transform: `translateY(${r.y * 2.5}px)`, filter: `blur(${r.b + (1 - o) * 5}px)` }}>
      <div style={{ position: "relative", transform: `scale(${press})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, background: "white", borderRadius: 80, padding: "22px 26px 22px 52px",
          boxShadow: `0 14px 40px rgba(0,0,0,0.35), 0 0 ${20 + 20 * glow}px rgba(59,203,94,${0.35 + 0.25 * glow})` }}>
          <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 50, color: "#111", letterSpacing: "-0.02em" }}>Ro‘yxatdan o‘tish</div>
          <div style={{ width: 78, height: 78, borderRadius: "50%", background: "linear-gradient(180deg,#3BCB5E,#1FA347)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="40" height="40" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
        {/* bosish nuqtasi */}
        <div style={{ position: "absolute", left: "56%", top: "50%", width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: "50%",
          border: "4px solid rgba(255,255,255,0.9)", opacity: ring > 0 ? 1 - ring : 0, transform: `scale(${0.5 + 2.2 * ring})` }} />
        <div style={{ position: "absolute", left: "56%", top: "50%", width: 46, height: 46, marginLeft: -23, marginTop: -23, borderRadius: "50%",
          background: "rgba(255,255,255,0.75)", boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
          opacity: interpolate(f, [tapF - 10, tapF - 4, tapF + 10, tapF + 18], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(f, [tapF - 10, tapF], [60, 0], { ...clamp, easing: quint })}px)` }} />
      </div>
      {/* pastga o'qlar */}
      <div style={{ marginTop: 26, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {[0, 1, 2].map((i) => {
          const w = 0.25 + 0.75 * Math.max(0, Math.sin((f - i * 5) / 9));
          return <svg key={i} width="64" height="30" viewBox="0 0 64 30" style={{ opacity: w, marginTop: -4 }}>
            <path d="M8 6 L32 24 L56 6" stroke="white" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        })}
      </div>
    </div>
  );
};

const Outro: React.FC = () => {
  const { f } = useT();
  const r = rv(f - 4, 16);
  return (
    <div style={{ position: "absolute", top: 1330, width: W, display: "flex", flexDirection: "column", alignItems: "center",
      opacity: r.o, transform: `translateY(${r.y}px)`, filter: `blur(${r.b}px)` }}>
      <Img src={staticFile("logo.png")} style={{ width: 170, height: 170, borderRadius: "50%", border: "5px solid white", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }} />
      <div style={{ marginTop: -18, background: "white", borderRadius: 26, padding: "8px 24px", fontFamily: "Manrope", fontWeight: 800, fontSize: 30, color: "#111",
        boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }}>@premiumsolar.uz</div>
    </div>
  );
};

export const Alimov2: React.FC = () => {
  const { fps } = useVideoConfig();
  const fr = (t: number) => Math.round(t * fps);
  const seq = (s: number, e: number) => ({ from: fr(s), durationInFrames: Math.max(1, fr(e) - fr(s)) });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam><Video src={staticFile("speaker_hi.mp4")} muted objectFit="cover" style={{ width: W, height: 1920 }} /></Cam>
        {d.behind.map((b, i) => <Sequence key={i} name={`Orqada ${b.t}`} {...seq(b.start, b.end)} layout="none"><Behind b={b} /></Sequence>)}
      </AbsoluteFill>
      {d.broll.map((b, i) => <Sequence key={i} name={`B-roll ${b.src}`} {...seq(b.start, b.end)} layout="none"><BRoll b={b} /></Sequence>)}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.2) 62%, rgba(0,0,0,0.3) 100%)" }} />
      <Sequence name="Xitoy" {...seq(d.china.start, d.china.end)} layout="none"><China /></Sequence>
      {d.caps.map((c, i) => <Sequence key={i} name={`Subtitr ${i + 1}`} {...seq(c.start, c.end)} layout="none"><Caption c={c} /></Sequence>)}
      {d.keys.map((k, i) => <Sequence key={i} name={`Kalit ${k.t}`} {...seq(k.start, k.end)} layout="none"><KeyLine k={k} /></Sequence>)}
      <Sequence name="Hook" durationInFrames={fr(d.hook.end)} layout="none"><Hook /></Sequence>
      <Sequence name="Tugma" {...seq(d.button.start, d.button.end)} layout="none"><Button /></Sequence>
      <Sequence name="Logo" from={fr(d.outro.start)} layout="none"><Outro /></Sequence>
      <Audio src={staticFile("audio_b.wav")} />
    </AbsoluteFill>
  );
};
