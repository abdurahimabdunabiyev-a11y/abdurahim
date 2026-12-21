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
type Kb = { s0: number; s1: number; ox?: string; x0?: number; x1?: number; filt?: string; snow?: boolean; ring?: [number, number, number] };
const IMGS: { src: string; s: number; e: number; fl?: Fl; kb: Kb }[] = [
  { src: "hookv.mp4", s: 0, e: 2.28, kb: { s0: 1.0, s1: 1.06, ox: "50% 50%" } },
  { src: "ai_bld.jpg", s: 2.28, e: 3.6, fl: { from: 1, to: 1 }, kb: { s0: 1.0, s1: 1.05, ox: "50% 85%" } },
  { src: "ai_dust.jpg", s: 3.6, e: 6.02, kb: { s0: 1.0, s1: 1.16, ox: "50% 55%" } },
  { src: "ai_dust.jpg", s: 6.02, e: 8.5, kb: { s0: 1.7, s1: 1.5, ox: "55% 55%", x0: 30, x1: -30 } },
  { src: "ai_mold.jpg", s: 8.5, e: 11.38, kb: { s0: 1.0, s1: 1.18, ox: "45% 45%", ring: [560, 760, 250] } },
  { src: "ai_bld.jpg", s: 14.48, e: 15.88, fl: { from: 10, to: 10 }, kb: { s0: 1.05, s1: 1.0, ox: "50% 20%" } },
  { src: "ai_leak.jpg", s: 15.88, e: 17.86, kb: { s0: 1.18, s1: 1.0, ox: "40% 20%", ring: [470, 330, 260] } },
  { src: "ai_heat.jpg", s: 17.86, e: 18.8, kb: { s0: 1.02, s1: 1.14, ox: "55% 55%" } },
  { src: "ai_leak.jpg", s: 18.8, e: 19.8, kb: { s0: 2.0, s1: 2.18, ox: "88% 78%", filt: "hue-rotate(185deg) saturate(0.45) brightness(1.05)", snow: true } },
  { src: "ai_stairs.jpg", s: 19.8, e: 22.1, kb: { s0: 1.0, s1: 1.15, ox: "55% 62%" } },
  { src: "ai_bld.jpg", s: 22.1, e: 24.08, fl: { from: 4, to: 7 }, kb: { s0: 1.0, s1: 1.04, ox: "50% 55%" } },
  { src: "ai_shop.jpg", s: 24.94, e: 27.7, kb: { s0: 1.16, s1: 1.0, ox: "50% 70%", x0: -20, x1: 20 } },
];

// Spiker: yaqin/uzoq (har gapda almashadi)
const ZS: [number, number][] = [
  [0, 1.06], [11.38, 1.06], [12.4, 1.16], [24.08, 1.2], [27.7, 1.08], [29.72, 1.04], [31.3, 1.12], [32.48, 1.05],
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
        <Video src={staticFile("speaker3.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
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
const Still: React.FC<{ src: string; dur: number; fl?: Fl; kb: Kb; idx: number }> = ({ src, dur, fl, kb, idx }) => {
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
          <Video src={staticFile(src)} muted trimBefore={27} playbackRate={1.3} style={{ width: W, height: H }} objectFit="cover" />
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
  const sz2 = small ? fit(small, Math.round(size * 0.54), 0.48) : Math.round(size * 0.54);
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
        <div style={{ ...ty, fontSize: 64 }}>HECH QACHON SHU 2 TA</div>
        <div style={{ ...ty, fontSize: 64 }}>QAVATDAN UY OLMANG</div>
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
          <div style={{ position: "absolute", inset: -6, borderRadius: 999, background: `conic-gradient(from ${ring}deg, #4AA387, #F6D0A4, #ffffff, #4AA387)` }} />
          <Img src={staticFile("logo.jpg")} style={{ position: "absolute", inset: 0, width: 140, height: 140, borderRadius: 999, objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1, textAlign: "left" }}>
          <Words text="uy olmoqchi" d={6} style={{ fontFamily: TF, fontWeight: 700, fontSize: 52, color: "#fff", letterSpacing: "-0.05em" }} />
          <div><Words text="do'stingizga yuboring" d={12} dir="left" style={{ fontFamily: TF, fontWeight: 500, fontSize: 40, color: "rgba(255,255,255,0.9)", letterSpacing: "-0.04em" }} /></div>
          <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
            <Btn label="Yuborish" doneLabel="Yuborildi ✓" at={f(1.2)} primary show={bshow} />
            <Btn label="Obuna bo'lish" doneLabel="Obuna bo'ldingiz ✓" at={f(1.9)} show={bshow} />
          </div>
        </div>
      </div>
    </Block>
  );
};

type TX = { s: number; e: number; el: (dur: number) => React.ReactNode };
const TEXTS: TX[] = [
  { s: 0, e: 2.28, el: (d) => <Sticker dur={d} /> },
  { s: 2.3, e: 3.6, el: (d) => <Two dur={d} n="1" big="1-qavat" size={110} top={210} /> },
  { s: 3.62, e: 6.02, el: (d) => <Two dur={d} big="ko'chaning changi" small="uyingizga kiradi" size={104} /> },
  { s: 6.04, e: 8.5, el: (d) => <Two dur={d} big="derazangiz oldidan" small="hamma o'tib qaytadi" size={100} dir="left" /> },
  { s: 8.52, e: 11.38, el: (d) => <Two dur={d} big="namlik" small="podvalga yaqin bo'lgani uchun" size={150} /> },
  { s: 11.4, e: 14.46, el: (d) => <Two dur={d} big="sotaman desangiz" small="qiyinroq sotiladi" size={104} top={1000} dir="left" /> },
  { s: 14.5, e: 15.88, el: (d) => <Two dur={d} n="2" big="oxirgi qavat" size={104} top={210} /> },
  { s: 15.9, e: 17.86, el: (d) => <Two dur={d} big="tom eski bo'lsa" small="yomg'irda suv o'tadi" size={110} dir="left" /> },
  { s: 17.88, e: 18.8, el: (d) => <Two dur={d} big="yozda issiq" size={130} /> },
  { s: 18.8, e: 19.8, el: (d) => <Two dur={d} big="qishda sovuq" size={130} dir="left" /> },
  { s: 19.82, e: 22.1, el: (d) => <Two dur={d} big="lift buzilsa" small="tepaga piyoda chiqasiz" size={116} /> },
  { s: 22.12, e: 24.06, el: (d) => <Two dur={d} pre="eng qulayi" big="o'rtadagi qavatlar" size={92} top={200} dir="left" /> },
  { s: 24.1, e: 24.94, el: (d) => <Two dur={d} pre="lekin" big="bitta sir bor" size={110} top={1000} /> },
  { s: 24.96, e: 27.7, el: (d) => <Two dur={d} big="do'kon yoki ofis" small="1-qavatni qilmoqchi bo'lsangiz" size={108} dir="left" /> },
  { s: 27.72, e: 29.7, el: (d) => <Two dur={d} big="eng foydali" small="qavat hisoblanadi" size={124} top={1000} /> },
  { s: 29.72, e: 32.46, el: (d) => <Cta dur={d} /> },
  { s: 32.48, e: TOTAL, el: (d) => <Share dur={d} /> },
];

export const V3: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Speaker />
    {IMGS.map((m, k) => (
      <Sequence key={k} {...seq(m.s, m.e)}>
        <Still src={m.src} dur={f(m.e) - f(m.s)} kb={m.kb} fl={m.fl} idx={k} />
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
