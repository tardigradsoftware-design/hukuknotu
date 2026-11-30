// Otomatik üretilir: node scripts/plans-index.mjs — elle düzenleme.
import type { MixData } from "../mix/Mix";
import p_VID_003 from "./VID_003.json";
import t_VID_003 from "../timing/VID_003.json";

export const MIX: Record<string, MixData> = {
  VID_003: { plan: p_VID_003 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
};
