// 2D layer over the 3D picture: the WHAT IF hook, stickman-style label pills with a joke line, word-by-word captions.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { continueRender, delayRender, staticFile } from "remotion";
// local font file (the render browser cannot reach Google Fonts through the proxy)
const fontFamily = "Montserrat";
if (typeof document !== "undefined" && !(window as unknown as { tqFont?: boolean }).tqFont) {
  (window as unknown as { tqFont?: boolean }).tqFont = true;
  const h = delayRender("font");
  Promise.all([["Black", "900"], ["ExtraBold", "800"]].map(([n, w]) => new FontFace("Montserrat", `url(${staticFile(`fonts/Montserrat-${n}.ttf`)})`, { weight: w }).load().then((ff) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(ff))))
    .then(() => continueRender(h));
}
export type Word = { w: string; s: number; e: number; line: number };
export type Label = { at: number; until: number; title: string; joke?: string; color: string };
const stroke = (px: number) => `-${px}px -${px}px 0 #101828, ${px}px -${px}px 0 #101828, -${px}px ${px}px 0 #101828, ${px}px ${px}px 0 #101828, 0 ${px * 2}px ${px * 2}px rgba(0,0,0,.45)`;
const pop = (f: number, at: number, fps: number) => spring({ frame: f - at, fps, config: { damping: 11, stiffness: 180, mass: 0.6 } });
export type Cta = { at: number; until: number; text: string };
export const Overlay: React.FC<{ words: Word[]; labels: Label[]; hook: [string, string, string?]; hookUntil: number; highlight?: string[]; cta?: Cta; series?: number; voted?: string; captionTop?: number; ctaTop?: number }> = ({ words, labels, hook, hookUntil, highlight = [], cta, series, voted, captionTop = 1020, ctaTop = 1430 }) => {
  const { durationInFrames } = useVideoConfig();
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps; // eslint-disable-line
  // captions: show the current line's words in a 3-word window, current word yellow
  const i = words.findIndex((w) => t >= w.s - 0.05 && t < (words[words.indexOf(w) + 1]?.s ?? w.e + 0.3));
  const cur = i >= 0 ? words[i] : null;
  const group = cur ? words.filter((w, k) => w.line === cur.line && Math.floor(k / 2) === Math.floor(i / 2) && words.findIndex((x) => x.line === cur.line) <= k) : [];
  const label = labels.find((l) => f >= l.at && f < l.until);
  return (
    <AbsoluteFill style={{ fontFamily }}>
      {f < hookUntil && hook[1] && (
        <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", padding: "0 60px", transform: `scale(${pop(f, 1, fps)})` }}>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: 62, textShadow: stroke(5) }}>{hook[0]}</div>
          <div style={{ color: "#ffd23a", fontWeight: 900, fontSize: 96, lineHeight: 1.05, marginTop: 6, textShadow: stroke(7) }}>{hook[1]}</div>
          {hook[2] && <div style={{ color: "#fff", fontWeight: 900, fontSize: 58, marginTop: 10, textShadow: stroke(5) }}>{hook[2]}</div>}
        </div>
      )}
      {label && f >= hookUntil && (
        <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", transform: `scale(${pop(f, label.at, fps)}) rotate(-2deg)` }}>
          <div style={{ display: "inline-block", background: label.color, color: "#fff", fontWeight: 900, fontSize: 78, padding: "12px 40px", borderRadius: 10, border: "8px solid #101828", boxShadow: "0 10px 0 rgba(0,0,0,.35)", textShadow: stroke(4) }}>{label.title}</div>
          {label.joke && <div style={{ marginTop: 18 }}><span style={{ display: "inline-block", background: "#151820", color: "#fff", fontWeight: 800, fontSize: 46, padding: "8px 26px", borderRadius: 8,
            opacity: interpolate(f - label.at, [6, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>{label.joke}</span></div>}
        </div>
      )}
      {group.length > 0 && (
        <div style={{ position: "absolute", top: captionTop, width: "100%", textAlign: "center", padding: "0 60px" }}>
          {group.map((w, k) => { const on = w === cur, hi = highlight.some((h) => w.w.toUpperCase().includes(h));
            return <span key={k} style={{ display: "inline-block", margin: "0 14px", fontWeight: 900, fontSize: on ? 96 : 90, color: on || hi ? "#ffd23a" : "#ffffff", textShadow: stroke(6),
              transform: on ? `scale(${1 + 0.12 * (1 - pop(f, Math.round(w.s * fps), fps))})` : undefined }}>{w.w.toUpperCase()}</span>; })}
        </div>
      )}
      {voted && f >= hookUntil && f < hookUntil + 60 && (
        <div style={{ position: "absolute", top: 120, right: 40, transform: `scale(${pop(f, hookUntil, fps)}) rotate(4deg)`, background: "#2ab84a", color: "#fff", fontWeight: 900, fontSize: 44, padding: "10px 24px", borderRadius: 12, border: "6px solid #101828", textShadow: stroke(3) }}>YOU VOTED: {voted}</div>
      )}
      {series && f >= durationInFrames - 60 && (
        <div style={{ position: "absolute", top: 1500, width: "100%", textAlign: "center", transform: `scale(${pop(f, durationInFrames - 60, fps)})` }}>
          <span style={{ display: "inline-block", background: "#ffd23a", color: "#101828", fontWeight: 900, fontSize: 52, padding: "12px 30px", borderRadius: 14, border: "7px solid #101828" }}>MYTH #{series} / 100 · FOLLOW FOR #{series + 1}</span>
        </div>
      )}
      {cta && f >= cta.at && f < cta.until && (
        <div style={{ position: "absolute", top: ctaTop, width: "100%", textAlign: "center", transform: `scale(${pop(f, cta.at, fps)})` }}>
          <span style={{ display: "inline-block", background: "#ffffff", color: "#101828", fontWeight: 900, fontSize: 50, padding: "14px 34px", borderRadius: 26, border: "7px solid #101828", boxShadow: "0 8px 0 rgba(0,0,0,.35)" }}>{cta.text}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
