// node scripts/timeit.mjs <Comp> <frame> [scale] -> seconds per still (bundle not counted)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [comp, frame, scale = "1"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions: { gl: "swangle" } });
for (const f of [Number(frame), Number(frame) + 1, Number(frame) + 2]) { const t = Date.now();
  await renderStill({ serveUrl, composition, frame: f, output: `/tmp/claude-0/s/914098758349/scratchpad/t.png`, scale: Number(scale), chromiumOptions: { gl: "swangle" } });
  console.log("frame", f, ((Date.now() - t) / 1000).toFixed(1), "s"); }
