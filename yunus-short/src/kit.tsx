import React from "react";
import { AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Fonts are bundled in public/fonts: the render browser can't reach Google Fonts from this machine.
export const sans = "Montserrat, MontserratExt";
export const serif = "Cinzel";
export const arabic = "Amiri";
loadFont({ family: "Montserrat", url: staticFile("fonts/montserrat-latin.woff2"), weight: "900" });
loadFont({ family: "MontserratExt", url: staticFile("fonts/montserrat-latinext.woff2"), weight: "900" });
loadFont({ family: serif, url: staticFile("fonts/cinzel.woff2"), weight: "100 900" });
loadFont({ family: arabic, url: staticFile("fonts/amiri-arabic.woff2"), weight: "700" });

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const outExpo = Easing.bezier(0.16, 1, 0.3, 1);

// Constant slow push-in + drift so no frame is ever static; optional shake for violent beats.
export const Camera: React.FC<{
  children: React.ReactNode;
  push?: number;
  drift?: number;
  shake?: number;
  shakeFrom?: number;
  shakeTo?: number;
}> = ({ children, push = 0.12, drift = 30, shake = 0, shakeFrom = 0, shakeTo = 1e9 }) => {
  const f = useCurrentFrame();
  const k = f >= shakeFrom && f <= shakeTo ? shake * interpolate(f, [shakeFrom, shakeTo], [1, 0.2], clamp) : 0;
  const sx = k * (Math.sin(f * 2.1) + Math.sin(f * 3.7) * 0.6);
  const sy = k * (Math.cos(f * 2.7) + Math.sin(f * 4.3) * 0.5);
  return (
    <AbsoluteFill
      style={{
        scale: String(1 + (push * f) / (FPS * 5)),
        translate: `${(drift * f) / (FPS * 5) + sx}px ${sy}px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Bg: React.FC<{ from: string; to: string; mid?: string }> = ({ from, to, mid }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${from} 0%, ${mid ?? from} 45%, ${to} 100%)` }} />
);

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill
    style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,${strength}) 100%)` }}
  />
);

// Prophets are never given a face: a featureless glowing silhouette, as in the source video.
export const Figure: React.FC<{ x: number; y: number; size?: number; opacity?: number; rotate?: number }> = ({
  x,
  y,
  size = 1,
  opacity = 1,
  rotate = 0,
}) => (
  <div style={{ position: "absolute", left: x - 60 * size, top: y - 130 * size, opacity, rotate: `${rotate}deg` }}>
    <div
      style={{
        position: "absolute",
        left: -140 * size,
        top: -80 * size,
        width: 400 * size,
        height: 420 * size,
        background: "radial-gradient(circle, rgba(255,240,200,0.55) 0%, rgba(255,220,150,0.15) 40%, transparent 70%)",
      }}
    />
    <svg width={120 * size} height={260 * size} viewBox="0 0 120 260" style={{ overflow: "visible" }}>
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#glow)" fill="#fff6df">
        <circle cx="60" cy="34" r="24" />
        <path d="M60,64 C32,64 20,92 18,132 L12,252 L108,252 L102,132 C100,92 88,64 60,64Z" />
      </g>
    </svg>
  </div>
);

// Three parallax wave layers.
export const Sea: React.FC<{ y: number; colors: [string, string, string]; amp?: number; speed?: number }> = ({
  y,
  colors,
  amp = 30,
  speed = 1,
}) => {
  const f = useCurrentFrame();
  const path = (layer: number) => {
    const base = y + layer * 90;
    const a = amp * (1 + layer * 0.4);
    const pts: string[] = [];
    for (let x = -40; x <= W + 40; x += 20) {
      const yy =
        base +
        Math.sin(x * 0.008 + f * 0.06 * speed * (1 + layer * 0.5) + layer * 2) * a +
        Math.sin(x * 0.021 - f * 0.09 * speed + layer) * a * 0.35;
      pts.push(`${x},${yy.toFixed(1)}`);
    }
    return `M-40,${H} L${pts.join(" L")} L${W + 40},${H} Z`;
  };
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {colors.map((c, i) => (
        <path key={i} d={path(i)} fill={c} />
      ))}
    </svg>
  );
};

// Drifting dust / bubbles.
export const Particles: React.FC<{ n?: number; color?: string; rise?: number; seed?: string; size?: number }> = ({
  n = 40,
  color = "rgba(255,235,190,0.7)",
  rise = 1.5,
  seed = "p",
  size = 6,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: n }).map((_, i) => {
        const x = random(`${seed}x${i}`) * W + Math.sin(f * 0.03 + i) * 20;
        const y = (((random(`${seed}y${i}`) * H - f * rise * (0.5 + random(`${seed}s${i}`))) % H) + H) % H;
        const s = size * (0.4 + random(`${seed}r${i}`));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: s,
              height: s,
              borderRadius: "50%",
              background: color,
              opacity: 0.3 + 0.7 * Math.abs(Math.sin(f * 0.05 + i)),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Rays: React.FC<{ color?: string; opacity?: number; cx?: number; cy?: number; spin?: number }> = ({
  color = "rgba(255,230,170,0.25)",
  opacity = 1,
  cx = 50,
  cy = 0,
  spin = 0.15,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity,
        background: `repeating-conic-gradient(from ${f * spin}deg at ${cx}% ${cy}%, ${color} 0deg 4deg, transparent 4deg 14deg)`,
        maskImage: `radial-gradient(circle at ${cx}% ${cy}%, black 0%, transparent 75%)`,
      }}
    />
  );
};

// Side-view whale silhouette facing left, drawn in a 1000x400 box.
export const Whale: React.FC<{ x: number; y: number; width: number; color?: string; mouthOpen?: number }> = ({
  x,
  y,
  width,
  color = "#06121f",
  mouthOpen = 0,
}) => (
  <svg
    width={width}
    height={width * 0.4}
    viewBox="0 0 1000 400"
    style={{ position: "absolute", left: x, top: y, overflow: "visible" }}
  >
    <path
      fill={color}
      d={`M40,220 C60,120 220,60 420,70 C620,80 760,140 860,170 L960,90 C985,75 1000,95 985,112 L930,200 L990,300 C1000,318 980,330 962,315 L860,240 C760,300 600,340 420,330 C240,322 80,300 ${40 + mouthOpen * 20},${230 + mouthOpen * 80} Z`}
    />
    <path fill={color} d="M380,300 C400,360 470,380 520,370 C480,350 450,330 440,305 Z" />
    <circle cx="190" cy="175" r="7" fill="rgba(180,220,255,0.6)" />
  </svg>
);

export const Flash: React.FC<{ at: number; len?: number; color?: string }> = ({ at, len = 8, color = "white" }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + len], [0, 1, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o }} /> : null;
};
