// Uysot v5 — toza, minimal: faqat spiker. Silliq virtual kamera (kesimda yumshoq orqaga chiqish + muhim joyda sekin yaqinlashish),
// iboralar bilan subtitr: Montserrat, oq, kichik harf, kalit so'z qalinroq. Stok kadr, grafika, rangli quti yo'q.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data5.json";
import { E_IN, E_MOVE, cameraZoom, clamp, ease } from "./Silliq";

loadFont({ family: "MS", url: staticFile("MontserratSemiBold.ttf"), weight: "600" });
loadFont({ family: "MS", url: staticFile("MontserratExtraBold.ttf"), weight: "800" });
const W = 1080, H = 1920;
const d = data as unknown as { total: number; cuts: number[]; ph: { s: number; e: number; t: string }[]; punch: number[][] };

const Speaker: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  let p = 0; d.punch.forEach(([a, b]) => { p = Math.max(p, interpolate(t, [a, a + 0.6, b - 0.5, b], [0, 1, 1, 0], { ...clamp, easing: E_MOVE })); });
  const intro = 0.1 * (1 - ease(f, 0, 24));
  const z = cameraZoom(t, d.cuts, d.total, 0.5, 0.04) + 0.16 * p + intro;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 28%" }}>
        <Video src={staticFile("speaker2.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 58%, rgba(0,0,0,.32) 100%)" }} />
    </AbsoluteFill>
  );
};

const Phrase: React.FC<{ s: number; e: number; t: string }> = ({ s, e, t }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const end = (e - s) * fps;
  const a = ease(f, 0, 6, E_IN); const b = interpolate(f, [end - 4, end], [0, 1], clamp);
  const parts = t.split("*");
  return (
    <div style={{ position: "absolute", top: 1290, left: 70, width: W - 140, textAlign: "center", fontFamily: "MS", fontWeight: 600, fontSize: 64,
      letterSpacing: "-0.02em", lineHeight: 1.15, color: "white", textShadow: "0 2px 14px rgba(0,0,0,.55)",
      opacity: a * (1 - b), transform: `translateY(${(1 - a) * 12}px)`, filter: a < 0.99 ? `blur(${(1 - a) * 5}px)` : undefined }}>
      {parts.map((x, i) => i % 2 ? <span key={i} style={{ fontWeight: 800 }}>{x}</span> : <span key={i}>{x}</span>)}
    </div>
  );
};

export const V5: React.FC = () => {
  const { fps } = useVideoConfig(); const F = (t: number) => Math.round(t * fps);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Speaker />
      {d.ph.map((p, i) => <Sequence key={i} name={p.t} from={F(p.s)} durationInFrames={Math.max(3, F(p.e) - F(p.s))} layout="none"><Phrase {...p} /></Sequence>)}
      <Audio src={staticFile("audio5.wav")} />
    </AbsoluteFill>
  );
};
