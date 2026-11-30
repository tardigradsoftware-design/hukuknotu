import React from "react";
import { Composition } from "remotion";
import { loadFonts } from "./lib/fonts";
import { VID_003, VID_003_DURATION } from "./shorts/VID_003";
import { VID_003_A } from "./shorts/VID_003_A";
import { VID_003_B } from "./shorts/VID_003_B";
import { VID_003_C } from "./shorts/VID_003_C";
import { DURATION } from "./shorts/beats_003";
import { FPS, H, W } from "./theme";

loadFonts();

// Stil denemeleri (tamamen farklı görsel diller):
// A = İsviçre Kinetik Tipografi (noktalı), B = Kareli Defter / Canlı Çizim, C = Gazete Kolajı (taralı)
export const Root: React.FC = () => (
  <>
    <Composition id="VID-003" component={VID_003} durationInFrames={VID_003_DURATION} fps={FPS} width={W} height={H} defaultProps={{ theme: "dark" }} />
    <Composition id="VID-003-A" component={VID_003_A} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-003-B" component={VID_003_B} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-003-C" component={VID_003_C} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
  </>
);
