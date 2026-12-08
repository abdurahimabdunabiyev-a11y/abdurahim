// 8-dekabr — realistik versiya (Tashkent Law referensi uslubi): haqiqiy panel kadri, keyin haqiqiy kitob surati
// 2.5D chuqurlik bilan (fon va kitob alohida qatlam), harflab chiqadigan sarlavha, kitobda yorug'lik o'tadi.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const INTER = "Inter";
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "400" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "800" });
const W = 1080, H = 1920;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const GREEN = "#0d4a2c";

// Rasm joylashuvi: asl surat 1250x827, kitob x 393–865, y 85–751
const S = 1.123, PW = 1250 * S, PH = 827 * S, PX = (W - PW) / 2, PY = 700;
const BX = PX + 393 * S, BY = PY + 85 * S, BW = 472 * S, BH = 666 * S;

// Harflab chiqish (referensdagidek): har harf xiralikdan, ozgina pastdan
const Type: React.FC<{ t: string; at: number; step?: number; style: React.CSSProperties }> = ({ t, at, step = 1.6, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={style}>
      {t.split("").map((ch, i) => {
        const p = interpolate(f - at - i * step, [0, 8], [0, 1], { ...C, easing: out });
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: `blur(${(1 - p) * 6}px)`,
          transform: `translateY(${(1 - p) * 12}px)` }}>{ch}</span>;
      })}
    </div>
  );
};

const BookScene: React.FC = () => {
  const f = useCurrentFrame();
  const bgZ = interpolate(f, [0, 300], [1.0, 1.035], C);
  const bkZ = interpolate(f, [0, 300], [1.0, 1.075], C);
  const bkY = interpolate(f, [0, 300], [10, -14], C);
  const sweep = (a: number) => interpolate(f, [a, a + 40], [-0.6, 1.6], { ...C, easing: Easing.inOut(Easing.quad) });
  const s1 = sweep(30), s2 = sweep(190);
  const lo = interpolate(f, [8, 22], [0, 1], C);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #eef2f7 0%, #f6f8fb 40%, #ffffff 100%)" }}>
      {/* fon qatlami */}
      <AbsoluteFill style={{ transform: `scale(${bgZ})`, transformOrigin: "50% 60%" }}>
        <Img src={staticFile("k3_bg.jpg")} style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, filter: "blur(2.5px)",
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%)",
          maskImage: "linear-gradient(180deg, transparent 0%, black 14%, black 86%, transparent 100%)" }} />
      </AbsoluteFill>
      {/* kitob qatlami */}
      <div style={{ position: "absolute", left: BX, top: BY + bkY, width: BW, height: BH, transform: `scale(${bkZ})`, transformOrigin: "50% 100%",
        boxShadow: "0 30px 60px rgba(0,0,0,0.28), 0 8px 18px rgba(0,0,0,0.18)" }}>
        <Img src={staticFile("k3_book.png")} style={{ width: "100%", height: "100%" }} />
        {[s1, s2].map((s, i) => (
          <div key={i} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.55,
            background: `linear-gradient(115deg, transparent ${s * 100 - 18}%, rgba(255,250,235,0.55) ${s * 100}%, transparent ${s * 100 + 18}%)` }} />
        ))}
      </div>
      {/* sarlavha */}
      <div style={{ position: "absolute", top: 180, width: W, display: "flex", justifyContent: "center", opacity: lo,
        transform: `scale(${interpolate(f, [8, 18, 24], [0.6, 1.05, 1], C)})` }}>
        <Img src={staticFile("logo.png")} style={{ width: 120, height: 120, borderRadius: "50%", boxShadow: "0 6px 18px rgba(0,0,0,0.25)" }} />
      </div>
      <div style={{ position: "absolute", top: 330, width: W, textAlign: "center", fontFamily: INTER, color: GREEN }}>
        <Type t="8-DEKABR" at={22} step={2.2} style={{ fontWeight: 800, fontSize: 128, letterSpacing: "-0.04em", lineHeight: 1.0 }} />
        <Type t="O‘zbekiston Respublikasi" at={44} step={1.1} style={{ fontWeight: 800, fontSize: 48, letterSpacing: "-0.02em", marginTop: 14 }} />
        <Type t="KONSTITUTSIYASI" at={66} step={1.6} style={{ fontWeight: 800, fontSize: 70, letterSpacing: "-0.02em", lineHeight: 1.1 }} />
        <Type t="qabul qilingan kun muborak!" at={92} step={1.0} style={{ fontWeight: 400, fontSize: 40, color: "#3c5a4c", marginTop: 6 }} />
      </div>
    </AbsoluteFill>
  );
};

const Opening: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, 84], [1.18, 1.0], { ...C, easing: out })})` }}>
      <Video src={staticFile("k_panel.mp4")} muted objectFit="cover" style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};

export const Konst3: React.FC = () => {
  const f = useCurrentFrame();
  // panel kadridan yorug'lik bilan kitobga o'tish (oq nur ochiladi)
  const glow = interpolate(f, [62, 78, 96], [0, 1, 0], C);
  return (
    <AbsoluteFill style={{ backgroundColor: "white" }}>
      <Sequence name="Panel" from={0} durationInFrames={80} layout="none"><Opening /></Sequence>
      <Sequence name="Kitob" from={78} durationInFrames={282} layout="none"><BookScene /></Sequence>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #fffdf6 0%, #ffffff 60%)", opacity: glow, pointerEvents: "none" }} />
      <Audio src={staticFile("k3_audio.wav")} />
    </AbsoluteFill>
  );
};
