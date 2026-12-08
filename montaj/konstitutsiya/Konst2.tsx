// 8-dekabr — silliq motion versiya: tilla "8" chiziladi, ichidan uchib o'tib panelga, sarlavha, mushakbozlik, kitob + logo.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";

const INTER = "Inter";
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "400" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "800" });
const W = 1080, H = 1920;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);
const GOLD = "#F2C66D";
const NAVY = "radial-gradient(ellipse at 50% 38%, #16305e 0%, #0a1733 45%, #040914 100%)";

// Tilla zarralar: sekin ko'tariladi va miltillaydi
const Particles: React.FC<{ n?: number; o?: number }> = ({ n = 70, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const x = random(`x${i}`) * W, s = 2 + random(`s${i}`) * 5, sp = 0.4 + random(`v${i}`) * 1.2;
        const y = ((random(`y${i}`) * (H + 200) - f * sp) % (H + 200) + H + 200) % (H + 200) - 100;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (12 + random(`t${i}`) * 20) + i));
        return <div key={i} style={{ position: "absolute", left: x + Math.sin((f + i * 20) / 40) * 14, top: y, width: s, height: s,
          borderRadius: "50%", background: GOLD, opacity: tw * 0.8, boxShadow: `0 0 ${s * 3}px ${GOLD}` }} />;
      })}
    </AbsoluteFill>
  );
};

// So'z pastdan niqob ichidan chiqadi
const Rise: React.FC<{ t: string; at: number; style: React.CSSProperties }> = ({ t, at, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 16], [0, 1], { ...C, easing: out });
  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", padding: "0.05em 0.02em", margin: "0 11px" }}>
      <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%)`, filter: `blur(${(1 - p) * 6}px)`, ...style }}>{t}</span>
    </span>
  );
};

const Clip: React.FC<{ src: string; z0: number; z1: number; len: number; rate?: number; style?: React.CSSProperties }> = ({ src, z0, z1, len, rate = 1, style }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, len], [z0, z1], C)})`, ...style }}>
      <Video src={staticFile(src)} muted playbackRate={rate} objectFit="cover" style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};

// 1. Tilla "8" chiziladi + DEKABR
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const dash = interpolate(f, [4, 52], [3000, 0], { ...C, easing: io });
  const fill = interpolate(f, [40, 66], [0, 1], C);
  const glow = interpolate(f, [52, 70, 100], [0, 1, 0.6], C);
  // 100–130: "8" ichidan uchib o'tish
  const fly = interpolate(f, [98, 132], [0, 1], { ...C, easing: Easing.in(Easing.cubic) });
  const z = 1 + fly * 9;
  const letters = "DEKABR".split("");
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Particles />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 41%", opacity: 1 - interpolate(fly, [0.55, 1], [0, 1], C),
        filter: `blur(${fly * 10}px)` }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFE7A8" /><stop offset="0.5" stopColor={GOLD} /><stop offset="1" stopColor="#B8862E" />
            </linearGradient>
          </defs>
          <text x={W / 2} y={1040} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={820}
            fill="url(#g)" fillOpacity={fill} stroke="url(#g)" strokeWidth={6} strokeDasharray={3000} strokeDashoffset={dash}
            style={{ filter: `drop-shadow(0 0 ${30 * glow}px rgba(242,198,109,0.55))` }}>8</text>
        </svg>
        <div style={{ position: "absolute", top: 1130, width: W, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 64,
          letterSpacing: "0.42em", color: "white", paddingLeft: "0.42em" }}>
          {letters.map((l, i) => {
            const p = interpolate(f - 50 - i * 4, [0, 14], [0, 1], { ...C, easing: out });
            return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 8}px)` }}>{l}</span>;
          })}
        </div>
        <div style={{ position: "absolute", top: 1240, left: W / 2 - 160, width: 320, height: 3, background: GOLD,
          transform: `scaleX(${interpolate(f, [70, 92], [0, 1], { ...C, easing: io })})` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Sarlavha: panel va mushakbozlik ustida turadi
const Title: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [len - 16, len], [1, 0], C);
  const y = interpolate(f, [0, len], [0, -30], C);
  return (
    <div style={{ position: "absolute", top: 640, width: W, textAlign: "center", fontFamily: INTER, color: "white", opacity: o,
      transform: `translateY(${y}px)`, textShadow: "0 4px 24px rgba(0,0,0,0.55)" }}>
      <div><Rise t="8-DEKABR" at={4} style={{ fontWeight: 800, fontSize: 40, letterSpacing: "0.3em", color: GOLD }} /></div>
      <div style={{ lineHeight: 1.02, marginTop: 14 }}><Rise t="Konstitutsiya" at={12} style={{ fontWeight: 800, fontSize: 118, letterSpacing: "-0.045em" }} /></div>
      <div style={{ lineHeight: 1.05 }}>
        <Rise t="kuni" at={24} style={{ fontWeight: 800, fontSize: 118, letterSpacing: "-0.045em" }} />
        <Rise t="muborak!" at={32} style={{ fontWeight: 800, fontSize: 118, letterSpacing: "-0.045em", color: GOLD }} />
      </div>
      <div style={{ margin: "26px auto 0", width: 300, height: 3, background: GOLD,
        transform: `scaleX(${interpolate(f, [46, 70], [0, 1], { ...C, easing: io })})` }} />
    </div>
  );
};

// Oxiri: kitob kartasi 3D'da sekin buriladi, logo va tilak
const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 30], [0, 1], { ...C, easing: out });
  const ry = interpolate(f, [0, 115], [-20, -5], { ...C, easing: out });
  const float = Math.sin(f / 22) * 8;
  const lp = interpolate(f, [22, 32, 38], [0.3, 1.08, 1], C);
  const lo = interpolate(f, [22, 28], [0, 1], C);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Particles o={0.8} />
      <div style={{ position: "absolute", top: 210, width: W, display: "flex", justifyContent: "center", opacity: lo, transform: `scale(${lp})` }}>
        <Img src={staticFile("logo.png")} style={{ width: 170, height: 170, borderRadius: "50%", border: `3px solid ${GOLD}`,
          boxShadow: "0 0 40px rgba(242,198,109,0.35)" }} />
      </div>
      <AbsoluteFill style={{ perspective: 1400 }}>
        <div style={{ position: "absolute", left: 140, top: 430 + float + (1 - enter) * 120, width: 800, height: 900,
          transform: `rotateY(${ry}deg) rotateX(4deg) scale(${0.9 + 0.1 * enter})`, opacity: enter, borderRadius: 28, overflow: "hidden",
          boxShadow: "0 40px 80px rgba(0,0,0,0.55), 0 0 0 2px rgba(242,198,109,0.5)" }}>
          <Img src={staticFile("k_book.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 45%" }} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 1385, width: W, textAlign: "center", fontFamily: INTER, color: "white" }}>
        <div>
          {["Yurtimiz", "tinch,", "uyingiz", "fayzli", "bo‘lsin"].map((t, i) => <Rise key={t} t={t} at={38 + i * 5} style={{ fontWeight: 800, fontSize: 50, letterSpacing: "-0.03em" }} />)}
        </div>
        <div style={{ marginTop: 10 }}><Rise t="Premium Solar jamoasi" at={66} style={{ fontWeight: 400, fontSize: 34, color: GOLD, letterSpacing: "0.04em" }} /></div>
      </div>
    </AbsoluteFill>
  );
};

const Soft: React.FC<{ len: number; inF: number; outF: number; children: React.ReactNode }> = ({ len, inF, outF, children }) => {
  const f = useCurrentFrame();
  const a = inF ? interpolate(f, [0, inF], [0, 1], C) : 1;
  const b = outF ? interpolate(f, [len - outF, len], [1, 0], C) : 1;
  const bl = (inF ? interpolate(f, [0, inF], [12, 0], C) : 0) + (outF ? interpolate(f, [len - outF, len], [0, 12], C) : 0);
  return <AbsoluteFill style={{ opacity: Math.min(a, b), filter: bl > 0.1 ? `blur(${bl}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Konst2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#040914" }}>
    <Sequence name="Panel + aks" from={112} durationInFrames={146} layout="none">
      <Soft len={146} inF={20} outF={0}>
        <Clip src="k_surface.mp4" z0={1.35} z1={1.0} len={146} rate={0.75} />
        <Clip src="k_refl.mp4" z0={1.2} z1={1.1} len={146} rate={0.75} style={{ mixBlendMode: "screen", opacity: 0.65 }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,9,20,0.55) 0%, rgba(4,9,20,0.1) 45%, rgba(4,9,20,0.6) 100%)" }} />
      </Soft>
    </Sequence>
    <Sequence name="Mushakbozlik" from={238} durationInFrames={112} layout="none">
      <Soft len={112} inF={22} outF={22}>
        <Clip src="k_fire.mp4" z0={1.15} z1={1.0} len={112} rate={1.1} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,9,20,0.35), rgba(4,9,20,0) 50%, rgba(4,9,20,0.45))" }} />
      </Soft>
    </Sequence>
    <Sequence name="Intro 8" from={0} durationInFrames={134} layout="none"><Intro /></Sequence>
    <Sequence name="Sarlavha" from={128} durationInFrames={204} layout="none"><Title len={204} /></Sequence>
    <Sequence name="Final" from={330} durationInFrames={120} layout="none"><Soft len={120} inF={20} outF={0}><Finale /></Soft></Sequence>
    <Audio src={staticFile("k2_audio.wav")} />
  </AbsoluteFill>
);
