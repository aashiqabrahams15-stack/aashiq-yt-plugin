import timing from "./timing.json";

// Narration script. Times are in seconds; sync_voice.py overrides them from the real voiceover via timing.json.
export type Scene = { id: string; start: number; end: number; text: string };

const DRAFT: Scene[] = [
  { id: "hook", start: 0, end: 3, text: "He was swallowed alive… and still, he prayed." },
  { id: "questions", start: 3, end: 8, text: "How does a prophet end up inside a whale? And why do we still repeat his words?" },
  { id: "nineveh", start: 8, end: 12.4, text: "Yunus was sent to the city of Nineveh. For years, they refused to believe." },
  { id: "leaving", start: 12.4, end: 16.4, text: "So he left them in anger, before Allah gave him permission." },
  { id: "storm", start: 16.4, end: 20.6, text: "He boarded a ship. Then the storm hit." },
  { id: "lots", start: 20.6, end: 25.6, text: "To lighten the ship, they cast lots. Three times, the lot fell on Yunus." },
  { id: "swallowed", start: 25.6, end: 29.8, text: "He was thrown into the sea, and a giant whale swallowed him whole." },
  { id: "darkness", start: 29.8, end: 35, text: "Darkness of the night. Darkness of the sea. Darkness of the whale." },
  { id: "dua", start: 35, end: 42, text: "And from there, he called out: Lā ilāha illā anta, subḥānaka, innī kuntu mina ẓ-ẓālimīn." },
  { id: "shore", start: 42, end: 46.6, text: "Allah answered him. The whale cast him onto the shore, alive." },
  { id: "yourwhale", start: 46.6, end: 52.6, text: "So what is your whale? The debt, the illness, the darkness you can't escape?" },
  { id: "end", start: 52.6, end: 60, text: "Say his words. The One who saved Yunus is the One who hears you." },
];

const t = timing as { starts?: Record<string, number>; end?: number };
export const DURATION_S = t.end ?? 60;
export const SCENES: Scene[] = t.starts
  ? DRAFT.map((s, i) => ({
      ...s,
      start: t.starts![s.id],
      end: i + 1 < DRAFT.length ? t.starts![DRAFT[i + 1].id] : DURATION_S,
    }))
  : DRAFT;
