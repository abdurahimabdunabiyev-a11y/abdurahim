// 8-dekabr — bulutlar ustida panel + kitob + lenta (k5_base.mp4). Avval: HT MALL referensi uslubi: haqiqiy osmon, ipak bayroq, kitob uchib kirib turadi (k5_base.mp4, Python'da),
// tepada logo va oq yozuvlar ketma-ket chiqadi. Sekin kamera yaqinlashuvi.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

const MX = "MontserratX";
loadFont({ family: MX, url: staticFile("MontserratExtraBold.ttf"), weight: "800" });
const W = 1080;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const back = Easing.out(Easing.back(1.6));
const out = Easing.out(Easing.cubic);
const SH = "0 4px 14px rgba(0,40,80,0.55), 0 2px 3px rgba(0,0,0,0.35)";

const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 12], [0, 1], { ...C, easing: back });
  const o = interpolate(f, [at, at + 6], [0, 1], C);
  return (
    <div style={{ width: W, textAlign: "center", opacity: o, transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + 0.3 * p})`,
      filter: `blur(${(1 - o) * 8}px)`, ...style }}>{children}</div>
  );
};

export const Konst5: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, 300], [1.0, 1.06], { ...C, easing: Easing.inOut(Easing.sin) });
  const lo = interpolate(f, [30, 44], [0, 1], { ...C, easing: out });
  const txt: React.CSSProperties = { fontFamily: MX, fontWeight: 800, color: "#fff", textShadow: SH, lineHeight: 1 };
  return (
    <AbsoluteFill style={{ background: "#3a7fc4" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 70%" }}>
        <Video src={staticFile("k5_base.mp4")} muted style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 110, width: W, display: "flex", justifyContent: "center", opacity: lo,
        transform: `translateY(${(1 - lo) * -20}px)` }}>
        <Img src={staticFile("k4_logo.png")} style={{ width: 230, filter: "drop-shadow(0 3px 10px rgba(0,30,60,0.45))" }} />
      </div>
      <div style={{ position: "absolute", top: 270, width: W }}>
        <Pop at={36} style={{ ...txt, fontSize: 128, letterSpacing: 2 }}>8 DEKABR</Pop>
        <Pop at={46} style={{ ...txt, fontSize: 62, marginTop: 22 }}>KONSTITUTSIYA KUNI</Pop>
        <Pop at={56} style={{ ...txt, fontSize: 52, marginTop: 14, fontWeight: 800 }}>MUBORAK!</Pop>
      </div>
      <Audio src={staticFile("k5_audio.wav")} />
    </AbsoluteFill>
  );
};
