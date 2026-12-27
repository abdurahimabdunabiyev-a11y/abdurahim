// Uysot v3 — referenslar: instagram.com/reel/DhVfxJnooy9, DhQlvR9oFrl
// Ko'p to'liq ekranli B-roll (sekin push), katta qalin so'z + ostida kichik qator (so'zma-so'z),
// to'q sariq quti / qizil teg / HUD burchakli quti / harflar to'ladigan tor so'z, oq fonda o'sadigan karta, avatar CTA.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data3.json";

loadFont({ family: "IB", url: staticFile("InterBold.ttf"), weight: "700" });
loadFont({ family: "IB", url: staticFile("InterExtraBold.ttf"), weight: "800" });
loadFont({ family: "IB", url: staticFile("InterMedium.ttf"), weight: "500" });
loadFont({ family: "IB", url: staticFile("InterSemiBold.ttf"), weight: "600" });
loadFont({ family: "Osw", url: staticFile("OswaldSemiBold.ttf"), weight: "600" });

const W = 1080, H = 1920, OR = "#F26B21", RED = "#E8264A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
type WT = [string, number];
type Grp = { s: number; e: number; big: WT; pre?: WT[]; small?: WT[]; tag?: WT; kind?: string };
type Br = { s: number; e: number; src: string; trim: number };
const d = data as unknown as { total: number; cuts: number[]; br: Br[]; groups: Grp[]; avatar: number;
  card: Br & { words: WT[]; tag: WT; sub: WT }; hook: { s: number; e: number; l1: string; l2: string } };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const ease = (f: number, a: number, n: number) => interpolate(f, [a, a + n], [0, 1], { ...clamp, easing: out });

// ---------- spiker: har kesimda navbatma-navbat 1.0 / 1.1, ichida sekin push; hookda oq-qora ----------
const Speaker: React.FC = () => {
  const { t, fps } = useT();
  let i = 0; d.cuts.forEach((c, k) => { if (t >= c - 1e-3) i = k; });
  const c0 = d.cuts[i], c1 = d.cuts[i + 1] ?? d.total;
  const base = i % 2 ? 1.1 : 1.0;
  const z = base + 0.05 * Math.min(1, (t - c0) / Math.max(1, c1 - c0)) + (t < 0.6 ? 0.18 * (1 - ease(t * fps, 0, 18)) : 0);
  const gray = t < d.hook.e ? 1 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 32%", filter: `grayscale(${gray}) contrast(${1 + 0.12 * gray})` }}>
        <Video src={staticFile("speaker2.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- hook: oq karta, qizil katta qator + qora ikkinchi qator, o'ngda bino rasmi, yoriq chiziqlar ----------
const Hook: React.FC = () => {
  const { f } = useT();
  const p = interpolate(f, [0, 4, 8], [0.6, 1.06, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const z = 1 + f * 0.0012;
  const crack = ease(f, 6, 10);
  return (
    <div style={{ position: "absolute", top: 930, left: 60, width: 960, transform: `scale(${p * z})`, opacity: ease(f, 0, 3) }}>
      <div style={{ position: "relative", background: "white", borderRadius: 14, padding: "26px 220px 26px 34px", boxShadow: "0 14px 40px rgba(0,0,0,.45)", overflow: "hidden" }}>
        <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 86, color: RED, whiteSpace: "nowrap", letterSpacing: "-0.045em", lineHeight: 1 }}>{d.hook.l1}</div>
        <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 38, color: "#111", whiteSpace: "nowrap", letterSpacing: "-0.03em", marginTop: 10 }}>{d.hook.l2}</div>
        <Img src={staticFile("bld.jpg")} style={{ position: "absolute", right: 0, top: 0, height: "100%", width: 190, objectFit: "cover", filter: "grayscale(1) contrast(1.2)" }} />
        <svg width={960} height={220} style={{ position: "absolute", left: 0, top: 0, opacity: crack * 0.75 }}>
          <polyline points="520,0 545,60 530,95 575,150 560,220" fill="none" stroke="#222" strokeWidth={2} />
          <polyline points="545,60 610,80 660,70" fill="none" stroke="#222" strokeWidth={1.5} />
          <polyline points="575,150 630,170 700,160 760,190" fill="none" stroke="#222" strokeWidth={1.5} />
          <polyline points="300,220 330,170 310,130 350,90" fill="none" stroke="#222" strokeWidth={1.5} />
        </svg>
      </div>
    </div>
  );
};

// ---------- to'liq ekranli B-roll: tabiiy rang, sekin push ----------
const Broll: React.FC<{ b: Br }> = ({ b }) => {
  const { f, fps } = useT();
  const z = interpolate(f, [0, (b.e - b.s) * fps], [1.0, 1.09]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <Video src={staticFile(b.src)} trimBefore={Math.round(b.trim * fps)} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,.28) 50%, rgba(0,0,0,0) 65%)" }} />
    </AbsoluteFill>
  );
};

// ---------- oq fonda nuqtadan o'sib chiqadigan karta (referens 8.0 s) ----------
const CardScene: React.FC = () => {
  const { f, fps } = useT(); const c = d.card; const L = (x: number) => (x - c.s) * fps;
  const g = ease(f, 0, 12);
  const w = interpolate(g, [0, 1], [70, 700]), h = interpolate(g, [0, 1], [70, 860]);
  const z = 1 + Math.max(0, f - 12) * 0.0015;
  return (
    <AbsoluteFill style={{ background: "#ECECEC" }}>
      <div style={{ position: "absolute", top: 330, width: W, textAlign: "center", fontFamily: "IB", fontWeight: 700, fontSize: 72, letterSpacing: "-0.04em" }}>
        {c.words.map(([w0, at], i) => { const q = ease(f, L(at), 6); return f >= L(at) ? <span key={i} style={{ color: q > 0.9 ? "#151515" : "#9a9a9a", marginRight: 18 }}>{w0}</span> : null; })}
      </div>
      <div style={{ position: "absolute", left: (W - w * z) / 2, top: 470 + (860 - h * z) / 2, width: w * z, height: h * z, borderRadius: 18, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,.25)" }}>
        <Video src={staticFile(c.src)} trimBefore={Math.round(c.trim * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {f >= L(c.tag[1]) ? (
        <div style={{ position: "absolute", top: 1370, width: W, textAlign: "center" }}>
          <span style={{ display: "inline-block", background: OR, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: 84, letterSpacing: "-0.04em",
            padding: "6px 26px", borderRadius: 12, transform: `rotate(-2deg) scale(${interpolate(f - L(c.tag[1]), [0, 4, 8], [0.4, 1.08, 1], clamp)})` }}>{c.tag[0]}</span>
          <div style={{ fontFamily: "IB", fontWeight: 500, fontSize: 40, color: "#222", marginTop: 14, opacity: ease(f, L(c.sub[1]), 5) }}>{c.sub[0]}</div>
        </div>) : null}
    </AbsoluteFill>
  );
};

// ---------- yozuv: tepada kichik qator (pre), katta so'z, ostida kichik qator (small) ----------
const Small: React.FC<{ ws: WT[]; s: number; color?: string }> = ({ ws, s, color = "white" }) => {
  const { f, fps } = useT();
  return (<div style={{ fontFamily: "IB", fontWeight: 600, fontSize: 48, color, letterSpacing: "-0.025em", lineHeight: 1.2, minHeight: 58 }}>
    {ws.map(([w, at], i) => { const L = (at - s) * fps; if (f < L) return null; const q = ease(f, L, 5);
      return <span key={i} style={{ display: "inline-block", opacity: q, filter: `blur(${(1 - q) * 6}px)`, transform: `translateY(${(1 - q) * 10}px)`, marginRight: 11 }}>{w}</span>; })}
  </div>);
};
const BigWord: React.FC<{ g: Grp }> = ({ g }) => {
  const { f, fps } = useT(); const L = (g.big[1] - g.s) * fps; const w = g.big[0];
  if (f < L) return <div style={{ height: 150 }} />;
  const q = ease(f, L, 6);
  const len = w.length; const fs = Math.min(170, Math.floor(1700 / Math.max(5, len)));
  const pop = interpolate(f - L, [0, 4, 8], [0.4, 1.08, 1], clamp);
  if (g.kind === "letters") {
    const n = Math.floor((f - L) / 2.2) + 1;
    return (<div style={{ fontFamily: "Osw", fontWeight: 600, fontSize: 300, lineHeight: 1, letterSpacing: "0.01em" }}>
      {[...w].map((ch, i) => <span key={i} style={{ color: i < n ? "white" : "transparent", WebkitTextStroke: "3px white" }}>{ch}</span>)}</div>);
  }
  if (g.kind === "orange") return (<span style={{ display: "inline-block", background: OR, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: Math.min(fs, 120),
    letterSpacing: "-0.045em", padding: "4px 26px 8px", borderRadius: 12, transform: `scale(${pop})`, lineHeight: 1.05 }}>{w}</span>);
  if (g.kind === "hud") {
    const c = (x: string, y: string) => <div style={{ position: "absolute", [x]: -8, [y]: -8, width: 16, height: 16, background: "#F5D90A", borderRadius: 3 } as React.CSSProperties} />;
    return (<span style={{ position: "relative", display: "inline-block", background: "rgba(0,0,0,.45)", padding: "8px 34px", opacity: q, transform: `scale(${1.1 - 0.1 * q})` }}>
      {c("left", "top")}{c("right", "top")}{c("left", "bottom")}{c("right", "bottom")}
      <span style={{ fontFamily: "IB", fontWeight: 800, fontSize: fs, color: "white", letterSpacing: "-0.05em", lineHeight: 1.05 }}>{w}</span></span>);
  }
  const col = g.kind === "ocolor" ? OR : "white";
  return (<div style={{ fontFamily: "IB", fontWeight: 800, fontSize: fs, color: col, letterSpacing: "-0.055em", lineHeight: 1.02, opacity: q,
    filter: `blur(${(1 - q) * 10}px)`, transform: `translateY(${(1 - q) * 22}px) scale(${0.94 + 0.06 * q})` }}>{w}</div>);
};
const Caption: React.FC<{ g: Grp }> = ({ g }) => {
  const { f, fps } = useT();
  const fo = interpolate(f, [(g.e - g.s) * fps - 3, (g.e - g.s) * fps], [1, 0], clamp);
  const tagL = g.tag ? (g.tag[1] - g.s) * fps : 1e9;
  return (
    <div style={{ position: "absolute", top: 860, width: W, textAlign: "center", opacity: fo, textShadow: g.kind === "letters" ? "none" : "0 4px 22px rgba(0,0,0,.45)" }}>
      {g.pre ? <Small ws={g.pre} s={g.s} /> : null}
      {g.tag && f >= tagL ? <div style={{ marginBottom: -6 }}><span style={{ display: "inline-block", background: RED, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: 38,
        padding: "4px 14px", borderRadius: 6, transform: `rotate(-3deg) scale(${interpolate(f - tagL, [0, 4, 8], [0.4, 1.1, 1], clamp)})`, textShadow: "none" }}>{g.tag[0]}</span></div> : null}
      <BigWord g={g} />
      {g.small ? <Small ws={g.small} s={g.s} /> : null}
    </div>
  );
};

const Avatar: React.FC = () => {
  const { f } = useT();
  const s = interpolate(f, [0, 4, 8], [0.35, 1.1, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <div style={{ position: "absolute", top: 1330, width: W, display: "flex", flexDirection: "column", alignItems: "center", opacity: ease(f, 0, 3), transform: `scale(${s})` }}>
      <Img src={staticFile("avatar.jpg")} style={{ width: 200, height: 200, borderRadius: "50%", border: "6px solid white", boxShadow: "0 10px 30px rgba(0,0,0,.45)" }} />
      <div style={{ marginTop: -20, background: "white", borderRadius: 26, padding: "6px 18px 6px 10px", display: "flex", alignItems: "center", gap: 8, fontFamily: "IB", fontWeight: 700, fontSize: 28, color: "#111" }}>
        <svg width={28} height={28} viewBox="0 0 24 24"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#F58529" /><stop offset="0.5" stopColor="#DD2A7B" /><stop offset="1" stopColor="#8134AF" /></linearGradient></defs>
          <rect x={2} y={2} width={20} height={20} rx={6} fill="none" stroke="url(#ig)" strokeWidth={2.4} /><circle cx={12} cy={12} r={4.5} fill="none" stroke="url(#ig)" strokeWidth={2.4} /><circle cx={17.4} cy={6.6} r={1.4} fill="#DD2A7B" /></svg>
        uysot
      </div>
    </div>
  );
};

export const V3: React.FC = () => {
  const { fps } = useVideoConfig(); const F = (t: number) => Math.round(t * fps);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Speaker />
      {d.br.map((b, i) => <Sequence key={`b${i}`} name={`B-roll ${b.src}`} from={F(b.s)} durationInFrames={F(b.e) - F(b.s)}><Broll b={b} /></Sequence>)}
      <Sequence name="Karta" from={F(d.card.s)} durationInFrames={F(d.card.e) - F(d.card.s)}><CardScene /></Sequence>
      <Sequence name="Hook" from={0} durationInFrames={F(d.hook.e)} layout="none"><Hook /></Sequence>
      {d.groups.map((g, i) => <Sequence key={`g${i}`} name={`Yozuv: ${g.big[0]}`} from={F(g.s)} durationInFrames={F(g.e) - F(g.s)} layout="none"><Caption g={g} /></Sequence>)}
      <Sequence name="Avatar" from={F(d.avatar)} layout="none"><Avatar /></Sequence>
      <Audio src={staticFile("audio3.wav")} />
    </AbsoluteFill>
  );
};
