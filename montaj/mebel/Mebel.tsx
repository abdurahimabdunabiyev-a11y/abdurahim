import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, Sequence } from "remotion";
import { loadFont } from "@remotion/fonts";
import PLAN from "./mebel_plan.json";
import ITEMS from "./mebel_items.json";

loadFont({ family: "MS", url: staticFile("MontserratExtraBold.ttf"), weight: "800" });

const F = (s: number) => Math.round(s * 30);
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const GOLD = "#F6EEDF";
const DARK = "#3E2503";

// Oltin matn, to'q jigarrang 3D qalinlik — och fonda ham aniq o'qiladi
const extrude = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const c = [Math.round(186 - 120 * t), Math.round(120 - 80 * t), Math.round(14 - 10 * t)];
    return `${(i + 1) * 0.3}px ${i + 1}px 0 rgb(${c.join(",")})`;
  }).join(", ") + ", 0 14px 22px rgba(0,0,0,.55), 0 0 30px rgba(0,0,0,.25)";
const SUB = 56;
const EX_SUB = "0 2px 0 #BFA77F, 0 4px 0 #7A6544, 0 8px 16px rgba(0,0,0,.6)";
const EX_BIG = "0 2px 0 #D9C7A6, 0 4px 0 #BFA77F, 0 6px 0 #9E875F, 0 8px 0 #7A6544, 0 16px 26px rgba(0,0,0,.55), 0 4px 10px rgba(0,0,0,.35)";

type Item = { f0: number; f1: number; text: string; size: number; w: number; h: number; sub?: string };
type Plan = { box: number[]; H: number[][] };
const items = ITEMS as Item[];
const plan = PLAN as Plan[];

// Gomografiyani CSS matrix3d ga
const m3d = (h: number[]) => `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,${h[8]})`;

// Sahnaga yopishgan katta yozuv
const Stuck: React.FC<{ i: number; strikeAt?: number; price?: "old" | "new"; hook?: boolean }> = ({ i, strikeAt, price, hook }) => {
  const f = useCurrentFrame();
  const it = items[i];
  const pl = plan[i];
  const dur = it.f1 - it.f0;
  const H = pl.H[Math.min(f, pl.H.length - 1)];
  const [bx, by, bw, bh] = pl.box;
  const lines = it.text.split("\n");
  const total = it.text.replace(/\n/g, "").length;
  let idx = 0;
  const outStart = dur - 10;
  const sw = strikeAt !== undefined ? interpolate(f, [strikeAt, strikeAt + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) : 0;
  const dim = strikeAt !== undefined ? interpolate(f, [strikeAt, strikeAt + 8], [1, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  // yangi narxga urg'u: kirishda yengil kattalashib joyiga tushadi, orqasida oltin nur
  const pop = price === "new" ? interpolate(f, [0, 7, 16], [0.86, 1.08, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 1;
  const glow = price === "new" ? interpolate(f, [4, 12, 40], [0, 1, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const fromRight = price !== undefined;
  const subD = Math.min(total * 1.6 + 2, 14);
  const subIn = interpolate(f, [subD, subD + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const subOut = interpolate(f, [outStart - 2, outStart + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shade = interpolate(f, [0, 8, dur - 8, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: m3d(H) }}>
      <div style={{ position: "absolute", left: bx - 60, top: by - 20, width: bw + 120, height: bh + 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", inset: "-18% -8%", background: "radial-gradient(closest-side, rgba(0,0,0,.5), rgba(0,0,0,.28) 55%, rgba(0,0,0,0))", opacity: shade, filter: "blur(16px)" }} />
        {false && glow > 0 ? <div style={{ position: "absolute", inset: "-10% -5%", background: "radial-gradient(closest-side, rgba(255,201,58,.35), rgba(255,201,58,0))", opacity: glow, filter: "blur(10px)" }} /> : null}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", fontFamily: "MS", fontWeight: 800, letterSpacing: "-0.02em", color: GOLD }}>
        <div style={{ position: "relative", fontSize: it.size, lineHeight: 0.95, textShadow: EX_BIG, opacity: dim, transform: `scale(${pop * (hook ? interpolate(f, [0, 10], [1.55, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 1)})`, filter: hook ? `blur(${interpolate(f, [0, 8], [10, 0], { extrapolateRight: "clamp" })}px)` : undefined }}>
          {lines.map((ln, li) => (
            <div key={li} style={{ whiteSpace: "pre" }}>
              {[...ln].map((ch, ci) => {
                const k = idx++;
                const d = hook ? k * 0.5 : k * 1.6;
                const p = interpolate(f, [d, d + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
                const od = outStart + (total - 1 - k) * 0.6;
                const q = interpolate(f, [od, od + 7], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
                const tx = fromRight ? (1 - p) * 70 : 0;
                const ty = fromRight ? 0 : (1 - p) * 44;
                return (
                  <span key={ci} style={{ display: "inline-block", opacity: Math.min(p, q), transform: `translate(${tx - (1 - q) * 30}px, ${ty}px)`, filter: `blur(${(1 - p) * 6 + (1 - q) * 6}px)` }}>
                    {ch}
                  </span>
                );
              })}
            </div>
          ))}
          {strikeAt !== undefined ? (
            <div style={{ position: "absolute", left: "-6%", top: "44%", height: it.size * 0.11, width: `${112 * sw}%`, background: "#E0342C", borderRadius: 10, transform: "rotate(-8deg)", transformOrigin: "left center", boxShadow: `0 3px 0 #7E1A16, 0 8px 16px rgba(0,0,0,.45)` }} />
          ) : null}
        </div>
        {it.sub ? (
          <div style={{ marginTop: 18, fontSize: SUB, lineHeight: 1, letterSpacing: "0.04em", textShadow: EX_SUB, whiteSpace: "pre", opacity: Math.min(subIn, subOut), transform: `translateY(${(1 - subIn) * 26}px)`, filter: `blur(${(1 - subIn) * 6 + (1 - subOut) * 6}px)` }}>{it.sub}</div>
        ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Kichik yozuv — bir xil o'lcham, pastdan silliq chiqadi
const Small: React.FC<{ text: string; dur: number; top: number }> = ({ text, dur, top }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const q = interpolate(f, [dur - 7, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left: 80, right: 80, textAlign: "center", fontFamily: "MS", fontWeight: 800, fontSize: 46, letterSpacing: "0.01em", color: "#FFF6E6", textTransform: "uppercase", textShadow: `0 2px 0 ${DARK}, 0 4px 14px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.6)`, opacity: Math.min(p, q), transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 5 + (1 - q) * 5}px)` }}>
      {text}
    </div>
  );
};

// 3x3 to'r (referensdagi assortiment kadri)
const Grid: React.FC<{ dur: number; from: number }> = ({ dur, from }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 4, dur - 4, dur], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000", opacity: o }}>
      {Array.from({ length: 9 }).map((_, i) => {
        const r = Math.floor(i / 3), c = i % 3;
        const p = interpolate(f, [i * 1.2, i * 1.2 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
        return (
          <div key={i} style={{ position: "absolute", left: c * 360 + 3, top: r * 640 + 3, width: 354, height: 634, overflow: "hidden", borderRadius: 10, opacity: p, transform: `scale(${0.92 + 0.08 * p})` }}>
            <OffthreadVideo src={staticFile("mebel.mp4")} startFrom={from + i * 5} muted style={{ width: 360, height: 640, marginLeft: -3, marginTop: -3 }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 3D "+" belgisi
const Plus: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 6, 12], [0.4, 1.08, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const o = interpolate(f, [0, 4, dur - 6, dur], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const bar = (w: number, h: number): React.CSSProperties => ({ position: "absolute", left: "50%", top: "50%", width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, background: "linear-gradient(180deg,#FFF9EF,#E9D9BC)", borderRadius: 14, boxShadow: "0 6px 0 #B39B73, 0 10px 0 #8A744F, 0 22px 30px rgba(0,0,0,.5)" });
  return (
    <div style={{ position: "absolute", left: 540 - 65, top: 1160 - 65 + Math.sin(f / 10) * 4, width: 130, height: 130, opacity: o, transform: `scale(${p})` }}>
      <div style={bar(130, 42)} />
      <div style={bar(42, 130)} />
    </div>
  );
};

// Taymer
const Timer: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const rem = (durationInFrames - f) / fps;
  const n = Math.max(1, Math.ceil(rem - 0.001));
  const ticks = 48, R = 44;
  const shown = Math.ceil((ticks * rem) / (durationInFrames / fps));
  return (
    <div style={{ position: "absolute", left: 80, top: 190, width: 116, height: 116, filter: "drop-shadow(0 2px 6px rgba(0,0,0,.7))" }}>
      <svg width={116} height={116}>
        {Array.from({ length: ticks }).map((_, i) => {
          const a = ((-90 + (i * 360) / ticks) * Math.PI) / 180;
          return <line key={i} x1={58 + Math.cos(a) * (R - 5)} y1={58 + Math.sin(a) * (R - 5)} x2={58 + Math.cos(a) * (R + 5)} y2={58 + Math.sin(a) * (R + 5)} stroke={GOLD} strokeWidth={3.2} strokeLinecap="round" opacity={i < shown ? 1 : 0.2} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "MS", fontWeight: 800, fontSize: 42, color: GOLD, letterSpacing: "-0.03em" }}>{n}</div>
    </div>
  );
};

// narx turi va chizish vaqti (mebel_items.json tartibida)
const META: Record<number, { strike?: number; price?: "old" | "new" }> = {
  2: { strike: 9.04, price: "old" },
  3: { price: "new" },
  4: { strike: 15.36, price: "old" },
  5: { price: "new" },
  7: { price: "new" },
};

type S = [number, number, string];
const SMALL: S[] = [
  [7.86, 9.95, "elegant model"],
  [10.14, 12.15, "zavod narxida"],
  [14.08, 15.75, "klassik model"],
  [15.84, 18.1, "zavod narxida"],
  [21.34, 22.9, "zavod narxida"],
  [22.94, 23.85, "boshqa ranglar"],
  [25.05, 26.65, "va modellar ham bor"],
  [29.8, 36.62, "barcha mebellarga"],
  [40.14, 44.25, "izohga + qoldiring"],
];

// Eski va yangi narx bitta kadrda: eski narx chiziladi, kichrayib tepaga chiqadi, ostidan yangi narx chiqadi
const PriceCard: React.FC<{ oldP: string; newP: string; sub: string; y: number; strike: number; nw: number; dur: number }> = ({ oldP, newP, sub, y, strike, nw, dur }) => {
  const f = useCurrentFrame();
  const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const inP = interpolate(f, [0, 12], [0, 1], { ...cl, easing: ease });
  const out = interpolate(f, [dur - 9, dur], [1, 0], cl);
  const sw = interpolate(f, [strike, strike + 7], [0, 1], { ...cl, easing: ease });
  const mv = interpolate(f, [nw, nw + 12], [0, 1], { ...cl, easing: ease });
  const np = interpolate(f, [nw + 2, nw + 14], [0, 1], { ...cl, easing: ease });
  const pop = interpolate(f, [nw + 2, nw + 9, nw + 18], [0.8, 1.1, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const dimOld = interpolate(f, [strike, strike + 8], [1, 0.72], cl);
  const row = (top: number): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" });
  return (
    <AbsoluteFill style={{ opacity: out, filter: `blur(${(1 - out) * 8}px)` }}>
      <div style={{ position: "absolute", left: 140, right: 140, top: y - 150, height: 520, background: "radial-gradient(closest-side, rgba(0,0,0,.5), rgba(0,0,0,.26) 55%, rgba(0,0,0,0))", opacity: inP, filter: "blur(18px)" }} />
      <div style={{ ...row(y - 75 - 95 * mv), opacity: inP * dimOld, transform: `translateY(${(1 - inP) * 40}px) scale(${1 - 0.38 * mv})`, filter: `blur(${(1 - inP) * 8}px)` }}>
        <div style={{ position: "relative", fontFamily: "MS", fontWeight: 800, fontSize: 150, lineHeight: 1, letterSpacing: "-0.02em", color: GOLD, textShadow: EX_BIG }}>
          {oldP}
          <div style={{ position: "absolute", left: "-6%", top: "44%", height: 17, width: `${112 * sw}%`, background: "#E0342C", borderRadius: 10, transform: "rotate(-8deg)", transformOrigin: "left center", boxShadow: "0 3px 0 #7E1A16, 0 8px 16px rgba(0,0,0,.45)" }} />
        </div>
      </div>
      <div style={{ ...row(y - 20), opacity: np, transform: `translateX(${(1 - np) * 90}px) scale(${pop})`, filter: `blur(${(1 - np) * 8}px)` }}>
        <div style={{ fontFamily: "MS", fontWeight: 800, fontSize: 175, lineHeight: 1, letterSpacing: "-0.02em", color: GOLD, textShadow: EX_BIG }}>{newP}</div>
      </div>
      <div style={{ ...row(y + 100 + 115 * mv), opacity: interpolate(f, [6, 16], [0, 1], cl), fontFamily: "MS", fontWeight: 800, fontSize: SUB, letterSpacing: "0.04em", color: GOLD, textShadow: EX_SUB }}>{sub}</div>
    </AbsoluteFill>
  );
};
const CARDS = [
  { s: 6.64, e: 12.15, oldP: "500$", newP: "350$", sub: "ELEGANT MODEL", y: 520, strike: 9.04, nw: 10.14 },
  { s: 12.84, e: 18.1, oldP: "900$", newP: "550$", sub: "KLASSIK MODEL", y: 330, strike: 15.36, nw: 15.84 },
];
const CARD_ITEMS = new Set([2, 3, 4, 5]);
const PUNCH = [10.14, 15.84, 21.34];

const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let s = 1 + interpolate(f, [0, 14], [0.16, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  for (const p of PUNCH) {
    const d = f - F(p);
    if (d >= 0 && d < 30) s += interpolate(d, [0, 6, 30], [0, 0.035, 0], { easing: Easing.inOut(Easing.sin) });
  }
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 40%" }}>{children}</AbsoluteFill>;
};

export const Mebel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Cam>
      <OffthreadVideo src={staticFile("mebel.mp4")} />
      {items.map((it, i) => CARD_ITEMS.has(i) ? null : (
        <Sequence key={"b" + i} from={it.f0} durationInFrames={it.f1 - it.f0}>
          <Stuck i={i} hook={i === 0} strikeAt={META[i]?.strike !== undefined ? F(META[i].strike!) - it.f0 : undefined} price={META[i]?.price} />
        </Sequence>
      ))}
      {CARDS.map((c, k) => (
        <Sequence key={"c" + k} from={F(c.s)} durationInFrames={F(c.e) - F(c.s)}>
          <PriceCard oldP={c.oldP} newP={c.newP} sub={c.sub} y={c.y} strike={F(c.strike) - F(c.s)} nw={F(c.nw) - F(c.s)} dur={F(c.e) - F(c.s)} />
        </Sequence>
      ))}
      <OffthreadVideo src={staticFile("mebel_cut.webm")} transparent />
    </Cam>
    <Sequence from={F(40.14)} durationInFrames={F(42.7) - F(40.14)}>
      <Plus dur={F(42.7) - F(40.14)} />
    </Sequence>
  </AbsoluteFill>
);
