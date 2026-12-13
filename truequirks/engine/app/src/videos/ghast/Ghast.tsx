// Myth #12 "What if the scariest sound in Minecraft is just a sleepy cat?" (Mon 14 Dec 2026).
// Pictures: Blender plate (truequirks/blender/ghast_video.py -> public/ghast/plate.mp4) with the SAME camera (public/ghast/cam.json),
// so our flat cartoon stickmen + Quirk stand inside the Blender world. Then the usual Overlay (hook, labels, captions, CTA, badge) and sound.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { Scene3D } from "../../engine/Scene3D";
import { Toon3D } from "../../engine/Toon3D";
import { Overlay, Word, Label } from "../../engine/Overlay";
import { Cam, V3 } from "../../engine/cam";
import { Look } from "../../engine/toon";
import { QUIRK } from "../../engine/mascot";
import raw from "../../../public/ghast/voice.json";
import camRaw from "../../../public/ghast/cam.json";

const words = raw as Word[];
export const GHAST_FRAMES = 750;
const CAM = camRaw as { fov: number; frames: number[][] };
// Blender frame n = Remotion frame n - 1. Blender (x, y, z) -> three (x, z, -y)
const B = (x: number, y: number, z: number): V3 => [x, z, -y];
const camAt = (f: number): Cam => { const c = CAM.frames[Math.min(CAM.frames.length - 1, Math.max(0, f))]; return { pos: [c[0], c[1], c[2]], look: [c[3], c[4], c[5]], fov: CAM.fov }; };
const R = 300;
const PLAYERS: Look[] = [
  { shirt: "#2f7de0", hair: "#3a2a1a" }, { shirt: "#e8423a", hair: "#141218" }, { shirt: "#36b856", hair: "#f2c230" },
  { shirt: "#f08a2c", hair: "#141218" }, { shirt: "#a05ad8", hair: "#7a4a20" }, { shirt: "#ffffff", hair: "#3a2a1a" },
  { shirt: "#1fc8c8", hair: "#141218" }, { shirt: "#f2c230", hair: "#7a4a20" }];
const HERO: Look = { shirt: "#2f7de0", hair: "#3a2a1a" };

const LABELS: Label[] = [
  { at: 30, until: 75, title: "THE SCARIEST SOUND:", joke: "A YAWN?", color: "#a05ad8" },
  { at: 75, until: 121, title: "MILLIONS OF PLAYERS", joke: "ALL RUNNING", color: "#2f7de0" },
  { at: 121, until: 190, title: "THE NETHER", joke: "LAVA: EVERYWHERE", color: "#e8423a" },
  { at: 191, until: 268, title: "THE GHAST", joke: "LOUD. VERY LOUD.", color: "#5a5650" },
  { at: 268, until: 300, title: "YOU:", joke: "RUNNING", color: "#f08a2c" },
  { at: 300, until: 363, title: "C418", joke: "MINECRAFT'S COMPOSER", color: "#2ab84a" },
  { at: 363, until: 386, title: "NO MONSTER", color: "#e8423a" },
  { at: 386, until: 489, title: "HIS CAT", joke: "NAP: INTERRUPTED", color: "#a05ad8" },
  { at: 489, until: 517, title: "THE TWIST", color: "#e8423a" },
  { at: 517, until: 598, title: "THE OCELOT JOB", joke: "AUDITION TIME", color: "#2ab84a" },
  { at: 598, until: 644, title: "JOB: LOST", joke: "NO CLEAR MEOW", color: "#5a5650" },
  { at: 644, until: 673, title: "ITS NEW JOB:", joke: "THE GHAST", color: "#a05ad8" },
];

export const Ghast: React.FC = () => {
  const f = useCurrentFrame();
  const quirkHop = f >= 489 && f < 498 ? Math.sin(Math.PI * (f - 489) / 9) * 0.45 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("ghast/plate.mp4")} muted />
      <AbsoluteFill>
        <Scene3D cam={camAt(f)}>
          {/* "millions of players have run from it" */}
          {f >= 75 && f < 121 && PLAYERS.map((L, i) => {
            const u = (f - 75) / 46, x = -3.6 + i * 1.05;
            let y0 = 6 + (i % 3) * 1.2, y1 = -3.6 - (i % 2) * 0.8;
            if (i === 6) [y0, y1] = [-2.5, 4.5]; // SPOT THE MISTAKE: one player runs TOWARD the Ghast
            return <Toon3D key={i} look={L} expr="shock" pose="walk" phase={f * 0.35 + i} seed={i + 2} at={B(x, y0 + (y1 - y0) * u, 0)} />; })}
          {/* "You panic" + "You run" */}
          {f >= 268 && f < 281 && <Toon3D look={HERO} expr="shock" pose="armsUp" seed={5} height={1.95} at={B(3 + Math.sin(f * 2.1) * 0.03, -6, 0)} />}
          {f >= 281 && f < 300 && <Toon3D look={HERO} expr="nervous" pose="walk" phase={f * 0.45} seed={5} at={B(3, -3.5 - 7 * (f - 281) / 18, 0)} />}
          {/* the twist: Quirk jumps in shock in the composer's room */}
          {f >= 489 && f < 517 && <Toon3D look={QUIRK} expr={f < 491 ? "neutral" : "shock"} pose="armsUp" seed={11} height={1.6} at={B(R - 2.6, 4.2, quirkHop)} />}
          {/* ending "So be honest...": Quirk rides on top of the Ghast, then slides off sideways before the loop frame */}
          {f >= 673 && f < 712 && (() => {
            const u = (f - 673) / 76, gx = 0, gy = 2 + u, gz = 7.3 + 0.3 * u, slide = f >= 702 ? ((f - 702) / 9) ** 2 * 6 : 0;
            return <Toon3D look={QUIRK} expr={f < 690 ? "smug" : "laugh"} pose="point" seed={11} height={2.6} at={B(gx + slide, gy, gz + 2.0 - slide * 0.4)} />; })()}
        </Scene3D>
      </AbsoluteFill>
      {!getInputProps().clean && <Overlay words={words} labels={LABELS} hook={["WHAT IF", "THE GHAST'S SCREAM", "IS A SLEEPY CAT?"]} hookUntil={30} series={12} captionTop={1220}
        cta={{ at: 410, until: 489, text: "COMMENT: SCARY OR CUTE? 😱🐱" }} highlight={["GHAST", "CAT", "C418", "OCELOT", "NETHER", "SCREAM"]} />}
      {!getInputProps().silent && <Audio src={staticFile("ghast/mix.wav")} />}
    </AbsoluteFill>
  );
};
