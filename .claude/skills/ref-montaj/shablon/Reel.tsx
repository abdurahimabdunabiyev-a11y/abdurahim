import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import data from "./data.json";

const FONT = "Montserrat";
loadFont({ family: FONT, url: staticFile("MontserratMedium.ttf"), weight: "500" });
loadFont({ family: FONT, url: staticFile("MontserratSemiBold.ttf"), weight: "600" });
loadFont({ family: FONT, url: staticFile("MontserratBold.ttf"), weight: "700" });
loadFont({ family: FONT, url: staticFile("MontserratExtraBold.ttf"), weight: "800" });

const SUN = "#F6B52F";
const INK = "#141414";
const W = 1080;
const H = 1920;
const HALF = H / 2;
const ease = Easing.bezier(0.33, 1, 0.68, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Cap = (typeof data.caps)[number];

// 50/50 bo'linish darajasi (0..1) — kirish/chiqish silliq
const splitAmount = (t: number) => {
  for (const [a, b] of data.split) {
    if (t >= a - 0.01 && t <= b) {
      const inn = interpolate(t, [a, a + 0.27], [0, 1], { ...clamp, easing: ease });
      const out = interpolate(t, [b - 0.23, b], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
      return Math.min(inn, out);
    }
  }
  return 0;
};

// Virtual kamera: har gapda zoom navbatma-navbat, kesishda silliq o'tadi
const zoomAt = (t: number) => {
  const cuts = data.cuts;
  let i = 0;
  while (i + 1 < cuts.length && t >= cuts[i + 1]) i++;
  const segEnd = i + 1 < cuts.length ? cuts[i + 1] : data.total;
  const base = (k: number) => (k % 2 === 0 ? 1.0 : 1.12);
  const endZoom = (k: number) => base(k) + 0.03;
  const p = (t - cuts[i]) / Math.max(segEnd - cuts[i], 0.01);
  const drift = base(i) + 0.03 * p; // sekin yaqinlashish
  const from = i === 0 ? 1.18 : endZoom(i - 1);
  const blend = interpolate(t - cuts[i], [0, i === 0 ? 0.5 : 0.3], [0, 1], { ...clamp, easing: ease });
  return from + (drift - from) * blend;
};

const Speaker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let bump = 0;
  for (const b of data.bigs) {
    const i = interpolate(t, [b.start, b.start + 0.35], [0, 1], { ...clamp, easing: ease });
    const o = interpolate(t, [b.end - 0.1, b.end + 0.35], [1, 0], { ...clamp, easing: ease });
    bump = Math.max(bump, Math.min(i, o));
  }
  const z = zoomAt(t) * (1 + 0.05 * bump);
  const s = splitAmount(t);
  // Kalit so'z paytida "Bir Pas" uslubi: fon oq-qora va sal xira, so'z boshning orqasida, odam rangli qoladi
  let fx = 0;
  for (const b of data.bigs) {
    const i = interpolate(t, [b.start - 0.05, b.start + 0.3], [0, 1], { ...clamp, easing: ease });
    const o = interpolate(t, [b.end - 0.15, b.end + 0.2], [1, 0], { ...clamp, easing: ease });
    fx = Math.max(fx, Math.min(i, o));
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <AbsoluteFill
        style={{
          transform: `translateY(${-110 * s}px) scale(${z})`,
          transformOrigin: "50% 30%",
        }}
      >
        <AbsoluteFill style={{ filter: `grayscale(${0.85 * fx}) blur(${3 * fx}px) brightness(${1 - 0.35 * fx})` }}>
          <Video name="Spiker" src={staticFile("speaker.mp4")} muted style={{ width: W, height: H }} objectFit="cover" />
        </AbsoluteFill>
        {data.bigs.map((b, i) => (
          <Sequence key={i} name={`Orqa so'z: ${b.text}`} from={Math.round(b.start * fps)} durationInFrames={Math.max(1, Math.round((b.end - b.start) * fps) + 6)} layout="none">
            <BehindWord b={b} />
            <AbsoluteFill style={{ opacity: fx }}>
              <OffthreadVideo src={staticFile("speaker_cut.webm")} transparent muted trimBefore={Math.round(b.start * fps)} style={{ width: W, height: H }} />
            </AbsoluteFill>
          </Sequence>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const BrollClip: React.FC<{ src: string; trim: number; dur: number }> = ({ src, trim, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const op = 1;
  const sc = interpolate(frame, [0, dur * fps], [1.1, 1.0], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>
      <Video
        src={staticFile(src)}
        trimBefore={Math.round(trim * fps)}
        muted
        objectFit="cover"
        style={{ width: W, height: HALF, transform: `scale(${sc})` }}
      />
    </AbsoluteFill>
  );
};

const BrollPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const s = splitAmount(t);
  if (s <= 0) return null;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: HALF,
          width: W,
          height: HALF,
          overflow: "hidden",
          backgroundColor: "#0d0d0d",
          clipPath: `inset(${(1 - s) * 100}% 0 0 0)`,
        }}
      >
        {data.brolls.map((b, i) => (
          <Sequence
            key={i}
            name={`B-roll ${b.src}`}
            from={Math.round(b.start * fps)}
            durationInFrames={Math.max(1, Math.round((b.end - b.start) * fps))}
            layout="none"
          >
            <div style={{ position: "absolute", inset: 0 }}>
              <BrollClip src={b.src} trim={b.trim} dur={b.end - b.start} />
            </div>
          </Sequence>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: HALF - 3,
          left: (W * (1 - s)) / 2,
          width: W * s,
          height: 6,
          backgroundColor: SUN,
        }}
      />
    </>
  );
};

// Referens animatsiyasi: so'z 4 kadrda xiradan aniqlashib, ozgina kichrayib tushadi.
// Hali aytilmagan so'z umuman chizilmaydi — qator har so'zda markazga qayta tekislanadi.
const Word: React.FC<{ text: string; delay: number; big?: boolean; color: string }> = ({ text, delay, big, color }) => {
  const frame = useCurrentFrame();
  if (frame < delay) return null;
  const p = interpolate(frame - delay, [0, 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <span
      style={{
        display: "inline-block",
        opacity: p,
        filter: `blur(${(1 - p) * (big ? 12 : 8)}px)`,
        transform: `scale(${(big ? 1.14 : 1.08) - (big ? 0.14 : 0.08) * p})`,
        color,
        margin: big ? "0 0.13em" : "0 0.14em",
      }}
    >
      {text}
    </span>
  );
};

const shadow = "0 3px 18px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.55)";
export const CTX_STEP = 3;
export const KEY_STEP = 4;
export const keyDelay = (ctx: string) => (ctx ? ctx.split(" ").length * CTX_STEP + 2 : 0);

export const FullCaption: React.FC<{ c: Cap }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = (c.end - c.start) * fps;
  const ctxW = c.ctx ? c.ctx.split(" ") : [];
  const keyW = c.key ? c.key.split(" ") : [];
  const keyStart = keyDelay(c.ctx);
  const len = c.key.length;
  const keySize = Math.min(128, Math.floor((W * 0.88) / (0.64 * Math.max(len, 1))));
  const out = interpolate(frame, [dur - 2, dur], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 975,
        left: 0,
        width: W,
        textAlign: "center",
        fontFamily: FONT,
        textShadow: shadow,
        opacity: out,
      }}
    >
      {c.ctx ? (
        <div style={{ fontWeight: 500, fontSize: c.key ? 44 : 76, color: "rgba(255,255,255,0.92)", height: c.key ? 56 : 92 }}>
          {ctxW.map((w, i) => (
            <Word key={i} text={w} delay={i * CTX_STEP} color="rgba(255,255,255,0.92)" />
          ))}
        </div>
      ) : null}
      {c.key ? (
        <div style={{ fontWeight: 800, fontSize: keySize, lineHeight: 1.02, letterSpacing: "-0.03em" }}>
          {keyW.map((w, i) => (
            <Word key={i} text={w} big delay={keyStart + i * KEY_STEP} color={c.sun ? SUN : "white"} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export const PillCaption: React.FC<{ c: Cap }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = interpolate(frame, [0, 5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  void fps;
  const text = `${c.ctx} ${c.key}`.trim();
  return (
    <div style={{ position: "absolute", top: HALF - 40, left: 0, width: W, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 44,
          color: INK,
          backgroundColor: SUN,
          padding: "12px 28px",
          borderRadius: 16,
          transform: `scale(${1.12 - 0.12 * sp})`,
          opacity: sp,
          filter: `blur(${(1 - sp) * 8}px)`,
          boxShadow: "0 8px 30px rgba(0,0,0,0.35)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Chips: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const names = ["LONGi", "ERA", "Deye"];
  return (
    <div style={{ position: "absolute", top: 1000, width: W, textAlign: "center", fontFamily: FONT }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 22 }}>
        {names.map((n, i) => {
          const sp = spring({ frame: frame - i * 6, fps, config: { damping: 12, stiffness: 200, mass: 0.6 } });
          return (
            <div
              key={n}
              style={{
                fontWeight: 800,
                fontSize: 64,
                color: INK,
                backgroundColor: i === 1 ? SUN : "white",
                padding: "14px 34px",
                borderRadius: 22,
                transform: `translateY(${(1 - sp) * 60}px) scale(${0.7 + 0.3 * sp})`,
                opacity: interpolate(sp, [0, 0.4], [0, 1], clamp),
                boxShadow: "0 10px 34px rgba(0,0,0,0.4)",
              }}
            >
              {n}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 26, fontWeight: 600, fontSize: 46, color: "white", textShadow: shadow }}>
        <Word text="zavodlari" delay={18} color="white" />
      </div>
    </div>
  );
};

const Percent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.round(interpolate(frame, [0, 14], [0, 100], { ...clamp, easing: ease }));
  const sp = spring({ frame, fps, config: { damping: 11, stiffness: 180, mass: 0.7 } });
  return (
    <div style={{ position: "absolute", top: 860, width: W, textAlign: "center", fontFamily: FONT, textShadow: shadow }}>
      <div style={{ fontWeight: 600, fontSize: 48, color: "white" }}>
        <Word text="hammasi" delay={0} color="white" />
      </div>
      <div style={{ fontWeight: 800, fontSize: 290, lineHeight: 1, color: SUN, transform: `scale(${0.75 + 0.25 * sp})` }}>
        {n}%
      </div>
      <div style={{ fontWeight: 600, fontSize: 46, color: "white", marginTop: 8 }}>
        {"Premium Solar hisobidan".split(" ").map((w, i) => (
          <Word key={i} text={w} delay={14 + i * 3} color="white" />
        ))}
      </div>
    </div>
  );
};

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 12, stiffness: 160, mass: 0.7 } });
  const pulse = 1 + 0.04 * Math.sin((frame / fps) * Math.PI * 2 * 1.4);
  const ring = (frame % 36) / 36;
  return (
    <div style={{ position: "absolute", top: 1470, left: (W - 230) / 2, width: 230, height: 230 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `4px solid ${SUN}`,
          transform: `scale(${1 + ring * 0.45})`,
          opacity: (1 - ring) * 0.8 * sp,
        }}
      />
      <Img
        src={staticFile("logo.png")}
        style={{ width: 230, height: 230, transform: `scale(${sp * pulse})`, filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.5))" }}
      />
    </div>
  );
};


// ===== v4: Yura Sergienko uslubi (referens 25 fps da o'lchangan) =====
// Kichik qator: 1–2 so'z, kichik harf, animatsiyasiz qattiq almashadi (so'z aytilgan kadrda).
type Chunk = (typeof data.chunks)[number];
type Big = (typeof data.bigs)[number];
const bigActive = (t: number) => data.bigs.some((b) => t >= b.start && t < b.end);

const ACCENT = new Set(["barabandan", "xitoyga", "xitoyda", "eng yirik", "xitoydagi", "malakangizni", "barchasi", "sayohatni", "tugma"]);
// Silliq kirish: 5 kadrda pastdan 18 px ko'tariladi, xiralik 6→0, shaffoflik 0→1, ozgina kattalashib joyiga tushadi.
const useEnter = (n = 5) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, n], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
};
const SmallLine: React.FC<{ c: Chunk }> = ({ c }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = c.start + frame / fps;
  const up = bigActive(t);
  const p = useEnter(5);
  const txt = c.text.toLowerCase();
  const acc = ACCENT.has(txt);
  return (
    <div
      style={{
        position: "absolute",
        top: 985 + 0 * Number(up),
        width: W,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: acc ? 800 : 600,
        fontSize: acc ? 70 : 60,
        letterSpacing: "-0.04em",
        color: acc ? SUN : "white",
        opacity: p,
        filter: `blur(${(1 - p) * 6}px)`,
        transform: `translateY(${(1 - p) * 18}px) scale(${0.94 + 0.06 * p})`,
        textShadow: "0 2px 12px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.5)",
      }}
    >
      {txt}
    </div>
  );
};

// B-roll paytida: KATTA HARFLI qalin so'z chiziq ustida (referensdagi grafika sahifalaridagidek), qattiq almashadi.
const PillLine: React.FC<{ c: Chunk }> = ({ c }) => {
  const p = useEnter(6);
  return (
    <div
      style={{
        position: "absolute",
        top: HALF - 118,
        width: W,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 74,
        letterSpacing: "-0.035em",
        color: "white",
        textTransform: "uppercase",
        opacity: p,
        filter: `blur(${(1 - p) * 8}px)`,
        transform: `translateY(${(1 - p) * 24}px) scale(${0.9 + 0.1 * p})`,
        textShadow: "0 3px 16px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.6)",
      }}
    >
      {c.text}
    </div>
  );
};

// Kalit so'z: to'q sariq gradient, 3D qalinlik, harflar pastdan birma-bir "o'sib" chiqadi
// (referens: har harf ~5 kadrda 0→1, harflar orasida ~1.5 kadr, tartib aralash).
const ORDER = [0, 3, 1, 5, 2, 7, 4, 9, 6, 11, 8, 13, 10, 15, 12, 17, 14, 16];
const Letter: React.FC<{ ch: string; delay: number }> = ({ ch, delay }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.7)) });
  const o = interpolate(frame - delay, [0, 2], [0, 1], clamp);
  return (
    <span style={{ display: "inline-block", transformOrigin: "50% 90%", transform: `translateY(${(1 - p) * 30}px) scale(${p})`, opacity: o, whiteSpace: "pre",
      backgroundImage: "linear-gradient(180deg, #FFD27A 0%, #FFA436 45%, #F26B1D 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
      {ch}
    </span>
  );
};
export const BigWord: React.FC<{ b: Big }> = ({ b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = (b.end - b.start) * fps;
  const text = b.text.toUpperCase();
  const chars = [...text];
  const size = Math.min(150, Math.floor((W * 0.86) / (0.74 * Math.max(chars.length, 1))));
  const out = interpolate(frame, [dur - 4, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const drift = interpolate(frame, [0, dur], [1, 1.05], clamp) * interpolate(frame, [dur - 4, dur], [1, 0.92], clamp);
  const rank = new Map<number, number>();
  ORDER.filter((i) => i < chars.length).concat(chars.map((_, i) => i).filter((i) => !ORDER.includes(i))).forEach((idx, r) => rank.set(idx, r));
  return (
    <div style={{ position: "absolute", top: 960, width: W, textAlign: "center", opacity: out, transform: `scale(${drift})`, filter: `blur(${(1 - out) * 6}px)` }}>
      <div
        style={{
          display: "inline-block",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.05,
          letterSpacing: "-0.02em",
          filter:
            "drop-shadow(0 2px 0 #C8500F) drop-shadow(0 2px 0 #A9410B) drop-shadow(0 2px 0 #8C3508) drop-shadow(0 10px 18px rgba(0,0,0,0.55))",
        }}
      >
        <span>
          {chars.map((ch, i) => (
            <Letter key={i} ch={ch} delay={(rank.get(i) ?? i) * Math.min(1.5, 8 / Math.max(chars.length - 1, 1))} />
          ))}
        </span>
      </div>
    </div>
  );
};


// Boshning orqasidagi katta so'z (referens: Bir Pas podkasti — "QANDAY", "BUZILIB")
const BehindWord: React.FC<{ b: Big }> = ({ b }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = (b.end - b.start) * fps;
  const words = b.text.toUpperCase().split(" ");
  const out = interpolate(frame, [dur - 2, dur + 4], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const drift = interpolate(frame, [0, dur + 6], [1, 1.06], clamp);
  let k = 0;
  const n = b.text.replace(/ /g, "").length;
  const step = Math.min(1.5, 8 / Math.max(n - 1, 1));
  return (
    <div style={{ position: "absolute", top: 330, width: W, textAlign: "center", opacity: out, transform: `scale(${drift})`, transformOrigin: "50% 40%" }}>
      {words.map((w, wi) => {
        const size = Math.min(wi === 0 ? 230 : 150, Math.floor((W * 0.9) / (0.86 * Math.max(w.length, 1))));
        return (
          <div
            key={wi}
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 0.98,
              letterSpacing: "-0.03em",
              filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.35))",
            }}
          >
            {[...w].map((ch, i) => {
              const r = ORDER.indexOf(k) >= 0 ? ORDER.indexOf(k) : k;
              k++;
              return <Letter key={i} ch={ch} delay={r * step} />;
            })}
          </div>
        );
      })}
    </div>
  );
};

export const Reel: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Speaker />
      <BrollPanel />
      {data.caps.filter((c) => c.ctx === "CHIPS" || c.ctx === "PERCENT").map((c, i) => (
        <Sequence key={`sp${i}`} name={c.ctx} from={Math.round(c.start * fps)} durationInFrames={Math.max(1, Math.round((c.end - c.start) * fps))} layout="none">
          {c.ctx === "CHIPS" ? <Chips /> : <Percent />}
        </Sequence>
      ))}
      {data.chunks.map((c, i) => (
        <Sequence key={`c${i}`} name={`Subtitr: ${c.text}`} from={Math.round(c.start * fps)} durationInFrames={Math.max(1, Math.round((c.end - c.start) * fps))} layout="none">
          {c.pill ? <PillLine c={c} /> : <SmallLine c={c} />}
        </Sequence>
      ))}
      <Sequence name="CTA logo" from={Math.round(data.cta * fps)} layout="none">
        <Cta />
      </Sequence>
      <Audio name="Ovoz" src={staticFile("audio.wav")} />
    </AbsoluteFill>
  );
};
