import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export type Cue = { at: number; name: string; vol?: number };

/** Orta yoğunlukta efektler; anlatımın altında kalacak şekilde düşük seviye. */
export const Sfx: React.FC<{ cues: Cue[]; master?: number }> = ({ cues, master = 0.32 }) => (
  <>
    {cues.map((c, k) => (
      <Sequence key={k} from={Math.max(0, c.at)} durationInFrames={60} layout="none">
        <Audio src={staticFile(`sfx/${c.name}.wav`)} volume={(c.vol ?? 1) * master} />
      </Sequence>
    ))}
  </>
);
