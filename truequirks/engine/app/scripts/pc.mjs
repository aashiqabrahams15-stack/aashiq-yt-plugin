// PC (GPU) helper: node scripts/pc.mjs <Comp> stills <outDir> <f1,f2,...> [scale]  |  node scripts/pc.mjs <Comp> video <out.mp4> [silent]
import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
const [comp, mode, out, arg, scale = "0.25"] = process.argv.slice(2);
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = process.env.CLEAN ? { clean: true, silent: true } : {};
const composition = await selectComposition({ serveUrl, id: comp, chromiumOptions, inputProps });
console.log("frames", composition.durationInFrames);
if (mode === "stills") for (const [i, f] of arg.split(",").map(Number).entries()) await renderStill({ serveUrl, composition, frame: f, output: `${out}/s${String(i).padStart(3, "0")}.png`, scale: Number(scale), chromiumOptions, inputProps });
else await renderMedia({ serveUrl, composition, codec: "h264", crf: 17, outputLocation: out, chromiumOptions, inputProps, concurrency: 2 });
console.log("done");
