// Otomatik üretilir: node scripts/plans-index.mjs — elle düzenleme.
import type { MixData } from "../mix/Mix";
import p_VID_003 from "./VID_003.json";
import p_VID_003_A1 from "./VID_003_A1.json";
import p_VID_003_A2 from "./VID_003_A2.json";
import p_VID_003_B1 from "./VID_003_B1.json";
import p_VID_003_B2 from "./VID_003_B2.json";
import p_VID_003_E1 from "./VID_003_E1.json";
import p_VID_003_E2 from "./VID_003_E2.json";
import p_VID_003_F1 from "./VID_003_F1.json";
import p_VID_003_F2 from "./VID_003_F2.json";
import p_VID_008 from "./VID_008.json";
import p_VID_008_HARD from "./VID_008_HARD.json";
import p_VID_008_PEN from "./VID_008_PEN.json";
import p_VID_008_SOFT from "./VID_008_SOFT.json";
import t_VID_003 from "../timing/VID_003.json";
import t_VID_008 from "../timing/VID_008.json";

export const MIX: Record<string, MixData> = {
  VID_003: { plan: p_VID_003 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_A1: { plan: p_VID_003_A1 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_A2: { plan: p_VID_003_A2 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_B1: { plan: p_VID_003_B1 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_B2: { plan: p_VID_003_B2 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_E1: { plan: p_VID_003_E1 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_E2: { plan: p_VID_003_E2 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_F1: { plan: p_VID_003_F1 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_003_F2: { plan: p_VID_003_F2 as MixData["plan"], timing: t_VID_003 as MixData["timing"], audio: "audio/kisa/VID_003_kisa.mp3" },
  VID_008: { plan: p_VID_008 as MixData["plan"], timing: t_VID_008 as MixData["timing"], audio: "audio/kisa/VID_008_kisa.mp3" },
  VID_008_HARD: { plan: p_VID_008_HARD as MixData["plan"], timing: t_VID_008 as MixData["timing"], audio: "audio/kisa/VID_008_kisa.mp3" },
  VID_008_PEN: { plan: p_VID_008_PEN as MixData["plan"], timing: t_VID_008 as MixData["timing"], audio: "audio/kisa/VID_008_kisa.mp3" },
  VID_008_SOFT: { plan: p_VID_008_SOFT as MixData["plan"], timing: t_VID_008 as MixData["timing"], audio: "audio/kisa/VID_008_kisa.mp3" },
};
