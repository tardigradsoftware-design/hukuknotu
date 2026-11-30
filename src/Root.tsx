import React from "react";
import { Composition } from "remotion";
import { loadFonts } from "./lib/fonts";
import { VID_003, VID_003_DURATION } from "./shorts/VID_003";
import { FPS, H, W } from "./theme";

loadFonts();

// Stil denemeleri: A = Noktalı Stüdyo, B = Kareli Defter, C = Taralı Editoryal
const STYLES = ["A", "B", "C"] as const;

export const Root: React.FC = () => (
  <>
    <Composition id="VID-003" component={VID_003} durationInFrames={VID_003_DURATION} fps={FPS} width={W} height={H} defaultProps={{ theme: "dark" }} />
    {STYLES.map((t) => (
      <Composition key={t} id={`VID-003-${t}`} component={VID_003} durationInFrames={VID_003_DURATION} fps={FPS} width={W} height={H} defaultProps={{ theme: t }} />
    ))}
  </>
);
