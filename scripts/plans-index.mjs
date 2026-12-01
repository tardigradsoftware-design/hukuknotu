// src/plans/*.json için src/plans/index.ts üretir.
// Her plan kendi zamanlama/ses kaynağını kullanır (varsayılan: kendi ID'si),
// veya "base" alanıyla başka bir videonun zamanlama/sesini paylaşabilir (örn. tek kaynaktan çoklu stil denemesi).
import fs from "node:fs";
const files = fs.readdirSync("src/plans").filter((f) => f.endsWith(".json")).sort();
const entries = files.map((f) => {
  const id = f.slice(0, -5);
  const plan = JSON.parse(fs.readFileSync(`src/plans/${f}`, "utf8"));
  const base = plan.base ?? id;
  if (!fs.existsSync(`src/timing/${base}.json`)) { console.warn(`atlandı (zamanlama yok: ${base}): ${id}`); return null; }
  return { id, base };
}).filter(Boolean);

const bases = [...new Set(entries.map((e) => e.base))];
const imp = [
  ...entries.map((e) => `import p_${e.id} from "./${e.id}.json";`),
  ...bases.map((b) => `import t_${b} from "../timing/${b}.json";`),
].join("\n");
const rows = entries.map((e) => `  ${e.id}: { plan: p_${e.id} as MixData["plan"], timing: t_${e.base} as MixData["timing"], audio: "audio/kisa/${e.base}_kisa.mp3" },`).join("\n");
fs.writeFileSync("src/plans/index.ts", `// Otomatik üretilir: node scripts/plans-index.mjs — elle düzenleme.\nimport type { MixData } from "../mix/Mix";\n${imp}\n\nexport const MIX: Record<string, MixData> = {\n${rows}\n};\n`);
console.log(`${entries.length} plan`);
