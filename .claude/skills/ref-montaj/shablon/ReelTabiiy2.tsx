// "Odam qilgan" montaj: kam effekt, tabiiy ibora-subtitr, o'z showroom kadrlari, kam va past SFX.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data_h.json";

const FONT = "Montserrat";
loadFont({ family: FONT, url: staticFile("MontserratSemiBold.ttf"), weight: "600" });
loadFont({ family: FONT, url: staticFile("MontserratBold.ttf"), weight: "700" });
loadFont({ family: FONT, url: staticFile("MontserratExtraBold.ttf"), weight: "800" });
const INTER = "Inter";
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "400" });
loadFont({ family: INTER, url: staticFile("InterVar.ttf"), weight: "700" });
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RATE = [0.045, 0.025, 0.06, 0.03, 0.05, 0.02, 0.04, 0.035, 0.055];

// Kamera: har segmentda o'z tezligida sekin "dolly", ba'zi gaplarda keskin yaqin kadr (montajchining punch-in'i)
const camAt = (t: number) => {
  const c = data.cuts; let i = 0;
  while (i + 1 < c.length && t >= c[i + 1]) i++;
  const end = i + 1 < c.length ? c[i + 1] : data.total;
  const p = (t - c[i]) / Math.max(end - c[i], 0.01);
  let z = 1.0 + RATE[i % RATE.length] * p;
  if (data.punch.some(([a, b]) => t >= a && t < b)) z *= 1.16;
  return z;
};

const Speaker: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const z = camAt(frame / fps);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 32%" }}>
        <Video src={staticFile("speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Cutaway: React.FC<{ src: string; trim: number; dur: number; show?: boolean }> = ({ src, trim, dur, show }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = frame / (dur * fps);
  // showroom: devordagi ERA / Deye panellarini yaqindan, chapdan o'ngga sekin suriladi
  const tr = show
    ? `scale(1.75) translateX(${interpolate(p, [0, 1], [90, -60])}px)`
    : `scale(${1.06 - 0.04 * p})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: tr, transformOrigin: show ? "45% 17%" : "50% 50%" }}>
        <Video src={staticFile(src)} trimBefore={Math.round(trim * fps)} muted objectFit="cover" style={{ width: W, height: H }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Subtitr: butun ibora birdan, 3 kadrlik yengil paydo bo'lish — har so'z alohida "o'ynamaydi"
export const Caption: React.FC<{ text: string; big: boolean }> = ({ text, big }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 3], [0, 1], clamp);
  const s = interpolate(frame, [0, 3], [0.97, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <div style={{ position: "absolute", top: 1180, left: 80, width: W - 160, textAlign: "center", opacity: o, transform: `scale(${s})` }}>
      <span style={{
        fontFamily: FONT, fontWeight: 800, fontSize: big ? 120 : 66, lineHeight: 1.12, letterSpacing: "-0.02em",
        color: big ? "#FFC933" : "white", WebkitTextStroke: "2px rgba(0,0,0,0.55)", paintOrder: "stroke fill",
        textShadow: "0 3px 10px rgba(0,0,0,0.55)",
      }}>{text}</span>
    </div>
  );
};


// Sardorxo'ja Agzamov uslubi: 1-qator qalin ibora, 2-qator ingichka davomi; har so'z aytilganda 7 kadrda xiralikdan chiqadi
type Wd = { t: string; at: number };
const FadeWord: React.FC<{ w: Wd }> = ({ w }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = interpolate(frame - w.at * fps, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return <span style={{ opacity: p, filter: `blur(${(1 - p) * 8}px)`, display: "inline-block", margin: "0 0.12em" }}>{w.t}</span>;
};
const Caption2: React.FC<{ l1: Wd[]; l2: Wd[]; dur: number }> = ({ l1, l2, dur }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const out = interpolate(frame, [dur * fps - 4, dur * fps], [1, 0], clamp);
  const big = l1.length > 0 && l1[0].t === "100%";
  return (
    <div style={{ position: "absolute", top: 1060, left: 50, width: W - 100, textAlign: "center", fontFamily: INTER, color: "white",
      opacity: out, textShadow: "0 2px 14px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.45)" }}>
      <div style={{ fontWeight: 700, fontSize: big ? 76 : 64, letterSpacing: "-0.035em", lineHeight: 1.15 }}>
        {l1.map((w, i) => <FadeWord key={i} w={w} />)}
      </div>
      {l2.length ? (
        <div style={{ fontWeight: 400, fontSize: 44, letterSpacing: "-0.02em", lineHeight: 1.25, marginTop: 4, color: "rgba(255,255,255,0.92)" }}>
          {l2.map((w, i) => <FadeWord key={i} w={w} />)}
        </div>
      ) : null}
    </div>
  );
};

const Note: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 230, width: W, textAlign: "center", fontFamily: INTER, opacity: o, textShadow: "0 3px 12px rgba(0,0,0,0.6)" }}>
      <div style={{ fontWeight: 700, fontSize: 80, color: "white", letterSpacing: "-0.035em" }}>{data.note.l1}</div>
      <div style={{ fontWeight: 400, fontSize: 42, color: "rgba(255,255,255,0.9)", marginTop: 4 }}>{data.note.l2}</div>
    </div>
  );
};

export const ReelH: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (t: number) => Math.round(t * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Speaker />
      {data.cutaways.map((c, i) => (
        <Sequence key={i} name={`Kadr: ${c.src}`} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none">
          <Cutaway src={c.src} trim={c.trim} dur={c.end - c.start} show={(c as { show?: boolean }).show} />
        </Sequence>
      ))}
      {data.caps2.map((c, i) => (
        <Sequence key={i} name={`Subtitr ${i + 1}`} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none">
          <Caption2 l1={c.l1} l2={c.l2} dur={c.end - c.start} />
        </Sequence>
      ))}
      <Sequence name="Oxirgi savol" from={f(data.note.start)} layout="none"><Note /></Sequence>
      <Audio src={staticFile("audio_h.wav")} />
    </AbsoluteFill>
  );
};
