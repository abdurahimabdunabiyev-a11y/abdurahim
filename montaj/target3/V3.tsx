// "Hech qachon shu 2 ta qavatdan uy olmang" (IMG_9152). Referens: DhFyGCJo-Yj / DguYWaCRJqk uslubi —
// oq stiker hook, shisha pill, raqamli badge + katta sarlavha, bino ustida qavat chizig'i va yashil belgi, AI kadrlar Ken Burns bilan.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

loadFont({ family: "GS", url: staticFile("GeneralSansMedium.ttf"), weight: "500" });
loadFont({ family: "GS", url: staticFile("GeneralSansSemiBold.ttf"), weight: "600" });
loadFont({ family: "GS", url: staticFile("GeneralSansBold.ttf"), weight: "700" });
loadFont({ family: "GS", url: staticFile("GeneralSansMediumItalic.ttf"), weight: "500", style: "italic" });

export const FPS = 30;
export const TOTAL = 35.2;
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = Easing.bezier(0.33, 1, 0.68, 1);
const f = (s: number) => Math.round(s * FPS);
const seq = (s: number, e: number) => ({ from: f(s), durationInFrames: Math.max(1, f(e) - f(s)) });
const FONT = "GS, 'Noto Color Emoji', sans-serif";
const SH = "0 3px 14px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.5)";
const ORANGE = "#FF9A1F", GREEN = "rgba(60,220,110,0.42)";

// ================= Vaqt chizig'i =================
type Fl = { from: number; to: number } | null;
type Kb = { s0: number; s1: number; ox?: string; filt?: string; snow?: boolean };
const IMGS: { src: string; s: number; e: number; fl?: Fl; kb?: Kb }[] = [
  { src: "ai_hook.jpg", s: 0, e: 2.28, kb: { s0: 1.18, s1: 1.04, ox: "30% 70%" } },
  { src: "ai_bld.jpg", s: 2.28, e: 3.6, fl: { from: 1, to: 1 } },
  { src: "ai_dust.jpg", s: 3.6, e: 6.02, kb: { s0: 1.0, s1: 1.12, ox: "50% 55%" } },
  { src: "ai_dust.jpg", s: 6.02, e: 8.5, kb: { s0: 1.55, s1: 1.7, ox: "55% 55%" } },
  { src: "ai_mold.jpg", s: 8.5, e: 11.38, kb: { s0: 1.0, s1: 1.14, ox: "40% 40%" } },
  { src: "ai_bld.jpg", s: 14.48, e: 15.88, fl: { from: 10, to: 10 } },
  { src: "ai_leak.jpg", s: 15.88, e: 17.86, kb: { s0: 1.14, s1: 1.0, ox: "40% 20%" } },
  { src: "ai_heat.jpg", s: 17.86, e: 18.8, kb: { s0: 1.05, s1: 1.15, ox: "55% 60%" } },
  { src: "ai_leak.jpg", s: 18.8, e: 19.8, kb: { s0: 2.0, s1: 2.15, ox: "88% 78%", filt: "hue-rotate(185deg) saturate(0.5) brightness(1.05)", snow: true } },
  { src: "ai_stairs.jpg", s: 19.8, e: 22.1, kb: { s0: 1.0, s1: 1.12, ox: "55% 60%" } },
  { src: "ai_bld.jpg", s: 22.1, e: 24.08, fl: { from: 4, to: 7 } },
  { src: "ai_shop.jpg", s: 24.94, e: 27.7, kb: { s0: 1.12, s1: 1.0, ox: "50% 70%" } },
];
// Spiker yaqin/uzoq
const ZS: [number, number][] = [[0, 1.12], [11.38, 1.22], [12.9, 1.42], [24.08, 1.5], [27.7, 1.24], [29.72, 1.12], [32.48, 1.3]];
const zoomAt = (t: number) => {
  let i = 0;
  while (i + 1 < ZS.length && t >= ZS[i + 1][0]) i++;
  const t0 = ZS[i][0], prev = i > 0 ? ZS[i - 1][1] : ZS[i][1];
  const b = interpolate(t - t0, [0, 0.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const end = i + 1 < ZS.length ? ZS[i + 1][0] : TOTAL;
  return prev + (ZS[i][1] + 0.03 * ((t - t0) / (end - t0)) - prev) * b;
};

const Speaker: React.FC = () => {
  const z = zoomAt(useCurrentFrame() / FPS);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 36%",  }}>
        <Video src={staticFile("speaker3g.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Bino (ai_bld.jpg, 1080x1920): 1-qavat 1545–1717, keyingilari 129 px dan yuqoriga; jami 10 qavat.
const N = 10, LX = 905;
const fTop = (n: number) => (n === 1 ? 1545 : 1545 - (n - 1) * 129);
const fBot = (n: number) => (n === 1 ? 1717 : fTop(n) + 129);
const Floors: React.FC<{ fl: NonNullable<Fl>; dur: number }> = ({ fl }) => {
  const fr = useCurrentFrame();
  const line = interpolate(fr, [0, 14], [0, 1], { ...clamp, easing: smooth });
  const g = interpolate(fr, [10, 20], [0, 1], { ...clamp, easing: smooth });
  const top = fTop(fl.to), bot = fBot(fl.from);
  const L0 = fBot(1) + 20, L1 = fTop(N) - 20;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top, width: 940, height: (bot - top) * g, background: "rgba(40,230,90,0.38)", borderTop: "4px solid #4BFF7E", boxShadow: "0 0 40px rgba(60,255,120,0.45) inset", mixBlendMode: "normal" }} />
      <div style={{ position: "absolute", left: LX, top: L0 - (L0 - L1) * line, width: 6, height: (L0 - L1) * line, background: "#fff", borderRadius: 3, boxShadow: "0 0 12px rgba(255,255,255,0.8)" }} />
      {Array.from({ length: N }, (_, k) => k + 1).map((n) => {
        const on = n >= fl.from && n <= fl.to;
        const o = interpolate(fr, [2 + n, 8 + n], [0, 1], clamp);
        const y = (fTop(n) + fBot(n)) / 2;
        return (
          <React.Fragment key={n}>
            <div style={{ position: "absolute", left: LX - 14, top: y - 3, width: 34, height: 6, background: "#fff", borderRadius: 3, opacity: o }} />
            <div style={{ position: "absolute", left: LX - 110, top: y - 32, width: 84, textAlign: "right", fontFamily: FONT, fontWeight: 700, fontStyle: "italic", fontSize: on ? 58 : 44, color: on ? "#5CFF8E" : "#fff", textShadow: "0 2px 10px rgba(0,0,0,0.7)", opacity: o }}>{n}</div>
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(180,220,255,0) 50%, rgba(200,230,255,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

const Still: React.FC<{ src: string; dur: number; fl?: Fl; kb?: Kb }> = ({ src, dur, fl, kb }) => {
  const fr = useCurrentFrame();
  const k = kb ?? { s0: 1.0, s1: 1.035, ox: "50% 60%" };
  const sc = interpolate(fr, [0, dur], [k.s0, k.s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const blur = interpolate(fr, [0, 7], [18, 0], clamp);
  const fl0 = interpolate(fr, [0, 4], [0.3, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: k.ox ?? "50% 50%" }}>
        <Img src={staticFile(src)} style={{ width: W, height: H, objectFit: "cover", filter: `blur(${blur}px) contrast(1.08) saturate(0.95) brightness(0.93) ${k.filt ?? ""}` }} />
        {fl ? <Floors fl={fl} dur={dur} /> : null}
      </AbsoluteFill>
      {k.snow ? <Snow /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.62) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "#fff", opacity: fl0 }} />
    </AbsoluteFill>
  );
};

// ================= Matn komponentlari =================
const useIn = (d = 0) => {
  const fr = useCurrentFrame();
  return spring({ frame: fr - d, fps: FPS, config: { damping: 15, stiffness: 170, mass: 0.7 } });
};
const useOut = (dur: number) => interpolate(useCurrentFrame(), [dur - 5, dur], [1, 0], clamp);

const Sticker: React.FC<{ dur: number }> = ({ dur }) => {
  const a = useIn(0), b = useIn(7), o = useOut(dur);
  const fr = useCurrentFrame();
  const wob = Math.sin(fr / 6) * 1.2;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1060, opacity: o }}>
      <div style={{ position: "relative", transform: `scale(${0.6 + 0.4 * a}) rotate(${-3 + wob * 0.3}deg)`, opacity: a }}>
        <div style={{ background: "#fff", borderRadius: 34, padding: "26px 46px 30px", boxShadow: "0 18px 40px rgba(0,0,0,0.55)", textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, lineHeight: 1.0, color: "#111", letterSpacing: -2 }}>2 TA QAVATDAN</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: "#111", letterSpacing: -2 }}>UY OLMANG</div>
        </div>
        <div style={{ position: "absolute", right: -70, top: -96, fontFamily: FONT, fontWeight: 700, fontSize: 230, color: "#FF2B2B", transform: `scale(${b}) rotate(${12 + wob}deg)`, textShadow: "6px 8px 0 #8E0000, 10px 16px 24px rgba(0,0,0,0.6)" }}>!</div>
      </div>
    </AbsoluteFill>
  );
};

const Cap: React.FC<{ dur: number; a: string; b: string; hl?: boolean; top?: number }> = ({ dur, a, b, hl, top = 1250 }) => {
  const i1 = useIn(0), i2 = useIn(5), o = useOut(dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", top, opacity: o }}>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 66, color: "#fff", textShadow: SH, opacity: i1, transform: `translateY(${(1 - i1) * 30}px)`, textAlign: "center" }}>{a}</div>
      <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 500, fontStyle: "italic", fontSize: 66, color: "#fff", textShadow: hl ? "none" : SH, opacity: i2, transform: `translateY(${(1 - i2) * 30}px) rotate(${hl ? -1.5 : 0}deg)`, background: hl ? "#E5262B" : "none", padding: hl ? "4px 26px 10px" : 0, borderRadius: 12, textAlign: "center" }}>{b}</div>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ dur: number; a: string; k: string; b?: string; emoji?: string; top?: number }> = ({ dur, a, k, b, emoji, top = 1270 }) => {
  const i = useIn(0), i2 = useIn(6), o = useOut(dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", top, opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(20,20,24,0.55)", backdropFilter: "blur(18px)", border: "1.5px solid rgba(255,255,255,0.18)", borderRadius: 999, padding: "20px 44px", transform: `scale(${0.8 + 0.2 * i})`, opacity: i, boxShadow: "0 12px 34px rgba(0,0,0,0.45)" }}>
        {emoji ? <span style={{ fontSize: 66, fontFamily: FONT }}>{emoji}</span> : null}
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 58, color: "#fff", whiteSpace: "nowrap" }}>
          {a}<span style={{ color: ORANGE, fontWeight: 700 }}>{k}</span>
        </div>
      </div>
      {b ? <div style={{ marginTop: 18, fontFamily: FONT, fontWeight: 500, fontStyle: "italic", fontSize: 58, color: "#fff", textShadow: SH, opacity: i2, transform: `translateY(${(1 - i2) * 24}px)` }}>{b}</div> : null}
    </AbsoluteFill>
  );
};

const Title: React.FC<{ dur: number; n?: string; pre?: string; big: string; sub?: string; top?: number; size?: number }> = ({ dur, n, pre, big, sub, top = 1220, size = 128 }) => {
  const i = useIn(0), i2 = useIn(5), i3 = useIn(9), o = useOut(dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", top, opacity: o }}>
      {pre ? <div style={{ fontFamily: FONT, fontWeight: 500, fontStyle: "italic", fontSize: 58, color: "#fff", textShadow: SH, opacity: i, marginBottom: 4 }}>{pre}</div> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        {n ? (
          <div style={{ width: 118, height: 118, borderRadius: 999, border: `6px solid ${ORANGE}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 700, fontSize: 70, color: ORANGE, background: "rgba(0,0,0,0.35)", transform: `scale(${i})`, boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}>{n}</div>
        ) : null}
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1, color: "#fff", letterSpacing: -3, textShadow: "0 6px 26px rgba(0,0,0,0.6)", opacity: i2, transform: `translateY(${(1 - i2) * 40}px) scale(${0.9 + 0.1 * i2})` }}>{big}</div>
      </div>
      {sub ? <div style={{ marginTop: 16, fontFamily: FONT, fontWeight: 500, fontSize: 52, color: "rgba(255,255,255,0.9)", textShadow: SH, opacity: i3 }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const fr = useCurrentFrame();
  const i = useIn(0), o = useOut(dur);
  const txt = "izohlarda yozib qoldiring";
  const typ = Math.floor(interpolate(fr, [f(1.6), f(2.5)], [0, txt.length], clamp));
  const pillIn = interpolate(fr, [f(1.45), f(1.65)], [0, 1], { ...clamp, easing: smooth });
  const cur = Math.floor(fr / 8) % 2 === 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1180, opacity: o }}>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 84, lineHeight: 1.05, color: "#fff", textAlign: "center", textShadow: "0 6px 26px rgba(0,0,0,0.6)", opacity: i, transform: `translateY(${(1 - i) * 40}px)` }}>Siz nechanchi<br />qavatda yashaysiz?</div>
      <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 14, background: "rgba(16,16,20,0.78)", border: "1.5px solid rgba(255,255,255,0.16)", borderRadius: 999, padding: "18px 38px", opacity: pillIn, transform: `scale(${0.85 + 0.15 * pillIn})` }}>
        <span style={{ fontSize: 46, fontFamily: FONT }}>💬</span>
        <span style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: "#fff", minWidth: 560 }}>{txt.slice(0, typ)}<span style={{ opacity: cur ? 1 : 0, color: ORANGE }}>|</span></span>
      </div>
    </AbsoluteFill>
  );
};

const Share: React.FC<{ dur: number }> = ({ dur }) => {
  const i = useIn(0), o = useOut(dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1250, opacity: o }}>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 60, color: "#fff", textShadow: SH, opacity: i, textAlign: "center" }}>uy olmoqchi do'stingizga</div>
      <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 18, background: ORANGE, borderRadius: 999, padding: "16px 44px", transform: `scale(${0.7 + 0.3 * useIn(5)})`, boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
        <span style={{ fontSize: 54, fontFamily: FONT }}>📩</span>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 58, color: "#111" }}>yuboring</span>
      </div>
    </AbsoluteFill>
  );
};

type TX = { s: number; e: number; el: (dur: number) => React.ReactNode };
const TEXTS: TX[] = [
  { s: 0.05, e: 2.28, el: (d) => <Sticker dur={d} /> },
  { s: 2.3, e: 3.6, el: (d) => <Title dur={d} n="1" big="1-qavat" top={90} /> },
  { s: 3.62, e: 6.02, el: (d) => <Pill dur={d} emoji="🌫️" a="ko'chaning " k="changi" b="uyingizga kiradi" /> },
  { s: 6.04, e: 8.5, el: (d) => <Cap dur={d} a="derazangiz oldidan" b="hamma o'tib qaytadi" /> },
  { s: 8.52, e: 11.38, el: (d) => <Title dur={d} big="Namlik" sub="podvalga yaqin bo'lgani uchun" size={140} /> },
  { s: 11.4, e: 14.46, el: (d) => <Cap dur={d} a="sotaman desangiz" b="qiyinroq sotiladi" hl top={1300} /> },
  { s: 14.5, e: 15.88, el: (d) => <Title dur={d} n="2" big="Oxirgi qavat" size={104} top={90} /> },
  { s: 15.9, e: 17.86, el: (d) => <Pill dur={d} emoji="🌧️" a="tom eski bo'lsa " k="suv o'tadi" /> },
  { s: 17.88, e: 18.8, el: (d) => <Title dur={d} pre="yozda" big="Issiq 🥵" size={130} /> },
  { s: 18.8, e: 19.8, el: (d) => <Title dur={d} pre="qishda" big="Sovuq 🥶" size={130} /> },
  { s: 19.82, e: 22.1, el: (d) => <Cap dur={d} a="lift buzilsa" b="tepaga piyoda chiqasiz" /> },
  { s: 22.12, e: 24.06, el: (d) => <Title dur={d} pre="eng qulayi" big="o'rtadagi qavatlar" size={88} top={60} /> },
  { s: 24.1, e: 24.94, el: (d) => <Title dur={d} pre="lekin" big="bitta sir bor 🤫" size={100} top={1330} /> },
  { s: 24.96, e: 27.7, el: (d) => <Pill dur={d} emoji="🏪" a="1-qavatda " k="do'kon yoki ofis" b="qilmoqchi bo'lsangiz" /> },
  { s: 27.72, e: 29.7, el: (d) => <Title dur={d} big="eng foydali" sub="qavat hisoblanadi" size={124} top={1300} /> },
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
