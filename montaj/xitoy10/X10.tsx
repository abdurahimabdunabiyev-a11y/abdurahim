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
export const TOTAL = 40.0;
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
type Kb = { s0: number; s1: number; ox?: string; x0?: number; x1?: number; filt?: string; snow?: boolean; ring?: [number, number, number] };
const IMGS: { src: string; s: number; e: number; fl?: Fl; kb: Kb; from?: number; rate?: number }[] = [
  { src: "x10/32520.mp4", s: 8.06, e: 10.24, kb: { s0: 1.0, s1: 1.06 }, from: 2 },
  { src: "x10/47258.mp4", s: 17.12, e: 18.74, kb: { s0: 1.0, s1: 1.05 }, from: 6 },
  { src: "x10/17341.mp4", s: 18.74, e: 21.86, kb: { s0: 1.0, s1: 1.06 }, from: 1 },
  { src: "x10/47257.mp4", s: 21.86, e: 23.0, kb: { s0: 1.0, s1: 1.05 }, from: 3 },
  { src: "x10/34737.mp4", s: 23.0, e: 24.24, kb: { s0: 1.0, s1: 1.05 }, from: 4 },
  { src: "x10/26816.mp4", s: 24.24, e: 26.2, kb: { s0: 1.0, s1: 1.06 }, from: 3 },
  { src: "x10/21073.mp4", s: 26.2, e: 27.98, kb: { s0: 1.0, s1: 1.05 }, from: 8 },
  { src: "x10/7029.mp4", s: 27.98, e: 30.2, kb: { s0: 1.0, s1: 1.06 }, from: 20.5 },
  { src: "x10/4030.mp4", s: 30.2, e: 32.58, kb: { s0: 1.0, s1: 1.06 }, from: 1 },
];

// Spiker: yaqin/uzoq (har gapda almashadi)
const ZS: [number, number][] = [
  [0, 1.05], [2.1, 1.05], [6.1, 1.14], [10.26, 1.1], [12.82, 1.04], [14.98, 1.12], [32.58, 1.06], [35.14, 1.02],
];
const zoomAt = (t: number) => {
  let i = 0;
  while (i + 1 < ZS.length && t >= ZS[i + 1][0]) i++;
  const t0 = ZS[i][0], prev = i > 0 ? ZS[i - 1][1] : ZS[i][1];
  const b = interpolate(t - t0, [0, 0.9], [0, 1], { ...clamp, easing: INOUT });
  const end = i + 1 < ZS.length ? ZS[i + 1][0] : TOTAL;
  return prev + (ZS[i][1] + 0.02 * ((t - t0) / (end - t0)) - prev) * b;
};

const Speaker: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const z = zoomAt(t);
  const dx = Math.sin(t * 0.5) * 5, dy = Math.cos(t * 0.4) * 3;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: "50% 36%" }}>
        <Video src={staticFile("x10/speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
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

// Referensdagi ingichka qizil doira — o'zi chiziladi.
const Ring: React.FC<{ c: [number, number, number] }> = ({ c }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [8, 30], [0, 1], { ...clamp, easing: OUT });
  const L = 2 * Math.PI * c[2];
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <circle cx={c[0]} cy={c[1]} r={c[2]} fill="none" stroke="#E02424" strokeWidth={9} strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform={`rotate(-100 ${c[0]} ${c[1]})`} opacity={0.92} />
    </svg>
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
// Kadr: oddiy kesim (effektsiz). Ichida doim silliq "treking": sekin panorama + yengil zoom.
const Still: React.FC<{ src: string; dur: number; fl?: Fl; kb: Kb; idx: number; from?: number; rate?: number }> = ({ src, dur, fl, kb, idx, from = 0, rate = 1 }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [0, dur], [0, 1], clamp);
  const sc = kb.s0 + (kb.s1 - kb.s0) * p;
  const dir = idx % 2 === 0 ? 1 : -1;
  const x = kb.x0 !== undefined ? kb.x0 + ((kb.x1 ?? 0) - kb.x0) * p : (fl ? 0 : dir * (-28 + 56 * p));
  const y = fl ? 0 : -10 + 20 * p;
  const sc2 = fl ? sc : Math.max(sc, 1.06);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${sc2})`, transformOrigin: kb.ox ?? "50% 50%" }}>
        {src.endsWith(".mp4") ? (
          <Video src={staticFile(src)} muted trimBefore={Math.round(from * FPS)} playbackRate={rate} style={{ width: W, height: H }} objectFit="cover" />
        ) : (
          <Img src={staticFile(src)} style={{ width: W, height: H, objectFit: "cover", filter: `contrast(1.06) saturate(0.97) brightness(0.95) ${kb.filt ?? ""}` }} />
        )}
        {fl ? <Floors fl={fl} /> : null}
        {kb.ring ? <Ring c={kb.ring} /> : null}
      </AbsoluteFill>
      {kb.snow ? <Snow /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// ================= Matn animatsiyasi =================
// Referens (kofeni / shakar, sirop): Inter Display, kichik harf, juda zich harf oralig'i, katta qalin qator + kichik Medium qator.
// Har so'z alohida: blur'dan, pastdan tepaga ("up") yoki o'ngdan chapga ("left") silliq kiradi.
loadFont({ family: "IDp", url: staticFile("IDMedium.otf"), weight: "500" });
loadFont({ family: "IDp", url: staticFile("IDSemiBold.otf"), weight: "600" });
loadFont({ family: "IDp", url: staticFile("IDBold.otf"), weight: "700" });
loadFont({ family: "IDp", url: staticFile("IDExtraBold.otf"), weight: "800" });
const TF = "IDp, sans-serif";
const TSH = "0 4px 28px rgba(0,0,0,0.38), 0 1px 4px rgba(0,0,0,0.3)";
type Dir = "up" | "left";
const reveal = (fr: number, d: number, len = 18) => interpolate(fr, [d, d + len], [0, 1], { ...clamp, easing: OUT });
const Words: React.FC<{ text: string; d?: number; st?: number; dir?: Dir; style: React.CSSProperties }> = ({ text, d = 0, st = 3, dir = "up", style }) => {
  const fr = useCurrentFrame();
  const ws = text.split(" ");
  return (
    <span style={{ ...style, display: "inline-block", whiteSpace: "nowrap" }}>
      {ws.map((w, i) => {
        const p = reveal(fr, d + i * st);
        const tx = dir === "left" ? (1 - p) * 90 : 0, ty = dir === "up" ? (1 - p) * 46 : 0;
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `translate(${tx}px, ${ty}px)` }}>
            {w}{i < ws.length - 1 ? " " : ""}
          </span>
        );
      })}
    </span>
  );
};
const Block: React.FC<{ dur: number; top: number; children: React.ReactNode }> = ({ dur, top, children }) => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const fy = Math.sin(fr / 24) * 4;
  return (
    <AbsoluteFill style={{ top, alignItems: "center", paddingRight: 80 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", maxWidth: 820, opacity: 1 - o, filter: `blur(${o * 10}px)`, transform: `translateY(${fy - o * 26}px)` }}>{children}</div>
    </AbsoluteFill>
  );
};
const BIG: React.CSSProperties = { fontFamily: TF, fontWeight: 700, color: "#fff", letterSpacing: "-0.055em", lineHeight: 1.0, textShadow: TSH };
const SMALL: React.CSSProperties = { fontFamily: TF, fontWeight: 500, color: "rgba(255,255,255,0.9)", letterSpacing: "-0.045em", lineHeight: 1.1, textShadow: TSH };

// Asosiy matn: katta qalin qator + kichik qator (pre = kichik qator tepada).
const Two: React.FC<{ dur: number; big: string; small?: string; pre?: string; size?: number; top?: number; dir?: Dir; n?: string }> = ({ dur, big, small, pre, size = 120, top = 1100, dir = "up", n }) => {
  const fr = useCurrentFrame();
  const c = reveal(fr, 0, 20);
  const nb = big.split(" ").length;
  const fit = (txt: string, sz: number, k: number) => Math.min(sz, Math.floor(800 / (txt.length * k)));
  size = fit(big, size, 0.5);
  const lng = [small, pre].filter(Boolean).sort((a, b) => b!.length - a!.length)[0];
  const sz2 = Math.min(lng ? fit(lng, Math.round(size * 0.54), 0.48) : Math.round(size * 0.54), 96);
  return (
    <Block dur={dur} top={top}>
      {n ? (
        <svg width={90} height={90} style={{ marginBottom: 10, opacity: c }}>
          <circle cx={45} cy={45} r={40} fill="rgba(0,0,0,0.18)" stroke="#fff" strokeWidth={3.5} strokeDasharray={252} strokeDashoffset={252 * (1 - c)} transform="rotate(-90 45 45)" />
          <text x={45} y={60} textAnchor="middle" fontFamily="IDp" fontWeight={700} fontSize={44} fill="#fff">{n}</text>
        </svg>
      ) : null}
      {pre ? <Words text={pre} dir={dir} style={{ ...SMALL, fontSize: sz2, marginBottom: 4 }} /> : null}
      <Words text={big} d={pre ? 4 : 0} dir={dir} style={{ ...BIG, fontSize: size }} />
      {small ? <Words text={small} d={(pre ? 4 : 0) + nb * 3 + 2} st={2} dir={dir === "up" ? "left" : "up"} style={{ ...SMALL, fontSize: sz2, marginTop: 8 }} /> : null}
    </Block>
  );
};

loadFont({ family: "ITX", url: staticFile("ITBL.ttf"), weight: "900" });
loadFont({ family: "MXB", url: staticFile("MXB.ttf"), weight: "800" });
const Sticker: React.FC<{ dur: number }> = () => {
  const fr = useCurrentFrame();
  // kadrdagi kamera harakatiga yopishgan (treking) + Still dagi sekin surilish
  // trekingsiz: o'zi sekin, silliq "suzib" turadi
  const x = Math.sin(fr / 18) * 9, y = Math.sin(fr / 13 + 1) * 7;
  const rot = Math.sin(fr / 21) * 1.1, sc = 1 + Math.sin(fr / 15) * 0.015;
  const ty = { fontFamily: "MXB, sans-serif", fontWeight: 800, color: "#fff", lineHeight: 1.04, whiteSpace: "nowrap" as const, letterSpacing: -1.2, textShadow: "0 3px 8px rgba(120,40,0,0.35)" };
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingRight: 80, top: 1010 }}>
      <div style={{ background: "linear-gradient(180deg, #FFA238 0%, #F47A16 55%, #E96510 100%)", borderRadius: 14, padding: "20px 30px 22px", textAlign: "left", transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${sc})`,
        boxShadow: "inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -3px 0 rgba(150,50,0,0.25), 0 0 34px rgba(255,140,30,0.45), 0 16px 40px rgba(0,0,0,0.45)" }}>
        <div style={{ ...ty, fontSize: 64 }}>XITOYGA 5 EMAS,</div>
        <div style={{ ...ty, fontSize: 64 }}>10 KISHI KETADI</div>
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const fr = useCurrentFrame();
  const txt = "izohlarda yozib qoldiring";
  const pin = reveal(fr, f(1.45), 14);
  const typ = Math.floor(interpolate(fr, [f(1.65), f(2.55)], [0, txt.length], clamp));
  const cur = Math.floor(fr / 8) % 2 === 0;
  return (
    <Block dur={dur} top={990}>
      <Words text="siz nechanchi" style={{ fontFamily: TF, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: TSH, letterSpacing: "-0.05em" }} />
      <Words text="qavatda yashaysiz?" d={8} dir="left" style={{ fontFamily: TF, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: TSH, letterSpacing: "-0.05em" }} />
      <div style={{ marginTop: 30, display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 26, padding: "18px 30px", minWidth: 560, opacity: pin, transform: `translateY(${(1 - pin) * 30}px) scale(${0.92 + 0.08 * pin})`, filter: `blur(${(1 - pin) * 8}px)`, boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>
                <span style={{ fontFamily: TF, fontWeight: 500, fontSize: 44, color: "#222", letterSpacing: "-0.03em" }}>{txt.slice(0, typ)}<span style={{ opacity: cur ? 1 : 0, color: ORANGE, fontWeight: 700 }}>|</span></span>
      </div>
    </Block>
  );
};

// Yakun: shisha kartochka — logo, matn, "Yuborish" va "Obuna bo'lish" tugmalari navbat bilan bosiladi.
const Btn: React.FC<{ label: string; doneLabel: string; at: number; primary?: boolean; show: number }> = ({ label, doneLabel, at, primary, show }) => {
  const fr = useCurrentFrame();
  const press = interpolate(fr, [at, at + 4, at + 10], [1, 0.88, 1], clamp);
  const done = fr >= at + 3;
  const bg = done ? "rgba(255,255,255,0.95)" : primary ? ORANGE : "rgba(255,255,255,0.14)";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", padding: "13px 26px", borderRadius: 999, background: bg, border: primary || done ? "none" : "2px solid rgba(255,255,255,0.7)", transform: `scale(${press * (0.85 + 0.15 * show)})`, opacity: show }}>
      <span style={{ fontFamily: TF, fontWeight: 700, fontSize: 34, color: done ? "#111" : "#fff", letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>{done ? doneLabel : label}</span>
    </div>
  );
};
const Share: React.FC<{ dur: number }> = ({ dur }) => {
  const fr = useCurrentFrame();
  const p = reveal(fr, 0, 18);
  const a = reveal(fr, 5, 18);
  const ring = (fr * 3) % 360;
  const bshow = reveal(fr, 14, 14);
  return (
    <Block dur={dur} top={1020}>
      <div style={{ width: 800, boxSizing: "border-box", padding: "30px 32px", borderRadius: 42, background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.26)", backdropFilter: "blur(28px)", boxShadow: "0 24px 70px rgba(0,0,0,0.45)", opacity: p, transform: `translateY(${(1 - p) * 70}px) scale(${0.92 + 0.08 * p})`, filter: `blur(${(1 - p) * 12}px)`, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ position: "relative", width: 140, height: 140, flexShrink: 0, transform: `scale(${0.6 + 0.4 * a})`, opacity: a }}>
          <div style={{ position: "absolute", inset: -6, borderRadius: 999, background: `conic-gradient(from ${ring}deg, #2F6B4F, #F2B84B, #ffffff, #2F6B4F)` }} />
          <Img src={staticFile("x10/logo2.jpg")} style={{ position: "absolute", inset: 0, width: 140, height: 140, borderRadius: 999, objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1, textAlign: "left" }}>
          <Words text="raqamingizni qoldiring" d={6} style={{ fontFamily: TF, fontWeight: 700, fontSize: 46, color: "#fff", letterSpacing: "-0.05em" }} />
          <div><Words text="menejer o'zi bog'lanadi" d={12} dir="left" style={{ fontFamily: TF, fontWeight: 500, fontSize: 40, color: "rgba(255,255,255,0.9)", letterSpacing: "-0.04em" }} /></div>
          <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
            <Btn label="Raqam qoldirish" doneLabel="Yuborildi ✓" at={f(2.2)} primary show={bshow} />
          </div>
        </div>
      </div>
      <Arrow />
    </Block>
  );
};

// Pastdagi (Instagram) tugmani ko'rsatuvchi strelka — sekin pastga "tepib" turadi.
const Arrow: React.FC = () => {
  const fr = useCurrentFrame();
  const p = reveal(fr, f(1.0), 16);
  const b = Math.abs(Math.sin(fr / 9)) * 26;
  return (
    <div style={{ marginTop: 40, display: "flex", flexDirection: "column", alignItems: "center", opacity: p, transform: `translateY(${b + (1 - p) * -30}px)` }}>
      <span style={{ fontFamily: TF, fontWeight: 600, fontSize: 40, color: "#fff", letterSpacing: "-0.03em", textShadow: TSH, marginBottom: 8 }}>pastdagi tugmani bosing</span>
      <svg width={120} height={150} viewBox="0 0 120 150" style={{ filter: "drop-shadow(0 6px 16px rgba(0,0,0,0.45))" }}>
        <path d="M60 8 L60 120 M18 82 L60 128 L102 82" fill="none" stroke="#F2B84B" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Chips: React.FC<{ dur: number; items: [string, number][] }> = ({ dur, items }) => {
  const fr = useCurrentFrame();
  return (
    <Block dur={dur} top={1060}>
      <Words text="zavodlariga boramiz" style={{ ...SMALL, fontSize: 56, marginBottom: 22 }} />
      <div style={{ display: "flex", gap: 16 }}>
        {items.map(([t, at], i) => {
          const p = reveal(fr, f(at), 16);
          return <div key={i} style={{ padding: "16px 30px", borderRadius: 999, background: "rgba(255,255,255,0.94)", boxShadow: "0 14px 36px rgba(0,0,0,0.35)", opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateX(${(1 - p) * 70}px) scale(${0.9 + 0.1 * p})` }}>
            <span style={{ fontFamily: TF, fontWeight: 700, fontSize: 50, color: "#111", letterSpacing: "-0.04em" }}>{t}</span></div>;
        })}
      </div>
    </Block>
  );
};

type TX = { s: number; e: number; el: (dur: number) => React.ReactNode };
const TEXTS: TX[] = [
  { s: 0, e: 2.1, el: (d) => <Two dur={d} pre="endi imkoniyatlar" big="2x" small="ko'proq" size={300} top={860} /> },
  { s: 2.14, e: 4.42, el: (d) => <Two dur={d} pre="avval" big="va'da qilgandik" size={104} top={1000} /> },
  { s: 4.44, e: 6.08, el: (d) => <Two dur={d} big="5 kishi" small="Xitoyga olib ketamiz" size={140} top={1000} dir="left" /> },
  { s: 6.1, e: 8.04, el: (d) => <Two dur={d} pre="endi" big="10 kishi" size={170} top={980} /> },
  { s: 8.08, e: 10.24, el: (d) => <Two dur={d} big="5 kishi" small="eng ko'p panel olgan mijoz" size={140} dir="left" /> },
  { s: 10.26, e: 12.8, el: (d) => <Two dur={d} big="+5 kishi" small="1 dona panel olgan bo'lsa ham" size={130} top={1000} /> },
  { s: 12.82, e: 14.96, el: (d) => <Two dur={d} big="sizda ham" small="shu imkoniyat bor" size={120} top={1000} dir="left" /> },
  { s: 14.98, e: 17.1, el: (d) => <Two dur={d} pre="Xitoyda" big="nima qilamiz?" size={110} top={1000} /> },
  { s: 17.14, e: 18.74, el: (d) => <Two dur={d} big="gigant zavodlar" size={110} dir="left" /> },
  { s: 18.76, e: 21.86, el: (d) => <Chips dur={d} items={[["LONGi", 0], ["Deye", 0.74], ["Ronma", 1.24]]} /> },
  { s: 21.88, e: 24.24, el: (d) => <Two dur={d} big="0 dan 100 gacha" small="ishlab chiqarishni ko'ramiz" size={110} /> },
  { s: 24.26, e: 26.2, el: (d) => <Two dur={d} big="chiroyli shaharlar" size={104} dir="left" /> },
  { s: 26.22, e: 27.98, el: (d) => <Two dur={d} big="birga hordiq" small="chiqaramiz" size={120} /> },
  { s: 28.0, e: 30.2, el: (d) => <Two dur={d} big="hamma xarajat" small="samolyot, mehmonxona, ovqat" size={110} dir="left" /> },
  { s: 30.22, e: 32.56, el: (d) => <Two dur={d} big="100% bizdan" small="Premium Solar qoplaydi" size={130} /> },
  { s: 32.6, e: 35.12, el: (d) => <Two dur={d} big="vaqt oz qoldi" small="fursatni boy bermang" size={110} top={1000} dir="left" /> },
  { s: 35.14, e: TOTAL, el: (d) => <Share dur={d} /> },
];

export const X10: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Speaker />
    {IMGS.map((m, k) => (
      <Sequence key={k} {...seq(m.s, m.e)}>
        <Still src={m.src} dur={f(m.e) - f(m.s)} kb={m.kb} fl={m.fl} idx={k} from={m.from} rate={m.rate} />
      </Sequence>
    ))}
    {TEXTS.map((x, k) => (
      <Sequence key={"t" + k} {...seq(x.s, x.e)}>
        {x.el(f(x.e) - f(x.s))}
      </Sequence>
    ))}
    <Audio src={staticFile("x10/mix.wav")} />
  </AbsoluteFill>
);
