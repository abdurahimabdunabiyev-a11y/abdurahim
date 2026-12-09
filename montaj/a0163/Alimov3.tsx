// A0163 v3 — Alimov uslubi (1-variant) + tuzatishlar: odam/B-roll navbatma-navbat, yaqin/uzoq kadr, Xitoy urg'usi, tugma belgisi.
// Yashil hook-quti (ko'krakdan tepaga ko'tariladi), tor qiya kalit iboralar + kichik izoh, qizil chiziq bilan inkor,
// odam orqasida katta raqam, sariq urg'u, tez-tez B-roll, qizil CTA + logo-avatar. Hammasi silliq (easeOutQuint).
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data_c.json";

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
type Shot = { k: "W" | "C"; start: number; end: number };
type D = {
  total: number; shots: Shot[];
  china: { start: number; end: number; l2at: number; l3at: number; l4at: number };
  button: { start: number; tap: number; end: number };
  outro: { start: number };
  broll: { src: string; start: number; end: number; out?: boolean }[];
  hook: { l1: string; l2: string; end: number; up: number };
  caps: Cap[]; keys: Key[];
  behind: { start: number; end: number; t: string; cut: string }[];
};
const d = data as unknown as D;

const inOut = Easing.bezier(0.65, 0, 0.35, 1);
// Uzoq (W) 1.00→1.035, yaqin (C) 1.30→1.34; almashish B-roll orqasida, ketma-ket odam kadrida 1.1 s silliq o'tish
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
const rv = (f: number, len = 12) => { const p = interpolate(f, [0, len], [0, 1], { ...clamp, easing: quint }); return { o: p, y: (1 - p) * 24, b: (1 - p) * 10 }; };
const outFade = (f: number, dur: number, len = 8) => interpolate(f, [dur - len, dur], [1, 0], { ...clamp, easing: sine });

const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useT();
  return <AbsoluteFill style={{ transform: `scale(${zoomAt(t)})`, transformOrigin: "50% 21%" }}>{children}</AbsoluteFill>;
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
  const inP = interpolate(f, [0, 0.42 * fps], [0, 1], { ...clamp, easing: sine });
  const o = b.out === false ? 1 : outFade(f, dur, 0.42 * fps);
  const s = interpolate(f, [0, dur], [1.0, 1.07]) * interpolate(inP, [0, 1], [1.04, 1]);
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
          <div style={{ position: "absolute", left: -12, top: "52%", height: 12, width: `calc((100% + 24px) * ${strikeP})`, opacity: strikeP > 0 ? 1 : 0, background: "#E5262E",
            borderRadius: 6, boxShadow: "0 2px 10px rgba(229,38,46,0.5)" }} />
        ) : null}
      </div>
      {k.sub ? <div style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 38, color: "white", textShadow: SH, marginTop: 2,
        opacity: s.o, transform: `translateY(${s.y}px)`, filter: `blur(${s.b}px)` }}>{k.sub}</div> : null}
    </div>
  );
};

// Xitoy urg'usi: samolyot → Shanxay ustida oltin "XITOYGA" (Anton, qiya) + yorug'lik chizig'i
const China: React.FC = () => {
  const { f, fps } = useT();
  const c = d.china; const dur = (c.end - c.start) * fps;
  const o = outFade(f, dur, 10);
  const a = rv(f - 3, 18), b = rv(f - c.l2at * fps, 14), l3 = rv(f - c.l3at * fps, 12), l4 = rv(f - c.l4at * fps, 12);
  const sweep = interpolate(f, [6, 42], [125, -25], { ...clamp, easing: sine });
  const drift = interpolate(f, [0, dur], [1, 1.05]);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0) 80%)" }} />
      <div style={{ position: "absolute", top: 600, width: W, textAlign: "center", transform: `scale(${drift})` }}>
        <div style={{ display: "inline-block", fontFamily: "Anton", fontSize: 260, lineHeight: 1.02, letterSpacing: "0.01em",
          background: `linear-gradient(100deg, #F7B500 0%, #FFE07A 30%, #FFF7DC ${sweep}%, #FFE07A ${sweep + 12}%, #F2A900 100%)`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          opacity: a.o, transform: `skewX(-8deg) scale(${1.2 - 0.2 * a.o})`,
          filter: `blur(${a.b * 1.6}px) drop-shadow(0 8px 34px rgba(255,190,40,${0.5 * a.o}))` }}>XITOYGA</div>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 76, letterSpacing: "-0.04em", color: "white", textShadow: SH, marginTop: 0,
          opacity: b.o, transform: `translateY(${b.y}px)`, filter: `blur(${b.b}px)` }}>sayohatga</div>
        <div style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 42, color: "white", textShadow: SH, marginTop: 16,
          opacity: l3.o, transform: `translateY(${l3.y}px)`, filter: `blur(${l3.b}px)` }}>o‘zimiz bilan birgalikda</div>
        <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 60, letterSpacing: "-0.04em", color: "white", textShadow: SH, marginTop: 2,
          opacity: l4.o, transform: `translateY(${l4.y}px)`, filter: `blur(${l4.b}px)` }}>olib ketamiz</div>
      </div>
    </AbsoluteFill>
  );
};

// "Pastdagi havola orqali ro'yxatdan o'ting": qizil yozuv + tugma belgisi, pastga o'qlar, bosish effekti
const Button: React.FC = () => {
  const { f, fps } = useT();
  const bt = d.button; const dur = (bt.end - bt.start) * fps;
  const a = rv(f, 14), b = rv(f - 6, 12), c = rv(f - 12, 16);
  const o = outFade(f, dur, 9);
  const pop = interpolate(f - 6, [0, 12], [0.7, 1], { ...clamp, easing: Easing.bezier(0.34, 1.35, 0.64, 1) });
  const tapF = (bt.tap - bt.start) * fps;
  const press = interpolate(f, [tapF - 2, tapF + 3, tapF + 12], [1, 0.93, 1], { ...clamp, easing: sine });
  const ring = interpolate(f, [tapF, tapF + 18], [0, 1], { ...clamp, easing: quint });
  const glow = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <div style={{ position: "absolute", top: 930, width: W, display: "flex", flexDirection: "column", alignItems: "center", opacity: o, filter: `blur(${(1 - o) * 5}px)` }}>
      <div style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 38, color: "white", textShadow: SH, opacity: a.o, transform: `translateY(${a.y}px)` }}>pastdagi havola orqali</div>
      <div style={{ marginTop: 10, background: "white", borderRadius: 14, padding: "6px 26px 8px", opacity: b.o, transform: `scale(${pop}) rotate(-1.5deg)`,
        boxShadow: "0 12px 30px rgba(0,0,0,0.35)" }}>
        <div style={{ fontFamily: "Anton", fontSize: 92, color: "#E5262E", transform: "skewX(-8deg)", lineHeight: 1.08 }}>RO‘YXATDAN O‘TING</div>
      </div>
      <div style={{ marginTop: 70, display: "flex", flexDirection: "column", alignItems: "center", opacity: c.o, transform: `translateY(${c.y * 2}px)`, filter: `blur(${c.b}px)` }}>
        <div style={{ position: "relative", transform: `scale(${press})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, background: "linear-gradient(180deg,#3BCB5E,#1FA347)", borderRadius: 80, padding: "20px 24px 20px 48px",
            boxShadow: `0 14px 40px rgba(0,0,0,0.35), 0 0 ${18 + 18 * glow}px rgba(59,203,94,${0.35 + 0.25 * glow})` }}>
            <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 46, color: "white", letterSpacing: "-0.03em" }}>Ro‘yxatdan o‘tish</div>
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="38" height="38" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" stroke="#1FA347" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
          <div style={{ position: "absolute", left: "55%", top: "50%", width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: "50%",
            border: "4px solid rgba(255,255,255,0.95)", opacity: ring > 0 ? 1 - ring : 0, transform: `scale(${0.5 + 2.2 * ring})` }} />
          <div style={{ position: "absolute", left: "55%", top: "50%", width: 46, height: 46, marginLeft: -23, marginTop: -23, borderRadius: "50%",
            background: "rgba(255,255,255,0.8)", boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
            opacity: interpolate(f, [tapF - 10, tapF - 4, tapF + 10, tapF + 18], [0, 1, 1, 0], clamp),
            transform: `translateY(${interpolate(f, [tapF - 10, tapF], [60, 0], { ...clamp, easing: quint })}px)` }} />
        </div>
        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {[0, 1, 2].map((i) => {
            const w = 0.25 + 0.75 * Math.max(0, Math.sin((f - i * 5) / 9));
            return <svg key={i} width="64" height="30" viewBox="0 0 64 30" style={{ opacity: w, marginTop: -4 }}>
              <path d="M8 6 L32 24 L56 6" stroke="white" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
          })}
        </div>
      </div>
    </div>
  );
};

const Outro: React.FC = () => {
  const { f } = useT();
  const r = rv(f - 4, 16);
  return (
    <div style={{ position: "absolute", top: 1000, width: W, display: "flex", flexDirection: "column", alignItems: "center",
      opacity: r.o, transform: `translateY(${r.y}px)`, filter: `blur(${r.b}px)` }}>
      <div style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 38, color: "white", textShadow: SH, marginBottom: 16 }}>menejerlarimiz siz bilan bog‘lanadi</div>
      <Img src={staticFile("logo.png")} style={{ width: 170, height: 170, borderRadius: "50%", border: "5px solid white", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }} />
      <div style={{ marginTop: -18, background: "white", borderRadius: 24, padding: "6px 20px", fontFamily: "Inter", fontWeight: 600, fontSize: 28, color: "#111",
        boxShadow: "0 6px 16px rgba(0,0,0,0.3)" }}>@premiumsolar.uz</div>
    </div>
  );
};

export const Alimov3: React.FC = () => {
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
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.22) 60%, rgba(0,0,0,0.30) 100%)" }} />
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
