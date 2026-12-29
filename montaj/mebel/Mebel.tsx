import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, Sequence, random } from "remotion";
import { loadFont } from "@remotion/fonts";
import TR from "./mebel_track.json";

loadFont({ family: "MS", url: staticFile("MontserratExtraBold.ttf"), weight: "800" });

const F = (s: number) => Math.round(s * 30);
const CREAM = "#F6EEDF";
const EXTRUDE = [1,2,3,4,5,6,7,8,9,10,11,12].map((i) => `${i * 0.35}px ${i}px 0 ${["#E3D3B4","#D6C3A0","#C8B38D","#BBA37B","#AD936A","#9F845B","#91764E","#836842","#755B37","#684F2E","#5B4426","#4F3A20"][i-1]}`).join(", ") + ", 6px 28px 34px rgba(0,0,0,.6), 0 6px 12px rgba(0,0,0,.35)";
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const T = TR as number[][];

// Sahnaga yopishish: kesim boshidan to'plangan o'zgarishdan nisbiy o'zgarishni hisoblaydi
const track = (f0: number, t: number, x0: number, y0: number, damp = 0.6) => {
  const A = T[Math.min(f0, T.length - 1)];
  let B = T[Math.min(t, T.length - 1)];
  if (B[4] !== A[4]) {
    // boshqa kesimga o'tib ketsa, oxirgi kadrda qotadi
    let k = t;
    while (k > f0 && T[k][4] !== A[4]) k--;
    B = T[k];
  }
  // inv(A): o'xshashlik matritsasi
  const [a1, b1, x1, y1] = A;
  const d = a1 * a1 + b1 * b1;
  const ia = a1 / d, ib = -b1 / d;
  const itx = -(ia * x1 - ib * y1), ity = -(ib * x1 + ia * y1);
  const [a2, b2, x2, y2] = B;
  // R = B * inv(A)
  const ra = a2 * ia - b2 * ib;
  const rb = b2 * ia + a2 * ib;
  const rtx = a2 * itx - b2 * ity + x2;
  const rty = b2 * itx + a2 * ity + y2;
  const px = ra * x0 - rb * y0 + rtx;
  const py = rb * x0 + ra * y0 + rty;
  const s = Math.hypot(ra, rb);
  const rot = (Math.atan2(rb, ra) * 180) / Math.PI;
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return {
    dx: clamp((px - x0) * damp, 140),
    dy: clamp((py - y0) * damp, 220),
    s: Math.max(0.8, Math.min(1.3, 1 + (s - 1) * damp)),
    rot: clamp(rot * damp, 6),
  };
};

const Tracked: React.FC<{ f0: number; x: number; y: number; children: React.ReactNode }> = ({ f0, x, y, children }) => {
  const f = useCurrentFrame();
  const m = track(f0, f0 + f, x, y);
  const ry = Math.max(-22, Math.min(22, -m.dx * 0.09)) - 6;
  const rx = 10 + Math.max(-10, Math.min(10, m.dy * 0.03));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, perspective: 1100, perspectiveOrigin: `${x}px ${y}px` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformStyle: "preserve-3d", transform: `translate(${m.dx}px, ${m.dy}px) rotate(${m.rot}deg) scale(${m.s}) rotateY(${ry}deg) rotateX(${rx}deg)`, transformOrigin: `${x}px ${y}px` }}>
        {children}
      </div>
    </div>
  );
};

// Katta 3D yozuv: harflar pastdan o'sib chiqadi, chiqishda o'ngdan chapga so'nadi, sekin "nafas oladi"
const Big: React.FC<{ text: string; dur: number; size?: number; top: number; strike?: number; color?: string }> = ({ text, dur, size = 150, top, strike, color = CREAM }) => {
  const f = useCurrentFrame();
  const lines = text.split("\n");
  let idx = 0;
  const total = text.replace(/\n/g, "").length;
  const out = dur - 8;
  const sw = strike !== undefined ? interpolate(f, [strike, strike + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }) : 0;
  const breathe = 1 + interpolate(f, [0, dur], [0, 0.05]);
  const shake = strike !== undefined && f >= strike && f < strike + 8 ? Math.sin((f - strike) * 2.6) * (8 - (f - strike)) * 1.6 : 0;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: "MS", fontWeight: 800, fontSize: size, lineHeight: 0.92, letterSpacing: "-0.02em", color, textShadow: EXTRUDE, transform: `translateX(${shake}px) scale(${breathe})` }}>
      <div style={{ display: "inline-block", position: "relative", transformStyle: "preserve-3d" }}>
        {lines.map((ln, li) => (
          <div key={li}>
            {[...ln].map((ch, ci) => {
              const i = idx++;
              const d = i * 1.4;
              const p = interpolate(f, [d, d + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
              const od = out + (total - 1 - i) * 0.8;
              const q = interpolate(f, [od, od + 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <span key={ci} style={{ display: "inline-block", whiteSpace: "pre", opacity: p * q, transform: `translateY(${(1 - p) * 46 - (1 - q) * 20}px) rotateX(${(1 - p) * -85 + (1 - q) * 60}deg) scale(${0.7 + 0.3 * p})`, transformOrigin: "50% 80%", filter: `blur(${(1 - p) * 8 + (1 - q) * 6}px)` }}>
                  {ch}
                </span>
              );
            })}
          </div>
        ))}
        {strike !== undefined ? (
          <div style={{ position: "absolute", left: "-4%", top: "48%", height: size * 0.11, width: `${108 * sw}%`, background: "#E5322D", borderRadius: 8, transform: "rotate(-8deg)", transformOrigin: "left center", boxShadow: "0 4px 12px rgba(0,0,0,.45)" }} />
        ) : null}
      </div>
    </div>
  );
};

// Kichik oq yorliq: so'zma-so'z chiqadi
const Small: React.FC<{ text: string; dur: number; top: number }> = ({ text, dur, top }) => {
  const f = useCurrentFrame();
  const q = interpolate(f, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines = text.split("\n");
  let wi = 0;
  return (
    <div style={{ position: "absolute", top, left: 50, right: 50, textAlign: "center", fontFamily: "MS", fontWeight: 800, fontSize: 52, lineHeight: 1.08, letterSpacing: "-0.01em", color: "#fff", textTransform: "uppercase", textShadow: "0 3px 0 rgba(0,0,0,.35), 0 6px 18px rgba(0,0,0,.6)", opacity: q }}>
      {lines.map((ln, li) => (
        <div key={li}>
          {ln.split(" ").map((w, i) => {
            const d = wi++ * 3;
            const p = interpolate(f, [d, d + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
            return (
              <span key={i} style={{ display: "inline-block", marginRight: "0.25em", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 6}px)` }}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// Tejash yorlig'i: qiyshiq qizil quti, sakrab chiqadi
const Save: React.FC<{ text: string; dur: number; top: number; left: number }> = ({ text, dur, top, left }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 4, 8], [0.35, 1.1, 1], { extrapolateRight: "clamp" });
  const o = interpolate(f, [0, 3, dur - 4, dur], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top, left, padding: "10px 26px 14px", background: "#E5322D", borderRadius: 18, fontFamily: "MS", fontWeight: 800, fontSize: 64, color: "#fff", letterSpacing: "-0.02em", transform: `rotate(-6deg) scale(${p})`, opacity: o, boxShadow: "0 8px 0 #9E1E1A, 0 18px 30px rgba(0,0,0,.5)", filter: `blur(${(1 - Math.min(1, p)) * 4}px)` }}>
      {text}
    </div>
  );
};

// Yangi yil qori: ikki qatlam (odam orqasida va oldida)
const Snow: React.FC<{ seed: string; n: number; near: boolean }> = ({ seed, n, near }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const r = (k: string) => random(seed + i + k);
        const sz = near ? 10 + r("s") * 14 : 4 + r("s") * 7;
        const sp = near ? 5 + r("v") * 4 : 2 + r("v") * 2.5;
        const y = ((r("y") * 2100 + f * sp) % 2100) - 90;
        const x = r("x") * 1080 + Math.sin(f / (20 + r("w") * 25) + r("p") * 6) * (near ? 40 : 20);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, borderRadius: "50%", background: "#fff", opacity: near ? 0.75 : 0.55, filter: `blur(${near ? 3 : 1}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

// Konfetti portlashi
const Confetti: React.FC<{ seed: string }> = ({ seed }) => {
  const f = useCurrentFrame();
  const cols = ["#F6B52F", "#E5322D", "#F6EEDF", "#22A06B", "#4C8DF6"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 70 }).map((_, i) => {
        const r = (k: string) => random(seed + i + k);
        const ang = r("a") * Math.PI * 2;
        const v = 18 + r("v") * 26;
        const x = 540 + Math.cos(ang) * v * f * 0.9;
        const y = 760 + Math.sin(ang) * v * f * 0.7 + 0.9 * f * f;
        const o = interpolate(f, [0, 3, 40, 60], [0, 1, 1, 0], { extrapolateRight: "clamp" });
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 14 + r("w") * 10, height: 8 + r("h") * 8, background: cols[i % cols.length], opacity: o, transform: `rotate(${f * (10 + r("r") * 20)}deg) rotateX(${f * 17}deg)`, borderRadius: 3 }} />;
      })}
    </AbsoluteFill>
  );
};

// Aylanma muhr (o'ng tepada)
const Stamp: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 5, 9], [2.2, 0.92, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const o = interpolate(f, [0, 3, dur - 4, dur], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const rot = -14 + Math.sin(f / 12) * 4;
  return (
    <div style={{ position: "absolute", right: 70, top: 470, width: 230, height: 230, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #FFD36A, #F6B52F 55%, #C98A12)", border: "8px dashed rgba(255,255,255,.85)", boxShadow: "0 10px 0 #9A6A0C, 0 24px 36px rgba(0,0,0,.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "MS", fontWeight: 800, fontSize: text.length > 3 ? 66 : 76, color: "#3A2606", letterSpacing: "-0.03em", transform: `rotate(${rot}deg) scale(${p})`, opacity: o }}>
      {text}
    </div>
  );
};

// 3D "+" belgisi
const Plus: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 4, 8], [0.3, 1.12, 1], { extrapolateRight: "clamp" });
  const o = interpolate(f, [0, 3, dur - 5, dur], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const bob = Math.sin(f / 9) * 6;
  const spin = Math.sin(f / 14) * 8;
  const bar = (w: number, h: number): React.CSSProperties => ({ position: "absolute", left: "50%", top: "50%", width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, background: "linear-gradient(180deg,#FFF9EF,#E9D9BC)", borderRadius: 14, boxShadow: "0 6px 0 #B39B73, 0 10px 0 #8A744F, 0 22px 30px rgba(0,0,0,.5)" });
  return (
    <div style={{ position: "absolute", left: 540 - 90, top: 1110 - 90 + bob, width: 180, height: 180, opacity: o, transform: `scale(${p}) rotate(${spin}deg)` }}>
      <div style={bar(180, 58)} />
      <div style={bar(58, 180)} />
    </div>
  );
};

// Chap tepadagi taymer
const Timer: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const rem = (durationInFrames - f) / fps;
  const n = Math.max(1, Math.ceil(rem - 0.001));
  const frac = rem / (durationInFrames / fps);
  const R = 46;
  const ticks = 48;
  const shown = Math.ceil(ticks * frac);
  const intro = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const tick = 1 + interpolate(f % 30, [0, 4, 10], [0.1, 0.02, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 82, top: 190, width: 120, height: 120, opacity: intro, filter: "drop-shadow(0 3px 8px rgba(0,0,0,.55))" }}>
      <svg width={120} height={120} viewBox="0 0 120 120">
        {Array.from({ length: ticks }).map((_, i) => {
          const a = (-90 + (i * 360) / ticks) * (Math.PI / 180);
          const on = i < shown;
          return <line key={i} x1={60 + Math.cos(a) * (R - 5)} y1={60 + Math.sin(a) * (R - 5)} x2={60 + Math.cos(a) * (R + 5)} y2={60 + Math.sin(a) * (R + 5)} stroke={CREAM} strokeWidth={3.2} strokeLinecap="round" opacity={on ? 1 : 0.18} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "MS", fontWeight: 800, fontSize: 46, color: CREAM, letterSpacing: "-0.03em", transform: `scale(${tick})` }}>{n}</div>
    </div>
  );
};

// Katta yozuvlar (sahnaga yopishgan): start, end, matn, top, o'lcham, chizish vaqti
type B = [number, number, string, number, number, number?];
const BIG: B[] = [
  [0.05, 2.3, "YIL\nCHEGIRMASI", 330, 132],
  [2.4, 6.1, "IDEAL\nMEBEL", 840, 170],
  [6.64, 9.95, "500$", 880, 220, 9.04],
  [10.14, 12.15, "350$", 880, 240],
  [12.84, 15.75, "900$", 880, 220, 15.36],
  [15.84, 18.1, "550$", 880, 240],
  [18.4, 21.2, "KRAVATGA\nAYLANADI", 820, 150],
  [21.34, 22.9, "300$", 880, 240],
  [22.94, 26.65, "BOSHQA\nRANGLAR", 800, 160],
  [27.34, 29.68, "ORQA\nZAL", 380, 150],
  [29.8, 32.68, "-1\nETAJ", 380, 150],
  [32.78, 34.6, "2-ETAJ", 400, 150],
  [34.68, 36.62, "CHEGIRMA", 880, 150],
  [37.62, 39.05, "YANVAR\nOXIRIGACHA", 250, 128],
];
// Kichik yorliqlar (ekranga qotgan)
type S = [number, number, string, number];
const SMALL: S[] = [
  [1.0, 2.3, "haqiqiysi shu yerda", 640],
  [3.34, 6.1, "zavod narxida", 1200],
  [6.64, 7.8, "oldin", 1210],
  [7.86, 9.4, "elegant model", 1210],
  [9.46, 12.15, "endi zavod narxida", 1210],
  [12.84, 14.0, "oldin", 1210],
  [14.08, 15.8, "klassik model", 1210],
  [15.84, 18.1, "endi zavod narxida", 1210],
  [18.4, 21.3, "bir zumda", 1150],
  [21.34, 22.9, "atigi", 790],
  [22.94, 26.65, "va modellar ham bor", 1180],
  [26.75, 29.68, "bundan tashqari", 640],
  [29.8, 32.68, "barcha mebellarga", 640],
  [32.78, 34.6, "jami mebellarga", 640],
  [34.68, 36.62, "barcha mebellarga", 1180],
  [36.67, 37.6, "chegirmalar", 330],
  [38.3, 39.05, "davom etadi", 1260],
  [39.12, 40.1, "hoziroq", 1300],
  [40.14, 42.75, "izohga + qoldiring", 1300],
  [42.8, 44.25, "ideal mebelga\nobuna bo'ling", 1300],
];
// Tejash yorliqlari
const SAVE: [number, number, string, number, number][] = [
  [10.7, 12.15, "−150$", 1110, 620],
  [16.4, 18.1, "−350$", 1110, 620],
];
const STAMP: [number, number, string][] = [
  [10.4, 12.15, "−30%"],
  [16.1, 18.1, "−39%"],
  [21.7, 22.9, "HIT"],
  [35.0, 36.62, "SALE"],
];
// Narx ochilganda kamera "urinadi"
const PUNCH = [10.14, 15.84, 21.34, 34.68, 2.4];

const Cam: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let s = 1;
  for (const p of PUNCH) {
    const d = f - F(p);
    if (d >= 0 && d < 30) s += interpolate(d, [0, 4, 30], [0, 0.06, 0], { easing: Easing.out(Easing.cubic) });
  }
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const p of PUNCH.slice(0, 4)) {
    const d = f - F(p);
    if (d >= 0 && d < 6) o = Math.max(o, interpolate(d, [0, 6], [0.28, 0]));
  }
  return <AbsoluteFill style={{ background: "#fff", opacity: o }} />;
};

export const Mebel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Cam>
      <OffthreadVideo src={staticFile("mebel.mp4")} />
      {BIG.map(([s, e, t, top, size, st], i) => {
        const lines = t.split("\n").length;
        const cy = top + (lines * size * 0.92) / 2;
        return (
          <Sequence key={"b" + i} from={F(s)} durationInFrames={F(e) - F(s)}>
            <Tracked f0={F(s)} x={540} y={cy}>
              <Big text={t} dur={F(e) - F(s)} top={top} size={size} strike={st !== undefined ? F(st) - F(s) : undefined} />
            </Tracked>
          </Sequence>
        );
      })}
      <Snow seed="b" n={40} near={false} />
      <OffthreadVideo src={staticFile("mebel_cut.webm")} transparent />
    </Cam>
    <Snow seed="f" n={22} near />
    {SMALL.map(([s, e, t, top], i) => (
      <Sequence key={"s" + i} from={F(s)} durationInFrames={F(e) - F(s)}>
        <Small text={t} dur={F(e) - F(s)} top={top} />
      </Sequence>
    ))}
    {SAVE.map(([s, e, t, top, left], i) => (
      <Sequence key={"v" + i} from={F(s)} durationInFrames={F(e) - F(s)}>
        <Save text={t} dur={F(e) - F(s)} top={top} left={left} />
      </Sequence>
    ))}
    {STAMP.map(([s, e, tx], i) => (
      <Sequence key={"st" + i} from={F(s)} durationInFrames={F(e) - F(s)}>
        <Stamp text={tx} dur={F(e) - F(s)} />
      </Sequence>
    ))}
    {[0.1, 34.68, 2.4].map((s, i) => (
      <Sequence key={"c" + i} from={F(s)} durationInFrames={60}>
        <Confetti seed={"c" + i} />
      </Sequence>
    ))}
    <Sequence from={F(40.14)} durationInFrames={F(44.25) - F(40.14)}>
      <Plus dur={F(44.25) - F(40.14)} />
    </Sequence>
    <Flash />
    <Timer />
  </AbsoluteFill>
);
