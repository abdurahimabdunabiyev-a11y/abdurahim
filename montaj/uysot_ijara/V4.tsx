// Uysot v4 — 3 referens (Dgc5s0stUIF, DhVfxJnooy9, DhQlvR9oFrl) birlashmasi, silliq-montaj qoidalari bilan.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data4.json";
import { E_IN, E_MOVE, SmoothScene, boxIn, cameraZoom, clamp, ease, softIn, softOut } from "./Silliq";
import { ListScene, SerifScene } from "./RefReel";

loadFont({ family: "IB", url: staticFile("InterBold.ttf"), weight: "700" });
loadFont({ family: "IB", url: staticFile("InterExtraBold.ttf"), weight: "800" });
loadFont({ family: "IB", url: staticFile("InterSemiBold.ttf"), weight: "600" });
loadFont({ family: "Osw", url: staticFile("OswaldSemiBold.ttf"), weight: "600" });

const W = 1080, H = 1920, OR = "#F26B21", GR = "#1DB97A";
type WT = [string, number];
type Grp = { s: number; e: number; big: WT; pre?: WT[]; small?: WT[]; kind?: string };
type Sc = { k: string; s: number; e: number; src?: string; trim?: number; n?: string; title?: string; desc?: string; at?: number; lab?: number; word?: number };
const d = data as unknown as { total: number; cuts: number[]; scenes: Sc[]; groups: Grp[]; avatar: number;
  card: { s: number; e: number; src: string; trim: number; words: WT[]; tag: WT; sub: WT }; hook: { e: number; top: string; big: string } };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const shadow = "0 4px 24px rgba(0,0,0,.5), 0 1px 3px rgba(0,0,0,.4)";

const Speaker: React.FC = () => {
  const { t, fps } = useT();
  const intro = t < 0.7 ? 0.16 * (1 - ease(t * fps, 0, 20)) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${cameraZoom(t, d.cuts, d.total) + intro})`, transformOrigin: "50% 30%" }}>
        <Video src={staticFile("speaker2.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Hook — videoning o'z palitrasida: oq karta, kichik qora qator, katta to'q sariq so'z. Ko'krak darajasida, yuzni yopmaydi.
const Hook: React.FC = () => {
  const { f, fps } = useT(); const end = d.hook.e * fps;
  const a = ease(f, 2, 12); const o = softOut(f, end, 6);
  return (
    <div style={{ position: "absolute", top: 1080, width: W, display: "flex", justifyContent: "center", ...o }}>
      <div style={{ background: "white", borderRadius: 22, padding: "22px 40px 26px", boxShadow: "0 18px 50px rgba(0,0,0,.35)", textAlign: "center",
        opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.9 + 0.1 * a + f * 0.0006})`, filter: a < 0.99 ? `blur(${(1 - a) * 10}px)` : undefined }}>
        <div style={{ fontFamily: "IB", fontWeight: 700, fontSize: 44, color: "#1a1a1a", letterSpacing: "-0.03em", ...softIn(f, 6) }}>{d.hook.top}</div>
        <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 112, color: OR, letterSpacing: "-0.05em", lineHeight: 1.02, ...softIn(f, 12, 9) }}>{d.hook.big}</div>
      </div>
    </div>
  );
};

const Broll: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps } = useT();
  return (<AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, (s.e - s.s) * fps], [1.0, 1.08])})` }}>
    <Video src={staticFile(s.src!)} trimBefore={Math.round(s.trim! * fps)} muted style={{ width: W, height: H, objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.35) 75%)" }} /></AbsoluteFill>);
};

// Grafik sahnaga to'xtamaydigan kamera: sekin yaqinlashish + yonga siljish
const Push: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const { f, fps } = useT(); const p = interpolate(f, [0, dur * fps], [0, 1], { ...clamp, easing: E_MOVE });
  return <AbsoluteFill style={{ transform: `scale(${1.0 + 0.12 * p}) translateX(${-40 * p}px)`, transformOrigin: "70% 70%" }}>{children}</AbsoluteFill>;
};

// Oq fonda nuqtadan silliq o'sadigan karta
const CardScene: React.FC = () => {
  const { f, fps } = useT(); const c = d.card; const L = (x: number) => (x - c.s) * fps;
  const g = ease(f, 0, 16); const z = 1 + Math.max(0, f - 16) * 0.0012;
  const w = (80 + 620 * g) * z, h = (80 + 780 * g) * z;
  return (
    <AbsoluteFill style={{ background: "#EDEDED" }}>
      <div style={{ position: "absolute", top: 330, width: W, textAlign: "center", fontFamily: "IB", fontWeight: 700, fontSize: 72, letterSpacing: "-0.04em" }}>
        {c.words.map(([w0, at], i) => { const q = ease(f, L(at), 10); return <span key={i} style={{ ...softIn(f, L(at)), display: "inline-block", marginRight: 18,
          color: `rgb(${Math.round(150 - 130 * q)},${Math.round(150 - 130 * q)},${Math.round(150 - 130 * q)})` }}>{w0}</span>; })}
      </div>
      <div style={{ position: "absolute", left: (W - w) / 2, top: 470 + (860 * z - h) / 2, width: w, height: h, borderRadius: 22, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,.22)" }}>
        <Video src={staticFile(c.src)} trimBefore={Math.round(c.trim * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", top: 1390, width: W, textAlign: "center" }}>
        <span style={{ display: "inline-block", background: OR, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: 84, letterSpacing: "-0.04em", padding: "6px 28px 10px", borderRadius: 14, ...boxIn(f, L(c.tag[1])) }}>{c.tag[0]}</span>
        <div style={{ fontFamily: "IB", fontWeight: 600, fontSize: 44, color: "#222", marginTop: 16, ...softIn(f, L(c.sub[1])) }}>{c.sub[0]}</div>
      </div>
    </AbsoluteFill>
  );
};

// Uy narxi oshyapti: chiziladigan strelka, uchida yorug' nuqta, kamera uchni kuzatadi
const ArrowScene: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps } = useT(); const dur = (s.e - s.s) * fps;
  const pts: [number, number][] = [[60, 1500], [200, 1380], [300, 1430], [430, 1210], [530, 1260], [660, 1000], [760, 1050], [900, 720], [1000, 560]];
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); const len = seg.reduce((a, b) => a + b, 0);
  const pr = interpolate(f, [2, dur - 8], [0, 1], { ...clamp, easing: E_MOVE });
  let acc = 0, tip: [number, number] = pts[0], ang = 0;
  for (let i = 0; i < seg.length; i++) { if (acc + seg[i] >= pr * len) { const r = (pr * len - acc) / seg[i];
      tip = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r];
      ang = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) * 180 / Math.PI; break; } acc += seg[i]; }
  const line = pts.map((p) => p.join(",")).join(" ");
  const cz = 1 + 0.1 * pr, ox = (540 - tip[0]) * 0.25 * pr, oy = (900 - tip[1]) * 0.2 * pr;
  const L = (x: number) => (x - s.s) * fps;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#FFFFFF 0%,#F3F6F4 100%)" }}>
      <AbsoluteFill style={{ transform: `translate(${ox}px,${oy}px) scale(${cz})` }}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GR} stopOpacity="0.3" /><stop offset="1" stopColor={GR} stopOpacity="0" /></linearGradient>
            <clipPath id="cl"><rect x={0} y={0} width={tip[0]} height={H} /></clipPath>
            <radialGradient id="gl"><stop offset="0" stopColor={GR} stopOpacity="0.55" /><stop offset="1" stopColor={GR} stopOpacity="0" /></radialGradient></defs>
          {[600, 800, 1000, 1200, 1400].map((y) => <line key={y} x1={40} x2={1040} y1={y} y2={y} stroke="#000" strokeOpacity={0.06} strokeWidth={2} />)}
          <g clipPath="url(#cl)"><polygon points={`${pts[0][0]},1700 ${line} 1000,1700`} fill="url(#ga)" /></g>
          <polyline points={line} fill="none" stroke={GR} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - pr)} />
          <circle cx={tip[0]} cy={tip[1]} r={70} fill="url(#gl)" />
          <g transform={`translate(${tip[0]},${tip[1]}) rotate(${ang})`}><polygon points="34,0 -14,-26 -6,0 -14,26" fill={GR} /></g>
        </svg>
        <div style={{ position: "absolute", left: tip[0] - 70, top: tip[1] - 190, width: 140, textAlign: "center", ...boxIn(f, 6) }}>
          <svg width={86} height={78} viewBox="0 0 90 80"><polygon points="45,4 86,40 4,40" fill="#2B2B2B" /><rect x={14} y={38} width={62} height={40} rx={3} fill="white" stroke="#2B2B2B" strokeWidth={4} />
            <rect x={38} y={52} width={16} height={26} fill={OR} /></svg>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 300, width: W, textAlign: "center" }}>
        <div style={{ fontFamily: "IB", fontWeight: 600, fontSize: 48, color: "#333", letterSpacing: "-0.02em", ...softIn(f, L(s.lab!)) }}>uy narxlari kundan-kunga</div>
        <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 150, color: OR, letterSpacing: "-0.055em", lineHeight: 1.05, ...softIn(f, L(s.word!) - 6, 9) }}>oshyapti ↑</div>
      </div>
    </AbsoluteFill>
  );
};

// Yozuv: kichik qator + katta so'z (+ kichik), har doim yuzdan pastda
const Small: React.FC<{ ws: WT[]; s: number }> = ({ ws, s }) => {
  const { f, fps } = useT();
  return (<div style={{ fontFamily: "IB", fontWeight: 600, fontSize: 46, color: "white", letterSpacing: "-0.025em", lineHeight: 1.2, minHeight: 56 }}>
    {ws.map(([w, at], i) => <span key={i} style={{ display: "inline-block", marginRight: 11, ...softIn(f, (at - s) * fps, 6) }}>{w}</span>)}</div>);
};
const Caption: React.FC<{ g: Grp }> = ({ g }) => {
  const { f, fps } = useT(); const L = (g.big[1] - g.s) * fps; const end = (g.e - g.s) * fps; const w = g.big[0];
  const fs = Math.min(150, Math.floor(1650 / Math.max(5, w.length))); const hold = 1 + 0.03 * Math.min(1, Math.max(0, f - L) / (end - L + 1));
  let big: React.ReactNode;
  if (g.kind === "letters") { const n = Math.floor(Math.max(0, f - L) / 2.6) + 1;
    big = <div style={{ fontFamily: "Osw", fontWeight: 600, fontSize: 290, lineHeight: 1, ...softIn(f, L - 4, 6) }}>
      {[...w].map((ch, i) => <span key={i} style={{ color: i < n ? "white" : "transparent", WebkitTextStroke: "3px white", transition: "none" }}>{ch}</span>)}</div>; }
  else if (g.kind === "orange") big = <span style={{ display: "inline-block", background: OR, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: Math.min(fs, 116),
    letterSpacing: "-0.045em", padding: "4px 28px 10px", borderRadius: 14, lineHeight: 1.05, textShadow: "none", ...boxIn(f, L) }}>{w}</span>;
  else big = <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: fs, color: "white", letterSpacing: "-0.055em", lineHeight: 1.02, ...softIn(f, L, 8) }}>{w}</div>;
  const top = g.kind === "letters" ? 760 : 1120;
  return (<div style={{ position: "absolute", top, width: W, textAlign: "center", textShadow: g.kind === "letters" ? "none" : shadow, ...softOut(f, end, 5) }}>
    {g.pre ? <Small ws={g.pre} s={g.s} /> : null}
    <div style={{ transform: `scale(${hold})` }}>{big}</div>
    {g.small ? <Small ws={g.small} s={g.s} /> : null}</div>);
};

const Avatar: React.FC = () => {
  const { f } = useT(); const q = ease(f, 0, 12);
  return (<div style={{ position: "absolute", top: 1420, width: W, display: "flex", flexDirection: "column", alignItems: "center", opacity: q,
    transform: `translateY(${(1 - q) * 50}px) scale(${0.85 + 0.15 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined }}>
    <Img src={staticFile("avatar.jpg")} style={{ width: 170, height: 170, borderRadius: "50%", border: "6px solid white", boxShadow: "0 10px 30px rgba(0,0,0,.45)" }} />
    <div style={{ marginTop: -18, background: "white", borderRadius: 24, padding: "5px 16px", fontFamily: "IB", fontWeight: 700, fontSize: 26, color: "#111" }}>@uysot</div></div>);
};

export const V4: React.FC = () => {
  const { fps } = useVideoConfig(); const F = (t: number) => Math.round(t * fps);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Speaker />
      {d.scenes.map((s, i) => (
        <Sequence key={i} name={`Sahna: ${s.k}`} from={F(s.s)} durationInFrames={F(s.e) - F(s.s)}>
          <SmoothScene dur={s.e - s.s}>
            {s.k === "br" ? <Broll s={s} /> : s.k === "serif" ? <Push dur={s.e - s.s}><SerifScene s={s as never} /></Push> : s.k === "card" ? <CardScene />
              : s.k === "list" ? <ListScene s={s as never} /> : <ArrowScene s={s} />}
          </SmoothScene>
        </Sequence>))}
      <Sequence name="Hook" from={0} durationInFrames={F(d.hook.e)} layout="none"><Hook /></Sequence>
      {d.groups.map((g, i) => <Sequence key={`g${i}`} name={`Yozuv: ${g.big[0]}`} from={F(g.s)} durationInFrames={F(g.e) - F(g.s)} layout="none"><Caption g={g} /></Sequence>)}
      <Sequence name="Avatar" from={F(d.avatar)} layout="none"><Avatar /></Sequence>
      <Audio src={staticFile("audio4.wav")} />
    </AbsoluteFill>
  );
};
