// Uysot — referens (instagram.com/reel/Dgc5s0stUIF) uslubi: bitta so'zli subtitr, serif hisoblagich + shahar,
// qorong'i B-roll ustida katta raqam / yupqa raqamli ro'yxat, typewriter, yashil grafik, avatar CTA.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data2.json";

loadFont({ family: "GS", url: staticFile("GeneralSansSemiBold.ttf"), weight: "600" });
loadFont({ family: "GS", url: staticFile("GeneralSansMedium.ttf"), weight: "500" });
loadFont({ family: "GS", url: staticFile("GeneralSansRegular.ttf"), weight: "400" });
loadFont({ family: "OswL", url: staticFile("OswaldExtraLight.ttf"), weight: "200" });
loadFont({ family: "ISerif", url: staticFile("InstrumentSerifRegular.ttf"), weight: "400" });
loadFont({ family: "InterX", url: staticFile("InterExtraBold.ttf"), weight: "800" });
loadFont({ family: "InterX", url: staticFile("InterSemiBold.ttf"), weight: "600" });

const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
type Sc = { k: string; s: number; e: number; src?: string; trim?: number; top?: string; num?: string; suf?: string; bot?: string;
  at?: number; n?: string; title?: string; desc?: string; lines?: [string, number][] };
const d = data as unknown as {
  total: number; cuts: number[]; punch: number[][];
  words: { t: string; s: number; e: number }[]; scenes: Sc[];
  serif: { lab: string; v: number; at: number }[];
  cta: { s: number; e: number; small: string; big: string; at: number[] }[]; avatar: number;
};
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const fmt = (n: number) => Math.round(n).toLocaleString("en-US").replace(/,/g, " ");

// ---------- spiker: tabiiy rang, yengil vinyetka, ba'zi joyda punch-in ----------
const Speaker: React.FC = () => {
  const { t } = useT();
  const pz = d.punch.some(([a, b]) => t >= a && t < b) ? 1.15 : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${pz})`, transformOrigin: "50% 30%" }}>
        <Video src={staticFile("speaker2.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------- bitta so'zli subtitr ----------
const Word: React.FC<{ w: string; dur: number }> = ({ w, dur }) => {
  const { f, fps } = useT();
  const p = interpolate(f, [0, 3], [0, 1], { ...clamp, easing: out });
  const o = interpolate(f, [dur * fps - 2, dur * fps], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 860, width: W, textAlign: "center", fontFamily: "GS", fontWeight: 600, fontSize: 104,
      letterSpacing: "-0.035em", color: "white", opacity: p * o, transform: `scale(${0.92 + 0.08 * p})`,
      textShadow: "0 4px 24px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.35)" }}>{w}</div>
  );
};

// ---------- qorong'i B-roll (vinyetka, past yorug'lik) ----------
const DarkBroll: React.FC<{ src: string; trim: number; dur: number }> = ({ src, trim, dur }) => {
  const { f, fps } = useT();
  const z = interpolate(f, [0, dur * fps], [1.08, 1.0]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, filter: "brightness(0.62) saturate(0.85) contrast(1.05)" }}>
        <Video src={staticFile(src)} trimBefore={Math.round(trim * fps)} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.85) 100%)" }} />
    </AbsoluteFill>
  );
};
const fadeIn = (f: number, n = 6) => interpolate(f, [0, n], [0, 1], { ...clamp, easing: out });
const BlurIn: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const { f, fps } = useT(); const p = fadeIn(f - at * fps, 8);
  return <div style={{ ...style, opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `translateY(${(1 - p) * 14}px)` }}>{children}</div>;
};

// 54%ga uslubi: ustida kichik yorliq, katta qalin raqam + kichik qo'shimcha, ostida yorliq
const BigScene: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps } = useT(); const loc = s.at! - s.s;
  const p = fadeIn(f - loc * fps, 10);
  return (
    <AbsoluteFill>
      <DarkBroll src={s.src!} trim={s.trim!} dur={s.e - s.s} />
      <div style={{ position: "absolute", top: 760, width: W, textAlign: "center", fontFamily: "GS", color: "white" }}>
        <BlurIn at={0.1} style={{ fontWeight: 500, fontSize: 40, opacity: 0.9 }}>{s.top}</BlurIn>
        <div style={{ opacity: p, filter: `blur(${(1 - p) * 14}px)`, transform: `scale(${1.15 - 0.15 * p})`, marginTop: 4,
          fontFamily: "InterX", fontWeight: 800, letterSpacing: "-0.06em", lineHeight: 1 }}>
          <span style={{ fontSize: 330 }}>{s.num}</span><span style={{ fontSize: 120, marginLeft: 18 }}>{s.suf}</span>
        </div>
        <BlurIn at={loc + 0.3} style={{ fontWeight: 400, fontSize: 42, marginTop: 10, opacity: 0.9 }}>{s.bot}</BlurIn>
      </div>
    </AbsoluteFill>
  );
};

// yupqa ulkan raqam + «sarlavha» va so'zma-so'z tavsif
export const ListScene: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps } = useT(); const loc = s.at! - s.s;
  const p = fadeIn(f, 9);
  const words = s.desc!.split(" ");
  const step = Math.min(0.16, (s.e - s.at! - 0.6) / Math.max(words.length, 1));
  return (
    <AbsoluteFill>
      <DarkBroll src={s.src!} trim={s.trim!} dur={s.e - s.s} />
      <div style={{ position: "absolute", left: 120, top: 640, fontFamily: "OswL", fontWeight: 200, fontSize: 620, lineHeight: 1, color: "white",
        opacity: p, filter: `blur(${(1 - p) * 16}px)`, transform: `scale(${1.12 - 0.12 * p})` }}>{s.n}</div>
      <div style={{ position: "absolute", left: 470, top: 900, width: 540, fontFamily: "GS", color: "white" }}>
        <BlurIn at={loc} style={{ fontWeight: 600, fontSize: 48, letterSpacing: "-0.02em" }}>{s.title}</BlurIn>
        <div style={{ fontWeight: 400, fontSize: 40, lineHeight: 1.25, marginTop: 6, opacity: 0.92 }}>
          {words.map((w, i) => {
            const q = fadeIn(f - (loc + 0.35 + i * step) * fps, 4);
            return <span key={i} style={{ opacity: q }}>{w} </span>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// typewriter: och kulrang fon, diagonal yorug'lik chiziqlari, kursor
const TypeScene: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps, t } = useT();
  const sh = interpolate(f, [0, (s.e - s.s) * fps], [0, 120]);
  const blink = Math.floor(t * 2.2) % 2 === 0;
  let last = 0;
  s.lines!.forEach(([, at], i) => { if (f >= (at - s.s) * fps) last = i; });
  return (
    <AbsoluteFill style={{ background: "#ECECEC", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `repeating-linear-gradient(120deg, rgba(255,255,255,0) ${sh}px, rgba(255,255,255,0.9) ${sh + 90}px, rgba(255,255,255,0) ${sh + 200}px, rgba(170,170,170,0.35) ${sh + 330}px, rgba(255,255,255,0) ${sh + 460}px)` }} />
      <div style={{ position: "absolute", top: 820, width: W, textAlign: "center", fontFamily: "GS", fontWeight: 600, fontSize: 84,
        letterSpacing: "-0.035em", color: "#111", lineHeight: 1.18 }}>
        {s.lines!.map(([txt, at], i) => {
          const loc = (at - s.s) * fps; const n = Math.max(0, Math.min(txt.length, Math.floor((f - loc) / 1.6)));
          if (f < loc) return null;
          return <div key={i}>{txt.slice(0, n)}{i === last && blink ? <span style={{ fontWeight: 400 }}>|</span> : null}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// shahar silueti (Toshkent minorasi bilan) + qizil zigzag + serif hisoblagich
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const City: React.FC = () => {
  const b: React.ReactNode[] = []; let x = -10, i = 0;
  while (x < W + 20) {
    const w = 50 + rnd(i) * 120, h = 260 + rnd(i + 50) * 520;
    b.push(<rect key={i} x={x} y={1200 - h} width={w} height={h + 800} fill="#4B2227" />);
    for (let wy = 1200 - h + 24; wy < 1180; wy += 34) for (let wx = x + 10; wx < x + w - 14; wx += 22)
      if (rnd(wx * 7 + wy) > 0.55) b.push(<rect key={`${i}-${wx}-${wy}`} x={wx} y={wy} width={9} height={14} fill="#6E3A3F" />);
    x += w + 4; i++;
  }
  return (<g>{b}
    <rect x={640} y={300} width={16} height={520} fill="#4B2227" /><rect x={622} y={430} width={52} height={40} fill="#4B2227" />
    <rect x={646} y={170} width={4} height={140} fill="#4B2227" /></g>);
};
export const SerifScene: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps, t } = useT(); const T = s.s + t;
  const pts = [[0, 1500], [150, 1180], [260, 1330], [420, 1000], [520, 1150], [680, 760], [780, 950], [960, 470], [1080, 600]];
  const prog = interpolate(f, [0, (s.e - s.s - 0.6) * fps], [0.15, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const line = pts.map((p) => p.join(",")).join(" ");
  const area = `0,${H} ${line} ${W},${H}`;
  let cur = d.serif[0]; d.serif.forEach((x) => { if (T >= x.at - 0.05) cur = x; });
  const prev = d.serif[Math.max(0, d.serif.indexOf(cur) - 1)];
  const k = interpolate(T, [cur.at, cur.at + 0.9], [0, 1], { ...clamp, easing: out });
  const from = cur === d.serif[0] ? 0 : prev.v;
  const v = T < d.serif[0].at ? 0 : k > 0.97 ? cur.v : from + (cur.v - from) * k;
  const col = `rgb(${Math.round(160 - 110 * k)},${Math.round(160 - 120 * k)},${Math.round(160 - 118 * k)})`;
  return (
    <AbsoluteFill style={{ background: "#EFE8DD" }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs><clipPath id="rev"><rect x={0} y={0} width={W * prog} height={H} /></clipPath>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.22 0" /><feComposite in2="SourceGraphic" operator="in" /></filter></defs>
        <City />
        <rect width={W} height={H} filter="url(#grain)" fill="#000" opacity={0.9} style={{ mixBlendMode: "multiply" }} />
        <polygon points={area} fill="#EFE8DD" />
        <g clipPath="url(#rev)"><polyline points={line} fill="none" stroke="#E0304A" strokeWidth={9} strokeLinejoin="miter" /></g>
      </svg>
      <div style={{ position: "absolute", right: 120, top: 1240, textAlign: "right", fontFamily: "GS", fontWeight: 500, fontSize: 38, color: "#2B2B2B" }}>
        {cur.lab}
      </div>
      <div style={{ position: "absolute", right: 110, top: 1290, fontFamily: "ISerif", fontSize: 230, color: col, letterSpacing: "-0.01em" }}>
        {fmt(v)}$
      </div>
    </AbsoluteFill>
  );
};

// oq fonda yashil o'suvchi grafik + uycha yorlig'i
const ChartScene: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps } = useT();
  const pts = [[0, 1500], [120, 1300], [220, 1420], [360, 1120], [450, 1230], [600, 900], [690, 1010], [860, 620], [950, 720], [1080, 380]];
  const prog = interpolate(f, [0, (s.e - s.s) * fps], [0.2, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const line = pts.map((p) => p.join(",")).join(" ");
  // yorliq chiziq bo'ylab yuradi
  const X = W * prog; let y = pts[0][1];
  for (let i = 0; i + 1 < pts.length; i++) if (X >= pts[i][0] && X <= pts[i + 1][0]) {
    const r = (X - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r; }
  return (
    <AbsoluteFill style={{ background: "white" }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1DB97A" stopOpacity="0.28" /><stop offset="1" stopColor="#1DB97A" stopOpacity="0" /></linearGradient>
          <clipPath id="c"><rect x={0} y={0} width={X} height={H} /></clipPath></defs>
        <g clipPath="url(#c)"><polygon points={`0,${H} ${line} ${W},${H}`} fill="url(#g)" />
          <polyline points={line} fill="none" stroke="#1DB97A" strokeWidth={10} strokeLinejoin="round" /></g>
      </svg>
      <div style={{ position: "absolute", left: Math.min(X, W - 150) - 110, top: y - 250, width: 220, textAlign: "center" }}>
        <svg width={90} height={80} viewBox="0 0 90 80"><polygon points="45,4 86,40 4,40" fill="#C0392B" /><rect x={14} y={38} width={62} height={40} fill="#F4D9A6" />
          <rect x={38} y={52} width={16} height={26} fill="#8E5B3A" /><rect x={20} y={46} width={12} height={12} fill="#7FB3D5" /><rect x={58} y={46} width={12} height={12} fill="#7FB3D5" /></svg>
        <div style={{ display: "inline-block", background: "#1DB97A", color: "white", borderRadius: 10, padding: "6px 16px", fontFamily: "GS", fontWeight: 600,
          fontSize: 34, boxShadow: "0 0 0 3px rgba(255,255,255,0.8), 0 6px 18px rgba(29,185,122,0.35)" }}>uy narxi ↑</div>
      </div>
    </AbsoluteFill>
  );
};

// CTA: 2 qator + avatar, Instagram belgili pill
const CTA: React.FC<{ c: { s: number; e: number; small: string; big: string; at: number[] } }> = ({ c }) => (
  <div style={{ position: "absolute", top: 1010, width: W, textAlign: "center", fontFamily: "GS", color: "white",
    textShadow: "0 3px 18px rgba(0,0,0,0.55)" }}>
    <BlurIn at={c.at[0] - c.s} style={{ fontWeight: 400, fontSize: 42 }}>{c.small}</BlurIn>
    <BlurIn at={c.at[1] - c.s} style={{ fontWeight: 600, fontSize: 70, letterSpacing: "-0.035em", marginTop: 2 }}>{c.big}</BlurIn>
  </div>
);
const Avatar: React.FC = () => {
  const { f } = useT();
  const s = interpolate(f, [0, 5, 9], [0.4, 1.08, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const o = fadeIn(f, 4);
  return (
    <div style={{ position: "absolute", top: 1220, width: W, display: "flex", flexDirection: "column", alignItems: "center", opacity: o, transform: `scale(${s})` }}>
      <Img src={staticFile("avatar.jpg")} style={{ width: 230, height: 230, borderRadius: "50%", border: "7px solid white", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }} />
      <div style={{ marginTop: -22, background: "white", borderRadius: 30, padding: "7px 20px 7px 12px", display: "flex", alignItems: "center", gap: 8,
        fontFamily: "GS", fontWeight: 600, fontSize: 30, color: "#111", boxShadow: "0 6px 16px rgba(0,0,0,0.35)" }}>
        <svg width={30} height={30} viewBox="0 0 24 24"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#F58529" /><stop offset="0.5" stopColor="#DD2A7B" /><stop offset="1" stopColor="#8134AF" /></linearGradient></defs>
          <rect x={2} y={2} width={20} height={20} rx={6} fill="none" stroke="url(#ig)" strokeWidth={2.4} /><circle cx={12} cy={12} r={4.5} fill="none" stroke="url(#ig)" strokeWidth={2.4} /><circle cx={17.4} cy={6.6} r={1.4} fill="#DD2A7B" /></svg>
        uysot
      </div>
    </div>
  );
};

export const RefReel: React.FC = () => {
  const { fps } = useVideoConfig();
  const F = (t: number) => Math.round(t * fps);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Speaker />
      {d.words.map((w, i) => (
        <Sequence key={i} name={`So'z: ${w.t}`} from={F(w.s)} durationInFrames={Math.max(2, F(w.e) - F(w.s))} layout="none"><Word w={w.t} dur={w.e - w.s} /></Sequence>
      ))}
      {d.scenes.map((s, i) => (
        <Sequence key={`s${i}`} name={`Sahna: ${s.k}`} from={F(s.s)} durationInFrames={F(s.e) - F(s.s)}>
          {s.k === "serif" ? <SerifScene s={s} /> : s.k === "big" ? <BigScene s={s} /> : s.k === "list" ? <ListScene s={s} /> : s.k === "type" ? <TypeScene s={s} /> : <ChartScene s={s} />}
        </Sequence>
      ))}
      {d.cta.map((c, i) => <Sequence key={`c${i}`} name="CTA" from={F(c.s)} durationInFrames={F(c.e) - F(c.s)} layout="none"><CTA c={c} /></Sequence>)}
      <Sequence name="Avatar" from={F(d.avatar)} layout="none"><Avatar /></Sequence>
      <Audio src={staticFile("audio2.wav")} />
    </AbsoluteFill>
  );
};
