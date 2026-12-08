// 8-dekabr — motion versiyaning 3D qayta ishlangani (three.js):
// A) tilla 3D "8" (Playfair Display 900 glifi, ekstruziya + fask, metall PBR, studiya aks), yorug'lik o'tadi
// B) kamera "whip" bilan 3D quyosh paneliga o'tadi: shisha qoplama, alyuminiy ramka, makrodan umumiyga
// C) yana whip: 3D Konstitutsiya kitobi (foydalanuvchi surati muqovada), orqada hilpiragan 3D bayroq, panel, logo.
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import eight from "./eight.json";

loadFont({ family: "PlayIt", url: staticFile("k6_play_it.ttf"), weight: "500", style: "italic" });
loadFont({ family: "ManX", url: staticFile("k7_manrope800.ttf"), weight: "800" });
loadFont({ family: "Manrope", url: staticFile("k6_manrope.ttf"), weight: "500" });

const W = 1080, H = 1920;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);
const GOLD = "#f3cf86";
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);

// ---------------- teksturalar (canvas, deterministik) ----------------
function panelTexture() {
  const cw = 1024, ch = 2048, c = document.createElement("canvas");
  c.width = cw; c.height = ch;
  const g = c.getContext("2d")!;
  const fr = 0;
  const grd = g.createLinearGradient(0, 0, cw, ch);
  grd.addColorStop(0, "#141b2b"); grd.addColorStop(1, "#0a0e17");
  g.fillStyle = grd; g.fillRect(0, 0, cw, ch);
  const cols = 6, rows = 24, gap = 26;
  const cellW = (cw - 2 * fr) / cols, half = (ch - gap) / 2, rh = half / (rows / 2);
  // kremniy donadorligi
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${40 + random("pr" + i) * 40},${50 + random("pg" + i) * 40},${80 + random("pb" + i) * 50},0.05)`;
    g.fillRect(random("px" + i) * cw, random("py" + i) * ch, 2, 2);
  }
  g.strokeStyle = "rgba(150,158,172,0.75)"; g.lineWidth = 3;
  for (let ci = 1; ci < cols; ci++) { g.beginPath(); g.moveTo(ci * cellW, 0); g.lineTo(ci * cellW, ch); g.stroke(); }
  for (let r = 1; r < rows / 2; r++) {
    for (const y of [r * rh, half + gap + r * rh]) { g.beginPath(); g.moveTo(0, y); g.lineTo(cw, y); g.stroke(); }
  }
  g.strokeStyle = "rgba(170,176,190,0.22)"; g.lineWidth = 1.5;
  for (let ci = 0; ci < cols; ci++) for (let b = 1; b < 10; b++) {
    const x = ci * cellW + (b * cellW) / 10; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, ch); g.stroke();
  }
  g.fillStyle = "#cfd3da"; g.fillRect(0, half, cw, gap);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function flagTexture() {
  const fw = 1600, fh = 800, c = document.createElement("canvas");
  c.width = fw; c.height = fh;
  const g = c.getContext("2d")!;
  const b = fh / 3, r = fh * 0.03;
  g.fillStyle = "#0099B5"; g.fillRect(0, 0, fw, b);
  g.fillStyle = "#CE1126"; g.fillRect(0, b, fw, r);
  g.fillStyle = "#FAFAFA"; g.fillRect(0, b + r, fw, b - 2 * r);
  g.fillStyle = "#CE1126"; g.fillRect(0, 2 * b - r, fw, r);
  g.fillStyle = "#1EB53A"; g.fillRect(0, 2 * b, fw, b);
  // oy
  const cy = b * 0.5, cx = b * 0.6, R = b * 0.34;
  g.fillStyle = "#FAFAFA"; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#0099B5"; g.beginPath(); g.arc(cx + R * 0.3, cy, R * 0.86, 0, Math.PI * 2); g.fill();
  // 12 yulduz: 3-4-5
  const gapS = b * 0.19, sr = b * 0.062, x0 = cx + R * 0.95;
  [3, 4, 5].forEach((cnt, row) => {
    for (let j = 0; j < cnt; j++) {
      const sx = x0 + gapS * (5 - cnt + j), sy = cy - gapS + row * gapS;
      g.fillStyle = "#FAFAFA"; g.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 === 0 ? sr : sr * 0.42;
        const px = sx + rr * Math.cos(a), py = sy + rr * Math.sin(a);
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fill();
    }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function pagesTexture() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 64, 512);
  for (let x = 0; x < 64; x += 2) { g.fillStyle = `rgba(120,100,70,${0.05 + random("pg" + x) * 0.08})`; g.fillRect(x, 0, 1, 512); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------- muhit (studiya aksi) ----------------
// Studiya: to'q ko'k xona + bir nechta softboks (metall va shishada uzun, haqiqiy yaltirash beradi)
function studioScene() {
  const sc = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: "#0e1a33", side: THREE.BackSide }));
  sc.add(room);
  const box = (w: number, h: number, pos: [number, number, number], col: string, k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); sc.add(m);
  };
  box(14, 3, [0, 12, 4], "#ffffff", 6);        // tepa softboks
  box(3, 10, [-12, 2, 6], "#fff2dc", 5);       // chap iliq
  box(3, 10, [12, 3, -4], "#dfe9ff", 4);       // o'ng sovuq
  box(10, 2, [0, -3, 12], "#ffe6b8", 2.5);     // old past (ichki to'ldirish)
  box(2, 6, [6, 6, 10], "#ffffff", 7);         // chaqnash
  box(13, 7, [0, 2.5, 15], "#ffcf8a", 0.7);   // kamera orti — tilla yuzasi doim iliq
  box(1.0, 9, [3, 3, 14], "#ffffff", 3.5);       // ingichka oq chiziq (yaltirash)      // kamera orti — tilla yuzasi iliq yorishadi
  box(1.2, 12, [-4, 4, 12], "#ffffff", 9);     // ingichka chiziqli aks (shishada yuguradi)
  return sc;
}
// Panel shishasi uchun alohida "osmon" muhiti: tepada ko'k, ufqda oqish, quyosh — panel haqiqiy osmonni aks ettiradi
function skyScene() {
  const sc = new THREE.Scene();
  const c = document.createElement("canvas"); c.width = 16; c.height = 256;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#1d4f9a"); gr.addColorStop(0.42, "#7fb0e6"); gr.addColorStop(0.5, "#e9f0f7"); gr.addColorStop(0.56, "#3a4b62"); gr.addColorStop(1, "#11161f");
  g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide })));
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff3d6").multiplyScalar(9) }));
  sun.position.set(-8, 9, 12); sc.add(sun);
  return sc;
}
let SKYENV: THREE.Texture | null = null;
let ENV: THREE.Texture | null = null;
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  if (!ENV) {
    const pm = new THREE.PMREMGenerator(gl);
    ENV = pm.fromScene(studioScene(), 0.03).texture;
    SKYENV = pm.fromScene(skyScene(), 0.02).texture;
    pm.dispose();
  }
  scene.environment = ENV;
  scene.fog = scene.fog ?? new THREE.Fog("#0d1d3d", 7, 22);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
  const f = useCurrentFrame();
  // muhit sekin aylanadi — metall va shishada aks "yuguradi"
  (scene as any).environmentRotation = new THREE.Euler(0, 0.45 * Math.sin(f / 38), 0);
  return null;
};

// ---------------- kamera yo'li ----------------
// Sahna joylari: A — (0,0,0), B — (14,0,0), C — (28,0,0)
type Key = { f: number; pos: THREE.Vector3; look: THREE.Vector3 };
const KEYS: Key[] = [
  { f: 0, pos: v3(0, 0.9, 9.6), look: v3(0, 1.15, 0) },
  { f: 120, pos: v3(0.5, 1.15, 7.4), look: v3(0, 1.2, 0) },
  { f: 140, pos: v3(0.7, 1.2, 7.2), look: v3(1.8, 1.2, 0) },
  // whip -> panel (makro, yon tomondan)
  { f: 160, pos: v3(13.0, 0.6, 2.4), look: v3(14.1, 1.0, 0) },
  { f: 230, pos: v3(15.0, 1.0, 3.0), look: v3(14.0, 1.0, 0) },
  { f: 290, pos: v3(14.3, 1.05, 6.4), look: v3(14, 1.05, 0) },
  { f: 305, pos: v3(14.5, 1.05, 6.3), look: v3(16, 1.05, 0) },
  // whip -> kitob
  { f: 325, pos: v3(26.6, 0.9, 7.8), look: v3(28, 1.25, 0) },
  { f: 450, pos: v3(29.0, 1.35, 6.9), look: v3(28, 1.3, 0) },
];
function camAt(f: number) {
  let i = 0;
  while (i < KEYS.length - 2 && f > KEYS[i + 1].f) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = interpolate(f, [a.f, b.f], [0, 1], { ...C, easing: io });
  return { pos: lerpV(a.pos, b.pos, t), look: lerpV(a.look, b.look, t) };
}
const Cam: React.FC = () => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const { pos, look } = camAt(f);
  // qo'lda ushlangan kameradek juda yengil tebranish
  pos.x += Math.sin(f / 37) * 0.015; pos.y += Math.sin(f / 29 + 1) * 0.012;
  camera.position.copy(pos);
  camera.lookAt(look);
  (camera as THREE.PerspectiveCamera).fov = 34;
  camera.updateProjectionMatrix();
  return null;
};

// ---------------- A: tilla "8" ----------------
const Eight: React.FC = () => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const sp = new THREE.ShapePath();
    for (const c of (eight as any).cmds) {
      if (c.type === "M") sp.moveTo(c.x, -c.y);
      else if (c.type === "L") sp.lineTo(c.x, -c.y);
      else if (c.type === "C") sp.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
      else if (c.type === "Q") sp.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
    }
    const shapes = sp.toShapes(false);
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 120, bevelEnabled: true, bevelThickness: 16, bevelSize: 11, bevelSegments: 6, curveSegments: 28 });
    g.center(); g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#e9ad52", metalness: 1, roughness: 0.16, clearcoat: 0.6,
    clearcoatRoughness: 0.1, envMapIntensity: 1.4 }), []);
  const p = interpolate(f, [8, 62], [0, 1], { ...C, easing: Easing.out(Easing.back(1.1)) });
  const y = 1.75 + (1 - p) * -3.4;
  const ry = (1 - p) * -1.9 + Math.sin(f / 40) * 0.12 + interpolate(f, [100, 150], [0, 0.5], { ...C, easing: Easing.in(Easing.quad) });
  return (
    <group position={[0, y, 0]} rotation={[0, ry, 0]}>
      <mesh geometry={geo} material={mat} scale={0.0026} castShadow />
    </group>
  );
};

// harakatlanuvchi yorug'lik (yaltirash)
const Sweep: React.FC<{ x0: number; x1: number; f0: number; f1: number; y: number; z: number; ox: number }> = ({ x0, x1, f0, f1, y, z, ox }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [f0, f1], [x0, x1], { ...C, easing: io });
  const k = interpolate(f, [f0, f0 + 8, f1 - 8, f1], [0, 1, 1, 0], C);
  return <pointLight position={[ox + x, y, z]} intensity={70 * k} distance={9} color="#fff3dc" />;
};

// ---------------- B/C: panel ----------------
const Panel: React.FC<{ tex: THREE.Texture }> = ({ tex }) => {
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ map: tex, envMap: SKYENV, metalness: 0.3, roughness: 0.05, clearcoat: 1,
    clearcoatRoughness: 0.02, envMapIntensity: 1.3 }), [tex]);
  const alu = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9ced6", metalness: 1, roughness: 0.32, envMapIntensity: 1.2 }), []);
  const back = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e8e8e8", roughness: 0.7 }), []);
  const w = 1.13, h = 2.28, d = 0.035, fw = 0.035;
  return (
    <group>
      <mesh position={[0, 0, 0]} castShadow receiveShadow material={[back, back, back, back, glass, back]}>
        <boxGeometry args={[w - fw, h - fw, d]} />
      </mesh>
      {[[0, h / 2, w, fw], [0, -h / 2, w, fw]].map(([x, y, ww, hh], i) => (
        <mesh key={"h" + i} position={[x, y, 0.005]} material={alu} castShadow><boxGeometry args={[ww + fw, hh, d + 0.02]} /></mesh>
      ))}
      {[[-w / 2, 0], [w / 2, 0]].map(([x, y], i) => (
        <mesh key={"v" + i} position={[x, y, 0.005]} material={alu} castShadow><boxGeometry args={[fw, h, d + 0.02]} /></mesh>
      ))}
    </group>
  );
};

// ---------------- C: kitob ----------------
const Book: React.FC<{ cover: THREE.Texture; pages: THREE.Texture }> = ({ cover, pages }) => {
  const mats = useMemo(() => {
    const green = new THREE.MeshPhysicalMaterial({ color: "#0f3d2a", roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 });
    const pg = new THREE.MeshStandardMaterial({ map: pages, roughness: 0.9 });
    const front = new THREE.MeshPhysicalMaterial({ map: cover, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.6 });
    return [pg, green, pg, pg, front, green];
  }, [cover, pages]);
  return (
    <mesh castShadow receiveShadow material={mats}>
      <boxGeometry args={[1.0, 1.41, 0.11]} />
    </mesh>
  );
};

// ---------------- C: hilpiragan bayroq ----------------
const Flag: React.FC<{ tex: THREE.Texture }> = ({ tex }) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => new THREE.PlaneGeometry(2.7, 1.35, 90, 45), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.62, sheen: 0.5, sheenRoughness: 0.45,
    sheenColor: new THREE.Color("#ffffff"), side: THREE.DoubleSide, envMapIntensity: 0.35 }), [tex]);
  const t = f / 30;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const u = (x + 1.35) / 2.7; // 0 — dasta tomoni
    const amp = 0.24 * Math.pow(u, 1.1);
    const z = amp * Math.sin(u * 7.5 - t * 4.2 + y * 0.9) + 0.05 * u * Math.sin(u * 15 - t * 6.4 + y * 2.2);
    const sag = -0.04 * u * u;
    pos.setXYZ(i, x - 0.03 * u * Math.sin(u * 7.5 - t * 4.2), y + sag, z);
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group>
      <mesh geometry={geo} material={mat} position={[1.35, 0, 0]} castShadow />
      <mesh position={[0, -0.9, 0]}><cylinderGeometry args={[0.022, 0.022, 3.4, 24]} /><meshStandardMaterial color="#d6b06a" metalness={1} roughness={0.25} /></mesh>
      <mesh position={[0, 0.84, 0]}><sphereGeometry args={[0.05, 24, 16]} /><meshStandardMaterial color="#e5c27a" metalness={1} roughness={0.2} /></mesh>
    </group>
  );
};

// tilla chang (chuqurlikda)
const Dust: React.FC<{ ox: number }> = ({ ox }) => {
  const f = useCurrentFrame();
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd58a", transparent: true, opacity: 0.85 }), []);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  return (
    <group>
      {new Array(60).fill(0).map((_, i) => {
        const x = ox + (random("dx" + i) - 0.5) * 7, z = -3 + random("dz" + i) * 5.5;
        const y = ((random("dy" + i) * 5 + f * 0.004 * (0.5 + random("ds" + i))) % 5) - 0.5;
        const s = 0.006 + random("dr" + i) * 0.012;
        return <mesh key={i} geometry={geo} material={mat} position={[x + Math.sin(f / 50 + i) * 0.05, y, z]} scale={s} />;
      })}
    </group>
  );
};

let FADE: THREE.Texture | null = null;
function fadeTex() {
  if (FADE) return FADE;
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(256, 256, 20, 256, 256, 256);
  r.addColorStop(0, "#fff"); r.addColorStop(0.45, "#bbb"); r.addColorStop(1, "#000");
  g.fillStyle = r; g.fillRect(0, 0, 512, 512);
  FADE = new THREE.CanvasTexture(c); return FADE;
}
const Floor: React.FC<{ ox: number }> = ({ ox }) => {
  const a = useMemo(() => fadeTex(), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[ox, 0, 0]} receiveShadow>
      <planeGeometry args={[12, 12]} />
      <meshStandardMaterial color="#050c1f" metalness={0} roughness={1} envMapIntensity={0} alphaMap={a} transparent depthWrite={false} />
    </mesh>
  );
};

const World: React.FC<{ cover: THREE.Texture | null }> = ({ cover }) => {
  const f = useCurrentFrame();
  const panelTex = useMemo(() => panelTexture(), []);
  const flagTex = useMemo(() => flagTexture(), []);
  const pagesTex = useMemo(() => pagesTexture(), []);
  // C sahnada kitob pastdan ko'tariladi
  const bk = interpolate(f, [312, 350], [0, 1], { ...C, easing: Easing.out(Easing.back(1.2)) });
  const pIn = interpolate(f, [140, 175], [0, 1], { ...C, easing: out });
  return (
    <>
      <Env />
      <Cam />
      <ambientLight intensity={0.15} />
      {/* A */}
      <directionalLight position={[1, 8, 3]} intensity={2.2} color="#fff1dc" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={5} shadow-camera-bottom={-2} />
      <Eight />
      <Floor ox={0} />
      <Dust ox={0} />
      {/* B: panel */}
      <group position={[14, 1.1 + (1 - pIn) * -0.2, 0]} rotation={[-0.32, -0.18, 0]}>
        <Panel tex={panelTex} />
      </group>
      <directionalLight position={[17, 5, 4]} intensity={2} color="#fff4e0" />
      <Floor ox={14} />
      <Dust ox={14} />
      {/* C: kitob, bayroq, panel */}
      <group position={[28, 0, 0]}>
        <group position={[0, 0.705 + (1 - bk) * -1.6, 0.25]} rotation={[0, -0.14 + (1 - bk) * 0.6, 0]}>
          <Book cover={cover ?? pagesTex} pages={pagesTex} />
        </group>
        <group position={[-1.05, 2.25, -2.3]} rotation={[0, 0.3, 0]} scale={0.8}>
          <Flag tex={flagTex} />
        </group>
        <group position={[0.9, 1.0, -1.3]} rotation={[-0.1, -0.55, 0.0]} scale={0.82}>
          <Panel tex={panelTex} />
        </group>
        <spotLight position={[2.5, 5, 4]} angle={0.5} penumbra={0.8} intensity={120} color="#fff1dc" castShadow
          shadow-mapSize={[2048, 2048]} target-position={[28, 0.8, 0]} />
        <pointLight position={[0, 2.2, -2.5]} intensity={18} distance={7} color="#ffd9a0" />
      </group>
      <Floor ox={28} />
      <Dust ox={28} />
    </>
  );
};

// ---------------- 2D qatlam: yozuvlar ----------------
const Txt: React.FC<{ at: number; end?: number; top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, end, top, children, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 22], [0, 1], { ...C, easing: out });
  const q = end ? interpolate(f, [end - 12, end], [1, 0], C) : 1;
  return (
    <div style={{ position: "absolute", top, width: W, textAlign: "center", opacity: p * q, filter: `blur(${(1 - p) * 12 + (1 - q) * 10}px)`,
      transform: `translateY(${(1 - p) * 18}px) scale(${1.06 - 0.06 * p})`, ...style }}>{children}</div>
  );
};

export const Konst8: React.FC = () => {
  const f = useCurrentFrame();
  const [handle] = useState(() => delayRender("kitob muqovasi"));
  const [cover, setCover] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
      setCover(t);
    };
    img.src = staticFile("k3_book.png");
  }, []);
  useEffect(() => {
    if (cover) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
  }, [cover, handle]);
  // whip paytida harakat xiraligi
  const whip = Math.max(interpolate(f, [138, 150, 162], [0, 1, 0], C), interpolate(f, [302, 314, 326], [0, 1, 0], C));
  const fadeIn = interpolate(f, [0, 14], [0, 1], C);
  const caps: React.CSSProperties = { fontFamily: "Manrope", fontWeight: 500, letterSpacing: 12, color: "rgba(255,255,255,0.9)" };
  const head: React.CSSProperties = { fontFamily: "ManX", fontWeight: 800, color: "#fff", letterSpacing: -1, lineHeight: 1,
    textShadow: "0 8px 40px rgba(0,0,0,0.45)" };
  const script: React.CSSProperties = { fontFamily: "PlayIt", fontStyle: "italic", fontWeight: 500, color: GOLD, lineHeight: 1,
    textShadow: "0 6px 30px rgba(0,0,0,0.5)" };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 50% 40%, #183466 0%, #0b1834 48%, #050a16 100%)" }}>
      <AbsoluteFill style={{ opacity: fadeIn, filter: whip > 0.02 ? `blur(${whip * 14}px)` : undefined }}>
        <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} shadows
          camera={{ fov: 34, near: 0.05, far: 80, position: [0, 1, 7] }}>
          <World cover={cover} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* yumshoq vinyetka */}
      <AbsoluteFill style={{ background: "radial-gradient(110% 80% at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />

      {/* A */}
      <Txt at={58} end={136} top={1330} style={{ ...caps, fontSize: 46, letterSpacing: 26, paddingLeft: 26 }}>DEKABR</Txt>
      <Txt at={74} end={136} top={1410} style={{ ...caps, fontSize: 24, letterSpacing: 9, color: "rgba(243,207,134,0.85)" }}>
        O‘ZBEKISTON RESPUBLIKASI KONSTITUTSIYASI KUNI
      </Txt>
      {/* B */}
      <Txt at={176} end={300} top={300} style={{ ...script, fontSize: 96 }}>8 dekabr</Txt>
      <Txt at={188} end={300} top={420} style={{ ...head, fontSize: 106 }}>KONSTITUTSIYA</Txt>
      <Txt at={200} end={300} top={545} style={{ ...caps, fontSize: 34, letterSpacing: 14 }}>KUNI MUBORAK!</Txt>
      {/* C */}
      <Txt at={334} top={150}>
        <Img src={staticFile("k4_logo.png")} style={{ width: 230, filter: "drop-shadow(0 4px 18px rgba(0,0,0,0.5))" }} />
      </Txt>
      <Txt at={356} top={1600} style={{ ...script, fontSize: 70 }}>Bayramingiz muborak!</Txt>
      <Txt at={372} top={1700} style={{ ...caps, fontSize: 26, letterSpacing: 8, color: "rgba(255,255,255,0.75)" }}>
        YURTIMIZ TINCH, UYINGIZ FAYZLI BO‘LSIN
      </Txt>
      <Audio src={staticFile("k8_audio.wav")} />
    </AbsoluteFill>
  );
};
