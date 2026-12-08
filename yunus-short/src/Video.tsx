import React from "react";
import { AbsoluteFill, Easing, getStaticFiles, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { SCENES } from "./script";
import { WORDS } from "./captions";
import { clamp, FPS, sans } from "./kit";
import * as S from "./scenes";

const COMPONENTS: Record<string, React.FC> = {
  hook: S.Hook,
  questions: S.Questions,
  nineveh: S.Nineveh,
  leaving: S.Leaving,
  storm: S.Storm,
  lots: S.Lots,
  swallowed: S.Swallowed,
  darkness: S.Darkness,
  dua: S.Dua,
  shore: S.Shore,
  yourwhale: S.YourWhale,
  end: S.End,
};

const fr = (s: number) => Math.round(s * FPS);
const scene = (id: string) => SCENES.find((s) => s.id === id)!;

// Captions are hidden while the hook title and the Arabic du'a own the screen.
const HIDE: [number, number][] = [
  [0, 1.5],
  [scene("dua").start, scene("dua").end],
];

// Pages of up to 3 words; the spoken word turns gold and pops.
const PAGES = WORDS.reduce<(typeof WORDS)[]>((pages, w, i) => {
  const last = pages[pages.length - 1];
  const breakHere = !last || last.length >= 3 || /[.?!…:,]$/.test(WORDS[i - 1]?.text ?? "");
  if (breakHere) pages.push([w]);
  else last.push(w);
  return pages;
}, []);

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f / FPS) * 1000;
  if (HIDE.some(([a, b]) => t >= a * 1000 && t < b * 1000)) return null;
  const page = PAGES.find((p, i) => t >= p[0].startMs && t < (PAGES[i + 1]?.[0].startMs ?? p[p.length - 1].endMs + 400));
  if (!page) return null;
  const pageStart = (page[0].startMs / 1000) * FPS;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1180, padding: "0 70px" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 30px",
          scale: String(interpolate(f, [pageStart, pageStart + 5], [0.85, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) })),
        }}
      >
        {page.map((w) => {
          const active = t >= w.startMs && t < w.endMs + 60;
          return (
            <span
              key={w.startMs}
              style={{
                fontFamily: sans,
                fontWeight: 900,
                fontSize: 92,
                lineHeight: 1.1,
                textTransform: "uppercase",
                color: active ? "#ffc74d" : "white",
                translate: active ? "0 -6px" : "0 0",
                WebkitTextStroke: "3px rgba(0,0,0,0.85)",
                paintOrder: "stroke",
                textShadow: "0 6px 24px rgba(0,0,0,0.9)",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume?: number }> = ({ at, file, volume = 1 }) => (
  <Sequence from={fr(at)} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const YunusShort: React.FC = () => {
  const s = (id: string) => scene(id).start;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {SCENES.map((sc) => {
        const C = COMPONENTS[sc.id];
        return (
          <Sequence key={sc.id} name={sc.id} from={fr(sc.start)} durationInFrames={fr(sc.end) - fr(sc.start)}>
            <C />
          </Sequence>
        );
      })}
      <Captions />

      {/* Sound design: ambience bed + hits on every cut. Voiceover: public/voice.mp3, added by sync_voice.py. */}
      {getStaticFiles().some((f) => f.name === "voice.mp3") && <Audio src={staticFile("voice.mp3")} />}
      <Audio src={staticFile("sfx/ambience.wav")} volume={0.55} loop />
      <Sfx at={0} file="whoosh.wav" volume={0.9} />
      <Sfx at={1.1} file="boom.wav" />
      {["questions", "nineveh", "leaving", "lots", "darkness", "yourwhale"].map((id) => (
        <Sfx key={id} at={s(id) - 0.15} file="whoosh.wav" volume={0.6} />
      ))}
      <Sfx at={s("storm") + 0.27} file="thunder.wav" />
      <Sfx at={s("storm") + 2.2} file="thunder.wav" volume={0.8} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} at={s("lots") + (26 + i * 34) / FPS} file="whip.wav" volume={0.5} />
      ))}
      <Sfx at={s("swallowed") + 1} file="whoosh.wav" />
      <Sfx at={s("swallowed") + 3.2} file="boom.wav" />
      <Sfx at={s("dua")} file="shimmer.wav" volume={0.7} />
      <Sfx at={s("shore")} file="shimmer.wav" />
      <Sfx at={s("end")} file="shimmer.wav" volume={0.6} />
    </AbsoluteFill>
  );
};
