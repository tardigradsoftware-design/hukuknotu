// Maskotun (Kalem) birkaç durağan pozunu tek dosyalık SVG olarak dışa aktarır.
// Kullanım: node scripts/export-mascot-svg.mjs  (esbuild ile Kalem.tsx'i anında derler)
import fs from "node:fs";
import { build } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const { outputFiles } = await build({
  entryPoints: ["src/mascot/Kalem.tsx"],
  bundle: false,
  write: false,
  format: "esm",
  jsx: "automatic",
  loader: { ".tsx": "tsx" },
});
const tmp = "scripts/.kalem-compiled.mjs";
fs.writeFileSync(tmp, outputFiles[0].text);
const { Kalem } = await import(`../${tmp}`);
fs.rmSync(tmp);

const outDir = "previews/mascot-svg";
fs.mkdirSync(outDir, { recursive: true });

const poses = [
  { name: "idle", props: { outfit: "yok", expr: "normal" } },
  { name: "wave", props: { outfit: "yok", expr: "mutlu", L: { x: 56, y: 160, r: 15, s: "acik" } } },
  { name: "kep", props: { outfit: "kep", expr: "ciddi" } },
  { name: "papyon", props: { outfit: "papyon", expr: "mutlu" } },
  { name: "thumbs", props: { outfit: "yok", expr: "mutlu", R: { x: 340, y: 250, r: 0, s: "basparmak" } } },
];

for (const p of poses) {
  const html = renderToStaticMarkup(React.createElement(Kalem, { size: 400, ...p.props }));
  const svg = html.startsWith("<svg") ? html.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"') : html;
  fs.writeFileSync(`${outDir}/kalem_${p.name}.svg`, svg);
  console.log(`${outDir}/kalem_${p.name}.svg`);
}
