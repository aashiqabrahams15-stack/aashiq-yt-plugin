import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import {
  arabic,
  Bg,
  Camera,
  clamp,
  Figure,
  Flash,
  outExpo,
  Particles,
  Rays,
  Sea,
  serif,
  sans,
  Vignette,
  W,
  H,
  Whale,
} from "./kit";

const slam = Easing.bezier(0.7, 0, 1, 1);

// 1. HOOK: title is fully visible on frame 0; the jaws slam shut at 1.1s.
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const close = interpolate(f, [0, 33], [0, 1], { ...clamp, easing: slam });
  const titleScale = interpolate(f, [0, 6], [1.1, 1], { ...clamp, easing: outExpo });
  const after = interpolate(f, [33, 45], [1, 0], clamp);
  const jaw = (top: boolean) => {
    const pts: string[] = [];
    for (let x = 0; x <= W; x += 54) pts.push(`${x},${top ? 960 : 0} ${x + 27},${top ? 1010 : -50}`);
    return top
      ? `M0,0 L${W},0 L${W},960 L${pts.reverse().join(" L")} Z`
      : `M${pts.join(" L")} L${W},960 L0,960 Z`;
  };
  return (
    <Camera push={0.2} shake={28} shakeFrom={33} shakeTo={60}>
      <Bg from="#0b3a5c" mid="#062338" to="#01070d" />
      <Rays color="rgba(160,220,255,0.18)" />
      <Particles n={30} color="rgba(190,230,255,0.6)" rise={3} seed="hookb" />
      <Figure x={W / 2} y={H / 2 + f * 3} size={0.9 - f * 0.006} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="jawT" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#020408" />
            <stop offset="1" stopColor="#2a0c10" />
          </linearGradient>
          <linearGradient id="jawB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a0c10" />
            <stop offset="1" stopColor="#020408" />
          </linearGradient>
        </defs>
        <path d={jaw(true)} fill="url(#jawT)" transform={`translate(0 ${-640 * (1 - close)})`} />
        <path d={jaw(false)} fill="url(#jawB)" transform={`translate(0 ${960 + 640 * (1 - close)})`} />
      </svg>
      <AbsoluteFill
        style={{ justifyContent: "center", alignItems: "center", opacity: after, scale: String(titleScale) }}
      >
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 128, color: "white", lineHeight: 0.95, textAlign: "center", textShadow: "0 8px 40px rgba(0,0,0,0.9)" }}>
          SWALLOWED
          <br />
          <span style={{ color: "#ffc74d" }}>ALIVE</span>
        </div>
      </AbsoluteFill>
      {/* After the slam: one tiny light still glowing in the dark */}
      <AbsoluteFill style={{ opacity: interpolate(f, [40, 70], [0, 1], clamp), justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "radial-gradient(circle, #fff6df 0%, rgba(255,220,150,0.4) 40%, transparent 70%)", scale: String(1 + 0.15 * Math.sin(f * 0.25)) }} />
      </AbsoluteFill>
      <Flash at={33} len={5} color="#ffd9a0" />
    </Camera>
  );
};

// 2. Rhetorical questions: whale gliding through light shafts.
export const Questions: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Camera push={0.15} drift={-40}>
      <Bg from="#0f4c6e" mid="#08304a" to="#020c16" />
      <Rays color="rgba(170,225,255,0.2)" cx={40} />
      <Whale x={W - f * 9} y={820} width={1500} color="#041321" />
      <Particles n={45} color="rgba(200,235,255,0.55)" rise={2} seed="q" />
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 260 }}>
        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 420, color: "rgba(255,210,120,0.22)", scale: String(interpolate(f, [0, 20], [0.6, 1], { ...clamp, easing: outExpo })), rotate: `${Math.sin(f * 0.05) * 4}deg` }}>
          ?
        </div>
      </AbsoluteFill>
      <Vignette />
    </Camera>
  );
};

const Skyline: React.FC<{ color: string; torches?: boolean }> = ({ color, torches }) => {
  const f = useCurrentFrame();
  const blocks = [
    [0, 260, 120], [110, 200, 160], [260, 330, 110], [360, 420, 220], [570, 300, 140], [700, 380, 90], [780, 240, 170], [940, 310, 140],
  ];
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* ziggurat */}
      <path fill={color} d="M380,1180 L380,1120 L420,1120 L420,1060 L470,1060 L470,1000 L610,1000 L610,1060 L660,1060 L660,1120 L700,1120 L700,1180 Z" />
      {blocks.map(([x, h, w], i) => (
        <rect key={i} x={x} y={1400 - h} width={w} height={h + 600} fill={color} />
      ))}
      {torches &&
        blocks.map(([x, h, w], i) => (
          <circle key={`t${i}`} cx={x + w / 2} cy={1400 - h + 40} r={6 + 3 * Math.sin(f * 0.4 + i * 1.7)} fill="#ffb347" opacity={0.85} />
        ))}
    </svg>
  );
};

// 3. Nineveh at dusk; Yunus on the hill facing the city.
export const Nineveh: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Camera push={0.14}>
      <Bg from="#3b1d4f" mid="#c8643c" to="#2a1208" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 62%, rgba(255,190,90,0.6), transparent 40%)" }} />
      <Skyline color="#1a0b07" torches />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path fill="#0d0503" d="M0,1560 C300,1460 640,1500 1080,1420 L1080,1920 L0,1920 Z" />
      </svg>
      <Figure x={820} y={1330} size={0.9} />
      <Particles n={25} color="rgba(255,200,120,0.6)" rise={1} seed="n" size={5} />
      <Vignette strength={0.6 + 0.05 * Math.sin(f * 0.1)} />
    </Camera>
  );
};

// 4. Leaving the city in anger: walking right across parallax dunes.
export const Leaving: React.FC = () => {
  const f = useCurrentFrame();
  const dune = (y: number, a: number, off: number, c: string) => {
    let d = `M-20,${H}`;
    for (let x = -20; x <= W + 20; x += 30) d += ` L${x},${y + Math.sin((x + off) * 0.006) * a}`;
    return <path d={`${d} L${W + 20},${H} Z`} fill={c} />;
  };
  return (
    <Camera push={0.1} drift={-60}>
      <Bg from="#5e1414" mid="#b8452a" to="#3a1206" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 25% 40%, rgba(255,150,80,0.55), transparent 35%)" }} />
      <div style={{ position: "absolute", inset: 0, translate: `${-200 - f * 1.5}px 120px`, scale: "0.6", opacity: 0.6 }}>
        <Skyline color="#2b0d06" />
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {dune(1380, 40, f * 2, "#6b2a12")}
        {dune(1500, 60, f * 5 + 300, "#40170a")}
        {dune(1650, 50, f * 9 + 800, "#1c0904")}
      </svg>
      <Figure x={380 + f * 3} y={1420 + Math.abs(Math.sin(f * 0.25)) * -8} size={0.75} />
      <Particles n={40} color="rgba(255,170,100,0.5)" rise={-0.3} seed="sand" size={4} />
      <Vignette />
    </Camera>
  );
};

// 5. Ship in the storm: lightning, rain, rocking, camera shake.
export const Storm: React.FC = () => {
  const f = useCurrentFrame();
  const strikes = [8, 66];
  const bolt = (at: number, x: number) => {
    const o = interpolate(f, [at, at + 1, at + 4, at + 6, at + 12], [0, 1, 0.2, 1, 0], clamp);
    if (!o) return null;
    let d = `M${x},0`;
    let cx = x;
    for (let y = 80; y < 1100; y += 80) {
      cx += (random(`b${at}${y}`) - 0.5) * 140;
      d += ` L${cx},${y}`;
    }
    return <path key={at} d={d} stroke="#e8f4ff" strokeWidth={7} fill="none" opacity={o} style={{ filter: "drop-shadow(0 0 18px #9fd0ff)" }} />;
  };
  const rock = Math.sin(f * 0.12) * 9;
  const bob = Math.sin(f * 0.12 + 1) * 30;
  return (
    <Camera push={0.18} shake={14} shakeFrom={8} shakeTo={120}>
      <Bg from="#05080f" mid="#141f2e" to="#03060a" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {strikes.map((s, i) => bolt(s, 300 + i * 450))}
      </svg>
      <Sea y={1240} colors={["#16283c", "#0d1a29", "#060d16"]} amp={55} speed={2.2} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 ${1180 + bob}) rotate(${rock})`}>
          <path d="M-300,0 L300,0 L230,110 L-230,110 Z" fill="#100804" />
          <rect x="-8" y="-520" width="16" height="520" fill="#100804" />
          <path d={`M12,-500 Q${190 + Math.sin(f * 0.5) * 30},-330 12,-130 Z`} fill="#2a1d14" />
          <path d={`M-12,-470 Q${-150 + Math.sin(f * 0.5 + 1) * 25},-320 -12,-170 Z`} fill="#22170f" />
          <circle cx="-200" cy="-20" r={8 + 2 * Math.sin(f)} fill="#ffb347" />
        </g>
      </svg>
      <Sea y={1420} colors={["rgba(10,22,36,0.9)", "#081320", "#03080f"]} amp={45} speed={2.6} />
      {/* rain */}
      <AbsoluteFill style={{ opacity: 0.35, background: `repeating-linear-gradient(105deg, transparent 0 18px, rgba(200,220,255,0.5) 18px 20px)`, backgroundPosition: `${f * 14}px ${f * 60}px` }} />
      {strikes.map((s) => (
        <Flash key={s} at={s} len={7} color="#cfe6ff" />
      ))}
      <Vignette strength={0.85} />
    </Camera>
  );
};

// 6. Casting lots: three tablets, each landing on Yunus.
export const Lots: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Camera push={0.1}>
      <Bg from="#140a05" mid="#2b170a" to="#080402" />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(255,170,70,${0.35 + 0.05 * Math.sin(f * 0.6)}), transparent 55%)` }} />
      <AbsoluteFill style={{ flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 40, paddingBottom: 620 }}>
        {[0, 1, 2].map((i) => {
          const at = 18 + i * 34;
          const flip = interpolate(f, [at, at + 12], [90, 0], { ...clamp, easing: outExpo });
          const glow = interpolate(f, [at + 8, at + 16], [0, 1], clamp);
          return (
            <div
              key={i}
              style={{
                width: 520,
                height: 220,
                borderRadius: 22,
                background: "linear-gradient(180deg,#5a4632,#2e2115)",
                rotate: `x ${flip}deg`,
                opacity: f >= at ? 1 : 0,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                boxShadow: `0 0 ${80 * glow}px rgba(255,210,120,${0.8 * glow})`,
                border: "4px solid #7a6040",
              }}
            >
              <span style={{ fontFamily: arabic, fontWeight: 700, fontSize: 130, color: "#ffe3a3", opacity: glow, textShadow: "0 0 30px #ffc04d" }}>
                يونس
              </span>
            </div>
          );
        })}
      </AbsoluteFill>
      <Vignette strength={0.8} />
    </Camera>
  );
};

// 7. Thrown into the sea, the whale rises and swallows.
export const Swallowed: React.FC = () => {
  const f = useCurrentFrame();
  const under = f > 30;
  const rise = interpolate(f, [34, 96], [1900, 560], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const engulf = interpolate(f, [96, 112], [0, 1], { ...clamp, easing: slam });
  return (
    <Camera push={0.22} shake={22} shakeFrom={96} shakeTo={126}>
      {!under ? (
        <>
          <Bg from="#070b12" mid="#18263a" to="#04070c" />
          <Sea y={1250} colors={["#1c3350", "#11243a", "#081525"]} amp={50} speed={2} />
          <Figure x={540} y={interpolate(f, [0, 30], [300, 1300], { ...clamp, easing: Easing.in(Easing.quad) })} size={0.8} rotate={f * 6} />
        </>
      ) : (
        <>
          <Bg from="#0d4466" mid="#06263c" to="#010508" />
          <Rays color="rgba(170,225,255,0.18)" />
          <Particles n={60} color="rgba(210,240,255,0.7)" rise={4} seed="bub" size={10} />
          <Figure x={540} y={700 + (f - 30) * 1.2} size={0.7} rotate={Math.sin(f * 0.1) * 20} />
          {/* the whale rising mouth-first from the deep */}
          <div style={{ position: "absolute", left: W / 2, top: rise, rotate: "-90deg", translate: "-50% 0" }}>
            <Whale x={-700} y={-280} width={1400} color="#020a12" mouthOpen={1 - engulf} />
          </div>
        </>
      )}
      <Flash at={30} len={6} color="#d8f0ff" />
      <AbsoluteFill style={{ background: "black", opacity: engulf }} />
    </Camera>
  );
};

// 8. Three darknesses closing in around a single light.
export const Darkness: React.FC = () => {
  const f = useCurrentFrame();
  const ring = (i: number) => {
    const at = 8 + i * 48;
    const r = interpolate(f, [at, at + 30], [1400, 620 - i * 160], { ...clamp, easing: outExpo });
    return (
      <AbsoluteFill key={i} style={{ background: `radial-gradient(circle at 50% 46%, transparent ${r * 0.5}px, rgba(0,0,0,${0.55 + i * 0.15}) ${r * 0.5 + 60}px)` }} />
    );
  };
  return (
    <Camera push={0.25}>
      <Bg from="#0b1622" to="#020407" />
      <Particles n={20} color="rgba(150,190,230,0.35)" rise={0.6} seed="dk" size={5} />
      <Figure x={540} y={900} size={0.65 - f * 0.0012} opacity={0.9} />
      {[0, 1, 2].map(ring)}
    </Camera>
  );
};

// 9. The du'a of Yunus, Qur'an 21:87.
export const Dua: React.FC = () => {
  const f = useCurrentFrame();
  const reveal = interpolate(f, [10, 120], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const lines = ["There is no god but You.", "Glory be to You.", "I was among the wrongdoers."];
  return (
    <Camera push={0.08} drift={0}>
      <Bg from="#020407" to="#000" />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, rgba(255,214,140,${interpolate(f, [0, 200], [0.05, 0.4], clamp)}), transparent 55%)` }} />
      <Particles n={30} color="rgba(255,225,160,0.6)" rise={0.8} seed="dua" size={5} />
      <AbsoluteFill style={{ flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 70, gap: 40 }}>
        <div
          style={{
            fontFamily: arabic,
            fontWeight: 700,
            fontSize: 96,
            lineHeight: 1.7,
            color: "#ffe6ad",
            textAlign: "center",
            direction: "rtl",
            textShadow: "0 0 40px rgba(255,190,80,0.8)",
            clipPath: `inset(0 0 0 ${100 - reveal}%)`,
          }}
        >
          لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ
          <br />
          إِنِّي كُنتُ مِنَ الظَّالِمِينَ
        </div>
        {lines.map((l, i) => (
          <div
            key={l}
            style={{
              fontFamily: serif,
              fontWeight: 700,
              fontSize: 46,
              color: "white",
              opacity: interpolate(f, [70 + i * 25, 90 + i * 25], [0, 1], clamp),
              translate: `0 ${interpolate(f, [70 + i * 25, 90 + i * 25], [20, 0], { ...clamp, easing: outExpo })}px`,
            }}
          >
            {l}
          </div>
        ))}
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: "rgba(255,220,160,0.7)", opacity: interpolate(f, [150, 170], [0, 1], clamp) }}>
          QUR&apos;AN 21:87
        </div>
      </AbsoluteFill>
    </Camera>
  );
};

// 10. Answered: dawn breaks, cast onto the shore, the vine grows over him.
export const Shore: React.FC = () => {
  const f = useCurrentFrame();
  const sun = interpolate(f, [0, 60], [1500, 1050], { ...clamp, easing: outExpo });
  return (
    <Camera push={0.12}>
      <Bg from="#f7b267" mid="#f79d65" to="#f4845f" />
      <div style={{ position: "absolute", left: W / 2 - 220, top: sun - 220, width: 440, height: 440, borderRadius: "50%", background: "radial-gradient(circle,#fff8e1 0%,#ffd89b 50%,rgba(255,216,155,0) 70%)" }} />
      <Rays color="rgba(255,250,230,0.35)" cy={sun / 19.2} spin={0.3} />
      <Sea y={1240} colors={["#5aa9c6", "#3d8fb0", "#2b7594"]} amp={18} speed={0.6} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d="M0,1560 C320,1480 700,1520 1080,1470 L1080,1920 L0,1920 Z" fill="#e9c58f" />
      </svg>
      <Figure x={420} y={1560} size={0.7} rotate={-80} opacity={0.95} />
      {/* gourd vine (37:146) growing over him */}
      {Array.from({ length: 7 }).map((_, i) => {
        const s = interpolate(f, [30 + i * 8, 50 + i * 8], [0, 1], { ...clamp, easing: outExpo });
        return (
          <div key={i} style={{ position: "absolute", left: 340 + i * 38, top: 1430 - Math.sin(i * 0.9) * 60, width: 90, height: 60, borderRadius: "0 70% 0 70%", background: "#3f8f3a", scale: String(s), rotate: `${i * 25}deg` }} />
        );
      })}
      <Flash at={0} len={14} color="#fffbe8" />
    </Camera>
  );
};

// 11. Modern cutaway: "What is your whale?"
export const YourWhale: React.FC = () => {
  const f = useCurrentFrame();
  const words = ["DEBT", "ILLNESS", "ANXIETY", "LONELINESS"];
  return (
    <Camera push={0.14} drift={-20}>
      <Bg from="#0a0d14" to="#030408" />
      {/* window with night city and a whale shadow sliding past */}
      <div style={{ position: "absolute", left: 160, top: 300, width: 760, height: 760, overflow: "hidden", background: "linear-gradient(180deg,#0f1d33,#1d3557)", border: "18px solid #151821" }}>
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: i * 58, bottom: 0, width: 50, height: 150 + random(`c${i}`) * 300, background: "#0a1222" }} />
        ))}
        <div style={{ position: "absolute", inset: 0, translate: `${700 - f * 8}px 0` }}>
          <Whale x={0} y={120} width={700} color="rgba(3,8,16,0.85)" />
        </div>
      </div>
      {words.map((w, i) => (
        <div key={w} style={{ position: "absolute", left: 0, right: 0, top: 380 + i * 160, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 120, color: "rgba(255,255,255,0.08)", opacity: 0.5 + 0.5 * Math.sin(f * 0.3 + i * 2) }}>
          {w}
        </div>
      ))}
      {/* person on the bed, lit only by a phone */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <rect x="80" y="1460" width="920" height="120" rx="20" fill="#111520" />
        <circle cx="540" cy="1180" r="62" fill="#05070b" />
        <path d="M540,1240 C440,1240 400,1320 390,1470 L690,1470 C680,1320 640,1240 540,1240Z" fill="#05070b" />
        <rect x="505" y="1330" width="70" height="40" rx="6" fill="#bcd6ff" opacity={0.9} />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 69%, rgba(150,190,255,${0.25 + 0.05 * Math.sin(f * 0.7)}), transparent 30%)` }} />
      <Vignette strength={0.85} />
    </Camera>
  );
};

// 12. Payoff + CTA, Qur'an 21:88.
export const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Camera push={0.1}>
      <Bg from="#1e1033" mid="#7b3f61" to="#f2a65a" />
      <Rays color="rgba(255,236,200,0.3)" cy={100} spin={0.2} />
      <Sea y={1450} colors={["#3d2b55", "#2a1d40", "#1a1129"]} amp={20} speed={0.5} />
      <Particles n={35} color="rgba(255,240,210,0.7)" rise={1} seed="end" size={6} />
      <AbsoluteFill style={{ flexDirection: "column", justifyContent: "flex-start", alignItems: "center", paddingTop: 330, gap: 24 }}>
        <div style={{ fontFamily: serif, fontWeight: 900, fontSize: 54, color: "#fff3d6", textAlign: "center", padding: "0 130px", opacity: interpolate(f, [80, 100], [0, 1], clamp), textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
          “And thus do We save the believers.”
        </div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: "rgba(255,230,190,0.85)", opacity: interpolate(f, [95, 115], [0, 1], clamp) }}>
          QUR&apos;AN 21:88
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 300 }}>
        <div style={{ fontFamily: sans, fontWeight: 900, fontSize: 48, color: "#1e1033", background: "#ffd36b", padding: "22px 46px", borderRadius: 60, opacity: interpolate(f, [170, 185], [0, 1], clamp), scale: String(interpolate(f, [170, 190], [0.7, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) })) }}>
          FOLLOW FOR MORE STORIES
        </div>
      </AbsoluteFill>
    </Camera>
  );
};
