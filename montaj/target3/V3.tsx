// "Hech qachon shu 2 ta qavatdan uy olmang" (IMG_9152). Referens: DhFyGCJo-Yj / DguYWaCRJqk uslubi —
// oq stiker hook, shisha pill, raqamli badge + katta sarlavha, bino ustida qavat chizig'i va yashil belgi, AI kadrlar Ken Burns bilan.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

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
const IMGS: { src: string; s: number; e: number; fl?: Fl; dir?: number }[] = [
  { src: "w_32529.mp4", s: 0, e: 2.28 },
  { src: "", s: 2.28, e: 3.6, fl: { from: 1, to: 1 } },
  { src: "w_36371.mp4", s: 3.6, e: 6.02, dir: -1 },
  { src: "w_4401.mp4", s: 6.02, e: 8.5 },
  { src: "w_47087.mp4", s: 8.5, e: 9.96, dir: -1 },
  { src: "w_2495.mp4", s: 9.96, e: 11.38 },
  { src: "", s: 14.48, e: 15.88, fl: { from: 9, to: 9 } },
  { src: "w_2846.mp4", s: 15.88, e: 17.86 },
  { src: "w_47218.mp4", s: 17.86, e: 18.8, dir: -1 },
  { src: "w_47574.mp4", s: 18.8, e: 19.8 },
  { src: "w_3093.mp4", s: 19.8, e: 22.1, dir: -1 },
  { src: "", s: 22.1, e: 24.08, fl: { from: 3, to: 7 } },
  { src: "w_4385.mp4", s: 24.94, e: 27.7 },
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
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 36%", filter: "contrast(1.1) brightness(0.9) saturate(0.88)" }}>
        <Video src={staticFile("speaker3.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// Bino: chap tomonda oq vertikal chiziq + 1..9 raqamlar, kerakli qavatlarda yashil qatlam.
const FL_TOP = 230, FL_BOT = 1150, N = 9, BX = 250, BW = 700;
const floorY = (n: number) => FL_BOT - (n - 0.5) * ((FL_BOT - FL_TOP) / N);
const Floors: React.FC<{ fl: NonNullable<Fl>; dur: number }> = ({ fl, dur }) => {
  const fr = useCurrentFrame();
  const line = interpolate(fr, [0, 12], [0, 1], { ...clamp, easing: smooth });
  const g = interpolate(fr, [8, 18], [0, 1], { ...clamp, easing: smooth });
  const fh = (FL_BOT - FL_TOP) / N;
  const top = FL_BOT - fl.to * fh, h = (fl.to - fl.from + 1) * fh;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: BX - 14, top: top, width: BW + 28, height: h, background: GREEN, border: "3px solid rgba(120,255,160,0.9)", borderRadius: 10, opacity: g, transform: `scaleX(${0.6 + 0.4 * g})`, transformOrigin: "0 50%" }} />
      <div style={{ position: "absolute", left: 190, top: FL_BOT - (FL_BOT - FL_TOP) * line, width: 5, height: (FL_BOT - FL_TOP) * line, background: "#fff", borderRadius: 3, boxShadow: SH }} />
      {Array.from({ length: N }, (_, k) => k + 1).map((n) => {
        const on = n >= fl.from && n <= fl.to;
        const o = interpolate(fr, [2 + n, 8 + n], [0, 1], clamp);
        return (
          <div key={n} style={{ position: "absolute", left: 112, top: floorY(n) - 26, width: 56, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: on ? 50 : 40, color: on ? "#7CFFA8" : "#fff", textShadow: SH, opacity: o }}>{n}</div>
        );
      })}
      <div style={{ opacity: interpolate(fr, [dur - 4, dur], [1, 1], clamp) }} />
    </AbsoluteFill>
  );
};

const Building: React.FC = () => {
  const fr = useCurrentFrame();
  const up = interpolate(fr, [0, 10], [60, 0], { ...clamp, easing: smooth });
  const fh = (FL_BOT - FL_TOP) / N;
  return (
    <div style={{ position: "absolute", left: BX, top: FL_TOP + up, width: BW, height: FL_BOT - FL_TOP, background: "linear-gradient(90deg,#c9c4bb,#e2ddd3 40%,#bdb7ad)", boxShadow: "0 30px 80px rgba(0,0,0,0.7)", borderTop: "14px solid #8d877d" }}>
      {Array.from({ length: N }, (_, k) => (
        <div key={k} style={{ position: "absolute", left: 0, top: k * fh, width: BW, height: fh, borderBottom: "3px solid rgba(90,85,78,0.5)", display: "flex", justifyContent: "space-around", alignItems: "center" }}>
          {Array.from({ length: 5 }, (_, j) => (
            <div key={j} style={{ width: 92, height: fh * 0.58, background: k === N - 1 && j === 2 ? "#5a4a3a" : "linear-gradient(160deg,#5e7387,#24303c)", border: "4px solid #f4f1ea", boxShadow: "0 6px 0 rgba(0,0,0,0.25)" }} />
          ))}
        </div>
      ))}
    </div>
  );
};

const Still: React.FC<{ src: string; dur: number; dir?: number; fl?: Fl }> = ({ src, dur, dir = 1, fl }) => {
  const fr = useCurrentFrame();
  const sc = interpolate(fr, [0, dur], [1.12, 1.0], { ...clamp, easing: Easing.out(Easing.quad) });
  const x = interpolate(fr, [0, dur], [0, 20 * dir], clamp);
  const blur = interpolate(fr, [0, 6], [14, 0], clamp);
  const fl0 = interpolate(fr, [0, 4], [0.35, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      {fl ? (
        <>
          <AbsoluteFill style={{ filter: "blur(16px) brightness(0.45) saturate(0.8)", transform: "scale(1.15)" }}>
            <Video src={staticFile("w_32529.mp4")} muted trimBefore={30} objectFit="cover" style={{ width: W, height: H }} />
          </AbsoluteFill>
          <Building />
        </>
      ) : (
        <Video src={staticFile(src)} muted objectFit="cover" style={{ width: W, height: H, transform: `scale(${sc}) translateX(${x}px)`, filter: `blur(${blur}px) contrast(1.06) saturate(0.9) brightness(0.92)` }} />
      )}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)" }} />
      {fl ? <Floors fl={fl} dur={dur} /> : null}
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
  { s: 2.3, e: 3.6, el: (d) => <Title dur={d} n="1" big="1-qavat" top={1290} /> },
  { s: 3.62, e: 6.02, el: (d) => <Pill dur={d} emoji="🌫️" a="ko'chaning " k="changi" b="uyingizga kiradi" /> },
  { s: 6.04, e: 8.5, el: (d) => <Cap dur={d} a="derazangiz oldidan" b="hamma o'tib qaytadi" /> },
  { s: 8.52, e: 11.38, el: (d) => <Title dur={d} big="Namlik" sub="podvalga yaqin bo'lgani uchun" size={140} /> },
  { s: 11.4, e: 14.46, el: (d) => <Cap dur={d} a="sotaman desangiz" b="qiyinroq sotiladi" hl top={1300} /> },
  { s: 14.5, e: 15.88, el: (d) => <Title dur={d} n="2" big="Oxirgi qavat" size={112} top={1290} /> },
  { s: 15.9, e: 17.86, el: (d) => <Pill dur={d} emoji="🌧️" a="tom eski bo'lsa " k="suv o'tadi" /> },
  { s: 17.88, e: 18.8, el: (d) => <Title dur={d} pre="yozda" big="Issiq 🥵" size={130} /> },
  { s: 18.8, e: 19.8, el: (d) => <Title dur={d} pre="qishda" big="Sovuq 🥶" size={130} /> },
  { s: 19.82, e: 22.1, el: (d) => <Cap dur={d} a="lift buzilsa" b="tepaga piyoda chiqasiz" /> },
  { s: 22.12, e: 24.06, el: (d) => <Title dur={d} pre="eng qulayi" big="o'rtadagi qavatlar" size={92} top={1290} /> },
  { s: 24.1, e: 24.94, el: (d) => <Title dur={d} pre="lekin" big="bitta sir bor 🤫" size={104} top={1300} /> },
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
        <Still src={m.src} dur={f(m.e) - f(m.s)} dir={m.dir} fl={m.fl} />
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
