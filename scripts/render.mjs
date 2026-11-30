// Kullanım: node scripts/render.mjs VID-003 draft|final
// draft: 360x640, en düşük kalite (test aşaması) — final: 1080x1920, CRF 18, AAC 320k
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [id, quality = "draft"] = process.argv.slice(2);
if (!id) throw new Error("Kompozisyon ID gerekli (ör. VID-003)");
const final = quality === "final";
const browserExecutable = process.env.BROWSER_EXECUTABLE || undefined;
const outDir = final ? "renders/final" : "previews";
fs.mkdirSync(outDir, { recursive: true });
const output = path.resolve(outDir, `${id.replaceAll("-", "_")}_${final ? "final" : "draft"}.mp4`);

const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
let last = -1;
await renderMedia({
  serveUrl,
  composition,
  codec: "h264",
  outputLocation: output,
  browserExecutable,
  scale: final ? 1 : 1 / 3,
  crf: final ? 18 : 35,
  audioBitrate: final ? "320k" : "64k",
  x264Preset: final ? "slow" : "ultrafast",
  pixelFormat: "yuv420p",
  imageFormat: "jpeg",
  jpegQuality: final ? 95 : 50,
  onProgress: ({ progress }) => {
    const p = Math.floor(progress * 10);
    if (p !== last) { last = p; console.log(`render %${p * 10}`); }
  },
});
console.log("exists:", fs.existsSync(output), fs.existsSync(output) && fs.statSync(output).size);
console.log(`OK ${output} (${((Date.now() - t0) / 1000).toFixed(0)} sn)`);
