// A0163 v4 — DgxCqTHvwf4 referensi uslubida: oq kartochka-hook (qizil so'z + qizil tasma), Inter qatlamli subtitr
// (kichik oq qator → katta laym/oq so'z → kichik qator), chapdan o'ngga "yuvilib" chiqish, yashil chip, katta "raqam + matn",
// 50/50 bo'lingan ekran (to'q sariq chiziq), oxirida kursor bosadigan tugma.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import da from "./data_v5a.json";
import db from "./data_v5b.json";

loadFont({ family: "Inter", url: staticFile("InterVar.ttf"), weight: "500" });
loadFont({ family: "Inter", url: staticFile("InterVar.ttf"), weight: "700" });
loadFont({ family: "Inter", url: staticFile("InterVar.ttf"), weight: "800" });
loadFont({ family: "Anton", url: staticFile("AntonRegular.ttf") });
const W = 1080;
const LIME = "#D2F53C";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const quint = Easing.bezier(0.22, 1, 0.36, 1);
const sine = Easing.bezier(0.37, 0, 0.63, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const SH = "0 2px 14px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.35)";

type Shot = { k: "W" | "C"; start: number; end: number };
let d: any = da;
let shots: Shot[] = [];
const setD = (x: any) => { d = x; shots = [...x.shots].sort((a: Shot, b: Shot) => a.start - b.start); };

const base = (s: Shot, t: number) => {
  const p = interpolate(t, [s.start, s.end], [0, 1], { ...clamp, easing: sine });
  return s.k === "W" ? d.zw + 0.035 * p : d.zc + 0.04 * p;
};
const zoomAt = (t: number) => {
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    if (t < s.end || i === shots.length - 1) {
      if (t < s.start) return base(s, t);
      const prev = shots[i - 1];
      if (prev && Math.abs(prev.end - s.start) < 0.05 && prev.k !== s.k) {
        const m = interpolate(t, [s.start, s.start + 1.1], [0, 1], { ...clamp, easing: inOut });
        return base(prev, prev.end) * (1 - m) + base(s, t) * m;
      }
      return base(s, t);
    }
  }
  return 1;
};
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return { f, fps, t: f / fps }; };
const outFade = (f: number, dur: number, len = 7) => interpolate(f, [dur - len, dur], [1, 0], { ...clamp, easing: sine });

// Chapdan o'ngga yumshoq chegarali "yuvilib" ochilish (referensdagi "Temu…" effekti)
const Wipe: React.FC<{ f: number; len: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, len, children, style }) => {
  const p = interpolate(f, [0, len], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.6, 0.4, 1) });
  const e = -25 + p * 150;
  const m = `linear-gradient(90deg, #000 ${e - 25}%, rgba(0,0,0,0) ${e}%)`;
  return <div style={{ ...style, WebkitMaskImage: m, maskImage: m, transform: `translateX(${(1 - p) * -14}px)`, opacity: p > 0 ? 1 : 0 }}>{children}</div>;
};

type Item = { start: number; end: number; top?: string; big: string; at?: number; sub?: string; lime?: boolean; strike?: number; italic?: boolean };
const Caption: React.FC<{ c: Item; align: "left" | "center" }> = ({ c, align }) => {
  const { f, fps } = useT();
  const dur = (c.end - c.start) * fps;
  const o = outFade(f, dur, 7);
  const bigAt = (c.at ?? 0.1) * fps;
  const fs = Math.min(128, Math.round(960 / (c.big.length * 0.52)));
  const strikeP = c.strike !== undefined ? interpolate(f, [c.strike * fps, c.strike * fps + 9], [0, 1], { ...clamp, easing: quint }) : 0;
  const left = align === "left";
  return (
    <div style={{ position: "absolute", top: 1010, left: left ? 70 : 0, width: left ? W - 140 : W, display: "flex", flexDirection: "column",
      alignItems: left ? "flex-start" : "center", fontFamily: "Inter", color: "white", textShadow: SH, opacity: o, filter: `blur(${(1 - o) * 6}px)` }}>
      {c.top ? <Wipe f={f} len={9}><div style={{ fontWeight: 500, fontSize: 44, letterSpacing: "-0.035em", lineHeight: 1.1 }}>{c.top}</div></Wipe> : null}
      <Wipe f={f - bigAt} len={11}>
        <div style={{ position: "relative", fontWeight: 800, fontSize: fs, letterSpacing: "-0.055em", lineHeight: 1.02, marginTop: 2,
          fontStyle: c.italic ? "italic" : "normal", color: c.lime ? LIME : "white",
          textShadow: c.lime ? "0 2px 18px rgba(0,0,0,0.35), 0 0 1px rgba(0,0,0,0.4)" : SH }}>
          {c.big}
          {c.strike !== undefined ? <div style={{ position: "absolute", left: -8, top: "54%", height: 10, width: `calc((100% + 16px) * ${strikeP})`,
            opacity: strikeP > 0 ? 1 : 0, background: "#E5262E", borderRadius: 5 }} /> : null}
        </div>
      </Wipe>
      {c.sub ? <Wipe f={f - bigAt - 8} len={9}><div style={{ fontWeight: 500, fontSize: 40, letterSpacing: "-0.03em", marginTop: 4 }}>{c.sub}</div></Wipe> : null}
    </div>
  );
};

// Yashil nuqtali oq chip (referensdagi "Bular qaysilar?")
const Chip: React.FC<{ text: string; dur: number; top?: number }> = ({ text, dur, top = 1150 }) => {
  const { f } = useT();
  const p = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.4, 0.64, 1) });
  const w = interpolate(f, [3, 15], [0, 1], { ...clamp, easing: quint });
  const o = outFade(f, dur, 7);
  return (
    <div style={{ position: "absolute", top, width: W, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "white", border: "5px solid #2DB34A", borderRadius: 10, padding: "10px 26px 10px 14px",
        transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 2), boxShadow: "0 10px 28px rgba(0,0,0,0.3)" }}>
        <div style={{ width: 40, height: 40, borderRadius: 8, background: "#2DB34A", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 20, height: 20, borderRadius: "50%", background: "white" }} />
        </div>
        <div style={{ overflow: "hidden", maxWidth: `${w * 760}px`, whiteSpace: "nowrap", fontFamily: "Inter", fontWeight: 700, fontSize: 44, letterSpacing: "-0.04em", color: "#1E9A3D" }}>{text}</div>
      </div>
    </div>
  );
};

// Katta raqam (pastga qarab xiralashadi) + yonida ikki qator matn
const BigNum: React.FC<{ n: string; l1: string; l2?: string; dur: number }> = ({ n, l1, l2, dur }) => {
  const { f } = useT();
  const r = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: quint });
  const o = outFade(f, dur, 7);
  return (
    <div style={{ position: "absolute", top: 1000, left: 60, display: "flex", alignItems: "center", gap: 18, fontFamily: "Inter", opacity: o }}>
      <div style={{ fontWeight: 800, fontSize: 330, lineHeight: 0.9, letterSpacing: "-0.07em",
        background: "linear-gradient(180deg, rgba(255,255,255,1) 35%, rgba(255,255,255,0.15) 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        opacity: r, transform: `translateY(${(1 - r) * 40}px)`, filter: `blur(${(1 - r) * 10}px) drop-shadow(0 4px 20px rgba(0,0,0,0.35))` }}>{n}</div>
      <div style={{ color: "white", textShadow: SH, fontWeight: 500, fontSize: 46, letterSpacing: "-0.035em", lineHeight: 1.12 }}>
        <Wipe f={f - 6} len={10}><div>{l1}</div></Wipe>
        {l2 ? <Wipe f={f - 14} len={10}><div>{l2}</div></Wipe> : null}
      </div>
    </div>
  );
};

// Hook: oq kartochka, qizil so'z + qizil tasma, tor bosh harflar (referensdagi "DXX TEMURBEKLAR")
const Hook: React.FC = () => {
  const { f, fps } = useT();
  const dur = d.hook.end * fps;
  const p = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.45, 0.64, 1) });
  const band = interpolate(f, [5, 15], [0, 1], { ...clamp, easing: quint });
  const breathe = 1 + 0.012 * Math.sin(f / 9);
  const o = outFade(f, dur, 6);
  return (
    <div style={{ position: "absolute", top: 1010, width: W, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.6) * o }}>
      <div style={{ background: "white", borderRadius: 16, padding: "12px 22px 14px", textAlign: "center", fontFamily: "Anton", lineHeight: 1.04,
        transform: `scale(${(0.65 + 0.35 * p) * breathe})`, boxShadow: "0 16px 44px rgba(0,0,0,0.4)" }}>
        <div style={{ fontSize: Math.min(118, Math.round(1500 / (d.hook.red.length + d.hook.l1.length + 1))), color: "#111", letterSpacing: "0.005em" }}><span style={{ color: "#E3262F" }}>{d.hook.red}</span> {d.hook.l1}</div>
        <div style={{ background: "#E3262F", color: "white", fontSize: Math.min(54, Math.round(1500 / d.hook.band.length)), padding: "4px 18px 6px", marginTop: 4, borderRadius: 4,
          clipPath: `inset(0 ${(1 - band) * 100}% 0 0)` }}>{d.hook.band}</div>
      </div>
    </div>
  );
};

const BRoll: React.FC<{ b: any }> = ({ b }) => {
  const { f, fps } = useT();
  const dur = (b.end - b.start) * fps;
  const inP = interpolate(f, [0, 0.36 * fps], [0, 1], { ...clamp, easing: sine });
  const o = b.out === false ? 1 : outFade(f, dur, 0.36 * fps);
  const s = interpolate(f, [0, dur], [1.0, 1.07]) * interpolate(inP, [0, 1], [1.04, 1]);
  return (
    <AbsoluteFill style={{ opacity: Math.min(inP, o), filter: `blur(${(1 - inP) * 8}px)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <Video src={staticFile(b.src)} muted objectFit="cover" style={{ width: W, height: 1920 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 50/50: tepada odam, pastda sklad kadrlari, to'q sariq chiziq ustida laym yozuv
const Split: React.FC = () => {
  const { f, fps } = useT();
  const c = d.split; const dur = (c.end - c.start) * fps;
  const inP = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: quint });
  const outP = interpolate(f, [dur - 10, dur], [0, 1], { ...clamp, easing: inOut });
  const y = 960 + (1 - inP) * 960 + outP * 960;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: y, width: W, height: 960, overflow: "hidden", background: "black" }}>
        {c.clips.map((k: any, i: number) => {
          const a0 = Math.round(k.start * fps), a1 = Math.round(k.end * fps);
          const sc = interpolate(f, [a0, a1], i % 2 ? [1.0, 1.07] : [1.07, 1.0]);
          return <Sequence key={i} from={a0} durationInFrames={Math.max(1, a1 - a0)} layout="none">
            <AbsoluteFill style={{ transform: `scale(${sc})` }}>
              <Video src={staticFile(k.src)} muted objectFit="cover" style={{ width: W, height: 960 }} />
            </AbsoluteFill>
          </Sequence>;
        })}
        <div style={{ position: "absolute", top: 0, width: W, height: 6, background: "#F08A1C" }} />
      </div>
      <div style={{ position: "absolute", top: y - 175, width: W, textAlign: "center", fontFamily: "Inter", opacity: 1 - outP }}>
        <Wipe f={f - 4} len={10} style={{ display: "inline-block" }}>
          <div style={{ fontWeight: 800, fontSize: 168, letterSpacing: "-0.06em", lineHeight: 1, color: LIME,
            textShadow: "0 4px 24px rgba(0,0,0,0.45), 0 0 1px rgba(0,0,0,0.5)" }}>{c.big}</div>
        </Wipe>
      </div>
      <div style={{ position: "absolute", top: y + 22, width: W, textAlign: "center", fontFamily: "Inter", color: "white", textShadow: SH, opacity: 1 - outP }}>
        <Wipe f={f - c.l2at * fps} len={9} style={{ display: "inline-block" }}>
          <div style={{ fontWeight: 500, fontSize: 44, letterSpacing: "-0.035em" }}>{c.l2}</div>
        </Wipe>
        <br />
        <Wipe f={f - c.l3at * fps} len={9} style={{ display: "inline-block" }}>
          <div style={{ fontWeight: 800, fontSize: 48, letterSpacing: "-0.04em" }}>{c.l3}</div>
        </Wipe>
      </div>
    </>
  );
};

// Kursor bosadigan tugma → yashil "yuborildi", ostida subtitr; oxirgacha qoladi
const ButtonEnd: React.FC = () => {
  const { f, fps } = useT();
  const bt = d.button;
  const tapF = (bt.tap - bt.start) * fps;
  const outroF = (bt.outro - bt.start) * fps;
  const p = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.4, 0.64, 1) });
  const press = interpolate(f, [tapF - 2, tapF + 2, tapF + 10], [1, 0.92, 1], { ...clamp, easing: sine });
  const done = interpolate(f, [tapF, tapF + 6], [0, 1], clamp);
  const cx = interpolate(f, [4, tapF - 1], [330, 40], { ...clamp, easing: inOut });
  const cy = interpolate(f, [4, tapF - 1], [170, 18], { ...clamp, easing: inOut });
  const cO = interpolate(f, [2, 8, tapF + 10, tapF + 18], [0, 1, 1, 0], clamp);
  const ring = interpolate(f, [tapF, tapF + 16], [0, 1], { ...clamp, easing: quint });
  const capA = outFade(f, outroF, 6);
  return (
    <>
      <div style={{ position: "absolute", top: 1160, width: W, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.6) }}>
        <div style={{ position: "relative", transform: `scale(${(0.7 + 0.3 * p) * press})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, borderRadius: 14, padding: "14px 34px",
            background: done ? "#2DB34A" : "rgba(255,255,255,0.94)", border: `4px solid ${done ? "#1E9A3D" : "rgba(200,200,200,0.9)"}`,
            boxShadow: "0 12px 30px rgba(0,0,0,0.35)", fontFamily: "Inter", fontWeight: 700, fontSize: 46, letterSpacing: "-0.03em", color: done ? "white" : "#222" }}>
            {done ? <svg width="40" height="40" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="white" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
            {done ? "Raqam qoldirildi" : "Raqam qoldirish"}
          </div>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 70, height: 70, marginLeft: -35 + 40, marginTop: -35, borderRadius: "50%",
            border: "4px solid rgba(255,255,255,0.95)", opacity: ring > 0 ? 1 - ring : 0, transform: `scale(${0.4 + 2.2 * ring})` }} />
          <svg width="58" height="64" viewBox="0 0 24 26" style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: `calc(50% + ${cy}px)`, opacity: cO,
            filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.45))" }}>
            <path d="M3 2 L3 21 L8 16.5 L11.5 24 L14.5 22.6 L11 15.3 L18 15.3 Z" fill="white" stroke="black" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1320, left: 70, fontFamily: "Inter", color: "white", textShadow: SH, opacity: capA }}>
        <Wipe f={f} len={9}><div style={{ fontWeight: 500, fontSize: 44, letterSpacing: "-0.035em" }}>{bt.top}</div></Wipe>
        <Wipe f={f - 7} len={11}><div style={{ fontWeight: 800, fontSize: 112, letterSpacing: "-0.055em", lineHeight: 1.02 }}>{bt.big}</div></Wipe>
      </div>
      <Sequence from={Math.round(outroF)} layout="none">
        <Outro />
      </Sequence>
    </>
  );
};
const Outro: React.FC = () => {
  const { f } = useT();
  return (
    <div style={{ position: "absolute", top: 1320, left: 70, fontFamily: "Inter", textShadow: SH }}>
      <Wipe f={f} len={11}><div style={{ fontWeight: 800, fontSize: 120, letterSpacing: "-0.055em", lineHeight: 1.02, color: LIME }}>Premium Solar</div></Wipe>
      <Wipe f={f - 8} len={10}><div style={{ fontWeight: 500, fontSize: 44, letterSpacing: "-0.035em", color: "white" }}>menejerlarimiz siz bilan bog‘lanadi</div></Wipe>
    </div>
  );
};

const RefV: React.FC<{ data: any }> = ({ data }) => {
  setD(data);
  const { fps } = useVideoConfig();
  const { t } = useT();
  const fr = (x: number) => Math.round(x * fps);
  const seq = (s: number, e: number) => ({ from: fr(s), durationInFrames: Math.max(1, fr(e) - fr(s)) });
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${zoomAt(t)})`, transformOrigin: d.origin }}>
          <Video src={staticFile(d.speaker)} muted objectFit="cover" style={{ width: W, height: 1920 }} />
        </AbsoluteFill>
      </AbsoluteFill>
      {d.broll.map((b: any, i: number) => <Sequence key={i} name={`B-roll ${b.src}`} {...seq(b.start, b.end)} layout="none"><BRoll b={b} /></Sequence>)}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.18) 62%, rgba(0,0,0,0.28) 100%)" }} />
      <Sequence name="50/50" {...seq(d.split.start, d.split.end)} layout="none"><Split /></Sequence>
      {d.items.map((c: Item, i: number) => <Sequence key={i} name={`Subtitr ${c.big}`} {...seq(c.start, c.end)} layout="none"><Caption c={c} align={i % 2 ? "left" : "center"} /></Sequence>)}
      {d.chips.map((c: any, i: number) => <Sequence key={i} name={`Chip ${c.text}`} {...seq(c.start, c.end)} layout="none"><Chip text={c.text} dur={fr(c.end - c.start)} top={1060 + c.row * 112} /></Sequence>)}
      {d.nums.map((n: any, i: number) => <Sequence key={i} name={`Raqam ${n.n}`} {...seq(n.start, n.end)} layout="none"><BigNum n={n.n} l1={n.l1} l2={n.l2} dur={fr(n.end - n.start)} /></Sequence>)}
      <Sequence name="Hook" durationInFrames={fr(d.hook.end)} layout="none"><Hook /></Sequence>
      <Sequence name="Tugma" from={fr(d.button.start)} layout="none"><ButtonEnd /></Sequence>
      <Audio src={staticFile(d.audio)} />
    </AbsoluteFill>
  );
};
export const V5A: React.FC = () => <RefV data={da} />;
export const V5B: React.FC = () => <RefV data={db} />;
