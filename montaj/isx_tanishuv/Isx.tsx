import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./isx.json";

loadFont({ family: "IDp", url: staticFile("IDMedium.otf"), weight: "500" });
loadFont({ family: "IDp", url: staticFile("IDBold.otf"), weight: "700" });
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const TF = "IDp, sans-serif";
const TSH = "0 4px 28px rgba(0,0,0,0.42), 0 1px 4px rgba(0,0,0,0.32)";

// Silliq yaqin/uzoq: har blokda 1.00 <-> 1.10, 0.8 s inOut, ichida sekin drift
const zoomAt = (t: number) => {
  const c = data.zcuts; let i = 0;
  while (i + 1 < c.length && t >= c[i + 1]) i++;
  const lv = (k: number) => (k % 2 === 0 ? 1.0 : 1.08);
  const from = i === 0 ? 1.06 : lv(i - 1), to = lv(i);
  const p = (data as { hard?: number[] }).hard?.includes(c[i]) ? 1 : interpolate(t - c[i], [0, 0.8], [0, 1], { ...clamp, easing: INOUT });
  const len = (c[i + 1] ?? data.total) - c[i];
  return (from + (to - from) * p) * (1 + 0.02 * Math.min(1, (t - c[i]) / Math.max(1, len)));
};
const Speaker: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${zoomAt(frame / fps)})`, transformOrigin: "50% 30%" }}>
        <Video src={staticFile("isx_speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Cutaway: React.FC<{ src: string; trim: number; dur: number; show?: boolean }> = ({ src, trim, dur, show }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = frame / (dur * fps);
  const e = interpolate(frame, [0, 0.6 * fps], [1.08, 1], { ...clamp, easing: OUT });
  const o = interpolate(frame, [0, 6], [0, 1], clamp);
  const tr = show ? `scale(${2.6 * e}) translateX(${interpolate(p, [0, 1], [0, 30])}px)` : `scale(${e * (1 + 0.04 * p)})`;
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: o }}>
      <AbsoluteFill style={{ transform: tr, transformOrigin: show ? "100% 8%" : "50% 50%" }}>
        <Video src={staticFile(src)} trimBefore={Math.round(trim * fps)} muted objectFit="cover" style={{ width: W, height: H }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const reveal = (fr: number, d: number, len = 18) => interpolate(fr, [d, d + len], [0, 1], { ...clamp, easing: OUT });
const Words: React.FC<{ text: string; d?: number; st?: number; dir?: "up" | "left"; style: React.CSSProperties }> = ({ text, d = 0, st = 3, dir = "up", style }) => {
  const fr = useCurrentFrame();
  const ws = text.split(" ");
  return (
    <span style={{ ...style, display: "inline-block", whiteSpace: "nowrap" }}>
      {ws.map((w, i) => {
        const p = reveal(fr, d + i * st);
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: `blur(${(1 - p) * 10}px)`,
          transform: `translate(${dir === "left" ? (1 - p) * 90 : 0}px, ${dir === "up" ? (1 - p) * 46 : 0}px)` }}>{w}{i < ws.length - 1 ? " " : ""}</span>;
      })}
    </span>
  );
};
const BIG: React.CSSProperties = { fontFamily: TF, fontWeight: 700, color: "#fff", letterSpacing: "-0.055em", lineHeight: 1.0, textShadow: TSH };
const SMALL: React.CSSProperties = { fontFamily: TF, fontWeight: 500, color: "rgba(255,255,255,0.92)", letterSpacing: "-0.045em", lineHeight: 1.1, textShadow: TSH };
const Block: React.FC<{ dur: number; pre: string; big: string; small: string; i: number }> = ({ dur, pre, big, small, i }) => {
  const fr = useCurrentFrame(); const { fps } = useVideoConfig();
  const D = dur * fps;
  const o = interpolate(fr, [D - 7, D], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const fy = Math.sin(fr / 24) * 4;
  const fit = (t: string, sz: number, k: number) => Math.min(sz, Math.floor(820 / (t.length * k)));
  const size = fit(big, 130, 0.5);
  const lng = [small, pre].filter(Boolean).sort((a, b) => b.length - a.length)[0];
  const sz2 = Math.min(lng ? fit(lng, Math.round(size * 0.5), 0.48) : 60, 66);
  const dir = i % 2 ? "left" : "up";
  const nb = big.split(" ").length;
  return (
    <AbsoluteFill style={{ top: 1080, alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: 1 - o, filter: `blur(${o * 10}px)`, transform: `translateY(${fy - o * 26}px)` }}>
        {pre ? <Words text={pre} dir={dir} style={{ ...SMALL, fontSize: sz2, marginBottom: 4 }} /> : null}
        <Words text={big} d={pre ? 4 : 0} dir={dir} style={{ ...BIG, fontSize: size }} />
        {small ? <Words text={small} d={(pre ? 4 : 0) + nb * 3 + 2} st={2} dir={dir === "up" ? "left" : "up"} style={{ ...SMALL, fontSize: sz2, marginTop: 8 }} /> : null}
      </div>
    </AbsoluteFill>
  );
};
export const Isx: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (t: number) => Math.round(t * fps);
  const end = interpolate(useCurrentFrame(), [f(data.total) - 10, f(data.total)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Speaker />
      {(data.cut as {src:string;trim:number;start:number;end:number}[]).map((c, i) => (
        <Sequence key={i} name={`Kadr ${c.src}`} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none">
          <Cutaway src={c.src} trim={c.trim} dur={c.end - c.start} show={(c as { show?: boolean }).show} />
        </Sequence>
      ))}
      {data.blocks.map((b, i) => (
        <Sequence key={i} name={`Matn ${i + 1}`} from={f(b.start)} durationInFrames={Math.max(1, f(b.end) - f(b.start))} layout="none">
          <Block dur={b.end - b.start} pre={b.pre} big={b.big} small={b.small} i={i} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ backgroundColor: "black", opacity: end }} />
      <Audio src={staticFile("isx_audio.wav")} />
    </AbsoluteFill>
  );
};
