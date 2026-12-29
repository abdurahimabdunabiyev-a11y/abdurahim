import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, Sequence } from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "MS", url: staticFile("MontserratExtraBold.ttf"), weight: "800" });

const F = (s: number) => Math.round(s * 30);
const CREAM = "#F6EEDF";
const EXTRUDE =
  "0 2px 0 #D9C7A6, 0 4px 0 #BFA77F, 0 6px 0 #9E875F, 0 8px 0 #7A6544, 0 16px 26px rgba(0,0,0,.55), 0 4px 10px rgba(0,0,0,.35)";
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Katta 3D yozuv: harflar pastdan o'sib chiqadi, chiqishda o'ngdan chapga so'nadi
const Big: React.FC<{ text: string; dur: number; size?: number; top: number; strike?: number }> = ({ text, dur, size = 150, top, strike }) => {
  const f = useCurrentFrame();
  const lines = text.split("\n");
  let idx = 0;
  const total = text.replace(/\n/g, "").length;
  const out = dur - 8;
  const sw = strike !== undefined ? interpolate(f, [strike, strike + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) : 0;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: "MS", fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: "-0.02em", color: CREAM, textShadow: EXTRUDE }}>
      <div style={{ display: "inline-block", position: "relative" }}>
        {lines.map((ln, li) => (
          <div key={li}>
            {[...ln].map((ch, ci) => {
              const i = idx++;
              const d = i * 1.4;
              const p = interpolate(f, [d, d + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
              const od = out + (total - 1 - i) * 0.8;
              const q = interpolate(f, [od, od + 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <span key={ci} style={{ display: "inline-block", whiteSpace: "pre", opacity: p * q, transform: `translateY(${(1 - p) * 46 - (1 - q) * 20}px) scale(${0.55 + 0.45 * p})`, filter: `blur(${(1 - p) * 8 + (1 - q) * 6}px)` }}>
                  {ch}
                </span>
              );
            })}
          </div>
        ))}
        {strike !== undefined ? (
          <div style={{ position: "absolute", left: "-4%", top: "48%", height: size * 0.11, width: `${108 * sw}%`, background: "#E5322D", borderRadius: 8, transform: "rotate(-8deg)", transformOrigin: "left center", boxShadow: "0 4px 12px rgba(0,0,0,.45)" }} />
        ) : null}
      </div>
    </div>
  );
};

// Kichik oq yorliq
const Small: React.FC<{ text: string; dur: number; top: number }> = ({ text, dur, top }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 7], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const q = interpolate(f, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: "MS", fontWeight: 800, fontSize: 50, lineHeight: 1.05, letterSpacing: "-0.01em", color: "#fff", textTransform: "uppercase", whiteSpace: "pre-line", textShadow: "0 3px 0 rgba(0,0,0,.35), 0 6px 18px rgba(0,0,0,.6)", opacity: p * q, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 6}px)` }}>
      {text}
    </div>
  );
};

// 3D "+" belgisi
const Plus: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 4, 8], [0.3, 1.12, 1], { extrapolateRight: "clamp" });
  const o = interpolate(f, [0, 3, dur - 5, dur], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const bob = Math.sin(f / 9) * 6;
  const bar = (w: number, h: number): React.CSSProperties => ({ position: "absolute", left: "50%", top: "50%", width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, background: "linear-gradient(180deg,#FFF9EF,#E9D9BC)", borderRadius: 14, boxShadow: "0 6px 0 #B39B73, 0 10px 0 #8A744F, 0 22px 30px rgba(0,0,0,.5)" });
  return (
    <div style={{ position: "absolute", left: 540 - 90, top: 1130 - 90 + bob, width: 180, height: 180, opacity: o, transform: `scale(${p})` }}>
      <div style={bar(180, 58)} />
      <div style={bar(58, 180)} />
    </div>
  );
};

// Chap tepadagi taymer
const Timer: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const rem = (durationInFrames - f) / fps;
  const n = Math.max(1, Math.ceil(rem - 0.001));
  const frac = rem / (durationInFrames / fps);
  const R = 46;
  const ticks = 48;
  const shown = Math.ceil(ticks * frac);
  const intro = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: ease });
  return (
    <div style={{ position: "absolute", left: 82, top: 190, width: 120, height: 120, opacity: intro, filter: "drop-shadow(0 3px 8px rgba(0,0,0,.55))" }}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        {Array.from({ length: ticks }).map((_, i) => {
          const a = (-90 + (i * 360) / ticks) * (Math.PI / 180);
          const on = i < shown;
          return <line key={i} x1={60 + Math.cos(a) * (R - 5)} y1={60 + Math.sin(a) * (R - 5)} x2={60 + Math.cos(a) * (R + 5)} y2={60 + Math.sin(a) * (R + 5)} stroke={CREAM} strokeWidth={3.2} strokeLinecap="round" opacity={on ? 1 : 0.18} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "MS", fontWeight: 800, fontSize: 44, color: CREAM, letterSpacing: "-0.03em" }}>{n}</div>
    </div>
  );
};

type B = [number, number, string, number?, number?, number?]; // start, end, text, top, size, strikeAt(s)
const BIG: B[] = [
  [0.05, 2.3, "YIL\nCHEGIRMASI", 330, 132],
  [2.4, 5.9, "IDEAL\nMEBEL", 860, 170],
  [6.64, 9.95, "500$", 900, 220, 9.04],
  [10.14, 11.98, "350$", 900, 240],
  [12.84, 15.75, "900$", 900, 220, 15.36],
  [15.84, 17.6, "550$", 900, 240],
  [21.34, 22.9, "300$", 900, 240],
  [27.34, 29.3, "ORQA\nZAL", 380, 150],
  [29.38, 32.4, "-1\nETAJ", 380, 150],
  [32.51, 34.6, "2-ETAJ", 400, 150],
  [34.68, 36.35, "CHEGIRMA", 880, 150],
  [37.62, 39.05, "YANVAR\nOXIRIGACHA", 840, 128],
];
type S = [number, number, string, number?];
const SMALL: S[] = [
  [7.86, 9.4, "elegant model", 1220],
  [9.46, 11.98, "zavod narxida", 1220],
  [14.08, 15.8, "klassik model", 1220],
  [15.84, 17.6, "zavod narxida", 1220],
  [19.0, 22.9, "kravat bo'ladigan", 1220],
  [22.94, 26.2, "boshqa ranglar va\nmodellar ham bor", 1180],
  [30.98, 36.35, "barcha mebellarga", 1180],
  [40.14, 42.75, "izohga + qoldiring", 1300],
  [42.8, 44.25, "obuna bo'ling", 1300],
];

export const Mebel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("mebel.mp4")} />
    {BIG.map(([s, e, t, top, size, st], i) => (
      <Sequence key={"b" + i} from={F(s)} durationInFrames={F(e) - F(s)}>
        <Big text={t} dur={F(e) - F(s)} top={top ?? 900} size={size} strike={st !== undefined ? F(st) - F(s) : undefined} />
      </Sequence>
    ))}
    {SMALL.map(([s, e, t, top], i) => (
      <Sequence key={"s" + i} from={F(s)} durationInFrames={F(e) - F(s)}>
        <Small text={t} dur={F(e) - F(s)} top={top ?? 1220} />
      </Sequence>
    ))}
    <Sequence from={F(40.14)} durationInFrames={F(44.25) - F(40.14)}>
      <Plus dur={F(44.25) - F(40.14)} />
    </Sequence>
    <Timer />
  </AbsoluteFill>
);
