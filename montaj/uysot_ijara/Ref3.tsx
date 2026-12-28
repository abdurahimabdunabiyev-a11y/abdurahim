// Uysot — DhA4Ujuogfb uslubi (2006 boshlanishisiz). Hook: kechki/B-roll kadr ustida oq karta (qora+qizil), fon bilan birga silliq harakat.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "./data_r3.json";
import { E_IN, E_MOVE, E_OUT, clamp, ease, softIn, softOut } from "./Silliq";

loadFont({ family: "IT", url: staticFile("InterTightBlack.ttf"), weight: "900" });
loadFont({ family: "IT", url: staticFile("InterTightBold.ttf"), weight: "700" });
loadFont({ family: "IT", url: staticFile("InterTightSemiBold.ttf"), weight: "600" });
loadFont({ family: "IN", url: staticFile("InterRegular.ttf"), weight: "400" });
loadFont({ family: "IN", url: staticFile("InterMedium.ttf"), weight: "500" });
loadFont({ family: "IN", url: staticFile("InterSemiBold.ttf"), weight: "600" });
loadFont({ family: "IN", url: staticFile("InterBold.ttf"), weight: "700" });
loadFont({ family: "INI", url: staticFile("InterSemiBoldItalic.ttf"), weight: "600" });
loadFont({ family: "INI", url: staticFile("InterExtraBoldItalic.ttf"), weight: "800" });
loadFont({ family: "INI", url: staticFile("InterBlackItalic.ttf"), weight: "900" });

const W = 1080, H = 1920; type WT = [string, number];
const d = data as unknown as { speaker: string; audio: string; hookEnd: number; ctaShift: number; total: number; cam: number[][]; br: [string, number, number, number][]; groups: any[]; card: any; hook: { l1: string; l2: string }; bills: number[]; avatar: number };
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const SH = "0 3px 16px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.5)";
const FLASH = ["#FF7BA9", "#DDF56B"];

const camAt = (_t: number) => 1;
const camAtOld = (t: number) => {
  const K = d.cam; let i = 0; K.forEach((k, j) => { if (t >= k[0]) i = j; });
  const [t0, z0] = K[i]; const prev = i > 0 ? K[i - 1][1] + 0.03 : 1.1; const nxt = K[i + 1]?.[0] ?? d.total;
  const m = interpolate(t - t0, [0, 0.55], [0, 1], { ...clamp, easing: E_MOVE });
  return prev + (z0 - prev) * m + 0.05 * Math.min(1, (t - t0) / Math.max(0.5, nxt - t0)) * (i % 2 ? -1 : 1);
};
const SpeakerLayer: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ transform: `scale(${camAt(t)})`, transformOrigin: "50% 27%" }}>
    <Video src={staticFile(d.speaker || "speaker2.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
  </AbsoluteFill>);
const Speaker: React.FC = () => { const { t } = useT(); return <AbsoluteFill style={{ overflow: "hidden", background: "black" }}><SpeakerLayer t={t} /></AbsoluteFill>; };

// B-roll: kirishda 1.12→1 silliq zoom-out + blur, ichida sekin push, chiqishda qisqa blur
const Broll: React.FC<{ src: string; dur: number; trim: number; first?: boolean; idx?: number; chain?: boolean; last?: boolean }> = ({ src, dur, trim, first, chain, last }) => {
  const { f, fps } = useT(); const end = dur * fps;
  const inn = first || chain ? 1 : interpolate(f, [0, 7], [0, 1], { ...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1) });
  const out = last ? interpolate(f, [end - 7, end], [1, 0], { ...clamp, easing: Easing.bezier(0.4, 0, 0.6, 1) }) : 1;
  const sc = 1.0 + 0.03 * (f / end); const bl = (1 - inn) * 6;
  return (<AbsoluteFill style={{ overflow: "hidden", opacity: inn * out }}>
    <AbsoluteFill style={{ transform: `scale(${sc})`, filter: bl > 0.3 ? `blur(${bl}px)` : undefined }}>
      <Video src={staticFile(src)} trimBefore={Math.round(trim * fps)} muted style={{ width: W, height: H, objectFit: "cover" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.28) 85%)" }} />
  </AbsoluteFill>);
};

// ---------- hook: oq karta + fon birga harakatlanadi ----------
const Hook: React.FC = () => {
  const { f, fps } = useT(); const end = 4.1 * fps; const p = f / end;
  const a = ease(f, 3, 12); const o = interpolate(f, [end - 6, end], [0, 1], { ...clamp, easing: E_OUT });
  const fl = Math.sin(f / 26) * 6, rot = Math.sin(f / 40) * 0.6;
  const line = (txt: string, c: string, at: number, fs: number) => { const q = ease(f, at, 9);
    return <div style={{ fontFamily: "IT", fontWeight: 900, fontSize: fs, color: c, letterSpacing: "-0.035em", lineHeight: 1.0, whiteSpace: "nowrap", opacity: q, transform: `translateY(${(1 - q) * 26}px)`, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined }}>{txt}</div>; };
  return (<AbsoluteFill style={{ overflow: "hidden", background: "black" }}>
    <AbsoluteFill style={{ transform: `scale(${1.04 + 0.11 * interpolate(p, [0, 1], [0, 1], { easing: E_MOVE })}) translateY(${-24 * p}px)`, filter: o > 0.01 ? `blur(${o * 12}px)` : undefined }}>
      <Video src={staticFile("v_hook.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "rgba(0,0,0,.12)" }} />
      <div style={{ position: "absolute", top: 1470 + fl, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "white", borderRadius: 18, padding: "20px 30px 24px", textAlign: "center", boxShadow: "0 22px 60px rgba(0,0,0,.45)",
          opacity: a * (1 - o), transform: `scale(${0.86 + 0.14 * a + 0.025 * Math.sin(f / 34)}) rotate(${rot}deg)`, filter: a < 0.99 ? `blur(${(1 - a) * 12}px)` : undefined }}>
          {line(d.hook.l1, "#111", 6, 46)}
          <div style={{ height: 6 }} />
          {line(d.hook.l2, "#E0262E", 11, 60)}
        </div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>);
};

// ---------- uchadigan dollarlar ----------
const Bills: React.FC<{ dur: number }> = ({ dur }) => {
  const { f, fps } = useT(); const N = 6; const out = [];
  for (let i = 0; i < N; i++) {
    const r = (k: number) => { const x = Math.sin((i + 1) * 12.9898 * k) * 43758.5453; return x - Math.floor(x); };
    const st = r(1) * 1.0 * fps, life = (0.8 + r(2) * 0.4) * fps; const q = (f - st) / life; if (q < 0 || q > 1) continue;
    const front = i % 3 === 0; const w = front ? 820 + r(3) * 160 : 460 + r(3) * 240;
    const x0 = r(4) * W - w / 2 + (r(5) - 0.5) * 300, x = x0 + (r(6) - 0.5) * 500 * q;
    const y = -w * 0.6 + (H + w * 1.2) * (q * (0.75 + 0.25 * q));
    const rz = (r(7) - 0.5) * 120 + (r(8) - 0.5) * 300 * q; const rx = Math.cos(q * (3 + r(9) * 6)) ;
    const bl = front ? 9 : 3.5 + r(10) * 3;
    out.push(<Img key={i} src={staticFile("bill.png")} style={{ position: "absolute", left: x, top: y, width: w, transform: `rotate(${rz}deg) scaleY(${0.25 + 0.75 * Math.abs(rx)}) skewX(${rx * 12}deg)`,
      filter: `blur(${bl}px) brightness(${0.85 + 0.3 * Math.abs(rx)}) saturate(1.15) drop-shadow(0 10px 20px rgba(0,0,0,.35))`, opacity: front ? 0.75 : 0.88 }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{out}</AbsoluteFill>;
};

// ---------- yozuvlar ----------
const Word: React.FC<{ w: WT; s: number; flash?: boolean; idx: number; style?: React.CSSProperties }> = ({ w, s, flash, idx, style }) => {
  const { f, fps } = useT(); const L = (w[1] - s) * fps; const q = ease(f, L, 5);
  const c = flash ? (f < L + 10 ? FLASH[idx % 2] : f < L + 16 ? `color-mix(in srgb, ${FLASH[idx % 2]} ${100 - (f - L - 10) * 16}%, white)` : "white") : "white";
  return <span style={{ position: "relative", display: "inline-block", marginRight: "0.42em", color: c, ...style }}>
    <span style={{ display: "inline-block", opacity: q, transform: `scale(${1.12 - 0.12 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 9}px)` : undefined }}>{w[0]}</span>
    {q > 0.02 && q < 0.98 ? <span style={{ position: "absolute", left: 0, top: 0, opacity: (1 - q) * 0.45, transform: `scale(${1.35 - 0.2 * q}) translateY(-6%)`, filter: "blur(3px)" }}>{w[0]}</span> : null}
  </span>;
};
const Line: React.FC<{ ws?: WT[]; s: number; flash?: string[]; size: number; weight: number; fam?: string; op?: number }> = ({ ws, s, flash = [], size, weight, fam = "IN", op = 1 }) =>
  ws ? <div style={{ fontFamily: fam, fontWeight: weight, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.15, opacity: op }}>{ws.map((w, i) => <Word key={i} w={w} s={s} idx={i} flash={flash.includes(w[0])} />)}</div> : null;

// harf-harf chapdan ochiladigan katta so'z (referensdagi "dadam", "Uyni narxini")
const Reveal: React.FC<{ txt: string; L: number; fam: string; weight: number; size: number; italic?: boolean }> = ({ txt, L, fam, weight, size }) => {
  const { f } = useT(); const ch = [...txt];
  return <div style={{ fontFamily: fam, fontWeight: weight, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1.02, whiteSpace: "nowrap" }}>
    {ch.map((c, i) => { const q = ease(f, L + i * 1.4, 5); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: q, transform: `scale(${1.18 - 0.18 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 10}px)` : undefined }}>{c}</span>; })}</div>;
};

const Odo: React.FC<{ g: any }> = ({ g }) => {
  const { f, fps } = useT(); const L = (g.at - g.s) * fps; const chars = [...g.val as string]; const end = (g.e - g.s) * fps;
  return (<div style={{ position: "absolute", top: 1180, width: W, textAlign: "center", color: "white", ...softOut(f, end, 5) }}>
    <div style={{ display: "inline-flex", fontFamily: "IT", fontWeight: 700, fontSize: 250, lineHeight: 1, letterSpacing: "-0.04em", textShadow: "0 0 40px rgba(255,255,255,.35), 0 6px 30px rgba(0,0,0,.5)" }}>
      {chars.map((c, i) => { if (!/[0-9]/.test(c)) return <span key={i} style={{ whiteSpace: "pre", ...softIn(f, L + i * 3, 8) }}>{c}</span>;
        const loops = 2 + i; const p = interpolate(f, [L + i * 3, L + i * 3 + 18 + i * 3], [0, 1], { ...clamp, easing: E_IN });
        const v = +c + 10 * loops * (1 - p) * -1 + 10 * loops; const base = Math.floor(v - 10 * loops * 0) ; const fr = v - Math.floor(v);
        const d0 = ((Math.floor(v) % 10) + 10) % 10, d1 = (d0 + 1) % 10; const sp = (1 - p) * 10;
        return <span key={i} style={{ position: "relative", display: "inline-block", width: "0.6em", height: "1em", overflow: "hidden", opacity: Math.min(1, p * 4 + 0.15),
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, black 22%, black 78%, transparent 100%)", filter: sp > 0.4 ? `blur(${Math.min(6, sp)}px)` : undefined }}>
          <span style={{ position: "absolute", left: 0, right: 0, top: `${-fr}em` }}>{d0}</span>
          <span style={{ position: "absolute", left: 0, right: 0, top: `${1 - fr}em` }}>{d1}</span></span>; })}
    </div>
    <div style={{ marginTop: 6 }}><Line ws={g.small} s={g.s} size={46} weight={500} /></div>
  </div>);
};
const Count: React.FC<{ g: any }> = ({ g }) => {
  const { f, fps } = useT(); const L = (g.at - g.s) * fps; const p = interpolate(f, [L, L + g.dur * fps], [0, 1], { ...clamp, easing: E_IN });
  const v = Math.round(g.v0 + (g.v1 - g.v0) * p); const txt = "$" + v.toLocaleString("en-US");
  const col = p < 0.5 ? `color-mix(in srgb, #E8263C ${100 - p * 200}%, #F5731E)` : `color-mix(in srgb, #F5731E ${200 - p * 200}%, #F9B90F)`;
  const pop = 1 + 0.06 * Math.sin(Math.min(1, Math.max(0, (f - L - g.dur * fps) / 8)) * Math.PI);
  return (<div style={{ position: "absolute", top: 1200, width: W, textAlign: "center", ...softOut(f, (g.e - g.s) * fps, 5) }}>
    <div style={{ fontFamily: "INI", fontWeight: 900, fontSize: 170, letterSpacing: "-0.05em", lineHeight: 1, color: col, transform: `scale(${pop})`, ...softIn(f, L - 6, 8),
      textShadow: "0 0 30px rgba(245,115,30,.35), 0 6px 26px rgba(0,0,0,.45)", fontVariantNumeric: "tabular-nums" }}>{txt}</div>
    <div style={{ marginTop: -6, paddingLeft: 330 }}><Line ws={g.small} s={g.s} size={50} weight={800} fam="INI" /></div>
  </div>);
};

// DhSuCDEsuGW uslubi: katta qalin so'z(lar) + ostida kichik qator, so'zlar xiralikdan aniqlashadi
const BigW: React.FC<{ w: WT; s: number; fs: number; flash?: boolean; idx: number }> = ({ w, s, fs, flash, idx }) => {
  const { f, fps } = useT(); const L = (w[1] - s) * fps; const q = ease(f, L, 4);
  const c = flash ? (f < L + 10 ? "#F7B731" : "white") : "white";
  return <span style={{ display: "inline-block", marginRight: "0.24em", color: c, opacity: q, transform: `scale(${1.1 - 0.1 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 10}px)` : undefined }}>{w[0]}</span>;
};
const TwoTier: React.FC<{ g: any; big: WT[]; small: WT[]; top: number }> = ({ g, big, small, top }) => {
  const { f, fps } = useT(); const len = big.map((w) => w[0]).join(" ").length; const fs = Math.min(124, Math.floor(1650 / Math.max(6, len)));
  return (<div style={{ position: "absolute", top, width: W, textAlign: "center", color: "white", textShadow: "0 2px 18px rgba(0,0,0,.45), 0 1px 3px rgba(0,0,0,.35)", ...softOut(f, (g.e - g.s) * fps, 3) }}>
    <div style={{ fontFamily: "IN", fontWeight: 700, fontSize: fs, letterSpacing: "-0.045em", lineHeight: 1.05, whiteSpace: "nowrap" }}>{big.map((w, i) => <BigW key={i} w={w} s={g.s} fs={fs} idx={i} flash={(g.flash || []).includes(w[0])} />)}</div>
    {small.length ? <div style={{ marginTop: 6, fontFamily: "IN", fontWeight: 400, fontSize: 44, letterSpacing: "-0.02em", opacity: 0.95 }}>
      {small.map((w, i) => { const q = ease(f, (w[1] - g.s) * fps, 4); return <span key={i} style={{ display: "inline-block", marginRight: "0.3em", opacity: q, filter: q < 0.99 ? `blur(${(1 - q) * 6}px)` : undefined }}>{w[0]}</span>; })}</div> : null}
  </div>);
};

// ===== DhVfxJnooy9 yozuv animatsiyalari (30 fps'da o'lchangan) =====
const rnd = (i: number, k: number) => { const x = Math.sin((i + 1) * 91.17 * k) * 43758.5453; return x - Math.floor(x); };
const BIG = { fontFamily: "IT", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1 } as React.CSSProperties;
const SMALL = { fontFamily: "IN", fontWeight: 600, letterSpacing: "-0.02em" } as React.CSSProperties;
// 1) so'z tepadan tushadi (xira, kulrangdan oqqa)
const Drop: React.FC<{ ws: WT[]; s: number; size: number; red?: string[]; style?: React.CSSProperties }> = ({ ws, s, size, red = [], style }) => {
  const { f, fps } = useT();
  return <div style={{ ...SMALL, fontSize: size, ...style }}>{ws.map((w, i) => { const L = (w[1] - s) * fps; const q = ease(f, L, 5); const g = Math.round(150 + 105 * ease(f, L + 2, 6));
    return <span key={i} style={{ display: "inline-block", marginRight: "0.28em", color: red.includes(w[0]) ? "#F0294B" : `rgb(${g},${g},${g})`, opacity: q, transform: `translateY(${(1 - q) * -26}px)`, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined }}>{w[0]}</span>; })}</div>;
};
// 2) harflar aralash tartibda: avval kontur/xira, keyin oq to'ladi
const Scramble: React.FC<{ txt: string; L: number; size: number; spread?: number; style?: React.CSSProperties }> = ({ txt, L, size, spread = 9, style }) => {
  const { f } = useT();
  return <div style={{ whiteSpace: "nowrap", fontSize: size, ...style }}>{[...txt].map((c, i) => { const st = L + rnd(i, txt.length + 3) * spread; const a = ease(f, st, 3); const b = ease(f, st + 3, 5);
    return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", color: `rgba(255,255,255,${0.15 + 0.85 * b})`, WebkitTextStroke: b < 0.95 ? `${Math.max(1, size / 70)}px rgba(255,255,255,${a * (1 - b)})` : undefined, opacity: a, filter: a < 0.99 ? `blur(${(1 - a) * 4}px)` : undefined }}>{c}</span>; })}</div>;
};
// 3) o'ngdan kuchli harakat xiraligi bilan sirpanadi
const Slide: React.FC<{ ws: WT[]; s: number; size: number; style?: React.CSSProperties }> = ({ ws, s, size, style }) => {
  const { f, fps } = useT();
  return <div style={{ whiteSpace: "nowrap", fontSize: size, ...style }}>{ws.map((w, i) => { const q = ease(f, (w[1] - s) * fps, 7);
    return <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: Math.min(1, q * 1.6), transform: `translateX(${(1 - q) * 160}px) skewX(${(1 - q) * -12}deg)`, filter: q < 0.98 ? `blur(${(1 - q) * 14}px)` : undefined }}>{w[0]}</span>; })}</div>;
};
const sizeFor = (txt: string, max: number, k: number) => Math.min(max, Math.floor(k / Math.max(4, txt.length)));

const Animated: React.FC<{ g: any; top: number }> = ({ g, top }) => {
  const { f, fps } = useT(); const end = (g.e - g.s) * fps; const o = softOut(f, end, 4);
  const sh = { textShadow: "0 3px 18px rgba(0,0,0,.5), 0 1px 3px rgba(0,0,0,.4)", color: "white" };
  const big: WT[] = g.big ? [g.big] : (g.l1 || []); const small: WT[] = g.big ? [...(g.pre || []), ...(g.l2 || [])] : (g.l2 || []);
  const bigTxt = big.map((w) => w[0]).join(" "); const L = big.length ? (big[0][1] - g.s) * fps : 0;
  if (g.a === "stack") { const ws: WT[] = [...(g.l1 || []), ...(g.l2 || [])];
    return <div style={{ position: "absolute", top: 560, left: 705, ...sh, ...o }}>{ws.map((w, i) => { const q = ease(f, (w[1] - g.s) * fps, 7);
      return <div key={i} style={{ ...BIG, fontSize: 58, marginBottom: 2, opacity: Math.min(1, q * 1.5), transform: `translateX(${(1 - q) * 90}px)`, filter: q < 0.98 ? `blur(${(1 - q) * 10}px)` : undefined, color: q > 0.9 ? "white" : "#ddd" }}>{w[0]}</div>; })}</div>; }
  if (g.a === "scramble") return <div style={{ position: "absolute", top, width: W, textAlign: "center", ...sh, ...o }}>
    <Scramble txt={bigTxt} L={L} size={sizeFor(bigTxt, 200, 1500)} style={BIG} />
    {small.length ? <Scramble txt={small.map((w) => w[0]).join(" ")} L={(small[0][1] - g.s) * fps} size={44} spread={10} style={{ ...SMALL, marginTop: 8 }} /> : null}</div>;
  if (g.a === "slide") { const up = `“${bigTxt.toUpperCase()}”`;
    return <div style={{ position: "absolute", top, width: W, textAlign: "center", ...sh, ...o }}>
      <Slide ws={[[up, big[0][1]]]} s={g.s} size={sizeFor(up, 96, 1700)} style={BIG} />
      {small.length ? <Drop ws={small} s={g.s} size={40} style={{ marginTop: 10 }} /> : null}</div>; }
  if (g.a === "rise") { const q = ease(f, L, 9); const hud = ease(f, L + 6, 8); const up = bigTxt.toUpperCase(); const fs = sizeFor(up, 150, 1500);
    const dot = (x: string, y: string) => <div style={{ position: "absolute", [x]: -14, [y]: -14, width: 14, height: 14, background: "#F2E21B", opacity: hud, transform: `scale(${hud})` } as React.CSSProperties} />;
    return <div style={{ position: "absolute", top, width: W, display: "flex", justifyContent: "center", ...sh, ...o }}>
      <div style={{ position: "relative", padding: "10px 40px 18px", textAlign: "center" }}>
        <div style={{ position: "absolute", left: "8%", right: "8%", top: "34%", height: fs * 0.32, background: "linear-gradient(90deg, rgba(232,38,74,0), rgba(232,38,74,.85) 30%, rgba(232,38,74,.6) 80%, rgba(232,38,74,0))", filter: "blur(10px)", transform: `scaleX(${ease(f, L + 2, 10)}) rotate(-4deg)`, transformOrigin: "0 50%" }} />
        {dot("left", "top")}{dot("right", "top")}{dot("left", "bottom")}{dot("right", "bottom")}
        <div style={{ ...BIG, fontSize: fs, position: "relative", opacity: q, transform: `translateY(${(1 - q) * 70}px) scale(${0.45 + 0.55 * q + 0.03 * Math.min(1, Math.max(0, f - L) / end)})`, filter: q < 0.98 ? `blur(${(1 - q) * 12}px)` : undefined }}>{up}</div>
        {small.length ? <Drop ws={small} s={g.s} size={42} style={{ marginTop: 8, position: "relative" }} /> : null}
      </div></div>; }
  if (g.a === "cascade") { const ws: WT[] = [...big.flatMap((w) => w[0].split(" ").map((x) => [x, w[1]] as WT))]; const drift = interpolate(f, [L, end], [0, -60], clamp);
    return <div style={{ position: "absolute", top: top - 80, left: 0, width: W, height: 500, transform: `translateY(${drift}px)`, ...sh, ...o }}>
      {ws.map((w, i) => { const q = ease(f, L + i * 6, 8); const x = 150 + i * 150, y = i * (sizeFor(bigTxt, 140, 1300) * 0.95);
        return <div key={i} style={{ position: "absolute", left: x, top: y, ...BIG, fontSize: sizeFor(bigTxt, 140, 1300), opacity: Math.min(1, q * 1.4), transform: `translate(${(1 - q) * -70}px, ${(1 - q) * -60}px)`, filter: q < 0.98 ? `blur(${(1 - q) * 12}px)` : undefined }}>{w[0]}</div>; })}
      {small.length ? <Drop ws={small} s={g.s} size={42} style={{ position: "absolute", left: 150 + ws.length * 150 - 60, top: ws.length * sizeFor(bigTxt, 140, 1300) * 0.95 + 4 }} /> : null}
    </div>; }
  // drop (asosiy): kichik so'zlar tepadan tushadi, 2 qator
  return <div style={{ position: "absolute", top, width: W, textAlign: "center", ...sh, ...o }}>
    <Drop ws={g.l1 || big} s={g.s} size={54} red={g.red} />
    {small.length ? <Drop ws={small} s={g.s} size={44} red={g.red} style={{ marginTop: 4 }} /> : null}</div>;
};

// DhVfxJnooy9 hook: oq karta, qizil katta + qora qator, darz chiziqlar, o'ngda bino kadri
export const HookCard: React.FC = () => {
  const { f, fps } = useT(); const q = ease(f, 0, 7); const out = 1 - ease(f, 3.75 * fps, 6);
  const cracks = [[430,120,0,40],[430,120,180,0],[430,120,90,250],[430,120,300,250],[430,120,620,0],[430,120,560,250],[430,120,860,70],[430,120,760,250]];
  return <div style={{ position: "absolute", top: 1180, left: 95, width: 890, height: 250, opacity: q * out, transform: `scale(${0.92 + 0.08 * q})`, filter: q < 0.98 ? `blur(${(1 - q) * 8}px)` : undefined }}>
    <div style={{ position: "absolute", inset: 0, background: "#F4F4F2", borderRadius: 14, boxShadow: "0 10px 40px rgba(0,0,0,.45)", overflow: "hidden" }}>
      <Img src={staticFile("hook_bld.jpg")} style={{ position: "absolute", right: 0, top: 0, width: 170, height: 250, objectFit: "cover", filter: "grayscale(1) contrast(1.1)", WebkitMaskImage: "linear-gradient(90deg, transparent, black 40%)" }} />
    </div>
    <div style={{ position: "absolute", left: 40, top: 22, fontFamily: "IT", fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: "-0.03em", color: "#E31E2D", whiteSpace: "nowrap" }}>10 YILDAN KEYIN</div>
    <div style={{ position: "absolute", left: 42, top: 140, fontFamily: "IT", fontWeight: 900, fontSize: 72, lineHeight: 1, letterSpacing: "-0.03em", color: "#111", whiteSpace: "nowrap" }}>HAM IJARADAMISIZ?</div>
  </div>;
};

// ===== DhC-7nWICX1 uslubi (30 fps'da o'lchangan) =====
const SAGE = (data as any).accent || "#7E9B69";
const DW: React.FC<{ w: WT; s: number; style?: React.CSSProperties }> = ({ w, s, style }) => {
  const { f, fps } = useT(); const L = (w[1] - s) * fps; const q = interpolate(f, [L, L + 11], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) }); const g = Math.round(200 + 55 * q);
  return <span style={{ display: "inline-block", whiteSpace: "pre", marginRight: "0.24em", opacity: Math.min(1, q * 1.3), color: `rgb(${g},${g},${g})`, transform: `translateY(${(1 - q) * 34}px)`, filter: q < 0.99 ? `blur(${(1 - q) * 9}px)` : undefined, ...style }}>{w[0]}</span>;
};
const Circle: React.FC<{ n: string; L: number; x: number; y: number }> = ({ n, L, x, y }) => {
  const { f } = useT(); const a = ease(f, L, 5); const sc = interpolate(f - L, [0, 5, 9], [0.2, 1.08, 1], clamp);
  return <div style={{ position: "absolute", left: x - 85, top: y, width: 170, height: 170, borderRadius: "50%", background: SAGE, border: "5px solid rgba(255,255,255,.9)", boxShadow: "0 6px 22px rgba(0,0,0,.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "IN", fontWeight: 700, fontSize: n.length > 1 ? 86 : 104, color: "white", letterSpacing: "-0.04em", opacity: a, transform: `scale(${sc})`, filter: a < 0.99 ? `blur(${(1 - a) * 8}px)` : undefined }}>{n}</div>;
};
const House: React.FC<{ L: number }> = ({ L }) => {
  const { f } = useT(); const a = ease(f, L, 5); const sc = interpolate(f - L, [0, 6, 10], [0.1, 1.12, 1], clamp);
  return <svg width={220} height={210} viewBox="0 0 110 105" style={{ position: "absolute", left: 760, top: 760, opacity: a, transform: `scale(${sc})`, filter: `drop-shadow(0 6px 14px rgba(0,0,0,.35))` }}>
    <rect x="70" y="8" width="11" height="22" fill="#C0392B" /><rect x="18" y="45" width="74" height="52" fill="#F3E3C7" />
    <polygon points="8,50 55,10 102,50 94,55 55,22 16,55" fill="#D63A2F" stroke="#8E2018" strokeWidth="2" />
    <rect x="46" y="66" width="18" height="31" fill="#A0522D" /><rect x="25" y="60" width="15" height="14" fill="#9BE07A" stroke="#555" strokeWidth="1.5" /><rect x="70" y="60" width="15" height="14" fill="#9BE07A" stroke="#555" strokeWidth="1.5" />
    <circle cx="14" cy="95" r="9" fill="#8BC86B" /><circle cx="97" cy="95" r="9" fill="#8BC86B" /></svg>;
};
const Chart: React.FC<{ L: number; y: number }> = ({ L, y }) => {
  const { f } = useT(); const p = ease(f, L, 16); const pts = "40,250 160,210 230,235 330,140 400,175 500,90 560,120 680,20";
  return <svg width={720} height={280} style={{ position: "absolute", left: 180, top: y, overflow: "visible" }}>
    <polyline points={pts} fill="none" stroke="#3BFF6E" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} style={{ filter: "drop-shadow(0 0 10px #3BFF6E) drop-shadow(0 0 22px rgba(59,255,110,.6))" }} />
    <polygon points="680,20 650,26 672,48" fill="#3BFF6E" opacity={p > 0.97 ? 1 : 0} /></svg>;
};
const Plot: React.FC<{ L: number }> = ({ L }) => {
  const { f } = useT(); const p = ease(f, L, 14);
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><polygon points="300,1180 780,1180 960,1700 120,1700" fill="rgba(255,255,255,.06)" stroke="white" strokeWidth={7} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinejoin="round" style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,.4))" }} /></svg>;
};
const MiniCard: React.FC<{ src: string; L: number }> = ({ src, L }) => {
  const { f } = useT(); const a = ease(f, L, 8); const ar = ease(f, L + 4, 12);
  return <>
    <svg width={260} height={260} style={{ position: "absolute", left: 560, top: 1150, overflow: "visible" }}><path d="M 20 10 C 120 40, 200 60, 150 120 C 100 180, 40 150, 80 110 C 120 70, 180 150, 120 230" fill="none" stroke="white" strokeWidth={4} strokeDasharray="10 9" pathLength={300} strokeDashoffset={0} opacity={ar} style={{ clipPath: `inset(0 0 ${(1 - ar) * 100}% 0)` }} /></svg>
    <div style={{ position: "absolute", left: 250, top: 1400, width: 520, height: 420, borderRadius: 26, background: "#F6F3E6", padding: "44px 16px 16px", boxShadow: "0 16px 40px rgba(0,0,0,.4)", opacity: a, transform: `translateY(${(1 - a) * 90}px) scale(${0.9 + 0.1 * a})`, filter: a < 0.99 ? `blur(${(1 - a) * 8}px)` : undefined }}>
      {["#222", "#F2B01E", "#E0362C"].map((c, i) => <div key={i} style={{ position: "absolute", top: 16, left: 20 + i * 26, width: 15, height: 15, borderRadius: "50%", background: c }} />)}
      <div style={{ width: "100%", height: "100%", borderRadius: 14, overflow: "hidden" }}><Video src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    </div></>;
};
const LabelBox: React.FC<{ g: any }> = ({ g }) => {
  const { f, fps } = useT(); const a = ease(f, (g.l1[1] - g.s) * fps, 8); const b = ease(f, (g.l2[1] - g.s) * fps, 6);
  return <div style={{ position: "absolute", top: 1000, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(250,249,244,.97)", borderRadius: 18, padding: "18px 30px 20px", boxShadow: "0 10px 30px rgba(0,0,0,.3)", opacity: Math.min(1, a * 1.5), transform: `translateX(${(1 - a) * -140}px) scaleX(${0.75 + 0.25 * a})`, filter: a < 0.98 ? `blur(${(1 - a) * 16}px)` : undefined }}>
      <div style={{ fontFamily: "IN", fontWeight: 700, fontSize: 56, color: "#111", letterSpacing: "-0.04em", lineHeight: 1.1, whiteSpace: "nowrap" }}>{g.l1[0]}</div>
      <div style={{ fontFamily: "IN", fontWeight: 400, fontSize: 44, color: "#333", letterSpacing: "-0.03em", lineHeight: 1.2, whiteSpace: "nowrap", opacity: 0.3 + 0.7 * b, filter: b < 0.99 ? `blur(${(1 - b) * 8}px)` : undefined }}>{g.l2[0]}</div>
    </div></div>;
};
const HookBox: React.FC = () => {
  const { f, fps } = useT(); const a = ease(f, 0, 7); const out = 1 - ease(f, ((d.hookEnd ?? 4.05) - 0.25) * fps, 5);
  return <div style={{ position: "absolute", top: (d as any).hookTop ?? 1230, width: W, display: "flex", justifyContent: "center", opacity: a * out }}>
    <div style={{ background: "#FBFBF8", borderRadius: 26, padding: "18px 40px 20px", boxShadow: "0 12px 34px rgba(0,0,0,.35)", textAlign: "center", transform: `scale(${0.9 + 0.1 * a})`, filter: a < 0.99 ? `blur(${(1 - a) * 8}px)` : undefined }}>
      <div style={{ fontFamily: "IN", fontWeight: 700, fontSize: 50, color: "#1A1A1A", letterSpacing: "-0.035em", lineHeight: 1.05 }}>{d.hook.l1}</div>
      <div style={{ fontFamily: "IN", fontWeight: 700, fontSize: 108, color: SAGE, letterSpacing: "-0.05em", lineHeight: 0.98 }}>{d.hook.l2}</div>
    </div></div>;
};
const Btn: React.FC<{ L: number; press: number; a: string; b: string; icon?: React.ReactNode; dark?: boolean }> = ({ L, press, a, b, icon, dark }) => {
  const { f } = useT(); const q = interpolate(f, [L, L + 12], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const pr = interpolate(f, [press, press + 4, press + 10], [1, 0.9, 1], clamp); const done = f >= press + 4;
  return <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 28px", borderRadius: 999, background: done ? "#4AA287" : (dark ? "#4AA287" : "white"), color: done || dark ? "white" : "#111", fontFamily: "IN", fontWeight: 700, fontSize: 34, letterSpacing: "-0.03em", boxShadow: "0 10px 28px rgba(0,0,0,.28)", opacity: q, transform: `translateY(${(1 - q) * 40}px) scale(${pr})`, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined, whiteSpace: "nowrap" }}>{icon}{done ? b : a}</div>;
};
const Plane = ({ c }: { c: string }) => <svg width={34} height={34} viewBox="0 0 24 24"><path d="M22 3 L2 10.5 L9.5 13.5 L12.5 21 Z M9.5 13.5 L22 3" fill="none" stroke={c} strokeWidth={2.2} strokeLinejoin="round" /></svg>;
const Cta: React.FC = () => {
  const { f, fps } = useT(); const T = (s: number) => (s - 40.0) * fps;
  const lq = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) }); const ring = interpolate((f % 45) / 45, [0, 1], [0, 1]);
  return <div style={{ position: "absolute", top: 1165, width: W, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
    <div style={{ position: "relative", width: 150, height: 150, opacity: lq, transform: `translateY(${(1 - lq) * 50}px) scale(${0.7 + 0.3 * lq})`, filter: lq < 0.99 ? `blur(${(1 - lq) * 10}px)` : undefined }}>
      <div style={{ position: "absolute", inset: -10, borderRadius: "50%", border: "4px solid rgba(255,255,255,.8)", transform: `scale(${1 + ring * 0.35})`, opacity: 1 - ring }} />
      <Img src={staticFile("uysot_logo.png")} style={{ width: 150, height: 150, borderRadius: "50%", border: "5px solid white", boxShadow: "0 12px 30px rgba(0,0,0,.35)" }} />
    </div>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginTop: -6 }}>
      <Btn L={T(40.3)} press={T(41.9)} a="Obuna bo‘ling" b="Obunasiz ✓" />
      <Btn L={T(42.7)} press={T(44.5)} a="Yuborish" b="Yuborildi ✓" icon={<Plane c={f >= T(44.5) + 4 ? "white" : "#111"} />} />
    </div>
  </div>;
};

const Dhc: React.FC<{ g: any }> = ({ g }) => {
  const { f, fps } = useT(); const end = (g.e - g.s) * fps; const oq = interpolate(f, [end - 7, end], [1, 0], clamp); const o = { opacity: oq, filter: oq < 1 ? `blur(${(1 - oq) * 8}px)` : undefined, transform: `translateY(${(1 - oq) * -16}px)` } as React.CSSProperties;
  if (g.x === "hook") return <HookBox />;
  if (g.x === "label") return <div style={o}><LabelBox g={g} /></div>;
  const bigTxt = g.big.map((w: WT) => w[0]).join(" "); const fs = Math.min(136, Math.floor(1750 / Math.max(5, bigTxt.length)));
  const top = g.ty ?? (g.br ? ((d as any).brTop ?? 860) : (g.circle ? 1110 : 1030));
  const sh = { textShadow: "0 2px 14px rgba(0,0,0,.35)" };
  return <>
    {g.plot ? <Plot L={(g.plot - g.s) * fps} /> : null}
    {g.chart ? <Chart L={(g.chart - g.s) * fps} y={top - 90} /> : null}
    <div style={{ position: "absolute", top, width: W, textAlign: "center", ...sh, ...o }}>
      {g.top.length ? <div style={{ fontFamily: "IN", fontWeight: 500, fontSize: 44, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{g.top.map((w: WT, i: number) => <DW key={i} w={w} s={g.s} />)}</div> : null}
      <div style={{ fontFamily: "IN", fontWeight: 700, fontSize: fs, letterSpacing: "-0.05em", lineHeight: 1.0, marginTop: 2 }}>{g.big.map((w: WT, i: number) => <DW key={i} w={w} s={g.s} style={{ marginRight: "0.2em" }} />)}</div>
      {g.bot.length ? <div style={{ fontFamily: "IN", fontWeight: 500, fontSize: 40, letterSpacing: "-0.03em", lineHeight: 1.15, marginTop: 6 }}>{g.bot.map((w: WT, i: number) => <DW key={i} w={w} s={g.s} />)}</div> : null}
    </div>
    {g.circle ? <div style={o}><Circle n={g.circle[0]} L={(g.circle[1] - g.s) * fps} x={W / 2} y={top - 200} /></div> : null}
    {g.house ? <div style={o}><House L={(g.house - g.s) * fps} /></div> : null}
    {g.card ? <div style={o}><MiniCard src={g.card[0]} L={(g.card[1] - g.s) * fps} /></div> : null}
  </>;
};

const Group: React.FC<{ g: any }> = ({ g }) => {
  const { f, fps } = useT(); const end = (g.e - g.s) * fps; const o = softOut(f, end, 4);
  if (g.k === "dhc") return <Dhc g={g} />;
  if (g.k === "odo") return <Odo g={g} />;
  if (g.k === "count") return <Count g={g} />;
  if (g.k === "pill") { let cur = g.w[0]; g.w.forEach((w: WT) => { if (g.s + f / fps >= w[1]) cur = w; }); const L = (cur[1] - g.s) * fps; const q = ease(f, L, 5);
    return <div style={{ position: "absolute", top: 1110, width: W, textAlign: "center" }}>
      <span style={{ display: "inline-block", background: "rgba(90,90,90,.55)", backdropFilter: "blur(10px)", borderRadius: 14, padding: "8px 22px 10px", fontFamily: "IN", fontWeight: 600, fontSize: 46, color: "white", letterSpacing: "-0.02em",
        opacity: 0.4 + 0.6 * q, transform: `scale(${0.94 + 0.06 * q})` }}>{cur[0]}</span></div>; }
  if (g.a && (g.k === "sub" || g.k === "key" || g.k === "brw")) return <Animated g={g} top={g.top ?? (g.k === "brw" ? 1080 : 1150)} />;
  if (g.k === "sub") return <TwoTier g={g} big={g.l1 || []} small={g.l2 || []} top={1110} />;
  if (g.k === "key") return <TwoTier g={g} big={[g.big]} small={g.l2 || []} top={1110} />;
  if (g.k === "brw") return <TwoTier g={g} big={[g.big]} small={[...(g.pre || []), ...(g.l2 || [])]} top={1140} />;
  if (g.k === "sub" && g.side) return (<div style={{ position: "absolute", top: 640, left: 668, width: 400, textAlign: "left", color: "white", textShadow: SH, ...o }}>
    <Line ws={g.l1} s={g.s} flash={g.flash} size={50} weight={500} /><Line ws={g.l2} s={g.s} flash={g.flash} size={50} weight={500} /></div>);
  if (g.k === "sub") return (<div style={{ position: "absolute", top: 1180, width: W, textAlign: "center", color: "white", textShadow: SH, ...o }}>
    <Line ws={g.l1} s={g.s} flash={g.flash} size={52} weight={500} /><Line ws={g.l2} s={g.s} flash={g.flash} size={44} weight={400} op={0.95} /></div>);
  const L = (g.big[1] - g.s) * fps;
  if (g.k === "key") return (<div style={{ position: "absolute", top: 1180, width: W, textAlign: "center", color: "white", textShadow: SH, ...o }}>
    <div style={{ display: "inline-block", transform: `scale(${1 + 0.03 * Math.min(1, Math.max(0, f - L) / end)})` }}><Reveal txt={g.big[0]} L={L} fam="INI" weight={800} size={Math.min(128, Math.floor(1500 / g.big[0].length))} /></div>
    <Line ws={g.l2} s={g.s} flash={g.flash} size={46} weight={500} /></div>);
  const sl = ease(f, L, 6); const sl2 = ease(f, L + 4, 6); const longP = g.big[0].length > 9; const fs = longP ? 96 : Math.min(205, Math.floor(1900 / g.big[0].length));
  return (<div style={{ position: "absolute", top: 1060, width: W, display: "flex", justifyContent: "center", color: "white", textShadow: SH, ...o }}>
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-end" }}>
      {g.pre ? <div style={{ alignSelf: "flex-end", marginBottom: -4 }}><Line ws={g.pre} s={g.s} size={38} weight={500} /></div> : null}
      <div style={{ fontFamily: "IN", fontWeight: longP ? 500 : 700, fontSize: fs, letterSpacing: longP ? "-0.035em" : "-0.05em", lineHeight: 1, whiteSpace: "nowrap", opacity: Math.min(1, sl * 2),
        transform: `translateX(${(1 - sl) * 460}px)`, filter: sl < 0.99 ? `blur(${(1 - sl) * 10}px)` : undefined }}>{g.big[0]}</div>
      {g.l2 ? <div style={{ marginTop: 4, alignSelf: longP ? "center" : "flex-end", transform: `translateX(${(1 - sl2) * 300}px)`, opacity: Math.min(1, sl2 * 2), filter: sl2 < 0.99 ? `blur(${(1 - sl2) * 8}px)` : undefined }}><Line ws={g.l2} s={g.s} size={longP ? 40 : 50} weight={500} /></div> : null}
    </div></div>);
};

// ---------- karta sahnasi (referens 21 s: kadr oq kvadratga kichrayib, katakli fonda karta o'sadi) ----------
const CardScene: React.FC = () => {
  const { f, fps } = useT(); const c = d.card; const t = c.s + f / fps; const end = (c.e - c.s) * fps; const L = (x: number) => (x - c.s) * fps;
  const sh = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: E_MOVE }); const g = ease(f, 8, 16); const out = interpolate(f, [end - 6, end], [0, 1], { ...clamp, easing: E_OUT });
  const tiles = []; const drift = f * 1.2;
  for (let r = -1; r < 6; r++) for (let k = -1; k < 4; k++) { const x = k * 380 + 40 - (drift % 380), y = r * 400 + 60;
    const q = ease(f, 6 + ((r * 7 + k * 3) % 9), 10);
    tiles.push(<div key={`${r}_${k}`} style={{ position: "absolute", left: x, top: y, width: 300, height: 320, borderRadius: 44, background: "#D3D3D3", opacity: q * 0.9, transform: `scale(${0.7 + 0.3 * q})` }} />); }
  const cw = 120 + 330 * g, chh = cw * 0.9;
  return (<AbsoluteFill style={{ background: "#E8E8E8", opacity: 1 - out, filter: out > 0.01 ? `blur(${out * 12}px)` : undefined }}>
    {tiles}
    {sh < 1 || f < 12 ? <div style={{ position: "absolute", left: W * 0.5 * sh * 0.62, top: H * 0.5 * sh * 0.72, width: W * (1 - 0.62 * sh), height: H * (1 - 0.72 * sh), borderRadius: 80 * sh, overflow: "hidden",
      opacity: 1 - interpolate(f, [7, 13], [0, 1], clamp), boxShadow: `0 0 ${60 * sh}px ${30 * sh}px rgba(255,255,255,.9)`, filter: `blur(${sh * 6}px) brightness(${1 + sh * 0.6})` }}>
      <AbsoluteFill style={{ transform: `scale(${1 - 0.0 * sh})` }}><div style={{ width: W, height: H, transform: `scale(${1 / Math.max(0.3, 1)})` }}><SpeakerLayer t={t} /></div></AbsoluteFill></div> : null}
    <div style={{ position: "absolute", left: (W - cw) / 2, top: 900 - chh / 2, width: cw, height: chh, borderRadius: 34 * (cw / 680), overflow: "hidden", border: `${Math.max(3, 7 * g)}px solid white`,
      boxShadow: "0 0 0 3px #111, 0 30px 70px rgba(0,0,0,.35)", opacity: Math.min(1, g * 3) }}>
      <Video src={staticFile(c.src)} trimBefore={0} playbackRate={0.68} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.08 * (f / end)})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "38%", background: "linear-gradient(180deg, rgba(10,40,34,0), rgba(10,40,34,.92) 60%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 26 * g, textAlign: "center", color: "white", transform: `scale(${cw / 680 * 1.0})`, transformOrigin: "50% 100%" }}>
        <div style={{ fontFamily: "IT", fontWeight: 700, fontSize: 96, letterSpacing: "-0.04em", ...softIn(f, L(c.lab[1]), 8) }}>{c.lab[0]}</div>
        <div style={{ fontFamily: "IN", fontWeight: 500, fontSize: 46, marginTop: -2, ...softIn(f, L(c.sub[1]), 6) }}>{c.sub[0]}</div>
      </div>
    </div>
  </AbsoluteFill>);
};

const Avatar: React.FC = () => {
  const { f } = useT(); const q = ease(f, 0, 12);
  return (<div style={{ position: "absolute", top: 1330, width: W, display: "flex", flexDirection: "column", alignItems: "center", opacity: q, transform: `translateY(${(1 - q) * 40}px) scale(${0.85 + 0.15 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined }}>
    <div style={{ width: 170, height: 170, borderRadius: "50%", padding: 6, background: "conic-gradient(#F9B90F, #E8263C, #B832C9, #F9B90F)", transform: `rotate(${f * 0.6}deg)` }}>
      <Img src={staticFile("avatar.jpg")} style={{ width: 158, height: 158, borderRadius: "50%", border: "5px solid white", transform: `rotate(${-f * 0.6}deg)` }} /></div>
    <div style={{ marginTop: -16, background: "white", borderRadius: 22, padding: "4px 16px 6px", fontFamily: "IN", fontWeight: 700, fontSize: 26, color: "#111", boxShadow: "0 6px 16px rgba(0,0,0,.3)" }}>@uysot</div></div>);
};

const Logo: React.FC<{ size: number }> = ({ size }) => (<div style={{ width: size, height: size, borderRadius: "50%", background: "#1DB97A", display: "flex", alignItems: "center", justifyContent: "center", border: "4px solid white" }}>
  <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5M6 10v9h12v-9" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /><rect x="10" y="13" width="4" height="4" rx="1" fill="white" /></svg></div>);
const CommentBox: React.FC<{ txt: string; dur: number }> = ({ txt, dur }) => {
  const { f, fps } = useT(); const q = ease(f, 0, 8); const n = Math.floor(Math.max(0, f - 8) / 1.6); const o = softOut(f, dur * fps, 5);
  return <div style={{ position: "absolute", top: 1300, width: W, display: "flex", justifyContent: "center", ...o }}>
    <div style={{ width: 640, background: "white", borderRadius: 18, padding: "14px 22px", fontFamily: "IN", fontWeight: 500, fontSize: 38, color: "#222", boxShadow: "0 12px 34px rgba(0,0,0,.35)",
      opacity: q, transform: `translateY(${(1 - q) * 30}px) scale(${0.92 + 0.08 * q})` }}>{txt.slice(0, n)}<span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: "#F26B21" }}>|</span></div></div>;
};
const ShareCard: React.FC = () => {
  const { f, fps } = useT(); const q = ease(f, 0, 10); const sent = f > 1.3 * fps; const pr = ease(f, 1.3 * fps - 3, 5);
  return <div style={{ position: "absolute", top: 1000, width: W, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", gap: 22, alignItems: "center", padding: "22px 30px 22px 22px", borderRadius: 30, background: "rgba(40,30,30,.38)", backdropFilter: "blur(16px)", border: "1.5px solid rgba(255,255,255,.25)",
      opacity: q, transform: `translateY(${(1 - q) * 40}px) scale(${0.9 + 0.1 * q})`, filter: q < 0.99 ? `blur(${(1 - q) * 8}px)` : undefined }}>
      <Logo size={110} />
      <div style={{ color: "white", fontFamily: "IN" }}>
        <div style={{ fontWeight: 700, fontSize: 40, letterSpacing: "-0.03em" }}>ijarada turgan tanishingizga</div>
        <div style={{ fontWeight: 400, fontSize: 32, opacity: 0.9 }}>shu videoni yuboring</div>
        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <span style={{ background: sent ? "white" : "#F26B21", color: sent ? "#111" : "white", borderRadius: 30, padding: "6px 20px", fontWeight: 600, fontSize: 28, transform: `scale(${1 - 0.08 * Math.sin(pr * Math.PI)})` }}>{sent ? "Yuborildi ✓" : "Yuborish"}</span>
          <span style={{ border: "2px solid rgba(255,255,255,.8)", color: "white", borderRadius: 30, padding: "4px 18px", fontWeight: 600, fontSize: 28 }}>Obuna bo‘lish</span>
        </div></div></div></div>;
};

export const Ref3: React.FC = () => {
  const { fps } = useVideoConfig(); const F = (t: number) => Math.round(t * fps);
  return (<AbsoluteFill style={{ background: "black" }}>
    <Speaker />
    {d.br.slice(1).map(([src, s, e, trim], i) => <Sequence key={i} name={`B-roll ${src}`} from={F(s)} durationInFrames={F(e) - F(s)}><Broll src={src} dur={e - s} trim={trim} idx={i} chain={Math.abs(d.br[i][2] - s) < 0.06} last={!(d.br[i + 2] && Math.abs(d.br[i + 2][1] - e) < 0.06)} /></Sequence>)}
    {d.br[0][0] ? <Sequence name="Hook B-roll" durationInFrames={F(d.br[0][2])}><Broll src={d.br[0][0]} dur={d.br[0][2]} trim={0} first /></Sequence> : null}
    {false && <Sequence name="Hook" durationInFrames={F(4.1)}><Hook /></Sequence>}
    {false && <Sequence name="Pul uchadi" from={F(d.bills[0])} durationInFrames={F(d.bills[1]) - F(d.bills[0])} layout="none"><Bills dur={d.bills[1] - d.bills[0]} /></Sequence>}
    {false && <Sequence name="Karta" from={F(d.card.s)} durationInFrames={F(d.card.e) - F(d.card.s)}><CardScene /></Sequence>}
    {d.groups.map((g0, i) => { const g = g0.k === "sub" ? { ...g0, side: d.groups.filter((x: any, j: number) => j < i && x.k === "sub").length % 2 === 1 } : g0; return <Sequence key={i} name={`Yozuv ${g.k}`} from={F(g.s)} durationInFrames={F(g.e) - F(g.s)} layout="none"><Group g={g} /></Sequence>; })}
    {false && <Sequence name="Izoh" from={F(40.3)} durationInFrames={F(42.6) - F(40.3)} layout="none"><CommentBox txt="izohga fikringizni yozing" dur={2.3} /></Sequence>}
    <Sequence name="Obuna va yuborish" from={F(40.0 + (d.ctaShift || 0))} layout="none"><Cta /></Sequence>
    <Audio src={staticFile(d.audio || "audio_r3.wav")} />
  </AbsoluteFill>);
};
