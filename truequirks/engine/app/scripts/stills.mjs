// node scripts/stills.mjs <Comp> <outPrefix> <f1,f2,...> [scale]  -> one bundle, many stills, plus a contact sheet via python
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [comp, out, frames, scale = "0.5"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions: { gl: "swangle" } });
for (const f of frames.split(",").map(Number)) {
  await renderStill({ serveUrl, composition, frame: f, output: `${out}${String(f).padStart(4, "0")}.png`, scale: Number(scale), chromiumOptions: { gl: "swangle" } });
  console.log("still", f);
}
