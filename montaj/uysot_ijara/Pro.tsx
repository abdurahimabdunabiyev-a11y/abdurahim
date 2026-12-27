// Uysot PRO — 3 paket. Umumiy silliq asos: virtual 2-kamera (keng/yaqin, kesimda 0.4 s silliq zoom),
// sahna o'tishlari (push: zoom+blur, whip: yonga sirpanish+blur), B-roll ichida Ken Burns, so'zlar silliq kirib-chiqadi.
// P1 = Dgc5s0stUIF (bitta so'z, serif hisoblagich, qorong'i B-roll, ro'yxat), P2 = DhVfxJnooy9 (oq karta hook, katta so'z+kichik qator, HUD, qizil teg),
// P3 = DhQlvR9oFrl (shahar ustida to'q sariq hook, to'q sariq teg/quti, karta o'sishi, kontur so'z).
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data_pro.json";
import { E_IN, E_MOVE, E_OUT, boxIn, clamp, ease, softIn, softOut } from "./Silliq";
import { ListScene, SerifScene } from "./RefReel";

loadFont({ family: "IB", url: staticFile("InterBold.ttf"), weight: "700" });
loadFont({ family: "IB", url: staticFile("InterExtraBold.ttf"), weight: "800" });
loadFont({ family: "IB", url: staticFile("InterSemiBold.ttf"), weight: "600" });
loadFont({ family: "Osw", url: staticFile("OswaldSemiBold.ttf"), weight: "600" });
loadFont({ family: "GS2", url: staticFile("GeneralSansSemiBold.ttf"), weight: "600" });
loadFont({ family: "GS2", url: staticFile("GeneralSansMedium.ttf"), weight: "500" });

const W = 1080, H = 1920, OR = "#F26B21", RED = "#E8264A", GR = "#22C55E";
type WT = [string, number];
type Grp = { s: number; e: number; big: WT; pre?: WT[]; small?: WT[]; kind?: string; tag?: WT; otag?: WT };
type Sc = { k: string; s: number; e: number; src?: string; trim?: number; tr: string; n?: string; title?: string; desc?: string; at?: number;
  big?: { top: string; num: string; bot: string; at: number; small?: boolean }; words?: WT[]; tag?: WT; sub?: WT };
type Pk = { scenes: Sc[]; groups?: Grp[]; words?: { t: string; s: number; e: number }[]; cta?: { s: number; e: number; small: string; big: string; at: number[] }[]; hook?: { l1: string; l2: string } };
const d = data as unknown as { total: number; cam: number[][]; avatar: number; pk: Record<string, Pk> };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const SH = "0 4px 24px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.45)";

// ---------- virtual 2-kamera ----------
const camAt = (t: number) => {
  const K = d.cam; let i = 0; K.forEach((k, j) => { if (t >= k[0]) i = j; });
  const [t0, z0] = K[i]; const prev = i > 0 ? K[i - 1][1] + 0.03 : 1.12; const nxt = K[i + 1]?.[0] ?? d.total;
  const m = interpolate(t - t0, [0, i === 0 ? 0.9 : 0.42], [0, 1], { ...clamp, easing: E_MOVE });
  return prev + (z0 - prev) * m + 0.03 * Math.min(1, (t - t0) / Math.max(0.5, nxt - t0));
};
const Speaker: React.FC<{ gray?: number }> = ({ gray = 0 }) => {
  const { t } = useT(); const g = gray && t < 4.1 ? interpolate(t, [3.7, 4.1], [1, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${camAt(t)})`, transformOrigin: "50% 26%", filter: g > 0 ? `grayscale(${g}) contrast(${1 + 0.1 * g})` : undefined }}>
        <Video src={staticFile("speaker2.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- o'tishlar ----------
const Trans: React.FC<{ s: Sc; children: React.ReactNode }> = ({ s, children }) => {
  const { f, fps } = useT(); const end = (s.e - s.s) * fps; const first = s.s < 0.1;
  const a = first ? 1 : ease(f, 0, 8); const b = interpolate(f, [end - 6, end], [0, 1], { ...clamp, easing: E_OUT });
  if (s.tr === "whip") {
    const x = (1 - a) * W * 0.9 - b * W * 0.9; const bl = (1 - a) * 18 + b * 18;
    return <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: bl > 0.3 ? `blur(${bl}px)` : undefined, overflow: "hidden" }}>{children}</AbsoluteFill>;
  }
  const sc = 1.16 - 0.16 * a + 0.05 * b; const bl = (1 - a) * 16 + b * 12;
  return <AbsoluteFill style={{ opacity: Math.min(1, a * 1.5) * (1 - b), transform: `scale(${sc})`, filter: bl > 0.3 ? `blur(${bl}px)` : undefined, overflow: "hidden" }}>{children}</AbsoluteFill>;
};

const Broll: React.FC<{ s: Sc; dark?: boolean }> = ({ s, dark }) => {
  const { f, fps } = useT(); const p = interpolate(f, [0, (s.e - s.s) * fps], [0, 1]);
  return (<AbsoluteFill style={{ background: "black", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${1.04 + 0.08 * p}) translateY(${-20 * p}px)`, filter: dark ? "brightness(.62) saturate(.85) contrast(1.06)" : undefined }}>
      <Video src={staticFile(s.src!)} trimBefore={Math.round(s.trim! * fps)} muted style={{ width: W, height: H, objectFit: "cover" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: dark ? "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,.05) 30%, rgba(0,0,0,.85) 100%)" : "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,.4) 85%)" }} />
  </AbsoluteFill>);
};

// P1: qorong'i B-roll ustida ustki yorliq + katta so'z + ostki yorliq
const BigOverlay: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps } = useT(); const b = s.big!; const L = (b.at - s.s) * fps;
  return (<div style={{ position: "absolute", top: 760, width: W, textAlign: "center", color: "white", fontFamily: "GS2" }}>
    <div style={{ fontWeight: 500, fontSize: 44, opacity: .92, ...softIn(f, 3) }}>{b.top}</div>
    <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: b.small ? 150 : 300, letterSpacing: "-0.06em", lineHeight: 1, marginTop: 6, ...softIn(f, L, 10) }}>{b.num}</div>
    <div style={{ fontWeight: 500, fontSize: 44, opacity: .92, marginTop: 8, ...softIn(f, L + 9) }}>{b.bot}</div>
  </div>);
};

const Drift: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const { f, fps } = useT(); const p = interpolate(f, [0, dur * fps], [0, 1], { ...clamp, easing: E_MOVE });
  return <AbsoluteFill style={{ transform: `scale(${1.02 + 0.14 * p}) translate(${-50 * p}px, ${-30 * p}px)`, transformOrigin: "70% 70%" }}>{children}</AbsoluteFill>;
};

// Uy narxi oshyapti: qurilish timelapse ustida chiziladigan strelka
const ArrowScene: React.FC<{ s: Sc; accent: string }> = ({ s, accent }) => {
  const { f, fps } = useT(); const dur = (s.e - s.s) * fps;
  const pts: [number, number][] = [[80, 1560], [220, 1430], [320, 1480], [450, 1240], [560, 1300], [690, 1020], [790, 1080], [920, 760], [1010, 620]];
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); const len = seg.reduce((x, y) => x + y, 0);
  const pr = interpolate(f, [3, dur - 6], [0, 1], { ...clamp, easing: E_MOVE });
  let acc = 0, tip: [number, number] = pts[0], ang = 0;
  for (let i = 0; i < seg.length; i++) { if (acc + seg[i] >= pr * len) { const r = (pr * len - acc) / seg[i];
    tip = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]; ang = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) * 57.3; break; } acc += seg[i]; }
  const line = pts.map((p) => p.join(",")).join(" ");
  return (<AbsoluteFill>
    <Broll s={s} dark />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs><linearGradient id="aa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GR} stopOpacity=".35" /><stop offset="1" stopColor={GR} stopOpacity="0" /></linearGradient>
        <clipPath id="ac"><rect x={0} y={0} width={tip[0]} height={H} /></clipPath>
        <filter id="glow"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
      <g clipPath="url(#ac)"><polygon points={`80,1800 ${line} 1010,1800`} fill="url(#aa)" /></g>
      <polyline points={line} fill="none" stroke={GR} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - pr)} filter="url(#glow)" />
      <g transform={`translate(${tip[0]},${tip[1]}) rotate(${ang})`} filter="url(#glow)"><polygon points="38,0 -16,-28 -6,0 -16,28" fill={GR} /></g>
    </svg>
    <div style={{ position: "absolute", top: 330, width: W, textAlign: "center", color: "white", textShadow: SH }}>
      <div style={{ fontFamily: "IB", fontWeight: 600, fontSize: 50, ...softIn(f, 4) }}>uy narxlari kundan-kunga</div>
      <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 160, letterSpacing: "-0.055em", lineHeight: 1.05, color: accent, ...softIn(f, 22, 10) }}>oshyapti ↑</div>
    </div>
  </AbsoluteFill>);
};

// P3: oq fonda nuqtadan o'sadigan karta
const CardScene: React.FC<{ s: Sc }> = ({ s }) => {
  const { f, fps } = useT(); const L = (x: number) => (x - s.s) * fps;
  const g = ease(f, 0, 16); const z = 1 + Math.max(0, f - 16) * 0.0012; const w = (80 + 640 * g) * z, h = (80 + 800 * g) * z;
  return (<AbsoluteFill style={{ background: "#EDEDED" }}>
    <div style={{ position: "absolute", top: 320, width: W, textAlign: "center", fontFamily: "IB", fontWeight: 700, fontSize: 74, letterSpacing: "-0.04em" }}>
      {s.words!.map(([w0, at], i) => { const q = ease(f, L(at), 10); const c = Math.round(150 - 130 * q); return <span key={i} style={{ display: "inline-block", marginRight: 18, color: `rgb(${c},${c},${c})`, ...softIn(f, L(at)) }}>{w0}</span>; })}
    </div>
    <div style={{ position: "absolute", left: (W - w) / 2, top: 470 + (880 * z - h) / 2, width: w, height: h, borderRadius: 24, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,.22)" }}>
      <Video src={staticFile(s.src!)} trimBefore={Math.round(s.trim! * fps)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
    <div style={{ position: "absolute", top: 1400, width: W, textAlign: "center" }}>
      <span style={{ display: "inline-block", background: OR, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: 84, letterSpacing: "-0.04em", padding: "6px 28px 10px", borderRadius: 14, ...boxIn(f, L(s.tag![1])) }}>{s.tag![0]}</span>
      <div style={{ fontFamily: "IB", fontWeight: 600, fontSize: 44, color: "#222", marginTop: 16, ...softIn(f, L(s.sub![1])) }}>{s.sub![0]}</div>
    </div>
  </AbsoluteFill>);
};

// ---------- hooklar ----------
const HookP2: React.FC<{ h: { l1: string; l2: string } }> = ({ h }) => {
  const { f, fps } = useT(); const a = ease(f, 2, 12); const o = softOut(f, 4.1 * fps, 6);
  return (<div style={{ position: "absolute", top: 1240, left: 60, width: 960, ...o }}>
    <div style={{ background: "white", borderRadius: 16, padding: "24px 34px 28px", boxShadow: "0 18px 50px rgba(0,0,0,.45)", opacity: a,
      transform: `translateY(${(1 - a) * 40}px) scale(${0.92 + 0.08 * a + f * 0.0005})`, filter: a < 0.99 ? `blur(${(1 - a) * 10}px)` : undefined }}>
      <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 104, color: RED, letterSpacing: "-0.05em", lineHeight: 1, whiteSpace: "nowrap", ...softIn(f, 6, 9) }}>{h.l1}</div>
      <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 42, color: "#111", letterSpacing: "-0.03em", marginTop: 12, whiteSpace: "nowrap", ...softIn(f, 12) }}>{h.l2}</div>
    </div></div>);
};
const HookP3: React.FC<{ h: { l1: string; l2: string } }> = ({ h }) => {
  const { f, fps } = useT(); const a = ease(f, 3, 12); const o = softOut(f, 4.1 * fps, 6);
  return (<div style={{ position: "absolute", top: 820, width: W, display: "flex", justifyContent: "center", ...o }}>
    <div style={{ background: OR, borderRadius: 18, padding: "18px 34px 22px", textAlign: "center", boxShadow: "0 0 0 5px rgba(255,255,255,.85), 0 20px 50px rgba(0,0,0,.5)",
      opacity: a, transform: `scale(${0.9 + 0.1 * a + f * 0.0006})`, filter: a < 0.99 ? `blur(${(1 - a) * 10}px)` : undefined }}>
      <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: 64, color: "white", letterSpacing: "-0.04em", ...softIn(f, 8) }}>{h.l1}</div>
      <div style={{ display: "inline-block", marginTop: 8, background: "white", color: OR, borderRadius: 10, padding: "2px 18px 6px", fontFamily: "IB", fontWeight: 800, fontSize: 96, letterSpacing: "-0.05em", ...boxIn(f, 16) }}>{h.l2}</div>
    </div></div>);
};

// ---------- yozuvlar ----------
const Word1: React.FC<{ w: string; dur: number }> = ({ w, dur }) => {
  const { f, fps } = useT();
  return <div style={{ position: "absolute", top: 1300, width: W, textAlign: "center", fontFamily: "GS2", fontWeight: 600, fontSize: 100, letterSpacing: "-0.035em", color: "white", textShadow: SH, ...softIn(f, 0, 5), ...softOut(f, dur * fps, 3) }}>{w}</div>;
};
const Small: React.FC<{ ws: WT[]; s: number; color?: string }> = ({ ws, s, color = "white" }) => {
  const { f, fps } = useT();
  return (<div style={{ fontFamily: "IB", fontWeight: 600, fontSize: 46, color, letterSpacing: "-0.025em", lineHeight: 1.2, minHeight: 56 }}>
    {ws.map(([w, at], i) => <span key={i} style={{ display: "inline-block", marginRight: 11, ...softIn(f, (at - s) * fps, 6) }}>{w}</span>)}</div>);
};
const Caption: React.FC<{ g: Grp; acc: string }> = ({ g, acc }) => {
  const { f, fps } = useT(); const L = (g.big[1] - g.s) * fps; const end = (g.e - g.s) * fps; const w = g.big[0];
  const fs = Math.min(150, Math.floor(1650 / Math.max(5, w.length))); const hold = 1 + 0.03 * Math.min(1, Math.max(0, f - L) / (end - L + 1));
  let big: React.ReactNode; let top = 1250;
  if (g.kind === "letters" || g.kind === "outline") { top = 780; const n = Math.floor(Math.max(0, f - L) / (g.kind === "outline" ? 2 : 2.6)) + 1;
    big = <div style={{ fontFamily: "Osw", fontWeight: 600, fontSize: 290, lineHeight: 1, ...softIn(f, L - 4, 6) }}>
      {[...w].map((ch, i) => <span key={i} style={{ color: i < n ? "white" : "transparent", WebkitTextStroke: "3px white" }}>{ch}</span>)}</div>; }
  else if (g.kind === "box") big = <span style={{ display: "inline-block", background: acc, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: Math.min(fs, 116), letterSpacing: "-0.045em", padding: "4px 28px 10px", borderRadius: 14, lineHeight: 1.05, textShadow: "none", ...boxIn(f, L) }}>{w}</span>;
  else if (g.kind === "hud") { const c = (x: string, y: string) => <div style={{ position: "absolute", [x]: -8, [y]: -8, width: 16, height: 16, background: "#F5D90A", borderRadius: 3 } as React.CSSProperties} />;
    big = <span style={{ position: "relative", display: "inline-block", background: "rgba(0,0,0,.45)", padding: "8px 34px", ...boxIn(f, L) }}>{c("left", "top")}{c("right", "top")}{c("left", "bottom")}{c("right", "bottom")}
      <span style={{ fontFamily: "IB", fontWeight: 800, fontSize: fs, color: "white", letterSpacing: "-0.05em", lineHeight: 1.05 }}>{w}</span></span>; }
  else big = <div style={{ fontFamily: "IB", fontWeight: 800, fontSize: fs, color: g.kind === "ocolor" ? acc : "white", letterSpacing: "-0.055em", lineHeight: 1.02, ...softIn(f, L, 8) }}>{w}</div>;
  const tagL = g.tag ? (g.tag[1] - g.s) * fps : 0; const otL = g.otag ? (g.otag[1] - g.s) * fps : 0;
  return (<div style={{ position: "absolute", top, width: W, textAlign: "center", textShadow: top < 1000 ? "none" : SH, ...softOut(f, end, 5) }}>
    {g.pre ? <Small ws={g.pre} s={g.s} /> : null}
    {g.tag ? <div style={{ height: 0 }}><span style={{ position: "relative", top: -18, display: "inline-block", background: RED, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: 38, padding: "4px 14px", borderRadius: 6, textShadow: "none", transform: "rotate(-3deg)", ...boxIn(f, tagL) }}>{g.tag[0]}</span></div> : null}
    {g.otag ? <div style={{ height: 0, textAlign: "left", paddingLeft: 170 }}><span style={{ position: "relative", top: -34, display: "inline-block", background: acc, color: "white", fontFamily: "IB", fontWeight: 800, fontSize: 40, padding: "4px 16px 6px", borderRadius: 8, textShadow: "none", transform: "rotate(-4deg)", ...boxIn(f, otL) }}>{g.otag[0]}</span></div> : null}
    <div style={{ transform: `scale(${hold})` }}>{big}</div>
    {g.small ? <Small ws={g.small} s={g.s} /> : null}</div>);
};
const CTA1: React.FC<{ c: { s: number; e: number; small: string; big: string; at: number[] } }> = ({ c }) => {
  const { f, fps } = useT();
  return (<div style={{ position: "absolute", top: 1180, width: W, textAlign: "center", fontFamily: "GS2", color: "white", textShadow: SH, ...softOut(f, (c.e - c.s) * fps, 5) }}>
    <div style={{ fontWeight: 500, fontSize: 44, ...softIn(f, (c.at[0] - c.s) * fps) }}>{c.small}</div>
    <div style={{ fontWeight: 600, fontSize: 70, letterSpacing: "-0.035em", ...softIn(f, (c.at[1] - c.s) * fps, 8) }}>{c.big}</div></div>);
};
const Avatar: React.FC = () => {
  const { f } = useT(); const q = ease(f, 0, 12);
  return (<div style={{ position: "absolute", top: 1440, width: W, display: "flex", flexDirection: "column", alignItems: "center", opacity: q,
    transform: `translateY(${(1 - q) * 50}px) scale(${0.85 + 0.15 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined }}>
    <Img src={staticFile("avatar.jpg")} style={{ width: 160, height: 160, borderRadius: "50%", border: "6px solid white", boxShadow: "0 10px 30px rgba(0,0,0,.45)" }} />
    <div style={{ marginTop: -18, background: "white", borderRadius: 24, padding: "5px 16px", fontFamily: "IB", fontWeight: 700, fontSize: 26, color: "#111" }}>@uysot</div></div>);
};

export const Pro: React.FC<{ pkg: number }> = ({ pkg }) => {
  const { fps } = useVideoConfig(); const F = (t: number) => Math.round(t * fps); const p = d.pk[String(pkg)];
  const acc = pkg === 2 ? RED : OR;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Speaker gray={pkg === 2 ? 1 : 0} />
      {p.scenes.map((s, i) => (
        <Sequence key={i} name={`Sahna ${s.k} ${s.src ?? ""}`} from={F(s.s)} durationInFrames={F(s.e) - F(s.s)}>
          <Trans s={s}>
            {s.k === "br" ? <><Broll s={s} dark={pkg === 1 && s.src !== "mixkit_49877.mp4"} />{s.big ? <BigOverlay s={s} /> : null}</>
              : s.k === "serif" ? <Drift dur={s.e - s.s}><SerifScene s={s as never} /></Drift> : s.k === "list" ? <ListScene s={s as never} />
              : s.k === "card" ? <CardScene s={s} /> : <ArrowScene s={s} accent={pkg === 1 ? "white" : acc} />}
          </Trans>
        </Sequence>))}
      {pkg === 2 && p.hook ? <Sequence name="Hook" durationInFrames={F(4.1)} layout="none"><HookP2 h={p.hook} /></Sequence> : null}
      {pkg === 3 && p.hook ? <Sequence name="Hook" durationInFrames={F(4.1)} layout="none"><HookP3 h={p.hook} /></Sequence> : null}
      {p.words?.map((w, i) => <Sequence key={`w${i}`} from={F(w.s)} durationInFrames={Math.max(2, F(w.e) - F(w.s))} layout="none"><Word1 w={w.t} dur={w.e - w.s} /></Sequence>)}
      {p.cta?.map((c, i) => <Sequence key={`c${i}`} from={F(c.s)} durationInFrames={F(c.e) - F(c.s)} layout="none"><CTA1 c={c} /></Sequence>)}
      {p.groups?.map((g, i) => <Sequence key={`g${i}`} name={g.big[0]} from={F(g.s)} durationInFrames={F(g.e) - F(g.s)} layout="none"><Caption g={g} acc={acc} /></Sequence>)}
      <Sequence name="Avatar" from={F(d.avatar)} layout="none"><Avatar /></Sequence>
      <Audio src={staticFile(`audio_p${pkg}.wav`)} />
    </AbsoluteFill>
  );
};
