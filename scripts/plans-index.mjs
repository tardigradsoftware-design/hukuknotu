// src/plans/*.json için src/plans/index.ts üretir (zamanlaması ve sesi olanlar).
import fs from "node:fs";
const ids = fs.readdirSync("src/plans").filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort()
  .filter((id) => fs.existsSync(`src/timing/${id}.json`) || (console.warn(`atlandı (zamanlama yok): ${id}`), false));
const imp = ids.map((id) => `import p_${id} from "./${id}.json";\nimport t_${id} from "../timing/${id}.json";`).join("\n");
const rows = ids.map((id) => `  ${id}: { plan: p_${id} as MixData["plan"], timing: t_${id} as MixData["timing"], audio: "audio/kisa/${id}_kisa.mp3" },`).join("\n");
fs.writeFileSync("src/plans/index.ts", `// Otomatik üretilir: node scripts/plans-index.mjs — elle düzenleme.\nimport type { MixData } from "../mix/Mix";\n${imp}\n\nexport const MIX: Record<string, MixData> = {\n${rows}\n};\n`);
console.log(`${ids.length} plan`);
