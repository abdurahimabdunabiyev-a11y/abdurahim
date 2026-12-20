// "Hech qachon shu 2 ta qavatdan uy olmang" (IMG_9152) — v3.
// Referens: DhFyGCJo-Yj / DguYWaCRJqk. Plus Jakarta Sans, so'zma-so'z blur-reveal, shisha kartochka, ingichka badge+chiziq,
// bino ustida qavat shkalasi. Spiker: neytral qorong'i fon (ko'k yo'q), tez-tez yaqin/uzoq. Hammasi doim sekin harakatda.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

loadFont({ family: "PJ", url: staticFile("PJMedium.ttf"), weight: "500" });
loadFont({ family: "PJ", url: staticFile("PJSemiBold.ttf"), weight: "600" });
loadFont({ family: "PJ", url: staticFile("PJBold.ttf"), weight: "700" });
loadFont({ family: "PJ", url: staticFile("PJExtraBold.ttf"), weight: "800" });
loadFont({ family: "PJ", url: staticFile("PJMediumItalic.ttf"), weight: "500", style: "italic" });
loadFont({ family: "PJ", url: staticFile("PJSemiBoldItalic.ttf"), weight: "600", style: "italic" });

export const FPS = 30;
export const TOTAL = 35.2;
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1); // expo-out: tez boshlanib, juda yumshoq to'xtaydi
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
const f = (s: number) => Math.round(s * FPS);
const seq = (s: number, e: number) => ({ from: f(s), durationInFrames: Math.max(1, f(e) - f(s)) });
const FONT = "PJ, 'Noto Color Emoji', sans-serif";
const SH = "0 2px 18px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.45)";
const ORANGE = "#FF8A1E";

// ================= Vaqt chizig'i =================
type Fl = { from: number; to: number };
type Kb = { s0: number; s1: number; ox?: string; x0?: number; x1?: number; filt?: string; snow?: boolean };
const IMGS: { src: string; s: number; e: number; fl?: Fl; kb: Kb }[] = [
  { src: "ai_hook.jpg", s: 0, e: 2.28, kb: { s0: 1.22, s1: 1.05, ox: "30% 70%" } },
  { src: "ai_bld.jpg", s: 2.28, e: 3.6, fl: { from: 1, to: 1 }, kb: { s0: 1.0, s1: 1.05, ox: "50% 85%" } },
  { src: "ai_dust.jpg", s: 3.6, e: 6.02, kb: { s0: 1.0, s1: 1.16, ox: "50% 55%" } },
  { src: "ai_dust.jpg", s: 6.02, e: 8.5, kb: { s0: 1.7, s1: 1.5, ox: "55% 55%", x0: 30, x1: -30 } },
  { src: "ai_mold.jpg", s: 8.5, e: 11.38, kb: { s0: 1.0, s1: 1.18, ox: "45% 45%" } },
  { src: "ai_bld.jpg", s: 14.48, e: 15.88, fl: { from: 10, to: 10 }, kb: { s0: 1.05, s1: 1.0, ox: "50% 20%" } },
  { src: "ai_leak.jpg", s: 15.88, e: 17.86, kb: { s0: 1.18, s1: 1.0, ox: "40% 20%" } },
  { src: "ai_heat.jpg", s: 17.86, e: 18.8, kb: { s0: 1.02, s1: 1.14, ox: "55% 55%" } },
  { src: "ai_leak.jpg", s: 18.8, e: 19.8, kb: { s0: 2.0, s1: 2.18, ox: "88% 78%", filt: "hue-rotate(185deg) saturate(0.45) brightness(1.05)", snow: true } },
  { src: "ai_stairs.jpg", s: 19.8, e: 22.1, kb: { s0: 1.0, s1: 1.15, ox: "55% 62%" } },
  { src: "ai_bld.jpg", s: 22.1, e: 24.08, fl: { from: 4, to: 7 }, kb: { s0: 1.0, s1: 1.04, ox: "50% 55%" } },
  { src: "ai_shop.jpg", s: 24.94, e: 27.7, kb: { s0: 1.16, s1: 1.0, ox: "50% 70%", x0: -20, x1: 20 } },
];

// Spiker: yaqin/uzoq (har gapda almashadi)
const ZS: [number, number][] = [
  [0, 1.1], [11.38, 1.08], [12.4, 1.42], [13.5, 1.22],
  [24.08, 1.5], [27.7, 1.08], [28.6, 1.36], [29.72, 1.06], [31.3, 1.3], [32.48, 1.08], [33.7, 1.28],
];
const zoomAt = (t: number) => {
  let i = 0;
  while (i + 1 < ZS.length && t >= ZS[i + 1][0]) i++;
  const t0 = ZS[i][0], prev = i > 0 ? ZS[i - 1][1] : ZS[i][1];
  const b = interpolate(t - t0, [0, 0.55], [0, 1], { ...clamp, easing: INOUT });
  const end = i + 1 < ZS.length ? ZS[i + 1][0] : TOTAL;
  return prev + (ZS[i][1] + 0.035 * ((t - t0) / (end - t0)) - prev) * b;
};

const Speaker: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const z = zoomAt(t);
  const dx = Math.sin(t * 0.7) * 10, dy = Math.cos(t * 0.5) * 6;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: "50% 36%" }}>
        <Video src={staticFile("speaker3g.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================= Bino qavatlari =================
const N = 10, LX = 905;
const fTop = (n: number) => (n === 1 ? 1545 : 1545 - (n - 1) * 129);
const fBot = (n: number) => (n === 1 ? 1717 : fTop(n) + 129);
const Floors: React.FC<{ fl: Fl }> = ({ fl }) => {
  const fr = useCurrentFrame();
  const line = interpolate(fr, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const g = interpolate(fr, [10, 24], [0, 1], { ...clamp, easing: OUT });
  const pulse = 0.85 + 0.15 * Math.sin(fr / 5);
  const top = fTop(fl.to), bot = fBot(fl.from);
  const L0 = fBot(1) + 20, L1 = fTop(N) - 20;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: bot - (bot - top) * g, width: 940, height: (bot - top) * g, background: `rgba(40,230,90,${0.34 * pulse})`, borderTop: "4px solid #4BFF7E", borderBottom: "4px solid #4BFF7E", boxShadow: "0 0 50px rgba(60,255,120,0.5)" }} />
      <div style={{ position: "absolute", left: LX, top: L0 - (L0 - L1) * line, width: 6, height: (L0 - L1) * line, background: "#fff", borderRadius: 3, boxShadow: "0 0 14px rgba(255,255,255,0.9)" }} />
      {Array.from({ length: N }, (_, k) => k + 1).map((n) => {
        const on = n >= fl.from && n <= fl.to;
        const p = interpolate(fr, [1 + n * 1.2, 11 + n * 1.2], [0, 1], { ...clamp, easing: OUT });
        const y = (fTop(n) + fBot(n)) / 2;
        return (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: LX - 14, top: y - 3, width: 34 * p, height: 6, background: "#fff", borderRadius: 3 }} />
            <div style={{ position: "absolute", left: LX - 120, top: y - 34, width: 94, textAlign: "right", fontFamily: FONT, fontWeight: 700, fontStyle: "italic", fontSize: on ? 60 : 44, color: on ? "#5CFF8E" : "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.75)", opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateX(${(1 - p) * 20}px)` }}>{n}</div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const Snow: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 70 }, (_, k) => {
        const x = (k * 157) % W, sp = 4 + (k % 5), sz = 4 + (k % 4) * 3;
        const y = ((k * 263) % H + fr * sp * 3) % H;
        return <div key={k} style={{ position: "absolute", left: x + Math.sin((fr + k * 9) / 12) * 18, top: y, width: sz, height: sz, borderRadius: 99, background: "rgba(255,255,255,0.85)", filter: "blur(1px)" }} />;
      })}
    </AbsoluteFill>
  );
};

// Kadr: blur-zoom bilan kiradi, blur bilan chiqadi, ichida doim Ken Burns.
const Still: React.FC<{ src: string; dur: number; fl?: Fl; kb: Kb }> = ({ src, dur, fl, kb }) => {
  const fr = useCurrentFrame();
  const sc = interpolate(fr, [0, dur], [kb.s0, kb.s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const x = interpolate(fr, [0, dur], [kb.x0 ?? 0, kb.x1 ?? 0], clamp);
  const pin = interpolate(fr, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const pout = interpolate(fr, [dur - 6, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const blur = (1 - pin) * 22 + pout * 16;
  const zin = 1 + (1 - pin) * 0.14 + pout * 0.06;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000", opacity: Math.min(1, pin * 1.6) }}>
      <AbsoluteFill style={{ transform: `scale(${zin})`, filter: `blur(${blur}px)` }}>
        <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${sc})`, transformOrigin: kb.ox ?? "50% 50%" }}>
          <Img src={staticFile(src)} style={{ width: W, height: H, objectFit: "cover", filter: `contrast(1.08) saturate(0.95) brightness(0.92) ${kb.filt ?? ""}` }} />
          {fl ? <Floors fl={fl} /> : null}
        </AbsoluteFill>
        {kb.snow ? <Snow /> : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.66) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};

// ================= Matn animatsiyasi =================
// So'zma-so'z: pastdan, blur'dan, shaffofdan — expo-out bilan.
const reveal = (fr: number, d: number, len = 15) => interpolate(fr, [d, d + len], [0, 1], { ...clamp, easing: OUT });
const Words: React.FC<{ text: string; d?: number; st?: number; style: React.CSSProperties; hlIdx?: number[]; hlColor?: string }> = ({ text, d = 0, st = 3, style, hlIdx = [], hlColor = ORANGE }) => {
  const fr = useCurrentFrame();
  const ws = text.split(" ");
  return (
    <span style={{ ...style, display: "inline-block" }}>
      {ws.map((w, i) => {
        const p = reveal(fr, d + i * st);
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${(1 - p) * 34}px) scale(${0.94 + 0.06 * p})`, color: hlIdx.includes(i) ? hlColor : undefined }}>
            {w}{i < ws.length - 1 ? " " : ""}
          </span>
        );
      })}
    </span>
  );
};
// Butun blok: chiqishda blur + yuqoriga, turganda sekin "suzadi".
const Block: React.FC<{ dur: number; top: number; children: React.ReactNode }> = ({ dur, top, children }) => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const fy = Math.sin(fr / 22) * 5;
  return (
    <AbsoluteFill style={{ top, alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: 1 - o, filter: `blur(${o * 12}px)`, transform: `translateY(${fy - o * 22}px)` }}>{children}</div>
    </AbsoluteFill>
  );
};

const Sticker: React.FC<{ dur: number }> = ({ dur }) => {
  const fr = useCurrentFrame();
  const p = reveal(fr, 0, 16), b = reveal(fr, 8, 14);
  const o = interpolate(fr, [dur - 6, dur], [0, 1], clamp);
  const wob = Math.sin(fr / 7);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1040, opacity: 1 - o, filter: `blur(${(1 - p) * 14 + o * 10}px)` }}>
      <div style={{ position: "relative", transform: `scale(${0.82 + 0.18 * p}) rotate(${-3 + wob * 0.6}deg) translateY(${(1 - p) * 60}px)`, opacity: p }}>
        <div style={{ background: "#fff", borderRadius: 30, padding: "24px 44px 28px", boxShadow: "0 22px 50px rgba(0,0,0,0.55)", textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 88, lineHeight: 1.02, color: "#111", letterSpacing: -2.5 }}>2 TA QAVATDAN</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 88, lineHeight: 1.04, color: "#111", letterSpacing: -2.5 }}>UY OLMANG</div>
        </div>
        <div style={{ position: "absolute", right: -64, top: -100, fontFamily: FONT, fontWeight: 800, fontSize: 220, color: "#FF2B2B", opacity: b, transform: `translateY(${(1 - b) * -90}px) rotate(${12 + wob * 2}deg)`, textShadow: "6px 8px 0 #8E0000, 10px 16px 24px rgba(0,0,0,0.6)" }}>!</div>
      </div>
    </AbsoluteFill>
  );
};

// Ikki qatorli izoh: 1-qator SemiBold, 2-qator italic (ixtiyoriy qizil plashka).
const Cap: React.FC<{ dur: number; a: string; b: string; hl?: boolean; top?: number }> = ({ dur, a, b, hl, top = 1270 }) => {
  const fr = useCurrentFrame();
  const n = a.split(" ").length;
  const wipe = reveal(fr, n * 3 + 2, 14);
  return (
    <Block dur={dur} top={top}>
      <Words text={a} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 62, color: "#fff", textShadow: SH, letterSpacing: -0.5 }} />
      <div style={{ position: "relative", marginTop: 6, padding: hl ? "2px 24px 8px" : 0 }}>
        {hl ? <div style={{ position: "absolute", inset: 0, background: "#E5262B", borderRadius: 12, transform: `scaleX(${wipe}) rotate(-1.5deg)`, transformOrigin: "0 50%" }} /> : null}
        <Words text={b} d={n * 3 + 3} style={{ position: "relative", fontFamily: FONT, fontWeight: 500, fontStyle: "italic", fontSize: 62, color: "#fff", textShadow: hl ? "none" : SH, letterSpacing: -0.5 }} />
      </div>
    </Block>
  );
};

// Shisha kartochka (referensdagi "ko'chadagi chang" kabi), o'ngda suzib turadigan emoji.
const Card: React.FC<{ dur: number; a: string; k: string; b?: string; emoji?: string; top?: number }> = ({ dur, a, k, b, emoji, top = 1250 }) => {
  const fr = useCurrentFrame();
  const p = reveal(fr, 0, 16);
  const e = reveal(fr, 6, 18);
  const na = a.split(" ").length;
  return (
    <Block dur={dur} top={top}>
      <div style={{ position: "relative", padding: "34px 170px 38px 52px", borderRadius: 44, background: "rgba(255,255,255,0.13)", border: "1.5px solid rgba(255,255,255,0.28)", backdropFilter: "blur(26px)", boxShadow: "0 20px 60px rgba(0,0,0,0.35)", opacity: p, transform: `scale(${0.9 + 0.1 * p})`, filter: `blur(${(1 - p) * 10}px)`, textAlign: "left" }}>
        <Words text={`${a} ${k}`} d={3} hlIdx={k.split(" ").map((_, i) => na + i)} style={{ fontFamily: FONT, fontWeight: 600, fontSize: 66, color: "#fff", letterSpacing: -1, whiteSpace: "nowrap" }} />
        {b ? <div style={{ marginTop: 4 }}><Words text={b} d={3 + (na + 1) * 3} style={{ fontFamily: FONT, fontWeight: 500, fontSize: 50, color: "rgba(255,255,255,0.92)" }} /></div> : null}
        {emoji ? <div style={{ position: "absolute", right: 30, top: "50%", fontSize: 110, fontFamily: FONT, transform: `translateY(${-50 + Math.sin(fr / 9) * 6}%) scale(${0.4 + 0.6 * e}) rotate(${(1 - e) * -30 + Math.sin(fr / 13) * 5}deg)`, opacity: e }}>{emoji}</div> : null}
      </div>
    </Block>
  );
};

// Sarlavha: ingichka doira badge + vertikal chiziq + katta so'z (harf oralig'i yig'iladi) + kichik izoh.
const Title: React.FC<{ dur: number; n?: string; pre?: string; big: string; sub?: string; top?: number; size?: number }> = ({ dur, n, pre, big, sub, top = 1230, size = 124 }) => {
  const fr = useCurrentFrame();
  const c = reveal(fr, 0, 18);
  const ln = reveal(fr, 4, 20);
  const t = reveal(fr, 3, 18);
  return (
    <Block dur={dur} top={top}>
      <div style={{ position: "relative", paddingLeft: n ? 44 : 0 }}>
        {n ? (
          <>
            <svg width={86} height={86} style={{ position: "absolute", left: -44, top: -96 }}>
              <circle cx={43} cy={43} r={38} fill="rgba(0,0,0,0.25)" stroke="#fff" strokeWidth={4} strokeDasharray={239} strokeDashoffset={239 * (1 - c)} transform="rotate(-90 43 43)" />
              <text x={43} y={58} textAnchor="middle" fontFamily="PJ" fontWeight={700} fontSize={44} fill="#fff" opacity={c}>{n}</text>
            </svg>
            <div style={{ position: "absolute", left: 0, top: -8, width: 4, height: 150 * ln, background: "rgba(255,255,255,0.85)", borderRadius: 2 }} />
          </>
        ) : null}
        {pre ? <Words text={pre} style={{ fontFamily: FONT, fontWeight: 500, fontStyle: "italic", fontSize: 54, color: "#fff", textShadow: SH }} /> : null}
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.02, color: "#fff", letterSpacing: interpolate(t, [0, 1], [18, -3]), textShadow: "0 6px 30px rgba(0,0,0,0.6)", opacity: t, filter: `blur(${(1 - t) * 16}px)`, transform: `translateY(${(1 - t) * 30}px) skewX(${(1 - t) * -8}deg)`, whiteSpace: "nowrap" }}>{big}</div>
        {sub ? <div style={{ marginTop: 10 }}><Words text={sub} d={9} st={2} style={{ fontFamily: FONT, fontWeight: 500, fontSize: 46, color: "rgba(255,255,255,0.9)", textShadow: SH }} /></div> : null}
      </div>
    </Block>
  );
};

const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const fr = useCurrentFrame();
  const txt = "izohlarda yozib qoldiring";
  const pin = reveal(fr, f(1.45), 14);
  const typ = Math.floor(interpolate(fr, [f(1.65), f(2.55)], [0, txt.length], clamp));
  const cur = Math.floor(fr / 8) % 2 === 0;
  return (
    <Block dur={dur} top={1190}>
      <Words text="Siz nechanchi" style={{ fontFamily: FONT, fontWeight: 700, fontSize: 80, color: "#fff", textShadow: SH, letterSpacing: -1.5 }} />
      <Words text="qavatda yashaysiz?" d={8} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 80, color: "#fff", textShadow: SH, letterSpacing: -1.5 }} />
      <div style={{ marginTop: 30, display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 26, padding: "18px 30px", minWidth: 600, opacity: pin, transform: `translateY(${(1 - pin) * 30}px) scale(${0.92 + 0.08 * pin})`, filter: `blur(${(1 - pin) * 8}px)`, boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>
        <span style={{ fontSize: 40, fontFamily: FONT }}>💬</span>
        <span style={{ fontFamily: FONT, fontWeight: 500, fontSize: 44, color: "#222" }}>{txt.slice(0, typ)}<span style={{ opacity: cur ? 1 : 0, color: ORANGE, fontWeight: 700 }}>|</span></span>
      </div>
    </Block>
  );
};

// Yakun: shisha "ulashish" kartochkasi — avatar, matn, tugma bosiladi → "Yuborildi".
const Share: React.FC<{ dur: number }> = ({ dur }) => {
  const fr = useCurrentFrame();
  const p = reveal(fr, 0, 18);
  const a = reveal(fr, 5, 18);
  const tap = f(1.35);
  const press = interpolate(fr, [tap, tap + 4, tap + 10], [1, 0.9, 1], clamp);
  const done = fr >= tap + 3;
  const ring = (fr * 3) % 360;
  const plane = reveal(fr, tap + 3, 18);
  return (
    <Block dur={dur} top={1150}>
      <div style={{ width: 860, padding: "34px 38px", borderRadius: 44, background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.26)", backdropFilter: "blur(28px)", boxShadow: "0 24px 70px rgba(0,0,0,0.45)", opacity: p, transform: `translateY(${(1 - p) * 70}px) scale(${0.92 + 0.08 * p})`, filter: `blur(${(1 - p) * 12}px)`, display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ position: "relative", width: 150, height: 150, flexShrink: 0, transform: `scale(${0.6 + 0.4 * a})`, opacity: a }}>
          <div style={{ position: "absolute", inset: -6, borderRadius: 999, background: `conic-gradient(from ${ring}deg, #FF8A1E, #FF2D55, #FFC94D, #FF8A1E)` }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: "#111" }} />
          <Img src={staticFile("avatar.jpg")} style={{ position: "absolute", inset: 5, width: 140, height: 140, borderRadius: 999, objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1, textAlign: "left" }}>
          <Words text="Uy olmoqchi" d={6} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: "#fff", letterSpacing: -1 }} />
          <div><Words text="do'stingizga yuboring" d={12} style={{ fontFamily: FONT, fontWeight: 500, fontStyle: "italic", fontSize: 44, color: "rgba(255,255,255,0.9)" }} /></div>
          <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 12, padding: "14px 30px", borderRadius: 999, background: done ? "#fff" : ORANGE, transform: `scale(${press})`, opacity: reveal(fr, 16, 14) }}>
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: done ? "#111" : "#fff" }}>{done ? "Yuborildi ✓" : "Yuborish"}</span>
            <span style={{ fontSize: 36, fontFamily: FONT, display: "inline-block", transform: done ? `translate(${plane * 60}px, ${-plane * 40}px)` : "none", opacity: done ? 1 - plane : 1 }}>✈️</span>
          </div>
        </div>
      </div>
    </Block>
  );
};

type TX = { s: number; e: number; el: (dur: number) => React.ReactNode };
const TEXTS: TX[] = [
  { s: 0.05, e: 2.28, el: (d) => <Sticker dur={d} /> },
  { s: 2.3, e: 3.6, el: (d) => <Title dur={d} n="1" big="1-qavat" top={150} size={110} /> },
  { s: 3.62, e: 6.02, el: (d) => <Card dur={d} emoji="💨" a="ko'chaning" k="changi" b="uyingizga kiradi" /> },
  { s: 6.04, e: 8.5, el: (d) => <Cap dur={d} a="derazangiz oldidan" b="hamma o'tib qaytadi" /> },
  { s: 8.52, e: 11.38, el: (d) => <Title dur={d} big="Namlik" sub="podvalga yaqin bo'lgani uchun" size={136} /> },
  { s: 11.4, e: 14.46, el: (d) => <Cap dur={d} a="sotaman desangiz" b="qiyinroq sotiladi" hl top={1300} /> },
  { s: 14.5, e: 15.88, el: (d) => <Title dur={d} n="2" big="Oxirgi qavat" top={150} size={96} /> },
  { s: 15.9, e: 17.86, el: (d) => <Card dur={d} emoji="🌧️" a="tom eski bo'lsa" k="suv o'tadi" /> },
  { s: 17.88, e: 18.8, el: (d) => <Title dur={d} pre="yozda" big="Issiq" size={140} /> },
  { s: 18.8, e: 19.8, el: (d) => <Title dur={d} pre="qishda" big="Sovuq" size={140} /> },
  { s: 19.82, e: 22.1, el: (d) => <Cap dur={d} a="lift buzilsa" b="tepaga piyoda chiqasiz" /> },
  { s: 22.12, e: 24.06, el: (d) => <Title dur={d} pre="eng qulayi" big="o'rtadagi qavatlar" top={70} size={84} /> },
  { s: 24.1, e: 24.94, el: (d) => <Title dur={d} pre="lekin" big="bitta sir bor" top={1320} size={100} /> },
  { s: 24.96, e: 27.7, el: (d) => <Card dur={d} emoji="🏪" a="1-qavatda" k="do'kon yoki ofis" b="qilmoqchi bo'lsangiz" /> },
  { s: 27.72, e: 29.7, el: (d) => <Title dur={d} big="eng foydali" sub="qavat hisoblanadi" top={1300} size={118} /> },
  { s: 29.72, e: 32.46, el: (d) => <Cta dur={d} /> },
  { s: 32.48, e: TOTAL, el: (d) => <Share dur={d} /> },
];

export const V3: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Speaker />
    {IMGS.map((m, k) => (
      <Sequence key={k} {...seq(m.s, m.e)}>
        <Still src={m.src} dur={f(m.e) - f(m.s)} kb={m.kb} fl={m.fl} />
      </Sequence>
    ))}
    {TEXTS.map((x, k) => (
      <Sequence key={"t" + k} {...seq(x.s, x.e)}>
        {x.el(f(x.e) - f(x.s))}
      </Sequence>
    ))}
    <Audio src={staticFile("mix3.wav")} />
  </AbsoluteFill>
);
