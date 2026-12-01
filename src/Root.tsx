import React from "react";
import { Composition } from "remotion";
import { loadFonts } from "./lib/fonts";
import { VID_003, VID_003_DURATION } from "./shorts/VID_003";
import { VID_008 } from "./shorts/VID_008";
import { DURATION as VID_008_DURATION } from "./shorts/beats_008";
import { VID_003_A } from "./shorts/VID_003_A";
import { VID_003_B } from "./shorts/VID_003_B";
import { VID_003_C } from "./shorts/VID_003_C";
import { VID_003_D } from "./shorts/VID_003_D";
import { VID_003_E } from "./shorts/VID_003_E";
import { VID_003_F } from "./shorts/VID_003_F";
import { DURATION } from "./shorts/beats_003";
import { DURATION as DURATION_005 } from "./shorts/beats_005";
import { VID_005_B } from "./shorts/VID_005_B";
import { FPS, H, W } from "./theme";
import { KalemDemo } from "./shorts/KALEM_DEMO";
import { Mix, mixDuration } from "./mix/Mix";
import { MIX } from "./plans";
import { KalemSheet, KalemSheet2, KalemSheet3, MascotSheet } from "./mascot/Sheet";

loadFonts();

// Stil denemeleri (tamamen farklı görsel diller):
// A = İsviçre Kinetik Tipografi (noktalı), B = Kareli Defter / Canlı Çizim, C = Gazete Kolajı (taralı)
export const Root: React.FC = () => (
  <>
    <Composition id="VID-003" component={VID_003} durationInFrames={VID_003_DURATION} fps={FPS} width={W} height={H} defaultProps={{ theme: "dark" }} />
    <Composition id="VID-003-A" component={VID_003_A} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-003-B" component={VID_003_B} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-003-C" component={VID_003_C} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-003-D" component={VID_003_D} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-003-E" component={VID_003_E} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-003-F" component={VID_003_F} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="MASCOT-SHEET" component={MascotSheet} durationInFrames={1} fps={FPS} width={1300} height={1320} />
    <Composition id="KALEM-SHEET" component={KalemSheet} durationInFrames={1} fps={FPS} width={1300} height={950} />
    <Composition id="KALEM-SHEET2" component={KalemSheet2} durationInFrames={1} fps={FPS} width={1320} height={1060} />
    <Composition id="KALEM-SHEET3" component={KalemSheet3} durationInFrames={1} fps={FPS} width={1300} height={640} />
    {/* Karışık stil motoru (V1/V2/V5/V6), 1.35x — id: MIX-VID-003 */}
    {Object.entries(MIX).map(([id, d]) => (
      <Composition key={id} id={`MIX-${id.replaceAll("_", "-")}`} component={Mix} durationInFrames={mixDuration(d.timing)} fps={FPS} width={W} height={H} defaultProps={d} />
    ))}
    <Composition id="VID-008" component={VID_008} durationInFrames={VID_008_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="KALEM-DEMO" component={KalemDemo} durationInFrames={DURATION} fps={FPS} width={W} height={H} />
    <Composition id="VID-005-B" component={VID_005_B} durationInFrames={DURATION_005} fps={FPS} width={W} height={H} />
  </>
);
