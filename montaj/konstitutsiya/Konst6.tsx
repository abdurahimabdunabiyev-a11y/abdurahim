// 8-dekabr — premium kino uslubi: faqat haqiqiy kadrlar (panel makro, quyosh stansiyasi, foydalanuvchining kitob surati)
// keng formatda o'rtada (720p manba cho'zilmaydi), qorong'i fon, Playfair Display italic + Manrope yozuv.
import { Audio, Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

loadFont({ family: "PlayIt", url: staticFile("k6_play_it.ttf"), weight: "500", style: "italic" });
loadFont({ family: "Play", url: staticFile("k6_play.ttf"), weight: "500" });
loadFont({ family: "Manrope", url: staticFile("k6_manrope.ttf"), weight: "500" });

const W = 1080, FW = 1080, FH = 640, FY = 560;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);

// kadr ichidagi sekin yaqinlashuv + yumshoq kirish/chiqish
const Shot: React.FC<{ len: number; children: React.ReactNode; from?: number; to?: number }> = ({ len, children, from = 1.0, to = 1.08 }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], [from, to], C);
  const o = interpolate(f, [0, 18, len - 18, len], [0, 1, 1, 0], C);
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${z})` }}>{children}</AbsoluteFill>;
};

// harflab ochilish (xiralikdan)
const Reveal: React.FC<{ t: string; at: number; step?: number; style: React.CSSProperties }> = ({ t, at, step = 1.2, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: W, textAlign: "center", ...style }}>
      {t.split("").map((ch, i) => {
        const p = interpolate(f - at - i * step, [0, 16], [0, 1], { ...C, easing: out });
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: `blur(${(1 - p) * 10}px)`,
          transform: `translateY(${(1 - p) * 10}px)` }}>{ch}</span>;
      })}
    </div>
  );
};

const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 24], [0, 1], { ...C, easing: out });
  return <div style={{ width: W, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 14}px)`, ...style }}>{children}</div>;
};

export const Konst6: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [0, 30], [0, 1], { ...C, easing: io });
  const end = interpolate(f, [310, 330], [1, 0], C);
  const caps: React.CSSProperties = { fontFamily: "Manrope", fontWeight: 500, color: "rgba(255,255,255,0.86)", fontSize: 30, letterSpacing: 9 };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, #17181b 0%, #0b0b0d 70%)", opacity: end }}>
      {/* kadr oynasi */}
      <div style={{ position: "absolute", left: 0, top: FY, width: FW, height: FH, overflow: "hidden",
        clipPath: `inset(${(1 - open) * 50}% 0 ${(1 - open) * 50}% 0)` }}>
        <Sequence durationInFrames={120}>
          <Shot len={120} from={1.02} to={1.12}>
            <Video src={staticFile("k6_macro_w.mp4")} muted style={{ width: FW, height: FH, objectFit: "cover" }} />
          </Shot>
        </Sequence>
        <Sequence from={102} durationInFrames={120}>
          <Shot len={120} from={1.0} to={1.07}>
            <Video src={staticFile("k6_field_w.mp4")} muted style={{ width: FW, height: FH, objectFit: "cover" }} />
          </Shot>
        </Sequence>
        <Sequence from={204} durationInFrames={126}>
          <Shot len={160} from={1.0} to={1.06}>
            <Img src={staticFile("k_book.jpg")} style={{ width: FW, height: FH, objectFit: "cover", objectPosition: "50% 45%" }} />
          </Shot>
        </Sequence>
        {/* yengil kinematik tus */}
        <AbsoluteFill style={{ background: "radial-gradient(110% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.38) 100%)" }} />
      </div>

      {/* logo */}
      <Fade at={10} style={{ position: "absolute", top: 200 }}>
        <Img src={staticFile("k4_logo.png")} style={{ width: 190, opacity: 0.95 }} />
      </Fade>
      <Fade at={22} style={{ position: "absolute", top: 400, ...caps, fontSize: 24, letterSpacing: 12, color: "rgba(255,255,255,0.55)" }}>
        TABRIKLAYDI
      </Fade>

      {/* pastki yozuv */}
      <Reveal t="8 dekabr" at={34} step={2.2} style={{ position: "absolute", top: 1290, fontFamily: "PlayIt", fontStyle: "italic", fontWeight: 500,
        fontSize: 150, color: "#f4efe6", lineHeight: 1 }} />
      <Fade at={120} style={{ position: "absolute", top: 1490, ...caps }}>O‘ZBEKISTON RESPUBLIKASI</Fade>
      <Fade at={132} style={{ position: "absolute", top: 1540, ...caps }}>KONSTITUTSIYASI KUNI</Fade>
      <Reveal t="muborak bo‘lsin" at={220} step={1.6} style={{ position: "absolute", top: 1625, fontFamily: "PlayIt", fontStyle: "italic",
        fontWeight: 500, fontSize: 64, color: "#d9c79e", lineHeight: 1 }} />
      <Audio src={staticFile("k6_audio.wav")} />
    </AbsoluteFill>
  );
};
