// Kontrol için kareler: node scripts/stills.mjs VID-003 60,120,180
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [id, framesArg, outDir = "out/stills"] = process.argv.slice(2);
const browserExecutable = process.env.BROWSER_EXECUTABLE || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
for (const f of framesArg.split(",").map(Number)) {
  await renderStill({ serveUrl, composition, frame: f, output: `${outDir}/${id}_${String(f).padStart(4, "0")}.jpg`, scale: 0.4, browserExecutable, imageFormat: "jpeg", jpegQuality: 80 });
  process.stdout.write(`${f} `);
}
console.log("ok");
