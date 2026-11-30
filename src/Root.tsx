import React from "react";
import { Composition } from "remotion";
import { loadFonts } from "./lib/fonts";
import { VID_003, VID_003_DURATION } from "./shorts/VID_003";
import { FPS, H, W } from "./theme";

loadFonts();

export const Root: React.FC = () => (
  <>
    <Composition id="VID-003" component={VID_003} durationInFrames={VID_003_DURATION} fps={FPS} width={W} height={H} />
  </>
);
