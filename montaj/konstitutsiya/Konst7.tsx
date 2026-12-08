// 8-dekabr v7 — bulutli versiyaning yaxshilangani: 4K haqiqiy bulut kadri, 3D panel/kitob/atlas lenta (k7_base.mp4),
// premium yozuv: Playfair Display italic + Manrope ExtraBold, yumshoq xiralikdan ochilish.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

loadFont({ family: "PlayIt", url: staticFile("k6_play_it.ttf"), weight: "500", style: "italic" });
loadFont({ family: "ManX", url: staticFile("k7_manrope800.ttf"), weight: "800" });
loadFont({ family: "Manrope", url: staticFile("k6_manrope.ttf"), weight: "500" });
const W = 1080;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);

const In: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dur = 26, children, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], { ...C, easing: out });
  return (
    <div style={{ position: "absolute", width: W, textAlign: "center", opacity: p, filter: `blur(${(1 - p) * 14}px)`,
      transform: `scale(${1.08 - 0.08 * p})`, ...style }}>{children}</div>
  );
};

export const Konst7: React.FC = () => {
  const f = useCurrentFrame();
  const big: React.CSSProperties = { fontFamily: "ManX", fontWeight: 800, fontSize: 104, letterSpacing: -1, lineHeight: 1,
    color: "#ffffff", textShadow: "0 6px 30px rgba(10,50,100,0.35), 0 1px 2px rgba(0,0,0,0.15)" };
  return (
    <AbsoluteFill>
      <Video src={staticFile("k7_base.mp4")} muted style={{ width: "100%", height: "100%" }} />
      {/* osmon tepasi chuqurroq (polyarizatsiya filtridek) — oq yozuv o'qilishi uchun */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,52,120,0.55) 0%, rgba(8,52,120,0.32) 22%, rgba(8,52,120,0) 40%)" }} />
      <In at={8} style={{ top: 120 }}>
        <Img src={staticFile("k4_logo.png")} style={{ width: 200, filter: "drop-shadow(0 3px 12px rgba(0,30,70,0.35))" }} />
      </In>
      <In at={30} style={{ top: 400, ...big }}>KONSTITUTSIYA</In>
      <In at={42} dur={30} style={{ top: 296 }}>
        <span style={{ fontFamily: "PlayIt", fontStyle: "italic", fontWeight: 500, fontSize: 112, color: "#f6dc9a",
          textShadow: "0 4px 22px rgba(5,30,70,0.55)" }}>8 dekabr</span>
      </In>
      <In at={58} style={{ top: 530, fontFamily: "Manrope", fontWeight: 500, fontSize: 32, letterSpacing: 9, color: "#ffffff",
        textShadow: "0 2px 14px rgba(10,50,100,0.45)" }}>KUNI MUBORAK BO‘LSIN!</In>
      <Audio src={staticFile("k7_audio.wav")} />
    </AbsoluteFill>
  );
};
