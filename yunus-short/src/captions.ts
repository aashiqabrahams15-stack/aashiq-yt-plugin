import { SCENES } from "./script";
import transcript from "./transcript.json";

export type Word = { text: string; startMs: number; endMs: number };

// Estimated timing: spread each scene's words over its window, weighted by word length.
const estimate = (): Word[] =>
  SCENES.flatMap((s) => {
    const words = s.text.split(/\s+/);
    const t0 = s.start + 0.1;
    const span = s.end - 0.2 - t0;
    const total = words.reduce((a, w) => a + w.length + 2, 0);
    let acc = 0;
    return words.map((w) => {
      const a = t0 + (acc / total) * span;
      acc += w.length + 2;
      return { text: w, startMs: a * 1000, endMs: (t0 + (acc / total) * span) * 1000 };
    });
  });

// transcript.json holds real word timings from the voiceover once one is added; empty means estimate.
export const WORDS: Word[] = (transcript as Word[]).length ? (transcript as Word[]) : estimate();
