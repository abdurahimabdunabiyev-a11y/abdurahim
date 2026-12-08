// 8-dekabr tabrik videosi (Artel referensi g'oyasi, Premium Solar'ga moslangan): faqat haqiqiy kadrlar.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const INTER = "Inter";
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "400" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "800" });
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);

const Fade: React.FC<{ len: number; inF?: number; outF?: number; children: React.ReactNode }> = ({ len, inF = 12, outF = 12, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(inF ? interpolate(f, [0, inF], [0, 1], clamp) : 1, outF ? interpolate(f, [len - outF, len], [1, 0], clamp) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Clip: React.FC<{ src: string; len: number; z0: number; z1: number; style?: React.CSSProperties }> = ({ src, len, z0, z1, style }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], [z0, z1], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, ...style }}>
      <Video src={staticFile(src)} muted objectFit="cover" style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};

const Word: React.FC<{ t: string; at: number; style: React.CSSProperties }> = ({ t, at, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 9], [0, 1], { ...clamp, easing: ease });
  return <span style={{ display: "inline-block", margin: "0 0.12em", opacity: p, filter: `blur(${(1 - p) * 10}px)`,
    transform: `translateY(${(1 - p) * 14}px)`, ...style }}>{t}</span>;
};

const shadow = "0 3px 18px rgba(0,0,0,0.65), 0 1px 4px rgba(0,0,0,0.5)";
const gold = "#F6B52F";

// Kitob: siz yuborgan surat, orqasi o'sha suratning xira nusxasi bilan to'ldirilgan
const Book: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], [1.0, 1.07], clamp);
  const lp = interpolate(f, [14, 22, 26], [0.4, 1.08, 1], clamp);
  const lo = interpolate(f, [14, 18], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #f7f8fa 0%, #eef2f6 55%, #f7f8fa 100%)" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 52%" }}>
        <Img src={staticFile("k_book.jpg")} style={{ position: "absolute", height: 1120, left: (W - 1120 * 1250 / 827) / 2 - 8, top: 440,
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 9%, black 90%, transparent 100%)",
          maskImage: "linear-gradient(180deg, transparent 0%, black 9%, black 90%, transparent 100%)" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 190, width: W, display: "flex", justifyContent: "center", opacity: lo, transform: `scale(${lp})` }}>
        <Img src={staticFile("logo.png")} style={{ width: 150, height: 150, borderRadius: "50%", boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }} />
      </div>
      <div style={{ position: "absolute", top: 360, width: W, textAlign: "center", fontFamily: INTER, color: "#0f2a22" }}>
        <Word t="Yurtimiz" at={26} style={{ fontWeight: 800, fontSize: 50, letterSpacing: "-0.03em" }} />
        <Word t="tinch," at={31} style={{ fontWeight: 800, fontSize: 50, letterSpacing: "-0.03em" }} />
        <Word t="uyingiz" at={36} style={{ fontWeight: 800, fontSize: 50, letterSpacing: "-0.03em" }} />
        <Word t="fayzli" at={41} style={{ fontWeight: 800, fontSize: 50, letterSpacing: "-0.03em" }} />
        <Word t="bo‘lsin" at={46} style={{ fontWeight: 800, fontSize: 50, letterSpacing: "-0.03em" }} />
      </div>
    </AbsoluteFill>
  );
};

export const Konst: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [177, 179, 190], [0, 0.85, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {/* 1. Quyosh botishida panellar */}
      <Sequence name="Panellar" from={0} durationInFrames={114} layout="none">
        <Fade len={114} inF={10}><Clip src="k_panel.mp4" len={114} z0={1.0} z1={1.12} /></Fade>
        <div style={{ position: "absolute", top: 760, width: W, textAlign: "center", fontFamily: INTER, textShadow: shadow }}>
          <Word t="8-DEKABR" at={10} style={{ fontWeight: 800, fontSize: 92, color: "white", letterSpacing: "-0.03em" }} />
        </div>
      </Sequence>
      {/* 2. Panel oynasida mushakbozlik aksi */}
      <Sequence name="Aks" from={102} durationInFrames={75} layout="none">
        <Fade len={75} inF={12} outF={0}>
          <Clip src="k_surface.mp4" len={75} z0={1.08} z1={1.0} />
          <Clip src="k_refl.mp4" len={75} z0={1.1} z1={1.15} style={{ mixBlendMode: "screen", opacity: 0.6 }} />
        </Fade>
      </Sequence>
      {/* 3. Mushakbozlik + sarlavha */}
      <Sequence name="Mushakbozlik" from={177} durationInFrames={141} layout="none">
        <Fade len={141} inF={0} outF={14}>
          <Clip src="k_fire.mp4" len={141} z0={1.12} z1={1.0} />
          <div style={{ position: "absolute", top: 700, width: W, textAlign: "center", fontFamily: INTER, color: "white", textShadow: shadow }}>
            <div><Word t="8-DEKABR" at={6} style={{ fontWeight: 800, fontSize: 40, color: gold, letterSpacing: "0.02em" }} /></div>
            <div style={{ lineHeight: 1.0, marginTop: 10 }}>
              <Word t="Konstitutsiya" at={12} style={{ fontWeight: 800, fontSize: 108, letterSpacing: "-0.045em" }} />
            </div>
            <div style={{ lineHeight: 1.05 }}>
              <Word t="kuni" at={22} style={{ fontWeight: 800, fontSize: 108, letterSpacing: "-0.045em" }} />
              <Word t="muborak!" at={28} style={{ fontWeight: 800, fontSize: 108, letterSpacing: "-0.045em" }} />
            </div>
          </div>
        </Fade>
      </Sequence>
      {/* 4. Konstitutsiya kitobi + logo */}
      <Sequence name="Kitob" from={304} durationInFrames={146} layout="none">
        <Fade len={146} inF={14} outF={0}><Book len={146} /></Fade>
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: flash, pointerEvents: "none" }} />
      <Audio src={staticFile("k_audio.wav")} />
    </AbsoluteFill>
  );
};
