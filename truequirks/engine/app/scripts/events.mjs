// node scripts/events.mjs <path to video .tsx> <out events.json> <out cuts.txt>: bundle the video module for node and dump its EVENTS and CUTS
import { build } from "esbuild"; import fs from "fs";
const [src, evOut, cutOut] = process.argv.slice(2);
await build({ entryPoints: [src], bundle: true, platform: "node", format: "esm", outfile: "/tmp/claude-0/s/914098758349/scratchpad/ev_bundle.mjs", jsx: "automatic", loader: { ".json": "json" }, logLevel: "error", external: ["canvas"] });
// module-level canvas drawings need a stand-in document in node
const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
globalThis.window = { tqFont: true };
globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 0, height: 0 }) };
const m = await import("/tmp/claude-0/s/914098758349/scratchpad/ev_bundle.mjs?" + Date.now());
fs.writeFileSync(evOut, JSON.stringify(m.EVENTS.sort((a, b) => a.t - b.t), null, 0)); fs.writeFileSync(cutOut, m.CUTS.join(","));
console.log(m.EVENTS.length, "events,", m.CUTS.length, "cuts");
